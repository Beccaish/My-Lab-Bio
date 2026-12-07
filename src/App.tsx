import { useMemo, useState } from 'react';
import { Activity, ClipboardCheck, Stethoscope, Trash2 } from 'lucide-react';
import {
  ANATOMY_SYSTEMS,
  AnatomyLayer,
  classifyBloodPressure,
  classifyHeartRate,
  computeVitals,
  OrganId,
  PHYSIOLOGY_SCENARIOS,
  ScenarioId,
} from './data/biomedData';
import { AnatomyStage } from './components/AnatomyStage';
import { LiveWaveforms } from './components/LiveWaveforms';
import { OrganInspector } from './components/OrganInspector';
import { VitalsBPLab } from './components/VitalsBPLab';
import { PhysiologyLab } from './components/PhysiologyLab';
import { ImagingGallery } from './components/ImagingGallery';
import { CaseChallenges } from './components/CaseChallenges';
import { OrganLabModal } from './components/OrganLabModal';

type AppTab = 'explorer' | 'vitals' | 'physiology' | 'imaging' | 'challenges';

interface RecordedVitalEntry {
  id: string;
  timeLabel: string;
  scenarioName: string;
  statusType: 'nominal' | 'compensating' | 'alert';
  bp: string;
  hr: number;
  spo2: number;
  rr: number;
  triage: string;
}

const SCENARIO_LIST = Object.values(PHYSIOLOGY_SCENARIOS);
const ALL_ORGANS = Object.values(ANATOMY_SYSTEMS);

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('explorer');
  const [scenarioId, setScenarioId] = useState<ScenarioId>('resting');
  const [intensity, setIntensity] = useState<number>(
    PHYSIOLOGY_SCENARIOS.resting.defaultIntensity
  );
  const [selectedOrgan, setSelectedOrgan] = useState<OrganId>('heart');
  const [activeLayer, setActiveLayer] = useState<AnatomyLayer>('organs');
  const [isDeepDive, setIsDeepDive] = useState<boolean>(false);
  const [labModalOpen, setLabModalOpen] = useState<boolean>(false);
  const [imagingTargetId, setImagingTargetId] = useState<string | undefined>(undefined);
  const [recordedVitals, setRecordedVitals] = useState<RecordedVitalEntry[]>([
    {
      id: 'baseline-initial',
      timeLabel: 'Baseline',
      scenarioName: 'Resting Homeostasis',
      statusType: 'nominal',
      bp: '118/75',
      hr: 71,
      spo2: 98.3,
      rr: 13,
      triage: 'Level 5 · Routine OK',
    },
  ]);

  const scenario = PHYSIOLOGY_SCENARIOS[scenarioId];
  const vitals = useMemo(
    () => computeVitals(scenarioId, intensity),
    [scenarioId, intensity]
  );

  const bpStatus = classifyBloodPressure(vitals.systolicBP, vitals.diastolicBP);
  const hrStatus = classifyHeartRate(vitals.heartRate);

  const handleSelectScenario = (nextId: ScenarioId) => {
    setScenarioId(nextId);
    setIntensity(PHYSIOLOGY_SCENARIOS[nextId].defaultIntensity);
    if (nextId === 'asthma' || nextId === 'altitude') {
      setSelectedOrgan('lungs');
      if (activeLayer !== 'xray') setActiveLayer('organs');
    } else if (nextId === 'exercise') {
      setSelectedOrgan('heart');
      if (activeLayer !== 'xray') setActiveLayer('organs');
    }
  };

  const handleSelectOrgan = (organId: OrganId, options?: { deepDive?: boolean }) => {
    const target = ANATOMY_SYSTEMS[organId];
    setSelectedOrgan(organId);
    // Keep current layer if the selected organ has a coordinate on it (e.g. exploring X-Ray or Muscles);
    // otherwise switch to the organ's preferred layer.
    if (!target.coordsByLayer[activeLayer]) {
      setActiveLayer(target.preferredLayer);
    }
    if (options?.deepDive !== undefined) {
      setIsDeepDive(options.deepDive);
    } else {
      setIsDeepDive(true);
    }
  };

  const handleChangeLayer = (nextLayer: AnatomyLayer) => {
    setActiveLayer(nextLayer);
    const current = ANATOMY_SYSTEMS[selectedOrgan];
    // If current organ isn't visible on the new layer, pick a visible representative organ smoothly
    if (!current.coordsByLayer[nextLayer]) {
      const firstMatch = ALL_ORGANS.find((o) => Boolean(o.coordsByLayer[nextLayer]));
      if (firstMatch) {
        setSelectedOrgan(firstMatch.id);
      }
    }
    setIsDeepDive(false);
  };

  const handleRecordSnapshot = () => {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const entry: RecordedVitalEntry = {
      id: `${Date.now()}`,
      timeLabel,
      scenarioName: scenario.name,
      statusType: scenario.statusType,
      bp: `${vitals.systolicBP}/${vitals.diastolicBP}`,
      hr: vitals.heartRate,
      spo2: vitals.spo2,
      rr: vitals.respiratoryRate,
      triage: scenario.triageLevel,
    };
    setRecordedVitals((prev) => [entry, ...prev].slice(0, 6));
  };

  const openLinkedImaging = () => {
    const mapOrganToPlate: Record<OrganId, string> = {
      'brain-frontal': 'brain-mri',
      'brain-parietal': 'brain-mri',
      'brain-temporal': 'brain-mri',
      'brain-occipital': 'skull-xray',
      'brain-cerebellum': 'brain-mri',
      'brain-stem': 'skull-xray',
      lungs: 'chest-xray',
      heart: 'echo',
      skeletal: 'fullbody-xray',
      muscle: 'sarcomere',
      liver: 'abdomen-xray',
      stomach: 'abdomen-xray',
      pancreas: 'abdomen-xray',
      kidneys: 'abdomen-xray',
      spleen: 'abdomen-xray',
      brachial: 'arm-xray',
      'carotid-radial': 'arm-xray',
    };
    setImagingTargetId(mapOrganToPlate[selectedOrgan]);
    setActiveTab('imaging');
  };

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'explorer', label: 'Body Explorer' },
    { id: 'vitals', label: 'BP & Vitals' },
    { id: 'physiology', label: 'Physiology Lab' },
    { id: 'imaging', label: 'Imaging & Scans' },
    { id: 'challenges', label: 'Case Challenges' },
  ];

  const triageToneClass =
    scenario.statusType === 'alert'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : scenario.statusType === 'compensating'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-emerald-200 bg-emerald-50 text-emerald-800';

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-slate-900">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-6 py-3.5">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('explorer')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1D63ED] text-white">
              <Stethoscope className="h-4 w-4" />
            </span>
            SomaLab
          </button>

          {/* Zone 2: 5 Single-Line Nav Tabs */}
          <nav className="hidden items-center gap-5 md:flex" aria-label="Primary sections">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'border-[#1D63ED] text-[#1D63ED]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <button
            type="button"
            onClick={() =>
              setActiveTab(activeTab === 'challenges' ? 'explorer' : 'challenges')
            }
            className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            {activeTab === 'challenges' ? 'Body Explorer' : 'Practice Quiz'}
          </button>
        </div>

        {/* Mobile Nav Row */}
        <nav
          className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5 md:hidden"
          aria-label="Mobile sections"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-[#1D63ED] text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {activeTab === 'explorer' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Column: Simulate OK / Warning, Triage Priority, Record Vitals & Live Waveforms */}
            <section
              className="flex flex-col gap-3 lg:col-span-3"
              aria-label="Physiological Case Telemetry"
            >
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>Simulate OK / Warning</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('vitals')}
                    className="font-medium text-[#1D63ED] hover:underline"
                  >
                    BP & Triage Lab →
                  </button>
                </div>
                <h1 className="mt-1 font-display text-base font-semibold text-slate-900">
                  {scenario.name}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500">{scenario.subjectProfile}</p>

                {/* Live Triage Acuity Callout */}
                <div className={`mt-2.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${triageToneClass}`}>
                  <span className="block">{scenario.statusLabel}</span>
                  <span className="mt-0.5 block text-[11px] opacity-85">
                    Triage: {scenario.triageLevel}
                  </span>
                </div>

                {/* Scenario Selector (Simulate OK vs Warning vs Alert) */}
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {SCENARIO_LIST.map((item) => {
                    const active = item.id === scenarioId;
                    const badge =
                      item.statusType === 'nominal'
                        ? '● OK'
                        : item.statusType === 'compensating'
                          ? '▲ Warn'
                          : '✖ Alert';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectScenario(item.id)}
                        className={`rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="block text-[10px] opacity-80">{badge}</span>
                        <span className="block truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Intensity / Stress Slider */}
                <div className="mt-3.5 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="case-intensity" className="font-medium text-slate-700">
                      {scenario.sliderLabel}
                    </label>
                    <span className="font-mono font-semibold text-[#1D63ED] tabular-nums">
                      {intensity} {scenario.sliderUnit}
                    </span>
                  </div>
                  <input
                    id="case-intensity"
                    type="range"
                    min={0}
                    max={100}
                    value={intensity}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                    className="biomed-slider mt-2 w-full"
                  />
                </div>

                {/* Live High / Low Vitals Classification */}
                <div className="mt-3 flex flex-col gap-1.5 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">BP Status</span>
                    <span className="font-medium text-slate-800">{bpStatus.category}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">HR Status</span>
                    <span className="font-medium text-slate-800">{hrStatus.category}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1.5">
                    <div>
                      <p className="text-[11px] text-slate-500">CO</p>
                      <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {vitals.cardiacOutput} L/m
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">SpO₂</p>
                      <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {vitals.spo2}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">RR</p>
                      <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {vitals.respiratoryRate}/m
                      </p>
                    </div>
                  </div>
                </div>

                {/* Record Nursing Vitals Snapshot CTA */}
                <button
                  type="button"
                  onClick={handleRecordSnapshot}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-[#1D63ED] hover:bg-blue-50/70 hover:text-[#1D63ED]"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Record Vitals Snapshot to Chart
                </button>
              </div>

              {/* Live ECG & Blood Pressure Waveforms */}
              <LiveWaveforms
                heartRate={vitals.heartRate}
                systolicBP={vitals.systolicBP}
                diastolicBP={vitals.diastolicBP}
                map={vitals.map}
              />

              {/* Nursing Chart Log (Recorded Snapshots) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    Recorded Nursing Chart ({recordedVitals.length})
                  </span>
                  {recordedVitals.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setRecordedVitals([])}
                      aria-label="Clear recorded vitals"
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>

                {recordedVitals.length === 0 ? (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Click “Record Vitals Snapshot to Chart” above to log and compare readings.
                  </p>
                ) : (
                  <div className="mt-2 flex max-h-40 flex-col gap-1.5 overflow-y-auto pr-0.5">
                    {recordedVitals.map((row) => {
                      const dot =
                        row.statusType === 'alert'
                          ? '✖'
                          : row.statusType === 'compensating'
                            ? '▲'
                            : '●';
                      const dotTone =
                        row.statusType === 'alert'
                          ? 'text-rose-700'
                          : row.statusType === 'compensating'
                            ? 'text-amber-700'
                            : 'text-emerald-700';
                      return (
                        <div
                          key={row.id}
                          className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`font-semibold ${dotTone}`}>
                              {dot} {row.scenarioName}
                            </span>
                            <span className="font-mono text-slate-400">{row.timeLabel}</span>
                          </div>
                          <p className="mt-0.5 font-mono text-slate-700 tabular-nums">
                            BP {row.bp} · HR {row.hr} · SpO₂ {row.spo2}% · RR {row.rr}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Center Stage: Photorealistic Overview -> Deep Dive Anatomical Stage */}
            <section className="flex flex-col gap-3 lg:col-span-5" aria-label="Human Anatomy Stage">
              <div className="flex-1">
                <AnatomyStage
                  selectedOrgan={selectedOrgan}
                  onSelectOrgan={handleSelectOrgan}
                  activeLayer={activeLayer}
                  onChangeLayer={handleChangeLayer}
                  isDeepDive={isDeepDive}
                  onResetOverview={() => setIsDeepDive(false)}
                  onOpenLabModal={(id) => {
                    if (id) handleSelectOrgan(id, { deepDive: true });
                    setLabModalOpen(true);
                  }}
                  vitals={vitals}
                  scenarioId={scenarioId}
                  statusType={scenario.statusType}
                />
              </div>

              {/* Compact All-Regions Quick Jump Strip */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium">Overview → Deep Dive Regions (17)</span>
                  <span className="font-mono text-[11px]">Click to zoom & inspect</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ALL_ORGANS.map((o) => {
                    const active = o.id === selectedOrgan;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => handleSelectOrgan(o.id, { deepDive: true })}
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {o.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Right Column: Organ Mechanism, Pathways, Mini-Lab & Scan Inspector */}
            <section className="lg:col-span-4" aria-label="Organ System Inspector">
              <OrganInspector
                organId={selectedOrgan}
                vitals={vitals}
                scenarioId={scenarioId}
                isDeepDive={isDeepDive}
                onSelectOrgan={handleSelectOrgan}
                onResetOverview={() => setIsDeepDive(false)}
                onOpenLabModal={() => setLabModalOpen(true)}
                onOpenBPLab={() => setActiveTab('vitals')}
                onOpenPhysiologyLab={() => setActiveTab('physiology')}
                onOpenImagingPlate={openLinkedImaging}
              />
            </section>
          </div>
        )}

        {activeTab === 'vitals' && (
          <VitalsBPLab
            liveSbp={vitals.systolicBP}
            liveDbp={vitals.diastolicBP}
            liveHr={vitals.heartRate}
          />
        )}

        {activeTab === 'physiology' && <PhysiologyLab />}

        {activeTab === 'imaging' && (
          <ImagingGallery key={imagingTargetId ?? 'default'} initialPlateId={imagingTargetId} />
        )}

        {activeTab === 'challenges' && <CaseChallenges />}
      </main>

      {labModalOpen && (
        <OrganLabModal
          organId={selectedOrgan}
          vitals={vitals}
          onClose={() => setLabModalOpen(false)}
          onSelectOrgan={(id) => handleSelectOrgan(id, { deepDive: true })}
          onOpenImaging={openLinkedImaging}
          onOpenBPLab={() => setActiveTab('vitals')}
        />
      )}

      {/* Quiet Educational Footer */}
      <footer className="mt-8 border-t border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-[#1D63ED]" />
            SomaLab · High School BioMed & 1st-Year Nursing Reference
          </span>
          <span>
            Aligned to AHA Blood Pressure Guidelines, Korotkoff Auscultation, Triage ABCs, and Human Physiology.
          </span>
        </div>
      </footer>
    </div>
  );
}
