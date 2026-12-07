"use client"

import { use } from "react"
import dynamic from "next/dynamic"

const Game = dynamic(() => import("./Game"), {
    ssr: false,
    loading: () => <div className="grid h-dvh place-items-center">Loading...</div>
})


export default function GameClient({ level }: { level: Promise<string> }) {
    const levelId = use(level)
    return (
        <main className="h-dvh w-dvw">
            <Game level={levelId} />
        </main>
    )
}
