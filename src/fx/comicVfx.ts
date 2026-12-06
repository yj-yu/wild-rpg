import * as THREE from 'three';
import { createToonMaterial } from '../engine/celMaterials';

export interface OnomatopoeiaItem {
  id: number;
  el: HTMLDivElement;
  worldPos: THREE.Vector3;
  age: number;
  duration: number;
  tiltDeg: number;
  riseSpeed: number;
  scale: number;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  age: number;
  duration: number;
  gravity: number;
  shrink: boolean;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  age: number;
  duration: number;
  maxScale: number;
}

export class ComicVfxSystem {
  readonly layerEl: HTMLDivElement;
  private readonly scene: THREE.Scene;
  private readonly callouts: OnomatopoeiaItem[] = [];
  private readonly particles: Particle3D[] = [];
  private readonly rings: ShockwaveRing[] = [];
  private hitstopRemaining = 0;
  private nextId = 1;

  private readonly sparkGeo = new THREE.OctahedronGeometry(0.16, 0);
  private readonly splinterGeo = new THREE.BoxGeometry(0.32, 0.1, 0.12);
  private readonly dustGeo = new THREE.SphereGeometry(0.22, 7, 6);
  private readonly ringGeo = new THREE.RingGeometry(0.55, 1.0, 24);

  private readonly sparkMatGold = createToonMaterial({ color: 0xffd23f, emissive: 0xff9f1c, emissiveIntensity: 0.7 });
  private readonly sparkMatRed = createToonMaterial({ color: 0xff493b, emissive: 0xd9261c, emissiveIntensity: 0.65 });
  private readonly splinterMat = createToonMaterial({ color: 0xb67742 });
  private readonly dustMat = createToonMaterial({ color: 0xf4e8d2, transparent: true, opacity: 0.85 });

  constructor(scene: THREE.Scene, parentEl: HTMLElement) {
    this.scene = scene;
    this.ringGeo.rotateX(-Math.PI / 2);

    this.layerEl = document.createElement('div');
    this.layerEl.className = 'onomatopoeia-layer';
    this.layerEl.dataset.testid = 'onomatopoeia-layer';
    parentEl.appendChild(this.layerEl);
  }

  triggerHitstop(seconds: number): void {
    this.hitstopRemaining = Math.max(this.hitstopRemaining, seconds);
  }

  isInHitstop(): boolean {
    return this.hitstopRemaining > 0;
  }

  consumeHitstop(dt: number): boolean {
    if (this.hitstopRemaining > 0) {
      this.hitstopRemaining = Math.max(0, this.hitstopRemaining - dt);
      return true;
    }
    return false;
  }

  getActiveOnomatopoeiaCount(): number {
    return this.callouts.length;
  }

  spawnOnomatopoeia(
    text: string,
    worldPos: THREE.Vector3,
    options: {
      accent?: 'gold' | 'crimson' | 'cyan' | 'white';
      scale?: number;
      duration?: number;
    } = {},
  ): void {
    const accent = options.accent ?? 'gold';
    const scale = options.scale ?? 1.0;
    const duration = options.duration ?? 0.95;

    const palette: Record<string, { fill: string; burst: string }> = {
      gold: { fill: '#ffe14d', burst: '#ff6a1a' },
      crimson: { fill: '#ff5247', burst: '#ffd23f' },
      cyan: { fill: '#5ef2ff', burst: '#ff493b' },
      white: { fill: '#ffffff', burst: '#ff3b30' },
    };
    const colors = palette[accent] ?? palette.gold;
    const tiltDeg = (Math.random() - 0.5) * 20;

    const el = document.createElement('div');
    el.className = 'comic-callout';
    el.dataset.word = text;
    el.style.setProperty('--callout-scale', scale.toFixed(2));
    el.style.setProperty('--callout-tilt', `${tiltDeg.toFixed(1)}deg`);
    el.innerHTML = `
      <svg class="comic-burst-svg" viewBox="0 0 180 110" aria-hidden="true">
        <polygon
          points="90,4 111,26 149,10 142,41 176,55 142,71 153,100 112,86 90,106 69,85 28,99 40,70 5,55 39,40 31,11 71,27"
          fill="${colors.burst}"
          stroke="#141418"
          stroke-width="6"
          stroke-linejoin="round"
        />
      </svg>
      <span class="comic-callout-text" style="color:${colors.fill}">${text}</span>
    `;
    this.layerEl.appendChild(el);

    this.callouts.push({
      id: this.nextId++,
      el,
      worldPos: worldPos.clone(),
      age: 0,
      duration,
      tiltDeg,
      riseSpeed: 1.45,
      scale,
    });
  }

  spawnHitSparks(origin: THREE.Vector3, count = 8): void {
    for (let i = 0; i < count; i++) {
      const mat = i % 2 === 0 ? this.sparkMatGold : this.sparkMatRed;
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.copy(origin);
      mesh.userData.skipComicRestyle = true;
      this.scene.add(mesh);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 3.2 + Math.random() * 4.5;
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 2.2 + Math.random() * 3.2, Math.sin(angle) * speed),
        rotVel: new THREE.Vector3(9, 12, 8),
        age: 0,
        duration: 0.36 + Math.random() * 0.16,
        gravity: 11,
        shrink: true,
      });
    }
  }

  spawnCrateSplinters(origin: THREE.Vector3, count = 10): void {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.splinterGeo, this.splinterMat);
      mesh.position.copy(origin).add(new THREE.Vector3(0, 0.5, 0));
      mesh.castShadow = true;
      mesh.userData.skipComicRestyle = true;
      this.scene.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 4.4;
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 3.8 + Math.random() * 3.8, Math.sin(angle) * speed),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
        ),
        age: 0,
        duration: 0.65 + Math.random() * 0.25,
        gravity: 15,
        shrink: true,
      });
    }
  }

  spawnDustPuff(origin: THREE.Vector3, count = 5): void {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.dustGeo, this.dustMat);
      mesh.position.set(
        origin.x + (Math.random() - 0.5) * 0.5,
        origin.y + 0.2,
        origin.z + (Math.random() - 0.5) * 0.5,
      );
      mesh.userData.skipComicRestyle = true;
      this.scene.add(mesh);
      const a = (i / count) * Math.PI * 2;
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(a) * 1.4, 0.9 + Math.random() * 0.8, Math.sin(a) * 1.4),
        rotVel: new THREE.Vector3(0, 2, 0),
        age: 0,
        duration: 0.42,
        gravity: 1.5,
        shrink: true,
      });
    }
  }

  spawnShockwave(origin: THREE.Vector3, color = 0xffd23f, maxScale = 6.2): void {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.position.set(origin.x, origin.y + 0.14, origin.z);
    mesh.scale.setScalar(0.5);
    mesh.userData.skipComicRestyle = true;
    this.scene.add(mesh);
    this.rings.push({ mesh, age: 0, duration: 0.42, maxScale });
  }

  update(dt: number, camera: THREE.PerspectiveCamera, width: number, height: number): void {
    // Update 3D-projected comic onomatopoeia
    const proj = new THREE.Vector3();
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      if (c.age >= c.duration) {
        c.el.remove();
        this.callouts.splice(i, 1);
        continue;
      }
      c.worldPos.y += c.riseSpeed * dt;
      proj.copy(c.worldPos).project(camera);

      // Clamp gracefully into viewport even if impact was slightly close to camera
      const sx = THREE.MathUtils.clamp((proj.x * 0.5 + 0.5) * width, 70, Math.max(70, width - 70));
      const sy = THREE.MathUtils.clamp((-proj.y * 0.5 + 0.5) * height, 75, Math.max(75, height - 90));
      const progress = c.age / c.duration;
      const pop = progress < 0.18 ? 0.4 + (progress / 0.18) * 0.85 : progress < 0.32 ? 1.25 - ((progress - 0.18) / 0.14) * 0.25 : 1.0;
      const opacity = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;

      const finalScale = pop * c.scale;
      c.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${c.tiltDeg.toFixed(1)}deg) scale(${finalScale.toFixed(3)})`;
      c.el.style.opacity = opacity.toFixed(3);
    }

    // Update 3D cel-shaded particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.duration) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.mesh.position.y < 0.12) {
        p.mesh.position.y = 0.12;
        p.vel.y = Math.abs(p.vel.y) * 0.35;
        p.vel.x *= 0.75;
        p.vel.z *= 0.75;
      }
      p.mesh.rotation.x += p.rotVel.x * dt;
      p.mesh.rotation.y += p.rotVel.y * dt;
      p.mesh.rotation.z += p.rotVel.z * dt;
      if (p.shrink) {
        const s = Math.max(0.05, 1 - p.age / p.duration);
        p.mesh.scale.setScalar(s);
      }
    }

    // Update shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.age += dt;
      if (r.age >= r.duration) {
        this.scene.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const t = r.age / r.duration;
      const easeOut = 1 - Math.pow(1 - t, 3);
      r.mesh.scale.setScalar(0.5 + easeOut * r.maxScale);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.92 * (1 - t));
    }
  }
}
