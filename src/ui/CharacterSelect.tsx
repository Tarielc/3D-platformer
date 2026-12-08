"use client"

import { Suspense, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { DEFAULT_SKIN_ID, SKINS, type SkinId, useSettingsStore } from "@/game/store/settingsStore"
import { isLevelId, LEVEL_IDS, LEVELS, type LevelId } from "@/game/level/level"
import { HERO_ART } from "./heroes"
import { BackIcon, PlayIcon } from "./icons"
import { block, btnGo, eyebrow, keycap } from "./styles"
import { useHydrated } from "./useHydrated"

const SKIN_IDS = Object.keys(SKINS) as SkinId[]

function Screen({ from }: { from: LevelId | null }) {
    const router = useRouter()
    const hydrated = useHydrated()
    const stored = useSettingsStore((s) => s.skin)
    const setSkin = useSettingsStore((s) => s.setSkin)
    const skin = hydrated ? stored : DEFAULT_SKIN_ID
    const radios = useRef<Partial<Record<SkinId, HTMLButtonElement | null>>>({})

    const level = from ?? LEVEL_IDS[0]
    const playHref = `/play/${level}`
    const backHref = from ? `/play/${from}` : "/"

    const group = useRef<HTMLDivElement>(null)

    // Esc goes back, Enter plays, arrows switch hero. These work straight away, without
    // clicking into the list first; when another control (Back, Play) has focus, it keeps its own keys.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
            if (e.key === "Escape") { router.push(backHref); return }
            const focused = document.activeElement
            const idle = !focused || focused === document.body
            if (!idle && !group.current?.contains(focused)) return
            if (e.key === "Enter") { e.preventDefault(); router.push(playHref); return }
            const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0
            if (!step) return
            e.preventDefault()
            const next = SKIN_IDS[(SKIN_IDS.indexOf(skin) + step + SKIN_IDS.length) % SKIN_IDS.length]
            setSkin(next)
            radios.current[next]?.focus()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [router, backHref, playHref, skin, setSkin])

    return (
        <div className="relative flex min-h-dvh flex-1 flex-col bg-sand lg:block lg:h-dvh lg:min-h-160 lg:overflow-hidden">
            <div className="relative aspect-[16/11] w-full sm:aspect-video lg:absolute lg:inset-0 lg:aspect-auto">
                {SKIN_IDS.map((id) => (
                    <Image key={id} src={HERO_ART[id].render} alt={id === skin ? HERO_ART[id].alt : ""} fill sizes="100vw" quality={90}
                        loading="eager" fetchPriority={id === skin ? "high" : "low"} aria-hidden={id !== skin}
                        className={`object-cover object-[76%_50%] transition-opacity duration-300 motion-reduce:transition-none ${id === skin ? "opacity-100" : "opacity-0"}`} />
                ))}
            </div>

            <div className="flex flex-1 flex-col px-[clamp(20px,5.5vw,80px)] lg:relative pt-6 sm:pt-8 lg:absolute lg:top-[clamp(28px,7vh,56px)] lg:bottom-[clamp(28px,8vh,64px)] lg:left-0 lg:w-[calc(470px+clamp(20px,5.5vw,80px))] lg:p-0 lg:pl-[clamp(20px,5.5vw,80px)]">
                <Link href={backHref}
                    className="absolute top-4 left-[clamp(20px,5.5vw,80px)] z-10 inline-flex min-h-11.5 items-center gap-2.5 self-start rounded-xl lg:static bg-paper pr-4.5 pl-3 font-bold text-ink shadow-[0_4px_0_var(--color-edge)] transition-transform hover:-translate-y-px">
                    <BackIcon />{from ? "Back to game" : "Title"}
                </Link>
                <span className={`${eyebrow} text-sky-deep lg:mt-[clamp(20px,5vh,44px)]`}>Choose your hero</span>
                <h1 className="mt-2 font-display text-[clamp(40px,4.5vw,64px)] leading-none">Who&apos;s jumping today?</h1>

                <div ref={group} role="radiogroup" aria-label="Hero" className="mt-[clamp(20px,4vh,34px)] flex flex-col gap-3 sm:gap-4">
                    {SKIN_IDS.map((id) => {
                        const on = id === skin
                        return (
                            <button key={id} ref={(el) => { radios.current[id] = el }} type="button" role="radio" aria-checked={on}
                                tabIndex={on ? 0 : -1} onClick={() => setSkin(id)} className={`${block(on)} py-2.5 sm:py-3.5`}>
                                <span className="size-10 shrink-0 rounded-xl shadow-[inset_0_-5px_0_rgb(0_0_0/0.18)]" style={{ background: HERO_ART[id].color }} />
                                <span className="flex flex-col">
                                    <span className="text-[28px] leading-tight">{SKINS[id].name}</span>
                                    <span className="font-sans text-[15px] leading-snug text-[#4a4636]">{HERO_ART[id].line}</span>
                                </span>
                            </button>
                        )
                    })}
                </div>

                <div className="sticky bottom-0 z-10 -mx-[clamp(20px,5.5vw,80px)] mt-8 flex flex-wrap items-center gap-5 bg-sand/90 px-[clamp(20px,5.5vw,80px)] pt-4 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur-md lg:static lg:mx-0 lg:mt-auto lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                    <Link href={playHref} className={btnGo}>Play as {SKINS[skin].name}<PlayIcon /></Link>
                    <span className="hidden text-[15px] leading-snug font-semibold sm:inline">{level.replace(/^level-(\d+)$/, "Level $1")}<br />{LEVELS[level].name}</span>
                </div>
            </div>

            <div className="absolute right-14 bottom-12 hidden items-center gap-5.5 rounded-2xl bg-paper/85 px-4 py-2.5 text-[15px] font-semibold lg:flex">
                <span className="flex items-center gap-2"><kbd className={keycap}>↑</kbd><kbd className={keycap}>↓</kbd>Switch</span>
                <span className="flex items-center gap-2"><kbd className={keycap}>Enter</kbd>Play</span>
                <span className="flex items-center gap-2"><kbd className={keycap}>Esc</kbd>Back</span>
            </div>
        </div>
    )
}

/** Reads `?from=<level>` (the level whose pause menu opened this screen) so Back and Play return there. */
function ScreenFromParams() {
    const from = useSearchParams().get("from")
    return <Screen from={from && isLevelId(from) ? from : null} />
}

export default function CharacterSelect() {
    return (
        <Suspense fallback={<Screen from={null} />}>
            <ScreenFromParams />
        </Suspense>
    )
}
