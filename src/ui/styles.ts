// Chunky "pressable" buttons: a solid bottom edge that collapses when pressed.
const press = "transition-[transform,box-shadow,background-color] duration-75 active:translate-y-1 cursor-pointer"

export const btnPrimary =
    `${press} inline-flex items-center justify-center gap-2.5 rounded-2xl bg-sun font-display font-extrabold text-sun-ink ` +
    "shadow-[0_6px_0_var(--color-sun-deep)] hover:bg-[#ffcf5e] active:shadow-[0_2px_0_var(--color-sun-deep)]"

export const btnSecondary =
    `${press} inline-flex items-center justify-center gap-2.5 rounded-2xl bg-raised font-semibold text-ink ` +
    "shadow-[0_6px_0_var(--color-abyss)] hover:bg-[#2f3463] active:shadow-[0_2px_0_var(--color-abyss)]"

export const displayHeading = "font-display font-extrabold tracking-[-0.02em]"

/** Translucent chip that sits over the 3D view. */
export const hudChip = "rounded-2xl bg-abyss/75 backdrop-blur-sm"
