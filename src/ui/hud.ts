import { ZONE_BY_ID, type CanonicalZoneId } from '../config/constants';

export interface HudUpdateData {
  rankTitle: string;
  fame: number;
  hp: number;
  maxHp: number;
  stamina: number;
  combo: number;
  zone: CanonicalZoneId;
  questText: string;
  muted: boolean;
  interactLabel: string | null;
}

export class ComicHud {
  readonly rootEl: HTMLDivElement;
  private readonly rankEl: HTMLSpanElement;
  private readonly fameEl: HTMLSpanElement;
  private readonly hpFill: HTMLDivElement;
  private readonly staFill: HTMLDivElement;
  private readonly comboEl: HTMLDivElement;
  private readonly zoneEl: HTMLDivElement;
  private readonly questEl: HTMLDivElement;
  private readonly audioBtn: HTMLButtonElement;
  private readonly menuBtn: HTMLButtonElement;
  private readonly interactPromptEl: HTMLDivElement;

  constructor(
    parentEl: HTMLElement,
    callbacks: {
      onAudioToggle: () => void;
      onMenuClick: () => void;
    },
  ) {
    this.rootEl = document.createElement('div');
    this.rootEl.className = 'hud-root hidden';
    this.rootEl.dataset.testid = 'hud-root';

    this.rootEl.innerHTML = `
      <div class="hud-top-row">
        <div class="hud-card hud-player-card">
          <div class="hud-rank-row">
            <span class="hud-rank-badge" data-testid="hud-rank">종로 신입</span>
            <span class="hud-fame-pill">명성 0</span>
          </div>
          <div class="hud-bars" data-testid="hud-hp">
            <div class="bar-row">
              <span class="bar-label">체력</span>
              <div class="bar-track"><div class="bar-fill bar-fill-hp" style="width:100%"></div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">기력</span>
              <div class="bar-track"><div class="bar-fill bar-fill-sta" style="width:100%"></div></div>
            </div>
          </div>
          <div class="hud-combo-badge hidden">0 HIT!</div>
        </div>

        <div class="hud-center-stack">
          <div class="hud-zone-sign">종로 전차 대로</div>
          <div class="hud-quest-banner" data-testid="hud-quest">우미관 앞 건달을 혼내고 종로 상권을 둘러보자!</div>
        </div>

        <div class="hud-actions-right">
          <button type="button" class="hud-icon-btn" data-testid="btn-audio-toggle" aria-label="오디오 음소거 전환">🔊 음향</button>
          <button type="button" class="hud-icon-btn" data-testid="btn-menu" aria-label="조작법 및 메뉴">☰ 메뉴</button>
        </div>
      </div>

      <div class="hud-bottom-center">
        <div class="interact-prompt hidden">[E] 대화하기</div>
        <div class="desktop-controls-bar">
          WASD/방향키 이동 · Shift 달리기 · Space 점프 · J/클릭 주먹 콤보 · K/우클릭 사딸라! · E 대화 · M 음소거
        </div>
      </div>
    `;

    parentEl.appendChild(this.rootEl);

    this.rankEl = this.rootEl.querySelector('[data-testid="hud-rank"]') as HTMLSpanElement;
    this.fameEl = this.rootEl.querySelector('.hud-fame-pill') as HTMLSpanElement;
    this.hpFill = this.rootEl.querySelector('.bar-fill-hp') as HTMLDivElement;
    this.staFill = this.rootEl.querySelector('.bar-fill-sta') as HTMLDivElement;
    this.comboEl = this.rootEl.querySelector('.hud-combo-badge') as HTMLDivElement;
    this.zoneEl = this.rootEl.querySelector('.hud-zone-sign') as HTMLDivElement;
    this.questEl = this.rootEl.querySelector('[data-testid="hud-quest"]') as HTMLDivElement;
    this.audioBtn = this.rootEl.querySelector('[data-testid="btn-audio-toggle"]') as HTMLButtonElement;
    this.menuBtn = this.rootEl.querySelector('[data-testid="btn-menu"]') as HTMLButtonElement;
    this.interactPromptEl = this.rootEl.querySelector('.interact-prompt') as HTMLDivElement;

    this.audioBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onAudioToggle();
    });
    this.menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onMenuClick();
    });
  }

  setVisible(visible: boolean): void {
    this.rootEl.classList.toggle('hidden', !visible);
  }

  private lastRenderKey = '';

  update(data: HudUpdateData): void {
    const hpPct = Math.max(0, Math.min(100, (data.hp / Math.max(1, data.maxHp)) * 100)).toFixed(0);
    const staPct = Math.max(0, Math.min(100, data.stamina)).toFixed(0);
    const key = `${data.rankTitle}|${data.fame}|${hpPct}|${staPct}|${data.combo}|${data.zone}|${data.questText}|${data.muted}|${data.interactLabel ?? ''}`;
    if (key === this.lastRenderKey) return;
    this.lastRenderKey = key;

    this.rankEl.textContent = data.rankTitle;
    this.fameEl.textContent = `명성 ${data.fame}`;
    this.hpFill.style.width = `${hpPct}%`;
    this.staFill.style.width = `${staPct}%`;

    if (data.combo >= 2) {
      this.comboEl.textContent = `${data.combo} COMBO!`;
      this.comboEl.classList.remove('hidden');
    } else {
      this.comboEl.classList.add('hidden');
    }

    const zoneInfo = ZONE_BY_ID[data.zone];
    this.zoneEl.textContent = zoneInfo ? `📍 ${zoneInfo.labelKo}` : '📍 종로';
    this.questEl.textContent = data.questText;

    this.audioBtn.classList.toggle('muted', data.muted);
    this.audioBtn.textContent = data.muted ? '🔇 꺼짐' : '🔊 음향';

    if (data.interactLabel) {
      this.interactPromptEl.textContent = `[E] ${data.interactLabel}와 대화`;
      this.interactPromptEl.classList.remove('hidden');
    } else {
      this.interactPromptEl.classList.add('hidden');
    }
  }
}
