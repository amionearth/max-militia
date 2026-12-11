import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const inputPath = path.join(projectRoot, 'public', 'assets', 'data', 'outpost_map_data.json')
const outputPath = path.join(projectRoot, 'src', 'data', 'arena.json')

const midpoint = (a, b) => (a + b) * 0.5
const extent = (a, b) => b - a
const containsWithMargin = (collider, point, margin) => point.every((value, axis) => value + margin >= collider.min[axis] && value - margin <= collider.max[axis])
const PLAYER_RADIUS = 0.35
const PLAYER_HEIGHT = 1.8
const GROUND_SKIN = 0.005

async function main() {
  const source = JSON.parse(await fs.readFile(inputPath, 'utf8'))
  if (!Array.isArray(source.colliders) || source.colliders.length === 0) throw new Error('Outpost source contains no collision boxes')
  const solids = source.colliders.map((collider, index) => {
    const [minX, minY, minZ] = collider.min
    const [maxX, maxY, maxZ] = collider.max
    if (![minX, minY, minZ, maxX, maxY, maxZ].every(Number.isFinite) || maxX <= minX || maxY <= minY || maxZ <= minZ) {
      throw new Error(`Invalid Outpost collider at index ${index}`)
    }
    const tag = String(collider.tag || 'solid')
    return {
      id: `outpost_${tag}_${String(index + 1).padStart(3, '0')}`,
      kind: tag,
      pos: [midpoint(minX, maxX), midpoint(minY, maxY), midpoint(minZ, maxZ)],
      size: [extent(minX, maxX), extent(minY, maxY), extent(minZ, maxZ)],
      edge: 'earth',
    }
  })
  const spawnYaw = { blue: -Math.PI / 2, red: Math.PI / 2, any: 0 }
  const spawns = []
  const rejectedSpawns = []
  for (const [index, spawn] of source.spawns.entries()) {
    const team = spawn.team === 'blue' ? 1 : spawn.team === 'red' ? 0 : -1
    const floor = source.colliders
      .filter(collider => spawn.x >= collider.min[0] && spawn.x <= collider.max[0] && spawn.z >= collider.min[2] && spawn.z <= collider.max[2] && collider.max[1] <= spawn.y - 0.2)
      .sort((a, b) => b.max[1] - a.max[1])[0]
    if (!floor || spawn.y - floor.max[1] > 2.5) throw new Error(`Spawn ${index + 1} has no supplied collision surface beneath it`)
    // Source anchors are about 1.1–1.9 m above their floor; the simulation stores feet Y.
    const feetY = floor.max[1] + GROUND_SKIN
    const base = { pos: [spawn.x, feetY, spawn.z], sourceY: spawn.y, yaw: spawnYaw[spawn.team] ?? 0 }
    const blockingIndex = source.colliders.findIndex(collider =>
      spawn.x + PLAYER_RADIUS > collider.min[0] && spawn.x - PLAYER_RADIUS < collider.max[0] &&
      spawn.z + PLAYER_RADIUS > collider.min[2] && spawn.z - PLAYER_RADIUS < collider.max[2] &&
      base.pos[1] + PLAYER_HEIGHT > collider.min[1] && base.pos[1] < collider.max[1])
    if (blockingIndex >= 0) {
      rejectedSpawns.push({ sourceIndex: index, team: spawn.team, pos: [spawn.x, spawn.y, spawn.z], colliderIndex: blockingIndex, reason: 'player body intersects a supplied collision AABB at the grounded source anchor' })
      continue
    }
    if (team === -1) {
      for (const playableTeam of [0, 1]) spawns.push({ id: `spawn_any_${index + 1}_${playableTeam}`, team: playableTeam, ...base })
    } else spawns.push({ id: `spawn_${spawn.team}_${index + 1}`, team, ...base })
  }
  const pickups = []
  const rejectedPickups = []
  for (const [index, spot] of (source.pickups ?? []).entries()) {
    const id = `outpost_pickup_${index + 1}_${String(spot.weapon || spot.type || 'item').toLowerCase()}`
    const point = [spot.x, spot.y, spot.z]
    const embedded = source.colliders.find(collider => containsWithMargin(collider, point, 0.25))
    if (embedded) {
      rejectedPickups.push({ id, sourceIndex: index, pos: point, collider: embedded.tag, reason: 'source pickup anchor is within 0.25 m of a supplied collision AABB' })
      continue
    }
    pickups.push({ id, pos: point, tier: spot.y >= 14 ? 'high' : spot.y >= 5 ? 'mid' : 'low', type: spot.type, weapon: spot.weapon })
  }
  const rejectedSpawnIndexes = new Set(rejectedSpawns.map(spawn => spawn.sourceIndex))
  const dummyAnchor = source.spawns.find((spawn, index) => spawn.team === 'any' && !rejectedSpawnIndexes.has(index)) ?? source.spawns.find((_, index) => !rejectedSpawnIndexes.has(index))
  const dummyFloor = dummyAnchor && source.colliders
    .filter(collider => dummyAnchor.x >= collider.min[0] && dummyAnchor.x <= collider.max[0] && dummyAnchor.z >= collider.min[2] && dummyAnchor.z <= collider.max[2] && collider.max[1] <= dummyAnchor.y - 0.2)
    .sort((a, b) => b.max[1] - a.max[1])[0]
  if (!dummyAnchor || !dummyFloor) throw new Error('No collision-safe supplied spawn anchor is available for the practice dummy')
  for (const team of [0, 1]) if (spawns.filter(spawn => spawn.team === team).length < 3) throw new Error(`Fewer than three collision-safe Outpost spawn anchors remain for team ${team}`)
  const absMax = axis => Math.max(Math.abs(source.bounds.min[axis]), Math.abs(source.bounds.max[axis]))
  const arena = {
    _note: 'Generated by scripts/convert-outpost.mjs from the supplied Outpost map gameplay data. Collision boxes come directly from supplied min/max AABBs; spawn X/Z anchors are grounded on those AABBs because the simulation uses feet Y. Anchors intersecting collision geometry are listed as rejectedSpawns/rejectedPickups, not silently moved.',
    id: 'outpost',
    name: source.name || 'Outpost',
    tagline: 'Hold the line. Own the Outpost.',
    bounds: { x: absMax(0), z: absMax(2), ceiling: source.bounds.max[1] },
    killY: source.killY,
    colors: {
      sky: '#aeb9a1', grass: '#68785a', earth: '#766747', earthDark: '#504735', rock: '#77776d',
      wood: '#806342', woodDark: '#4f3d2b', cream: '#e7d5a7', red: '#bd5647', blue: '#587b8a',
      gold: '#c4954e', leaf: '#576d48',
    },
    solids,
    spawns,
    rejectedSpawns,
    pickups,
    rejectedPickups,
    waterVolumes: source.waterVolumes ?? [],
    dummies: [{ id: 'practice_dummy', pos: [dummyAnchor.x, dummyFloor.max[1] + GROUND_SKIN, dummyAnchor.z], yaw: Math.PI, hp: 120, respawn: 4 }],
    decor: { flags: [], pines: [], boulders: [], clouds: [] },
    camera: { orbitRadius: 64, orbitHeight: 20, lookAt: [0, 7, 0] },
    shadow: { halfWidth: 70, halfHeight: 44, far: 170 },
  }
  await fs.writeFile(outputPath, `${JSON.stringify(arena, null, 2)}\n`, 'utf8')
  console.log(`[convert-outpost] ${solids.length} supplied AABBs, ${spawns.length} safe grounded spawn anchors (${rejectedSpawns.length} rejected), ${pickups.length}/${(source.pickups ?? []).length} pickup anchors (${rejectedPickups.length} blocked/rejected), ${(source.waterVolumes ?? []).length} water volumes -> src/data/arena.json`)
}

main().catch(error => {
  console.error(`[convert-outpost] ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
