import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useEnrollments } from "@/hooks/useApi";
import { cn, formatRelativeDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Enrollment } from "@/types";
import {
  BookOpen,
  Play,
  Clock,
  TrendingUp,
  Search,
  AlertCircle,
} from "lucide-react";

type FilterType = "all" | "in_progress" | "completed";
type SortType = "last_accessed" | "progress" | "name";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function MyCourses() {
  const { data, isLoading, error } = useEnrollments();
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("last_accessed");
  const [search, setSearch] = useState("");

  const enrollments = (data?.results || []) as Enrollment[];

  const filteredEnrollments = useMemo(() => {
    let result = [...enrollments];

    if (filter === "in_progress") {
      result = result.filter((e) => !e.is_completed);
    } else if (filter === "completed") {
      result = result.filter((e) => e.is_completed);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((e) => e.course.title.toLowerCase().includes(q));
    }

    result.sort((a, b) => {
      switch (sort) {
        case "progress":
          return b.progress_percentage - a.progress_percentage;
        case "name":
          return a.course.title.localeCompare(b.course.title);
        default:
          return new Date(b.enrolled_at).getTime() - new Date(a.enrolled_at).getTime();
      }
    });

    return result;
  }, [enrollments, filter, sort, search]);

  if (error) {
    return (
      <StudentLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              Erro ao carregar cursos
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Não foi possível carregar seus cursos. Tente novamente mais tarde.
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <Helmet>
        <title>Meus Cursos - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title="Meus Cursos"
        subtitle={`${enrollments.length} curso${enrollments.length !== 1 ? "s" : ""} matriculado${enrollments.length !== 1 ? "s" : ""}`}
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {(["all", "in_progress", "completed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                filter === f
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700",
              )}
            >
              {f === "all" ? "Todos" : f === "in_progress" ? "Em Andamento" : "Concluídos"}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar curso..."
              className="rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 placeholder-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortType)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            <option value="last_accessed">Último acesso</option>
            <option value="progress">Progresso</option>
            <option value="name">Nome</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="course-card" />
          ))}
        </div>
      ) : filteredEnrollments.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredEnrollments.map((enrollment) => (
            <motion.div key={enrollment.id} variants={itemVariants}>
              <Card variant="hover" padding="none" className="group overflow-hidden">
                <div className="relative aspect-[16/9] overflow-hidden">
                  {enrollment.course.thumbnail ? (
                    <img
                      src={enrollment.course.thumbnail}
                      alt={enrollment.course.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-600 to-primary-800">
                      <BookOpen className="h-12 w-12 text-white/60" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  {enrollment.is_completed && (
                    <div className="absolute left-3 top-3 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-white">
                      Concluído
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="flex items-center gap-2">
                      <Progress value={enrollment.progress_percentage} size="sm" color={enrollment.is_completed ? "success" : "primary"} className="flex-1" />
                      <span className="text-xs font-medium text-white">
                        {Math.round(enrollment.progress_percentage)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    {enrollment.course.category?.name || "Curso"}
                  </p>
                  <h3 className="mt-1 font-semibold text-gray-900 dark:text-white line-clamp-2">
                    {enrollment.course.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {enrollment.course.teacher?.full_name}
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {enrollment.enrolled_at ? formatRelativeDate(enrollment.enrolled_at) : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {Math.round(enrollment.progress_percentage)}% completo
                    </span>
                  </div>
                </div>
                <div className="border-t border-gray-100 px-4 py-3 dark:border-gray-700">
                  <Link to={`/painel/cursos/${enrollment.course.id}/player`}>
                    <Button variant="primary" size="sm" className="w-full">
                      {enrollment.is_completed ? (
                        <>Rever Curso</>
                      ) : (
                        <>
                          <Play className="h-4 w-4" />
                          Continuar
                        </>
                      )}
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <EmptyState
          icon={<BookOpen className="h-10 w-10" />}
          title={search || filter !== "all" ? "Nenhum curso encontrado" : "Você ainda não tem cursos"}
          description={
            search || filter !== "all"
              ? "Tente alterar os filtros ou busca."
              : "Explore nosso catálogo e comece a aprender crioulo guineense!"
          }
          action={
            search || filter !== "all"
              ? undefined
              : { label: "Explorar Cursos", onClick: () => window.location.href = "/cursos" }
          }
        />
      )}
    </StudentLayout>
  );
}
