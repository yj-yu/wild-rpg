import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { resolveTitleForFame } from '../../src/config/constants';
import { ComicCameraController } from '../../src/engine/camera';
import { computeJoystickVector, normalizeMoveVector } from '../../src/engine/input';
import { PlayerController } from '../../src/entities/player';

describe('input normalization, joystick deadzone, camera & progression', () => {
  it('normalizes diagonal movement vectors to unit length and suppresses deadzone jitter', () => {
    expect(normalizeMoveVector(0.02, -0.03, 0.08)).toEqual({ x: 0, y: 0 });
    const diag = normalizeMoveVector(1, 1);
    expect(Math.hypot(diag.x, diag.y)).toBeCloseTo(1, 5);
    expect(diag.x).toBeCloseTo(Math.SQRT1_2, 5);
  });

  it('clamps virtual joystick travel to maxRadius and returns exact zero on release', () => {
    const rest = computeJoystickVector(0, 0, 50, 0.1);
    expect(rest).toEqual({ x: 0, y: 0, knobX: 0, knobY: 0 });

    const farRight = computeJoystickVector(180, 0, 50, 0.1);
    expect(farRight.x).toBeCloseTo(1, 4);
    expect(farRight.y).toBeCloseTo(0, 4);
    expect(farRight.knobX).toBeCloseTo(50, 4);
    expect(farRight.knobY).toBeCloseTo(0, 4);

    const midUp = computeJoystickVector(0, -30, 50, 0.1);
    expect(midUp.y).toBeLessThan(0);
    expect(Math.abs(midUp.y)).toBeLessThan(1);
    expect(midUp.knobY).toBeCloseTo(-30, 4);
  });

  it('advances Jongno fame titles smoothly across thresholds', () => {
    expect(resolveTitleForFame(0)).toBe('종로 신입');
    expect(resolveTitleForFame(75)).toBe('골목 주먹');
    expect(resolveTitleForFame(180)).toBe('우미관 에이스');
    expect(resolveTitleForFame(320)).toBe('종로 사딸라 협상가');
    expect(resolveTitleForFame(600)).toBe('종로의 전설');
  });

  it('guards PlayerController.addFame against NaN and Infinity without corrupting fame or rankTitle', () => {
    const fakePlayer = {
      fame: 80,
      rankTitle: resolveTitleForFame(80),
    } as PlayerController;

    PlayerController.prototype.addFame.call(fakePlayer, Number.NaN);
    expect(fakePlayer.fame).toBe(80);
    expect(fakePlayer.rankTitle).toBe('골목 주먹');

    PlayerController.prototype.addFame.call(fakePlayer, Number.POSITIVE_INFINITY);
    expect(fakePlayer.fame).toBe(80);
    expect(fakePlayer.rankTitle).toBe('골목 주먹');

    PlayerController.prototype.addFame.call(fakePlayer, Number.NEGATIVE_INFINITY);
    expect(fakePlayer.fame).toBe(80);
    expect(fakePlayer.rankTitle).toBe('골목 주먹');

    PlayerController.prototype.addFame.call(fakePlayer, 100);
    expect(fakePlayer.fame).toBe(180);
    expect(fakePlayer.rankTitle).toBe('우미관 에이스');
  });

  it('orients ComicCameraController.snapBehind along camera forward (-sin(yaw), -cos(yaw))', () => {
    const ctrl = new ComicCameraController(16 / 9);
    const target = new THREE.Vector3(10, 0, 20);
    const forward = new THREE.Vector3();

    // yaw = 0 -> camera sits south (+Z) of target and looks north (-Z)
    ctrl.snapBehind(target, 0);
    expect(ctrl.camera.position.z).toBeGreaterThan(target.z);
    ctrl.camera.getWorldDirection(forward);
    expect(forward.z).toBeLessThan(-0.7);

    // yaw = Math.PI -> camera sits north (-Z) of target and looks south (+Z)
    ctrl.snapBehind(target, Math.PI);
    expect(ctrl.camera.position.z).toBeLessThan(target.z);
    ctrl.camera.getWorldDirection(forward);
    expect(forward.z).toBeGreaterThan(0.7);
  });
});

