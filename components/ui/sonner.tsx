"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from "lucide-react"

/** Neutral toasts on popover tokens: no brand color, the error icon is the only tint. */
const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      // Rises from the bottom in 400ms and leaves in 200ms (Sonner's own motion, design system §8).
      position="bottom-center"
      className="toaster group"
      gap={6}
      icons={{
        success: <CircleCheck className="size-4" />,
        info: <Info className="size-4" />,
        warning: <TriangleAlert className="size-4" />,
        error: <CircleAlert className="size-4 text-destructive" />,
        loading: <LoaderCircle className="size-4 animate-spin" />,
        close: <X className="size-4" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-lg)",
        } as React.CSSProperties
      }
      toastOptions={{
        // Long enough to read a title + description; the close button stays for dismissing early.
        duration: 5000,
        closeButton: true,
        classNames: {
          toast: "!rounded-lg !border !bg-popover !text-sm !text-popover-foreground !shadow-card",
          title: "!font-medium",
          description: "!text-muted-foreground",
          closeButton: "!static !order-last !ml-auto !transform-none !size-7 !rounded-sm !border-transparent !bg-transparent !text-muted-foreground hover:!bg-accent",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
