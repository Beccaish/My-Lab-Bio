import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Brain,
  Gauge,
  Maximize2,
  MousePointerClick,
  RotateCcw,
  ScanLine,
  Sparkles,
  Stethoscope,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ANATOMY_SYSTEMS,
  AnatomyLayer,
  ComputedVitals,
  LAYER_ASSETS,
  OrganId,
  ScenarioId,
} from '../data/biomedData';

export type ExamTool = 'inspect' | 'stethoscope' | 'bp' | 'neuro' | 'xray-lens';

interface AnatomyStageProps {
  selectedOrgan: OrganId;
  onSelectOrgan: (id: OrganId, options?: { deepDive?: boolean }) => void;
  activeLayer: AnatomyLayer;
  onChangeLayer: (layer: AnatomyLayer) => void;
  isDeepDive: boolean;
  onResetOverview: () => void;
  onOpenLabModal: (organId?: OrganId) => void;
  vitals: ComputedVitals;
  scenarioId: ScenarioId;
  statusType: 'nominal' | 'compensating' | 'alert';
}

const LAYER_ORDER: AnatomyLayer[] = [
  'organs',
  'muscular',
  'skeletal',
  'xray',
  'vascular',
  'posterior',
  'brain',
];

const EXAM_TOOLS: {
  id: ExamTool;
  label: string;
  hint: string;
}[] = [
  { id: 'inspect', label: 'Inspect & Zoom', hint: 'Click any body part to zoom & open quick pop-up' },
  { id: 'stethoscope', label: 'Stethoscope', hint: 'Click Heart, Lungs, Carotid, or Abdomen to listen' },
  { id: 'bp', label: 'BP Cuff & Pulse', hint: 'Click Upper Arm, Neck, or Wrist to test BP & pulse' },
  { id: 'neuro', label: 'Neuro Reflex', hint: 'Click Brain Lobes or Arm Muscle to fire signal test' },
  { id: 'xray-lens', label: 'X-Ray Lens', hint: 'Click Head, Chest, Arm, or Abdomen to peek inside' },
];

const ALL_SYSTEMS = Object.values(ANATOMY_SYSTEMS);

function clampPan(val: number, zoom: number): number {
  const bound = Math.max(0, 50 * (zoom - 1));
  return Math.max(-bound, Math.min(bound, val));
}

function getRegionalXray(organId: OrganId): { src: string; title: string; note: string } {
  if (organId.startsWith('brain-')) {
    return {
      src: './src/assets/images/imaging_skull_xray_1796640281648.jpg',
      title: 'Lateral Skull & C-Spine X-Ray',
      note: 'Protective cranial vault, sinuses, jaw occlusion & C1–C4 neck alignment.',
    };
  }
  if (organId === 'brachial' || organId === 'muscle' || organId === 'carotid-radial') {
    return {
      src: './src/assets/images/imaging_arm_elbow_xray_1796640281157.jpg',
      title: 'Upper Arm & Elbow X-Ray',
      note: 'Humerus, elbow hinge, ulna & radius supporting the brachial & radial arteries.',
    };
  }
  if (
    organId === 'kidneys' ||
    organId === 'liver' ||
    organId === 'stomach' ||
    organId === 'pancreas' ||
    organId === 'spleen'
  ) {
    return {
      src: './src/assets/images/imaging_abdomen_xray_1796640281569.jpg',
      title: 'Abdominal KUB X-Ray',
      note: 'Lumbar spine L1–L5, lower ribs 10–12, psoas borders & retroperitoneal renal shadows.',
    };
  }
  return {
    src: './src/assets/images/imaging_chest_xray_1796639359040.jpg',
    title: 'PA Chest X-Ray',
    note: 'Dark air-filled alveoli inside bright calcium ribs with cardiac silhouette left of midline.',
  };
}

export function AnatomyStage({
  selectedOrgan,
  onSelectOrgan,
  activeLayer,
  onChangeLayer,
  isDeepDive,
  onResetOverview,
  onOpenLabModal,
  vitals,
  scenarioId,
  statusType,
}: AnatomyStageProps) {
  const layer = LAYER_ASSETS[activeLayer];
  const organ = ANATOMY_SYSTEMS[selectedOrgan];

  const [examTool, setExamTool] = useState<ExamTool>('inspect');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [showConnections, setShowConnections] = useState<boolean>(true);
  const [popupDismissed, setPopupDismissed] = useState<boolean>(false);
  const [neuroFlashText, setNeuroFlashText] = useState<string | null>(null);
  const [auscultationResult, setAuscultationResult] = useState<{
    title: string;
    soundText: string;
    finding: string;
  } | null>(null);
  const [quickCuffPressure, setQuickCuffPressure] = useState<number>(155);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const movedRef = useRef<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Sync camera zoom & pan with Overview vs Deep Dive + selected organ
  useEffect(() => {
    setPopupDismissed(false);
    if (!isDeepDive) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const targetCoords = organ.coordsByLayer[activeLayer];
    const targetZoom = Math.max(1.4, Math.min(2.4, organ.focusZoom));
    setZoom(targetZoom);
    if (targetCoords) {
      setPan({
        x: clampPan((50 - targetCoords.x) * targetZoom, targetZoom),
        y: clampPan((50 - targetCoords.y) * targetZoom, targetZoom),
      });
    } else {
      setPan({ x: 0, y: 0 });
    }
  }, [activeLayer, isDeepDive, organ, selectedOrgan]);

  const playBodySound = (kind: 'heart' | 'lung' | 'wheeze' | 'bowel' | 'pulse') => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;

      if (kind === 'heart' || kind === 'pulse') {
        // Play Lub-Dub cycle twice
        [0, 0.8].forEach((offset) => {
          const osc1 = ctx.createOscillator();
          const g1 = ctx.createGain();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(75, now + offset);
          osc1.frequency.exponentialRampToValueAtTime(42, now + offset + 0.09);
          g1.gain.setValueAtTime(0.28, now + offset);
          g1.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
          osc1.connect(g1);
          g1.connect(ctx.destination);
          osc1.start(now + offset);
          osc1.stop(now + offset + 0.12);

          const osc2 = ctx.createOscillator();
          const g2 = ctx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(95, now + offset + 0.24);
          osc2.frequency.exponentialRampToValueAtTime(52, now + offset + 0.31);
          g2.gain.setValueAtTime(0.22, now + offset + 0.24);
          g2.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.33);
          osc2.connect(g2);
          g2.connect(ctx.destination);
          osc2.start(now + offset + 0.24);
          osc2.stop(now + offset + 0.34);
        });
      } else if (kind === 'wheeze') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.linearRampToValueAtTime(340, now + 0.65);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.72);
      } else {
        // Soft airflow / bowel tone
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(kind === 'bowel' ? 210 : 180, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.45);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
      }
    } catch {
      // Audio optional if browser blocks autoplay
    }
  };

  const runToolOnOrgan = (targetId: OrganId) => {
    setPopupDismissed(false);

    if (examTool === 'stethoscope') {
      if (targetId === 'heart' || targetId === 'carotid-radial' || targetId === 'brachial') {
        playBodySound('heart');
        setAuscultationResult({
          title: `Auscultating ${ANATOMY_SYSTEMS[targetId].shortName}`,
          soundText: `♪ LUB-DUB (${vitals.heartRate} BPM)`,
          finding:
            vitals.heartRate > 100
              ? `Rapid S₁/S₂ rhythm (${vitals.heartRate} BPM tachycardia). Valves crisp.`
              : `Regular S₁ (AV shut) & S₂ (semilunar shut) at ${vitals.heartRate} BPM.`,
        });
      } else if (targetId === 'lungs') {
        const wheezing = scenarioId === 'asthma' || vitals.fev1FvcRatio < 0.7;
        playBodySound(wheezing ? 'wheeze' : 'lung');
        setAuscultationResult({
          title: 'Auscultating Bilateral Lung Fields',
          soundText: wheezing ? '♪ High-Pitched Expiratory Wheeze' : '♪ Soft Vesicular Airflow',
          finding: wheezing
            ? `Airway narrowing (FEV₁/FVC ${(vitals.fev1FvcRatio * 100).toFixed(0)}%) creates whistling wheezes; SpO₂ ${vitals.spo2}%.`
            : `Clear breath sounds at ${vitals.respiratoryRate} breaths/min; SpO₂ ${vitals.spo2}%.`,
        });
      } else if (targetId === 'stomach' || targetId === 'liver' || targetId === 'pancreas') {
        playBodySound('bowel');
        setAuscultationResult({
          title: 'Abdominal Quadrant Auscultation',
          soundText: '♪ Active Gurgling Peristalsis (12/min)',
          finding: 'Normal normoactive bowel sounds heard before palpation.',
        });
      } else {
        playBodySound('pulse');
        setAuscultationResult({
          title: `Listening near ${ANATOMY_SYSTEMS[targetId].shortName}`,
          soundText: '♪ Soft Vascular Flow',
          finding: `Stethoscope is best placed over Heart (5th ICS), Lungs, Carotid, or Brachial Artery.`,
        });
      }
      onSelectOrgan(targetId, { deepDive: false });
      return;
    }

    if (examTool === 'neuro') {
      if (targetId === 'brain-temporal') {
        setNeuroFlashText('Signal Fired: Ear CN VIII → Auditory Cortex → Wernicke’s → Broca’s!');
      } else if (targetId === 'brain-frontal' || targetId === 'muscle') {
        setNeuroFlashText('Signal Fired: Motor Cortex → Medulla Cross → Neuromuscular Ca²⁺ → Biceps!');
      } else if (targetId === 'brain-occipital') {
        setNeuroFlashText('Light Reflex: Retina CN II → Thalamus → Occipital V1 Visual Cortex!');
      } else if (targetId === 'brain-cerebellum') {
        setNeuroFlashText('Balance Check: Inner Ear Vestibular → Cerebellum Purkinje Adjustment!');
      } else if (targetId === 'brain-stem') {
        setNeuroFlashText('Autonomic Drive: Medulla CO₂ Sensor → Phrenic Nerve → Diaphragm!');
      } else {
        setNeuroFlashText(`Sensory Loop: ${ANATOMY_SYSTEMS[targetId].shortName} → Spinal Cord → Parietal Lobe`);
      }
      onSelectOrgan(targetId, { deepDive: true });
      return;
    }

    if (examTool === 'bp') {
      playBodySound('pulse');
      onSelectOrgan(
        targetId === 'carotid-radial' || targetId === 'heart' ? targetId : 'brachial',
        { deepDive: true }
      );
      return;
    }

    if (examTool === 'xray-lens') {
      onSelectOrgan(targetId, { deepDive: false });
      return;
    }

    // Default inspect & zoom
    onSelectOrgan(targetId, { deepDive: true });
  };

  const handleZoomBy = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(3.2, Number((prev + delta).toFixed(2))));
      setPan((p) => ({
        x: clampPan(p.x, next),
        y: clampPan(p.y, next),
      }));
      return next;
    });
  };

  const handleWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    handleZoomBy(delta);
  };

  const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (zoom <= 1.02) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    movedRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!dragStartRef.current || !stageRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      movedRef.current = true;
    }
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nextX = clampPan(dragStartRef.current.panX + (dx / rect.width) * 100, zoom);
    const nextY = clampPan(dragStartRef.current.panY + (dy / rect.height) * 100, zoom);
    setPan({ x: nextX, y: nextY });
  };

  const handlePointerUp: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (dragStartRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
    }
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const visibleOrgans = ALL_SYSTEMS.filter((o) => Boolean(o.coordsByLayer[activeLayer]));
  const selectedCoords = organ.coordsByLayer[activeLayer];

  const connectedLines =
    showConnections && selectedCoords
      ? organ.connectedTo
          .map((conn) => {
            const target = ANATOMY_SYSTEMS[conn.id];
            const tc = target?.coordsByLayer[activeLayer];
            if (!tc) return null;
            return {
              id: conn.id,
              name: target.shortName,
              from: selectedCoords,
              to: tc,
            };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)
      : [];

  const isXrayOrBrain = activeLayer === 'xray' || activeLayer === 'brain';
  const pinScale = 1 / Math.pow(zoom, 0.45);
  const bpWarningColor =
    statusType === 'alert'
      ? '#DC2626'
      : statusType === 'compensating'
        ? '#D97706'
        : '#1D63ED';

  const regionalXray = getRegionalXray(selectedOrgan);
  const korotkoffHeard =
    quickCuffPressure <= vitals.systolicBP && quickCuffPressure >= vitals.diastolicBP;

  const activeToolInfo = EXAM_TOOLS.find((t) => t.id === examTool) ?? EXAM_TOOLS[0];

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4">
      {/* Row 1: Interactive Clinical Exam Tools Palette ("Do Things on the Patient") */}
      <div className="border-b border-slate-100 pb-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-600">
            Lab Exam Tool: <span className="font-normal text-slate-500">{activeToolInfo.hint}</span>
          </span>
        </div>

        <div className="mt-1.5 grid grid-cols-5 gap-1">
          {EXAM_TOOLS.map((tool) => {
            const active = examTool === tool.id;
            const Icon =
              tool.id === 'inspect'
                ? MousePointerClick
                : tool.id === 'stethoscope'
                  ? Stethoscope
                  : tool.id === 'bp'
                    ? Gauge
                    : tool.id === 'neuro'
                      ? Brain
                      : ScanLine;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setExamTool(tool.id);
                  setPopupDismissed(false);
                  if (tool.id === 'neuro' && !selectedOrgan.startsWith('brain-')) {
                    onChangeLayer('brain');
                  } else if (tool.id === 'bp') {
                    onSelectOrgan('brachial', { deepDive: true });
                  }
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold transition-colors ${
                  active
                    ? 'border-[#1D63ED] bg-[#1D63ED] text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="truncate max-w-full">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Overview vs Deep Dive + Zoom + Layer Tabs */}
      <div className="mt-2.5 flex flex-col gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
                onResetOverview();
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                !isDeepDive && zoom <= 1.05
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Maximize2 className="h-3 w-3" />
              Full Overview
            </button>
            <span className="text-slate-300">→</span>
            <span className="max-w-[175px] truncate font-medium text-slate-800">
              {isDeepDive || zoom > 1.05 ? `Deep Dive: ${organ.shortName}` : layer.orientation}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowConnections((v) => !v)}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                showConnections
                  ? 'border-[#1D63ED] bg-blue-50 text-[#1D63ED]'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {showConnections ? 'Pathways On' : 'Pathways Off'}
            </button>

            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => handleZoomBy(-0.35)}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="rounded-md p-1 text-slate-700 hover:bg-white disabled:opacity-40"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[42px] text-center font-mono text-[11px] font-medium text-slate-700 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => handleZoomBy(0.35)}
                disabled={zoom >= 3.2}
                aria-label="Zoom in"
                className="rounded-md p-1 text-slate-700 hover:bg-white disabled:opacity-40"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  onResetOverview();
                }}
                aria-label="Reset overview zoom"
                className="rounded-md p-1 text-slate-700 hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 7 Anatomical Layer Tabs */}
        <div className="flex flex-wrap gap-1">
          {LAYER_ORDER.map((id) => {
            const item = LAYER_ASSETS[id];
            const active = activeLayer === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeLayer(id)}
                className={`rounded-lg border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Photorealistic Interactive Viewport + Live On-Body Pop-Up Overlays */}
      <div
        className={`relative mt-3 flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-slate-200 ${
          isXrayOrBrain ? 'bg-[#090F17]' : 'bg-[#EEF2F7]'
        }`}
      >
        <div
          ref={stageRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative w-full max-w-[460px] overflow-hidden select-none ${
            layer.aspect === '4/3' ? 'aspect-[4/3]' : 'aspect-[3/4]'
          } ${zoom > 1.02 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
        >
          <div
            style={{
              transform: `translate(${pan.x}%, ${pan.y}%) scale(${zoom})`,
              transformOrigin: '50% 50%',
              transition: isDragging ? 'none' : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="relative h-full w-full"
          >
            {!imgError[activeLayer] ? (
              <img
                src={layer.src}
                alt={`${layer.label} — ${layer.orientation}`}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImgError((prev) => ({ ...prev, [activeLayer]: true }))}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-slate-500">
                {layer.label} anatomical plate unavailable
              </div>
            )}

            {/* SVG Overlay: Brain Lobe Highlight + Connected Organ Pathways + Brachial Cuff Zone */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {activeLayer === 'brain' && (
                <g>
                  {[
                    {
                      id: 'brain-frontal',
                      d: 'M 17 50 Q 17 16 47 12 L 49 32 Q 35 45 27 56 Z',
                      color: '#3B82F6',
                    },
                    {
                      id: 'brain-parietal',
                      d: 'M 47 12 Q 66 9 76 23 L 68 41 L 49 32 Z',
                      color: '#0EA5E9',
                    },
                    {
                      id: 'brain-occipital',
                      d: 'M 76 23 Q 87 34 84 56 L 67 50 L 68 41 Z',
                      color: '#8B5CF6',
                    },
                    {
                      id: 'brain-temporal',
                      d: 'M 32 45 Q 46 35 61 42 L 58 56 Q 42 58 32 52 Z',
                      color: '#F59E0B',
                    },
                    {
                      id: 'brain-cerebellum',
                      d: 'M 60 51 Q 77 48 79 65 Q 72 78 60 73 Z',
                      color: '#EC4899',
                    },
                    {
                      id: 'brain-stem',
                      d: 'M 47 47 L 57 47 L 62 93 L 55 93 L 49 69 Q 45 58 47 47 Z',
                      color: '#10B981',
                    },
                  ].map((zone) => {
                    const isSel = selectedOrgan === zone.id;
                    return (
                      <path
                        key={zone.id}
                        d={zone.d}
                        fill={zone.color}
                        fillOpacity={isSel ? 0.34 : 0.12}
                        stroke={zone.color}
                        strokeOpacity={isSel ? 0.9 : 0.4}
                        strokeWidth={isSel ? 0.65 / Math.sqrt(zoom) : 0.3 / Math.sqrt(zoom)}
                      />
                    );
                  })}
                </g>
              )}

              {connectedLines.map((line) => (
                <g key={line.id}>
                  <line
                    x1={line.from.x}
                    y1={line.from.y}
                    x2={line.to.x}
                    y2={line.to.y}
                    stroke="#ffffff"
                    strokeOpacity="0.7"
                    strokeWidth={0.9 / Math.sqrt(zoom)}
                  />
                  <line
                    x1={line.from.x}
                    y1={line.from.y}
                    x2={line.to.x}
                    y2={line.to.y}
                    stroke={bpWarningColor}
                    strokeWidth={0.55 / Math.sqrt(zoom)}
                    strokeDasharray="1.8 1.2"
                  />
                </g>
              ))}

              {selectedOrgan === 'brachial' && selectedCoords && (
                <rect
                  x={selectedCoords.x - 4.2}
                  y={selectedCoords.y - 5.5}
                  width="8.4"
                  height="9"
                  rx="1.5"
                  fill="#1D63ED"
                  fillOpacity="0.25"
                  stroke="#1D63ED"
                  strokeWidth={0.45 / Math.sqrt(zoom)}
                />
              )}
            </svg>

            {/* Interactive Anatomical Pins */}
            {visibleOrgans.map((item) => {
              const coords = item.coordsByLayer[activeLayer];
              if (!coords) return null;
              const isSelected = item.id === selectedOrgan;
              const isConnected = organ.connectedTo.some((c) => c.id === item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (movedRef.current) return;
                    runToolOnOrgan(item.id);
                  }}
                  style={{
                    left: `${coords.x}%`,
                    top: `${coords.y}%`,
                    transform: `translate(-50%, -50%) scale(${pinScale})`,
                  }}
                  aria-label={`Examine ${item.name}`}
                  className={`group absolute flex items-center gap-1.5 transition-all ${
                    isSelected ? 'z-30' : isConnected ? 'z-20' : 'z-10'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-sm transition-transform group-hover:scale-115 ${
                      isSelected
                        ? 'border-white bg-[#1D63ED] ring-4 ring-[#1D63ED]/30'
                        : isConnected
                          ? 'border-white bg-amber-500 ring-2 ring-amber-400/40'
                          : 'border-white bg-slate-900/80 group-hover:bg-[#1D63ED]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                  {(isSelected || activeLayer === 'brain' || isConnected) && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold shadow-xs whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#1D63ED] text-white'
                          : isConnected
                            ? 'border border-amber-300 bg-amber-50 text-amber-900'
                            : 'bg-slate-900/85 text-white'
                      }`}
                    >
                      {item.shortName}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* FLOATING ON-BODY VISUAL POP-UP OVERLAYS BASED ON ACTIVE TOOL */}

        {/* A. X-Ray Lens Pop-Up Preview */}
        {examTool === 'xray-lens' && !popupDismissed && (
          <div className="absolute right-3 bottom-3 z-40 w-56 overflow-hidden rounded-xl border border-slate-700 bg-slate-950/95 p-2.5 text-white shadow-xl">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-sky-300">
                <ScanLine className="h-3.5 w-3.5" />
                X-Ray Lens: {organ.shortName}
              </span>
              <button
                type="button"
                onClick={() => setPopupDismissed(true)}
                aria-label="Close X-ray lens"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <img
              src={regionalXray.src}
              alt={regionalXray.title}
              referrerPolicy="no-referrer"
              className="mt-1.5 aspect-[4/3] w-full rounded-lg border border-slate-800 object-cover"
            />
            <p className="mt-1.5 text-[11px] font-semibold text-white">{regionalXray.title}</p>
            <p className="mt-0.5 text-[10px] leading-snug text-slate-300">{regionalXray.note}</p>
          </div>
        )}

        {/* B. Inline BP Cuff & Korotkoff Pop-Up right on the patient */}
        {examTool === 'bp' && !popupDismissed && (
          <div className="absolute right-3 bottom-3 z-40 w-64 rounded-xl border border-blue-200 bg-white/95 p-3 shadow-xl backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1D63ED]">
                <Gauge className="h-3.5 w-3.5" />
                On-Arm Cuff Test
              </span>
              <button
                type="button"
                onClick={() => setPopupDismissed(true)}
                aria-label="Close cuff popup"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                {quickCuffPressure} mmHg
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  korotkoffHeard ? 'text-[#1D63ED]' : 'text-slate-500'
                }`}
              >
                {korotkoffHeard
                  ? '● Korotkoff Tap Heard!'
                  : quickCuffPressure > vitals.systolicBP
                    ? 'Occluded (Silent)'
                    : 'Below Diastolic'}
              </span>
            </div>
            <input
              aria-label="Adjust on-arm BP cuff pressure"
              type="range"
              min={50}
              max={190}
              value={quickCuffPressure}
              onChange={(e) => setQuickCuffPressure(Number(e.target.value))}
              className="biomed-slider mt-1.5 w-full"
            />
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
              <span>Target: {vitals.systolicBP}/{vitals.diastolicBP} mmHg</span>
              <button
                type="button"
                onClick={() => onOpenLabModal('brachial')}
                className="font-semibold text-[#1D63ED] hover:underline"
              >
                Full Lab Pop-Up →
              </button>
            </div>
          </div>
        )}

        {/* C. Stethoscope Auscultation Pop-Up */}
        {examTool === 'stethoscope' && auscultationResult && !popupDismissed && (
          <div className="absolute right-3 bottom-3 z-40 w-64 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1D63ED]">
                <Volume2 className="h-3.5 w-3.5" />
                {auscultationResult.title}
              </span>
              <button
                type="button"
                onClick={() => setPopupDismissed(true)}
                aria-label="Close stethoscope popup"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1.5 rounded-md bg-blue-50 px-2 py-1 font-mono text-xs font-semibold text-[#1D63ED]">
              {auscultationResult.soundText}
            </p>
            <p className="mt-1.5 text-[11px] leading-snug text-slate-700">
              {auscultationResult.finding}
            </p>
            <button
              type="button"
              onClick={() => onOpenLabModal(selectedOrgan)}
              className="mt-2 w-full rounded-lg bg-[#1D63ED] py-1.5 text-[11px] font-medium text-white hover:bg-blue-700"
            >
              Open Interactive Lab Pop-Up →
            </button>
          </div>
        )}

        {/* D. Neuro Signal Flash Pop-Up */}
        {examTool === 'neuro' && neuroFlashText && !popupDismissed && (
          <div className="absolute right-3 bottom-3 z-40 w-64 rounded-xl border border-amber-300 bg-amber-50/95 p-3 shadow-xl backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                <Activity className="h-3.5 w-3.5" />
                Live Neural Pathway Fired
              </span>
              <button
                type="button"
                onClick={() => setPopupDismissed(true)}
                aria-label="Close neuro popup"
                className="rounded p-0.5 text-amber-700 hover:bg-amber-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 text-[11px] font-medium leading-snug text-slate-800">
              {neuroFlashText}
            </p>
            <button
              type="button"
              onClick={() => onOpenLabModal(selectedOrgan)}
              className="mt-2 w-full rounded-lg bg-[#1D63ED] py-1.5 text-[11px] font-medium text-white hover:bg-blue-700"
            >
              Test Brain & Organ Lab →
            </button>
          </div>
        )}

        {/* E. Inspect Mode: Floating Quick Visual Pop-Up Card on the Patient */}
        {examTool === 'inspect' && (isDeepDive || zoom > 1.05) && !popupDismissed && (
          <div className="absolute right-3 bottom-3 z-40 w-64 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-slate-500">{organ.system}</p>
                <p className="truncate text-xs font-bold text-slate-900">{organ.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setPopupDismissed(true)}
                aria-label="Minimize card"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-700">
              {organ.coreTakeaway}
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenLabModal(selectedOrgan)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#1D63ED] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
              >
                <Sparkles className="h-3 w-3" />
                Open Hands-On Lab
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  onResetOverview();
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              >
                100%
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Cross-View Connection Bar */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-[11px] font-semibold text-slate-600">
          Connected from {organ.shortName}:
        </span>
        {organ.connectedTo.map((conn) => {
          const target = ANATOMY_SYSTEMS[conn.id];
          const onThisView = Boolean(target.coordsByLayer[activeLayer]);
          return (
            <button
              key={conn.id}
              type="button"
              onClick={() => onSelectOrgan(conn.id, { deepDive: true })}
              title={conn.relation}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-800 transition-colors hover:border-[#1D63ED] hover:text-[#1D63ED]"
            >
              <span>→ {target.shortName}</span>
              {!onThisView && (
                <span className="text-[10px] text-slate-400">
                  ({LAYER_ASSETS[target.preferredLayer].label})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Micro Bar */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          {zoom > 1.05
            ? 'Drag image to pan · Scroll to zoom · Switch Lab Exam Tools above to test on body'
            : 'Pick a Lab Tool above (Stethoscope, BP Cuff, Neuro, X-Ray Lens) and click the body!'}
        </span>
        <span className="font-mono font-medium text-slate-700 tabular-nums">
          BP {vitals.systolicBP}/{vitals.diastolicBP} · HR {vitals.heartRate} · SpO₂ {vitals.spo2}%
        </span>
      </div>
    </div>
  );
}
