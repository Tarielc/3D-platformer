import { useMemo, useRef } from "react"
import { isPlayer, useSensorTypes } from "./LevelComponent"
import { Interactable } from "./parseLevel"
import { useFrame } from "@react-three/fiber"
import { events } from "../events"
import { SPRING } from "../config/tuning"
import { CuboidCollider } from "@react-three/rapier"

const SQUASH = 0.5
const WOBBLE_SPEED = 30
const WOBBLE_DAMPING = 8
const WOBBLE_DURATION = 0.8

export default function Spring({spring}:{spring:Interactable}) {
    const sensorTypes = useSensorTypes()
    const baseScale = useMemo(() => spring.object.scale.clone(), [spring])
    const sinceLaunch = useRef(WOBBLE_DURATION)

    useFrame((_, dt) => {
        sinceLaunch.current += dt
        const t = sinceLaunch.current
        const wobble = t < WOBBLE_DURATION ? Math.sin(t*WOBBLE_SPEED) * Math.exp(-t*WOBBLE_DAMPING) : 0
        spring.object.scale.set(baseScale.x, baseScale.y * (1-SQUASH*wobble), baseScale.z)
    })

    const launch = () => {
        sinceLaunch.current = 0
        events.emit("launch", {velocity: SPRING.launchVelocity})
    }

    return (
        <CuboidCollider
            sensor
            activeCollisionTypes={sensorTypes}
            args={spring.halfExtents}
            position={spring.position}
            quaternion={spring.quaternion}
            onIntersectionEnter={(e) => isPlayer(e) && launch()}
        />
    )
}