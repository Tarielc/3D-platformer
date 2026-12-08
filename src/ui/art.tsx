import type { SkinId } from "@/game/store/settingsStore"

/** Isometric grass block, drawn around its top-centre at (0,0). */
function Block({ x, y, scale = 1 }: { x: number, y: number, scale?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${scale})`}>
            <polygon points="0,-30 60,0 0,30 -60,0" fill="#5EE0C8" />
            <polygon points="-60,0 0,30 0,66 -60,36" fill="#2E8F86" />
            <polygon points="0,30 60,0 60,36 0,66" fill="#1F6B65" />
            <polygon points="-60,36 0,66 0,78 -60,48" fill="#6B4A3A" />
            <polygon points="0,66 60,36 60,48 0,78" fill="#4E3428" />
        </g>
    )
}

export function HeroArt() {
    return (
        <svg viewBox="0 0 560 440" className="block h-auto w-full" role="img"
            aria-label="Floating island platforms with coins, a jumping hero and a goal flag">
            <circle cx="470" cy="70" r="34" fill="#FFE08A" opacity="0.9" />
            <g fill="#C9CAEA">
                <circle cx="90" cy="60" r="2" /><circle cx="200" cy="30" r="2" />
                <circle cx="330" cy="90" r="1.5" /><circle cx="40" cy="180" r="1.5" />
            </g>
            <Block x={80} y={320} />
            <Block x={140} y={350} />
            <Block x={290} y={250} />
            <Block x={460} y={170} />
            <Block x={520} y={200} />
            <path d="M110 300 Q 200 160 290 240" fill="none" stroke="#FFC53D" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            <path d="M300 230 Q 380 90 455 160" fill="none" stroke="#FFC53D" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" opacity="0.5" />
            <g transform="translate(184 176)">
                <rect x="-17" y="-30" width="34" height="56" rx="17" fill="#F4F1FF" />
                <rect x="-10" y="-18" width="20" height="10" rx="5" fill="#12142B" />
                <circle cx="-4" cy="-13" r="2" fill="#5EE0C8" /><circle cx="5" cy="-13" r="2" fill="#5EE0C8" />
            </g>
            <g fill="#FFC53D" stroke="#B07D12" strokeWidth="3">
                <ellipse cx="290" cy="190" rx="10" ry="14" />
                <ellipse cx="330" cy="150" rx="10" ry="14" />
                <ellipse cx="370" cy="122" rx="10" ry="14" />
            </g>
            <line x1="470" y1="170" x2="470" y2="92" stroke="#F4F1FF" strokeWidth="4" strokeLinecap="round" />
            <path d="M472 94 L 512 106 L 472 120 Z" fill="#FF7A59" />
        </svg>
    )
}

export function LevelThumb() {
    return (
        <svg width="200" height="110" viewBox="0 0 200 110" aria-hidden="true">
            <polygon points="50,40 90,60 50,80 10,60" fill="#5EE0C8" />
            <polygon points="10,60 50,80 50,100 10,80" fill="#2E8F86" />
            <polygon points="50,80 90,60 90,80 50,100" fill="#1F6B65" />
            <polygon points="150,20 190,40 150,60 110,40" fill="#5EE0C8" />
            <polygon points="110,40 150,60 150,80 110,60" fill="#2E8F86" />
            <polygon points="150,60 190,40 190,60 150,80" fill="#1F6B65" />
            <line x1="160" y1="40" x2="160" y2="6" stroke="#F4F1FF" strokeWidth="3" />
            <path d="M161 7 L 180 13 L 161 19 Z" fill="#FF7A59" />
        </svg>
    )
}

export const SKIN_COLORS: Record<SkinId, string> = {
    robot: "#8C8FC4",
    knight: "#FF7A59",
    wizard: "#7B6CF6",
}

export function CharacterPortrait({ id, width = 120 }: { id: SkinId, width?: number }) {
    const height = width * 1.25
    return (
        <svg width={width} height={height} viewBox="0 0 120 150" aria-hidden="true">
            {id === "robot" && <>
                <line x1="60" y1="6" x2="60" y2="24" stroke="#5EE0C8" strokeWidth="4" />
                <circle cx="60" cy="6" r="6" fill="#FFC53D" />
                <rect x="28" y="24" width="64" height="48" rx="12" fill="#C9CAEA" />
                <rect x="38" y="38" width="44" height="18" rx="9" fill="#12142B" />
                <circle cx="50" cy="47" r="4" fill="#5EE0C8" /><circle cx="70" cy="47" r="4" fill="#5EE0C8" />
                <rect x="32" y="78" width="56" height="56" rx="14" fill="#8C8FC4" />
            </>}
            {id === "knight" && <>
                <path d="M60 4 C 80 4 86 20 74 24" fill="none" stroke="#FF7A59" strokeWidth="8" strokeLinecap="round" />
                <path d="M30 70 V 44 a30 30 0 0 1 60 0 V 70 Z" fill="#C9CAEA" />
                <rect x="40" y="46" width="40" height="8" rx="4" fill="#12142B" />
                <rect x="56" y="54" width="8" height="14" rx="3" fill="#12142B" />
                <path d="M30 78 H 90 L 84 134 H 36 Z" fill="#8C8FC4" />
                <path d="M50 90 h20 v14 a10 10 0 0 1 -20 0 Z" fill="#FFC53D" />
            </>}
            {id === "wizard" && <>
                <path d="M60 2 L 90 56 H 30 Z" fill="#7B6CF6" />
                <circle cx="66" cy="30" r="3" fill="#FFC53D" />
                <rect x="20" y="52" width="80" height="10" rx="5" fill="#5A4BD6" />
                <circle cx="60" cy="78" r="16" fill="#C9CAEA" />
                <path d="M46 84 Q 60 112 74 84 Z" fill="#F4F1FF" />
                <path d="M34 98 H 86 L 94 140 H 26 Z" fill="#7B6CF6" />
            </>}
        </svg>
    )
}
