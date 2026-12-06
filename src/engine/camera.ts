import * as THREE from 'three';

export class ComicCameraController {
  readonly camera: THREE.PerspectiveCamera;
  yaw = 0.08;
  pitch = 0.34;
  distance = 9.4;

  private trauma = 0;
  private zoomPunch = 0;
  private shakeTime = 0;
  private titleAngle = -0.22;
  private readonly currentPos = new THREE.Vector3(0, 6, 16);
  private readonly currentLook = new THREE.Vector3(0, 1.8, 0);

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(52, Math.max(0.2, aspect), 0.25, 420);
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }

  addTrauma(amount: number): void {
    this.trauma = Math.min(1, this.trauma + Math.max(0, amount));
  }

  triggerZoomPunch(strength = 1.8): void {
    this.zoomPunch = Math.max(this.zoomPunch, strength);
  }

  orbit(deltaX: number, deltaY: number): void {
    this.yaw -= deltaX * 0.0055;
    this.pitch = THREE.MathUtils.clamp(this.pitch + deltaY * 0.0042, 0.14, 0.85);
  }

  snapBehind(target: THREE.Vector3, yaw?: number): void {
    if (yaw !== undefined) this.yaw = yaw;
    const dist = this.distance;
    const horiz = Math.cos(this.pitch) * dist;
    this.currentPos.set(
      target.x + Math.sin(this.yaw) * horiz,
      target.y + 1.85 + Math.sin(this.pitch) * dist,
      target.z + Math.cos(this.yaw) * horiz,
    );
    const forwardX = -Math.sin(this.yaw);
    const forwardZ = -Math.cos(this.yaw);
    this.currentLook.set(
      target.x + forwardX * 2.4,
      target.y + 1.85,
      target.z + forwardZ * 2.4,
    );
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }

  updateTitleShowcase(dt: number, focus: THREE.Vector3): void {
    this.titleAngle += dt * 0.13;
    const sway = Math.sin(this.titleAngle) * 0.36;
    const radius = 15.5;
    // Frame player + Umigwan (north-left) + Hwashin (north-right) + Tram 381 right in the golden-hour opening shot
    const desiredPos = new THREE.Vector3(
      focus.x + Math.sin(sway) * radius,
      focus.y + 5.6 + Math.sin(this.titleAngle * 0.7) * 0.45,
      focus.z + Math.cos(sway) * radius,
    );
    const desiredLook = new THREE.Vector3(focus.x + 1.5, focus.y + 3.4, focus.z - 16);
    const lerp = 1 - Math.exp(-dt * 4.5);
    this.currentPos.lerp(desiredPos, lerp);
    this.currentLook.lerp(desiredLook, lerp);
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
    this.camera.fov = 52;
    this.camera.updateProjectionMatrix();
  }

  updateFollow(dt: number, target: THREE.Vector3, snap = false): void {
    this.shakeTime += dt;
    this.trauma = Math.max(0, this.trauma - dt * 2.1);
    this.zoomPunch = Math.max(0, this.zoomPunch - dt * 6.5);

    const activeDist = Math.max(4.8, this.distance - this.zoomPunch * 1.45);
    const horiz = Math.cos(this.pitch) * activeDist;
    const desiredPos = new THREE.Vector3(
      target.x + Math.sin(this.yaw) * horiz,
      target.y + 1.85 + Math.sin(this.pitch) * activeDist,
      target.z + Math.cos(this.yaw) * horiz,
    );

    // Look slightly ahead of player into Jongno street so buildings & landmarks shine
    const forwardX = -Math.sin(this.yaw);
    const forwardZ = -Math.cos(this.yaw);
    const desiredLook = new THREE.Vector3(
      target.x + forwardX * 2.4,
      target.y + 1.85,
      target.z + forwardZ * 2.4,
    );

    const smooth = snap ? 1 : 1 - Math.exp(-dt * 11);
    this.currentPos.lerp(desiredPos, smooth);
    this.currentLook.lerp(desiredLook, smooth);

    const shake = this.trauma * this.trauma;
    const ox = shake * 0.48 * Math.sin(this.shakeTime * 53.0);
    const oy = shake * 0.36 * Math.cos(this.shakeTime * 67.0);
    const roll = shake * 0.065 * Math.sin(this.shakeTime * 41.0);

    this.camera.position.set(
      this.currentPos.x + ox,
      Math.max(1.2, this.currentPos.y + oy),
      this.currentPos.z,
    );
    this.camera.lookAt(this.currentLook);
    if (Math.abs(roll) > 0.0005) {
      this.camera.rotateZ(roll);
    }

    const targetFov = 52 - this.zoomPunch * 3.8;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  resize(width: number, height: number): void {
    this.camera.aspect = Math.max(0.2, width / Math.max(1, height));
    this.camera.updateProjectionMatrix();
  }
}
