import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { IMAGING_PLATES } from '../data/biomedData';

interface ImagingGalleryProps {
  initialPlateId?: string;
}

export function ImagingGallery({ initialPlateId }: ImagingGalleryProps) {
  const initialPlate =
    (initialPlateId && IMAGING_PLATES.find((p) => p.id === initialPlateId)) ||
    IMAGING_PLATES[0];

  const [selectedPlateId, setSelectedPlateId] = useState(initialPlate.id);
  const [activeCalloutId, setActiveCalloutId] = useState<string>(
    initialPlate.callouts[0].id
  );
  const [selfTestMode, setSelfTestMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const plate =
    IMAGING_PLATES.find((p) => p.id === selectedPlateId) ?? IMAGING_PLATES[0];
  const activeCallout =
    plate.callouts.find((c) => c.id === activeCalloutId) ?? plate.callouts[0];

  const handleSelectPlate = (id: string) => {
    setSelectedPlateId(id);
    const nextPlate = IMAGING_PLATES.find((p) => p.id === id);
    if (nextPlate && nextPlate.callouts.length > 0) {
      setActiveCalloutId(nextPlate.callouts[0].id);
    }
    setRevealedIds({});
  };

  const isRevealed = !selfTestMode || Boolean(revealedIds[activeCallout.id]);

  return (
    <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Plate Selector */}
      <div className="flex flex-col gap-3 lg:col-span-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Diagnostic & Microscopy Plates
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select a clinical scan or electron micrograph to inspect labeled structures.
          </p>

          <div className="mt-4 flex flex-col gap-2">
            {IMAGING_PLATES.map((item) => {
              const active = item.id === plate.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPlate(item.id)}
                  className={`flex flex-col rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#1D63ED] bg-blue-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[11px] font-medium text-slate-500">
                    {item.modality}
                  </span>
                  <span
                    className={`mt-0.5 text-sm font-semibold ${
                      active ? 'text-[#1D63ED]' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Center Annotated Image Viewport */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">
              {plate.modality} · {plate.system}
            </p>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {plate.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelfTestMode((v) => !v);
              setRevealedIds({});
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selfTestMode
                ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {selfTestMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {selfTestMode ? 'Self-Test Active' : 'Quiz Labels'}
          </button>
        </div>

        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-950 p-2">
          <div
            className={`relative overflow-hidden rounded-lg ${
              plate.id === 'fullbody-xray'
                ? 'aspect-[3/4] w-full max-w-[390px]'
                : 'aspect-[4/3] w-full'
            }`}
          >
            {!imgErrors[plate.id] ? (
              <img
                src={plate.src}
                alt={plate.title}
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, [plate.id]: true }))}
                className="h-full w-full object-cover select-none"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 text-sm text-slate-300">
                {plate.title}
              </div>
            )}

            {/* Anatomical Pins */}
            {plate.callouts.map((pin, index) => {
              const isActive = pin.id === activeCallout.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActiveCalloutId(pin.id)}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  aria-label={`Landmark ${index + 1}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 font-mono text-xs font-semibold shadow-sm transition-transform ${
                    isActive
                      ? 'z-20 scale-115 border-white bg-[#1D63ED] text-white ring-4 ring-[#1D63ED]/30'
                      : 'z-10 border-white bg-slate-900/85 text-white hover:scale-110 hover:bg-[#1D63ED]'
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          <strong className="text-slate-800">Imaging Physics:</strong> {plate.physicsNote}
        </p>
      </div>

      {/* Right Landmark Inspector */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Selected Landmark</p>
          <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
            {isRevealed ? (
              <>
                <p className="font-mono text-xs font-semibold text-[#1D63ED]">
                  Pin #{plate.callouts.findIndex((c) => c.id === activeCallout.id) + 1}
                </p>
                <h4 className="mt-1 font-display text-base font-semibold text-slate-900">
                  {activeCallout.label}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {activeCallout.detail}
                </p>
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="font-mono text-xs font-semibold text-[#1D63ED]">
                  Pin #{plate.callouts.findIndex((c) => c.id === activeCallout.id) + 1} · Hidden
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  Identify this anatomical structure on the scan before revealing the answer.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((prev) => ({ ...prev, [activeCallout.id]: true }))
                  }
                  className="rounded-lg bg-[#1D63ED] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Reveal Structure Name
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-500">All Landmarks on Plate</p>
          <div className="mt-2 flex flex-col gap-1.5">
            {plate.callouts.map((c, idx) => {
              const active = c.id === activeCallout.id;
              const shown = !selfTestMode || Boolean(revealedIds[c.id]);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCalloutId(c.id)}
                  className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#1D63ED] bg-blue-50/70 font-semibold text-[#1D63ED]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-mono text-[11px] font-semibold">0{idx + 1}</span>
                  <span className="truncate">{shown ? c.label : 'Hidden landmark — click to test'}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
