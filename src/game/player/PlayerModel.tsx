import { RefObject, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { PlayerMotion } from "./Player"
import { useAnimations, useGLTF } from "@react-three/drei"
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js"
import { TUNING } from "../config/tuning"
import { useFrame } from "@react-three/fiber"

const FADE = 0.15

const UP = new THREE.Vector3(0, 1, 0)
const facing = new THREE.Quaternion()

type Clip = "Idle_A" | "Running_A" | "Jump_Idle"

export default function PlayerModel({path, motion}:{path:string, motion:RefObject<PlayerMotion>}) {
    const {scene, animations} = useGLTF(path)

    // SkeletonUtils.clone(), not scene.clone(): a plain clone leaves the skinnes meshes
    // bound to the original bones, so the cached model would animate instead
    const model = useMemo(() => {
        const m = clone(scene)
        m.traverse((o) => {o.castShadow = true})
        return m
    }, [scene])

    const group = useRef<THREE.Group>(null)
    const { actions } = useAnimations(animations, group)
    const currentAnimation = useRef<Clip | null>(null)

    useFrame((_, dt) => {
        const g = group.current
        const m = motion.current
        if(!g) return

        const speed = Math.hypot(m.velocity.x, m.velocity.z)
        if(speed > 0.1){
            facing.setFromAxisAngle(UP, Math.atan2(m.velocity.x, m.velocity.z))
            g.quaternion.slerp(facing, 1 - Math.exp(-TUNING.turnSpeed * dt))
        }

        const airborne = !m.grounded && (m.velocity.y > 0 || m.airTime > TUNING.coyoteTime)
        const next: Clip = airborne ? "Jump_Idle" : speed > 0.5 ? "Running_A" : "Idle_A"

        if(next !== currentAnimation.current) {
            if(currentAnimation.current) actions[currentAnimation.current]?.fadeOut(FADE)
            actions[next]?.reset().fadeIn(FADE).play()
            currentAnimation.current = next
        }
    })

    return (
        <group ref={group}>
            <primitive object={model} />
        </group>
    )
}