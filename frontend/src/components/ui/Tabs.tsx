import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

type TabOrientation = "horizontal" | "vertical";

interface Tab {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  orientation?: TabOrientation;
  className?: string;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  orientation = "horizontal",
  className,
}: TabsProps) {
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number; top: number; height: number }>({
    left: 0,
    width: 0,
    top: 0,
    height: 0,
  });

  const isHorizontal = orientation === "horizontal";

  return (
    <div className={cn(isHorizontal ? "flex flex-col" : "flex gap-4", className)}>
      <div
        className={cn(
          "relative flex",
          isHorizontal
            ? "border-b border-gray-200 dark:border-gray-700"
            : "flex-col border-l border-gray-200 dark:border-gray-700",
        )}
        role="tablist"
        aria-orientation={orientation}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              disabled={tab.disabled}
              onClick={() => onChange(tab.id)}
              className={cn(
                "relative flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors",
                isHorizontal ? "" : "justify-start",
                isActive
                  ? "text-primary-600 dark:text-primary-400"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200",
                tab.disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              {tab.label}
            </button>
          );
        })}
        <motion.div
          className={cn(
            "absolute bg-primary-500",
            isHorizontal ? "bottom-0 h-0.5 rounded-full" : "left-0 w-0.5 rounded-full",
          )}
          layout
          layoutId="tab-indicator"
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          animate={
            isHorizontal
              ? {
                  left: indicatorStyle.left,
                  width: indicatorStyle.width,
                }
              : {
                  top: indicatorStyle.top,
                  height: indicatorStyle.height,
                }
          }
        />
      </div>
    </div>
  );
}

interface TabPanelProps {
  id: string;
  activeTab: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ id, activeTab, children, className }: TabPanelProps) {
  return (
    <AnimatePresence mode="wait">
      {activeTab === id && (
        <motion.div
          role="tabpanel"
          id={`panel-${id}`}
          aria-labelledby={id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className={cn("mt-4", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
