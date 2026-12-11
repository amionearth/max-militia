# MAX MILITIA — 3D Asset Directory Guide

This document describes the Markdown guides, README, and every 3D model file currently in `game/3D Assets/`. Paths below are relative to this directory.

## 3D model files

| File | What it contains | Main use |
|---|---|---|
| [`base_body.glb`](base_body.glb) | Single stylized avatar base body. GLB inspection: about 2,336 triangles, 63 meshes, 8 materials; bounds are approximately 0.81 m wide × 1.46 m tall × 0.50 m deep. | Import as the plain avatar/body model or as the starting point for outfit/model editing. The 1.46 m height matches the base-body description in `COSTUMES.md`. |
| [`all_costumes.glb`](all_costumes.glb) | A combined scene containing 14 avatar/outfit model instances. GLB inspection: about 42,954 triangles, 1,013 meshes, 157 materials; combined bounds are about 6.60 × 3.32 × 0.92 m. | Open in Blender or a glTF viewer to browse the outfit/preset models together. It is a display collection, not one avatar wearing all clothes at once. The GLB contains no animation clips. |
| [`all_weapons.glb`](all_weapons.glb) | A combined scene of 27 weapon, grenade, melee, shield and pickup models, including named marker nodes such as `muzzle`, `offhand`, `eject` and `sight`. GLB inspection: about 13,560 triangles, 39 meshes, 39 materials; combined bounds are about 8.41 × 3.86 × 1.39 m. | Open as a visual catalog or import individual named models from the scene. For runtime behavior, use the model-builder code described in `WEAPONS_REFERENCE.md`; this file is geometry, not the shooting/gameplay system. |
| [`MAX_MILITIA_MAP_OUTPOST/model/outpost_map.glb`](MAX_MILITIA_MAP_OUTPOST/model/outpost_map.glb) | Baked 3D Outpost arena. GLB inspection: about 61,633 triangles, 2,613 meshes, 4 materials; bounds are approximately 113.77 m long × 37.41 m tall × 19.79 m deep. Includes terrain, islands, structures, decoration and water geometry. | Import into Blender or a glTF-capable engine as the Outpost visual model. Use the accompanying JavaScript map module and JSON data for procedural construction, gameplay spawns and collision data. The GLB alone does not provide game collision/gameplay behavior. |

The three top-level GLBs are the avatar base, an avatar outfit collection, and a weapon/item collection. The Outpost GLB is nested in its own reference project folder. No Catacombs or High Tower GLB is present in this directory at the time this guide was written.

## Markdown guides and README files

| File | What it explains |
|---|---|
| [`COSTUMES.md`](COSTUMES.md) | The chibi avatar design, proportions, palette, rig/loadout approach, cosmetic slots, outfit presets, and steps for adding cosmetic options. It describes face, headwear, body, bottoms, boots, gloves, accessories, jetpack colors, and the shared avatar pivots. Its stated base-body height is about 1.45 m. |
| [`WEAPONS_REFERENCE.md`](WEAPONS_REFERENCE.md) | The weapon/item model catalog and modeling conventions: units and axes, grip origin, marker names, item silhouettes, approximate triangle counts, and how the corresponding builder code and GLB catalog are meant to be used. It covers 27 models. |
| [`MAX_MILITIA_MAP_OUTPOST/README.md`](MAX_MILITIA_MAP_OUTPOST/README.md) | The Outpost map’s layout, visual details, world dimensions, file list, and instructions for using its procedural Three.js builder, map data, collision queries, spawns, pickups and environment setup. |

There is no `README.md` at the root of `3D Assets/`; the README in the table is the one inside the Outpost reference folder.

## Files related to the model docs

- `MAX_MILITIA_MAP_OUTPOST/src/game/maps/outpost.js` — procedural Three.js source for the Outpost scene and map helpers.
- `MAX_MILITIA_MAP_OUTPOST/data/outpost_map_data.json` — Outpost gameplay data such as spawns, pickups, boundaries and collision boxes.
- `MAX_MILITIA_MAP_OUTPOST/reference/reference_1.png` and `reference_2.png` — visual references used for the Outpost map.
- `asset-build-report.json` — a build report file, not a model or README. **It does not match this folder’s current inventory:** it lists Catacombs, High Tower and modular costume GLBs under `Maps/` and `Avatar/` paths that are not present here. Treat it as a report from a different asset build until those files are actually restored.

## Import and scale notes

- GLB means binary glTF, suitable for Blender, Three.js and other glTF-compatible tools.
- The Outpost map and avatar use different scales in this folder: the Outpost README describes world coordinates in metres, while `COSTUMES.md` says the base body is about 1.45 m tall. Check and adjust the avatar/map scale together before placing the avatar in the Outpost level.
- `all_costumes.glb` and `all_weapons.glb` are scene collections. Their total bounding boxes include the spacing between items, so those dimensions are not the size of one costume or weapon.
- Static GLB models do not by themselves define gameplay collision, damage, weapon firing, cosmetic selection, or animation. Use the companion source/data files where those behaviors are needed.
