"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { StarMark } from "./icons"
import { block } from "./styles"

export type MenuItem = { href: string, label: string, note?: string }

/**
 * Game-style title menu: the highlighted block follows the mouse and keyboard focus,
 * and the arrow keys move between items like a console menu.
 */
export default function TitleMenu({ items }: { items: MenuItem[] }) {
    const [active, setActive] = useState(0)
    const refs = useRef<(HTMLAnchorElement | null)[]>([])

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
        e.preventDefault()
        const next = (active + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length
        refs.current[next]?.focus()
    }

    return (
        <nav aria-label="Main menu" onKeyDown={onKeyDown} className="flex w-full max-w-95 flex-col gap-4">
            {items.map((item, i) => {
                const on = i === active
                return (
                    <Link key={item.href} href={item.href} ref={(el) => { refs.current[i] = el }}
                        onFocus={() => setActive(i)} onMouseEnter={() => setActive(i)}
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
