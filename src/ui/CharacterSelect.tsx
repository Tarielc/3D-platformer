"use client"

import { Suspense } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { DEFAULT_SKIN_ID, SKINS, type SkinId, useSettingsStore } from "@/game/store/settingsStore"
import { isLevelId, LEVEL_IDS, type LevelId } from "@/game/level/level"
import { SKIN_COLORS, SKIN_LINES } from "./art"
import { BackIcon, PlayIcon, RotateIcon } from "./icons"
import { btnPrimary, menuItem } from "./styles"
import { useHydrated } from "./useHydrated"

const CharacterPreview = dynamic(() => import("@/game/preview/CharacterPreview"), {
    ssr: false,
    loading: () => <div className="grid h-full place-items-center text-muted text-lift">Loading preview…</div>,
})

const SKIN_IDS = Object.keys(SKINS) as SkinId[]
const FIRST_LEVEL = LEVEL_IDS[0]

/** The level the player opened this screen from (`/select?from=level-2`), if any. */
function useFromLevel(): LevelId | null {
    const from = useSearchParams().get("from")
    return from && isLevelId(from) ? from : null
}

const backClass = `${menuItem} text-[22px]!`

function BackLinkView({ href }: { href: string }) {
    return <Link href={href} className={backClass}><BackIcon />Back</Link>
}

function BackLink() {
    const from = useFromLevel()
    return <BackLinkView href={from ? `/play/${from}` : "/"} />
}

function PlayLinkView({ skin, level }: { skin: SkinId, level: LevelId }) {
    return (
        <Link href={`/play/${level}`} className={`${btnPrimary} self-start`}>
            <PlayIcon />Play as {SKINS[skin].name}
        </Link>
    )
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
        <main className="relative flex min-h-dvh flex-1 flex-col overflow-hidden leading-normal">
            <Image src="/art/select.svg" alt="" fill loading="eager" sizes="100vw" className="object-cover object-[32%_50%]" />
            <div className="absolute inset-0 bg-[linear-gradient(270deg,rgb(9_28_25/0.82)_0,rgb(9_28_25/0.55)_36%,rgb(9_28_25/0)_54%)] max-md:bg-[linear-gradient(rgb(9_28_25/0.1),rgb(9_28_25/0.75)_60%)]" />

            <div className="relative grid flex-1 grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                <section aria-label="Preview" className="relative flex min-h-[min(560px,58vh)] flex-col">
                    <div className="absolute top-6 left-4 z-10 sm:left-7">
                        <Suspense fallback={<BackLinkView href="/" />}><BackLink /></Suspense>
                    </div>
                    <div className="min-h-0 flex-1 cursor-grab pt-16 active:cursor-grabbing">
                        {hydrated && <CharacterPreview skin={skin} />}
                    </div>
                    <p className="flex items-center justify-center gap-2.5 pb-6 text-[15px] font-bold text-lift">
                        <RotateIcon />Drag to rotate
                    </p>
                </section>

                <section className="flex flex-col justify-center gap-3.5 px-[max(16px,5vw)] pt-4 pb-12 md:py-16">
                    <h1 className="font-display text-[clamp(44px,4.4vw,64px)] leading-none font-bold text-glow">Choose your hero</h1>
                    <p className="mb-4 text-muted">Looks only: every hero runs and jumps the same way.</p>
                    <div role="radiogroup" aria-label="Heroes" className="flex max-w-120 flex-col gap-1.5 md:-ml-6">
                        {SKIN_IDS.map((id) => {
                            const on = id === skin
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    role="radio"
                                    aria-checked={on}
                                    onClick={() => setSkin(id)}
                                    className={`flex w-full cursor-pointer items-center gap-4 rounded-full border-2 px-6 py-3 text-left transition-colors ${
                                        on ? "border-ink/90 bg-ink/10" : "border-transparent hover:bg-ink/7"
                                    }`}
                                >
                                    <span className="size-5.5 flex-none rounded-[7px] border-2 border-ink/70" style={{ background: SKIN_COLORS[id] }} />
                                    <span className="flex min-w-0 flex-col">
                                        <span className="font-display text-[32px] leading-[1.15] font-semibold text-lift">{SKINS[id].name}</span>
                                        <span className="text-[15px] text-muted">{SKIN_LINES[id]}</span>
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                    <div className="mt-6 flex">
                        <Suspense fallback={<PlayLinkView skin={skin} level={FIRST_LEVEL} />}>
                            <PlayLink skin={skin} />
                        </Suspense>
                    </div>
                </section>
            </div>
        </main>
    )
}
