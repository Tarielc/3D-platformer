import { useLayoutEffect, useMemo, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Environment } from "@react-three/drei"
import * as THREE from "three"
import { CAMERA } from "../config/tuning"

/*
 * The golden-hour look of the menu renders (assets-src/ui-art/render_backdrops.py),
 * rebuilt live: the same sky ramp, sun and fill colours, warm mist and a sea of
 * cumulus puffs under the islands. Colours are linear, as in Blender.
 */

/** Sky ramp from straight down (0) through the horizon (0.5) to the zenith (1). */
const SKY_STOPS: [number, [number, number, number]][] = [
    [0.0, [0.55, 0.45, 0.62]],
    [0.47, [0.95, 0.62, 0.52]],
    [0.5, [1.0, 0.62, 0.3]],
    [0.545, [1.0, 0.76, 0.52]],
    [0.62, [0.6, 0.7, 0.95]],
    [0.74, [0.16, 0.36, 0.8]],
    [1.0, [0.04, 0.1, 0.32]],
]
const HAZE = new THREE.Color().setRGB(1.0, 0.7, 0.5)
const SUN_COLOR = new THREE.Color().setRGB(1.0, 0.82, 0.62)
const FILL_COLOR = new THREE.Color().setRGB(0.55, 0.65, 1.0)
const CLOUD_COLOR = new THREE.Color().setRGB(1.0, 0.93, 0.88)
/** Warm glow standing in for the renders' subsurface scattering. */
const CLOUD_GLOW = new THREE.Color().setRGB(0.38, 0.24, 0.18)

/** Low golden sun from the left, a little behind the camera, so the cloud tops facing you catch it. */
const SUN_DIR = new THREE.Vector3(-0.75, 0.55, 0.2).normalize()

const glsl = String.raw

function skyMaterial() {
    const n = SKY_STOPS.length
    const stops = SKY_STOPS.map(([p]) => p.toFixed(3))
    const colors = SKY_STOPS.map(([, c]) => `vec3(${c.map((v) => v.toFixed(3)).join(", ")})`)
    let ramp = `vec3 col = ${colors[0]};\n`
    for (let i = 1; i < n; i++) {
        ramp += `col = mix(col, ${colors[i]}, smoothstep(${stops[i - 1]}, ${stops[i]}, t));\n`
    }
    return new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: glsl`
            varying vec3 vDir;
            void main() {
                vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: glsl`
            varying vec3 vDir;
            void main() {
                float t = normalize(vDir).y * 0.5 + 0.5;
                ${ramp}
                gl_FragColor = vec4(col, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    })
}

const SKY_RADIUS = 800

/** Sky dome that stays centred on the camera. */
function Sky() {
    const material = useMemo(() => skyMaterial(), [])
    const ref = useRef<THREE.Mesh>(null)
    useFrame(({ camera }) => ref.current?.position.copy(camera.position))
    return (
        <mesh ref={ref} material={material} renderOrder={-1} frustumCulled={false}>
            <sphereGeometry args={[SKY_RADIUS, 48, 24]} />
        </mesh>
    )
}

/** Sun that follows the player, so shadows stay sharp wherever they are. */
function Sun() {
    const light = useRef<THREE.DirectionalLight>(null)
    const camera = useThree((s) => s.camera)
    const back = useMemo(() => new THREE.Vector3().fromArray(CAMERA.offset), [])
    const focus = useMemo(() => new THREE.Vector3(), [])

    useLayoutEffect(() => {
        const l = light.current
        if (!l) return
        const cam = l.shadow.camera
        cam.left = cam.bottom = -22
        cam.right = cam.top = 22
        cam.near = 1
        cam.far = 120
        cam.updateProjectionMatrix()
    }, [])

    useFrame(() => {
        const l = light.current
        if (!l) return
        focus.copy(camera.position).sub(back)
        l.target.position.copy(focus)
        l.position.copy(focus).addScaledVector(SUN_DIR, 50)
        l.target.updateMatrixWorld()
    })

    return (
        <directionalLight ref={light} castShadow color={SUN_COLOR} intensity={2.6}
            shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} />
    )
}

/** Small seeded RNG so every visit to a level gets the same clouds. */
function rng(seed: number) {
    let a = seed >>> 0
    const next = () => {
        a = (a + 0x6d2b79f5) >>> 0
        let t = a
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    return { next, range: (lo: number, hi: number) => lo + (hi - lo) * next(), int: (lo: number, hi: number) => Math.floor(lo + (hi - lo + 1) * next()) }
}

type Ball = { x: number, y: number, z: number, r: number }

/** One cumulus cluster: a row of overlapping squashed spheres, lower at the ends. */
function puff(out: Ball[], x: number, y: number, z: number, s: number, rnd: ReturnType<typeof rng>) {
    const n = rnd.int(5, 9)
    for (let i = 0; i < n; i++) {
        const ox = rnd.range(-1.6, 1.6) * s
        out.push({
            x: x + ox,
            y: y + rnd.range(-0.2, 0.5) * s - (Math.abs(ox) / (1.6 * s)) * 0.5 * s,
            z: z + rnd.range(-1.0, 1.0) * s,
            r: s * rnd.range(0.45, 1.0),
        })
    }
}

/**
 * Cloud sea under and around the level, mostly ahead of the camera (which looks
 * down -z). Puffs grow and sink with distance so the deck reads as a horizon.
 */
function cloudField(bounds: THREE.Box3, seed = 5): Ball[] {
    const rnd = rng(seed)
    const balls: Ball[] = []
    const cx = (bounds.min.x + bounds.max.x) / 2
    const deck = bounds.min.y - 4
    const front = bounds.max.z + 40
    const far = bounds.min.z - 450
    for (let i = 0; i < 170; i++) {
        const x = cx + rnd.range(-260, 260)
        const z = rnd.range(far, bounds.max.z + 60)
        const dist = Math.max(1, front - z)
        const s = rnd.range(2.5, 5.0) * (0.6 + dist / 160)
        puff(balls, x, deck + rnd.range(-1.5, 1.5) - dist * 0.02, z, s, rnd)
    }
    // A few tall towers far out.
    for (let i = 0; i < 10; i++) {
        puff(balls, cx + rnd.range(-300, 300), deck + rnd.range(4, 18), bounds.min.z - rnd.range(220, 520), rnd.range(14, 26), rnd)
    }
    return balls
}

export function CloudSea({ bounds }: { bounds: THREE.Box3 }) {
    const balls = useMemo(() => cloudField(bounds), [bounds])
    const mesh = useRef<THREE.InstancedMesh>(null)
    const geometry = useMemo(() => new THREE.SphereGeometry(1, 18, 10), [])
    const material = useMemo(() => new THREE.MeshStandardMaterial({
        color: CLOUD_COLOR, emissive: CLOUD_GLOW, roughness: 0.9, envMapIntensity: 1.2,
    }), [])

    useLayoutEffect(() => {
        const m = mesh.current
        if (!m) return
        const o = new THREE.Object3D()
        balls.forEach((b, i) => {
            o.position.set(b.x, b.y, b.z)
            o.scale.set(b.r, b.r * 0.72, b.r)
            o.updateMatrix()
            m.setMatrixAt(i, o.matrix)
        })
        m.instanceMatrix.needsUpdate = true
        m.computeBoundingSphere()
    }, [balls])

    return <instancedMesh ref={mesh} args={[geometry, material, balls.length]} />
}

/** Sky, image-based light from the same sky, sun and fill lights, and distance mist. */
export default function Atmosphere() {
    const envSky = useMemo(() => skyMaterial(), [])
    return (
        <>
            <Sky />
            <fog attach="fog" args={[HAZE, 30, 640]} />
            <Environment frames={1} resolution={128}>
                <mesh material={envSky}><sphereGeometry args={[50, 32, 16]} /></mesh>
            </Environment>
            <Sun />
            <directionalLight color={FILL_COLOR} intensity={0.45} position={[SUN_DIR.x * -40, 25, SUN_DIR.z * -40]} />
        </>
    )
}
