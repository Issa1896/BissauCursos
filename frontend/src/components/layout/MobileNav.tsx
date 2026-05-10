import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Trophy,
  User,
  Home,
} from "lucide-react";

const navItems = [
  { label: "Início", href: "/student/dashboard", icon: Home },
  { label: "Cursos", href: "/student/cursos", icon: BookOpen },
  { label: "Certificados", href: "/student/certificados", icon: Award },
  { label: "Ranking", href: "/student/ranking", icon: Trophy },
  { label: "Perfil", href: "/student/perfil", icon: User },
];

export function MobileNav() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/90 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-950/90 lg:hidden">
      <div className="flex items-center justify-around px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2 px-3 text-xs font-medium transition-colors",
                isActive
                  ? "text-primary-600 dark:text-primary-400"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300",
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
