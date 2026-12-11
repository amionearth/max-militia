import * as THREE from 'three'
import type { AssetLibrary } from './library'
import type { CostumeManifest, WeaponManifest } from '../avatar'

type OutfitEntry = { file: string; nodeInAllCostumes: string }
type DebugCostumeManifest = CostumeManifest & { outfits: Record<string, OutfitEntry>; items: Record<string, unknown> | unknown[] }
type Check = { label: string; ok: boolean; detail: string }
type Group = { title: string; checks: Check[] }
type PreviewItem = { category: string; label: string; source: string; create: () => Promise<THREE.Object3D> }

const OUTPOST_URL = 'assets/models/outpost_map.glb'
const BASE_URL = 'assets/models/base_body.glb'
const PARTS_URL = 'assets/models/costume_parts.glb'
const ALL_COSTUMES_URL = 'assets/models/all_costumes.glb'
const ALL_WEAPONS_URL = 'assets/models/all_weapons.glb'

function countObjects(root: { traverse(callback: (object: any) => void): void }, predicate: (object: any) => boolean): number {
  let count = 0
  root.traverse(object => { if (predicate(object)) count++ })
  return count
}

export async function mountAssetDebugPage(
  host: HTMLElement,
  assets: AssetLibrary,
  costumeManifest: DebugCostumeManifest,
  weaponManifest: WeaponManifest,
): Promise<void> {
  const groups: Group[] = []
  const previews: PreviewItem[] = []
  const push = (title: string, checks: Check[]) => groups.push({ title, checks })

  const [mapResult, mapDataResult, partsResult, baseResult, allCostumesResult, allWeaponsResult] = await Promise.allSettled([
    assets.gltf(OUTPOST_URL),
    assets.json<{ colliders: unknown[]; pickups: unknown[]; spawns: unknown[] }>('assets/data/outpost_map_data.json'),
    assets.gltf(PARTS_URL),
    assets.gltf(BASE_URL),
    assets.gltf(ALL_COSTUMES_URL),
    assets.gltf(ALL_WEAPONS_URL),
  ])

  const mapChecks: Check[] = []
  if (mapResult.status === 'fulfilled') {
    const meshes = countObjects(mapResult.value.scene, object => object.isMesh)
    mapChecks.push({ label: 'Outpost map GLB', ok: meshes > 0, detail: `${meshes} supplied mesh nodes parsed from ${OUTPOST_URL}` })
    previews.push({ category: 'Outpost', label: 'Outpost map', source: OUTPOST_URL, create: () => assets.getMap() })
  } else mapChecks.push({ label: 'Outpost map GLB', ok: false, detail: String(mapResult.reason) })
  if (mapDataResult.status === 'fulfilled') {
    const d = mapDataResult.value
    mapChecks.push({ label: 'Gameplay anchors', ok: d.colliders.length === 599 && d.spawns.length > 0, detail: `${d.colliders.length} source AABBs · ${d.spawns.length} source spawns · ${d.pickups.length} source pickups` })
  } else mapChecks.push({ label: 'Gameplay anchors', ok: false, detail: String(mapDataResult.reason) })
  push('Outpost map and gameplay data', mapChecks)

  const costumeChecks: Check[] = []
  const partsRoot = partsResult.status === 'fulfilled' ? partsResult.value.scene.getObjectByName('MAX_MILITIA_costume_parts') : undefined
  if (partsResult.status === 'fulfilled' && partsRoot) {
    const parts = partsRoot.children
    const ids = new Set(parts.map(part => `${String(part.userData.slot ?? '')}:${String(part.userData.item ?? '')}`))
    const attachmentNodes = countObjects(partsRoot, object => String(object.name).startsWith('attach__'))
    const metadata = await assets.metadata(PARTS_URL)
    let missingPivot = 0
    partsRoot.traverse(object => { if (String(object.name).startsWith('attach__') && !object.userData.pivot) missingPivot++ })
    const expected = Array.isArray(costumeManifest.items) ? costumeManifest.items.length : Object.keys(costumeManifest.items ?? {}).length
    const listedIds = Array.isArray(costumeManifest.items)
      ? []
      : Object.keys(costumeManifest.items).map(id => id.replace(/^accessories:/, 'acc:'))
    const missingParts = listedIds.filter(id => !ids.has(id))
    costumeChecks.push({ label: 'Manifest-listed costume parts', ok: parts.length === expected && ids.size === expected && missingParts.length === 0, detail: `${parts.length} part nodes · ${ids.size} unique slot/item IDs · manifest expects ${expected}${missingParts.length ? ` · missing: ${missingParts.join(', ')}` : ''}` })
    for (const part of parts) {
      const slot = String(part.userData.slot ?? '')
      const item = String(part.userData.item ?? '')
      previews.push({ category: 'Costume parts', label: `${slot}:${item}`, source: PARTS_URL, create: async () => {
        const clone = await assets.getCostumePart(slot, item)
        if (!clone) throw new Error(`Manifest item ${slot}:${item} has no matching costume_parts.glb node`)
        return clone
      } })
    }
    costumeChecks.push({ label: 'Attachment pivots recovered', ok: attachmentNodes > 0 && missingPivot === 0 && metadata.fieldsRecovered > 0, detail: `${attachmentNodes} attach nodes · ${missingPivot} missing pivot tags · ${metadata.fieldsRecovered} metadata fields restored from raw GLB JSON` })
  } else {
    costumeChecks.push({ label: 'Costume-parts GLB', ok: false, detail: partsResult.status === 'rejected' ? String(partsResult.reason) : 'MAX_MILITIA_costume_parts root is missing' })
  }

  const outfitEntries = Object.entries(costumeManifest.outfits ?? {})
  const combinedRoot = allCostumesResult.status === 'fulfilled' ? allCostumesResult.value.scene.getObjectByName('MAX_MILITIA_costumes') : undefined
  const combinedOutfitCount = combinedRoot?.children.length ?? 0
  costumeChecks.push({ label: 'Combined complete-outfit bundle', ok: outfitEntries.length === 14 && combinedOutfitCount === 14, detail: `${combinedOutfitCount} outfit nodes in all_costumes.glb · ${outfitEntries.length} manifest entries` })
  if (baseResult.status === 'fulfilled') {
    previews.push({ category: 'Base avatar', label: 'Base body', source: BASE_URL, create: () => assets.getBaseBody() })
  }
  const outfitResults = await Promise.all(outfitEntries.map(async ([id, outfit]) => {
    try {
      const url = `assets/models/${outfit.file}`
      const combinedNode = combinedRoot?.getObjectByName(outfit.nodeInAllCostumes)
      if (id === 'base') {
        const baseBody = baseResult.status === 'fulfilled' ? baseResult.value.scene.getObjectByName('avatar_base') : undefined
        const ok = Boolean(baseBody && combinedNode)
        if (combinedNode) previews.push({ category: 'Complete outfits', label: 'base (combined outfit_base)', source: ALL_COSTUMES_URL, create: async () => {
          const root = await assets.gltf(ALL_COSTUMES_URL)
          const model = root.scene.getObjectByName('MAX_MILITIA_costumes')?.getObjectByName(outfit.nodeInAllCostumes)
          if (!model) throw new Error('The combined-only outfit_base node is missing')
          return model.clone(true)
        } })
        return { label: id, ok, detail: `${baseBody ? 'base_body.glb avatar_base OK' : 'base body node missing'} · ${combinedNode ? 'combined outfit_base OK' : 'combined outfit_base missing'} · ${url}` }
      }
      const gltf = await assets.gltf(url)
      const individualNode = gltf.scene.getObjectByName(outfit.nodeInAllCostumes)
      const ok = Boolean(individualNode && combinedNode)
      if (individualNode) previews.push({ category: 'Individual outfits', label: id, source: url, create: () => assets.getOutfit(id) })
      return { label: id, ok, detail: `${individualNode ? 'individual outfit node OK' : 'individual outfit node missing'} · ${combinedNode ? 'combined outfit node OK' : 'combined node missing'} · ${url}` }
    } catch (error) {
      return { label: id, ok: false, detail: error instanceof Error ? error.message : String(error) }
    }
  }))
  costumeChecks.push(...outfitResults)
  push('Base body, costume parts, and 14 outfits', costumeChecks)

  const weaponChecks: Check[] = []
  const weaponResults = await Promise.all(weaponManifest.items.map(async item => {
    try {
      const url = `assets/models/weapons/${item.id}.glb`
      const gltf = await assets.gltf(url)
      let modelFound = false
      let muzzleFound = false
      gltf.scene.traverse(object => {
        if (object.name === `weapon_${item.id}`) modelFound = true
        if (object.userData.marker === 'muzzle') muzzleFound = true
      })
      if (modelFound) previews.push({ category: 'Weapons', label: item.id, source: url, create: async () => (await assets.getWeapon(item.id)).object })
      return { label: item.id, ok: modelFound && muzzleFound, detail: `${modelFound ? 'weapon node OK' : 'weapon node missing'} · ${muzzleFound ? 'muzzle marker OK' : 'muzzle marker missing'} · ${url}` }
    } catch (error) {
      return { label: item.id, ok: false, detail: error instanceof Error ? error.message : String(error) }
    }
  }))
  weaponChecks.push(...weaponResults)
  if (allWeaponsResult.status === 'fulfilled') {
    const combined = allWeaponsResult.value.scene.getObjectByName('MAX_MILITIA_weapons')
    const combinedCount = combined?.children.length ?? 0
    weaponChecks.push({ label: 'Combined weapon library', ok: combinedCount === weaponManifest.items.length, detail: `${combinedCount} combined weapon models · manifest expects ${weaponManifest.items.length}` })
  } else weaponChecks.push({ label: 'Combined weapon library', ok: false, detail: String(allWeaponsResult.reason) })
  push('Individual and combined weapons', weaponChecks)

  if (baseResult.status === 'fulfilled') {
    const missing = costumeManifest.pivots.filter(name => !baseResult.value.scene.getObjectByName(name))
    push('Rig pivot coverage', [{ label: 'Base body rig', ok: missing.length === 0, detail: `${costumeManifest.pivots.length - missing.length}/${costumeManifest.pivots.length} manifest pivots found${missing.length ? ` · missing: ${missing.join(', ')}` : ''}` }])
  } else push('Rig pivot coverage', [{ label: 'Base body rig', ok: false, detail: String(baseResult.reason) }])

  try {
    const inventory = await assets.getAssetInventory() as {
      map: { meshes: number }
      baseBody: { pivotsFound: string[] }
      outfits: { expected: number; resolved: number; combinedCount: number }
      costumeParts: { count: number }
      weapons: { count: number; expected: number }
      combinedWeapons: { count: number }
    }
    push('Cached AssetLibrary inventory API', [
      { label: 'Discovered Outpost/model', ok: inventory.map.meshes > 0, detail: `${inventory.map.meshes} map mesh nodes reported` },
      { label: 'Discovered base rig', ok: inventory.baseBody.pivotsFound.length === costumeManifest.pivots.length, detail: `${inventory.baseBody.pivotsFound.length}/${costumeManifest.pivots.length} pivots reported` },
      { label: 'Discovered outfits and parts', ok: inventory.outfits.expected === 14 && inventory.outfits.resolved === 14 && inventory.outfits.combinedCount === 14 && inventory.costumeParts.count === 102, detail: `${inventory.outfits.resolved}/${inventory.outfits.expected} outfits · ${inventory.outfits.combinedCount} combined nodes · ${inventory.costumeParts.count} parts` },
      { label: 'Discovered weapons', ok: inventory.weapons.count === inventory.weapons.expected && inventory.combinedWeapons.count === inventory.weapons.expected, detail: `${inventory.weapons.count}/${inventory.weapons.expected} individual models · ${inventory.combinedWeapons.count} combined nodes` },
    ])
  } catch (error) {
    push('Cached AssetLibrary inventory API', [{ label: 'Asset inventory', ok: false, detail: error instanceof Error ? error.message : String(error) }])
  }

  const okCount = groups.reduce((sum, group) => sum + group.checks.filter(check => check.ok).length, 0)
  const total = groups.reduce((sum, group) => sum + group.checks.length, 0)
  const allPassed = okCount === total
  const page = document.createElement('section')
  page.className = 'asset-debug'
  page.setAttribute('role', 'dialog')
  page.setAttribute('aria-modal', 'true')
  const header = document.createElement('header')
  header.className = 'asset-debug-header'
  const headingWrap = document.createElement('div')
  const heading = document.createElement('h1')
  heading.textContent = 'V2 Asset Gate A'
  const subtitle = document.createElement('p')
  subtitle.textContent = 'Original supplied files · read-only validation · source assets unchanged'
  headingWrap.append(heading, subtitle)
  const status = document.createElement('strong')
  status.className = `asset-debug-status ${allPassed ? 'pass' : 'fail'}`
  status.textContent = `${allPassed ? 'PASS' : 'CHECK'} · ${okCount}/${total} checks`
  const close = document.createElement('button')
  close.className = 'asset-debug-close'
  close.type = 'button'
  close.textContent = 'Back to game'
  close.addEventListener('click', () => { window.location.assign(window.location.pathname) })
  header.append(headingWrap, status, close)
  const gallery = document.createElement('section')
  gallery.className = 'asset-debug-gallery'
  const galleryInfo = document.createElement('div')
  galleryInfo.className = 'asset-debug-gallery-info'
  const galleryTitle = document.createElement('h2')
  galleryTitle.textContent = 'Supplied model viewer'
  const galleryHint = document.createElement('p')
  galleryHint.textContent = `${previews.length} real GLB nodes available · select an entry to inspect its supplied model.`
  const selector = document.createElement('select')
  selector.className = 'asset-debug-select'
  selector.setAttribute('aria-label', 'Select a supplied 3D asset to preview')
  const categories = [...new Set(previews.map(item => item.category))]
  for (const category of categories) {
    const optionGroup = document.createElement('optgroup')
    optionGroup.label = category
    previews.forEach((item, index) => {
      if (item.category !== category) return
      const option = document.createElement('option')
      option.value = String(index)
      option.textContent = item.label
      optionGroup.append(option)
    })
    selector.append(optionGroup)
  }
  const sourceLabel = document.createElement('p')
  sourceLabel.className = 'asset-debug-source'
  const galleryStatus = document.createElement('p')
  galleryStatus.className = 'asset-debug-viewer-status'
  galleryInfo.append(galleryTitle, galleryHint, selector, sourceLabel, galleryStatus)
  const viewerWrap = document.createElement('div')
  viewerWrap.className = 'asset-debug-viewer'
  const viewer = document.createElement('canvas')
  viewer.setAttribute('aria-label', 'Interactive preview of the selected original supplied 3D model')
  viewerWrap.append(viewer)
  gallery.append(galleryInfo, viewerWrap)
  if (previews.length) {
    try {
      const renderer = new THREE.WebGLRenderer({ canvas: viewer, antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      const scene = new THREE.Scene()
      scene.background = new THREE.Color('#3c4935')
      scene.add(new THREE.HemisphereLight(0xfff0d2, 0x59634b, 2.2))
      const light = new THREE.DirectionalLight(0xffe2b1, 2.5)
      light.position.set(4, 7, 5)
      scene.add(light)
      const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 3000)
      let frame: THREE.Group | undefined
      let activeIndex = -1
      let generation = 0
      const resize = () => {
        const width = Math.max(1, viewer.clientWidth)
        const height = Math.max(1, viewer.clientHeight)
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.render(scene, camera)
      }
      const resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(viewerWrap)
      const show = async (index: number) => {
        if (index === activeIndex && frame) return
        activeIndex = index
        const token = ++generation
        const entry = previews[index]
        if (!entry) return
        galleryStatus.textContent = 'Loading selected supplied model…'
        sourceLabel.textContent = `Source: ${entry.source}`
        try {
          const object = await entry.create()
          if (token !== generation) return
          if (frame) scene.remove(frame)
          frame = new THREE.Group()
          frame.add(object)
          scene.add(frame)
          const bounds = new THREE.Box3().setFromObject(object)
          const sphere = bounds.getBoundingSphere(new THREE.Sphere())
          const radius = Math.max(sphere.radius, 0.1)
          camera.near = Math.max(0.005, radius / 1000)
          camera.far = Math.max(100, radius * 20)
          camera.position.copy(sphere.center).add(new THREE.Vector3(1.25, 0.85, 1.65).normalize().multiplyScalar(radius * 2.7))
          camera.lookAt(sphere.center)
          camera.updateProjectionMatrix()
          resize()
          galleryStatus.textContent = `Loaded · ${entry.label}`
        } catch (error) {
          galleryStatus.textContent = `FAILED · ${error instanceof Error ? error.message : String(error)}`
        }
      }
      selector.addEventListener('change', () => { void show(Number(selector.value)) })
      const animate = () => {
        if (!host.isConnected) { resizeObserver.disconnect(); renderer.dispose(); return }
        if (frame) frame.rotation.y += 0.003
        renderer.render(scene, camera)
        requestAnimationFrame(animate)
      }
      resize()
      requestAnimationFrame(animate)
      selector.value = previews.length ? '0' : ''
      void show(0)
    } catch (error) {
      galleryStatus.textContent = `3D preview unavailable: ${error instanceof Error ? error.message : String(error)}`
    }
  } else {
    galleryStatus.textContent = 'No supplied models resolved for preview.'
  }
  const content = document.createElement('div')
  content.className = 'asset-debug-content'
  for (const group of groups) {
    const article = document.createElement('article')
    article.className = 'asset-debug-group'
    const title = document.createElement('h2')
    title.textContent = group.title
    const list = document.createElement('ul')
    for (const check of group.checks) {
      const row = document.createElement('li')
      row.className = check.ok ? 'ok' : 'bad'
      const label = document.createElement('strong')
      label.textContent = `${check.ok ? 'PASS' : 'FAIL'} · ${check.label}`
      const detail = document.createElement('span')
      detail.textContent = check.detail
      row.append(label, detail)
      list.append(row)
    }
    article.append(title, list)
    content.append(article)
  }
  page.append(header, gallery, content)
  host.append(page)
}
