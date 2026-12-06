// Pure open-zone 1vMany brawl helpers built cleanly on gameplay/fight-state.mjs — F17.
import { AI_STYLES } from './fight-state.mjs';

export const COMBO_RANKS = Object.freeze([
  Object.freeze({ min: 25, grade: '전설', ko: '종로의 전설', en: 'LEGEND', color: '#ffd97a' }),
  Object.freeze({ min: 15, grade: 'S', ko: '천하무적', en: 'SUPREME', color: '#f3be5c' }),
  Object.freeze({ min: 10, grade: 'A', ko: '우미관 에이스', en: 'ACE', color: '#e56b52' }),
  Object.freeze({ min: 6, grade: 'B', ko: '종로 주먹', en: 'BRAWLER', color: '#d48d53' }),
  Object.freeze({ min: 3, grade: 'C', ko: '골목 기세', en: 'RISING', color: '#89b796' }),
  Object.freeze({ min: 1, grade: 'D', ko: '첫 주먹', en: 'WARMUP', color: '#cfc3ae' }),
]);

export function computeComboRank(combo) {
  if (typeof combo !== 'number' || !Number.isFinite(combo) || combo <= 0) return null;
  const n = Math.floor(combo);
  for (const r of COMBO_RANKS) {
    if (n >= r.min) return r;
  }
  return null;
}

export function resolveNextLightStep(prevStep, chainTimer) {
  const active = Number.isFinite(chainTimer) && chainTimer > 0;
  if (!active || !Number.isFinite(prevStep) || prevStep <= 0 || prevStep >= 3) {
    return 1;
  }
  return Math.trunc(prevStep) + 1;
}

export const BRAWL_THUG_TEMPLATES = Object.freeze([
  Object.freeze({
    id: 'brawl-thug-0',
    nameKo: '종로 건달 두목',
    nameEn: 'Jongno Boss Ruffian',
    style: 'pressure',
    jacket: AI_STYLES.pressure.jacket,
    hp: 78,
    stamina: 85,
    power: 2,
    hat: 'fedora',
    offset: Object.freeze([5.6, -0.4]),
  }),
  Object.freeze({
    id: 'brawl-thug-1',
    nameKo: '우미관 골목꾼',
    nameEn: 'Umigwan Alley Tough',
    style: 'counter',
    jacket: AI_STYLES.counter.jacket,
    hp: 68,
    stamina: 85,
    power: 2,
    hat: 'newsboy',
    offset: Object.freeze([7.4, 1.3]),
  }),
  Object.freeze({
    id: 'brawl-thug-2',
    nameKo: '종로 날쌘돌이',
    nameEn: 'Jongno Quickstep',
    style: 'footwork',
    jacket: AI_STYLES.footwork.jacket,
    hp: 64,
    stamina: 85,
    power: 2,
    hat: 'headband',
    offset: Object.freeze([8.5, -1.6]),
  }),
  Object.freeze({
    id: 'brawl-thug-3',
    nameKo: '시장 힘꾼',
    nameEn: 'Market Bruiser',
    style: 'pressure',
    jacket: '#6a533a',
    hp: 74,
    stamina: 85,
    power: 2,
    hat: 'newsboy',
    offset: Object.freeze([10.0, 0.4]),
  }),
]);
