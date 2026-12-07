import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, ShieldAlert, Square, Volume2, VolumeX, XCircle } from 'lucide-react';
import {
  classifyBloodPressure,
  classifyHeartRate,
  TRIAGE_DRILLS,
  TRIAGE_LEVELS,
} from '../data/biomedData';

interface VitalsBPLabProps {
  liveSbp: number;
  liveDbp: number;
  liveHr: number;
}

interface BPTestCase {
  id: string;
  label: string;
  sbp: number;
  dbp: number;
  hr: number;
  context: string;
}

const BP_GUIDE_ROWS = [
  {
    range: '< 90 / < 60 mmHg',
    label: '▼ Hypotension (Low BP)',
    tone: 'text-sky-700',
    meaning: 'Insufficient arterial pressure to perfuse organs; causes dizziness, syncope, or weak pulse.',
  },
  {
    range: '< 120 and < 80 mmHg',
    label: '● Normal BP',
    tone: 'text-emerald-700',
    meaning: 'Optimal resting arterial pressure; minimal strain on left ventricle and arterial walls.',
  },
  {
    range: '120–129 and < 80 mmHg',
    label: '▲ Elevated BP',
    tone: 'text-amber-700',
    meaning: 'Early upward trend; lifestyle habits (sodium, sleep, aerobic fitness) help normalize.',
  },
  {
    range: '130–139 or 80–89 mmHg',
    label: '▲ Stage 1 Hypertension',
    tone: 'text-amber-700',
    meaning: 'Persistently elevated resistance at rest (note: transient systolic rise is normal during exercise).',
  },
  {
    range: '≥ 140 or ≥ 90 mmHg',
    label: '▲ Stage 2 Hypertension',
    tone: 'text-rose-700',
    meaning: 'High systemic vascular resistance; increases long-term risk of left ventricular hypertrophy & stroke.',
  },
  {
    range: '> 180 and/or > 120 mmHg',
    label: '✖ Hypertensive Crisis',
    tone: 'text-rose-800',
    meaning: 'Emergency threshold requiring immediate clinical evaluation for end-organ damage.',
  },
];

const PULSE_SITES = [
  {
    site: 'Radial Artery',
    location: 'Thumb-side (lateral) anterior wrist',
    use: 'Standard routine adult & adolescent resting heart rate (count 30s × 2, or 60s if irregular).',
  },
  {
    site: 'Brachial Artery',
    location: 'Medial antecubital fossa (inner elbow)',
    use: 'Primary stethoscope site for Blood Pressure Korotkoff sounds & infant pulse check.',
  },
  {
    site: 'Carotid Artery',
    location: 'Groove lateral to trachea in neck',
    use: 'Emergency perfusion check (palpate ONE side only—never both simultaneously!).',
  },
  {
    site: 'Apical Pulse',
    location: '5th intercostal space, left midclavicular line',
    use: 'Most accurate auscultated rate (S1/S2) for full 60s before cardiac medications.',
  },
  {
    site: 'Dorsalis Pedis',
    location: 'Top of foot lateral to extensor tendon',
    use: 'Assesses peripheral arterial circulation to lower extremities.',
  },
];

export function VitalsBPLab({ liveSbp, liveDbp, liveHr }: VitalsBPLabProps) {
  const cases: BPTestCase[] = [
    {
      id: 'normal',
      label: 'Normal Adult (118/76)',
      sbp: 118,
      dbp: 76,
      hr: 72,
      context: 'Resting baseline student; clear Phase I tapping at 118 and Phase V silence at 76.',
    },
    {
      id: 'low',
      label: 'Hypotension (84/54)',
      sbp: 84,
      dbp: 54,
      hr: 108,
      context: 'Dehydrated patient with compensatory mild tachycardia (108 BPM) and low arterial pressure.',
    },
    {
      id: 'htn1',
      label: 'Stage 1 HTN (136/86)',
      sbp: 136,
      dbp: 86,
      hr: 78,
      context: 'Resting elevated vascular resistance; note both systolic and diastolic are above normal.',
    },
    {
      id: 'htn2',
      label: 'Stage 2 HTN (158/96)',
      sbp: 158,
      dbp: 96,
      hr: 84,
      context: 'High resting pressure; pump cuff high enough (≥180 mmHg) so you do not miss Phase I!',
    },
    {
      id: 'live',
      label: `Live Explorer (${liveSbp}/${liveDbp})`,
      sbp: liveSbp,
      dbp: liveDbp,
      hr: liveHr,
      context: 'Synced directly to your currently active Body Explorer physiological scenario.',
    },
  ];

  const [selectedCaseId, setSelectedCaseId] = useState<string>('normal');
  const [cuffPressure, setCuffPressure] = useState<number>(165);
  const [isDeflating, setIsDeflating] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [pulseFlash, setPulseFlash] = useState<boolean>(false);
  const [recordedSys, setRecordedSys] = useState<number | null>(null);
  const [recordedDia, setRecordedDia] = useState<number | null>(null);
  const [checkedResult, setCheckedResult] = useState<string | null>(null);
  const [drillIdx, setDrillIdx] = useState<number>(0);
  const [drillPicks, setDrillPicks] = useState<Record<string, string>>({});

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeCase = cases.find((c) => c.id === selectedCaseId) ?? cases[0];
  const activeDrill = TRIAGE_DRILLS[drillIdx] ?? TRIAGE_DRILLS[0];
  const pickedTriage = drillPicks[activeDrill.id];

  const korotkoffActive =
    cuffPressure <= activeCase.sbp && cuffPressure >= activeCase.dbp;

  const korotkoffPhase =
    cuffPressure > activeCase.sbp
      ? {
          title: 'Above Systolic · Artery Occluded',
          sound: 'Silence (No blood passes cuff)',
          tone: 'text-slate-600',
          openRatio: 0.05,
        }
      : cuffPressure >= activeCase.sbp - 6
        ? {
            title: 'Korotkoff Phase I · Systolic Onset',
            sound: 'Sharp clear tapping begins as systolic peaks force past cuff',
            tone: 'text-[#1D63ED]',
            openRatio: 0.35,
          }
        : cuffPressure > activeCase.dbp + 5
          ? {
              title: 'Korotkoff Phases II–IV · Turbulent Flow',
              sound: 'Rhythmic whooshing / thumping continues with each heartbeat',
              tone: 'text-amber-700',
              openRatio: 0.65,
            }
          : cuffPressure >= activeCase.dbp
            ? {
                title: 'Korotkoff Phase V · Diastolic Threshold',
                sound: 'Muffled thump disappears into silence as laminar flow resumes',
                tone: 'text-emerald-700',
                openRatio: 0.88,
              }
            : {
                title: 'Below Diastolic · Laminar Flow',
                sound: 'Silence (Artery fully open throughout cardiac cycle)',
                tone: 'text-emerald-700',
                openRatio: 1.0,
              };

  // Auto-deflate at ~3 mmHg/sec
  useEffect(() => {
    if (!isDeflating) return;
    const id = window.setInterval(() => {
      setCuffPressure((prev) => {
        if (prev <= 40) {
          setIsDeflating(false);
          return 40;
        }
        return prev - 1;
      });
    }, 320);
    return () => window.clearInterval(id);
  }, [isDeflating]);

  // Play rhythmic Korotkoff thump visual + optional Web Audio thud when in Korotkoff window
  useEffect(() => {
    const beatMs = Math.round(60000 / Math.max(40, activeCase.hr));
    const id = window.setInterval(() => {
      if (cuffPressure <= activeCase.sbp && cuffPressure >= activeCase.dbp) {
        setPulseFlash(true);
        window.setTimeout(() => setPulseFlash(false), 140);

        if (soundEnabled && typeof window !== 'undefined') {
          try {
            if (!audioCtxRef.current) {
              const AudioCtx =
                window.AudioContext ||
                (window as unknown as { webkitAudioContext: typeof AudioContext })
                  .webkitAudioContext;
              audioCtxRef.current = new AudioCtx();
            }
            const ctx = audioCtxRef.current;
            if (ctx.state === 'suspended') {
              void ctx.resume();
            }
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(95, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.22, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
          } catch {
            // Ignore audio errors if blocked
          }
        }
      }
    }, beatMs);

    return () => window.clearInterval(id);
  }, [activeCase.dbp, activeCase.hr, activeCase.sbp, cuffPressure, soundEnabled]);

  const handleSelectCase = (id: string) => {
    setSelectedCaseId(id);
    setIsDeflating(false);
    setCuffPressure(180);
    setRecordedSys(null);
    setRecordedDia(null);
    setCheckedResult(null);
  };

  const handleCheckReading = () => {
    if (recordedSys === null || recordedDia === null) {
      setCheckedResult('Mark both a Systolic and Diastolic pressure while deflating first.');
      return;
    }
    const sysErr = Math.abs(recordedSys - activeCase.sbp);
    const diaErr = Math.abs(recordedDia - activeCase.dbp);
    const actualClass = classifyBloodPressure(activeCase.sbp, activeCase.dbp).category;
    if (sysErr <= 4 && diaErr <= 4) {
      setCheckedResult(
        `Accurate checkoff! Your ${recordedSys}/${recordedDia} mmHg is within ±4 mmHg of true ${activeCase.sbp}/${activeCase.dbp} mmHg (${actualClass}).`
      );
    } else {
      setCheckedResult(
        `You marked ${recordedSys}/${recordedDia} mmHg. True BP is ${activeCase.sbp}/${activeCase.dbp} mmHg (${actualClass}). Watch for Phase I tapping onset and Phase V silence.`
      );
    }
  };

  const liveBpClass = classifyBloodPressure(liveSbp, liveDbp);
  const liveHrClass = classifyHeartRate(liveHr);

  return (
    <div className="mx-auto flex max-w-[1380px] flex-col gap-6">
      {/* Section 1: Interactive Sphygmomanometer & Korotkoff Simulator */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                1st-Year Nursing & BioMed Clinical Skill
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-slate-900">
                How to Test Blood Pressure (Cuff & Korotkoff Auscultation)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {soundEnabled ? 'Stethoscope Audio On' : 'Enable Stethoscope Audio'}
            </button>
          </div>

          {/* Case Picker */}
          <div className="flex flex-wrap gap-1.5">
            {cases.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCase(c.id)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCaseId === c.id
                    ? 'border-[#1D63ED] bg-blue-50 text-[#1D63ED]'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Interactive Cuff Gauge & Brachial Artery Cross-Section */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            {/* Aneroid Dial & Acoustic Pulse Indicator */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Sphygmomanometer Gauge</p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono text-4xl font-semibold text-slate-900 tabular-nums">
                  {cuffPressure}
                </span>
                <span className="font-mono text-xs text-slate-500">mmHg</span>
              </div>

              {/* Pulse Sound Visual Beat Bar */}
              <div className="mt-4 flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <span className="text-xs font-medium text-slate-700">Stethoscope Acoustic</span>
                <span
                  className={`font-mono text-xs font-semibold transition-transform duration-100 ${
                    korotkoffActive
                      ? pulseFlash
                        ? 'scale-110 text-[#1D63ED]'
                        : 'text-slate-700'
                      : 'text-slate-400'
                  }`}
                >
                  {korotkoffActive ? (pulseFlash ? '● LUB-TAP!' : '○ Listening…') : '— Silent'}
                </span>
              </div>

              <div className="mt-3 flex w-full gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDeflating(false);
                    setCuffPressure(185);
                  }}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Pump to 185
                </button>
                <button
                  type="button"
                  onClick={() => setIsDeflating((v) => !v)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1D63ED] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  {isDeflating ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {isDeflating ? 'Pause' : 'Slow Deflate'}
                </button>
              </div>
            </div>

            {/* Brachial Artery Compression Visualizer */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Brachial Artery State (Under Cuff)
                </p>
                <p className={`mt-1 text-xs font-semibold ${korotkoffPhase.tone}`}>
                  {korotkoffPhase.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">{korotkoffPhase.sound}</p>
              </div>

              <div className="relative my-2 h-28 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
                <img
                  src="./src/assets/images/atlas_arm_bp_pulse_1796641452370.jpg"
                  alt="3D anatomical view of blood pressure cuff over the brachial artery and antecubital fossa"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-110 object-cover object-[42%_54%]"
                />
                <div className="pointer-events-none absolute inset-0 bg-slate-950/25" />
                {/* Live cuff compression gauge & arterial pulse marker */}
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-md bg-slate-950/80 px-2.5 py-1 text-[10px] text-white backdrop-blur-xs">
                  <span className="font-medium">
                    Lumen Open: {Math.round(korotkoffPhase.openRatio * 100)}%
                  </span>
                  <span
                    className={`font-mono font-semibold ${
                      korotkoffActive
                        ? pulseFlash
                          ? 'text-amber-300'
                          : 'text-sky-300'
                        : cuffPressure > activeCase.sbp
                          ? 'text-rose-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {korotkoffActive
                      ? 'Korotkoff Flow Active'
                      : cuffPressure > activeCase.sbp
                        ? 'Occluded (0% Flow)'
                        : 'Laminar Silent Flow'}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">{activeCase.context}</p>
            </div>
          </div>

          {/* Manual Pressure Scrubber */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="cuff-slider" className="font-medium text-slate-700">
                Manual Cuff Release Valve (Deflate slowly at 2–3 mmHg/sec)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {cuffPressure} mmHg
              </span>
            </div>
            <input
              id="cuff-slider"
              type="range"
              min={40}
              max={200}
              step={1}
              value={cuffPressure}
              onChange={(e) => {
                setIsDeflating(false);
                setCuffPressure(Number(e.target.value));
              }}
              className="biomed-slider mt-2 w-full"
            />
          </div>
        </div>

        {/* Right Side: Step-by-Step Guide & Student Checkoff */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              5-Step Nursing BP Measurement Protocol
            </h3>
            <ol className="mt-2.5 flex flex-col gap-2 text-xs leading-relaxed text-slate-700">
              <li>
                <strong>1. Position Patient:</strong> Seated quietly 5 min, feet flat on floor,
                back supported, arm resting at <strong>heart level</strong>.
              </li>
              <li>
                <strong>2. Size & Wrap Cuff:</strong> Bladder covers 80% of upper arm circumference,
                lower edge 1 inch (2.5 cm) above the antecubital crease.
              </li>
              <li>
                <strong>3. Place Stethoscope:</strong> Position diaphragm lightly over the medial{' '}
                <strong>brachial artery</strong> pulse (do not tuck under the cuff).
              </li>
              <li>
                <strong>4. Inflate & Deflate:</strong> Inflate ~30 mmHg above where radial pulse
                vanishes, then release valve at <strong>2–3 mmHg/second</strong>.
              </li>
              <li>
                <strong>5. Read Phase I & V:</strong> Note first clear tapping sound (
                <strong>Systolic</strong>) and complete disappearance of sound (
                <strong>Diastolic</strong>).
              </li>
            </ol>
          </div>

          {/* Student Skills Checkoff */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-800">
              Practice Recording Your Reading
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRecordedSys(cuffPressure)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
              >
                Mark Systolic: <span className="font-mono">{recordedSys ?? '—'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRecordedDia(cuffPressure)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
              >
                Mark Diastolic: <span className="font-mono">{recordedDia ?? '—'}</span>
              </button>
            </div>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={handleCheckReading}
                className="flex-1 rounded-lg bg-[#1D63ED] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                Check My Reading
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecordedSys(null);
                  setRecordedDia(null);
                  setCheckedResult(null);
                }}
                aria-label="Reset marks"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
            {checkedResult && (
              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">{checkedResult}</p>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: What is High vs Low Blood Pressure & Heart Rate? */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Blood Pressure Ranges */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">AHA Clinical Guidelines</p>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                What is Low vs. Normal vs. High Blood Pressure?
              </h3>
            </div>
            <span className="font-mono text-xs font-medium text-slate-600">
              Live Case: {liveSbp}/{liveDbp} mmHg ({liveBpClass.category})
            </span>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {BP_GUIDE_ROWS.map((row) => (
              <div
                key={row.range}
                className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-12 sm:items-center sm:gap-3"
              >
                <span className={`text-xs font-semibold sm:col-span-4 ${row.tone}`}>
                  {row.label}
                </span>
                <span className="font-mono text-xs font-medium text-slate-900 tabular-nums sm:col-span-3">
                  {row.range}
                </span>
                <span className="text-xs text-slate-600 sm:col-span-5">{row.meaning}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
            <strong>Common Measurement Pitfalls (Falsely High Readings):</strong> Cuff wrapped too
            tightly/narrowly (+10–30 mmHg), arm dangling below heart level (+8–10 mmHg), crossed legs,
            or full bladder.
          </div>
        </div>

        {/* Heart Rate Ranges & Pulse Palpation Sites */}
        <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                High vs. Low Heart Rate (HR)
              </h3>
              <span className="font-mono text-xs text-slate-600">
                Live: {liveHr} BPM ({liveHrClass.category})
              </span>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-sky-700">
                  ▼ Bradycardia (&lt; 60 BPM)
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Slow heart rate. Normal in endurance athletes (high stroke volume); abnormal if
                  accompanied by dizziness, fatigue, or hypotension.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-emerald-700">
                  ● Normal Resting Sinus (60–100 BPM)
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Healthy adolescent & adult pacemaker rate driven by the SA node.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-amber-700">
                  ▲ Tachycardia (&gt; 100 BPM)
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Fast heart rate. Expected during exercise or fever; at rest, signals stress,
                  dehydration, hypoxia, anemia, or pain.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-500">
              5 Core Nursing Pulse Assessment Sites
            </h4>
            <div className="mt-2 flex flex-col gap-2">
              {PULSE_SITES.map((p) => (
                <div
                  key={p.site}
                  className="rounded-lg border border-slate-200/80 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-slate-900">{p.site}</strong>
                    <span className="text-[11px] text-slate-500">{p.location}</span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{p.use}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: What Triage Is What (ABCs & Acuity Drill) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Triage Acuity Levels Reference */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Emergency & Nursing Prioritization
              </p>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                What Triage Is What? (ABCs & 4 Acuity Tiers)
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D63ED]">
              <ShieldAlert className="h-3.5 w-3.5" />
              Always check A → B → C first
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
            <strong>ABC Priority Rule:</strong> <strong>A</strong>irway (patent, speaking) →{' '}
            <strong>B</strong>reathing (RR 12–20, SpO₂ ≥ 95%) → <strong>C</strong>irculation (HR
            60–100, BP &gt; 90/60, cap refill &lt; 2s).
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            {TRIAGE_LEVELS.map((tier) => {
              const borderClass =
                tier.tone === 'rose'
                  ? 'border-rose-200 bg-rose-50/50'
                  : tier.tone === 'amber'
                    ? 'border-amber-200 bg-amber-50/50'
                    : tier.tone === 'sky'
                      ? 'border-sky-200 bg-sky-50/50'
                      : 'border-emerald-200 bg-emerald-50/50';
              const tagClass =
                tier.tone === 'rose'
                  ? 'text-rose-800'
                  : tier.tone === 'amber'
                    ? 'text-amber-900'
                    : tier.tone === 'sky'
                      ? 'text-sky-800'
                      : 'text-emerald-800';
              return (
                <div key={tier.level} className={`rounded-xl border p-3.5 ${borderClass}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{tier.level}</span>
                    <span className={`text-xs font-semibold ${tagClass}`}>
                      {tier.tag} · {tier.timeframe}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{tier.criteria}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    <strong>Examples:</strong> {tier.examples}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Triage Case Decision Drill */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Interactive Nursing Drill</p>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Classify Triage Priority
                </h3>
              </div>
              <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                Case {drillIdx + 1} / {TRIAGE_DRILLS.length}
              </span>
            </div>

            {/* Case Step Pills */}
            <div className="mt-3 flex gap-1.5">
              {TRIAGE_DRILLS.map((d, idx) => {
                const picked = drillPicks[d.id];
                const isRight = picked === d.correctLevel;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDrillIdx(idx)}
                    className={`flex-1 rounded-lg border py-1.5 font-mono text-xs font-semibold transition-colors ${
                      idx === drillIdx
                        ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                        : picked
                          ? isRight
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-rose-300 bg-rose-50 text-rose-800'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Case {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Vignette & Vitals */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium leading-relaxed text-slate-900">
                {activeDrill.vignette}
              </p>
              <p className="mt-2 font-mono text-xs font-semibold text-[#1D63ED] tabular-nums">
                {activeDrill.vitalsLine}
              </p>
            </div>

            {/* Priority Answer Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {(['Level 1', 'Level 2', 'Level 3', 'Level 4-5'] as const).map((lvl) => {
                const isPicked = pickedTriage === lvl;
                const isCorrect = activeDrill.correctLevel === lvl;
                let btnStyle =
                  'border-slate-200 bg-white text-slate-800 hover:border-[#1D63ED] hover:bg-blue-50/50';
                if (pickedTriage) {
                  if (isCorrect) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  } else if (isPicked) {
                    btnStyle = 'border-rose-500 bg-rose-50 text-rose-900';
                  } else {
                    btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                  }
                }
                const subtitle =
                  lvl === 'Level 1'
                    ? '✖ Resuscitation'
                    : lvl === 'Level 2'
                      ? '▲ Emergent'
                      : lvl === 'Level 3'
                        ? '▲ Urgent'
                        : '● Routine OK';
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      setDrillPicks((prev) => ({ ...prev, [activeDrill.id]: lvl }))
                    }
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${btnStyle}`}
                  >
                    <p className="text-xs font-semibold">{lvl}</p>
                    <p className="mt-0.5 text-[11px] opacity-80">{subtitle}</p>
                  </button>
                );
              })}
            </div>

            {pickedTriage && (
              <div
                className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${
                  pickedTriage === activeDrill.correctLevel
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                    : 'border-rose-200 bg-rose-50/70 text-rose-900'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {pickedTriage === activeDrill.correctLevel ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Correct Triage Classification</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-600" />
                      <span>Re-check ABC Priority ({activeDrill.correctLevel})</span>
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-slate-700">{activeDrill.rationale}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <button
              type="button"
              onClick={() => {
                setDrillPicks({});
                setDrillIdx(0);
              }}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Drill
            </button>
            <button
              type="button"
              onClick={() => setDrillIdx((i) => (i + 1) % TRIAGE_DRILLS.length)}
              className="rounded-lg bg-[#1D63ED] px-3 py-1.5 font-medium text-white hover:bg-blue-700"
            >
              Next Case →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
