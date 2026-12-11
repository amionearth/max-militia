# MAX MILITIA — How to use the provided 3D assets in the game (do not rebuild them)

Copy the folder `3D Assets/` from this pack **into** `C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\` (merge, keep your existing `MAX_MILITIA_MAP_OUTPOST` folder). Run `node tools/t_assets_load.mjs` (after `npm i three`) to confirm everything loads.

## What each file is
| File | Contents | How the game splits it |
|---|---|---|
| `base_body.glb` | Default avatar (chibi body, black gloves, belt, boots, jetpack, ab lines) | Load once. Clone per player |
| `all_costumes.glb` | 14 complete outfits laid out in a grid | Top-level nodes are named `outfit_<name>` (base, soldier, commando, ninja, pirate, viking, astronaut, cowboy, boxer, chef, santa, knight, punk, hero). Pick by name, recentre to the origin |
| `avatars/outfit_<name>.glb` | The same 14 outfits as separate files | Load only the one needed (easiest) |
| `costume_parts.glb` | **102 separate cosmetic parts** (eyes 6, face 14, head 26, body 16, bottoms 11, boots 8, gloves 5, accessories 16) | One top-level node per part. Read `userData.slot` and `userData.item` |
| `costume_manifest.json` | Pivot names, slots and item ids, swap rules, outfit loadouts, tintable colours, skin tones | The single source of truth for the Customize UI |
| `all_weapons.glb` | 27 weapons, grenades, shield and pickups | Nodes named `weapon_<id>` |
| `weapons/<id>.glb` | The same 27 as separate files | Load only what is needed |
| `weapons_manifest.json` | id, name, slot, twoHanded, dualWield, length, muzzle position, triangles | Weapon registry |
| `MAX_MILITIA_MAP_OUTPOST/model/outpost_map.glb` | The Outpost map (visual) | Load as is. Nodes: `land_*`, `structure_*`, `baked_*`, `pond_upper`, `pool_low` |
| `MAX_MILITIA_MAP_OUTPOST/data/outpost_map_data.json` | Collision boxes, spawns, pickup anchors, water volumes, bounds | Convert to the game's solid-box schema |
| `map_manifest.json` | Explains the map node names and data | Read first |
| `reference_code/avatar.js`, `weapons.js` | The code that generated the assets | **Reference only**: copy the animation formulas and marker conventions. Do not use it to re-generate models |

## Reading names and metadata (important)
Three.js `GLTFLoader` renames duplicate node names (adds `_12`) and strips `:` and `.`. So **read `object.userData`, not names**, for anything that repeats:
- Weapon group: `userData = { id, name, slot, twoHanded, dualWield, length, muzzleLocal }`. Child markers: `userData.marker` is `muzzle`, `offhand`, `eject` or `sight`. Body mesh `userData.part === 'body'`, glowing parts `'glow'` (unlit).
- Avatar item meshes: `userData = { slot, item }` (slot `acc` for accessories).
- Part node: `userData = { slot, item }`; its children (`attach__<pivot>__...`) have `userData.pivot`.
- Pivots (unique names, safe to look up by name): `hips, spine, head, aim, mount_rightHand, mount_leftHand, shoulder_R, upperArm_R, forearm_R, shoulder_L, upperArm_L, forearm_L, hip_R, knee_R, ankle_R, hip_L, knee_L, ankle_L, jetpack`.

## Loading the weapons (TypeScript sketch)
```ts
const gltf = await new GLTFLoader().loadAsync('/assets/models/all_weapons.glb');
const registry = new Map<string, THREE.Object3D>();
gltf.scene.traverse(o => { if (o.name.startsWith('weapon_')) registry.set(o.name.slice(7).replace(/_\d+$/, ''), o); });
export function makeWeapon(id: string) {
  const src = registry.get(id)!; const w = src.clone(true);          // clone per use, geometry and materials are shared
  w.position.set(0,0,0); w.rotation.set(0,0,0);
  const marker = (m: string) => { let f: THREE.Object3D|undefined; w.traverse(o => { if (o.userData.marker === m) f = o; }); return f; };
  return { object: w, muzzle: marker('muzzle'), offhand: marker('offhand'), eject: marker('eject'), sight: marker('sight'), meta: w.userData };
}
```
Weapon origin = the grip, barrel points +Z, +Y up, metres. Hand-held guns already carry a 0.8 node scale. Mount them on `mount_rightHand` (and `mount_leftHand` for dual wield). Fire bullets from the `muzzle` marker. World pickups use the same model, no box.

## Building a player from the GLBs (TypeScript sketch)
```ts
const base = (await loader.loadAsync('/assets/models/base_body.glb')).scene;
const parts = (await loader.loadAsync('/assets/models/costume_parts.glb')).scene.children[0];
const manifest = await (await fetch('/assets/models/costume_manifest.json')).json();
function createAvatar(loadout) {
  const root = base.clone(true);                                     // use SkeletonUtils.clone only if you add skins later
  const pivots: Record<string, THREE.Object3D> = {};
  root.traverse(o => { if (manifest.pivots.includes(o.name)) pivots[o.name] = o; });
  const partIndex = new Map(); parts.children.forEach(p => partIndex.set(`${p.userData.slot}:${p.userData.item}`, p));
  function equip(slot: string, item: string) {                       // slot: eyes, face, head, body, bottoms, boots, gloves, acc
    if (slot !== 'acc') { const del: THREE.Object3D[] = []; root.traverse(o => { if ((o as any).isMesh && o.userData.slot === slot) del.push(o); }); del.forEach(o => o.parent!.remove(o)); }
    const part = partIndex.get(`${slot}:${item}`); if (!part) return;
    for (const att of part.children) for (const m of att.children) pivots[att.userData.pivot].add(m.clone());
    if (slot === 'body') pivots.spine.getObjectByName('muscles')!.visible = !manifest.items[`body:${item}`]?.hidesMuscles;
  }
  return { root, pivots, equip };
}
```
Skin colour: change `material.color` of the material named `skin` (clone materials per player first). Clothing colour and hair colour: materials whose colour equals `#c0392b` (primary), `#2d3b52` (secondary), `#2b2420` (hair) can be re-tinted.

## Animating (no skinning, rigid pivots)
Rotate the named pivots every frame. The formulas (run cycle, jetpack tuck, crouch, melee, death, aim pitch on `aim`, two-bone hand IK to the weapon grip and `offhand`) are in `reference_code/avatar.js` function `update()` and `ik()`. **Port those formulas to TypeScript; do not invent a new rig.** Add emote, reload, throw and flinch poses as additional pivot rotations in the same style.

## The map
Load `outpost_map.glb`. Collision comes from `outpost_map_data.json` (axis-aligned boxes), converted with a script. The GLB has no lights or sky: add them in code. Water: apply a gentle wave to `pond_upper`/`pool_low` if desired.

## Do not
Do not model a new map, avatar, weapon, pickup crate or costume. Do not replace GLB parts with primitives. Do not edit the GLBs by hand. If something is missing or looks wrong, report it in one line and continue with the remaining tasks.
