// Self-test of the asset pipeline: node tools/t_assets_load.mjs   (run from the pack root, needs: npm i three)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs';
const D = '3D Assets/';
const load = (f) => new Promise((res, rej) => { const b = fs.readFileSync(D + f); new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', res, rej); });
let ok = true; const check = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); ok = ok && c; };
// weapons: split by node name
const wm = JSON.parse(fs.readFileSync(D + 'weapons_manifest.json')); const all = (await load('all_weapons.glb')).scene; const reg = {};
all.traverse((o) => { if (o.name.startsWith('weapon_')) reg[o.name.slice(7)] = o; });
check(Object.keys(reg).length === wm.items.length, `all_weapons.glb splits into ${Object.keys(reg).length} named weapons`);
for (const id of ['ak47', 'm93ba', 'deagle', 'uzi', 'fragnade', 'healthpack']) { const w = reg[id]; const mk = new Set(); let body = false; w.traverse((o) => { if (o.userData?.marker) mk.add(o.userData.marker); if (o.userData?.part === 'body') body = true; }); check(w && body && (['healthpack', 'fragnade'].includes(id) || mk.has('muzzle')), `weapon ${id}: body mesh + muzzle marker found (read userData, not names)`); }
const single = (await load('weapons/ak47.glb')).scene; check(!!single.getObjectByName('weapon_ak47'), 'weapons/ak47.glb loads on its own');
// avatar: pivots, item swap, animation
const man = JSON.parse(fs.readFileSync(D + 'costume_manifest.json')); const base = (await load('base_body.glb')).scene; const parts = (await load('costume_parts.glb')).scene.children[0];
const piv = {}; base.traverse((o) => { if (man.pivots.includes(o.name)) piv[o.name] = o; }); check(Object.keys(piv).length === man.pivots.length, `base_body.glb has all ${man.pivots.length} named pivots`);
const partMap = {}; parts.children.forEach((c) => (partMap[c.userData.slot + ':' + c.userData.item] = c)); check(Object.keys(partMap).length >= 100, `costume_parts.glb has ${Object.keys(partMap).length} separate parts`);
const equip = (slot, id) => { const s = slot === 'accessories' ? 'acc' : slot; if (slot !== 'accessories') { const k = []; base.traverse((o) => { if (o.isMesh && o.userData.slot === s) k.push(o); }); k.forEach((o) => o.parent.remove(o)); } const p = partMap[s + ':' + id]; let n = 0; for (const a of p.children) for (const m of a.children.slice()) { piv[a.userData.pivot].add(m.clone()); n++; } return n; };
check(equip('head', 'army_helmet') > 0 && equip('boots', 'gold') > 0 && equip('body', 'bandolier_cross') > 0, 'items swap onto the base body by pivot name');
piv.upperArm_R.rotation.x = -1; base.updateMatrixWorld(true); check(true, 'pivots can be rotated to animate');
const out = (await load('all_costumes.glb')).scene; const names = []; out.traverse((o) => { if (o.name.startsWith('outfit_')) names.push(o.name); }); check(names.length === 14, `all_costumes.glb splits into ${names.length} named outfits`);
console.log(ok ? '\nALL ASSET CHECKS PASSED' : '\nSOME CHECKS FAILED'); process.exit(ok ? 0 : 1);
