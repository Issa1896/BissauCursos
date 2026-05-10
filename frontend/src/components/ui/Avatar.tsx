import { useState, type ImgHTMLAttributes } from "react";
import { cn, getInitials } from "@/lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
type StatusIndicator = "online" | "offline" | "away";

interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  size?: AvatarSize;
  name?: string;
  src?: string;
  status?: StatusIndicator;
}

const sizeStyles: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-20 w-20 text-2xl",
};

const statusStyles: Record<StatusIndicator, string> = {
  online: "bg-green-500",
  offline: "bg-gray-400",
  away: "bg-yellow-500",
};

const statusSizes: Record<AvatarSize, string> = {
  xs: "h-1.5 w-1.5 ring-1",
  sm: "h-2 w-2 ring-1",
  md: "h-2.5 w-2.5 ring-2",
  lg: "h-3.5 w-3.5 ring-2",
  xl: "h-5 w-5 ring-2",
};

export function Avatar({
  size = "md",
  name = "",
  src,
  status,
  className,
  alt,
  ...props
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = src && !imgError;

  return (
    <div className="relative inline-flex shrink-0">
      {showImage ? (
        <img
          src={src}
          alt={alt || name || "Avatar"}
          onError={() => setImgError(true)}
          className={cn("rounded-full object-cover", sizeStyles[size], className)}
          {...props}
        />
      ) : (
        <div
          className={cn(
            "flex items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700 dark:bg-primary-900/30 dark:text-primary-400",
            sizeStyles[size],
            className,
          )}
          aria-label={name || "Avatar"}
        >
          {name ? getInitials(name) : "?"}
        </div>
      )}
      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-gray-900",
            statusStyles[status],
            statusSizes[size],
          )}
          aria-label={status}
        />
      )}
    </div>
  );
}
