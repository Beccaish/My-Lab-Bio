import { useEffect, useRef, useState } from 'react';

interface LiveWaveformsProps {
  heartRate: number;
  systolicBP: number;
  diastolicBP: number;
  map: number;
}

type WavePhase = 'P' | 'QRS' | 'T' | null;

const PHASE_NOTES: Record<Exclude<WavePhase, null>, string> = {
  P: 'P Wave · Atrial depolarization triggered by the sinoatrial (SA) pacemaker node (~0.08–0.10 s).',
  QRS: 'QRS Complex · Rapid ventricular depolarization via Bundle of His & Purkinje fibers (~0.08–0.10 s).',
  T: 'T Wave · Ventricular repolarization while ventricles relax (diastole begins).',
};

// Normalized single-beat PQRST curve (u in 0..1)
function sampleEcg(u: number): number {
  // P wave around u = 0.14
  const p = 0.16 * Math.exp(-Math.pow((u - 0.14) / 0.035, 2));
  // Q dip at 0.255
  const q = -0.14 * Math.exp(-Math.pow((u - 0.255) / 0.012, 2));
  // R sharp peak at 0.285
  const r = 1.0 * Math.exp(-Math.pow((u - 0.285) / 0.013, 2));
  // S dip at 0.315
  const s = -0.26 * Math.exp(-Math.pow((u - 0.315) / 0.014, 2));
  // T wave around u = 0.50
  const t = 0.28 * Math.exp(-Math.pow((u - 0.50) / 0.055, 2));
  return p + q + r + s + t;
}

// Normalized arterial pressure waveform (0 = diastolic, 1 = systolic)
function sampleArterial(u: number): number {
  if (u < 0.08) return 0.04 * (u / 0.08);
  if (u < 0.24) {
    const k = (u - 0.08) / 0.16;
    return 0.04 + 0.96 * Math.sin((k * Math.PI) / 2);
  }
  if (u < 0.38) {
    const k = (u - 0.24) / 0.14;
    return 1.0 - 0.48 * k;
  }
  if (u < 0.44) {
    // Dicrotic notch (aortic valve closure)
    const k = (u - 0.38) / 0.06;
    return 0.52 + 0.09 * Math.sin(k * Math.PI);
  }
  const k = (u - 0.44) / 0.56;
  return 0.52 * Math.exp(-2.8 * k);
}

export function LiveWaveforms({ heartRate, systolicBP, diastolicBP, map }: LiveWaveformsProps) {
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [activePhase, setActivePhase] = useState<WavePhase>(null);
  const ecgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bpCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hrRef = useRef(heartRate);
  hrRef.current = heartRate;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let phaseOffset = 0;
    let lastTime = performance.now();

    const drawWave = (
      canvas: HTMLCanvasElement | null,
      sampler: (u: number) => number,
      strokeColor: string,
      fillColor: string,
      yBaseRatio: number,
      yAmpRatio: number,
      cyclesVisible: number,
      nowOffset: number
    ) => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Subtle clinical grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const yBase = height * yBaseRatio;
      const yAmp = height * yAmpRatio;

      // Area fill
      ctx.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const u = ((x / width) * cyclesVisible - nowOffset) % 1;
        const wrappedU = u < 0 ? u + 1 : u;
        const val = sampler(wrappedU);
        const y = yBase - val * yAmp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();

      // Primary trace
      ctx.beginPath();
      for (let x = 0; x <= width; x += 1.5) {
        const u = ((x / width) * cyclesVisible - nowOffset) % 1;
        const wrappedU = u < 0 ? u + 1 : u;
        const val = sampler(wrappedU);
        const y = yBase - val * yAmp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const beatsPerSec = hrRef.current / 60;
      if (!prefersReduced) {
        phaseOffset = (phaseOffset + dt * beatsPerSec * 0.42) % 1;
      }

      const cycles = 1.7 + (hrRef.current - 60) / 110;
      drawWave(
        ecgCanvasRef.current,
        sampleEcg,
        '#1D63ED',
        'rgba(29, 99, 237, 0.08)',
        0.68,
        0.54,
        cycles,
        phaseOffset
      );
      drawWave(
        bpCanvasRef.current,
        sampleArterial,
        '#0284C7',
        'rgba(2, 132, 199, 0.09)',
        0.82,
        0.64,
        cycles,
        phaseOffset
      );

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      {/* ECG Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Heart Rate · Lead II ECG</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {heartRate}
              </span>
              <span className="font-mono text-xs text-slate-500">BPM</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAnnotations((v) => !v)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            {showAnnotations ? 'Hide P-QRS-T' : 'Show P-QRS-T'}
          </button>
        </div>

        <div className="relative mt-3 h-20 w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50/70">
          <canvas ref={ecgCanvasRef} className="h-full w-full" aria-label="Live ECG waveform" />
        </div>

        {showAnnotations && (
          <div className="mt-2.5 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              {(['P', 'QRS', 'T'] as const).map((phase) => (
                <button
                  key={phase}
                  type="button"
                  onClick={() => setActivePhase((cur) => (cur === phase ? null : phase))}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activePhase === phase
                      ? 'bg-[#1D63ED] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {phase} wave
                </button>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {activePhase
                ? PHASE_NOTES[activePhase]
                : 'Click P, QRS, or T above to inspect myocardial depolarization & repolarization.'}
            </p>
          </div>
        )}
      </div>

      {/* Blood Pressure Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Arterial Blood Pressure</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {systolicBP}/{diastolicBP}
              </span>
              <span className="font-mono text-xs text-slate-500">mmHg</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium text-slate-500">Mean Arterial</p>
            <p className="font-mono text-sm font-semibold text-[#0284C7] tabular-nums">
              {map} mmHg
            </p>
          </div>
        </div>

        <div className="relative mt-3 h-16 w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50/70">
          <canvas ref={bpCanvasRef} className="h-full w-full" aria-label="Arterial pulse waveform" />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Dicrotic notch marks aortic valve closure; MAP = DBP + ⅓(SBP − DBP).
        </p>
      </div>
    </div>
  );
}
