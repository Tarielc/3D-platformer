"use client"

import { Suspense } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { DEFAULT_SKIN_ID, SKINS, type SkinId, useSettingsStore } from "@/game/store/settingsStore"
import { isLevelId, LEVEL_IDS, type LevelId } from "@/game/level/level"
import { SKIN_COLORS } from "./art"
import { BackIcon, PlayIcon, RotateIcon } from "./icons"
import { btnPrimary } from "./styles"
import { useHydrated } from "./useHydrated"

const CharacterPreview = dynamic(() => import("@/game/preview/CharacterPreview"), {
    ssr: false,
    loading: () => <div className="grid h-full place-items-center text-subtle">Loading preview…</div>,
})

const SKIN_IDS = Object.keys(SKINS) as SkinId[]
const FIRST_LEVEL = LEVEL_IDS[0]

/** The level the player opened this screen from (`/select?from=level-2`), if any. */
function useFromLevel(): LevelId | null {
    const from = useSearchParams().get("from")
    return from && isLevelId(from) ? from : null
}

const backClass = "inline-flex items-center gap-2 justify-self-start py-3 font-semibold text-muted hover:text-ink"
const playClass = `${btnPrimary} px-6 py-4.5 text-xl`

function BackLink() {
    const from = useFromLevel()
    return <Link href={from ? `/play/${from}` : "/"} className={backClass}><BackIcon />Back</Link>
}

function PlayLinkView({ skin, level }: { skin: SkinId, level: LevelId }) {
    return <Link href={`/play/${level}`} className={playClass}><PlayIcon />Play as {SKINS[skin].name}</Link>
}

function PlayLink({ skin }: { skin: SkinId }) {
    const from = useFromLevel()
    return <PlayLinkView skin={skin} level={from ?? FIRST_LEVEL} />
}

export default function CharacterSelect() {
    const hydrated = useHydrated()
    const stored = useSettingsStore((s) => s.skin)
    const setSkin = useSettingsStore((s) => s.setSkin)
    const skin = hydrated ? stored : DEFAULT_SKIN_ID

    return (
        <div className="mx-auto flex w-full max-w-320 flex-1 flex-col gap-8 p-8 leading-normal">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                <Suspense fallback={<Link href="/" className={backClass}><BackIcon />Back</Link>}>
                    <BackLink />
                </Suspense>
                <h1 className="font-display text-[clamp(28px,4vw,40px)] font-extrabold tracking-[-0.02em]">Choose your hero</h1>
            </header>

            <div className="flex flex-1 flex-wrap items-stretch gap-8">
                <section aria-label="Preview" className="flex min-h-[min(560px,70vh)] min-w-0 flex-[999_1_560px] flex-col overflow-hidden rounded-4xl bg-dusk">
                    <div className="min-h-0 flex-1 cursor-grab active:cursor-grabbing">
                        {hydrated && <CharacterPreview skin={skin} />}
                    </div>
                    <p className="flex items-center justify-center gap-3 pb-6 text-sm text-subtle">
                        <RotateIcon />Drag to rotate
                    </p>
                </section>

                <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
                    <h2 id="char-list" className="text-sm font-semibold tracking-[0.08em] text-subtle uppercase">Characters</h2>
                    <div role="radiogroup" aria-labelledby="char-list" className="flex flex-col gap-4">
                        {SKIN_IDS.map((id) => {
                            const on = id === skin
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    role="radio"
                                    aria-checked={on}
                                    onClick={() => setSkin(id)}
                                    className={`flex min-h-18 w-full cursor-pointer items-center gap-4 rounded-[18px] border-[3px] px-5 text-left transition-colors ${
                                        on ? "border-sun bg-raised" : "border-transparent bg-dusk hover:bg-panel"
                                    }`}
                                >
                                    <span className="size-5 rounded-md" style={{ background: SKIN_COLORS[id] }} />
                                    <span className="flex-1 font-display text-2xl font-extrabold">{SKINS[id].name}</span>
                                    {on && <span className="text-sm text-muted">Selected</span>}
                                </button>
                            )
                        })}
                    </div>
                    <div className="mt-auto flex flex-col gap-3 pt-4">
                        <p className="text-sm text-muted">Looks only: every hero runs and jumps the same way.</p>
                        <Suspense fallback={<PlayLinkView skin={skin} level={FIRST_LEVEL} />}>
                            <PlayLink skin={skin} />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    )
}
