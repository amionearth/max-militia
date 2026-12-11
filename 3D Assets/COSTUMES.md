# MAX MILITIA — chibi base body + costume system

## The base body (matches your reference render)
| Feature in your reference | How it is built |
|---|---|
| Large smooth rounded head, clean faceted sphere | 12x9 sphere (low facets), slightly egg-shaped with a small jaw wedge, skin `#D9CBC0` |
| Simple horizontal **slit eyes** | two thin dark slits (`#2a221d`), slightly tilted, inlaid on the face |
| Compact torso, **inverted-V chest lines and layered abs** | faceted torso loft; chest V + clavicle lines in `#4A3F38`; a 2x3 raised ab block on a shadow-tone `#B8A99C` backing |
| Stubby arms and legs | tapered 8-sided limbs |
| **Black fingerless gloves** | faceted black glove + charcoal cuff, skin fingertips and thumb poking out |
| **Black belt / briefs** | black belt ring with charcoal buckle, black briefs band |
| **Heavy angular black boots** | side-profile extruded boots with a charcoal strip and chunky sole |
| Palette | skin `#D9CBC0`, shadow `#B8A99C`, black `#1E1E1E`, charcoal `#333333`, markings `#4A3F38` |
Triangles: **about 2,400** for the base body (your brief said 1,800 to 2,500). Costumed looks are 2.5k to 3.6k. Height 1.45 m. Flat shaded everywhere.
Rig: same pivots as before (hips, spine, head, shoulders, elbows, hips, knees, ankles), jetpack with flames on the back, weapon mounts, hand IK, run / hover / crouch / melee / death animation.

I built it in code (not in Blender) so that every item is a swappable part on the same rig. The GLB files import into Blender if you want to hand-polish the body; if you do, keep the same part names and pivot positions so the costumes still fit.

## How to use
```js
import { buildAvatar, OUTFITS, SLOT_OPTIONS } from './kit/avatar.js';
const av = buildAvatar({ ...OUTFITS.soldier }, { team: 'blue' });   // or buildAvatar({}) for the plain base body
scene.add(av.root);
av.setLoadout({ head: 'viking_helmet', face: 'beard_full', hairColor: '#b0702d' });   // change anything live
av.setLoadout({ accessories: ['sunglasses', 'dog_tags'] });                              // up to any number
av.equip(buildWeapon('ak47'));                                                           // weapons scale to fit automatically
av.update(dt, { speed, grounded, thrust, aimPitch, aiming, crouch, melee, dead });
```
Colours: `skin` (0 to 5), `hairColor` (hair, beards, mustaches), `primary` and `secondary` (clothes, hat bands, scarf, gloves, caps).
Network: send only the loadout object (IDs and colours).

## Items (all cosmetic)
**Eyes (6):** slit (default), angry, wide, happy, tired, x_eyes
**Face (14):** none, stubble, mustache, handlebar, goatee, beard_full, scar, warpaint, eyepatch, skull_mask, gas_mask, ninja_mask, bandana_face, bandage
**Head (26):** none, crew_cut, mohawk, afro, long_hair, ponytail, spiky, slicked, bun, pompadour, **army_helmet** (camo, chin strap), cap, beanie, headband, bandana, cowboy_hat, pirate_hat, viking_helmet (horns), santa_hat, crown (gems), hardhat, headphones, chef_hat, top_hat, knight_helmet (plume), astronaut_helmet (glass dome)
**Body (16):** bare (shows the chest and ab lines), tank_top, tee, camo_shirt, jacket_open, hoodie, vest_open, plate_carrier, **bandolier_cross** (ammo belt with brass rounds), armor_chest, ninja_top, pirate_shirt, knight_armor, santa_coat, chef_coat, astronaut_suit
**Bottoms (11):** briefs (default), shorts_camo, shorts_cargo, jeans, camo_pants, sweatpants, kilt, armored_pants, ninja_pants, santa_pants, astronaut_pants
**Boots (8):** combat (default), military, sneakers, gold, cowboy, rain, sandals, moon
**Gloves (5):** fingerless (default), bare, boxing, gauntlet, mitten
**Accessories (16, any number):** sunglasses, round_glasses, goggles_forehead, scarf, dog_tags, shoulder_pads, pouch_belt, thigh_holster, elbow_pads, wristbands, cape, medals, headset_mic, bandana_neck, tool_belt, necklace_skull
**Jetpack flame colour (4):** orange, blue, green, pink
That is 106 swappable options. With 6 skin tones and free colours, the number of different looks is in the millions.

## Outfit presets (`OUTFITS`)
base, **soldier** (army helmet, beard, bandolier, camo shorts: the look in your customise screen), commando, ninja, pirate, viking, astronaut, cowboy, boxer, chef, santa, knight, punk, hero.

## Add a new costume item (3 steps)
1. Add its name to `SLOT_OPTIONS.<slot>` in `kit/avatar.js`.
2. Add a function with the same name to the matching library (`HEADG`, `FACE`, `BODY`, `BOTTOMS`, `BOOTS`, `ACC`...). Inside, call `add(parent, geometry, colour, x, y, z, rotation, scale, materialOptions)`. Parents: `head` (hats, faces), `spine` (torso items), `hips`/`legR.hip`/`legR.kn` (legs), `armR.up`/`armR.fo` (sleeves, wristbands).
   Helpers: `G.b` box, `G.s` sphere, `G.c` cylinder, `G.k` cone, `G.t` torus, `shell()` (cloth that follows the torso), `sleeves()`, `thighs()`, `shins()`, `hipBand()`, `cap()`, `blotches()` (camo patches), `headZ(x,y)` (face surface depth), `frontZ(y)` (chest surface depth).
3. Run `npm test`. It builds every option and checks for errors.

## Files
- `kit/avatar.js` the system. `kit/avatar_v1_realistic.js` older avatar.
- `models/avatars/base_body.glb`, `outfit_<name>.glb` (13 presets), `all_costumes.glb` (all in one scene)
- `data/avatar_outfits.json` the loadout of every preset
- `tests/t_avatar.mjs` builds all 106 options, every preset, every state, and checks that the hands reach every two-handed weapon.
