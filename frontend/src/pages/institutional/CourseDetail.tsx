import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useCourse, useModules } from "@/hooks/useApi";
import { cn, formatCurrency, formatDuration } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Course } from "@/types";
import {
  PlayCircle,
  CheckCircle,
  ChevronRight,
  ChevronDown,
  Clock,
  Star,
  Users,
  BookOpen,
  Award,
  BarChart3,
  Shield,
  Infinity,
  Share2,
  Heart,
  Globe,
  MessageCircle,
  FileText,
  AlertCircle,
  GraduationCap,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: course, isLoading, error } = useCourse(slug || "");
  const { data: modules, isLoading: modulesLoading } = useModules(slug || "");
  const [openModules, setOpenModules] = useState<Record<number, boolean>>({});
  const [activeTab, setActiveTab] = useState<"content" | "reviews">("content");

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-64" />
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Skeleton className="aspect-video w-full rounded-2xl" />
            </div>
            <div>
              <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !course) {
    return (
      <PublicLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              Curso não encontrado
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              O curso que você procura não está disponível ou foi removido.
            </p>
            <Link
              to="/cursos"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-white hover:bg-primary-700"
            >
              Ver todos os cursos
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <Helmet>
        <title>{course.title} - {APP_NAME}</title>
        <meta name="description" content={course.short_description || course.subtitle} />
        <meta property="og:title" content={course.title} />
        <meta property="og:description" content={course.short_description} />
        {course.thumbnail && <meta property="og:image" content={course.thumbnail} />}
      </Helmet>

      {/* Breadcrumb */}
      <div className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/cursos" className="hover:text-primary-600 dark:hover:text-primary-400">Cursos</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-gray-900 dark:text-white">{course.title}</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Video/Intro */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative aspect-video overflow-hidden rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900"
            >
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <PlayCircle className="h-20 w-20 text-white/60" />
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <button className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-primary-700 shadow-lg transition-transform hover:scale-110">
                  <PlayCircle className="h-8 w-8" />
                </button>
              </div>
            </motion.div>

            {/* Course Info */}
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-full bg-primary-100 px-3 py-1 font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  {course.category?.name}
                </span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {course.language}
                </span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {course.level}
                </span>
                {course.is_free && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                    Grátis
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white lg:text-4xl">
                {course.title}
              </h1>
              <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">{course.subtitle}</p>

              <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <img
                    src={course.teacher?.avatar || "https://i.pravatar.cc/40"}
                    alt={course.teacher?.full_name}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span className="font-medium text-gray-900 dark:text-white">
                    {course.teacher?.full_name}
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {Number(course.average_rating).toFixed(1)} ({course.total_reviews} avaliações)
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {course.total_enrollments} alunos
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {course.duration_hours}h de conteúdo
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
              <div className="flex gap-4">
                {(["content", "reviews"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "pb-3 text-sm font-medium transition-colors",
                      activeTab === tab
                        ? "border-b-2 border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400"
                        : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300",
                    )}
                  >
                    {tab === "content" ? "Conteúdo do Curso" : "Avaliações"}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === "content" ? (
              <div className="space-y-8">
                {/* What you'll learn */}
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-800/50">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    O que você vai aprender
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      "Vocabulário essencial do dia a dia",
                      "Gramática fundamental do crioulo",
                      "Expressões idiomáticas guineenses",
                      "Conversação para viagens e negócios",
                      "Cultura e tradições de Guiné-Bissau",
                      "Pronúncia correta e entonação",
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Course Description */}
                {course.description && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Descrição</h3>
                    <p className="mt-2 leading-relaxed text-gray-600 dark:text-gray-400">
                      {course.description}
                    </p>
                  </div>
                )}

                {/* Modules/Accordion */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Conteúdo do Curso
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {course.total_modules} módulos · {course.total_lessons} aulas
                  </p>

                  <div className="mt-4 space-y-3">
                    {modulesLoading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-16 w-full rounded-xl" />
                      ))
                    ) : modules && modules.length > 0 ? (
                      modules.map((mod) => (
                        <div
                          key={mod.id}
                          className="rounded-xl border border-gray-200 dark:border-gray-700"
                        >
                          <button
                            onClick={() =>
                              setOpenModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                            }
                            className="flex w-full items-center justify-between px-5 py-4 text-left"
                          >
                            <div className="flex items-center gap-3">
                              <BookOpen className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{mod.title}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {mod.lessons?.length || 0} aulas
                                </p>
                              </div>
                            </div>
                            <ChevronDown
                              className={cn(
                                "h-5 w-5 text-gray-400 transition-transform",
                                openModules[mod.id] && "rotate-180",
                              )}
                            />
                          </button>
                          <motion.div
                            initial={false}
                            animate={{
                              height: openModules[mod.id] ? "auto" : 0,
                              opacity: openModules[mod.id] ? 1 : 0,
                            }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-gray-100 px-5 py-3 dark:border-gray-700">
                              {mod.lessons?.map((lesson) => (
                                <div
                                  key={lesson.id}
                                  className="flex items-center justify-between py-2 text-sm"
                                >
                                  <div className="flex items-center gap-3">
                                    {lesson.lesson_type === "video" ? (
                                      <PlayCircle className="h-4 w-4 text-gray-400" />
                                    ) : (
                                      <FileText className="h-4 w-4 text-gray-400" />
                                    )}
                                    <span className="text-gray-700 dark:text-gray-300">
                                      {lesson.title}
                                    </span>
                                  </div>
                                  <span className="text-xs text-gray-500">
                                    {formatDuration(lesson.estimated_duration)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Conteúdo sendo preparado...
                      </p>
                    )}
                  </div>
                </div>

                {/* Requirements */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Requisitos</h3>
                  <ul className="mt-3 space-y-2">
                    {[
                      "Vontade de aprender",
                      "Conexão com internet",
                      "Dispositivo para assistir às aulas",
                      "Dedicação mínima de 30 minutos por dia",
                    ].map((req) => (
                      <li key={req} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <CheckCircle className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Target Audience */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Público-alvo</h3>
                  <ul className="mt-3 space-y-2">
                    {[
                      "Iniciantes que querem aprender crioulo do zero",
                      "Pessoas com conexão com Guiné-Bissau",
                      "Profissionais que trabalham com comunidades guineenses",
                      "Viajantes planejando visitar Guiné-Bissau",
                      "Entusiastas de línguas e culturas africanas",
                    ].map((target) => (
                      <li key={target} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <CheckCircle className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                        {target}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              /* Reviews Tab */
              <div className="space-y-6">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-800/50">
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-5xl font-bold text-gray-900 dark:text-white">
                        {Number(course.average_rating).toFixed(1)}
                      </p>
                      <div className="mt-2 flex items-center justify-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "h-4 w-4",
                              i < Math.round(Number(course.average_rating))
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-300 dark:text-gray-600",
                            )}
                          />
                        ))}
                      </div>
                      <p className="mt-1 text-sm text-gray-500">{course.total_reviews} avaliações</p>
                    </div>
                    <div className="flex-1 space-y-2">
                      {[5, 4, 3, 2, 1].map((star) => (
                        <div key={star} className="flex items-center gap-2 text-sm">
                          <span className="w-8 text-gray-600 dark:text-gray-400">{star}★</span>
                          <div className="h-2 flex-1 rounded-full bg-gray-200 dark:bg-gray-700">
                            <div
                              className="h-full rounded-full bg-amber-400"
                              style={{ width: `${Math.random() * 60 + 20}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                      <img
                        src={`https://i.pravatar.cc/40?img=${i + 30}`}
                        alt=""
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Aluno {i + 1}</p>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, j) => (
                            <Star
                              key={j}
                              className="h-3 w-3 fill-amber-400 text-amber-400"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                      Excelente curso! O conteúdo é muito bem organizado e os professores são
                      extremamente dedicados. Recomendo para todos que querem aprender crioulo.
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-24 space-y-6"
            >
              {/* Pricing Card */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                {course.is_free ? (
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">Grátis</p>
                ) : (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-gray-900 dark:text-white">
                        {formatCurrency(course.promotional_price || course.price_monthly)}
                      </span>
                      {course.promotional_price && (
                        <span className="text-lg text-gray-400 line-through">
                          {formatCurrency(course.price_monthly)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">por mês</p>
                    <div className="mt-4 rounded-xl bg-primary-50 p-4 dark:bg-primary-900/20">
                      <div className="flex items-center gap-2 text-sm font-medium text-primary-700 dark:text-primary-300">
                        <Infinity className="h-4 w-4" />
                        Acesso vitalício por {formatCurrency(course.price_lifetime)}
                      </div>
                    </div>
                  </>
                )}

                <div className="mt-6 space-y-3">
                  <Link
                    to={course.is_free ? `/cursos/${course.slug}/aulas` : "/auth/register"}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 font-semibold text-white transition-colors hover:bg-primary-700"
                  >
                    {course.is_free ? "Começar Agora" : "Matricular-se"}
                    <GraduationCap className="h-5 w-5" />
                  </Link>
                  {!course.is_free && (
                    <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
                      Assinar por {formatCurrency(course.price_monthly)}/mês
                    </button>
                  )}
                </div>

                <div className="mt-6 space-y-3 border-t border-gray-100 pt-6 dark:border-gray-700">
                  {[
                    { icon: PlayCircle, text: `${course.total_lessons} aulas em vídeo` },
                    { icon: FileText, text: "Material complementar" },
                    { icon: Award, text: course.has_certificate ? "Certificado de conclusão" : "Certificado disponível" },
                    { icon: Shield, text: "Garantia de 7 dias" },
                  ].map((feature) => (
                    <div key={feature.text} className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                      <feature.icon className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
                      {feature.text}
                    </div>
                  ))}
                </div>
              </div>

              {/* Teacher Card */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-white">
                  Professor
                </h4>
                <div className="mt-4 flex items-center gap-3">
                  <img
                    src={course.teacher?.avatar || "https://i.pravatar.cc/60?img=11"}
                    alt={course.teacher?.full_name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {course.teacher?.full_name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Professor Nativo</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  Professor nativo de Guiné-Bissau com ampla experiência no ensino do crioulo
                  guineense para estrangeiros.
                </p>
              </div>

              {/* Share */}
              <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400">
                  <Heart className="h-4 w-4" />
                  Favoritar
                </button>
                <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400">
                  <Share2 className="h-4 w-4" />
                  Compartilhar
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white p-4 shadow-2xl dark:border-gray-700 dark:bg-gray-900 lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            {course.is_free ? (
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">Grátis</p>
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
          <Link
            to={course.is_free ? `/cursos/${course.slug}/aulas` : "/auth/register"}
            className="flex items-center gap-2 rounded-xl bg-primary-600 px-8 py-3 font-semibold text-white hover:bg-primary-700"
          >
            {course.is_free ? "Começar Agora" : "Matricular-se"}
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
