export interface MoveVector {
  x: number;
  y: number;
}

/**
 * Pure helper to clamp and normalize a 2D move input vector with deadzone.
 */
export function normalizeMoveVector(rawX: number, rawY: number, deadzone = 0.08): MoveVector {
  const len = Math.hypot(rawX, rawY);
  if (!Number.isFinite(len) || len < deadzone) {
    return { x: 0, y: 0 };
  }
  if (len > 1) {
    return { x: rawX / len, y: rawY / len };
  }
  return { x: rawX, y: rawY };
}

/**
 * Computes virtual joystick normalized vector from touch offset & max radius.
 */
export function computeJoystickVector(
  dx: number,
  dy: number,
  maxRadius: number,
  deadzone = 0.1,
): { x: number; y: number; knobX: number; knobY: number } {
  const r = Math.max(1, maxRadius);
  const dist = Math.hypot(dx, dy);
  const clampedDist = Math.min(dist, r);
  const angle = Math.atan2(dy, dx);
  const knobX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
  const knobY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;
  const norm = clampedDist / r;
  if (norm < deadzone) {
    return { x: 0, y: 0, knobX, knobY };
  }
  const scaled = (norm - deadzone) / (1 - deadzone);
  return {
    x: Math.cos(angle) * Math.min(1, scaled),
    y: Math.sin(angle) * Math.min(1, scaled),
    knobX,
    knobY,
  };
}

export class InputManager {
  private readonly keysDown = new Set<string>();
  private touchMove: MoveVector = { x: 0, y: 0 };
  private attackQueued = false;
  private specialQueued = false;
  private jumpQueued = false;
  private interactQueued = false;
  private orbitDeltaX = 0;
  private orbitDeltaY = 0;
  private dragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private dragMoved = false;

  onMuteToggle?: () => void;
  onMenuToggle?: () => void;
  onUserGesture?: () => void;

  private readonly onKeyDown = (e: KeyboardEvent) => {
    this.onUserGesture?.();
    if (e.repeat && (e.code === 'KeyJ' || e.code === 'KeyK' || e.code === 'KeyE' || e.code === 'Space' || e.code === 'KeyM' || e.code === 'Escape')) {
      return;
    }
    this.keysDown.add(e.code);

    if (e.code === 'KeyJ') this.attackQueued = true;
    if (e.code === 'KeyK') this.specialQueued = true;
    if (e.code === 'Space') {
      e.preventDefault();
      this.jumpQueued = true;
    }
    if (e.code === 'KeyE') this.interactQueued = true;
    if (e.code === 'KeyM') this.onMuteToggle?.();
    if (e.code === 'Escape') this.onMenuToggle?.();
  };

  private readonly onKeyUp = (e: KeyboardEvent) => {
    this.keysDown.delete(e.code);
  };

  private readonly onBlur = () => {
    this.resetAll();
  };

  private readonly onMouseDown = (e: MouseEvent) => {
    this.onUserGesture?.();
    const target = e.target as HTMLElement | null;
    if (!target || target.tagName !== 'CANVAS') return;
    if (e.button === 0) {
      this.dragging = true;
      this.dragMoved = false;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    } else if (e.button === 2) {
      this.specialQueued = true;
    }
  };

  private readonly onMouseMove = (e: MouseEvent) => {
    if (!this.dragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    if (Math.hypot(dx, dy) > 2) {
      this.dragMoved = true;
    }
    this.orbitDeltaX += dx;
    this.orbitDeltaY += dy;
  };

  private readonly onMouseUp = (e: MouseEvent) => {
    if (e.button === 0 && this.dragging) {
      this.dragging = false;
      if (!this.dragMoved) {
        const target = e.target as HTMLElement | null;
        if (target && target.tagName === 'CANVAS') {
          this.attackQueued = true;
        }
      }
    }
  };

  private readonly onContextMenu = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target.tagName === 'CANVAS') {
      e.preventDefault();
    }
  };

  attach(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('contextmenu', this.onContextMenu);
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('contextmenu', this.onContextMenu);
  }

  setTouchMove(x: number, y: number): void {
    this.touchMove = normalizeMoveVector(x, y, 0.04);
  }

  queueAttack(): void {
    this.onUserGesture?.();
    this.attackQueued = true;
  }

  queueSpecial(): void {
    this.onUserGesture?.();
    this.specialQueued = true;
  }

  queueJump(): void {
    this.onUserGesture?.();
    this.jumpQueued = true;
  }

  queueInteract(): void {
    this.onUserGesture?.();
    this.interactQueued = true;
  }

  resetAll(): void {
    this.keysDown.clear();
    this.touchMove = { x: 0, y: 0 };
    this.dragging = false;
    this.attackQueued = false;
    this.specialQueued = false;
    this.jumpQueued = false;
    this.interactQueued = false;
    this.orbitDeltaX = 0;
    this.orbitDeltaY = 0;
  }

  getMoveVector(): MoveVector {
    let kx = 0;
    let ky = 0;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) kx -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) kx += 1;
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) ky -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) ky += 1;

    if (kx !== 0 || ky !== 0) {
      return normalizeMoveVector(kx, ky, 0.01);
    }
    return this.touchMove;
  }

  isSprinting(): boolean {
    return this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight');
  }

  getKeyboardOrbitYaw(dt: number): number {
    let dir = 0;
    if (this.keysDown.has('KeyQ')) dir -= 1;
    if (this.keysDown.has('KeyR')) dir += 1;
    return dir * dt * 2.1;
  }

  consumeOrbitDelta(): { dx: number; dy: number } {
    const dx = this.orbitDeltaX;
    const dy = this.orbitDeltaY;
    this.orbitDeltaX = 0;
    this.orbitDeltaY = 0;
    return { dx, dy };
  }

  consumeAttack(): boolean {
    const v = this.attackQueued;
    this.attackQueued = false;
    return v;
  }

  consumeSpecial(): boolean {
    const v = this.specialQueued;
    this.specialQueued = false;
    return v;
  }

  consumeJump(): boolean {
    const v = this.jumpQueued;
    this.jumpQueued = false;
    return v;
  }

  consumeInteract(): boolean {
    const v = this.interactQueued;
    this.interactQueued = false;
    return v;
  }
}
