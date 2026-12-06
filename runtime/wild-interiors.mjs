// Enterable Iconic 1938 Jongno Photorealistic PBR Venues — F16.
// Builds 3 full PBR interiors (우미관 로비/극장, 종로 원조 국밥집, 화신백화점 아르데코 로비)
// at floorY = 200.0 directly above each venue's street approach inside K.bounds.
// ZERO MeshToonMaterial, ZERO ink outlines — 100% MeshStandardMaterial / MeshPhysicalMaterial.

export const INTERIOR_IDS = Object.freeze([
  'umigwan_interior',
  'gukbap_interior',
  'hwashin_interior',
]);

export const INTERIOR_DEFS = Object.freeze({
  umigwan_interior: Object.freeze({
    id: 'umigwan_interior',
    titleKo: '우미관 로비 · 상영관',
    titleEn: 'Umigwan Theater Lobby',
    center: Object.freeze([0.0, 200.0, -18.0]),
    halfW: 9.0,
    halfD: 11.0,
    ceilingH: 7.0,
    spawnOffset: Object.freeze([0.0, 5.2]),
    spawnYaw: Math.PI,
    exitDoorOffset: Object.freeze([0.0, 9.6]),
    exteriorDoor: Object.freeze([0.0, -16.2]),
    exteriorReturn: Object.freeze([0.0, -17.8, Math.PI]),
    triggerRadius: 3.8,
    bgColor: 0x18110c,
    fogColor: 0x241912,
    exposure: 1.08,
  }),
  gukbap_interior: Object.freeze({
    id: 'gukbap_interior',
    titleKo: '종로 원조 국밥집',
    titleEn: 'Jongno Original Gukbap House',
    center: Object.freeze([-60.0, 200.0, 144.0]),
    halfW: 7.0,
    halfD: 6.2,
    ceilingH: 4.8,
    spawnOffset: Object.freeze([0.0, 2.4]),
    spawnYaw: Math.PI,
    exitDoorOffset: Object.freeze([0.0, 5.2]),
    exteriorDoor: Object.freeze([-60.0, 142.0]),
    exteriorReturn: Object.freeze([-60.0, 144.2, 0]),
    triggerRadius: 3.8,
    bgColor: 0x1b120b,
    fogColor: 0x2a1c11,
    exposure: 1.1,
  }),
  hwashin_interior: Object.freeze({
    id: 'hwashin_interior',
    titleKo: '화신백화점 아르데코 로비',
    titleEn: 'Hwashin Dept. Store Art Deco Lobby',
    center: Object.freeze([-279.57, 200.0, -78.2]),
    halfW: 10.0,
    halfD: 9.0,
    ceilingH: 8.2,
    spawnOffset: Object.freeze([0.0, 4.0]),
    spawnYaw: Math.PI,
    exitDoorOffset: Object.freeze([0.0, 7.8]),
    exteriorDoor: Object.freeze([-279.57, -80.06]),
    exteriorReturn: Object.freeze([-279.57, -78.2, 0]),
    triggerRadius: 4.2,
    bgColor: 0x1c1711,
    fogColor: 0x2b231a,
    exposure: 1.12,
  }),
});

export function isPointInsideWalkable(room, x, z) {
  if (!room || typeof room !== 'object' || !Object.hasOwn(room, 'bounds') || !room.bounds || typeof room.bounds !== 'object') {
    return false;
  }
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  const b = room.bounds;
  const minX = Object.hasOwn(b, 'minX') ? b.minX : NaN;
  const maxX = Object.hasOwn(b, 'maxX') ? b.maxX : NaN;
  const minZ = Object.hasOwn(b, 'minZ') ? b.minZ : NaN;
  const maxZ = Object.hasOwn(b, 'maxZ') ? b.maxZ : NaN;
  if (
    !Number.isFinite(minX) ||
    !Number.isFinite(maxX) ||
    !Number.isFinite(minZ) ||
    !Number.isFinite(maxZ) ||
    minX > maxX ||
    minZ > maxZ
  ) {
    return false;
  }
  if (x < minX || x > maxX || z < minZ || z > maxZ) return false;
  const colliders = Object.hasOwn(room, 'colliders') ? room.colliders : null;
  if (Array.isArray(colliders)) {
    for (const c of colliders) {
      if (!c || typeof c !== 'object') continue;
      const cMinX = Object.hasOwn(c, 'minX') ? c.minX : NaN;
      const cMaxX = Object.hasOwn(c, 'maxX') ? c.maxX : NaN;
      const cMinZ = Object.hasOwn(c, 'minZ') ? c.minZ : NaN;
      const cMaxZ = Object.hasOwn(c, 'maxZ') ? c.maxZ : NaN;
      if (
        !Number.isFinite(cMinX) ||
        !Number.isFinite(cMaxX) ||
        !Number.isFinite(cMinZ) ||
        !Number.isFinite(cMaxZ)
      ) {
        continue;
      }
      if (x >= cMinX && x <= cMaxX && z >= cMinZ && z <= cMaxZ) return false;
    }
  }
  return true;
}

export function resolveInteriorDoorway(x, z, defs = INTERIOR_DEFS) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || !defs || typeof defs !== 'object' || Array.isArray(defs)) {
    return null;
  }
  let best = null;
  let bestD = Infinity;
  for (const id of INTERIOR_IDS) {
    if (!Object.hasOwn(defs, id)) continue;
    const def = defs[id];
    if (!def || typeof def !== 'object') continue;
    const door = Object.hasOwn(def, 'exteriorDoor') ? def.exteriorDoor : null;
    const radius = Object.hasOwn(def, 'triggerRadius') ? def.triggerRadius : NaN;
    if (!Array.isArray(door) || door.length < 2) continue;
    if (!Number.isFinite(door[0]) || !Number.isFinite(door[1])) continue;
    if (!Number.isFinite(radius) || radius <= 0) continue;
    const d = Math.hypot(x - door[0], z - door[1]);
    if (Number.isFinite(d) && d <= radius && d < bestD) {
      bestD = d;
      best = { id, def, distance: d };
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Procedural 1938 PBR Canvas Textures (zero external network fetches)
// ---------------------------------------------------------------------------
function makeCanvasTex(T, w, h, drawFn, { repeat = [1, 1], srgb = true } = {}) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new T.CanvasTexture(cv);
  if (srgb) tex.colorSpace = T.SRGBColorSpace;
  if (repeat[0] !== 1 || repeat[1] !== 1) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

function makeWoodParquetTex(T, baseHex = '#5b3b24', darkHex = '#412817', repeat = [6, 7]) {
  return makeCanvasTex(
    T,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      const pw = 32;
      const ph = 64;
      for (let y = 0; y < h; y += ph / 2) {
        for (let x = 0; x < w; x += pw) {
          const alt = ((x / pw + y / (ph / 2)) | 0) % 2 === 0;
          ctx.fillStyle = alt ? baseHex : darkHex;
          ctx.fillRect(x + 1, y + 1, pw - 2, ph / 2 - 2);
          ctx.strokeStyle = 'rgba(20,10,5,0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph / 2 - 1);
          ctx.fillStyle = 'rgba(255,220,180,0.06)';
          ctx.fillRect(x + 3, y + 4, pw - 6, 3);
        }
      }
    },
    { repeat },
  );
}

function makeCheckerMarbleTex(T, repeat = [5, 5]) {
  return makeCanvasTex(
    T,
    256,
    256,
    (ctx, w, h) => {
      const cell = 64;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const light = (r + c) % 2 === 0;
          ctx.fillStyle = light ? '#ebe0ca' : '#2a2623';
          ctx.fillRect(c * cell, r * cell, cell, cell);
          // Subtle marble veining
          ctx.strokeStyle = light ? 'rgba(130,112,86,0.22)' : 'rgba(220,196,154,0.14)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(c * cell + 6, r * cell + 12);
          ctx.bezierCurveTo(
            c * cell + 24,
            r * cell + 28,
            c * cell + 36,
            r * cell + 18,
            c * cell + 58,
            r * cell + 52,
          );
          ctx.stroke();
        }
      }
      // Subtle brass grout hairline
      ctx.strokeStyle = 'rgba(180,145,86,0.24)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cell, 0);
        ctx.lineTo(i * cell, h);
        ctx.moveTo(0, i * cell);
        ctx.lineTo(w, i * cell);
        ctx.stroke();
      }
    },
    { repeat },
  );
}

function makeCinemaScreenTex(T) {
  return makeCanvasTex(T, 512, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.65);
    g.addColorStop(0, '#f3ebd8');
    g.addColorStop(0.55, '#b8ad95');
    g.addColorStop(1, '#3b342b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 1938 Gyeongseong street & fedora silhouette on silver screen
    ctx.fillStyle = '#26211c';
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    // Distant Namsan & city roofs
    ctx.fillStyle = '#5c5347';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.7);
    ctx.lineTo(95, h * 0.46);
    ctx.lineTo(190, h * 0.64);
    ctx.lineTo(310, h * 0.42);
    ctx.lineTo(430, h * 0.6);
    ctx.lineTo(w, h * 0.52);
    ctx.lineTo(w, h * 0.7);
    ctx.closePath();
    ctx.fill();

    // Hero silhouette in fedora
    ctx.fillStyle = '#1b1612';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.44, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.5 - 42, h * 0.41, 84, 8);
    ctx.fillRect(w * 0.5 - 24, h * 0.31, 48, 12);
    ctx.fillRect(w * 0.5 - 40, h * 0.53, 80, 62);

    // Film frame border & intertitle
    ctx.strokeStyle = '#d4a853';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#1d1712';
    ctx.fillRect(96, h - 54, w - 192, 34);
    ctx.fillStyle = '#f5e4bc';
    ctx.font = 'bold 20px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1938 우미관 대활극 · 경성의 밤', w / 2, h - 37);
  });
}

function makePosterTex(T, title, subtitle, bg1, bg2, accent) {
  return makeCanvasTex(T, 256, 360, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg1);
    g.addColorStop(1, bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Vintage sunbeam emblem
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.42, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1410';
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.44, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f7ecd4';
    ctx.font = 'bold 30px serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, h * 0.74);
    ctx.fillStyle = accent;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(subtitle, w / 2, h * 0.85);
  });
}

function makeSignboardTex(T, line1, line2 = '', bg = '#2b1c14', border = '#d4a853', fg = '#f8e9c6') {
  return makeCanvasTex(T, 512, 160, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (line2) {
      ctx.font = 'bold 46px serif';
      ctx.fillText(line1, w / 2, h * 0.4);
      ctx.fillStyle = border;
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(line2, w / 2, h * 0.74);
    } else {
      ctx.font = 'bold 54px serif';
      ctx.fillText(line1, w / 2, h / 2);
    }
  });
}

function makeGukbapMenuTex(T) {
  return makeCanvasTex(T, 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dfd0b3';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#4a2e1a';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = '#24170f';
    ctx.font = 'bold 34px serif';
    ctx.textAlign = 'center';
    ctx.fillText('종로 원조 국밥 차림표', w / 2, 54);
    ctx.fillStyle = '#8b261d';
    ctx.fillRect(48, 72, w - 96, 3);
    ctx.fillStyle = '#2b1d14';
    ctx.font = 'bold 28px serif';
    ctx.fillText('설렁탕  20전   ·   국밥  15전', w / 2, 122);
    ctx.fillText('막걸리  10전   ·   수육  30전', w / 2, 166);
    ctx.fillStyle = '#9c251c';
    ctx.font = 'bold 26px serif';
    ctx.fillText('★ 외상 절대 사절! 국물 리필 환영 ★', w / 2, 218);
  });
}

function makeHanjiLatticeTex(T) {
  return makeCanvasTex(T, 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, w * 0.7);
    g.addColorStop(0, '#fff1cf');
    g.addColorStop(1, '#e6be7d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#4b301c';
    ctx.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo((i * w) / 4, 0);
      ctx.lineTo((i * w) / 4, h);
      ctx.moveTo(0, (i * h) / 4);
      ctx.lineTo(w, (i * h) / 4);
      ctx.stroke();
    }
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, w - 12, h - 12);
  });
}

function makeElevatorDialTex(T) {
  return makeCanvasTex(T, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1e1712';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d8ae58';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w / 2, h - 10, 104, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#f5dfb0';
    ctx.font = 'bold 20px serif';
    ctx.textAlign = 'center';
    const floors = ['1', '2', '3', '4', '5', '6'];
    floors.forEach((fl, i) => {
      const ang = Math.PI + ((i + 0.5) / floors.length) * Math.PI;
      ctx.fillText(fl, w / 2 + Math.cos(ang) * 76, h - 14 + Math.sin(ang) * 76);
    });
    // Brass indicator needle
    ctx.strokeStyle = '#c83d2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2, h - 10);
    ctx.lineTo(w / 2 - 44, h - 72);
    ctx.stroke();
  });
}

// ---------------------------------------------------------------------------
// Room Builders
// ---------------------------------------------------------------------------
function addBox(T, parent, w, h, d, mat, x, y, z, { cast = false, receive = true } = {}) {
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

function spawnInteriorNpc(K, parent, { objName, wildNpc, jacket, x, y, z, yaw, labelKo, labelEn, onTalk }) {
  const g = K.makeStudent(jacket);
  g.name = objName;
  g.userData.wildNpc = wildNpc;
  g.userData.wildAvatarRoot = true;
  if (g.userData.bag) g.userData.bag.visible = false;
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return { objName, wildNpc, mesh: g, x, y, z, labelKo, labelEn, onTalk };
}

function buildUmigwanRoom(K, def, floorY) {
  const T = K.T;
  const [cx, , cz] = def.center;
  const W = def.halfW * 2;
  const D = def.halfD * 2;
  const H = def.ceilingH;
  const group = new T.Group();
  group.name = 'wild-interior-umigwan';
  group.visible = false;

  const parquetMat = new T.MeshStandardMaterial({
    map: makeWoodParquetTex(T, '#69442a', '#4b2f1c', [6, 8]),
    roughness: 0.52,
    metalness: 0.05,
    envMapIntensity: 0.85,
  });
  const velvetMat = new T.MeshStandardMaterial({ color: 0x8b1e24, roughness: 0.88, metalness: 0.04 });
  const goldTrimMat = new T.MeshStandardMaterial({ color: 0xd4a853, roughness: 0.28, metalness: 0.82, envMapIntensity: 1.35 });
  const plasterMat = new T.MeshStandardMaterial({ color: 0xb99a74, roughness: 0.82, metalness: 0.02 });
  const walnutMat = new T.MeshStandardMaterial({ color: 0x3f2718, roughness: 0.56, metalness: 0.06 });
  const ceilingMat = new T.MeshStandardMaterial({ color: 0x2b2019, roughness: 0.85, metalness: 0.04 });
  const seatWoodMat = new T.MeshStandardMaterial({ color: 0x5c3420, roughness: 0.62, metalness: 0.05 });

  // Floor, crimson runner & ceiling
  addBox(T, group, W, 0.2, D, parquetMat, cx, floorY - 0.1, cz);
  addBox(T, group, 3.4, 0.04, D - 2.4, velvetMat, cx, floorY + 0.02, cz + 0.5);
  addBox(T, group, 0.14, 0.045, D - 2.4, goldTrimMat, cx - 1.65, floorY + 0.025, cz + 0.5);
  addBox(T, group, 0.14, 0.045, D - 2.4, goldTrimMat, cx + 1.65, floorY + 0.025, cz + 0.5);
  addBox(T, group, W, 0.25, D, ceilingMat, cx, floorY + H + 0.12, cz);

  // Walls + walnut wainscoting + brass cornice
  addBox(T, group, W, H, 0.35, plasterMat, cx, floorY + H / 2, cz - def.halfD);
  addBox(T, group, W, H, 0.35, plasterMat, cx, floorY + H / 2, cz + def.halfD);
  addBox(T, group, 0.35, H, D, plasterMat, cx - def.halfW, floorY + H / 2, cz);
  addBox(T, group, 0.35, H, D, plasterMat, cx + def.halfW, floorY + H / 2, cz);

  // Walnut lower wainscoting
  addBox(T, group, W - 0.4, 1.5, 0.12, walnutMat, cx, floorY + 0.75, cz - def.halfD + 0.22);
  addBox(T, group, W - 0.4, 1.5, 0.12, walnutMat, cx, floorY + 0.75, cz + def.halfD - 0.22);
  addBox(T, group, 0.12, 1.5, D - 0.4, walnutMat, cx - def.halfW + 0.22, floorY + 0.75, cz);
  addBox(T, group, 0.12, 1.5, D - 0.4, walnutMat, cx + def.halfW - 0.22, floorY + 0.75, cz);

  // Crimson velvet stage/lobby curtains framing silver screen
  for (const sx of [-1, 1]) {
    addBox(T, group, 2.2, H - 0.5, 0.55, velvetMat, cx + sx * 6.4, floorY + (H - 0.5) / 2, cz - def.halfD + 0.55);
    addBox(T, group, 1.5, H - 0.6, 0.45, velvetMat, cx + sx * 7.8, floorY + (H - 0.6) / 2, cz + 1.8);
  }
  addBox(T, group, W - 1.2, 0.85, 0.55, velvetMat, cx, floorY + H - 0.55, cz - def.halfD + 0.65);

  // Silver cinema screen + stage platform + volumetric projector beam cone
  addBox(T, group, 12.2, 0.55, 2.4, walnutMat, cx, floorY + 0.275, cz - def.halfD + 1.4);
  const screenTex = makeCinemaScreenTex(T);
  const screenMat = new T.MeshStandardMaterial({
    map: screenTex,
    emissive: new T.Color(0xefe2c2),
    emissiveMap: screenTex,
    emissiveIntensity: 0.72,
    roughness: 0.4,
    metalness: 0.05,
  });
  const screenMesh = new T.Mesh(new T.PlaneGeometry(9.2, 4.7), screenMat);
  screenMesh.position.set(cx, floorY + 3.45, cz - def.halfD + 0.42);
  group.add(screenMesh);

  // Translucent projector light cone from rear booth toward screen
  const beamGeo = new T.ConeGeometry(3.2, 14.5, 20, 1, true);
  const beamMat = new T.MeshStandardMaterial({
    color: 0xffe8b5,
    emissive: 0xffdf9a,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.11,
    roughness: 1,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const beam = new T.Mesh(beamGeo, beamMat);
  beam.position.set(cx, floorY + 4.35, cz - 1.5);
  beam.rotation.x = -Math.PI / 2 + 0.12;
  group.add(beam);

  // Vintage 1938 Wooden & Brass Ticket Booth (매표소) on foyer right
  const bx = cx + 5.6;
  const bz = cz + 6.4;
  addBox(T, group, 2.8, 1.15, 2.0, walnutMat, bx, floorY + 0.575, bz, { cast: true });
  addBox(T, group, 3.0, 0.14, 2.2, goldTrimMat, bx, floorY + 1.2, bz);
  addBox(T, group, 3.0, 0.35, 2.2, walnutMat, bx, floorY + 2.85, bz);
  for (let i = -3; i <= 3; i++) {
    addBox(T, group, 0.06, 1.5, 0.06, goldTrimMat, bx + i * 0.36, floorY + 1.98, bz - 0.92);
  }
  const boothSignMat = new T.MeshStandardMaterial({
    map: makeSignboardTex(T, '매 표 소', 'UMIGWAN TICKETS · 20전'),
    roughness: 0.45,
  });
  const boothSign = new T.Mesh(new T.PlaneGeometry(2.6, 0.72), boothSignMat);
  boothSign.position.set(bx, floorY + 3.22, bz - 1.02);
  boothSign.rotation.y = Math.PI;
  group.add(boothSign);

  // 4 rows of wooden cinema seats (left & right banks, leaving generous center aisle x ∈ [-2.2, 2.2])
  for (let row = 0; row < 4; row++) {
    const rz = cz - 6.0 + row * 2.15;
    for (const side of [-1, 1]) {
      const sx = cx + side * 4.9;
      addBox(T, group, 4.2, 0.46, 0.62, seatWoodMat, sx, floorY + 0.38, rz, { cast: true });
      addBox(T, group, 4.2, 0.64, 0.12, velvetMat, sx, floorY + 0.84, rz + 0.26);
      addBox(T, group, 0.14, 0.58, 0.66, walnutMat, sx - 2.05, floorY + 0.42, rz);
      addBox(T, group, 0.14, 0.58, 0.66, walnutMat, sx + 2.05, floorY + 0.42, rz);
    }
  }

  // 4 Framed 1938 movie posters along left & right walls
  const posters = [
    ['경성의 밤', '1938 대작', '#4e1f1b', '#1b110d', '#d8ae58', -1, cz - 3.2],
    ['종로 협객전', '우미관 개봉', '#1c3242', '#101920', '#e5b961', -1, cz + 2.8],
    ['아리랑 1938', '명작 상영', '#3b2b1d', '#1a120c', '#e6c373', 1, cz - 3.2],
    ['우미관 대활극', '절찬 상영', '#522028', '#1d1012', '#f0c975', 1, cz + 2.8],
  ];
  for (const [t, sub, b1, b2, acc, side, pz] of posters) {
    const px = cx + side * (def.halfW - 0.25);
    addBox(T, group, 0.12, 2.55, 1.85, goldTrimMat, px, floorY + 3.25, pz);
    const pm = new T.MeshStandardMaterial({ map: makePosterTex(T, t, sub, b1, b2, acc), roughness: 0.45 });
    const pMesh = new T.Mesh(new T.PlaneGeometry(1.65, 2.35), pm);
    pMesh.position.set(px - side * 0.08, floorY + 3.25, pz);
    pMesh.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(pMesh);
  }

  // Exit doorway frame on +z wall
  const exitSignMat = new T.MeshStandardMaterial({
    map: makeSignboardTex(T, '종로 거리 출구', 'EXIT TO UMIGWAN PLAZA [E]'),
    emissive: new T.Color(0x6b4d22),
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  addBox(T, group, 3.2, 3.2, 0.3, walnutMat, cx, floorY + 1.6, cz + def.halfD - 0.24);
  const exitSign = new T.Mesh(new T.PlaneGeometry(2.6, 0.72), exitSignMat);
  exitSign.position.set(cx, floorY + 3.6, cz + def.halfD - 0.38);
  exitSign.rotation.y = Math.PI;
  group.add(exitSign);

  // Warm tungsten lights (managed by active room switching)
  const lights = [
    { light: new T.PointLight(0xffbe6b, 0, 26, 1.25), base: 26, pos: [cx, floorY + 5.4, cz + 5.2] },
    { light: new T.PointLight(0xffcd85, 0, 28, 1.25), base: 24, pos: [cx, floorY + 5.6, cz - 1.2] },
    { light: new T.PointLight(0xeee0c0, 0, 24, 1.3), base: 18, pos: [cx, floorY + 4.4, cz - 7.8] },
  ];
  for (const item of lights) {
    item.light.position.set(...item.pos);
    group.add(item.light);
  }

  // Rigged Quaternius GLB NPCs inside Umigwan
  const L = window.I18N?.L || ((ko) => ko);
  const npcs = [
    spawnInteriorNpc(K, group, {
      objName: 'wild-interior-npc-umigwan-duhan',
      wildNpc: 'duhan',
      jacket: '#2f363c',
      x: cx - 1.35,
      y: floorY,
      z: cz + 1.4,
      yaw: 0.28,
      labelKo: '김두한',
      labelEn: 'Kim Du-han',
      onTalk: () => {
        K.wildSave?.addProgress?.({ fame: 15, xp: 10 });
        K.toast?.(L('김두한: "우미관의 밤은 이제부터요! 종로 명장면을 감상해 보시오!"', 'Kim Du-han: "Umigwan night begins!"'));
        K.wildCutscene?.trigger?.('intro_jongno');
      },
    }),
    spawnInteriorNpc(K, group, {
      objName: 'wild-interior-npc-umigwan-manager',
      wildNpc: 'umigwan-manager',
      jacket: '#493c33',
      x: cx + 2.1,
      y: floorY,
      z: cz + 2.5,
      yaw: -0.58,
      labelKo: '우미관 지배인',
      labelEn: 'Umigwan Manager',
      onTalk: () => {
        K.wildSlapstick?.spawnImpactCallout?.('절찬 상영!', { tier: 'light', xPct: 50, yPct: 34, color: '#f3d080' });
        K.toast?.(L('우미관 지배인: "어서 오시오! 오늘 밤 변사 공연과 대활극이 준비돼 있소!"', 'Manager: "Welcome to Umigwan 1938!"'));
      },
    }),
  ];

  const colliders = [
    // Left & right seat banks
    { minX: cx - 7.4, maxX: cx - 2.4, minZ: cz - 6.8, maxZ: cz + 1.1 },
    { minX: cx + 2.4, maxX: cx + 7.4, minZ: cz - 6.8, maxZ: cz + 1.1 },
    // Ticket booth
    { minX: bx - 1.75, maxX: bx + 1.75, minZ: bz - 1.35, maxZ: bz + 1.35 },
    // Stage front
    { minX: cx - 6.4, maxX: cx + 6.4, minZ: cz - def.halfD, maxZ: cz - def.halfD + 2.75 },
  ];

  return {
    id: def.id,
    def,
    group,
    floorY,
    ceilingH: H,
    bounds: {
      minX: cx - def.halfW + 0.7,
      maxX: cx + def.halfW - 0.7,
      minZ: cz - def.halfD + 0.7,
      maxZ: cz + def.halfD - 0.7,
    },
    spawn: [cx + def.spawnOffset[0], floorY, cz + def.spawnOffset[1]],
    spawnYaw: def.spawnYaw,
    exitDoor: [cx + def.exitDoorOffset[0], cz + def.exitDoorOffset[1]],
    colliders,
    lights,
    npcs,
    animate(time) {
      // Subtle 1938 silver-screen projector flicker
      const flick = 0.68 + Math.sin(time * 19.0) * 0.04 + Math.cos(time * 7.3) * 0.03;
      screenMat.emissiveIntensity = flick;
      beamMat.opacity = 0.09 + Math.sin(time * 13.0) * 0.015;
    },
  };
}

function buildGukbapRoom(K, def, floorY) {
  const T = K.T;
  const [cx, , cz] = def.center;
  const W = def.halfW * 2;
  const D = def.halfD * 2;
  const H = def.ceilingH;
  const group = new T.Group();
  group.name = 'wild-interior-gukbap';
  group.visible = false;

  const pineMat = new T.MeshStandardMaterial({
    map: makeWoodParquetTex(T, '#6e4c30', '#543822', [5, 5]),
    roughness: 0.72,
    metalness: 0.03,
  });
  const plasterMat = new T.MeshStandardMaterial({ color: 0xd9c8a9, roughness: 0.88, metalness: 0.02 });
  const timberMat = new T.MeshStandardMaterial({ color: 0x452b19, roughness: 0.76, metalness: 0.04 });
  const clayMat = new T.MeshStandardMaterial({ color: 0x8f7a62, roughness: 0.92, metalness: 0.02 });
  const ironMat = new T.MeshStandardMaterial({ color: 0x262524, roughness: 0.42, metalness: 0.68, envMapIntensity: 1.15 });
  const brothMat = new T.MeshStandardMaterial({
    color: 0xe6d4a8,
    emissive: 0x5c431f,
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.1,
  });
  const lanternMat = new T.MeshStandardMaterial({
    color: 0xffd28e,
    emissive: 0xff9b3d,
    emissiveIntensity: 0.9,
    roughness: 0.6,
  });

  // Floor, ceiling & exposed hanok rafters
  addBox(T, group, W, 0.2, D, pineMat, cx, floorY - 0.1, cz);
  addBox(T, group, W, 0.2, D, timberMat, cx, floorY + H + 0.1, cz);
  for (let i = -3; i <= 3; i++) {
    addBox(T, group, W - 0.4, 0.22, 0.22, timberMat, cx, floorY + H - 0.15, cz + i * 1.65);
  }

  // Hanok walls & dark timber pillars
  addBox(T, group, W, H, 0.3, plasterMat, cx, floorY + H / 2, cz - def.halfD);
  addBox(T, group, W, H, 0.3, plasterMat, cx, floorY + H / 2, cz + def.halfD);
  addBox(T, group, 0.3, H, D, plasterMat, cx - def.halfW, floorY + H / 2, cz);
  addBox(T, group, 0.3, H, D, plasterMat, cx + def.halfW, floorY + H / 2, cz);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 0, 1]) {
      addBox(T, group, 0.26, H, 0.26, timberMat, cx + sx * (def.halfW - 0.22), floorY + H / 2, cz + sz * 4.5);
    }
  }

  // Backlit 창호지 lattice windows on left & right walls
  const hanjiTex = makeHanjiLatticeTex(T);
  const hanjiMat = new T.MeshStandardMaterial({
    map: hanjiTex,
    emissive: 0xffc878,
    emissiveMap: hanjiTex,
    emissiveIntensity: 0.55,
    roughness: 0.7,
  });
  for (const side of [-1, 1]) {
    const win = new T.Mesh(new T.PlaneGeometry(3.4, 2.1), hanjiMat);
    win.position.set(cx + side * (def.halfW - 0.18), floorY + 2.35, cz - 0.3);
    win.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(win);
  }

  // Calligraphy menu board on back wall (framed cleanly below interior-banner)
  const menuMat = new T.MeshStandardMaterial({ map: makeGukbapMenuTex(T), roughness: 0.65 });
  const menuBoard = new T.Mesh(new T.PlaneGeometry(4.2, 1.85), menuMat);
  menuBoard.position.set(cx + 1.15, floorY + 2.38, cz - def.halfD + 0.22);
  group.add(menuBoard);

  // Open Kitchen Counter + Clay Stove (아궁이) + Giant Cast-Iron 가마솥 Cauldron + Ember Glow
  const counterZ = cz - 3.3;
  addBox(T, group, 8.4, 0.96, 1.15, timberMat, cx, floorY + 0.48, counterZ, { cast: true });
  addBox(T, group, 2.2, 0.98, 1.9, clayMat, cx - 1.8, floorY + 0.49, counterZ - 0.65, { cast: true });
  // Glowing firebox ember slot
  const emberMat = new T.MeshStandardMaterial({
    color: 0xff6b26,
    emissive: 0xff5a14,
    emissiveIntensity: 1.5,
    roughness: 0.4,
  });
  addBox(T, group, 0.72, 0.36, 0.14, emberMat, cx - 1.8, floorY + 0.26, counterZ + 0.26);

  // Cast-iron cauldron & bubbling broth
  const cauldron = new T.Mesh(new T.SphereGeometry(0.76, 20, 14, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), ironMat);
  cauldron.position.set(cx - 1.8, floorY + 1.08, counterZ - 0.65);
  group.add(cauldron);
  const rim = new T.Mesh(new T.TorusGeometry(0.76, 0.07, 10, 24), ironMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(cx - 1.8, floorY + 1.16, counterZ - 0.65);
  group.add(rim);
  const broth = new T.Mesh(new T.CircleGeometry(0.69, 20), brothMat);
  broth.rotation.x = -Math.PI / 2;
  broth.position.set(cx - 1.8, floorY + 1.13, counterZ - 0.65);
  group.add(broth);

  // Rising animated steam puffs above 가마솥
  const steamMat = new T.MeshStandardMaterial({
    color: 0xf7efe1,
    emissive: 0xd9c7a8,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.42,
    roughness: 1.0,
    depthWrite: false,
  });
  const steamPuffs = [];
  for (let i = 0; i < 8; i++) {
    const puff = new T.Mesh(new T.SphereGeometry(0.24 + (i % 3) * 0.08, 10, 8), steamMat);
    group.add(puff);
    steamPuffs.push({ mesh: puff, phase: i / 8, xOff: ((i % 3) - 1) * 0.18, zOff: (((i + 1) % 3) - 1) * 0.14 });
  }

  // 4 Timber Dining Tables with benches & ceramic 뚝배기 bowls (placed left & right leaving wide center walkway)
  const bowlMat = new T.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.45, metalness: 0.15 });
  const sideDishMat = new T.MeshStandardMaterial({ color: 0xc23b2b, roughness: 0.5 });
  const tablePositions = [
    [cx - 4.1, cz - 0.4],
    [cx + 4.1, cz - 0.4],
    [cx - 4.1, cz + 2.7],
    [cx + 4.1, cz + 2.7],
  ];
  for (const [tx, tz] of tablePositions) {
    addBox(T, group, 1.9, 0.1, 1.1, timberMat, tx, floorY + 0.72, tz, { cast: true });
    addBox(T, group, 0.14, 0.72, 0.9, timberMat, tx - 0.76, floorY + 0.36, tz);
    addBox(T, group, 0.14, 0.72, 0.9, timberMat, tx + 0.76, floorY + 0.36, tz);
    // Benches
    addBox(T, group, 1.65, 0.08, 0.34, pineMat, tx, floorY + 0.42, tz - 0.76);
    addBox(T, group, 1.65, 0.08, 0.34, pineMat, tx, floorY + 0.42, tz + 0.76);
    // 뚝배기 bowls + kimchi plate
    for (const bxOff of [-0.42, 0.42]) {
      const bMesh = new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.14, 14), bowlMat);
      bMesh.position.set(tx + bxOff, floorY + 0.84, tz);
      group.add(bMesh);
    }
    const kimchi = new T.Mesh(new T.CylinderGeometry(0.14, 0.12, 0.05, 12), sideDishMat);
    kimchi.position.set(tx, floorY + 0.8, tz);
    group.add(kimchi);
  }

  // 3 Hanging Hanji Paper Lanterns
  for (const lx of [cx - 3.2, cx, cx + 3.2]) {
    addBox(T, group, 0.04, 1.1, 0.04, timberMat, lx, floorY + H - 0.65, cz + 0.2);
    const lantern = new T.Mesh(new T.CylinderGeometry(0.24, 0.22, 0.48, 12), lanternMat);
    lantern.position.set(lx, floorY + H - 1.32, cz + 0.2);
    group.add(lantern);
  }

  // Exit doorway frame on +z wall
  addBox(T, group, 2.4, 2.5, 0.26, timberMat, cx, floorY + 1.25, cz + def.halfD - 0.22);
  const exitSign = new T.Mesh(
    new T.PlaneGeometry(2.3, 0.65),
    new T.MeshStandardMaterial({ map: makeSignboardTex(T, '종로 골목 출구', 'EXIT TO GUKBAP ALLEY [E]'), roughness: 0.45 }),
  );
  exitSign.position.set(cx, floorY + 2.95, cz + def.halfD - 0.32);
  exitSign.rotation.y = Math.PI;
  group.add(exitSign);

  const lights = [
    { light: new T.PointLight(0xffa445, 0, 20, 1.25), base: 24, pos: [cx - 1.6, floorY + 2.6, counterZ + 0.4], flicker: true },
    { light: new T.PointLight(0xffcb82, 0, 22, 1.25), base: 22, pos: [cx + 0.8, floorY + 3.4, cz + 1.2], flicker: false },
  ];
  for (const item of lights) {
    item.light.position.set(...item.pos);
    group.add(item.light);
  }

  const L = window.I18N?.L || ((ko) => ko);
  const npcs = [
    spawnInteriorNpc(K, group, {
      objName: 'wild-interior-npc-gukbap-jumo',
      wildNpc: 'gukbap-jumo',
      jacket: '#b3383c',
      x: cx + 1.25,
      y: floorY,
      z: counterZ + 1.05,
      yaw: -0.22,
      labelKo: '국밥집 주모',
      labelEn: 'Gukbap Innkeeper',
      onTalk: () => {
        if (K.wildStory?.state) {
          const lv = K.wildStory.state.level || 1;
          K.wildStory.state.hp = 100 + (lv - 1) * 12;
          K.wildStory.state.stamina = 100 + (lv - 1) * 8;
        }
        K.wildSave?.addProgress?.({ fame: 15, xp: 10 });
        K.wildSfx?.play?.('mealSlurp');
        K.wildSlapstick?.spawnImpactCallout?.('크으~!', { tier: 'special', xPct: 50, yPct: 32, color: '#ffd97a' });
        K.toast?.(L('뜨끈한 종로 특대 국밥 한 그릇! 체력·기력 완전 회복! (+15 명성)', 'Hot Jongno Gukbap served! HP & Stamina restored! (+15 Fame)'));
      },
    }),
    spawnInteriorNpc(K, group, {
      objName: 'wild-interior-npc-gukbap-patron',
      wildNpc: 'gukbap-patron',
      jacket: '#eee9dc',
      x: cx - 2.15,
      y: floorY,
      z: cz + 0.15,
      yaw: 0.85,
      labelKo: '종로 단골',
      labelEn: 'Jongno Regular',
      onTalk: () => {
        K.wildSlapstick?.spawnImpactCallout?.('사딸라!', { tier: 'heavy', xPct: 50, yPct: 34, color: '#f3be5c' });
        K.toast?.(L('종로 단골: "들었소? 우미관 앞에서 누가 사딸라를 외쳤다는 소문이 파다하오!"', 'Regular: "Heard someone shouted 4 Dollars at Umigwan!"'));
      },
    }),
  ];

  const colliders = [
    { minX: cx - 4.4, maxX: cx + 4.4, minZ: cz - def.halfD, maxZ: counterZ + 0.72 },
    { minX: cx - 5.3, maxX: cx - 2.9, minZ: cz - 1.5, maxZ: cz + 0.7 },
    { minX: cx + 2.9, maxX: cx + 5.3, minZ: cz - 1.5, maxZ: cz + 0.7 },
    { minX: cx - 5.3, maxX: cx - 2.9, minZ: cz + 1.6, maxZ: cz + 3.8 },
    { minX: cx + 2.9, maxX: cx + 5.3, minZ: cz + 1.6, maxZ: cz + 3.8 },
  ];

  return {
    id: def.id,
    def,
    group,
    floorY,
    ceilingH: H,
    bounds: {
      minX: cx - def.halfW + 0.7,
      maxX: cx + def.halfW - 0.7,
      minZ: cz - def.halfD + 0.7,
      maxZ: cz + def.halfD - 0.7,
    },
    spawn: [cx + def.spawnOffset[0], floorY, cz + def.spawnOffset[1]],
    spawnYaw: def.spawnYaw,
    exitDoor: [cx + def.exitDoorOffset[0], cz + def.exitDoorOffset[1]],
    colliders,
    lights,
    npcs,
    animate(time) {
      for (const p of steamPuffs) {
        const cycle = (time * 0.42 + p.phase) % 1;
        p.mesh.position.set(
          cx - 1.8 + p.xOff + Math.sin(time * 2.4 + p.phase * 6.28) * 0.14,
          floorY + 1.25 + cycle * 2.0,
          counterZ - 0.65 + p.zOff,
        );
        const s = 0.65 + cycle * 1.15;
        p.mesh.scale.setScalar(s);
      }
      if (lights[0].light.intensity > 0) {
        lights[0].light.intensity = lights[0].base + Math.sin(time * 8.5) * 2.2;
      }
    },
  };
}

function buildHwashinRoom(K, def, floorY) {
  const T = K.T;
  const [cx, , cz] = def.center;
  const W = def.halfW * 2;
  const D = def.halfD * 2;
  const H = def.ceilingH;
  const group = new T.Group();
  group.name = 'wild-interior-hwashin';
  group.visible = false;

  // Polished 1938 Art Deco Checkerboard Marble (gleaming PMREM reflections!)
  const marbleFloorMat = new T.MeshPhysicalMaterial({
    map: makeCheckerMarbleTex(T, [5, 5]),
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.45,
  });
  const creamMarbleMat = new T.MeshStandardMaterial({ color: 0xcabaa0, roughness: 0.36, metalness: 0.05, envMapIntensity: 0.9 });
  const stairMarbleMat = new T.MeshStandardMaterial({ color: 0xbba88c, roughness: 0.42, metalness: 0.06, envMapIntensity: 0.85 });
  const brassMat = new T.MeshStandardMaterial({ color: 0xd9ae55, roughness: 0.24, metalness: 0.86, envMapIntensity: 1.5 });
  const mahoganyMat = new T.MeshStandardMaterial({ color: 0x4b2419, roughness: 0.42, metalness: 0.08, envMapIntensity: 0.9 });
  const glassMat = new T.MeshPhysicalMaterial({
    color: 0xdff2f5,
    roughness: 0.1,
    metalness: 0.12,
    transparent: true,
    opacity: 0.42,
    envMapIntensity: 1.6,
  });
  const crimsonMat = new T.MeshStandardMaterial({ color: 0x992329, roughness: 0.82, metalness: 0.05 });
  const crystalMat = new T.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffd78c,
    emissiveIntensity: 0.95,
    roughness: 0.15,
    metalness: 0.3,
  });

  // Floor, ceiling & walls
  addBox(T, group, W, 0.2, D, marbleFloorMat, cx, floorY - 0.1, cz);
  addBox(T, group, W, 0.25, D, creamMarbleMat, cx, floorY + H + 0.12, cz);
  addBox(T, group, W, H, 0.35, creamMarbleMat, cx, floorY + H / 2, cz - def.halfD);
  addBox(T, group, W, H, 0.35, creamMarbleMat, cx, floorY + H / 2, cz + def.halfD);
  addBox(T, group, 0.35, H, D, creamMarbleMat, cx - def.halfW, floorY + H / 2, cz);
  addBox(T, group, 0.35, H, D, creamMarbleMat, cx + def.halfW, floorY + H / 2, cz);

  // Brass Art Deco horizontal frieze
  addBox(T, group, W - 0.6, 0.24, 0.12, brassMat, cx, floorY + 4.4, cz - def.halfD + 0.22);
  addBox(T, group, 0.12, 0.24, D - 0.6, brassMat, cx - def.halfW + 0.22, floorY + 4.4, cz);
  addBox(T, group, 0.12, 0.24, D - 0.6, brassMat, cx + def.halfW - 0.22, floorY + 4.4, cz);

  // 8 Fluted Marble Columns with Brass Capitals & Plinths
  const colPositions = [
    [-7.8, -5.2], [-7.8, 0.0], [-7.8, 5.2],
    [7.8, -5.2], [7.8, 0.0], [7.8, 5.2],
    [-4.2, -5.2], [4.2, -5.2],
  ];
  for (const [ox, oz] of colPositions) {
    const col = new T.Mesh(new T.CylinderGeometry(0.42, 0.46, H - 0.7, 16), creamMarbleMat);
    col.position.set(cx + ox, floorY + (H - 0.7) / 2 + 0.35, cz + oz);
    group.add(col);
    addBox(T, group, 1.15, 0.36, 1.15, brassMat, cx + ox, floorY + 0.18, cz + oz);
    addBox(T, group, 1.18, 0.36, 1.18, brassMat, cx + ox, floorY + H - 0.28, cz + oz);
  }

  // Grand Central Art Deco Staircase & Mezzanine Overlook on -z side
  for (let s = 0; s < 10; s++) {
    const sy = floorY + 0.2 + s * 0.36;
    const sz = cz - 3.6 - s * 0.42;
    addBox(T, group, 5.6, 0.36, 0.48, stairMarbleMat, cx, sy, sz);
    addBox(T, group, 3.6, 0.38, 0.46, crimsonMat, cx, sy + 0.02, sz);
    addBox(T, group, 5.64, 0.05, 0.06, brassMat, cx, sy + 0.18, sz + 0.23);
  }
  // Mezzanine balcony + brass balustrade
  addBox(T, group, W - 0.8, 0.45, 3.2, creamMarbleMat, cx, floorY + 3.9, cz - def.halfD + 1.6);
  addBox(T, group, W - 1.2, 0.12, 0.12, brassMat, cx, floorY + 4.88, cz - def.halfD + 3.1);
  for (let i = -8; i <= 8; i++) {
    addBox(T, group, 0.06, 0.82, 0.06, brassMat, cx + i * 1.05, floorY + 4.46, cz - def.halfD + 3.1);
  }

  // Iconic 1938 화신 승강기 (Brass Elevator Bank) on Left Wall
  const ex = cx - def.halfW + 0.42;
  const ez = cz - 1.2;
  addBox(T, group, 0.48, 3.6, 4.4, mahoganyMat, ex, floorY + 1.8, ez);
  for (const dz of [-1.05, 1.05]) {
    addBox(T, group, 0.14, 2.75, 1.55, brassMat, ex + 0.24, floorY + 1.4, ez + dz);
    const dial = new T.Mesh(
      new T.PlaneGeometry(1.4, 0.7),
      new T.MeshStandardMaterial({ map: makeElevatorDialTex(T), roughness: 0.35, metalness: 0.4 }),
    );
    dial.position.set(ex + 0.3, floorY + 3.2, ez + dz);
    dial.rotation.y = Math.PI / 2;
    group.add(dial);
  }

  // Mahogany & Glass Department Store Display Counters on Right & Left Wings
  const counters = [
    [cx + 5.6, cz + 1.2, 1.4, 4.4],
    [cx - 5.6, cz + 3.2, 1.4, 3.6],
  ];
  for (const [dx, dz, cw, cd] of counters) {
    addBox(T, group, cw, 0.78, cd, mahoganyMat, dx, floorY + 0.39, dz, { cast: true });
    addBox(T, group, cw - 0.08, 0.48, cd - 0.08, glassMat, dx, floorY + 1.02, dz);
    addBox(T, group, cw + 0.04, 0.06, cd + 0.04, brassMat, dx, floorY + 1.28, dz);
    // Luxury silk bolts & brass goods inside glass case
    const itemColors = [0xc23832, 0x2f5373, 0xd8ae58, 0x4f7d5b];
    for (let k = 0; k < 4; k++) {
      const itemMat = new T.MeshStandardMaterial({ color: itemColors[k], roughness: 0.35, metalness: 0.25 });
      const cyl = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.38, 12), itemMat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(dx, floorY + 0.94, dz - cd * 0.32 + k * (cd * 0.22));
      group.add(cyl);
    }
  }

  // Grand Tiered Brass & Crystal Atrium Chandelier
  const chandelier = new T.Group();
  chandelier.position.set(cx, floorY + H - 1.5, cz + 0.2);
  addBox(T, chandelier, 0.12, 1.8, 0.12, brassMat, 0, 0.8, 0);
  for (const [rad, yOff] of [[2.1, -0.1], [1.35, -0.75]]) {
    const ring = new T.Mesh(new T.TorusGeometry(rad, 0.09, 10, 28), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = yOff;
    chandelier.add(ring);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bulb = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), crystalMat);
      bulb.position.set(Math.cos(a) * rad, yOff + 0.12, Math.sin(a) * rad);
      chandelier.add(bulb);
    }
  }
  group.add(chandelier);

  // Hwashin Lobby Sign & Exit Doorway
  const hSign = new T.Mesh(
    new T.PlaneGeometry(5.6, 1.15),
    new T.MeshStandardMaterial({ map: makeSignboardTex(T, '和信百貨店 · 화신백화점', '1938 GYEONGSEONG ART DECO ATRIUM'), roughness: 0.35 }),
  );
  hSign.position.set(cx, floorY + 5.7, cz - def.halfD + 0.35);
  group.add(hSign);

  addBox(T, group, 3.6, 3.4, 0.3, brassMat, cx, floorY + 1.7, cz + def.halfD - 0.24);
  const exitSign = new T.Mesh(
    new T.PlaneGeometry(2.8, 0.72),
    new T.MeshStandardMaterial({ map: makeSignboardTex(T, '종로 보신각 출구', 'EXIT TO HWASHIN PLAZA [E]'), roughness: 0.38 }),
  );
  exitSign.position.set(cx, floorY + 3.85, cz + def.halfD - 0.36);
  exitSign.rotation.y = Math.PI;
  group.add(exitSign);

  const lights = [
    { light: new T.PointLight(0xffd78a, 0, 32, 1.25), base: 20, pos: [cx, floorY + 6.0, cz + 0.5] },
    { light: new T.PointLight(0xffc778, 0, 24, 1.3), base: 14, pos: [cx + 4.8, floorY + 4.4, cz + 2.2] },
    { light: new T.PointLight(0xffce84, 0, 24, 1.3), base: 14, pos: [cx - 4.8, floorY + 4.6, cz - 1.5] },
  ];
  for (const item of lights) {
    item.light.position.set(...item.pos);
    group.add(item.light);
  }

  const L = window.I18N?.L || ((ko) => ko);
  const npcs = [
    spawnInteriorNpc(K, group, {
      objName: 'wild-interior-npc-hwashin-merchant',
      wildNpc: 'hwashin-merchant',
      jacket: '#2c313b',
      x: cx + 1.85,
      y: floorY,
      z: cz + 0.55,
      yaw: -0.55,
      labelKo: '화신 지배인',
      labelEn: 'Hwashin Manager',
      onTalk: () => {
        K.wildSave?.addProgress?.({ fame: 20, xp: 15 });
        K.wildSlapstick?.spawnImpactCallout?.('경성 명물!', { tier: 'light', xPct: 50, yPct: 32, color: '#f5d280' });
        K.toast?.(L('화신 지배인: "조선 최초의 백화점 승강기! 종로 신사분께 특별 명성을 올려 드리죠! (+20 명성)"', 'Hwashin Manager: "Finest Art Deco elevator in 1938 Gyeongseong! (+20 Fame)"'));
      },
    }),
    spawnInteriorNpc(K, group, {
      objName: 'wild-interior-npc-hwashin-lady',
      wildNpc: 'hwashin-lady',
      jacket: '#5b3a46',
      x: cx - 2.15,
      y: floorY,
      z: cz - 0.15,
      yaw: 0.62,
      labelKo: '경성 모던걸',
      labelEn: 'Gyeongseong Modern Girl',
      onTalk: () => {
        K.toast?.(L('경성 모던걸: "어머, 우미관 쪽에서 주먹다짐이 벌어졌대요! 조심하세요!"', 'Modern Girl: "I heard there is a brawl near Umigwan!"'));
      },
    }),
  ];

  const colliders = [
    // Grand staircase base
    { minX: cx - 3.1, maxX: cx + 3.1, minZ: cz - def.halfD, maxZ: cz - 3.2 },
    // Display counters
    { minX: cx + 4.7, maxX: cx + 6.5, minZ: cz - 1.2, maxZ: cz + 3.6 },
    { minX: cx - 6.5, maxX: cx - 4.7, minZ: cz + 1.2, maxZ: cz + 5.2 },
  ];

  return {
    id: def.id,
    def,
    group,
    floorY,
    ceilingH: H,
    bounds: {
      minX: cx - def.halfW + 0.75,
      maxX: cx + def.halfW - 0.75,
      minZ: cz - def.halfD + 0.75,
      maxZ: cz + def.halfD - 0.75,
    },
    spawn: [cx + def.spawnOffset[0], floorY, cz + def.spawnOffset[1]],
    spawnYaw: def.spawnYaw,
    exitDoor: [cx + def.exitDoorOffset[0], cz + def.exitDoorOffset[1]],
    colliders,
    lights,
    npcs,
    animate(time) {
      chandelier.rotation.y = Math.sin(time * 0.25) * 0.04;
    },
  };
}

// Physical 1938 Jongno Gukbap Exterior Storefront Pavilion at (-60, y, 137) + doorway markers
function buildExteriorStorefrontAndMarkers(K) {
  const T = K.T;
  const extGroup = new T.Group();
  extGroup.name = 'wild-interior-exterior-props';

  // 1938 Hanok Gukbap Storefront at (-60, hAt, 137), facing +z toward (-60, 142)
  const gx = -60.0;
  const gz = 137.0;
  const gy = K.hAt ? K.hAt(gx, gz) : 21.49;
  const plaster = new T.MeshStandardMaterial({ color: 0xd5c4a4, roughness: 0.86 });
  const timber = new T.MeshStandardMaterial({ color: 0x452b19, roughness: 0.74 });
  const roofMat = new T.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.68, metalness: 0.12 });
  const lanternMat = new T.MeshStandardMaterial({ color: 0xffd288, emissive: 0xff9d3a, emissiveIntensity: 0.95, roughness: 0.55 });

  addBox(T, extGroup, 7.2, 3.2, 5.2, plaster, gx, gy + 1.6, gz, { cast: true });
  addBox(T, extGroup, 8.2, 0.35, 6.2, timber, gx, gy + 3.25, gz, { cast: true });
  // Pitched hanok tile roof
  const roof = new T.Mesh(new T.ConeGeometry(5.6, 1.85, 4), roofMat);
  roof.position.set(gx, gy + 4.25, gz);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.08, 1.0, 0.85);
  roof.castShadow = true;
  extGroup.add(roof);

  // Storefront wooden door + glowing signboard + hanging lanterns
  addBox(T, extGroup, 1.8, 2.2, 0.16, timber, gx, gy + 1.1, gz + 2.62);
  const gSign = new T.Mesh(
    new T.PlaneGeometry(3.8, 0.96),
    new T.MeshStandardMaterial({ map: makeSignboardTex(T, '종로 원조 국밥', '1938 GUKBAP · [E] 입장'), roughness: 0.42 }),
  );
  gSign.position.set(gx, gy + 2.75, gz + 2.7);
  extGroup.add(gSign);
  for (const lx of [-2.2, 2.2]) {
    const lMesh = new T.Mesh(new T.CylinderGeometry(0.18, 0.16, 0.42, 10), lanternMat);
    lMesh.position.set(gx + lx, gy + 2.45, gz + 2.85);
    extGroup.add(lMesh);
  }

  // Subtle glowing brass entry threshold rings at all 3 exterior doorways
  const ringMat = new T.MeshStandardMaterial({
    color: 0xd4a853,
    emissive: 0xd4a853,
    emissiveIntensity: 0.65,
    roughness: 0.3,
    metalness: 0.8,
    transparent: true,
    opacity: 0.85,
  });
  for (const id of INTERIOR_IDS) {
    const def = INTERIOR_DEFS[id];
    const [dx, dz] = def.exteriorDoor;
    const dy = K.hAt ? K.hAt(dx, dz) : 20;
    const ring = new T.Mesh(new T.RingGeometry(0.75, 0.96, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(dx, dy + 0.08, dz);
    extGroup.add(ring);
  }

  K.scene.add(extGroup);
  return extGroup;
}

// ---------------------------------------------------------------------------
// Main Installer
// ---------------------------------------------------------------------------
export function installWildInteriors(K) {
  const T = K.T;
  const P = K.player;
  const L = window.I18N?.L || ((ko) => ko);

  buildExteriorStorefrontAndMarkers(K);

  const interiorsRoot = new T.Group();
  interiorsRoot.name = 'wild-interiors-root';
  interiorsRoot.userData.wildInteriorKeep = true;
  K.scene.add(interiorsRoot);

  const floorFor = (def) => Math.round(((K.hAt ? K.hAt(def.center[0], def.center[2]) : 20) + 42) * 10) / 10;
  const roomBuilders = {
    umigwan_interior: (def) => buildUmigwanRoom(K, def, floorFor(def)),
    gukbap_interior: (def) => buildGukbapRoom(K, def, floorFor(def)),
    hwashin_interior: (def) => buildHwashinRoom(K, def, floorFor(def)),
  };
  const rooms = Object.create(null);

  function ensureRoom(id) {
    if (!Object.hasOwn(roomBuilders, id)) return null;
    if (!rooms[id]) {
      const built = roomBuilders[id](INTERIOR_DEFS[id]);
      interiorsRoot.add(built.group);
      rooms[id] = built;
    }
    return rooms[id];
  }

  let current = null;
  let exteriorState = null;
  let elapsed = 0;

  // Wrap K.buildingAt once cleanly (forWalk=true checks room bounds & furniture; !forWalk returns null)
  const origBuildingAt = K.buildingAt;
  K.buildingAt = (x, z, forWalk) => {
    if (!current) return origBuildingAt(x, z, forWalk);
    if (!forWalk) return null;
    return isPointInsideWalkable(current, x, z) ? null : { b: { id: `${current.id}-wall` } };
  };

  function updateBanner() {
    const banner = document.getElementById('wild-interior-banner');
    if (!banner) return;
    if (!current) {
      banner.hidden = true;
      banner.innerHTML = '';
      return;
    }
    const label = L(current.def.titleKo, current.def.titleEn);
    banner.hidden = false;
    banner.innerHTML = `<span class="wild-interior-title">${label}</span><button type="button" class="wild-interior-exit" id="wild-btn-interior-exit">${L('[E] 나가기', '[E] Exit')}</button>`;
    const exitBtn = document.getElementById('wild-btn-interior-exit');
    if (exitBtn) {
      exitBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        exitBuilding();
      });
    }
  }

  function updateInteriorCamera(room) {
    if (!room || !K.camera) return;
    const cp = P.cam;
    const pitch = Math.max(0.12, Math.min(0.52, Number.isFinite(cp.pitch) ? cp.pitch : 0.25));
    const dist = Math.max(3.6, Math.min(K.mobile ? 7.6 : 6.2, Number.isFinite(cp.dist) ? cp.dist : 5.6));
    const fx = P.pos.x;
    const fy = P.pos.y + 1.48;
    const fz = P.pos.z;
    const hd = Math.cos(pitch) * dist;
    let cx = fx + Math.sin(cp.yaw) * hd;
    let cz = fz + Math.cos(cp.yaw) * hd;
    let cy = fy + 0.15 + Math.sin(pitch) * dist;

    cx = Math.max(room.bounds.minX + 0.35, Math.min(room.bounds.maxX - 0.35, cx));
    cz = Math.max(room.bounds.minZ + 0.35, Math.min(room.bounds.maxZ - 0.35, cz));
    cy = Math.max(room.floorY + 1.15, Math.min(room.floorY + room.ceilingH - 0.45, cy));

    K.camera.position.set(cx, cy, cz);
    K.camera.lookAt(fx, fy, fz);
  }

  function snapshotAndHideExterior() {
    const visibleMap = new Map();
    for (const child of K.scene.children) {
      if (
        child === P.mesh ||
        child === interiorsRoot ||
        child.isLight ||
        child.name === 'etaverse-far-avatar' ||
        child.userData?.wildInteriorKeep === true
      ) {
        continue;
      }
      visibleMap.set(child, child.visible);
      child.visible = false;
    }
    if (K.skyDome && !visibleMap.has(K.skyDome)) {
      visibleMap.set(K.skyDome, K.skyDome.visible);
      K.skyDome.visible = false;
    }
    return visibleMap;
  }

  function enterBuilding(id) {
    if (typeof id !== 'string' || !Object.hasOwn(roomBuilders, id)) {
      return false;
    }
    if (K.wildFight?.active) {
      K.wildFight.forfeit?.();
    }
    if (K.wildRickshaw?.active) {
      K.wildRickshaw.interact?.();
    }

    const nextRoom = ensureRoom(id);
    if (!nextRoom) return false;
    const [retX, retZ, retYaw] = nextRoom.def.exteriorReturn;

    if (!current) {
      const nearDoor =
        Math.hypot(P.pos.x - nextRoom.def.exteriorDoor[0], P.pos.z - nextRoom.def.exteriorDoor[1]) < 12;
      exteriorState = {
        exitPos: nearDoor ? [P.pos.x, P.pos.z] : [retX, retZ],
        yaw: nearDoor ? P.yaw : retYaw,
        camYaw: P.cam.yaw,
        camPitch: P.cam.pitch,
        camDist: P.cam.dist,
        visibleMap: snapshotAndHideExterior(),
      };
    } else {
      // Switching directly between rooms: preserve original exterior visibleMap, update return target to latest venue
      exteriorState.exitPos = [retX, retZ];
      exteriorState.yaw = retYaw;
      current.group.visible = false;
      for (const item of current.lights) item.light.intensity = 0;
    }

    current = nextRoom;
    K.inside = true;

    for (const r of Object.values(rooms)) {
      const isThis = r === current;
      r.group.visible = isThis;
      for (const item of r.lights) {
        item.light.intensity = isThis ? item.base : 0;
      }
    }

    P.pos.set(current.spawn[0], current.floorY, current.spawn[2]);
    P.yaw = current.spawnYaw;
    P.cam.yaw = current.spawnYaw + Math.PI;
    P.cam.pitch = 0.24;
    P.cam.dist = K.mobile ? 6.8 : 5.4;
    if (P.mesh) {
      P.mesh.position.copy(P.pos);
      P.mesh.rotation.y = P.yaw;
      P.mesh.visible = true;
    }
    P.clearInput?.();

    updateInteriorCamera(current);
    updateBanner();
    K.wildSave?.setLastInterior?.(id);
    K.wildPBR?.markShadowDirty?.();
    return true;
  }

  function exitBuilding() {
    if (!current) return false;
    const prev = current;
    prev.group.visible = false;
    for (const item of prev.lights) item.light.intensity = 0;

    if (exteriorState?.visibleMap) {
      for (const [obj, wasVisible] of exteriorState.visibleMap.entries()) {
        obj.visible = wasVisible;
      }
      exteriorState.visibleMap.clear();
    }

    const [ex, ez] = exteriorState?.exitPos || [prev.def.exteriorReturn[0], prev.def.exteriorReturn[1]];
    const eyaw = Number.isFinite(exteriorState?.yaw) ? exteriorState.yaw : prev.def.exteriorReturn[2];
    const camYaw = Number.isFinite(exteriorState?.camYaw) ? exteriorState.camYaw : eyaw + Math.PI;
    const camPitch = Number.isFinite(exteriorState?.camPitch) ? exteriorState.camPitch : 0.3;
    const camDist = Number.isFinite(exteriorState?.camDist) ? exteriorState.camDist : K.mobile ? 16.5 : 14;

    current = null;
    exteriorState = null;
    K.inside = false;

    P.pos.set(ex, K.hAt ? K.hAt(ex, ez) : 20, ez);
    P.yaw = eyaw;
    P.cam.yaw = camYaw;
    P.cam.pitch = camPitch;
    P.cam.dist = camDist;
    if (P.mesh) {
      P.mesh.position.copy(P.pos);
      P.mesh.rotation.y = P.yaw;
    }
    P.clearInput?.();

    updateBanner();
    K.wildSave?.setLastInterior?.(null);
    K.followShadow?.(ex, ez);
    K.wildPBR?.markShadowDirty?.();
    return true;
  }

  function findNearestInteriorNpc() {
    if (!current) return null;
    let best = null;
    let bestD = 3.4;
    for (const npc of current.npcs) {
      const d = Math.hypot(P.pos.x - npc.x, P.pos.z - npc.z);
      if (d < bestD) {
        bestD = d;
        best = npc;
      }
    }
    return best;
  }

  function interact() {
    if (K.wildCutscene?.active) return false;
    if (current) {
      const npc = findNearestInteriorNpc();
      if (npc) {
        npc.onTalk?.();
        return true;
      }
      return exitBuilding();
    }
    const door = resolveInteriorDoorway(P.pos.x, P.pos.z);
    if (door) {
      return enterBuilding(door.id);
    }
    return false;
  }

  function getPrompt() {
    if (current) {
      const npc = findNearestInteriorNpc();
      if (npc) {
        return `${L(npc.labelKo, npc.labelEn)} — ${L('[E] 대화 / 상호작용', '[E] Talk')}`;
      }
      const distDoor = Math.hypot(P.pos.x - current.exitDoor[0], P.pos.z - current.exitDoor[1]);
      if (distDoor < 4.5) {
        return `${L(current.def.titleKo, current.def.titleEn)} — ${L('[E] 종로 거리로 나가기', '[E] Exit to street')}`;
      }
      return null;
    }
    const door = resolveInteriorDoorway(P.pos.x, P.pos.z);
    if (door) {
      return `${L(door.def.titleKo, door.def.titleEn)} — ${L('[E] 들어가기', '[E] Enter')}`;
    }
    return null;
  }

  // Post-player.js onFrame: maintain interior elevation, clamped camera, NPC turn-to-player,
  // room animations, and keep exterior objects hidden against exterior visibility loops.
  K.onFrame((dt) => {
    if (!current) return;
    const safeDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : 0;
    elapsed += safeDt;

    // Keep snapshotted exterior objects hidden even if npc-life / shelter / guild tried to unhide them
    if (exteriorState?.visibleMap) {
      for (const obj of exteriorState.visibleMap.keys()) {
        if (obj.visible) obj.visible = false;
      }
    }

    // Clamp player smoothly to interior floorY (preserving native jump arc without overriding K.hAt!)
    const groundY = K.hAt ? K.hAt(P.pos.x, P.pos.z) : 0;
    const jumpDelta = Math.max(0, Math.min(3.0, P.pos.y - groundY));
    P.pos.x = Math.max(current.bounds.minX, Math.min(current.bounds.maxX, P.pos.x));
    P.pos.z = Math.max(current.bounds.minZ, Math.min(current.bounds.maxZ, P.pos.z));
    P.pos.y = current.floorY + jumpDelta;
    if (P.mesh) {
      P.mesh.position.copy(P.pos);
      P.mesh.visible = true;
    }

    // Face interior NPCs gently toward player + animate room props (flicker / steam / chandelier)
    for (const npc of current.npcs) {
      const dx = P.pos.x - npc.x;
      const dz = P.pos.z - npc.z;
      if (Math.hypot(dx, dz) < 10) {
        const targetYaw = Math.atan2(dx, dz);
        const delta = Math.atan2(Math.sin(targetYaw - npc.mesh.rotation.y), Math.cos(targetYaw - npc.mesh.rotation.y));
        npc.mesh.rotation.y += delta * Math.min(1, safeDt * 5);
      }
      if (K.humanGait) K.humanGait(npc.mesh, elapsed * 1.8, false, false, 0);
    }
    current.animate?.(elapsed);

    if (!K.wildCutscene?.active) {
      updateInteriorCamera(current);
    }
  });

  K.wildInteriors = {
    ids: INTERIOR_IDS,
    get active() {
      return !!current;
    },
    get insideBuilding() {
      return !!current;
    },
    get currentId() {
      return current ? current.id : null;
    },
    get interior() {
      return current ? current.id : null;
    },
    get enterableBuildings() {
      return [...INTERIOR_IDS];
    },
    get activeRoom() {
      return current;
    },
    get activeTitle() {
      return current ? L(current.def.titleKo, current.def.titleEn) : null;
    },
    get activeBgColor() {
      return current ? current.def.bgColor : null;
    },
    get activeFogColor() {
      return current ? current.def.fogColor : null;
    },
    get activeExposure() {
      return current ? current.def.exposure : null;
    },
    get prompt() {
      return getPrompt();
    },
    enterBuilding,
    exitBuilding,
    interact,
  };
  return K.wildInteriors;
}
