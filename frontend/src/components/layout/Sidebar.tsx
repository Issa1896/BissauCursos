import { Link, useLocation } from "react-router-dom";
import { cn, getLevelTitle, getProgressColor } from "@/lib/utils";
import useAuthStore from "@/store/authStore";
import useUIStore from "@/store/uiStore";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { X } from "lucide-react";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Trophy,
  Medal,
  Heart,
  History,
  Bell,
  User,
  ChevronLeft,
} from "lucide-react";

interface SidebarProps {
  className?: string;
}

const navItems = [
  { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "Meus Cursos", href: "/student/cursos", icon: BookOpen },
  { label: "Certificados", href: "/student/certificados", icon: Award },
  { label: "Ranking", href: "/student/ranking", icon: Trophy },
  { label: "Conquistas", href: "/student/conquistas", icon: Medal },
  { label: "Favoritos", href: "/student/favoritos", icon: Heart },
  { label: "Histórico", href: "/student/historico", icon: History },
  { label: "Notificações", href: "/student/notificacoes", icon: Bell },
  { label: "Perfil", href: "/student/perfil", icon: User },
];

export function Sidebar({ className }: SidebarProps) {
  const { pathname } = useLocation();
  const { user } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  const xpProgress = user ? ((user.xp_points % 1000) / 1000) * 100 : 0;
  const level = user?.level || 1;
  const levelTitle = getLevelTitle(level);

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 dark:border-gray-800 dark:bg-gray-900 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          className,
        )}
      >
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
          <Link to="/student/dashboard" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600 text-xs font-bold text-white">
              BC
            </div>
            <span className="text-sm font-bold text-gray-900 dark:text-white">Student</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 lg:hidden dark:hover:bg-gray-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {user && (
          <Link
            to="/student/perfil"
            className="border-b border-gray-100 p-4 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50"
          >
            <div className="flex items-center gap-3">
              <Avatar size="md" src={user.avatar} name={user.full_name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                  {user.full_name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Nível {level} - {levelTitle}
                </p>
              </div>
              <ChevronLeft className="h-4 w-4 rotate-180 text-gray-400" />
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>XP {user.xp_points % 1000}/1000</span>
                <span>Nv. {level + 1}</span>
              </div>
              <Progress value={xpProgress} size="sm" color="primary" />
            </div>
          </Link>
        )}

        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-gray-200 p-4 dark:border-gray-800">
          <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
            <p className="text-xs font-medium text-gray-900 dark:text-gray-100">
              Continue Aprendendo
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Mantenha sua sequência de estudos!
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
