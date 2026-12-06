// 우미관·종로 1대다 주먹 난투 (Open-Zone 1vMany Street Brawl) — F17.
// Built cleanly on gameplay/fight-state.mjs + gameplay/brawl-state.mjs + runtime/wild-slapstick.mjs.
// Yields 100% cleanly to legacy K.wildFight, K.wildInteriors, K.wildCutscene, and K.wildRickshaw.

import {
  ACTIONS,
  fighter,
  start,
  tick,
  phase,
  strike,
  input,
  consumeBuffer,
  setGuardIntent,
  inAttackArc,
  AI_STYLES,
  aiDecision,
  aiAdvance,
} from './gameplay/fight-state.mjs';
import {
  COMBO_RANKS,
  computeComboRank,
  resolveNextLightStep,
  BRAWL_THUG_TEMPLATES,
} from './gameplay/brawl-state.mjs';
import {
  HITSTOP_MS,
  createSlapstickBody,
  launchBody,
  stepSlapstickBody,
  resolveDominoCollisions,
} from './wild-slapstick.mjs';

export { COMBO_RANKS, computeComboRank, resolveNextLightStep, BRAWL_THUG_TEMPLATES };

export function installWildBrawl(K) {
  const T = K.T;
  const P = K.player;
  const L = window.I18N?.L || ((ko) => ko);
  const placement = K.D?.wildPlacement || {};
  const umigwanAnchor = placement.umigwan ? [placement.umigwan[0], placement.umigwan[1] - 18.5] : [0, -18.5];

  const brawlGroup = new T.Group();
  brawlGroup.name = 'wild-brawl-squad';
  K.scene.add(brawlGroup);

  const playerF = fighter(120, 100, 3);
  let lightStep = 0;
  let lightChainTimer = 0;
  let guardHeld = false;
  let dodgeEvadeTimer = 0;
  let attackAnimTimer = 0;
  let engaged = false;
  let respawnTimer = 0;
  let waveCleared = false;
  let elapsed = 0;
  let lastComboShown = 0;

  // Sleek right-side combo rank & spirit meter plaque (zero overlap with minimap/controls)
  const comboHud = document.createElement('aside');
  comboHud.id = 'wild-combo-hud';
  comboHud.hidden = true;
  comboHud.innerHTML = `
    <div class="wild-combo-top">
      <div class="wild-combo-grade" id="wild-combo-grade">D</div>
      <div class="wild-combo-meta">
        <div class="wild-combo-hits" id="wild-combo-hits">0 HIT</div>
        <div class="wild-combo-label" id="wild-combo-label">${L('종로 난투', 'STREET BRAWL')}</div>
      </div>
    </div>
    <div class="wild-combo-decay-track"><div class="wild-combo-decay-fill" id="wild-combo-decay"></div></div>
    <div class="wild-combo-spirit-row">
      <span>${L('기백', 'SPIRIT')}</span>
      <strong id="wild-combo-spirit-val">0%</strong>
    </div>
    <div class="wild-combo-spirit-track"><div class="wild-combo-spirit-fill" id="wild-combo-spirit-fill"></div></div>
    <div class="wild-combo-tip" id="wild-combo-tip">[J] 연타 · [K] 어퍼 · [G] 가드</div>
  `;
  const hudRoot = document.getElementById('hud');
  if (hudRoot) hudRoot.append(comboHud);

  const elGrade = document.getElementById('wild-combo-grade');
  const elHits = document.getElementById('wild-combo-hits');
  const elLabel = document.getElementById('wild-combo-label');
  const elDecay = document.getElementById('wild-combo-decay');
  const elSpiritVal = document.getElementById('wild-combo-spirit-val');
  const elSpiritFill = document.getElementById('wild-combo-spirit-fill');
  const elTip = document.getElementById('wild-combo-tip');

  function isSafeSpot(x, z) {
    if (P.blocked(x, z)) return false;
    if (K.vehicles?.occupiedAt?.(x, z)) return false;
    const duhan = placement.npc?.duhan;
    if (duhan && Math.hypot(x - duhan[0], z - duhan[1]) < 4.5) return false;
    return true;
  }

  function findFreeAround(tx, tz) {
    if (isSafeSpot(tx, tz)) return [tx, tz];
    for (let r = 1.2; r <= 12; r += 1.2) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const x = tx + Math.cos(a) * r;
        const z = tz + Math.sin(a) * r;
        if (isSafeSpot(x, z)) return [x, z];
      }
    }
    return [tx, tz];
  }

  const thugs = BRAWL_THUG_TEMPLATES.map((tpl, idx) => {
    const [sx, sz] = findFreeAround(umigwanAnchor[0] + tpl.offset[0], umigwanAnchor[1] + tpl.offset[1]);
    const mesh = K.makeStudent(tpl.jacket);
    mesh.name = tpl.id;
    mesh.userData.wildNpc = tpl.id;
    mesh.userData.wildAvatarRoot = true;
    if (mesh.userData.bag) mesh.userData.bag.visible = false;
    mesh.position.set(sx, K.hAt(sx, sz), sz);
    mesh.rotation.y = Math.PI * 0.5 + idx * 0.35;
    brawlGroup.add(mesh);

    const body = createSlapstickBody(tpl.id, sx, sz);
    const f = fighter(tpl.hp, tpl.stamina, tpl.power);
    return {
      idx,
      tpl,
      mesh,
      body,
      f,
      spawn: [sx, sz],
      wait: 0.75 + idx * 0.25,
      turn: 0,
      attackYaw: mesh.rotation.y,
      defeated: false,
    };
  });

  function respawnWave() {
    engaged = false;
    waveCleared = false;
    respawnTimer = 0;
    for (const th of thugs) {
      const [sx, sz] = th.spawn;
      th.f = fighter(th.tpl.hp, th.tpl.stamina, th.tpl.power);
      th.body = createSlapstickBody(th.tpl.id, sx, sz);
      th.defeated = false;
      th.wait = 0.7 + th.idx * 0.22;
      th.turn = 0;
      th.mesh.visible = true;
      th.mesh.position.set(sx, K.hAt(sx, sz), sz);
      th.mesh.rotation.set(0, Math.PI * 0.5 + th.idx * 0.35, 0);
    }
  }

  function isBrawlPaused() {
    return (
      !!K.wildHud?.titleVisible ||
      !!K.wildFight?.active ||
      !!K.wildInteriors?.active ||
      !!K.wildCutscene?.active ||
      !!K.wildRickshaw?.active ||
      !!document.querySelector('dialog[open]')
    );
  }

  function faceNearestThug() {
    let best = null;
    let bestD = 7.5;
    for (const th of thugs) {
      if (th.f.hp <= 0) continue;
      const d = Math.hypot(th.body.x - P.pos.x, th.body.z - P.pos.z);
      if (d < bestD) {
        bestD = d;
        best = th;
      }
    }
    if (best) {
      const yaw = Math.atan2(best.body.x - P.pos.x, best.body.z - P.pos.z);
      P.yaw = yaw;
      if (P.mesh) P.mesh.rotation.y = yaw;
    }
    return best;
  }

  function applyPlayerAttackPose(kind) {
    const r = P.mesh?.userData;
    if (!r?.armL || !r?.armR) return;
    if (kind === 'light') {
      const left = lightStep % 2 === 1;
      (left ? r.armL : r.armR).rotation.x = 1.45;
      if (r.torso) r.torso.rotation.y = left ? 0.28 : -0.32;
    } else if (kind === 'heavy' || kind === 'special') {
      r.armR.rotation.x = 1.65;
      r.armL.rotation.x = kind === 'special' ? 1.55 : -0.45;
      if (r.torso) r.torso.rotation.y = -0.52;
    }
  }

  function checkWaveCleared() {
    if (engaged && !waveCleared && thugs.every((t) => t.f.hp <= 0)) {
      waveCleared = true;
      respawnTimer = 10.0;
      K.wildSave?.addProgress?.({ fame: 50, xp: 35 });
      K.wildSave?.recordQuest?.('umigwan_brawl_clear');
      K.wildSave?.recordBrawlWin?.(playerF.combo);
      K.toast?.(L('우미관 패거리 평정! +50 명성', 'Umigwan Brawl Cleared! +50 Fame'));
      K.wildSlapstick?.spawnImpactCallout?.('종로 평정!', {
        tier: 'special',
        xPct: 50,
        yPct: 28,
        color: '#ffd97a',
        duration: 1100,
      });
      return true;
    }
    return false;
  }

  function executeCleave(moveType, isSpecialAoE, comboStep) {
    const slap = K.wildSlapstick;
    const range = isSpecialAoE ? 4.4 : moveType === 'heavy' ? 3.2 : 2.9;
    const halfAngle = isSpecialAoE ? Math.PI : Math.PI * 0.52;
    let hits = 0;

    // Never hit exterior street thugs while inside an interior venue (42m+ above) or when brawl squad is hidden
    if (!K.wildInteriors?.active && brawlGroup.visible) {
      for (const th of thugs) {
        if (th.f.hp <= 0) continue;
        const dx = th.body.x - P.pos.x;
        const dz = th.body.z - P.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > range) continue;
        if (!isSpecialAoE && !inAttackArc(P.yaw, dx, dz, halfAngle)) continue;

      // Use gameplay/fight-state.mjs strike() per target cleanly
      playerF.hit = false;
      const prevMove = playerF.move;
      const prevT = playerF.t;
      const spec = ACTIONS[moveType] || ACTIONS.jab;
      playerF.move = moveType;
      playerF.t = spec.windup + 0.01;
      const effectiveDist = Math.min(dist, spec.range - 0.05);
      const outcome = strike(playerF, th.f, effectiveDist, true);
      playerF.move = prevMove;
      playerF.t = prevT;

      if (outcome === 'hit' || outcome === 'block' || outcome === 'break') {
        hits += 1;
        engaged = true;
        // Extend open-zone combo window & allow climbing D->C->B->A->S->전설 beyond 8!
        playerF.combo = Math.max(playerF.combo, lastComboShown + 1);
        lastComboShown = playerF.combo;
        playerF.comboTime = 3.8;
        th.body.jitterTimer = 0.09;

        const dirX = dist > 0.05 ? dx / dist : Math.sin(P.yaw);
        const dirZ = dist > 0.05 ? dz / dist : Math.cos(P.yaw);
        if (isSpecialAoE) {
          launchBody(th.body, { dirX, dirZ, horizSpeed: 10.5, upSpeed: 8.8, spin: 10.5, knockdownSec: 1.5 });
        } else if (moveType === 'heavy') {
          launchBody(th.body, { dirX, dirZ, horizSpeed: 5.8, upSpeed: 9.0, spin: 9.2, knockdownSec: 1.35 });
        } else if (comboStep === 3) {
          launchBody(th.body, { dirX, dirZ, horizSpeed: 8.6, upSpeed: 5.0, spin: 8.0, knockdownSec: 1.25 });
        } else {
          // Punchy stagger hop on jab1/jab2
          launchBody(th.body, { dirX, dirZ, horizSpeed: 3.1, upSpeed: 2.2, spin: 3.2, knockdownSec: 0.42 });
        }

        if (th.f.hp <= 0) {
          th.defeated = true;
          playerF.meter = Math.min(100, playerF.meter + 20);
        }

        const worldPos = { x: th.body.x, y: K.hAt(th.body.x, th.body.z) + th.body.airY, z: th.body.z };
        if (isSpecialAoE) {
          slap?.spawnImpactCallout?.(hits === 1 ? '우미관 회오리!' : '사딸라!', { worldPos, tier: 'special', color: '#ffd97a' });
        } else if (moveType === 'heavy') {
          slap?.spawnImpactCallout?.('콰앙!', { worldPos, tier: 'heavy', color: '#f3be5c' });
        } else if (comboStep === 3) {
          slap?.spawnImpactCallout?.('우미관 펀치!', { worldPos, tier: 'heavy', color: '#f5d280' });
        } else {
          slap?.spawnImpactCallout?.(comboStep === 2 ? '빡!' : '퍽!', { worldPos, tier: 'light' });
        }
      }
      }
    }

    if (hits > 0) {
      if (isSpecialAoE) {
        slap?.addHitstop?.(HITSTOP_MS.special);
        slap?.addTrauma?.(0.85);
        slap?.sfx?.play?.('specialRoar');
      } else if (moveType === 'heavy') {
        slap?.addHitstop?.(HITSTOP_MS.heavy);
        slap?.addTrauma?.(0.55);
        slap?.sfx?.play?.('launchBoing');
      } else if (comboStep === 3) {
        slap?.addHitstop?.(HITSTOP_MS.combo3);
        slap?.addTrauma?.(0.45);
        slap?.sfx?.play?.('punchHeavy');
      } else {
        slap?.addHitstop?.(comboStep === 2 ? HITSTOP_MS.combo2 : HITSTOP_MS.light);
        slap?.addTrauma?.(0.24);
        slap?.sfx?.play?.('punchLight');
      }
    } else {
      // Responsive shadow-boxing / open-street strike feedback (works everywhere including indoors/plaza)
      const worldPos = {
        x: P.pos.x + Math.sin(P.yaw) * 1.4,
        y: P.pos.y,
        z: P.pos.z + Math.cos(P.yaw) * 1.4,
      };
      if (isSpecialAoE) {
        slap?.addTrauma?.(0.45);
        slap?.sfx?.play?.('specialRoar');
        slap?.spawnImpactCallout?.('사딸라!', { worldPos, tier: 'special', color: '#ffd97a' });
      } else if (moveType === 'heavy') {
        slap?.addTrauma?.(0.28);
        slap?.sfx?.play?.('launchBoing');
        slap?.spawnImpactCallout?.('콰앙!', { worldPos, tier: 'heavy', color: '#f3be5c' });
      } else {
        slap?.addTrauma?.(0.14);
        slap?.sfx?.play?.('punchLight');
        slap?.spawnImpactCallout?.(comboStep === 3 ? '우미관 펀치!' : '퍽!', { worldPos, tier: 'light' });
      }
    }

    // Check squad wipe -> fame reward + toast
    checkWaveCleared();
    return hits;
  }

  function attack(kind = 'light') {
    if (K.wildHud?.titleVisible || K.wildCutscene?.active || document.querySelector('dialog[open]')) {
      return false;
    }
    if (K.wildFight?.active) {
      return K.wildFight.action(kind === 'light' ? 'jab' : kind === 'special' ? 'special' : 'heavy');
    }

    const nearest = !K.wildInteriors?.active ? faceNearestThug() : null;
    if (nearest && Math.hypot(nearest.body.x - P.pos.x, nearest.body.z - P.pos.z) < 9.0) {
      engaged = true;
    }

    if (kind === 'light') {
      lightStep = resolveNextLightStep(lightStep, lightChainTimer);
      lightChainTimer = 0.72;
      attackAnimTimer = 0.26;
      playerF.stamina = Math.max(20, playerF.stamina);
      start(playerF, 'jab') || input(playerF, 'jab');
      applyPlayerAttackPose('light');
      executeCleave('jab', false, lightStep);
      return true;
    }

    if (kind === 'heavy' || kind === 'special') {
      const useSpecial = playerF.meter >= 100 || kind === 'special';
      if (useSpecial && playerF.meter >= 100) {
        playerF.meter = 0;
        attackAnimTimer = 0.44;
        applyPlayerAttackPose('special');
        executeCleave('special', true, 3);
        return true;
      }
      attackAnimTimer = 0.34;
      playerF.stamina = Math.max(24, playerF.stamina);
      start(playerF, 'heavy') || input(playerF, 'heavy');
      applyPlayerAttackPose('heavy');
      executeCleave('heavy', false, 3);
      return true;
    }
    return false;
  }

  function triggerDodge() {
    if (isBrawlPaused()) return false;
    dodgeEvadeTimer = 0.26;
    if (P.cityJump) P.cityJump();
    return true;
  }

  function setGuard(held) {
    guardHeld = !!held;
    setGuardIntent(playerF, guardHeld);
  }

  // Wrap K.combat cleanly, preserving legacy runtime/fight.mjs behavior 100%
  const prevCombat = K.combat;
  K.combat = {
    get down() {
      return !!prevCombat?.down;
    },
    get recovering() {
      return !!prevCombat?.recovering;
    },
    get reacting() {
      return !!prevCombat?.reacting || attackAnimTimer > 0;
    },
    punch() {
      if (K.wildFight?.active) return prevCombat?.punch?.();
      return attack('light');
    },
  };

  // Desktop combat shortcuts (KeyJ light combo, KeyK heavy/special, KeyG guard, Space evade window)
  window.addEventListener('keydown', (e) => {
    if (e.target?.matches?.('input, textarea, select, [contenteditable=true]')) return;
    if (K.wildHud?.titleVisible || K.wildHud?.menuOpen || K.wildCutscene?.active || document.querySelector('dialog[open]')) return;
    if (K.wildFight?.active) return;
    if (e.code === 'KeyJ' && !e.repeat) {
      attack('light');
    } else if (e.code === 'KeyK' && !e.repeat) {
      attack('heavy');
    } else if (e.code === 'KeyG' && !e.repeat) {
      setGuard(true);
    } else if (e.code === 'Space' && !e.repeat) {
      dodgeEvadeTimer = 0.26;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyG') setGuard(false);
  });
  window.addEventListener('blur', () => setGuard(false));

  function syncComboHud() {
    const show = !isBrawlPaused() && (playerF.combo > 0 || engaged);
    comboHud.hidden = !show;
    if (!show) return;

    const rank = computeComboRank(playerF.combo);
    elGrade.textContent = rank ? rank.grade : '—';
    elGrade.style.color = rank ? rank.color : '#cfc3ae';
    elGrade.style.borderColor = rank ? rank.color : 'rgba(212, 168, 83, 0.35)';
    elHits.textContent = `${playerF.combo} HIT`;
    elLabel.textContent = rank ? L(rank.ko, rank.en) : L('우미관 난투', 'UMIGWAN BRAWL');
    const decayPct = Math.max(0, Math.min(100, (playerF.comboTime / 3.8) * 100));
    elDecay.style.width = `${decayPct.toFixed(0)}%`;
    const meterPct = Math.max(0, Math.min(100, Math.round(playerF.meter)));
    elSpiritVal.textContent = `${meterPct}%`;
    elSpiritFill.style.width = `${meterPct}%`;
    elSpiritFill.classList.toggle('is-full', meterPct >= 100);
    elTip.textContent =
      meterPct >= 100
        ? L('[K] 우미관 회오리 어퍼 발동!', '[K] TORNADO UPPER READY!')
        : L('[J] 3연타 · [K] 어퍼 · [G] 저스트가드', '[J] 3-Hit · [K] Upper · [G] Guard');
  }

  function stepBrawl(dt) {
    const paused = isBrawlPaused();
    brawlGroup.visible = !K.wildFight?.active && !K.wildInteriors?.active;
    if (paused) {
      syncComboHud();
      return;
    }

    const safeDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : 0;
    const simDt = K.wildSlapstick ? K.wildSlapstick.consumeSimDt(safeDt) : safeDt;
    if (simDt <= 0) {
      // Micro-jitter hitstopped targets for crisp tactile feel
      for (const th of thugs) {
        if (th.body.jitterTimer > 0 && th.f.hp > 0) {
          th.mesh.position.x = th.body.x + (Math.random() - 0.5) * 0.06;
        }
      }
      return;
    }

    elapsed += simDt;
    lightChainTimer = Math.max(0, lightChainTimer - simDt);
    dodgeEvadeTimer = Math.max(0, dodgeEvadeTimer - simDt);
    attackAnimTimer = Math.max(0, attackAnimTimer - simDt);
    tick(playerF, simDt);
    consumeBuffer(playerF);
    if (playerF.combo === 0) lastComboShown = 0;

    // Gentle passive recovery outside heavy action so player HP stays healthy during free-roam
    if (!engaged && playerF.hp < playerF.maxHP) {
      playerF.hp = Math.min(playerF.maxHP, playerF.hp + simDt * 6);
    }

    if (waveCleared) {
      respawnTimer = Math.max(0, respawnTimer - simDt);
      if (respawnTimer <= 0) respawnWave();
      syncComboHud();
      return;
    }

    // Disengage cleanly if player leaves Umigwan plaza
    const plazaDist = Math.hypot(P.pos.x - umigwanAnchor[0], P.pos.z - umigwanAnchor[1]);
    if (engaged && plazaDist > 26) {
      engaged = false;
    }

    // Step slapstick physics & domino bowling across thugs
    const slap = K.wildSlapstick;
    for (const th of thugs) {
      const evs = stepSlapstickBody(th.body, simDt, (x, z) => P.blocked(x, z), th.f.hp > 0);
      for (const ev of evs) {
        if (ev.type === 'wall_bounce') {
          slap?.sfx?.play?.('wallCrash');
          slap?.addTrauma?.(0.28);
          slap?.spawnImpactCallout?.('콰앙!', {
            worldPos: { x: ev.x, y: K.hAt(ev.x, ev.z) + 0.5, z: ev.z },
            tier: 'heavy',
          });
        }
      }
    }

    const domEvents = resolveDominoCollisions(
      thugs.filter((t) => t.f.hp > 0 || t.body.state === 'airborne').map((t) => t.body),
      1.1,
    );
    for (const dev of domEvents) {
      const targetThug = thugs.find((t) => t.tpl.id === dev.targetId);
      if (targetThug && targetThug.f.hp > 0) {
        targetThug.f.hp = Math.max(0, targetThug.f.hp - 8);
        playerF.combo += 1;
        lastComboShown = playerF.combo;
        playerF.comboTime = 3.8;
        playerF.meter = Math.min(100, playerF.meter + 10);
        if (targetThug.f.hp <= 0) {
          targetThug.defeated = true;
          playerF.meter = Math.min(100, playerF.meter + 20);
        }
      }
      slap?.sfx?.play?.('launchBoing');
      slap?.spawnImpactCallout?.('어이쿠!', {
        worldPos: { x: dev.x, y: K.hAt(dev.x, dev.z) + 0.8, z: dev.z },
        tier: 'domino',
        color: '#f3d080',
      });
    }
    if (domEvents.length > 0) {
      checkWaveCleared();
    }

    // Step thug AI & sync 3D transforms
    let anyThugAttacking = false;
    for (const th of thugs) {
      const alive = th.f.hp > 0;
      const b = th.body;
      const groundY = K.hAt(b.x, b.z);
      th.mesh.position.set(b.x, groundY + b.airY, b.z);

      if (!alive) {
        th.mesh.rotation.x = b.state === 'airborne' ? b.rotX : -1.48;
        th.mesh.rotation.z = b.rotZ;
        continue;
      }

      if (b.state !== 'standing') {
        th.mesh.rotation.x = b.rotX;
        th.mesh.rotation.z = b.rotZ;
        continue;
      }

      th.mesh.rotation.x = 0;
      th.mesh.rotation.z = 0;
      tick(th.f, simDt);

      const dx = P.pos.x - b.x;
      const dz = P.pos.z - b.z;
      const d = Math.hypot(dx, dz);

      if (!engaged) {
        // Peaceful idle stance until the player initiates combat (KeyJ/KeyK/touch-btn-attack/special)
        if (K.humanGait) K.humanGait(th.mesh, elapsed * 2.2 + th.idx, false, false, 0);
        continue;
      }

      const yaw = Math.atan2(dx, dz);
      th.mesh.rotation.y = yaw;
      const styleCfg = AI_STYLES[th.tpl.style] || AI_STYLES.pressure;
      const adv = aiAdvance(th.f, d, th.tpl.style);
      let walking = false;
      if (adv !== 0 && d > 0.01 && d < 22) {
        const speed = styleCfg.speed * 0.92 * adv;
        const nx = b.x + (dx / d) * simDt * speed;
        const nz = b.z + (dz / d) * simDt * speed;
        const clear = !P.blocked(nx, nz) && thugs.every((o) => o === th || o.f.hp <= 0 || Math.hypot(o.body.x - nx, o.body.z - nz) > 0.9);
        if (clear) {
          b.x = nx;
          b.z = nz;
          walking = true;
        }
      }

      th.wait -= simDt;
      if (th.wait <= 0 && !th.f.move && th.f.stun <= 0) {
        const decision = aiDecision(th.f, playerF, d, th.tpl.style, th.turn, anyThugAttacking);
        if (decision === 'jab' || decision === 'heavy' || decision === 'special') {
          if (start(th.f, decision)) {
            th.turn += 1;
            th.attackYaw = yaw;
            anyThugAttacking = true;
            th.wait = styleCfg.pause + 0.35;
          }
        } else {
          th.wait = 0.25;
        }
      }

      if (th.f.move && th.f.move !== 'dodge') {
        anyThugAttacking = true;
        if (phase(th.f) === 'active' && !th.f.hit) {
          if (dodgeEvadeTimer > 0 && d < 2.5) {
            th.f.hit = true;
            playerF.meter = Math.min(100, playerF.meter + 18);
            slap?.sfx?.play?.('perfectGuard');
            slap?.spawnImpactCallout?.('어이쿠!', {
              worldPos: { x: P.pos.x, y: P.pos.y + 0.4, z: P.pos.z },
              tier: 'domino',
              color: '#8fd4a4',
            });
          } else {
            const res = strike(th.f, playerF, d, inAttackArc(th.attackYaw, dx, dz));
            if (res === 'perfect') {
              slap?.addHitstop?.(HITSTOP_MS.guard);
              slap?.addTrauma?.(0.35);
              slap?.sfx?.play?.('perfectGuard');
              slap?.spawnImpactCallout?.('저스트 가드!', {
                worldPos: { x: P.pos.x, y: P.pos.y + 0.5, z: P.pos.z },
                tier: 'special',
                color: '#7ed9e6',
              });
            } else if (res === 'hit' || res === 'block') {
              // Keep open-zone street brawl fun & resilient (floor HP >= 20 so player never soft-locks)
              playerF.hp = Math.max(20, playerF.hp);
              slap?.addTrauma?.(res === 'hit' ? 0.22 : 0.1);
              slap?.sfx?.play?.('punchLight');
            }
          }
        }
      }

      if (K.humanGait) K.humanGait(th.mesh, elapsed * (walking ? 8 : 2) + th.idx, false, false, walking ? 0.65 : 0);
      const r = th.mesh.userData;
      if (r?.armR && th.f.move && th.f.move !== 'dodge') {
        r.armR.rotation.x = 1.45;
      }
    }

    syncComboHud();
  }

  K.onFrame(stepBrawl);

  function heal(hpAmt = 0, staAmt = 0) {
    if (Number.isFinite(hpAmt) && hpAmt > 0) {
      playerF.hp = Math.min(playerF.maxHP, playerF.hp + hpAmt);
    }
    if (Number.isFinite(staAmt) && staAmt > 0) {
      playerF.stamina = Math.min(playerF.maxStamina, playerF.stamina + staAmt);
    }
    syncComboHud();
  }

  function addSpirit(amt = 0) {
    if (Number.isFinite(amt) && amt > 0) {
      playerF.meter = Math.min(100, playerF.meter + amt);
      syncComboHud();
    }
  }

  function setStatBonus(arg = {}) {
    const o = arg && typeof arg === 'object' ? arg : {};
    const maxHpBonus = Object.hasOwn(o, 'maxHpBonus') && Number.isFinite(o.maxHpBonus) ? Math.round(o.maxHpBonus) : 0;
    const powerBonus = Object.hasOwn(o, 'powerBonus') && Number.isFinite(o.powerBonus) ? Math.round(o.powerBonus) : 0;
    const nextMax = Math.max(100, 120 + maxHpBonus);
    const delta = nextMax - playerF.maxHP;
    playerF.maxHP = nextMax;
    if (delta > 0) playerF.hp = Math.min(playerF.maxHP, playerF.hp + delta);
    else playerF.hp = Math.min(playerF.maxHP, playerF.hp);
    playerF.power = Math.max(1, 3 + powerBonus);
  }

  K.wildBrawl = {
    get engaged() {
      return engaged;
    },
    get combo() {
      return playerF.combo;
    },
    get comboRank() {
      return computeComboRank(playerF.combo);
    },
    get meter() {
      return playerF.meter;
    },
    get hp() {
      return playerF.hp;
    },
    get maxHp() {
      return playerF.maxHP;
    },
    get stamina() {
      return playerF.stamina;
    },
    get power() {
      return playerF.power;
    },
    get thugsAlive() {
      return thugs.filter((t) => t.f.hp > 0).length;
    },
    attack,
    triggerDodge,
    setGuard,
    respawnWave,
    heal,
    addSpirit,
    setStatBonus,
  };
  return K.wildBrawl;
}
