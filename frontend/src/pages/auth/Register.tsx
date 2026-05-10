import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { SocialLoginButtons } from "@/components/ui/SocialLoginButtons";
import { toastify } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { APP_NAME } from "@/lib/constants";
import { User, Mail, Lock, Gift, UserPlus } from "lucide-react";

const registerSchema = z
  .object({
    fullName: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
    email: z.string().min(1, "E-mail é obrigatório").email("E-mail inválido"),
    password: z
      .string()
      .min(8, "Senha deve ter pelo menos 8 caracteres")
      .regex(/[A-Z]/, "Deve conter uma letra maiúscula")
      .regex(/[a-z]/, "Deve conter uma letra minúscula")
      .regex(/\d/, "Deve conter um número"),
    confirmPassword: z.string().min(1, "Confirme sua senha"),
    referralCode: z.string().optional(),
    agreeTerms: z.literal(true, {
      errorMap: () => ({ message: "Você precisa aceitar os termos de uso" }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Senhas não conferem",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export function Register() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      referralCode: "",
      agreeTerms: false as unknown as true,
    },
  });

  const password = watch("password");

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await registerUser({
        full_name: data.fullName,
        email: data.email,
        password: data.password,
        password2: data.confirmPassword,
        referral_code: data.referralCode || undefined,
      });
      toastify.success({
        message: "Conta criada com sucesso!",
        description: "Enviamos um e-mail de verificação. Verifique sua caixa de entrada.",
      });
      navigate("/verify-email");
    } catch (error: any) {
      const msg =
        error?.response?.data?.error?.message ||
        "Não foi possível criar sua conta. Tente novamente.";
      toastify.error({ message: "Erro ao cadastrar", description: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Criar Conta | {APP_NAME}</title>
        <meta name="description" content="Cadastre-se no BissauCursos e comece a aprender Crioulo Guineense gratuitamente." />
      </Helmet>

      <AuthLayout
        title="Criar Conta"
        subtitle="Cadastre-se e comece a aprender Crioulo Guineense"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <SocialLoginButtons
            onGoogle={() => toastify.info({ message: "Google Login em breve" })}
            onFacebook={() => toastify.info({ message: "Facebook Login em breve" })}
            onApple={() => toastify.info({ message: "Apple Login em breve" })}
            isLoading={isLoading}
            className="mb-6"
          />

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-gray-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-4 text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                ou cadastre-se com e-mail
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Nome completo"
              type="text"
              placeholder="Seu nome completo"
              leftIcon={<User className="h-4 w-4" />}
              error={errors.fullName?.message}
              {...register("fullName")}
            />

            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              leftIcon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register("email")}
            />

            <div>
              <Input
                label="Senha"
                type="password"
                placeholder="Crie uma senha segura"
                leftIcon={<Lock className="h-4 w-4" />}
                showPasswordToggle
                error={errors.password?.message}
                {...register("password")}
              />
              <PasswordStrength password={password} showRequirements className="mt-2" />
            </div>

            <Input
              label="Confirmar senha"
              type="password"
              placeholder="Repita a senha"
              leftIcon={<Lock className="h-4 w-4" />}
              showPasswordToggle
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <Input
              label="Código de indicação (opcional)"
              type="text"
              placeholder="Ex: BISSAU2024"
              leftIcon={<Gift className="h-4 w-4" />}
              helperText="Ganhe benefícios ao usar um código de indicação"
              error={errors.referralCode?.message}
              {...register("referralCode")}
            />

            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                {...register("agreeTerms")}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 dark:border-gray-600"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Eu aceito os{" "}
                <Link
                  to="/terms"
                  className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
                >
                  Termos de Uso
                </Link>{" "}
                e{" "}
                <Link
                  to="/privacy"
                  className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
                >
                  Política de Privacidade
                </Link>
              </span>
            </label>
            {errors.agreeTerms && (
              <p className="text-xs text-red-500">{errors.agreeTerms.message}</p>
            )}

            <Button
              type="submit"
              size="lg"
              loading={isLoading}
              leftIcon={<UserPlus className="h-5 w-5" />}
              className="w-full"
            >
              Criar Conta
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Já tem uma conta?{" "}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              Faça login
            </Link>
          </p>
        </motion.div>
      </AuthLayout>
    </>
  );
}
