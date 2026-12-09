"use client"

import { use, useState } from "react"
import dynamic from "next/dynamic"
import Hud from "./hud/Hud"
import { isLevelId } from "./level/level"
import GameAudio from "./audio/GameAudio"

const Game = dynamic(() => import("./Game"), {
    ssr: false,
    loading: () => <div className="grid h-dvh place-items-center text-subtle">Loading level…</div>
})

const levelName = (id: string) => id.replace(/^level-(\d+)$/, "Level $1")

export default function GameClient({ level }: { level: Promise<string> }) {
    const levelId = use(level)
    // Bumping the key remounts the game, which resets the level from scratch.
    const [run, setRun] = useState(0)

    if (!isLevelId(levelId)) return <main className="grid h-dvh place-items-center">Unknown level: {levelId}</main>

    return (
        <main className="relative h-dvh w-full overflow-hidden bg-linear-to-b from-[#8fbbe8] via-[#dfe7f0] to-[#f6dcc4]">
            <GameAudio levelId={levelId} />
            <Game key={`${levelId}-${run}`} level={levelId} />
            <Hud key={`hud-${levelId}-${run}`} levelId={levelId} levelName={levelName(levelId)} onRestart={() => setRun((r) => r + 1)} />
        </main>
    )
}
