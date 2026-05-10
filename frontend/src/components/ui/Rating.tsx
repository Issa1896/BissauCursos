import { useState, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Star } from "lucide-react";

interface RatingProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  onChange?: (value: number) => void;
  showValue?: boolean;
}

const sizeStyles = {
  sm: "h-3.5 w-3.5",
  md: "h-5 w-5",
  lg: "h-7 w-7",
};

export function Rating({
  value,
  max = 5,
  size = "md",
  readOnly = false,
  onChange,
  showValue = false,
  className,
  ...props
}: RatingProps) {
  const [hovered, setHovered] = useState(0);

  return (
    <div
      className={cn("inline-flex items-center gap-0.5", className)}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`Rating: ${value} out of ${max}`}
      {...props}
    >
      {Array.from({ length: max }).map((_, i) => {
        const starValue = i + 1;
        const filled = starValue <= (hovered || value);
        const half = !filled && starValue - 0.5 <= value;

        return (
          <button
            key={i}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(starValue)}
            onMouseEnter={() => !readOnly && setHovered(starValue)}
            onMouseLeave={() => !readOnly && setHovered(0)}
            className={cn(
              "transition-colors",
              readOnly ? "cursor-default" : "cursor-pointer",
              filled
                ? "text-yellow-400"
                : half
                  ? "text-yellow-400/50"
                  : "text-gray-300 dark:text-gray-600",
            )}
            aria-label={`${starValue} star${starValue > 1 ? "s" : ""}`}
          >
            <Star
              className={cn(
                sizeStyles[size],
                filled && "fill-current",
                half && "fill-current opacity-50",
              )}
            />
          </button>
        );
      })}
      {showValue && (
        <span className="ml-1.5 text-sm font-medium text-gray-600 dark:text-gray-400">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
