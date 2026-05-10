import { useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCertificates } from "@/hooks/useApi";
import { formatDate } from "@/lib/utils";
import { APP_NAME, APP_URL } from "@/lib/constants";
import type { Certificate } from "@/types";
import {
  Award,
  Download,
  Share2,
  CheckCircle,
  Search,
  AlertCircle,
  CalendarDays,
  FileCheck,
  Copy,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Certificates() {
  const { data, isLoading, error } = useCertificates();
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const certificates = (data?.results || []) as Certificate[];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleShare = async (cert: Certificate) => {
    const url = `${APP_URL}/verificar-certificado/${cert.certificate_code}`;
    if (navigator.share) {
      await navigator.share({ title: `Certificado - ${cert.course_name}`, url });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  if (error) {
    return (
      <StudentLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              Erro ao carregar certificados
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Não foi possível carregar seus certificados. Tente novamente mais tarde.
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <Helmet>
        <title>Meus Certificados - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title="Meus Certificados"
        subtitle={`${certificates.length} certificado${certificates.length !== 1 ? "s" : ""} emitido${certificates.length !== 1 ? "s" : ""}`}
      />

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="card" className="h-80" />
          ))}
        </div>
      ) : certificates.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {certificates.map((cert) => (
            <motion.div key={cert.id} variants={itemVariants}>
              <Card
                variant="hover"
                className="relative overflow-hidden"
                onClick={() => setSelectedCert(cert)}
              >
                <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-gradient-to-br from-amber-400/20 to-yellow-500/20" />
                <CardContent>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/25">
                      <Award className="h-7 w-7 text-white" />
                    </div>
                    <Badge variant="success" size="sm">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Válido
                    </Badge>
                  </div>

                  <div className="mb-4 border-b border-gray-100 pb-4 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {cert.course_name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {cert.student_name}
                    </p>
                  </div>

                  <div className="mb-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Código</span>
                      <span className="font-mono text-xs font-medium text-gray-900 dark:text-white">
                        {cert.certificate_code}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Emissão</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatDate(cert.issue_date)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" className="flex-1" leftIcon={<Download className="h-4 w-4" />}>
                      PDF
                    </Button>
                    <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); handleShare(cert); }} leftIcon={<Share2 className="h-4 w-4" />}>
                      Compartilhar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <EmptyState
          icon={<Award className="h-10 w-10" />}
          title="Nenhum certificado ainda"
          description="Complete um curso para receber seu certificado digital!"
          action={{ label: "Ver cursos", onClick: () => window.location.href = "/painel/cursos" }}
        />
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedCert}
        onClose={() => setSelectedCert(null)}
        title="Detalhes do Certificado"
        size="lg"
        footer={
          <div className="flex w-full gap-2">
            <Button variant="primary" size="md" className="flex-1" leftIcon={<Download className="h-4 w-4" />}>
              Baixar PDF
            </Button>
            <Button variant="outline" size="md" className="flex-1" leftIcon={<Share2 className="h-4 w-4" />}>
              Compartilhar
            </Button>
          </div>
        }
      >
        {selectedCert && (
          <div className="space-y-6">
            <div className="rounded-2xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-8 text-center dark:border-amber-800 dark:from-amber-950/30 dark:to-yellow-950/30">
              <Award className="mx-auto h-16 w-16 text-amber-500" />
              <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
                Certificado de Conclusão
              </h3>
              <p className="mt-2 text-lg text-gray-700 dark:text-gray-300">
                {selectedCert.course_name}
              </p>
              <div className="mx-auto mt-4 h-px w-24 bg-amber-400" />
              <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                Certificamos que <span className="font-semibold text-gray-900 dark:text-white">{selectedCert.student_name}</span> concluiu com êxito o curso.
              </p>
              <div className="mt-6 flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <CalendarDays className="h-4 w-4" />
                  {formatDate(selectedCert.issue_date)}
                </div>
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <FileCheck className="h-4 w-4" />
                  Código: {selectedCert.certificate_code}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Search className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Link público de verificação</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {APP_URL}/verificar-certificado/{selectedCert.certificate_code}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={copiedCode === selectedCert.certificate_code ? <CheckCircle className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  onClick={() => handleCopyCode(`${APP_URL}/verificar-certificado/${selectedCert.certificate_code}`)}
                >
                  {copiedCode === selectedCert.certificate_code ? "Copiado" : "Copiar"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </StudentLayout>
  );
}
