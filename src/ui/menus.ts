import type { DialogueLine } from '../entities/npcManager';

export class ComicMenus {
  readonly titleEl: HTMLDivElement;
  readonly startBtn: HTMLButtonElement;
  readonly dialogueEl: HTMLDivElement;
  readonly menuModalEl: HTMLDivElement;

  private readonly speakerEl: HTMLSpanElement;
  private readonly textEl: HTMLParagraphElement;
  private readonly nextBtn: HTMLButtonElement;
  private dialogueQueue: DialogueLine[] = [];
  private dialogueIndex = 0;
  private onDialogueEnd?: () => void;
  private onDialogueLine?: (line: DialogueLine) => void;

  constructor(
    parentEl: HTMLElement,
    callbacks: {
      onStart: () => void;
      onResume: () => void;
    },
  ) {
    // 1. Bold 1938 Retro-Poster Title Screen
    this.titleEl = document.createElement('div');
    this.titleEl.className = 'title-screen';
    this.titleEl.dataset.testid = 'title-screen';
    this.titleEl.innerHTML = `
      <div class="title-top-badge">★ 1938 종로 코믹 액션 오픈존 RPG ★</div>
      <div class="title-center-card">
        <div class="title-kicker">UMIGWAN · HWASHIN · TRAM 381 · 사딸라!</div>
        <h1 class="title-logo">야인시대 RPG<br/>종로의 전설</h1>
        <p class="title-subtitle">우미관 주먹 난투 · 종로 국밥 골목 · 전설의 사딸라!</p>
        <div class="title-tags">
          <span class="title-tag">셀셰이딩 만화 3D</span>
          <span class="title-tag">볼드 잉크 외곽선</span>
          <span class="title-tag">코믹 사딸라 액션</span>
        </div>
        <button type="button" class="btn-start" data-testid="btn-start">게임 시작! (PLAY)</button>
      </div>
      <div class="title-footer">PC: WASD 이동 · J 주먹 · K 사딸라! · E 대화 &nbsp;|&nbsp; 모바일: 가상 조이스틱 & 액션 버튼 지원</div>
    `;
    parentEl.appendChild(this.titleEl);

    this.startBtn = this.titleEl.querySelector('[data-testid="btn-start"]') as HTMLButtonElement;
    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onStart();
    });

    // 2. NPC Comic Dialogue Box
    this.dialogueEl = document.createElement('div');
    this.dialogueEl.className = 'dialogue-overlay hidden';
    this.dialogueEl.innerHTML = `
      <div class="dialogue-header">
        <span class="dialogue-speaker">우미관 문지기</span>
      </div>
      <p class="dialogue-text"></p>
      <div class="dialogue-footer">
        <button type="button" class="comic-btn secondary btn-dlg-close">닫기</button>
        <button type="button" class="comic-btn btn-dlg-next">다음 ▶</button>
      </div>
    `;
    parentEl.appendChild(this.dialogueEl);

    this.speakerEl = this.dialogueEl.querySelector('.dialogue-speaker') as HTMLSpanElement;
    this.textEl = this.dialogueEl.querySelector('.dialogue-text') as HTMLParagraphElement;
    this.nextBtn = this.dialogueEl.querySelector('.btn-dlg-next') as HTMLButtonElement;
    const closeDlgBtn = this.dialogueEl.querySelector('.btn-dlg-close') as HTMLButtonElement;

    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.advanceDialogue();
    });
    closeDlgBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeDialogue();
    });

    // 3. Help / Controls Menu Modal
    this.menuModalEl = document.createElement('div');
    this.menuModalEl.className = 'menu-modal hidden';
    this.menuModalEl.innerHTML = `
      <div class="menu-card">
        <h2>야인시대 RPG — 조작법 안내</h2>
        <ul class="menu-list">
          <li><strong>이동:</strong> WASD / 방향키 (모바일 좌측 조이스틱)</li>
          <li><strong>달리기 / 점프:</strong> Shift / Space</li>
          <li><strong>주먹 3연타 콤보:</strong> J 또는 화면 클릭 (나무상자 파괴 & 건달 응징!)</li>
          <li><strong>사딸라! 필살 외침:</strong> K 또는 우클릭 (충격파 넉백 + 줌 연출)</li>
          <li><strong>NPC 대화:</strong> 근처에서 E 또는 대화 버튼</li>
          <li><strong>카메라 회전:</strong> 마우스 드래그 또는 Q / R</li>
          <li><strong>오디오 음소거:</strong> M 또는 우측 상단 음향 버튼</li>
        </ul>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="comic-btn btn-menu-resume">계속 플레이</button>
        </div>
      </div>
    `;
    parentEl.appendChild(this.menuModalEl);
    this.menuModalEl.querySelector('.btn-menu-resume')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setMenuOpen(false);
      callbacks.onResume();
    });

    // 4. Hidden M2/M3 Contract Placeholder Hooks (inactive until Day 2/3)
    const placeholders = document.createElement('div');
    placeholders.className = 'overlay-placeholder hidden';
    placeholders.innerHTML = `
      <div data-testid="cutscene-overlay" class="hidden">
        <div data-testid="cutscene-caption"></div>
        <button type="button" data-testid="btn-cutscene-next">다음</button>
        <button type="button" data-testid="btn-cutscene-skip">건너뛰기</button>
      </div>
      <div data-testid="minigame-overlay" class="hidden">
        <div data-testid="minigame-score">0</div>
        <div data-testid="minigame-timer">0</div>
        <button type="button" data-testid="btn-minigame-exit">나가기</button>
      </div>
    `;
    parentEl.appendChild(placeholders);
  }

  setTitleVisible(visible: boolean): void {
    this.titleEl.classList.toggle('hidden', !visible);
  }

  setMenuOpen(open: boolean): void {
    this.menuModalEl.classList.toggle('hidden', !open);
  }

  isMenuOpen(): boolean {
    return !this.menuModalEl.classList.contains('hidden');
  }

  openDialogue(
    lines: DialogueLine[],
    onEnd?: () => void,
    onLineChange?: (line: DialogueLine) => void,
  ): void {
    if (lines.length === 0) return;
    this.dialogueQueue = lines;
    this.dialogueIndex = 0;
    this.onDialogueEnd = onEnd;
    this.onDialogueLine = onLineChange;
    this.renderDialogueLine();
    this.dialogueEl.classList.remove('hidden');
  }

  private renderDialogueLine(): void {
    const line = this.dialogueQueue[this.dialogueIndex];
    if (!line) return;
    this.speakerEl.textContent = line.speaker;
    this.textEl.textContent = line.text;
    this.nextBtn.textContent =
      this.dialogueIndex >= this.dialogueQueue.length - 1 ? '확인 ✓' : '다음 ▶';
    this.onDialogueLine?.(line);
  }

  advanceDialogue(): void {
    if (!this.isDialogueOpen()) return;
    if (this.dialogueIndex < this.dialogueQueue.length - 1) {
      this.dialogueIndex++;
      this.renderDialogueLine();
    } else {
      this.closeDialogue();
    }
  }

  closeDialogue(): void {
    if (!this.isDialogueOpen()) return;
    this.dialogueEl.classList.add('hidden');
    this.dialogueQueue = [];
    this.onDialogueEnd?.();
    this.onDialogueEnd = undefined;
    this.onDialogueLine = undefined;
  }

  isDialogueOpen(): boolean {
    return !this.dialogueEl.classList.contains('hidden');
  }
}
