# MAX MILITIA — Map 01: OUTPOST (mid-poly, full 3D)

Built from your two reference images. About 65k triangles at `quality: 'high'` (mid-poly, flat-shaded facets,
vertex colours from your palette). Runs on integrated graphics; use `quality: 'medium'` or `'low'` on weak devices.

## What is in the map (left to right, same layout as the references)
- Left ground block, a U-shaped cave tunnel under the middle, long ground on the right with a central hill
- Upper-left floating island held up by two rock pillars with an arch beneath, carrying the **concrete bunker**
  (enterable room, slit windows, door, sand courtyard roof with parapet)
- Thin rock spire with a grass-tipped floating island, bowl island, diamond island, tilted ramp island
- **Pond** on a hollowed basin, a shallow **pool** on the middle slab (water volumes slow movement and jetpack)
- Right ledge island, hanging rock mass, island cluster, two diagonal slabs, tiny far-right island
- **Wooden log fort** on the right (interlocking log ends, window slits, door, X brace, parapet roof)
- Grass spikes, embedded rocks, pebbles, bushes (instanced), faceted noise on every landmass

World units are metres. Map spans x -58..56, y -10..22, z -10..10 (about 19 m playable depth). Kill zone y < -14.

## Files
| File | Use |
|---|---|
| src/game/maps/outpost.js | **Use this in the game.** Procedural Three.js module, no external assets |
| data/outpost_map_data.json | spawns (blue/red/any), pickups, water volumes, bounds, ~600 collision boxes |
| model/outpost_map.glb | the same map baked into one model for Blender / Unity / Godot (vertex colours) |
| reference/ | your two reference images |

## Use in the game (Three.js, ES modules)
```js
import { buildOutpost } from './game/maps/outpost.js';
const map = buildOutpost({ quality: 'high' });      // 'high' | 'medium' | 'low'
scene.add(map.group);
const env = map.setupEnvironment(scene, { shadows: true, shadowMapSize: 2048 });  // sky, fog, sun, hemisphere light, distant mountains
// each frame:
map.update(dt, elapsedSeconds);                      // animates the water
// gameplay data:
map.spawns      // [{team:'blue'|'red'|'any', x,y,z}]
map.pickups     // [{type:'health'|'boostTank'|'weapon'|'grenades'|'shield'|'powerBoost', weapon?, x,y,z}]
map.waterVolumes// [{min,max,drag,jetpackMult}]
map.bounds, map.killY
map.queryBoxes(minXYZ, maxXYZ)   // collision AABBs overlapping a box (spatial hash) -> character collision
map.solidAt(x,y,z)               // point test
map.surfaceYAt(x,z)              // highest terrain height at x,z
// bullets / grenades: raycast against map.group meshes named land_* and structure_* (THREE.Raycaster)
```
Importmap needs only `three`. No BufferGeometryUtils required.

## Notes
- The bunker and fort are enterable. Sniper pickup is on the bunker roof, rocket launcher on the fort roof.
- Collision boxes are intentionally slightly smaller than the visible rock so players do not snag on invisible edges.
- Style note: this map uses the earthy low-poly palette from your references. The neon cyberpunk look can stay for UI, weapons, and effects.
- Blender: import the .glb, then in the material set Base Color to the "Color" attribute node (vertex colours).
