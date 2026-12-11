/**
 * MAX MILITIA — Map 01: OUTPOST (mid-poly, full 3D)
 * ---------------------------------------------------------------------------
 * What it is : a procedural Three.js map built from the two reference images
 *              (floating islands, long ground with a central hill, cave tunnel,
 *              concrete bunker upper-left, wooden log fort on the right, ponds).
 * How it works: every landmass is a "rock tube" extruded along X from a top and
 *              bottom profile (traced from the reference images in PIXEL
 *              coordinates, converted to world units), faceted with noise.
 *              Grass spikes, rocks and bushes are instanced on top.
 * Used by    : src/game/maps/index.js  ->  const map = buildOutpost({quality})
 * API        : see the return object at the bottom of buildOutpost().
 *
 * World units = metres. Player is ~1.8 tall. Map spans x -58..56, y -10..24,
 * z -9.5..9.5 (playable depth ~19 m). Kill zone below y = -14.
 */
import * as THREE from 'three';

// ───────────────────────── reference-image coordinate mapping ─────────────────────────
const SX = 120 / 1758;           // world metres per reference-image pixel (x)
const SY = 0.0683;               // world metres per reference-image pixel (y)
export const px2x = (px) => px * SX - 60;
export const py2y = (py) => (420 - py) * SY;   // image y=420 is ground level (y=0)

// ───────────────────────── palette (from the brief) ─────────────────────────
const C = {
  soil: '#8C8275', soilLight: '#9C927F', shadow: '#544B42', deepShadow: '#3F3730',
  rock: '#9E9E9E', grass: '#6E8B43', grassDark: '#5C7838', concrete: '#7D8285',
  concreteDark: '#676C6F', wood: '#7A5C3E', woodEnd: '#A67C52', sand: '#B7A27B',
  water: '#4C6B80', darkRock: '#5A5047', darkRockTop: '#6A5E50', caveTop: '#6B5F52',
};

// ───────────────────────── small deterministic helpers ─────────────────────────
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash3(ix, iy, iz, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 1274126177) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function noise3(x, y, z, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = smooth(x - ix), fy = smooth(y - iy), fz = smooth(z - iz);
  const c = (dx, dy, dz) => hash3(ix + dx, iy + dy, iz + dz, seed);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), fx), lerp(c(0, 1, 0), c(1, 1, 0), fx), fy),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), fx), lerp(c(0, 1, 1), c(1, 1, 1), fx), fy), fz);
}
const sgnpow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);

/** Monotone cubic curve through [[x,y],...] (x strictly increasing). */
function makeCurve(pts) {
  const n = pts.length, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

function colorize(g, color, rng, vary = 0.05) {
  const c = new THREE.Color(color);
  const f = 1 - vary + rng() * vary * 2;
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r * f; arr[i * 3 + 1] = c.g * f; arr[i * 3 + 2] = c.b * f; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
}
function mergeGeos(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}

// ───────────────────────── landmass layout (traced from the reference images) ─────────────────────────
// Each polyline is [px, py] in reference-image pixels. hd = half depth (z), zo = z offset,
// pal = terrain | cave | dark, dish = pond hollows [{x0,x1,d}] in image px.
const PIECES = [
  { id: 'groundLeft', pal: 'terrain', hd: 9.5, rough: 0.5, endLen: 0.9,
    top: [[40,424],[100,420],[190,422],[262,428]], bottom: [[40,505],[100,540],[170,556],[230,548],[262,505]] },
  { id: 'lowerFloor', pal: 'cave', hd: 9, rough: 0.35, endLen: 1.0,
    top: [[255,502],[320,506],[420,501],[520,506],[620,496],[700,492]], bottom: [[255,552],[330,562],[430,557],[520,550],[620,542],[700,522]] },
  { id: 'slabMid1', pal: 'terrain', hd: 9, rough: 0.45, endLen: 0.9,
    top: [[285,432],[330,416],[390,409],[450,416],[490,401],[535,396]], bottom: [[285,458],[340,474],[420,484],[500,464],[535,442]] },
  { id: 'slabMid2', pal: 'terrain', hd: 9, rough: 0.45, endLen: 0.9, dish: [{ x0: 738, x1: 822, d: 1.4 }],
    top: [[555,393],[590,410],[630,416],[665,393],[690,386],[715,400],[740,428],[790,428],[835,422]], bottom: [[555,440],[600,456],[700,462],[780,454],[835,436]] },
  { id: 'pillarMid', pal: 'dark', hd: 5, rough: 0.5, endLen: 1.2,
    top: [[520,337],[560,331],[605,346]], bottom: [[520,482],[560,497],[605,482]] },
  { id: 'groundRight', pal: 'terrain', hd: 9.5, rough: 0.55, endLen: 0.9,
    top: [[895,425],[940,406],[975,371],[1010,346],[1040,364],[1075,393],[1100,386],[1150,399],[1200,411],[1260,403],[1300,409],[1360,421],[1420,413],[1490,399],[1540,399],[1600,399],[1650,397],[1692,396]],
    bottom: [[895,472],[925,522],[990,562],[1080,554],[1200,547],[1320,552],[1450,547],[1560,532],[1640,520],[1692,470]] },
  { id: 'upperLeftIsland', pal: 'terrain', hd: 8, rough: 0.45, endLen: 1.4,
    top: [[120,247],[160,240],[230,247],[300,241],[360,234],[410,249],[435,256]], bottom: [[120,264],[160,302],[220,322],[290,334],[360,332],[400,307],[435,272]] },
  { id: 'pillarL1', pal: 'dark', hd: 4.5, rough: 0.45, endLen: 1.0,
    top: [[140,285],[180,300],[215,318]], bottom: [[140,420],[180,424],[215,423]] },
  { id: 'pillarL2', pal: 'dark', hd: 5, rough: 0.45, endLen: 1.0,
    top: [[340,326],[372,330],[410,312]], bottom: [[340,424],[375,428],[410,422]] },
  { id: 'rockBackL', pal: 'dark', hd: 4.2, zo: -3.5, rough: 0.5, endLen: 1.2,
    top: [[345,262],[375,192],[415,202]], bottom: [[345,332],[380,337],[415,302]] },
  { id: 'spire', pal: 'dark', hd: 3.6, rough: 0.4, endLen: 1.0,
    top: [[500,206],[530,191],[560,206]], bottom: [[500,332],[530,340],[560,332]] },
  { id: 'spireTip', pal: 'terrain', hd: 3.2, rough: 0.3, endLen: 0.8,
    top: [[490,162],[512,151],[538,163]], bottom: [[490,172],[512,198],[538,173]] },
  { id: 'bowlIsland', pal: 'terrain', hd: 7.5, rough: 0.4, endLen: 1.0,
    top: [[555,291],[600,286],[660,285],[712,291]], bottom: [[555,311],[590,346],[640,353],[690,336],[712,303]] },
  { id: 'rockBackBowl', pal: 'dark', hd: 4.5, zo: -3.6, rough: 0.45, endLen: 1.0,
    top: [[595,264],[640,247],[690,264]], bottom: [[595,294],[640,294],[690,294]] },
  { id: 'diamondIsland', pal: 'terrain', hd: 6, rough: 0.4, endLen: 1.0,
    top: [[620,171],[650,141],[680,111],[715,139],[745,166]], bottom: [[620,177],[650,191],[690,201],[725,186],[745,171]] },
  { id: 'rampIsland', pal: 'terrain', hd: 7.5, rough: 0.45, endLen: 1.0,
    top: [[825,259],[870,251],[910,256],[950,233],[990,201],[1030,183],[1052,197]], bottom: [[825,271],[850,321],[900,351],[960,356],[1020,331],[1052,241]] },
  { id: 'pondBasin', pal: 'terrain', hd: 7.2, rough: 0.3, endLen: 1.0, dish: [{ x0: 1018, x1: 1196, d: 1.7 }],
    top: [[1000,345],[1060,339],[1130,335],[1190,341],[1212,349]], bottom: [[1000,361],[1060,373],[1130,373],[1190,363],[1212,353]] },
  { id: 'rimBack', pal: 'dark', hd: 2.6, zo: -6.4, rough: 0.45, endLen: 1.0,
    top: [[1040,322],[1100,314],[1195,324]], bottom: [[1040,350],[1100,350],[1195,350]] },
  { id: 'ledgeIsland', pal: 'terrain', hd: 7, rough: 0.4, endLen: 1.0,
    top: [[1195,293],[1240,286],[1290,263],[1340,246]], bottom: [[1195,311],[1230,341],[1290,353],[1335,336],[1340,262]] },
  { id: 'hangingRock', pal: 'dark', hd: 5.5, zo: -2, rough: 0.5, endLen: 1.2,
    top: [[1215,162],[1260,177],[1330,202],[1385,236]], bottom: [[1215,202],[1250,262],[1290,332],[1330,352],[1385,264]] },
  { id: 'islandUR', pal: 'terrain', hd: 6.5, rough: 0.4, endLen: 1.0,
    top: [[1130,126],[1160,113],[1215,116],[1262,126]], bottom: [[1130,141],[1170,171],[1215,166],[1262,141]] },
  { id: 'slabA', pal: 'terrain', hd: 6, rough: 0.35, endLen: 1.0,
    top: [[1372,239],[1410,206],[1460,161],[1500,126],[1525,119]], bottom: [[1372,256],[1415,236],[1465,196],[1505,161],[1525,136]] },
  { id: 'slabB', pal: 'dark', hd: 4.5, zo: -2.5, rough: 0.4, endLen: 1.0,
    top: [[1405,216],[1440,201],[1480,171],[1540,181],[1562,183]], bottom: [[1405,236],[1440,236],[1490,226],[1540,209],[1562,191]] },
  { id: 'farRight', pal: 'terrain', hd: 3.6, rough: 0.3, endLen: 0.8,
    top: [[1588,223],[1610,215],[1632,223]], bottom: [[1588,233],[1610,256],[1632,233]] },
];

const QUALITY = {
  high:   { spacing: 0.7, ring: 28, density: 1.0 },
  medium: { spacing: 1.0, ring: 24, density: 0.6 },
  low:    { spacing: 1.5, ring: 16, density: 0.3 },
};
const P_EXP = 0.5;   // superellipse shaping of the cross-section (0.5 -> squarish rounded)

// ───────────────────────── main builder ─────────────────────────
export function buildOutpost(opts = {}) {
  const Q = QUALITY[opts.quality || 'high'] || QUALITY.high;
  const seed = opts.seed ?? 7;
  const rng = mulberry32(seed);
  const group = new THREE.Group(); group.name = 'OutpostMap';
  const colliders = [];            // {min:[x,y,z], max:[x,y,z], tag}
  const pieceInfo = {};            // id -> analytic helpers
  const spikePts = [], rockPts = [], pebblePts = [], bushPts = [];
  let triCount = 0;

  const landMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
  const structMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.02 });

  // ---- landmass tube ----
  function buildPiece(def, pieceSeed) {
    const topC = makeCurve(def.top.map(([a, b]) => [px2x(a), py2y(b)]));
    const botC = makeCurve(def.bottom.map(([a, b]) => [px2x(a), py2y(b)]));
    const xl = px2x(def.top[0][0]), xr = px2x(def.top[def.top.length - 1][0]);
    const zo = def.zo || 0;
    const dishes = (def.dish || []).map((d) => ({ x0: px2x(d.x0), x1: px2x(d.x1), d: d.d }));
    const dishAt = (x) => { let s = 0; for (const d of dishes) { if (x > d.x0 && x < d.x1) { const t = (x - d.x0) / (d.x1 - d.x0); s += d.d * Math.sin(Math.PI * t) ** 0.6; } } return s; };

    function col(x) {                       // analytic column parameters (no per-vertex noise)
      const e = clamp(Math.min(x - xl, xr - x) / def.endLen, 0, 1);
      const s = Math.max(0.04, Math.sqrt(1 - (1 - e) * (1 - e)));
      const yt = topC(x), yb = botC(x);
      const h = Math.max(0.45, (yt - yb) / 2) * s, ym = (yt + yb) / 2;
      const D = def.hd * (0.86 + 0.14 * noise3(x * 0.09, pieceSeed, 3.3, seed)) * s;
      return { yt, yb, ym, h, D, s };
    }
    const topY = (x, z) => {
      if (x < xl || x > xr) return -Infinity;
      const c = col(x), zr = Math.abs((z - zo) / c.D); if (zr >= 1) return -Infinity;
      return c.ym + c.h * Math.pow(1 - Math.pow(zr, 4), 0.25) - dishAt(x) * (1 - zr * zr);
    };
    const botY = (x, z) => {
      if (x < xl || x > xr) return Infinity;
      const c = col(x), zr = Math.abs((z - zo) / c.D); if (zr >= 1) return Infinity;
      return c.ym - c.h * Math.pow(1 - Math.pow(zr, 4), 0.25);
    };

    const nx = Math.max(6, Math.round((xr - xl) / Q.spacing)), M = Q.ring;
    const pos = new Float32Array((nx + 1) * M * 3);
    for (let i = 0; i <= nx; i++) {
      const x = xl + ((xr - xl) * i) / nx, c = col(x), dsh = dishAt(x);
      for (let j = 0; j < M; j++) {
        const th = (2 * Math.PI * j) / M, ly = sgnpow(Math.sin(th), P_EXP), lz = sgnpow(Math.cos(th), P_EXP);
        let y = c.ym + c.h * ly, z = zo + c.D * lz;
        if (dsh > 0 && ly > 0.3) y -= dsh * (1 - lz * lz) * smooth(clamp((ly - 0.3) / 0.5, 0, 1));
        // radial facet noise (calmer on the walkable top)
        const dy = ly, dz = lz, len = Math.hypot(dy, dz) || 1;
        const n = (noise3(x * 0.3, y * 0.3, z * 0.3, pieceSeed + seed) - 0.5) * 2 * def.rough * (dy / len > 0.75 ? 0.55 : 1) * Math.min(1, c.s * 1.4);
        y += (dy / len) * n; z += (dz / len) * n;
        const xx = x + (noise3(x * 0.4, y * 0.4, z * 0.4, pieceSeed + 99) - 0.5) * 0.5 * Math.min(1, c.s * 1.4);
        const o = (i * M + j) * 3; pos[o] = xx; pos[o + 1] = y; pos[o + 2] = z;
      }
    }
    const idx = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < M; j++) {
      const a = i * M + j, b = i * M + ((j + 1) % M), c2 = (i + 1) * M + j, d = (i + 1) * M + ((j + 1) % M);
      idx.push(a, c2, b, b, c2, d);
    }
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    g = g.toNonIndexed();
    // make sure faces point outward
    let p = g.attributes.position.array, vote = 0;
    const A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3(), N = new THREE.Vector3(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3();
    const triN = (t) => {
      A.fromArray(p, t * 9); B.fromArray(p, t * 9 + 3); Cc.fromArray(p, t * 9 + 6);
      E1.subVectors(B, A); E2.subVectors(Cc, A); return N.crossVectors(E1, E2).normalize();
    };
    const T = p.length / 9;
    for (let t = 0; t < T; t++) { triN(t); const cx = (A.x + B.x + Cc.x) / 3, cy = (A.y + B.y + Cc.y) / 3, cz = (A.z + B.z + Cc.z) / 3; const ym = col(clamp(cx, xl, xr)).ym; vote += N.y * (cy - ym) + N.z * (cz - zo); }
    if (vote < 0) for (let t = 0; t < T; t++) { const a = t * 9 + 3, b = t * 9 + 6; for (let q = 0; q < 3; q++) { const tmp = p[a + q]; p[a + q] = p[b + q]; p[b + q] = tmp; } }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
    p = g.attributes.position.array;

    // vertex colours + decoration candidates
    const colArr = new Float32Array(p.length), cTmp = new THREE.Color(), pal = def.pal;
    const baseSoil = new THREE.Color(pal === 'dark' ? C.darkRock : C.soil), under = new THREE.Color(pal === 'dark' ? C.deepShadow : C.shadow);
    const topInterior = new THREE.Color(pal === 'dark' ? C.darkRockTop : pal === 'cave' ? C.caveTop : C.soilLight);
    const grassA = new THREE.Color(C.grass), grassB = new THREE.Color(C.grassDark);
    const nrm = g.attributes.normal.array;
    for (let t = 0; t < T; t++) {
      const nxv = nrm[t * 9], nyv = nrm[t * 9 + 1], nzv = nrm[t * 9 + 2];
      const cx = (p[t * 9] + p[t * 9 + 3] + p[t * 9 + 6]) / 3, cy = (p[t * 9 + 1] + p[t * 9 + 4] + p[t * 9 + 7]) / 3, cz = (p[t * 9 + 2] + p[t * 9 + 5] + p[t * 9 + 8]) / 3;
      const cc = col(clamp(cx, xl, xr)), zr = Math.abs((cz - zo) / Math.max(0.5, cc.D));
      const v = 0.9 + noise3(cx * 0.8, cy * 0.8, cz * 0.8, pieceSeed) * 0.2;
      let isGrass = false;
      if (nyv > 0.55 && pal === 'terrain') {
        if (nyv > 0.86 && zr < 0.5 + (noise3(cx * 0.25, 4.4, cz * 0.25, pieceSeed) - 0.5) * 0.3) cTmp.copy(topInterior); else { isGrass = true; cTmp.copy(grassA).lerp(grassB, noise3(cx * 0.5, cz * 0.5, cy * 0.5, pieceSeed + 5)); }
      } else if (nyv > 0.55) cTmp.copy(topInterior);
      else if (nyv < -0.3) cTmp.copy(under);
      else { cTmp.copy(baseSoil).lerp(under, clamp(0.35 - nyv, 0, 1) * 0.6); }
      cTmp.multiplyScalar(v);
      for (let k = 0; k < 3; k++) { colArr[t * 9 + k * 3] = cTmp.r; colArr[t * 9 + k * 3 + 1] = cTmp.g; colArr[t * 9 + k * 3 + 2] = cTmp.b; }
      const pt = { x: cx, y: cy, z: cz, nx: nxv, ny: nyv, nz: nzv };
      if (isGrass && (zr > 0.4 || nyv < 0.93) && rng() < 0.6 * Q.density) { spikePts.push(pt); if (rng() < 0.6) spikePts.push({ ...pt, x: pt.x + (rng() - 0.5) * 0.5, z: pt.z + (rng() - 0.5) * 0.5 }); }
      if (Math.abs(nyv) < 0.75 && zr > 0.3 && pal !== 'cave' && rng() < 0.035 * Q.density) rockPts.push(pt);
      if (nyv > 0.9 && pal !== 'dark' && rng() < 0.008 * Q.density) pebblePts.push(pt);
      if (isGrass && nyv > 0.85 && zr > 0.5 && rng() < 0.006) bushPts.push(pt);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    const mesh = new THREE.Mesh(g, landMat); mesh.name = 'land_' + def.id; mesh.castShadow = true; mesh.receiveShadow = true;
    group.add(mesh); triCount += T;

    // collision slices: 1.5 m in x, 3 z-bands, conservative (shrunk) thickness
    const step = 1.5, bands = [[-0.97, -0.55], [-0.55, 0.55], [0.55, 0.97]];
    for (let x = xl; x < xr - 0.01; x += step) {
      const xa = x, xb = Math.min(xr, x + step);
      for (const [b0, b1] of bands) {
        let top = Infinity, bot = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (const xs of [xa, (xa + xb) / 2, xb]) {
          const c = col(clamp(xs, xl + 0.01, xr - 0.01)), zA = zo + c.D * b0, zB = zo + c.D * b1;
          const zOut = Math.abs(b0) > Math.abs(b1) ? zA : zB;
          top = Math.min(top, topY(xs, zOut)); bot = Math.max(bot, botY(xs, zOut));
          z0 = Math.min(z0, zA); z1 = Math.max(z1, zB);
        }
        if (isFinite(top) && isFinite(bot) && top - bot > 0.3) colliders.push({ min: [xa, bot, z0], max: [xb, top - (def.rough * 0.25), z1], tag: 'terrain' });
      }
    }
    pieceInfo[def.id] = { xl, xr, zo, topY, botY, def };
  }
  PIECES.forEach((d, i) => buildPiece(d, i * 17 + 3));

  const surfaceYAt = (x, z = 0) => { let best = -Infinity; for (const id in pieceInfo) best = Math.max(best, pieceInfo[id].topY(x, z)); return best; };

  // ───────────────────────── structures (concrete bunker + wooden log fort) ─────────────────────────
  function makeStruct(name) {
    const geos = [], cols = [];
    const api = {
      box(x0, y0, z0, x1, y1, z1, color, tag = 'solid', collide = true) {
        const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed();
        g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.deleteAttribute('uv'); colorize(g, color, rng, 0.04); geos.push(g);
        if (collide) cols.push({ min: [x0, y0, z0], max: [x1, y1, z1], tag });
      },
      plank(cx, cy, cz, len, thick, wide, ang, color) {      // decorative diagonal plank in the XY plane
        const g = new THREE.BoxGeometry(len, wide, thick).toNonIndexed(); g.rotateZ(ang); g.translate(cx, cy, cz); g.deleteAttribute('uv'); colorize(g, color, rng, 0.06); geos.push(g);
      },
      logX(xa, xb, y, z, r) { api._log(xa, xb, y, z, r, 'x'); },
      logZ(za, zb, y, x, r) { api._log(za, zb, y, x, r, 'z'); },
      _log(a, b, y, other, r, axis) {
        const len = b - a, g = new THREE.CylinderGeometry(r, r, len, 10, 1).toNonIndexed();
        if (axis === 'x') { g.rotateZ(Math.PI / 2); g.translate((a + b) / 2, y, other); } else { g.rotateX(Math.PI / 2); g.translate(other, y, (a + b) / 2); }
        g.deleteAttribute('uv');
        const f = 0.88 + rng() * 0.2, side = new THREE.Color(C.wood).multiplyScalar(f), cap = new THREE.Color(C.woodEnd).multiplyScalar(f);
        const n = g.attributes.position.count, arr = new Float32Array(n * 3);
        for (const grp of g.groups) { const cc = grp.materialIndex === 0 ? side : cap; for (let v = grp.start; v < grp.start + grp.count; v++) { arr[v * 3] = cc.r; arr[v * 3 + 1] = cc.g; arr[v * 3 + 2] = cc.b; } }
        g.clearGroups(); g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); geos.push(g);
        const bx = axis === 'x' ? [a, y - r, other - r, b, y + r, other + r] : [other - r, y - r, a, other + r, y + r, b];
        cols.push({ min: [bx[0] + 0.04, bx[1] + 0.04, bx[2] + 0.04], max: [bx[3] - 0.04, bx[4] - 0.04, bx[5] - 0.04], tag: 'wood' });
      },
      finish() {
        const m = new THREE.Mesh(mergeGeos(geos), structMat); m.name = name; m.castShadow = true; m.receiveShadow = true; group.add(m);
        triCount += m.geometry.attributes.position.count / 3; colliders.push(...cols);
      },
    };
    return api;
  }

  // ---- concrete bunker (upper-left island). Enterable room + open roof courtyard. ----
  const bunker = (() => {
    const s = makeStruct('structure_ConcreteBunker');
    const cx = px2x(255), W = 11.6, hw = W / 2, Dz = 4.6, t = 0.8, H = 6.7;
    const base = pieceInfo.upperLeftIsland.topY(cx, 0) - 0.35, x0 = cx - hw, x1 = cx + hw, fy = base + 0.5;
    const K = C.concrete, KD = C.concreteDark;
    s.box(x0, base - 0.6, -Dz, x1, fy, Dz, KD);                                   // floor slab (buried)
    // slit wall helper: three horizontal slits y 3.5..4.5
    const slitXs = [cx - 3.6, cx, cx + 3.6], sw = 1.8;
    const slitWall = (z0, z1) => {
      s.box(x0, fy, z0, x1, fy + 3.0, z1, K);                                     // below slits
      s.box(x0, fy + 4.0, z0, x1, base + H, z1, K);                               // above slits
      let xa = x0;
      for (const sx of slitXs) { s.box(xa, fy + 3.0, z0, sx - sw / 2, fy + 4.0, z1, K); xa = sx + sw / 2; }
      s.box(xa, fy + 3.0, z0, x1, fy + 4.0, z1, K);
    };
    slitWall(Dz - t, Dz); slitWall(-Dz, -Dz + t);                                 // front + back walls
    s.box(x0, fy, -Dz + t, x0 + t, base + H, Dz - t, K);                          // left wall (solid)
    s.box(x1 - t, fy, -Dz + t, x1, fy + 0.0, Dz - t, K, 'solid', false);
    s.box(x1 - t, fy, -Dz + t, x1, base + H, -1.6, K);                            // right wall: door gap z -1.6..1.6, h 3.4
    s.box(x1 - t, fy, 1.6, x1, base + H, Dz - t, K);
    s.box(x1 - t, fy + 3.4, -1.6, x1, base + H, 1.6, K);
    s.box(x0 - 0.2, base + H, -Dz - 0.2, x1 + 0.2, base + H + 0.6, Dz + 0.2, KD); // roof slab
    const ry = base + H + 0.6;
    s.box(x0, ry, -Dz, x1, ry + 0.12, Dz, C.sand, 'sand');                        // sand deck (courtyard)
    s.box(x0 - 0.2, ry, Dz - 0.4, x1 + 0.2, ry + 1.3, Dz + 0.2, K);               // parapet front
    s.box(x0 - 0.2, ry, -Dz - 0.2, x1 + 0.2, ry + 1.3, -Dz + 0.4, K);             // parapet back
    s.box(x0 - 0.2, ry, -Dz + 0.4, x0 + 0.4, ry + 1.3, Dz - 0.4, K);              // parapet left
    s.box(x1 - 0.4, ry, -Dz + 0.4, x1 + 0.2, ry + 1.3, -1.8, K);                  // parapet right (gap = roof entry)
    s.box(x1 - 0.4, ry, 1.8, x1 + 0.2, ry + 1.3, Dz - 0.4, K);
    for (const [px, pz] of [[x0, -Dz], [x0, Dz], [x1, -Dz], [x1, Dz]]) s.box(px - 0.5, ry, pz - 0.5, px + 0.5, ry + 2.0, pz + 0.5, KD);  // corner posts
    s.box(cx - 4.2, ry + 0.12, -1.2, cx - 2.8, ry + 0.9, 0.2, KD);                // roof vent boxes
    s.box(cx + 2.6, ry + 0.12, 1.4, cx + 3.9, ry + 1.0, 2.7, KD);
    for (let k = 0; k < 6; k++) s.box(x1 + 0.3 + (k % 2) * 0.1, base + 0.35 + Math.floor(k / 3) * 0.5, 2.4 + (k % 3) * 0.95 - (k < 3 ? 0 : 0.45), x1 + 1.0 + (k % 2) * 0.1, base + 0.85 + Math.floor(k / 3) * 0.5, 3.2 + (k % 3) * 0.95 - (k < 3 ? 0 : 0.45), '#B09A70', 'sandbag');   // sandbags near door
    s.box(cx - 0.12, ry + 0.12, -0.12, cx + 0.12, ry + 3.6, 0.12, '#55595C', 'antenna', false);
    s.finish();
    return { cx, x0, x1, base, floorY: fy, roofY: ry + 0.12, doorX: x1 };
  })();

  // ---- wooden log fort (right end plateau) ----
  const fort = (() => {
    const s = makeStruct('structure_WoodenFort');
    const x0 = px2x(1510), x1 = x0 + 10.8, cx = (x0 + x1) / 2, Dz = 4.2, r = 0.45, pitch = 0.84;
    const base = pieceInfo.groundRight.topY(cx, 0) - 0.25, rows = 8;
    const y = (k) => base + r + k * pitch;
    const gapsFront = [cx - 3.2, cx, cx + 3.2].map((c) => [c - 0.8, c + 0.8]);
    const segs = (a, b, gaps) => { const out = []; let p = a; for (const [g0, g1] of gaps) { if (g0 > p) out.push([p, g0]); p = Math.max(p, g1); } if (p < b) out.push([p, b]); return out; };
    for (let k = 0; k < rows; k++) {
      const even = k % 2 === 0, yy = y(k), win = k === 4 || k === 5;
      const fa = even ? x0 - 0.6 : x0 + 0.45, fb = even ? x1 + 0.6 : x1 - 0.45;
      for (const z of [Dz, -Dz]) for (const [a, b] of segs(fa, fb, win ? gapsFront : [])) s.logX(a, b, yy, z, r);
      const sa = even ? -Dz + 0.45 : -Dz - 0.6, sb = even ? Dz - 0.45 : Dz + 0.6;
      const doorGap = k <= 3 ? [[-1.3, 1.3]] : win ? [[-1.0, 1.0]] : [];
      for (const [a, b] of segs(sa, sb, doorGap)) s.logZ(a, b, yy, x0, r);        // left wall (door at rows 0-3)
      for (const [a, b] of segs(sa, sb, win ? [[-1.0, 1.0]] : [])) s.logZ(a, b, yy, x1, r);
    }
    const roofY = y(rows);
    for (let x = x0 + 0.2; x <= x1 - 0.2; x += pitch) s.logZ(-Dz - 0.6, Dz + 0.6, roofY, x, r);   // roof deck
    const py = y(rows + 1);
    for (const z of [Dz, -Dz]) s.logX(x0 - 0.6, x1 + 0.6, py, z, r);               // parapet
    for (const x of [x0, x1]) s.logZ(-Dz - 0.6, Dz + 0.6, py, x, r);
    s.plank(cx - 0.1, base + 2.0, Dz + 0.7, 7.0, 0.22, 0.38, 0.62, C.wood);          // X brace on the front
    s.plank(cx - 0.1, base + 2.0, Dz + 0.7, 7.0, 0.22, 0.38, -0.62, C.wood);
    s.finish();
    return { x0, x1, cx, base, roofY: roofY + r + 0.1, doorX: x0 };
  })();

  // ───────────────────────── decoration (instanced) ─────────────────────────
  const up = new THREE.Vector3(0, 1, 0), tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), mtx = new THREE.Matrix4();
  const decoGroup = new THREE.Group(); decoGroup.name = 'decor'; group.add(decoGroup);
  const deco = [];    // keep for baking: {mesh, trisPer}
  function makeInstanced(geo, pts, colorFn, matFn, name, flat = true) {
    if (!pts.length) return;
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: flat }), pts.length);
    pts.forEach((p, i) => { matFn(p, mtx); m.setMatrixAt(i, mtx); m.setColorAt(i, colorFn(p)); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.name = name; m.castShadow = false; m.receiveShadow = true; decoGroup.add(m);
    const trisPer = (geo.index ? geo.index.count : geo.attributes.position.count) / 3; triCount += trisPer * pts.length; deco.push({ mesh: m, trisPer });
  }
  const gA = new THREE.Color(C.grass), gB = new THREE.Color(C.grassDark), rk = new THREE.Color(C.rock);
  const spikeGeo = new THREE.ConeGeometry(0.15, 0.7, 4, 1, true); spikeGeo.translate(0, 0.35, 0);
  makeInstanced(spikeGeo, spikePts, () => gA.clone().lerp(gB, rng()).multiplyScalar(0.9 + rng() * 0.25), (p, m) => {
    tmpV.set(p.nx, p.ny, p.nz); tmpQ.setFromUnitVectors(up, up.clone().lerp(tmpV, 0.45).normalize()); tmpQ2.setFromAxisAngle(up, rng() * 6.28); tmpQ.multiply(tmpQ2);
    const s = 0.7 + rng() * 0.9; m.compose(tmpV.set(p.x, p.y - 0.04, p.z), tmpQ, tmpS.set(s, 0.6 + rng() * 1.2, s));
  }, 'grass_spikes');
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockFn = (p, m) => {
    tmpV.set(p.nx, p.ny, p.nz); tmpQ.setFromUnitVectors(up, tmpV); tmpQ2.setFromEuler(new THREE.Euler(rng() * 3, rng() * 3, rng() * 3)); tmpQ.multiply(tmpQ2);
    const s = 0.25 + rng() * 0.55; m.compose(tmpV.set(p.x + p.nx * 0.1, p.y + p.ny * 0.1, p.z + p.nz * 0.1), tmpQ, tmpS.set(s * (0.8 + rng() * 0.6), s * (0.6 + rng() * 0.5), s));
  };
  const rockCol = () => rk.clone().multiplyScalar(0.8 + rng() * 0.35);
  makeInstanced(rockGeo, rockPts, rockCol, rockFn, 'cliff_rocks');
  makeInstanced(rockGeo, pebblePts, rockCol, (p, m) => { tmpQ.setFromEuler(new THREE.Euler(rng() * 3, rng() * 3, rng() * 3)); const s = 0.15 + rng() * 0.3; m.compose(tmpV.set(p.x, p.y + s * 0.2, p.z), tmpQ, tmpS.set(s, s * 0.7, s * 1.1)); }, 'pebbles');
  // bushes: shuffle and keep up to 26
  for (let i = bushPts.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [bushPts[i], bushPts[j]] = [bushPts[j], bushPts[i]]; }
  makeInstanced(new THREE.IcosahedronGeometry(1, 1), bushPts.slice(0, Math.round(26 * Math.max(0.4, Q.density))), () => gA.clone().multiplyScalar(0.85 + rng() * 0.3), (p, m) => {
    tmpQ.setFromAxisAngle(up, rng() * 6.28); const s = 0.5 + rng() * 0.45; m.compose(tmpV.set(p.x, p.y + s * 0.25, p.z), tmpQ, tmpS.set(s, s * 0.7, s));
  }, 'bushes');

  // ───────────────────────── water (two shallow pools) ─────────────────────────
  const waters = [];
  const waterMat = new THREE.MeshStandardMaterial({ color: C.water, transparent: true, opacity: 0.78, roughness: 0.18, metalness: 0.1, depthWrite: false });
  const waterVolumes = [];
  function addWater(name, x0, x1, y, zHalf, depth) {
    const g = new THREE.PlaneGeometry(x1 - x0, zHalf * 2, 22, 10); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, 0);
    const m = new THREE.Mesh(g, waterMat); m.name = name; m.receiveShadow = true; group.add(m);
    waters.push({ g, base: Float32Array.from(g.attributes.position.array) });
    waterVolumes.push({ name, min: [x0, y - depth, -zHalf], max: [x1, y, zHalf], drag: 0.55, jetpackMult: 0.6 });
    triCount += 22 * 10 * 2;
  }
  {
    const pu = pieceInfo.pondBasin.topY(px2x(1110), 0), pl = pieceInfo.slabMid2.topY(px2x(780), 0);
    addWater('pond_upper', px2x(1040), px2x(1180), pu + 0.9, 4.2, 0.9);
    addWater('pool_low', px2x(742), px2x(820), pl + 0.7, 4.6, 0.7);
  }

  // ───────────────────────── gameplay data ─────────────────────────
  const bounds = { min: [-62, -16, -11], max: [62, 36, 11] };
  const killY = -14;
  // place a point on top of a SPECIFIC landmass (so stacked islands never confuse the height lookup)
  const on = (id, x, z = 0, lift = 1.1) => { const y = pieceInfo[id].topY(x, z); return { x, y: (isFinite(y) ? y : surfaceYAt(x, z)) + lift, z }; };
  const spawns = [
    { team: 'blue', ...on('groundLeft', -55, -3) }, { team: 'blue', ...on('groundLeft', -50, 4) }, { team: 'blue', ...on('slabMid1', -35, 2) },
    { team: 'blue', x: bunker.cx, y: bunker.floorY + 1.1, z: 0 }, { team: 'blue', ...on('lowerFloor', -30, -4) },
    { team: 'red', ...on('groundRight', 40, 3) }, { team: 'red', ...on('groundRight', 36, -3) }, { team: 'red', x: fort.cx, y: fort.base + 1.6, z: 0 },
    { team: 'red', ...on('groundRight', 30, -3) }, { team: 'red', ...on('ledgeIsland', 27, 2) },
    { team: 'any', ...on('groundRight', 9, 0) }, { team: 'any', ...on('bowlIsland', -17, 0) }, { team: 'any', ...on('groundRight', 3, 4) },
    { team: 'any', ...on('slabMid2', -18, 3) }, { team: 'any', ...on('islandUR', 21, 0) }, { team: 'any', ...on('rampIsland', 4, 0) },
    { team: 'any', ...on('slabA', 40, 0) },
  ];
  const pickups = [
    { type: 'health', ...on('groundLeft', -50, 0, 0.8) }, { type: 'health', ...on('slabMid1', -30, 0, 0.8) }, { type: 'health', ...on('bowlIsland', -17, 0, 0.8) },
    { type: 'health', x: bunker.cx - 3, y: bunker.floorY + 0.8, z: 2 }, { type: 'health', x: fort.cx + 2, y: fort.base + 1.2, z: -2 },
    { type: 'health', ...on('ledgeIsland', 27, -2, 0.8) }, { type: 'health', ...on('groundRight', 34, 3, 0.8) }, { type: 'health', ...on('lowerFloor', -24, 0, 0.8) },
    { type: 'boostTank', ...on('diamondIsland', -13.5, 0, 0.8) }, { type: 'boostTank', ...on('spireTip', -25, 0, 0.8) }, { type: 'boostTank', ...on('islandUR', 21.5, 0, 0.8) },
    { type: 'boostTank', ...on('farRight', 50, 0, 0.8) }, { type: 'boostTank', ...on('rampIsland', 4, 0, 0.8) },
    { type: 'weapon', weapon: 'sniper', x: bunker.cx, y: bunker.roofY + 0.7, z: 0 },
    { type: 'weapon', weapon: 'rocket', x: fort.cx, y: fort.roofY + 0.7, z: 0 },
    { type: 'weapon', weapon: 'shotgun', ...on('lowerFloor', -34, 0, 0.8) },
    { type: 'weapon', weapon: 'ak47', ...on('groundRight', 8.8, 0, 0.8) },
    { type: 'weapon', weapon: 'magnum', ...on('bowlIsland', -17, 3, 0.8) },
    { type: 'weapon', weapon: 'flamethrower', ...on('groundRight', 40, 0, 0.8) },
    { type: 'grenades', ...on('groundRight', 30, 2, 0.8) }, { type: 'grenades', ...on('groundLeft', -45, -2, 0.8) },
    { type: 'shield', ...on('ledgeIsland', 27, 3, 0.8) }, { type: 'powerBoost', ...on('slabA', 40, 0, 0.8) },
  ];
  // slope-aware pickups on islands that have a different top profile: re-snap anything that landed on -Infinity
  for (const p of [...spawns, ...pickups]) if (!isFinite(p.y)) p.y = 5;

  // ───────────────────────── collision helpers ─────────────────────────
  const CELL = 4, hash = new Map();
  colliders.forEach((b, i) => {
    for (let ix = Math.floor(b.min[0] / CELL); ix <= Math.floor(b.max[0] / CELL); ix++)
      for (let iy = Math.floor(b.min[1] / CELL); iy <= Math.floor(b.max[1] / CELL); iy++) {
        const k = ix + ',' + iy; (hash.get(k) || hash.set(k, []).get(k)).push(i);
      }
  });
  /** Returns the collider boxes overlapping an AABB. Use for capsule/box character collision. */
  function queryBoxes(min, max) {
    const seen = new Set(), out = [];
    for (let ix = Math.floor(min[0] / CELL); ix <= Math.floor(max[0] / CELL); ix++)
      for (let iy = Math.floor(min[1] / CELL); iy <= Math.floor(max[1] / CELL); iy++) {
        const l = hash.get(ix + ',' + iy); if (!l) continue;
        for (const i of l) { if (seen.has(i)) continue; seen.add(i); const b = colliders[i];
          if (b.max[0] > min[0] && b.min[0] < max[0] && b.max[1] > min[1] && b.min[1] < max[1] && b.max[2] > min[2] && b.min[2] < max[2]) out.push(b); }
      }
    return out;
  }
  const solidAt = (x, y, z) => queryBoxes([x - 0.01, y - 0.01, z - 0.01], [x + 0.01, y + 0.01, z + 0.01]).length > 0;

  // ───────────────────────── lights, sky, backdrop ─────────────────────────
  function setupEnvironment(scene, o = {}) {
    const shadows = o.shadows !== false, size = o.shadowMapSize || 2048;
    const added = [];
    scene.background = new THREE.Color(0xaec3d1); scene.fog = new THREE.Fog(0xaec3d1, 90, 260);
    const hemi = new THREE.HemisphereLight(0xdfeaf2, 0x6b5a45, 1.05); scene.add(hemi); added.push(hemi);
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(30, 70, 45); sun.target.position.set(0, 5, 0);
    if (shadows) { sun.castShadow = true; sun.shadow.mapSize.set(size, size); const sc = sun.shadow.camera; sc.left = -75; sc.right = 75; sc.top = 45; sc.bottom = -30; sc.near = 10; sc.far = 220; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; }
    scene.add(sun, sun.target); added.push(sun, sun.target);
    // distant mountains for depth (cheap, fogged)
    const mg = new THREE.Group(); mg.name = 'backdrop'; const r2 = mulberry32(seed + 1234);
    for (let i = 0; i < 9; i++) {
      const g = new THREE.IcosahedronGeometry(1, 2), pa = g.attributes.position;
      for (let v = 0; v < pa.count; v++) { const x = pa.getX(v), y = pa.getY(v), z = pa.getZ(v), n = 0.75 + noise3(x * 2 + i, y * 2, z * 2, 5) * 0.5; pa.setXYZ(v, x * n, Math.max(y, -0.2) * n, z * n); }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g.toNonIndexed(), new THREE.MeshStandardMaterial({ color: new THREE.Color(0x8497a6).lerp(new THREE.Color(0xaec3d1), 0.1 + r2() * 0.35), flatShading: true, roughness: 1 }));
      m.scale.set(26 + r2() * 20, 12 + r2() * 14, 14 + r2() * 8); m.position.set(-110 + i * 28 + r2() * 12, -4 + r2() * 4, -95 - r2() * 45); mg.add(m);
    }
    scene.add(mg); added.push(mg);
    return { dispose() { added.forEach((a) => scene.remove(a)); } };
  }

  function update(dt, t) {
    for (const w of waters) {
      const a = w.g.attributes.position;
      for (let i = 0; i < a.count; i++) a.setY(i, w.base[i * 3 + 1] + Math.sin(w.base[i * 3] * 0.9 + t * 1.3) * 0.035 + Math.cos(w.base[i * 3 + 2] * 1.3 + t) * 0.025);
      a.needsUpdate = true;
    }
  }
  function dispose() { group.traverse((o) => { o.geometry?.dispose?.(); }); }

  return {
    group, colliders, queryBoxes, solidAt, surfaceYAt, spawns, pickups, waterVolumes, bounds, killY,
    setupEnvironment, update, dispose, deco,
    stats: { triangles: Math.round(triCount), colliderBoxes: colliders.length, spikes: spikePts.length, rocks: rockPts.length, pieces: PIECES.length, quality: opts.quality || 'high' },
    info: { bunker, fort, widthMeters: 114 },
  };
}
export default buildOutpost;
