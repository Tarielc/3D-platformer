"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useGameStore } from "../store/gameStore"
import { ArrowIcon, FallIcon, FlagIcon, HeroIcon, HomeIcon, PauseIcon, PlayIcon, RestartIcon, StarIcon } from "@/ui/icons"
import { block, btnPrimary, eyebrow, hudChip, keycap, logoText } from "@/ui/styles"
import { LevelId, LEVELS, nextLevel } from "../level/level"
import Confetti from "./Confetti"
import TouchControls from "./TouchControls"
import VolumeSliders from "./VolumeSliders"
export const formatTime = (seconds: number) => {
    const s = Math.floor(seconds)
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/** Shows "Checkpoint!" for a moment whenever a new checkpoint is touched. */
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
        <div role="status" aria-live="polite" className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 sm:top-28">
            {visible && (
                <span className="flex items-center gap-2.5 rounded-2xl bg-leaf py-2.5 pr-5 pl-3 font-display text-[22px] text-white shadow-[0_5px_0_var(--color-leaf-deep),0_12px_22px_rgb(27_36_64/0.18)]">
                    <FlagIcon size={24} />Checkpoint!
                </span>
            )}
        </div>
    )
}

function PauseMenu({ levelId, onRestart }: { levelId: LevelId, onRestart: () => void }) {
    const deaths = useGameStore((s) => s.deaths)
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
    const seconds = useGameStore((s) => Math.floor(s.elapsed))
    const { setPaused, respawn } = useGameStore.getState()
    const resume = useRef<HTMLButtonElement>(null)
    useEffect(() => { resume.current?.focus() }, [])

    const item = `${block()} min-h-14 py-2.5 text-[23px] short:min-h-12 short:text-[20px]`
    return (
        <div className="pointer-events-auto absolute inset-0 flex overflow-y-auto bg-ink/45 p-4 backdrop-blur-md">
            <div role="dialog" aria-modal="true" aria-labelledby="pause-title"
                className="m-auto grid w-full max-w-115 grid-cols-1 gap-3.5 rounded-[28px] bg-paper p-6 shadow-[0_8px_0_var(--color-edge),0_30px_60px_rgb(27_36_64/0.35)] sm:p-8.5 short:max-w-170 short:grid-cols-2 short:gap-3 short:p-5">
                <div className="mb-2.5 flex flex-col items-center gap-1 text-center short:col-span-2 short:mb-0">
                    <h2 id="pause-title" className="font-display text-[clamp(40px,12vw,52px)] leading-none short:text-[36px]">Paused</h2>
                    <p className="font-semibold text-muted">
                        {collected} of {total} pickups · {plural(deaths, "fall")} · {formatTime(seconds)}
                    </p>
                </div>
                <button ref={resume} type="button" onClick={() => setPaused(false)} className={`${block(true)} min-h-14 py-2.5 text-[23px] short:min-h-12 short:text-[20px]`}>
                    <PlayIcon />Resume
                </button>
                <button type="button" onClick={respawn} className={item}><FlagIcon />Back to checkpoint</button>
                <button type="button" onClick={onRestart} className={item}><RestartIcon />Restart level</button>
                <Link href={`/select?from=${levelId}`} className={item}><HeroIcon />Change hero</Link>
                <Link href="/" className={item}><HomeIcon />Quit to title</Link>
                <VolumeSliders />
            </div>
        </div>
    )
}

function LevelComplete({ levelId, levelName }: { levelId: LevelId, levelName: string }) {
    const elapsed = useGameStore((s) => s.elapsed)
    const deaths = useGameStore((s) => s.deaths)
    const collected = useGameStore((s) => s.collected.size)
    const total = useGameStore((s) => s.totalPickups)
    const actions = useRef<HTMLDivElement>(null)
    useEffect(() => { actions.current?.querySelector<HTMLElement>("a, button")?.focus() }, [])
    const next = nextLevel(levelId)

    const missing = total - collected
    const message = [
        missing > 0 ? `${plural(missing, "pickup")} still hiding up there.` : "Every pickup found. Nice!",
        next ? `Next up: ${LEVELS[next].name}.` : "That was the last level.",
    ].join(" ")

    return (
        <div className="pointer-events-auto absolute inset-0 bg-linear-to-r from-cream/70 via-cream/25 to-cream/0">
            <div className="absolute top-[clamp(20px,9vh,72px)] left-[clamp(20px,5.5vw,80px)] flex flex-col gap-1.5 short:top-4">
                <span className={`${eyebrow} text-sky-deep`}>{levelName} · {LEVELS[levelId].name}</span>
                <h2 id="complete-title" className={`${logoText} text-[clamp(56px,7vw,96px)] leading-[0.95] short:text-[44px]`}>Flag<br />reached!</h2>
            </div>

            <div role="dialog" aria-modal="true" aria-labelledby="complete-title"
                className="absolute right-4 bottom-[clamp(16px,9vh,72px)] left-4 flex max-w-130 flex-col gap-5 rounded-[28px] bg-paper p-5 shadow-[0_8px_0_var(--color-edge),0_30px_60px_rgb(27_36_64/0.25)] sm:right-auto sm:left-[clamp(20px,5.5vw,80px)] sm:p-7 short:gap-3 short:p-4 short:sm:right-4 short:sm:left-auto short:sm:w-[min(440px,55vw)]">
                <dl className="grid grid-cols-[1fr_1.25fr_1fr] gap-2 sm:gap-3">
                    {[
                        ["Time", formatTime(elapsed)],
                        ["Pickups", <>{collected}<span className="text-xl text-subtle"> / {total}</span></>],
                        ["Falls", String(deaths)],
                    ].map(([label, value]) => (
                        <div key={label as string} className="flex flex-col-reverse gap-0.5 rounded-2xl bg-white px-3 py-2.5 shadow-[0_4px_0_var(--color-edge-soft)] sm:px-4.5 sm:py-3.5 short:py-2">
                            <dd className="font-display text-[clamp(22px,3vw,32px)] leading-tight whitespace-nowrap tabular-nums">{value}</dd>
                            <dt className="text-[12px] font-bold tracking-widest text-subtle uppercase sm:text-[13px]">{label}</dt>
                        </div>
                    ))}
                </dl>
                <p className="font-medium sm:text-lg short:text-base">{message}</p>
                <div ref={actions} className="flex flex-wrap items-center gap-3.5">
                    {next ? (
                        <>
                            <Link href={`/play/${next}`} onClick={() => useGameStore.getState().resetLevel()} className={btnPrimary}>
                                Next level<ArrowIcon />
                            </Link>
                            <Link href="/" className="ml-1.5 p-2 font-bold underline underline-offset-4 hover:text-sky">Title</Link>
                        </>
                    ) : (
                        <Link href="/" className={btnPrimary}><HomeIcon />Title</Link>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function Hud({ levelId, levelName, onRestart }: { levelId:LevelId, levelName: string, onRestart: () => void }) {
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

    return (
        <div className="pointer-events-none absolute inset-0 select-none text-ink [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
            {!complete && <>
                <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-10 sm:top-9">
                    <div className="flex flex-col items-start gap-3.5">
                        <div className={`${hudChip} flex items-center gap-2.5 py-2 pr-4.5 pl-2.5`} aria-label={`${collected} of ${total} pickups collected`}>
                            <span className="flex size-11 items-center justify-center rounded-xl bg-sun-tint"><StarIcon /></span>
                            <span className="font-display text-[34px] leading-none" aria-hidden="true">
                                {collected}<span className="text-[22px] text-subtle"> / {total}</span>
                            </span>
                        </div>
                        <div className={`${hudChip} flex items-center gap-2 py-1.5 pr-4 pl-2`}>
                            <span className="flex size-8.5 items-center justify-center rounded-[10px] bg-sky-tint text-sky-deep"><FallIcon /></span>
                            <span className="font-bold">{plural(deaths, "fall")}</span>
                            <span className="font-bold text-subtle tabular-nums md:hidden">· {formatTime(seconds)}</span>
                        </div>
                    </div>
                    <div className={`${hudChip} hidden items-center gap-3.5 px-5 py-2 md:flex`}>
                        <span className="text-[15px] font-semibold text-muted">{levelName} · {LEVELS[levelId].name}</span>
                        <span className="h-5.5 w-0.5 bg-edge-soft" />
                        <span className="font-display text-[26px] leading-none tabular-nums">{formatTime(seconds)}</span>
                    </div>
                    <button type="button" onClick={togglePause} aria-label="Pause (Esc)"
                        className={`${hudChip} flex size-15 shrink-0 cursor-pointer items-center justify-center transition-transform hover:-translate-y-0.5 active:translate-y-1`}>
                        <PauseIcon />
                    </button>
                </div>
    
                <CheckpointToast />
                {!paused && <TouchControls />}
    
                <div className="absolute bottom-9 left-10 hidden items-center gap-5 rounded-2xl bg-paper/85 px-4 py-2.5 text-sm font-semibold sm:pointer-fine:flex">
                    <span className="flex items-center gap-1.5">{["W", "A", "S", "D"].map((k) => <kbd key={k} className={keycap}>{k}</kbd>)}Move</span>
                    <span className="flex items-center gap-1.5"><kbd className={`${keycap} min-w-16`}>Space</kbd>Jump</span>
                    <span className="flex items-center gap-1.5"><kbd className={keycap}>Esc</kbd>Pause</span>
                </div>
            </>}

            {paused && !complete && <PauseMenu levelId={levelId} onRestart={onRestart} />}
            {/* Before LevelComplete so it falls behind the results card instead of over its text */}
            {complete && <Confetti />}
            {complete && <LevelComplete levelId={levelId} levelName={levelName} />}
        </div>
    )
}
