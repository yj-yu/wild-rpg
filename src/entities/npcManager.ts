import * as THREE from 'three';
import type { CanonicalZoneId } from '../config/constants';
import type { AABBCollider } from '../world/jongnoZone';
import { resolveCollision } from '../world/jongnoZone';
import {
  createComicCharacterRig,
  type CharacterStyleConfig,
  type ComicCharacterRig,
  type FaceExpression,
} from './characterRig';

export interface DialogueLine {
  speaker: string;
  expression: FaceExpression;
  text: string;
}

export interface JongnoNpc {
  id: string;
  name: string;
  role: string;
  zone: CanonicalZoneId;
  hostile: boolean;
  rig: ComicCharacterRig;
  position: THREE.Vector3;
  homePos: THREE.Vector3;
  yaw: number;
  knockbackVel: THREE.Vector3;
  staggerTimer: number;
  hitCount: number;
  dialogue: DialogueLine[];
  talked: boolean;
}

function createComicNameplate(name: string, role: string, hostile: boolean): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 96;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = hostile ? '#c92a2a' : '#fff5da';
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(10, 10, 300, 76, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 32px "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
  ctx.fillStyle = hostile ? '#ffe566' : '#141418';
  ctx.fillText(name, 160, 38);

  ctx.font = '700 20px "Noto Sans CJK KR", sans-serif';
  ctx.fillStyle = hostile ? '#ffffff' : '#9c361a';
  ctx.fillText(role, 160, 68);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 0.84, 1);
  sprite.position.set(0, 2.85, 0);
  sprite.userData.skipComicRestyle = true;
  return sprite;
}

interface NpcBlueprint {
  id: string;
  name: string;
  role: string;
  zone: CanonicalZoneId;
  hostile: boolean;
  x: number;
  z: number;
  yaw: number;
  style: CharacterStyleConfig;
  dialogue: DialogueLine[];
}

const JONGNO_CAST: readonly NpcBlueprint[] = [
  {
    id: 'umigwan-doorman',
    name: '우미관 문지기',
    role: '극장 수문장',
    zone: 'umigwan',
    hostile: false,
    x: -11.5,
    z: -8.6,
    yaw: 0.1,
    style: {
      coatColor: 0x8c2424,
      shirtColor: 0xfff2cc,
      pantsColor: 0x22252c,
      scarfColor: 0xffd23f,
      hatType: 'cap',
      hatColor: 0x202736,
    },
    dialogue: [
      {
        speaker: '우미관 문지기',
        expression: 'smug_4dollar',
        text: '어서 오시오, 종로 신입! 여기가 바로 주먹과 낭만의 성지 우미관이오!',
      },
      {
        speaker: '우미관 문지기',
        expression: 'fierce',
        text: '요즘 극장 앞에서 건달들이 허세를 부리고 있소. J키(주먹)나 K키(사딸라!)로 본때를 좀 보여주시겠소?',
      },
    ],
  },
  {
    id: 'gukbap-jumo',
    name: '국밥집 주모',
    role: '종로 국밥 명인',
    zone: 'gukbap_alley',
    hostile: false,
    x: -20.0,
    z: 20.5,
    yaw: Math.PI,
    style: {
      coatColor: 0xd96b27,
      shirtColor: 0xfff8e6,
      pantsColor: 0x3b2d26,
      hatType: 'headscarf',
      hatColor: 0xfff3d6,
    },
    dialogue: [
      {
        speaker: '국밥집 주모',
        expression: 'neutral',
        text: '아이고 청년! 김 모락모락 나는 종로 국밥 한 그릇 말아줄까? 힘쓰려면 든든히 먹어야지!',
      },
      {
        speaker: '국밥집 주모',
        expression: 'sweat',
        text: '건달들이 국밥값 떼먹고 도망가려 하길래 국자로 혼내줬지 뭐야~ 상자도 치워주면 명성이 오를 걸?',
      },
    ],
  },
  {
    id: 'market-merchant',
    name: '종로 상인',
    role: '포목전 사장',
    zone: 'market',
    hostile: false,
    x: 22.0,
    z: 18.2,
    yaw: Math.PI,
    style: {
      coatColor: 0x2d6a4f,
      shirtColor: 0xfaebd7,
      pantsColor: 0x2c2824,
      scarfColor: 0xf4a261,
      hatType: 'cap',
      hatColor: 0x5c4033,
    },
    dialogue: [
      {
        speaker: '종로 상인',
        expression: 'neutral',
        text: '비단이요, 광목이요! 1938년 종로 상권에서 제일 질 좋은 포목이 여기 다 있소!',
      },
      {
        speaker: '종로 상인',
        expression: 'smug_4dollar',
        text: '우리 상권을 지키는 의리의 사나이가 나타나니 장사할 맛이 나구려!',
      },
    ],
  },
  {
    id: 'rickshaw-runner',
    name: '인력거꾼',
    role: '종로 질주왕',
    zone: 'jongno_street',
    hostile: false,
    x: 5.2,
    z: 10.6,
    yaw: -2.6,
    style: {
      coatColor: 0x43617a,
      shirtColor: 0xfef3d8,
      pantsColor: 0x242830,
      scarfColor: 0xffe066,
      hatType: 'cap',
      hatColor: 0x38322e,
    },
    dialogue: [
      {
        speaker: '인력거꾼',
        expression: 'fierce',
        text: '전차 381호보다 빠른 종로 최속 인력거! 내 발바닥에서 불꽃이 튄다오!',
      },
      {
        speaker: '인력거꾼',
        expression: 'smug_4dollar',
        text: '곧 인력거 폭주 추격전도 열릴 테니 다리 근육 단단히 풀어두시오!',
      },
    ],
  },
  {
    id: 'wage-negotiator',
    name: '임금 협상 담당관',
    role: '화신 광장 협상가',
    zone: 'hwashin',
    hostile: false,
    x: 22.5,
    z: -11.8,
    yaw: -0.25,
    style: {
      coatColor: 0x4b3f52,
      shirtColor: 0xffffff,
      pantsColor: 0x242029,
      hatType: 'bowler',
      hatColor: 0x1b191f,
    },
    dialogue: [
      {
        speaker: '임금 협상 담당관',
        expression: 'sweat',
        text: '흠... 자네, 노동자 일당 협상하러 왔는가? 일딸라... 아니 이딸라면 아주 후한 조건이오!',
      },
      {
        speaker: '임금 협상 담당관',
        expression: 'shocked_goja',
        text: '뭐? "사딸라!"라고?! 맙소사... 그 눈빛, 조만간 정식 협상 테이블에서 결판을 내자고!',
      },
    ],
  },
  {
    id: 'thug-chulsu',
    name: '골목 건달 철수',
    role: '시비 거는 건달',
    zone: 'umigwan',
    hostile: true,
    x: -5.5,
    z: -5.2,
    yaw: 0.5,
    style: {
      coatColor: 0x6b2d2d,
      shirtColor: 0xf7d8a8,
      pantsColor: 0x212126,
      hatType: 'pompadour',
      hatColor: 0x17171c,
    },
    dialogue: [
      {
        speaker: '골목 건달 철수',
        expression: 'fierce',
        text: '어이 신입! 우미관 앞을 지나가려면 통행료 대신 주먹 맛 좀 볼래?',
      },
    ],
  },
  {
    id: 'thug-mansik',
    name: '종로 깡패 만식',
    role: '시비 거는 건달',
    zone: 'jongno_street',
    hostile: true,
    x: 6.2,
    z: -6.8,
    yaw: -0.45,
    style: {
      coatColor: 0x4a3b2c,
      shirtColor: 0xffd166,
      pantsColor: 0x1d1e24,
      hatType: 'pompadour',
      hatColor: 0x1a181f,
    },
    dialogue: [
      {
        speaker: '종로 깡패 만식',
        expression: 'fierce',
        text: '흥! 내가 바로 화신 앞 허세 대장이다! 어, 잠깐, 진짜 때릴 거야?!',
      },
    ],
  },
  {
    id: 'thug-kkakdugi',
    name: '우미관 깍두기',
    role: '시비 거는 건달',
    zone: 'umigwan',
    hostile: true,
    x: -18.5,
    z: -5.5,
    yaw: 0.8,
    style: {
      coatColor: 0x3b4d3b,
      shirtColor: 0xf2e3c6,
      pantsColor: 0x1f2228,
      hatType: 'cap',
      hatColor: 0x26262e,
    },
    dialogue: [
      {
        speaker: '우미관 깍두기',
        expression: 'fierce',
        text: '으하하! 종로에 신입이 떴다고? 내 펀치 맛 좀 보실까!',
      },
    ],
  },
];

export class NpcManager {
  readonly npcs: JongnoNpc[] = [];

  constructor(scene: THREE.Scene) {
    for (const bp of JONGNO_CAST) {
      const rig = createComicCharacterRig(bp.style);
      const pos = new THREE.Vector3(bp.x, 0, bp.z);
      rig.root.position.copy(pos);
      rig.root.rotation.y = bp.yaw;
      rig.root.add(createComicNameplate(bp.name, bp.role, bp.hostile));
      if (bp.hostile) {
        rig.setExpression('fierce');
      }
      scene.add(rig.root);

      this.npcs.push({
        id: bp.id,
        name: bp.name,
        role: bp.role,
        zone: bp.zone,
        hostile: bp.hostile,
        rig,
        position: pos,
        homePos: pos.clone(),
        yaw: bp.yaw,
        knockbackVel: new THREE.Vector3(),
        staggerTimer: 0,
        hitCount: 0,
        dialogue: bp.dialogue,
        talked: false,
      });
    }
  }

  findNearestInteractable(playerPos: THREE.Vector3, maxDist = 4.6): JongnoNpc | null {
    let best: JongnoNpc | null = null;
    let bestDist = maxDist;
    for (const npc of this.npcs) {
      const d = Math.hypot(npc.position.x - playerPos.x, npc.position.z - playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = npc;
      }
    }
    return best;
  }

  applyAttackHit(
    origin: THREE.Vector3,
    radius: number,
    impulse: number,
    attackerPos: THREE.Vector3,
  ): JongnoNpc[] {
    const struck: JongnoNpc[] = [];
    for (const npc of this.npcs) {
      if (!npc.hostile) continue;
      const d = Math.hypot(npc.position.x - origin.x, npc.position.z - origin.z);
      if (d <= radius + 0.7) {
        const pushDir = new THREE.Vector3(
          npc.position.x - attackerPos.x,
          0,
          npc.position.z - attackerPos.z,
        );
        if (pushDir.lengthSq() < 0.001) pushDir.set(0, 0, -1);
        pushDir.normalize();
        npc.knockbackVel.copy(pushDir.multiplyScalar(impulse));
        npc.staggerTimer = 1.4;
        npc.hitCount++;
        npc.rig.setExpression(npc.hitCount % 2 === 1 ? 'shocked_goja' : 'dizzy');
        struck.push(npc);
      }
    }
    return struck;
  }

  update(dt: number, time: number, playerPos: THREE.Vector3, colliders: readonly AABBCollider[]): void {
    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      let moveSpeed = 0;

      if (npc.staggerTimer > 0) {
        npc.staggerTimer = Math.max(0, npc.staggerTimer - dt);
        npc.position.addScaledVector(npc.knockbackVel, dt);
        npc.knockbackVel.multiplyScalar(Math.exp(-dt * 6.5));
        const res = resolveCollision(npc.position.x, npc.position.z, 0.55, colliders);
        npc.position.x = res.x;
        npc.position.z = res.z;
        if (npc.staggerTimer === 0) {
          npc.rig.setExpression(npc.hostile ? 'fierce' : 'neutral');
        }
      } else if (npc.hostile) {
        // Gentle street-thug patrol loop around home post
        const targetX = npc.homePos.x + Math.sin(time * 0.75 + i * 2.1) * 2.2;
        const targetZ = npc.homePos.z + Math.cos(time * 0.65 + i * 1.7) * 1.4;
        const dx = targetX - npc.position.x;
        const dz = targetZ - npc.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.12) {
          const step = Math.min(dist, 1.8 * dt);
          npc.position.x += (dx / dist) * step;
          npc.position.z += (dz / dist) * step;
          const res = resolveCollision(npc.position.x, npc.position.z, 0.55, colliders);
          npc.position.x = res.x;
          npc.position.z = res.z;
          npc.yaw = Math.atan2(dx, dz);
          moveSpeed = 1.8;
        }
      } else {
        // Friendly NPCs turn smoothly to face the player when nearby
        const dx = playerPos.x - npc.position.x;
        const dz = playerPos.z - npc.position.z;
        if (Math.hypot(dx, dz) < 7.5) {
          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - npc.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          npc.yaw += diff * Math.min(1, dt * 6);
        }
      }

      npc.rig.root.position.copy(npc.position);
      npc.rig.root.rotation.y = npc.yaw;
      npc.rig.animate({
        dt,
        time: time + i * 0.7,
        moveSpeed,
        grounded: true,
        vy: 0,
        punchTimer: 0,
        punchComboStep: 0,
        specialTimer: 0,
        staggerTimer: npc.staggerTimer,
      });
    }
  }
}
