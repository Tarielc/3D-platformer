"use client"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useGameStore } from "../store/gameStore"
import { CheckIcon, CoinIcon, FallIcon, PauseIcon } from "@/ui/icons"
import { menuGroup, menuItem, menuItemSelected, scrimLeft } from "@/ui/styles"
import { LevelId, LEVELS, nextLevel } from "../level/level"

export const formatTime = (seconds: number) => {
    const s = Math.floor(seconds)
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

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
                <span className="flex items-center gap-2.5 rounded-full border-2 border-mint bg-deep/55 px-5 py-2 font-display text-xl font-semibold whitespace-nowrap backdrop-blur-sm">
                    <span className="text-mint"><CheckIcon /></span>Checkpoint reached
                </span>
            )}
        </div>
    )
}

function PauseMenu({ levelId, onRestart }: { levelId: LevelId, onRestart: () => void }) {
    const deaths = useGameStore((s) => s.deaths)
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
    const elapsed = useGameStore((s) => s.elapsed)
    const { setPaused, respawn } = useGameStore.getState()
    const resume = useRef<HTMLButtonElement>(null)
    useEffect(() => { resume.current?.focus() }, [])

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="pause-title"
            className="pointer-events-auto absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[rgb(9_27_25/0.62)] p-4 text-center backdrop-blur-md">
            <h2 id="pause-title" className="font-display text-[clamp(64px,8vw,104px)] leading-none font-bold text-glow">Paused</h2>
            <p className="mb-6 text-muted">
                {collected} of {total} pickups, {plural(deaths, "fall")}, {formatTime(elapsed)} on the clock
            </p>
            <nav aria-label="Pause menu" className={`${menuGroup} items-center`}>
                <button ref={resume} type="button" onClick={() => setPaused(false)} className={menuItemSelected}>Resume</button>
                <button type="button" onClick={respawn} className={menuItem}>Restart from checkpoint</button>
                <button type="button" onClick={onRestart} className={menuItem}>Restart level</button>
                <Link href={`/select?from=${levelId}`} className={menuItem}>Change hero</Link>
                <Link href="/" className={menuItem}>Quit to title</Link>
            </nav>
            <p className="mt-7 text-[15px] text-muted">Press Esc to resume</p>
        </div>
    )
}

function LevelComplete({ levelId, levelName, onRestart }: { levelId: LevelId, levelName: string, onRestart: () => void }) {
    const elapsed = useGameStore((s) => s.elapsed)
    const deaths = useGameStore((s) => s.deaths)
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
    const first = useRef<HTMLAnchorElement & HTMLButtonElement>(null)
    useEffect(() => { first.current?.focus() }, [])
    const next = nextLevel(levelId)
    const missing = total - collected

    const stats = [
        { label: "time", value: formatTime(elapsed), tone: "" },
        { label: "pickups", value: `${collected} / ${total}`, tone: "text-gold" },
        { label: "falls", value: String(deaths), tone: "" },
    ]

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="complete-title" className="pointer-events-auto absolute inset-0 overflow-y-auto">
            <Image src="/art/complete.svg" alt="" fill sizes="100vw" className="object-cover object-[70%_50%]" />
            <div className={`absolute inset-0 ${scrimLeft}`} />
            <div className="relative flex min-h-full max-w-160 flex-col justify-center gap-4.5 px-[max(16px,7.8vw)] py-12">
                <span className="text-lg font-bold text-soft text-lift">{levelName}, {LEVELS[levelId].name}</span>
                <h2 id="complete-title" className="-mt-1.5 mb-1.5 font-display text-[clamp(64px,7.5vw,108px)] leading-[0.95] font-bold tracking-[-0.02em] text-glow">
                    Flag<br />reached!
                </h2>
                <dl className="flex flex-wrap gap-x-12 gap-y-4 text-lift">
                    {stats.map((s) => (
                        <div key={s.label} className="flex flex-col-reverse">
                            <dt className="text-[15px] font-bold text-muted">{s.label}</dt>
                            <dd className={`font-display text-[48px] leading-[1.05] font-semibold whitespace-nowrap tabular-nums ${s.tone}`}>{s.value}</dd>
                        </div>
                    ))}
                </dl>
                <p className="mb-3.5 text-soft text-lift">
                    {missing > 0
                        ? `${missing === 1 ? "One pickup is" : `${missing} pickups are`} still out there. Go back for ${missing === 1 ? "it" : "them"}?`
                        : "You found every pickup. Nice!"}
                </p>
                <nav aria-label="Level complete" className={`${menuGroup} -ml-6`}>
                    {next && (
                        <Link ref={first} href={`/play/${next}`} onClick={() => useGameStore.getState().resetLevel()} className={menuItemSelected}>
                            Next level <small className="font-sans text-base font-bold text-muted [text-shadow:none]">{LEVELS[next].name}</small>
                        </Link>
                    )}
                    <button ref={next ? undefined : first} type="button" onClick={onRestart} className={next ? menuItem : menuItemSelected}>Play again</button>
                    <Link href="/" className={menuItem}>Back to title</Link>
                </nav>
            </div>
        </div>
    )
}

export default function Hud({ levelId, levelName, onRestart }: { levelId: LevelId, levelName: string, onRestart: () => void }) {
    const paused = useGameStore((s) => s.paused)
    const complete = useGameStore((s) => s.levelComplete)
    const deaths = useGameStore((s) => s.deaths)
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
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

    const keycap = "inline-flex h-7.5 min-w-7.5 items-center justify-center rounded-[9px] border-2 border-ink/75 px-2 font-display text-[15px] font-semibold"

    return (
        <div className="pointer-events-none absolute inset-0 select-none text-ink [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
            <div className="absolute inset-x-0 top-0 h-50 bg-linear-to-b from-[rgb(9_28_25/0.55)] to-transparent" />

            <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-10 sm:top-7">
                <div className="flex items-center gap-3 text-lift" aria-label={`${collected} of ${total} pickups collected`}>
                    <CoinIcon />
                    <span className="font-display text-[44px] leading-none font-semibold tabular-nums">
                        {collected}<span className="text-[28px] text-soft"> / {total}</span>
                    </span>
                </div>
                <div className="hidden flex-col items-center text-lift sm:flex">
                    <span className="text-[15px] font-bold text-soft">{levelName}, {LEVELS[levelId].name}</span>
                    <span className="font-display text-[34px] leading-[1.1] font-semibold tabular-nums">{formatTime(seconds)}</span>
                </div>
                <div className="flex items-center gap-5.5">
                    <span className="flex items-center gap-2 text-lift">
                        <FallIcon />
                        <span className="font-display text-2xl font-semibold">{plural(deaths, "fall")}</span>
                    </span>
                    <button type="button" onClick={togglePause} aria-label="Pause (Esc)"
                        className="grid size-14.5 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-ink/90 bg-[rgb(9_28_25/0.3)] text-ink transition-colors hover:bg-ink/15">
                        <PauseIcon />
                    </button>
                </div>
            </div>

            <CheckpointToast />

            <div className="absolute bottom-6 left-4 hidden flex-wrap items-center gap-2.5 text-[15px] font-bold text-lift sm:bottom-8 sm:left-10 sm:flex">
                <kbd className={keycap}>W</kbd><kbd className={keycap}>A</kbd><kbd className={keycap}>S</kbd><kbd className={keycap}>D</kbd>
                <span className="mr-3.5">move</span>
                <kbd className={`${keycap} min-w-19`}>Space</kbd><span className="mr-3.5">jump</span>
                <kbd className={keycap}>Esc</kbd><span>pause</span>
5">
                        <kbd className="rounded-md bg-raised px-2 py-1 font-sans text-[13px] font-bold text-ink">{k}</kbd>{label}
                    </span>
                ))}
            </div>

            {paused && !complete && <PauseMenu levelId={levelId} onRestart={onRestart} />}
            {complete && <LevelComplete levelId={levelId} levelName={levelName} onRestart={onRestart} />}
        </div>
    )
}
