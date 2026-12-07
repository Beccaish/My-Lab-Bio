export type ScenarioId = 'resting' | 'exercise' | 'asthma' | 'altitude';

export type OrganId =
  | 'brain-frontal'
  | 'brain-parietal'
  | 'brain-temporal'
  | 'brain-occipital'
  | 'brain-cerebellum'
  | 'brain-stem'
  | 'lungs'
  | 'heart'
  | 'liver'
  | 'stomach'
  | 'pancreas'
  | 'kidneys'
  | 'spleen'
  | 'brachial'
  | 'carotid-radial'
  | 'skeletal'
  | 'muscle';

export type AnatomyLayer =
  | 'organs'
  | 'muscular'
  | 'skeletal'
  | 'xray'
  | 'vascular'
  | 'posterior'
  | 'brain';

export const LAYER_ASSETS: Record<
  AnatomyLayer,
  {
    id: AnatomyLayer;
    label: string;
    orientation: string;
    src: string;
    aspect: '3/4' | '4/3';
  }
> = {
  organs: {
    id: 'organs',
    label: 'Organs',
    orientation: 'Anterior Cutaway',
    src: './src/assets/images/anatomy_organs_anterior_1796640118586.jpg',
    aspect: '3/4',
  },
  muscular: {
    id: 'muscular',
    label: 'Muscles',
    orientation: 'Anterior Ecorché',
    src: './src/assets/images/anatomy_ecorche_torso_1796639357887.jpg',
    aspect: '3/4',
  },
  skeletal: {
    id: 'skeletal',
    label: 'Skeleton',
    orientation: 'Anterior Axial & Limb',
    src: './src/assets/images/anatomy_skeleton_anterior_1796640118322.jpg',
    aspect: '3/4',
  },
  xray: {
    id: 'xray',
    label: 'X-Ray',
    orientation: 'Full Upper-Body Radiograph',
    src: './src/assets/images/imaging_fullbody_xray_1796640282105.jpg',
    aspect: '3/4',
  },
  vascular: {
    id: 'vascular',
    label: 'Vascular & BP',
    orientation: 'Arteries, Veins & Nerves',
    src: './src/assets/images/anatomy_vascular_nervous_1796640119721.jpg',
    aspect: '3/4',
  },
  posterior: {
    id: 'posterior',
    label: 'Back (Kidneys)',
    orientation: 'Posterior View',
    src: './src/assets/images/anatomy_posterior_anatomy_1796640119681.jpg',
    aspect: '3/4',
  },
  brain: {
    id: 'brain',
    label: 'Brain Lobes',
    orientation: 'Sagittal MRI Cross-Section',
    src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
    aspect: '4/3',
  },
};

export interface PhysiologyScenario {
  id: ScenarioId;
  name: string;
  caseTag: string;
  subjectProfile: string;
  summary: string;
  sliderLabel: string;
  sliderUnit: string;
  defaultIntensity: number;
  statusType: 'nominal' | 'compensating' | 'alert';
  statusLabel: string;
  triageLevel: string;
  hrRange: [number, number];
  svRange: [number, number];
  sbpRange: [number, number];
  dbpRange: [number, number];
  rrRange: [number, number];
  tvRange: [number, number];
  spo2Range: [number, number];
  phRange: [number, number];
  paco2Range: [number, number];
  fev1FvcRatioRange: [number, number];
  tempC: number;
}

export interface ComputedVitals {
  heartRate: number;
  strokeVolume: number;
  cardiacOutput: number;
  systolicBP: number;
  diastolicBP: number;
  map: number;
  respiratoryRate: number;
  tidalVolume: number;
  minuteVentilation: number;
  spo2: number;
  arterialPh: number;
  paco2: number;
  fev1FvcRatio: number;
  fev1Liters: number;
  fvcLiters: number;
  tempC: number;
}

export const PHYSIOLOGY_SCENARIOS: Record<ScenarioId, PhysiologyScenario> = {
  resting: {
    id: 'resting',
    name: 'Resting Homeostasis',
    caseTag: 'Baseline · Supine',
    subjectProfile: '17-yr-old Student · Basal Metabolic State',
    summary:
      'Parasympathetic vagal tone maintains resting heart rate near 72 BPM. Alveolar gas exchange and arterial blood buffers keep pH tightly centered at 7.40.',
    sliderLabel: 'Light Walking / Activity',
    sliderUnit: '% effort',
    defaultIntensity: 15,
    statusType: 'nominal',
    statusLabel: '● OK · Nominal Homeostasis',
    triageLevel: 'Level 5 · Routine OK',
    hrRange: [66, 98],
    svRange: [70, 86],
    sbpRange: [116, 130],
    dbpRange: [74, 78],
    rrRange: [12, 18],
    tvRange: [480, 650],
    spo2Range: [98.4, 98.0],
    phRange: [7.4, 7.38],
    paco2Range: [40, 41],
    fev1FvcRatioRange: [0.83, 0.83],
    tempC: 37.0,
  },
  exercise: {
    id: 'exercise',
    name: '400m Aerobic Sprint',
    caseTag: 'Sympathetic Drive · High Output',
    subjectProfile: '17-yr-old Track Sprinter · Active Skeletal Muscle Load',
    summary:
      'Sympathetic norepinephrine increases SA node firing and myocardial contractility. Contracting muscles produce CO₂ and lactic acid, shifting the Bohr curve right to unload O₂.',
    sliderLabel: 'Sprint Intensity',
    sliderUnit: '% VO₂ max',
    defaultIntensity: 78,
    statusType: 'compensating',
    statusLabel: '▲ Warning · High Exertion Load',
    triageLevel: 'Physiologic Compensation (Expected if Exercising)',
    hrRange: [108, 186],
    svRange: [88, 118],
    sbpRange: [134, 178],
    dbpRange: [76, 80],
    rrRange: [20, 40],
    tvRange: [850, 2100],
    spo2Range: [97.8, 95.8],
    phRange: [7.37, 7.22],
    paco2Range: [41, 35],
    fev1FvcRatioRange: [0.84, 0.85],
    tempC: 38.4,
  },
  asthma: {
    id: 'asthma',
    name: 'Asthma Bronchospasm',
    caseTag: 'Obstructive Airway · High Resistance',
    subjectProfile: '16-yr-old Lab Case · Exercise-Induced Bronchoconstriction',
    summary:
      'Bronchial smooth muscle constriction narrows airway radius (Poiseuille’s Law: resistance scales with 1/r⁴). Expiratory airflow drops markedly, lowering FEV₁/FVC below 0.70.',
    sliderLabel: 'Bronchial Constriction',
    sliderUnit: '% narrowing',
    defaultIntensity: 62,
    statusType: 'alert',
    statusLabel: '✖ Alert · Obstructive Hypoxemia',
    triageLevel: 'Level 2 · Emergent Breathing Priority',
    hrRange: [82, 124],
    svRange: [72, 66],
    sbpRange: [122, 142],
    dbpRange: [78, 88],
    rrRange: [18, 32],
    tvRange: [460, 340],
    spo2Range: [95.0, 86.5],
    phRange: [7.42, 7.29],
    paco2Range: [37, 52],
    fev1FvcRatioRange: [0.74, 0.48],
    tempC: 37.1,
  },
  altitude: {
    id: 'altitude',
    name: 'High Altitude (3,500m)',
    caseTag: 'Low Ambient pO₂ · Hypoxic Drive',
    subjectProfile: '17-yr-old Field Researcher · Barometric Pressure 493 mmHg',
    summary:
      'Reduced atmospheric O₂ partial pressure lowers alveolar pO₂. Carotid body chemoreceptors stimulate hyperventilation, blowing off CO₂ and causing mild respiratory alkalosis.',
    sliderLabel: 'Elevation',
    sliderUnit: '% max (4,500m)',
    defaultIntensity: 70,
    statusType: 'compensating',
    statusLabel: '▲ Warning · Hypoxic Compensation',
    triageLevel: 'Level 3 · Urgent Oxygenation Monitor',
    hrRange: [76, 114],
    svRange: [72, 78],
    sbpRange: [120, 138],
    dbpRange: [76, 86],
    rrRange: [15, 28],
    tvRange: [540, 820],
    spo2Range: [94.5, 83.0],
    phRange: [7.41, 7.49],
    paco2Range: [38, 28],
    fev1FvcRatioRange: [0.83, 0.84],
    tempC: 36.8,
  },
};

export function computeVitals(scenarioId: ScenarioId, intensity: number): ComputedVitals {
  const s = PHYSIOLOGY_SCENARIOS[scenarioId];
  const t = Math.max(0, Math.min(100, intensity)) / 100;
  const lerp = ([a, b]: [number, number]) => a + (b - a) * t;

  const heartRate = Math.round(lerp(s.hrRange));
  const strokeVolume = Math.round(lerp(s.svRange));
  const cardiacOutput = Number(((heartRate * strokeVolume) / 1000).toFixed(1));
  const systolicBP = Math.round(lerp(s.sbpRange));
  const diastolicBP = Math.round(lerp(s.dbpRange));
  const map = Math.round(diastolicBP + (systolicBP - diastolicBP) / 3);
  const respiratoryRate = Math.round(lerp(s.rrRange));
  const tidalVolume = Math.round(lerp(s.tvRange));
  const minuteVentilation = Number(((respiratoryRate * tidalVolume) / 1000).toFixed(1));
  const spo2 = Number(lerp(s.spo2Range).toFixed(1));
  const arterialPh = Number(lerp(s.phRange).toFixed(2));
  const paco2 = Math.round(lerp(s.paco2Range));
  const fev1FvcRatio = Number(lerp(s.fev1FvcRatioRange).toFixed(2));
  const fvcLiters = scenarioId === 'asthma' ? Number((4.8 - 0.5 * t).toFixed(2)) : 4.8;
  const fev1Liters = Number((fvcLiters * fev1FvcRatio).toFixed(2));

  return {
    heartRate,
    strokeVolume,
    cardiacOutput,
    systolicBP,
    diastolicBP,
    map,
    respiratoryRate,
    tidalVolume,
    minuteVentilation,
    spo2,
    arterialPh,
    paco2,
    fev1FvcRatio,
    fev1Liters,
    fvcLiters,
    tempC: s.tempC,
  };
}

export function classifyBloodPressure(sbp: number, dbp: number): {
  category: string;
  shortStatus: 'OK' | 'Warning' | 'Alert';
  tone: 'emerald' | 'amber' | 'rose' | 'sky';
  guidance: string;
} {
  if (sbp < 90 || dbp < 60) {
    return {
      category: '▼ Hypotension (Low BP)',
      shortStatus: 'Alert',
      tone: 'sky',
      guidance: 'Below 90/60 mmHg. Assess for orthostatic dizziness, dehydration, or shock.',
    };
  }
  if (sbp > 180 || dbp > 120) {
    return {
      category: '✖ Hypertensive Crisis',
      shortStatus: 'Alert',
      tone: 'rose',
      guidance: 'Exceeds 180/120 mmHg. Urgent medical evaluation required for organ risk.',
    };
  }
  if (sbp >= 140 || dbp >= 90) {
    return {
      category: '▲ Stage 2 Hypertension',
      shortStatus: 'Warning',
      tone: 'rose',
      guidance: 'Sustained ≥140 systolic or ≥90 diastolic increases vascular workload.',
    };
  }
  if (sbp >= 130 || dbp >= 80) {
    return {
      category: '▲ Stage 1 Hypertension',
      shortStatus: 'Warning',
      tone: 'amber',
      guidance: '130–139 systolic or 80–89 diastolic at rest (can rise normally during exercise).',
    };
  }
  if (sbp >= 120 && dbp < 80) {
    return {
      category: '▲ Elevated BP',
      shortStatus: 'Warning',
      tone: 'amber',
      guidance: '120–129 systolic with <80 diastolic; monitor lifestyle and repeat resting reading.',
    };
  }
  return {
    category: '● OK · Normal BP',
    shortStatus: 'OK',
    tone: 'emerald',
    guidance: 'Optimal resting arterial pressure (<120 systolic and <80 diastolic mmHg).',
  };
}

export function classifyHeartRate(hr: number): {
  category: string;
  shortStatus: 'OK' | 'Warning' | 'Alert';
  tone: 'emerald' | 'amber' | 'rose' | 'sky';
  guidance: string;
} {
  if (hr < 60) {
    return {
      category: '▼ Bradycardia (< 60 BPM)',
      shortStatus: 'Warning',
      tone: 'sky',
      guidance: 'Slow rate; normal in conditioned athletes with high stroke volume, otherwise check symptoms.',
    };
  }
  if (hr > 100) {
    return {
      category: '▲ Tachycardia (> 100 BPM)',
      shortStatus: 'Warning',
      tone: 'amber',
      guidance: 'Expected during exercise or fever; at rest, evaluate dehydration, anxiety, or hypoxia.',
    };
  }
  return {
    category: '● OK · Normal Sinus (60–100)',
    shortStatus: 'OK',
    tone: 'emerald',
    guidance: 'Healthy resting SA node pacemaker rhythm for adolescents and adults.',
  };
}

export function classifyOxygen(spo2: number): {
  category: string;
  shortStatus: 'OK' | 'Warning' | 'Alert';
} {
  if (spo2 < 90) {
    return { category: '✖ Alert · Hypoxemia (<90%)', shortStatus: 'Alert' };
  }
  if (spo2 < 95) {
    return { category: '▲ Warning · Borderline O₂ (90–94%)', shortStatus: 'Warning' };
  }
  return { category: '● OK · Normal SpO₂ (95–100%)', shortStatus: 'OK' };
}

export interface AnatomyConnection {
  id: OrganId;
  relation: string;
}

export interface AnatomySystemInfo {
  id: OrganId;
  name: string;
  shortName: string;
  system: string;
  category: 'brain' | 'thoracic' | 'abdominal' | 'clinical';
  preferredLayer: AnatomyLayer;
  focusZoom: number;
  coordsByLayer: Partial<Record<AnatomyLayer, { x: number; y: number }>>;
  connectedTo: AnatomyConnection[];
  coreTakeaway: string;
  anatomicalRoute: string[];
  healthyVsWarning: {
    ok: string;
    warning: string;
  };
  quickCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    takeaway: string;
  };
  subParts: {
    id: string;
    name: string;
    role: string;
    connectedTo: string;
  }[];
  structures: string[];
  summary: string;
  nursingTip: string;
  feedbackLoop: {
    stimulus: string;
    sensor: string;
    controlCenter: string;
    effector: string;
  };
  keyEquation: {
    label: string;
    formula: string;
    note: string;
  };
  diagnosticImage: {
    src: string;
    title: string;
    modality: string;
    caption: string;
  };
}

export const ANATOMY_SYSTEMS: Record<OrganId, AnatomySystemInfo> = {
  'brain-frontal': {
    id: 'brain-frontal',
    name: 'Frontal Lobe',
    shortName: 'Frontal Lobe',
    system: 'Central Nervous System · Cerebrum',
    category: 'brain',
    preferredLayer: 'brain',
    focusZoom: 1.45,
    coordsByLayer: {
      brain: { x: 29, y: 28 },
      organs: { x: 50, y: 11 },
      skeletal: { x: 50, y: 11 },
      vascular: { x: 50, y: 10 },
    },
    connectedTo: [
      { id: 'brain-parietal', relation: 'Receives sensory plan across central sulcus' },
      { id: 'brain-stem', relation: 'Sends descending corticospinal motor tracts' },
      { id: 'muscle', relation: 'Commands voluntary skeletal muscle contraction' },
    ],
    coreTakeaway:
      'Commands voluntary movement, executive decisions, impulse control, and spoken word formation (Broca’s area).',
    anatomicalRoute: ['Prefrontal Cortex', 'Primary Motor Cortex', 'Brainstem Pyramids (Decussation)', 'Spinal Motor Neurons', 'Skeletal Muscle'],
    healthyVsWarning: {
      ok: '● Alert & oriented ×3, fluent speech, symmetric grip strength.',
      warning: '✖ Slurred/halting speech, facial droop, or unilateral arm weakness (FAST stroke sign).',
    },
    quickCheck: {
      question: 'Why does a left frontal lobe stroke weaken the RIGHT arm?',
      options: ['Upper motor axons cross (decussate) in the medulla', 'The left lobe only connects to the heart'],
      correctIndex: 0,
      takeaway: 'Corticospinal motor tracts cross to the opposite side at the brainstem pyramids.',
    },
    subParts: [
      {
        id: 'prefrontal',
        name: 'Prefrontal Cortex',
        role: 'Handles planning, working memory, judgment, and impulse control behind the forehead.',
        connectedTo: 'Links to Limbic/Temporal Amygdala (emotional regulation) and Thalamus.',
      },
      {
        id: 'motor-cortex',
        name: 'Primary Motor Cortex (Precentral Gyrus)',
        role: 'Sends voluntary movement commands to specific body muscles (hands/face have largest maps).',
        connectedTo: 'Corticospinal tract descends through Brainstem Pyramids (crosses sides) → Skeletal Muscle.',
      },
      {
        id: 'broca',
        name: 'Broca’s Area (Left Frontal)',
        role: 'Coordinates tongue, lips, and larynx motor patterns to produce spoken language.',
        connectedTo: 'Receives word meaning from Temporal Wernicke’s Area via the Arcuate Fasciculus.',
      },
      {
        id: 'central-sulcus',
        name: 'Central Sulcus Boundary',
        role: 'Deep cortical groove separating motor planning (frontal) from touch perception (parietal).',
        connectedTo: 'Bridges Frontal Primary Motor Cortex directly to Parietal Somatosensory Cortex.',
      },
    ],
    structures: ['Prefrontal Cortex', 'Primary Motor Cortex', 'Broca’s Area (Left)', 'Central Sulcus'],
    summary:
      'Located behind the forehead, the frontal lobe directs executive decision-making, impulse control, planning, voluntary skeletal muscle movement (precentral gyrus), and expressive speech production in Broca’s area.',
    nursingTip:
      'Nursing Neuro Check: Assess orientation (Person, Place, Time), voluntary grip strength symmetry, and speech fluency.',
    feedbackLoop: {
      stimulus: 'Intention to reach or speak a sentence',
      sensor: 'Sensory association cortices integrate context',
      controlCenter: 'Primary motor cortex & Broca’s area fire upper motor neurons',
      effector: 'Corticospinal tract activates contralateral skeletal muscles',
    },
    keyEquation: {
      label: 'Action Potential Conduction',
      formula: 'Rest -70 mV → Threshold -55 mV → Peak +30 mV',
      note: 'Myelinated axons conduct impulses via saltatory conduction at up to 120 m/s.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
      title: 'Sagittal T1-Weighted Brain MRI',
      modality: 'Magnetic Resonance Imaging',
      caption: 'Anterior frontal gyri sit directly behind the frontal bone above the orbits.',
    },
  },
  'brain-parietal': {
    id: 'brain-parietal',
    name: 'Parietal Lobe',
    shortName: 'Parietal Lobe',
    system: 'Central Nervous System · Cerebrum',
    category: 'brain',
    preferredLayer: 'brain',
    focusZoom: 1.45,
    coordsByLayer: {
      brain: { x: 55, y: 19 },
      organs: { x: 54.5, y: 8 },
      skeletal: { x: 55, y: 8 },
    },
    connectedTo: [
      { id: 'brain-frontal', relation: 'Feeds spatial awareness into motor planning' },
      { id: 'brain-occipital', relation: 'Integrates visual-spatial dorsal stream' },
      { id: 'muscle', relation: 'Receives joint & spindle proprioception' },
    ],
    coreTakeaway:
      'Maps touch, pain, temperature, and 3D body position from skin and joint receptors across the sensory cortex.',
    anatomicalRoute: ['Skin & Joint Receptors', 'Dorsal Spinal Cord', 'Thalamus Relay', 'Postcentral Gyrus (Parietal)', 'Frontal Motor Plan'],
    healthyVsWarning: {
      ok: '● Accurately feels light touch, sharp/dull, and joint position bilaterally.',
      warning: '▲ Numbness, tingling (paresthesia), or ignoring one side of visual/body space.',
    },
    quickCheck: {
      question: 'Which brain structure relays touch signals right before they reach the parietal lobe?',
      options: ['Thalamus', 'Cerebellum'],
      correctIndex: 0,
      takeaway: 'The thalamus acts as the sensory relay hub routing touch to the postcentral gyrus.',
    },
    subParts: [
      {
        id: 'somatosensory',
        name: 'Primary Somatosensory Cortex',
        role: 'Maps touch, pressure, pain, and skin temperature across the sensory homunculus.',
        connectedTo: 'Receives relayed touch fibers from the Thalamus and Dorsal Spinal Cord.',
      },
      {
        id: 'postcentral',
        name: 'Postcentral Gyrus',
        role: 'Identifies exact texture, shape, and body location (e.g., recognizing keys in a pocket by touch).',
        connectedTo: 'Sends tactile updates across the Central Sulcus to Frontal Motor Cortex.',
      },
      {
        id: 'spatial-parietal',
        name: 'Posterior Parietal Association',
        role: 'Fuses touch + joint proprioception + vision to guide reaching and hand-eye coordination.',
        connectedTo: 'Connected to Occipital Visual Cortex (Dorsal "Where" Stream) and Cerebellum.',
      },
    ],
    structures: ['Primary Somatosensory Cortex', 'Postcentral Gyrus', 'Spatial Association Area'],
    summary:
      'Positioned along the upper crown behind the central sulcus, the parietal lobe processes touch, temperature, pain, vibration, and spatial proprioception mapped across the sensory homunculus.',
    nursingTip:
      'Clinical Sensory Check: Test light touch and two-point discrimination bilaterally on hands and feet.',
    feedbackLoop: {
      stimulus: 'Skin mechanoreceptor detects heat or sharp pressure',
      sensor: 'Peripheral sensory neuron carries afferent impulse',
      controlCenter: 'Thalamus relays to postcentral gyrus in parietal lobe',
      effector: 'Conscious localization triggers protective motor withdrawal',
    },
    keyEquation: {
      label: 'Sensory Cortical Mapping',
      formula: 'Left Hemisphere ↔ Right Body (Contralateral Decussation)',
      note: 'Hands and lips occupy the largest area of the somatosensory cortex due to high receptor density.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
      title: 'Sagittal T1-Weighted Brain MRI',
      modality: 'Magnetic Resonance Imaging',
      caption: 'Superior parietal cortex wraps over the crown posterior to the frontal lobe.',
    },
  },
  'brain-temporal': {
    id: 'brain-temporal',
    name: 'Temporal Lobe',
    shortName: 'Temporal Lobe',
    system: 'Central Nervous System · Cerebrum',
    category: 'brain',
    preferredLayer: 'brain',
    focusZoom: 1.45,
    coordsByLayer: {
      brain: { x: 42, y: 44 },
      organs: { x: 57, y: 13 },
      skeletal: { x: 57.5, y: 13 },
    },
    connectedTo: [
      { id: 'brain-frontal', relation: 'Wernicke’s area connects to Broca’s area for speech' },
      { id: 'brain-occipital', relation: 'Ventral stream links vision to memory' },
      { id: 'brain-stem', relation: 'Receives auditory CN VIII signals via brainstem' },
    ],
    coreTakeaway:
      'Decodes hearing, understands spoken language (Wernicke’s area), and stores long-term memories in the hippocampus.',
    anatomicalRoute: ['Cochlea (Inner Ear)', 'Cranial Nerve VIII', 'Brainstem & Thalamus', 'Auditory & Wernicke’s Cortex', 'Arcuate Tract → Broca’s Area'],
    healthyVsWarning: {
      ok: '● Understands 2-step spoken commands and recalls recent events clearly.',
      warning: '▲ Fluent words that make no sense (receptive aphasia) or acute short-term memory loss.',
    },
    quickCheck: {
      question: 'What connects understanding speech (Wernicke’s) to speaking a reply (Broca’s)?',
      options: ['Arcuate fasciculus white-matter tract', 'Renal portal vein'],
      correctIndex: 0,
      takeaway: 'White-matter fiber bundles wire temporal comprehension directly to frontal speech output.',
    },
    subParts: [
      {
        id: 'auditory',
        name: 'Primary Auditory Cortex',
        role: 'Sorts sound frequency (pitch), volume, and rhythm along the superior temporal gyrus.',
        connectedTo: 'Receives signals from Inner Ear Cochlea via Cranial Nerve VIII → Brainstem → Thalamus.',
      },
      {
        id: 'wernicke',
        name: 'Wernicke’s Area (Posterior Temporal)',
        role: 'Decodes spoken and written words into meaning so language makes sense.',
        connectedTo: 'Wires forward via Arcuate Fasciculus white-matter bundle → Frontal Broca’s Area.',
      },
      {
        id: 'hippocampus',
        name: 'Hippocampus (Deep Medial Temporal)',
        role: 'Converts short-term experiences and facts into durable long-term memories.',
        connectedTo: 'Circuits with Prefrontal Cortex and Mammillary/Thalamic memory loops (Papez circuit).',
      },
      {
        id: 'amygdala',
        name: 'Amygdala',
        role: 'Tags memories with threat/emotional significance and activates fight-or-flight stress.',
        connectedTo: 'Signals Hypothalamus & Brainstem to spike Sympathetic Heart Rate & BP.',
      },
    ],
    structures: ['Primary Auditory Cortex', 'Wernicke’s Area', 'Hippocampus', 'Amygdala'],
    summary:
      'Located laterally near the ears beneath the lateral sulcus, the temporal lobe decodes sound pitch/volume, comprehends spoken language (Wernicke’s area), and consolidates declarative memories via the hippocampus.',
    nursingTip:
      'Nursing Assessment: Evaluate receptive speech by giving a 2-step verbal command (e.g. “Close your eyes and raise your right hand”).',
    feedbackLoop: {
      stimulus: 'Sound waves vibrate tympanic membrane & cochlear hair cells',
      sensor: 'Vestibulocochlear nerve (CN VIII) fires auditory signals',
      controlCenter: 'Auditory cortex & Wernicke’s area decode words',
      effector: 'Arcuate fasciculus relays meaning to Broca’s area for reply',
    },
    keyEquation: {
      label: 'Synaptic Memory Plasticity',
      formula: 'High-Frequency Glutamate → NMDA Ca²⁺ Influx → LTP',
      note: 'Long-term potentiation (LTP) in the hippocampus strengthens synapses for memory storage.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
      title: 'Sagittal T1-Weighted Brain MRI',
      modality: 'Magnetic Resonance Imaging',
      caption: 'Temporal lobe and deep limbic hippocampus sit inferior to the lateral sulcus.',
    },
  },
  'brain-occipital': {
    id: 'brain-occipital',
    name: 'Occipital Lobe',
    shortName: 'Occipital Lobe',
    system: 'Central Nervous System · Posterior Cerebrum',
    category: 'brain',
    preferredLayer: 'brain',
    focusZoom: 1.5,
    coordsByLayer: {
      brain: { x: 77, y: 38 },
      posterior: { x: 50, y: 10.5 },
    },
    connectedTo: [
      { id: 'brain-parietal', relation: 'Sends spatial motion coordinates (Where pathway)' },
      { id: 'brain-temporal', relation: 'Sends object & face recognition (What pathway)' },
      { id: 'carotid-radial', relation: 'Depends on continuous posterior cerebral perfusion' },
    ],
    coreTakeaway:
      'Transforms retinal light signals into color, edges, motion, and depth perception at the back of the cerebrum.',
    anatomicalRoute: ['Retinal Photoreceptors', 'Optic Nerve (CN II) & Chiasm', 'Thalamus (LGN)', 'Occipital Cortex (V1)', 'Parietal / Temporal Streams'],
    healthyVsWarning: {
      ok: '● Intact peripheral visual fields and equal, round pupils reactive to light.',
      warning: '✖ Sudden blurred vision or blind half-field after posterior head impact.',
    },
    quickCheck: {
      question: 'Where does the optic nerve send signals just before they enter the occipital cortex?',
      options: ['Lateral geniculate nucleus of the thalamus', 'Medullary respiratory center'],
      correctIndex: 0,
      takeaway: 'Visual tracts synapse in the thalamus before radiating back to the occipital lobe.',
    },
    subParts: [
      {
        id: 'v1',
        name: 'Primary Visual Cortex (V1)',
        role: 'Receives raw light patterns, edges, contrast, and orientation at the back occipital pole.',
        connectedTo: 'Optic Nerve (CN II) → Optic Chiasm → Thalamus (LGN) → Optic Radiations.',
      },
      {
        id: 'calcarine',
        name: 'Calcarine Sulcus',
        role: 'Horizontal groove dividing upper and lower visual fields across the retina map.',
        connectedTo: 'Links contralateral visual hemifields to Temporal ("What") and Parietal ("Where") streams.',
      },
      {
        id: 'visual-assoc',
        name: 'Visual Association Cortex (V2–V5)',
        role: 'Combines color, motion, and depth cues into recognizable faces and moving objects.',
        connectedTo: 'Sends ventral stream → Temporal Lobe and dorsal stream → Parietal Lobe.',
      },
    ],
    structures: ['Primary Visual Cortex (V1)', 'Calcarine Sulcus', 'Visual Association Areas'],
    summary:
      'At the posterior pole of the cerebrum, the occipital lobe receives retinal signals via the optic nerve and thalamus (LGN) to construct color, motion, edges, and depth perception.',
    nursingTip:
      'Cranial Nerve & Occipital Check: Check visual fields by confrontation and pupillary light reflex (CN II & III).',
    feedbackLoop: {
      stimulus: 'Photons strike rod & cone photoreceptors on the retina',
      sensor: 'Optic nerve (CN II) transmits impulses through optic chiasm',
      controlCenter: 'Occipital visual cortex reconstructs binocular image',
      effector: 'Visual association cortex guides eye tracking & recognition',
    },
    keyEquation: {
      label: 'Visual Pathway Crossing',
      formula: 'Nasal Retinal Fibers Decussate at Optic Chiasm → Occipital V1',
      note: 'Explains why right visual field images are processed in the left occipital lobe.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
      title: 'Sagittal T1-Weighted Brain MRI',
      modality: 'Magnetic Resonance Imaging',
      caption: 'Posterior occipital pole sits directly superior to the tentorium cerebelli.',
    },
  },
  'brain-cerebellum': {
    id: 'brain-cerebellum',
    name: 'Cerebellum',
    shortName: 'Cerebellum',
    system: 'Central Nervous System · Hindbrain',
    category: 'brain',
    preferredLayer: 'brain',
    focusZoom: 1.55,
    coordsByLayer: {
      brain: { x: 67, y: 58 },
      posterior: { x: 50, y: 16.5 },
    },
    connectedTo: [
      { id: 'brain-stem', relation: 'Connects via cerebellar peduncles to pons' },
      { id: 'brain-frontal', relation: 'Refines motor cortex movement precision' },
      { id: 'muscle', relation: 'Smooths posture, balance, and muscle tone' },
    ],
    coreTakeaway:
      'Fine-tunes balance, posture, and smooth muscle coordination by comparing intended movement against real-time body position.',
    anatomicalRoute: ['Motor Cortex Plan + Muscle Spindles', 'Cerebellar Peduncles (Pons)', 'Purkinje Error Correction', 'Extrapyramidal Output', 'Balanced Muscle Tone'],
    healthyVsWarning: {
      ok: '● Steady tandem gait, smooth finger-to-nose reach, stable Romberg stance.',
      warning: '▲ Ataxia (unsteady stumbling gait) or intention tremor when reaching.',
    },
    quickCheck: {
      question: 'Does the left cerebellum coordinate the left or right side of the body?',
      options: ['Same side (Ipsilateral — left controls left)', 'Opposite side only'],
      correctIndex: 0,
      takeaway: 'Because tracts cross twice, cerebellar coordination controls the same side of the body.',
    },
    subParts: [
      {
        id: 'hemispheres',
        name: 'Cerebellar Hemispheres',
        role: 'Smooths rapid, precise limb movements (typing, catching, finger-to-nose accuracy).',
        connectedTo: 'Connected to same-side (ipsilateral) limbs and opposite Frontal Motor Cortex via Pons.',
      },
      {
        id: 'vermis',
        name: 'Midline Vermis',
        role: 'Controls trunk posture, standing balance, and coordinated walking gait.',
        connectedTo: 'Receives balance input from Inner Ear Vestibular canals & Spinal Proprioceptors.',
      },
      {
        id: 'arbor-vitae',
        name: 'Arbor Vitae ("Tree of Life")',
        role: 'Branching white-matter myelinated axons carrying sensory input in and motor tuning out.',
        connectedTo: 'Routes through Superior, Middle, and Inferior Cerebellar Peduncles → Brainstem.',
      },
      {
        id: 'purkinje',
        name: 'Purkinje Output Neurons',
        role: 'Large branching cerebellar neurons that compute real-time movement error corrections.',
        connectedTo: 'Outputs via deep cerebellar nuclei → Thalamus → Primary Motor Cortex.',
      },
    ],
    structures: ['Cerebellar Hemispheres', 'Vermis', 'Arbor Vitae (White Matter)', 'Purkinje Cells'],
    summary:
      'Tucked beneath the occipital lobe at the back of the skull, the cerebellum contains over half the brain’s neurons. It compares intended motor plans with proprioceptive feedback to smooth balance, posture, and fine coordination.',
    nursingTip:
      'Cerebellar Coordination Test: Perform Finger-to-Nose test, heel-to-shin slide, and Romberg standing balance check.',
    feedbackLoop: {
      stimulus: 'Body tilts during walking or reaching',
      sensor: 'Inner ear vestibular apparatus & muscle spindles',
      controlCenter: 'Cerebellum calculates real-time movement error correction',
      effector: 'Adjusts motor cortex & extrapyramidal muscle tone smoothly',
    },
    keyEquation: {
      label: 'Ipsilateral Control Rule',
      formula: 'Left Cerebellum → Left Limbs   |   Right Cerebellum → Right Limbs',
      note: 'Unlike the cerebral cortex, cerebellar coordination controls the same (ipsilateral) side of the body.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
      title: 'Sagittal T1-Weighted Brain MRI',
      modality: 'Magnetic Resonance Imaging',
      caption: 'Distinct leaf-like folia and branching arbor vitae visible inferior to the occipital lobe.',
    },
  },
  'brain-stem': {
    id: 'brain-stem',
    name: 'Brainstem (Pons & Medulla)',
    shortName: 'Brainstem',
    system: 'Central Nervous System · Autonomic Hub',
    category: 'brain',
    preferredLayer: 'brain',
    focusZoom: 1.6,
    coordsByLayer: {
      brain: { x: 55, y: 65 },
      posterior: { x: 50, y: 21.5 },
    },
    connectedTo: [
      { id: 'heart', relation: 'Vagus nerve (CN X) & sympathetic nerves regulate HR' },
      { id: 'lungs', relation: 'Medullary rhythm center drives diaphragm breathing' },
      { id: 'carotid-radial', relation: 'Receives carotid baroreceptor BP feedback' },
    ],
    coreTakeaway:
      'Master autopilot for survival: drives automatic breathing, sets resting heart rate via the vagus nerve, and regulates blood vessel tone.',
    anatomicalRoute: ['Carotid & Medullary Sensors', 'Pons & Medulla Control Hubs', 'Vagus Nerve (CN X) → Heart SA Node', 'Phrenic Nerve → Diaphragm', 'Spinal Cord Sympathetic Chain'],
    healthyVsWarning: {
      ok: '● Spontaneous regular breathing (12–20/min), intact gag/cough reflex, stable HR.',
      warning: '✖ Irregular slow respirations, absent airway reflexes, or sudden BP instability.',
    },
    quickCheck: {
      question: 'What primary chemical change in blood triggers the medulla to speed up breathing?',
      options: ['Rising CO₂ / H⁺ acidity in cerebrospinal fluid', 'Falling blood glucose'],
      correctIndex: 0,
      takeaway: 'Central chemoreceptors in the medulla respond strongly to CO₂-driven H⁺ increases.',
    },
    subParts: [
      {
        id: 'midbrain',
        name: 'Midbrain',
        role: 'Coordinates visual/auditory startle reflexes, eye tracking, and dopamine alertness.',
        connectedTo: 'Connects upper Thalamus/Cerebrum down to Pons and Cranial Nerves III & IV.',
      },
      {
        id: 'pons',
        name: 'Pons ("Bridge")',
        role: 'Smooths transition between inhalation/exhalation and bridges cortex signals to cerebellum.',
        connectedTo: 'Pneumotaxic center → Medulla; Middle Cerebellar Peduncle → Cerebellum.',
      },
      {
        id: 'medulla',
        name: 'Medulla Oblongata',
        role: 'Vital autonomic hub setting breathing rhythm (CO₂ drive), Heart Rate, Blood Pressure, and swallowing.',
        connectedTo: 'Vagus Nerve (CN X) → Heart & GI; Phrenic Nerve → Diaphragm; Carotid Baroreceptors.',
      },
      {
        id: 'reticular',
        name: 'Reticular Activating System',
        role: 'Filters sensory input and maintains wakefulness/consciousness across the cortex.',
        connectedTo: 'Projects ascending alertness signals through Thalamus → entire Cerebral Cortex.',
      },
    ],
    structures: ['Midbrain', 'Pons', 'Medulla Oblongata', 'Reticular Formation'],
    summary:
      'Connecting cerebrum to spinal cord, the pons and medulla regulate involuntary life-sustaining functions: breathing rhythm (chemoreceptor CO₂ drive), heart rate (vagus nerve CN X), blood vessel tone, and swallowing/cough reflexes.',
    nursingTip:
      'Vital Monitoring: Sudden drops in respiratory rate or irregular breathing patterns warrant immediate brainstem/airway check.',
    feedbackLoop: {
      stimulus: 'Rising arterial pCO₂ lowers cerebrospinal fluid pH',
      sensor: 'Central chemoreceptors in the ventral medulla',
      controlCenter: 'Medullary respiratory & cardiovascular centers',
      effector: 'Phrenic nerve speeds diaphragm contraction to blow off CO₂',
    },
    keyEquation: {
      label: 'CO₂ Chemoreceptor Equation',
      formula: 'CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻',
      note: 'Medullary chemoreceptors respond primarily to H⁺ ions formed from arterial CO₂.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
      title: 'Sagittal T1-Weighted Brain MRI',
      modality: 'Magnetic Resonance Imaging',
      caption: 'Midbrain, bulging pons, and medulla transition cleanly into the cervical spinal cord.',
    },
  },
  heart: {
    id: 'heart',
    name: 'Heart & Apical Pulse Site',
    shortName: 'Heart',
    system: 'Cardiovascular System',
    category: 'thoracic',
    preferredLayer: 'organs',
    focusZoom: 2.0,
    coordsByLayer: {
      organs: { x: 52.5, y: 42.5 },
      vascular: { x: 53.5, y: 42 },
      muscular: { x: 54, y: 42 },
      skeletal: { x: 52.5, y: 42 },
      xray: { x: 56, y: 46 },
    },
    connectedTo: [
      { id: 'lungs', relation: 'Pulmonary arteries send deoxygenated blood for O₂ pickup' },
      { id: 'brachial', relation: 'Left ventricle ejects stroke volume creating arterial BP' },
      { id: 'brain-stem', relation: 'Autonomic medulla adjusts SA node firing rate' },
      { id: 'kidneys', relation: 'Receives 20% of resting Cardiac Output for filtration' },
    ],
    coreTakeaway:
      'Dual-circuit pump driving blood through the lungs for O₂ pickup and out through the aorta to perfuse brain, muscles, and kidneys.',
    anatomicalRoute: ['Vena Cava → Right Atrium & Ventricle', 'Pulmonary Artery → Lungs', 'Pulmonary Vein → Left Atrium & Ventricle', 'Aorta → Brachial, Carotid & Renal Arteries'],
    healthyVsWarning: {
      ok: '● HR 60–100 BPM regular, CO ~5 L/min at rest, crisp S₁/S₂ valves, MAP ≥ 65 mmHg.',
      warning: '▲ Tachycardia > 100 or Bradycardia < 60 at rest, chest pressure, or MAP < 65 mmHg.',
    },
    quickCheck: {
      question: 'Which heart chamber develops ~5× thicker muscle to pump against high systemic BP?',
      options: ['Left Ventricle', 'Right Atrium'],
      correctIndex: 0,
      takeaway: 'The left ventricle overcomes high systemic arterial resistance (~120 mmHg systolic).',
    },
    subParts: [
      {
        id: 'sa-av',
        name: 'SA & AV Electrical Nodes',
        role: 'SA node sparks each heartbeat (~72 BPM); AV node pauses 0.1s so atria empty before ventricles squeeze.',
        connectedTo: 'Brainstem Medulla (Vagus slows / Sympathetic speeds) → Bundle of His → Purkinje Fibers.',
      },
      {
        id: 'right-heart',
        name: 'Right Atrium & Right Ventricle',
        role: 'Collects low-O₂ venous blood and pumps it at low pressure (~25 mmHg) to the lungs.',
        connectedTo: 'Superior/Inferior Vena Cava → Tricuspid Valve → Pulmonary Artery → Lungs.',
      },
      {
        id: 'left-heart',
        name: 'Left Atrium & Left Ventricle',
        role: 'Thick muscular chamber pumping O₂-rich blood at ~120 mmHg through the entire body.',
        connectedTo: 'Pulmonary Veins → Mitral Valve → Aortic Valve → Aorta → Brain, Kidneys, Arms.',
      },
      {
        id: 'valves',
        name: 'Mitral, Tricuspid & Aortic Valves',
        role: 'One-way flaps preventing backflow; valve snap closures create S₁ ("Lub") and S₂ ("Dub").',
        connectedTo: 'Heard best over 5th intercostal space (Apical site) and upper sternal borders.',
      },
    ],
    structures: ['SA & AV Nodes', 'Left & Right Ventricles', 'Mitral & Aortic Valves', '5th ICS Apical Site'],
    summary:
      'A double-circuit pump: the right ventricle sends deoxygenated blood to the lungs, while the thick-walled left ventricle generates systemic pressure (~120 mmHg) through the aorta. Normal resting heart rate is 60–100 BPM.',
    nursingTip:
      'Apical Pulse Landmark: Auscultate S1 (“Lub”) and S2 (“Dub”) for a full 60 seconds at the 5th intercostal space, left midclavicular line.',
    feedbackLoop: {
      stimulus: 'Drop in arterial blood pressure upon standing',
      sensor: 'Baroreceptors in carotid sinus & aortic arch',
      controlCenter: 'Medullary cardiovascular center',
      effector: 'Sympathetic nerves raise SA node firing & arteriolar tone',
    },
    keyEquation: {
      label: 'Cardiac Output & Mean Arterial Pressure',
      formula: 'CO = HR × SV   |   MAP ≈ DBP + ⅓(SBP − DBP)',
      note: 'Normal resting CO is ~5.0 L/min (72 bpm × 70 mL); MAP ≥ 65 mmHg is needed to perfuse vital organs.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_echocardiogram_1796639360743.jpg',
      title: 'Apical 4-Chamber Doppler Echocardiogram',
      modality: 'Color Doppler Ultrasound',
      caption: 'Shows ventricular chambers and directional blood flow across mitral/tricuspid valves.',
    },
  },
  lungs: {
    id: 'lungs',
    name: 'Lungs & Alveolar Exchange',
    shortName: 'Lungs',
    system: 'Respiratory System',
    category: 'thoracic',
    preferredLayer: 'organs',
    focusZoom: 1.85,
    coordsByLayer: {
      organs: { x: 42, y: 39.5 },
      vascular: { x: 41.5, y: 39 },
      skeletal: { x: 41.5, y: 39 },
      muscular: { x: 41.5, y: 39.5 },
      xray: { x: 37, y: 39 },
    },
    connectedTo: [
      { id: 'heart', relation: 'Pulmonary veins return O₂-rich blood to left atrium' },
      { id: 'brain-stem', relation: 'Medulla & pons control breathing depth & rate' },
      { id: 'skeletal', relation: 'Ribcage & intercostals expand thoracic volume (Boyle’s Law)' },
    ],
    coreTakeaway:
      'Loads inhaled O₂ onto red blood cell hemoglobin across 400M alveoli while blowing off acid-forming CO₂ every breath.',
    anatomicalRoute: ['Trachea & Bronchi', 'Bronchioles → Alveoli', '0.5 µm Capillary Membrane', 'Pulmonary Veins → Left Heart', 'Systemic Hb Delivery'],
    healthyVsWarning: {
      ok: '● SpO₂ 95–100%, RR 12–20/min, FEV₁/FVC ≥ 75%, clear bilateral breath sounds.',
      warning: '✖ SpO₂ < 90%, audible wheezing, accessory neck muscle breathing, or FEV₁/FVC < 70%.',
    },
    quickCheck: {
      question: 'If airway radius narrows by half in an asthma flare, what happens to airway resistance?',
      options: ['Increases 16-fold (Poiseuille 1/r⁴ law)', 'Drops by half'],
      correctIndex: 0,
      takeaway: 'Small bronchiole narrowing dramatically spikes work of breathing because resistance scales as 1/r⁴.',
    },
    subParts: [
      {
        id: 'trachea',
        name: 'Trachea & Main Bronchi',
        role: 'C-ring cartilage keeps the main airway open while mucus & cilia trap inhaled dust.',
        connectedTo: 'Pharynx/Larynx above → splits at Carina into Right (3-lobe) and Left (2-lobe) lungs.',
      },
      {
        id: 'bronchioles',
        name: 'Smooth-Muscle Bronchioles',
        role: 'Adjust airway diameter; spasm/swelling here during asthma sharply raises resistance (1/r⁴).',
        connectedTo: 'Autonomic β₂ receptors dilate airways; parasympathetic cholinergic signals constrict.',
      },
      {
        id: 'alveoli',
        name: 'Alveolar Gas Exchange Sacs',
        role: '~400M ultra-thin sacs where O₂ diffuses into blood and CO₂ diffuses out down pressure gradients.',
        connectedTo: 'Wrapped directly by Pulmonary Capillaries → Pulmonary Veins → Left Heart.',
      },
      {
        id: 'diaphragm',
        name: 'Diaphragm & Rib Mechanics',
        role: 'Contracts downward to drop chest pressure below atmospheric (Boyle’s Law), pulling air in.',
        connectedTo: 'Driven rhythmically by Phrenic Nerve (C3–C5) from Medullary Respiratory Center.',
      },
    ],
    structures: ['Trachea & Bronchi', 'Right 3 Lobes / Left 2 Lobes', 'Alveoli (~400M)', 'Diaphragm'],
    summary:
      'Negative-pressure ventilation (Boyle’s Law) draws air into ~400 million alveoli. O₂ diffuses down its partial pressure gradient into hemoglobin while CO₂ diffuses out for exhalation. Normal adult RR is 12–20 breaths/min.',
    nursingTip:
      'Respiratory Check: Count unannounced respirations for 30–60 sec, note SpO₂ (normal 95–100%), and auscultate clear vesicular breath sounds.',
    feedbackLoop: {
      stimulus: 'Elevated tissue O₂ demand & CO₂ production during activity',
      sensor: 'Aortic & carotid peripheral chemoreceptors',
      controlCenter: 'Medulla & pons respiratory centers',
      effector: 'Diaphragm & external intercostals increase minute ventilation',
    },
    keyEquation: {
      label: 'Boyle’s Law & Minute Ventilation',
      formula: 'P₁V₁ = P₂V₂   |   V̇E = RR × Tidal Volume',
      note: 'Normal FEV₁/FVC ratio is ≥ 0.75; obstructive asthma drops it below 0.70.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_chest_xray_1796639359040.jpg',
      title: 'Posteroanterior (PA) Chest Radiograph',
      modality: 'X-Ray Radiography',
      caption: 'Air-filled alveoli appear dark; dense clavicles, ribs, and heart silhouette appear bright.',
    },
  },
  liver: {
    id: 'liver',
    name: 'Liver & Biliary System',
    shortName: 'Liver',
    system: 'Digestive & Metabolic System (RUQ)',
    category: 'abdominal',
    preferredLayer: 'organs',
    focusZoom: 2.0,
    coordsByLayer: {
      organs: { x: 43, y: 53.5 },
      muscular: { x: 43.5, y: 53 },
      xray: { x: 35, y: 63 },
    },
    connectedTo: [
      { id: 'stomach', relation: 'Hepatic portal vein brings absorbed nutrients from GI tract' },
      { id: 'pancreas', relation: 'Responds to insulin & glucagon to store/release glycogen' },
      { id: 'spleen', relation: 'Receives recycled heme bilirubin for bile excretion' },
    ],
    coreTakeaway:
      'Body’s metabolic processing plant: receives GI nutrients first, buffers blood sugar via glycogen, detoxifies ammonia/meds, and makes clotting proteins.',
    anatomicalRoute: ['Small Intestine Villi', 'Hepatic Portal Vein', 'Liver Lobules & Sinusoids', 'Hepatic Vein → IVC (or Bile Duct → Duodenum)'],
    healthyVsWarning: {
      ok: '● Steady fasting glucose 70–99 mg/dL, normal plasma albumin & clotting factors.',
      warning: '▲ Yellow sclera/skin (jaundice from bilirubin), RUQ tenderness, or ammonia confusion.',
    },
    quickCheck: {
      question: 'Which vessel delivers absorbed GI nutrients directly from the intestines to the liver?',
      options: ['Hepatic Portal Vein', 'Carotid Artery'],
      correctIndex: 0,
      takeaway: 'The hepatic portal system routes all absorbed carbs and amino acids through the liver first.',
    },
    subParts: [
      {
        id: 'hepatocytes',
        name: 'Hepatocytes (Liver Lobules)',
        role: 'Convert toxic ammonia to urea, store/release glycogen sugar, and make plasma albumin & clotting factors.',
        connectedTo: 'Bathed by nutrient blood from Hepatic Portal Vein and O₂ blood from Hepatic Artery.',
      },
      {
        id: 'portal-vein',
        name: 'Hepatic Portal Vein',
        role: 'Brings every absorbed sugar, amino acid, and oral medicine straight from the gut for first-pass processing.',
        connectedTo: 'Small Intestine Villi & Spleen → Liver Sinusoids → Hepatic Vein → IVC → Heart.',
      },
      {
        id: 'gallbladder',
        name: 'Bile Ducts & Gallbladder',
        role: 'Concentrates and stores liver-made bile salts to emulsify dietary fats into tiny droplets.',
        connectedTo: 'Common Bile Duct empties into Duodenum right alongside Pancreatic Duct.',
      },
    ],
    structures: ['Right & Left Hepatic Lobes', 'Hepatic Portal Vein', 'Gallbladder', 'Hepatocytes'],
    summary:
      'Located in the Right Upper Quadrant (RUQ) beneath the diaphragm, the liver receives nutrient-rich blood via the hepatic portal vein. It stores glycogen, synthesizes plasma albumin & clotting factors, detoxifies drugs/ammonia, and makes bile to emulsify fats.',
    nursingTip:
      'Abdominal Assessment Order: Inspect → Auscultate bowel sounds → Percuss → Palpate RUQ gently below the costal margin.',
    feedbackLoop: {
      stimulus: 'Fasting drop in blood glucose below ~70 mg/dL',
      sensor: 'Pancreatic alpha (α) cells detect low glucose',
      controlCenter: 'Glucagon secretion into portal circulation',
      effector: 'Hepatocytes break down glycogen (glycogenolysis) to release glucose',
    },
    keyEquation: {
      label: 'Ammonia Detoxification (Urea Cycle)',
      formula: 'Toxic NH₃ (from amino acids) → Liver → Urea → Renal Excretion',
      note: 'Liver failure causes ammonia buildup, affecting brain function (hepatic encephalopathy).',
    },
    diagnosticImage: {
      src: './src/assets/images/microscopy_alveoli_blood_1796639359996.jpg',
      title: 'Microvascular Sinusoidal Exchange Reference',
      modality: 'Capillary Exchange Reference',
      caption: 'Fenestrated hepatic sinusoids allow rapid plasma protein and nutrient processing.',
    },
  },
  stomach: {
    id: 'stomach',
    name: 'Stomach & GI Tract',
    shortName: 'Stomach & GI',
    system: 'Digestive System (LUQ / Central)',
    category: 'abdominal',
    preferredLayer: 'organs',
    focusZoom: 1.9,
    coordsByLayer: {
      organs: { x: 54.5, y: 56 },
      muscular: { x: 52, y: 63 },
      xray: { x: 64, y: 66 },
    },
    connectedTo: [
      { id: 'liver', relation: 'Portal vein delivers absorbed glucose & amino acids' },
      { id: 'pancreas', relation: 'Duodenum receives pancreatic enzymes & HCO₃⁻ buffer' },
      { id: 'brain-stem', relation: 'Vagus nerve coordinates motility & digestive secretions' },
    ],
    coreTakeaway:
      'Breaks food down mechanically and enzymatically (acidic stomach pH 1.8 → alkaline small intestine) so nutrients absorb into portal blood.',
    anatomicalRoute: ['Esophagus → Stomach (HCl & Pepsin)', 'Pyloric Sphincter → Duodenum', 'Jejunum & Ileum Villi', 'Hepatic Portal Vein → Liver'],
    healthyVsWarning: {
      ok: '● Active bowel sounds in all 4 quadrants, soft non-tender abdomen.',
      warning: '▲ Rigid painful abdomen, absent bowel sounds, or persistent reflux/vomiting.',
    },
    quickCheck: {
      question: 'In nursing assessment, why do you listen (auscultate) to the abdomen BEFORE pressing (palpating)?',
      options: ['Palpating first can artificially change bowel sounds or cause guarding pain', 'Stethoscopes only work after meals'],
      correctIndex: 0,
      takeaway: 'Abdominal assessment sequence is always Inspect → Auscultate → Percuss → Palpate.',
    },
    subParts: [
      {
        id: 'parietal',
        name: 'Stomach Fundus & Parietal Cells',
        role: 'Secretes HCl acid (pH ~1.8) to kill bacteria and unfold proteins, plus intrinsic factor for B12.',
        connectedTo: 'Vagus Nerve (CN X) & Gastrin stimulate acid; pyloric sphincter meters chyme into duodenum.',
      },
      {
        id: 'duodenum',
        name: 'Duodenum & Pancreatic Buffer',
        role: 'Mixes acidic stomach chyme with alkaline HCO₃⁻, bile, and digestive enzymes.',
        connectedTo: 'Receives Pancreatic Duct (enzymes) & Common Bile Duct (liver/gallbladder bile).',
      },
      {
        id: 'villi',
        name: 'Small Intestine Villi',
        role: 'Finger-like folds (~30 m² surface area) absorbing glucose, amino acids, electrolytes, and fats.',
        connectedTo: 'Villus capillaries drain → Hepatic Portal Vein → Liver; lacteals drain fats → Lymphatics.',
      },
      {
        id: 'colon',
        name: 'Large Intestine (Colon)',
        role: 'Reabsorbs remaining water/electrolytes and hosts beneficial vitamin-K producing flora.',
        connectedTo: 'Ileocecal valve from small intestine → ascending/transverse/descending colon.',
      },
    ],
    structures: ['Gastric Fundus & Pylorus', 'Parietal Cells (HCl)', 'Small Intestine Villi', 'Colon'],
    summary:
      'Gastric parietal cells secrete HCl (pH 1.5–2.0) to denature proteins and activate pepsinogen into pepsin. Chyme enters the small intestine where villi and microvilli (~30 m² surface area) absorb monosaccharides, amino acids, and lipids.',
    nursingTip:
      'GI Nursing Tip: Always auscultate all 4 abdominal quadrants before palpating so you do not artificially alter bowel motility.',
    feedbackLoop: {
      stimulus: 'Protein and stretch inside stomach lumen',
      sensor: 'Gastric stretch receptors & G-cells',
      controlCenter: 'Gastrin hormone & vagus nerve reflex',
      effector: 'Parietal/chief cells increase HCl & pepsinogen; smooth muscle churns',
    },
    keyEquation: {
      label: 'Optimal Enzyme pH Specificity',
      formula: 'Pepsin (Stomach): pH 1.8   |   Trypsin & Lipase (Duodenum): pH 7.8',
      note: 'Pancreatic bicarbonate (HCO₃⁻) neutralizes acidic chyme entering the duodenum.',
    },
    diagnosticImage: {
      src: './src/assets/images/microscopy_alveoli_blood_1796639359996.jpg',
      title: 'Mucosal Capillary Absorption Reference',
      modality: 'Microvascular Reference',
      caption: 'Dense capillary beds inside intestinal villi absorb glucose and amino acids directly into portal blood.',
    },
  },
  pancreas: {
    id: 'pancreas',
    name: 'Pancreas',
    shortName: 'Pancreas',
    system: 'Endocrine & Exocrine System',
    category: 'abdominal',
    preferredLayer: 'organs',
    focusZoom: 2.1,
    coordsByLayer: {
      organs: { x: 48.5, y: 60.5 },
    },
    connectedTo: [
      { id: 'stomach', relation: 'Secretes digestive enzymes into duodenal C-loop' },
      { id: 'liver', relation: 'Insulin/glucagon regulate hepatic glycogen balance' },
      { id: 'muscle', relation: 'Insulin triggers GLUT4 glucose uptake in muscle fibers' },
    ],
    coreTakeaway:
      'Acts as both the blood-sugar thermostat (insulin lowers glucose, glucagon raises it) and the digestive enzyme supplier for the small intestine.',
    anatomicalRoute: ['Beta/Alpha Islet Cells → Bloodstream', 'Insulin → Muscle GLUT4 & Liver Glycogen', 'Acinar Duct → Duodenal C-Loop (Amylase/Lipase/HCO₃⁻)'],
    healthyVsWarning: {
      ok: '● Fasting blood glucose 70–99 mg/dL with steady cellular ATP fuel.',
      warning: '✖ Glucose < 70 mg/dL (shaky/confused hypoglycemia) or sustained > 126 mg/dL.',
    },
    quickCheck: {
      question: 'Which hormone opens GLUT4 glucose channels on skeletal muscle after a meal?',
      options: ['Insulin (from pancreatic β-cells)', 'Erythropoietin (EPO)'],
      correctIndex: 0,
      takeaway: 'Insulin lowers high post-meal glucose by letting liver, muscle, and fat cells absorb glucose.',
    },
    subParts: [
      {
        id: 'beta-cells',
        name: 'Islet Beta (β) Cells → Insulin',
        role: 'Sense rising blood sugar after meals and release insulin to lower blood glucose back to 70–99 mg/dL.',
        connectedTo: 'Insulin travels in blood → triggers Skeletal Muscle GLUT4 uptake & Liver glycogen storage.',
      },
      {
        id: 'alpha-cells',
        name: 'Islet Alpha (α) Cells → Glucagon',
        role: 'Sense fasting low blood sugar (<70 mg/dL) and release glucagon to prevent brain hypoglycemia.',
        connectedTo: 'Glucagon acts on Liver Hepatocytes to break down stored glycogen into blood glucose.',
      },
      {
        id: 'acinar',
        name: 'Exocrine Acinar Cells & Duct',
        role: 'Produce amylase (carbs), lipase (fats), trypsin (protein), and HCO₃⁻ to neutralize stomach acid.',
        connectedTo: 'Pancreatic Duct merges into the Duodenal C-loop directly below the stomach.',
      },
    ],
    structures: ['Islets of Langerhans (α & β cells)', 'Acinar Cells', 'Pancreatic Duct', 'Duodenal C-loop'],
    summary:
      'A dual endocrine/exocrine gland tucked behind the stomach. Exocrine acinar cells secrete amylase, lipase, and trypsin into the duodenum; endocrine beta cells release insulin while alpha cells release glucagon to stabilize blood glucose.',
    nursingTip:
      'Glycemic Care: Normal fasting glucose is 70–99 mg/dL. Sweating, shakiness, and confusion signal hypoglycemia (<70 mg/dL).',
    feedbackLoop: {
      stimulus: 'Post-meal rise in blood glucose above ~100 mg/dL',
      sensor: 'Pancreatic beta (β) cells in Islets of Langerhans',
      controlCenter: 'Insulin secretion into systemic blood',
      effector: 'Muscle & adipose cells insert GLUT4 channels to absorb glucose',
    },
    keyEquation: {
      label: 'Glycemic Homeostasis Range',
      formula: 'Normal Fasting Glucose: 70–99 mg/dL (3.9–5.5 mmol/L)',
      note: 'Type 1 diabetes results from autoimmune loss of β-cells; Type 2 involves cellular insulin resistance.',
    },
    diagnosticImage: {
      src: './src/assets/images/microscopy_alveoli_blood_1796639359996.jpg',
      title: 'Endocrine Capillary Secretion Reference',
      modality: 'Microvascular Reference',
      caption: 'Islet hormones diffuse directly into fenestrated capillaries for systemic distribution.',
    },
  },
  kidneys: {
    id: 'kidneys',
    name: 'Kidneys & Renal System',
    shortName: 'Kidneys',
    system: 'Renal System · Posterior Retroperitoneal',
    category: 'abdominal',
    preferredLayer: 'posterior',
    focusZoom: 2.0,
    coordsByLayer: {
      posterior: { x: 40, y: 62.5 },
      vascular: { x: 43, y: 55 },
      xray: { x: 39, y: 74 },
    },
    connectedTo: [
      { id: 'heart', relation: 'RAAS cascade regulates blood volume & arterial pressure' },
      { id: 'skeletal', relation: 'Releases Erythropoietin (EPO) to stimulate red marrow' },
      { id: 'brachial', relation: 'Sodium/water balance directly shifts systemic BP' },
    ],
    coreTakeaway:
      'Filters 180 L/day of plasma to clear urea, sets long-term Blood Pressure via RAAS, balances blood pH, and signals Bone Marrow to make Red Blood Cells.',
    anatomicalRoute: ['Abdominal Aorta → Renal Artery (20% of CO)', 'Glomerulus & 1M Nephrons', 'Clean Blood → Renal Vein → IVC', 'Waste Filtrate → Ureters → Bladder'],
    healthyVsWarning: {
      ok: '● MAP ≥ 65 mmHg, GFR 90–125 mL/min, urine output ≥ 30 mL/hr, clear pale-amber urine.',
      warning: '✖ MAP < 65 mmHg drops urine < 30 mL/hr; urea/K⁺ rise; flank CVA tenderness.',
    },
    quickCheck: {
      question: 'If blood pressure drops suddenly, what hormone do the kidneys release to raise BP back up?',
      options: ['Renin (starts the RAAS vasoconstriction & Na⁺/water retention cascade)', 'Insulin'],
      correctIndex: 0,
      takeaway: 'Renin activates Angiotensin II (constricts vessels) and Aldosterone (retains Na⁺ & water) to restore BP.',
    },
    subParts: [
      {
        id: 'cortex-glomerulus',
        name: 'Renal Cortex & Glomerulus',
        role: 'Outer shell housing ~1M glomeruli; high arterial pressure pushes water, urea, glucose & salts into filtrate while keeping RBCs/protein in blood.',
        connectedTo: 'Fed directly by Aorta → Renal Artery (20% of Heart Output); JG cells release Renin for BP.',
      },
      {
        id: 'medulla-henle',
        name: 'Renal Medulla & Loop of Henle',
        role: 'Deep inner pyramids that reabsorb 99% of filtered water, Na⁺, and glucose to concentrate urine.',
        connectedTo: 'Responds to Aldosterone (Na⁺ retention) and ADH (water channels) to control blood volume.',
      },
      {
        id: 'renal-vein-epo',
        name: 'Renal Vein & EPO Oxygen Sensor',
        role: 'Returns cleaned, pH-balanced blood to circulation and releases Erythropoietin (EPO) if blood O₂ is low.',
        connectedTo: 'Renal Vein → Inferior Vena Cava → Heart; EPO hormone → Red Bone Marrow (RBC production).',
      },
      {
        id: 'pelvis-ureter',
        name: 'Renal Pelvis & Ureters',
        role: 'Funnel collecting finished urine filtrate (~30–60 mL/hr normal adult rate) for excretion.',
        connectedTo: 'Drains down smooth-muscle Ureters via peristalsis into the urinary bladder.',
      },
    ],
    structures: ['Renal Cortex & Medulla', 'Nephrons (~1M per kidney)', 'Glomerulus', 'Ureters'],
    summary:
      'Situated posteriorly at T12–L3 (visible in Back/Posterior view!), the kidneys filter ~180 L of plasma filtrate daily (~125 mL/min GFR), reabsorbing 99% of water and solutes. They control long-term blood pressure via Renin-Angiotensin-Aldosterone (RAAS) and release EPO for RBC production.',
    nursingTip:
      'Renal Nursing Check: Minimum healthy adult urine output is ≥ 30 mL/hr; check costovertebral angle (CVA) flank tenderness.',
    feedbackLoop: {
      stimulus: 'Low renal perfusion pressure or low blood Na⁺',
      sensor: 'Juxtaglomerular apparatus in afferent arteriole',
      controlCenter: 'Renin → Angiotensin II → Aldosterone (RAAS cascade)',
      effector: 'Vasoconstriction & Na⁺/water reabsorption raise blood pressure',
    },
    keyEquation: {
      label: 'Glomerular Filtration & Output',
      formula: 'Normal GFR ≈ 90–125 mL/min   |   Min Urine Output ≥ 30 mL/hr',
      note: 'Mean Arterial Pressure (MAP) ≥ 65 mmHg is required to maintain glomerular filtration.',
    },
    diagnosticImage: {
      src: './src/assets/images/microscopy_alveoli_blood_1796639359996.jpg',
      title: 'Erythrocytes & EPO Oxygen Response',
      modality: 'Hematologic Reference',
      caption: 'Renal peritubular cells sense hypoxia and release EPO to stimulate red marrow RBC production.',
    },
  },
  spleen: {
    id: 'spleen',
    name: 'Spleen',
    shortName: 'Spleen',
    system: 'Lymphatic & Immune System (LUQ)',
    category: 'abdominal',
    preferredLayer: 'organs',
    focusZoom: 2.1,
    coordsByLayer: {
      organs: { x: 62, y: 54 },
    },
    connectedTo: [
      { id: 'liver', relation: 'Sends recycled hemoglobin breakdown products to liver' },
      { id: 'skeletal', relation: 'Recycles old RBCs produced in red bone marrow' },
      { id: 'heart', relation: 'Filters circulating systemic blood of pathogens' },
    ],
    coreTakeaway:
      'Blood quality-control filter: destroys worn-out 120-day red blood cells, recycles iron back to bone marrow, and activates immune lymphocytes.',
    anatomicalRoute: ['Splenic Artery (from Aorta)', 'White Pulp (Immune Check) & Red Pulp (RBC Cords)', 'Heme Bilirubin → Portal Vein → Liver', 'Iron → Transferrin → Red Marrow'],
    healthyVsWarning: {
      ok: '● Non-palpable beneath left ribs 9–11; smooth RBC turnover & immune surveillance.',
      warning: '✖ Left upper quadrant trauma risk (rupture causes fast internal hemorrhage & low BP).',
    },
    quickCheck: {
      question: 'After the spleen breaks down old 120-day red blood cells, where is the iron sent to make new RBCs?',
      options: ['Red Bone Marrow (via transferrin)', 'Alveoli'],
      correctIndex: 0,
      takeaway: 'The body recycles hemoglobin iron from the spleen back to red marrow to build fresh RBCs.',
    },
    subParts: [
      {
        id: 'white-pulp',
        name: 'White Pulp (Immune Nodules)',
        role: 'Houses B and T lymphocytes that spot bacteria and viruses circulating in the bloodstream.',
        connectedTo: 'Mounted around central arterioles branched from the Splenic Artery.',
      },
      {
        id: 'red-pulp',
        name: 'Red Pulp (Macrophage Cords)',
        role: 'Tests aging 120-day red blood cells; stiff worn RBCs are broken down and platelets are stored.',
        connectedTo: 'Sends freed heme bilirubin → Hepatic Portal Vein → Liver; iron → Red Bone Marrow.',
      },
      {
        id: 'splenic-vessels',
        name: 'Splenic Artery & Vein',
        role: 'High-volume vessels supplying ~5% of cardiac output directly beneath left ribs 9–11.',
        connectedTo: 'Celiac Trunk (Aorta) → Spleen → Splenic Vein joins Portal Vein to Liver.',
      },
    ],
    structures: ['White Pulp (Lymphocytes)', 'Red Pulp (RBC Filtration)', 'Splenic Artery & Vein'],
    summary:
      'Tucked under ribs 9–11 in the Left Upper Quadrant (LUQ), the spleen filters blood rather than lymph: white pulp mounts B/T-cell immune responses against bloodborne pathogens, while red pulp recycles worn-out 120-day erythrocytes and stores platelets.',
    nursingTip:
      'Trauma Precaution: Because the spleen is highly vascular and sits beneath left lower ribs, blunt LUQ trauma risks rapid internal hemorrhage.',
    feedbackLoop: {
      stimulus: 'Bloodborne bacterial antigens or aged erythrocytes',
      sensor: 'Splenic macrophages & dendritic cells',
      controlCenter: 'White pulp clonal lymphocyte activation',
      effector: 'Antibody production & iron/heme recycling to liver & marrow',
    },
    keyEquation: {
      label: 'Erythrocyte Lifespan & Recycling',
      formula: 'RBC Lifespan ≈ 120 days → Heme Iron Recycled via Transferrin',
      note: 'Broken-down heme converts to bilirubin, conjugated by the liver into bile.',
    },
    diagnosticImage: {
      src: './src/assets/images/microscopy_alveoli_blood_1796639359996.jpg',
      title: 'Biconcave Erythrocytes Reference',
      modality: 'Scanning Electron Microscopy',
      caption: 'Rigid, aged RBCs fail to squeeze through splenic cords and are phagocytosed by macrophages.',
    },
  },
  brachial: {
    id: 'brachial',
    name: 'Brachial Artery & BP Cuff Site',
    shortName: 'BP Cuff / Brachial',
    system: 'Clinical Vital Signs · Arterial Assessment',
    category: 'clinical',
    preferredLayer: 'vascular',
    focusZoom: 2.1,
    coordsByLayer: {
      vascular: { x: 21, y: 48 },
      muscular: { x: 20, y: 54 },
      organs: { x: 21, y: 50 },
      skeletal: { x: 20.5, y: 52 },
      xray: { x: 13, y: 46 },
    },
    connectedTo: [
      { id: 'heart', relation: 'Aortic → subclavian → axillary → brachial arterial tree' },
      { id: 'carotid-radial', relation: 'Distally branches into the radial wrist pulse artery' },
      { id: 'kidneys', relation: 'Arterial BP reflects cardiac output & renal fluid volume' },
    ],
    coreTakeaway:
      'Standard clinical site where inflating a cuff compresses the artery so nurses hear Korotkoff Phase I (Systolic) and Phase V (Diastolic) BP.',
    anatomicalRoute: ['Left Ventricle → Aorta', 'Subclavian → Axillary Artery', 'Brachial Artery (BP Cuff Site)', 'Radial & Ulnar Forearm Arteries'],
    healthyVsWarning: {
      ok: '● Resting BP < 120 / < 80 mmHg, arm supported at heart level, correct cuff size.',
      warning: '▲ Resting ≥ 130/80 (HTN) or < 90/60 (Hypotension); narrow cuff gives falsely HIGH reading.',
    },
    quickCheck: {
      question: 'Which Korotkoff sound marks the Systolic (top) Blood Pressure number?',
      options: ['Phase I — the very first clear tapping sound during deflation', 'Complete silence at the end'],
      correctIndex: 0,
      takeaway: 'Phase I tapping is Systolic BP; Phase V complete silence is Diastolic BP.',
    },
    subParts: [
      {
        id: 'brachial-artery',
        name: 'Brachial Artery Trunk',
        role: 'Main upper-arm artery carrying high-pressure left ventricular blood down the medial humerus.',
        connectedTo: 'Heart Aorta → Subclavian → Axillary Artery → splits at elbow into Radial & Ulnar.',
      },
      {
        id: 'cuff-zone',
        name: 'BP Cuff Compression Zone',
        role: 'Inflating the cuff > Systolic BP squeezes the artery flat; slow release reveals Phase I & V pressures.',
        connectedTo: 'Supported at Heart level (4th ICS) so gravity does not add false +8–10 mmHg pressure.',
      },
      {
        id: 'antecubital',
        name: 'Antecubital Fossa (Inner Elbow)',
        role: 'Crease where stethoscope diaphragm listens lightly medial to the biceps tendon.',
        connectedTo: 'Cuff bottom sits 1 inch (2.5 cm) above crease; common site for venipuncture too.',
      },
    ],
    structures: ['Brachial Artery', 'Antecubital Fossa', 'Biceps Tendon Medial Border', 'Cuff Zone'],
    summary:
      'The brachial artery runs down the medial upper arm into the antecubital crease. In 1st-year nursing and clinical medicine, this is the standard site for wrapping a sphygmomanometer cuff (covering 80% of arm circumference) and placing the stethoscope to hear Korotkoff sounds.',
    nursingTip:
      'BP Accuracy Rule: Support arm at heart level, feet flat, cuff 1 inch above antecubital crease. Too small a cuff gives a falsely HIGH reading!',
    feedbackLoop: {
      stimulus: 'Cuff inflated > systolic pressure occludes brachial artery',
      sensor: 'Slow deflation (2–3 mmHg/s) reaches systolic threshold',
      controlCenter: 'Turbulent spurts create Korotkoff Phase I tapping (Systolic)',
      effector: 'At Diastolic pressure, laminar flow resumes & sound disappears (Phase V)',
    },
    keyEquation: {
      label: 'Pulse Pressure & Mean Arterial Pressure',
      formula: 'Pulse Pressure = SBP − DBP   |   Normal BP < 120 / < 80 mmHg',
      note: 'Use the BP & Vitals Lab tab to practice hearing Korotkoff Phase I and Phase V.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_echocardiogram_1796639360743.jpg',
      title: 'Doppler Arterial Flow Velocity Principle',
      modality: 'Doppler Ultrasound Reference',
      caption: 'Turbulent vs. laminar blood flow dynamics underlie both Doppler shifts and Korotkoff sounds.',
    },
  },
  'carotid-radial': {
    id: 'carotid-radial',
    name: 'Carotid & Radial Pulse Sites',
    shortName: 'Pulse Sites',
    system: 'Clinical Vital Signs · Perfusion Check',
    category: 'clinical',
    preferredLayer: 'vascular',
    focusZoom: 1.9,
    coordsByLayer: {
      vascular: { x: 46.5, y: 24 },
      muscular: { x: 47, y: 29 },
      organs: { x: 46.5, y: 25 },
      xray: { x: 47, y: 17 },
    },
    connectedTo: [
      { id: 'heart', relation: 'Transmits left ventricular systolic pressure wave' },
      { id: 'brain-stem', relation: 'Carotid sinus baroreceptors signal medullary BP center' },
      { id: 'brachial', relation: 'Brachial artery feeds the distal radial wrist artery' },
    ],
    coreTakeaway:
      'Quickly measures Heart Rate (BPM), rhythm, and blood perfusion at the wrist (routine) or neck (emergency + BP baroreceptor sensor).',
    anatomicalRoute: ['Left Ventricle Pressure Wave', 'Carotid Artery (Brain & Baroreceptors)', 'Brachial Artery → Radial Artery (Thumb-side Wrist)'],
    healthyVsWarning: {
      ok: '● HR 60–100 BPM, regular rhythm, +2 crisp amplitude at both wrists.',
      warning: '▲ < 60 Bradycardia or > 100 Tachycardia at rest; weak thready pulse signals shock.',
    },
    quickCheck: {
      question: 'Why must a nurse NEVER press both carotid arteries in the neck at the same time?',
      options: ['It triggers baroreceptor HR/BP drop and blocks brain blood flow', 'It stops lung inhalation'],
      correctIndex: 0,
      takeaway: 'Always palpate one carotid artery gently at a time to protect cerebral perfusion.',
    },
    subParts: [
      {
        id: 'radial-wrist',
        name: 'Radial Artery (Lateral Wrist)',
        role: 'Pressing gently against the distal radius bone counts routine resting Heart Rate (60–100 BPM).',
        connectedTo: 'Continuation of Brachial Artery down thumb-side forearm.',
      },
      {
        id: 'carotid-neck',
        name: 'Carotid Artery (Lateral Neck)',
        role: 'Large central vessel palpated (one side only!) during emergencies when wrist pulse is too weak.',
        connectedTo: 'Branches off Aortic Arch directly up to Brainstem, Frontal/Occipital lobes.',
      },
      {
        id: 'baroreceptors',
        name: 'Carotid Sinus Baroreceptors',
        role: 'Stretch sensors inside the carotid fork detecting sudden drops or spikes in Blood Pressure.',
        connectedTo: 'Send continuous stretch signals via CN IX → Medulla Oblongata BP center.',
      },
    ],
    structures: ['Radial Artery (Thumb-side Wrist)', 'Carotid Artery (Lateral Neck)', 'Apical 5th ICS'],
    summary:
      'Pulse palpation measures heart rate (BPM), rhythm regularity, and pulse amplitude (0 to 4+). The radial artery at the lateral wrist is standard for conscious resting vital signs; the carotid artery in the neck is checked during emergencies when peripheral perfusion drops.',
    nursingTip:
      'Never palpate both carotid arteries simultaneously—bilateral pressure can trigger a baroreceptor vagal drop in HR/BP or reduce cerebral perfusion!',
    feedbackLoop: {
      stimulus: 'Left ventricular systole ejects ~70 mL stroke volume into aorta',
      sensor: 'Pressure wave propagates faster than blood flow along elastic arteries',
      controlCenter: 'Palpated against radius bone (radial) or sternocleidomastoid (carotid)',
      effector: 'Clinician counts beats for 30s × 2 (or full 60s if irregular)',
    },
    keyEquation: {
      label: 'Adult / Adolescent Pulse Ranges',
      formula: 'Bradycardia < 60 BPM   |   Normal 60–100 BPM   |   Tachycardia > 100 BPM',
      note: 'Always assess rate, rhythm (regular vs. irregular), and strength (+2 normal).',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_echocardiogram_1796639360743.jpg',
      title: 'Ventricular Ejection & Pulse Wave',
      modality: 'Cardiac Ultrasound',
      caption: 'Left ventricular contraction generates the arterial pressure wave felt at radial and carotid sites.',
    },
  },
  skeletal: {
    id: 'skeletal',
    name: 'Thoracic Cage, Spine & Marrow',
    shortName: 'Skeleton & Spine',
    system: 'Skeletal & Hematopoietic System',
    category: 'thoracic',
    preferredLayer: 'skeletal',
    focusZoom: 1.65,
    coordsByLayer: {
      skeletal: { x: 50, y: 40 },
      posterior: { x: 50, y: 40 },
      organs: { x: 50, y: 34 },
      xray: { x: 50, y: 40 },
    },
    connectedTo: [
      { id: 'lungs', relation: 'Rib elevation expands thoracic cage for inhalation' },
      { id: 'kidneys', relation: 'Renal EPO stimulates red marrow RBC synthesis' },
      { id: 'muscle', relation: 'Tendons attach skeletal muscles to bone levers' },
    ],
    coreTakeaway:
      'Shields vital chest organs, anchors breathing muscles, stores calcium, and manufactures 2 million new oxygen-carrying Red Blood Cells every second.',
    anatomicalRoute: ['Kidney EPO Hormone → Blood', 'Sternum, Ribs & Pelvic Red Marrow', 'New RBCs → Circulation (120 days)', 'Old RBCs → Spleen'],
    healthyVsWarning: {
      ok: '● Intact ribcage mechanics, healthy hemoglobin & hematocrit from red marrow.',
      warning: '✖ Rib fracture limits deep breaths (risks pneumonia); low RBCs cause pallor & fatigue.',
    },
    quickCheck: {
      question: 'Which hormone from the kidneys tells red bone marrow to build more Red Blood Cells?',
      options: ['Erythropoietin (EPO)', 'Glucagon'],
      correctIndex: 0,
      takeaway: 'Kidney oxygen sensors release EPO whenever blood O₂ drops (e.g., at high altitude).',
    },
    subParts: [
      {
        id: 'ribcage',
        name: 'Sternum & Ribs 1–12',
        role: 'Armored cage protecting heart, lungs, liver, and spleen while expanding chest volume during inhalation.',
        connectedTo: 'External intercostal muscles lift ribs up/outward during Boyle’s Law inspiration.',
      },
      {
        id: 'spine',
        name: 'Cervical, Thoracic & Lumbar Spine',
        role: 'Supports upright weight and shields the spinal cord; C1–C7 also supports skull & phrenic nerve roots.',
        connectedTo: 'Spinal nerves exit vertebral foramina to innervate diaphragm, muscles, and organs.',
      },
      {
        id: 'red-marrow',
        name: 'Red Bone Marrow (Sternum, Ribs, Pelvis)',
        role: 'Stem-cell factory generating ~2 million oxygen-carrying Red Blood Cells + white immune cells every second.',
        connectedTo: 'Driven by Kidney EPO hormone during low O₂; uses recycled iron from Spleen.',
      },
    ],
    structures: ['Sternum & Costal Cartilage', 'Ribs 1–12', 'Thoracic/Lumbar Spine', 'Red Bone Marrow'],
    summary:
      'The axial skeleton shields the heart, lungs, and spinal cord while anchoring respiratory muscles. Inside the sternum, ribs, vertebrae, and pelvis, hematopoietic stem cells in red marrow produce ~2 million red blood cells every second.',
    nursingTip:
      'CPR & Mobility Landmark: Chest compressions target the lower half of the sternum (~2 inches depth in adults) while avoiding the xiphoid process.',
    feedbackLoop: {
      stimulus: 'Chronic low blood O₂ (hypoxia at high altitude)',
      sensor: 'Renal peritubular cells',
      controlCenter: 'Erythropoietin (EPO) hormone release',
      effector: 'Red bone marrow accelerates erythropoiesis (RBC production)',
    },
    keyEquation: {
      label: 'Hematocrit & O₂ Carrying Capacity',
      formula: 'CaO₂ = (1.34 × Hb × SpO₂) + (0.003 × PaO₂)',
      note: 'Each hemoglobin tetramer binds 4 O₂ molecules across ~270M Hb molecules per RBC.',
    },
    diagnosticImage: {
      src: './src/assets/images/imaging_chest_xray_1796639359040.jpg',
      title: 'Thoracic Cage Chest Radiograph',
      modality: 'X-Ray Radiography',
      caption: 'Calcium-dense ribs, clavicles, and vertebral bodies absorb X-rays and appear bright white.',
    },
  },
  muscle: {
    id: 'muscle',
    name: 'Deltoid & Biceps Skeletal Muscle',
    shortName: 'Skeletal Muscle',
    system: 'Muscular System · IM & Movement',
    category: 'clinical',
    preferredLayer: 'muscular',
    focusZoom: 1.95,
    coordsByLayer: {
      muscular: { x: 26, y: 39 },
      organs: { x: 26.5, y: 37.5 },
      skeletal: { x: 24, y: 36 },
      posterior: { x: 25, y: 35 },
      xray: { x: 13, y: 31 },
    },
    connectedTo: [
      { id: 'brain-frontal', relation: 'Motor cortex sends action potentials to neuromuscular junction' },
      { id: 'skeletal', relation: 'Pulls on humerus & radius levers across joints' },
      { id: 'lungs', relation: 'Active muscles consume O₂ & generate CO₂ (Bohr shift)' },
    ],
    coreTakeaway:
      'Converts nerve signals, Ca²⁺, and ATP into movement via actin-myosin sliding; generates CO₂/heat that shifts hemoglobin O₂ delivery (Bohr effect).',
    anatomicalRoute: ['Frontal Motor Neuron (ACh)', 'Sarcoplasmic Reticulum Ca²⁺', 'Actin–Myosin Cross-Bridges', 'Tendon Pulls Bone Lever', 'CO₂ / Lactate → Venous Return'],
    healthyVsWarning: {
      ok: '● 5/5 symmetric strength; deltoid IM landmark 2–3 fingerbreadths below acromion.',
      warning: '▲ Focal weakness, severe cramping, or anaerobic lactate buildup dropping blood pH.',
    },
    quickCheck: {
      question: 'Which ion must bind troponin before myosin heads can pull actin filaments?',
      options: ['Calcium (Ca²⁺)', 'Bicarbonate (HCO₃⁻)'],
      correctIndex: 0,
      takeaway: 'Calcium from the sarcoplasmic reticulum uncovers actin binding sites for contraction.',
    },
    subParts: [
      {
        id: 'deltoid-im',
        name: 'Deltoid Muscle (IM Injection Site)',
        role: 'Abducts the arm at the shoulder; thick belly 2–3 fingerbreadths below acromion safely absorbs vaccines.',
        connectedTo: 'Controlled by Axillary Nerve (C5–C6) and Frontal Motor Cortex.',
      },
      {
        id: 'biceps',
        name: 'Biceps Brachii & Tendons',
        role: 'Flexes the elbow and supinates forearm; distal tendon lies right lateral to the Brachial Artery.',
        connectedTo: 'Pulls on Radius bone lever; medial border marks stethoscope site for Blood Pressure.',
      },
      {
        id: 'sarcoplasmic',
        name: 'Sarcoplasmic Reticulum & Ca²⁺',
        role: 'Internal Ca²⁺ storage sac triggered by a nerve action potential (ACh) to start contraction.',
        connectedTo: 'Neuromuscular junction receives Frontal Motor Cortex signal → floods sarcomere with Ca²⁺.',
      },
      {
        id: 'actin-myosin',
        name: 'Actin & Myosin Sarcomeres',
        role: 'ATP-powered myosin heads pull thin actin filaments inward to shorten muscle fibers.',
        connectedTo: 'Consumes O₂ + glucose; releases CO₂ & lactic acid causing rightward Bohr O₂ shift.',
      },
    ],
    structures: ['Deltoid (IM Site)', 'Biceps Brachii', 'Actin & Myosin Filaments', 'Sarcoplasmic Reticulum'],
    summary:
      'Skeletal muscle contracts via the Sliding Filament Theory: ACh triggers sarcoplasmic Ca²⁺ release, shifting tropomyosin off actin so ATP-powered myosin heads pull Z-discs closer. In nursing, the deltoid (2–3 fingerbreadths below the acromion process) is a primary intramuscular vaccine injection site.',
    nursingTip:
      'Deltoid IM Injection Landmark: Locate the acromion process at the shoulder cap and inject 2–3 fingerbreadths below into the central deltoid triangle.',
    feedbackLoop: {
      stimulus: 'Sustained muscle work increases local ATP demand',
      sensor: 'Intracellular AMP/ATP ratio & muscle metaboreceptors',
      controlCenter: 'Motor cortex & autonomic cardiovascular center',
      effector: 'Local arteriolar vasodilation boosts O₂ & glucose delivery',
    },
    keyEquation: {
      label: 'Aerobic ATP vs. Anaerobic Glycolysis',
      formula: 'Aerobic: ~30–32 ATP/glucose   |   Anaerobic: 2 ATP + Lactate',
      note: 'Sustained sprints outpace O₂ delivery, accumulating lactic acid and lowering capillary pH.',
    },
    diagnosticImage: {
      src: './src/assets/images/microscopy_sarcomere_muscle_1796639361457.jpg',
      title: 'Myofibril & Sarcomere Ultrastructure',
      modality: 'Anatomical Micro-Section',
      caption: 'Shows repeating Z-disc sarcomeres, dense mitochondria for ATP synthesis, and A/I striations.',
    },
  },
};

export interface TriageLevelInfo {
  level: string;
  tag: string;
  tone: 'rose' | 'amber' | 'sky' | 'emerald';
  timeframe: string;
  criteria: string;
  examples: string;
}

export const TRIAGE_LEVELS: TriageLevelInfo[] = [
  {
    level: 'Level 1 · Resuscitation (Immediate)',
    tag: '✖ Immediate Life-Saving Action',
    tone: 'rose',
    timeframe: '0 min (Immediate)',
    criteria: 'Threat to Airway, Breathing, or Circulation (ABCs): unresponsive, severe hypoxia (SpO₂ < 85%), or shock (SBP < 80 mmHg).',
    examples: 'Airway obstruction, cardiac arrest, severe anaphylaxis, unresponsive overdose.',
  },
  {
    level: 'Level 2 · Emergent (High Risk)',
    tag: '▲ High Risk / Rapid Decline',
    tone: 'amber',
    timeframe: '≤ 10 minutes',
    criteria: 'High-risk vitals or acute distress: SpO₂ 85–90%, acute asthma wheezing, chest pain, BP > 180/120, or new focal neuro deficit.',
    examples: 'Acute asthma exacerbation, suspected stroke (FAST), severe chest pain, high fever in infant.',
  },
  {
    level: 'Level 3 · Urgent',
    tag: '▲ Stable Abnormal Vitals',
    tone: 'sky',
    timeframe: '≤ 30–60 minutes',
    criteria: 'Requires multiple resources (labs, X-ray, IV fluids) while ABCs remain stable. Mild hypoxia (91–94%) or Stage 2 HTN without symptoms.',
    examples: 'Moderate dehydration, abdominal pain needing labs/imaging, pneumonia with stable SpO₂ 93%.',
  },
  {
    level: 'Level 4–5 · Less Urgent / Routine',
    tag: '● OK · Stable Baseline',
    tone: 'emerald',
    timeframe: 'Routine (1–2 hours)',
    criteria: 'Normal vital signs (BP < 120/80, HR 60–100, RR 12–20, SpO₂ ≥ 95%) and localized low-risk complaint.',
    examples: 'Minor sprain, simple suture check, medication refill, mild sore throat with normal vitals.',
  },
];

export interface TriageDrillCase {
  id: string;
  vignette: string;
  vitalsLine: string;
  correctLevel: 'Level 1' | 'Level 2' | 'Level 3' | 'Level 4-5';
  rationale: string;
}

export const TRIAGE_DRILLS: TriageDrillCase[] = [
  {
    id: 'td1',
    vignette: '16-year-old arrives leaning forward, speaking in 2-word phrases with audible wheezing after gym class.',
    vitalsLine: 'BP 134/84 mmHg · HR 118 BPM · RR 30/min · SpO₂ 87%',
    correctLevel: 'Level 2',
    rationale: 'Level 2 (Emergent): Airway/Breathing distress with hypoxemia (SpO₂ 87% < 90%) requires rapid bronchodilator & oxygen intervention within minutes.',
  },
  {
    id: 'td2',
    vignette: '17-year-old athlete has mild right ankle tenderness after twisting it 2 hours ago; walking with slight limp.',
    vitalsLine: 'BP 116/74 mmHg · HR 68 BPM · RR 14/min · SpO₂ 99%',
    correctLevel: 'Level 4-5',
    rationale: 'Level 4–5 (Routine OK): All ABCs and vital signs are completely normal; localized extremity injury needs only an X-ray/wrap when available.',
  },
  {
    id: 'td3',
    vignette: '58-year-old found slumped in chair, barely responsive to sternal rub, slow shallow gasps, radial pulse thready.',
    vitalsLine: 'BP 76/48 mmHg · HR 132 BPM · RR 6/min · SpO₂ 79%',
    correctLevel: 'Level 1',
    rationale: 'Level 1 (Resuscitation): Immediate life threat across Airway, Breathing (RR 6, SpO₂ 79%), and Circulation (hypotensive shock 76/48).',
  },
  {
    id: 'td4',
    vignette: '22-year-old with 2 days of fever, nausea, and right lower quadrant abdominal pain; alert and oriented.',
    vitalsLine: 'BP 118/76 mmHg · HR 104 BPM · RR 18/min · SpO₂ 98%',
    correctLevel: 'Level 3',
    rationale: 'Level 3 (Urgent): Stable airway and oxygenation, mild tachycardia from fever/pain; needs labs and imaging workup.',
  },
];

export interface ImagingCallout {
  id: string;
  x: number;
  y: number;
  label: string;
  detail: string;
}

export interface ImagingPlate {
  id: string;
  title: string;
  modality: string;
  system: string;
  src: string;
  physicsNote: string;
  callouts: ImagingCallout[];
}

export const IMAGING_PLATES: ImagingPlate[] = [
  {
    id: 'fullbody-xray',
    title: 'Upper-Body & Torso Overview X-Ray',
    modality: 'X-Ray Overview',
    system: 'Axial Skeleton, Chest & Abdomen',
    src: './src/assets/images/imaging_fullbody_xray_1796640282105.jpg',
    physicsNote:
      'Full-torso survey radiograph shows radiodensity hierarchy side-by-side: bright calcium bone (vertebrae, ribs, clavicles), gray soft tissue & heart, and dark radiolucent air in lungs and gastric fundus.',
    callouts: [
      { id: 'c-spine', x: 50, y: 15, label: 'Cervical Spine (C3–C7)', detail: 'Stacked cervical vertebrae protecting the spinal cord inferior to the mandible.' },
      { id: 'clavicle-humeral', x: 14, y: 29, label: 'Shoulder Joint & Humeral Head', detail: 'Ball-and-socket glenohumeral joint linking clavicle, scapula, and upper arm.' },
      { id: 'lungs-full', x: 36, y: 40, label: 'Right Lung Field', detail: 'Air-filled alveoli let X-rays pass freely (dark radiolucent appearance) inside the ribcage.' },
      { id: 'heart-full', x: 58, y: 48, label: 'Cardiac Silhouette', detail: 'Fluid-filled myocardium attenuates more X-rays than air, projecting left of midline.' },
      { id: 'gastric-bubble', x: 64, y: 67, label: 'Gastric Air Bubble', detail: 'Swallowed air rising to the stomach fundus just beneath the left hemidiaphragm.' },
      { id: 'lumbar-pelvis', x: 50, y: 78, label: 'Lumbar Spine & Iliac Crests', detail: 'Weight-bearing L1–L5 vertebrae meeting the pelvic girdle; site of red bone marrow.' },
    ],
  },
  {
    id: 'chest-xray',
    title: 'Posteroanterior (PA) Chest Radiograph',
    modality: 'X-Ray Radiography',
    system: 'Cardiopulmonary & Thoracic',
    src: './src/assets/images/imaging_chest_xray_1796639359040.jpg',
    physicsNote:
      'X-ray photons pass easily through air-filled alveoli (radiolucent dark regions) but are absorbed by calcium-rich bone and fluid-dense myocardium (radiopaque white regions).',
    callouts: [
      { id: 'clavicle', x: 25, y: 17, label: 'Clavicle', detail: 'S-shaped strut connecting sternum to scapula; landmark for symmetric X-ray alignment.' },
      { id: 'trachea', x: 50, y: 22, label: 'Trachea (Air Column)', detail: 'Cartilage-supported airway visible as a dark midline column before splitting at the carina.' },
      { id: 'lung-field', x: 30, y: 46, label: 'Right Lung Field', detail: 'Air-filled alveoli appear dark; faint branching white lines are pulmonary vessels.' },
      { id: 'heart-shadow', x: 58, y: 58, label: 'Cardiac Silhouette', detail: 'Left ventricular border projects to the left; normal cardiothoracic width ratio is < 0.50.' },
      { id: 'diaphragm', x: 28, y: 74, label: 'Right Hemidiaphragm', detail: 'Dome-shaped respiratory muscle slightly higher on the right due to the underlying liver.' },
    ],
  },
  {
    id: 'skull-xray',
    title: 'Lateral Skull & Cervical Spine X-Ray',
    modality: 'X-Ray Radiography',
    system: 'Cranium & Upper Cervical Spine',
    src: './src/assets/images/imaging_skull_xray_1796640281648.jpg',
    physicsNote:
      'Lateral projection separates left-right overlapping bones from front-to-back, showing the cranial vault sutures, air-filled paranasal sinuses, jaw occlusion, and C1–C4 neck alignment.',
    callouts: [
      { id: 'cranium-vault', x: 50, y: 20, label: 'Cranial Vault & Sutures', detail: 'Fused frontal and parietal bones shield the cerebrum; jagged coronal suture lines remain visible.' },
      { id: 'frontal-sinus', x: 25, y: 37, label: 'Frontal Sinus & Orbit', detail: 'Dark air-filled paranasal cavities lighten the skull and warm/humidify inspired air.' },
      { id: 'sella-mastoid', x: 53, y: 55, label: 'Temporal Bone & Mastoid Cells', detail: 'Dense petrous ridge protects inner ear balance organs; honeycomb mastoid air cells sit behind.' },
      { id: 'mandible-teeth', x: 30, y: 71, label: 'Mandible & Dentition', detail: 'Dense tooth enamel is the most radiopaque tissue in the body; condyle hinges at TMJ.' },
      { id: 'c-spine-lat', x: 58, y: 82, label: 'Cervical Vertebrae (C1–C4)', detail: 'Smooth anterior/posterior alignment is checked first in trauma before removing neck immobilization.' },
    ],
  },
  {
    id: 'arm-xray',
    title: 'Upper Arm, Elbow & Forearm X-Ray',
    modality: 'X-Ray Radiography',
    system: 'Appendicular Musculoskeletal',
    src: './src/assets/images/imaging_arm_elbow_xray_1796640281157.jpg',
    physicsNote:
      'Long bones show thick, bright white cortical bone walls surrounding a darker medullary marrow cavity, with crisp joint spaces at the elbow articulation.',
    callouts: [
      { id: 'humerus', x: 32, y: 27, label: 'Humeral Shaft', detail: 'Thick cortical walls carry load; the brachial artery runs medially alongside the humerus.' },
      { id: 'elbow-joint', x: 49, y: 50, label: 'Elbow Hinge Joint', detail: 'Distal humerus meets ulna & radius; dark line between bones is radiolucent articular cartilage.' },
      { id: 'radial-head', x: 60, y: 47, label: 'Radial Head', detail: 'Pivots against the ulna and capitellum to allow forearm pronation and supination.' },
      { id: 'ulna-shaft', x: 68, y: 69, label: 'Ulna (Medial Forearm)', detail: 'Stabilizes the elbow hinge via the olecranon process.' },
      { id: 'radius-shaft', x: 78, y: 63, label: 'Radius (Lateral Forearm)', detail: 'Extends toward the thumb side where the radial artery pulse is palpated at the wrist.' },
    ],
  },
  {
    id: 'abdomen-xray',
    title: 'Abdominal KUB (Kidneys, Spine & Pelvis) X-Ray',
    modality: 'X-Ray Radiography',
    system: 'Renal, Lumbar & Pelvic Support',
    src: './src/assets/images/imaging_abdomen_xray_1796640281569.jpg',
    physicsNote:
      'KUB (Kidneys–Ureters–Bladder) radiographs evaluate lumbar alignment, bowel gas distribution, and soft-tissue retroperitoneal outlines along the psoas margins.',
    callouts: [
      { id: 'lower-ribs', x: 25, y: 21, label: 'Lower Ribcage (Ribs 10–12)', detail: 'Protects the upper abdominal organs—liver on the right, spleen and left kidney posteriorly.' },
      { id: 'lumbar-vertebrae', x: 50, y: 38, label: 'Lumbar Spine (L1–L5)', detail: 'Largest vertebral bodies supporting torso weight; kidneys flank T12–L3 posteriorly.' },
      { id: 'renal-outline', x: 68, y: 31, label: 'Left Renal Outline', detail: 'Soft-tissue shadow lateral to L1–L2; left kidney sits slightly higher than the right (liver).' },
      { id: 'psoas-margin', x: 38, y: 56, label: 'Psoas Major Shadow', detail: 'Diagonal bilateral muscle border; loss of this crisp line can signal retroperitoneal fluid.' },
      { id: 'iliac-crest', x: 24, y: 75, label: 'Iliac Crest & Pelvis', detail: 'Broad pelvic bone anchoring core muscles and rich in hematopoietic red bone marrow.' },
    ],
  },
  {
    id: 'brain-mri',
    title: 'Sagittal T1-Weighted Brain MRI',
    modality: 'Magnetic Resonance Imaging',
    system: 'Central Nervous System',
    src: './src/assets/images/imaging_brain_mri_1796639359310.jpg',
    physicsNote:
      'MRI uses strong magnetic fields and radiofrequency pulses to align hydrogen protons in water and lipids—no ionizing radiation. On T1 scans, myelinated white matter appears bright while CSF appears dark.',
    callouts: [
      { id: 'cortex', x: 35, y: 24, label: 'Frontal & Parietal Cortex', detail: 'Folded gray matter controlling executive planning, voluntary movement, and somatic touch.' },
      { id: 'occipital', x: 75, y: 36, label: 'Occipital Lobe (Visual)', detail: 'Posterior cerebral lobe responsible for processing visual input from the optic tracts.' },
      { id: 'corpus-callosum', x: 47, y: 36, label: 'Corpus Callosum', detail: 'Dense white-matter commissural tract linking the left and right cerebral hemispheres.' },
      { id: 'cerebellum', x: 67, y: 58, label: 'Cerebellum', detail: 'Coordinates fine motor precision, balance, and posture ("arbor vitae" white matter tree).' },
      { id: 'medulla', x: 56, y: 74, label: 'Pons & Medulla Oblongata', detail: 'Autonomic brainstem control center for heart rate, blood pressure, and chemoreceptor breathing drive.' },
    ],
  },
  {
    id: 'echo',
    title: 'Apical 4-Chamber Doppler Echocardiogram',
    modality: 'Color Doppler Ultrasound',
    system: 'Cardiovascular System',
    src: './src/assets/images/imaging_echocardiogram_1796639360743.jpg',
    physicsNote:
      'High-frequency sound waves bounce off myocardial walls, while the Doppler shift measures blood flow direction and speed: red indicates flow toward the transducer, blue indicates flow away.',
    callouts: [
      { id: 'rv', x: 41, y: 44, label: 'Right Ventricle (RV)', detail: 'Thinner-walled chamber pumping deoxygenated blood into the low-resistance pulmonary circuit.' },
      { id: 'lv', x: 59, y: 44, label: 'Left Ventricle (LV)', detail: 'Thick muscular wall generating high systemic pressure (~120 mmHg) to pump blood into the aorta.' },
      { id: 'septum', x: 50, y: 45, label: 'Interventricular Septum', detail: 'Muscular wall preventing mixing of oxygenated left-heart and deoxygenated right-heart blood.' },
      { id: 'ra', x: 42, y: 71, label: 'Right Atrium (RA)', detail: 'Receives systemic venous return from the superior & inferior vena cava; houses the SA node.' },
      { id: 'la', x: 59, y: 71, label: 'Left Atrium (LA)', detail: 'Receives freshly oxygenated blood from the four pulmonary veins.' },
    ],
  },
  {
    id: 'alveoli',
    title: 'Pulmonary Capillary & Erythrocytes',
    modality: 'Scanning Electron Microscopy',
    system: 'Respiratory / Hematologic Interface',
    src: './src/assets/images/microscopy_alveoli_blood_1796639359996.jpg',
    physicsNote:
      'Red blood cells (~7.5 µm diameter) squeeze single-file through ~6–8 µm pulmonary capillaries, maximizing contact across the ultra-thin respiratory membrane for rapid Fick’s Law gas diffusion.',
    callouts: [
      { id: 'rbc', x: 35, y: 36, label: 'Erythrocyte (RBC)', detail: 'Anucleate biconcave disc packed with ~270 million hemoglobin molecules; lifespan ~120 days.' },
      { id: 'capillary-wall', x: 52, y: 47, label: 'Capillary Endothelium', detail: 'Single squamous cell layer minimizing diffusion distance (~0.5 µm total barrier).' },
      { id: 'alveolus', x: 70, y: 20, label: 'Alveolar Air Space', detail: 'Lined by Type I pneumocytes for gas exchange and Type II cells secreting surfactant.' },
      { id: 'scale', x: 86, y: 90, label: '5 µm Scale Bar', detail: 'Confirms erythrocyte width (~7.5 µm), slightly wider than the capillary lumen.' },
    ],
  },
  {
    id: 'sarcomere',
    title: 'Skeletal Muscle Fiber & Sarcomere',
    modality: 'Ultrastructure Cross-Section',
    system: 'Muscular System',
    src: './src/assets/images/microscopy_sarcomere_muscle_1796639361457.jpg',
    physicsNote:
      'Each multinucleated muscle fiber houses parallel cylindrical myofibrils packed with repeating sarcomeres—the functional contractile units bordered by Z-discs—surrounded by ATP-generating mitochondria.',
    callouts: [
      { id: 'fascicle', x: 35, y: 22, label: 'Myofibril Bundle', detail: 'Rod-like contractile organelles running the full length of the muscle fiber.' },
      { id: 'zdisc', x: 57, y: 45, label: 'Z-Discs (Sarcomere Border)', detail: 'Anchors thin actin filaments; Z-discs pull closer together during muscle contraction.' },
      { id: 'mitochondria', x: 47, y: 63, label: 'Mitochondria', detail: 'Dense cristae generate aerobic ATP via oxidative phosphorylation for myosin cross-bridging.' },
      { id: 'myofilaments', x: 76, y: 55, label: 'Actin & Myosin Overlap', detail: 'Myosin heads bind exposed actin sites in the presence of Ca²⁺ and hydrolyze ATP.' },
    ],
  },
];

export interface CaseQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const CASE_CHALLENGES: CaseQuestion[] = [
  {
    id: 'q1',
    topic: 'Nursing Vitals · Blood Pressure & Korotkoff Sounds',
    prompt:
      'While measuring blood pressure over the brachial artery, a nursing student inflates the cuff to 170 mmHg and slowly deflates it. The first clear tapping sound appears at 134 mmHg, and sounds disappear completely at 84 mmHg. What is the BP and its AHA classification?',
    options: [
      '134/84 mmHg · Stage 1 Hypertension',
      '84/134 mmHg · Hypotension',
      '134/84 mmHg · Normal Blood Pressure',
      '170/84 mmHg · Stage 2 Hypertension',
    ],
    correctIndex: 0,
    explanation:
      'Korotkoff Phase I (first clear tapping) marks Systolic BP (134 mmHg), and Phase V (disappearance of sound) marks Diastolic BP (84 mmHg). Because systolic is 130–139 or diastolic is 80–89, this meets Stage 1 Hypertension criteria.',
  },
  {
    id: 'q2',
    topic: 'Nursing Vitals · Cuff Error & Heart Rate Ranges',
    prompt:
      'A student takes a resting patient’s radial pulse for 60 seconds and counts 52 beats/min, then uses a blood pressure cuff that is too narrow for the patient’s upper arm. How are these findings classified?',
    options: [
      'Bradycardia (<60 BPM), and the narrow cuff causes a falsely HIGH BP reading',
      'Tachycardia (>100 BPM), and the narrow cuff causes a falsely LOW BP reading',
      'Normal heart rate (60–100 BPM), and cuff size does not affect systolic pressure',
      'Bradycardia (<60 BPM), and the narrow cuff causes a falsely LOW BP reading',
    ],
    correctIndex: 0,
    explanation:
      'A resting heart rate below 60 BPM is Bradycardia (normal in trained endurance athletes, otherwise assess symptoms). A cuff that is too small/narrow requires extra pressure to compress the brachial artery, artificially inflating the BP reading.',
  },
  {
    id: 'q3',
    topic: 'Neuroanatomy · Brain Lobes & Cranial Assessment',
    prompt:
      'Following a posterior head injury, a patient has normal strength and speech, but struggles with standing balance (ataxia) and shows blurred visual field deficits. Which two posterior brain regions are most likely affected?',
    options: [
      'Cerebellum (balance/coordination) and Occipital Lobe (visual cortex)',
      'Frontal Lobe (motor speech) and Temporal Lobe (hearing)',
      'Parietal Lobe (touch) and Medulla Oblongata (swallowing)',
      'Temporal Lobe (hippocampus) and Frontal Lobe (executive planning)',
    ],
    correctIndex: 0,
    explanation:
      'The Occipital Lobe at the posterior pole processes visual input from the optic tract, while the Cerebellum tucked beneath it coordinates posture, balance, and smooth limb movements.',
  },
  {
    id: 'q4',
    topic: 'Cardiovascular · ECG & Cardiac Output',
    prompt:
      'During the 400m sprint scenario, a student athlete’s heart rate rises from 72 BPM to 160 BPM and stroke volume increases from 70 mL to 110 mL. What is their new Cardiac Output (CO), and which ECG wave marks ventricular depolarization?',
    options: [
      '11.2 L/min · P wave',
      '17.6 L/min · QRS complex',
      '17.6 L/min · T wave',
      '8.8 L/min · QRS complex',
    ],
    correctIndex: 1,
    explanation:
      'Cardiac Output = HR × SV = 160 beats/min × 0.110 L/beat = 17.6 L/min. On an ECG, the P wave represents atrial depolarization, the QRS complex represents ventricular depolarization, and the T wave represents ventricular repolarization.',
  },
  {
    id: 'q5',
    topic: 'Respiratory · Mechanics & Boyle’s Law',
    prompt:
      'When the diaphragm contracts and flattens during inhalation, thoracic cavity volume increases. According to Boyle’s Law (P₁V₁ = P₂V₂), why does air flow into the alveoli?',
    options: [
      'Intrapulmonary pressure drops below atmospheric pressure, creating a pressure gradient inward',
      'Intrapulmonary pressure rises above atmospheric pressure to push air across alveoli',
      'Hemoglobin actively pumps nitrogen and oxygen molecules across the trachea',
      'Surfactant contracts the alveoli to pull air into the bronchioles',
    ],
    correctIndex: 0,
    explanation:
      'Increasing thoracic volume lowers intrapulmonary pressure (~758 mmHg vs. 760 mmHg atmospheric). Air moves passively down its pressure gradient from higher atmospheric pressure into the lungs.',
  },
  {
    id: 'q6',
    topic: 'Biochemistry · The Bohr Effect',
    prompt:
      'In actively contracting skeletal muscle, lactic acid and CO₂ lower blood pH from 7.40 to 7.25. How does this affect the Oxygen-Hemoglobin Dissociation Curve?',
    options: [
      'Shifts the curve left, causing hemoglobin to hold onto O₂ more tightly',
      'Shifts the curve right, decreasing Hb affinity for O₂ so more O₂ unloads to active tissue',
      'Denatures hemoglobin completely so O₂ must dissolve only in plasma',
      'Has no effect on hemoglobin unless arterial pO₂ exceeds 150 mmHg',
    ],
    correctIndex: 1,
    explanation:
      'This is the Bohr Effect: H⁺ ions bind to hemoglobin and stabilize its tense (T) state, shifting the sigmoidal curve rightward. That lowers O₂ affinity right where metabolic demand is highest, unloading extra O₂ to muscle.',
  },
  {
    id: 'q7',
    topic: 'Pulmonary Diagnostics · Spirometry',
    prompt:
      'A student with acute asthma bronchospasm performs spirometry: FVC is 4.4 L and FEV₁ is 2.2 L. What is the FEV₁/FVC ratio and what does it indicate?',
    options: [
      '0.50 (50%) — Obstructive airway pattern due to increased airway resistance',
      '0.90 (90%) — Normal respiratory mechanics',
      '2.00 (200%) — Restrictive lung fibrosis',
      '0.50 (50%) — Normal finding during vigorous exercise',
    ],
    correctIndex: 0,
    explanation:
      'FEV₁/FVC = 2.2 / 4.4 = 0.50 (50%). Normal values are ≥ 0.75–0.80. A ratio below 0.70 indicates obstructive airway narrowing (such as asthma), which slows forced exhalation in the first second.',
  },
  {
    id: 'q8',
    topic: 'Renal & Muscular · Posterior Kidneys & Deltoid IM Site',
    prompt:
      'A nurse locates two key anatomical landmarks: the kidneys posteriorly for flank assessment and the deltoid muscle for a vaccination. Which statements are anatomically accurate?',
    options: [
      'Kidneys sit retroperitoneally at T12–L3 and regulate BP via RAAS; deltoid IM injections go 2–3 fingerbreadths below the acromion',
      'Kidneys sit anteriorly behind the sternum; deltoid injections go directly into the radial artery',
      'Kidneys produce insulin and glucagon; deltoid contraction does not require Ca²⁺',
      'Kidneys sit inside the cranial vault; deltoid sits posterior to the lumbar spine',
    ],
    correctIndex: 0,
    explanation:
      'The kidneys lie retroperitoneally on the posterior abdominal wall (T12–L3) and control BP via the Renin-Angiotensin-Aldosterone System. The deltoid IM injection landmark is 2–3 fingerbreadths below the acromion process.',
  },
];
