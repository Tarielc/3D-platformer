import * as THREE from "three"
import { Interactable } from "./parseLevel"
import { useSensorTypes, isPlayer } from "./LevelComponent"
import { useMemo, useRef } from "react"
import { BallCollider, useBeforePhysicsStep } from "@react-three/rapier"
import { BOMB, TUNING } from "../config/tuning"
import { events } from "../events"
import { useFrame } from "@react-three/fiber"

type Phase = "armed" | "fuse" | "exploded"

const PULSE_SCALE = 0.25
const PULSE_SPEED = 40 
const BLAST_DURATION = 0.35

export default function Bomb({bomb}:{bomb:Interactable}) {
    const sensorTypes = useSensorTypes()
    const phase = useRef<Phase>("armed")
    const timer = useRef(0)
    const blast = useRef<THREE.Mesh>(null)
    const baseScale = useMemo(() => bomb.object.scale.clone(), [bomb])
    useBeforePhysicsStep(() => {
        if(phase.current === "armed") return
        timer.current -= TUNING.timestep
        if(timer.current > 0) return

        if (phase.current === "fuse") {
            phase.current = "exploded"
            timer.current = BOMB.rearmTime
            events.emit("explosion", {position: bomb.position, radius: BOMB.blastRadius})
        } else {
            phase.current = "armed"
        }
    })

    const lightFuse = () => {
        if (phase.current !== "armed") return
        phase.current = "fuse"
        timer.current = BOMB.fuseTime
        events.emit("fuse", {position: bomb.position})
    }

    useFrame(() => {
        const o = bomb.object
        const p = phase.current
        o.visible = p !== "exploded"

        if(p === "fuse") {
            const burnt = BOMB.fuseTime - timer.current
            const pulse = Math.abs(Math.sin(burnt * burnt * PULSE_SPEED))
            o.scale.copy(baseScale).multiplyScalar(1 + PULSE_SCALE * pulse)
        } else {
            o.scale.copy(baseScale)
        }

        const b = blast.current
        if(!b) return
        const k = p === "exploded" ? (BOMB.rearmTime - timer.current) / BLAST_DURATION : 1
        b.visible = k < 1
        if (k < 1){
            b.scale.setScalar(BOMB.blastRadius * (0.3 + 0.7 * k))
            ;(b.material as THREE.MeshBasicMaterial).opacity = 1 - k
        }
    })

    return(
        <>
            <BallCollider
                sensor
                activeCollisionTypes={sensorTypes}
                args={[BOMB.triggerRadius]}
                position={bomb.position}
                onIntersectionEnter={(e) => isPlayer(e) && lightFuse()}
            />
            <mesh ref={blast} position={bomb.position} visible={false}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshBasicMaterial color="#ffaa33" transparent depthWrite={false} />
            </mesh>
        </>
    )
}
