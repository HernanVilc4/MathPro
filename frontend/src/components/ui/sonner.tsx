import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      // Sale sobre los botones de la cabecera: deja pasar los clics para no taparlos; solo «Cerrar» los recibe.
      className="toaster group pointer-events-none"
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
          "--normal-border": "var(--foreground)",
          "--border-radius": "0px",
          "--width": "380px",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
      toastOptions={{
        closeButtonAriaLabel: "Cerrar aviso",
        classNames: {
          toast: "cn-toast !pointer-events-none !items-start !gap-3 !border-2 !border-l-[10px] !p-4 !shadow-none", closeButton: "!pointer-events-auto !left-auto !right-0 !top-0 !grid !size-11 !place-items-center !p-0 !transform-none !rounded-none !border-0 !bg-transparent !text-foreground [&_svg]:!size-4", content: "!pr-7",
          title: "!text-[15px] !leading-snug !font-semibold",
          icon: "!mt-0.5 [&_svg]:!size-5",
          success: "!border-l-(--exito) [&_[data-icon]]:text-exito",
          info: "!border-l-(--ring) [&_[data-icon]]:text-ring",
          warning: "!border-l-(--maiz)",
          error: "!border-l-(--cochinilla) [&_[data-icon]]:text-destructive",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
