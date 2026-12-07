import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

// Hill equation approximation for Hemoglobin-O2 dissociation with Bohr & Temp shift
function computeP50(ph: number, paco2: number, tempC: number): number {
  const baseP50 = 26.8;
  // Bohr effect: Δlog10(P50) ≈ -0.48 * (pH - 7.40) + 0.0013 * (paco2 - 40) + 0.024 * (temp - 37)
  const logShift =
    -0.48 * (ph - 7.4) + 0.0013 * (paco2 - 40) + 0.024 * (tempC - 37.0);
  return baseP50 * Math.pow(10, logShift);
}

function hbSaturation(po2: number, p50: number): number {
  if (po2 <= 0) return 0;
  const n = 2.7; // Hill cooperativity coefficient for tetrameric hemoglobin
  const pN = Math.pow(po2, n);
  const p50N = Math.pow(p50, n);
  return (100 * pN) / (pN + p50N);
}

export function PhysiologyLab() {
  // Bohr Effect state
  const [ph, setPh] = useState(7.4);
  const [paco2, setPaco2] = useState(40);
  const [tempC, setTempC] = useState(37.0);
  const [tissuePo2, setTissuePo2] = useState(40);

  // Spirometry state
  const [airwayRadiusPct, setAirwayRadiusPct] = useState(100);
  const [lungCompliance, setLungCompliance] = useState<'normal' | 'restrictive'>('normal');

  const baseP50 = 26.8;
  const liveP50 = useMemo(() => computeP50(ph, paco2, tempC), [ph, paco2, tempC]);

  const alveolarSat = hbSaturation(100, liveP50);
  const tissueSat = hbSaturation(tissuePo2, liveP50);
  const baseTissueSat = hbSaturation(tissuePo2, baseP50);
  const o2Unloaded = Math.max(0, alveolarSat - tissueSat);
  const extraBohrUnloading = baseTissueSat - tissueSat;

  const bohrCurvePoints = useMemo(() => {
    const baselinePts: string[] = [];
    const livePts: string[] = [];
    for (let po2 = 0; po2 <= 105; po2 += 3) {
      const x = 48 + (po2 / 105) * 412;
      const yBase = 230 - (hbSaturation(po2, baseP50) / 100) * 195;
      const yLive = 230 - (hbSaturation(po2, liveP50) / 100) * 195;
      baselinePts.push(`${x.toFixed(1)},${yBase.toFixed(1)}`);
      livePts.push(`${x.toFixed(1)},${yLive.toFixed(1)}`);
    }
    return {
      baselinePath: `M ${baselinePts.join(' L ')}`,
      livePath: `M ${livePts.join(' L ')}`,
    };
  }, [liveP50]);

  // Spirometry Poiseuille math: Resistance ~ 1 / r^4
  const rFrac = airwayRadiusPct / 100;
  const resistanceMultiplier = 1 / Math.pow(rFrac, 4);
  const fvc = lungCompliance === 'normal' ? 4.8 : 3.1;
  const tau = 0.55 * Math.pow(1 / rFrac, 2.2) * (lungCompliance === 'restrictive' ? 0.65 : 1);
  const fev1 = Number((fvc * (1 - Math.exp(-1 / tau))).toFixed(2));
  const fev1Fvc = Number((fev1 / fvc).toFixed(2));

  const spiroPattern =
    fev1Fvc < 0.7
      ? { label: '▼ Obstructive Pattern (FEV₁/FVC < 0.70)', tone: 'text-rose-700' }
      : lungCompliance === 'restrictive'
        ? { label: '▲ Restrictive Pattern (Low FVC, Preserved Ratio)', tone: 'text-amber-700' }
        : { label: '● Normal Ventilatory Function', tone: 'text-emerald-700' };

  const spiroPaths = useMemo(() => {
    const refPts: string[] = [];
    const curPts: string[] = [];
    for (let sec = 0; sec <= 6; sec += 0.15) {
      const x = 48 + (sec / 6) * 412;
      const refVol = 4.8 * (1 - Math.exp(-sec / 0.55));
      const curVol = fvc * (1 - Math.exp(-sec / tau));
      const yRef = 230 - (refVol / 5.5) * 195;
      const yCur = 230 - (curVol / 5.5) * 195;
      refPts.push(`${x.toFixed(1)},${yRef.toFixed(1)}`);
      curPts.push(`${x.toFixed(1)},${yCur.toFixed(1)}`);
    }
    return {
      refPath: `M ${refPts.join(' L ')}`,
      curPath: `M ${curPts.join(' L ')}`,
    };
  }, [fvc, tau]);

  return (
    <div className="mx-auto flex max-w-[1380px] flex-col gap-6">
      {/* Lab 1: Bohr Effect */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Biochemistry & Gas Transport Simulation
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-slate-900">
                The Bohr Effect & Oxygen-Hemoglobin Dissociation
              </h2>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700">
              Hb(O₂)₄ + H⁺ ⇌ HbH⁺ + 4O₂
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 p-3">
            <svg viewBox="0 0 480 265" className="w-full" aria-label="Oxygen Hemoglobin Dissociation Curve">
              {/* Grid lines */}
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = 230 - (pct / 100) * 195;
                return (
                  <g key={pct}>
                    <line x1="48" y1={y} x2="460" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                    <text x="12" y={y + 4} fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                      {pct}%
                    </text>
                  </g>
                );
              })}
              {[0, 20, 40, 60, 80, 100].map((po2) => {
                const x = 48 + (po2 / 105) * 412;
                return (
                  <g key={po2}>
                    <line x1={x} y1="35" x2={x} y2="230" stroke="#E2E8F0" strokeWidth="1" />
                    <text
                      x={x - 6}
                      y="247"
                      fontSize="10"
                      fill="#64748B"
                      fontFamily="IBM Plex Mono"
                    >
                      {po2}
                    </text>
                  </g>
                );
              })}

              {/* Axes labels */}
              <text x="200" y="261" fontSize="10.5" fill="#334155" fontWeight="600">
                Partial Pressure of O₂ (mmHg)
              </text>

              {/* Tissue probe vertical line */}
              {(() => {
                const tx = 48 + (tissuePo2 / 105) * 412;
                const ty = 230 - (tissueSat / 100) * 195;
                const ax = 48 + (100 / 105) * 412;
                const ay = 230 - (alveolarSat / 100) * 195;
                return (
                  <>
                    <line
                      x1={tx}
                      y1="35"
                      x2={tx}
                      y2="230"
                      stroke="#D97706"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    {/* Reference Baseline Curve */}
                    <path
                      d={bohrCurvePoints.baselinePath}
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    {/* Live Shifted Curve */}
                    <path
                      d={bohrCurvePoints.livePath}
                      fill="none"
                      stroke="#1D63ED"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                    {/* Tissue Probe Point */}
                    <circle cx={tx} cy={ty} r="5.5" fill="#D97706" stroke="#fff" strokeWidth="2" />
                    <text
                      x={Math.min(tx + 8, 355)}
                      y={ty - 8}
                      fontSize="10"
                      fill="#B45309"
                      fontFamily="IBM Plex Mono"
                      fontWeight="600"
                    >
                      Tissue: {tissueSat.toFixed(1)}%
                    </text>
                    {/* Alveolar Loading Point */}
                    <circle cx={ax} cy={ay} r="5.5" fill="#059669" stroke="#fff" strokeWidth="2" />
                    <text
                      x={ax - 88}
                      y={ay + 16}
                      fontSize="10"
                      fill="#047857"
                      fontFamily="IBM Plex Mono"
                      fontWeight="600"
                    >
                      Alveoli: {alveolarSat.toFixed(1)}%
                    </text>
                  </>
                );
              })()}
            </svg>
            <div className="mt-2 flex flex-wrap items-center gap-5 px-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-2">
                <span className="h-0.5 w-5 border-t-2 border-dashed border-slate-400" />
                Normal Baseline (pH 7.40, 37°C)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-0.5 w-5 bg-[#1D63ED]" />
                Current Hemoglobin Affinity Curve
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">P₅₀ (50% Sat.)</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {liveP50.toFixed(1)} mmHg
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">O₂ Delivered to Tissue</p>
              <p className="mt-1 font-mono text-lg font-semibold text-[#1D63ED] tabular-nums">
                {o2Unloaded.toFixed(1)}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Bohr Shift Gain</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {extraBohrUnloading >= 0 ? '+' : ''}
                {extraBohrUnloading.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        {/* Bohr Controls */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">Physiological Presets</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPh(7.4);
                    setPaco2(40);
                    setTempC(37.0);
                    setTissuePo2(40);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Resting Muscle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPh(7.2);
                    setPaco2(55);
                    setTempC(38.8);
                    setTissuePo2(20);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  400m Sprint Muscle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPh(7.52);
                    setPaco2(26);
                    setTempC(36.8);
                    setTissuePo2(40);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Hyperventilation
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="bohr-ph" className="font-medium text-slate-700">
                    Arterial / Capillary pH
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    pH {ph.toFixed(2)}
                  </span>
                </div>
                <input
                  id="bohr-ph"
                  type="range"
                  min={7.1}
                  max={7.6}
                  step={0.02}
                  value={ph}
                  onChange={(e) => setPh(Number(e.target.value))}
                  className="biomed-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="bohr-co2" className="font-medium text-slate-700">
                    Partial Pressure CO₂ (PaCO₂)
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {paco2} mmHg
                  </span>
                </div>
                <input
                  id="bohr-co2"
                  type="range"
                  min={20}
                  max={65}
                  step={1}
                  value={paco2}
                  onChange={(e) => setPaco2(Number(e.target.value))}
                  className="biomed-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="bohr-temp" className="font-medium text-slate-700">
                    Tissue Temperature
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {tempC.toFixed(1)} °C
                  </span>
                </div>
                <input
                  id="bohr-temp"
                  type="range"
                  min={35.0}
                  max={41.0}
                  step={0.2}
                  value={tempC}
                  onChange={(e) => setTempC(Number(e.target.value))}
                  className="biomed-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="bohr-po2" className="font-medium text-slate-700">
                    Tissue pO₂ Probe
                  </label>
                  <span className="font-mono font-semibold text-amber-700 tabular-nums">
                    {tissuePo2} mmHg
                  </span>
                </div>
                <input
                  id="bohr-po2"
                  type="range"
                  min={15}
                  max={100}
                  step={1}
                  value={tissuePo2}
                  onChange={(e) => setTissuePo2(Number(e.target.value))}
                  className="biomed-slider mt-1.5 w-full"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
            <strong>Takeaway:</strong>{' '}
            {liveP50 > 28
              ? 'Rightward shift! Higher H⁺, CO₂, or temperature stabilizes hemoglobin’s tense state so it releases more O₂ to metabolically active tissue while still loading ~95%+ in the lungs.'
              : liveP50 < 25.5
                ? 'Leftward shift! Higher pH or cooler temperature increases hemoglobin’s O₂ affinity, holding onto O₂ more tightly in peripheral capillaries.'
                : 'Baseline sigmoidal cooperativity: steep middle slope delivers O₂ rapidly when tissue pO₂ drops from 40 to 20 mmHg.'}
          </div>
        </div>
      </section>

      {/* Lab 2: Pulmonary Spirometry */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Pulmonary Mechanics & Poiseuille’s Law
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-slate-900">
                Forced Spirometry Volume-Time Analyzer
              </h2>
            </div>
            <span className={`text-xs font-semibold ${spiroPattern.tone}`}>
              {spiroPattern.label}
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 p-3">
            <svg viewBox="0 0 480 265" className="w-full" aria-label="Spirometry Volume-Time Graph">
              {[0, 1, 2, 3, 4, 5].map((liters) => {
                const y = 230 - (liters / 5.5) * 195;
                return (
                  <g key={liters}>
                    <line x1="48" y1={y} x2="460" y2={y} stroke="#E2E8F0" />
                    <text x="16" y={y + 4} fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                      {liters}L
                    </text>
                  </g>
                );
              })}
              {[0, 1, 2, 3, 4, 5, 6].map((sec) => {
                const x = 48 + (sec / 6) * 412;
                return (
                  <g key={sec}>
                    <line
                      x1={x}
                      y1="35"
                      x2={x}
                      y2="230"
                      stroke={sec === 1 ? '#1D63ED' : '#E2E8F0'}
                      strokeDasharray={sec === 1 ? '4 3' : undefined}
                    />
                    <text x={x - 5} y="247" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                      {sec}s
                    </text>
                  </g>
                );
              })}
              <text x="196" y="261" fontSize="10.5" fill="#334155" fontWeight="600">
                Forced Expiration Time (seconds)
              </text>

              {/* Normal reference spirogram */}
              <path
                d={spiroPaths.refPath}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              {/* Active spirogram */}
              <path
                d={spiroPaths.curPath}
                fill="none"
                stroke="#0284C7"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* FEV1 point at t = 1s */}
              <circle
                cx={48 + (1 / 6) * 412}
                cy={230 - (fev1 / 5.5) * 195}
                r="5.5"
                fill="#1D63ED"
                stroke="#fff"
                strokeWidth="2"
              />
              <text
                x={48 + (1 / 6) * 412 + 8}
                y={230 - (fev1 / 5.5) * 195 + 4}
                fontSize="10"
                fill="#1D63ED"
                fontFamily="IBM Plex Mono"
                fontWeight="600"
              >
                FEV₁: {fev1} L
              </text>
            </svg>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="airway-slider" className="font-medium text-slate-700">
                  Bronchiolar Radius (r)
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {airwayRadiusPct}% of normal
                </span>
              </div>
              <input
                id="airway-slider"
                type="range"
                min={50}
                max={100}
                step={2}
                value={airwayRadiusPct}
                onChange={(e) => setAirwayRadiusPct(Number(e.target.value))}
                className="biomed-slider mt-2 w-full"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Poiseuille’s Law (R ∝ 1/r⁴): current airway resistance is{' '}
                <strong className="font-mono text-slate-800">
                  {resistanceMultiplier.toFixed(1)}×
                </strong>{' '}
                baseline.
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-700">Lung Tissue Compliance</p>
              <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setLungCompliance('normal')}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    lungCompliance === 'normal'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Normal Compliance
                </button>
                <button
                  type="button"
                  onClick={() => setLungCompliance('restrictive')}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    lungCompliance === 'restrictive'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Stiff / Restrictive
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">FEV₁</p>
                <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {fev1} L
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">FVC</p>
                <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {fvc.toFixed(1)} L
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">FEV₁/FVC</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#1D63ED] tabular-nums">
                  {(fev1Fvc * 100).toFixed(0)}%
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setAirwayRadiusPct(100);
              setLungCompliance('normal');
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Spirometry Parameters
          </button>
        </div>
      </section>
    </div>
  );
}
