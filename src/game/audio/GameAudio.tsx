"use client"

import { useEffect } from "react"
import { LevelId, LEVELS } from "../level/level"
import { useGameStore } from "../store/gameStore"
import { useSettingsStore } from "../store/settingsStore"
import { playMusic, playSfx, preloadSfx, releaseMusic, setMusicVolume } from "./sound"
import { events } from "../events"

const DUCKED = 0.3
const HARD_LANDING = 20

const sameSpot = (a:readonly number[] | null, b:readonly number[] | null) =>
    !!a && !!b && a.every((v, i) => v === b[i])


export default function GameAudio({levelId}:{levelId:LevelId}) {
    const musicVolume = useSettingsStore((s) => s.musicVolume)
    const ducked = useGameStore((s) => s.paused || s.levelComplete)
    useEffect(() => {preloadSfx()}, [])

    useEffect(() => {
        playMusic(LEVELS[levelId].music, useSettingsStore.getState().musicVolume)
        // Not stopMusic(): if the next level uses the same track, it keeps playing
        return () => releaseMusic()
    }, [levelId])

    useEffect(() => {
        setMusicVolume(musicVolume * (ducked ? DUCKED : 1))
    }, [musicVolume, ducked])

    useEffect(() => useGameStore.subscribe((s, prev) => {
        if(s.collected.size > prev.collected.size) playSfx("pickup")
        if(s.deaths > prev.deaths) playSfx("death")
        if(s.checkpoint && !sameSpot(s.checkpoint, prev.checkpoint)) playSfx("checkpoint")
        if(s.levelComplete && !prev.levelComplete) playSfx("complete", {pitchJitter:0})
    }), [])

    useEffect(() => {
        const offs = [
            events.on("jump", () => playSfx("jump")),
            events.on("land", ({ speed }) => playSfx("land", { volume: Math.min(1, 0.3 + speed / HARD_LANDING) })),
            events.on("launch", () => playSfx("spring")),
            events.on("fuse", () => playSfx("fuse")),
            events.on("explosion", () => playSfx("explosion", { pitchJitter: 0.1 })),
        ]
        return () => offs.forEach((off) => off())
    }, [])

    return null
}