# V4.4 supplied asset inventory

Generated from the supplied **`tools/inspect_glb.mjs`** reports run on every V2 GLB and the retained Outpost GLB. Source GLBs, manifests, reference code, map data and images were read-only.

- V2 pack: **44 GLBs**; retained Outpost: **1 GLB**; total: **45 GLBs**.
- Source GLB total size: **20,320,860 bytes** (19.38 MiB).
- The full per-file reports below preserve the inspected node names, userData/extras, marker/pivot names, mesh/triangle/material counts and dimensions. The source byte sizes are tabulated in the raw inspection status block at the end.

## Verified pack structure

- V2 has 13 individual outfit GLBs. **all_costumes.glb** contains 14 complete top-level **outfit_*** nodes: base, soldier, commando, ninja, pirate, viking, astronaut, cowboy, boxer, chef, santa, knight, punk and hero. The combined file is required for the base and for the extra **outfit_base** node; the 13 named individual outfit files remain preferred for those 13 options.
- **costume_parts.glb**: the inspector confirms 102 separate part roots. The supplied manifest is authoritative for its entries and item rules.
- **all_weapons.glb**: the supplied self-test confirms 27 named weapons; individual weapon GLBs are preferred.
- Outpost is the retained sibling file **3D Assets/MAX_MILITIA_MAP_OUTPOST/model/outpost_map.glb**, not part of the V2 pack.

## Verified runtime integration and source-map caveats

The original supplied **tools/t_assets_load.mjs** still stops at **pivs[a.userData.pivot].add(...)** because its own loader path does not recover the pivot tag. The game runtime now recovers missing node `extras` from the original GLB JSON chunk through Three.js parser associations, before manifest-driven attachment. The supplied Outpost GLB also produces one parser-association entry without a node reference; recovery now safely skips that non-node entry.

An on-device runtime parse of the synchronized **costume_parts.glb** recovered **187 metadata fields**. With the manifest's `accessories`→GLB `acc` slot convention applied, **102/102 part IDs** resolved and every attachment pivot matched the 19-name pivot manifest (**0 missing parts, 0 missing pivots**). No source GLB or the supplied self-test was modified.

The browser follow-up exposed a separate Avatar bug: `equipPart()` removed meshes from a Three.js `traverse()` callback, mutating the children array while it was being iterated. It now collects matches during traversal and removes them afterward. A regression test constructs the default Avatar from the supplied base-body, costume-parts and Uzi GLBs.

The synchronization index records **52 supplied files**. A separate SHA-256 check verified every indexed source file and corresponding `public/assets` copy against its recorded hash (**52/52 exact matches**).

The retained Outpost data provides **599 collision AABBs**, **17 source spawn anchors**, **23 pickup anchors**, and **2 water volumes**. The converter grounds source spawn X/Z points on supplied AABBs because the simulation stores feet Y, then records and excludes **5 spawn anchors** whose 0.35 m × 1.8 m player body would intersect supplied collision. The remaining 12 source points produce 18 team-pool entries after the six valid `team:any` points are shared. It also records and excludes **3 pickup anchors** that are inside or within 0.25 m of source collision. Source map data and map GLB remain unchanged; water volumes are retained in the shared data, but water movement effects are not yet implemented.

Current checks: **typecheck passed; production build passed; 71/71 unit tests passed**. Browser verification confirms the normal route reaches the title screen, and `?assets=1` reports **PASS · 52/52 checks** with no page errors. The owner may now review the visual gallery.

## Per-file official inspector reports

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/all/costumes/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\all_costumes.glb
  meshes 1013  triangles 42954  materials 157  size 6.60 x 3.32 x 0.92 m
  AuxScene
    MAX_MILITIA_costumes {"name":"MAX_MILITIA_costumes"}
      outfit_base {"name":"outfit_base"}
        hips {"name":"hips"}
      outfit_soldier {"name":"outfit_soldier"}
        hips_1 {"name":"hips"}
      outfit_commando {"name":"outfit_commando"}
        hips_2 {"name":"hips"}
      outfit_ninja {"name":"outfit_ninja"}
        hips_3 {"name":"hips"}
      outfit_pirate {"name":"outfit_pirate"}
        hips_4 {"name":"hips"}
      outfit_viking {"name":"outfit_viking"}
        hips_5 {"name":"hips"}
      outfit_astronaut {"name":"outfit_astronaut"}
        hips_6 {"name":"hips"}
      outfit_cowboy {"name":"outfit_cowboy"}
        hips_7 {"name":"hips"}
      outfit_boxer {"name":"outfit_boxer"}
        hips_8 {"name":"hips"}
      outfit_chef {"name":"outfit_chef"}
        hips_9 {"name":"hips"}
      outfit_santa {"name":"outfit_santa"}
        hips_10 {"name":"hips"}
      outfit_knight {"name":"outfit_knight"}
        hips_11 {"name":"hips"}
      outfit_punk {"name":"outfit_punk"}
        hips_12 {"name":"hips"}
      outfit_hero {"name":"outfit_hero"}
        hips_13 {"name":"hips"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/all/weapons/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\all_weapons.glb
  meshes 39  triangles 13560  materials 39  size 8.41 x 3.86 x 1.39 m
  AuxScene
    MAX_MILITIA_weapons {"name":"MAX_MILITIA_weapons"}
      weapon_m93ba {"name":"M93BA sniper rifle","id":"m93ba","slot":"primary","twoHanded":true,"dualWield":false,"length":1.3860000133514405,"muzzleLocal":[0,0.055,1.19],"triangles":1052}
        body [mesh] {"name":"body","part":"body"}
        glow [mesh] {"name":"glow","part":"glow"}
        muzzle {"name":"muzzle","marker":"muzzle"}
        offhand {"name":"offhand","marker":"offhand"}
        eject {"name":"eject","marker":"eject"}
        sight {"name":"sight","marker":"sight"}
      weapon_flame {"name":"Flamethrower","id":"flame","slot":"primary","twoHanded":true,"dualWield":false,"length":0.9155921936035156,"muzzleLocal":[0,0.065,0.78],"triangles":1272}
        body_1 [mesh] {"name":"body","part":"body"}
        glow_1 [mesh] {"name":"glow","part":"glow"}
        muzzle_1 {"name":"muzzle","marker":"muzzle"}
        offhand_1 {"name":"offhand","marker":"offhand"}
        eject_1 {"name":"eject","marker":"eject"}
      weapon_m14 {"name":"M14 marksman rifle","id":"m14","slot":"primary","twoHanded":true,"dualWield":false,"length":1.0785224676132203,"muzzleLocal":[0,0.06,0.91],"triangles":444}
        body_2 [mesh] {"name":"body","part":"body"}
        muzzle_2 {"name":"muzzle","marker":"muzzle"}
        offhand_2 {"name":"offhand","marker":"offhand"}
        eject_2 {"name":"eject","marker":"eject"}
        sight_1 {"name":"sight","marker":"sight"}
      weapon_ak47 {"name":"AK-47","id":"ak47","slot":"primary","twoHanded":true,"dualWield":false,"length":1.0999189376831056,"muzzleLocal":[0,0.055,0.93],"triangles":592}
        body_3 [mesh] {"name":"body","part":"body"}
        muzzle_3 {"name":"muzzle","marker":"muzzle"}
        offhand_3 {"name":"offhand","marker":"offhand"}
        eject_3 {"name":"eject","marker":"eject"}
        sight_2 {"name":"sight","marker":"sight"}
      weapon_tavor {"name":"TAR-21 Tavor","id":"tavor","slot":"primary","twoHanded":true,"dualWield":false,"length":0.8279999971389771,"muzzleLocal":[0,0.075,0.675],"triangles":444}
        body_4 [mesh] {"name":"body","part":"body"}
        glow_2 [mesh] {"name":"glow","part":"glow"}
        muzzle_4 {"name":"muzzle","marker":"muzzle"}
        offhand_4 {"name":"offhand","marker":"offhand"}
        eject_4 {"name":"eject","marker":"eject"}
        sight_3 {"name":"sight","marker":"sight"}
      weapon_xm8 {"name":"XM8","id":"xm8","slot":"primary","twoHanded":true,"dualWield":false,"length":0.8744000196456909,"muzzleLocal":[0,0.065,0.73],"triangles":536}
        body_5 [mesh] {"name":"body","part":"body"}
        glow_3 [mesh] {"name":"glow","part":"glow"}
        muzzle_5 {"name":"muzzle","marker":"muzzle"}
        offhand_5 {"name":"offhand","marker":"offhand"}
        eject_5 {"name":"eject","marker":"eject"}
        sight_4 {"name":"sight","marker":"sight"}
      weapon_minigun {"name":"Minigun","id":"minigun","slot":"primary","twoHanded":true,"dualWield":false,"length":1.0480000019073488,"muzzleLocal":[0,0,1.02],"triangles":744}
        body_6 [mesh] {"name":"body","part":"body"}
        muzzle_6 {"name":"muzzle","marker":"muzzle"}
        offhand_6 {"name":"offhand","marker":"offhand"}
        eject_6 {"name":"eject","marker":"eject"}
      weapon_smaw {"name":"SMAW rocket launcher","id":"smaw","slot":"primary","twoHanded":true,"dualWield":false,"length":0.8919999837875366,"muzzleLocal":[0,0.1,0.9],"triangles":668}
        body_7 [mesh] {"name":"body","part":"body"}
        glow_4 [mesh] {"name":"glow","part":"glow"}
        muzzle_7 {"name":"muzzle","marker":"muzzle"}
        offhand_7 {"name":"offhand","marker":"offhand"}
        eject_7 {"name":"eject","marker":"eject"}
        sight_5 {"name":"sight","marker":"sight"}
      weapon_rg6 {"name":"RG-6 grenade launcher","id":"rg6","slot":"primary","twoHanded":true,"dualWield":false,"length":0.7880000114440918,"muzzleLocal":[0,0.04,0.57],"triangles":536}
        body_8 [mesh] {"name":"body","part":"body"}
        muzzle_8 {"name":"muzzle","marker":"muzzle"}
        offhand_8 {"name":"offhand","marker":"offhand"}
        eject_8 {"name":"eject","marker":"eject"}
        sight_6 {"name":"sight","marker":"sight"}
      weapon_phasr {"name":"PHASR laser rifle","id":"phasr","slot":"primary","twoHanded":true,"dualWield":false,"length":0.7999999761581421,"muzzleLocal":[0,0.05,0.665],"triangles":248}
        body_9 [mesh] {"name":"body","part":"body"}
        glow_5 [mesh] {"name":"glow","part":"glow"}
        muzzle_9 {"name":"muzzle","marker":"muzzle"}
        offhand_9 {"name":"offhand","marker":"offhand"}
        eject_9 {"name":"eject","marker":"eject"}
        sight_7 {"name":"sight","marker":"sight"}
      weapon_shotgun {"name":"Pump shotgun","id":"shotgun","slot":"primary","twoHanded":true,"dualWield":false,"length":0.9777290344238282,"muzzleLocal":[0,0.075,0.79],"triangles":496}
        body_10 [mesh] {"name":"body","part":"body"}
        muzzle_10 {"name":"muzzle","marker":"muzzle"}
        offhand_10 {"name":"offhand","marker":"offhand"}
        eject_10 {"name":"eject","marker":"eject"}
        sight_8 {"name":"sight","marker":"sight"}
      weapon_m16 {"name":"M16 assault rifle","id":"m16","slot":"primary","twoHanded":true,"dualWield":false,"length":0.9728000164031982,"muzzleLocal":[0,0.065,0.79],"triangles":496}
        body_11 [mesh] {"name":"body","part":"body"}
        muzzle_11 {"name":"muzzle","marker":"muzzle"}
        offhand_11 {"name":"offhand","marker":"offhand"}
        eject_11 {"name":"eject","marker":"eject"}
        sight_9 {"name":"sight","marker":"sight"}
      weapon_sawgun {"name":"Saw gun","id":"sawgun","slot":"primary","twoHanded":true,"dualWield":false,"length":0.6919999837875367,"muzzleLocal":[0,0.065,0.585],"triangles":688}
        body_12 [mesh] {"name":"body","part":"body"}
        glow_6 [mesh] {"name":"glow","part":"glow"}
        muzzle_12 {"name":"muzzle","marker":"muzzle"}
        offhand_12 {"name":"offhand","marker":"offhand"}
        eject_12 {"name":"eject","marker":"eject"}
      weapon_tec9 {"name":"TEC-9","id":"tec9","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.41840000748634343,"muzzleLocal":[0,0.065,0.405],"triangles":364}
        body_13 [mesh] {"name":"body","part":"body"}
        muzzle_13 {"name":"muzzle","marker":"muzzle"}
        offhand_13 {"name":"offhand","marker":"offhand"}
        eject_13 {"name":"eject","marker":"eject"}
      weapon_mp5 {"name":"MP5","id":"mp5","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.7047999858856202,"muzzleLocal":[0,0.065,0.53],"triangles":524}
        body_14 [mesh] {"name":"body","part":"body"}
        muzzle_14 {"name":"muzzle","marker":"muzzle"}
        offhand_14 {"name":"offhand","marker":"offhand"}
        eject_14 {"name":"eject","marker":"eject"}
      weapon_uzi {"name":"Uzi","id":"uzi","slot":"primary","twoHanded":false,"dualWield":true,"length":0.5759999990463257,"muzzleLocal":[0,0.085,0.43],"triangles":332}
        body_15 [mesh] {"name":"body","part":"body"}
        muzzle_15 {"name":"muzzle","marker":"muzzle"}
        offhand_15 {"name":"offhand","marker":"offhand"}
        eject_15 {"name":"eject","marker":"eject"}
      weapon_emp {"name":"EMP weapon","id":"emp","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.6079999804496765,"muzzleLocal":[0,0.055,0.56],"triangles":592}
        body_16 [mesh] {"name":"body","part":"body"}
        glow_7 [mesh] {"name":"glow","part":"glow"}
        muzzle_16 {"name":"muzzle","marker":"muzzle"}
        offhand_16 {"name":"offhand","marker":"offhand"}
        eject_16 {"name":"eject","marker":"eject"}
      weapon_deagle {"name":"Desert Eagle","id":"deagle","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.298656165599823,"muzzleLocal":[0,0.075,0.305],"triangles":268}
        body_17 [mesh] {"name":"body","part":"body"}
        muzzle_17 {"name":"muzzle","marker":"muzzle"}
        offhand_17 {"name":"offhand","marker":"offhand"}
        eject_17 {"name":"eject","marker":"eject"}
      weapon_magnum {"name":"Magnum","id":"magnum","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.3952413678169251,"muzzleLocal":[0,0.08,0.345],"triangles":288}
        body_18 [mesh] {"name":"body","part":"body"}
        muzzle_18 {"name":"muzzle","marker":"muzzle"}
        offhand_18 {"name":"offhand","marker":"offhand"}
        eject_18 {"name":"eject","marker":"eject"}
      weapon_gasnade {"name":"Gas grenade","id":"gasnade","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.08999999985098839,"muzzleLocal":[0,0,0],"triangles":304}
        body_19 [mesh] {"name":"body","part":"body"}
        muzzle_19 {"name":"muzzle","marker":"muzzle"}
        offhand_19 {"name":"offhand","marker":"offhand"}
      weapon_fragnade {"name":"Frag grenade","id":"fragnade","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.12216510623693466,"muzzleLocal":[0,0,0],"triangles":972}
        body_20 [mesh] {"name":"body","part":"body"}
        muzzle_20 {"name":"muzzle","marker":"muzzle"}
        offhand_20 {"name":"offhand","marker":"offhand"}
      weapon_empnade {"name":"EMP grenade","id":"empnade","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.10400000214576721,"muzzleLocal":[0,0,0],"triangles":360}
        body_21 [mesh] {"name":"body","part":"body"}
        glow_8 [mesh] {"name":"glow","part":"glow"}
        muzzle_21 {"name":"muzzle","marker":"muzzle"}
        offhand_21 {"name":"offhand","marker":"offhand"}
      weapon_machete {"name":"Machete","id":"machete","slot":"melee","twoHanded":false,"dualWield":false,"length":0.5815163433551789,"muzzleLocal":[0,0,0.6],"triangles":176}
        body_22 [mesh] {"name":"body","part":"body"}
        muzzle_22 {"name":"muzzle","marker":"muzzle"}
        offhand_22 {"name":"offhand","marker":"offhand"}
      weapon_proxynad {"name":"Proximity mine","id":"proxynad","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.18400000035762787,"muzzleLocal":[0,0,0],"triangles":596}
        body_23 [mesh] {"name":"body","part":"body"}
        glow_9 [mesh] {"name":"glow","part":"glow"}
        muzzle_23 {"name":"muzzle","marker":"muzzle"}
        offhand_23 {"name":"offhand","marker":"offhand"}
      weapon_riot {"name":"Riot shield","id":"riot","slot":"offhand","twoHanded":false,"dualWield":false,"length":0.24250001460313797,"muzzleLocal":[0,0.05,0.36],"triangles":120}
        body_24 [mesh] {"name":"body","part":"body"}
        glow_10 [mesh] {"name":"glow","part":"glow"}
        muzzle_24 {"name":"muzzle","marker":"muzzle"}
        offhand_24 {"name":"offhand","marker":"offhand"}
      weapon_healthpack {"name":"Health pack","id":"healthpack","slot":"pickup","twoHanded":false,"dualWield":false,"length":0.1419999971985817,"muzzleLocal":[0,0.1,0.07],"triangles":120}
        body_25 [mesh] {"name":"body","part":"body"}
        muzzle_25 {"name":"muzzle","marker":"muzzle"}
        offhand_25 {"name":"offhand","marker":"offhand"}
      weapon_boosttank {"name":"Boost tank","id":"boosttank","slot":"pickup","twoHanded":false,"dualWield":false,"length":0.23000000417232513,"muzzleLocal":[0,0.46,0],"triangles":328}
        body_26 [mesh] {"name":"body","part":"body"}
        glow_11 [mesh] {"name":"glow","part":"glow"}
        muzzle_26 {"name":"muzzle","marker":"muzzle"}
        offhand_26 {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/astronaut/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_astronaut.glb
  meshes 60  triangles 3084  materials 15  size 0.82 x 1.54 x 0.68 m
  AuxScene
    outfit_astronaut {"name":"outfit_astronaut"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__astronaut_pants_8 [mesh] {"name":"item__bottoms__astronaut_pants","slot":"bottoms","item":"astronaut_pants"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/boxer/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_boxer.glb
  meshes 59  triangles 2384  materials 10  size 0.89 x 1.46 x 0.50 m
  AuxScene
    outfit_boxer {"name":"outfit_boxer"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__shorts_cargo_4 [mesh] {"name":"item__bottoms__shorts_cargo","slot":"bottoms","item":"shorts_cargo"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/chef/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_chef.glb
  meshes 61  triangles 3264  materials 11  size 0.78 x 1.78 x 0.51 m
  AuxScene
    outfit_chef {"name":"outfit_chef"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__jeans_6 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
        item__bottoms__jeans_7 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/commando/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_commando.glb
  meshes 87  triangles 3144  materials 13  size 0.81 x 1.46 x 0.53 m
  AuxScene
    outfit_commando {"name":"outfit_commando"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__camo_pants_20 [mesh] {"name":"item__bottoms__camo_pants","slot":"bottoms","item":"camo_pants"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/cowboy/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_cowboy.glb
  meshes 73  triangles 3098  materials 14  size 0.92 x 1.54 x 0.92 m
  AuxScene
    outfit_cowboy {"name":"outfit_cowboy"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__jeans_6 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
        item__bottoms__jeans_7 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/hero/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_hero.glb
  meshes 65  triangles 3124  materials 10  size 0.89 x 1.59 x 0.51 m
  AuxScene
    outfit_hero {"name":"outfit_hero"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__sweatpants_6 [mesh] {"name":"item__bottoms__sweatpants","slot":"bottoms","item":"sweatpants"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/knight/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_knight.glb
  meshes 69  triangles 3422  materials 7  size 0.82 x 1.60 x 0.58 m
  AuxScene
    outfit_knight {"name":"outfit_knight"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__armored_pants_8 [mesh] {"name":"item__bottoms__armored_pants","slot":"bottoms","item":"armored_pants"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/ninja/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_ninja.glb
  meshes 54  triangles 2872  materials 7  size 0.78 x 1.46 x 0.53 m
  AuxScene
    outfit_ninja {"name":"outfit_ninja"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__ninja_pants_6 [mesh] {"name":"item__bottoms__ninja_pants","slot":"bottoms","item":"ninja_pants"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/pirate/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_pirate.glb
  meshes 91  triangles 3178  materials 15  size 0.81 x 1.52 x 0.76 m
  AuxScene
    outfit_pirate {"name":"outfit_pirate"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__jeans_6 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
        item__bottoms__jeans_7 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/punk/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_punk.glb
  meshes 89  triangles 3188  materials 11  size 0.81 x 1.57 x 0.55 m
  AuxScene
    outfit_punk {"name":"outfit_punk"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__jeans_6 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
        item__bottoms__jeans_7 [mesh] {"name":"item__bottoms__jeans","slot":"bottoms","item":"jeans"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/santa/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_santa.glb
  meshes 63  triangles 3324  materials 9  size 0.82 x 1.84 x 0.66 m
  AuxScene
    outfit_santa {"name":"outfit_santa"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__santa_pants_8 [mesh] {"name":"item__bottoms__santa_pants","slot":"bottoms","item":"santa_pants"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/soldier/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_soldier.glb
  meshes 106  triangles 3370  materials 16  size 0.81 x 1.53 x 0.62 m
  AuxScene
    outfit_soldier {"name":"outfit_soldier"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__shorts_camo_14 [mesh] {"name":"item__bottoms__shorts_camo","slot":"bottoms","item":"shorts_camo"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/avatars/outfit/viking/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_viking.glb
  meshes 73  triangles 3166  materials 11  size 0.92 x 1.57 x 0.58 m
  AuxScene
    outfit_viking {"name":"outfit_viking"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__kilt [mesh] {"name":"item__bottoms__kilt","slot":"bottoms","item":"kilt"}
        item__bottoms__kilt_1 [mesh] {"name":"item__bottoms__kilt","slot":"bottoms","item":"kilt"}
        item__bottoms__kilt_2 [mesh] {"name":"item__bottoms__kilt","slot":"bottoms","item":"kilt"}
        item__bottoms__kilt_3 [mesh] {"name":"item__bottoms__kilt","slot":"bottoms","item":"kilt"}
        item__bottoms__kilt_4 [mesh] {"name":"item__bottoms__kilt","slot":"bottoms","item":"kilt"}
        item__bottoms__kilt_5 [mesh] {"name":"item__bottoms__kilt","slot":"bottoms","item":"kilt"}
        item__bottoms__kilt_6 [mesh] {"name":"item__bottoms__kilt","slot":"bottoms","item":"kilt"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/base/body/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\base_body.glb
  meshes 63  triangles 2336  materials 8  size 0.81 x 1.46 x 0.50 m
  AuxScene
    avatar_base {"name":"avatar_base"}
      hips {"name":"hips"}
        spine {"name":"spine"}
        hip_R {"name":"hip_R"}
        hip_L {"name":"hip_L"}
        item__bottoms__briefs_2 [mesh] {"name":"item__bottoms__briefs","slot":"bottoms","item":"briefs"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/costume/parts/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\costume_parts.glb
  meshes 524  triangles 21112  materials 187  size NaN x NaN x NaN m
  AuxScene
    MAX_MILITIA_costume_parts {"name":"MAX_MILITIA_costume_parts"}
      part__eyes__slit {"name":"part__eyes__slit","slot":"eyes","item":"slit"}
        attach__head__eyes__slit {"name":"attach__head__eyes__slit"}
      part__eyes__angry {"name":"part__eyes__angry","slot":"eyes","item":"angry"}
        attach__head__eyes__angry {"name":"attach__head__eyes__angry"}
      part__eyes__wide {"name":"part__eyes__wide","slot":"eyes","item":"wide"}
        attach__head__eyes__wide {"name":"attach__head__eyes__wide"}
      part__eyes__happy {"name":"part__eyes__happy","slot":"eyes","item":"happy"}
        attach__head__eyes__happy {"name":"attach__head__eyes__happy"}
      part__eyes__tired {"name":"part__eyes__tired","slot":"eyes","item":"tired"}
        attach__head__eyes__tired {"name":"attach__head__eyes__tired"}
      part__eyes__x_eyes {"name":"part__eyes__x_eyes","slot":"eyes","item":"x_eyes"}
        attach__head__eyes__x_eyes {"name":"attach__head__eyes__x_eyes"}
      part__face__none {"name":"part__face__none","slot":"face","item":"none"}
      part__face__stubble {"name":"part__face__stubble","slot":"face","item":"stubble"}
        attach__head__face__stubble {"name":"attach__head__face__stubble"}
      part__face__mustache {"name":"part__face__mustache","slot":"face","item":"mustache"}
        attach__head__face__mustache {"name":"attach__head__face__mustache"}
      part__face__handlebar {"name":"part__face__handlebar","slot":"face","item":"handlebar"}
        attach__head__face__handlebar {"name":"attach__head__face__handlebar"}
      part__face__goatee {"name":"part__face__goatee","slot":"face","item":"goatee"}
        attach__head__face__goatee {"name":"attach__head__face__goatee"}
      part__face__beard_full {"name":"part__face__beard_full","slot":"face","item":"beard_full"}
        attach__head__face__beard_full {"name":"attach__head__face__beard_full"}
      part__face__scar {"name":"part__face__scar","slot":"face","item":"scar"}
        attach__head__face__scar {"name":"attach__head__face__scar"}
      part__face__warpaint {"name":"part__face__warpaint","slot":"face","item":"warpaint"}
        attach__head__face__warpaint {"name":"attach__head__face__warpaint"}
      part__face__eyepatch {"name":"part__face__eyepatch","slot":"face","item":"eyepatch"}
        attach__head__face__eyepatch {"name":"attach__head__face__eyepatch"}
      part__face__skull_mask {"name":"part__face__skull_mask","slot":"face","item":"skull_mask"}
        attach__head__face__skull_mask {"name":"attach__head__face__skull_mask"}
      part__face__gas_mask {"name":"part__face__gas_mask","slot":"face","item":"gas_mask"}
        attach__head__face__gas_mask {"name":"attach__head__face__gas_mask"}
      part__face__ninja_mask {"name":"part__face__ninja_mask","slot":"face","item":"ninja_mask"}
        attach__head__face__ninja_mask {"name":"attach__head__face__ninja_mask"}
      part__face__bandana_face {"name":"part__face__bandana_face","slot":"face","item":"bandana_face"}
        attach__head__face__bandana_face {"name":"attach__head__face__bandana_face"}
      part__face__bandage {"name":"part__face__bandage","slot":"face","item":"bandage"}
        attach__head__face__bandage {"name":"attach__head__face__bandage"}
      part__head__none {"name":"part__head__none","slot":"head","item":"none"}
      part__head__crew_cut {"name":"part__head__crew_cut","slot":"head","item":"crew_cut"}
        attach__head__head__crew_cut {"name":"attach__head__head__crew_cut"}
      part__head__mohawk {"name":"part__head__mohawk","slot":"head","item":"mohawk"}
        attach__head__head__mohawk {"name":"attach__head__head__mohawk"}
      part__head__afro {"name":"part__head__afro","slot":"head","item":"afro"}
        attach__head__head__afro {"name":"attach__head__head__afro"}
      part__head__long_hair {"name":"part__head__long_hair","slot":"head","item":"long_hair"}
        attach__head__head__long_hair {"name":"attach__head__head__long_hair"}
      part__head__ponytail {"name":"part__head__ponytail","slot":"head","item":"ponytail"}
        attach__head__head__ponytail {"name":"attach__head__head__ponytail"}
      part__head__spiky {"name":"part__head__spiky","slot":"head","item":"spiky"}
        attach__head__head__spiky {"name":"attach__head__head__spiky"}
      part__head__slicked {"name":"part__head__slicked","slot":"head","item":"slicked"}
        attach__head__head__slicked {"name":"attach__head__head__slicked"}
      part__head__bun {"name":"part__head__bun","slot":"head","item":"bun"}
        attach__head__head__bun {"name":"attach__head__head__bun"}
      part__head__pompadour {"name":"part__head__pompadour","slot":"head","item":"pompadour"}
        attach__head__head__pompadour {"name":"attach__head__head__pompadour"}
      part__head__army_helmet {"name":"part__head__army_helmet","slot":"head","item":"army_helmet"}
        attach__head__head__army_helmet {"name":"attach__head__head__army_helmet"}
      part__head__cap {"name":"part__head__cap","slot":"head","item":"cap"}
        attach__head__head__cap {"name":"attach__head__head__cap"}
      part__head__beanie {"name":"part__head__beanie","slot":"head","item":"beanie"}
        attach__head__head__beanie {"name":"attach__head__head__beanie"}
      part__head__headband {"name":"part__head__headband","slot":"head","item":"headband"}
        attach__head__head__headband {"name":"attach__head__head__headband"}
      part__head__bandana {"name":"part__head__bandana","slot":"head","item":"bandana"}
        attach__head__head__bandana {"name":"attach__head__head__bandana"}
      part__head__cowboy_hat {"name":"part__head__cowboy_hat","slot":"head","item":"cowboy_hat"}
        attach__head__head__cowboy_hat {"name":"attach__head__head__cowboy_hat"}
      part__head__pirate_hat {"name":"part__head__pirate_hat","slot":"head","item":"pirate_hat"}
        attach__head__head__pirate_hat {"name":"attach__head__head__pirate_hat"}
      part__head__viking_helmet {"name":"part__head__viking_helmet","slot":"head","item":"viking_helmet"}
        attach__head__head__viking_helmet {"name":"attach__head__head__viking_helmet"}
      part__head__santa_hat {"name":"part__head__santa_hat","slot":"head","item":"santa_hat"}
        attach__head__head__santa_hat {"name":"attach__head__head__santa_hat"}
      part__head__crown {"name":"part__head__crown","slot":"head","item":"crown"}
        attach__head__head__crown {"name":"attach__head__head__crown"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/ak47/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\ak47.glb
  meshes 1  triangles 592  materials 1  size 0.04 x 0.27 x 1.10 m
  AuxScene
    weapon_ak47 {"name":"AK-47","id":"ak47","slot":"primary","twoHanded":true,"dualWield":false,"length":1.0999189376831056,"muzzleLocal":[0,0.055,0.93],"triangles":592}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/boosttank/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\boosttank.glb
  meshes 2  triangles 328  materials 2  size 0.23 x 0.47 x 0.23 m
  AuxScene
    weapon_boosttank {"name":"Boost tank","id":"boosttank","slot":"pickup","twoHanded":false,"dualWield":false,"length":0.23000000417232513,"muzzleLocal":[0,0.46,0],"triangles":328}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/deagle/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\deagle.glb
  meshes 1  triangles 268  materials 1  size 0.03 x 0.17 x 0.30 m
  AuxScene
    weapon_deagle {"name":"Desert Eagle","id":"deagle","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.298656165599823,"muzzleLocal":[0,0.075,0.305],"triangles":268}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/emp/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\emp.glb
  meshes 2  triangles 592  materials 2  size 0.17 x 0.24 x 0.61 m
  AuxScene
    weapon_emp {"name":"EMP weapon","id":"emp","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.6079999804496765,"muzzleLocal":[0,0.055,0.56],"triangles":592}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/empnade/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\empnade.glb
  meshes 2  triangles 360  materials 2  size 0.11 x 0.15 x 0.11 m
  AuxScene
    weapon_empnade {"name":"EMP grenade","id":"empnade","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.10400000214576721,"muzzleLocal":[0,0,0],"triangles":360}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/flame/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\flame.glb
  meshes 2  triangles 1272  materials 2  size 0.10 x 0.38 x 0.94 m
  AuxScene
    weapon_flame {"name":"Flamethrower","id":"flame","slot":"primary","twoHanded":true,"dualWield":false,"length":0.9155921936035156,"muzzleLocal":[0,0.065,0.78],"triangles":1272}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/fragnade/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\fragnade.glb
  meshes 1  triangles 972  materials 1  size 0.11 x 0.19 x 0.12 m
  AuxScene
    weapon_fragnade {"name":"Frag grenade","id":"fragnade","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.12216510623693466,"muzzleLocal":[0,0,0],"triangles":972}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/gasnade/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\gasnade.glb
  meshes 1  triangles 304  materials 1  size 0.09 x 0.20 x 0.09 m
  AuxScene
    weapon_gasnade {"name":"Gas grenade","id":"gasnade","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.08999999985098839,"muzzleLocal":[0,0,0],"triangles":304}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/healthpack/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\healthpack.glb
  meshes 1  triangles 120  materials 1  size 0.31 x 0.24 x 0.14 m
  AuxScene
    weapon_healthpack {"name":"Health pack","id":"healthpack","slot":"pickup","twoHanded":false,"dualWield":false,"length":0.1419999971985817,"muzzleLocal":[0,0.1,0.07],"triangles":120}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/m14/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\m14.glb
  meshes 1  triangles 444  materials 1  size 0.04 x 0.18 x 1.08 m
  AuxScene
    weapon_m14 {"name":"M14 marksman rifle","id":"m14","slot":"primary","twoHanded":true,"dualWield":false,"length":1.0785224676132203,"muzzleLocal":[0,0.06,0.91],"triangles":444}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/m16/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\m16.glb
  meshes 1  triangles 496  materials 1  size 0.05 x 0.25 x 0.97 m
  AuxScene
    weapon_m16 {"name":"M16 assault rifle","id":"m16","slot":"primary","twoHanded":true,"dualWield":false,"length":0.9728000164031982,"muzzleLocal":[0,0.065,0.79],"triangles":496}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/m93ba/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\m93ba.glb
  meshes 2  triangles 1052  materials 2  size 0.12 x 0.31 x 1.39 m
  AuxScene
    weapon_m93ba {"name":"M93BA sniper rifle","id":"m93ba","slot":"primary","twoHanded":true,"dualWield":false,"length":1.3860000133514405,"muzzleLocal":[0,0.055,1.19],"triangles":1052}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/machete/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\machete.glb
  meshes 1  triangles 176  materials 1  size 0.03 x 0.08 x 0.58 m
  AuxScene
    weapon_machete {"name":"Machete","id":"machete","slot":"melee","twoHanded":false,"dualWield":false,"length":0.5815163433551789,"muzzleLocal":[0,0,0.6],"triangles":176}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/magnum/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\magnum.glb
  meshes 1  triangles 288  materials 1  size 0.05 x 0.17 x 0.40 m
  AuxScene
    weapon_magnum {"name":"Magnum","id":"magnum","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.3952413678169251,"muzzleLocal":[0,0.08,0.345],"triangles":288}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/minigun/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\minigun.glb
  meshes 1  triangles 744  materials 1  size 0.26 x 0.31 x 1.05 m
  AuxScene
    weapon_minigun {"name":"Minigun","id":"minigun","slot":"primary","twoHanded":true,"dualWield":false,"length":1.0480000019073488,"muzzleLocal":[0,0,1.02],"triangles":744}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/mp5/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\mp5.glb
  meshes 1  triangles 524  materials 1  size 0.07 x 0.26 x 0.70 m
  AuxScene
    weapon_mp5 {"name":"MP5","id":"mp5","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.7047999858856202,"muzzleLocal":[0,0.065,0.53],"triangles":524}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/phasr/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\phasr.glb
  meshes 2  triangles 248  materials 2  size 0.07 x 0.24 x 0.81 m
  AuxScene
    weapon_phasr {"name":"PHASR laser rifle","id":"phasr","slot":"primary","twoHanded":true,"dualWield":false,"length":0.7999999761581421,"muzzleLocal":[0,0.05,0.665],"triangles":248}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/proxynad/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\proxynad.glb
  meshes 2  triangles 596  materials 2  size 0.18 x 0.10 x 0.18 m
  AuxScene
    weapon_proxynad {"name":"Proximity mine","id":"proxynad","slot":"grenade","twoHanded":false,"dualWield":false,"length":0.18400000035762787,"muzzleLocal":[0,0,0],"triangles":596}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/rg6/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\rg6.glb
  meshes 1  triangles 536  materials 1  size 0.13 x 0.24 x 0.79 m
  AuxScene
    weapon_rg6 {"name":"RG-6 grenade launcher","id":"rg6","slot":"primary","twoHanded":true,"dualWield":false,"length":0.7880000114440918,"muzzleLocal":[0,0.04,0.57],"triangles":536}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/riot/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\riot.glb
  meshes 2  triangles 120  materials 2  size 0.64 x 0.93 x 0.25 m
  AuxScene
    weapon_riot {"name":"Riot shield","id":"riot","slot":"offhand","twoHanded":false,"dualWield":false,"length":0.24250001460313797,"muzzleLocal":[0,0.05,0.36],"triangles":120}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/sawgun/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\sawgun.glb
  meshes 2  triangles 688  materials 2  size 0.11 x 0.27 x 0.69 m
  AuxScene
    weapon_sawgun {"name":"Saw gun","id":"sawgun","slot":"primary","twoHanded":true,"dualWield":false,"length":0.6919999837875367,"muzzleLocal":[0,0.065,0.585],"triangles":688}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/shotgun/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\shotgun.glb
  meshes 1  triangles 496  materials 1  size 0.05 x 0.19 x 0.98 m
  AuxScene
    weapon_shotgun {"name":"Pump shotgun","id":"shotgun","slot":"primary","twoHanded":true,"dualWield":false,"length":0.9777290344238282,"muzzleLocal":[0,0.075,0.79],"triangles":496}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/smaw/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\smaw.glb
  meshes 2  triangles 668  materials 2  size 0.11 x 0.28 x 0.89 m
  AuxScene
    weapon_smaw {"name":"SMAW rocket launcher","id":"smaw","slot":"primary","twoHanded":true,"dualWield":false,"length":0.8919999837875366,"muzzleLocal":[0,0.1,0.9],"triangles":668}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/tavor/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\tavor.glb
  meshes 2  triangles 444  materials 2  size 0.05 x 0.31 x 0.83 m
  AuxScene
    weapon_tavor {"name":"TAR-21 Tavor","id":"tavor","slot":"primary","twoHanded":true,"dualWield":false,"length":0.8279999971389771,"muzzleLocal":[0,0.075,0.675],"triangles":444}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/tec9/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\tec9.glb
  meshes 1  triangles 364  materials 1  size 0.06 x 0.25 x 0.42 m
  AuxScene
    weapon_tec9 {"name":"TEC-9","id":"tec9","slot":"secondary","twoHanded":false,"dualWield":true,"length":0.41840000748634343,"muzzleLocal":[0,0.065,0.405],"triangles":364}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/uzi/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\uzi.glb
  meshes 1  triangles 332  materials 1  size 0.05 x 0.30 x 0.58 m
  AuxScene
    weapon_uzi {"name":"Uzi","id":"uzi","slot":"primary","twoHanded":false,"dualWield":true,"length":0.5759999990463257,"muzzleLocal":[0,0.085,0.43],"triangles":332}
      body [mesh] {"name":"body","part":"body"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
```

### MAX/MILITIA/GAME/ASSETS/V2/3D/Assets/weapons/xm8/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\xm8.glb
  meshes 2  triangles 536  materials 2  size 0.04 x 0.29 x 0.87 m
  AuxScene
    weapon_xm8 {"name":"XM8","id":"xm8","slot":"primary","twoHanded":true,"dualWield":false,"length":0.8744000196456909,"muzzleLocal":[0,0.065,0.73],"triangles":536}
      body [mesh] {"name":"body","part":"body"}
      glow [mesh] {"name":"glow","part":"glow"}
      muzzle {"name":"muzzle","marker":"muzzle"}
      offhand {"name":"offhand","marker":"offhand"}
      eject {"name":"eject","marker":"eject"}
      sight {"name":"sight","marker":"sight"}
```

### MAX/MILITIA/MAP/OUTPOST/model/outpost/map/glb.txt

```text
C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game\3D Assets\MAX_MILITIA_MAP_OUTPOST\model\outpost_map.glb
  meshes 2613  triangles 61633  materials 5  size 113.77 x 37.41 x 19.79 m
  Scene
    MAX_MILITIA_Outpost {"name":"MAX_MILITIA_Outpost"}
      baked_bushes [mesh] {"name":"baked_bushes"}
      baked_cliff_rocks [mesh] {"name":"baked_cliff_rocks"}
      baked_grass_spikes [mesh] {"name":"baked_grass_spikes"}
      baked_pebbles [mesh] {"name":"baked_pebbles"}
      land_bowlIsland [mesh] {"name":"land_bowlIsland"}
      land_diamondIsland [mesh] {"name":"land_diamondIsland"}
      land_groundLeft [mesh] {"name":"land_groundLeft"}
      land_groundRight [mesh] {"name":"land_groundRight"}
      land_hangingRock [mesh] {"name":"land_hangingRock"}
      land_islandUR [mesh] {"name":"land_islandUR"}
      land_ledgeIsland [mesh] {"name":"land_ledgeIsland"}
      land_lowerFloor [mesh] {"name":"land_lowerFloor"}
      land_pillarL1 [mesh] {"name":"land_pillarL1"}
      land_pillarL2 [mesh] {"name":"land_pillarL2"}
      land_pillarMid [mesh] {"name":"land_pillarMid"}
      land_rampIsland [mesh] {"name":"land_rampIsland"}
      land_rockBackBowl [mesh] {"name":"land_rockBackBowl"}
      land_rockBackL [mesh] {"name":"land_rockBackL"}
      land_slabA [mesh] {"name":"land_slabA"}
      land_slabB [mesh] {"name":"land_slabB"}
      land_slabMid1 [mesh] {"name":"land_slabMid1"}
      land_slabMid2 [mesh] {"name":"land_slabMid2"}
      land_spire [mesh] {"name":"land_spire"}
      land_spireTip [mesh] {"name":"land_spireTip"}
      land_upperLeftIsland [mesh] {"name":"land_upperLeftIsland"}
      pool_low [mesh] {"name":"pool_low"}
      structure_ConcreteBunker [mesh] {"name":"structure_ConcreteBunker"}
      structure_WoodenFort {"name":"structure_WoodenFort"}
      structure_WoodenFort001 [mesh] {"name":"structure_WoodenFort.001"}
      structure_WoodenFort002 [mesh] {"name":"structure_WoodenFort.002"}
      structure_WoodenFort003 [mesh] {"name":"structure_WoodenFort.003"}
      structure_WoodenFort004 [mesh] {"name":"structure_WoodenFort.004"}
      structure_WoodenFort005 [mesh] {"name":"structure_WoodenFort.005"}
      structure_WoodenFort006 [mesh] {"name":"structure_WoodenFort.006"}
      structure_WoodenFort007 [mesh] {"name":"structure_WoodenFort.007"}
      structure_WoodenFort008 [mesh] {"name":"structure_WoodenFort.008"}
      structure_WoodenFort009 [mesh] {"name":"structure_WoodenFort.009"}
      structure_WoodenFort010 [mesh] {"name":"structure_WoodenFort.010"}
      structure_WoodenFort011 [mesh] {"name":"structure_WoodenFort.011"}
      structure_WoodenFort012 [mesh] {"name":"structure_WoodenFort.012"}
    Text [mesh] {"name":"Text"}
```

### Supplied self-test log

```text
PASS all_weapons.glb splits into 27 named weapons
PASS weapon ak47: body mesh + muzzle marker found (read userData, not names)
PASS weapon m93ba: body mesh + muzzle marker found (read userData, not names)
PASS weapon deagle: body mesh + muzzle marker found (read userData, not names)
PASS weapon uzi: body mesh + muzzle marker found (read userData, not names)
PASS weapon fragnade: body mesh + muzzle marker found (read userData, not names)
PASS weapon healthpack: body mesh + muzzle marker found (read userData, not names)
PASS weapons/ak47.glb loads on its own
PASS base_body.glb has all 19 named pivots
PASS costume_parts.glb has 102 separate parts
node : file:///C:/Users/LENOVO/Desktop/MAX_MILITIA_REFERENCE/game/3D%20Assets/MAX_MILITIA_GAME_ASSETS_V2/tools/t_assets
_load.mjs:18
At line:1 char:677
+ ... Location $pack; try { node .\tools\t_assets_load.mjs *> $self; $selfE ...
+                           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : NotSpecified: (file:///C:/User...ets_load.mjs:18:String) [], RemoteException
    + FullyQualifiedErrorId : NativeCommandError
 
const equip = (slot, id) => { const s = slot === 'accessories' ? 'acc' : slot; if (slot !== 'accessories') { const k = 
[]; base.traverse((o) => { if (o.isMesh && o.userData.slot === s) k.push(o); }); k.forEach((o) => o.parent.remove(o)); 
} const p = partMap[s + ':' + id]; let n = 0; for (const a of p.children) for (const m of a.children.slice()) { 
piv[a.userData.pivot].add(m.clone()); n++; } return n; };
                                                                                                                       
                                                                                                                       
                                                                                                                       
               ^

TypeError: Cannot read properties of undefined (reading 'add')
    at equip (file:///C:/Users/LENOVO/Desktop/MAX_MILITIA_REFERENCE/game/3D%20Assets/MAX_MILITIA_GAME_ASSETS_V2/tools/t
_assets_load.mjs:18:373)
    at file:///C:/Users/LENOVO/Desktop/MAX_MILITIA_REFERENCE/game/3D%20Assets/MAX_MILITIA_GAME_ASSETS_V2/tools/t_assets
_load.mjs:19:7

Node.js v24.19.0
```

### Raw inspection status and source byte lengths

```text
V2 GLB count: 44
Retained Outpost: 1
0	3533612	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\all_costumes.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_all_costumes_glb.txt
0	1517632	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\all_weapons.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_all_weapons_glb.txt
0	206684	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\base_body.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_base_body_glb.txt
0	1725288	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\costume_parts.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_costume_parts_glb.txt
0	237948	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_astronaut.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_astronaut_glb.txt
0	203092	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_boxer.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_boxer_glb.txt
0	241180	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_chef.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_chef_glb.txt
0	280244	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_commando.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_commando_glb.txt
0	257000	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_cowboy.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_cowboy_glb.txt
0	244720	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_hero.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_hero_glb.txt
0	257156	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_knight.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_knight_glb.txt
0	218776	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_ninja.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_ninja_glb.txt
0	280456	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_pirate.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_pirate_glb.txt
0	286384	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_punk.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_punk_glb.txt
0	249460	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_santa.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_santa_glb.txt
0	310384	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_soldier.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_soldier_glb.txt
0	246504	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\avatars\outfit_viking.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_avatars_outfit_viking_glb.txt
0	65776	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\ak47.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_ak47_glb.txt
0	37972	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\boosttank.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_boosttank_glb.txt
0	30700	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\deagle.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_deagle_glb.txt
0	66676	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\emp.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_emp_glb.txt
0	41384	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\empnade.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_empnade_glb.txt
0	140124	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\flame.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_flame_glb.txt
0	106488	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\fragnade.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_fragnade_glb.txt
0	34336	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\gasnade.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_gasnade_glb.txt
0	14516	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\healthpack.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_healthpack_glb.txt
0	49800	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\m14.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_m14_glb.txt
0	55424	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\m16.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_m16_glb.txt
0	116488	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\m93ba.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_m93ba_glb.txt
0	20600	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\machete.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_machete_glb.txt
0	32856	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\magnum.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_magnum_glb.txt
0	82076	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\minigun.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_minigun_glb.txt
0	58340	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\mp5.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_mp5_glb.txt
0	29612	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\phasr.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_phasr_glb.txt
0	66884	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\proxynad.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_proxynad_glb.txt
0	59740	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\rg6.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_rg6_glb.txt
0	15516	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\riot.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_riot_glb.txt
0	77088	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\sawgun.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_sawgun_glb.txt
0	55424	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\shotgun.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_shotgun_glb.txt
0	74972	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\smaw.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_smaw_glb.txt
0	50876	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\tavor.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_tavor_glb.txt
0	41072	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\tec9.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_tec9_glb.txt
0	37596	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\uzi.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_uzi_glb.txt
0	60720	3D Assets\MAX_MILITIA_GAME_ASSETS_V2\3D Assets\weapons\xm8.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_GAME_ASSETS_V2_3D_Assets_weapons_xm8_glb.txt
0	8501284	3D Assets\MAX_MILITIA_MAP_OUTPOST\model\outpost_map.glb	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\3D_Assets_MAX_MILITIA_MAP_OUTPOST_model_outpost_map_glb.txt
SELFTEST_EXIT	1	C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\.work\v4_4\asset-inspection\t_assets_load.txt
```
