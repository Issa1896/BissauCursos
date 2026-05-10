import { useState } from "react";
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
import { cn, formatDate, formatCurrency } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search, Filter, CheckCircle, XCircle, Eye, Star, BookOpen, Users, DollarSign,
  AlertCircle, Shield, ShieldOff, UserCheck, UserX, MoreHorizontal,
} from "lucide-react";

interface Teacher {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  avatar: string;
  bio: string;
  is_verified: boolean;
  is_active: boolean;
  commission_rate: number;
  total_courses: number;
  total_students: number;
  average_rating: number;
  created_at: string;
  application_status: "pending" | "approved" | "rejected";
}

const teachers: Teacher[] = [
  { id: 1, full_name: "Prof. Antônio Ferreira", email: "antonio@email.com", phone: "(11) 98888-0001", avatar: "", bio: "Professor de português há 10 anos", is_verified: true, is_active: true, commission_rate: 70, total_courses: 5, total_students: 342, average_rating: 4.8, created_at: "2025-06-01T10:00:00Z", application_status: "approved" },
  { id: 2, full_name: "Profa. Carla Mendes", email: "carla@email.com", phone: "(11) 98888-0002", avatar: "", bio: "Especialista em crioulo guineense", is_verified: true, is_active: true, commission_rate: 75, total_courses: 3, total_students: 189, average_rating: 4.6, created_at: "2025-07-15T10:00:00Z", application_status: "approved" },
  { id: 3, full_name: "Prof. Roberto Lima", email: "roberto@email.com", phone: "(11) 98888-0003", avatar: "", bio: "Professor de inglês", is_verified: false, is_active: true, commission_rate: 65, total_courses: 2, total_students: 95, average_rating: 4.3, created_at: "2025-09-10T10:00:00Z", application_status: "approved" },
  { id: 4, full_name: "Julia Santos", email: "julia@email.com", phone: "(11) 98888-0004", avatar: "", bio: "Apaixonada por ensinar francês", is_verified: false, is_active: false, commission_rate: 60, total_courses: 0, total_students: 0, average_rating: 0, created_at: "2026-04-20T10:00:00Z", application_status: "pending" },
  { id: 5, full_name: "Prof. Marcos Paulo", email: "marcos@email.com", phone: "(11) 98888-0005", avatar: "", bio: "Professor de espanhol", is_verified: true, is_active: true, commission_rate: 70, total_courses: 4, total_students: 267, average_rating: 4.9, created_at: "2025-05-01T10:00:00Z", application_status: "approved" },
];

export default function Teachers() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [commissionModal, setCommissionModal] = useState(false);
  const [commissionRate, setCommissionRate] = useState(70);
  const [assignModal, setAssignModal] = useState(false);

  const filtered = teachers.filter((t) => {
    const matchesSearch = t.full_name.toLowerCase().includes(search.toLowerCase()) || t.email.toLowerCase().includes(search.toLowerCase());
    if (filter === "all") return matchesSearch;
    if (filter === "pending") return matchesSearch && t.application_status === "pending";
    if (filter === "approved") return matchesSearch && t.application_status === "approved";
    if (filter === "active") return matchesSearch && t.is_active;
    return matchesSearch;
  });

  const handleApprove = (id: number) => {
    toastify.success({ message: "Professor aprovado com sucesso" });
  };

  const handleReject = (id: number) => {
    toastify.success({ message: "Candidatura rejeitada" });
  };

  const handleSaveCommission = () => {
    toastify.success({ message: `Comissão ajustada para ${commissionRate}%` });
    setCommissionModal(false);
  };

  return (
    <AdminLayout>
      <Helmet><title>Professores - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Professores"
        subtitle={`${teachers.length} professores cadastrados`}
        actions={
          <Button variant="primary" size="sm" leftIcon={<UserCheck className="h-4 w-4" />}>
            Novo Professor
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Buscar professores..." value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
              </div>
              <Select options={[
                { value: "all", label: "Todos" },
                { value: "pending", label: "Pendentes" },
                { value: "approved", label: "Aprovados" },
                { value: "active", label: "Ativos" },
              ]} value={filter} onChange={setFilter} />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="Nenhum professor encontrado" description="Tente ajustar os filtros" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Nome</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Email</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Cursos</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Alunos</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Avaliação</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Comissão</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((teacher) => (
                    <tr key={teacher.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm" name={teacher.full_name} src={teacher.avatar} />
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">{teacher.full_name}</span>
                            {teacher.application_status === "pending" && (
                              <Badge variant="warning" size="sm" className="ml-2">Pendente</Badge>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{teacher.email}</td>
                      <td className="py-3 text-gray-900 dark:text-white font-medium">{teacher.total_courses}</td>
                      <td className="py-3 text-gray-900 dark:text-white font-medium">{teacher.total_students}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-amber-400" />
                          <span className="font-medium text-gray-900 dark:text-white">{teacher.average_rating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{teacher.commission_rate}%</td>
                      <td className="py-3">
                        <Badge variant={teacher.is_active ? "success" : "danger"} size="sm">
                          {teacher.is_active ? "Ativo" : "Inativo"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setSelectedTeacher(teacher); setDetailOpen(true); }}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700">
                            <Eye className="h-4 w-4" />
                          </button>
                          {teacher.application_status === "pending" && (
                            <>
                              <button onClick={() => handleApprove(teacher.id)}
                                className="rounded-lg p-1.5 text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button onClick={() => handleReject(teacher.id)}
                                className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button onClick={() => { setSelectedTeacher(teacher); setCommissionRate(teacher.commission_rate); setCommissionModal(true); }}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700">
                            <DollarSign className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title="Detalhes do Professor" size="lg">
        {selectedTeacher && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar size="lg" name={selectedTeacher.full_name} src={selectedTeacher.avatar} />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedTeacher.full_name}</h3>
                <p className="text-sm text-gray-500">{selectedTeacher.email}</p>
                <p className="text-xs text-gray-400">{selectedTeacher.bio}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl border border-gray-200 p-4 text-center dark:border-gray-700">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedTeacher.total_courses}</p>
                <p className="text-xs text-gray-500">Cursos</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-4 text-center dark:border-gray-700">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedTeacher.total_students}</p>
                <p className="text-xs text-gray-500">Alunos</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-4 text-center dark:border-gray-700">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedTeacher.average_rating.toFixed(1)}</p>
                <p className="text-xs text-gray-500">Avaliação</p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => setDetailOpen(false)}>Fechar</Button>
              <Button variant="primary" size="sm">Atribuir Cursos</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={commissionModal} onClose={() => setCommissionModal(false)} title="Ajustar Comissão" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Comissão atual para {selectedTeacher?.full_name}: <strong>{commissionRate}%</strong>
          </p>
          <Input label="Taxa de Comissão (%)" type="number" value={commissionRate}
            onChange={(e) => setCommissionRate(Number(e.target.value))} min={0} max={100} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setCommissionModal(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleSaveCommission}>Salvar</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
