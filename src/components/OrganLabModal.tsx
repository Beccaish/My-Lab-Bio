import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  HelpCircle,
  Sparkles,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ANATOMY_SYSTEMS,
  classifyBloodPressure,
  ComputedVitals,
  OrganId,
} from '../data/biomedData';
import { InteractiveOrganDiagram } from './InteractiveOrganDiagram';

interface OrganLabModalProps {
  organId: OrganId;
  vitals: ComputedVitals;
  onClose: () => void;
  onSelectOrgan: (id: OrganId) => void;
  onOpenImaging: () => void;
  onOpenBPLab: () => void;
}

interface BrainStimulus {
  id: string;
  label: string;
  targetLobe: OrganId;
  chain: string[];
  outcome: string;
}

const BRAIN_STIMULI: BrainStimulus[] = [
  {
    id: 'speech',
    label: 'Hear a Spoken Question',
    targetLobe: 'brain-temporal',
    chain: ['Cochlea (CN VIII)', 'Temporal Auditory', 'Wernicke’s Area', 'Arcuate Tract', 'Frontal Broca’s'],
    outcome: 'Temporal lobe decodes the words, then signals Frontal Broca’s area to speak an answer.',
  },
  {
    id: 'flash',
    label: 'Flash Light in Eyes',
    targetLobe: 'brain-occipital',
    chain: ['Retina (CN II)', 'Optic Chiasm', 'Thalamus (LGN)', 'Occipital V1', 'Parietal / Temporal'],
    outcome: 'Occipital cortex builds color/shape while CN III constricts pupils via brainstem reflex.',
  },
  {
    id: 'grip',
    label: 'Squeeze Right Hand',
    targetLobe: 'brain-frontal',
    chain: ['Left Motor Cortex', 'Medulla Decussation', 'Spinal Cord', 'Ca²⁺ Sarcomere', 'Finger Flexion'],
    outcome: 'Upper motor neurons cross to the opposite side and release ACh + Ca²⁺ in arm muscle.',
  },
  {
    id: 'balance',
    label: 'Stand on One Foot',
    targetLobe: 'brain-cerebellum',
    chain: ['Inner Ear Balance', 'Parietal Joint Sense', 'Cerebellum Vermis', 'Purkinje Correction', 'Steady Posture'],
    outcome: 'Cerebellum continuously adjusts muscle tone on the same side so you stay upright.',
  },
  {
    id: 'breath',
    label: 'Hold Breath 25s (CO₂ ↑)',
    targetLobe: 'brain-stem',
    chain: ['CO₂ + H₂O → H⁺', 'Medulla Chemoreceptor', 'Phrenic Nerve', 'Diaphragm Contracts', 'Deep Breath In'],
    outcome: 'Brainstem automatically overrides breath-holding to restore O₂ and blow off CO₂.',
  },
];

export function OrganLabModal({
  organId,
  vitals,
  onClose,
  onSelectOrgan,
  onOpenImaging,
  onOpenBPLab,
}: OrganLabModalProps) {
  const organ = ANATOMY_SYSTEMS[organId];
  const [activeSubPartId, setActiveSubPartId] = useState<string>(organ.subParts[0]?.id ?? '');
  const [pickedQuiz, setPickedQuiz] = useState<number | null>(null);

  // Interactive Experiment States inside Pop-Up
  const [brainStimId, setBrainStimId] = useState<string>('speech');
  const [renalMap, setRenalMap] = useState<number>(vitals.map);
  const [hydration, setHydration] = useState<'dehydrated' | 'balanced' | 'overhydrated'>('balanced');
  const [airwayMode, setAirwayMode] = useState<'normal' | 'asthma' | 'inhaler'>('normal');
  const [mealGlucose, setMealGlucose] = useState<number>(92);
  const [sarcomerePct, setSarcomerePct] = useState<number>(40);
  const [spo2Test, setSpo2Test] = useState<number>(98);
  const [cuffMmHg, setCuffMmHg] = useState<number>(145);

  useEffect(() => {
    setActiveSubPartId(organ.subParts[0]?.id ?? '');
    setPickedQuiz(null);
    const matchingStim = BRAIN_STIMULI.find((s) => s.targetLobe === organId);
    if (matchingStim) setBrainStimId(matchingStim.id);
  }, [organ, organId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const activeSubPart =
    organ.subParts.find((sp) => sp.id === activeSubPartId) ?? organ.subParts[0];

  const isBrain = organId.startsWith('brain-');
  const isGI =
    organId === 'liver' ||
    organId === 'stomach' ||
    organId === 'pancreas' ||
    organId === 'spleen';

  // Kidney math
  const hydBonus = hydration === 'dehydrated' ? -24 : hydration === 'overhydrated' ? 28 : 0;
  const gfr =
    renalMap < 65
      ? Math.max(18, Math.round((renalMap / 65) * 68))
      : Math.min(135, Math.max(85, Math.round(95 + (renalMap - 70) * 0.55)));
  const urineHr = Math.max(8, Math.round((gfr / 110) * 55 + hydBonus));
  const raasOn = renalMap < 75 || hydration === 'dehydrated';

  // Lungs math
  const lungRadiusPct = airwayMode === 'asthma' ? 42 : airwayMode === 'inhaler' ? 88 : 100;
  const lungSpo2 = airwayMode === 'asthma' ? 87 : airwayMode === 'inhaler' ? 96 : 99;
  const lungFev = airwayMode === 'asthma' ? 52 : airwayMode === 'inhaler' ? 78 : 83;

  // GI hormone math
  const giInsulin = mealGlucose > 110 ? Math.min(100, Math.round((mealGlucose - 100) * 1.1)) : 18;
  const giGlucagon = mealGlucose < 75 ? Math.min(100, Math.round((85 - mealGlucose) * 2.4)) : 15;

  // BP cuff math
  const bpClass = classifyBloodPressure(vitals.systolicBP, vitals.diastolicBP);
  const korotkoffActive = cuffMmHg <= vitals.systolicBP && cuffMmHg >= vitals.diastolicBP;

  const activeStimulus =
    BRAIN_STIMULI.find((s) => s.id === brainStimId) ?? BRAIN_STIMULI[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`${organ.name} Interactive Lab`}
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500">
              Hands-On Patient Lab · {organ.system}
            </p>
            <h2 className="truncate font-display text-lg font-bold text-slate-900 sm:text-xl">
              {organ.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenImaging();
              }}
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:inline-flex"
            >
              View Real Scan
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lab popup"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>
          </div>
        </div>

        {/* Modal Body: 2 Visual Columns */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 lg:grid-cols-12">
          {/* Left Column: Visual Atlas + Clickable Sub-Parts & Connections */}
          <div className="flex flex-col gap-3.5 lg:col-span-6">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5">
              <p className="text-xs font-medium leading-relaxed text-slate-900">
                <strong className="text-[#1D63ED]">Core Job:</strong> {organ.coreTakeaway}
              </p>
            </div>

            <InteractiveOrganDiagram
              organId={organId}
              activeSubPartId={activeSubPart?.id ?? ''}
              onSelectSubPart={setActiveSubPartId}
              onSelectOrgan={(id) => onSelectOrgan(id)}
            />

            {/* Sub-Parts Explorer Card */}
            {organ.subParts.length > 0 && activeSubPart && (
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold text-slate-600">
                  Click any structure inside {organ.shortName} to see what it does & connects to:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {organ.subParts.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setActiveSubPartId(sp.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        sp.id === activeSubPart.id
                          ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {sp.name}
                    </button>
                  ))}
                </div>
                <div className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="text-xs font-bold text-slate-900">{activeSubPart.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    <strong>What it does:</strong> {activeSubPart.role}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1D63ED]">
                    <strong>Connected to:</strong> {activeSubPart.connectedTo}
                  </p>
                </div>
              </div>
            )}

            {/* Jump to Connected Organs */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <GitBranch className="h-3.5 w-3.5 text-[#1D63ED]" />
                <span>Jump to Connected Body Organs:</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {organ.connectedTo.map((conn) => (
                  <button
                    key={conn.id}
                    type="button"
                    onClick={() => onSelectOrgan(conn.id)}
                    title={conn.relation}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:border-[#1D63ED] hover:text-[#1D63ED]"
                  >
                    → {ANATOMY_SYSTEMS[conn.id].shortName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Hands-On Playable Lab Experiment + OK/Warning + Quick Check */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {/* Playable Experiment Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D63ED]">
                <Sparkles className="h-4 w-4" />
                <span>Interactive Patient Experiment</span>
              </div>

              {/* A. BRAIN STIMULUS RUNNER */}
              {isBrain && (
                <div className="mt-3 flex flex-col gap-3">
                  <p className="text-xs text-slate-600">
                    Trigger a real stimulus on the patient and trace the live neural path:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {BRAIN_STIMULI.map((stim) => (
                      <button
                        key={stim.id}
                        type="button"
                        onClick={() => {
                          setBrainStimId(stim.id);
                          onSelectOrgan(stim.targetLobe);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          stim.id === activeStimulus.id
                            ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Zap className="h-3 w-3" />
                        {stim.label}
                      </button>
                    ))}
                  </div>

                  {/* Animated / Highlighted Step Chain */}
                  <div className="rounded-xl border border-blue-200 bg-white p-3">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Active Pathway Fired:
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {activeStimulus.chain.map((step, i) => (
                        <span key={step} className="inline-flex items-center gap-1">
                          <span className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-semibold text-[#1D63ED] border border-blue-200">
                            {i + 1}. {step}
                          </span>
                          {i < activeStimulus.chain.length - 1 && (
                            <span className="text-xs font-bold text-amber-500">→</span>
                          )}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                      {activeStimulus.outcome}
                    </p>
                  </div>
                </div>
              )}

              {/* B. KIDNEY FILTRATION & URINE BAG LAB */}
              {organId === 'kidneys' && (
                <div className="mt-3 flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-[11px] text-slate-500">Glomerular GFR</p>
                      <p className="mt-0.5 font-mono text-xl font-bold text-[#1D63ED] tabular-nums">
                        {gfr} <span className="text-xs font-normal">mL/m</span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-[11px] text-slate-500">Urine Bag Output</p>
                      <p
                        className={`mt-0.5 font-mono text-xl font-bold tabular-nums ${
                          urineHr < 30 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {urineHr} <span className="text-xs font-normal">mL/hr</span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-[11px] text-slate-500">RAAS (Renin BP)</p>
                      <p
                        className={`mt-1 text-xs font-bold ${
                          raasOn ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {raasOn ? '▲ ACTIVE (Raising BP)' : '● Baseline'}
                      </p>
                    </div>
                  </div>

                  {/* Visual Urine Bag Meter */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        Hourly Urine Output Target (≥ 30 mL/hr)
                      </span>
                      <span className="font-mono font-semibold text-slate-900">
                        {urineHr < 30 ? '✖ Low Output Alert' : '● Adequate Output'}
                      </span>
                    </div>
                    <div className="mt-2 h-4 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          urineHr < 30 ? 'bg-rose-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${Math.min(100, (urineHr / 100) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'dehydrated', label: 'Dehydrated' },
                        { id: 'balanced', label: 'Hydrated OK' },
                        { id: 'overhydrated', label: 'IV Fluids +' },
                      ] as const
                    ).map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setHydration(h.id)}
                        className={`rounded-lg border py-2 text-xs font-medium ${
                          hydration === h.id
                            ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="modal-kidney-map" className="font-medium text-slate-700">
                        Incoming Blood Pressure (MAP)
                      </label>
                      <span className="font-mono font-semibold text-slate-900">{renalMap} mmHg</span>
                    </div>
                    <input
                      id="modal-kidney-map"
                      type="range"
                      min={50}
                      max={125}
                      value={renalMap}
                      onChange={(e) => setRenalMap(Number(e.target.value))}
                      className="biomed-slider mt-1.5 w-full"
                    />
                  </div>
                </div>
              )}

              {/* C. LUNGS BRONCHIAL & ALVEOLAR LAB */}
              {organId === 'lungs' && (
                <div className="mt-3 flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'normal', label: 'Normal Airway' },
                        { id: 'asthma', label: 'Trigger Asthma' },
                        { id: 'inhaler', label: 'Give Inhaler' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setAirwayMode(m.id)}
                        className={`rounded-lg border py-2 text-xs font-medium ${
                          airwayMode === m.id
                            ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div>
                      <p className="text-[11px] text-slate-500">Airway Openness</p>
                      <p className="font-mono text-lg font-bold text-[#1D63ED]">{lungRadiusPct}%</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Blood O₂ (SpO₂)</p>
                      <p
                        className={`font-mono text-lg font-bold ${
                          lungSpo2 < 90 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {lungSpo2}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">FEV₁/FVC Ratio</p>
                      <p className="font-mono text-lg font-bold text-slate-900">{lungFev}%</p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {airwayMode === 'asthma'
                      ? '✖ Smooth muscle spasm halves bronchiole radius → resistance jumps 16× and O₂ drops to 87%.'
                      : airwayMode === 'inhaler'
                        ? '● β₂ bronchodilator relaxes airway smooth muscle, restoring O₂ saturation and airflow!'
                        : '● Clear alveolar-capillary gas exchange keeps arterial blood 99% oxygen-saturated.'}
                  </p>
                </div>
              )}

              {/* D. HEART & BP CUFF LAB */}
              {(organId === 'heart' || organId === 'brachial' || organId === 'carotid-radial') && (
                <div className="mt-3 flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div>
                      <p className="text-[11px] text-slate-500">Blood Pressure</p>
                      <p className="font-mono text-base font-bold text-slate-900">
                        {vitals.systolicBP}/{vitals.diastolicBP}
                      </p>
                      <p className="text-[10px] text-[#1D63ED]">{bpClass.shortStatus}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Cardiac Output</p>
                      <p className="font-mono text-base font-bold text-[#1D63ED]">
                        {vitals.cardiacOutput} L/m
                      </p>
                      <p className="text-[10px] text-slate-500">HR {vitals.heartRate} BPM</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Cuff Sound</p>
                      <p
                        className={`text-xs font-bold ${
                          korotkoffActive ? 'text-[#1D63ED]' : 'text-slate-500'
                        }`}
                      >
                        {korotkoffActive ? '● Tap (Flowing)' : 'Silent'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="modal-cuff" className="font-medium text-slate-700">
                        Test Cuff Release Valve
                      </label>
                      <span className="font-mono font-semibold text-slate-900">{cuffMmHg} mmHg</span>
                    </div>
                    <input
                      id="modal-cuff"
                      type="range"
                      min={50}
                      max={190}
                      value={cuffMmHg}
                      onChange={(e) => setCuffMmHg(Number(e.target.value))}
                      className="biomed-slider mt-1.5 w-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBPLab();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D63ED] py-2 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Open Full Audio BP Cuff Simulator →
                  </button>
                </div>
              )}

              {/* E. GI / METABOLIC LAB */}
              {isGI && (
                <div className="mt-3 flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Fasting (65)', val: 65 },
                      { label: 'Normal (92)', val: 92 },
                      { label: 'Sweet Meal (165)', val: 165 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setMealGlucose(preset.val)}
                        className={`rounded-lg border py-1.5 text-xs font-medium ${
                          mealGlucose === preset.val
                            ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <input
                    aria-label="Simulate blood sugar mg/dL"
                    type="range"
                    min={50}
                    max={200}
                    value={mealGlucose}
                    onChange={(e) => setMealGlucose(Number(e.target.value))}
                    className="biomed-slider w-full"
                  />
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div>
                      <p className="text-[11px] text-slate-500">Insulin (Lowers Sugar)</p>
                      <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#1D63ED]" style={{ width: `${giInsulin}%` }} />
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Glucagon (Raises Sugar)</p>
                      <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-amber-500" style={{ width: `${giGlucagon}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* F. MUSCLE & SKELETAL LAB */}
              {(organId === 'muscle' || organId === 'skeletal') && (
                <div className="mt-3 flex flex-col gap-3">
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">Muscle Ca²⁺ + ATP Pull</span>
                      <span className="font-mono font-semibold text-[#1D63ED]">{sarcomerePct}%</span>
                    </div>
                    <input
                      aria-label="Sarcomere pull"
                      type="range"
                      min={0}
                      max={100}
                      value={sarcomerePct}
                      onChange={(e) => setSarcomerePct(Number(e.target.value))}
                      className="biomed-slider mt-1 w-full"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">Blood O₂ → Kidney EPO Signal</span>
                      <span className="font-mono font-semibold text-slate-900">SpO₂ {spo2Test}%</span>
                    </div>
                    <input
                      aria-label="Blood O2 saturation"
                      type="range"
                      min={78}
                      max={100}
                      value={spo2Test}
                      onChange={(e) => setSpo2Test(Number(e.target.value))}
                      className="biomed-slider mt-1 w-full"
                    />
                    <p className="mt-1 text-[11px] text-slate-600">
                      {spo2Test < 92
                        ? '▲ Kidneys release EPO → Red Bone Marrow ramps up new Red Blood Cells!'
                        : '● Normal oxygenation keeps RBC marrow production balanced at ~2M/sec.'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* OK vs Warning Side-by-Side */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <p className="text-[11px] font-bold text-emerald-800">Normal Healthy (OK)</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-800">
                  {organ.healthyVsWarning.ok}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                <p className="text-[11px] font-bold text-rose-800">Warning / Alert Sign</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-800">
                  {organ.healthyVsWarning.warning}
                </p>
              </div>
            </div>

            {/* Nursing Landmark Tip */}
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                <Activity className="h-3.5 w-3.5 text-[#1D63ED]" />
                <span>Clinical Assessment Tip</span>
              </div>
              <p className="mt-1">{organ.nursingTip}</p>
            </div>

            {/* Quick Understanding Check */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <HelpCircle className="h-3.5 w-3.5 text-[#1D63ED]" />
                <span>Quick Lab Check</span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-900">
                {organ.quickCheck.question}
              </p>
              <div className="mt-2 flex flex-col gap-1.5">
                {organ.quickCheck.options.map((opt, idx) => {
                  const isRight = idx === organ.quickCheck.correctIndex;
                  const isPicked = pickedQuiz === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPickedQuiz(idx)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        pickedQuiz !== null
                          ? isRight
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                            : isPicked
                              ? 'border-rose-400 bg-rose-50 text-rose-900'
                              : 'border-slate-200 bg-white text-slate-400'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D63ED]'
                      }`}
                    >
                      <span>{opt}</span>
                      {pickedQuiz !== null && isRight && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {pickedQuiz !== null && isPicked && !isRight && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>
              {pickedQuiz !== null && (
                <p className="mt-2 text-xs text-slate-700">{organ.quickCheck.takeaway}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
