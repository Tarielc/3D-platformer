type IconProps = { size?: number, className?: string }

export function PlayIcon({ size = 18, className }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" className={className}>
            <path d="M4 2.5v13l11-6.5z" fill="currentColor" />
        </svg>
    )
}

export function PauseIcon({ size = 20 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
            <rect x="3" y="1" width="5" height="18" rx="2" fill="currentColor" />
            <rect x="12" y="1" width="5" height="18" rx="2" fill="currentColor" />
        </svg>
    )
}

export function BackIcon({ size = 20 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
        </svg>
    )
}

export function CheckIcon({ size = 18 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12l5 5L20 7" />
        </svg>
    )
}

export function RotateIcon({ size = 20 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 12a8 8 0 1 1-2.3-5.6" />
            <path d="M20 3v5h-5" />
        </svg>
    )
}

/** The gold pickup. */
export function CoinIcon({ size = 34 }: IconProps) {
    return (
        <svg width={size} height={size * 1.18} viewBox="-12 -14 24 28" aria-hidden="true">
            <ellipse rx="9" ry="12" fill="#FFD36B" stroke="#C9932A" strokeWidth="2.5" />
            <ellipse cx="-2" rx="2.6" ry="6.5" fill="#FFF0C2" />
        </svg>
    )
}

export function FallIcon({ size = 26 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v13m0 0-5-5m5 5 5-5" />
            <path d="M5 21h14" />
        </svg>
    )
}

export function CheckpointIcon({ size = 56 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
            <ellipse cx="18" cy="47" rx="7" ry="2" fill="#000" opacity=".25" />
            <rect x="16.5" y="9" width="3" height="38" rx="1.5" fill="#F6F2E6" />
            <path d="M19 10 Q30 14 42 11 Q36 18 41 24 Q30 21 19 24 Z" fill="#5EE0C8" />
            <circle cx="18" cy="8" r="3" fill="#FFD36B" />
        </svg>
    )
}

export function SpringIcon({ size = 56 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
            <ellipse cx="28" cy="48" rx="17" ry="3.5" fill="#000" opacity=".25" />
            <rect x="12" y="41" width="32" height="6" rx="3" fill="#2C2F47" />
            <rect x="15" y="34" width="26" height="4" rx="2" fill="#8FA7A0" />
            <rect x="15" y="27" width="26" height="4" rx="2" fill="#8FA7A0" />
            <rect x="15" y="20" width="26" height="4" rx="2" fill="#8FA7A0" />
            <rect x="9" y="11" width="38" height="8" rx="4" fill="#EF5B48" />
        </svg>
    )
}

export function BombIcon({ size = 56 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
            <ellipse cx="26" cy="49" rx="14" ry="3.5" fill="#000" opacity=".25" />
            <circle cx="26" cy="33" r="15" fill="#232637" />
            <circle cx="21" cy="28" r="4.5" fill="#fff" opacity=".25" />
            <rect x="21.5" y="14" width="9" height="7" rx="2" fill="#555A73" />
            <path d="M26 14 q4 -8 11 -6" fill="none" stroke="#C9B48A" strokeWidth="2.2" />
            <circle cx="39" cy="7" r="4" fill="#FFD36B" />
            <circle cx="39" cy="7" r="1.8" fill="#fff" />
        </svg>
    )
}
