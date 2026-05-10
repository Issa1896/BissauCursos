import { useState, useMemo, useCallback } from "react";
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { cn, formatDate, formatCurrency } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { User } from "@/types";
import {
  Search, Filter, Download, Mail, CheckCircle, XCircle, Eye, MoreHorizontal,
  UserCheck, UserX, AlertCircle, Users, Shield,
} from "lucide-react";

type FilterStatus = "all" | "verified" | "unverified" | "active" | "inactive";

interface StudentDetailModalProps {
  student: User | null;
  open: boolean;
  onClose: () => void;
}

function StudentDetailModal({ student, open, onClose }: StudentDetailModalProps) {
  if (!student) return null;
  return (
    <Modal isOpen={open} onClose={onClose} title="Detalhes do Estudante" size="lg">
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar size="lg" name={student.full_name} src={student.avatar} />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{student.full_name}</h3>
            <p className="text-sm text-gray-500">{student.email}</p>
            <p className="text-xs text-gray-400">Membro desde {formatDate(student.created_at)}</p>
          </div>
          <div className="ml-auto">
            <Badge variant={student.is_verified ? "success" : "warning"}>
              {student.is_verified ? "Verificado" : "Não verificado"}
            </Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <p className="text-xs text-gray-500">Telefone</p>
            <p className="font-medium text-gray-900 dark:text-white">{student.phone || "—"}</p>
          </div>
          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <p className="text-xs text-gray-500">Nível</p>
            <p className="font-medium text-gray-900 dark:text-white">{student.level || 1}</p>
          </div>
          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <p className="text-xs text-gray-500">XP Total</p>
            <p className="font-medium text-gray-900 dark:text-white">{student.xp_points?.toLocaleString() || 0}</p>
          </div>
          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <p className="text-xs text-gray-500">Código de Indicação</p>
            <p className="font-medium text-gray-900 dark:text-white">{student.referral_code || "—"}</p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>Fechar</Button>
          <Button variant="primary" size="sm">Enviar Email</Button>
        </div>
      </div>
    </Modal>
  );
}

const statusFilterOptions = [
  { value: "all", label: "Todos" },
  { value: "verified", label: "Verificados" },
  { value: "unverified", label: "Não verificados" },
  { value: "active", label: "Ativos" },
  { value: "inactive", label: "Inativos" },
];

export default function Students() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "students", { search, statusFilter, page }],
    queryFn: async () => {
      const params: Record<string, unknown> = { page };
      if (search) params.search = search;
      if (statusFilter !== "all") params.status = statusFilter;
      const { data } = await api.get("/admin/students/", { params });
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });

  const students: User[] = data?.results ?? sampleStudents;
  const totalPages = Math.ceil((data?.count ?? sampleStudents.length) / 20);

  const toggleSelect = (id: number) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    if (selected.length === students.length) setSelected([]);
    else setSelected(students.map((s) => s.id));
  };

  const handleBulkAction = useCallback(async () => {
    if (!bulkAction || selected.length === 0) return;
    try {
      await api.post(`/admin/students/bulk/${bulkAction}/`, { ids: selected });
      toastify.success({ message: `Operação realizada em ${selected.length} estudantes` });
      queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
      setSelected([]);
      setBulkAction("");
    } catch {
      toastify.error({ message: "Erro ao executar operação em lote" });
    }
  }, [bulkAction, selected, queryClient]);

  const exportCSV = () => {
    const headers = ["Nome", "Email", "Telefone", "Verificado", "Data de Cadastro"];
    const rows = students.map((s) => [s.full_name, s.email, s.phone || "", s.is_verified ? "Sim" : "Não", s.created_at]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "estudantes.csv";
    a.click();
    URL.revokeObjectURL(url);
    toastify.success({ message: "CSV exportado com sucesso" });
  };

  if (error) {
    return (
      <AdminLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">Erro ao carregar estudantes</h2>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet><title>Estudantes - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Estudantes"
        subtitle={`${data?.count ?? students.length} estudantes cadastrados`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={exportCSV}>
              Exportar CSV
            </Button>
            <Button variant="primary" size="sm" leftIcon={<Mail className="h-4 w-4" />}>
              Enviar Email
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text" placeholder="Buscar estudantes..." value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
              <Select options={statusFilterOptions} value={statusFilter} onChange={(v) => { setStatusFilter(v as FilterStatus); setPage(1); }} />
            </div>
            <div className="flex items-center gap-2">
              {selected.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">{selected.length} selecionados</span>
                  <Select
                    options={[
                      { value: "", label: "Ações em lote" },
                      { value: "verify", label: "Verificar" },
                      { value: "deactivate", label: "Desativar" },
                      { value: "send_email", label: "Enviar email" },
                    ]}
                    value={bulkAction}
                    onChange={setBulkAction}
                  />
                  <Button variant="primary" size="sm" onClick={handleBulkAction}>Aplicar</Button>
                </div>
              )}
            </div>
          </div>

          {isLoading ? (
            <SkeletonTable rows={8} />
          ) : students.length === 0 ? (
            <EmptyState title="Nenhum estudante encontrado" description="Tente ajustar os filtros de busca" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 pr-2">
                      <input type="checkbox" checked={selected.length === students.length && students.length > 0}
                        onChange={toggleAll} className="rounded border-gray-300" />
                    </th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Nome</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Email</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Telefone</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Matrículas</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Cadastro</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 pr-2">
                        <input type="checkbox" checked={selected.includes(student.id)}
                          onChange={() => toggleSelect(student.id)} className="rounded border-gray-300" />
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm" name={student.full_name} src={student.avatar} />
                          <span className="font-medium text-gray-900 dark:text-white">{student.full_name}</span>
                        </div>
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{student.email}</td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{student.phone || "—"}</td>
                      <td className="py-3 text-gray-900 dark:text-white font-medium">—</td>
                      <td className="py-3 text-gray-500">{formatDate(student.created_at)}</td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Badge variant={student.is_verified ? "success" : "warning"} size="sm">
                            {student.is_verified ? "Verificado" : "Não verif."}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setSelectedStudent(student); setDetailOpen(true); }}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700">
                            <Mail className="h-4 w-4" />
                          </button>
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

      <StudentDetailModal student={selectedStudent} open={detailOpen} onClose={() => setDetailOpen(false)} />
    </AdminLayout>
  );
}

const sampleStudents: User[] = [
  { id: 1, email: "maria@email.com", full_name: "Maria Silva", phone: "(11) 99999-0001", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: true, level: 5, xp_points: 1250, streak_days: 12, referral_code: "MARIA01", created_at: "2025-10-15T10:00:00Z" },
  { id: 2, email: "joao@email.com", full_name: "João Pereira", phone: "(11) 99999-0002", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: true, level: 3, xp_points: 780, streak_days: 5, referral_code: "JOAO02", created_at: "2025-11-20T10:00:00Z" },
  { id: 3, email: "ana@email.com", full_name: "Ana Costa", phone: "(11) 99999-0003", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: false, level: 2, xp_points: 340, streak_days: 3, referral_code: "ANA03", created_at: "2026-01-10T10:00:00Z" },
  { id: 4, email: "carlos@email.com", full_name: "Carlos Mendes", phone: "(11) 99999-0004", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: true, level: 7, xp_points: 2100, streak_days: 20, referral_code: "CARLOS04", created_at: "2025-08-05T10:00:00Z" },
  { id: 5, email: "beatriz@email.com", full_name: "Beatriz Santos", phone: "(11) 99999-0005", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: false, level: 1, xp_points: 120, streak_days: 1, referral_code: "BEATRIZ05", created_at: "2026-04-01T10:00:00Z" },
  { id: 6, email: "pedro@email.com", full_name: "Pedro Alves", phone: "(11) 99999-0006", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: true, level: 4, xp_points: 980, streak_days: 8, referral_code: "PEDRO06", created_at: "2025-12-12T10:00:00Z" },
  { id: 7, email: "lucia@email.com", full_name: "Lúcia Oliveira", phone: "(11) 99999-0007", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: true, level: 6, xp_points: 1650, streak_days: 15, referral_code: "LUCIA07", created_at: "2025-09-22T10:00:00Z" },
  { id: 8, email: "ricardo@email.com", full_name: "Ricardo Souza", phone: "(11) 99999-0008", avatar: "", bio: "", is_student: true, is_teacher: false, is_affiliate: false, is_verified: false, level: 2, xp_points: 290, streak_days: 2, referral_code: "RICARDO08", created_at: "2026-03-15T10:00:00Z" },
];
