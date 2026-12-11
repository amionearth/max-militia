// Usage: node tools/inspect_glb.mjs "<path to .glb>" [depth]   (needs: npm i three)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs';
const file = process.argv[2], maxDepth = +(process.argv[3] || 2);
const b = fs.readFileSync(file); const gltf = await new Promise((res, rej) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', res, rej));
let meshes = 0, tris = 0; const mats = new Set(); gltf.scene.traverse((o) => { if (o.isMesh) { meshes++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; mats.add(o.material); } });
const box = new THREE.Box3().setFromObject(gltf.scene), s = box.getSize(new THREE.Vector3());
console.log(`${file}\n  meshes ${meshes}  triangles ${Math.round(tris)}  materials ${mats.size}  size ${s.x.toFixed(2)} x ${s.y.toFixed(2)} x ${s.z.toFixed(2)} m`);
const walk = (o, d) => { if (d > maxDepth) return; console.log('  '.repeat(d + 1) + (o.name || '<unnamed>') + (o.isMesh ? ' [mesh]' : '') + (Object.keys(o.userData || {}).length ? ' ' + JSON.stringify(o.userData) : '')); o.children.slice(0, 40).forEach((c) => walk(c, d + 1)); };
walk(gltf.scene, 0);
