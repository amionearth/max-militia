/**
 * MAX MILITIA — weapon & item models v2 (mid-poly, coloured, one mesh per weapon + a small glow mesh)
 * ---------------------------------------------------------------------------
 * Built from the reference name list (m93ba, flame, m14, ak47, tavor, xm8, minigun, smaw, rg6, phasr, shotgun, m16,
 * sawgun, tec9, mp5, uzi, emp, gasnade, fragnade, empnade, machete, proxynad, riot, healthpack, boosttank) plus deagle, magnum.
 * These are ORIGINAL 3D models: each one follows the silhouette and colour identity of the sheet (and of the real-world
 * weapon it is based on) but is modelled from side-profile shapes in code; no game art is copied.
 *
 * How each model is made: the SIDE PROFILE (z forward, y up) is drawn as a polygon and extruded sideways with a small bevel
 * (`slab`), then barrels / scopes / drums are cylinders. Glowing parts (lenses, LEDs, emitters) go in a separate unlit mesh.
 *
 * Conventions (shared with avatar.js): metres, weapon faces +Z, +Y up, ORIGIN = the GRIP for weapons.
 * Pickups (healthpack, boosttank) have their origin at the centre of their base.
 * Markers (child Object3Ds): 'muzzle', 'offhand', 'eject', 'sight'.
 * group.userData = { id, name, slot, twoHanded, dualWield, length, muzzleLocal, triangles }
 *   Aliases kept for older code: sniper=m93ba, rocket=smaw, flamethrower=flame, shield=riot, frag=fragnade, mine=proxynad, gas=gasnade.
 *   NOTE: 'emp' is now the EMP *weapon* from the sheet; the grenade is 'empnade'.
 */
import * as THREE from 'three';

export const K = {
  gm: '#2b2e33', gm2: '#3b3f45', black: '#17181a', steel: '#8a9096', steelD: '#5d6269', wood: '#8a5a2b', wood2: '#6b4423',
  olive: '#5f6b45', olive2: '#4c5638', oliveB: '#5B7055', tan: '#a89a6a', orange: '#ff7a1a', yellow: '#e3c23a', yg: '#b5c43a',
  green: '#6e8b43', teal: '#2f7f86', cyan: '#3de0ff', red: '#d62b2b', white: '#e8e6df', gray: '#9aa0a6', blueGray: '#6b7f8c',
  tube: '#5f5a3a', phasr: '#5d7a6a', navy: '#2d3b52', gold: '#d4af37', brass: '#b08d4a',
};

function builder() {
  const lists = { main: [], glow: [] };
  const mk = (target) => {
    const add = (g, color, x = 0, y = 0, z = 0, rot) => {
      g = g.index ? g.toNonIndexed() : g;
      if (rot) { g.rotateX(rot[0] || 0); g.rotateY(rot[1] || 0); g.rotateZ(rot[2] || 0); }
      g.translate(x, y, z); g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals();
      const c = new THREE.Color(color), n = g.attributes.position.count, arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); lists[target].push(g);
    };
    const slabGeo = (build, w, bevel) => {
      const depth = Math.max(0.002, w - 2 * bevel);
      const g = new THREE.ExtrudeGeometry(build, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 6 });
      g.translate(0, 0, -depth / 2); g.rotateY(-Math.PI / 2); return g;
    };
    const poly = (pts, holes = []) => {
      const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
      for (const h of holes) { const p = new THREE.Path(); h.forEach(([z, y], i) => (i ? p.lineTo(z, y) : p.moveTo(z, y))); sh.holes.push(p); }
      return sh;
    };
    return {
      box: (w, h, d, x, y, z, color, rot) => add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rot),
      // cylinder along an axis; r1 = radius at the +axis end, r2 = at the -axis end
      cyl: (r1, r2, len, x, y, z, color, axis = 'z', seg = 16) => {
        const g = new THREE.CylinderGeometry(r1, r2, len, seg, 1); if (axis === 'z') g.rotateX(Math.PI / 2); else if (axis === 'x') g.rotateZ(-Math.PI / 2); add(g, color, x, y, z);
      },
      sph: (r, x, y, z, color, sx = 1, sy = 1, sz = 1, detail = 2) => { const g = new THREE.IcosahedronGeometry(r, detail); g.scale(sx, sy, sz); add(g, color, x, y, z); },
      // side-profile polygon [[z,y],...] extruded sideways to thickness w, centred at x
      tube: (pts, r, color, radial = 8, segs = 16) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))), segs, r, radial, false), color, 0, 0, 0),
      torus: (R, r, x, y, z, color, rot) => add(new THREE.TorusGeometry(R, r, 6, 14), color, x, y, z, rot),
      slab: (pts, w, color, x = 0, holes = [], bevel = 0.003) => add(slabGeo(poly(pts, holes), w, bevel), color, x, 0, 0),
      // free-form profile: fn(shape) draws with moveTo/lineTo/quadraticCurveTo (z,y coords)
      shape: (fn, w, color, x = 0, bevel = 0.003) => { const sh = new THREE.Shape(); fn(sh); add(slabGeo(sh, w, bevel), color, x, 0, 0); },
    };
  };
  const main = mk('main'), glow = mk('glow');
  const merge = (list) => {
    if (!list.length) return null; let n = 0; for (const g of list) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
    for (const g of list) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); return out;
  };
  return { ...main, g: glow, buildMain: () => merge(lists.main), buildGlow: () => merge(lists.glow) };
}
const trigger = (b, z = 0.05, y = 0.0) => b.slab([[z - 0.03, y], [z + 0.03, y], [z + 0.03, y - 0.03], [z, y - 0.045], [z - 0.03, y - 0.03]], 0.006, K.gm, 0, [[[z - 0.02, y - 0.006], [z + 0.02, y - 0.006], [z + 0.02, y - 0.026], [z, y - 0.036], [z - 0.02, y - 0.026]]], 0.002);
const grip = (b, color = K.gm2, z = 0, y = 0, w = 0.04, len = 0.13, lean = 0.025) => b.slab([[z - 0.03, y], [z + 0.035, y], [z + 0.035 - lean, y - len], [z - 0.03 - lean, y - len]], w, color);

const DEFS = {
  // ───────────── PRIMARY / HEAVY ─────────────
  m93ba(b) {                               // sniper: thin long barrel, high-mag scope, skeletal stock
    const body = '#5a5f4e';
    b.slab([[-0.10, 0.0], [0.42, 0.0], [0.42, 0.095], [0.12, 0.11], [-0.10, 0.10]], 0.05, body);
    b.slab([[-0.10, 0.10], [-0.50, 0.095], [-0.54, -0.06], [-0.42, -0.06], [-0.36, 0.0], [-0.10, 0.0]], 0.045, K.gm2, 0, [[[-0.15, 0.075], [-0.44, 0.072], [-0.47, -0.035], [-0.42, -0.035], [-0.35, 0.025], [-0.15, 0.03]]]);   // skeletal stock
    b.box(0.05, 0.03, 0.1, 0, 0.065, -0.5, K.black);
    b.cyl(0.015, 0.017, 0.68, 0, 0.055, 0.76, K.gm); b.cyl(0.024, 0.024, 0.085, 0, 0.055, 1.14, K.gm2); b.cyl(0.027, 0.027, 0.01, 0, 0.055, 1.095, K.black);
    b.cyl(0.033, 0.033, 0.30, 0, 0.195, 0.14, K.gm, 'z', 20); b.cyl(0.045, 0.035, 0.07, 0, 0.195, 0.31, K.gm2, 'z', 20); b.cyl(0.035, 0.045, 0.06, 0, 0.195, -0.04, K.gm2, 'z', 20);
    b.g.cyl(0.037, 0.037, 0.008, 0, 0.195, 0.347, K.cyan, 'z', 20); b.g.cyl(0.03, 0.03, 0.008, 0, 0.195, -0.075, '#2a6f86', 'z', 20);
    b.box(0.022, 0.06, 0.035, 0, 0.14, 0.05, K.black); b.box(0.022, 0.06, 0.035, 0, 0.14, 0.24, K.black);
    grip(b, K.gm2, -0.02, 0.0, 0.04, 0.14, 0.03); b.box(0.034, 0.09, 0.06, 0, -0.045, 0.16, K.black); trigger(b, 0.07);
    b.cyl(0.008, 0.008, 0.07, 0.05, 0.075, 0.03, K.steel, 'x', 8); b.sph(0.014, 0.088, 0.075, 0.03, K.steel, 1, 1, 1, 1);   // bolt handle
    b.box(0.05, 0.022, 0.05, 0, 0.03, 0.48, K.black); for (const s of [1, -1]) b.cyl(0.006, 0.006, 0.2, 0.022 * s, 0.012, 0.6, K.black, 'z', 6);   // bipod folded forward under the barrel
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.055, 1.19], offhand: [0, 0.0, 0.3], eject: [0.03, 0.09, 0.08], sight: [0, 0.195, -0.1], name: 'M93BA sniper rifle' };
  },
  flame(b) {                               // short heavy nozzle gun + fuel tank + hose
    b.slab([[-0.12, 0.0], [0.30, 0.0], [0.30, 0.10], [0.0, 0.125], [-0.12, 0.10]], 0.065, K.yellow);
    b.slab([[-0.12, 0.10], [-0.2, 0.09], [-0.2, 0.0], [-0.12, 0.0]], 0.07, K.gm2);
    b.cyl(0.06, 0.06, 0.34, 0, 0.19, 0.06, K.yg, 'z', 20); b.cyl(0.062, 0.062, 0.03, 0, 0.19, -0.08, K.gm, 'z', 20); b.cyl(0.062, 0.062, 0.03, 0, 0.19, 0.2, K.gm, 'z', 20); b.sph(0.058, 0, 0.19, 0.23, K.yg, 1, 1, 0.5);
    b.box(0.02, 0.05, 0.05, 0, 0.255, 0.06, K.gm); b.cyl(0.018, 0.018, 0.04, 0, 0.29, 0.06, K.steel, 'y', 10);   // valve
    b.cyl(0.02, 0.02, 0.38, 0, 0.065, 0.49, K.gm); b.cyl(0.034, 0.024, 0.07, 0, 0.065, 0.71, K.gm2); b.cyl(0.008, 0.008, 0.06, 0, 0.1, 0.55, K.steel, 'y', 6);
    b.g.sph(0.016, 0, 0.065, 0.76, K.orange, 1, 1, 1, 1);
    b.tube([[0, 0.19, -0.1], [0, 0.22, -0.24], [0, 0.12, -0.36], [0, -0.04, -0.38], [0, -0.14, -0.3]], 0.014, K.gm, 8, 18); b.sph(0.022, 0, -0.14, -0.3, K.gm2, 1, 1, 1, 1);   // hose to the backpack
    b.slab([[-0.03, 0.0], [0.04, 0.0], [0.035, -0.13], [-0.04, -0.13]], 0.04, K.gm2); b.slab([[0.16, 0.0], [0.22, 0.0], [0.22, -0.1], [0.17, -0.1]], 0.04, K.gm2); trigger(b, 0.06);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.065, 0.78], offhand: [0, -0.03, 0.2], eject: [0, 0.1, 0.1], name: 'Flamethrower' };
  },
  m14(b) {                                 // wooden-stock marksman rifle
    b.slab([[-0.43, 0.095], [-0.3, 0.078], [-0.04, 0.07], [-0.04, 0.0], [-0.08, -0.045], [-0.13, -0.06], [-0.22, -0.025], [-0.34, 0.0], [-0.44, 0.0]], 0.05, K.wood);
    b.slab([[-0.04, 0.0], [0.30, 0.0], [0.30, 0.08], [-0.04, 0.08]], 0.045, K.gm);
    b.slab([[0.30, 0.0], [0.64, 0.004], [0.64, 0.072], [0.30, 0.08]], 0.05, K.wood2); b.slab([[0.30, 0.08], [0.60, 0.075], [0.60, 0.092], [0.30, 0.096]], 0.04, K.wood);
    b.cyl(0.012, 0.012, 0.22, 0, 0.06, 0.75, K.gm); b.cyl(0.018, 0.018, 0.05, 0, 0.06, 0.88, K.gm2); b.cyl(0.009, 0.009, 0.3, 0, 0.02, 0.56, K.steel, 'z', 8);
    b.slab([[0.08, 0.0], [0.17, 0.0], [0.17, -0.11], [0.09, -0.11]], 0.03, K.gm2); b.box(0.01, 0.025, 0.01, 0, 0.105, 0.9, K.black); b.box(0.01, 0.03, 0.03, 0, 0.1, 0.05, K.black);
    trigger(b, 0.03, 0.0);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.06, 0.91], offhand: [0, 0.0, 0.34], eject: [0.03, 0.08, 0.1], sight: [0, 0.11, -0.2], name: 'M14 marksman rifle' };
  },
  ak47(b) {                                // curved banana mag, slanted muzzle brake, gas tube
    b.slab([[-0.43, 0.088], [-0.32, 0.07], [-0.06, 0.07], [-0.06, 0.0], [-0.12, -0.04], [-0.22, -0.02], [-0.34, 0.0], [-0.44, 0.0]], 0.05, K.wood);
    b.slab([[-0.05, 0.0], [0.32, 0.0], [0.32, 0.08], [-0.05, 0.082]], 0.046, K.gm); b.slab([[-0.05, 0.082], [0.30, 0.082], [0.30, 0.1], [-0.05, 0.1]], 0.04, K.black);
    b.slab([[0.32, 0.0], [0.58, 0.004], [0.58, 0.07], [0.32, 0.074]], 0.052, K.wood); b.slab([[0.36, 0.074], [0.56, 0.074], [0.56, 0.095], [0.36, 0.095]], 0.04, K.wood2);
    b.cyl(0.011, 0.011, 0.26, 0, 0.055, 0.72, K.gm); b.cyl(0.011, 0.011, 0.34, 0, 0.108, 0.57, K.steel, 'z', 10); b.cyl(0.016, 0.016, 0.07, 0, 0.055, 0.88, K.gm2); b.box(0.034, 0.02, 0.05, 0, 0.065, 0.905, K.gm2, [-0.5, 0, 0]);
    b.box(0.01, 0.045, 0.01, 0, 0.1, 0.86, K.black); b.box(0.012, 0.04, 0.03, 0, 0.11, 0.0, K.black);
    b.shape((s) => { s.moveTo(0.05, 0.0); s.quadraticCurveTo(0.07, -0.14, 0.17, -0.2); s.lineTo(0.215, -0.17); s.quadraticCurveTo(0.14, -0.1, 0.12, 0.0); }, 0.036, K.gm2);
    grip(b, K.wood, -0.015, 0.0, 0.04, 0.12, 0.03); trigger(b, 0.05);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.055, 0.93], offhand: [0, 0.0, 0.36], eject: [0.03, 0.08, 0.12], sight: [0, 0.12, -0.18], name: 'AK-47' };
  },
  tavor(b) {                               // bullpup: stock and receiver one wedge, mag behind the grip
    b.slab([[-0.34, 0.13], [0.26, 0.13], [0.40, 0.105], [0.40, 0.05], [0.30, 0.03], [0.06, 0.0], [0.0, -0.045], [-0.10, -0.045], [-0.13, 0.0], [-0.34, -0.03]], 0.06, K.olive);
    b.slab([[-0.2, 0.13], [0.2, 0.13], [0.2, 0.145], [-0.2, 0.145]], 0.035, K.gm2); b.box(0.03, 0.04, 0.07, 0, 0.17, 0.14, K.gm); b.g.cyl(0.012, 0.012, 0.004, 0, 0.17, 0.176, K.red, 'z', 10);
    b.slab([[-0.15, -0.04], [-0.07, -0.04], [-0.062, -0.19], [-0.145, -0.19]], 0.036, K.gm); b.slab([[0.09, 0.015], [0.15, 0.015], [0.15, -0.1], [0.1, -0.1]], 0.04, K.olive2);
    b.cyl(0.013, 0.013, 0.22, 0, 0.075, 0.51, K.gm); b.cyl(0.019, 0.019, 0.05, 0, 0.075, 0.65, K.gm2); b.box(0.04, 0.02, 0.05, 0, 0.07, 0.42, K.olive2);
    b.box(0.05, 0.03, 0.06, 0, -0.01, -0.33, K.black); trigger(b, 0.0, -0.01);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.075, 0.675], offhand: [0, -0.06, 0.12], eject: [0.03, 0.08, -0.1], sight: [0, 0.18, -0.15], name: 'TAR-21 Tavor' };
  },
  xm8(b) {                                 // rounded composite rifle with integrated optic
    const c = '#6f7a5f';
    b.slab([[-0.36, 0.115], [-0.2, 0.125], [0.0, 0.115], [0.32, 0.105], [0.34, 0.02], [0.0, 0.0], [-0.02, -0.05], [-0.10, -0.05], [-0.36, 0.0]], 0.056, c);
    b.slab([[-0.08, 0.115], [-0.02, 0.19], [0.22, 0.19], [0.28, 0.105]], 0.042, K.gm2, 0, [[[-0.0, 0.125], [0.03, 0.172], [0.2, 0.172], [0.24, 0.125]]]);
    b.g.cyl(0.014, 0.014, 0.01, 0, 0.15, 0.24, K.cyan, 'z', 12);
    b.shape((s) => { s.moveTo(0.06, -0.05); s.quadraticCurveTo(0.05, -0.12, 0.08, -0.17); s.lineTo(0.14, -0.17); s.quadraticCurveTo(0.12, -0.1, 0.12, -0.05); }, 0.034, K.gm);
    b.slab([[0.32, 0.0], [0.5, 0.01], [0.5, 0.085], [0.32, 0.1]], 0.05, c); b.cyl(0.013, 0.013, 0.2, 0, 0.065, 0.58, K.gm); b.cyl(0.02, 0.02, 0.06, 0, 0.065, 0.7, K.gm2);
    b.box(0.04, 0.02, 0.2, 0, 0.1, -0.2, K.gm, [0, 0, 0]); trigger(b, 0.03, 0.0);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.065, 0.73], offhand: [0, 0.0, 0.34], eject: [0.03, 0.08, 0.05], sight: [0, 0.19, -0.12], name: 'XM8' };
  },
  minigun(b) {                             // rotary cannon: barrel cluster, big feed, chunky body
    b.cyl(0.085, 0.085, 0.3, 0, 0.0, 0.1, K.gm, 'z', 20); b.cyl(0.095, 0.095, 0.05, 0, 0.0, -0.06, K.gm2, 'z', 20); b.box(0.16, 0.2, 0.22, 0, 0.0, -0.2, K.gm2);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.cyl(0.016, 0.016, 0.6, Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0.7, K.steelD, 'z', 8); }
    for (const z of [0.42, 0.75]) b.cyl(0.07, 0.07, 0.025, 0, 0, z, K.gm2, 'z', 20); b.cyl(0.02, 0.02, 0.7, 0, 0, 0.62, K.black, 'z', 8);
    b.box(0.07, 0.12, 0.2, -0.13, 0.04, -0.12, K.steelD); for (let i = 0; i < 8; i++) b.box(0.06, 0.03, 0.03, -0.12 - i * 0.012, 0.1 - i * 0.012, -0.2 + i * 0.03, K.brass);   // ammo feed
    b.slab([[-0.08, 0.1], [0.1, 0.1], [0.1, 0.17], [-0.08, 0.17]], 0.03, K.gm); b.box(0.03, 0.1, 0.03, 0, 0.14, 0.04, K.black); b.slab([[-0.04, -0.07], [0.04, -0.07], [0.035, -0.2], [-0.045, -0.2]], 0.045, K.gm2); b.box(0.08, 0.04, 0.12, 0, 0.1, -0.2, K.red);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0, 1.02], offhand: [0, 0.14, 0.04], eject: [0.1, 0.0, -0.1], name: 'Minigun' };
  },
  smaw(b) {                                // rocket launcher: thick tube, optic, warhead tip
    b.cyl(0.062, 0.062, 0.85, 0, 0.1, 0.3, K.tube, 'z', 20); b.cyl(0.07, 0.07, 0.03, 0, 0.1, 0.72, K.gm2, 'z', 20); b.cyl(0.07, 0.07, 0.03, 0, 0.1, -0.11, K.gm2, 'z', 20); b.cyl(0.066, 0.066, 0.02, 0, 0.1, 0.4, K.gm, 'z', 20);
    b.cyl(0.001, 0.05, 0.14, 0, 0.1, 0.82, K.red, 'z', 16); b.cyl(0.05, 0.05, 0.12, 0, 0.1, 0.72, K.orange, 'z', 16);
    b.box(0.05, 0.06, 0.2, 0, 0.19, 0.1, K.gm); b.cyl(0.026, 0.026, 0.12, 0, 0.225, 0.1, K.gm2, 'z', 16); b.g.cyl(0.028, 0.028, 0.006, 0, 0.225, 0.162, K.cyan, 'z', 16); b.box(0.03, 0.04, 0.06, 0, 0.17, 0.5, K.gm2);
    b.slab([[-0.03, 0.04], [0.04, 0.04], [0.035, -0.09], [-0.04, -0.09]], 0.04, K.gm2); b.slab([[0.25, 0.04], [0.32, 0.04], [0.32, -0.07], [0.26, -0.07]], 0.04, K.gm2); b.box(0.11, 0.07, 0.17, 0, 0.12, -0.14, K.black);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.1, 0.9], offhand: [0, -0.03, 0.28], eject: [0, 0.1, -0.12], sight: [0, 0.225, -0.15], name: 'SMAW rocket launcher' };
  },
  rg6(b) {                                 // revolving grenade launcher: big drum upfront
    b.slab([[-0.12, 0.0], [0.3, -0.01], [0.3, 0.09], [-0.12, 0.095]], 0.06, K.gm); b.cyl(0.078, 0.078, 0.17, 0, 0.035, 0.14, K.black, 'z', 12); b.cyl(0.082, 0.082, 0.02, 0, 0.035, 0.065, K.gm2, 'z', 12); b.cyl(0.082, 0.082, 0.02, 0, 0.035, 0.215, K.gm2, 'z', 12);
    b.cyl(0.032, 0.032, 0.26, 0, 0.04, 0.42, K.gm2); b.cyl(0.04, 0.04, 0.03, 0, 0.04, 0.55, K.black);
    b.slab([[0.0, 0.095], [0.04, 0.15], [0.24, 0.15], [0.28, 0.09]], 0.03, K.black, 0, [[[0.05, 0.1], [0.075, 0.138], [0.205, 0.138], [0.23, 0.1]]]);
    for (const s of [1, -1]) b.box(0.01, 0.012, 0.3, 0.02 * s, 0.075, -0.27, K.steelD, [0, 0, 0]); b.box(0.05, 0.075, 0.03, 0, 0.04, -0.4, K.black);
    grip(b, K.gm2, 0, 0.0, 0.045, 0.14, 0.03); b.slab([[0.3, 0.0], [0.36, 0.0], [0.36, -0.11], [0.31, -0.11]], 0.045, K.gm2); trigger(b, 0.06);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.04, 0.57], offhand: [0, -0.05, 0.33], eject: [0, 0.05, 0.1], sight: [0, 0.16, -0.05], name: 'RG-6 grenade launcher' };
  },
  phasr(b) {                               // sci-fi laser rifle
    b.slab([[-0.28, 0.05], [-0.02, 0.1], [0.5, 0.105], [0.56, 0.05], [0.5, -0.005], [-0.28, 0.0]], 0.085, K.phasr);
    b.slab([[-0.02, 0.1], [0.04, 0.17], [0.3, 0.17], [0.38, 0.105]], 0.06, '#2c3a36'); b.g.box(0.035, 0.012, 0.18, 0, 0.176, 0.17, K.cyan);
    for (let i = 0; i < 4; i++) b.g.box(0.09, 0.008, 0.012, 0, 0.078, 0.2 + i * 0.07, K.cyan); b.cyl(0.04, 0.05, 0.1, 0, 0.05, 0.6, '#35514a', 'z', 6); b.g.cyl(0.026, 0.026, 0.01, 0, 0.05, 0.655, K.cyan, 'z', 6);
    b.slab([[0.1, 0.0], [0.2, 0.0], [0.2, -0.05], [0.1, -0.05]], 0.05, '#2c3a36'); grip(b, '#2c3a36', 0, 0.0, 0.045, 0.12, 0.03); b.box(0.04, 0.04, 0.1, 0, 0.0, -0.3, K.gm2);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.05, 0.665], offhand: [0, 0.0, 0.3], eject: [0, 0.1, 0.1], sight: [0, 0.17, -0.1], name: 'PHASR laser rifle' };
  },
  shotgun(b) {                             // pump shotgun: barrel + magazine tube + pump slide
    b.slab([[-0.42, 0.09], [-0.3, 0.075], [-0.05, 0.072], [-0.05, 0.0], [-0.1, -0.04], [-0.2, -0.02], [-0.32, 0.0], [-0.43, 0.0]], 0.05, K.gm2);
    b.slab([[-0.05, 0.0], [0.24, 0.0], [0.24, 0.085], [-0.05, 0.085]], 0.05, K.gm);
    b.cyl(0.022, 0.022, 0.56, 0, 0.075, 0.5, K.steel); b.cyl(0.02, 0.02, 0.46, 0, 0.03, 0.46, K.gm); b.slab([[0.28, -0.0], [0.48, 0.0], [0.48, 0.05], [0.28, 0.05]], 0.06, K.wood2); b.cyl(0.026, 0.026, 0.02, 0, 0.03, 0.74, K.gm2);
    b.sph(0.009, 0, 0.1, 0.78, K.steel, 1, 1, 1, 1); grip(b, K.gm2, -0.0, 0.0, 0.04, 0.12, 0.03); trigger(b, 0.05);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.075, 0.79], offhand: [0, 0.0, 0.34], eject: [0.03, 0.08, 0.08], sight: [0, 0.12, -0.12], name: 'Pump shotgun' };
  },
  m16(b) {                                 // carrying handle loop, straight stock, box mag
    b.slab([[-0.42, 0.075], [-0.1, 0.075], [-0.1, 0.0], [-0.12, -0.03], [-0.2, -0.015], [-0.3, -0.02], [-0.42, -0.03]], 0.045, K.gm);
    b.slab([[-0.1, 0.0], [0.28, 0.0], [0.28, 0.085], [-0.1, 0.085]], 0.045, K.black);
    b.slab([[-0.04, 0.085], [0.06, 0.17], [0.22, 0.17], [0.27, 0.085]], 0.032, K.black, 0, [[[0.0, 0.098], [0.075, 0.155], [0.205, 0.155], [0.245, 0.098]]]);
    b.cyl(0.03, 0.03, 0.26, 0, 0.04, 0.41, K.gm2); b.cyl(0.011, 0.011, 0.2, 0, 0.065, 0.64, K.gm); b.cyl(0.018, 0.018, 0.06, 0, 0.065, 0.76, K.gm2); b.box(0.02, 0.07, 0.03, 0, 0.1, 0.62, K.black);
    b.slab([[0.07, 0.0], [0.16, 0.0], [0.15, -0.14], [0.06, -0.14]], 0.032, K.gm2); grip(b, K.gm2, -0.015, 0.0, 0.04, 0.12, 0.035); trigger(b, 0.05); b.box(0.04, 0.09, 0.012, 0, 0.02, -0.42, K.black);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.065, 0.79], offhand: [0, 0.0, 0.36], eject: [0.03, 0.08, 0.08], sight: [0, 0.18, -0.1], name: 'M16 assault rifle' };
  },
  sawgun(b) {                              // saw-blade launcher: rounded body + big saw disc
    b.slab([[-0.2, 0.0], [0.34, 0.0], [0.34, 0.12], [0.1, 0.15], [-0.2, 0.12]], 0.09, K.gray);
    b.cyl(0.115, 0.115, 0.05, 0.062, 0.07, 0.12, K.steelD, 'x', 24); b.cyl(0.095, 0.095, 0.052, 0.062, 0.07, 0.12, K.gray, 'x', 24);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.box(0.052, 0.028, 0.028, 0.065, 0.07 + Math.sin(a) * 0.12, 0.12 + Math.cos(a) * 0.12, K.steel, [a, 0, 0]); }
    b.g.cyl(0.02, 0.02, 0.056, 0.062, 0.07, 0.12, K.orange, 'x', 10); b.cyl(0.03, 0.03, 0.2, 0, 0.065, 0.44, K.gm2); b.cyl(0.045, 0.035, 0.05, 0, 0.065, 0.56, K.gm);
    grip(b, K.gm2, 0, 0.0, 0.045, 0.13, 0.03); b.slab([[0.26, 0.0], [0.32, 0.0], [0.32, -0.08], [0.27, -0.08]], 0.04, K.gm2); trigger(b, 0.06); b.box(0.06, 0.06, 0.08, 0, 0.07, -0.24, K.gm2);
    return { slot: 'primary', twoHanded: true, muzzle: [0, 0.065, 0.585], offhand: [0, -0.02, 0.29], eject: [0.04, 0.1, 0.1], name: 'Saw gun' };
  },
  // ───────────── SMG / HANDGUNS (dual-wield capable) ─────────────
  tec9(b) {                                // boxy machine pistol, stick mag in front of the grip
    b.slab([[-0.12, 0.0], [0.24, 0.0], [0.24, 0.1], [-0.12, 0.1]], 0.05, K.black); b.cyl(0.036, 0.036, 0.16, 0, 0.065, 0.32, K.gm, 'z', 14);
    for (let i = 0; i < 5; i++) b.cyl(0.0095, 0.0095, 0.042, 0, 0.065 + Math.sin(i * 1.256) * 0.036, 0.32 + 0, K.black, 'z', 6);
    b.slab([[0.1, 0.0], [0.17, 0.0], [0.18, -0.19], [0.11, -0.19]], 0.034, K.gm2); grip(b, K.gm, -0.02, 0.0, 0.04, 0.12, 0.03); trigger(b, 0.05); b.box(0.012, 0.025, 0.01, 0, 0.11, 0.22, K.gm2); b.box(0.016, 0.02, 0.04, 0, 0.11, -0.1, K.gm2);
    return { slot: 'secondary', dualWield: true, twoHanded: false, muzzle: [0, 0.065, 0.405], offhand: [0, -0.03, 0.05], eject: [0.03, 0.09, 0.05], name: 'TEC-9' };
  },
  mp5(b) {                                 // curved mag, cocking tube, wire stock
    b.slab([[-0.14, 0.0], [0.26, 0.0], [0.26, 0.095], [-0.14, 0.1]], 0.052, K.black); b.cyl(0.015, 0.015, 0.14, -0.04, 0.11, 0.06, K.gm2, 'z', 8);
    b.slab([[0.22, 0.0], [0.38, 0.0], [0.38, 0.075], [0.22, 0.08]], 0.056, K.gm); b.cyl(0.012, 0.012, 0.12, 0, 0.065, 0.44, K.gm); b.cyl(0.02, 0.02, 0.04, 0, 0.065, 0.51, K.gm2);
    b.shape((s) => { s.moveTo(0.06, 0.0); s.quadraticCurveTo(0.075, -0.1, 0.14, -0.19); s.lineTo(0.185, -0.165); s.quadraticCurveTo(0.13, -0.09, 0.115, 0.0); }, 0.036, K.gm2);
    grip(b, K.gm, -0.015, 0.0, 0.04, 0.12, 0.03); trigger(b, 0.05);
    for (const y of [0.09, 0.03]) b.box(0.01, 0.01, 0.2, 0.0, y, -0.24, K.gm2); b.box(0.012, 0.075, 0.012, 0, 0.06, -0.34, K.gm2); b.box(0.04, 0.09, 0.012, 0, 0.055, -0.345, K.black);
    b.box(0.01, 0.025, 0.01, 0, 0.11, 0.47, K.black); b.cyl(0.014, 0.014, 0.01, 0, 0.115, -0.1, K.black, 'z', 8);
    return { slot: 'secondary', dualWield: true, twoHanded: false, muzzle: [0, 0.065, 0.53], offhand: [0, -0.03, 0.06], eject: [0.03, 0.09, 0.06], name: 'MP5' };
  },
  uzi(b) {                                 // compact SMG, mag inside the grip
    b.slab([[-0.12, 0.035], [0.27, 0.035], [0.27, 0.115], [0.1, 0.125], [-0.12, 0.115]], 0.058, K.gm);
    b.slab([[-0.035, 0.035], [0.035, 0.035], [0.048, -0.21], [-0.03, -0.21]], 0.044, K.black);
    b.cyl(0.012, 0.012, 0.12, 0, 0.085, 0.33, K.steel); b.cyl(0.017, 0.017, 0.05, 0, 0.085, 0.4, K.gm2); b.box(0.012, 0.04, 0.012, 0, 0.14, 0.27, K.black); b.box(0.02, 0.012, 0.03, 0, 0.13, -0.08, K.black);
    for (const y of [0.1, 0.06]) b.box(0.01, 0.008, 0.18, 0, y, -0.2, K.gm2); b.box(0.04, 0.07, 0.01, 0, 0.08, -0.29, K.black); trigger(b, 0.06, 0.035);
    return { slot: 'primary', dualWield: true, twoHanded: false, muzzle: [0, 0.085, 0.43], offhand: [0, 0.04, 0.2], eject: [0.03, 0.1, 0.1], name: 'Uzi' };
  },
  emp(b) {                                 // EMP weapon: flared emitter dish
    b.slab([[-0.2, 0.0], [0.28, 0.0], [0.3, 0.09], [0.0, 0.11], [-0.2, 0.09]], 0.07, '#35566a');
    b.slab([[-0.04, 0.11], [0.0, 0.15], [0.22, 0.15], [0.26, 0.095]], 0.045, K.gm2); b.g.box(0.03, 0.01, 0.12, 0, 0.156, 0.11, K.cyan);
    b.cyl(0.03, 0.03, 0.14, 0, 0.055, 0.37, K.gm2, 'z', 14); for (const z of [0.34, 0.4]) b.cyl(0.042, 0.042, 0.016, 0, 0.055, z, K.teal, 'z', 14);
    b.cyl(0.1, 0.04, 0.1, 0, 0.055, 0.5, K.steel, 'z', 20); b.cyl(0.104, 0.104, 0.014, 0, 0.055, 0.55, K.teal, 'z', 20); b.g.cyl(0.07, 0.07, 0.008, 0, 0.055, 0.552, K.cyan, 'z', 20);
    grip(b, K.gm2, 0, 0.0, 0.045, 0.13, 0.03); trigger(b, 0.06);
    return { slot: 'secondary', dualWield: true, twoHanded: false, muzzle: [0, 0.055, 0.56], offhand: [0, 0.0, 0.2], eject: [0, 0.09, 0.05], name: 'EMP weapon' };
  },
  deagle(b, o) {
    const m = o.gold ? K.gold : K.steel;
    b.slab([[-0.02, 0.1], [0.26, 0.1], [0.26, 0.04], [-0.02, 0.04]], 0.036, m); b.slab([[-0.04, 0.04], [0.2, 0.04], [0.2, 0.0], [0.06, 0.0], [0.04, -0.01], [-0.04, 0.0]], 0.032, K.gm);
    b.cyl(0.015, 0.015, 0.05, 0, 0.075, 0.28, K.gm2); grip(b, K.black, -0.005, 0.04, 0.038, 0.13, 0.03); trigger(b, 0.09, 0.0); b.box(0.01, 0.014, 0.01, 0, 0.108, -0.01, K.black); b.box(0.01, 0.012, 0.01, 0, 0.105, 0.25, K.black);
    return { slot: 'secondary', dualWield: true, twoHanded: false, muzzle: [0, 0.075, 0.305], offhand: [0, -0.03, 0.02], eject: [0.02, 0.1, 0.08], name: 'Desert Eagle' };
  },
  magnum(b) {
    b.cyl(0.017, 0.017, 0.2, 0, 0.08, 0.24, K.steel); b.box(0.012, 0.01, 0.2, 0, 0.1, 0.24, K.steel); b.cyl(0.034, 0.034, 0.065, 0, 0.065, 0.06, K.steel, 'z', 12); b.slab([[-0.05, 0.1], [0.1, 0.1], [0.12, 0.03], [-0.03, 0.02]], 0.03, K.gm);
    b.slab([[-0.05, 0.1], [0.0, 0.1], [-0.02, 0.0], [-0.1, -0.08], [-0.15, -0.06], [-0.09, 0.03]], 0.036, K.wood2); b.box(0.01, 0.03, 0.02, 0, 0.12, -0.05, K.gm); trigger(b, 0.06, 0.02);
    return { slot: 'secondary', dualWield: true, twoHanded: false, muzzle: [0, 0.08, 0.345], offhand: [0, -0.03, 0.02], eject: [0.02, 0.08, 0.04], name: 'Magnum' };
  },
  // ───────────── GRENADES, MELEE, SHIELD, PICKUPS ─────────────
  gasnade(b) {                             // canister with hazard stripes and valve top
    b.cyl(0.042, 0.042, 0.13, 0, 0, 0, K.yg, 'y', 10); b.cyl(0.044, 0.044, 0.012, 0, 0.04, 0, K.black, 'y', 10); b.cyl(0.044, 0.044, 0.012, 0, -0.04, 0, K.black, 'y', 10);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; b.box(0.012, 0.03, 0.006, Math.sin(a) * 0.043, 0.0, Math.cos(a) * 0.043, K.black, [0, a, 0]); }
    b.cyl(0.03, 0.04, 0.025, 0, 0.078, 0, K.gm2, 'y', 10); b.cyl(0.012, 0.012, 0.03, 0, 0.1, 0, K.steel, 'y', 8); b.box(0.04, 0.008, 0.01, 0, 0.118, 0, K.steel); b.cyl(0.04, 0.036, 0.012, 0, -0.07, 0, K.gm, 'y', 10);
    return { slot: 'grenade', twoHanded: false, muzzle: [0, 0, 0], offhand: [0, 0, 0], name: 'Gas grenade' };
  },
  fragnade(b) {                            // pineapple with grid, lever and pin
    b.sph(0.05, 0, 0, 0, K.green, 1, 1.18, 1, 2);
    for (let r = -2; r <= 2; r++) { const y = r * 0.032, rad = Math.sqrt(Math.max(0, 0.05 * 0.05 - (y / 1.18) ** 2)); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + (r & 1) * 0.35; b.box(0.02, 0.02, 0.01, Math.sin(a) * rad, y, Math.cos(a) * rad, K.olive2, [0, a, 0]); } }
    b.cyl(0.018, 0.024, 0.03, 0, 0.065, 0, K.gm2, 'y', 10); b.slab([[0.0, 0.085], [0.06, 0.066], [0.064, -0.03], [0.054, -0.03], [0.052, 0.054], [0.0, 0.072]], 0.014, K.steel); b.torus(0.014, 0.0035, 0.0, 0.098, 0.0, K.steel, [0, Math.PI / 2, 0]);
    return { slot: 'grenade', twoHanded: false, muzzle: [0, 0, 0], offhand: [0, 0, 0], name: 'Frag grenade' };
  },
  empnade(b) {                             // dark sphere with glowing core strips
    b.sph(0.052, 0, 0, 0, K.navy, 1, 1, 1, 1); for (const rz of [0, Math.PI / 2]) b.g.cyl(0.054, 0.054, 0.014, 0, 0, 0, K.cyan, 'y', 18);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.g.box(0.012, 0.05, 0.006, Math.sin(a) * 0.052, 0.0, Math.cos(a) * 0.052, K.cyan, [0, a, 0]); }
    b.cyl(0.02, 0.026, 0.03, 0, 0.058, 0, K.gm2, 'y', 8); b.cyl(0.012, 0.012, 0.025, 0, 0.083, 0, K.steel, 'y', 8);
    return { slot: 'grenade', twoHanded: false, muzzle: [0, 0, 0], offhand: [0, 0, 0], name: 'EMP grenade' };
  },
  machete(b) {                             // broad heavy-backed blade
    b.slab([[0.05, 0.034], [0.5, 0.045], [0.58, 0.02], [0.6, -0.012], [0.5, -0.032], [0.05, -0.03]], 0.008, K.steel);
    b.slab([[0.05, 0.045], [0.52, 0.056], [0.52, 0.04], [0.05, 0.03]], 0.018, K.steelD);
    b.slab([[-0.12, 0.028], [0.05, 0.034], [0.05, -0.03], [-0.12, -0.036]], 0.03, K.black); for (const z of [-0.07, 0.0]) b.cyl(0.008, 0.008, 0.036, 0, -0.003, z, K.steel, 'x', 8);
    b.box(0.036, 0.09, 0.016, 0, 0.0, 0.055, K.steelD);
    return { slot: 'melee', twoHanded: false, muzzle: [0, 0.0, 0.6], offhand: [0, 0, 0], name: 'Machete' };
  },
  proxynad(b) {                            // flat disc mine with central light
    b.cyl(0.092, 0.092, 0.03, 0, 0.0, 0, K.steelD, 'y', 24); b.cyl(0.076, 0.088, 0.016, 0, 0.022, 0, K.gm2, 'y', 24); b.cyl(0.05, 0.056, 0.012, 0, 0.036, 0, K.steel, 'y', 20);
    b.g.cyl(0.018, 0.018, 0.01, 0, 0.044, 0, '#58ff7a', 'y', 12); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; b.sph(0.01, Math.sin(a) * 0.065, 0.034, Math.cos(a) * 0.065, K.green, 1, 0.6, 1, 1); b.cyl(0.0, 0.012, 0.04, Math.sin(a) * 0.075, -0.03, Math.cos(a) * 0.075, K.gm, 'y', 6); }
    return { slot: 'grenade', twoHanded: false, muzzle: [0, 0, 0], offhand: [0, 0, 0], name: 'Proximity mine' };
  },
  riot(b) {                                // olive tall shield with window and curved sides
    const o = K.olive2;
    b.box(0.34, 0.9, 0.045, 0, 0.05, 0.32, o); b.box(0.16, 0.9, 0.04, 0.24, 0.05, 0.29, o, [0, 0.4, 0]); b.box(0.16, 0.9, 0.04, -0.24, 0.05, 0.29, o, [0, -0.4, 0]);
    b.box(0.3, 0.14, 0.055, 0, 0.3, 0.335, K.black); b.g.box(0.26, 0.1, 0.01, 0, 0.3, 0.366, '#2a6f86');
    b.box(0.62, 0.03, 0.06, 0, 0.5, 0.31, K.steelD); b.box(0.62, 0.03, 0.06, 0, -0.4, 0.31, K.steelD);
    b.box(0.04, 0.04, 0.16, 0, 0.0, 0.2, K.gm); b.box(0.04, 0.2, 0.04, 0, 0.0, 0.14, K.gm2); b.box(0.2, 0.05, 0.012, 0, -0.1, 0.345, K.white);
    return { slot: 'offhand', twoHanded: false, muzzle: [0, 0.05, 0.36], offhand: [0, 0, 0], name: 'Riot shield' };
  },
  healthpack(b) {                          // olive case, white panel, red cross (pickup: origin = base centre)
    b.box(0.3, 0.2, 0.12, 0, 0.1, 0, K.oliveB); b.box(0.31, 0.02, 0.125, 0, 0.2, 0, K.olive2); b.box(0.31, 0.02, 0.125, 0, 0.01, 0, K.olive2);
    b.box(0.2, 0.15, 0.01, 0, 0.1, 0.062, K.white); b.box(0.1, 0.03, 0.012, 0, 0.1, 0.066, K.red); b.box(0.03, 0.1, 0.012, 0, 0.1, 0.066, K.red);
    b.box(0.06, 0.03, 0.14, 0, 0.222, 0, K.gm2); for (const x of [-0.1, 0.1]) b.box(0.03, 0.04, 0.016, x, 0.14, 0.064, K.steel); b.box(0.3, 0.02, 0.125, 0, 0.1, 0, K.olive2)
    return { slot: 'pickup', twoHanded: false, muzzle: [0, 0.1, 0.07], offhand: [0, 0, 0], name: 'Health pack' };
  },
  boosttank(b) {                           // 8-sided fuel bottle with brackets and nozzle (pickup: origin = base centre)
    b.cyl(0.1, 0.1, 0.34, 0, 0.19, 0, K.blueGray, 'y', 8); b.cyl(0.103, 0.103, 0.025, 0, 0.09, 0, K.oliveB, 'y', 8); b.cyl(0.103, 0.103, 0.025, 0, 0.29, 0, K.oliveB, 'y', 8);
    b.sph(0.085, 0, 0.36, 0, K.blueGray, 1, 0.7, 1, 1); b.cyl(0.028, 0.034, 0.07, 0, 0.42, 0, K.steel, 'y', 8); b.cyl(0.04, 0.04, 0.015, 0, 0.462, 0, K.gm2, 'y', 8);
    b.cyl(0.11, 0.115, 0.03, 0, 0.015, 0, K.gm, 'y', 8); b.g.box(0.012, 0.14, 0.006, 0, 0.2, 0.101, K.cyan); b.box(0.03, 0.05, 0.04, 0.1, 0.19, 0, K.gm2); b.cyl(0.02, 0.02, 0.01, 0, 0.36, 0.09, K.red, 'z', 8);
    return { slot: 'pickup', twoHanded: false, muzzle: [0, 0.46, 0], offhand: [0, 0, 0], name: 'Boost tank' };
  },
};
const ALIAS = { sniper: 'm93ba', rocket: 'smaw', flamethrower: 'flame', shield: 'riot', frag: 'fragnade', mine: 'proxynad', gas: 'gasnade' };
export const WEAPON_IDS = Object.keys(DEFS);

export function buildWeapon(idIn, opts = {}) {
  const id = ALIAS[idIn] || idIn, def = DEFS[id]; if (!def) throw new Error('Unknown weapon: ' + idIn);
  const b = builder(), meta = def(b, opts);
  const group = new THREE.Group(); group.name = 'weapon_' + id;
  const body = new THREE.Mesh(b.buildMain(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.3, flatShading: true }));
  body.name = 'body'; body.userData = { part: 'body' }; body.castShadow = true; group.add(body);
  const gg = b.buildGlow(); if (gg) { const gm = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ vertexColors: true })); gm.name = 'glow'; gm.userData = { part: 'glow' }; group.add(gm); }
  for (const k of ['muzzle', 'offhand', 'eject', 'sight']) if (meta[k]) { const o = new THREE.Object3D(); o.name = k; o.userData = { marker: k }; o.position.fromArray(meta[k]); group.add(o); }
  const sc = ['primary', 'secondary', 'melee'].includes(meta.slot) ? 0.8 : 1;   // hand-held guns are scaled to sit right on a 1.8 m avatar
  group.scale.setScalar(sc);
  body.geometry.computeBoundingBox(); const bb = body.geometry.boundingBox;
  let tris = body.geometry.attributes.position.count / 3; if (gg) tris += gg.attributes.position.count / 3;
  group.userData = { id, name: meta.name, slot: meta.slot, twoHanded: meta.twoHanded, dualWield: !!meta.dualWield, length: (bb.max.z - bb.min.z) * sc, muzzleLocal: meta.muzzle, triangles: tris };
  return group;
}
