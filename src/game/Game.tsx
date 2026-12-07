import { Environment, KeyboardControls, StatsGl } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import { Suspense } from "react";
import { TUNING } from "./config/tuning";
import { useGameStore } from "./store/gameStore";
import LevelComponent from "./level/LevelComponent"
import { isLevelId } from "./level/level";
import { KEY_MAP } from "./config/controls";
import Player from "./player/Player";


const isDev = process.env.NODE_ENV === 'development'

function SpawnPlayer(){
    const spawn = useGameStore((s) => s.spawn)
    return spawn ? <Player spawn={spawn} /> : null
}

export default function Game({level} : {level: string}) {
    if (!isLevelId(level)) return <div className="grid h-dvh place-items-center">Unknown level: {level}</div>

    return (
        <KeyboardControls map={KEY_MAP}>
            <Canvas shadows dpr={[1, 2]} camera={{position: [0, 6, 12], fov: 60}}>
                {isDev && <StatsGl className="stats-gl absolute" />}

                <Suspense fallback={null}>
                    <Environment preset="sunset" />
                    <directionalLight castShadow position={[5, 10, 5]} intensity={1.5} />
                    <Physics timeStep={1/60} interpolate gravity={[0, TUNING.gravity, 0]} debug={isDev}>

                        <LevelComponent id={level}/>
                        <SpawnPlayer />
                    
                    </Physics>
                </Suspense>
                

            </Canvas>
        </KeyboardControls>
    )
}