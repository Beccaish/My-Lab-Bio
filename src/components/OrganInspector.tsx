import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  HelpCircle,
  Maximize2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ANATOMY_SYSTEMS,
  classifyBloodPressure,
  classifyHeartRate,
  classifyOxygen,
  ComputedVitals,
  OrganId,
  PHYSIOLOGY_SCENARIOS,
  ScenarioId,
} from '../data/biomedData';
import { InteractiveOrganDiagram } from './InteractiveOrganDiagram';

interface OrganInspectorProps {
  organId: OrganId;
  vitals: ComputedVitals;
  scenarioId: ScenarioId;
  isDeepDive: boolean;
  onSelectOrgan: (id: OrganId, options?: { deepDive?: boolean }) => void;
  onResetOverview: () => void;
  onOpenLabModal: () => void;
  onOpenBPLab: () => void;
  onOpenPhysiologyLab: () => void;
  onOpenImagingPlate: () => void;
}

type InspectorTab = 'learn' | 'mechanism' | 'scan';

export function OrganInspector({
  organId,
  vitals,
  scenarioId,
  isDeepDive,
  onSelectOrgan,
  onResetOverview,
  onOpenLabModal,
  onOpenBPLab,
  onOpenPhysiologyLab,
  onOpenImagingPlate,
}: OrganInspectorProps) {
  const [tab, setTab] = useState<InspectorTab>('learn');
  const [sarcomerePct, setSarcomerePct] = useState(35);
  const [apProgress, setApProgress] = useState(42);
  const [glucoseMgDl, setGlucoseMgDl] = useState(92);
  const [renalMap, setRenalMap] = useState(92);
  const [hydration, setHydration] = useState<'dehydrated' | 'balanced' | 'overhydrated'>('balanced');
  const [marrowSpo2, setMarrowSpo2] = useState(98);
  const [quickPicks, setQuickPicks] = useState<Record<string, number>>({});
  const [activeSubPartId, setActiveSubPartId] = useState<string>(
    ANATOMY_SYSTEMS[organId].subParts[0]?.id ?? ''
  );
  const [scanError, setScanError] = useState(false);

  useEffect(() => {
    setScanError(false);
    setActiveSubPartId(ANATOMY_SYSTEMS[organId].subParts[0]?.id ?? '');
  }, [organId]);

  useEffect(() => {
    setRenalMap(vitals.map);
    setMarrowSpo2(Math.round(vitals.spo2));
  }, [vitals.map, vitals.spo2]);

  const organ = ANATOMY_SYSTEMS[organId];
  const activeSubPart =
    organ.subParts.find((sp) => sp.id === activeSubPartId) ?? organ.subParts[0];
  const scenario = PHYSIOLOGY_SCENARIOS[scenarioId];
  const bpClass = classifyBloodPressure(vitals.systolicBP, vitals.diastolicBP);
  const hrClass = classifyHeartRate(vitals.heartRate);
  const o2Class = classifyOxygen(vitals.spo2);

  const statusTone =
    scenario.statusType === 'nominal'
      ? 'text-emerald-700'
      : scenario.statusType === 'compensating'
        ? 'text-amber-700'
        : 'text-rose-700';

  const getOrganVitalCheck = (): {
    label: string;
    toneClass: string;
    detail: string;
  } => {
    if (organId === 'lungs') {
      if (vitals.spo2 < 90 || vitals.fev1FvcRatio < 0.7) {
        return {
          label: `✖ Alert · Bronchospasm / Hypoxemia (SpO₂ ${vitals.spo2}%, FEV₁/FVC ${(vitals.fev1FvcRatio * 100).toFixed(0)}%)`,
          toneClass: 'border-rose-200 bg-rose-50/80 text-rose-800',
          detail: 'Airway narrowing reduces alveolar ventilation; bronchodilator & O₂ indicated.',
        };
      }
      if (vitals.spo2 < 95 || vitals.respiratoryRate > 22) {
        return {
          label: `▲ Warning · Compensatory Breathing (RR ${vitals.respiratoryRate}/min, SpO₂ ${vitals.spo2}%)`,
          toneClass: 'border-amber-200 bg-amber-50/80 text-amber-900',
          detail: 'Respiratory center increasing ventilation rate to protect oxygen delivery.',
        };
      }
      return {
        label: `● OK · Clear Gas Exchange (SpO₂ ${vitals.spo2}%, RR ${vitals.respiratoryRate}/min)`,
        toneClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        detail: 'Ventilation and alveolar capillary O₂ diffusion are within normal resting range.',
      };
    }

    if (organId === 'heart' || organId === 'brachial' || organId === 'carotid-radial') {
      const hasAlert = bpClass.shortStatus === 'Alert';
      const hasWarn = bpClass.shortStatus === 'Warning' || hrClass.shortStatus === 'Warning';
      return {
        label: `${hasAlert ? '✖ Alert' : hasWarn ? '▲ Warning' : '● OK'} · BP ${vitals.systolicBP}/${vitals.diastolicBP} mmHg · HR ${vitals.heartRate} BPM`,
        toneClass: hasAlert
          ? 'border-rose-200 bg-rose-50/80 text-rose-800'
          : hasWarn
            ? 'border-amber-200 bg-amber-50/80 text-amber-900'
            : 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        detail: `${bpClass.category} · ${hrClass.category}. MAP is ${vitals.map} mmHg (target ≥ 65 mmHg).`,
      };
    }

    if (organId === 'kidneys') {
      return {
        label:
          vitals.map < 65
            ? `✖ Alert · Low Renal Perfusion (MAP ${vitals.map} mmHg)`
            : vitals.systolicBP >= 140
              ? `▲ Warning · High Filtration Pressure (BP ${vitals.systolicBP}/${vitals.diastolicBP})`
              : `● OK · Adequate Glomerular Perfusion (MAP ${vitals.map} mmHg)`,
        toneClass:
          vitals.map < 65
            ? 'border-rose-200 bg-rose-50/80 text-rose-800'
            : vitals.systolicBP >= 140
              ? 'border-amber-200 bg-amber-50/80 text-amber-900'
              : 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        detail:
          vitals.map < 65
            ? 'MAP < 65 mmHg drops filtration and activates RAAS to raise BP.'
            : 'MAP ≥ 65 mmHg keeps ~125 mL/min filtration and ≥ 30 mL/hr urine output.',
      };
    }

    if (organId.startsWith('brain-')) {
      return {
        label: `${o2Class.shortStatus === 'Alert' ? '✖ Alert' : o2Class.shortStatus === 'Warning' ? '▲ Warning' : '● OK'} · Cerebral O₂ (${vitals.spo2}%) & MAP ${vitals.map} mmHg`,
        toneClass:
          o2Class.shortStatus === 'Alert'
            ? 'border-rose-200 bg-rose-50/80 text-rose-800'
            : o2Class.shortStatus === 'Warning'
              ? 'border-amber-200 bg-amber-50/80 text-amber-900'
              : 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        detail:
          vitals.spo2 < 90
            ? 'Neurons consume ~20% of resting O₂; hypoxia risks confusion and slowed cognition.'
            : 'Cerebral autoregulation and arterial oxygen supply support normal cortical activity.',
      };
    }

    return {
      label: scenario.statusLabel,
      toneClass:
        scenario.statusType === 'alert'
          ? 'border-rose-200 bg-rose-50/80 text-rose-800'
          : scenario.statusType === 'compensating'
            ? 'border-amber-200 bg-amber-50/80 text-amber-900'
            : 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
      detail: `System perfused at MAP ${vitals.map} mmHg, arterial pH ${vitals.arterialPh}, SpO₂ ${vitals.spo2}%.`,
    };
  };

  const organCheck = getOrganVitalCheck();

  const getActionPotentialStage = (p: number) => {
    if (p < 20) {
      return {
        mv: -70,
        stage: 'Resting Membrane Potential',
        channels: 'Na⁺/K⁺ ATPase pump (3 Na⁺ out, 2 K⁺ in) keeps neuron ready at -70 mV.',
      };
    }
    if (p < 35) {
      return {
        mv: -55,
        stage: 'Threshold Reached (-55 mV)',
        channels: 'Stimulus depolarizes axon hillock to -55 mV, snapping open Na⁺ channels.',
      };
    }
    if (p < 55) {
      return {
        mv: Math.round(-55 + ((p - 35) / 20) * 85),
        stage: 'Rapid Depolarization (+30 mV spike)',
        channels: 'Na⁺ rushes into the cell, firing the all-or-none electrical impulse.',
      };
    }
    if (p < 78) {
      return {
        mv: Math.round(30 - ((p - 55) / 23) * 105),
        stage: 'Repolarization',
        channels: 'Na⁺ gates close and K⁺ channels open, letting K⁺ exit to reset voltage.',
      };
    }
    if (p < 92) {
      return {
        mv: -85,
        stage: 'Refractory Overshoot',
        channels: 'Brief -85 mV dip prevents the signal from traveling backward.',
      };
    }
    return {
      mv: -70,
      stage: 'Restored Baseline',
      channels: 'K⁺ channels close; neuron is ready for the next impulse.',
    };
  };

  const apState = getActionPotentialStage(apProgress);

  const glucoseState =
    glucoseMgDl < 70
      ? {
          status: '▼ Hypoglycemia (< 70 mg/dL)',
          tone: 'text-amber-700',
          hormone: 'Glucagon (Pancreatic α-cells)',
          action: 'Signals the Liver to break down glycogen and release glucose into blood.',
        }
      : glucoseMgDl <= 110
        ? {
            status: '● OK · Euglycemic Baseline (70–110 mg/dL)',
            tone: 'text-emerald-700',
            hormone: 'Balanced Insulin / Glucagon',
            action: 'Steady fuel feeds the brain (~120 g/day) and resting muscles.',
          }
        : {
            status: '▲ Hyperglycemia (> 110 mg/dL)',
            tone: 'text-sky-700',
            hormone: 'Insulin (Pancreatic β-cells)',
            action: 'Opens GLUT4 doors in Muscle & Liver so sugar moves out of blood into cells.',
          };

  // Kidney interactive computation
  const hydrationOffset = hydration === 'dehydrated' ? -24 : hydration === 'overhydrated' ? 28 : 0;
  const effectiveGfr =
    renalMap < 65
      ? Math.max(18, Math.round((renalMap / 65) * 68))
      : renalMap <= 115
        ? Math.min(135, Math.max(85, Math.round(95 + (renalMap - 70) * 0.6)))
        : Math.max(92, Math.round(125 - (renalMap - 115) * 0.4));
  const urineMlHr = Math.max(
    8,
    Math.round((effectiveGfr / 110) * 55 + hydrationOffset)
  );
  const raasActive = renalMap < 75 || hydration === 'dehydrated';
  const kidneyLabStatus =
    urineMlHr < 30 || renalMap < 65
      ? {
          badge: '✖ Alert · Oliguria (< 30 mL/hr)',
          tone: 'text-rose-700',
          summary:
            'Low pressure or dehydration drops filtration. Kidneys trigger RAAS (Renin → Angiotensin II → Aldosterone) + ADH to hold water and constrict arteries to raise BP.',
        }
      : renalMap > 110
        ? {
            badge: '▲ Warning · High Glomerular Load',
            tone: 'text-amber-700',
            summary:
              'High systemic BP pounds delicate glomeruli. Over years, untreated high BP scars nephrons and causes kidney disease.',
          }
        : {
            badge: '● OK · Normal Filtration & Output',
            tone: 'text-emerald-700',
            summary:
              'Healthy MAP (70–105 mmHg) keeps GFR near 90–125 mL/min and urine ≥ 30 mL/hr while clearing urea and balancing Na⁺/K⁺.',
          };

  const isBrain = organId.startsWith('brain-');
  const isGI = organId === 'pancreas' || organId === 'liver' || organId === 'stomach';
  const isClinicalVitals = organId === 'brachial' || organId === 'carotid-radial';
  const pickedCheck = quickPicks[organId];

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5">
      {/* Header */}
      <div className="border-b border-slate-100 pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>{organ.system}</span>
          <span className={`font-medium ${statusTone}`}>{scenario.statusLabel}</span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">
            {organ.name}
          </h2>
          {isDeepDive && (
            <button
              type="button"
              onClick={onResetOverview}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3 w-3" />
              Overview
            </button>
          )}
        </div>

        {/* Inspector Tab Switcher */}
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'learn', label: 'Learn & Test' },
              { id: 'mechanism', label: 'Deep Bio' },
              { id: 'scan', label: 'Diagnostic' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="mt-4 flex flex-1 flex-col gap-3.5 overflow-y-auto pr-0.5">
        {tab === 'learn' && (
          <>
            {/* 1. Visual Action CTA + Immediate 1-Line Takeaway */}
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1D63ED]">
                  {organ.shortName} · Core Job
                </p>
                <button
                  type="button"
                  onClick={onOpenLabModal}
                  className="inline-flex items-center gap-1 rounded-md bg-[#1D63ED] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                >
                  <Sparkles className="h-3 w-3" />
                  Lab Pop-Up
                </button>
              </div>
              <p className="mt-1 text-xs font-medium leading-relaxed text-slate-900">
                {organ.coreTakeaway}
              </p>
            </div>

            {/* 2. Interactive Visual Atlas (Highlights where part sits & what connects where) */}
            <InteractiveOrganDiagram
              organId={organId}
              activeSubPartId={activeSubPart?.id ?? ''}
              onSelectSubPart={setActiveSubPartId}
              onSelectOrgan={(id) => onSelectOrgan(id, { deepDive: true })}
            />

            {/* 3. Clickable Sub-Parts Breakdown: What Each Sub-Part Does & Connects To */}
            {organ.subParts.length > 0 && activeSubPart && (
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold text-slate-600">
                  Parts Inside {organ.shortName} (Click each part to learn)
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {organ.subParts.map((sp) => {
                    const active = sp.id === activeSubPart.id;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setActiveSubPartId(sp.id)}
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {sp.name}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                  <p className="text-xs font-semibold text-slate-900">{activeSubPart.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Does:</strong> {activeSubPart.role}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1D63ED]">
                    <strong className="text-slate-900">Connected to:</strong>{' '}
                    {activeSubPart.connectedTo}
                  </p>
                </div>
              </div>
            )}

            {/* 4. Live Status Check synced with Scenario */}
            <div className={`rounded-xl border p-3 ${organCheck.toneClass}`}>
              <p className="text-xs font-semibold">{organCheck.label}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed opacity-90">{organCheck.detail}</p>
            </div>

            {/* 3. Interactive "Test & See What Happens" Experiment right on Default View */}
            {organId === 'kidneys' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">
                    Test Kidney Filtration & BP Link
                  </span>
                  <span className={`font-semibold ${kidneyLabStatus.tone}`}>
                    {kidneyLabStatus.badge}
                  </span>
                </div>

                {/* Live Kidney Outputs */}
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="text-[10px] text-slate-500">Filtration (GFR)</p>
                    <p className="font-mono text-sm font-semibold text-[#1D63ED] tabular-nums">
                      {effectiveGfr} <span className="text-[10px] font-normal">mL/m</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="text-[10px] text-slate-500">Urine Output</p>
                    <p
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        urineMlHr < 30 ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {urineMlHr} <span className="text-[10px] font-normal">mL/hr</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="text-[10px] text-slate-500">RAAS / Renin</p>
                    <p
                      className={`text-xs font-semibold ${
                        raasActive ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {raasActive ? 'ON (Raising BP)' : 'Baseline'}
                    </p>
                  </div>
                </div>

                {/* Hydration Buttons */}
                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'dehydrated', label: 'Dehydrated' },
                      { id: 'balanced', label: 'Balanced OK' },
                      { id: 'overhydrated', label: 'High Fluid' },
                    ] as const
                  ).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setHydration(h.id)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        hydration === h.id
                          ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>

                {/* Arterial MAP Slider */}
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <label htmlFor="kidney-map-slider" className="font-medium text-slate-700">
                      Test Incoming Arterial Pressure (MAP)
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {renalMap} mmHg
                    </span>
                  </div>
                  <input
                    id="kidney-map-slider"
                    type="range"
                    min={50}
                    max={125}
                    value={renalMap}
                    onChange={(e) => setRenalMap(Number(e.target.value))}
                    className="biomed-slider mt-1.5 w-full"
                  />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                  {kidneyLabStatus.summary}
                </p>
              </div>
            )}

            {isClinicalVitals && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <p className="text-[10px] text-slate-500">Live BP</p>
                    <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {vitals.systolicBP}/{vitals.diastolicBP}
                    </p>
                    <p className="text-[10px] font-medium text-[#1D63ED]">{bpClass.category}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <p className="text-[10px] text-slate-500">Pulse Pressure / MAP</p>
                    <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {vitals.systolicBP - vitals.diastolicBP} · {vitals.map}
                    </p>
                    <p className="text-[10px] text-slate-600">{hrClass.category}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenBPLab}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D63ED] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Open BP Cuff & Korotkoff Simulator
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {organId === 'lungs' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="text-[10px] text-slate-500">SpO₂</p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {vitals.spo2}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="text-[10px] text-slate-500">Airflow Ratio</p>
                    <p className="font-mono text-sm font-semibold text-[#1D63ED] tabular-nums">
                      {(vitals.fev1FvcRatio * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="text-[10px] text-slate-500">Ventilation</p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {vitals.minuteVentilation} L/m
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      vitals.fev1FvcRatio < 0.7 ? 'bg-rose-600' : 'bg-[#1D63ED]'
                    }`}
                    style={{ width: `${Math.min(100, vitals.fev1FvcRatio * 100)}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={onOpenPhysiologyLab}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D63ED] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Open Spirometry & Bohr Effect Lab
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {organId === 'heart' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-700">Live Cardiac Output</span>
                  <span className="font-mono text-lg font-semibold text-[#1D63ED] tabular-nums">
                    {vitals.cardiacOutput} L/min
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                  {vitals.heartRate} BPM × {vitals.strokeVolume} mL Stroke Volume · MAP {vitals.map} mmHg
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                  <strong>S₁ (“Lub”):</strong> AV valves shut · <strong>S₂ (“Dub”):</strong> Semilunar valves shut.
                </p>
              </div>
            )}

            {isBrain && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{apState.stage}</span>
                  <span className="font-mono font-semibold text-[#1D63ED] tabular-nums">
                    {apState.mv > 0 ? `+${apState.mv}` : apState.mv} mV
                  </span>
                </div>
                <svg viewBox="0 0 260 88" className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-1.5">
                  <line x1="15" y1="64" x2="250" y2="64" stroke="#CBD5E1" strokeDasharray="3 3" />
                  <line x1="15" y1="49" x2="250" y2="49" stroke="#F59E0B" strokeDasharray="2 2" />
                  <path
                    d="M 15 64 L 65 64 Q 82 62 92 49 L 116 12 L 155 66 Q 185 80 215 64 L 250 64"
                    fill="none"
                    stroke="#1D63ED"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={15 + (apProgress / 100) * 235}
                    cy={64 - ((apState.mv + 70) / 100) * 52}
                    r="4.5"
                    fill="#DC2626"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                </svg>
                <input
                  aria-label="Scrub neural action potential"
                  type="range"
                  min={0}
                  max={100}
                  value={apProgress}
                  onChange={(e) => setApProgress(Number(e.target.value))}
                  className="biomed-slider mt-2 w-full"
                />
                <p className="mt-1 text-[11px] text-slate-600">{apState.channels}</p>
              </div>
            )}

            {organId === 'muscle' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">Test Sarcomere Contraction</span>
                  <span className="font-mono font-semibold text-[#1D63ED] tabular-nums">
                    {sarcomerePct}%
                  </span>
                </div>
                <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
                  <div className="relative flex h-24 w-full items-center justify-center overflow-hidden">
                    {!scanError ? (
                      <img
                        src="./src/assets/images/microscopy_sarcomere_muscle_1796639361457.jpg"
                        alt="Transmission electron micrograph of skeletal muscle sarcomeres showing Z-discs and actin-myosin filaments"
                        referrerPolicy="no-referrer"
                        onError={() => setScanError(true)}
                        style={{
                          transform: `scaleX(${1 - (sarcomerePct / 100) * 0.24}) scaleY(${1 + (sarcomerePct / 100) * 0.1})`,
                        }}
                        className="h-full w-full object-cover transition-transform duration-150"
                      />
                    ) : (
                      <span className="text-[11px] text-slate-300">
                        TEM Sarcomere Micrograph
                      </span>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-slate-950/75 px-2.5 py-1 text-[10px] font-medium text-white">
                      <span>TEM Micrograph · Z-Disc Overlap</span>
                      <span className="font-mono text-sky-300">
                        {Math.round(100 - sarcomerePct * 0.25)}% Rest Length
                      </span>
                    </div>
                  </div>
                </div>
                <input
                  aria-label="Sarcomere contraction slider"
                  type="range"
                  min={0}
                  max={100}
                  value={sarcomerePct}
                  onChange={(e) => setSarcomerePct(Number(e.target.value))}
                  className="biomed-slider mt-2 w-full"
                />
                <p className="mt-1 text-[11px] text-slate-600">
                  {sarcomerePct < 25
                    ? 'Relaxed: Troponin blocks actin binding.'
                    : 'Ca²⁺ + ATP cross-bridging pulls actin Z-discs inward.'}
                </p>
              </div>
            )}

            {(organId === 'skeletal' || organId === 'spleen') && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">Test Oxygen → EPO → Marrow Loop</span>
                  <span className="font-mono font-semibold text-[#1D63ED] tabular-nums">
                    SpO₂ {marrowSpo2}%
                  </span>
                </div>
                <input
                  aria-label="Test arterial oxygen saturation"
                  type="range"
                  min={78}
                  max={100}
                  value={marrowSpo2}
                  onChange={(e) => setMarrowSpo2(Number(e.target.value))}
                  className="biomed-slider mt-2 w-full"
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                  {marrowSpo2 < 92
                    ? '▲ Low O₂ detected by Kidneys → EPO hormone spikes → Red Bone Marrow accelerates RBC production!'
                    : '● Normal O₂ keeps EPO steady while Marrow makes 2M RBCs/sec and Spleen recycles 120-day RBC iron.'}
                </p>
              </div>
            )}

            {isGI && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">Test Blood Glucose & Hormones</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {glucoseMgDl} mg/dL
                  </span>
                </div>
                <p className={`mt-1 text-xs font-semibold ${glucoseState.tone}`}>
                  {glucoseState.status} · {glucoseState.hormone}
                </p>
                <input
                  aria-label="Simulate blood glucose"
                  type="range"
                  min={50}
                  max={200}
                  value={glucoseMgDl}
                  onChange={(e) => setGlucoseMgDl(Number(e.target.value))}
                  className="biomed-slider mt-2 w-full"
                />
                <p className="mt-1 text-[11px] text-slate-600">{glucoseState.action}</p>
              </div>
            )}

            {/* Connected Systems moved to compact clickable chips */}

            {/* 5. Connected Systems: Click to Follow Pathway */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <GitBranch className="h-3.5 w-3.5 text-[#1D63ED]" />
                <span>Connected Systems (Click to Follow)</span>
              </div>
              <div className="mt-1.5 flex flex-col gap-1.5">
                {organ.connectedTo.map((conn) => {
                  const target = ANATOMY_SYSTEMS[conn.id];
                  return (
                    <button
                      key={conn.id}
                      type="button"
                      onClick={() => onSelectOrgan(conn.id, { deepDive: true })}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-[#1D63ED] hover:bg-blue-50/50"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900">→ {target.name}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                          {conn.relation}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-[#1D63ED]">
                        Jump →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. 1-Tap Understanding Check */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <HelpCircle className="h-3.5 w-3.5 text-[#1D63ED]" />
                <span>Quick Check: Did It Click?</span>
              </div>
              <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-900">
                {organ.quickCheck.question}
              </p>
              <div className="mt-2 flex flex-col gap-1.5">
                {organ.quickCheck.options.map((opt, idx) => {
                  const isPicked = pickedCheck === idx;
                  const isRight = idx === organ.quickCheck.correctIndex;
                  let optStyle = 'border-slate-200 bg-white text-slate-700 hover:border-[#1D63ED]';
                  if (pickedCheck !== undefined) {
                    if (isRight) {
                      optStyle = 'border-emerald-400 bg-emerald-50 text-emerald-900';
                    } else if (isPicked) {
                      optStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setQuickPicks((prev) => ({ ...prev, [organId]: idx }))}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${optStyle}`}
                    >
                      <span>{opt}</span>
                      {pickedCheck !== undefined && isRight && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      )}
                      {pickedCheck !== undefined && isPicked && !isRight && (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>
              {pickedCheck !== undefined && (
                <p className="mt-2 text-[11px] leading-relaxed text-slate-700">
                  {organ.quickCheck.takeaway}
                </p>
              )}
            </div>
          </>
        )}

        {tab === 'mechanism' && (
          <>
            {/* Anatomical Route (In -> Process -> Out) */}
            <div>
              <p className="text-xs font-semibold text-slate-600">
                Anatomical Route (In → Process → Out)
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[11px]">
                {organ.anatomicalRoute.map((step, idx) => (
                  <span key={step} className="inline-flex items-center gap-1">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-800">
                      {step}
                    </span>
                    {idx < organ.anatomicalRoute.length - 1 && (
                      <span className="text-slate-400">→</span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            {/* Healthy OK vs Warning Comparison */}
            <div className="grid grid-cols-1 gap-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                <p className="text-[11px] font-semibold text-emerald-800">Healthy Normal (OK)</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-800">
                  {organ.healthyVsWarning.ok}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                <p className="text-[11px] font-semibold text-rose-800">Clinical Warning Sign</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-800">
                  {organ.healthyVsWarning.warning}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-700">{organ.summary}</p>

            {/* Nursing / Clinical Assessment Tip */}
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-3.5">
              <p className="text-xs font-semibold text-[#1D63ED]">
                Nursing & Clinical Assessment
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{organ.nursingTip}</p>
            </div>

            {/* Key Structures */}
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Primary Structures</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {organ.structures.join(' · ')}
              </p>
            </div>

            {/* Live Equation / Concept */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs font-medium text-slate-500">{organ.keyEquation.label}</p>
              <p className="mt-1 font-mono text-xs font-semibold text-[#1D63ED]">
                {organ.keyEquation.formula}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {organ.keyEquation.note}
              </p>
            </div>

            {/* Homeostatic Feedback Loop */}
            <div>
              <h3 className="text-xs font-semibold text-slate-500">
                Homeostatic Negative Feedback Loop
              </h3>
              <div className="mt-2 grid grid-cols-1 gap-2">
                {(
                  [
                    ['1. Stimulus', organ.feedbackLoop.stimulus],
                    ['2. Receptor / Sensor', organ.feedbackLoop.sensor],
                    ['3. Control Center', organ.feedbackLoop.controlCenter],
                    ['4. Effector Response', organ.feedbackLoop.effector],
                  ] as const
                ).map(([step, text]) => (
                  <div
                    key={step}
                    className="rounded-lg border border-slate-200/80 bg-white px-3 py-2"
                  >
                    <p className="text-[11px] font-semibold text-[#1D63ED]">{step}</p>
                    <p className="mt-0.5 text-xs text-slate-700">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'scan' && (
          <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              {!scanError ? (
                <img
                  src={organ.diagnosticImage.src}
                  alt={organ.diagnosticImage.title}
                  referrerPolicy="no-referrer"
                  onError={() => setScanError(true)}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full items-center justify-center p-4 text-center text-xs text-slate-300">
                  {organ.diagnosticImage.title}
                </div>
              )}
            </div>
            <div>
              <p className="text-xs text-slate-500">{organ.diagnosticImage.modality}</p>
              <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
                {organ.diagnosticImage.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {organ.diagnosticImage.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenImagingPlate}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              Inspect Annotated Scan in Imaging Lab
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
