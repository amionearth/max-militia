# MAX MILITIA — 3D weapon & item models (from the Mini Militia name list sheet)

27 models: all 25 items on your sheet + Desert Eagle + Magnum. Mid-poly (about 120 to 1,100 triangles each, 13.5k for the whole set), flat-shaded, coloured, one body mesh plus a small unlit "glow" mesh for lenses/LEDs/emitters.

**Honest note on "exact same":** these are original 3D models. Each follows the silhouette, parts and colour identity of the item on your sheet (and of the real weapon it is based on), but is modelled from scratch in code. Nothing is traced from or copied out of the game's artwork, so you can publish MAX MILITIA without carrying the original game's art. The sheet is a small low-resolution image, so fine details are my interpretation.

## Conventions
Metres. Weapon faces **+Z**, **+Y up**, **origin = the grip**. Pickups and grenades: origin at the centre (pickups at the base centre).
Markers (named child objects): `muzzle` (bullets and flash), `offhand` (support hand), `eject` (shells), `sight` (camera when aiming). Hand-held guns are scaled 0.8 so they sit right on the 1.8 m avatar.
`buildWeapon('ak47')` returns a `THREE.Group`; `avatar.equip(weapon)` puts it in the hand. Tested: every two-handed gun is reached by both hands (error under 1 mm).

Old ids still work as aliases: `sniper`=m93ba, `rocket`=smaw, `flamethrower`=flame, `shield`=riot, `frag`=fragnade, `mine`=proxynad, `gas`=gasnade.
**`emp` is now the EMP weapon; the EMP grenade is `empnade`.**

## Items
| id | Sheet name | Look (what to expect) | Main colours | Slot | Triangles |
|---|---|---|---|---|---|
| m93ba | M93BA sniper | Long thin barrel with muzzle brake, high-magnification scope with cyan lenses, **skeletal stock** (cut-out), bolt handle, folded bipod | olive-gray body, gunmetal, cyan lens | primary, two-handed | ~1,000 |
| flame | Flamethrower | Short heavy nozzle gun with pilot light, yellow-green fuel canister on top with valve, **hose** to a backpack tank | yellow, yellow-green, gunmetal, orange pilot | primary, two-handed | ~1,100 |
| m14 | M14 | Semi-auto marksman rifle, **wooden stock and handguard**, straight box mag, medium barrel | brown wood, gunmetal | primary, two-handed | ~440 |
| ak47 | AK-47 | **Curved banana magazine**, slanted muzzle brake, gas tube above the barrel, wooden furniture | brown wood, dark gunmetal | primary, two-handed | ~590 |
| tavor | Tavor | **Bullpup**: stock and receiver in one wedge, magazine behind the grip, top rail with red dot | olive green, gunmetal | primary, two-handed | ~440 |
| xm8 | XM8 | Rounded composite body, **integrated carry-handle optic**, short curved mag | olive-gray, gunmetal | primary, two-handed | ~540 |
| minigun | Minigun | Bulky body, **six-barrel cluster with rings**, side ammo feed with brass rounds, top handle | gunmetal, steel, brass, red | primary, two-handed | ~740 |
| smaw | SMAW rocket launcher | Thick tube with rim rings, top optic, **orange/red warhead tip** poking out, shoulder pad | olive-brown tube, orange, red | primary, two-handed | ~670 |
| rg6 | RG-6 | **Big revolving drum** up front, short barrel, carry handle, wire stock, foregrip | black, gunmetal | primary, two-handed | ~540 |
| phasr | PHASR | Sci-fi flat emitter housing, top optic shroud, glowing ridges and emitter | green-gray, cyan glow | primary, two-handed | ~250 |
| shotgun | Pump shotgun | Barrel with **magazine tube underneath** and a wooden pump slide, dark polymer stock | dark gunmetal, wood | primary, two-handed | ~500 |
| m16 | M16 | **Open triangular carrying handle** loop, straight stock, box mag, round handguard | black, gunmetal | primary, two-handed | ~500 |
| sawgun | Saw gun | Rounded body with a **large toothed saw disc** on the side (the saw-blade launcher from the sheet) | light gray, steel, orange hub | primary, two-handed | ~690 |
| tec9 | TEC-9 | Boxy receiver, **perforated barrel shroud**, stick magazine in front of the grip | black | secondary, dual-wield | ~360 |
| mp5 | MP5 | **Curved magazine**, cocking tube on the left, **wire stock**, drum rear sight | black, gunmetal | secondary, dual-wield | ~520 |
| uzi | Uzi | Compact body, **magazine inside the grip**, folded wire stock | black, gunmetal | primary (spawn default), dual-wield | ~330 |
| emp | EMP weapon | **Flared front emitter dish** with coils and a glowing core | teal-navy, steel, cyan glow | secondary, dual-wield | ~590 |
| deagle | Desert Eagle | Slab slide, chunky grip, optional gold version `buildWeapon('deagle',{gold:true})` | steel, dark | secondary, dual-wield | ~270 |
| magnum | Magnum | Long barrel with rib, **revolver drum**, wooden grip | steel, brown wood | secondary, dual-wield | ~290 |
| gasnade | Gas grenade | Low-segment canister, **hazard stripes**, valve top | yellow-green, black | grenade | ~300 |
| fragnade | Frag grenade | **Pineapple grid** (raised cells), spoon lever and pin ring | green, dark olive, steel | grenade | ~840 |
| empnade | EMP grenade | Dark sphere with **glowing cyan core strips** | navy, cyan glow | grenade | ~360 |
| machete | Machete | **Broad heavy-backed blade**, black riveted handle, small guard | steel, black | melee | ~180 |
| proxynad | Proximity mine | **Flat disc** with chamfered rim, green sensor light, three legs | steel-gray, green light | grenade | ~600 |
| riot | Riot shield | Tall olive panel with **dark viewport window**, curved sides, steel rims, handle | olive, steel, cyan-tint glass | off hand | ~120 |
| healthpack | Health pack | Olive case with **white panel and red cross**, latches, carry handle | olive `#5B7055`, white, red | pickup | ~120 |
| boosttank | Boost tank | **8-sided fuel bottle**, brackets, domed top with nozzle, glowing fuel-gauge strip | blue-gray, olive straps | pickup | ~330 |

## How each is built (so you can edit them)
1. Draw the **side profile** as a list of `[z, y]` points (`b.slab(points, thickness, color)`), extruded sideways with a small bevel. Holes are allowed (skeletal stock, carry handles).
2. Add barrels, drums, scopes as cylinders `b.cyl(rFront, rBack, length, x, y, z, color, axis, sides)`.
3. Glowing parts go through `b.g.*` (unlit mesh, always bright).
4. Curved parts (banana mags, hose) use `b.shape(fn, …)` with quadratic curves and `b.tube(points, radius, color)`.
5. Return markers and metadata. The 5-line "add a weapon" workflow is in `GUIDE.md` section 4.

## Files
- `kit/weapons.js`: the code (`buildWeapon`, `WEAPON_IDS`, palette `K`)
- `models/<id>.glb`: one file per item (vertex colours; glow parts are unlit)
- `all_weapons.glb`: every item in one scene for a quick look in Blender or any glTF viewer
- `data/weapons_models.json`: id, name, slot, size, muzzle position, triangles
- `tests/`: `npm install` then `npm test` (builds all 27, checks hand reach and every avatar option)

Blender tip: in the material, plug the "Color" attribute into Base Color to see the vertex colours.
