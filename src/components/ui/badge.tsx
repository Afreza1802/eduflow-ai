import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring/40 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-foreground text-background",
        primary:
          "border-primary/20 bg-primary-soft text-primary",
        ai:
          "border-ai/20 bg-ai-soft text-ai",
        secondary:
          "border-transparent bg-muted text-foreground",
        destructive:
          "border-destructive/25 bg-destructive-soft text-destructive",
        outline:
          "border-border bg-transparent text-muted-foreground",
        success:
          "border-secondary/25 bg-secondary-soft text-secondary",
        warning:
          "border-warning/25 bg-warning-soft text-warning",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
