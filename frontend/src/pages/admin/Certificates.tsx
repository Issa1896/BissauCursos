import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { toastify } from "@/components/ui/Toast";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { formatDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Certificate } from "@/types";
import {
  Search, Plus, Award, CheckCircle, XCircle, Download, FileText, AlertCircle, Shield,
} from "lucide-react";

const sampleCertificates: Certificate[] = [
  { id: 1, certificate_code: "BC-2026-0001", student_name: "Maria Silva", course_name: "Português Básico", issue_date: "2026-05-07", is_verified: true, pdf_file: "" },
  { id: 2, certificate_code: "BC-2026-0002", student_name: "João Pereira", course_name: "Crioulo Intermediário", issue_date: "2026-05-06", is_verified: true, pdf_file: "" },
  { id: 3, certificate_code: "BC-2026-0003", student_name: "Ana Costa", course_name: "Inglês Avançado", issue_date: "2026-05-05", is_verified: false, pdf_file: "" },
  { id: 4, certificate_code: "BC-2026-0004", student_name: "Carlos Mendes", course_name: "Francês Básico", issue_date: "2026-05-04", is_verified: true, pdf_file: "" },
  { id: 5, certificate_code: "BC-2026-0005", student_name: "Beatriz Santos", course_name: "Espanhol Básico", issue_date: "2026-05-03", is_verified: false, pdf_file: "" },
  { id: 6, certificate_code: "BC-2026-0006", student_name: "Pedro Alves", course_name: "Português Intermediário", issue_date: "2026-05-02", is_verified: true, pdf_file: "" },
];

export default function Certificates() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [generateModal, setGenerateModal] = useState(false);
  const [generateCount, setGenerateCount] = useState(1);
  const [confirmAction, setConfirmAction] = useState<{ id: number; action: "verify" | "revoke" } | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "certificates", { search, statusFilter, page }],
    queryFn: async () => {
      const params: Record<string, unknown> = { page };
      if (search) params.search = search;
      if (statusFilter !== "all") params.status = statusFilter;
      const { data } = await api.get("/admin/certificates/", { params });
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });

  const certificates: Certificate[] = data?.results ?? sampleCertificates;
  const totalPages = Math.ceil((data?.count ?? sampleCertificates.length) / 20);

  const handleAction = () => {
    if (!confirmAction) return;
    toastify.success({
      message: confirmAction.action === "verify" ? "Certificado verificado" : "Certificado revogado",
    });
    setConfirmAction(null);
  };

  const handleBulkGenerate = () => {
    toastify.success({ message: `${generateCount} certificados gerados com sucesso` });
    setGenerateModal(false);
  };

  if (error) {
    return (
      <AdminLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">Erro ao carregar certificados</h2>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet><title>Certificados - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Certificados"
        subtitle={`${data?.count ?? sampleCertificates.length} certificados`}
        actions={
          <div className="flex gap-2">
            <Link to="/admin/certificados/modelos">
              <Button variant="outline" size="sm" leftIcon={<Award className="h-4 w-4" />}>
                Modelos
              </Button>
            </Link>
            <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setGenerateModal(true)}>
              Gerar Certificados
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Buscar certificados..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
            </div>
            <Select options={[
              { value: "all", label: "Todos" },
              { value: "verified", label: "Verificados" },
              { value: "revoked", label: "Revogados" },
              { value: "pending", label: "Pendentes" },
            ]} value={statusFilter} onChange={setStatusFilter} />
          </div>

          {isLoading ? (
            <SkeletonTable rows={6} />
          ) : certificates.length === 0 ? (
            <EmptyState title="Nenhum certificado" description="Os certificados aparecerão aqui quando emitidos" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Código</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Estudante</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Curso</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Emissão</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((cert) => (
                    <tr key={cert.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3">
                        <code className="font-mono text-sm font-medium text-gray-900 dark:text-white">{cert.certificate_code}</code>
                      </td>
                      <td className="py-3 text-gray-900 dark:text-white font-medium">{cert.student_name}</td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{cert.course_name}</td>
                      <td className="py-3 text-gray-500">{formatDate(cert.issue_date)}</td>
                      <td className="py-3">
                        <Badge variant={cert.is_verified ? "success" : "danger"} size="sm">
                          {cert.is_verified ? "Verificado" : "Revogado"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Download className="h-4 w-4" />
                          </button>
                          {cert.is_verified ? (
                            <button onClick={() => setConfirmAction({ id: cert.id, action: "revoke" })}
                              className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                              <XCircle className="h-4 w-4" />
                            </button>
                          ) : (
                            <button onClick={() => setConfirmAction({ id: cert.id, action: "verify" })}
                              className="rounded-lg p-1.5 text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                              <CheckCircle className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!confirmAction} onClose={() => setConfirmAction(null)}
        title={confirmAction?.action === "verify" ? "Verificar Certificado" : "Revogar Certificado"} size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {confirmAction?.action === "verify"
              ? "Tem certeza que deseja verificar este certificado?"
              : "Tem certeza que deseja revogar este certificado? Esta ação pode ser desfeita."}
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setConfirmAction(null)}>Cancelar</Button>
            <Button variant={confirmAction?.action === "verify" ? "primary" : "danger"} size="sm" onClick={handleAction}>
              {confirmAction?.action === "verify" ? "Verificar" : "Revogar"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={generateModal} onClose={() => setGenerateModal(false)} title="Gerar Certificados em Lote" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Selecione a quantidade de certificados a serem gerados para alunos que concluíram cursos.
          </p>
          <Input label="Quantidade" type="number" value={generateCount}
            onChange={(e) => setGenerateCount(Number(e.target.value))} min={1} max={100} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setGenerateModal(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleBulkGenerate}>Gerar</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
