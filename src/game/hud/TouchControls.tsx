"use client"

import { useEffect, useState, type PointerEvent } from "react"
import { resetTouchInput, touchInput } from "../input/touchInput"

const STICK_RADIUS = 56
const DEAD_ZONE = 0.15
const REST_OFFSET = { left: 104, bottom: 120 } // px from the screen's left and bottom edges to the idle stick's centre

type Stick = {id:number, cx:number, cy:number, dx:number, dy:number}

function JoyStick() {
    const [stick, setStick] = useState<Stick | null>(null)

    const start = (e:PointerEvent<HTMLDivElement>) => {
        if (stick) return
        e.currentTarget.setPointerCapture(e.pointerId)
        setStick({id:e.pointerId, cx:e.clientX, cy:e.clientY, dx:0, dy:0})
    }

    const move = (e:PointerEvent<HTMLDivElement>) => {
        if(!stick || e.pointerId !== stick.id) return
        let dx = e.clientX - stick.cx
        let dy = e.clientY - stick.cy
        const length = Math.hypot(dx, dy)
        if(length > STICK_RADIUS){
            dx *= STICK_RADIUS / length
            dy *= STICK_RADIUS / length
        }
        const active = length / STICK_RADIUS > DEAD_ZONE
        touchInput.x = active ? dx / STICK_RADIUS : 0
        touchInput.y = active ? -dy / STICK_RADIUS : 0 // screen y grows downward, but up on the stick means forward

        setStick({...stick, dx, dy})
    }

    const end = (e:PointerEvent<HTMLDivElement>) => {
        if(!stick || e.pointerId !== stick.id) return
        touchInput.x = 0
        touchInput.y = 0
        setStick(null)
    }

    return(
        <div
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            className="pointer-events-auto absolute inset-y-0 left-0 w-1/2 touch-none"
        >
            {/* Always drawn: rests dimmed in the corner, jumps under the thumb while touched */}
            <div
                className={`fixed size-28 -translate-1/2 rounded-full bg-paper/35 ring-2 ring-paper/80 transition-opacity ${stick ? "opacity-100" : "opacity-60"}`}
                style={stick
                    ? { left: stick.cx, top: stick.cy }
                    : { left: REST_OFFSET.left, top: `calc(100dvh - ${REST_OFFSET.bottom}px)` }}
            >
                <div
                    className="absolute top-1/2 left-1/2 size-14 rounded-full bg-paper shadow-[0_4px_0_var(--color-edge)]"
                    style={{ transform: `translate(calc(-50% + ${stick?.dx ?? 0}px), calc(-50% + ${stick?.dy ?? 0}px))` }}
                />
            </div>
        </div>
    )
}

function JumpButton() {
    const [down, setDown] = useState(false)

    const press = (e:PointerEvent<HTMLButtonElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        touchInput.jump = true
        setDown(true)
    }

    const release = (e:PointerEvent<HTMLButtonElement>) => {
        touchInput.jump = false
        setDown(false)
    }

    return (
        <button
            type="button"
            aria-label="Jump"
            onPointerDown={press}
            onPointerUp={release}
            onPointerCancel={release}
            onContextMenu={(e) => e.preventDefault()} // long-press would open a menu on Android
            className={`pointer-events-auto absolute right-8 bottom-10 flex size-24 touch-none items-center justify-center rounded-full bg-sun font-display text-2xl text-ink transition-transform duration-75 ${
                down ? "translate-y-1 shadow-[0_2px_0_var(--color-sun-deep)]" : "shadow-[0_6px_0_var(--color-sun-deep)]"
            }`}
        >
            Jump
        </button>
    )
}

export default function TouchControls(){
    useEffect(() => resetTouchInput, [])

    return (
        <div className="hidden pointer-coarse:block">
            <JoyStick />
            <JumpButton />
        </div>
    )
}