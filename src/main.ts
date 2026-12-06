import './ui/styles.css';
import * as THREE from 'three';
import {
  ZONE_BY_ID,
  type CanonicalZoneId,
  type GameMode,
  type GameQASnapshot,
} from './config/constants';
import { AudioEngine } from './engine/audio';
import { ComicCameraController } from './engine/camera';
import { countCelShadedMeshes, countOutlineMeshes } from './engine/celMaterials';
import { InputManager } from './engine/input';
import { createGameRenderer } from './engine/renderer';
import { loadComicQuaterniusPassersby } from './entities/characterRig';
import { NpcManager } from './entities/npcManager';
import { PlayerController } from './entities/player';
import { ComicVfxSystem } from './fx/comicVfx';
import { ComicHud } from './ui/hud';
import { ComicMenus } from './ui/menus';
import { MobileTouchControls } from './ui/mobileControls';
import { JongnoWorld } from './world/jongnoZone';

class WildRpgGame {
  private readonly appEl: HTMLElement;
  private readonly rendererCtx: ReturnType<typeof createGameRenderer>;
  private readonly cameraCtrl: ComicCameraController;
  private readonly input: InputManager;
  private readonly audio: AudioEngine;
  private readonly world: JongnoWorld;
  private readonly player: PlayerController;
  private readonly npcs: NpcManager;
  private readonly vfx: ComicVfxSystem;
  private readonly hud: ComicHud;
  private readonly menus: ComicMenus;
  private readonly mobileControls: MobileTouchControls;

  private mode: GameMode = 'title';
  private ready = false;
  private elapsed = 0;
  private lastFrameMs = performance.now();
  private currentZone: CanonicalZoneId = 'jongno_street';
  private cachedOutlineCount = 0;
  private cachedCelShadedMeshCount = 0;
  private thugsHitTotal = 0;
  private cratesSmashedTotal = 0;
  private questsCompleted: string[] = [];
  private disposed = false;
  private rafId: number | null = null;
  private loopTimeoutId: number | null = null;

  constructor(appEl: HTMLElement) {
    this.appEl = appEl;

    const canvasWrap = document.createElement('div');
    canvasWrap.className = 'viewport-canvas-wrap';
    appEl.appendChild(canvasWrap);

    this.rendererCtx = createGameRenderer(canvasWrap);
    this.cameraCtrl = new ComicCameraController(
      (appEl.clientWidth || window.innerWidth) / Math.max(1, appEl.clientHeight || window.innerHeight),
    );
    this.audio = new AudioEngine();
    this.input = new InputManager();
    this.world = new JongnoWorld(this.rendererCtx.scene);
    this.player = new PlayerController(this.rendererCtx.scene);
    this.npcs = new NpcManager(this.rendererCtx.scene);
    this.vfx = new ComicVfxSystem(this.rendererCtx.scene, appEl);

    this.hud = new ComicHud(appEl, {
      onAudioToggle: () => {
        this.audio.toggleMute();
        this.syncHud();
      },
      onMenuClick: () => {
        if (this.mode === 'play') {
          this.setMode('pause');
        } else if (this.mode === 'pause') {
          this.setMode('play');
        }
      },
    });

    this.menus = new ComicMenus(appEl, {
      onStart: () => this.startGame(),
      onResume: () => this.setMode('play'),
    });

    this.mobileControls = new MobileTouchControls(appEl, {
      onMove: (x, y) => this.input.setTouchMove(x, y),
      onAttack: () => this.input.queueAttack(),
      onSpecial: () => this.input.queueSpecial(),
      onJump: () => this.input.queueJump(),
      onInteract: () => this.input.queueInteract(),
    });

    this.input.onUserGesture = () => this.audio.unlock();
    this.input.onMuteToggle = () => {
      this.audio.toggleMute();
      this.syncHud();
    };
    this.input.onMenuToggle = () => {
      if (this.menus.isDialogueOpen()) {
        this.menus.closeDialogue();
        return;
      }
      if (this.mode === 'play') this.setMode('pause');
      else if (this.mode === 'pause') this.setMode('play');
    };
    this.input.attach();

    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('pagehide', () => this.dispose());
    window.addEventListener('beforeunload', () => this.dispose());
    this.cameraCtrl.snapBehind(this.player.position, 0.08);
    this.rendererCtx.updateSunFollow(this.player.position.x, this.player.position.z);
    this.refreshRenderStyleCounts();

    // Optional async CC0 Quaternius comic-restyled passersby (never blocks boot)
    void loadComicQuaterniusPassersby(this.rendererCtx.scene).then((loaded) => {
      if (loaded > 0 && !this.disposed) {
        this.refreshRenderStyleCounts();
      }
    });

    this.installQaBridge();
    this.ready = true;
    this.renderNow();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private refreshRenderStyleCounts(): void {
    this.cachedOutlineCount = countOutlineMeshes(this.rendererCtx.scene);
    this.cachedCelShadedMeshCount = countCelShadedMeshes(this.rendererCtx.scene);
  }

  private dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.loopTimeoutId !== null) {
      clearTimeout(this.loopTimeoutId);
      this.loopTimeoutId = null;
    }
    this.audio.stop();
  }

  private startGame(): void {
    this.audio.unlock();
    this.audio.playSfx('dramaticSting');
    this.setMode('play');
    this.cameraCtrl.snapBehind(this.player.position, 0.08);
    this.vfx.spawnOnomatopoeia(
      '짜잔!',
      this.player.position.clone().add(new THREE.Vector3(0, 2.5, 0)),
      { accent: 'gold', duration: 0.95 },
    );
    this.syncHud();
  }

  private setMode(next: GameMode): void {
    this.mode = next;
    this.menus.setTitleVisible(next === 'title');
    this.menus.setMenuOpen(next === 'pause');
    this.hud.setVisible(next !== 'title');
    this.mobileControls.setGameplayActive(next === 'play');
    if (next !== 'play') {
      this.input.resetAll();
      this.mobileControls.resetJoystick();
    }
  }

  private handleResize(): void {
    const w = this.appEl.clientWidth || window.innerWidth;
    const h = this.appEl.clientHeight || window.innerHeight;
    this.rendererCtx.resize(w, h);
    this.cameraCtrl.resize(w, h);
    this.mobileControls.syncVisibility();
  }

  private getQuestBannerText(): string {
    if (this.thugsHitTotal === 0) {
      return '우미관 앞 건달을 주먹(J)이나 사딸라!(K)로 혼내주자!';
    }
    if (this.cratesSmashedTotal === 0) {
      return '길가 나무상자나 통을 부수고 종로 명성을 올려보자!';
    }
    return '종로 명소(우미관·화신·국밥골목·시장)를 누비며 주민과 대화하자!';
  }

  private handleAttack(kind: 'punch' | 'special'): void {
    const ev = kind === 'punch' ? this.player.tryPunch() : this.player.trySpecial();
    if (!ev) return;

    if (ev.kind === 'punch') {
      this.audio.playSfx(ev.comboStep === 3 ? 'heavySlam' : 'punch');
      this.cameraCtrl.addTrauma(ev.comboStep === 3 ? 0.42 : 0.24);
      this.vfx.spawnHitSparks(ev.origin, ev.comboStep === 3 ? 11 : 7);
      this.vfx.spawnOnomatopoeia(ev.word, ev.origin.clone().add(new THREE.Vector3(0, 0.7, 0)), {
        accent: ev.comboStep === 3 ? 'crimson' : 'gold',
        scale: ev.comboStep === 3 ? 1.15 : 0.95,
      });
    } else {
      // Dramatic "사딸라!" comic shockwave shout!
      this.audio.playSfx('dramaticSting');
      this.cameraCtrl.addTrauma(0.65);
      this.cameraCtrl.triggerZoomPunch(2.1);
      this.vfx.triggerHitstop(0.08);
      this.vfx.spawnShockwave(this.player.position, 0xffd23f, 6.4);
      this.vfx.spawnHitSparks(ev.origin, 14);
      this.vfx.spawnOnomatopoeia('사딸라!', ev.origin.clone().add(new THREE.Vector3(0, 1.35, 0)), {
        accent: 'gold',
        scale: 1.32,
        duration: 1.2,
      });
    }

    // Check smashable wooden crates/barrels
    const smashed = this.world.hitSmashables(ev.origin, ev.radius);
    if (smashed.length > 0) {
      this.audio.playSfx('crateSmash');
      this.vfx.triggerHitstop(0.065);
      this.cameraCtrl.addTrauma(0.45);
      for (const prop of smashed) {
        this.cratesSmashedTotal++;
        this.player.addFame(15);
        this.vfx.spawnCrateSplinters(prop.position, 10);
        this.vfx.spawnOnomatopoeia('콰앙!', prop.position.clone().add(new THREE.Vector3(0, 1.6, 0)), {
          accent: 'crimson',
          scale: 1.12,
        });
      }
      if (!this.questsCompleted.includes('smash_crate')) {
        this.questsCompleted.push('smash_crate');
      }
    }

    // Check street thugs hit reactions
    const struck = this.npcs.applyAttackHit(
      ev.origin,
      ev.radius,
      ev.kind === 'special' ? 14.5 : ev.comboStep === 3 ? 11.5 : 7.5,
      this.player.position,
    );
    if (struck.length > 0) {
      this.vfx.triggerHitstop(0.065);
      this.cameraCtrl.addTrauma(0.5);
      for (const thug of struck) {
        this.thugsHitTotal++;
        this.player.addFame(ev.kind === 'special' ? 30 : 20);
        this.vfx.spawnHitSparks(thug.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 10);
        this.vfx.spawnOnomatopoeia('으악!', thug.position.clone().add(new THREE.Vector3(0, 2.4, 0)), {
          accent: 'white',
          scale: 1.05,
        });
      }
      if (!this.questsCompleted.includes('brawl_thug')) {
        this.questsCompleted.push('brawl_thug');
      }
    }
  }

  private handleInteract(): void {
    if (this.menus.isDialogueOpen()) {
      this.audio.playSfx('uiClick');
      this.menus.advanceDialogue();
      return;
    }
    const nearNpc = this.npcs.findNearestInteractable(this.player.position, 4.8);
    if (!nearNpc) return;
    this.audio.playSfx('uiClick');
    this.mobileControls.resetJoystick();
    if (!nearNpc.talked) {
      nearNpc.talked = true;
      this.player.addFame(10);
      if (!this.questsCompleted.includes(`talk_${nearNpc.id}`)) {
        this.questsCompleted.push(`talk_${nearNpc.id}`);
      }
    }
    this.menus.openDialogue(
      nearNpc.dialogue,
      () => {
        nearNpc.rig.setExpression(nearNpc.hostile ? 'fierce' : 'neutral');
      },
      (line) => {
        nearNpc.rig.setExpression(line.expression);
      },
    );
  }

  private syncHud(): void {
    const nearNpc =
      this.mode === 'play' && !this.menus.isDialogueOpen()
        ? this.npcs.findNearestInteractable(this.player.position, 4.8)
        : null;
    this.hud.update({
      rankTitle: this.player.rankTitle,
      fame: this.player.fame,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      stamina: this.player.stamina,
      combo: this.player.combo,
      zone: this.currentZone,
      questText: this.getQuestBannerText(),
      muted: this.audio.isMuted(),
      interactLabel: nearNpc ? nearNpc.name : null,
    });
  }

  private step(dt: number): void {
    this.elapsed += dt;

    const w = this.appEl.clientWidth || window.innerWidth;
    const h = this.appEl.clientHeight || window.innerHeight;

    if (this.mode === 'title') {
      this.world.update(dt, this.elapsed, this.player.position);
      this.npcs.update(dt, this.elapsed, this.player.position, this.world.colliders);
      this.player.rig.animate({
        dt,
        time: this.elapsed,
        moveSpeed: 0,
        grounded: true,
        vy: 0,
        punchTimer: 0,
        punchComboStep: 0,
        specialTimer: 0,
        staggerTimer: 0,
      });
      this.cameraCtrl.updateTitleShowcase(dt, this.player.position);
      this.rendererCtx.updateSunFollow(this.player.position.x, this.player.position.z);
      this.vfx.update(dt, this.cameraCtrl.camera, w, h);
      return;
    }

    if (this.mode === 'pause') {
      this.vfx.update(dt, this.cameraCtrl.camera, w, h);
      return;
    }

    // Play mode
    const orbit = this.input.consumeOrbitDelta();
    if (orbit.dx !== 0 || orbit.dy !== 0) {
      this.cameraCtrl.orbit(orbit.dx, orbit.dy);
    }
    const keyYaw = this.input.getKeyboardOrbitYaw(dt);
    if (keyYaw !== 0) {
      this.cameraCtrl.yaw += keyYaw;
    }

    if (this.input.consumeInteract()) {
      this.handleInteract();
    }

    const dialogueBlocking = this.menus.isDialogueOpen();
    if (!dialogueBlocking) {
      if (this.input.consumeJump()) {
        this.player.tryJump(() => {
          this.audio.playSfx('jump');
          this.vfx.spawnDustPuff(this.player.position, 5);
        });
      }
      if (this.input.consumeAttack()) {
        this.handleAttack('punch');
      }
      if (this.input.consumeSpecial()) {
        this.handleAttack('special');
      }
    } else {
      // Clear combat queues while talking
      this.input.consumeAttack();
      this.input.consumeSpecial();
      this.input.consumeJump();
    }

    const inHitstop = this.vfx.consumeHitstop(dt);
    const simDt = inHitstop ? dt * 0.06 : dt;

    const move = dialogueBlocking ? { x: 0, y: 0 } : this.input.getMoveVector();
    this.player.update({
      dt: simDt,
      time: this.elapsed,
      moveX: move.x,
      moveY: move.y,
      sprint: this.input.isSprinting(),
      cameraYaw: this.cameraCtrl.yaw,
      colliders: this.world.colliders,
      onFootDust: (pos) => this.vfx.spawnDustPuff(pos, 4),
    });

    this.currentZone = this.world.getZoneAt(this.player.position.x, this.player.position.z);
    this.world.update(simDt, this.elapsed, this.player.position, () => {
      this.audio.playSfx('tramBell');
    });
    this.npcs.update(simDt, this.elapsed, this.player.position, this.world.colliders);
    this.cameraCtrl.updateFollow(dt, this.player.position);
    this.rendererCtx.updateSunFollow(this.player.position.x, this.player.position.z);
    this.vfx.update(dt, this.cameraCtrl.camera, w, h);
    this.syncHud();
  }

  renderNow(): void {
    this.rendererCtx.renderer.render(this.rendererCtx.scene, this.cameraCtrl.camera);
  }

  private loop(nowMs: number): void {
    if (this.disposed) return;
    this.rafId = null;
    const startMs = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.step(dt);
    this.renderNow();
    const frameDuration = performance.now() - startMs;
    if (this.rendererCtx.isSwiftShader || frameDuration > 35) {
      const delayMs = this.rendererCtx.isSwiftShader ? 90 : 50;
      this.loopTimeoutId = window.setTimeout(() => {
        this.loopTimeoutId = null;
        if (!this.disposed) {
          this.rafId = requestAnimationFrame((t) => this.loop(t));
        }
      }, delayMs);
    } else {
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  }

  private getSnapshot(): GameQASnapshot {
    const move = this.input.getMoveVector();
    const audioState = this.audio.getState();
    const renderInfo = this.rendererCtx.renderer.info.render;
    return {
      gameId: 'wild-rpg',
      ready: this.ready,
      mode: this.mode,
      player: {
        x: Number(this.player.position.x.toFixed(3)),
        y: Number(this.player.position.y.toFixed(3)),
        z: Number(this.player.position.z.toFixed(3)),
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        stamina: Number(this.player.stamina.toFixed(1)),
        rankOrTitle: this.player.rankTitle,
        xpOrFame: this.player.fame,
        combo: this.player.combo,
        invincible: this.player.invincible,
      },
      zone: this.currentZone,
      activeCutscene: null,
      activeMinigame: null,
      minigameScore: 0,
      activeBoss: null,
      bossHp: 0,
      questsCompleted: [...this.questsCompleted],
      onomatopoeiaCount: this.vfx.getActiveOnomatopoeiaCount(),
      audio: {
        unlocked: audioState.unlocked,
        muted: audioState.muted,
        bgmTrack: audioState.bgmTrack,
      },
      render: {
        drawCalls: renderInfo.calls,
        triangles: renderInfo.triangles,
        renderer: this.rendererCtx.rendererLabel,
        celShaded: this.cachedCelShadedMeshCount > 0,
        outlineCount: this.cachedOutlineCount,
      },
      controls: {
        mobileVisible: this.mobileControls.isVisible(),
        moveX: Number(move.x.toFixed(3)),
        moveY: Number(move.y.toFixed(3)),
      },
    };
  }

  private installQaBridge(): void {
    window.__GAME_QA__ = {
      getState: () => this.getSnapshot(),
      renderNow: () => this.renderNow(),
      warpTo: (zoneId: string) => {
        if (typeof zoneId !== 'string' || !Object.prototype.hasOwnProperty.call(ZONE_BY_ID, zoneId)) {
          return false;
        }
        const z = ZONE_BY_ID[zoneId as CanonicalZoneId];
        this.player.warpTo(z.warpPos[0], z.warpPos[1], z.warpPos[2], z.warpYaw);
        this.currentZone = z.id;
        this.cameraCtrl.snapBehind(this.player.position, z.warpYaw + Math.PI);
        this.syncHud();
        this.renderNow();
        return true;
      },
      grantProgress: (opts) => {
        if (!opts || typeof opts !== 'object') return false;
        const hasFame = opts.fame !== undefined;
        const hasXp = opts.xp !== undefined;
        const rawDelta = hasFame ? opts.fame : hasXp ? opts.xp : 0;
        if (typeof rawDelta !== 'number' || !Number.isFinite(rawDelta)) {
          return false;
        }
        if (opts.rank !== undefined && typeof opts.rank !== 'string') {
          return false;
        }
        this.player.addFame(rawDelta, opts.rank);
        this.syncHud();
        return true;
      },
    };
  }
}

const appRoot = document.getElementById('app');
if (appRoot) {
  new WildRpgGame(appRoot);
}
