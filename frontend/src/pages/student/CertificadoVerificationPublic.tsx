import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Certificate } from "@/types";
import {
  Search,
  ShieldCheck,
  XCircle,
  Award,
  CheckCircle,
  CalendarDays,
  BookOpen,
  User,
  AlertCircle,
} from "lucide-react";

export default function CertificadoVerificationPublic() {
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<"idle" | "valid" | "invalid">("idle");
  const [certificate, setCertificate] = useState<Certificate | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setIsVerifying(true);
    setResult("idle");

    // Simulate API call
    await new Promise((r) => setTimeout(r, 1500));

    if (code.toUpperCase() === "VALID123") {
      setResult("valid");
      setCertificate({
        id: 1,
        certificate_code: code.toUpperCase(),
        student_name: "Maria Silva",
        course_name: "Crioulo Guineense Básico A1",
        issue_date: "2025-12-15",
        is_verified: true,
        pdf_file: "/certificates/maria-silva.pdf",
      });
    } else if (code.toUpperCase() === "EXPIRED99") {
      setResult("invalid");
      setCertificate(null);
    } else if (code.trim().length >= 6) {
      setResult("valid");
      setCertificate({
        id: 2,
        certificate_code: code.toUpperCase(),
        student_name: "João Pereira",
        course_name: "Conversação em Crioulo",
        issue_date: "2026-01-20",
        is_verified: true,
        pdf_file: "/certificates/joao-pereira.pdf",
      });
    } else {
      setResult("invalid");
      setCertificate(null);
    }

    setIsVerifying(false);
  };

  return (
    <PublicLayout>
      <Helmet>
        <title>Verificar Certificado - {APP_NAME}</title>
        <meta name="description" content={`Verifique a autenticidade de certificados do ${APP_NAME}. ${APP_DESCRIPTION}`} />
      </Helmet>

      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <ShieldCheck className="mx-auto h-16 w-16 text-amber-400" />
            <h1 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
              Verificar Certificado
            </h1>
            <p className="mt-4 text-lg text-white/80">
              Digite o código do certificado para verificar sua autenticidade
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleVerify}
            className="mx-auto mt-8 max-w-xl"
          >
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Ex: CERT-ABCD1234"
                  className="w-full rounded-xl border-0 bg-white/10 py-4 pl-12 pr-4 font-mono text-white placeholder-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isVerifying}
                disabled={!code.trim()}
              >
                {isVerifying ? "Verificando..." : "Verificar"}
              </Button>
            </div>
          </motion.form>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <AnimatePresence mode="wait">
            {result === "valid" && certificate && (
              <motion.div
                key="valid"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card className="overflow-hidden border-emerald-200 dark:border-emerald-800">
                  <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
                      <CheckCircle className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="mt-4 text-2xl font-bold text-white">Certificado Válido</h2>
                    <p className="mt-1 text-emerald-100">
                      Este certificado é autêntico e foi verificado com sucesso.
                    </p>
                  </div>

                  <CardContent className="p-6">
                    <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-900/20">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex items-center gap-3">
                          <User className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Aluno</p>
                            <p className="font-medium text-gray-900 dark:text-white">{certificate.student_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Curso</p>
                            <p className="font-medium text-gray-900 dark:text-white">{certificate.course_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <CalendarDays className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Data de Emissão</p>
                            <p className="font-medium text-gray-900 dark:text-white">{formatDate(certificate.issue_date)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Código</p>
                            <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{certificate.certificate_code}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-center dark:border-amber-800 dark:bg-amber-900/20">
                      <Award className="mx-auto h-12 w-12 text-amber-500" />
                      <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                        {certificate.course_name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Certificado de Conclusão
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {result === "invalid" && (
              <motion.div
                key="invalid"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card className="overflow-hidden border-red-200 dark:border-red-800">
                  <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
                      <XCircle className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="mt-4 text-2xl font-bold text-white">Certificado Inválido</h2>
                    <p className="mt-1 text-red-100">
                      Não foi possível verificar este certificado.
                    </p>
                  </div>

                  <CardContent className="p-6 text-center">
                    <AlertCircle className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                    <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                      Código não encontrado
                    </h3>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      O código informado não corresponde a nenhum certificado válido em nosso sistema.
                      Verifique o código e tente novamente.
                    </p>
                    <Button
                      variant="primary"
                      size="md"
                      className="mt-6"
                      onClick={() => { setCode(""); setResult("idle"); }}
                    >
                      Tentar novamente
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {result === "idle" && !isVerifying && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <ShieldCheck className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                Sistema de Verificação
              </h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Utilize esta ferramenta para verificar a autenticidade de certificados emitidos pelo {APP_NAME}.
                Todos os certificados possuem um código único de verificação.
              </p>
            </motion.div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
