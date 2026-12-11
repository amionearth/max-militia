import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'

export type GlbNode = { name?: string; extras?: Record<string, unknown> }
export type GlbDocument = { asset?: { version?: string }; nodes?: GlbNode[]; [key: string]: unknown }
export type MetadataRecovery = { nodesVisited: number; nodesHydrated: number; fieldsRecovered: number }

const GLB_MAGIC = 0x46546c67
const JSON_CHUNK = 0x4e4f534a

/** Extract the original glTF JSON chunk directly from a binary glTF 2.0 file. */
export function readGlbJson(buffer: ArrayBuffer): GlbDocument {
  if (buffer.byteLength < 20) throw new Error('GLB is shorter than its header and first chunk')
  const view = new DataView(buffer)
  if (view.getUint32(0, true) !== GLB_MAGIC) throw new Error('Asset is not a binary GLB file')
  if (view.getUint32(4, true) !== 2) throw new Error(`Unsupported GLB version ${view.getUint32(4, true)}`)
  const declaredLength = view.getUint32(8, true)
  const chunkLength = view.getUint32(12, true)
  const chunkType = view.getUint32(16, true)
  if (declaredLength > buffer.byteLength || chunkType !== JSON_CHUNK || 20 + chunkLength > buffer.byteLength) {
    throw new Error('GLB JSON chunk header or length is invalid')
  }
  const jsonText = new TextDecoder().decode(new Uint8Array(buffer, 20, chunkLength)).replace(/[\u0000\u0020]+$/g, '')
  return JSON.parse(jsonText) as GlbDocument
}

/**
 * Three.js normally copies extras to userData, but some empty Object3D attachment nodes lose extras.
 * Parser associations map each runtime object back to its exact glTF node index (including duplicate names).
 */
export function recoverNodeExtras(gltf: GLTF, document: GlbDocument): MetadataRecovery {
  const nodes = document.nodes ?? []
  const recovery: MetadataRecovery = { nodesVisited: 0, nodesHydrated: 0, fieldsRecovered: 0 }
  for (const [object, association] of gltf.parser.associations) {
    const nodeIndex = association?.nodes
    if (nodeIndex === undefined) continue
    recovery.nodesVisited++
    const extras = nodes[nodeIndex]?.extras
    if (!extras || typeof extras !== 'object' || Array.isArray(extras)) continue
    let hydrated = false
    for (const [key, value] of Object.entries(extras)) {
      if (object.userData[key] === undefined) {
        object.userData[key] = value
        recovery.fieldsRecovered++
        hydrated = true
      }
    }
    if (hydrated) recovery.nodesHydrated++
  }
  return recovery
}

type LoadedGlb = { gltf: GLTF; sourceUrl: string; recovery: MetadataRecovery }
type CostumeManifestData = {
  pivots: string[]
  slots: Record<string, string[]>
  defaultLoadout: Record<string, string>
  items: Record<string, { hidesMuscles?: boolean }> | unknown[]
  outfits: Record<string, { file: string; nodeInAllCostumes: string }>
}
type WeaponEntry = {
  id: string
  name?: string
  slot?: string
  twoHanded?: boolean
  dualWield?: boolean
  lengthMetres?: number
  muzzle?: number[]
  file?: string
  [key: string]: unknown
}
type WeaponManifestData = { items: WeaponEntry[] }

const BASE_BODY_URL = 'assets/models/base_body.glb'
const COSTUME_PARTS_URL = 'assets/models/costume_parts.glb'
const ALL_COSTUMES_URL = 'assets/models/all_costumes.glb'
const ALL_WEAPONS_URL = 'assets/models/all_weapons.glb'
const OUTPOST_URL = 'assets/models/outpost_map.glb'

/** Shared promise cache for supplied GLBs and JSON manifests used by runtime views and diagnostics. */
export class AssetLibrary {
  private readonly loader = new GLTFLoader()
  private readonly glbCache = new Map<string, Promise<LoadedGlb>>()
  private readonly loadedCache = new Map<string, LoadedGlb>()
  private readonly jsonCache = new Map<string, Promise<unknown>>()

  async gltf(url: string): Promise<GLTF> {
    return (await this.load(url)).gltf
  }

  async clone(url: string): Promise<THREE.Group> {
    return (await this.gltf(url)).scene.clone(true)
  }

  loaded(url: string): GLTF | undefined {
    return this.loadedCache.get(this.cacheKey(url))?.gltf
  }

  cloneLoaded(url: string): THREE.Group {
    const entry = this.loadedCache.get(this.cacheKey(url))
    if (!entry) throw new Error(`Asset ${url} has not been preloaded`)
    return entry.gltf.scene.clone(true)
  }

  async json<T>(url: string): Promise<T> {
    const key = this.cacheKey(url)
    let pending = this.jsonCache.get(key) as Promise<T> | undefined
    if (!pending) {
      pending = fetch(url).then(async response => {
        if (!response.ok) throw new Error(`Could not load ${url}: HTTP ${response.status}`)
        return await response.json() as T
      })
      this.jsonCache.set(key, pending)
      pending.catch(() => this.jsonCache.delete(key))
    }
    return pending
  }

  metadata(url: string): Promise<MetadataRecovery> {
    return this.load(url).then(entry => entry.recovery)
  }

  loadedUrls(): string[] {
    return [...this.glbCache.keys()]
  }

  async getBaseBody(): Promise<THREE.Object3D> {
    const scene = await this.clone(BASE_BODY_URL)
    const body = scene.getObjectByName('avatar_base')
    if (!body) throw new Error('V2 base_body.glb is missing its avatar_base node')
    body.userData.assetSource = BASE_BODY_URL
    return body
  }

  async getOutfit(name: string): Promise<THREE.Object3D> {
    const manifest = await this.json<CostumeManifestData>('assets/data/costume_manifest.json')
    const entry = manifest.outfits[name]
    if (!entry) throw new Error(`Outfit ${name} is not listed in costume_manifest.json`)
    const individualUrl = `assets/models/${entry.file}`
    try {
      const gltf = await this.gltf(individualUrl)
      const node = name === 'base'
        ? gltf.scene.getObjectByName('avatar_base') ?? gltf.scene.getObjectByName(entry.nodeInAllCostumes)
        : gltf.scene.getObjectByName(entry.nodeInAllCostumes)
      if (node) {
        const clone = node.clone(true)
        clone.userData.assetSource = individualUrl
        return clone
      }
    } catch { /* Use the documented combined-file fallback below. */ }
    const combined = await this.gltf(ALL_COSTUMES_URL)
    const node = combined.scene.getObjectByName(entry.nodeInAllCostumes)
    if (!node) throw new Error(`Outfit ${name} is absent from its individual file and all_costumes.glb`)
    const clone = node.clone(true)
    clone.userData.assetSource = ALL_COSTUMES_URL
    return clone
  }

  async getCostumePart(slot: string, itemId: string): Promise<THREE.Object3D | undefined> {
    const manifest = await this.json<CostumeManifestData>('assets/data/costume_manifest.json')
    const manifestSlot = slot === 'acc' ? 'accessories' : slot
    if (!manifest.slots[manifestSlot]?.includes(itemId)) return undefined
    const sourceSlot = manifestSlot === 'accessories' ? 'acc' : manifestSlot
    const scene = await this.gltf(COSTUME_PARTS_URL)
    const root = scene.scene.getObjectByName('MAX_MILITIA_costume_parts') ?? scene.scene
    const part = root.children.find(object => object.userData.slot === sourceSlot && object.userData.item === itemId)
    return part?.clone(true)
  }

  async getWeapon(id: string): Promise<{ object: THREE.Object3D; metadata: Record<string, unknown>; markers: Record<string, THREE.Object3D>; sourceUrl: string }> {
    const manifest = await this.json<WeaponManifestData>('assets/data/weapons_manifest.json')
    const entry = manifest.items.find(item => item.id === id)
    if (!entry) throw new Error(`Weapon ${id} is not listed in weapons_manifest.json`)
    const individualUrl = `assets/models/weapons/${entry.id}.glb`
    let source: THREE.Object3D | undefined
    let sourceUrl = individualUrl
    try {
      const gltf = await this.gltf(individualUrl)
      gltf.scene.traverse(object => {
        if (!source && (object.userData.id === id || object.name === `weapon_${id}`)) source = object
      })
    } catch { /* Use the documented combined-file fallback below. */ }
    if (!source) {
      const combined = await this.gltf(ALL_WEAPONS_URL)
      combined.scene.traverse(object => {
        if (!source && (object.userData.id === id || object.name === `weapon_${id}`)) source = object
      })
      sourceUrl = ALL_WEAPONS_URL
    }
    if (!source) throw new Error(`Weapon ${id} is absent from its individual file and all_weapons.glb`)
    const object = source.clone(true)
    const markers: Record<string, THREE.Object3D> = {}
    object.traverse(child => {
      const marker = child.userData.marker
      if (typeof marker === 'string' && markers[marker] === undefined) markers[marker] = child
    })
    object.userData.assetSource = sourceUrl
    return { object, metadata: { ...source.userData, ...entry }, markers, sourceUrl }
  }

  cloneLoadedWeapon(id: string, manifest: WeaponManifestData): { object: THREE.Object3D; metadata: Record<string, unknown>; markers: Record<string, THREE.Object3D>; sourceUrl: string } {
    const entry = manifest.items.find(item => item.id === id)
    if (!entry) throw new Error(`Weapon ${id} is not listed in weapons_manifest.json`)
    for (const sourceUrl of [`assets/models/weapons/${entry.id}.glb`, ALL_WEAPONS_URL]) {
      const gltf = this.loaded(sourceUrl)
      if (!gltf) continue
      let source: THREE.Object3D | undefined
      gltf.scene.traverse(object => {
        if (!source && (object.userData.id === id || object.name === `weapon_${id}`)) source = object
      })
      if (!source) continue
      const object = source.clone(true)
      const markers: Record<string, THREE.Object3D> = {}
      object.traverse(child => {
        const marker = child.userData.marker
        if (typeof marker === 'string' && markers[marker] === undefined) markers[marker] = child
      })
      object.userData.assetSource = sourceUrl
      return { object, metadata: { ...source.userData, ...entry }, markers, sourceUrl }
    }
    throw new Error(`Weapon ${id} has not been loaded from its individual GLB or all_weapons.glb`)
  }

  async getMap(): Promise<THREE.Group> {
    const map = await this.clone(OUTPOST_URL)
    map.userData.assetSource = OUTPOST_URL
    return map
  }

  async createAvatar(loadout: Record<string, string> = {}): Promise<THREE.Object3D> {
    const manifest = await this.json<CostumeManifestData>('assets/data/costume_manifest.json')
    const root = await this.getBaseBody()
    const pivots = new Map<string, THREE.Object3D>()
    root.traverse(object => { if (manifest.pivots.includes(object.name)) pivots.set(object.name, object) })
    const resolved = { ...manifest.defaultLoadout, ...loadout }
    for (const [rawSlot, itemId] of Object.entries(resolved)) {
      if (!itemId) continue
      const slot = rawSlot === 'accessories' ? 'acc' : rawSlot
      if (slot !== 'acc') {
        const removals: THREE.Object3D[] = []
        root.traverse(object => { if ((object as THREE.Mesh).isMesh && object.userData.slot === slot) removals.push(object) })
        for (const object of removals) object.parent?.remove(object)
      }
      const part = await this.getCostumePart(slot, itemId)
      if (!part) continue
      for (const attachment of part.children) {
        const pivotName = attachment.userData.pivot
        const pivot = pivots.get(pivotName)
        if (!pivot) throw new Error(`Costume ${slot}:${itemId} references missing pivot ${String(pivotName)}`)
        for (const mesh of attachment.children) pivot.add(mesh.clone(true))
      }
      if (slot === 'body') {
        const itemRules = manifest.items as Record<string, { hidesMuscles?: boolean }>
        const muscles = root.getObjectByName('muscles')
        if (muscles && itemRules[`body:${itemId}`]?.hidesMuscles !== undefined) muscles.visible = !itemRules[`body:${itemId}`].hidesMuscles
      }
    }
    return root
  }

  async getAssetInventory(): Promise<Record<string, unknown>> {
    const costume = await this.json<CostumeManifestData>('assets/data/costume_manifest.json')
    const weapons = await this.json<WeaponManifestData>('assets/data/weapons_manifest.json')
    const [map, base, parts, allCostumes, allWeapons] = await Promise.all([
      this.gltf(OUTPOST_URL), this.gltf(BASE_BODY_URL), this.gltf(COSTUME_PARTS_URL),
      this.gltf(ALL_COSTUMES_URL), this.gltf(ALL_WEAPONS_URL),
    ])
    const partRoot = parts.scene.getObjectByName('MAX_MILITIA_costume_parts') ?? parts.scene
    const outfitDetails = await Promise.all(Object.entries(costume.outfits).map(async ([id, entry]) => {
      try {
        const object = await this.getOutfit(id)
        return { id, ok: true, source: object.userData.assetSource, node: object.name || entry.nodeInAllCostumes }
      } catch (error) {
        return { id, ok: false, source: entry.file, error: error instanceof Error ? error.message : String(error) }
      }
    }))
    const weaponDetails = await Promise.all(weapons.items.map(async item => {
      const loaded = await this.getWeapon(item.id)
      return { id: item.id, name: item.name, source: loaded.sourceUrl, node: loaded.object.name, markers: Object.keys(loaded.markers) }
    }))
    const meshes = (root: THREE.Object3D) => {
      let count = 0
      root.traverse(object => { if ((object as THREE.Mesh).isMesh) count++ })
      return count
    }
    const nodeNames = (root: THREE.Object3D) => {
      const names: string[] = []
      root.traverse(object => { if (object.name) names.push(object.name) })
      return names
    }
    const combinedCostumeRoot = allCostumes.scene.getObjectByName('MAX_MILITIA_costumes')
    return {
      map: { source: OUTPOST_URL, meshes: meshes(map.scene), nodeNames: nodeNames(map.scene) },
      baseBody: { source: BASE_BODY_URL, pivotsFound: costume.pivots.filter(name => Boolean(base.scene.getObjectByName(name))) },
      outfits: { expected: Object.keys(costume.outfits).length, resolved: outfitDetails.filter(item => item.ok).length, combinedCount: combinedCostumeRoot?.children.length ?? 0, items: outfitDetails },
      costumeParts: { count: partRoot.children.length, items: partRoot.children.map(part => ({ slot: part.userData.slot, item: part.userData.item, attachmentPivots: part.children.map(attachment => attachment.userData.pivot).filter(Boolean) })) },
      weapons: { count: weaponDetails.length, expected: weapons.items.length, items: weaponDetails },
      combinedWeapons: { count: (allWeapons.scene.getObjectByName('MAX_MILITIA_weapons')?.children.length ?? 0) },
      metadataRecovery: await Promise.all(this.loadedUrls().map(async url => ({ url, ...(await this.metadata(url)) }))),
    }
  }

  private load(url: string): Promise<LoadedGlb> {
    const key = this.cacheKey(url)
    let pending = this.glbCache.get(key)
    if (!pending) {
      pending = this.fetchAndParse(url)
      this.glbCache.set(key, pending)
      pending.then(entry => this.loadedCache.set(key, entry), () => this.glbCache.delete(key))
    }
    return pending
  }

  private cacheKey(url: string): string {
    return url.replace(/\\/g, '/').replace(/^\.\//, '')
  }

  private async fetchAndParse(url: string): Promise<LoadedGlb> {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Could not load ${url}: HTTP ${response.status}`)
    const buffer = await response.arrayBuffer()
    const document = readGlbJson(buffer)
    const absoluteUrl = response.url || this.absoluteUrl(url)
    const resourcePath = new URL('.', absoluteUrl).href
    const gltf = await this.loader.parseAsync(buffer, resourcePath)
    const recovery = recoverNodeExtras(gltf, document)
    return { gltf, sourceUrl: url, recovery }
  }

  private absoluteUrl(url: string): string {
    const base = typeof document !== 'undefined' ? document.baseURI : 'http://localhost/'
    return new URL(url, base).href
  }
}
