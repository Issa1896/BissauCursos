import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import useAuthStore from "@/store/authStore";
import useUIStore from "@/store/uiStore";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Dropdown } from "@/components/ui/Dropdown";
import {
  Menu,
  X,
  User,
  LayoutDashboard,
  GraduationCap,
  Award,
  Settings,
  LogOut,
  BookOpen,
  HelpCircle,
  FileText,
  DollarSign,
  MessageSquare,
  Bell,
} from "lucide-react";

const navLinks = [
  { label: "Cursos", href: "/cursos" },
  { label: "Sobre", href: "/sobre" },
  { label: "Preços", href: "/precos" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme } = useUIStore();

  const userMenuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
      onClick: () => navigate("/student/dashboard"),
    },
    {
      id: "cursos",
      label: "Meus Cursos",
      icon: <BookOpen className="h-4 w-4" />,
      onClick: () => navigate("/student/cursos"),
    },
    {
      id: "certificados",
      label: "Certificados",
      icon: <Award className="h-4 w-4" />,
      onClick: () => navigate("/student/certificados"),
    },
    { id: "divider1", label: "", icon: undefined, divider: true },
    {
      id: "perfil",
      label: "Perfil",
      icon: <User className="h-4 w-4" />,
      onClick: () => navigate("/student/perfil"),
    },
    {
      id: "config",
      label: "Configurações",
      icon: <Settings className="h-4 w-4" />,
      onClick: () => navigate("/student/configuracoes"),
    },
    { id: "divider2", label: "", icon: undefined, divider: true },
    {
      id: "logout",
      label: "Sair",
      icon: <LogOut className="h-4 w-4" />,
      onClick: () => {
        logout();
        navigate("/");
      },
    },
  ];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-gray-200/60 bg-white/80 backdrop-blur-xl dark:border-gray-800/60 dark:bg-gray-950/80",
        "transition-all duration-200",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
            BC
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {APP_NAME}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />

          {isAuthenticated && user ? (
            <Dropdown
              trigger={
                <button className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                  <Avatar size="sm" src={user.avatar} name={user.full_name} />
                  <span className="hidden text-sm font-medium text-gray-700 dark:text-gray-300 lg:block">
                    {user.full_name.split(" ")[0]}
                  </span>
                </button>
              }
              items={userMenuItems}
              align="right"
            />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth/login")}>
                Entrar
              </Button>
              <Button size="sm" onClick={() => navigate("/auth/register")}>
                Cadastrar
              </Button>
            </div>
          )}

          <button
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden dark:hover:bg-gray-800"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 pb-4 pt-2 md:hidden dark:border-gray-800 dark:bg-gray-950">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-2 border-gray-200 dark:border-gray-800" />
            {isAuthenticated ? (
              <>
                <Link
                  to="/student/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate("/");
                  }}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  <LogOut className="h-4 w-4" /> Sair
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => navigate("/auth/login")}>
                  Entrar
                </Button>
                <Button size="sm" className="flex-1" onClick={() => navigate("/auth/register")}>
                  Cadastrar
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
