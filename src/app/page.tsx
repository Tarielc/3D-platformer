import Link from "next/link"
import { LEVELS } from "@/game/level/level"
import { HeroArt, LevelThumb } from "@/ui/art"
import CharacterPicker from "@/ui/CharacterPicker"
import { LockIcon, LogoMark, PlayIcon } from "@/ui/icons"
import { btnPrimary, btnSecondary, displayHeading } from "@/ui/styles"

const FIRST_LEVEL = Object.keys(LEVELS)[0]

const TIPS = [
    { title: "Hold to go higher", body: "Tap Space for a hop, hold it for a full jump.", tone: "text-sun" },
    { title: "Late jumps count", body: "Ran off the edge? You still get a split second to jump.", tone: "text-mint" },
    { title: "Early presses too", body: "Press jump just before landing and it fires on touchdown.", tone: "text-mint" },
    { title: "Checkpoints", body: "Fall off and you respawn at the last one you touched.", tone: "text-sun" },
]

const LOCKED = [
    { name: "Level 2", note: "Finish Level 1 to unlock" },
    { name: "Level 3", note: "Coming soon" },
]

function Key({ children, wide = false }: { children: React.ReactNode, wide?: boolean }) {
    return (
        <kbd className={`flex h-14 items-center justify-center rounded-[10px] font-sans text-lg font-bold ${
            wide ? "w-50 bg-sun text-base text-sun-ink shadow-[0_4px_0_var(--color-sun-deep)]" : "bg-raised shadow-[0_4px_0_var(--color-abyss)]"
        }`}>{children}</kbd>
    )
}

export default function Home() {
    return (
        <div className="flex-1 text-base leading-normal">
            <header className="mx-auto flex max-w-300 flex-wrap items-center justify-between gap-4 px-8 py-6">
                <Link href="/" className="flex items-center gap-3 text-ink no-underline">
                    <LogoMark />
                    <span className="font-display text-[22px] font-extrabold tracking-[-0.01em]">3D Platformer</span>
                </Link>
                <nav aria-label="Main" className="flex flex-wrap items-center gap-2">
                    <a href="#characters" className="hidden px-3.5 py-3 font-medium text-muted hover:text-ink sm:inline">Characters</a>
                    <a href="#how" className="hidden px-3.5 py-3 font-medium text-muted hover:text-ink sm:inline">How to play</a>
                    <a href="#levels" className="hidden px-3.5 py-3 font-medium text-muted hover:text-ink sm:inline">Levels</a>
                    <Link href={`/play/${FIRST_LEVEL}`} className={`${btnPrimary} ml-2 rounded-xl px-5.5 py-3 font-sans font-bold shadow-[0_4px_0_var(--color-sun-deep)]`}>Play</Link>
                </nav>
            </header>

            <main>
                <section className="mx-auto flex max-w-300 flex-wrap items-center gap-12 px-8 pt-12 pb-24">
                    <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-6">
                        <span className="self-start rounded-full bg-raised px-3.5 py-1.5 text-sm font-semibold text-mint">Plays in your browser · no install</span>
                        <h1 className="font-display text-[clamp(44px,4.8vw,68px)] leading-[0.98] font-extrabold tracking-[-0.03em]">
                            Run. Jump.<br />Reach the flag.
                        </h1>
                        <p className="max-w-120 text-[19px] text-muted">
                            A 3D platformer about floating islands, tight jumps and shiny pickups. Pick a hero and hop straight into Level 1.
                        </p>
                        <div className="mt-2 flex flex-wrap gap-4">
                            <Link href={`/play/${FIRST_LEVEL}`} className={`${btnPrimary} px-8 py-4 text-xl`}>
                                <PlayIcon />Play Level 1
                            </Link>
                            <Link href="/select" className={`${btnSecondary} px-7 py-4 text-lg`}>Choose character</Link>
                        </div>
                    </div>
                    <div className="min-w-0 flex-[1_1_440px]">
                        <HeroArt />
                    </div>
                </section>

                <section id="characters" className="scroll-mt-4 bg-dusk px-8 py-24">
                    <div className="mx-auto flex max-w-300 flex-col gap-10">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div className="flex flex-col gap-2">
                                <h2 className={`${displayHeading} text-[44px] leading-tight`}>Pick your hero</h2>
                                <p className="text-lg text-muted">Same jump, different style. Your pick is saved for next time.</p>
                            </div>
                            <Link href="/select" className="py-3 font-semibold text-sun hover:text-sun-soft">Open character select →</Link>
                        </div>
                        <CharacterPicker />
                    </div>
                </section>

                <section id="how" className="mx-auto flex max-w-300 scroll-mt-4 flex-wrap gap-12 px-8 py-24">
                    <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-6">
                        <h2 className={`${displayHeading} text-[44px] leading-tight`}>How to play</h2>
                        <p className="text-lg text-muted">Keyboard only. Move, jump, collect everything, touch the flag.</p>
                        <div className="mt-2 flex flex-wrap items-center gap-8">
                            <div className="grid grid-cols-[repeat(3,56px)] gap-1.5" aria-label="W, A, S and D keys">
                                <span /><Key>W</Key><span />
                                <Key>A</Key><Key>S</Key><Key>D</Key>
                            </div>
                            <Key wide>Space</Key>
                        </div>
                        <p className="text-sm text-muted">Move with WASD or the arrow keys · Space to jump · Esc to pause</p>
                    </div>
                    <div className="grid min-w-0 flex-[1_1_520px] grid-cols-1 gap-4 sm:grid-cols-2">
                        {TIPS.map((t) => (
                            <div key={t.title} className="flex flex-col gap-2 rounded-[20px] bg-panel p-6">
                                <h3 className={`font-display text-[22px] font-extrabold ${t.tone}`}>{t.title}</h3>
                                <p className="text-muted">{t.body}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section id="levels" className="scroll-mt-4 bg-dusk px-8 py-24">
                    <div className="mx-auto flex max-w-300 flex-col gap-10">
                        <h2 className={`${displayHeading} text-[44px] leading-tight`}>Levels</h2>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6">
                            <Link href={`/play/${FIRST_LEVEL}`}
                                className="flex flex-col gap-4 rounded-3xl bg-raised p-6 text-ink shadow-[0_6px_0_var(--color-abyss)] transition-transform hover:-translate-y-1">
                                <span className="flex h-35 items-center justify-center rounded-2xl bg-night"><LevelThumb /></span>
                                <span className="flex items-center justify-between">
                                    <span className="font-display text-2xl font-extrabold">Level 1</span>
                                    <span className="rounded-full bg-sun px-3 py-1.5 text-sm font-bold text-sun-ink">Play</span>
                                </span>
                                <span className="text-muted">Floating islands · your first flag</span>
                            </Link>
                            {LOCKED.map((l) => (
                                <div key={l.name} className="flex min-h-65 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-line p-6 text-center text-subtle">
                                    <LockIcon />
                                    <span className="font-semibold">{l.name}</span>
                                    <span className="text-sm">{l.note}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <footer className="mx-auto flex max-w-300 flex-wrap justify-between gap-4 px-8 py-10 text-sm text-subtle">
                <span>3D Platformer · built with React Three Fiber and Rapier</span>
                <span>Best on desktop with a keyboard</span>
            </footer>
        </div>
    )
}
