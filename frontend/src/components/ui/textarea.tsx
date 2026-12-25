import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full border-2 border-input bg-card px-3 py-2 text-base placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground aria-invalid:border-3 aria-invalid:border-aviso",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
