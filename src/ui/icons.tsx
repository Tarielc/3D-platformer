type IconProps = { size?: number, className?: string }

export function LogoMark({ size = 36 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
            <polygon points="18,4 32,11 18,18 4,11" fill="#FFC53D" />
            <polygon points="4,11 18,18 18,32 4,25" fill="#C7901A" />
            <polygon points="18,18 32,11 32,25 18,32" fill="#8E6510" />
        </svg>
    )
}

export function PlayIcon({ size = 18, className }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" className={className}>
            <path d="M4 2.5v13l11-6.5z" fill="currentColor" />
        </svg>
    )
}

export function PauseIcon({ size = 22 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true">
            <rect x="4" y="3" width="5" height="16" rx="2" fill="currentColor" />
            <rect x="13" y="3" width="5" height="16" rx="2" fill="currentColor" />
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

export function LockIcon({ size = 32 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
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

export function RotateIcon({ size = 18 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-3-6.7" />
            <path d="M21 4v5h-5" />
        </svg>
    )
}

export function CoinIcon({ size = 32 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
            <ellipse cx="16" cy="16" rx="10" ry="13" fill="#FFC53D" stroke="#B07D12" strokeWidth="3" />
        </svg>
    )
}

export function FallIcon({ size = 24 }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#FF7A59" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3a7 7 0 0 0-7 7v4l-1 4h16l-1-4v-4a7 7 0 0 0-7-7z" />
            <circle cx="9" cy="11" r="1.5" fill="#FF7A59" />
            <circle cx="15" cy="11" r="1.5" fill="#FF7A59" />
        </svg>
    )
}
