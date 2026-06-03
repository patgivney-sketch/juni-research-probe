let state = {
  day: 1,
  oxygen: 100,
  power: 100,
  food: 100,
  solar: 1,
  solarLevel: 1,
  crops: 50,
  resources: {
    iron: 0,
    nickel: 0,
    silicon: 0
  },
  organicSamples: 0,
  miningLevel: 1,
  hullLevel: 1,
  auto: {
    mining: 0,
    repair: 0,
    crops: 0,
    shield: 0,
    scanner: 0
  },
  miningAvailable: false,
  miningTimestamp: null,
  hasSeenIntro: false,
  currentResearch: null,
  completedResearch: [],
  pendingTransmission: null,
  unlocks: {
    autoMine: false,
    autoRepair: false,
    autoCrops: false,
    autoShield: false,
    autoScanner: false
  },
  co2: 10,
  ship: {
    rear: 100,
    front: 100,
    agriculture: 100,
    synthesis: 100
  },
  logsSeen: [],
  lastLogTime: null,
  nextLogDelay: null
};

const RESEARCH_PROJECTS = [
  {
    id: "bio_1",
    name: "BIOLOGICAL ANALYSIS I",
    cost: 8,
    duration: 4 * 60 * 60 * 1000,
    unlock: "autoMine"
  },
  {
    id: "bio_2",
    name: "BIOLOGICAL ANALYSIS II",
    cost: 32,
    duration: 12 * 60 * 60 * 1000,
    unlock: "autoRepair"
  },
  {
    id: "bio_3",
    name: "BIOLOGICAL ANALYSIS III",
    cost: 64,
    duration: 24 * 60 * 60 * 1000,
    unlock: "autoCrops"
  },
  {
    id: "bio_4",
    name: "BIOLOGICAL ANALYSIS IV",
    cost: 128,
    duration: 48 * 60 * 60 * 1000,
    unlock: "autoShield"
  },
  {
    id: "bio_5",
    name: "BIOLOGICAL ANALYSIS V",
    cost: 256,
    duration: 72 * 60 * 60 * 1000,
    unlock: "autoScanner"
  }
];

const RESEARCH_LOGS = {
  bio_1: [
    "Sample exhibits cellular structure.",
    "No match found in known taxonomy.",
    "Material retains cohesion in vacuum."
  ],
  bio_2: [
    "Internal symmetry detected.",
    "Growth pattern non-random.",
    "Structure appears self-organising."
  ],
  bio_3: [
    "Material responds to environmental changes.",
    "Adaptation behaviour observed.",
    "Elemental composition inconsistent with carbon-based biology."
  ],
  bio_4: [
    "Protective matrix engaged by analyzed material.",
    "Analysis reveals energy-modulating filaments.",
    "The specimen responds to electromagnetic shielding."
  ],
  bio_5: [
    "Scanner arrays register self-organizing responses.",
    "Data indicates active adaptation to external stimuli.",
    "The signal pattern matches a navigational protocol."
  ]
};
