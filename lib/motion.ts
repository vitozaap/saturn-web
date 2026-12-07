import type { HTMLMotionProps } from "motion/react"

/**
 * Motion tokens — the only place transitions are defined (design system §8).
 * Screens enter with a fade + 4px rise, 150–200ms, ease-out. No springs,
 * bounce, confetti or rotation. Reduced motion is handled by the provider's
 * `MotionConfig reducedMotion="user"`, not per component.
 */
export const fadeIn: Pick<HTMLMotionProps<"div">, "initial" | "animate" | "exit" | "transition"> = {
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, transition: { duration: 0.12, ease: "easeOut" } },
    transition: { duration: 0.18, ease: "easeOut" },
}
