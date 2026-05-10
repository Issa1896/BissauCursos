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
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Course } from "@/types";
import {
  Search, Filter, Plus, Copy, Archive, Trash2, Eye, Edit, MoreHorizontal,
  CheckCircle, XCircle, AlertCircle, BookOpen, Star, Globe,
} from "lucide-react";

export default function Courses() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "courses", { search, statusFilter, categoryFilter, page }],
    queryFn: async () => {
      const params: Record<string, unknown> = { page };
      if (search) params.search = search;
      if (statusFilter !== "all") params.status = statusFilter;
      if (categoryFilter !== "all") params.category = categoryFilter;
      const { data } = await api.get("/admin/courses/", { params });
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });

  const courses: Course[] = data?.results ?? sampleCourses;

  const handleDuplicate = (id: number) => {
    toastify.success({ message: "Curso duplicado com sucesso" });
  };

  const handleArchive = (id: number) => {
    toastify.success({ message: "Curso arquivado" });
  };

  const handleDelete = (id: number) => {
    toastify.success({ message: "Curso excluído" });
    setDeleteConfirm(null);
  };

  const handleBulkPublish = (publish: boolean) => {
    toastify.success({ message: publish ? "Cursos publicados" : "Cursos despublicados" });
  };

  if (error) {
    return (
      <AdminLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">Erro ao carregar cursos</h2>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet><title>Cursos - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Cursos"
        subtitle={`${data?.count ?? courses.length} cursos cadastrados`}
        actions={
          <Link to="/admin/cursos/novo">
            <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
              Novo Curso
            </Button>
          </Link>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Buscar cursos..." value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
              </div>
              <Select options={[
                { value: "all", label: "Todas categorias" },
                { value: "portugues", label: "Português" },
                { value: "crioulo", label: "Crioulo" },
                { value: "ingles", label: "Inglês" },
              ]} value={categoryFilter} onChange={setCategoryFilter} />
              <Select options={[
                { value: "all", label: "Todos status" },
                { value: "published", label: "Publicado" },
                { value: "draft", label: "Rascunho" },
                { value: "archived", label: "Arquivado" },
              ]} value={statusFilter} onChange={setStatusFilter} />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => handleBulkPublish(true)}>Publicar</Button>
              <Button variant="outline" size="sm" onClick={() => handleBulkPublish(false)}>Despublicar</Button>
            </div>
          </div>

          {isLoading ? (
            <SkeletonTable rows={8} />
          ) : courses.length === 0 ? (
            <EmptyState title="Nenhum curso encontrado" description="Crie seu primeiro curso" action={{ label: "Criar Curso", onClick: () => window.location.href = "/admin/cursos/novo" }} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Curso</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Categoria</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Professor</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Preço</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Alunos</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Avaliação</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-900/20">
                            <BookOpen className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-900 dark:text-white max-w-[200px]">{course.title}</p>
                            <p className="text-xs text-gray-500">{course.total_lessons} aulas · {course.total_modules} módulos</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{course.category?.name || "—"}</td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{course.teacher?.full_name || "—"}</td>
                      <td className="py-3">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {course.is_free ? "Grátis" : formatCurrency(course.promotional_price || course.price_monthly)}
                        </span>
                      </td>
                      <td className="py-3 text-gray-900 dark:text-white font-medium">{course.total_enrollments}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-amber-400" />
                          <span>{course.average_rating?.toFixed(1) || "0.0"}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge variant={course.is_published ? "success" : "warning"} size="sm">
                          {course.is_published ? "Publicado" : "Rascunho"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <Link to={`/admin/cursos/${course.id}`}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700">
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button onClick={() => handleDuplicate(course.id)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700">
                            <Copy className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleArchive(course.id)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700">
                            <Archive className="h-4 w-4" />
                          </button>
                          <button onClick={() => setDeleteConfirm(course.id)}
                            className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                            <Trash2 className="h-4 w-4" />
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

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirmar Exclusão" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Tem certeza que deseja excluir este curso? Esta ação não pode ser desfeita.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancelar</Button>
            <Button variant="danger" size="sm" onClick={() => handleDelete(deleteConfirm!)}>Excluir</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}

const totalPages = 1;

const sampleCourses: Course[] = [
  { id: 1, title: "Português Básico", slug: "portugues-basico", subtitle: "Aprenda o básico", description: "", short_description: "", category: { id: 1, name: "Português", slug: "portugues" }, teacher: { id: 1, email: "a@b.com", full_name: "Prof. Antônio", phone: "", avatar: "", bio: "", is_student: false, is_teacher: true, is_affiliate: false, is_verified: true, level: 1, xp_points: 0, streak_days: 0, referral_code: "", created_at: "" }, price_monthly: "49.90", price_lifetime: "299.00", promotional_price: "29.90", is_free: false, has_certificate: true, thumbnail: "", level: "beginner", language: "Português", duration_hours: 20, total_lessons: 24, total_modules: 6, average_rating: 4.8, total_enrollments: 342, total_reviews: 45, is_published: true, is_featured: true, is_popular: true, tags: [] },
  { id: 2, title: "Crioulo Intermediário", slug: "crioulo-intermediario", subtitle: "", description: "", short_description: "", category: { id: 2, name: "Crioulo", slug: "crioulo" }, teacher: { id: 2, email: "b@b.com", full_name: "Profa. Carla", phone: "", avatar: "", bio: "", is_student: false, is_teacher: true, is_affiliate: false, is_verified: true, level: 1, xp_points: 0, streak_days: 0, referral_code: "", created_at: "" }, price_monthly: "59.90", price_lifetime: "349.00", promotional_price: "39.90", is_free: false, has_certificate: true, thumbnail: "", level: "intermediate", language: "Crioulo", duration_hours: 30, total_lessons: 36, total_modules: 8, average_rating: 4.6, total_enrollments: 189, total_reviews: 28, is_published: true, is_featured: false, is_popular: true, tags: [] },
  { id: 3, title: "Inglês Avançado", slug: "ingles-avancado", subtitle: "", description: "", short_description: "", category: { id: 3, name: "Inglês", slug: "ingles" }, teacher: { id: 3, email: "c@b.com", full_name: "Prof. Roberto", phone: "", avatar: "", bio: "", is_student: false, is_teacher: true, is_affiliate: false, is_verified: true, level: 1, xp_points: 0, streak_days: 0, referral_code: "", created_at: "" }, price_monthly: "69.90", price_lifetime: "399.00", promotional_price: "49.90", is_free: false, has_certificate: true, thumbnail: "", level: "advanced", language: "Inglês", duration_hours: 40, total_lessons: 48, total_modules: 10, average_rating: 4.3, total_enrollments: 95, total_reviews: 12, is_published: false, is_featured: false, is_popular: false, tags: [] },
  { id: 4, title: "Francês Básico", slug: "frances-basico", subtitle: "", description: "", short_description: "", category: { id: 4, name: "Francês", slug: "frances" }, teacher: { id: 1, email: "a@b.com", full_name: "Prof. Antônio", phone: "", avatar: "", bio: "", is_student: false, is_teacher: true, is_affiliate: false, is_verified: true, level: 1, xp_points: 0, streak_days: 0, referral_code: "", created_at: "" }, price_monthly: "39.90", price_lifetime: "249.00", promotional_price: "19.90", is_free: false, has_certificate: true, thumbnail: "", level: "beginner", language: "Francês", duration_hours: 15, total_lessons: 18, total_modules: 4, average_rating: 4.5, total_enrollments: 67, total_reviews: 8, is_published: true, is_featured: false, is_popular: false, tags: [] },
  { id: 5, title: "Espanhol Básico", slug: "espanhol-basico", subtitle: "", description: "", short_description: "", category: { id: 5, name: "Espanhol", slug: "espanhol" }, teacher: { id: 5, email: "d@b.com", full_name: "Prof. Marcos", phone: "", avatar: "", bio: "", is_student: false, is_teacher: true, is_affiliate: false, is_verified: true, level: 1, xp_points: 0, streak_days: 0, referral_code: "", created_at: "" }, price_monthly: "44.90", price_lifetime: "279.00", promotional_price: "24.90", is_free: true, has_certificate: false, thumbnail: "", level: "beginner", language: "Espanhol", duration_hours: 18, total_lessons: 20, total_modules: 5, average_rating: 4.9, total_enrollments: 267, total_reviews: 52, is_published: true, is_featured: true, is_popular: true, tags: [] },
];
