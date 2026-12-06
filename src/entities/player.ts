import * as THREE from 'three';
import { resolveTitleForFame } from '../config/constants';
import type { AABBCollider } from '../world/jongnoZone';
import { resolveCollision } from '../world/jongnoZone';
import { createComicCharacterRig, type ComicCharacterRig, type FaceExpression } from './characterRig';

export interface AttackEvent {
  kind: 'punch' | 'special';
  comboStep: number;
  origin: THREE.Vector3;
  forward: THREE.Vector3;
  radius: number;
  word: string;
}

export class PlayerController {
  readonly rig: ComicCharacterRig;
  readonly position = new THREE.Vector3(0, 0, 7.5);
  yaw = Math.PI; // Facing north (-Z) right toward Umigwan, Tram 381 & Hwashin!
  vy = 0;
  grounded = true;
  readonly radius = 0.58;

  hp = 100;
  maxHp = 100;
  stamina = 100;
  fame = 0;
  rankTitle = resolveTitleForFame(0);
  combo = 0;
  invincible = false;

  private comboResetTimer = 0;
  private punchTimer = 0;
  private punchCooldown = 0;
  private specialTimer = 0;
  private specialCooldown = 0;
  private expressionTimer = 0;
  private moveSpeed = 0;
  private dustCooldown = 0;

  constructor(scene: THREE.Scene) {
    this.rig = createComicCharacterRig({
      coatColor: 0x263242, // Classic 1938 dark navy-charcoal durumagi long coat
      shirtColor: 0xfff4df,
      pantsColor: 0x1e242e,
      scarfColor: 0xd93829, // Iconic vibrant crimson comic hero scarf!
      hatType: 'fedora',
      hatColor: 0x3b2c25,
      scale: 1.08,
    });
    this.rig.root.position.copy(this.position);
    this.rig.root.rotation.y = this.yaw;
    scene.add(this.rig.root);
  }

  setTempExpression(expr: FaceExpression, duration = 0.9): void {
    this.rig.setExpression(expr);
    this.expressionTimer = Math.max(this.expressionTimer, duration);
  }

  addFame(delta: number, overrideRank?: string): void {
    if (!Number.isFinite(delta)) return;
    this.fame = Math.max(0, Math.round(this.fame + delta));
    this.rankTitle =
      typeof overrideRank === 'string' && overrideRank.trim().length > 0
        ? overrideRank
        : resolveTitleForFame(this.fame);
  }

  warpTo(x: number, y: number, z: number, yaw = Math.PI): void {
    this.position.set(x, y, z);
    this.yaw = yaw;
    this.vy = 0;
    this.grounded = true;
    this.rig.root.position.copy(this.position);
    this.rig.root.rotation.y = this.yaw;
  }

  getForwardVector(): THREE.Vector3 {
    return new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
  }

  tryJump(onJump?: () => void): boolean {
    if (!this.grounded) return false;
    this.vy = 8.6;
    this.grounded = false;
    this.setTempExpression('fierce', 0.35);
    onJump?.();
    return true;
  }

  tryPunch(): AttackEvent | null {
    if (this.punchCooldown > 0 || this.specialTimer > 0) return null;
    this.combo = (this.combo % 3) + 1;
    this.comboResetTimer = 1.6;
    this.punchTimer = 0.26;
    this.punchCooldown = 0.22;
    this.stamina = Math.max(0, this.stamina - 6);
    this.setTempExpression('fierce', 0.55);

    const forward = this.getForwardVector();
    // Crisp forward lunge impulse on punch
    this.position.x += forward.x * 0.42;
    this.position.z += forward.z * 0.42;

    const words = ['퍽!', '빡!', '콰앙!'];
    return {
      kind: 'punch',
      comboStep: this.combo,
      origin: this.position.clone().addScaledVector(forward, 1.35).add(new THREE.Vector3(0, 1.2, 0)),
      forward,
      radius: this.combo === 3 ? 2.4 : 1.95,
      word: words[this.combo - 1] ?? '퍽!',
    };
  }

  trySpecial(): AttackEvent | null {
    if (this.specialCooldown > 0) return null;
    this.specialTimer = 0.48;
    this.specialCooldown = 1.1;
    this.combo = Math.min(99, this.combo + 1);
    this.comboResetTimer = 2.4;
    this.stamina = Math.max(0, this.stamina - 22);
    this.setTempExpression('smug_4dollar', 1.25);

    return {
      kind: 'special',
      comboStep: 4,
      origin: this.position.clone().add(new THREE.Vector3(0, 1.35, 0)),
      forward: this.getForwardVector(),
      radius: 5.8,
      word: '사딸라!',
    };
  }

  update(params: {
    dt: number;
    time: number;
    moveX: number;
    moveY: number;
    sprint: boolean;
    cameraYaw: number;
    colliders: readonly AABBCollider[];
    onFootDust?: (pos: THREE.Vector3) => void;
  }): void {
    const { dt, time, moveX, moveY, sprint, cameraYaw, colliders, onFootDust } = params;

    this.punchTimer = Math.max(0, this.punchTimer - dt);
    this.punchCooldown = Math.max(0, this.punchCooldown - dt);
    this.specialTimer = Math.max(0, this.specialTimer - dt);
    this.specialCooldown = Math.max(0, this.specialCooldown - dt);
    this.dustCooldown = Math.max(0, this.dustCooldown - dt);

    if (this.comboResetTimer > 0) {
      this.comboResetTimer = Math.max(0, this.comboResetTimer - dt);
      if (this.comboResetTimer === 0) this.combo = 0;
    }

    if (this.expressionTimer > 0) {
      this.expressionTimer = Math.max(0, this.expressionTimer - dt);
      if (this.expressionTimer === 0) {
        this.rig.setExpression('neutral');
      }
    }

    // Stamina recovery
    const regenRate = sprint && Math.hypot(moveX, moveY) > 0.1 ? -14 : 22;
    this.stamina = THREE.MathUtils.clamp(this.stamina + regenRate * dt, 0, 100);

    // Camera-relative movement: moveY = -1 (W/Up) moves forward away from camera
    const inputMag = Math.min(1, Math.hypot(moveX, moveY));
    if (inputMag > 0.02) {
      const canSprint = sprint && this.stamina > 2;
      const baseSpeed = canSprint ? 11.4 : 7.4;
      const speed = baseSpeed * inputMag;

      const forwardX = -Math.sin(cameraYaw);
      const forwardZ = -Math.cos(cameraYaw);
      const rightX = Math.cos(cameraYaw);
      const rightZ = -Math.sin(cameraYaw);

      const dirX = rightX * moveX + forwardX * -moveY;
      const dirZ = rightZ * moveX + forwardZ * -moveY;
      const dirLen = Math.hypot(dirX, dirZ) || 1;
      const nx = dirX / dirLen;
      const nz = dirZ / dirLen;

      this.position.x += nx * speed * dt;
      this.position.z += nz * speed * dt;
      this.moveSpeed = speed;

      // Smoothly rotate character toward movement direction
      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 14);

      if (this.grounded && canSprint && this.dustCooldown <= 0) {
        onFootDust?.(this.position);
        this.dustCooldown = 0.24;
      }
    } else {
      this.moveSpeed = 0;
    }

    // Vertical jump gravity
    if (!this.grounded || this.vy !== 0) {
      this.vy -= 22 * dt;
      this.position.y += this.vy * dt;
      if (this.position.y <= 0) {
        this.position.y = 0;
        this.vy = 0;
        if (!this.grounded) {
          this.grounded = true;
          onFootDust?.(this.position);
        }
      }
    }

    // Resolve world AABB collisions
    const resolved = resolveCollision(this.position.x, this.position.z, this.radius, colliders);
    this.position.x = resolved.x;
    this.position.z = resolved.z;

    this.rig.root.position.copy(this.position);
    this.rig.root.rotation.y = this.yaw;
    this.rig.animate({
      dt,
      time,
      moveSpeed: this.moveSpeed,
      grounded: this.grounded,
      vy: this.vy,
      punchTimer: this.punchTimer,
      punchComboStep: this.combo,
      specialTimer: this.specialTimer,
      staggerTimer: 0,
    });
  }
}
