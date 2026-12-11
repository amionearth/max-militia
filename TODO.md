# MAX MILITIA V4 — implementation outcomes

**Source of truth:** `MAX_MILITIA_V4_PROMPT.md`. V4 replaces the retired neon/Pinewatch presentation; preserve V3's authoritative 60 Hz simulation, practice mode, WebSocket rooms, invite links, weapons, grenades, pickups, and deployment architecture. Use supplied local assets only. Never generate/download substitute artwork or audio. Stop at each review gate and wait for the owner's explicit `continue`.

## Gate A — Phase 1: cinematic UI (owner review checkpoint; not signed off)

- [ ] Cinematic title/loading scene: V4 dusk palette, title composition, original MAX MILITIA wordmark/tagline, supplied avatar and dual Uzi kit models, embers, camera drift, boot progress/status/version, and keyboard/button entry are implemented. Remaining: visible title-stage jet flames, smoke/explosion motion and the full specified cinematic beat are not yet demonstrated in the review captures. Do not copy the supplied reference's DOODLE ARMY subtitle or v1.0 label.
- [ ] Main menu has working PLAY/practice, CREATE ROOM, JOIN ROOM, CUSTOMIZE, SETTINGS and HELP actions; practice works without the server. Callsign is shown, but a distinct avatar badge is still missing.
- [x] Callsign entry before first match entry; rejects names outside 3–16 characters and invalid characters; persists locally and supports editing from the menu. No account credentials.
- [ ] Five-tab locker (FACE, HEAD, BODY, ACCESSORIES, OUTFIT), live rotatable preview, randomize/back/save/continue, stable existing cosmetic IDs, and local persistence are implemented. The provided kit's static 14-outfit models are not yet integrated into selectable network cosmetics. **Source discrepancy:** the supplied guide describes 106 options and 14 presets, but extracted `kit/avatar.js` lacks `OUTFITS` and exposes fewer options; `all_costumes.glb` contains 14 static models. Do not fabricate unsupported options/assets.
- [ ] Lobby supports 5-character room codes, copy/invite links, names, team display, host-only start and up to six pilots. A ready-state control/host start-until-ready rule is still outstanding.
- [x] Styled match HUD, Tab leaderboard, H help overlay, automatic first-entry help, pause/settings/controls/resume/leave and results/replay/menu surfaces are present. Result visual review uses a deterministic UI fixture rather than a naturally completed online match.
- [x] Browser review captures exist in `docs/review/`: three title frames, callsign, all five locker tabs and selection, settings/help/menu, first-match help, practice HUD, held-Tab board, pause, result fixture, lobby and both online clients. See `docs/review/README.md` for the index. The Playwright smoke suite passes.

### Gate A validation (2026-11-10)

- `node .\\node_modules\\typescript\\bin\\tsc --noEmit` — passed.
- `node .\\node_modules\\vitest\\vitest.mjs run` — 69 tests passed.
- `npm run build` — passed; compressed transfer estimate 0.27 MB (JavaScript 0.19 MB, fonts 0.08 MB).
- `node .\\scripts\\smoke.mjs` — passed, including visible title/locker avatar checks, back-to-menu then practice re-gating, callsign/settings/help, practice HUD/jetpack/grenade/leaderboard/pause, invite join, two-player host start, movement and leave.

**Stop here for owner review. Gate A is not signed off because of the remaining items above. Do not start Gate B until the owner explicitly asks to continue.**

## Gate B — Phases 2–3: player feel and world rules (not started; wait for `continue`)

- [ ] Fix crosshair-to-muzzle aiming with one shared client/server aim solver; camera-through-crosshair ray, 200 m range, muzzle convergence, validated camera input, lag compensation, deterministic spread matching the crosshair, player body/head hitboxes and headshots; verify 100 ADS shots at 10/30/60 m with under 0.1 m error at 30 m.
- [ ] Left mouse fires; held right mouse aims only for non-pistols, never throws grenades. Implement specified ADS FOV/offset/sensitivity/spread/movement behavior and weapon-specific scopes.
- [ ] Jetpack has constant upward acceleration and 20 fuel/s drain regardless of remaining fuel, exact zero-fuel cutoff, 1 s regeneration delay, 12/s air and 30/s ground regeneration; verify per-step equality within 1%.
- [ ] Extend supplied avatar animation/IK for idle, run, sprint, jump, fall, hover, thrust, crouch, reload, recoil, aim, death, respawn and emotes; synchronize compact state without changing hitboxes for cosmetics.
- [ ] Correct keyboard/control routing; retain desktop controls and pointer-lock behavior; F3 shows FPS/ping and H opens help.
- [ ] Replace Pinewatch with the supplied Outpost module/data; use the same map source for rendering, collision, bounds, kill zone, spawn points and pickups. Keep one map only, no bots/matchmaking/accounts.
- [ ] Preserve only valid weapons and the three grenade kinds; use supplied asset builders/GLBs for models, keep weapon stats data-driven, implement reachable pickups and exact collision, and keep server authoritative.

## Gate C — Phase 4: Outpost presentation (not started; wait for `continue`)

- [ ] Integrate supplied Outpost visual/map assets and matching collision/spawn/pickup data; bright daytime low-poly cartoon military style, correct metre scale, soft shadows/natural light, no neon or extra map.
- [ ] Capture gameplay at three match times, verify landmarks, platform alignment, lighting and collision against the supplied Outpost references; maintain desktop performance.

## Gate D — Phases 5–6: audio, multiplayer verification and deployment notes (not started; wait for `continue`)

- [ ] Read/use only the supplied sound effects and `sound effects/sound.md` mappings; keep original filenames, unlock audio on the first user gesture, decode/load with truthful progress, spatialize appropriate world sounds and keep voice lines quiet/event-driven. No music unless trivial.
- [ ] Verify create/join/invite/team/ready/host-start/leave/reconnect flows, authoritative hit/damage/death/respawn and six-player cap; test with server offline and online. No matchmaking or account system.
- [ ] Run existing tests/build/smoke, fix regressions without weakening tests, update README with Windows run/deploy steps (Vercel static client plus separate WSS host), and provide evidence and final summary.

## Inherited-reference note

`22.md` named by the V4 prompt was not present in the project tree at inspection time. Current V3 README, source and tests are the continuity reference. The supplied `sound.md` is under `game/sound effects/`; the supplied 3D guide is `game/3D Assets/3DAsset.md`.
