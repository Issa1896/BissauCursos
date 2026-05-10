import { useEffect, useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/Button";
import { toastify } from "@/components/ui/Toast";
import api from "@/lib/axios";
import { APP_NAME } from "@/lib/constants";
import {
  Mail,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

type VerificationStatus = "pending" | "verified" | "error" | "loading";

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<VerificationStatus>("pending");
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const token = searchParams.get("token");

  const verifyToken = useCallback(async () => {
    if (!token) return;
    setStatus("loading");
    try {
      await api.post("/auth/email/verify/", { token });
      setStatus("verified");
      toastify.success({
        message: "E-mail verificado!",
        description: "Sua conta foi ativada com sucesso.",
      });
    } catch {
      setStatus("error");
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      verifyToken();
    }
  }, [token, verifyToken]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleResend = async () => {
    if (isResending || countdown > 0) return;
    setIsResending(true);
    try {
      await api.post("/auth/email/resend/");
      toastify.success({
        message: "E-mail reenviado!",
        description: "Verifique sua caixa de entrada e a pasta de spam.",
      });
      setCountdown(60);
    } catch (error: any) {
      const msg =
        error?.response?.data?.error?.message ||
        "Não foi possível reenviar o e-mail. Tente novamente mais tarde.";
      toastify.error({ message: "Erro ao reenviar", description: msg });
    } finally {
      setIsResending(false);
    }
  };

  const statusConfig: Record<
    VerificationStatus,
    { icon: typeof Mail; title: string; description: string; color: string }
  > = {
    loading: {
      icon: Loader2,
      title: "Verificando...",
      description: "Aguarde enquanto verificamos seu e-mail.",
      color: "text-blue-500",
    },
    pending: {
      icon: Mail,
      title: "Verifique seu E-mail",
      description:
        "Enviamos um link de verificação para seu e-mail. Clique no link para ativar sua conta.",
      color: "text-primary-600 dark:text-primary-400",
    },
    verified: {
      icon: CheckCircle2,
      title: "E-mail Verificado!",
      description:
        "Sua conta foi ativada com sucesso. Agora você pode acessar todos os recursos da plataforma.",
      color: "text-green-500",
    },
    error: {
      icon: XCircle,
      title: "Falha na Verificação",
      description:
        "O link de verificação é inválido ou expirou. Solicite um novo link.",
      color: "text-red-500",
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <>
      <Helmet>
        <title>Verificar E-mail | {APP_NAME}</title>
        <meta
          name="description"
          content="Verifique seu e-mail para ativar sua conta no BissauCursos."
        />
      </Helmet>

      <AuthLayout title="Verificar E-mail">
        <motion.div
          key={status}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center"
        >
          <div
            className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full
            ${status === "verified" ? "bg-green-100 dark:bg-green-900/30" : ""}
            ${status === "error" ? "bg-red-100 dark:bg-red-900/30" : ""}
            ${status === "pending" ? "bg-primary-100 dark:bg-primary-900/30" : ""}
            ${status === "loading" ? "bg-gray-100 dark:bg-gray-800" : ""}
          `}
          >
            <Icon
              className={`h-10 w-10 ${config.color} ${status === "loading" ? "animate-spin" : ""}`}
            />
          </div>

          <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
            {config.title}
          </h2>
          <p className="mb-8 text-sm text-gray-500 dark:text-gray-400">
            {config.description}
          </p>

          {(status === "pending" || status === "error") && (
            <Button
              variant="outline"
              size="lg"
              onClick={handleResend}
              disabled={isResending || countdown > 0}
              leftIcon={
                isResending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <RefreshCw className="h-5 w-5" />
                )
              }
              className="w-full"
            >
              {countdown > 0
                ? `Reenviar em ${countdown}s`
                : "Reenviar e-mail de verificação"}
            </Button>
          )}

          {status === "verified" && (
            <Link to="/login">
              <Button size="lg" className="w-full">
                Ir para o Login
              </Button>
            </Link>
          )}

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
