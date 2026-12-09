import * as THREE from "three"
import { PLAYER, TUNING } from "../config/tuning"
import type { Vec3 } from "../config/tuning"
import { CapsuleCollider, RapierCollider, RapierRigidBody, RigidBody, useBeforePhysicsStep, useRapier } from "@react-three/rapier"
import { Suspense, useEffect, useRef } from "react"
import type { KinematicCharacterController } from "@dimforge/rapier3d-compat"
import { useThree } from "@react-three/fiber"
import { useKeyboardControls } from "@react-three/drei"
import { Controls } from "../config/controls"
import { useGameStore } from "../store/gameStore"
import PlayerModel from "./PlayerModel"
import FollowCamera from "./FollowCamera"
import { SKINS, useSettingsStore } from "../store/settingsStore"
import { xor } from "three/tsl"
import { events } from "../events"
import { touchInput } from "../input/touchInput"

export type PlayerMotion = { velocity: THREE.Vector3, grounded: boolean, airTime: number }

const FOOT_TO_CENTER = PLAYER.halfHeight + PLAYER.radius
const toCenter = ([x, y, z]: Vec3) => ({ x, y: y + FOOT_TO_CENTER, z})

// Module-level so it keeps the same identity across renders. A new object would make
// <RigidBody> re-apply its props, which copies the mesh's last drawn position back onto
// the body and undoes any teleport made since (e.g. "Back to checkpoint" while paused).
const USER_DATA = { type: "player" }

const UP = new THREE.Vector3(0, 1, 0)
const camForward = new THREE.Vector3()
const camRight = new THREE.Vector3()
const wish = new THREE.Vector3()
const delta = new THREE.Vector3()

export default function Player({spawn}:{spawn:Vec3}) {
    const skin = useSettingsStore((s) => s.skin)
    const body = useRef<RapierRigidBody>(null)
    const collider = useRef<RapierCollider>(null)
    const anchor = useRef<THREE.Group>(null)
    const controller = useRef<KinematicCharacterController | null>(null)
    const motion = useRef<PlayerMotion>({velocity: new THREE.Vector3, grounded: false, airTime: 0})
    const jump = useRef({coyote: 0, buffer: 0, held: false, launched: false})
    const pendingLaunch = useRef<number|null>(null)

    const {world, rapier} = useRapier()
    const camera = useThree((s) => s.camera)
    const [, getKeys] = useKeyboardControls<Controls>()

    useEffect(() => {
        const kcc = world.createCharacterController(PLAYER.skin)
        kcc.setUp({x:0, y: 1, z: 0})
        kcc.setMaxSlopeClimbAngle(THREE.MathUtils.degToRad(PLAYER.maxSlope))
        kcc.setMinSlopeSlideAngle(THREE.MathUtils.degToRad(PLAYER.maxSlope))
        kcc.enableAutostep(PLAYER.stepHeight, PLAYER.radius, false)
        kcc.enableSnapToGround(PLAYER.snapDistance)
        kcc.setApplyImpulsesToDynamicBodies(true)
        controller.current = kcc
        return () => {
            controller.current = null
            world.removeCharacterController(kcc)
        }
    }, [world])

    useEffect(() => {
        return useGameStore.subscribe((s, prev) => {
            if(s.respawns === prev.respawns || !body.current) return
            const p = toCenter(s.checkpoint ?? spawn)
            body.current.setTranslation(p, true)
            body.current.setNextKinematicTranslation(p)
            motion.current.velocity.set(0, 0, 0)
            pendingLaunch.current = null
        })
    }, [spawn])

    useEffect(() => {
        const offLaunch = events.on("launch", ({velocity}) => {
            pendingLaunch.current = velocity
        })
        const offExplosion = events.on("explosion", ({position: [x, y, z], radius}) => {
            const p = body.current?.translation()
            if (p && Math.hypot(p.x - x, p.y - y, p.z - z) < radius + PLAYER.radius)
                useGameStore.getState().die()
        })
        return () => {offLaunch(); offExplosion()}
    }, [])

    useBeforePhysicsStep(() => {
        const rb = body.current
        const col = collider.current
        const kcc = controller.current
        if(!rb || !col || !kcc) return

        const dt = TUNING.timestep
        const keys = getKeys()
        const m = motion.current
        const j = jump.current

        // Input becomes direction on the ground plane, relative to the camera
        camera.getWorldDirection(camForward).setY(0).normalize()
        camRight.crossVectors(camForward, UP)
        const forward = Number(keys.forward) - Number(keys.back) + touchInput.y
        const right = Number(keys.right) - Number(keys.left) + touchInput.x
        wish.set(0, 0, 0)
            .addScaledVector(camForward, forward)
            .addScaledVector(camRight, right)
            
        if(wish.lengthSq() > 1) wish.normalize()

        // horizontal speed eases toward the target speed
        const accel = m.grounded ? TUNING.groundAccel : TUNING.airAccel
        m.velocity.x = THREE.MathUtils.damp(m.velocity.x, wish.x * TUNING.moveSpeed, accel, dt)
        m.velocity.z = THREE.MathUtils.damp(m.velocity.z, wish.z * TUNING.moveSpeed, accel, dt)

        // jump with feel variables
        const jumpHeld = keys.jump || touchInput.jump
        const jumpJustPressed = jumpHeld && !j.held
        const jumpJustReleased = !jumpHeld && j.held
        j.held = jumpHeld
        j.coyote = m.grounded ? TUNING.coyoteTime : j.coyote - dt
        j.buffer = jumpJustPressed ? TUNING.jumpBuffer : j.buffer - dt

        if(m.grounded) j.launched = false
        if(m.grounded && m.velocity.y < 0) m.velocity.y = 0
        if(j.buffer > 0 && j.coyote > 0) {
            m.velocity.y = TUNING.jumpVelocity
            j.buffer = 0
            j.coyote = 0
            events.emit("jump", {})
        }
        if(pendingLaunch.current !== null){
            m.velocity.y = pendingLaunch.current
            pendingLaunch.current = null
            j.coyote = 0
            j.buffer = 0
            j.launched = true
        }
        if (jumpJustReleased && m.velocity.y > 0 && !j.launched) m.velocity.y *= TUNING.jumpCut
        m.velocity.y += TUNING.gravity * dt

        // controller slides the capsule along walls, slopes and stairs
        delta.copy(m.velocity).multiplyScalar(dt)
        kcc.computeColliderMovement(col, delta, rapier.QueryFilterFlags.EXCLUDE_SENSORS)
        const move = kcc.computedMovement()
        m.grounded = kcc.computedGrounded()
        if (m.grounded && m.airTime > 0.15) events.emit("land", {speed:-m.velocity.y})
        m.airTime = m.grounded ? 0 : m.airTime + dt
        if(m.velocity.y > 0 && move.y < delta.y * 0.5) m.velocity.y = 0

        const p = rb.translation()
        rb.setNextKinematicTranslation({x:p.x + move.x, y: p.y + move.y, z: p.z + move.z})
        if(p.y < TUNING.killY) useGameStore.getState().die()
    })


    return (
        <>
            <RigidBody
                ref={body}
                type="kinematicPosition"
                colliders={false}
                position={[spawn[0], spawn[1] + FOOT_TO_CENTER, spawn[2]]}
                userData={USER_DATA}
            >
                <CapsuleCollider ref={collider} args={[PLAYER.halfHeight, PLAYER.radius]} />
                <group ref={anchor} position={[0, -FOOT_TO_CENTER, 0]}>
                    <Suspense fallback={null}>
                        <PlayerModel key={skin} path={SKINS[skin].path} motion={motion} />
                    </Suspense>
                </group>
            </RigidBody>
            <FollowCamera target={anchor}/>
        </>
    )
}