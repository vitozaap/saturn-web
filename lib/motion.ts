import type { HTMLMotionProps } from "motion/react"

/**
 * Motion tokens for the `motion` library (design system §8). The same curves live
 * in app/globals.css as --ease-*. Entrances are CSS (`animate-enter`, `stagger`);
 * the library is only for what needs an exit or a swap (AnimatePresence).
 * Reduced motion: the provider's `MotionConfig reducedMotion="user"` drops
 * transforms and keeps opacity.
 */
export const ease = {
    /** Entering and leaving. */
    out: [0.23, 1, 0.32, 1],
    /** Moving something that is already on screen. */
    inOut: [0.77, 0, 0.175, 1],
    /** Bottom sheet (iOS / Vaul curve). */
    drawer: [0.32, 0.72, 0, 1],
    /** Brand only: the drop and the gesture word. */
    squish: [0.3, 1.6, 0.5, 1],
    /** Cubic ease-out for counting numbers. */
    countUp: [0.33, 1, 0.68, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>

/** Durations in seconds. */
export const duration = {
    press: 0.14,
    fast: 0.15,
    base: 0.24,
    dialog: 0.2,
    enter: 0.4,
    swapFade: 0.3,
    countUp: 0.6,
} as const

type Presence = Pick<HTMLMotionProps<"div">, "initial" | "animate" | "exit" | "transition">

/** State swap, text column: the new copy fades in place (300ms), the old one leaves fast. */
export const heroSwap: Presence = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.out } },
    transition: { duration: duration.swapFade, ease: ease.out },
}

/** State swap, card content: only the exit. The entrance is the CSS `stagger` inside. */
export const cardSwap: Presence = {
    initial: false,
    animate: { opacity: 1 },
    exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.out } },
}
