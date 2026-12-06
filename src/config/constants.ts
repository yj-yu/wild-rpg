export type GameMode = 'title' | 'play' | 'cutscene' | 'minigame' | 'boss' | 'pause';

export type CanonicalZoneId =
  | 'umigwan'
  | 'jongno_street'
  | 'hwashin'
  | 'gukbap_alley'
  | 'market'
  | 'danseongsa'
  | 'tapgol';

export interface GameQASnapshot {
  gameId: 'wild-rpg';
  ready: boolean;
  mode: GameMode;
  player: {
    x: number;
    y: number;
    z: number;
    hp: number;
    maxHp: number;
    stamina: number;
    rankOrTitle: string;
    xpOrFame: number;
    combo: number;
    invincible: boolean;
  };
  zone: CanonicalZoneId;
  activeCutscene: string | null;
  activeMinigame: string | null;
  minigameScore: number;
  activeBoss: string | null;
  bossHp: number;
  questsCompleted: string[];
  onomatopoeiaCount: number;
  audio: {
    unlocked: boolean;
    muted: boolean;
    bgmTrack: string;
  };
  render: {
    drawCalls: number;
    triangles: number;
    renderer: string;
    celShaded: boolean;
    outlineCount: number;
  };
  controls: {
    mobileVisible: boolean;
    moveX: number;
    moveY: number;
  };
}

export interface GameQABridge {
  getState(): GameQASnapshot;
  renderNow(): void;
  warpTo(zoneId: string): boolean;
  triggerCutscene?(id: string): boolean;
  startMinigame?(id: string): boolean;
  startBoss?(id: string): boolean;
  grantProgress(opts: { rank?: string; xp?: number; fame?: number }): boolean;
}

declare global {
  interface Window {
    __GAME_QA__?: GameQABridge;
  }
}

export const WORLD_BOUNDS = {
  minX: -116,
  maxX: 116,
  minZ: -86,
  maxZ: 86,
} as const;

export const STORAGE_KEYS = {
  audio: 'wild-rpg:audio',
  save: 'etaverse.wild-rpg.v4',
} as const;

export interface ZoneConfig {
  id: CanonicalZoneId;
  labelKo: string;
  labelEn: string;
  warpPos: [number, number, number];
  warpYaw: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export const JONGNO_ZONES: readonly ZoneConfig[] = [
  {
    id: 'umigwan',
    labelKo: '우미관 앞',
    labelEn: 'Umigwan Theatre',
    warpPos: [-14, 0, -7.8],
    warpYaw: Math.PI,
    bounds: { minX: -36, maxX: 4, minZ: -44, maxZ: -6 },
  },
  {
    id: 'hwashin',
    labelKo: '화신백화점 광장',
    labelEn: 'Hwashin Dept. Store',
    warpPos: [25, 0, -10],
    warpYaw: Math.PI,
    bounds: { minX: 4, maxX: 54, minZ: -52, maxZ: -7 },
  },
  {
    id: 'gukbap_alley',
    labelKo: '종로 국밥 골목',
    labelEn: 'Gukbap Alley',
    warpPos: [-22, 0, 17],
    warpYaw: 0,
    bounds: { minX: -48, maxX: -4, minZ: 10, maxZ: 54 },
  },
  {
    id: 'market',
    labelKo: '종로 상권 시장',
    labelEn: 'Jongno Market',
    warpPos: [24, 0, 17],
    warpYaw: 0,
    bounds: { minX: 4, maxX: 56, minZ: 10, maxZ: 56 },
  },
  {
    id: 'danseongsa',
    labelKo: '단성사 거리',
    labelEn: 'Danseongsa Cinema',
    warpPos: [76, 0, -8.5],
    warpYaw: Math.PI,
    bounds: { minX: 54, maxX: 118, minZ: -52, maxZ: 6 },
  },
  {
    id: 'tapgol',
    labelKo: '탑골공원',
    labelEn: 'Tapgol Park',
    warpPos: [82, 0, 27],
    warpYaw: 0,
    bounds: { minX: 56, maxX: 118, minZ: 10, maxZ: 88 },
  },
  {
    id: 'jongno_street',
    labelKo: '종로 전차 대로',
    labelEn: 'Jongno Tram Boulevard',
    warpPos: [0, 0, 7.5],
    warpYaw: Math.PI,
    bounds: { minX: -120, maxX: 120, minZ: -90, maxZ: 90 },
  },
];

export const ZONE_BY_ID: Record<CanonicalZoneId, ZoneConfig> = JONGNO_ZONES.reduce(
  (acc, z) => {
    acc[z.id] = z;
    return acc;
  },
  {} as Record<CanonicalZoneId, ZoneConfig>,
);

export const FAME_TITLES: ReadonlyArray<{ minFame: number; title: string }> = [
  { minFame: 0, title: '종로 신입' },
  { minFame: 60, title: '골목 주먹' },
  { minFame: 150, title: '우미관 에이스' },
  { minFame: 300, title: '종로 사딸라 협상가' },
  { minFame: 500, title: '종로의 전설' },
];

export function resolveTitleForFame(fame: number): string {
  let chosen = FAME_TITLES[0].title;
  for (const tier of FAME_TITLES) {
    if (fame >= tier.minFame) chosen = tier.title;
  }
  return chosen;
}

export const COMIC_PALETTE = {
  ink: 0x141418,
  rimGold: 0xffc86b,
  brick: 0xc24936,
  brickWarm: 0xd45b42,
  creamPlaster: 0xf4e4c4,
  creamTrim: 0xfff3d6,
  stone: 0x9c9282,
  roof: 0x3b4854,
  roofTile: 0x344656,
  wood: 0x875130,
  woodLight: 0xb87643,
  darkGlass: 0x2a455a,
  tramGreen: 0x2c7a5b,
  tramCream: 0xf7ebd0,
  bronze: 0xc9933b,
  iron: 0x353b42,
  lampGlow: 0xffe27a,
  lanternRed: 0xe63b2e,
  crimsonBanner: 0xcf2b2b,
  goldAccent: 0xffc636,
  cobbleRoad: 0x6f6860,
  sidewalk: 0xc4b59c,
  plazaStone: 0xd4c5a9,
  foliage: 0x4b8f44,
  foliageBright: 0x69ab52,
} as const;
