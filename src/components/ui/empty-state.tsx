"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/components/ui/button";

const emptyStateVariants = cva(
  "flex w-full flex-col items-center justify-center rounded-xl border text-center",
  {
    variants: {
      variant: {
        default:
          "border-dashed border-border bg-muted/30 px-6 py-12",
        card: "border-border bg-card px-6 py-12 shadow-2xs",
        ghost: "border-transparent bg-transparent px-4 py-10",
      },
      size: {
        sm: "py-8 px-4",
        default: "py-12 px-6",
        lg: "py-16 px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: ButtonProps["variant"];
  icon?: LucideIcon;
  disabled?: boolean;
}

export interface EmptyStateProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof emptyStateVariants> {
  icon?: LucideIcon | React.ReactNode;
  title: string;
  description?: string;
  action?: EmptyStateAction | React.ReactNode;
}

function isActionConfig(
  action: EmptyStateAction | React.ReactNode
): action is EmptyStateAction {
  return (
    typeof action === "object" &&
    action !== null &&
    !React.isValidElement(action) &&
    "label" in action &&
    "onClick" in action
  );
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, variant, size, icon, title, description, action, ...props }, ref) => {
    const renderIcon = () => {
      if (!icon) return null;
      if (React.isValidElement(icon)) return icon;
      if (typeof icon === "function" || (typeof icon === "object" && "$$typeof" in icon)) {
        const IconComponent = icon as LucideIcon;
        return <IconComponent className="h-5 w-5" aria-hidden="true" />;
      }
      return icon;
    };

    const renderAction = () => {
      if (!action) return null;
      if (isActionConfig(action)) {
        const ActionIcon = action.icon;
        return (
          <Button
            type="button"
            variant={action.variant ?? "default"}
            onClick={action.onClick}
            disabled={action.disabled}
          >
            {ActionIcon && <ActionIcon className="h-4 w-4" aria-hidden="true" />}
            {action.label}
          </Button>
        );
      }
      return action;
    };

    return (
      <div
        ref={ref}
        className={cn(emptyStateVariants({ variant, size }), className)}
        {...props}
      >
        {icon && (
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-2xs">
            {renderIcon()}
          </div>
        )}
        <h3 className="text-sm font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        {description && (
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {action && <div className="mt-5 flex items-center gap-2">{renderAction()}</div>}
      </div>
    );
  }
);
EmptyState.displayName = "EmptyState";

export { EmptyState, emptyStateVariants };
