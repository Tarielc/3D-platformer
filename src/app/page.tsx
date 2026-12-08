import Image from "next/image"
import Link from "next/link"
import { LEVEL_IDS, LEVELS } from "@/game/level/level"
import CharacterPicker from "@/ui/CharacterPicker"
import { BombIcon, CheckpointIcon, CoinIcon, SpringIcon } from "@/ui/icons"
import { btnPrimary, displayHeading, menuGroup, menuItem, menuItemSelected, scrimLeft } from "@/ui/styles"

const FIRST_LEVEL = LEVEL_IDS[0]

const TIPS = [
    { icon: <CoinIcon size={30} />, title: "Grab every pickup", body: "Gold pickups float above the trickiest jumps. The counter shows how many are left." },
    { icon: <CheckpointIcon />, title: "Checkpoints save you", body: "Touch one and a fall sends you back there instead of to the start." },
    { icon: <SpringIcon />, title: "Springs launch you", body: "Land on a spring to fly far higher than a normal jump." },
    { icon: <BombIcon />, title: "Bombs blow up", body: "Keep clear of the blast, or it is back to your last checkpoint." },
]

const LEVEL_BLURBS: Record<string, string> = {
    "level-1": "Your first flag. Hop from island to island.",
    "level-2": "Don't touch the water.",
    "level-3": "Climb all the way to the summit.",
}

const levelNumber = (id: string) => id.replace(/^level-(\d+)$/, "Level $1")

function Key({ children, className = "" }: { children: React.ReactNode, className?: string }) {
    return (
        <kbd className={`flex h-15.5 min-w-15.5 items-center justify-center rounded-2xl border-b-6 border-stone-edge bg-stone px-3.5 font-display text-2xl font-semibold ${className}`}>
            {children}
        </kbd>
    )
}

function KeyGroup({ label, children }: { label: string, children: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-2.5">
            {children}
            <span className="text-[15px] font-bold text-muted">{label}</span>
        </div>
    )
}

export default function Home() {
    return (
        <main className="flex-1 text-[17px] leading-normal">
            <section id="top" className="relative flex min-h-[max(600px,min(100svh,960px))] flex-col overflow-hidden">
                <Image src="/art/title.svg" alt="" fill loading="eager" fetchPriority="high" sizes="100vw"
                    className="object-cover object-[64%_50%]" />
                <div className={`absolute inset-0 ${scrimLeft}`} />
                <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-b from-deep/0 to-deep" />

                <div className="relative flex flex-1 flex-col justify-center gap-5 px-[max(16px,7.8vw)] py-16">
                    <h1 className="font-display text-[clamp(64px,8.6vw,124px)] leading-[0.92] font-bold tracking-[-0.02em] text-glow">
                        3D<br />Platformer
                    </h1>
                    <p className="mb-3 ml-1 max-w-110 text-[clamp(17px,1.4vw,20px)] text-soft text-lift">
                        Run, jump and hop across floating islands. Grab the gold, dodge the bombs, reach the flag.
                    </p>
                    <nav aria-label="Title menu" className={`${menuGroup} -ml-6`}>
                        <Link href={`/play/${FIRST_LEVEL}`} className={menuItemSelected}>
                            Play <small className="font-sans text-base font-bold text-muted [text-shadow:none]">Level 1</small>
                        </Link>
                        <Link href="/select" className={menuItem}>Choose hero</Link>
                        <a href="#how" className={menuItem}>How to play</a>
                        <a href="#levels" className={menuItem}>Levels</a>
                    </nav>
                </div>
                <p className="relative px-[max(16px,7.8vw)] pb-10 text-[15px] text-muted">Plays right in your browser, no install.</p>
            </section>

            <section id="heroes" className="scroll-mt-4 px-[max(16px,7.8vw)] pt-18 pb-24">
                <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
                    <h2 className={`${displayHeading} text-[clamp(40px,4vw,56px)]`}>Choose your hero</h2>
                    <p className="mb-1.5 text-muted">Looks only: every hero runs and jumps the same way.</p>
                </div>
                <CharacterPicker />
            </section>

            <section id="how" className="scroll-mt-4 bg-canopy px-[max(16px,7.8vw)] py-24">
                <div className="grid grid-cols-1 items-start gap-x-18 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
                    <div className="flex flex-col gap-7">
                        <h2 className={`${displayHeading} text-[clamp(40px,4vw,56px)]`}>How to play</h2>
                        <div className="flex flex-wrap items-end gap-4.5">
                            <KeyGroup label="move">
                                <div className="grid grid-cols-[repeat(3,62px)] gap-2.5" aria-label="W, A, S and D keys">
                                    <span /><Key>W</Key><span />
                                    <Key>A</Key><Key>S</Key><Key>D</Key>
                                </div>
                            </KeyGroup>
                            <KeyGroup label="jump"><Key className="w-37.5">Space</Key></KeyGroup>
                            <KeyGroup label="pause"><Key>Esc</Key></KeyGroup>
                        </div>
                        <p className="text-muted">Move with WASD or the arrow keys. Space to jump, hold it to jump higher. Esc pauses the game.</p>
                    </div>
                    <ul className="flex flex-col gap-6.5 pt-2.5">
                        {TIPS.map((t) => (
                            <li key={t.title} className="flex items-start gap-4.5">
                                <span className="grid size-19 flex-none place-items-center rounded-3xl bg-forest">{t.icon}</span>
                                <div className="min-w-0">
                                    <h3 className="mt-1 mb-1 font-display text-[23px] font-semibold">{t.title}</h3>
                                    <p className="text-muted">{t.body}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section id="levels" className="scroll-mt-4 px-[max(16px,7.8vw)] py-24">
                <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
                    <h2 className={`${displayHeading} text-[clamp(40px,4vw,56px)]`}>Levels</h2>
                    <p className="mb-1.5 text-muted">Three worlds, one flag each.</p>
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-7">
                    {LEVEL_IDS.map((id) => (
                        <article key={id} className="flex flex-col gap-4 rounded-[30px] bg-forest p-3.5 pb-6">
                            <div className="relative h-55 overflow-hidden rounded-[20px]">
                                <Image src={`/art/${id}.svg`} alt="" fill sizes="(min-width: 900px) 33vw, 100vw" className="object-cover" />
                            </div>
                            <div className="flex flex-1 flex-col gap-1.5 px-2.5">
                                <span className="text-[15px] font-bold text-muted">{levelNumber(id)}</span>
                                <h3 className="font-display text-[30px] leading-[1.1] font-semibold">{LEVELS[id].name}</h3>
                                <p className="mb-2.5 text-muted">{LEVEL_BLURBS[id] ?? LEVELS[id].blurb}</p>
                                <Link href={`/play/${id}`} className={`${btnPrimary} mt-auto self-start px-6.5 py-3 text-xl`}
                                    aria-label={`Play ${LEVELS[id].name}`}>Play</Link>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-stone px-[max(16px,7.8vw)] pt-9 pb-11 text-muted">
                <span>
                    <span className="mr-3.5 font-display text-[22px] font-semibold text-ink">3D Platformer</span>
                    Built with React Three Fiber and Rapier.
                </span>
                <a href="#top" className="font-bold text-ink underline-offset-4 hover:underline">Back to the title</a>
            </footer>
        </main>
    )
}
