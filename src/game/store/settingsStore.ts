import { create } from "zustand"
import { persist } from "zustand/middleware"

export const SKINS = {
    "robot": {name: "Robot", path: "/models/robot.glb"},
    "knight": {name: "Knight", path: "/models/knight.glb"},
    "wizard": {name: "Wizard", path: "/models/wizard.glb"},
}
export type SkinId = keyof typeof SKINS
export const isSkinId = (id: string): id is SkinId => id in SKINS
export const DEFAULT_SKIN_ID = "robot"

type Settings = {
    skin: SkinId,
    musicVolume: number,
    sfxVolume: number,
    setSkin: (s:SkinId) => void,
    setMusicVolume: (v:number) => void,
    setSfxVolume: (v:number) => void
}

export const useSettingsStore = create<Settings>()(
    persist((set) => ({
        skin: DEFAULT_SKIN_ID,
        musicVolume: 0.5,
        sfxVolume: 0.8,
        setSkin: (skin) => set({skin}),
        setMusicVolume: (musicVolume) => set({musicVolume}),
        setSfxVolume: (sfxVolume) => set({sfxVolume})
    }), {
        name: "settings"
    })
)