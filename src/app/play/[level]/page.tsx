import { Suspense } from "react"
import GameClient from "@/game/GameClient"

// With Cache Components on, `params` must not be awaited outside <Suspense>.
// Pass the promise down; GameClient resolves it with `use()` inside the boundary.
export default function PlayPage({ params }: { params: Promise<{ level: string }> }) {
    const level = params.then((p) => p.level)
    return (
        <Suspense fallback={<div className="grid h-dvh place-items-center">Loading...</div>}>
            <GameClient level={level} />
        </Suspense>
    )
}
