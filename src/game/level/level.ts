export const LEVELS = {
    "level-1": {model: "/models/level-1.glb", scene: "Level_01"},
} as const

export type LevelId = keyof typeof LEVELS

export const isLevelId = (id: string): id is LevelId => id in LEVELS