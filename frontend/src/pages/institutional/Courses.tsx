import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useCourses } from "@/hooks/useApi";
import { cn, formatCurrency } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Course } from "@/types";
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  Clock,
  BookOpen,
  Users,
  ChevronDown,
  ArrowUpDown,
  Filter,
  AlertCircle,
  GraduationCap,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";

const categories = [
  { id: "all", label: "Todos" },
  { id: "basico", label: "Básico" },
  { id: "intermediario", label: "Intermediário" },
  { id: "avancado", label: "Avançado" },
  { id: "conversacao", label: "Conversação" },
  { id: "cultura", label: "Cultura" },
  { id: "negocios", label: "Negócios" },
  { id: "viagem", label: "Viagem" },
];

const levels = ["todos", "iniciante", "intermediario", "avancado"];
const sortOptions = [
  { value: "popular", label: "Mais Populares" },
  { value: "newest", label: "Mais Recentes" },
  { value: "price_asc", label: "Menor Preço" },
  { value: "price_desc", label: "Maior Preço" },
  { value: "rating", label: "Melhor Avaliação" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "all");
  const [level, setLevel] = useState(searchParams.get("level") || "todos");
  const [sort, setSort] = useState(searchParams.get("sort") || "popular");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [allCourses, setAllCourses] = useState<Course[]>([]);

  const filters: Record<string, unknown> = {
    is_published: true,
    ordering: sort === "newest" ? "-created_at" : sort === "price_asc" ? "price_monthly" : sort === "price_desc" ? "-price_monthly" : sort === "rating" ? "-average_rating" : "-total_enrollments",
    page,
    limit: 12,
  };
  if (search) filters.search = search;
  if (activeCategory !== "all") filters.category__slug = activeCategory;
  if (level !== "todos") filters.level = level;

  const { data, isLoading, error } = useCourses(filters);

  useEffect(() => {
    if (data?.results) {
      if (page === 1) {
        setAllCourses(data.results);
      } else {
        setAllCourses((prev) => [...prev, ...data.results]);
      }
    }
  }, [data, page]);

  useEffect(() => {
    setPage(1);
    setAllCourses([]);
  }, [search, activeCategory, level, sort]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setAllCourses([]);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    setSearchParams(params);
  }

  function handleLoadMore() {
    if (data?.next) {
      setPage((p) => p + 1);
    }
  }

  function clearFilters() {
    setSearch("");
    setActiveCategory("all");
    setLevel("todos");
    setSort("popular");
    setSearchParams({});
  }

  const hasActiveFilters = search || activeCategory !== "all" || level !== "todos";

  if (error) {
    return (
      <PublicLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              Erro ao carregar cursos
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Não foi possível carregar os cursos. Tente novamente mais tarde.
            </p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <Helmet>
        <title>Cursos - {APP_NAME}</title>
        <meta
          name="description"
          content="Explore todos os cursos de Crioulo Guineense disponíveis. Do básico ao avançado, encontre o curso ideal para você."
        />
      </Helmet>

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Nossos Cursos
            </h1>
            <p className="mt-4 text-lg text-white/80">
              Aprenda Crioulo Guineense com os melhores professores nativos
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSearch}
            className="mx-auto mt-8 max-w-2xl"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cursos..."
                className="w-full rounded-xl border-0 bg-white/10 py-4 pl-12 pr-12 text-white placeholder-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.form>
        </div>
      </section>

      {/* Filters */}
      <section className="sticky top-16 z-30 border-b border-gray-200 bg-white/80 backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Category Pills */}
          <div className="flex items-center gap-4 overflow-x-auto py-4 scrollbar-hide">
            <div className="flex gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    activeCategory === cat.id
                      ? "bg-primary-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="ml-auto hidden items-center gap-2 sm:flex">
              {/* Level Filter */}
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
              >
                {levels.map((l) => (
                  <option key={l} value={l}>
                    {l === "todos" ? "Todos os Níveis" : l.charAt(0).toUpperCase() + l.slice(1)}
                  </option>
                ))}
              </select>

              {/* Sort */}
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2 pr-8 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ArrowUpDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-300 sm:hidden"
            >
              <Filter className="h-4 w-4" />
              Filtros
            </button>
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="border-t border-gray-200 pb-4 dark:border-gray-700 sm:hidden"
            >
              <div className="mt-4 space-y-3">
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                >
                  {levels.map((l) => (
                    <option key={l} value={l}>
                      {l === "todos" ? "Todos os Níveis" : l.charAt(0).toUpperCase() + l.slice(1)}
                    </option>
                  ))}
                </select>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}

          {/* Active Filters Bar */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 border-t border-gray-100 py-3 dark:border-gray-800">
              <span className="text-xs text-gray-500 dark:text-gray-400">Filtros ativos:</span>
              {search && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  Busca: {search}
                  <button onClick={() => setSearch("")}><X className="h-3 w-3" /></button>
                </span>
              )}
              {activeCategory !== "all" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  {categories.find((c) => c.id === activeCategory)?.label}
                  <button onClick={() => setActiveCategory("all")}><X className="h-3 w-3" /></button>
                </span>
              )}
              {level !== "todos" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  {level}
                  <button onClick={() => setLevel("todos")}><X className="h-3 w-3" /></button>
                </span>
              )}
              <button onClick={clearFilters} className="ml-auto text-xs text-primary-600 hover:underline dark:text-primary-400">
                Limpar todos
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          {isLoading && page === 1 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                  <Skeleton className="aspect-[16/9] w-full rounded-xl" />
                  <Skeleton className="mt-4 h-4 w-3/4" />
                  <Skeleton className="mt-2 h-3 w-1/2" />
                  <Skeleton className="mt-4 h-8 w-full" />
                </div>
              ))}
            </div>
          ) : allCourses.length > 0 ? (
            <>
              <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                {data?.count || 0} cursos encontrados
              </p>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {allCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </motion.div>

              {data?.next && (
                <div className="mt-8 text-center">
                  <button
                    onClick={handleLoadMore}
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-8 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    {isLoading ? "Carregando..." : "Carregar mais cursos"}
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
              <BookOpen className="h-16 w-16 text-gray-300 dark:text-gray-600" />
              <h3 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                Nenhum curso encontrado
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Tente ajustar seus filtros ou buscar por outros termos.
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 rounded-xl bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <motion.div variants={itemVariants}>
      <Link
        to={`/cursos/${course.slug}`}
        className="group block rounded-2xl border border-gray-200 bg-white transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
      >
        <div className="relative aspect-[16/9] overflow-hidden rounded-t-2xl">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-600 to-primary-800">
              <BookOpen className="h-12 w-12 text-white/60" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute top-3 left-3 flex gap-2">
            {course.is_free && (
              <span className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-white">Grátis</span>
            )}
            {course.has_certificate && (
              <span className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-primary-950">Certificado</span>
            )}
          </div>
          <div className="absolute bottom-3 left-3">
            <span className="rounded-lg bg-white/90 px-2.5 py-1 text-xs font-medium text-gray-700 backdrop-blur-sm dark:bg-gray-900/90 dark:text-gray-300">
              {course.level}
            </span>
          </div>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-primary-600 dark:text-primary-400">
            {course.category?.name}
          </p>
          <h3 className="mt-1 font-semibold text-gray-900 dark:text-white line-clamp-2">{course.title}</h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{course.teacher?.full_name}</p>
          <div className="mt-3 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {Number(course.average_rating).toFixed(1)}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {course.total_enrollments}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {course.duration_hours}h
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-700">
            <div>
              {course.is_free ? (
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">Grátis</span>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatCurrency(course.promotional_price || course.price_monthly)}
                  </span>
                  {course.promotional_price && (
                    <span className="text-sm text-gray-400 line-through">
                      {formatCurrency(course.price_monthly)}
                    </span>
                  )}
                </div>
              )}
            </div>
            <span className="text-sm font-medium text-primary-600 group-hover:text-primary-500 dark:text-primary-400">
              Detalhes
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
