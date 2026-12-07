import { useEffect, useRef, useState } from 'react';
import { Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  ANATOMY_SYSTEMS,
  AnatomyLayer,
  ComputedVitals,
  LAYER_ASSETS,
  OrganId,
} from '../data/biomedData';

interface AnatomyStageProps {
  selectedOrgan: OrganId;
  onSelectOrgan: (id: OrganId, options?: { deepDive?: boolean }) => void;
  activeLayer: AnatomyLayer;
  onChangeLayer: (layer: AnatomyLayer) => void;
  isDeepDive: boolean;
  onResetOverview: () => void;
  vitals: ComputedVitals;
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

const ALL_SYSTEMS = Object.values(ANATOMY_SYSTEMS);

function clampPan(val: number, zoom: number): number {
  const bound = Math.max(0, 50 * (zoom - 1));
  return Math.max(-bound, Math.min(bound, val));
}

export function AnatomyStage({
  selectedOrgan,
  onSelectOrgan,
  activeLayer,
  onChangeLayer,
  isDeepDive,
  onResetOverview,
  vitals,
  statusType,
}: AnatomyStageProps) {
  const layer = LAYER_ASSETS[activeLayer];
  const organ = ANATOMY_SYSTEMS[selectedOrgan];

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [showConnections, setShowConnections] = useState<boolean>(true);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const movedRef = useRef<boolean>(false);

  // Sync camera zoom & pan with Overview vs Deep Dive + selected organ
  useEffect(() => {
    if (!isDeepDive) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const targetCoords = organ.coordsByLayer[activeLayer];
    const targetZoom = Math.max(1.4, Math.min(2.6, organ.focusZoom));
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

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4">
      {/* Stage Top Toolbar: Overview vs Deep Dive + Layer Switcher */}
      <div className="flex flex-col gap-2.5 border-b border-slate-100 pb-3">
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
            <span className="font-medium text-slate-800 truncate max-w-[190px]">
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
              <span className="min-w-[44px] text-center font-mono text-[11px] font-medium text-slate-700 tabular-nums">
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
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

      {/* Photorealistic Interactive Viewport */}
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

            {/* SVG Overlay: Connected Organ Pathways + Brachial Cuff Zone */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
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

              {/* Subtle Brachial BP Cuff Ring on Vascular / Organs when brachial selected */}
              {selectedOrgan === 'brachial' && selectedCoords && (
                <g>
                  <rect
                    x={selectedCoords.x - 4.2}
                    y={selectedCoords.y - 5.5}
                    width="8.4"
                    height="9"
                    rx="1.5"
                    fill="#1D63ED"
                    fillOpacity="0.22"
                    stroke="#1D63ED"
                    strokeWidth={0.45 / Math.sqrt(zoom)}
                  />
                </g>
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
                    onSelectOrgan(item.id, { deepDive: true });
                  }}
                  style={{
                    left: `${coords.x}%`,
                    top: `${coords.y}%`,
                    transform: `translate(-50%, -50%) scale(${pinScale})`,
                  }}
                  aria-label={`Inspect ${item.name}`}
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
                            ? 'bg-amber-50 text-amber-900 border border-amber-300'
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
      </div>

      {/* Bottom Micro Bar: Interaction Help & Live Context */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          {zoom > 1.05
            ? 'Drag image to pan · Scroll or +/− to zoom · Click Full Overview to step back'
            : 'Click any anatomical pin to zoom & deep-dive · Connected pathways highlighted in amber'}
        </span>
        <span className="font-mono font-medium text-slate-700 tabular-nums">
          BP {vitals.systolicBP}/{vitals.diastolicBP} · HR {vitals.heartRate} · SpO₂ {vitals.spo2}%
        </span>
      </div>
    </div>
  );
}
