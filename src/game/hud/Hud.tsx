"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useGameStore } from "../store/gameStore"
import { CheckIcon, CoinIcon, FallIcon, PauseIcon } from "@/ui/icons"
import { btnPrimary, btnSecondary, hudChip } from "@/ui/styles"
import { LevelId, LEVELS, nextLevel } from "../level/level"

export const formatTime = (seconds: number) => {
    const s = Math.floor(seconds)
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

function Pickups({ className = "" }: { className?: string }) {
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
    return (
        <span className={className}>
            {collected}<span className="text-xl text-subtle"> / {total}</span>
        </span>
    )
}

/** Shows "Checkpoint reached" for a moment whenever a new checkpoint is touched. */
function CheckpointToast() {
    const [visible, setVisible] = useState(false)
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined
        const unsub = useGameStore.subscribe((s, prev) => {
            if (!s.checkpoint || s.checkpoint === prev.checkpoint) return
            if (prev.checkpoint && s.checkpoint.every((v, i) => v === prev.checkpoint![i])) return
            setVisible(true)
            clearTimeout(timer)
            timer = setTimeout(() => setVisible(false), 2200)
        })
        return () => { unsub(); clearTimeout(timer) }
    }, [])

    return (
        <div role="status" aria-live="polite" className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2">
            {visible && (
                <span className="flex items-center gap-2.5 rounded-full bg-mint px-5 py-2.5 font-bold text-mint-ink">
                    <CheckIcon />Checkpoint reached
                </span>
            )}
        </div>
    )
}

function PauseMenu({ levelId, onRestart }: { levelId: LevelId, onRestart: () => void }) {
    const deaths = useGameStore((s) => s.deaths)
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
    const { setPaused, respawn } = useGameStore.getState()
    const resume = useRef<HTMLButtonElement>(null)
    useEffect(() => { resume.current?.focus() }, [])

    return (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-abyss/80 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="pause-title"
                className="flex w-full max-w-105 flex-col gap-3.5 rounded-[28px] bg-panel p-9 shadow-[0_10px_0_var(--color-abyss)]">
                <h2 id="pause-title" className="mb-1 text-center font-display text-[40px] leading-tight font-extrabold tracking-[-0.02em]">Paused</h2>
                <p className="mb-2.5 text-center text-muted">
                    {collected} of {total} pickups · {plural(deaths, "fall")}
                </p>
                <button ref={resume} type="button" onClick={() => setPaused(false)} className={`${btnPrimary} h-15 text-xl`}>Resume</button>
                <button type="button" onClick={respawn} className={`${btnSecondary} h-14 text-[17px] shadow-[0_5px_0_var(--color-abyss)]`}>Restart from checkpoint</button>
                <button type="button" onClick={onRestart} className={`${btnSecondary} h-14 text-[17px] shadow-[0_5px_0_var(--color-abyss)]`}>Restart level</button>
                <Link href={`/select?from=${levelId}`} className={`${btnSecondary} h-14 text-[17px] shadow-[0_5px_0_var(--color-abyss)]`}>Change character</Link>
                <Link href="/" className="self-center p-3 font-semibold text-muted underline-offset-4 hover:text-ink hover:underline">Quit to title</Link>
            </div>
        </div>
    )
}

function LevelComplete({ levelId, levelName, onRestart }: { levelId: LevelId, levelName: string, onRestart: () => void }) {
    const elapsed = useGameStore((s) => s.elapsed)
    const deaths = useGameStore((s) => s.deaths)
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
    const again = useRef<HTMLButtonElement>(null)
    useEffect(() => { again.current?.focus() }, [])
    const next = nextLevel(levelId)

    const stats = [
        { label: "Time", value: formatTime(elapsed), tone: "" },
        { label: "Pickups", value: `${collected} / ${total}`, tone: "text-sun" },
        { label: "Falls", value: String(deaths), tone: "" },
    ]

    return (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-night/85 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="complete-title"
                className="flex w-full max-w-160 flex-col items-center gap-6 rounded-4xl bg-panel p-8 shadow-[0_12px_0_var(--color-abyss)] sm:p-11">
                <span className="rounded-full bg-raised px-3.5 py-1.5 text-sm font-bold text-mint">{levelName}</span>
                <h2 id="complete-title" className="-mt-2 text-center font-display text-[clamp(44px,7vw,64px)] leading-none font-extrabold tracking-[-0.03em]">Flag reached!</h2>
                <dl className="grid w-full grid-cols-[1fr_1.6fr_1fr] gap-3">
                    {stats.map((s) => (
                        <div key={s.label} className="flex flex-col-reverse items-center gap-0.5 rounded-[18px] bg-night p-4">
                            <dd className={`font-display text-[clamp(22px,3vw,30px)] font-extrabold ${s.tone}`}>{s.value}</dd>
                            <dt className="text-[13px] font-semibold tracking-[0.06em] text-subtle uppercase">{s.label}</dt>
                        </div>
                    ))}
                </dl>
                <p className="text-center text-muted">
                    {collected < total ? "Some pickups are still out there. Go back for them?" : "You found every pickup. Nice!"}
                </p>
                <div className="flex w-full flex-wrap gap-3">
                    {next && (
                        <Link href={`/play/${next}`} onClick={() => useGameStore.getState().resetLevel()}
                            className={`${btnPrimary} h-15 w-full text-xl`}>Next: {LEVELS[next].name}</Link>
                    )}
                    <Link href="/" className={`${next ? btnSecondary : btnPrimary} h-15 flex-1 basis-48 text-[17px]`}>Back to title</Link>
                </div>
            </div>
        </div>
    )
}

export default function Hud({ levelId, levelName, onRestart }: { levelId:LevelId, levelName: string, onRestart: () => void }) {
    const paused = useGameStore((s) => s.paused)
    const complete = useGameStore((s) => s.levelComplete)
    const deaths = useGameStore((s) => s.deaths)
    const seconds = useGameStore((s) => Math.floor(s.elapsed))
    const togglePause = useGameStore((s) => s.togglePause)

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.code === "Escape" || e.code === "KeyP") {
                e.preventDefault()
                useGameStore.getState().togglePause()
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])

    // Pause automatically when the window loses focus or the tab is hidden.
    useEffect(() => {
        const pause = () => {
            const s = useGameStore.getState()
            if (!s.levelComplete) s.setPaused(true)
        }
        const onVisibility = () => { if (document.hidden) pause() }
        window.addEventListener("blur", pause)
        document.addEventListener("visibilitychange", onVisibility)
        return () => {
            window.removeEventListener("blur", pause)
            document.removeEventListener("visibilitychange", onVisibility)
        }
    }, [])

    return (
        <div className="pointer-events-none absolute inset-0 select-none text-ink [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
            <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
                <div className="flex flex-wrap gap-3">
                    <div className={`${hudChip} flex items-center gap-3 py-2.5 pr-4.5 pl-3`} aria-label="Pickups collected">
                        <CoinIcon />
                        <Pickups className="font-display text-[28px] leading-none font-extrabold" />
                    </div>
                    <div className={`${hudChip} flex items-center gap-2.5 py-2.5 pr-4.5 pl-3.5`}>
                        <FallIcon />
                        <span className="text-lg font-bold">{plural(deaths, "fall")}</span>
                    </div>
                </div>
                <div className={`${hudChip} hidden flex-col items-center gap-1 px-5 py-2 sm:flex`}>
                    <span className="text-xs font-semibold tracking-[0.08em] text-subtle uppercase">{levelName}</span>
                    <span className="font-display text-[22px] leading-tight font-extrabold tabular-nums">{formatTime(seconds)}</span>
                </div>
                <button type="button" onClick={togglePause} aria-label="Pause (Esc)"
                    className={`${hudChip} flex size-14 shrink-0 cursor-pointer items-center justify-center text-ink hover:bg-abyss/90`}>
                    <PauseIcon />
                </button>
            </div>

            <CheckpointToast />

            <div className={`${hudChip} absolute bottom-4 left-4 hidden items-center gap-4 px-4 py-2.5 text-sm text-muted sm:bottom-6 sm:left-6 sm:flex`}>
                {[["WASD", "Move"], ["Space", "Jump"], ["Esc", "Pause"]].map(([k, label]) => (
                    <span key={k} className="flex items-center gap-1.5">
                        <kbd className="rounded-md bg-raised px-2 py-1 font-sans text-[13px] font-bold text-ink">{k}</kbd>{label}
                    </span>
                ))}
            </div>

            {paused && !complete && <PauseMenu levelId={levelId} onRestart={onRestart} />}
            {complete && <LevelComplete levelId={levelId} levelName={levelName} onRestart={onRestart} />}
        </div>
    )
}
