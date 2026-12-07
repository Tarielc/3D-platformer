import * as THREE from "three"
import { CAMERA } from "../config/tuning"
import { RefObject, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"

const offset = new THREE.Vector3(...CAMERA.offset)
const goal = new THREE.Vector3

export default function FollowCamera({target}: {target:RefObject<THREE.Object3D | null>}){
    const camera = useThree((s) => s.camera)
    const focus = useRef<THREE.Vector3 | null>(null)

    useFrame((_, dt) => {
        if(!target.current) return
        target.current.getWorldPosition(goal)

        goal.y += CAMERA.lookHeight

        if(!focus.current) focus.current = goal.clone()
        else focus.current.lerp(goal, 1 - Math.exp(-CAMERA.follow * dt))
        
        camera.position.copy(focus.current).add(offset)
        camera.lookAt(focus.current)
    })

    return null
}