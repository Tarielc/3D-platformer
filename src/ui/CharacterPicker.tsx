"use client"

import Image from "next/image"
import { DEFAULT_SKIN_ID, SKINS, type SkinId, useSettingsStore } from "@/game/store/settingsStore"
import { CharacterPortrait, SKIN_LINES } from "./art"
import { useHydrated } from "./useHydrated"

const SKIN_IDS = Object.keys(SKINS) as SkinId[]

/** Home-page hero cards. Picking one saves it as the skin used in game. */
export default function CharacterPicker() {
    const hydrated = useHydrated()
    const stored = useSettingsStore((s) => s.skin)
    const setSkin = useSettingsStore((s) => s.setSkin)
    const skin = hydrated ? stored : DEFAULT_SKIN_ID

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-7">
            {SKIN_IDS.map((id) => {
                const on = id === skin
                return (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSkin(id)}
                        className={`flex cursor-pointer flex-col gap-3.5 rounded-[30px] border-2 bg-forest p-3.5 pb-5 text-left transition-[transform,border-color] hover:-translate-y-1 ${
                            on ? "border-ink/90 shadow-[0_0_0_6px_rgb(246_242_230/0.08)]" : "border-transparent"
                        }`}
                    >
                        <span className="relative flex h-57.5 items-end justify-center overflow-hidden rounded-[20px] pb-9">
                            <Image src="/art/hero-card.svg" alt="" fill sizes="(min-width: 900px) 33vw, 100vw" className="object-cover object-bottom" />
                            <span className="relative"><CharacterPortrait id={id} width={150} /></span>
                        </span>
                        <span className="flex items-center justify-between gap-3 px-2.5">
                            <span className="font-display text-[30px] font-semibold">{SKINS[id].name}</span>
                            <span className={`rounded-full border-2 px-4 py-1 text-[15px] font-bold ${
                                on ? "border-ink bg-ink text-deep" : "border-ink/35 text-muted"
                            }`}>
                                {on ? "Selected" : "Select"}
                            </span>
                        </span>
                        <span className="px-2.5 text-muted">{SKIN_LINES[id]}</span>
                    </button>
                )
            })}
        </div>
    )
}
