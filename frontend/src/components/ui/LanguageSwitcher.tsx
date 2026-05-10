import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Globe, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Language = "pt" | "en" | "pov";

interface LanguageSwitcherProps {
  currentLang?: Language;
  onSwitch?: (lang: Language) => void;
  className?: string;
}

const languages: Record<Language, { label: string; native: string }> = {
  pt: { label: "Português", native: "Português" },
  en: { label: "English", native: "English" },
  pov: { label: "Crioulo", native: "Kiriol" },
};

export function LanguageSwitcher({
  currentLang = "pt",
  onSwitch,
  className,
}: LanguageSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
        aria-label="Selecionar idioma"
      >
        <Globe className="h-4 w-4" />
        <span>{currentLang.toUpperCase()}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -5 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-2 min-w-[150px] overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-xl dark:border-gray-700 dark:bg-gray-800"
          >
            {(Object.entries(languages) as [Language, { label: string; native: string }][]).map(
              ([key, lang]) => (
                <button
                  key={key}
                  onClick={() => {
                    onSwitch?.(key);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors",
                    currentLang === key
                      ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700",
                  )}
                >
                  <span>{lang.native}</span>
                  {currentLang === key && <Check className="h-4 w-4" />}
                </button>
              ),
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
