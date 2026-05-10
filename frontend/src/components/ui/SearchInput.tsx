import { useState, useCallback, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value?: string;
  onChange?: (value: string) => void;
  onClear?: () => void;
  debounceMs?: number;
  resultsCount?: number;
  placeholder?: string;
}

export function SearchInput({
  value: externalValue,
  onChange,
  onClear,
  debounceMs = 300,
  resultsCount,
  placeholder = "Pesquisar...",
  className,
  ...props
}: SearchInputProps) {
  const [internalValue, setInternalValue] = useState(externalValue || "");
  const timeoutRef = useState<ReturnType<typeof setTimeout>>();

  const value = externalValue !== undefined ? externalValue : internalValue;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVal = e.target.value;
      if (externalValue === undefined) {
        setInternalValue(newVal);
      }
      clearTimeout(timeoutRef[0]);

      const timeout = setTimeout(() => {
        onChange?.(newVal);
      }, debounceMs);
      timeoutRef[1]?.(timeout);
    },
    [externalValue, onChange, debounceMs, timeoutRef],
  );

  function handleClear() {
    if (externalValue === undefined) {
      setInternalValue("");
    }
    onClear?.();
    onChange?.("");
  }

  return (
    <div className="relative w-full">
      <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn(
          "h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-10 text-sm text-gray-900 placeholder-gray-400 transition-all",
          "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20",
          "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500",
          className,
        )}
        {...props}
      />
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {resultsCount !== undefined && (
        <div className="absolute right-12 top-1/2 -translate-y-1/2">
          <span className="text-xs text-gray-400">{resultsCount} resultados</span>
        </div>
      )}
    </div>
  );
}
