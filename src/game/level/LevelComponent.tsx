import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import {
    BallCollider,
    ConvexHullCollider,
    CuboidCollider,
    RigidBody,
    TrimeshCollider,
    useBeforePhysicsStep,
    useRapier,
  type IntersectionEnterPayload,
} from '@react-three/rapier';
import { LEVELS, type LevelId } from './level';
import { parseLevel, type Pickup, type Trigger } from './parseLevel';
import { useGameStore } from '../store/gameStore';
import Bomb from './Bomb';
import Spring from './Spring';
import * as THREE from 'three';
import { CloudSea } from '../scene/Atmosphere';
import { useFrame } from '@react-three/fiber';


export const isPlayer = ({other}:IntersectionEnterPayload) =>
    (other.rigidBody?.userData as {type?:string} | undefined)?.type === "player"

export function useSensorTypes() {
    const {rapier} = useRapier()
    return rapier.ActiveCollisionTypes.DEFAULT | rapier.ActiveCollisionTypes.KINEMATIC_FIXED
}

export default function LevelComponent({id}: {id: LevelId}) {
    const {model, scene: sceneName} = LEVELS[id]
    const gltf = useGLTF(model)
    const { rapier } = useRapier()

    const sensorTypes = useSensorTypes()

    const root = useMemo(() => {
        const source = gltf.scenes.find((s) => s.name === sceneName) ?? gltf.scene
        return source.clone(true)
    }, [gltf, sceneName])
    const level = useMemo(() => parseLevel(root), [root])
    // Extent of what you can see. parseLevel (memoised just above) has already hidden colliders and triggers.
    const bounds = useMemo(() => {
        const box = new THREE.Box3()
        root.updateMatrixWorld(true)
        root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.visible) box.expandByObject(o) })
        return box
    }, [root])

    const collected = useGameStore((s) => s.collected)
    const collectCound = useGameStore((s) => s.collected.size)

    useLayoutEffect(() => {
        for (const p of level.pickups) p.object.visible = !collected.has(p.name)
    }, [level, collected])

    useEffect(() => {
        const {resetLevel, setSpawn, setTotalPickups} = useGameStore.getState()
        resetLevel()
        setTotalPickups(level.pickups.length)
        setSpawn(level.spawn)
    }, [level])

    const onTrigger = (t: Trigger) => {
        const game = useGameStore.getState()
        if (t.kind === "killzone") game.die()
        else if (t.kind === "checkpoint") game.setCheckpoint(t.position)
        else if (t.kind === "goal") game.completeLevel()
    }

    const collect = (p:Pickup) => useGameStore.getState().collect(p.name)

    useFrame((_, dt) => {
        for (const p of level.pickups)
            if (p.object.visible)
                p.object.rotation.y += dt * 2
    })

    return (
        <>
            <primitive object={root} />
            <CloudSea bounds={bounds} />

            <RigidBody type="fixed" colliders={false}>
                {level.hulls.map((h) => (
                    <ConvexHullCollider key={h.name} args={[h.points]} />
                ))}
                {level.meshes.map((m) => (
                    <TrimeshCollider key={m.name} args={[m.points, m.indices]} />
                ))}
            </RigidBody>

            {level.triggers.map((t) => (
                <CuboidCollider
                    key={t.name}
                    sensor
                    activeCollisionTypes={sensorTypes}
                    args={t.halfExtents}
                    position={t.position}
                    quaternion={t.quaternion}
                    onIntersectionEnter={(e) => isPlayer(e) && onTrigger(t)}
                />
            ))}

            {level.pickups
                .filter((p) => !collected.has(p.name))
                .map((p) => (
                    <BallCollider
                        key={p.name}
                        sensor
                        activeCollisionTypes={sensorTypes}
                        args={[0.6]}
                        position={p.position}
                        onIntersectionEnter={(e) => isPlayer(e) && collect(p)}
                    />
                ))}

            {level.bombs.map((b) => <Bomb key={b.name} bomb={b} />)}
            {level.springs.map((s) => <Spring key={s.name} spring={s} />)}
        </>
    )
}

useGLTF.preload(LEVELS["level-1"].model)