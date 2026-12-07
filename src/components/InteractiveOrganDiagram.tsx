import { useState } from 'react';
import { ANATOMY_SYSTEMS, OrganId } from '../data/biomedData';

interface InteractiveOrganDiagramProps {
  organId: OrganId;
  activeSubPartId: string;
  onSelectSubPart: (subPartId: string) => void;
  onSelectOrgan: (organId: OrganId) => void;
}

interface SubPin {
  id: string;
  x: number;
  y: number;
  label: string;
}

interface OrganPin {
  id: OrganId;
  x: number;
  y: number;
  label: string;
}

function PhotoAtlasFrame({
  src,
  alt,
  title,
  hint,
  aspectClass = 'aspect-[4/3]',
  imgClassName = 'object-cover object-center',
  children,
}: {
  src: string;
  alt: string;
  title: string;
  hint: string;
  aspectClass?: string;
  imgClassName?: string;
  children: React.ReactNode;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-slate-800">{title}</span>
        <span className="shrink-0 text-slate-500">{hint}</span>
      </div>
      <div
        className={`relative mt-2 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900 select-none ${aspectClass}`}
      >
        {!imgError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full ${imgClassName}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-slate-300">
            {alt}
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-slate-950/15" />
        {children}
      </div>
    </div>
  );
}

function SubPinButton({
  pin,
  active,
  onClick,
}: {
  pin: SubPin;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
      className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
      aria-label={pin.label}
    >
      <span
        className={`flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold shadow-sm transition-all whitespace-nowrap ${
          active
            ? 'scale-105 border-amber-300 bg-[#1D63ED] text-white ring-2 ring-amber-400/70'
            : 'border-white/80 bg-slate-900/80 text-white hover:bg-[#1D63ED]'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            active ? 'bg-amber-300' : 'bg-sky-300 group-hover:bg-white'
          }`}
        />
        {pin.label}
      </span>
    </button>
  );
}

function OrganPinButton({
  pin,
  active,
  onClick,
}: {
  pin: OrganPin;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
    >
      <span
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold shadow-sm transition-all whitespace-nowrap ${
          active
            ? 'scale-105 border-white bg-[#1D63ED] text-white ring-2 ring-white/80'
            : 'border-slate-300/90 bg-white/92 text-slate-900 hover:border-[#1D63ED] hover:bg-blue-50'
        }`}
      >
        {pin.label}
      </span>
    </button>
  );
}

function JumpBadge({
  x,
  y,
  label,
  tone = 'slate',
  onClick,
}: {
  x: number;
  y: number;
  label: string;
  tone?: 'red' | 'blue' | 'amber' | 'emerald' | 'slate';
  onClick: () => void;
}) {
  const toneStyles: Record<typeof tone, string> = {
    red: 'border-rose-300/90 bg-rose-950/85 text-rose-100 hover:bg-rose-800',
    blue: 'border-sky-300/90 bg-slate-900/85 text-sky-100 hover:bg-[#1D63ED]',
    amber: 'border-amber-300/90 bg-amber-950/85 text-amber-100 hover:bg-amber-800',
    emerald: 'border-emerald-300/90 bg-emerald-950/85 text-emerald-100 hover:bg-emerald-800',
    slate: 'border-white/70 bg-slate-900/80 text-white hover:bg-[#1D63ED]',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-md border px-2 py-0.5 text-[10px] font-semibold shadow-sm backdrop-blur-xs transition-colors whitespace-nowrap ${toneStyles[tone]}`}
    >
      {label}
    </button>
  );
}

export function InteractiveOrganDiagram({
  organId,
  activeSubPartId,
  onSelectSubPart,
  onSelectOrgan,
}: InteractiveOrganDiagramProps) {
  const organ = ANATOMY_SYSTEMS[organId];
  const isBrain = organId.startsWith('brain-');
  const isGI =
    organId === 'liver' ||
    organId === 'stomach' ||
    organId === 'pancreas' ||
    organId === 'spleen';

  // 1. BRAIN LOBES & SUB-STRUCTURES REALISTIC 3D LATERAL ATLAS
  if (isBrain) {
    const lobePins: OrganPin[] = [
      { id: 'brain-frontal', x: 22, y: 40, label: 'Frontal' },
      { id: 'brain-parietal', x: 58, y: 21, label: 'Parietal' },
      { id: 'brain-occipital', x: 82, y: 46, label: 'Occipital' },
      { id: 'brain-temporal', x: 51, y: 58, label: 'Temporal' },
      { id: 'brain-cerebellum', x: 70, y: 76, label: 'Cerebellum' },
      { id: 'brain-stem', x: 55, y: 84, label: 'Brainstem' },
    ];

    const subPinsByLobe: Partial<Record<OrganId, SubPin[]>> = {
      'brain-frontal': [
        { id: 'prefrontal', x: 16, y: 49, label: 'Prefrontal' },
        { id: 'motor-cortex', x: 38, y: 26, label: 'Motor Strip' },
        { id: 'broca', x: 31, y: 57, label: 'Broca’s' },
        { id: 'central-sulcus', x: 46, y: 31, label: 'Central Sulcus' },
      ],
      'brain-parietal': [
        { id: 'somatosensory', x: 49, y: 29, label: 'Touch Strip' },
        { id: 'postcentral', x: 59, y: 36, label: 'Postcentral' },
        { id: 'spatial-parietal', x: 69, y: 28, label: 'Spatial Map' },
      ],
      'brain-temporal': [
        { id: 'auditory', x: 47, y: 50, label: 'Auditory' },
        { id: 'wernicke', x: 65, y: 49, label: 'Wernicke’s' },
        { id: 'hippocampus', x: 52, y: 67, label: 'Hippocampus' },
        { id: 'amygdala', x: 36, y: 65, label: 'Amygdala' },
      ],
      'brain-occipital': [
        { id: 'v1', x: 85, y: 53, label: 'V1 Visual' },
        { id: 'calcarine', x: 78, y: 61, label: 'Calcarine' },
        { id: 'visual-assoc', x: 73, y: 41, label: 'V2–V5' },
      ],
      'brain-cerebellum': [
        { id: 'hemispheres', x: 75, y: 69, label: 'Hemisphere' },
        { id: 'vermis', x: 64, y: 74, label: 'Vermis' },
        { id: 'arbor-vitae', x: 70, y: 83, label: 'Arbor Vitae' },
        { id: 'purkinje', x: 80, y: 79, label: 'Purkinje' },
      ],
      'brain-stem': [
        { id: 'midbrain', x: 52, y: 72, label: 'Midbrain' },
        { id: 'pons', x: 50, y: 80, label: 'Pons' },
        { id: 'medulla', x: 56, y: 90, label: 'Medulla' },
        { id: 'reticular', x: 61, y: 77, label: 'RAS Alert' },
      ],
    };

    const subPins = subPinsByLobe[organId] ?? [];

    return (
      <PhotoAtlasFrame
        src="./src/assets/images/atlas_brain_lateral_1796641443588.jpg"
        alt="3D lateral human brain atlas showing cerebral lobes, cerebellum, and brainstem"
        title={`3D Brain Atlas: ${organ.name}`}
        hint="Click lobe or deep region"
      >
        {/* Crisp dashed neural tract pathways anchored directly on top of the 3D render */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Arcuate Fasciculus: Wernicke -> Broca */}
          <path
            d="M 65 49 Q 48 41 31 57"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="0.9"
            strokeDasharray="2.2 1.6"
            opacity="0.9"
          />
          {/* Corticospinal Motor Tract: Motor Strip -> Brainstem */}
          <path
            d="M 38 26 Q 48 54 55 86"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="0.9"
            strokeDasharray="2.2 1.6"
            opacity="0.85"
          />
          {/* Visual Projection: Occipital -> Temporal/Parietal */}
          <path
            d="M 83 50 Q 74 44 65 49"
            fill="none"
            stroke="#C084FC"
            strokeWidth="0.9"
            strokeDasharray="2.2 1.6"
            opacity="0.85"
          />
        </svg>

        {lobePins
          .filter((lp) => lp.id !== organId)
          .map((pin) => (
            <OrganPinButton
              key={pin.id}
              pin={pin}
              active={false}
              onClick={() => onSelectOrgan(pin.id)}
            />
          ))}

        {subPins.map((sp) => (
          <SubPinButton
            key={sp.id}
            pin={sp}
            active={activeSubPartId === sp.id}
            onClick={() => onSelectSubPart(sp.id)}
          />
        ))}

        <span className="pointer-events-none absolute bottom-1.5 left-2 rounded bg-slate-950/70 px-1.5 py-0.5 text-[9px] font-medium text-slate-200">
          Tracts: Speech (Gold) · Motor (Blue) · Visual (Purple)
        </span>
      </PhotoAtlasFrame>
    );
  }

  // 2. KIDNEY CORONAL CUTAWAY & RAAS / EPO CONNECTIONS
  if (organId === 'kidneys') {
    const kidneyPins: SubPin[] = [
      { id: 'cortex-glomerulus', x: 18, y: 28, label: 'Renal Cortex (Glomeruli)' },
      { id: 'medulla-henle', x: 77, y: 34, label: 'Medulla Pyramids' },
      { id: 'renal-vein-epo', x: 42, y: 55, label: 'Renal Vein & EPO' },
      { id: 'pelvis-ureter', x: 57, y: 76, label: 'Pelvis & Ureter' },
    ];

    return (
      <PhotoAtlasFrame
        src="./src/assets/images/atlas_kidney_cutaway_1796641452334.jpg"
        alt="3D coronal cutaway of human kidneys showing renal cortex, medulla pyramids, vessels, and ureter"
        title="3D Renal Cutaway: Nephrons & Blood Links"
        hint="Click kidney structures"
      >
        {kidneyPins.map((pin) => (
          <SubPinButton
            key={pin.id}
            pin={pin}
            active={activeSubPartId === pin.id}
            onClick={() => onSelectSubPart(pin.id)}
          />
        ))}
        <JumpBadge
          x={16}
          y={87}
          label="← Heart / Aorta (20% Flow)"
          tone="red"
          onClick={() => onSelectOrgan('heart')}
        />
        <JumpBadge
          x={84}
          y={13}
          label="RAAS → Systemic BP"
          tone="amber"
          onClick={() => onSelectOrgan('brachial')}
        />
        <JumpBadge
          x={84}
          y={87}
          label="EPO → Red Marrow"
          tone="blue"
          onClick={() => onSelectOrgan('skeletal')}
        />
      </PhotoAtlasFrame>
    );
  }

  // 3. HEART 4-CHAMBER CORONAL CUTAWAY
  if (organId === 'heart') {
    const heartPins: SubPin[] = [
      { id: 'sa-av', x: 31, y: 33, label: 'SA & AV Nodes' },
      { id: 'right-heart', x: 40, y: 66, label: 'Right Ventricle (Low O₂)' },
      { id: 'valves', x: 60, y: 50, label: 'Mitral & Tricuspid' },
      { id: 'left-heart', x: 65, y: 73, label: 'Left Ventricle (120 mmHg)' },
    ];

    return (
      <PhotoAtlasFrame
        src="./src/assets/images/atlas_heart_cutaway_1796641452378.jpg"
        alt="3D anterior coronal cutaway of the human heart showing chambers, valves, aorta, and pulmonary trunk"
        title="3D Heart Cutaway: Double-Circuit Pump"
        hint="Click chambers & valves"
      >
        {heartPins.map((pin) => (
          <SubPinButton
            key={pin.id}
            pin={pin}
            active={activeSubPartId === pin.id}
            onClick={() => onSelectSubPart(pin.id)}
          />
        ))}
        <JumpBadge
          x={15}
          y={86}
          label="← Lungs (O₂ Pickup)"
          tone="blue"
          onClick={() => onSelectOrgan('lungs')}
        />
        <JumpBadge
          x={82}
          y={13}
          label="Aorta → Arm BP Cuff →"
          tone="red"
          onClick={() => onSelectOrgan('brachial')}
        />
        <JumpBadge
          x={84}
          y={86}
          label="Kidneys (20% CO)"
          tone="amber"
          onClick={() => onSelectOrgan('kidneys')}
        />
      </PhotoAtlasFrame>
    );
  }

  // 4. LUNGS TRACHEA, BRONCHIOLES, ALVEOLI & DIAPHRAGM CUTAWAY
  if (organId === 'lungs') {
    const lungPins: SubPin[] = [
      { id: 'trachea', x: 49, y: 20, label: 'Trachea & Carina' },
      { id: 'bronchioles', x: 62, y: 49, label: 'Bronchioles' },
      { id: 'alveoli', x: 75, y: 60, label: 'Alveoli (O₂ / CO₂)' },
      { id: 'diaphragm', x: 50, y: 82, label: 'Diaphragm Dome' },
    ];

    return (
      <PhotoAtlasFrame
        src="./src/assets/images/atlas_lungs_cutaway_1796641451844.jpg"
        alt="3D thoracic respiratory cutaway showing trachea, bronchioles, alveoli, and diaphragm"
        title="3D Respiratory Atlas: Airways & Alveoli"
        hint="Click airway parts"
      >
        {lungPins.map((pin) => (
          <SubPinButton
            key={pin.id}
            pin={pin}
            active={activeSubPartId === pin.id}
            onClick={() => onSelectSubPart(pin.id)}
          />
        ))}
        <JumpBadge
          x={16}
          y={86}
          label="← Heart Pump"
          tone="red"
          onClick={() => onSelectOrgan('heart')}
        />
        <JumpBadge
          x={84}
          y={13}
          label="Medulla Drive →"
          tone="emerald"
          onClick={() => onSelectOrgan('brain-stem')}
        />
      </PhotoAtlasFrame>
    );
  }

  // 5. GI, LIVER, PANCREAS & SPLEEN PORTAL NETWORK
  if (isGI) {
    const organPins: OrganPin[] = [
      { id: 'liver', x: 26, y: 34, label: 'Liver' },
      { id: 'stomach', x: 61, y: 45, label: 'Stomach' },
      { id: 'pancreas', x: 52, y: 71, label: 'Pancreas' },
      { id: 'spleen', x: 82, y: 51, label: 'Spleen' },
    ];

    const giSubPins: Partial<Record<OrganId, SubPin[]>> = {
      liver: [
        { id: 'hepatocytes', x: 24, y: 27, label: 'Hepatocytes' },
        { id: 'portal-vein', x: 44, y: 44, label: 'Portal Vein' },
        { id: 'gallbladder', x: 30, y: 58, label: 'Gallbladder' },
      ],
      stomach: [
        { id: 'parietal', x: 60, y: 38, label: 'Fundus & Acid' },
        { id: 'duodenum', x: 53, y: 58, label: 'Duodenum' },
        { id: 'villi', x: 66, y: 53, label: 'Antrum / Villi' },
        { id: 'colon', x: 46, y: 84, label: 'GI Outflow' },
      ],
      pancreas: [
        { id: 'beta-cells', x: 44, y: 69, label: 'β-Cells (Insulin)' },
        { id: 'alpha-cells', x: 62, y: 72, label: 'α-Cells (Glucagon)' },
        { id: 'acinar', x: 53, y: 60, label: 'Acinar Duct' },
      ],
      spleen: [
        { id: 'white-pulp', x: 82, y: 41, label: 'White Pulp (Immune)' },
        { id: 'red-pulp', x: 84, y: 60, label: 'Red Pulp (RBC Filter)' },
        { id: 'splenic-vessels', x: 70, y: 51, label: 'Splenic Vein' },
      ],
    };

    const subPins = giSubPins[organId] ?? [];

    return (
      <PhotoAtlasFrame
        src="./src/assets/images/atlas_digestive_portal_1796641451820.jpg"
        alt="3D upper digestive and metabolic atlas showing liver, gallbladder, portal vein, stomach, pancreas, and spleen"
        title="3D Metabolic & Portal Atlas"
        hint="Click organ or structure"
      >
        {organPins
          .filter((op) => op.id !== organId)
          .map((pin) => (
            <OrganPinButton
              key={pin.id}
              pin={pin}
              active={false}
              onClick={() => onSelectOrgan(pin.id)}
            />
          ))}
        {subPins.map((sp) => (
          <SubPinButton
            key={sp.id}
            pin={sp}
            active={activeSubPartId === sp.id}
            onClick={() => onSelectSubPart(sp.id)}
          />
        ))}
        <JumpBadge
          x={84}
          y={87}
          label="Insulin → Muscle GLUT4"
          tone="blue"
          onClick={() => onSelectOrgan('muscle')}
        />
      </PhotoAtlasFrame>
    );
  }

  // 6A. SKELETAL THORACIC CAGE, SPINE & RED MARROW
  if (organId === 'skeletal') {
    const skelPins: SubPin[] = [
      { id: 'spine', x: 50, y: 39, label: 'Cervical / Thoracic Spine' },
      { id: 'ribcage', x: 38, y: 57, label: 'Sternum & Ribs' },
      { id: 'red-marrow', x: 60, y: 56, label: 'Red Bone Marrow' },
    ];

    return (
      <PhotoAtlasFrame
        src="./src/assets/images/anatomy_skeleton_anterior_1796640118322.jpg"
        alt="3D human skeleton axial ribcage, sternum, spine, and shoulder joints"
        title="3D Axial Skeleton & Red Marrow"
        hint="Click bone structures"
        imgClassName="object-cover object-[50%_26%]"
      >
        {skelPins.map((pin) => (
          <SubPinButton
            key={pin.id}
            pin={pin}
            active={activeSubPartId === pin.id}
            onClick={() => onSelectSubPart(pin.id)}
          />
        ))}
        <JumpBadge
          x={17}
          y={87}
          label="← Kidney EPO Signal"
          tone="amber"
          onClick={() => onSelectOrgan('kidneys')}
        />
        <JumpBadge
          x={82}
          y={87}
          label="Deltoid & Arm Vessels"
          tone="red"
          onClick={() => onSelectOrgan('muscle')}
        />
      </PhotoAtlasFrame>
    );
  }

  // 6B. UPPER LIMB ARTERIAL BP CUFF, RADIAL PULSE & MUSCLE ATLAS
  const armOrganPins: OrganPin[] = [
    { id: 'muscle', x: 31, y: 17, label: 'Deltoid Muscle' },
    { id: 'brachial', x: 36, y: 52, label: 'Brachial BP Cuff' },
    { id: 'carotid-radial', x: 78, y: 71, label: 'Radial Wrist Pulse' },
  ];

  const armSubPinsByOrgan: Partial<Record<OrganId, SubPin[]>> = {
    brachial: [
      { id: 'cuff-zone', x: 36, y: 49, label: 'BP Cuff Zone' },
      { id: 'brachial-artery', x: 40, y: 63, label: 'Brachial Artery' },
      { id: 'antecubital', x: 50, y: 74, label: 'Inner Elbow (Scope)' },
    ],
    'carotid-radial': [
      { id: 'radial-wrist', x: 80, y: 71, label: 'Radial Artery (Wrist)' },
      { id: 'carotid-neck', x: 18, y: 15, label: 'Carotid (Neck)' },
      { id: 'baroreceptors', x: 24, y: 27, label: 'Baroreceptors' },
    ],
    muscle: [
      { id: 'deltoid-im', x: 31, y: 18, label: 'Deltoid IM Site' },
      { id: 'biceps', x: 29, y: 42, label: 'Biceps Brachii' },
      { id: 'sarcoplasmic', x: 44, y: 35, label: 'Ca²⁺ Trigger' },
      { id: 'actin-myosin', x: 64, y: 62, label: 'Forearm Flexors' },
    ],
  };

  const armSubPins = armSubPinsByOrgan[organId] ?? [];

  return (
    <PhotoAtlasFrame
      src="./src/assets/images/atlas_arm_bp_pulse_1796641452370.jpg"
      alt="3D translucent human shoulder and arm showing deltoid muscle, humerus bone, brachial artery, blue BP cuff, and radial wrist pulse"
      title="3D Upper-Limb Vessels, BP Cuff & Muscle"
      hint="Click landmarks & pulse"
    >
      {armOrganPins
        .filter((op) => op.id !== organId)
        .map((pin) => (
          <OrganPinButton
            key={pin.id}
            pin={pin}
            active={false}
            onClick={() => onSelectOrgan(pin.id)}
          />
        ))}
      {armSubPins.map((sp) => (
        <SubPinButton
          key={sp.id}
          pin={sp}
          active={activeSubPartId === sp.id}
          onClick={() => onSelectSubPart(sp.id)}
        />
      ))}
      <JumpBadge
        x={16}
        y={87}
        label="← Heart / Aorta"
        tone="red"
        onClick={() => onSelectOrgan('heart')}
      />
      <JumpBadge
        x={83}
        y={14}
        label="Red Marrow & Ribs"
        tone="blue"
        onClick={() => onSelectOrgan('skeletal')}
      />
    </PhotoAtlasFrame>
  );
}
