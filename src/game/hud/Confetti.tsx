"use client"

import { useEffect, useRef } from "react"

// Palette tokens from globals.css, so the confetti matches the rest of the UI
const COLOR_VARS = ["--color-sun", "--color-sky", "--color-leaf", "--color-ember", "--color-paper"]

const PIECES_PER_CANNON = 90
const GRAVITY = 1.1         // screen heights per s², so the burst looks the same on any window size
const LAUNCH_SPEED = [1.5, 2.3] as const // screen heights per second, min and max
const DRAG = 1.2            // per second; slows pieces so they drift down
const LIFETIME = 4.5        // seconds before the canvas stops drawing

type Piece = {
    x: number, y: number, vx: number, vy: number,
    w: number, h: number, angle: number, spin: number,
    flip: number, flipSpeed: number, color: string, delay: number,
}

/** One burst of confetti from both bottom corners. Mount it to fire; it stops by itself. */
export default function Confetti() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext("2d")
        if (!canvas || !ctx) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const styles = getComputedStyle(document.documentElement)
        const colors = COLOR_VARS.map((v) => styles.getPropertyValue(v).trim()).filter(Boolean)

        const resize = () => {
            const dpr = window.devicePixelRatio || 1
            canvas.width = canvas.clientWidth * dpr
            canvas.height = canvas.clientHeight * dpr
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        }
        resize()
        window.addEventListener("resize", resize)

        const w = canvas.clientWidth
        const h = canvas.clientHeight
        const rand = (min: number, max: number) => min + Math.random() * (max - min)

        // Each cannon sits in a bottom corner and fires up and inward
        const pieces: Piece[] = [-1, 1].flatMap((side) =>
            Array.from({ length: PIECES_PER_CANNON }, () => {
                const angle = rand(55, 80) * (Math.PI / 180)
                const speed = rand(...LAUNCH_SPEED) * h
                return {
                    x: side < 0 ? 0 : w,
                    y: h,
                    vx: -side * Math.cos(angle) * speed,
                    vy: -Math.sin(angle) * speed,
                    w: rand(8, 14),
                    h: rand(5, 9),
                    angle: rand(0, Math.PI * 2),
                    spin: rand(-8, 8),
                    flip: rand(0, Math.PI * 2),
                    flipSpeed: rand(6, 14),
                    color: colors[Math.floor(Math.random() * colors.length)] ?? "#ffc23d",
                    delay: rand(0, 0.25),
                }
            }),
        )

        let raf = 0
        let last = performance.now()
        let elapsed = 0

        const frame = (now: number) => {
            const dt = Math.min((now - last) / 1000, 1 / 30) // clamp so a hidden tab doesn't teleport pieces
            last = now
            elapsed += dt
            ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)

            for (const p of pieces) {
                if (elapsed < p.delay) continue
                const damping = Math.exp(-DRAG * dt)
                p.vx *= damping
                p.vy = p.vy * damping + GRAVITY * h * dt
                p.x += p.vx * dt
                p.y += p.vy * dt
                p.angle += p.spin * dt
                p.flip += p.flipSpeed * dt

                ctx.save()
                ctx.translate(p.x, p.y)
                ctx.rotate(p.angle)
                ctx.scale(1, Math.cos(p.flip)) // tumbling paper: the piece narrows as it turns edge-on
                ctx.fillStyle = p.color
                ctx.globalAlpha = Math.min(1, (LIFETIME - elapsed) / 0.6) // fade out at the end
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
                ctx.restore()
            }

            if (elapsed < LIFETIME) raf = requestAnimationFrame(frame)
            else ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
        }
        raf = requestAnimationFrame(frame)

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener("resize", resize)
        }
    }, [])

    return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
}
