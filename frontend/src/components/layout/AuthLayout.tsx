import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { BookOpen, Quote } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
}

export function AuthLayout({
  children,
  title,
  subtitle,
  className,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-lg font-bold text-white">
                BC
              </div>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {APP_NAME}
              </span>
            </Link>
            {title && (
              <h1 className="mt-8 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
            )}
          </div>

          <div className={cn("", className)}>{children}</div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <div className="hidden lg:flex lg:w-1/2">
        <div className="relative flex flex-1 items-center justify-center bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-12">
          <div className="absolute inset-0 bg-[url('/images/african-pattern.svg')] opacity-10" />

          <div className="relative max-w-lg text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
              <BookOpen className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white">{APP_DESCRIPTION}</h2>
            <p className="mt-4 text-base text-white/80">
              Mais de 10.000 alunos já aprenderam Crioulo Guineense com nossa
              plataforma interativa.
            </p>

            <div className="mt-10 rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
              <Quote className="mx-auto h-8 w-8 text-white/60" />
              <p className="mt-3 text-sm italic leading-relaxed text-white/90">
                "O BissauCursos transformou a maneira como aprendo crioulo. Em
                poucos meses já consigo me comunicar com minha família!"
              </p>
              <div className="mt-4">
                <p className="text-sm font-medium text-white">Maria Silva</p>
                <p className="text-xs text-white/60">Aluna - Nível Avançado</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
