import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { toastify } from "@/components/ui/Toast";
import api from "@/lib/axios";
import { APP_NAME } from "@/lib/constants";
import { Mail, ArrowLeft, Send, CheckCircle2 } from "lucide-react";

const forgotSchema = z.object({
  email: z.string().min(1, "E-mail é obrigatório").email("E-mail inválido"),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ForgotFormData) => {
    setIsLoading(true);
    try {
      await api.post("/auth/password/reset/", { email: data.email });
      setIsSent(true);
      toastify.success({
        message: "E-mail enviado!",
        description: "Verifique sua caixa de entrada para redefinir sua senha.",
      });
    } catch (error: any) {
      const msg =
        error?.response?.data?.error?.message ||
        "Não foi possível enviar o e-mail. Tente novamente.";
      toastify.error({ message: "Erro ao enviar", description: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Recuperar Senha | {APP_NAME}</title>
        <meta name="description" content="Recupere sua senha do BissauCursos e recupere o acesso à sua conta." />
      </Helmet>

      <AuthLayout
        title="Recuperar Senha"
        subtitle={isSent ? "Verifique seu e-mail" : "Enviaremos um link de recuperação para seu e-mail"}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {isSent ? (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                E-mail enviado!
              </h3>
              <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                Enviamos um link de recuperação para{" "}
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {document.querySelector<HTMLInputElement>('input[type="email"]')?.value}
                </span>
                . Verifique sua caixa de entrada e a pasta de spam.
              </p>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setIsSent(false)}
                className="w-full"
              >
                Enviar novamente
              </Button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="E-mail"
                type="email"
                placeholder="seu@email.com"
                leftIcon={<Mail className="h-4 w-4" />}
                error={errors.email?.message}
                {...register("email")}
              />

              <Button
                type="submit"
                size="lg"
                loading={isLoading}
                leftIcon={<Send className="h-5 w-5" />}
                className="w-full"
              >
                Enviar link de recuperação
              </Button>
            </form>
          )}

          <div className="mt-6 text-center">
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
