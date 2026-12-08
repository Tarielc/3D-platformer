import {create} from "zustand"
import { Vec3 } from "../config/tuning"

type GameState = {
    paused: boolean,
    collected: ReadonlySet<string>,
    totalPickups: number,
    spawn: Vec3 | null,
    checkpoint: Vec3 | null,
    deaths: number,
    /** Bumped on every respawn (a fall or "restart from checkpoint"); the player listens to it. */
    respawns: number,
    /** Seconds of unpaused play in this run. */
    elapsed: number,
    levelComplete: boolean,
    togglePause: () => void,
    setPaused: (paused: boolean) => void,
    collect: (id: string) => void,
    setTotalPickups: (n: number) => void,
    setSpawn: (p: Vec3) => void,
    setCheckpoint: (p: Vec3) => void,
    die: () => void,
    respawn: () => void,
    tick: (dt: number) => void,
    completeLevel: () => void,
    resetLevel: () => void,
}

export const useGameStore = create<GameState>((set) => ({
    paused: false,
    collected: new Set(),
    totalPickups: 0,
    spawn: null,
    checkpoint: null,
    deaths: 0,
    respawns: 0,
    elapsed: 0,
    levelComplete: false,
    togglePause: () => set((s) => (s.levelComplete ? s : {paused: !s.paused})),
    setPaused: (paused) => set({paused}),
    collect: (id) =>
        set((s) => (s.collected.has(id) ? s : {collected: new Set(s.collected).add(id) })),
    setTotalPickups: (totalPickups) => set({totalPickups}),
    setSpawn: (spawn) => (set({spawn})),
    setCheckpoint: (checkpoint) => set({checkpoint}),
    die: () => set((s) => ({ deaths: s.deaths + 1, respawns: s.respawns + 1})),
    respawn: () => set((s) => ({ respawns: s.respawns + 1, paused: false })),
    tick: (dt) => set((s) => ({ elapsed: s.elapsed + dt })),
    completeLevel: () => set({levelComplete: true, paused: false}),
    resetLevel: () => set({
        collected: new Set(), totalPickups: 0, spawn: null, checkpoint: null,
        deaths: 0, respawns: 0, elapsed: 0, levelComplete: false, paused: false,
    })
}))
