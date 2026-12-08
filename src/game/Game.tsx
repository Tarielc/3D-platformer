import { KeyboardControls, StatsGl } from "@react-three/drei"
import { Canvas, useFrame } from "@react-three/fiber"
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import { Suspense } from "react";
import { TUNING } from "./config/tuning";
import { useGameStore } from "./store/gameStore";
import LevelComponent from "./level/LevelComponent"
import { isLevelId } from "./level/level";
import { KEY_MAP } from "./config/controls";
import Player from "./player/Player";
import { ACESFilmicToneMapping } from "three";
import Atmosphere from "./scene/Atmosphere";


const isDev = process.env.NODE_ENV === 'development'

/** Counts play time while the game is running. */
function GameClock(){
    useFrame((_, dt) => {
        const s = useGameStore.getState()
        if (!s.paused && !s.levelComplete && s.spawn) s.tick(Math.min(dt, 1))
    })
    return null
}

function SpawnPlayer(){
    const spawn = useGameStore((s) => s.spawn)
    return spawn ? <Player spawn={spawn} /> : null
}

export default function Game({level} : {level: string}) {
    const frozen = useGameStore((s) => s.paused || s.levelComplete)
    if (!isLevelId(level)) return <div className="grid h-dvh place-items-center">Unknown level: {level}</div>

    return (
        <KeyboardControls map={KEY_MAP}>
            <Canvas shadows dpr={[1, 2]} camera={{position: [0, 6, 12], fov: 60, far: 1200}}
                onCreated={({ gl }) => { gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.0 }}>
                {isDev && <StatsGl className="stats-gl absolute top-auto! right-4! bottom-20! left-auto!" />}

                <GameClock />
                <Suspense fallback={null}>
                    <Atmosphere />
                    <Physics timeStep={1/60} paused={frozen} interpolate gravity={[0, TUNING.gravity, 0]} debug={isDev}>

                        <LevelComponent id={level}/>
                        <SpawnPlayer />
                    
                    </Physics>
                </Suspense>
                

            </Canvas>
        </KeyboardControls>
    )
}