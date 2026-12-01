import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const spinnerVariants = cva("animate-spin text-current", {
  variants: {
    size: {
      xs: "h-3 w-3",
      sm: "h-4 w-4",
      default: "h-5 w-5",
      lg: "h-7 w-7",
      xl: "h-10 w-10",
    },
    variant: {
      default: "text-zinc-900 dark:text-zinc-100",
      muted: "text-zinc-400 dark:text-zinc-500",
      primary: "text-primary",
      current: "text-current",
    },
  },
  defaultVariants: {
    size: "default",
    variant: "default",
  },
});

export interface LoadingSpinnerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {
  label?: string;
}

const LoadingSpinner = React.forwardRef<HTMLDivElement, LoadingSpinnerProps>(
  ({ className, size, variant, label, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-label={label ?? "Loading"}
        className={cn("inline-flex items-center justify-center gap-2", className)}
        {...props}
      >
        <Loader2
          className={cn(spinnerVariants({ size, variant }))}
          aria-hidden="true"
        />
        {label ? (
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            {label}
          </span>
        ) : (
          <span className="sr-only">Loading...</span>
        )}
      </div>
    );
  }
);
LoadingSpinner.displayName = "LoadingSpinner";

export { LoadingSpinner, spinnerVariants };
