import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, GitBranch, Maximize2 } from 'lucide-react';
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

interface OrganInspectorProps {
  organId: OrganId;
  vitals: ComputedVitals;
  scenarioId: ScenarioId;
  isDeepDive: boolean;
  onSelectOrgan: (id: OrganId, options?: { deepDive?: boolean }) => void;
  onResetOverview: () => void;
  onOpenBPLab: () => void;
  onOpenPhysiologyLab: () => void;
  onOpenImagingPlate: () => void;
}

type InspectorTab = 'mechanism' | 'lab' | 'scan';

export function OrganInspector({
  organId,
  vitals,
  scenarioId,
  isDeepDive,
  onSelectOrgan,
  onResetOverview,
  onOpenBPLab,
  onOpenPhysiologyLab,
  onOpenImagingPlate,
}: OrganInspectorProps) {
  const [tab, setTab] = useState<InspectorTab>('mechanism');
  const [sarcomerePct, setSarcomerePct] = useState(35);
  const [apProgress, setApProgress] = useState(42);
  const [glucoseMgDl, setGlucoseMgDl] = useState(92);
  const [scanError, setScanError] = useState(false);

  useEffect(() => {
    setScanError(false);
  }, [organId]);

  const organ = ANATOMY_SYSTEMS[organId];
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
          detail: 'Airway narrowing reduces alveolar ventilation; immediate bronchodilator and O₂ indicated.',
        };
      }
      if (vitals.spo2 < 95 || vitals.respiratoryRate > 22) {
        return {
          label: `▲ Warning · Compensatory Tachypnea (RR ${vitals.respiratoryRate}/min, SpO₂ ${vitals.spo2}%)`,
          toneClass: 'border-amber-200 bg-amber-50/80 text-amber-900',
          detail: 'Respiratory center increasing ventilation rate to maintain arterial oxygen delivery.',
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
              ? `▲ Warning · Elevated Glomerular Pressure (BP ${vitals.systolicBP}/${vitals.diastolicBP})`
              : `● OK · Adequate Glomerular Perfusion (MAP ${vitals.map} mmHg)`,
        toneClass:
          vitals.map < 65
            ? 'border-rose-200 bg-rose-50/80 text-rose-800'
            : vitals.systolicBP >= 140
              ? 'border-amber-200 bg-amber-50/80 text-amber-900'
              : 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        detail:
          vitals.map < 65
            ? 'MAP < 65 mmHg triggers renin release (RAAS) to conserve Na⁺/water and restore pressure.'
            : 'Sustained MAP ≥ 65 mmHg supports ~125 mL/min GFR and ≥ 30 mL/hr urine output.',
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
            ? 'Brain neurons consume ~20% of resting O₂; hypoxia risks confusion and slowed cognition.'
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
        channels: 'Na⁺/K⁺ ATPase pump (3 Na⁺ out, 2 K⁺ in) maintains -70 mV polarized state.',
      };
    }
    if (p < 35) {
      return {
        mv: -55,
        stage: 'Threshold Reached (-55 mV)',
        channels: 'Graded EPSPs depolarize axon hillock to threshold, opening voltage-gated Na⁺ channels.',
      };
    }
    if (p < 55) {
      return {
        mv: Math.round(-55 + ((p - 35) / 20) * 85),
        stage: 'Rapid Depolarization',
        channels: 'Voltage-gated Na⁺ channels open; Na⁺ rushes inward down its electrochemical gradient.',
      };
    }
    if (p < 78) {
      return {
        mv: Math.round(30 - ((p - 55) / 23) * 105),
        stage: 'Repolarization',
        channels: 'Na⁺ channels inactivate while voltage-gated K⁺ channels open; K⁺ exits the axon.',
      };
    }
    if (p < 92) {
      return {
        mv: -85,
        stage: 'Hyperpolarization (Refractory)',
        channels: 'Slow-closing K⁺ channels briefly overshoot below -70 mV, enforcing one-way signal travel.',
      };
    }
    return {
      mv: -70,
      stage: 'Restored Baseline',
      channels: 'K⁺ channels close and Na⁺/K⁺ pump restores ion concentration gradients.',
    };
  };

  const apState = getActionPotentialStage(apProgress);

  const glucoseState =
    glucoseMgDl < 70
      ? {
          status: '▼ Hypoglycemia (< 70 mg/dL)',
          tone: 'text-amber-700',
          hormone: 'Glucagon (Pancreatic α-cells)',
          action: 'Stimulates hepatic glycogenolysis to release stored glucose into the bloodstream.',
        }
      : glucoseMgDl <= 110
        ? {
            status: '● Euglycemic Baseline (70–110 mg/dL)',
            tone: 'text-emerald-700',
            hormone: 'Balanced Insulin / Glucagon',
            action: 'Basal glucose uptake supplies brain (~120 g/day) and resting tissues steadily.',
          }
        : {
            status: '▲ Hyperglycemia (> 110 mg/dL)',
            tone: 'text-sky-700',
            hormone: 'Insulin (Pancreatic β-cells)',
            action: 'Triggers GLUT4 vesicle insertion in muscle/adipose cells and hepatic glycogenesis.',
          };

  const isBrain = organId.startsWith('brain-');
  const isGI = organId === 'pancreas' || organId === 'liver' || organId === 'stomach';
  const isClinicalVitals = organId === 'brachial' || organId === 'carotid-radial';

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5">
      {/* Header */}
      <div className="border-b border-slate-100 pb-4">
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
              { id: 'mechanism', label: 'Mechanism' },
              { id: 'lab', label: 'Mini-Lab' },
              { id: 'scan', label: 'Diagnostic' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
      <div className="mt-4 flex flex-1 flex-col gap-4 overflow-y-auto pr-0.5">
        {tab === 'mechanism' && (
          <>
            {/* Live Warning / OK Check for this System */}
            <div className={`rounded-xl border p-3 ${organCheck.toneClass}`}>
              <p className="text-xs font-semibold">{organCheck.label}</p>
              <p className="mt-1 text-xs leading-relaxed opacity-90">{organCheck.detail}</p>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{organ.summary}</p>

            {/* Connected Pathways: What's Connected Where */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <GitBranch className="h-3.5 w-3.5 text-[#1D63ED]" />
                <span>Connected Pathways (What’s Connected Where)</span>
              </div>
              <div className="mt-2 flex flex-col gap-1.5">
                {organ.connectedTo.map((conn) => {
                  const target = ANATOMY_SYSTEMS[conn.id];
                  return (
                    <button
                      key={conn.id}
                      type="button"
                      onClick={() => onSelectOrgan(conn.id, { deepDive: true })}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left transition-colors hover:border-[#1D63ED] hover:bg-blue-50/60"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900">→ {target.name}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                          {conn.relation}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-[#1D63ED]">
                        Inspect
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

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

        {tab === 'lab' && (
          <div className="flex flex-col gap-4">
            {isClinicalVitals && (
              <>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Live Blood Pressure</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {vitals.systolicBP}/{vitals.diastolicBP} mmHg
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#1D63ED]">{bpClass.category}</p>
                  <p className="mt-1 text-xs text-slate-600">{bpClass.guidance}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Live Heart Rate</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {vitals.heartRate} BPM
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-800">{hrClass.category}</p>
                  <p className="mt-1 text-xs text-slate-600">{hrClass.guidance}</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-xs text-slate-500">Pulse Pressure</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                      {vitals.systolicBP - vitals.diastolicBP} mmHg
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-xs text-slate-500">Mean Arterial (MAP)</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                      {vitals.map} mmHg
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenBPLab}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Practice BP Cuff & Korotkoff Simulator
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            {organId === 'lungs' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">SpO₂ Saturation</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                      {vitals.spo2}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Minute Ventilation</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                      {vitals.minuteVentilation} <span className="text-xs font-normal">L/min</span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">FEV₁ / FVC Ratio</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-[#1D63ED] tabular-nums">
                      {(vitals.fev1FvcRatio * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">FEV₁ · FVC</p>
                    <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {vitals.fev1Liters} / {vitals.fvcLiters} L
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">1-Second Forced Exhalation</span>
                    <span className="font-mono text-slate-500 tabular-nums">Normal ≥ 75%</span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        vitals.fev1FvcRatio < 0.7 ? 'bg-rose-600' : 'bg-[#1D63ED]'
                      }`}
                      style={{ width: `${Math.min(100, vitals.fev1FvcRatio * 100)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    {vitals.fev1FvcRatio < 0.7
                      ? '▼ Obstructive pattern: narrowed bronchioles slow forced exhalation.'
                      : '● Patent airways: rapid expiratory flow matches normal Boyle’s Law mechanics.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenPhysiologyLab}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Open Bohr Effect & Spirometry Lab
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            {organId === 'heart' && (
              <>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">Live Cardiac Output</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-semibold text-[#1D63ED] tabular-nums">
                      {vitals.cardiacOutput} L/min
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      = {vitals.heartRate} bpm × {vitals.strokeVolume} mL
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    Heart rate classification: <strong>{hrClass.category}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-xs text-slate-500">Stroke Volume</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                      {vitals.strokeVolume} mL
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-xs text-slate-500">Mean Arterial Pressure</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                      {vitals.map} mmHg
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5 text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-slate-800">Heart Sounds (Lub-Dub)</p>
                  <p className="mt-1">
                    <strong>S₁ (“Lub”):</strong> Closure of mitral & tricuspid AV valves at start of
                    ventricular systole.
                  </p>
                  <p className="mt-1">
                    <strong>S₂ (“Dub”):</strong> Closure of aortic & pulmonary semilunar valves at
                    start of diastole.
                  </p>
                </div>
              </>
            )}

            {isBrain && (
              <div className="flex flex-col gap-3.5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Cortical Neuron Membrane Potential
                    </span>
                    <span className="font-mono text-base font-semibold text-[#1D63ED] tabular-nums">
                      {apState.mv > 0 ? `+${apState.mv}` : apState.mv} mV
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-900">{apState.stage}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{apState.channels}</p>
                </div>

                <svg
                  viewBox="0 0 260 110"
                  className="w-full rounded-xl border border-slate-200 bg-white p-2"
                >
                  <line x1="15" y1="80" x2="250" y2="80" stroke="#CBD5E1" strokeDasharray="3 3" />
                  <line x1="15" y1="62" x2="250" y2="62" stroke="#F59E0B" strokeDasharray="2 2" />
                  <path
                    d="M 15 80 L 65 80 Q 82 78 92 62 L 116 14 L 155 82 Q 185 98 215 80 L 250 80"
                    fill="none"
                    stroke="#1D63ED"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={15 + (apProgress / 100) * 235}
                    cy={80 - ((apState.mv + 70) / 100) * 66}
                    r="5"
                    fill="#DC2626"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text x="18" y="58" fontSize="8" fill="#B45309">
                    -55 mV Threshold
                  </text>
                  <text x="18" y="92" fontSize="8" fill="#64748B">
                    -70 mV Rest
                  </text>
                </svg>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="ap-scrubber" className="font-medium text-slate-700">
                      Scrub Action Potential Time
                    </label>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {((apProgress / 100) * 4).toFixed(1)} ms
                    </span>
                  </div>
                  <input
                    id="ap-scrubber"
                    type="range"
                    min={0}
                    max={100}
                    value={apProgress}
                    onChange={(e) => setApProgress(Number(e.target.value))}
                    className="biomed-slider mt-2 w-full"
                  />
                </div>
              </div>
            )}

            {organId === 'muscle' && (
              <div className="flex flex-col gap-3.5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-500">Sarcomere Contraction</span>
                    <span className="font-mono font-semibold text-[#1D63ED] tabular-nums">
                      {sarcomerePct}% shortened
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 260 96"
                    className="mt-3 w-full rounded-lg border border-slate-200 bg-white"
                  >
                    {(() => {
                      const shift = (sarcomerePct / 100) * 28;
                      const zLeft = 22 + shift;
                      const zRight = 238 - shift;
                      return (
                        <g>
                          <line x1={zLeft} y1="14" x2={zLeft} y2="82" stroke="#0F172A" strokeWidth="3.5" />
                          <line x1={zRight} y1="14" x2={zRight} y2="82" stroke="#0F172A" strokeWidth="3.5" />
                          {[26, 48, 70].map((y) => (
                            <g key={y}>
                              <line x1={zLeft} y1={y} x2={zLeft + 76} y2={y} stroke="#0284C7" strokeWidth="2.5" />
                              <line x1={zRight - 76} y1={y} x2={zRight} y2={y} stroke="#0284C7" strokeWidth="2.5" />
                            </g>
                          ))}
                          {[37, 59].map((y) => (
                            <line
                              key={y}
                              x1="82"
                              y1={y}
                              x2="178"
                              y2={y}
                              stroke="#DC2626"
                              strokeWidth="4.5"
                              strokeLinecap="round"
                            />
                          ))}
                          <line x1="130" y1="18" x2="130" y2="78" stroke="#94A3B8" strokeDasharray="3 2" />
                        </g>
                      );
                    })()}
                  </svg>
                  <p className="mt-2 text-xs text-slate-600">
                    {sarcomerePct < 25
                      ? 'Relaxed: Troponin-tropomyosin blocks actin sites; I-band and H-zone are wide.'
                      : sarcomerePct < 75
                        ? 'Cross-Bridge Cycling: Ca²⁺ binds troponin; myosin pulls actin inward using ATP.'
                        : 'Peak Contraction: Z-discs move closer and H-zone nearly disappears; A-band stays constant.'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="sarcomere-slider" className="font-medium text-slate-700">
                      Ca²⁺ + ATP Cross-Bridge Engagement
                    </label>
                    <span className="font-mono text-slate-500 tabular-nums">{sarcomerePct}%</span>
                  </div>
                  <input
                    id="sarcomere-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={sarcomerePct}
                    onChange={(e) => setSarcomerePct(Number(e.target.value))}
                    className="biomed-slider mt-2 w-full"
                  />
                </div>
              </div>
            )}

            {(organId === 'skeletal' || organId === 'spleen') && (
              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-xs font-medium text-slate-500">Hematologic & Oxygen Feedback</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    Current Arterial SpO₂: {vitals.spo2}%
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {vitals.spo2 < 92
                      ? '▲ Hypoxia detected by renal peritubular cells → Erythropoietin (EPO) rises to stimulate red bone marrow RBC production over 5–7 days.'
                      : '● Normal oxygenation keeps Erythropoietin (EPO) steady, replacing ~2 million RBCs/sec while splenic red pulp recycles worn 120-day erythrocytes.'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5 text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-slate-800">Calcium & Immune Balance</p>
                  <p className="mt-1">
                    <strong>Red Marrow:</strong> Generates erythrocytes, platelets, and leukocytes.
                  </p>
                  <p className="mt-1">
                    <strong>Spleen:</strong> Filters bloodborne pathogens and recycles heme iron.
                  </p>
                </div>
              </div>
            )}

            {organId === 'kidneys' && (
              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-xs font-medium text-slate-500">Renal Perfusion & Filtration</p>
                  <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                    Current MAP: {vitals.map} mmHg
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {vitals.map >= 65
                      ? '● Adequate Perfusion (MAP ≥ 65 mmHg): Glomerular filtration (~125 mL/min) and urine output (≥ 30 mL/hr) remain stable.'
                      : '▼ Low Renal Perfusion (MAP < 65 mmHg): Juxtaglomerular cells release Renin (RAAS) to constrict vessels and retain Na⁺/water.'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5 text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-slate-800">Long-Term Blood Pressure Control</p>
                  <p className="mt-1">
                    Kidneys control blood volume via aldosterone and ADH. High-sodium fluid retention
                    raises blood volume, directly increasing systemic Blood Pressure.
                  </p>
                </div>
              </div>
            )}

            {isGI && (
              <div className="flex flex-col gap-3.5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-500">Blood Glucose Monitor</span>
                    <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {glucoseMgDl} mg/dL
                    </span>
                  </div>
                  <p className={`mt-1.5 text-xs font-medium ${glucoseState.tone}`}>
                    {glucoseState.status}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-700">
                    <strong>Active Hormone:</strong> {glucoseState.hormone}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{glucoseState.action}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="glucose-slider" className="font-medium text-slate-700">
                      Simulate Blood Glucose Level
                    </label>
                    <span className="font-mono text-slate-500 tabular-nums">{glucoseMgDl} mg/dL</span>
                  </div>
                  <input
                    id="glucose-slider"
                    type="range"
                    min={50}
                    max={200}
                    value={glucoseMgDl}
                    onChange={(e) => setGlucoseMgDl(Number(e.target.value))}
                    className="biomed-slider mt-2 w-full"
                  />
                </div>
              </div>
            )}
          </div>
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
