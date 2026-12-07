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
    setSkin: (s:SkinId) => void
}

export const useSettingsStore = create<Settings>()(
    persist((set) => ({
        skin: DEFAULT_SKIN_ID,
        setSkin: (skin) => set({skin})
    }), {
        name: "settings"
    })
)