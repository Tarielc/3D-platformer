import type { SkinId } from "@/game/store/settingsStore"

/** Presentation for each playable hero: a colour swatch, a one-liner and its Blender backdrop render. */
export const HERO_ART: Record<SkinId, { color: string, line: string, render: string, alt: string }> = {
    robot: {
        color: "#2E7FD6",
        line: "Steady, shiny, always charged.",
        render: "/art/select-robot.jpg",
        alt: "The robot stands on a green island above the clouds, next to a spring pad",
    },
    knight: {
        color: "#E5483B",
        line: "Plumed helmet, flapping cape.",
        render: "/art/select-knight.jpg",
        alt: "The knight stands on a green island above the clouds, next to a spring pad",
    },
    wizard: {
        color: "#5B4FC4",
        line: "Hat first, questions later.",
        render: "/art/select-wizard.jpg",
        alt: "The wizard stands on a green island above the clouds, next to a spring pad",
    },
}
