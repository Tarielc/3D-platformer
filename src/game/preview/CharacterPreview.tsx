import { Suspense, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { Canvas } from "@react-three/fiber"
import { ContactShadows, Environment, OrbitControls, useAnimations, useGLTF, useProgress } from "@react-three/drei"
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js"
import { SKINS, type SkinId } from "../store/settingsStore"

function Model({ path }: { path: string }) {
    const { scene, animations } = useGLTF(path)
    const model = useMemo(() => clone(scene), [scene])
    const group = useRef<THREE.Group>(null)
    const { actions } = useAnimations(animations, group)

    useEffect(() => {
        const idle = actions["Idle_A"]
        idle?.reset().fadeIn(0.2).play()
        return () => { idle?.fadeOut(0.2) }
    }, [actions])

    return (
        <group ref={group}>
            <primitive object={model} />
        </group>
    )
}

/** A small floating island: a mossy cap over a rocky point. */
function Pedestal() {
    return (
        <group position={[0, -0.25, 0]}>
            <mesh position={[0, 0.125, 0]} receiveShadow>
                <cylinderGeometry args={[1.15, 1.1, 0.25, 40]} />
                <meshStandardMaterial color="#3F7D5C" roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.5, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[1.08, 1, 7]} />
                <meshStandardMaterial color="#1F4A44" roughness={1} flatShading />
            </mesh>
        </group>
    )
}

/** Turntable view of one skin. Drag to rotate; it spins slowly on its own. */
export default function CharacterPreview({ skin }: { skin: SkinId }) {
    const loading = useProgress((s) => s.active)
    return (
        <div className="relative h-full w-full">
        {loading && <p className="absolute inset-0 grid place-items-center text-muted text-lift">Loading {SKINS[skin].name}…</p>}
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 2, 7.2], fov: 34 }} aria-label={`3D preview of the ${SKINS[skin].name}`}>
            <ambientLight intensity={0.4} />
            <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow />
            <Suspense fallback={null}>
                <Environment preset="sunset" />
                <Model key={skin} path={SKINS[skin].path} />
            </Suspense>
            <Pedestal />
            <ContactShadows position={[0, 0.01, 0]} opacity={0.5} scale={3} blur={2.4} far={2} />
            <OrbitControls
                target={[0, 1.15, 0]}
                enablePan={false}
                enableZoom={false}
                autoRotate
                autoRotateSpeed={1.2}
                minPolarAngle={Math.PI / 3}
                maxPolarAngle={Math.PI / 2}
            />
        </Canvas>
        </div>
    )
}

for (const s of Object.values(SKINS)) useGLTF.preload(s.path)
