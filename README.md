# MAX MILITIA V4.4

MAX MILITIA is a desktop-first 3D browser arena shooter built with Three.js, TypeScript and Vite. V4.4 is replacing the remaining V3 stand-ins with the owner's supplied V2 low-poly military GLBs and the retained Outpost map. Original source assets are synchronized byte-for-byte into the runtime asset directory; they are not edited or re-exported.

> Fan-made project. Not affiliated with Appsomniacs or Miniclip.

## V4.4 implementation status

| Area | Implementation |
| --- | --- |
| Arena | Supplied Outpost GLB for visuals. The shared simulation uses the 599 supplied AABBs; generated spawn/pickup records preserve source coordinates and explicitly report obstructed anchors. |
| Soldier and customization assets | Supplied V2 base body and manifest-driven costume parts/outfits are loaded through the shared GLB cache. |
| Asset verification | `?assets=1` opens the Gate A asset report and interactive viewer for the Outpost, base body, 14 outfits, 102 costume parts, and 27 weapons. Raw GLB extras are recovered for costume attachment pivots without altering the models. |
| Combat and networking | The existing authoritative server/shared simulation, jetpack, weapons, grenades, rooms and prediction/interpolation remain in place; supplied V2 GLBs provide model presentation. |
| Gate A status | Normal browser boot reaches the title screen; `?assets=1` reports PASS 52/52. Build, typecheck and all 71 unit tests pass. Owner visual review is pending; later V4.4 milestones are not claimed complete. |
| Hosting | Static frontend can deploy to Vercel; the persistent WebSocket match server runs separately on Render or another Node host that supports WebSockets. |

## Run locally on Windows

Open **PowerShell** in the project folder:

```powershell
cd C:\Users\LENOVO\Desktop\MAX_MILITIA_REFERENCE\game
npx --yes pnpm@10.18.0 install --frozen-lockfile
npx --yes pnpm@10.18.0 dev:all
```

Open `http://127.0.0.1:3000`. `dev:all` starts Vite on port 3000 and the WebSocket server on port 8787. Practice works without a network server, but create/join rooms require the WebSocket server.

For one-click Windows startup, double-click [`START_MAX_MILITIA_LOCAL.bat`](START_MAX_MILITIA_LOCAL.bat) in this folder. It installs the locked dependencies only if missing, starts both services, waits for the web client, and opens the browser. It chooses the first free frontend port from 3000–3010; multiplayer uses port 8787. Keep the **MAX MILITIA Local Servers** window open while playing; close it or press Ctrl+C there to stop the servers.

If port 3000 is already occupied, either stop the specific old Vite process in PowerShell or run the game frontend on another port while keeping the WebSocket server at its default port:

```powershell
$env:PORT = '3001'
npx --yes pnpm@10.18.0 dev:all
```

Then open `http://127.0.0.1:3001`. To identify a process before stopping it, use `Get-NetTCPConnection -LocalPort 3000 -State Listen`; use `Stop-Process -Id <PID>` only after confirming that PID is the old game server. These are PowerShell commands, not Command Prompt syntax.

## Controls

| Input | Action |
| --- | --- |
| W A S D | Move |
| Mouse | Aim; click the game to capture the mouse |
| Left click | Fire |
| Space | Jump; hold in the air for jetpack thrust |
| Shift | Sprint |
| R | Reload |
| 1 / 2 / mouse wheel | Switch weapon |
| G or right click | Throw the selected grenade |
| 3 / 4 / 5 or Q | Select Frag / Gas / Proximity, or cycle |
| V | Emote |
| Tab (hold) | Scoreboard |
| Esc or P | Pause/menu |

## Project layout

```text
src/
  main.ts                 boot, screen flow and wiring
  engine/                 renderer, fixed-step loop, input and procedural audio
  game/                   arena, cartoon avatar, camera, weapon visuals and world effects
  shared/                 deterministic simulation shared by client and server
  net/                    WebSocket room client and prediction/interpolation session
  ui/ui.ts                callsign, mandatory locker, room screens and HUD
  data/                   arena, weapons, grenades, pickups, match rules and cosmetics
server/                   authoritative Node.js WebSocket server and room manager
tests/                    Vitest unit tests and Playwright preview/smoke checks
scripts/smoke.mjs         browser flow smoke test (requires dev:all)
```

The shared simulation keeps movement, collision, weapons, grenades and hit detection consistent offline and online. The server validates input and owns health, scores, pickups and grenade outcomes.

## Checks and build

```powershell
npx --yes pnpm@10.18.0 typecheck
npx --yes pnpm@10.18.0 test
npx --yes pnpm@10.18.0 build
```

The unit suite covers arena, gameplay, protocol, rooms and preview behavior. `npx --yes pnpm@10.18.0 smoke` runs the Playwright browser flow and needs `dev:all` already running. For a non-default frontend port, set `SMOKE_URL` to that local address before running it.

## Deploy: Vercel frontend + WebSocket host

Vercel serves the static frontend; it does not host the long-running authoritative WebSocket match loop. Deploy the two parts separately:

1. **Deploy the multiplayer server** to Render (using `render.yaml`) or another Node host that supports persistent WebSockets. Keep `PORT` assigned by the host. Set `ALLOWED_ORIGINS` to the exact Vercel origin, for example `https://max-militia.vercel.app`.
2. **Deploy the frontend** to Vercel with `game/` as the Root Directory. `vercel.json` uses `pnpm build` and `dist/` output.
3. Set the Vercel build-time variable `VITE_WS_URL` to the public WebSocket address, for example `wss://<service-name>.onrender.com`. It is a public URL, not a secret. Rebuild after setting it.
4. Verify the Vercel site loads, then create/join a room to verify the browser can reach the WebSocket server. Practice mode does not require that service.

Render settings in `render.yaml`: Node 22, `pnpm install --frozen-lockfile`, `pnpm start:server`, health path `/health`; defaults are 20 rooms and six pilots per room. On Render's free plan, an idle service may sleep and take time to wake for the first connection.

The actual Vercel and WebSocket URLs have not been supplied yet, so `.env.example` keeps `VITE_WS_URL` blank. Do not replace it with production values until those URLs are known. Local defaults are `ws://<same-host>:8787`.

## Art and project notes

All live interface copy is original. Runtime soldier, outfit, firearm, grenade, pickup and Outpost models use the owner's supplied GLBs; effects and sound remain procedural where no matching source asset exists. Supplied sources are kept unchanged; favicon and social-image derivatives are generated under `public/assets`.

The supplied `assets/loading.png` is displayed unchanged and visibly contains the embedded words “DOODLE ARMY” and “V1.0”. The owner should review whether to keep or cover that source-image text before a public release; the original file remains untouched.

The `maxmilitia/` Godot material in the parent project is not part of this Three.js browser build.
