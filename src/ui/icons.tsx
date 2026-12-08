type IconProps = { size?: number, className?: string }

const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
}

/** Three stacked toy blocks in the level kit's colours. */
export function LogoBlocks({ className }: IconProps) {
    return (
        <svg width="132" height="40" viewBox="0 0 132 40" aria-hidden="true" className={className}>
            <rect x="2" y="10" width="36" height="28" rx="7" fill="#C2801A" />
            <rect x="2" y="4" width="36" height="28" rx="7" fill="#FFC23D" />
            <rect x="48" y="10" width="36" height="28" rx="7" fill="#2A7A45" />
            <rect x="48" y="4" width="36" height="28" rx="7" fill="#3BA55C" />
            <rect x="94" y="10" width="36" height="28" rx="7" fill="#1E5BB0" />
            <rect x="94" y="4" width="36" height="28" rx="7" fill="#2E7FD6" />
        </svg>
    )
}

/** Filled star, used as the selection marker. Takes the text colour. */
export function StarMark({ size = 22, className }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
            <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="currentColor" />
        </svg>
    )
}

/** The gold pickup star. */
export function StarIcon({ size = 30, className }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
            <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"
                fill="#F5A623" stroke="#B9741A" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
    )
}

export function PlayIcon({ size = 22, className }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
            <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
        </svg>
    )
}

export function PauseIcon({ size = 26, className }: IconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
            <rect x="5" y="4" width="5" height="16" rx="1.6" fill="currentColor" />
            <rect x="14" y="4" width="5" height="16" rx="1.6" fill="currentColor" />
        </svg>
    )
}

export function BackIcon({ size = 22, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke} strokeWidth={2.6}><path d="M15 5l-7 7 7 7" /></svg>
}

export function ArrowIcon({ size = 22, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke} strokeWidth={2.8}><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>
}

export function FlagIcon({ size = 22, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke}><path d="M6 21V4" /><path d="M6 4h11l-2.5 4L17 12H6" /></svg>
}

export function RestartIcon({ size = 22, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke}><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v5h5" /></svg>
}

export function HeroIcon({ size = 22, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
}

export function HomeIcon({ size = 22, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke}><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></svg>
}

export function FallIcon({ size = 20, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke}><path d="M12 4v13" /><path d="M6 12l6 6 6-6" /></svg>
}

export function SpringIcon({ size = 30, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke} strokeWidth={2}><path d="M5 8h14" /><path d="M7 12c0-1.5 10-1.5 10 0s-10 1.5-10 3 10 1.5 10 3" /><path d="M5 21h14" /></svg>
}

export function BombIcon({ size = 30, className }: IconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} {...stroke} strokeWidth={2}><circle cx="11" cy="14" r="7" /><path d="M15 8l2-2" /><path d="M18 3v2M21 6h-2M20 4l-1 1" /></svg>
}
