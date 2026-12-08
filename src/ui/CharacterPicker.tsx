"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef } from "react"
import { DEFAULT_SKIN_ID, SKINS, type SkinId, useSettingsStore } from "@/game/store/settingsStore"
import { HERO_ART } from "./heroes"
import { PlayIcon } from "./icons"
import { btnPrimary } from "./styles"
import { useHydrated } from "./useHydrated"

const SKIN_IDS = Object.keys(SKINS) as SkinId[]

function useSkin() {
    const hydrated = useHydrated()
    const stored = useSettingsStore((s) => s.skin)
    return hydrated ? stored : DEFAULT_SKIN_ID
}

/** "Play as <hero>" for the hero currently picked. */
export function PlayAsLink({ level }: { level: string }) {
    const skin = useSkin()
    return <Link href={`/play/${level}`} className={btnPrimary}><PlayIcon />Play as {SKINS[skin].name}</Link>
}

/** Home-page hero cards. Picking one saves it as the skin used in game. */
export default function CharacterPicker() {
    const skin = useSkin()
    const setSkin = useSettingsStore((s) => s.setSkin)
    const cards = useRef<Partial<Record<SkinId, HTMLButtonElement | null>>>({})
    const row = useRef<HTMLDivElement>(null)

    // On phones the cards are a sideways row: keep the picked hero in view (a no-op for the grid).
    useEffect(() => {
        const list = row.current, card = cards.current[skin]
        if (!list || !card || list.scrollWidth <= list.clientWidth) return
        const left = card.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft
        list.scrollTo({ left: left - parseFloat(getComputedStyle(list).scrollPaddingLeft || "0"), behavior: "smooth" })
    }, [skin])

    // Arrow keys move between the cards and pick the hero, like the hero select screen.
    const onKeyDown = (e: React.KeyboardEvent) => {
        const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
        if (!step) return
        e.preventDefault()
        const next = SKIN_IDS[(SKIN_IDS.indexOf(skin) + step + SKIN_IDS.length) % SKIN_IDS.length]
        setSkin(next)
        cards.current[next]?.focus()
    }

    return (
        <div ref={row} role="radiogroup" aria-label="Hero" onKeyDown={onKeyDown}
            className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pt-2 pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] sm:gap-8 sm:overflow-visible sm:p-0">
            {SKIN_IDS.map((id) => {
                const on = id === skin
                return (
                    <button
                        key={id}
                        ref={(el) => { cards.current[id] = el }}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        tabIndex={on ? 0 : -1}
                        onClick={() => setSkin(id)}
                        className={`group flex w-[80%] shrink-0 cursor-pointer snap-start flex-col overflow-hidden rounded-3xl sm:w-auto bg-white text-left transition-transform duration-150 hover:-translate-y-1 motion-reduce:transition-none ${
                            on
                                ? "shadow-[0_0_0_4px_var(--color-sun),0_6px_0_4px_var(--color-sun-deep),0_20px_40px_rgb(27_36_64/0.14)]"
                                : "shadow-[0_6px_0_var(--color-edge-soft),0_20px_40px_rgb(27_36_64/0.1)]"
                        }`}
                    >
                        <span className="relative block h-56 overflow-hidden bg-sand sm:h-85">
                            {/* The render frames the hero at ~72% across; pin that point to the middle of the card. */}
                            <Image src={HERO_ART[id].render} alt="" width={3200} height={1800} sizes="(min-width: 1024px) 760px, 180vw" quality={90}
                                className="absolute top-[-6%] left-1/2 h-[120%] w-auto max-w-none -translate-x-[72%]" />
                        </span>
                        <span className="flex items-center justify-between gap-3 px-5 pt-4.5 pb-5.5 sm:px-6.5 sm:pt-5.5 sm:pb-6.5">
                            <span className="flex flex-col">
                                <span className="font-display text-[30px] leading-tight">{SKINS[id].name}</span>
                                <span className="text-muted">{HERO_ART[id].line}</span>
                            </span>
                            <span className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold ${on ? "bg-sun text-ink" : "bg-sky-tint text-sky-deep"}`}>
                                {on ? "Selected" : "Pick"}
                            </span>
                        </span>
                    </button>
                )
            })}
        </div>
    )
}
