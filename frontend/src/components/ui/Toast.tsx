import toast, { Toaster } from "react-hot-toast";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastOptions {
  message: string;
  description?: string;
  duration?: number;
}

const icons: Record<ToastType, typeof CheckCircle> = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colors: Record<ToastType, string> = {
  success: "text-green-500",
  error: "text-red-500",
  warning: "text-yellow-500",
  info: "text-blue-500",
};

function show(type: ToastType, { message, description, duration }: ToastOptions) {
  const Icon = icons[type];
  toast.custom(
    (t) => (
      <div
        className={cn(
          "pointer-events-auto flex w-full max-w-md gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-800",
          "transform transition-all duration-300",
          t.visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
        )}
      >
        <Icon className={cn("h-5 w-5 shrink-0 mt-0.5", colors[type])} />
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{message}</p>
          {description && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{description}</p>
          )}
        </div>
        <button
          onClick={() => toast.dismiss(t.id)}
          className="shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    ),
    { duration: duration || 4000 },
  );
}

export const toastify = {
  success: (opts: ToastOptions) => show("success", opts),
  error: (opts: ToastOptions) => show("error", opts),
  warning: (opts: ToastOptions) => show("warning", opts),
  info: (opts: ToastOptions) => show("info", opts),
  dismiss: toast.dismiss,
  promise: toast.promise,
};

export { Toaster };
export default toastify;
