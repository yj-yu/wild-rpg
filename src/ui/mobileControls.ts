import { computeJoystickVector } from '../engine/input';

export function shouldShowTouchControls(): boolean {
  if (typeof window === 'undefined') return false;
  const maxTouch = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return maxTouch > 0 || coarse || window.innerWidth <= 900;
}

export interface MobileControlCallbacks {
  onMove: (x: number, y: number) => void;
  onAttack: () => void;
  onSpecial: () => void;
  onJump: () => void;
  onInteract: () => void;
}

export class MobileTouchControls {
  readonly rootEl: HTMLDivElement;
  readonly joystickEl: HTMLDivElement;
  private readonly knobEl: HTMLDivElement;
  private readonly callbacks: MobileControlCallbacks;

  private gameplayActive = false;
  private visible = false;
  private activePointerId: number | null = null;
  private activeTouchId: number | null = null;
  private moveX = 0;
  private moveY = 0;

  constructor(parentEl: HTMLElement, callbacks: MobileControlCallbacks) {
    this.callbacks = callbacks;

    this.rootEl = document.createElement('div');
    this.rootEl.className = 'touch-controls hidden';
    this.rootEl.dataset.testid = 'touch-controls';

    this.rootEl.innerHTML = `
      <div class="touch-joystick" data-testid="touch-joystick" aria-label="이동 조이스틱">
        <div class="touch-joystick-knob"></div>
      </div>
      <div class="touch-action-cluster">
        <button type="button" class="touch-action-btn touch-btn-special" data-testid="touch-btn-special">사딸라!</button>
        <button type="button" class="touch-action-btn touch-btn-attack" data-testid="touch-btn-attack">주먹</button>
        <button type="button" class="touch-action-btn touch-btn-interact" data-testid="touch-btn-interact">대화</button>
        <button type="button" class="touch-action-btn touch-btn-jump" data-testid="touch-btn-jump">점프</button>
      </div>
    `;

    parentEl.appendChild(this.rootEl);

    this.joystickEl = this.rootEl.querySelector('[data-testid="touch-joystick"]') as HTMLDivElement;
    this.knobEl = this.rootEl.querySelector('.touch-joystick-knob') as HTMLDivElement;

    this.bindJoystickEvents();
    this.bindActionButton('[data-testid="touch-btn-attack"]', callbacks.onAttack);
    this.bindActionButton('[data-testid="touch-btn-special"]', callbacks.onSpecial);
    this.bindActionButton('[data-testid="touch-btn-jump"]', callbacks.onJump);
    this.bindActionButton('[data-testid="touch-btn-interact"]', callbacks.onInteract);

    window.addEventListener('blur', () => this.resetJoystick());
    window.addEventListener('resize', () => this.syncVisibility());
  }

  private bindActionButton(selector: string, handler: () => void): void {
    const btn = this.rootEl.querySelector(selector) as HTMLButtonElement | null;
    if (!btn) return;
    let lastTrigger = 0;
    const fire = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      if (now - lastTrigger < 80) return;
      lastTrigger = now;
      handler();
    };
    btn.addEventListener('pointerdown', fire, { passive: false });
    btn.addEventListener('touchstart', fire, { passive: false });
    btn.addEventListener('click', fire);
  }

  private updateFromClientPos(clientX: number, clientY: number): void {
    const rect = this.joystickEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = Math.max(24, rect.width * 0.4);
    const { x, y, knobX, knobY } = computeJoystickVector(clientX - cx, clientY - cy, maxRadius, 0.08);
    this.moveX = x;
    this.moveY = y;
    this.knobEl.style.transform = `translate3d(${knobX.toFixed(1)}px, ${knobY.toFixed(1)}px, 0)`;
    this.callbacks.onMove(this.moveX, this.moveY);
  }

  private bindJoystickEvents(): void {
    // Pointer events (standard modern touch + hybrid pen/mouse)
    this.joystickEl.addEventListener('pointerdown', (e: PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      this.activePointerId = e.pointerId;
      try {
        this.joystickEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if synthetic event cannot capture
      }
      this.updateFromClientPos(e.clientX, e.clientY);
    });

    this.joystickEl.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.activePointerId !== e.pointerId) return;
      e.preventDefault();
      this.updateFromClientPos(e.clientX, e.clientY);
    });

    const onPointerEnd = (e: PointerEvent) => {
      if (this.activePointerId !== e.pointerId) return;
      this.resetJoystick();
    };
    this.joystickEl.addEventListener('pointerup', onPointerEnd);
    this.joystickEl.addEventListener('pointercancel', onPointerEnd);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);

    // Raw Touch Events (guarantees Chromium CDP Input.dispatchTouchEvent works seamlessly)
    this.joystickEl.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        if (e.changedTouches.length === 0) return;
        e.preventDefault();
        const t = e.changedTouches[0];
        this.activeTouchId = t.identifier;
        this.updateFromClientPos(t.clientX, t.clientY);
      },
      { passive: false },
    );

    this.joystickEl.addEventListener(
      'touchmove',
      (e: TouchEvent) => {
        if (this.activeTouchId === null) return;
        for (let i = 0; i < e.touches.length; i++) {
          const t = e.touches[i];
          if (t.identifier === this.activeTouchId) {
            e.preventDefault();
            this.updateFromClientPos(t.clientX, t.clientY);
            break;
          }
        }
      },
      { passive: false },
    );

    const onTouchEnd = (e: TouchEvent) => {
      if (this.activeTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === this.activeTouchId) {
          this.resetJoystick();
          return;
        }
      }
      if (e.touches.length === 0) {
        this.resetJoystick();
      }
    };
    this.joystickEl.addEventListener('touchend', onTouchEnd);
    this.joystickEl.addEventListener('touchcancel', onTouchEnd);
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
  }

  resetJoystick(): void {
    this.activePointerId = null;
    this.activeTouchId = null;
    this.moveX = 0;
    this.moveY = 0;
    this.knobEl.style.transform = 'translate3d(0px, 0px, 0)';
    this.callbacks.onMove(0, 0);
  }

  setGameplayActive(active: boolean): void {
    this.gameplayActive = active;
    if (!active) {
      this.resetJoystick();
    }
    this.syncVisibility();
  }

  syncVisibility(): void {
    const shouldShow = this.gameplayActive && shouldShowTouchControls();
    this.visible = shouldShow;
    this.rootEl.classList.toggle('hidden', !shouldShow);
    if (!shouldShow) {
      this.resetJoystick();
    }
  }

  isVisible(): boolean {
    return this.visible;
  }
}
