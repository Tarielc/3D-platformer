/**
 * Title-screen menu item: plain text that gets a rounded outline when chosen.
 * Put `menuGroup` on the list and `menuItemSelected` on the default item; the
 * default gives up its outline while another item is hovered.
 */
export const menuGroup = "group/menu flex flex-col gap-1"

const menuBase =
    "inline-flex w-fit cursor-pointer items-center gap-3.5 rounded-full border-2 px-6 py-2 " +
    "font-display text-[clamp(22px,2.2vw,28px)] leading-tight font-semibold text-ink text-lift transition-colors " +
    "hover:border-ink/90 hover:bg-ink/10 focus-visible:border-ink/90 focus-visible:bg-ink/10 focus-visible:outline-none"

export const menuItem = `${menuBase} border-transparent`

export const menuItemSelected =
    `${menuBase} border-ink/90 bg-ink/10 group-hover/menu:not-hover:border-transparent group-hover/menu:not-hover:bg-transparent`

/** The one filled button on a screen. */
export const btnPrimary =
    "inline-flex cursor-pointer items-center justify-center gap-3 rounded-full bg-ink px-8 py-3.5 font-display text-2xl " +
    "font-semibold text-deep shadow-[0_10px_30px_rgb(0_0_0/0.25)] transition-[box-shadow,transform] " +
    "hover:shadow-[0_0_0_6px_rgb(246_242_230/0.2),0_10px_30px_rgb(0_0_0/0.25)] active:translate-y-0.5"

export const displayHeading = "font-display font-semibold leading-[1.05]"

/** Painted scrim that darkens the left of a scene so text reads over it. */
export const scrimLeft =
    "bg-[linear-gradient(90deg,rgb(9_28_25/0.8)_0,rgb(9_28_25/0.5)_34%,rgb(9_28_25/0)_58%)] " +
    "max-md:bg-[linear-gradient(90deg,rgb(9_28_25/0.82),rgb(9_28_25/0.55))]"
