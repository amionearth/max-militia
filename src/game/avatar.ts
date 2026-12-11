import * as THREE from 'three'
import { optionOf, type Cosmetics } from '../shared/cosmetics'
import type { AssetLibrary } from './assets/library'

const BASE_BODY_URL = 'assets/models/base_body.glb'
const COSTUME_PARTS_URL = 'assets/models/costume_parts.glb'

export type AvatarPose = {
  speed: number
  grounded: boolean
  thrust: number
  pitch: number
  weaponId: string
  emote?: boolean
}
export type CostumeManifest = {
  pivots: string[]
  slots: Record<string, string[]>
  defaultLoadout: Record<string, unknown>
  skinTones: string[]
  items: Record<string, unknown> | Array<unknown>
  outfits: Record<string, { file: string; nodeInAllCostumes: string }>
}
export type WeaponManifest = {
  items: Array<{ id: string; file: string; twoHanded?: boolean; dualWield?: boolean; muzzle?: number[] }>
}
export const TEAM_COLORS = [0xbd5647, 0x587b8a] as const

type GunRec = { group: THREE.Group; muzzle: THREE.Object3D; flash: THREE.Mesh; twoHand: boolean }
type LabelSpec = { text: string; color: string; through: boolean }

function setMaterialTint(model: THREE.Object3D, teamColor: number, skinColor: string): void {
  const copies = new Map<THREE.Material, THREE.Material>()
  model.traverse(object => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const tint = (material: THREE.Material): THREE.Material => {
      let copy = copies.get(material)
      if (!copy) { copy = material.clone(); copies.set(material, copy) }
      const standard = copy as THREE.MeshStandardMaterial
      if ('color' in standard && standard.color?.isColor) {
        const name = standard.name.toLowerCase()
        if (name === 'skin') standard.color.set(skinColor)
        else if (name === 'primary') standard.color.setHex(teamColor)
        else if (name === 'secondary') standard.color.set('#526446')
      }
      return copy
    }
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(tint) : tint(mesh.material)
  })
}

function itemId(manifest: CostumeManifest, slot: string, value: string): string {
  const options = manifest.slots[slot] ?? []
  return options.includes(value) ? value : String(manifest.defaultLoadout[slot] ?? options[0] ?? 'none')
}

export class Avatar {
  readonly root = new THREE.Group()
  private model = new THREE.Group()
  private body: THREE.Group | null = null
  private pivots = new Map<string, THREE.Object3D>()
  private partMap = new Map<string, THREE.Object3D>()
  private guns = new Map<string, GunRec>()
  private flames: THREE.Mesh[] = []
  private flashLeft = 0
  private activeMuzzle: THREE.Object3D | null = null
  private shield: THREE.Mesh | null = null
  private label: THREE.Sprite | null = null
  private labelSpec: LabelSpec | null = null
  private teamColor: number
  private phase = 0
  private legPose = 0
  private lean = 0
  private weaponId = 'uzi'
  private emoteT = 0
  private emoteBlend = 0
  private emoteMode = 'none'

  constructor(
    private readonly assets: AssetLibrary,
    private readonly costumeManifest: CostumeManifest,
    private readonly weaponManifest: WeaponManifest,
    private cosmetics: Cosmetics,
    teamColor: number = TEAM_COLORS[0],
  ) {
    this.teamColor = teamColor
    this.build()
  }

  setTeamColor(color: number): void {
    if (color === this.teamColor) return
    this.teamColor = color
    this.build()
  }

  setCosmetics(cosmetics: Cosmetics): void {
    if (JSON.stringify(cosmetics) === JSON.stringify(this.cosmetics)) return
    this.cosmetics = cosmetics
    this.build()
  }

  playEmote(): void {
    if (this.cosmetics.emote === 'none') return
    this.emoteMode = this.cosmetics.emote
    this.emoteT = 2
  }

  private build(): void {
    const labelSpec = this.labelSpec
    this.root.clear()
    this.model = new THREE.Group()
    this.model.name = 'v2_avatar_model'
    this.body = this.assets.cloneLoaded(BASE_BODY_URL)
    const parts = this.assets.loaded(COSTUME_PARTS_URL)?.scene.getObjectByName('MAX_MILITIA_costume_parts')
    if (!parts) throw new Error('The supplied costume_parts.glb root MAX_MILITIA_costume_parts is missing')
    this.partMap.clear()
    for (const part of parts.children) {
      const { slot, item } = part.userData as { slot?: string; item?: string }
      if (slot && item) this.partMap.set(`${slot}:${item}`, part)
    }
    this.pivots.clear()
    this.body.traverse(object => {
      if (this.costumeManifest.pivots.includes(object.name)) this.pivots.set(object.name, object)
    })
    const missing = this.costumeManifest.pivots.filter(name => !this.pivots.has(name))
    if (missing.length) throw new Error(`Supplied base_body.glb is missing pivots: ${missing.join(', ')}`)

    this.model.add(this.body)
    this.applyCostume()
    const tone = optionOf('skin', this.cosmetics.skin).color ?? this.costumeManifest.skinTones[0] ?? '#d9cbc0'
    setMaterialTint(this.model, this.teamColor, tone)
    this.root.add(this.model)
    this.guns.clear()
    this.flames = []
    this.activeMuzzle = null
    this.buildJetFlames()
    this.shield = new THREE.Mesh(
      new THREE.SphereGeometry(0.96, 14, 10),
      new THREE.MeshBasicMaterial({ color: 0xd8c58d, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false }),
    )
    this.shield.position.y = 0.9
    this.shield.visible = false
    this.root.add(this.shield)
    this.weaponId = ''
    this.selectWeapon('uzi')
    if (labelSpec) this.setLabel(labelSpec.text, labelSpec.color, labelSpec.through)
  }

  private applyCostume(): void {
    const map = this.partMap
    const has = (slot: string, id: string) => map.has(`${slot}:${id}`)
    const c = this.cosmetics
    const headMap: Record<string, string> = { none: 'none', cap: 'cap', helmet: 'army_helmet', bandana: 'bandana', goggles: 'none' }
    const faceMap: Record<string, string> = { none: 'none', skull_mask: 'skull_mask', gas_mask: 'gas_mask', visor: 'none' }
    const bodyMap: Record<string, string> = { tee: 'tee', camo_vest: 'bandolier_cross', hoodie: 'hoodie', armor_plate: 'armor_chest' }
    const bottomsMap: Record<string, string> = { cargo: 'camo_pants', shorts: 'shorts_cargo', armored: 'armored_pants' }
    const bootsMap: Record<string, string> = { standard: 'combat', neon: 'military', gold: 'gold' }
    const choices: Array<[string, string]> = [
      ['eyes', itemId(this.costumeManifest, 'eyes', 'slit')],
      ['face', faceMap[c.face] ?? 'none'],
      ['head', headMap[c.head] ?? 'none'],
      ['body', bodyMap[c.torso] ?? 'tee'],
      ['bottoms', bottomsMap[c.legs] ?? 'camo_pants'],
      ['boots', bootsMap[c.boots] ?? 'combat'],
      ['gloves', itemId(this.costumeManifest, 'gloves', 'fingerless')],
    ]
    for (const [slot, raw] of choices) {
      const candidate = has(slot, raw) ? raw : String(this.costumeManifest.defaultLoadout[slot] ?? '')
      if (candidate && has(slot, candidate)) this.equipPart(slot, candidate)
    }
    if (c.head === 'goggles' && has('accessories', 'goggles_forehead')) this.equipPart('accessories', 'goggles_forehead')
    const skinIndex = Math.max(0, Number.parseInt(c.skin.replace(/^tone/, ''), 10) - 1)
    const tone = this.costumeManifest.skinTones[Number.isFinite(skinIndex) ? skinIndex : 0]
    if (tone) setMaterialTint(this.model, this.teamColor, tone)
  }

  private equipPart(slot: string, item: string): void {
    if (!this.body) return
    const dataSlot = slot === 'accessories' ? 'acc' : slot
    const removals: THREE.Object3D[] = []
    this.body.traverse(object => {
      const mesh = object as THREE.Mesh
      if (mesh.isMesh && mesh.userData.slot === dataSlot && (slot !== 'accessories' || mesh.userData.item === item)) removals.push(mesh)
    })
    for (const mesh of removals) mesh.parent?.remove(mesh)
    const part = this.partMap.get(`${dataSlot}:${item}`)
    if (!part) return
    for (const attachment of part.children) {
      const pivotName = attachment.userData.pivot as string | undefined
      const pivot = pivotName ? this.pivots.get(pivotName) : undefined
      if (!pivot) continue
      for (const sourceMesh of attachment.children) pivot.add(sourceMesh.clone(true))
    }
  }

  private buildJetFlames(): void {
    const jetpack = this.pivots.get('jetpack')
    if (!jetpack) return
    const color = optionOf('jetpack_flame', this.cosmetics.jetpack_flame)
    for (const side of [-1, 1]) {
      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(0.045, 0.38, 7, 1, true),
        new THREE.MeshBasicMaterial({ color: color.color ?? '#d77d32', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      )
      outer.rotation.x = Math.PI
      outer.position.set(side * 0.09, -0.25, 0)
      outer.visible = false
      jetpack.add(outer)
      this.flames.push(outer)
    }
  }

  private buildGun(id: string): GunRec {
    const manifest = this.weaponManifest.items.find(item => item.id === id)
    if (!manifest) throw new Error(`No supplied weapon manifest entry for ${id}`)
    const group = this.assets.cloneLoaded(`assets/models/weapons/${id}.glb`)
    group.name = `v2_weapon_${id}`
    let muzzle: THREE.Object3D | undefined
    group.traverse(object => {
      const mesh = object as THREE.Mesh
      if (mesh.isMesh) mesh.castShadow = true
      if (!muzzle && object.userData.marker === 'muzzle') muzzle = object
    })
    if (!muzzle) {
      muzzle = new THREE.Object3D()
      muzzle.name = 'muzzle_from_manifest'
      muzzle.userData.marker = 'muzzle'
      const point = manifest.muzzle ?? [0, 0, 0]
      muzzle.position.set(point[0] ?? 0, point[1] ?? 0, point[2] ?? 0)
      group.add(muzzle)
    }
    const flash = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.18, 7),
      new THREE.MeshBasicMaterial({ color: '#ffc46b', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    )
    flash.rotation.x = Math.PI / 2
    flash.position.z = 0.1
    flash.visible = false
    muzzle.add(flash)
    const mount = this.pivots.get('mount_rightHand')
    if (!mount) throw new Error('The supplied avatar has no mount_rightHand pivot')
    mount.add(group)
    group.visible = false
    return { group, muzzle, flash, twoHand: manifest.twoHanded ?? false }
  }

  selectWeapon(id: string): void {
    const selectedId = this.weaponManifest.items.some(item => item.id === id) ? id : 'uzi'
    let gun = this.guns.get(selectedId)
    if (!gun) { gun = this.buildGun(selectedId); this.guns.set(selectedId, gun) }
    for (const rec of this.guns.values()) rec.group.visible = rec === gun
    this.weaponId = selectedId
    this.activeMuzzle = gun.muzzle
  }

  muzzleWorld(out: THREE.Vector3): THREE.Vector3 {
    this.root.updateMatrixWorld(true)
    return (this.activeMuzzle ?? this.root).getWorldPosition(out)
  }

  nozzleWorld(index: 0 | 1, out: THREE.Vector3): THREE.Vector3 {
    this.root.updateMatrixWorld(true)
    const jetpack = this.pivots.get('jetpack')
    if (!jetpack) return out.set(0, 0.7, 0).applyMatrix4(this.model.matrixWorld)
    return out.copy(jetpack.localToWorld(new THREE.Vector3(index === 0 ? -0.09 : 0.09, -0.25, 0)))
  }

  get flameColors(): { main: string; core: string } {
    const flame = optionOf('jetpack_flame', this.cosmetics.jetpack_flame)
    return { main: flame.color ?? '#d77d32', core: flame.core ?? '#f3d18a' }
  }

  showMuzzleFlash(): void {
    const gun = this.guns.get(this.weaponId)
    if (!gun) return
    this.flashLeft = 0.05
    gun.flash.visible = true
    gun.flash.rotation.y = Math.random() * Math.PI
  }

  setVisible(visible: boolean): void { this.root.visible = visible }
  setShield(on: boolean): void { if (this.shield) this.shield.visible = on }

  setLabel(text: string, color: string, throughWalls: boolean): void {
    if (this.label) {
      this.root.remove(this.label)
      ;(this.label.material as THREE.SpriteMaterial).map?.dispose()
      this.label.material.dispose()
    }
    this.labelSpec = { text, color, through: throughWalls }
    const canvas = document.createElement('canvas')
    canvas.width = 256; canvas.height = 64
    const context = canvas.getContext('2d')!
    context.font = 'bold 30px system-ui, sans-serif'
    context.textAlign = 'center'; context.textBaseline = 'middle'
    context.lineWidth = 6; context.strokeStyle = 'rgba(38,39,30,0.9)'
    context.strokeText(text, 128, 32)
    context.fillStyle = color; context.fillText(text, 128, 32)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: !throughWalls, depthWrite: false }))
    sprite.scale.set(1.9, 0.48, 1)
    sprite.position.y = 2.05
    sprite.renderOrder = 20
    this.label = sprite
    this.root.add(sprite)
  }

  animate(dt: number, time: number, pose: AvatarPose): void {
    const gun = this.guns.get(this.weaponId)
    if (pose.weaponId !== this.weaponId) this.selectWeapon(pose.weaponId)
    if (this.flashLeft > 0) {
      this.flashLeft -= dt
      if (this.flashLeft <= 0 && gun) gun.flash.visible = false
    }
    if (pose.emote && this.emoteT <= 0) this.playEmote()
    this.emoteT = Math.max(0, this.emoteT - dt)
    this.emoteBlend += ((this.emoteT > 0 ? 1 : 0) - this.emoteBlend) * Math.min(1, dt * 10)

    const moving = pose.grounded && pose.speed > 0.05
    this.phase += dt * (7 + pose.speed * 7) * (moving ? 1 : 0)
    const swing = Math.sin(this.phase) * 0.85 * pose.speed
    const bob = pose.grounded ? (moving ? Math.abs(Math.sin(this.phase)) * 0.045 : Math.sin(time * 2) * 0.012) : Math.sin(time * 3.2) * 0.03
    const hover = pose.grounded ? 0 : 1
    this.legPose += (hover - this.legPose) * Math.min(1, dt * 10)
    const rightHip = this.pivots.get('hip_R')
    const leftHip = this.pivots.get('hip_L')
    if (rightHip) rightHip.rotation.x = swing * (1 - this.legPose) + this.legPose * (0.26 + pose.thrust * 0.18)
    if (leftHip) leftHip.rotation.x = -swing * (1 - this.legPose) + this.legPose * (-0.1 + pose.thrust * 0.12)
    const kneeR = this.pivots.get('knee_R')
    const kneeL = this.pivots.get('knee_L')
    if (kneeR) kneeR.rotation.x = Math.max(0, -swing) * 0.55
    if (kneeL) kneeL.rotation.x = Math.max(0, swing) * 0.55

    const twoHand = this.guns.get(this.weaponId)?.twoHand ?? false
    const aim = this.pivots.get('aim')
    if (aim) aim.rotation.x = -pose.pitch
    const armR = this.pivots.get('upperArm_R')
    const armL = this.pivots.get('upperArm_L')
    const foreR = this.pivots.get('forearm_R')
    const foreL = this.pivots.get('forearm_L')
    if (armR) { armR.rotation.x = -1.18 - pose.pitch; armR.rotation.z = 0.06 }
    if (foreR) foreR.rotation.x = 0.45
    if (armL) {
      armL.rotation.x = twoHand ? -1.03 - pose.pitch : (moving ? -swing * 0.85 : 0.05)
      armL.rotation.z = twoHand ? -0.2 : 0
    }
    if (foreL) foreL.rotation.x = twoHand ? 0.32 : 0
    if (this.emoteBlend > 0.02 && armL) {
      if (this.emoteMode === 'wave') { armL.rotation.x = THREE.MathUtils.lerp(armL.rotation.x, Math.PI * 0.7 + Math.sin(time * 12) * 0.2, this.emoteBlend); armL.rotation.z = -0.25 }
      else if (this.emoteMode === 'salute') { armL.rotation.x = THREE.MathUtils.lerp(armL.rotation.x, Math.PI * 0.55, this.emoteBlend); armL.rotation.z = -0.6 }
    }
    this.lean += (-(pose.speed * 0.14 + pose.thrust * 0.08 * (pose.grounded ? 0 : 1)) - this.lean) * Math.min(1, dt * 8)
    this.model.rotation.x = this.lean
    this.model.position.y = bob

    for (const flame of this.flames) {
      flame.visible = pose.thrust > 0.03
      if (flame.visible) flame.scale.set(0.85 + pose.thrust * 0.3, 0.4 + pose.thrust * 0.9, 0.85 + pose.thrust * 0.3)
    }
    if (this.shield?.visible) this.shield.scale.setScalar(1 + Math.sin(time * 8) * 0.03)
  }
}
