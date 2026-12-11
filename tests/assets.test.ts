import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DEFAULT_COSMETICS } from '../src/shared/cosmetics'
import { Avatar, type CostumeManifest, type WeaponManifest } from '../src/game/avatar'
import type { AssetLibrary } from '../src/game/assets/library'
import { readGlbJson, recoverNodeExtras } from '../src/game/assets/library'

const v2Root = resolve(process.cwd(), '3D Assets', 'MAX_MILITIA_GAME_ASSETS_V2', '3D Assets')

async function loadSuppliedGlb(path: string): Promise<GLTF> {
  const bytes = readFileSync(path)
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  const document = readGlbJson(buffer)
  const gltf = await new GLTFLoader().parseAsync(buffer, '')
  recoverNodeExtras(gltf, document)
  return gltf
}

describe('AssetLibrary and V2 avatar integration', () => {
  it('skips parser association records without a glTF node in the supplied Outpost GLB', async () => {
    const sourcePath = resolve(process.cwd(), '3D Assets', 'MAX_MILITIA_MAP_OUTPOST', 'model', 'outpost_map.glb')
    const bytes = readFileSync(sourcePath)
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    const document = readGlbJson(buffer)
    const gltf = await new GLTFLoader().parseAsync(buffer, '')

    expect(() => recoverNodeExtras(gltf, document)).not.toThrow()
    const recovered = recoverNodeExtras(gltf, document)
    expect(recovered.nodesVisited).toBeGreaterThan(0)
  })

  it('assembles the default Avatar from the supplied body and costume GLBs without mutating during traversal', async () => {
    const base = await loadSuppliedGlb(resolve(v2Root, 'base_body.glb'))
    const parts = await loadSuppliedGlb(resolve(v2Root, 'costume_parts.glb'))
    const uzi = await loadSuppliedGlb(resolve(v2Root, 'weapons', 'uzi.glb'))
    const loaded = new Map<string, GLTF>([
      ['assets/models/base_body.glb', base],
      ['assets/models/costume_parts.glb', parts],
      ['assets/models/weapons/uzi.glb', uzi],
    ])
    const assets = {
      loaded: (url: string) => loaded.get(url),
      cloneLoaded: (url: string) => {
        const gltf = loaded.get(url)
        if (!gltf) throw new Error(`Test asset ${url} was not loaded`)
        return gltf.scene.clone(true)
      },
    } as unknown as AssetLibrary
    const costume = JSON.parse(readFileSync(resolve(v2Root, 'costume_manifest.json'), 'utf8')) as CostumeManifest
    const weapons = JSON.parse(readFileSync(resolve(v2Root, 'weapons_manifest.json'), 'utf8')) as WeaponManifest

    const avatar = new Avatar(assets, costume, weapons, DEFAULT_COSMETICS)
    let meshCount = 0
    avatar.root.traverse(object => { if ((object as { isMesh?: boolean }).isMesh) meshCount++ })
    expect(meshCount).toBeGreaterThan(20)
  })
})
