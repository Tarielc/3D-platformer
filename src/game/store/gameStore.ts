import {create} from "zustand"
import { Vec3 } from "../config/tuning"

type GameState = {
    paused: boolean,
    collected: ReadonlySet<string>,
    spawn: Vec3 | null,
    checkpoint: Vec3 | null,
    deaths: number,
    levelComplete: boolean,
    togglePause: () => void,
    collect: (id: string) => void,
    setSpawn: (p: Vec3) => void,
    setCheckpoint: (p: Vec3) => void,
    die: () => void,
    completeLevel: () => void,
    resetLevel: () => void,
}

export const useGameStore = create<GameState>((set) => ({
    paused: false,
    collected: new Set(),
    spawn: null,
    checkpoint: null,
    deaths: 0,
    levelComplete: false,
    togglePause: () => set((s) => ({paused: !s.paused})),
    collect: (id) =>
        set((s) => (s.collected.has(id) ? s : {collected: new Set(s.collected).add(id) })),
    setSpawn: (spawn) => (set({spawn})),
    setCheckpoint: (checkpoint) => set({checkpoint}),
    die: () => set((s) => ({ deaths: s.deaths + 1})),
    completeLevel: () => set({levelComplete: true}),
    resetLevel: () => set({collected: new Set(), spawn: null, checkpoint: null, deaths: 0, levelComplete: false})
}))