"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { StarMark } from "./icons"
import { block } from "./styles"

export type MenuItem = { href: string, label: string, note?: string }

/**
 * Game-style title menu: the highlighted block follows the mouse and keyboard focus,
 * and the arrow keys move between items like a console menu. The keys work straight
 * away, without clicking or tabbing into the menu first, while the menu is on screen.
 */
export default function TitleMenu({ items }: { items: MenuItem[] }) {
    const [active, setActive] = useState(0)
    const activeRef = useRef(0)
    const nav = useRef<HTMLElement>(null)
    const refs = useRef<(HTMLAnchorElement | null)[]>([])

    const highlight = (i: number) => { activeRef.current = i; setActive(i) }

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
            const menu = nav.current
            if (!menu) return
            const focused = document.activeElement
            const idle = !focused || focused === document.body
            // Leave keys alone while something else on the page has focus, or the menu is scrolled away.
            if (!idle && !menu.contains(focused)) return
            const box = menu.getBoundingClientRect()
            if (box.bottom < 0 || box.top > window.innerHeight) return

            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault()
                const step = e.key === "ArrowDown" ? 1 : items.length - 1
                refs.current[(activeRef.current + step) % items.length]?.focus()
            } else if (e.key === "Enter" && idle) {
                // A focused link handles Enter itself; this covers the idle page.
                e.preventDefault()
                refs.current[activeRef.current]?.click()
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [items.length])

    return (
        <nav ref={nav} aria-label="Main menu" className="flex w-full max-w-95 flex-col gap-4">
            {items.map((item, i) => {
                const on = i === active
                return (
                    <Link key={item.href} href={item.href} ref={(el) => { refs.current[i] = el }}
                        onFocus={() => highlight(i)} onMouseEnter={() => highlight(i)}
                        className={`${block(on)} focus-visible:outline-offset-4`}>
                        <StarMark className={`shrink-0 transition-opacity ${on ? "opacity-100" : "opacity-0"}`} />
                        {item.label}
                        {item.note && <small className="ml-auto font-sans text-[15px] font-semibold text-[#5a4520]">{item.note}</small>}
                    </Link>
                )
            })}
        </nav>
    )
}
