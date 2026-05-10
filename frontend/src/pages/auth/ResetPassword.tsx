import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { toastify } from "@/components/ui/Toast";
import api from "@/lib/axios";
import { APP_NAME } from "@/lib/constants";
import { Lock, KeyRound, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Senha deve ter pelo menos 8 caracteres")
      .regex(/[A-Z]/, "Deve conter uma letra maiúscula")
      .regex(/[a-z]/, "Deve conter uma letra minúscula")
      .regex(/\d/, "Deve conter um número"),
    confirmPassword: z.string().min(1, "Confirme sua senha"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Senhas não conferem",
    path: ["confirmPassword"],
  });

type ResetFormData = z.infer<typeof resetSchema>;

export function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");

  const onSubmit = async (data: ResetFormData) => {
    if (!token) {
      toastify.error({ message: "Token inválido", description: "Link de recuperação inválido ou expirado." });
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/auth/password/reset/confirm/", {
        token,
        password: data.newPassword,
        password2: data.confirmPassword,
      });
      toastify.success({
        message: "Senha redefinida!",
        description: "Sua senha foi alterada com sucesso. Faça login com sua nova senha.",
      });
      navigate("/login");
    } catch (error: any) {
      const msg =
        error?.response?.data?.error?.message ||
        "Não foi possível redefinir sua senha. O link pode ter expirado.";
      toastify.error({ message: "Erro ao redefinir", description: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Redefinir Senha | {APP_NAME}</title>
        <meta name="description" content="Redefina sua senha do BissauCursos." />
      </Helmet>

      <PublicLayout>
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
          >
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 dark:bg-primary-900/30">
                <KeyRound className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                Redefinir Senha
              </h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Digite sua nova senha
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <Input
                  label="Nova senha"
                  type="password"
                  placeholder="Digite sua nova senha"
                  leftIcon={<Lock className="h-4 w-4" />}
                  showPasswordToggle
                  error={errors.newPassword?.message}
                  {...register("newPassword")}
                />
                <PasswordStrength password={newPassword} showRequirements className="mt-2" />
              </div>

              <Input
                label="Confirmar nova senha"
                type="password"
                placeholder="Repita a nova senha"
                leftIcon={<Lock className="h-4 w-4" />}
                showPasswordToggle
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />

              <Button
                type="submit"
                size="lg"
                loading={isLoading}
                className="w-full"
              >
                Redefinir Senha
              </Button>
            </form>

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
        </div>
      </PublicLayout>
    </>
  );
}
