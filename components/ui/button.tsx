import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonCva = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-sm font-medium tracking-[-0.01em] whitespace-nowrap select-none outline-none transition-[color,background-color,border-color,box-shadow,filter,translate] duration-140 ease-(--ease-out) focus-visible:ring-3 focus-visible:ring-ring/45 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Raised: short gradient + darker border + 1px top highlight (btn-raised utilities, globals.css).
        default: "bg-primary text-primary-foreground btn-raised",
        signal: "bg-signal text-signal-foreground btn-raised-signal",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_6%)]",
        outline:
          "border-border bg-card text-foreground shadow-[0_1px_1px_rgb(17_17_16/0.04)] hover:bg-accent aria-expanded:bg-accent",
        ghost: "text-foreground hover:bg-accent aria-expanded:bg-accent",
        destructive:
          "bg-destructive text-destructive-foreground btn-raised-destructive focus-visible:ring-destructive/30",
        link: "h-auto! px-0! text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground",
      },
      size: {
        default: "h-9 px-3.5",
        sm: "h-8 gap-1.5 px-3 text-xs",
        lg: "h-11 px-5 text-base [&_svg:not([class*='size-'])]:size-4.5",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

/**
 * Merged with tailwind-merge, so a Link styled as a button gets the variant's
 * border colour instead of the base `border-transparent` (cva alone keeps both).
 */
function buttonVariants(props?: Parameters<typeof buttonCva>[0]) {
  return cn(buttonCva(props))
}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonCva>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
