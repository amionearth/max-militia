import * as THREE from 'three'
import { ARENA, buildWorld, type Bounds } from '../shared/arenaData'
import type { CollisionWorld } from '../shared/collision'
import { AssetLibrary } from './assets/library'

const OUTPOST_URL = 'assets/models/outpost_map.glb'

/** The rendered Outpost comes from the supplied GLB; gameplay solids come from its supplied AABB data. */
export class Arena {
  readonly scene = new THREE.Scene()
  readonly world: CollisionWorld = buildWorld()
  readonly bounds: Bounds = ARENA.bounds
  readonly sun: THREE.DirectionalLight
  readonly name = ARENA.name
  readonly mapRoot: THREE.Group

  constructor(shadowMapSize: number, assets: AssetLibrary) {
    this.scene.background = new THREE.Color(ARENA.colors.sky ?? '#aeb9a1')
    this.scene.fog = new THREE.Fog(ARENA.colors.sky ?? '#aeb9a1', 145, 250)

    this.mapRoot = assets.cloneLoaded(OUTPOST_URL)
    this.mapRoot.name = 'supplied_outpost_map'
    this.mapRoot.traverse(object => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      // Preserve supplied transforms/materials. Only enable the runtime shadow flags needed by the renderer.
      mesh.castShadow = /^(land_|structure_)/.test(object.name)
      mesh.receiveShadow = /^(land_|structure_)/.test(object.name)
      if (/^(pond_upper|pool_low)$/.test(object.name)) {
        mesh.castShadow = false
        mesh.receiveShadow = false
      }
    })
    this.scene.add(this.mapRoot)

    this.scene.add(new THREE.HemisphereLight(0xf2e8cf, 0x53604a, 1.35))
    this.sun = new THREE.DirectionalLight(0xffe3b5, 2.2)
    this.sun.position.set(-42, 76, -35)
    this.sun.target.position.set(0, 6, 0)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(shadowMapSize, shadowMapSize)
    const camera = this.sun.shadow.camera
    const halfWidth = ARENA.shadow.halfWidth
    const halfHeight = ARENA.shadow.halfHeight
    camera.left = -halfWidth
    camera.right = halfWidth
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.near = 5
    camera.far = ARENA.shadow.far
    this.sun.shadow.bias = -0.0006
    this.sun.shadow.normalBias = 0.035
    this.scene.add(this.sun, this.sun.target)
  }

  update(_time: number): void {}
}
