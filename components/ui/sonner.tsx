"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  IconCircleCheckOutline24,
  IconCircleInfoOutline24,
  IconTriangleWarningOutline24,
  IconCircleXmarkOutline24,
  IconCircularLoaderOutline24,
} from "nucleo-core-outline-24"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <IconCircleCheckOutline24 className="size-4" />,
        info: <IconCircleInfoOutline24 className="size-4" />,
        warning: <IconTriangleWarningOutline24 className="size-4" />,
        error: <IconCircleXmarkOutline24 className="size-4" />,
        loading: <IconCircularLoaderOutline24 className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
