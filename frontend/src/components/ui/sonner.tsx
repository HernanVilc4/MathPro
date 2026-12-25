import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "0",
          "--success-bg": "var(--exito-suave)",
          "--success-border": "var(--exito)",
          "--success-text": "var(--exito)",
          "--error-bg": "var(--aviso-suave)",
          "--error-border": "var(--aviso)",
          "--error-text": "var(--aviso)",
          "--warning-bg": "var(--aviso-suave)",
          "--warning-border": "var(--aviso)",
          "--warning-text": "var(--aviso)",
          "--info-bg": "var(--card)",
          "--info-border": "var(--foreground)",
          "--info-text": "var(--foreground)",
        } as React.CSSProperties
      }
      toastOptions={{
        closeButtonAriaLabel: "Cerrar aviso",
        classNames: {
          toast: "shadow-none! border-2! font-sans! text-[0.95rem]! font-semibold!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
