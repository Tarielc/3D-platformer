import {Howl} from "howler"
import { useSettingsStore } from "../store/settingsStore"

const SFX = {
    jump:       { src: "/audio/jump.mp3",       volume: 0.5 },
    land:       { src: "/audio/land.mp3",       volume: 0.4 },
    pickup:     { src: "/audio/pickup.mp3",     volume: 0.6 },
    checkpoint: { src: "/audio/checkpoint.mp3", volume: 0.7 },
    spring:     { src: "/audio/spring.mp3",     volume: 0.7 },
    fuse:       { src: "/audio/fuse.mp3",       volume: 1.0 },
    explosion:  { src: "/audio/explosion.mp3",  volume: 0.8 },
    death:      { src: "/audio/death.mp3",      volume: 0.6 },
    complete:   { src: "/audio/complete.mp3",   volume: 0.8 }
} as const

export type SfxId = keyof typeof SFX

const sounds = new Map<SfxId, Howl>()


function sound(id:SfxId){
    let howl = sounds.get(id)
    if(!howl) sounds.set(id, (howl = new Howl({src: [SFX[id].src]})))
    return howl
}

export function preloadSfx() {
    for (const id of Object.keys(SFX) as SfxId[]) sound(id)
}

export function playSfx(id: SfxId, {volume = 1, pitchJitter = 0.06} = {}) {
    const {sfxVolume} = useSettingsStore.getState()
    if (sfxVolume <= 0) return
    const howl = sound(id)
    const playId = howl.play()
    howl.volume(SFX[id].volume * volume * sfxVolume, playId)
    howl.rate(1 + (Math.random() * 2 - 1) * pitchJitter, playId)
}

const FADE_MS = 800
let music: {src:string, howl: Howl} | null = null

// A screen that leaves only "releases" the music; it stops after this grace period unless the
// next screen asks for the same track, which then just keeps playing (e.g. level 1 -> level 2).
const RELEASE_GRACE_MS = 1000
let releaseTimer: ReturnType<typeof setTimeout> | undefined

export function playMusic(src:string, volume:number) {
    clearTimeout(releaseTimer)
    if (music?.src === src) return
    stopMusic()
    const howl = new Howl({src: [src], loop:true, volume:0})
    howl.play()
    howl.fade(0, volume, FADE_MS)
    music = {src, howl}
}

export function setMusicVolume(volume:number, ms=300) {
    music?.howl.fade(music.howl.volume(), volume, ms)
}

/** Call when a screen that played music goes away. Stops the music unless it's reclaimed soon. */
export function releaseMusic() {
    clearTimeout(releaseTimer)
    releaseTimer = setTimeout(stopMusic, RELEASE_GRACE_MS)
}

export function stopMusic(){
    clearTimeout(releaseTimer)
    const current = music
    music = null
    if(!current) return
    current.howl.fade(current.howl.volume(), 0, FADE_MS)
    current.howl.once("fade", () => current.howl.unload())
}
