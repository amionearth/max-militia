/**
 * MAX MILITIA — chibi base body + costume system (v2) — built from your reference render
 * ---------------------------------------------------------------------------
 * Base body: big smooth faceted head with slit eyes, compact muscular torso with chest V + 6-pack lines, stubby arms/legs,
 * black fingerless gloves, black belt, chunky angular black boots. Palette from the brief:
 *   skin #D9CBC0 / shadow #B8A99C, black #1E1E1E, charcoal #333333, marking brown #4A3F38.
 * Same API as v1:  const av = buildAvatar(loadout, { team });  scene.add(av.root);  av.equip(weapon);  av.update(dt, state)
 * Conventions: metres, feet at y=0, faces +Z, total height ~1.45 m (use a capsule ~0.40 radius x 1.45 high for collision).
 * Slots (all cosmetic): eyes, face, head, body, bottoms, boots, gloves, accessories[]  + colours: skin, hairColor, primary, secondary
 * Whole looks: OUTFITS[name]  ->  av.setLoadout(OUTFITS.soldier)
 * Hand-held guns are scaled by WEAPON_SCALE inside equip() so they sit right on the small body.
 */
import * as THREE from 'three';

export const SKIN_TONES = ['#D9CBC0', '#E9C9A9', '#D2A67E', '#B07C58', '#80553A', '#5A3A28'];
export const FLAME_COLORS = { orange: '#ff8a2a', blue: '#3db8ff', green: '#58ff7a', pink: '#ff5ec8' };
export const TEAM_COLORS = { blue: '#2f7bff', red: '#ff4a3d', none: '#8a8f94' };
const CL = { black: '#1E1E1E', charcoal: '#333333', line: '#4A3F38', eye: '#2a221d', olive: '#5f6b45', olive2: '#4c5638', tan: '#a89a6a', steel: '#8a9096', gold: '#d4af37', white: '#ECE9E2', red: '#c0392b', brown: '#6b4423', leather: '#7a5230', yellow: '#e3c23a', navy: '#2d3b52', brass: '#b08d4a', green: '#6e8b43' };
export const WEAPON_SCALE = 0.75;

export const SLOT_OPTIONS = {
  eyes: ['slit', 'angry', 'wide', 'happy', 'tired', 'x_eyes'],
  face: ['none', 'stubble', 'mustache', 'handlebar', 'goatee', 'beard_full', 'scar', 'warpaint', 'eyepatch', 'skull_mask', 'gas_mask', 'ninja_mask', 'bandana_face', 'bandage'],
  head: ['none', 'crew_cut', 'mohawk', 'afro', 'long_hair', 'ponytail', 'spiky', 'slicked', 'bun', 'pompadour', 'army_helmet', 'cap', 'beanie', 'headband', 'bandana', 'cowboy_hat', 'pirate_hat', 'viking_helmet', 'santa_hat', 'crown', 'hardhat', 'headphones', 'chef_hat', 'top_hat', 'knight_helmet', 'astronaut_helmet'],
  body: ['bare', 'tank_top', 'tee', 'camo_shirt', 'jacket_open', 'hoodie', 'vest_open', 'plate_carrier', 'bandolier_cross', 'armor_chest', 'ninja_top', 'pirate_shirt', 'knight_armor', 'santa_coat', 'chef_coat', 'astronaut_suit'],
  bottoms: ['briefs', 'shorts_camo', 'shorts_cargo', 'jeans', 'camo_pants', 'sweatpants', 'kilt', 'armored_pants', 'ninja_pants', 'santa_pants', 'astronaut_pants'],
  boots: ['combat', 'military', 'sneakers', 'gold', 'cowboy', 'rain', 'sandals', 'moon'],
  gloves: ['fingerless', 'bare', 'boxing', 'gauntlet', 'mitten'],
  accessories: ['sunglasses', 'round_glasses', 'goggles_forehead', 'scarf', 'dog_tags', 'shoulder_pads', 'pouch_belt', 'thigh_holster', 'elbow_pads', 'wristbands', 'cape', 'medals', 'headset_mic', 'bandana_neck', 'tool_belt', 'necklace_skull'],
  flame: ['orange', 'blue', 'green', 'pink'],
};
export const DEFAULT_LOADOUT = { skin: 0, hairColor: '#2b2420', primary: '#c0392b', secondary: '#2d3b52', eyes: 'slit', face: 'none', head: 'none', body: 'bare', bottoms: 'briefs', boots: 'combat', gloves: 'fingerless', accessories: [], flame: 'orange' };
export const OUTFITS = {
  base: {},
  soldier: { head: 'army_helmet', face: 'beard_full', eyes: 'angry', body: 'bandolier_cross', bottoms: 'shorts_camo', boots: 'combat', gloves: 'fingerless', skin: 2, hairColor: '#2b1d14' },
  commando: { head: 'headband', face: 'warpaint', eyes: 'angry', body: 'plate_carrier', bottoms: 'camo_pants', boots: 'military', accessories: ['dog_tags', 'pouch_belt'], primary: '#c0392b' },
  ninja: { head: 'headband', face: 'ninja_mask', eyes: 'angry', body: 'ninja_top', bottoms: 'ninja_pants', boots: 'combat', gloves: 'bare', primary: '#c0392b' },
  pirate: { head: 'pirate_hat', face: 'eyepatch', eyes: 'angry', body: 'bandolier_cross', bottoms: 'jeans', boots: 'cowboy', accessories: ['bandana_neck', 'wristbands'], skin: 3, secondary: '#6b4423' },
  viking: { head: 'viking_helmet', face: 'beard_full', body: 'armor_chest', bottoms: 'kilt', boots: 'combat', accessories: ['shoulder_pads'], hairColor: '#b0702d', skin: 1 },
  astronaut: { head: 'astronaut_helmet', body: 'astronaut_suit', bottoms: 'astronaut_pants', boots: 'moon', gloves: 'mitten' },
  cowboy: { head: 'cowboy_hat', face: 'mustache', body: 'vest_open', bottoms: 'jeans', boots: 'cowboy', gloves: 'bare', accessories: ['bandana_neck', 'thigh_holster'], skin: 2, hairColor: '#4a3220' },
  boxer: { eyes: 'angry', body: 'bare', bottoms: 'shorts_cargo', boots: 'sneakers', gloves: 'boxing', accessories: ['wristbands'], primary: '#c0392b', skin: 3 },
  chef: { head: 'chef_hat', face: 'mustache', eyes: 'happy', body: 'chef_coat', bottoms: 'jeans', boots: 'sneakers', gloves: 'bare' },
  santa: { head: 'santa_hat', face: 'beard_full', eyes: 'happy', body: 'santa_coat', bottoms: 'santa_pants', boots: 'combat', gloves: 'mitten', hairColor: '#ECE9E2' },
  knight: { head: 'knight_helmet', body: 'knight_armor', bottoms: 'armored_pants', boots: 'combat', gloves: 'gauntlet', accessories: ['cape', 'shoulder_pads'], primary: '#2f7bff' },
  punk: { head: 'mohawk', eyes: 'angry', body: 'jacket_open', bottoms: 'jeans', boots: 'combat', gloves: 'fingerless', accessories: ['sunglasses', 'wristbands'], hairColor: '#e04a8a', primary: '#1E1E1E' },
  hero: { head: 'spiky', eyes: 'angry', body: 'tank_top', bottoms: 'sweatpants', boots: 'sneakers', gloves: 'boxing', accessories: ['cape', 'headset_mic'], hairColor: '#f2c94c', primary: '#2f7bff' },
};

const L = { thigh: 0.20, shin: 0.105, upper: 0.23, fore: 0.21 };
const SHOULDER = { r: new THREE.Vector3(0.25, 0.40, 0), l: new THREE.Vector3(-0.25, 0.40, 0) };
const DOWN = new THREE.Vector3(0, -1, 0);
// torso cross-section table (y relative to the spine pivot)
const LV = [-0.04, 0.04, 0.16, 0.28, 0.38, 0.46], TW = [0.17, 0.19, 0.215, 0.235, 0.25, 0.14], TD = [0.12, 0.125, 0.135, 0.14, 0.13, 0.08];
const interp = (arr, y) => { if (y <= LV[0]) return arr[0]; for (let i = 0; i < LV.length - 1; i++) if (y <= LV[i + 1]) { const t = (y - LV[i]) / (LV[i + 1] - LV[i]); return arr[i] + (arr[i + 1] - arr[i]) * t; } return arr[arr.length - 1]; };
const frontZ = (y) => interp(TD, y);
const sgn = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
function torsoGeo(grow = 0, y0 = -0.04, y1 = 0.46, rings = 9, pts = 14) {
  const pos = []; const idx = [];
  for (let i = 0; i < rings; i++) { const y = y0 + ((y1 - y0) * i) / (rings - 1); const w = interp(TW, y) + grow, d = interp(TD, y) + grow;
    for (let j = 0; j < pts; j++) { const a = (j / pts) * Math.PI * 2; pos.push(sgn(Math.cos(a), 0.7) * w, y, sgn(Math.sin(a), 0.7) * d); } }
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < pts; j++) { const a = i * pts + j, b = i * pts + ((j + 1) % pts), c = (i + 1) * pts + j, d = (i + 1) * pts + ((j + 1) % pts); idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
}
const HEAD = { r: 0.26, sx: 0.93, sy: 1.05, sz: 0.96 }, HX = HEAD.r * HEAD.sx, HY = HEAD.r * HEAD.sy, HZ = HEAD.r * HEAD.sz;
const headZ = (x, y) => HZ * Math.sqrt(Math.max(0, 1 - (x / HX) ** 2 - (y / HY) ** 2));
function headGeo() {
  const g = new THREE.SphereGeometry(HEAD.r, 12, 9); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i) * HEAD.sx, y = p.getY(i) * HEAD.sy, z = p.getZ(i) * HEAD.sz;
    if (y < -0.08 && z > 0) { const k = Math.min(1, (-0.08 - y) / 0.17); z *= 1 + 0.07 * k; y -= 0.012 * k; x *= 1 - 0.1 * k; }   // jaw / chin wedge
    p.setXYZ(i, x, y, z); }
  const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
}
const G = {
  b: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  s: (r, ws = 12, hs = 8, ps = 0, pl = Math.PI * 2, ts = 0, tl = Math.PI) => new THREE.SphereGeometry(r, ws, hs, ps, pl, ts, tl),
  c: (rt, rb, h, seg = 10, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open),
  k: (r, h, seg = 8) => new THREE.ConeGeometry(r, h, seg),
  t: (R, r, seg = 6, tub = 14, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, seg, tub, arc),
};

export function buildAvatar(loadoutIn = {}, opts = {}) {
  let LO = { ...DEFAULT_LOADOUT, ...loadoutIn, accessories: [...(loadoutIn.accessories || [])] }, team = opts.team || 'none';
  const cache = new Map(); const mats = [];
  const m = (color, o = {}) => { const k = color + (o.t ? 't' : '') + (o.e ? 'e' : ''); if (!cache.has(k)) { const mm = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.9, metalness: o.m ?? 0, flatShading: true, transparent: !!o.t, opacity: o.t ?? 1, emissive: o.e ?? 0x000000, emissiveIntensity: o.e ? 1 : 0, side: o.t ? THREE.DoubleSide : THREE.FrontSide }); cache.set(k, mm); mats.push(mm); } return cache.get(k); };
  const SK = new THREE.MeshStandardMaterial({ color: SKIN_TONES[LO.skin], roughness: 0.9, flatShading: true }); SK.name = 'skin';
  const flameMat = new THREE.MeshBasicMaterial({ color: FLAME_COLORS[LO.flame], transparent: true, opacity: 0.85, depthWrite: false }), flameCore = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false });

  // ---------- skeleton ----------
  const root = new THREE.Group(); root.name = 'avatar';
  const hips = new THREE.Group(); hips.name = 'hips'; hips.position.y = 0.40; root.add(hips);
  const spine = new THREE.Group(); spine.name = 'spine'; spine.position.y = 0.06; hips.add(spine);
  const head = new THREE.Group(); head.name = 'head'; head.position.y = 0.72; spine.add(head);
  const aim = new THREE.Group(); aim.name = 'aim'; aim.position.set(0, 0.40, 0); spine.add(aim);
  const mountR = new THREE.Group(); mountR.name = 'mount_rightHand'; mountR.position.set(0.05, -0.06, 0.10); aim.add(mountR);
  const mountL = new THREE.Group(); mountL.name = 'mount_leftHand'; mountL.position.set(-0.05, -0.06, 0.10); aim.add(mountL);
  const arm = (side) => {
    const S = side.toUpperCase(); const sh = new THREE.Group(); sh.name = 'shoulder_' + S; sh.position.copy(SHOULDER[side]); spine.add(sh);
    const up = new THREE.Group(); up.name = 'upperArm_' + S; sh.add(up); const fo = new THREE.Group(); fo.name = 'forearm_' + S; fo.position.y = -L.upper; up.add(fo);
    return { sh, up, fo };
  };
  const armR = arm('r'), armL = arm('l');
  const leg = (x) => { const S = x > 0 ? 'R' : 'L'; const hip = new THREE.Group(); hip.name = 'hip_' + S; hip.position.set(x, -0.02, 0); hips.add(hip); const kn = new THREE.Group(); kn.name = 'knee_' + S; kn.position.y = -L.thigh; hip.add(kn); const ft = new THREE.Group(); ft.name = 'ankle_' + S; ft.position.y = -L.shin; kn.add(ft); return { hip, kn, ft }; };
  const legR = leg(0.11), legL = leg(-0.11);
  const mk = (geo, mat, x = 0, y = 0, z = 0, rot, scl, parent) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rot) o.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); if (scl) o.scale.set(scl[0], scl[1], scl[2]); o.castShadow = true; if (parent) parent.add(o); return o; };

  // ---------- fixed body (skin) ----------
  const torso = mk(torsoGeo(0, -0.04, 0.46, 10, 16), SK, 0, 0, 0, null, null, spine); torso.name = 'body_torso';
  mk(G.c(0.075, 0.085, 0.14, 8), SK, 0, 0.5, 0, null, null, spine);                                                        // neck
  const headMesh = mk(headGeo(), SK, 0, 0, 0, null, null, head); headMesh.name = 'body_head';
  for (const [a, sx] of [[armR, 1], [armL, -1]]) {
    mk(G.s(0.095, 8, 6), SK, 0, 0, 0, null, null, a.sh); mk(G.c(0.082, 0.07, L.upper, 8), SK, 0, -L.upper / 2, 0, null, null, a.up); mk(G.s(0.07, 8, 6), SK, 0, -L.upper, 0, null, null, a.up); mk(G.c(0.068, 0.058, L.fore, 8), SK, 0, -L.fore / 2, 0, null, null, a.fo);
  }
  for (const lg of [legR, legL]) { mk(G.c(0.092, 0.08, L.thigh, 8), SK, 0, -L.thigh / 2, 0, null, null, lg.hip); mk(G.s(0.078, 8, 6), SK, 0, 0, 0, null, null, lg.kn); mk(G.c(0.07, 0.06, L.shin, 8), SK, 0, -L.shin / 2, 0, null, null, lg.kn); }
  // belt (always) with buckle
  mk(G.c(0.215, 0.215, 0.085, 14), m(CL.black), 0, 0.0, 0, null, [1, 1, 0.66], spine); mk(G.b(0.08, 0.06, 0.02), m(CL.charcoal), 0, 0.0, 0.153, null, null, spine);
  // eyes + muscle markings (graphic lines as shallow inlays)
  const eyesG = new THREE.Group(); head.add(eyesG);
  const muscles = new THREE.Group(); muscles.name = 'muscles'; spine.add(muscles);
  { const L1 = m(CL.line); const z = (y) => frontZ(y) + 0.003;
    for (const sx of [1, -1]) {
      mk(G.b(0.13, 0.009, 0.01), L1, sx * 0.07, 0.275, z(0.275), [0, 0, -sx * 0.32], null, muscles);        // pec V
      mk(G.b(0.07, 0.007, 0.01), L1, sx * 0.1, 0.395, z(0.395), [0, 0, -sx * 0.22], null, muscles);          // clavicle
    }
    mk(G.b(0.009, 0.055, 0.01), L1, 0, 0.27, z(0.27), null, null, muscles);
    mk(G.b(0.15, 0.17, 0.008), m('#B8A99C'), 0, 0.125, frontZ(0.125) + 0.0015, null, null, muscles);        // ab backing (shadow tone)
    for (const [i, y] of [0.06, 0.11, 0.16].entries()) for (const sx of [1, -1]) mk(G.b(0.058, 0.04, 0.014), SK, sx * 0.032, y + 0.012, frontZ(y) + 0.006, null, null, muscles);
  }
  // gloves + hands (rebuilt by slot), boots (rebuilt by slot)
  // jetpack
  const jet = new THREE.Group(); jet.name = 'jetpack'; jet.position.set(0, 0.25, -0.17); spine.add(jet);
  for (const x of [0.075, -0.075]) { mk(G.c(0.055, 0.055, 0.34, 10), m(CL.charcoal, { m: 0.2 }), x, 0, 0, null, null, jet); mk(G.c(0.058, 0.058, 0.04, 10), m(TEAM_COLORS[team] || '#8a8f94'), x, 0.1, 0, null, null, jet); mk(G.c(0.04, 0.05, 0.06, 8), m(CL.steel, { m: 0.6 }), x, -0.2, 0, null, null, jet); }
  mk(G.b(0.17, 0.16, 0.06), m(CL.steel, { m: 0.5 }), 0, 0.04, 0, null, null, jet);
  const flames = [0.075, -0.075].map((x) => { const g = new THREE.Group(); g.name = x > 0 ? 'flame_R' : 'flame_L'; g.position.set(x, -0.23, 0); jet.add(g); const o = G.k(0.045, 0.5, 10); o.rotateX(Math.PI); o.translate(0, -0.25, 0); const i = G.k(0.025, 0.32, 8); i.rotateX(Math.PI); i.translate(0, -0.16, 0); g.add(new THREE.Mesh(o, flameMat), new THREE.Mesh(i, flameCore)); g.visible = false; return g; });

  // ---------- costume context ----------
  const reg = {}; let curSlot = '', curItem = '';
  const add = (parent, geo, color, x = 0, y = 0, z = 0, rot, scl, o) => { const mesh = mk(geo, typeof color === 'string' ? m(color, o) : color, x, y, z, rot, scl, parent); mesh.name = 'item__' + curSlot + '__' + curItem; mesh.userData = { slot: curSlot, item: curItem }; (reg[curSlot] = reg[curSlot] || []).push(mesh); return mesh; };
  const clearSlot = (s) => { (reg[s] || []).forEach((o) => { o.parent?.remove(o); o.geometry?.dispose?.(); }); reg[s] = []; };
  const cx = { head, spine, hips, armR, armL, legR, legL, G, add, m, SK, torsoGeo, frontZ, headZ, HX, HY, HZ, CL, get hair() { return LO.hairColor; }, get P() { return LO.primary; }, get S() { return LO.secondary; }, get team() { return TEAM_COLORS[team] || TEAM_COLORS.none; } };
  const shell = (parent, color, y0, y1, grow = 0.012, o) => add(parent, torsoGeo(grow, y0, y1, 9, 16), color, 0, 0, 0, null, null, o);
  const sleeves = (color, len, grow = 0.012) => { for (const a of [armR, armL]) { add(a.up, G.c(0.082 + grow, 0.07 + grow, len, 8), color, 0, -len / 2, 0); } };
  const longSleeves = (color) => { sleeves(color, L.upper - 0.01); for (const a of [armR, armL]) add(a.fo, G.c(0.068 + 0.012, 0.062 + 0.012, L.fore * 0.6, 8), color, 0, -L.fore * 0.3, 0); };
  const thighs = (color, len, grow = 0.012) => { for (const lg of [legR, legL]) add(lg.hip, G.c(0.092 + grow, 0.082 + grow, len, 8), color, 0, -len / 2, 0); };
  const shins = (color, grow = 0.012) => { for (const lg of [legR, legL]) { add(lg.kn, G.c(0.08 + grow, 0.07 + grow, L.shin, 8), color, 0, -L.shin / 2, 0); add(lg.kn, G.s(0.082 + grow, 8, 6), color, 0, 0, 0); } };
  const hipBand = (color, h = 0.1, y = -0.03, grow = 0.012) => add(hips, G.c(0.205 + grow, 0.2 + grow, h, 14), color, 0, y, 0, null, [1, 1, 0.68]);
  const blotches = (parent, base, n, size, spread, y0, seed = 1, colors = ['#3d4a2c', '#8a7d52', '#2e3622']) => { let s = seed * 9301; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) add(parent, G.b(size * (0.6 + r()), size * (0.5 + r() * 0.8), 0.006), colors[i % colors.length], (r() - 0.5) * spread[0], y0 + (r() - 0.5) * spread[1], spread[2], [0, 0, r() * 3]); };
  const cap = (r, y, color, frac = 0.5, grow = 1.04) => add(head, G.s(r, 12, 7, 0, Math.PI * 2, 0, Math.PI * frac), color, 0, y, 0, null, [HEAD.sx * grow, HEAD.sy * grow, HEAD.sz * grow]);
  const ring = (rad, h, y, color, sc = [HEAD.sx, 1, HEAD.sz]) => add(head, G.c(rad, rad, h, 14, true), color, 0, y, 0, null, sc, { });

  // ---------- slot item libraries ----------
  const EYES = {
    slit: () => { for (const sx of [1, -1]) add(head, G.b(0.1, 0.014, 0.012), CL.eye, sx * 0.1, 0.015, headZ(sx * 0.1, 0.015) + 0.002, [0, sx * -0.35, sx * -0.18]); },
    angry: () => { for (const sx of [1, -1]) add(head, G.b(0.1, 0.02, 0.012), CL.eye, sx * 0.1, 0.012, headZ(sx * 0.1, 0.012) + 0.002, [0, sx * -0.35, sx * -0.4]); },
    wide: () => { for (const sx of [1, -1]) { add(head, G.c(0.036, 0.036, 0.01, 12), CL.white, sx * 0.1, 0.02, headZ(sx * 0.1, 0.02) + 0.002, [Math.PI / 2, 0, 0]); add(head, G.c(0.018, 0.018, 0.012, 10), CL.eye, sx * 0.1, 0.02, headZ(sx * 0.1, 0.02) + 0.006, [Math.PI / 2, 0, 0]); } },
    happy: () => { for (const sx of [1, -1]) add(head, G.t(0.036, 0.007, 4, 8, Math.PI), CL.eye, sx * 0.1, 0.0, headZ(sx * 0.1, 0.0) + 0.004, [0, sx * -0.3, 0]); },
    tired: () => { for (const sx of [1, -1]) add(head, G.b(0.1, 0.012, 0.012), CL.eye, sx * 0.1, 0.012, headZ(sx * 0.1, 0.012) + 0.002, [0, sx * -0.35, 0]); for (const sx of [1, -1]) add(head, G.b(0.09, 0.008, 0.01), CL.line, sx * 0.1, -0.03, headZ(sx * 0.1, -0.03) + 0.002, [0, sx * -0.35, 0]); },
    x_eyes: () => { for (const sx of [1, -1]) for (const a of [0.8, -0.8]) add(head, G.b(0.07, 0.01, 0.01), CL.eye, sx * 0.1, 0.015, headZ(sx * 0.1, 0.015) + 0.003, [0, sx * -0.3, a]); },
  };
  const lowerShell = (color, from, to, grow = 1.03) => add(head, G.s(HEAD.r, 12, 8, 0, Math.PI * 2, Math.PI * from, Math.PI * (to - from)), color, 0, 0, 0, null, [HEAD.sx * grow, HEAD.sy * grow, HEAD.sz * grow]);
  const FACE = {
    none: () => {},
    stubble: () => lowerShell('#a8998c', 0.6, 1, 1.012),
    mustache: () => { for (const sx of [1, -1]) add(head, G.b(0.1, 0.035, 0.03), cx.hair, sx * 0.05, -0.095, headZ(sx * 0.05, -0.095) + 0.01, [0, 0, sx * -0.12]); },
    handlebar: () => { FACE.mustache(); for (const sx of [1, -1]) add(head, G.b(0.025, 0.05, 0.025), cx.hair, sx * 0.115, -0.085, headZ(sx * 0.115, -0.085) + 0.01, [0, 0, sx * 0.4]); },
    goatee: () => { add(head, G.b(0.075, 0.11, 0.05), cx.hair, 0, -0.205, headZ(0, -0.205) + 0.015); add(head, G.b(0.1, 0.02, 0.02), cx.hair, 0, -0.1, headZ(0, -0.1) + 0.012); },
    beard_full: () => { lowerShell(cx.hair, 0.58, 1, 1.05); add(head, G.b(0.26, 0.15, 0.1), cx.hair, 0, -0.2, headZ(0, -0.2) + 0.02); add(head, G.b(0.2, 0.04, 0.03), cx.hair, 0, -0.09, headZ(0, -0.09) + 0.012); },
    scar: () => { add(head, G.b(0.014, 0.17, 0.008), '#b0605a', -0.105, 0.01, headZ(-0.105, 0.01) + 0.004, [0, 0.35, 0.3]); for (const y of [0.04, -0.01, -0.06]) add(head, G.b(0.04, 0.007, 0.008), '#b0605a', -0.115, y, headZ(-0.115, y) + 0.004, [0, 0.35, 0]); },
    warpaint: () => { for (const sx of [1, -1]) for (const [i, y] of [-0.05, -0.09].entries()) add(head, G.b(0.1, 0.022, 0.008), i ? CL.white : cx.P, sx * 0.12, y, headZ(sx * 0.12, y) + 0.004, [0, sx * -0.55, sx * 0.2]); },
    eyepatch: () => { add(head, G.b(0.1, 0.09, 0.014), CL.black, -0.1, 0.015, headZ(-0.1, 0.015) + 0.006, [0, 0.35, 0]); add(head, G.c(HX * 1.02, HX * 1.02, 0.012, 14, true), CL.black, 0, 0.1, 0, [0, 0, 0.0], [1, 1, HEAD.sz / HEAD.sx * 1.04]); },
    skull_mask: () => { add(head, G.b(0.3, 0.15, 0.05), CL.white, 0, -0.15, headZ(0, -0.15) + 0.008); for (const sx of [1, -1]) add(head, G.b(0.055, 0.05, 0.02), CL.black, sx * 0.07, -0.1, headZ(sx * 0.07, -0.1) + 0.034); for (let i = -3; i <= 3; i++) add(head, G.b(0.012, 0.05, 0.02), CL.black, i * 0.04, -0.19, headZ(i * 0.04, -0.19) + 0.034); },
    gas_mask: () => { lowerShell('#3f4a3a', 0.55, 0.98, 1.05); add(head, G.c(0.07, 0.085, 0.13, 10), '#2b332a', 0, -0.13, headZ(0, -0.13) + 0.09, [Math.PI / 2, 0, 0]); for (const sx of [1, -1]) add(head, G.c(0.05, 0.05, 0.02, 12), '#1d3340', sx * 0.1, 0.015, headZ(sx * 0.1, 0.015) + 0.012, [Math.PI / 2, 0, 0], null, { t: 0.7 }); },
    ninja_mask: () => lowerShell(CL.black, 0.5, 1, 1.05),
    bandana_face: () => { lowerShell(cx.P, 0.52, 1, 1.05); add(head, G.b(0.06, 0.05, 0.02), cx.P, 0.14, -0.1, -0.1, [0, 1.0, 0.4]); },
    bandage: () => { add(head, G.b(0.1, 0.03, 0.008), CL.white, -0.1, -0.08, headZ(-0.1, -0.08) + 0.004, [0, 0.4, 0.5]); add(head, G.b(0.1, 0.03, 0.008), CL.white, -0.1, -0.08, headZ(-0.1, -0.08) + 0.005, [0, 0.4, -0.5]); add(head, G.b(0.05, 0.03, 0.01), CL.white, 0, -0.03, headZ(0, -0.03) + 0.008); },
  };
  const HEADG = {
    none: () => {},
    crew_cut: () => cap(HEAD.r, 0.0, cx.hair, 0.42, 1.035),
    mohawk: () => { for (let i = 0; i < 8; i++) { const a = -0.9 + i * 0.26; add(head, G.b(0.05, 0.12 + Math.sin(i / 7 * Math.PI) * 0.06, 0.07), cx.hair, 0, Math.cos(a) * 0.29, Math.sin(a) * 0.26, [a, 0, 0]); } },
    afro: () => add(head, G.s(0.37, 10, 8), cx.hair, 0, 0.1, -0.02, null, [1, 0.95, 1]),
    long_hair: () => { cap(HEAD.r, 0, cx.hair, 0.46, 1.04); add(head, G.b(0.46, 0.46, 0.07), cx.hair, 0, -0.1, -0.2); for (const sx of [1, -1]) add(head, G.b(0.06, 0.34, 0.2), cx.hair, sx * 0.24, -0.06, -0.05); },
    ponytail: () => { cap(HEAD.r, 0, cx.hair, 0.46, 1.04); for (let i = 0; i < 4; i++) add(head, G.k(0.06 - i * 0.008, 0.12, 6), cx.hair, 0, 0.1 - i * 0.1, -0.27 - i * 0.04, [Math.PI + 0.3, 0, 0]); },
    spiky: () => { cap(HEAD.r, 0, cx.hair, 0.4, 1.035); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; add(head, G.k(0.05, 0.17, 5), cx.hair, Math.cos(a) * 0.13, 0.25 - (i % 2) * 0.02, Math.sin(a) * 0.12, [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); } add(head, G.k(0.06, 0.2, 5), cx.hair, 0, 0.3, 0); },
    slicked: () => { cap(HEAD.r, 0, cx.hair, 0.44, 1.04); add(head, G.b(0.36, 0.05, 0.2), cx.hair, 0, 0.255, 0.08, [-0.25, 0, 0]); },
    bun: () => { cap(HEAD.r, 0, cx.hair, 0.44, 1.04); add(head, G.s(0.1, 9, 7), cx.hair, 0, 0.3, -0.08); },
    pompadour: () => { cap(HEAD.r, 0, cx.hair, 0.44, 1.04); add(head, G.b(0.3, 0.11, 0.17), cx.hair, 0, 0.29, 0.12, [0.35, 0, 0]); },
    army_helmet: () => { add(head, G.s(0.285, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), CL.olive, 0, 0.0, 0, null, [HEAD.sx * 1.04, HEAD.sy * 1.0, HEAD.sz * 1.06]); add(head, G.c(0.3, 0.3, 0.02, 14), CL.olive2, 0, 0.14, 0.01, null, [HEAD.sx * 1.04, 1, HEAD.sz * 1.07]); blotches(head, CL.olive, 12, 0.06, [0.4, 0.22, 0.0], 0.2, 3); for (const sx of [1, -1]) add(head, G.b(0.014, 0.17, 0.014), CL.black, sx * 0.23, -0.1, 0.04); add(head, G.b(0.1, 0.015, 0.015), CL.black, 0, -0.26, 0.15); },
    cap: () => { cap(HEAD.r, 0.0, cx.P, 0.46, 1.05); add(head, G.b(0.34, 0.02, 0.2), cx.P, 0, 0.1, 0.27, [0.12, 0, 0]); add(head, G.s(0.025, 6, 5), CL.white, 0, 0.275, 0); },
    beanie: () => { cap(HEAD.r, 0.0, cx.P, 0.5, 1.06); add(head, G.c(HX * 1.07, HX * 1.07, 0.07, 14), cx.S, 0, 0.1, 0, null, [1, 1, HEAD.sz / HEAD.sx * 1.07]); add(head, G.s(0.06, 8, 6), cx.S, 0, 0.3, 0); },
    headband: () => { add(head, G.c(HX * 1.03, HX * 1.03, 0.06, 14, true), cx.P, 0, 0.1, 0, null, [1, 1, HEAD.sz / HEAD.sx * 1.03]); add(head, G.b(0.05, 0.1, 0.012), cx.P, 0.04, 0.09, -0.245, [0, 0, 0.5]); add(head, G.b(0.05, 0.1, 0.012), cx.P, -0.04, 0.09, -0.25, [0, 0, -0.5]); },
    bandana: () => { add(head, G.s(HEAD.r, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), cx.P, 0, 0.0, 0, null, [HEAD.sx * 1.04, HEAD.sy * 1.04, HEAD.sz * 1.04]); add(head, G.b(0.08, 0.06, 0.012), cx.P, 0.06, 0.1, -0.25, [0, 0, 0.5]); add(head, G.b(0.08, 0.06, 0.012), cx.P, -0.06, 0.1, -0.25, [0, 0, -0.5]); },
    cowboy_hat: () => { add(head, G.c(0.46, 0.46, 0.02, 16), CL.leather, 0, 0.17, 0.02); add(head, G.c(0.2, 0.24, 0.18, 12), CL.leather, 0, 0.26, 0); add(head, G.c(0.245, 0.245, 0.04, 12), CL.black, 0, 0.19, 0); add(head, G.b(0.5, 0.02, 0.1), CL.leather, 0, 0.17, 0.3, [0.3, 0, 0]); },
    pirate_hat: () => { add(head, G.c(0.4, 0.34, 0.12, 3), CL.black, 0, 0.27, 0, [0, Math.PI / 2, 0], [1.1, 1, 0.8]); add(head, G.c(0.28, 0.3, 0.13, 10), CL.black, 0, 0.2, 0); add(head, G.s(0.03, 6, 5), CL.white, 0, 0.27, 0.34); add(head, G.b(0.1, 0.02, 0.012), CL.white, 0, 0.25, 0.345); },
    viking_helmet: () => { add(head, G.s(0.285, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), CL.steel, 0, 0.0, 0, null, [HEAD.sx * 1.04, HEAD.sy, HEAD.sz * 1.05], { m: 0.6, r: 0.5 }); add(head, G.b(0.035, 0.2, 0.02), CL.steel, 0, 0.12, 0.26, null, null, { m: 0.6 }); add(head, G.c(0.29, 0.29, 0.03, 14), CL.brown, 0, 0.13, 0, null, [HEAD.sx * 1.04, 1, HEAD.sz * 1.05]); for (const sx of [1, -1]) { add(head, G.k(0.045, 0.17, 7), '#e8dcc0', sx * 0.29, 0.2, 0, [0, 0, -sx * 1.2]); add(head, G.k(0.032, 0.16, 7), '#e8dcc0', sx * 0.42, 0.3, 0, [0, 0, sx * 0.1]); } },
    santa_hat: () => { add(head, G.k(0.27, 0.42, 10), '#c0392b', 0, 0.38, -0.06, [-0.25, 0, 0]); add(head, G.c(HX * 1.07, HX * 1.07, 0.07, 14), CL.white, 0, 0.12, 0, null, [1, 1, HEAD.sz / HEAD.sx * 1.07]); add(head, G.s(0.06, 8, 6), CL.white, 0, 0.53, -0.16); },
    crown: () => { add(head, G.c(0.21, 0.19, 0.08, 10), CL.gold, 0, 0.27, 0, null, null, { m: 0.7, r: 0.35 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; add(head, G.k(0.04, 0.12, 4), CL.gold, Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2, null, null, { m: 0.7 }); add(head, G.s(0.018, 5, 4), i % 2 ? '#ff4a3d' : '#3db8ff', Math.cos(a) * 0.205, 0.29, Math.sin(a) * 0.205); } },
    hardhat: () => { add(head, G.s(0.285, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), CL.yellow, 0, 0.0, 0, null, [HEAD.sx * 1.04, HEAD.sy, HEAD.sz * 1.06]); add(head, G.c(0.3, 0.3, 0.025, 14), CL.yellow, 0, 0.12, 0.03, null, [HEAD.sx * 1.12, 1, HEAD.sz * 1.2]); add(head, G.b(0.05, 0.03, 0.4), CL.yellow, 0, 0.29, 0); },
    headphones: () => { add(head, G.t(0.27, 0.025, 6, 14, Math.PI), CL.charcoal, 0, 0.02, 0, [0, 0, 0]); for (const sx of [1, -1]) add(head, G.c(0.09, 0.09, 0.06, 10), cx.P, sx * 0.27, 0.0, 0, [0, 0, Math.PI / 2]); },
    chef_hat: () => { add(head, G.c(HX * 1.05, HX * 1.05, 0.12, 14), CL.white, 0, 0.22, 0); add(head, G.s(0.24, 10, 8), CL.white, 0, 0.4, 0, null, [1, 0.8, 1]); },
    top_hat: () => { add(head, G.c(0.3, 0.3, 0.025, 14), CL.black, 0, 0.2, 0); add(head, G.c(0.19, 0.2, 0.32, 12), CL.black, 0, 0.36, 0); add(head, G.c(0.205, 0.205, 0.05, 12), cx.P, 0, 0.25, 0); },
    knight_helmet: () => { add(head, G.s(0.285, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.78), CL.steel, 0, -0.02, 0, null, [HEAD.sx * 1.07, HEAD.sy * 1.03, HEAD.sz * 1.08], { m: 0.7, r: 0.4 }); add(head, G.b(0.3, 0.025, 0.02), CL.black, 0, 0.015, 0.265); add(head, G.b(0.02, 0.18, 0.02), CL.black, 0, -0.08, 0.265); add(head, G.b(0.06, 0.2, 0.16), cx.P, 0, 0.3, -0.05, [-0.2, 0, 0]); },
    astronaut_helmet: () => { add(head, G.s(0.35, 14, 10), '#9fd8ee', 0, 0.0, 0, null, [1.0, 1.0, 1.0], { t: 0.28, r: 0.1 }); add(head, G.c(0.3, 0.32, 0.1, 14), CL.white, 0, -0.27, 0); add(head, G.b(0.1, 0.05, 0.02), '#ff7a1a', 0.2, -0.27, 0.22); },
  };
  const BODY = {
    bare: () => {},
    tank_top: () => shell(spine, cx.P, 0.0, 0.4, 0.012),
    tee: () => { shell(spine, cx.P, 0.0, 0.43, 0.012); sleeves(cx.P, 0.11); },
    camo_shirt: () => { shell(spine, CL.olive, 0.0, 0.43, 0.012); sleeves(CL.olive, 0.11); blotches(spine, CL.olive, 16, 0.07, [0.4, 0.34, 0.158], 0.22, 5); },
    jacket_open: () => { shell(spine, cx.P, 0.0, 0.43, 0.014); longSleeves(cx.P); add(spine, G.b(0.15, 0.4, 0.012), SK, 0, 0.22, frontZ(0.22) + 0.008); add(spine, G.b(0.02, 0.4, 0.014), CL.charcoal, 0.085, 0.22, frontZ(0.22) + 0.012); add(spine, G.b(0.02, 0.4, 0.014), CL.charcoal, -0.085, 0.22, frontZ(0.22) + 0.012); },
    hoodie: () => { shell(spine, cx.P, 0.0, 0.43, 0.014); longSleeves(cx.P); add(spine, G.t(0.1, 0.05, 6, 12), cx.P, 0, 0.47, -0.05, [Math.PI / 2.3, 0, 0]); add(spine, G.b(0.24, 0.08, 0.02), cx.P, 0, 0.1, frontZ(0.1) + 0.02); for (const sx of [1, -1]) add(spine, G.b(0.012, 0.1, 0.012), CL.white, sx * 0.04, 0.34, frontZ(0.34) + 0.02); },
    vest_open: () => { shell(spine, CL.brown, 0.04, 0.42, 0.016); add(spine, G.b(0.15, 0.4, 0.012), SK, 0, 0.23, frontZ(0.23) + 0.012); add(spine, G.b(0.025, 0.4, 0.016), CL.leather, 0.085, 0.23, frontZ(0.23) + 0.02); add(spine, G.b(0.025, 0.4, 0.016), CL.leather, -0.085, 0.23, frontZ(0.23) + 0.02); add(spine, G.s(0.02, 6, 5), CL.gold, 0.07, 0.3, frontZ(0.3) + 0.03); },
    plate_carrier: () => { shell(spine, CL.olive2, 0.06, 0.4, 0.016); add(spine, G.b(0.24, 0.26, 0.04), CL.charcoal, 0, 0.24, frontZ(0.24) + 0.02); for (const sx of [1, -1]) { add(spine, G.b(0.09, 0.1, 0.05), CL.olive, sx * 0.1, 0.1, frontZ(0.1) + 0.03); add(spine, G.b(0.05, 0.06, 0.2), CL.olive2, sx * 0.17, 0.44, 0); } },
    bandolier_cross: () => { const len = 0.62, ang = 0.88; add(spine, G.b(0.05, len, 0.025), CL.brown, 0.0, 0.2, frontZ(0.2) + 0.02, [0, 0, ang]); for (let i = 0; i < 9; i++) { const t = i / 8 - 0.5; add(spine, G.c(0.014, 0.014, 0.05, 6), CL.brass, -Math.sin(ang) * len * t * -1, 0.2 + Math.cos(ang) * len * t * -1, frontZ(0.2) + 0.04, [0, 0, ang]); } add(spine, G.b(0.05, len, 0.02), CL.brown, 0, 0.2, -frontZ(0.2) - 0.02, [0, 0, ang]); },
    armor_chest: () => { for (const sx of [1, -1]) add(spine, G.b(0.15, 0.13, 0.05), CL.steel, sx * 0.085, 0.3, frontZ(0.3) + 0.02, [0.15, 0, sx * -0.12], null, { m: 0.7, r: 0.4 }); add(spine, G.b(0.17, 0.17, 0.035), CL.steel, 0, 0.12, frontZ(0.12) + 0.02, null, null, { m: 0.7 }); add(spine, G.b(0.3, 0.08, 0.03), CL.black, 0, 0.19, frontZ(0.19) + 0.02); for (const sx of [1, -1]) add(spine, G.s(0.1, 8, 6), CL.steel, sx * 0.25, 0.42, 0, null, [1, 0.7, 1], { m: 0.7 }); },
    ninja_top: () => { shell(spine, CL.black, 0.0, 0.43, 0.014); longSleeves(CL.black); add(spine, G.b(0.42, 0.07, 0.02), cx.P, 0, 0.02, 0.15, null, [1, 1, 1]); add(spine, G.b(0.02, 0.4, 0.014), CL.charcoal, 0, 0.22, frontZ(0.22) + 0.016, [0, 0, 0.5]); },
    pirate_shirt: () => { shell(spine, CL.white, 0.0, 0.43, 0.02); for (const a of [armR, armL]) { add(a.up, G.c(0.11, 0.1, L.upper, 8), CL.white, 0, -L.upper / 2, 0); add(a.fo, G.c(0.1, 0.075, L.fore * 0.6, 8), CL.white, 0, -L.fore * 0.3, 0); } add(spine, G.b(0.12, 0.2, 0.012), SK, 0, 0.34, frontZ(0.34) + 0.026, null, null); for (let i = 0; i < 4; i++) add(spine, G.b(0.1, 0.008, 0.008), CL.brown, 0, 0.27 + i * 0.045, frontZ(0.3) + 0.03); },
    knight_armor: () => { shell(spine, CL.steel, 0.02, 0.42, 0.02, { m: 0.7, r: 0.4 }); for (const a of [armR, armL]) { add(a.up, G.c(0.098, 0.082, L.upper, 8), CL.steel, 0, -L.upper / 2, 0, null, null, { m: 0.7 }); add(a.sh, G.s(0.12, 8, 6), CL.steel, 0, 0.0, 0, null, [1, 0.8, 1], { m: 0.7 }); add(a.fo, G.c(0.08, 0.07, L.fore * 0.7, 8), CL.steel, 0, -L.fore * 0.35, 0, null, null, { m: 0.7 }); } add(spine, G.b(0.1, 0.12, 0.03), cx.P, 0, 0.25, frontZ(0.25) + 0.03); },
    santa_coat: () => { shell(spine, '#c0392b', 0.0, 0.43, 0.016); longSleeves('#c0392b'); add(spine, G.b(0.45, 0.07, 0.02), CL.black, 0, 0.02, 0.15); add(spine, G.b(0.07, 0.42, 0.02), CL.white, 0, 0.22, frontZ(0.22) + 0.02); add(spine, G.b(0.05, 0.07, 0.025), CL.gold, 0, 0.02, 0.165); for (const a of [armR, armL]) add(a.fo, G.c(0.08, 0.08, 0.05, 8), CL.white, 0, -L.fore * 0.55, 0); },
    chef_coat: () => { shell(spine, CL.white, 0.0, 0.43, 0.016); longSleeves(CL.white); for (const sx of [1, -1]) for (let i = 0; i < 3; i++) add(spine, G.s(0.017, 6, 5), CL.charcoal, sx * 0.045, 0.1 + i * 0.1, frontZ(0.1 + i * 0.1) + 0.03); },
    astronaut_suit: () => { shell(spine, CL.white, 0.0, 0.43, 0.02); longSleeves(CL.white); add(spine, G.b(0.16, 0.11, 0.04), '#9aa0a6', 0, 0.28, frontZ(0.28) + 0.03); for (const [i, c] of ['#ff7a1a', '#3db8ff', '#58ff7a'].entries()) add(spine, G.b(0.03, 0.03, 0.02), c, -0.045 + i * 0.045, 0.28, frontZ(0.28) + 0.055); add(spine, G.b(0.4, 0.05, 0.02), '#ff7a1a', 0, 0.03, 0.16); },
  };
  const NO_MUSCLE = new Set(['tank_top', 'tee', 'camo_shirt', 'hoodie', 'plate_carrier', 'ninja_top', 'pirate_shirt', 'knight_armor', 'santa_coat', 'chef_coat', 'astronaut_suit', 'armor_chest']);
  const camoThighs = (len) => { for (const lg of [legR, legL]) blotches(lg.hip, CL.olive, 6, 0.05, [0.12, len * 0.8, 0.098], -len / 2, 9, ['#3d4a2c', '#8a7d52', '#2e3622']); };
  const BOTTOMS = {
    briefs: () => { hipBand(CL.black, 0.1, -0.03); thighs(CL.black, 0.05); },
    shorts_camo: () => { hipBand(CL.olive, 0.12, -0.03); thighs(CL.olive, 0.12, 0.014); camoThighs(0.12); },
    shorts_cargo: () => { hipBand(cx.P, 0.12, -0.03); thighs(cx.P, 0.13, 0.014); for (const [lg, sx] of [[legR, 1], [legL, -1]]) add(lg.hip, G.b(0.04, 0.07, 0.07), cx.P, sx * 0.095, -0.07, 0.0); },
    jeans: () => { hipBand('#3b5170', 0.13, -0.035); thighs('#3b5170', L.thigh - 0.01, 0.014); shins('#3b5170', 0.014); add(hips, G.b(0.1, 0.025, 0.012), CL.leather, 0, 0.02, 0.145, null, null); },
    camo_pants: () => { hipBand(CL.olive, 0.13, -0.035); thighs(CL.olive, L.thigh - 0.01, 0.014); shins(CL.olive, 0.014); camoThighs(L.thigh - 0.02); for (const [lg, sx] of [[legR, 1], [legL, -1]]) add(lg.hip, G.b(0.04, 0.09, 0.08), CL.olive2, sx * 0.1, -0.09, 0.0); },
    sweatpants: () => { hipBand('#9aa0a6', 0.13, -0.035); thighs('#9aa0a6', L.thigh - 0.01, 0.022); shins('#9aa0a6', 0.022); },
    kilt: () => { add(hips, G.c(0.24, 0.3, 0.2, 14), cx.P, 0, -0.1, 0, null, [1, 1, 0.78]); add(hips, G.c(0.215, 0.215, 0.06, 14), CL.brown, 0, 0.0, 0, null, [1, 1, 0.7]); for (let i = 0; i < 5; i++) add(hips, G.b(0.012, 0.2, 0.012), CL.white, -0.18 + i * 0.09, -0.1, 0.2); },
    armored_pants: () => { hipBand(CL.charcoal, 0.12, -0.03); thighs(CL.steel, L.thigh - 0.02, 0.02); shins(CL.steel, 0.018); for (const lg of [legR, legL]) add(lg.kn, G.b(0.11, 0.09, 0.05), CL.steel, 0, 0.0, 0.08, null, null, { m: 0.7 }); },
    ninja_pants: () => { hipBand(CL.black, 0.13, -0.035); thighs(CL.black, L.thigh - 0.01, 0.03); shins(CL.black, 0.03); },
    santa_pants: () => { hipBand('#c0392b', 0.13, -0.035); thighs('#c0392b', L.thigh - 0.01, 0.014); shins('#c0392b', 0.014); for (const lg of [legR, legL]) add(lg.kn, G.c(0.09, 0.09, 0.05, 10), CL.white, 0, -0.05, 0); },
    astronaut_pants: () => { hipBand(CL.white, 0.13, -0.035); thighs(CL.white, L.thigh - 0.01, 0.02); shins(CL.white, 0.02); for (const lg of [legR, legL]) add(lg.hip, G.b(0.1, 0.03, 0.01), '#ff7a1a', 0, -0.1, 0.1); },
  };
  const bootProfile = (c, o = {}) => {
    const col = c, acc = o.acc || CL.charcoal, top = o.top ?? 0.175, w = o.w ?? 0.15;
    for (const lg of [legR, legL]) {
      const sh = new THREE.Shape(); const toe = o.toe ?? 0.19; sh.moveTo(-0.09, -0.075); sh.lineTo(toe, -0.075); sh.lineTo(toe + 0.03, -0.035); sh.lineTo(toe + 0.01, 0.015); sh.lineTo(0.09, 0.045); sh.lineTo(0.09, top - 0.075); sh.lineTo(-0.09, top - 0.075);
      const g = new THREE.ExtrudeGeometry(sh, { depth: w - 0.01, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -(w - 0.01) / 2); g.rotateY(-Math.PI / 2);
      const n = g; n.computeVertexNormals(); add(lg.ft, n, col, 0, 0, 0.01);
      add(lg.ft, G.b(w + 0.01, 0.03, 0.2), o.sole || CL.black, 0, -0.065, 0.07); add(lg.ft, G.b(w - 0.03, 0.02, 0.012), acc, 0, top - 0.09, 0.098); if (o.stripe) add(lg.ft, G.b(w + 0.012, 0.025, 0.1), o.stripe, 0, -0.03, 0.12);
      if (o.heel) add(lg.ft, G.b(w - 0.02, 0.04, 0.06), CL.brown, 0, -0.06, -0.06);
    }
  };
  const BOOTS = {
    combat: () => bootProfile(CL.black, { acc: CL.charcoal }), military: () => bootProfile(CL.olive2, { acc: CL.black }), sneakers: () => bootProfile(CL.white, { top: 0.11, sole: CL.white, stripe: cx.P, acc: cx.P, toe: 0.2 }),
    gold: () => bootProfile(CL.gold, { acc: CL.black }), cowboy: () => bootProfile(CL.leather, { top: 0.19, acc: CL.gold, heel: true }), rain: () => bootProfile(CL.yellow, { top: 0.19, acc: CL.black, sole: CL.black }),
    sandals: () => { for (const lg of [legR, legL]) { add(lg.ft, G.b(0.14, 0.03, 0.27), CL.brown, 0, -0.06, 0.06); add(lg.ft, G.b(0.15, 0.012, 0.02), CL.leather, 0, 0.0, 0.0); add(lg.ft, G.b(0.15, 0.012, 0.02), CL.leather, 0, -0.03, 0.1); add(lg.ft, G.b(0.1, 0.04, 0.14), SK, 0, -0.035, 0.1); } },
    moon: () => bootProfile('#c9ced3', { top: 0.18, w: 0.17, acc: '#ff7a1a', sole: '#7b838b', toe: 0.2 }),
  };
  const handFns = {
    fingerless: (a) => { add(a.fo, G.s(0.085, 8, 6), CL.black, 0, -L.fore - 0.01, 0.0, null, [1.05, 0.92, 1.12]); add(a.fo, G.c(0.075, 0.07, 0.06, 8), CL.charcoal, 0, -L.fore + 0.045, 0); for (const x of [-0.045, -0.015, 0.015, 0.045]) add(a.fo, G.b(0.026, 0.045, 0.026), SK, x, -L.fore - 0.085, 0.01); add(a.fo, G.b(0.03, 0.05, 0.03), SK, a === armR ? -0.075 : 0.075, -L.fore - 0.04, 0.045, [0, 0, a === armR ? 0.3 : -0.3]); },
    bare: (a) => { add(a.fo, G.s(0.075, 8, 6), SK, 0, -L.fore - 0.01, 0, null, [1, 1.05, 1.05]); },
    boxing: (a) => { add(a.fo, G.s(0.13, 9, 7), cx.P, 0, -L.fore - 0.04, 0.02, null, [1, 0.95, 1.1]); add(a.fo, G.c(0.085, 0.085, 0.05, 8), CL.white, 0, -L.fore + 0.04, 0); },
    gauntlet: (a) => { add(a.fo, G.s(0.09, 8, 6), CL.steel, 0, -L.fore - 0.01, 0, null, [1.05, 0.95, 1.1], { m: 0.7, r: 0.4 }); add(a.fo, G.c(0.085, 0.075, 0.09, 8), CL.steel, 0, -L.fore + 0.03, 0, null, null, { m: 0.7 }); for (const x of [-0.04, 0, 0.04]) add(a.fo, G.b(0.028, 0.03, 0.03), CL.charcoal, x, -L.fore - 0.08, 0.01); },
    mitten: (a) => { add(a.fo, G.s(0.095, 8, 6), CL.white, 0, -L.fore - 0.01, 0, null, [1, 1.05, 1.1]); add(a.fo, G.c(0.082, 0.08, 0.06, 8), cx.P, 0, -L.fore + 0.04, 0); },
  };
  const ACC = {
    sunglasses: () => { for (const sx of [1, -1]) add(head, G.b(0.1, 0.06, 0.016), CL.black, sx * 0.1, 0.015, headZ(sx * 0.1, 0.015) + 0.012, [0, sx * -0.35, 0]); add(head, G.b(0.05, 0.012, 0.012), CL.black, 0, 0.03, headZ(0, 0.03) + 0.012); },
    round_glasses: () => { for (const sx of [1, -1]) add(head, G.t(0.05, 0.006, 5, 12), CL.gold, sx * 0.1, 0.015, headZ(sx * 0.1, 0.015) + 0.012, [0, sx * -0.35, 0]); add(head, G.b(0.05, 0.008, 0.01), CL.gold, 0, 0.03, headZ(0, 0.03) + 0.014); },
    goggles_forehead: () => { add(head, G.c(HX * 1.03, HX * 1.03, 0.07, 14, true), CL.charcoal, 0, 0.12, 0, null, [1, 1, HEAD.sz / HEAD.sx * 1.03]); for (const sx of [1, -1]) add(head, G.c(0.06, 0.06, 0.04, 10), '#3db8ff', sx * 0.09, 0.14, headZ(sx * 0.09, 0.14) + 0.02, [Math.PI / 2, 0, 0], null, { e: 0x103040 }); },
    scarf: () => { add(spine, G.t(0.12, 0.05, 6, 12), cx.P, 0, 0.46, 0, [Math.PI / 2, 0, 0]); add(spine, G.b(0.08, 0.2, 0.02), cx.P, 0.06, 0.34, frontZ(0.34) + 0.03, [0, 0, 0.1]); },
    dog_tags: () => { add(spine, G.t(0.1, 0.004, 4, 12, Math.PI), CL.steel, 0, 0.4, frontZ(0.4) + 0.008, [0, 0, Math.PI]); for (const y of [0.31, 0.29]) add(spine, G.b(0.035, 0.05, 0.006), CL.steel, 0, y, frontZ(y) + 0.02, null, null, { m: 0.7 }); },
    shoulder_pads: () => { for (const a of [armR, armL]) add(a.sh, G.s(0.115, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), CL.charcoal, 0, 0.02, 0, null, [1, 0.8, 1], { m: 0.3 }); },
    pouch_belt: () => { for (const sx of [1, -1]) add(spine, G.b(0.07, 0.07, 0.05), CL.olive2, sx * 0.13, -0.01, 0.15); },
    thigh_holster: () => { add(legR.hip, G.b(0.05, 0.12, 0.1), CL.leather, 0.1, -0.09, 0.0); add(legR.hip, G.b(0.2, 0.025, 0.12), CL.leather, 0, -0.04, 0.0); },
    elbow_pads: () => { for (const a of [armR, armL]) add(a.up, G.s(0.085, 8, 6), CL.charcoal, 0, -L.upper, 0, null, [1, 0.8, 1]); },
    wristbands: () => { for (const a of [armR, armL]) add(a.fo, G.c(0.075, 0.07, 0.05, 8), cx.P, 0, -L.fore * 0.75, 0); },
    cape: () => { add(spine, G.b(0.5, 0.55, 0.02), cx.P, 0, 0.1, -0.2, [0.18, 0, 0]); add(spine, G.b(0.36, 0.05, 0.05), cx.P, 0, 0.44, -0.13); },
    medals: () => { for (const [i, c] of [CL.gold, '#c0392b', '#3db8ff'].entries()) add(spine, G.c(0.022, 0.022, 0.008, 8), c, 0.12 + i * 0.0, 0.33 - i * 0.05, frontZ(0.3) + 0.02, [Math.PI / 2, 0, 0], null, { m: 0.6 }); },
    headset_mic: () => { add(head, G.t(0.27, 0.012, 5, 12, Math.PI * 0.8), CL.charcoal, 0, 0.0, 0, [0, 0, 0.6]); add(head, G.c(0.04, 0.04, 0.03, 8), CL.charcoal, 0.27, -0.02, 0, [0, 0, Math.PI / 2]); add(head, G.b(0.01, 0.01, 0.14), CL.charcoal, 0.25, -0.1, 0.07); add(head, G.s(0.018, 6, 5), CL.black, 0.12, -0.12, headZ(0.12, -0.12) + 0.02); },
    bandana_neck: () => { add(spine, G.t(0.115, 0.035, 5, 12), cx.P, 0, 0.47, 0, [Math.PI / 2, 0, 0]); add(spine, G.k(0.09, 0.14, 3), cx.P, 0, 0.4, frontZ(0.4) + 0.04, [Math.PI, 0, 0]); },
    tool_belt: () => { for (const [x, s] of [[0.1, 1], [-0.12, 0.8]]) add(spine, G.b(0.05 * s, 0.1, 0.045), CL.leather, x, -0.04, 0.15); add(spine, G.b(0.015, 0.14, 0.015), CL.steel, 0.15, -0.02, 0.15, [0, 0, 0.3]); },
    necklace_skull: () => { add(spine, G.t(0.11, 0.005, 4, 12, Math.PI), CL.black, 0, 0.42, frontZ(0.42) + 0.006, [0, 0, Math.PI]); add(spine, G.s(0.028, 7, 6), CL.white, 0, 0.32, frontZ(0.32) + 0.03); },
  };

  root.traverse((o) => { if (o.isMesh && !o.name) o.name = 'body__' + (o.parent?.name || 'root'); });   // fixed body parts are named after their pivot

  // ---------- apply loadout ----------
  const slots = { eyes: EYES, face: FACE, head: HEADG, body: BODY, bottoms: BOTTOMS, boots: BOOTS };
  function applyLoadout() {
    SK.color.set(SKIN_TONES[LO.skin] ?? SKIN_TONES[0]); flameMat.color.set(FLAME_COLORS[LO.flame] ?? FLAME_COLORS.orange);
    for (const s of ['eyes', 'face', 'head', 'body', 'bottoms', 'boots', 'gloves', 'acc']) clearSlot(s);
    for (const [s, lib] of Object.entries(slots)) { curSlot = s; curItem = lib[LO[s]] ? LO[s] : Object.keys(lib)[0]; (lib[LO[s]] || lib[Object.keys(lib)[0]])(); }
    curSlot = 'gloves'; curItem = handFns[LO.gloves] ? LO.gloves : 'fingerless'; for (const a of [armR, armL]) (handFns[LO.gloves] || handFns.fingerless)(a);
    curSlot = 'acc'; for (const id of LO.accessories) { curItem = id; ACC[id]?.(); }
    muscles.visible = !NO_MUSCLE.has(LO.body); curSlot = '';
  }
  applyLoadout();

  // ---------- equipment ----------
  let right = null, left = null, twoHanded = false;
  function equip(r, l = null) {
    for (const o of [right, left]) o?.parent?.remove(o);
    right = r; left = l; twoHanded = !!(r && !l && r.userData.twoHanded);
    for (const w of [r, l]) if (w && !w.userData._fit) { w.scale.multiplyScalar(WEAPON_SCALE); w.userData._fit = true; }
    if (r) mountR.add(r); if (l) mountL.add(l);
  }

  // ---------- animation (same state object as v1) ----------
  const st = { phase: 0, aimW: 0, dieT: 0, crouchT: 0, thrustT: 0 };
  const tmpV = new THREE.Vector3(), tmpW = new THREE.Vector3(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), e = new THREE.Euler();
  function ik(a, side, targetWorld, strength) {
    spine.updateWorldMatrix(true, false); tmpV.copy(targetWorld); spine.worldToLocal(tmpV); tmpV.sub(SHOULDER[side]);
    const dist = tmpV.length(), d = THREE.MathUtils.clamp(dist, 0.08, L.upper + L.fore - 0.005), dir = tmpV.clone().normalize();
    const A = Math.acos(THREE.MathUtils.clamp((L.upper * L.upper + d * d - L.fore * L.fore) / (2 * L.upper * d), -1, 1));
    const hint = new THREE.Vector3(side === 'r' ? 1 : -1, -1, -0.3); const axis = new THREE.Vector3().crossVectors(dir, hint); if (axis.lengthSq() < 1e-6) axis.set(1, 0, 0); axis.normalize();
    const dirUp = dir.clone().applyAxisAngle(axis, A), elbow = dirUp.clone().multiplyScalar(L.upper), foreDir = dir.clone().multiplyScalar(d).sub(elbow).normalize();
    qA.setFromUnitVectors(DOWN, dirUp); qB.setFromUnitVectors(DOWN, foreDir); const local = qA.clone().invert().multiply(qB); a.up.quaternion.slerp(qA, strength); a.fo.quaternion.slerp(local, strength);
  }
  const swingArm = (a, ang, bend, side) => { e.set(ang, 0, side * 0.12); a.up.quaternion.setFromEuler(e); e.set(bend, 0, 0); a.fo.quaternion.setFromEuler(e); };
  function update(dt, s = {}) {
    const speed = s.speed || 0, thrust = s.thrust || 0, grounded = s.grounded !== false, armed = s.armed !== false && (right || left);
    st.phase += dt * (3 + speed * 7 + (s.sprint ? 2 : 0)); st.crouchT += ((s.crouch ? 1 : 0) - st.crouchT) * Math.min(1, dt * 12); st.thrustT += (thrust - st.thrustT) * Math.min(1, dt * 10); st.dieT += ((s.dead ? 1 : 0) - st.dieT) * Math.min(1, dt * 6);
    const melee = s.melee || 0, flying = !grounded || thrust > 0.05, p = st.phase, sw = Math.sin(p), run = grounded ? speed : 0;
    hips.position.y = 0.40 - st.crouchT * 0.12 + Math.abs(Math.cos(p)) * 0.02 * run;
    spine.rotation.x = st.thrustT * 0.3 + run * 0.08 + st.crouchT * 0.12 - melee * 0.35 * Math.sin(melee * Math.PI);
    head.rotation.x = -(s.aimPitch || 0) * 0.5 - spine.rotation.x * 0.5; aim.rotation.x = -(s.aimPitch || 0);
    const tuck = flying ? 1 : 0;
    legR.hip.rotation.x = -(sw * 0.8 * run) * (1 - tuck) - (0.2 + st.thrustT * 0.12) * tuck - st.crouchT * 0.8; legL.hip.rotation.x = (sw * 0.8 * run) * (1 - tuck) - (0.08 + st.thrustT * 0.08) * tuck - st.crouchT * 0.8;
    legR.kn.rotation.x = (0.1 + Math.max(0, Math.cos(p)) * 0.8 * run) * (1 - tuck) + 0.45 * tuck + st.crouchT * 1.3; legL.kn.rotation.x = (0.1 + Math.max(0, -Math.cos(p)) * 0.8 * run) * (1 - tuck) + 0.3 * tuck + st.crouchT * 1.3;
    for (const lg of [legR, legL]) lg.ft.rotation.x = -(lg.hip.rotation.x + lg.kn.rotation.x) * (1 - tuck * 0.6);   // keep boots flat on the ground
    const wantAim = armed ? (s.aiming ? 1 : 0.85) : 0; st.aimW += (wantAim - st.aimW) * Math.min(1, dt * 10);
    swingArm(armR, -sw * 0.6 * run, 0.2 + run * 0.25, 1); swingArm(armL, sw * 0.6 * run, 0.2 + run * 0.25, -1);
    if (st.aimW > 0.01) { aim.updateWorldMatrix(true, true);
      if (right) { right.getWorldPosition(tmpW); ik(armR, 'r', tmpW, st.aimW); }
      if (left) { left.getWorldPosition(tmpW); ik(armL, 'l', tmpW, st.aimW); } else if (twoHanded && right) { const oh = right.getObjectByName('offhand'); if (oh) { oh.getWorldPosition(tmpW); ik(armL, 'l', tmpW, st.aimW); } } }
    if (melee > 0 && right) { e.set(-1.0 + melee * 2.2, 0, 0); armR.up.quaternion.setFromEuler(e); e.set(0.4, 0, 0); armR.fo.quaternion.setFromEuler(e); }
    const f = st.thrustT; for (const g of flames) { g.visible = f > 0.03; const k = 0.5 + f * 0.9 + Math.random() * 0.25 * f; g.scale.set(0.8 + f * 0.4, k, 0.8 + f * 0.4); }
    root.rotation.x = -st.dieT * 1.45; root.position.y = st.dieT * 0.12;
  }
  function setLoadout(l) { LO = { ...LO, ...l, accessories: l.accessories ? [...l.accessories] : LO.accessories }; applyLoadout(); }
  function setTeam(t) { team = t; applyLoadout(); }
  function dispose() { root.traverse((o) => o.geometry?.dispose?.()); mats.forEach((x) => x.dispose()); SK.dispose(); flameMat.dispose(); flameCore.dispose(); }
  return { root, update, equip, setLoadout, setTeam, dispose, getLoadout: () => ({ ...LO, accessories: [...LO.accessories] }),
    bones: { hips, spine, head, armR, armL, legR, legL, aim }, mounts: { rightHand: mountR, leftHand: mountL, head, back: jet },
    stats: () => { let t = 0; root.traverse((o) => { if (o.isMesh) t += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return { triangles: t }; },
    getSlotMeshes: (slot) => (reg[slot] || []).slice(), pivots: { hips, spine, head, aim, shoulder_R: armR.sh, shoulder_L: armL.sh, upperArm_R: armR.up, upperArm_L: armL.up, forearm_R: armR.fo, forearm_L: armL.fo, hip_R: legR.hip, hip_L: legL.hip, knee_R: legR.kn, knee_L: legL.kn, ankle_R: legR.ft, ankle_L: legL.ft, jetpack: jet },
    noMuscleBodies: [...NO_MUSCLE], height: 1.45 };
}
