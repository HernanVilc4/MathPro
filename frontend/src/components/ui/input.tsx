import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-(--control) w-full min-w-0 border-2 border-input bg-card px-3 text-base file:mr-3 file:inline-flex file:h-full file:border-0 file:bg-transparent file:font-bold file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground aria-invalid:border-3 aria-invalid:border-aviso",
        className
      )}
      {...props}
    />
  )
}

export { Input }
