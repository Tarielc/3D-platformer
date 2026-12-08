import type { SkinId } from "@/game/store/settingsStore"

/** Each skin's main colour, matching the 3D models. */
export const SKIN_COLORS: Record<SkinId, string> = {
    robot: "#8C8FC4",
    knight: "#FF7A59",
    wizard: "#7B6CF6",
}

export const SKIN_LINES: Record<SkinId, string> = {
    robot: "Steady, shiny and always charged.",
    knight: "Plumed helmet, polished boots.",
    wizard: "Hat first, questions later.",
}

/** Flat painted portrait of a skin, feet at the bottom of the box. */
export function CharacterPortrait({ id, width = 120 }: { id: SkinId, width?: number }) {
    const height = width * 1.25
    return (
        <svg width={width} height={height} viewBox="0 0 120 150" aria-hidden="true">
            {id === "robot" && <>
                <line x1="60" y1="6" x2="60" y2="24" stroke="#5EE0C8" strokeWidth="4" />
                <circle cx="60" cy="6" r="6" fill="#FFD36B" />
                <rect x="28" y="24" width="64" height="48" rx="12" fill="#D9DBF0" />
                <rect x="38" y="38" width="44" height="18" rx="9" fill="#143834" />
                <circle cx="50" cy="47" r="4" fill="#8FE3CF" /><circle cx="70" cy="47" r="4" fill="#8FE3CF" />
                <rect x="32" y="78" width="56" height="56" rx="14" fill="#8C8FC4" />
                <path d="M74 78 a14 14 0 0 1 14 14 v28 a14 14 0 0 1 -14 14 z" fill="#6E71A6" />
                <rect x="40" y="134" width="14" height="12" rx="4" fill="#3B3F5C" />
                <rect x="66" y="134" width="14" height="12" rx="4" fill="#2C2F47" />
            </>}
            {id === "knight" && <>
                <path d="M60 4 C 80 4 86 20 74 24" fill="none" stroke="#FF7A59" strokeWidth="8" strokeLinecap="round" />
                <path d="M30 70 V 44 a30 30 0 0 1 60 0 V 70 Z" fill="#D9DBF0" />
                <path d="M70 16 a30 30 0 0 1 20 28 V70 H70 Z" fill="#B9BBD6" />
                <rect x="40" y="46" width="40" height="8" rx="4" fill="#143834" />
                <rect x="56" y="54" width="8" height="14" rx="3" fill="#143834" />
                <path d="M30 78 H 90 L 84 134 H 36 Z" fill="#8C8FC4" />
                <path d="M50 90 h20 v14 a10 10 0 0 1 -20 0 Z" fill="#FFD36B" />
                <rect x="40" y="134" width="14" height="12" rx="4" fill="#3B3F5C" />
                <rect x="66" y="134" width="14" height="12" rx="4" fill="#2C2F47" />
            </>}
            {id === "wizard" && <>
                <path d="M60 2 L 90 56 H 30 Z" fill="#7B6CF6" />
                <path d="M60 2 L 90 56 H 70 Z" fill="#5E4FD9" />
                <circle cx="66" cy="30" r="3" fill="#FFD36B" />
                <rect x="20" y="52" width="80" height="10" rx="5" fill="#5A4BD6" />
                <circle cx="60" cy="78" r="16" fill="#E9E4D6" />
                <path d="M46 84 Q 60 112 74 84 Z" fill="#F6F2E6" />
                <path d="M34 98 H 86 L 94 140 H 26 Z" fill="#7B6CF6" />
                <path d="M70 98 H86 L94 140 H74 Z" fill="#5E4FD9" />
            </>}
        </svg>
    )
}
