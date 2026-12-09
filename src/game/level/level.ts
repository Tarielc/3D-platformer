export const LEVELS = {
    "level-1": {model: "/models/level-1.glb", scene: "Level_01", name: "Floating islands", blurb: "your first flag", music: "/audio/music.mp3"},
    "level-2": {model: "/models/level-2.glb", scene: "Level_02", name: "Pipeline Lagoon", blurb: "don't touch the water", music: "/audio/music.mp3"},
    "level-3": {model: "/models/level-3.glb", scene: "Level_03", name: "Rainbow Tower", blurb: "climb to the summit", music: "/audio/music.mp3"},
} as const

export type LevelId = keyof typeof LEVELS
export const LEVEL_IDS = Object.keys(LEVELS) as LevelId[]
export const isLevelId = (id: string): id is LevelId => id in LEVELS

export function nextLevel(id: string):LevelId|null{
    const i = LEVEL_IDS.indexOf(id as LevelId)
    return i >= 0 &&
        i < LEVEL_IDS.length - 1
            ? LEVEL_IDS[i+1]
            : null
}