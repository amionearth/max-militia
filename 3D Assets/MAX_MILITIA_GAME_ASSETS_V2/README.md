# MAX MILITIA — Game Assets Pack V2
Copy the `3D Assets` folder from this pack into `C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\` (merge). Keep your existing `MAX_MILITIA_MAP_OUTPOST` folder there. Then give the V4.1 prompt to the builder.

What changed from your current files:
- `base_body.glb`, `all_costumes.glb`, `avatars/outfit_*.glb`: the avatar now has **named pivots** (hips, spine, head, arms, legs, jetpack) and every cosmetic mesh is tagged, so the game can animate it and swap parts.
- NEW `costume_parts.glb` + `costume_manifest.json`: the **102 costume parts as separate nodes**, which the Customize screen needs (the old `all_costumes.glb` only has 14 complete outfits).
- `all_weapons.glb` + `weapons/<id>.glb`: weapons and markers are now tagged with metadata, and each weapon also exists as its own file. `weapons_manifest.json` lists them.
- NEW `map_manifest.json`: explains the Outpost GLB node names and where collision and spawns come from.
- NEW `tools/` (inspect and self-test) and `docs/ASSET_PIPELINE.md` (exact loading steps).
`outpost_map.glb` is unchanged.
