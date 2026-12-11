import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const v2Root = path.resolve(process.env.MAX_MILITIA_V2_ROOT || path.join(projectRoot, '3D Assets', 'MAX_MILITIA_GAME_ASSETS_V2'))
const v2Assets = path.join(v2Root, '3D Assets')
const outpostRoot = path.resolve(process.env.MAX_MILITIA_OUTPOST_ROOT || path.join(projectRoot, '3D Assets', 'MAX_MILITIA_MAP_OUTPOST'))
const uiRoot = path.resolve(process.env.MAX_MILITIA_UI_ROOT || path.join(projectRoot, 'assets'))
const publicRoot = path.join(projectRoot, 'public', 'assets')

const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'))
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const posix = value => value.split(path.sep).join('/')

async function main() {
  const costumeManifest = await readJson(path.join(v2Assets, 'costume_manifest.json'))
  const weaponManifest = await readJson(path.join(v2Assets, 'weapons_manifest.json'))
  const mapManifest = await readJson(path.join(v2Assets, 'map_manifest.json'))
  const copies = []
  const add = (source, destination, originalRel) => copies.push({ source, destination: path.join(publicRoot, destination), originalRel })

  for (const file of ['base_body.glb', 'costume_parts.glb', 'all_costumes.glb', 'all_weapons.glb']) {
    add(path.join(v2Assets, file), path.join('models', file), posix(path.relative(v2Root, path.join(v2Assets, file))))
  }
  for (const [name, outfit] of Object.entries(costumeManifest.outfits ?? {})) {
    if (name === 'base') continue
    const fileName = path.basename(outfit.file || `outfit_${name}.glb`)
    add(path.join(v2Assets, 'avatars', fileName), path.join('models', 'avatars', fileName), posix(path.relative(v2Root, path.join(v2Assets, 'avatars', fileName))))
  }
  for (const weapon of weaponManifest.items ?? []) {
    const fileName = `${weapon.id}.glb`
    add(path.join(v2Assets, 'weapons', fileName), path.join('models', 'weapons', fileName), posix(path.relative(v2Root, path.join(v2Assets, 'weapons', fileName))))
  }
  for (const file of ['costume_manifest.json', 'weapons_manifest.json', 'map_manifest.json']) {
    add(path.join(v2Assets, file), path.join('data', file), posix(path.relative(v2Root, path.join(v2Assets, file))))
  }
  add(path.join(outpostRoot, 'model', 'outpost_map.glb'), path.join('models', 'outpost_map.glb'), posix(path.relative(projectRoot, path.join(outpostRoot, 'model', 'outpost_map.glb'))))
  add(path.join(outpostRoot, 'data', 'outpost_map_data.json'), path.join('data', 'outpost_map_data.json'), posix(path.relative(projectRoot, path.join(outpostRoot, 'data', 'outpost_map_data.json'))))
  add(path.join(uiRoot, 'loading.png'), path.join('ui', 'loading.png'), posix(path.relative(projectRoot, path.join(uiRoot, 'loading.png'))))
  add(path.join(uiRoot, 'share', 'logo.png'), path.join('ui', 'logo.png'), posix(path.relative(projectRoot, path.join(uiRoot, 'share', 'logo.png'))))
  add(path.join(uiRoot, 'share', 'favicon.png'), path.join('ui', 'favicon-source.png'), posix(path.relative(projectRoot, path.join(uiRoot, 'share', 'favicon.png'))))

  const missing = []
  for (const entry of copies) {
    try { await fs.access(entry.source) } catch { missing.push(entry.source) }
  }
  if (missing.length) {
    throw new Error(`Asset sync stopped before copying: ${missing.length} required source file(s) are missing:\n${missing.map(file => `  - ${file}`).join('\n')}`)
  }

  const manifestEntries = []
  for (const entry of copies) {
    const bytes = await fs.readFile(entry.source)
    await fs.mkdir(path.dirname(entry.destination), { recursive: true })
    let unchanged = false
    try { unchanged = sha256(await fs.readFile(entry.destination)) === sha256(bytes) } catch { /* first sync */ }
    if (!unchanged) await fs.writeFile(entry.destination, bytes)
    manifestEntries.push({ source: entry.originalRel, file: posix(path.relative(publicRoot, entry.destination)), bytes: bytes.length, sha256: sha256(bytes) })
  }
  const syncIndex = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    sourceRoots: {
      v2: posix(path.relative(projectRoot, v2Root)),
      outpost: posix(path.relative(projectRoot, outpostRoot)),
      ui: posix(path.relative(projectRoot, uiRoot)),
    },
    costumeIds: Object.keys(costumeManifest.items ?? {}),
    outfitIds: Object.keys(costumeManifest.outfits ?? {}),
    weaponIds: (weaponManifest.items ?? []).map(item => item.id),
    mapManifest: mapManifest.map ?? mapManifest,
    files: manifestEntries,
  }
  const indexPath = path.join(publicRoot, 'data', 'asset-sync-index.json')
  await fs.writeFile(indexPath, `${JSON.stringify(syncIndex, null, 2)}\n`, 'utf8')
  const totalBytes = manifestEntries.reduce((sum, entry) => sum + entry.bytes, 0)
  console.log(`[sync-assets] copied/verified ${manifestEntries.length} supplied files (${(totalBytes / 1048576).toFixed(2)} MiB); source files left unchanged`)
  console.log(`[sync-assets] ${syncIndex.outfitIds.length} outfit IDs, ${syncIndex.costumeIds.length} manifest costume items, ${syncIndex.weaponIds.length} manifest weapon IDs; index: public/assets/data/asset-sync-index.json`)
}

main().catch(error => {
  console.error(`[sync-assets] ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
