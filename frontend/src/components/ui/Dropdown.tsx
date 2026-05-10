import { useState, useRef, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronDown } from "lucide-react";

interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  divider?: boolean;
  disabled?: boolean;
  submenu?: DropdownItem[];
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
  className?: string;
}

export function Dropdown({ trigger, items, align = "left", className }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveSubmenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleItemClick(item: DropdownItem) {
    if (item.disabled) return;
    if (item.submenu) {
      setActiveSubmenu(activeSubmenu === item.id ? null : item.id);
      return;
    }
    item.onClick?.();
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -5 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-50 mt-2 min-w-[200px] overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-xl dark:border-gray-700 dark:bg-gray-800",
              align === "right" ? "right-0" : "left-0",
            )}
          >
            {items.map((item) => (
              <div key={item.id}>
                {item.divider && (
                  <div className="my-1 border-t border-gray-200 dark:border-gray-700" />
                )}
                <button
                  onClick={() => handleItemClick(item)}
                  disabled={item.disabled}
                  className={cn(
                    "flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors",
                    item.disabled
                      ? "cursor-not-allowed opacity-50"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700",
                  )}
                  role="menuitem"
                >
                  {item.icon && (
                    <span className="shrink-0 text-gray-400">{item.icon}</span>
                  )}
                  <span className="flex-1">{item.label}</span>
                  {item.submenu && (
                    <ChevronRight className={cn("h-4 w-4 transition-transform", activeSubmenu === item.id && "rotate-90")} />
                  )}
                </button>
                {item.submenu && activeSubmenu === item.id && (
                  <div className="border-t border-gray-100 bg-gray-50 py-1 dark:border-gray-700 dark:bg-gray-700/50">
                    {item.submenu.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => {
                          sub.onClick?.();
                          setIsOpen(false);
                        }}
                        disabled={sub.disabled}
                        className={cn(
                          "flex w-full items-center gap-2 px-6 py-2 text-left text-sm transition-colors",
                          sub.disabled
                            ? "cursor-not-allowed opacity-50"
                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-600",
                        )}
                      >
                        {sub.icon && <span className="shrink-0 text-gray-400">{sub.icon}</span>}
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
