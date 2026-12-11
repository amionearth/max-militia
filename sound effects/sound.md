# Sound Effects Guide

This guide maps each audio file to its intended meaning and likely in-game use from its filename, as requested. Keep the original filenames when wiring sounds into the game. The descriptions are semantic labels; use the actual clip when deciding timing, volume, and whether it loops.

## Weapons and combat

| File | Meaning / intended use |
|---|---|
| `ak47.wav` | AK-47 weapon sound; use for an AK-style rifle firing. |
| `deagle.wav` | Desert Eagle weapon sound; use for the Deagle firing. |
| `dryfire.wav` | Empty-gun dry fire/click when the player tries to shoot with no ammunition. |
| `impact.wav` | General impact hit sound. |
| `impact2.wav` | Alternate impact hit sound. |
| `impact3.wav` | Another alternate impact hit sound. |
| `clank.wav` | Metallic clank on a metal impact or contact. |
| `impale.wav` | Sharp piercing/impaling hit sound. |

## Grenades, gas and explosions

| File | Meaning / intended use |
|---|---|
| `grenade1.wav` | Grenade sound variant 1; use for a grenade action or grenade impact as appropriate to the clip. |
| `grenade2.wav` | Grenade sound variant 2; alternate grenade action/impact sound. |
| `grenades.wav` | General grenade-related sound. |
| `explode.wav` | Explosion sound; use when a grenade or explosive detonates. |
| `explosives.wav` | Explosives-related sound or alternate explosion cue. |
| `gas.wav` | Gas effect; use for gas grenade/cloud activation or gas damage feedback. |
| `destroy.wav` | Destruction sound; use when an object or destructible item is destroyed. |
| `disassemble.wav` | Disassembly/break-apart sound; use for an object coming apart. |

## Movement, jetpack and equipment

| File | Meaning / intended use |
|---|---|
| `jet.wav` | Jetpack/jet thrust sound. |
| `jumps.wav` | Jumping sound; use on jump or takeoff. |
| `boots.wav` | Boot/footstep movement sound. |
| `flame.wav` | Flame/fire sound; use for a flame effect or flamethrower-like action. |
| `energy.wav` | Energy/power effect sound. |
| `bolt.wav` | Bolt/mechanical action sound, such as a weapon mechanism or equipment action. |

## Voice lines and match callouts

| File | Meaning / intended use |
|---|---|
| `awol.wav` | “AWOL” status/callout. |
| `back.wav` | “Back” or return/cover callout. |
| `base.wav` | Base/location callout. |
| `basics.wav` | Basic instructions or tutorial callout. |
| `bringit.wav` | “Bring it” combat taunt/callout. |
| `center.wav` | Center-location callout. |
| `checkpoint.wav` | Checkpoint/location callout. |
| `cmonboy-starting of match.wav` | Match-start voice cue; filename indicates the “c'mon, boy” line is associated with the start of a match. |
| `control.wav` | Control-point or control/status callout. |
| `coverme.wav` | “Cover me” teammate request. |
| `dead.wav` | “Dead” status/death callout. |
| `death1.wav` | Death voice line variant 1. |
| `death2.wav` | Death voice line variant 2. |
| `death3.wav` | Death voice line variant 3. |
| `death4.wav` | Death voice line variant 4. |
| `death5.wav` | Death voice line variant 5. |
| `death6.wav` | Death voice line variant 6. |
| `death7.wav` | Death voice line variant 7. |
| `death8.wav` | Death voice line variant 8. |
| `death9.wav` | Death voice line variant 9. |
| `future.wav` | “Future” voice line/callout. |
| `getsome.wav` | “Get some” combat encouragement/taunt. |
| `good.wav` | “Good” positive acknowledgement. |
| `goodgame.wav` | “Good game” end-of-match/sportsmanship callout. |
| `gotit.wav` | “Got it” acknowledgement. |
| `gotme.wav` | “Got me” hit/death acknowledgement. |
| `green.wav` | “Green” team/color/location callout. |
| `hoorah.wav` | “Hoorah” cheer/victory callout. |

## Integration notes

- Use weapon sounds on their matching weapon events, movement sounds on movement events, and explosion/gas sounds on the corresponding grenade events.
- Treat the `death1.wav`–`death9.wav` files as alternate voice variants so one line does not repeat every time.
- Voice callouts should be event-driven and mixed at a lower level than important gameplay sounds. Avoid playing several voice lines over one another.
- Use `cmonboy-starting of match.wav` at match start, not on every respawn.
- The voice and effect labels above follow the filenames. Check the clip's duration and playback before choosing looping, spatial, or one-shot behavior.
