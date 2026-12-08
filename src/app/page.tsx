import Image from "next/image"
import Link from "next/link"
import { LEVEL_IDS, LEVELS } from "@/game/level/level"
import CharacterPicker, { PlayAsLink } from "@/ui/CharacterPicker"
import { BombIcon, FlagIcon, LogoBlocks, SpringIcon, StarIcon } from "@/ui/icons"
import { btnPrimary, eyebrow, keycap, logoText } from "@/ui/styles"
import TitleMenu from "@/ui/TitleMenu"

const FIRST_LEVEL = LEVEL_IDS[0]

const MENU = [
    { href: `/play/${FIRST_LEVEL}`, label: "Play", note: "Level 1" },
    { href: "/select", label: "Choose hero" },
    { href: "#how", label: "How to play" },
    { href: "#levels", label: "Levels" },
]

const TIPS = [
    { icon: <StarIcon />, tint: "bg-sun-tint", title: "Grab every pickup", body: "Stars and gems float over the trickier jumps. The counter shows how many are left." },
    { icon: <FlagIcon size={30} className="text-leaf-deep" />, tint: "bg-leaf-tint", title: "Checkpoints save you", body: "Touch one and a fall sends you back there instead of to the start." },
    { icon: <SpringIcon className="text-sky-deep" />, tint: "bg-sky-tint", title: "Springs launch you", body: "Land on a spring pad to fly far higher than a normal jump." },
    { icon: <BombIcon className="text-ember" />, tint: "bg-ember-tint", title: "Bombs go off", body: "Keep clear of the blast, or it is back to your last checkpoint." },
]

const LEVEL_ART: Record<string, { blurb: string, alt: string }> = {
    "level-1": { blurb: "Your first flag. Hop from island to island.", alt: "A chain of floating platforms above the clouds" },
    "level-2": { blurb: "Don't touch the water.", alt: "Platforms, pipes and towers rising out of a blue lagoon" },
    "level-3": { blurb: "Climb all the way to the summit.", alt: "A block maze below a tall tower topped with a finish arch" },
}

const levelNumber = (id: string) => id.replace(/^level-(\d+)$/, "Level $1")

const sectionPad = "mx-auto box-border max-w-360 px-[clamp(20px,5.5vw,80px)]"

function Key({ children, wide = false }: { children: React.ReactNode, wide?: boolean }) {
    return (
        <kbd className={`flex h-16 items-center justify-center rounded-2xl font-display ${
            wide ? "w-55 bg-sun text-[22px] text-ink shadow-[0_6px_0_var(--color-sun-deep)]" : "w-16 bg-white text-[26px] text-ink shadow-[0_6px_0_var(--color-edge-soft)]"
        }`}>{children}</kbd>
    )
}

/** The on-screen controls as they look in game, shown instead of the keys on touch screens. */
function TouchHint() {
    return (
        <>
            <div className="hidden items-center justify-between gap-6 pointer-coarse:flex" aria-hidden="true">
                <span className="relative flex size-28 items-center justify-center rounded-full bg-snow/15 ring-2 ring-snow/60">
                    <span className="size-14 translate-x-3 -translate-y-2 rounded-full bg-paper shadow-[0_4px_0_var(--color-edge)]" />
                </span>
                <span className="flex size-24 items-center justify-center rounded-full bg-sun font-display text-2xl text-ink shadow-[0_6px_0_var(--color-sun-deep)]">Jump</span>
            </div>
            <p className="hidden text-mist pointer-coarse:block">Drag anywhere on the left half to move · tap Jump · the pause button is top right</p>
        </>
    )
}

export default function Home() {
    return (
        <div className="flex-1 overflow-x-hidden text-[17px] leading-normal">
            <section id="top" className="relative h-[clamp(640px,100svh,960px)] overflow-hidden">
                <Image src="/art/title.jpg" alt="" fill loading="eager" fetchPriority="high" sizes="100vw" quality={90}
                    className="object-cover object-[88%_40%] sm:object-[62%_40%]" />
                <div className="absolute inset-x-0 bottom-0 h-38 bg-linear-to-b from-cream/0 to-cream" />
                <div className={`${sectionPad} relative flex h-full flex-col pt-[clamp(32px,6vh,60px)] pb-[clamp(40px,8vh,72px)]`}>
                    <div className="flex flex-col items-start gap-3.5">
                        <LogoBlocks />
                        <h1 className={`${logoText} text-[clamp(64px,8vw,112px)] leading-[0.9]`}>3D<br />Platformer</h1>
                    </div>

                    <div className="mt-[clamp(28px,6vh,56px)]">
                        <TitleMenu items={MENU} />
                    </div>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
                        <span className="text-sm font-semibold text-ink/75">Three levels · three heroes · plays in your browser</span>
                        <div className="hidden items-center gap-5.5 rounded-2xl bg-paper/85 px-4 py-2.5 text-[15px] font-semibold md:flex">
                            <span className="flex items-center gap-2"><kbd className={keycap}>↑</kbd><kbd className={keycap}>↓</kbd>Move</span>
                            <span className="flex items-center gap-2"><kbd className={keycap}>Enter</kbd>Select</span>
                        </div>
                    </div>
                </div>
            </section>

            <main>
                <section id="heroes" className={`${sectionPad} scroll-mt-4 pt-10 pb-18 sm:pb-28`}>
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-6 sm:mb-10">
                        <div className="flex max-w-160 flex-col gap-2.5">
                            <span className={`${eyebrow} text-sky`}>Heroes</span>
                            <h2 className="font-display text-[clamp(44px,5vw,60px)] leading-none">Pick who makes the jump</h2>
                            <p className="text-[19px] text-muted">All three run and jump the same. Choose the one you like looking at; you can swap any time from the pause menu.</p>
                        </div>
                        <PlayAsLink level={FIRST_LEVEL} />
                    </div>
                    <CharacterPicker />
                </section>

                <section id="how" className="scroll-mt-4 bg-ink text-snow">
                    <div className={`${sectionPad} grid grid-cols-1 items-start gap-12 py-18 sm:gap-16 sm:py-26 lg:grid-cols-[5fr_7fr] lg:gap-18`}>
                        <div className="flex flex-col gap-7">
                            <span className={`${eyebrow} text-sun`}>How to play</span>
                            <h2 className="font-display text-[clamp(44px,5vw,60px)] leading-none">Run, jump, reach the flag</h2>
                            <div className="flex flex-wrap items-end gap-7 pointer-coarse:hidden">
                                <div className="grid grid-cols-[repeat(3,64px)] gap-2.5" aria-label="W, A, S and D keys">
                                    <span /><Key>W</Key><span />
                                    <Key>A</Key><Key>S</Key><Key>D</Key>
                                </div>
                                <Key wide>Space</Key>
                            </div>
                            <p className="text-mist pointer-coarse:hidden">WASD or the arrow keys to move · Space to jump · Esc to pause</p>
                            <TouchHint />
                        </div>
                        <div className="grid grid-cols-1 gap-5.5 text-ink sm:grid-cols-2">
                            {TIPS.map((t) => (
                                <div key={t.title} className="flex flex-col gap-2.5 rounded-3xl bg-white p-6.5 shadow-[0_6px_0_var(--color-edge-soft)]">
                                    <span className={`flex size-14 items-center justify-center rounded-2xl ${t.tint}`}>{t.icon}</span>
                                    <h3 className="font-display text-2xl leading-tight">{t.title}</h3>
                                    <p className="text-muted">{t.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="levels" className={`${sectionPad} scroll-mt-4 py-18 sm:py-26`}>
                    <div className="mb-8 flex max-w-160 flex-col gap-2.5 sm:mb-10">
                        <span className={`${eyebrow} text-sky`}>Levels</span>
                        <h2 className="font-display text-[clamp(44px,5vw,60px)] leading-none">Three islands up</h2>
                        <p className="text-[19px] text-muted">Start at the bottom, or jump straight to the one you want.</p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-8">
                        {LEVEL_IDS.map((id) => (
                            <article key={id} className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_6px_0_var(--color-edge-soft),0_20px_40px_rgb(27_36_64/0.08)]">
                                <div className="relative h-57.5">
                                    <Image src={`/art/thumb-${id}.jpg`} alt={LEVEL_ART[id]?.alt ?? ""} fill sizes="(min-width: 1024px) 420px, 100vw" quality={90} className="object-cover" />
                                </div>
                                <div className="flex flex-1 flex-col gap-1.5 px-6.5 pt-5.5 pb-7">
                                    <span className={`${eyebrow} text-sky`}>{levelNumber(id)}</span>
                                    <h3 className="font-display text-[30px] leading-tight">{LEVELS[id].name}</h3>
                                    <p className="mb-3.5 text-muted">{LEVEL_ART[id]?.blurb ?? LEVELS[id].blurb}</p>
                                    <Link href={`/play/${id}`} className={`${btnPrimary} mt-auto self-start`}
                                        aria-label={`Play ${levelNumber(id)}: ${LEVELS[id].name}`}>Play</Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </main>

            <footer className={`${sectionPad} flex flex-wrap items-center justify-between gap-4 border-t-2 border-edge-soft pt-8 pb-11 text-muted`}>
                <span className="flex flex-col sm:block"><span className="mr-3.5 font-display text-2xl text-ink">3D Platformer</span>Built with React Three Fiber and Rapier.</span>
                <a href="#top" className="font-bold text-ink hover:text-sky">Back to the title</a>
            </footer>
        </div>
    )
}
