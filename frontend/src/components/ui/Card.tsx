import { type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardVariant = "default" | "hover" | "interactive";
type CardPadding = "none" | "sm" | "md" | "lg";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  children: ReactNode;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    "border border-gray-200 bg-white shadow-premium dark:border-gray-800 dark:bg-gray-900",
  hover:
    "border border-gray-200 bg-white shadow-premium hover:-translate-y-1 hover:shadow-premium-xl cursor-pointer dark:border-gray-800 dark:bg-gray-900",
  interactive:
    "border border-gray-200 bg-white shadow-premium hover:shadow-premium-lg cursor-pointer active:scale-[0.98] dark:border-gray-800 dark:bg-gray-900",
};

const paddingStyles: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  variant = "default",
  padding = "md",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-200",
        variantStyles[variant],
        paddingStyles[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mb-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mt-4 flex items-center gap-3 border-t border-gray-100 pt-4 dark:border-gray-800", className)}
      {...props}
    >
      {children}
    </div>
  );
}
