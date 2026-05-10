import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  icon?: ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  type?: "single" | "multiple";
  defaultExpanded?: string[];
  className?: string;
}

export function Accordion({
  items,
  type = "single",
  defaultExpanded = [],
  className,
}: AccordionProps) {
  const [expanded, setExpanded] = useState<string[]>(defaultExpanded);

  function toggle(id: string) {
    if (type === "single") {
      setExpanded(expanded.includes(id) ? [] : [id]);
    } else {
      setExpanded(
        expanded.includes(id)
          ? expanded.filter((i) => i !== id)
          : [...expanded, id],
      );
    }
  }

  return (
    <div className={cn("divide-y divide-gray-200 rounded-2xl border border-gray-200 dark:divide-gray-700 dark:border-gray-700", className)}>
      {items.map((item) => {
        const isOpen = expanded.includes(item.id);
        return (
          <div key={item.id} className="group">
            <button
              onClick={() => toggle(item.id)}
              className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
              aria-expanded={isOpen}
            >
              {item.icon && (
                <span className="shrink-0 text-gray-400">{item.icon}</span>
              )}
              <span className="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">
                {item.title}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-400">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
