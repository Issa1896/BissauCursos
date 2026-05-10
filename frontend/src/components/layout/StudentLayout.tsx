import { type ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import useUIStore from "@/store/uiStore";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { Menu } from "lucide-react";

interface StudentLayoutProps {
  children?: ReactNode;
}

export function StudentLayout({ children }: StudentLayoutProps) {
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />

      <div className={cn("flex flex-1 flex-col transition-all duration-300", sidebarOpen ? "lg:ml-64" : "")}>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-gray-200 bg-white/80 px-4 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/80 lg:px-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
        </header>

        <main className="flex-1 p-4 pb-20 lg:p-6 lg:pb-6">
          {children || <Outlet />}
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
