import * as THREE from 'three'
import type { DummySpec } from '../shared/arenaData'
import type { AssetLibrary } from './assets/library'

const BASE_BODY_URL = 'assets/models/base_body.glb'

type FlashMaterial = { material: THREE.MeshStandardMaterial; original: THREE.Color }

/** Practice target view using the supplied V2 soldier body; health and respawn state remain simulation-owned. */
export class DummyView {
  readonly root = new THREE.Group()
  private readonly pivot = new THREE.Group()
  private readonly body = new THREE.Group()
  private readonly bodyMaterials: FlashMaterial[] = []
  private readonly barRoot = new THREE.Group()
  private readonly barFill: THREE.Mesh
  private hp: number
  private alive = true
  private flash = 0
  private fall = 0
  private pop = 1

  constructor(readonly spec: DummySpec, assets: AssetLibrary) {
    this.hp = spec.hp
    this.body = assets.cloneLoaded(BASE_BODY_URL)
    this.body.name = 'v2_practice_dummy_body'
    this.body.traverse(object => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      const tinted = (source: THREE.Material): THREE.Material => {
        const material = source.clone()
        if ((material as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
          const standard = material as THREE.MeshStandardMaterial
          this.bodyMaterials.push({ material: standard, original: standard.emissive.clone() })
        }
        return material
      }
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(tinted) : tinted(mesh.material)
    })

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.025, 6, 16),
      new THREE.MeshBasicMaterial({ color: '#bd5647' }),
    )
    ring.name = 'practice_target_ring'
    ring.position.set(0, 1.45, 0)
    ring.rotation.x = Math.PI / 2
    this.pivot.add(this.body, ring)

    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.12), new THREE.MeshBasicMaterial({ color: '#302c24', transparent: true, opacity: 0.86, depthTest: false }))
    this.barFill = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.08), new THREE.MeshBasicMaterial({ color: '#85a66a', depthTest: false }))
    this.barFill.position.z = 0.001
    back.renderOrder = this.barFill.renderOrder = 10
    this.barRoot.add(back, this.barFill)
    this.barRoot.position.y = 1.9
    this.root.add(this.pivot, this.barRoot)
    this.root.position.set(spec.x, spec.y, spec.z)
    this.root.rotation.y = spec.yaw
  }

  /** Mirror the simulation's state. */
  sync(hp: number, alive: boolean): void {
    if (hp < this.hp && alive) this.flash = 0.09
    if (!this.alive && alive) { this.pop = 0; this.fall = 0; this.pivot.rotation.x = 0; this.pivot.position.y = 0; this.pivot.visible = true }
    if (this.alive && !alive) this.flash = 0.12
    this.hp = hp
    this.alive = alive
  }

  update(dt: number, camera: THREE.Camera): void {
    if (!this.alive) {
      this.fall = Math.min(1, this.fall + dt * 3.2)
      this.pivot.rotation.x = this.fall * (Math.PI / 2)
      this.pivot.position.y = -this.fall * 0.35
    } else if (this.pop < 1) {
      this.pop = Math.min(1, this.pop + dt * 4)
      this.pivot.rotation.x = 0
      this.pivot.position.y = 0
      this.pivot.scale.setScalar(0.45 + 0.55 * this.pop)
    } else {
      this.pivot.rotation.x = 0
      this.pivot.position.y = 0
      this.pivot.scale.setScalar(1)
    }

    this.flash = Math.max(0, this.flash - dt)
    for (const entry of this.bodyMaterials) entry.material.emissive.copy(entry.original).addScalar(this.flash > 0 ? 0.45 : 0)
    const fraction = this.hp / this.spec.hp
    this.barFill.scale.x = Math.max(0.001, fraction)
    this.barFill.position.x = -(1 - fraction) * 0.53
    ;(this.barFill.material as THREE.MeshBasicMaterial).color.set(fraction > 0.5 ? '#85a66a' : fraction > 0.25 ? '#d5a34e' : '#bd5647')
    this.barRoot.visible = this.alive
    this.barRoot.quaternion.copy(camera.quaternion)
    this.barRoot.quaternion.premultiply(this.root.quaternion.clone().invert())
  }
}
