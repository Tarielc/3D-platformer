import * as THREE from "three"
import { Quat, Vec3 } from "../config/tuning"



export type HullCollider = { name: string, points: Float32Array }
export type MeshCollider = { name: string, points: Float32Array, indices: Uint32Array }
export type Trigger = { name: string, kind: string, position: Vec3, quaternion: Quat, halfExtents: Vec3 }
export type Pickup = { name: string, kind: string, position: Vec3, object: THREE.Object3D }
export type Interactable = { name: string, position: Vec3, quaternion: Quat, halfExtents: Vec3, object: THREE.Object3D }

export type ParsedLevel = {
    spawn: Vec3,
    hulls: HullCollider[],
    meshes: MeshCollider[],
    triggers: Trigger[],
    pickups: Pickup[],
    bombs: Interactable[],
    springs: Interactable[]
}

const PICKUP_PREFIX = ["star_", "diamond_"]

// extract every vertex of a 3D (local coordinates converted into world coordinates)
function worldPoints(mesh: THREE.Mesh): Float32Array {
    const attr = mesh.geometry.getAttribute("position")
    const out = new Float32Array(attr.count * 3)
    const v = new THREE.Vector3()
    for (let i = 0; i < attr.count; i++) {
        v.fromBufferAttribute(attr, i).applyMatrix4(mesh.matrixWorld).toArray(out, i * 3)
    }
    return out
}

// For a given mesh calculate bounding box position, rotation, and dimensions
function worldBox(mesh: THREE.Mesh) {
    const geometry = mesh.geometry
    if(!geometry.boundingBox) geometry.computeBoundingBox()
    const box = geometry.boundingBox!
    const position = new THREE.Vector3()
    const quaternion = new THREE.Quaternion()
    const scale = new THREE.Vector3()
    mesh.matrixWorld.decompose(position, quaternion, scale)
    const size = box.getSize(new THREE.Vector3()).multiply(scale)
    const center = box.getCenter(new THREE.Vector3()).applyMatrix4(mesh.matrixWorld)
    return {
        position: center.toArray() as Vec3,
        quaternion: quaternion.toArray() as Quat,
        halfExtents: [Math.abs(size.x) / 2, Math.abs(size.y) / 2, Math.abs(size.z) / 2] as Vec3,
    }
}

// Sort object from level into corresponding arrays and turn on corresponding options
export function parseLevel(root: THREE.Object3D): ParsedLevel {
    root.updateWorldMatrix(true, true)

    const spawnObj = root.getObjectByName("spawn")
    if(!spawnObj) throw new Error(`Level "${root.name}" has no "spawn" object. Add one in Blender.`)

    const level: ParsedLevel = {
        spawn: spawnObj.getWorldPosition(new THREE.Vector3()).toArray() as Vec3,
        hulls: [], meshes: [], triggers: [], pickups: [], bombs: [], springs: [],
    }

    root.traverse((obj) => {
        if(obj.name === "spawn" || !(obj as THREE.Mesh).isMesh) return
        const name = obj.name
        const mesh = obj as THREE.Mesh

        if(name.startsWith("colmesh_")) {
            mesh.visible = false
            const indices = mesh.geometry.index
                ? Uint32Array.from(mesh.geometry.index.array)
                : Uint32Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => i)

            level.meshes.push({name, points: worldPoints(mesh), indices})
        }
        else if (name.startsWith("col_")){
            mesh.visible = false
            level.hulls.push({name, points: worldPoints(mesh)})
        }
        else if (name.startsWith("trig_")){
            mesh.visible = false
            const kind = name.slice("trig_".length).replace(/\d+$/, '')
            level.triggers.push({name, kind, ...worldBox(mesh)})
        }
        else if (PICKUP_PREFIX.some((p) => name.startsWith(p))) {
            mesh.castShadow = true
            level.pickups.push({
                name,
                kind: name.split('_')[0],
                position: mesh.getWorldPosition(new THREE.Vector3()).toArray() as Vec3,
                object: mesh,
            })
        }
        else if (name.startsWith("bomb_") || name.startsWith("spring_")) {
            mesh.castShadow = true
            const list = name.startsWith("bomb_") ? level.bombs : level.springs
            list.push({
                name,
                object: mesh,
                ...worldBox(mesh)
            })

        } else {
            mesh.castShadow = true
            mesh.receiveShadow = true
        }
    })

    return level
}