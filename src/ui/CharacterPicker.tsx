"use client"

import { DEFAULT_SKIN_ID, SKINS, type SkinId, useSettingsStore } from "@/game/store/settingsStore"
import { CharacterPortrait } from "./art"
import { useHydrated } from "./useHydrated"

const SKIN_IDS = Object.keys(SKINS) as SkinId[]

/** Home-page hero cards. Picking one saves it as the skin used in game. */
export default function CharacterPicker() {
    const hydrated = useHydrated()
    const stored = useSettingsStore((s) => s.skin)
    const setSkin = useSettingsStore((s) => s.setSkin)
    const skin = hydrated ? stored : DEFAULT_SKIN_ID

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6">
            {SKIN_IDS.map((id) => {
                const on = id === skin
                return (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSkin(id)}
                        className={`flex cursor-pointer flex-col gap-4 rounded-3xl border-[3px] bg-raised p-5 text-left transition-transform hover:-translate-y-1 ${
                            on ? "border-sun shadow-[0_6px_0_var(--color-sun-deep)]" : "border-transparent shadow-[0_6px_0_var(--color-abyss)]"
                        }`}
                    >
                        <span className="flex h-50 items-center justify-center rounded-2xl bg-night">
                            <CharacterPortrait id={id} />
                        </span>
                        <span className="flex items-center justify-between gap-3">
                            <span className="font-display text-[26px] font-extrabold">{SKINS[id].name}</span>
                            <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${on ? "bg-sun text-sun-ink" : "bg-night text-muted"}`}>
                                {on ? "Selected" : "Select"}
                            </span>
                        </span>
                    </button>
                )
            })}
        </div>
    )
}
