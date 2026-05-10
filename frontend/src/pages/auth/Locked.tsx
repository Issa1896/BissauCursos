import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/Button";
import { APP_NAME } from "@/lib/constants";
import {
  Lock,
  Clock,
  HeadphonesIcon,
  ArrowLeft,
  AlertTriangle,
} from "lucide-react";

interface LockedProps {
  cooloffMinutes?: number;
}

export function Locked({ cooloffMinutes = 15 }: LockedProps) {
  const [remaining, setRemaining] = useState(cooloffMinutes * 60);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <>
      <Helmet>
        <title>Conta Bloqueada | {APP_NAME}</title>
        <meta name="description" content="Sua conta foi temporariamente bloqueada por segurança. Tente novamente mais tarde." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <AuthLayout title="Conta Bloqueada">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <Lock className="h-10 w-10 text-red-500" />
          </div>

          <div className="mx-auto mb-6 flex items-center justify-center gap-1 rounded-2xl bg-amber-50 px-4 py-3 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-xs font-medium">
              Muitas tentativas de login inválidas
            </span>
          </div>

          <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
            Acesso temporariamente bloqueado
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            Por segurança, sua conta foi bloqueada temporariamente após
            múltiplas tentativas de login com falha. Você poderá tentar
            novamente após o tempo de espera abaixo.
          </p>

          <div className="mb-8 inline-flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
            <Clock className="h-6 w-6 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Tempo restante
              </p>
              <p className="text-2xl font-bold tabular-nums text-gray-900 dark:text-white">
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Link to="/login">
              <Button
                variant="primary"
                size="lg"
                disabled={remaining > 0}
                className="w-full"
              >
                {remaining > 0 ? "Aguarde o tempo de espera" : "Tentar novamente"}
              </Button>
            </Link>

            <a
              href="mailto:suporte@bissaucursos.com"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <HeadphonesIcon className="h-5 w-5" />
              Falar com Suporte
            </a>
          </div>

          <div className="mt-6">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para o login
            </Link>
          </div>
        </motion.div>
      </AuthLayout>
    </>
  );
}
