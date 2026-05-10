import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

interface PasswordStrengthProps {
  password: string;
  showRequirements?: boolean;
  className?: string;
}

const requirements = [
  { label: "Pelo menos 8 caracteres", test: (p: string) => p.length >= 8 },
  { label: "Uma letra maiúscula", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Uma letra minúscula", test: (p: string) => /[a-z]/.test(p) },
  { label: "Um número", test: (p: string) => /\d/.test(p) },
  { label: "Um caractere especial", test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

export function PasswordStrength({
  password,
  showRequirements = true,
  className,
}: PasswordStrengthProps) {
  const strength = useMemo(() => {
    if (!password) return { score: 0, label: "", color: "", width: "0%" };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
    if (password.length >= 12) score++;

    const max = 6;
    const pct = (score / max) * 100;

    if (pct < 33) return { score, label: "Fraca", color: "bg-red-500", width: `${pct}%` };
    if (pct < 66) return { score, label: "Média", color: "bg-yellow-500", width: `${pct}%` };
    return { score, label: "Forte", color: "bg-green-500", width: `${pct}%` };
  }, [password]);

  return (
    <div className={cn("w-full", className)}>
      {password && (
        <>
          <div className="mb-1.5 flex items-center justify-between">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              <div
                className={cn("h-full rounded-full transition-all duration-300", strength.color)}
                style={{ width: strength.width }}
              />
            </div>
            <span
              className={cn(
                "ml-3 text-xs font-medium",
                strength.label === "Fraca" && "text-red-500",
                strength.label === "Média" && "text-yellow-500",
                strength.label === "Forte" && "text-green-500",
              )}
            >
              {strength.label}
            </span>
          </div>
        </>
      )}

      {showRequirements && (
        <ul className="mt-2 space-y-1">
          {requirements.map((req) => {
            const passed = req.test(password);
            return (
              <li key={req.label} className="flex items-center gap-2 text-xs">
                {passed ? (
                  <Check className="h-3.5 w-3.5 text-green-500" />
                ) : (
                  <X className="h-3.5 w-3.5 text-gray-400" />
                )}
                <span className={passed ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}>
                  {req.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
