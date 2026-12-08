// Chunky toy-block controls, like the platforms in the levels: a solid bottom edge that lifts
// on hover and collapses when pressed.
const press =
    "cursor-pointer transition-[transform,box-shadow,background-color] duration-100 " +
    "hover:-translate-y-0.5 active:translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"

const blockBase =
    `${press} flex w-full items-center gap-3.5 rounded-2xl px-5.5 py-3 text-left font-display text-[28px] leading-tight text-ink`

const blockPaper =
    "bg-paper shadow-[0_6px_0_var(--color-edge),0_14px_26px_rgb(27_36_64/0.2)] hover:shadow-[0_9px_0_var(--color-edge),0_18px_30px_rgb(27_36_64/0.22)] " +
    "active:shadow-[0_2px_0_var(--color-edge),0_6px_14px_rgb(27_36_64/0.2)]"

const blockSun =
    "bg-sun shadow-[0_6px_0_var(--color-sun-deep),0_14px_26px_rgb(27_36_64/0.2)] hover:shadow-[0_9px_0_var(--color-sun-deep),0_18px_30px_rgb(27_36_64/0.22)] " +
    "active:shadow-[0_2px_0_var(--color-sun-deep),0_6px_14px_rgb(27_36_64/0.2)]"

/** Menu block: cream, or sunny yellow when selected / primary. */
export const block = (on = false) => `${blockBase} ${on ? blockSun : blockPaper}`

/** Yellow call-to-action button. */
export const btnPrimary =
    `${press} inline-flex min-h-13 items-center justify-center gap-2.5 rounded-2xl bg-sun px-7 font-display text-[22px] text-ink ` +
    "shadow-[0_5px_0_var(--color-sun-deep)] hover:shadow-[0_7px_0_var(--color-sun-deep)] active:shadow-[0_2px_0_var(--color-sun-deep)]"

/** White secondary button. */
export const btnSecondary =
    `${press} inline-flex min-h-13 items-center justify-center gap-2.5 rounded-2xl bg-white px-7 font-display text-[22px] text-ink ` +
    "shadow-[0_5px_0_var(--color-edge-soft)] hover:shadow-[0_7px_0_var(--color-edge-soft)] active:shadow-[0_2px_0_var(--color-edge-soft)]"

/** Blue button for "go play" actions. */
export const btnGo =
    `${press} inline-flex min-h-15 items-center justify-center gap-3 rounded-2xl bg-sky px-8 font-display text-[26px] text-white ` +
    "shadow-[0_6px_0_var(--color-sky-deep),0_14px_26px_rgb(27_36_64/0.2)] hover:shadow-[0_8px_0_var(--color-sky-deep),0_16px_28px_rgb(27_36_64/0.22)] " +
    "active:shadow-[0_2px_0_var(--color-sky-deep)]"

/** Solid cream chip that sits over the 3D view. */
export const hudChip = "rounded-2xl bg-paper text-ink shadow-[0_5px_0_var(--color-edge),0_12px_22px_rgb(27_36_64/0.18)]"

/** Small keycap used in control hints. */
export const keycap =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-[9px] bg-paper px-2 font-sans text-[13px] font-bold text-ink shadow-[0_3px_0_var(--color-edge)]"

/** Logo-style headline: cream letters with a stacked navy extrusion. */
export const logoText =
    "font-display text-snow [text-shadow:0_2px_0_#1b2440,0_4px_0_#1b2440,0_6px_0_#1b2440,0_8px_0_#1b2440,0_18px_30px_rgb(27_36_64/0.35)]"

export const eyebrow = "text-sm font-bold tracking-[0.12em] uppercase"
