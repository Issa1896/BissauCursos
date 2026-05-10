import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useCourses } from "@/hooks/useApi";
import { cn, formatCurrency } from "@/lib/utils";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";
import type { Course } from "@/types";
import {
  ArrowRight,
  BookOpen,
  Users,
  Award,
  PlayCircle,
  Star,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  GraduationCap,
  Globe,
  MessageCircle,
  BarChart3,
  Clock,
  TrendingUp,
  Mail,
  Zap,
  AlertCircle,
  UserPlus,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";

const stats = [
  { icon: Users, value: "1000+", label: "Alunos Matriculados" },
  { icon: BookOpen, value: "50+", label: "Cursos Completos" },
  { icon: Award, value: "98%", label: "Satisfação" },
  { icon: Globe, value: "15+", label: "Países" },
];

const howItWorks = [
  {
    icon: UserPlus,
    title: "Crie sua Conta",
    description: "Cadastre-se gratuitamente e tenha acesso a todo o conteúdo.",
  },
  {
    icon: BookOpen,
    title: "Escolha seu Curso",
    description: "Selecione entre diversos níveis e temáticas.",
  },
  {
    icon: PlayCircle,
    title: "Aprenda no Seu Ritmo",
    description: "Aulas em vídeo, exercícios e materiais interativos.",
  },
  {
    icon: Award,
    title: "Obtenha seu Certificado",
    description: "Conclua o curso e receba um certificado reconhecido.",
  },
];

const testimonials = [
  {
    name: "Maria Silva",
    avatar: "https://i.pravatar.cc/150?img=1",
    text: "Finalmente consegui aprender crioulo de verdade! As aulas são muito dinâmicas e o método é eficiente.",
    role: "Aluna",
    rating: 5,
  },
  {
    name: "João Pereira",
    avatar: "https://i.pravatar.cc/150?img=2",
    text: "Excelente plataforma. Conteúdo rico e professores nativos que realmente ensinam bem.",
    role: "Aluno",
    rating: 5,
  },
  {
    name: "Ana Costa",
    avatar: "https://i.pravatar.cc/150?img=3",
    text: "Recomendo para todos que querem aprender crioulo guineense. Material completo e suporte incrível.",
    role: "Aluna",
    rating: 5,
  },
];

const faqItems = [
  {
    q: "Quanto tempo leva para aprender crioulo?",
    a: "Com dedicação de 30 minutos por dia, nossos alunos conseguem manter conversas básicas em 3 meses e fluência em 6-8 meses.",
  },
  {
    q: "Preciso ter algum conhecimento prévio?",
    a: "Não! Nossos cursos vão do nível iniciante ao avançado, com conteúdo adaptado para cada nível.",
  },
  {
    q: "O certificado é reconhecido?",
    a: "Sim, todos os nossos certificados são reconhecidos e validados por instituições parceiras.",
  },
  {
    q: "Posso cancelar a assinatura?",
    a: "Sim, você pode cancelar quando quiser. Sem multas ou taxas de cancelamento.",
  },
];

const teachers = [
  {
    name: "Prof. Amílcar Mendes",
    role: "Professor de Crioulo",
    avatar: "https://i.pravatar.cc/150?img=11",
    bio: "Nativo de Guiné-Bissau com mais de 10 anos de experiência no ensino do crioulo.",
  },
  {
    name: "Profa. Fátima Sá",
    role: "Especialista em Linguística",
    avatar: "https://i.pravatar.cc/150?img=5",
    bio: "Doutoranda em Linguística Africana pela USP. Pesquisa a preservação das línguas crioulas.",
  },
  {
    name: "Prof. Carlos Gomes",
    role: "Professor de Cultura Guineense",
    avatar: "https://i.pravatar.cc/150?img=12",
    bio: "Historiador e pesquisador da cultura e tradições de Guiné-Bissau.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function Home() {
  const { data: coursesData, isLoading, error } = useCourses({ is_published: true, limit: 8 });
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [email, setEmail] = useState("");
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 0.95]);

  const courses = coursesData?.results || [];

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
        <title>{APP_NAME} - {APP_DESCRIPTION}</title>
        <meta name="description" content="Aprenda Crioulo Guineense com cursos online interativos, professores nativos e certificado reconhecido." />
      </Helmet>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <motion.div style={{ opacity: heroOpacity, scale: heroScale }} className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
          <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl" />
          <div className="absolute bottom-20 right-10 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur-sm"
              >
                <Zap className="h-4 w-4 text-amber-400" />
                Plataforma #1 de Crioulo Guineense
              </motion.div>
              <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
                Aprenda{" "}
                <span className="bg-gradient-to-r from-amber-300 to-yellow-300 bg-clip-text text-transparent">
                  Crioulo Guineense
                </span>
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-white/80 sm:text-xl">
                A forma mais rápida e eficiente de aprender a língua e cultura da Guiné-Bissau.
                Cursos online com professores nativos, exercícios interativos e certificado.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/cursos"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-8 py-4 text-base font-semibold text-primary-950 shadow-lg shadow-amber-500/30 transition-all hover:bg-amber-400 hover:shadow-xl hover:shadow-amber-500/40"
                >
                  Começar Agora
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to="/cursos"
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-white/30 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  <PlayCircle className="h-5 w-5" />
                  Ver Cursos
                </Link>
              </div>
              <div className="mt-10 flex items-center gap-6 text-white/70">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <img
                      key={i}
                      src={`https://i.pravatar.cc/40?img=${i + 20}`}
                      alt=""
                      className="h-8 w-8 rounded-full border-2 border-primary-900"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium text-white">4.9</span>
                  <span className="text-white/60">(1.200+ avaliações)</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                <div className="absolute -top-6 -right-6 h-48 w-48 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 p-1">
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-primary-900/90 p-4 text-center backdrop-blur">
                    <GraduationCap className="h-8 w-8 text-amber-400" />
                    <p className="mt-2 text-sm font-bold text-white">+500</p>
                    <p className="text-xs text-white/70">Certificados</p>
                  </div>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-2 backdrop-blur-sm">
                  <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900 p-8 flex items-center justify-center">
                    <div className="text-center">
                      <Globe className="mx-auto h-20 w-20 text-amber-400" />
                      <p className="mt-4 text-2xl font-bold text-white">Guiné-Bissau</p>
                      <p className="text-white/60">Conectando culturas</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-8 w-8 text-emerald-400" />
                    <div>
                      <p className="text-sm font-semibold text-white">Suporte 24/7</p>
                      <p className="text-xs text-white/60">Tire suas dúvidas</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="relative -mt-16 z-20 mx-auto max-w-5xl px-4"
      >
        <div className="rounded-2xl border border-gray-200 bg-white/80 p-8 shadow-lg backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/80">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="mx-auto h-6 w-6 text-primary-600 dark:text-primary-400" />
                <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* How It Works */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Como Funciona
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Comece a aprender em poucos passos simples
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4"
          >
            {howItWorks.map((step, index) => (
              <motion.div
                key={step.title}
                variants={itemVariants}
                className="relative rounded-2xl border border-gray-200 bg-white p-8 text-center transition-shadow hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                  <step.icon className="h-8 w-8" />
                </div>
                <div className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">
                  {index + 1}
                </div>
                <h3 className="mt-6 text-lg font-semibold text-gray-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="bg-gray-50 py-24 dark:bg-gray-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                Cursos em Destaque
              </h2>
              <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
                Escolha entre nossos cursos mais populares
              </p>
            </div>
            <Link
              to="/cursos"
              className="hidden items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 sm:flex"
            >
              Ver Todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                  <Skeleton className="aspect-[16/9] w-full rounded-xl" />
                  <Skeleton className="mt-4 h-4 w-3/4" />
                  <Skeleton className="mt-2 h-3 w-1/2" />
                  <Skeleton className="mt-4 h-8 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {courses.slice(0, 8).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </motion.div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Link
              to="/cursos"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              Ver Todos os Cursos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                Por que escolher o {APP_NAME}?
              </h2>
              <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
                Somos a plataforma mais completa para aprender crioulo guineense online.
              </p>

              <div className="mt-10 space-y-6">
                {[
                  { icon: Users, title: "Professores Nativos", desc: "Aprenda diretamente com nativos de Guiné-Bissau" },
                  { icon: BarChart3, title: "Método Comprovado", desc: "Metodologia baseada em anos de pesquisa linguística" },
                  { icon: Clock, title: "Flexibilidade Total", desc: "Estude no seu ritmo, quando e onde quiser" },
                  { icon: TrendingUp, title: "Progresso Garantido", desc: "Acompanhe sua evolução com métricas detalhadas" },
                ].map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{item.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="aspect-[4/3] rounded-3xl bg-gradient-to-br from-primary-600 to-primary-800 p-8 flex items-center justify-center">
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { value: "98%", label: "Satisfação" },
                    { value: "50+", label: "Cursos" },
                    { value: "1000+", label: "Alunos" },
                    { value: "4.9", label: "Avaliação" },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-2xl bg-white/10 p-6 text-center backdrop-blur-sm">
                      <p className="text-3xl font-bold text-amber-400">{stat.value}</p>
                      <p className="mt-1 text-sm text-white/80">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 h-32 w-32 rounded-2xl border-8 border-white bg-amber-400 dark:border-gray-900" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Teachers Section */}
      <section className="bg-gray-50 py-24 dark:bg-gray-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Nossos Professores
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Aprenda com especialistas nativos apaixonados pelo ensino
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-12 grid gap-8 md:grid-cols-3"
          >
            {teachers.map((teacher) => (
              <motion.div
                key={teacher.name}
                variants={itemVariants}
                className="group rounded-2xl border border-gray-200 bg-white p-6 text-center transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
              >
                <img
                  src={teacher.avatar}
                  alt={teacher.name}
                  className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-primary-100 dark:ring-primary-900"
                />
                <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                  {teacher.name}
                </h3>
                <p className="text-sm text-primary-600 dark:text-primary-400">{teacher.role}</p>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{teacher.bio}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              O que nossos alunos dizem
            </h2>
          </motion.div>

          <div className="mt-12 relative">
            <div className="overflow-hidden">
              <motion.div
                key={testimonialIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800"
              >
                <img
                  src={testimonials[testimonialIndex].avatar}
                  alt={testimonials[testimonialIndex].name}
                  className="mx-auto h-16 w-16 rounded-full object-cover"
                />
                <p className="mt-6 text-lg leading-relaxed text-gray-700 dark:text-gray-300">
                  "{testimonials[testimonialIndex].text}"
                </p>
                <div className="mt-4 flex items-center justify-center gap-1">
                  {Array.from({ length: testimonials[testimonialIndex].rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-4 font-semibold text-gray-900 dark:text-white">
                  {testimonials[testimonialIndex].name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  {testimonials[testimonialIndex].role}
                </p>
              </motion.div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                onClick={() => setTestimonialIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-primary-500 hover:text-primary-600 dark:border-gray-600 dark:text-gray-400 dark:hover:border-primary-400 dark:hover:text-primary-400"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setTestimonialIndex(i)}
                    className={cn(
                      "h-2 w-2 rounded-full transition-all",
                      i === testimonialIndex ? "w-6 bg-primary-600" : "bg-gray-300 dark:bg-gray-600",
                    )}
                  />
                ))}
              </div>
              <button
                onClick={() => setTestimonialIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-primary-500 hover:text-primary-600 dark:border-gray-600 dark:text-gray-400 dark:hover:border-primary-400 dark:hover:text-primary-400"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="bg-gray-50 py-24 dark:bg-gray-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Planos e Preços
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Escolha o plano ideal para sua jornada de aprendizado
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-12 mx-auto max-w-4xl grid gap-8 md:grid-cols-2"
          >
            {[
              {
                name: "Mensal",
                price: "R$ 29,90",
                period: "/mês",
                desc: "Acesso a todos os cursos por mês",
                features: ["Todos os cursos", "Exercícios interativos", "Suporte via WhatsApp", "Certificado digital"],
                popular: false,
              },
              {
                name: "Vitalício",
                price: "R$ 497",
                period: "único",
                desc: "Acesso vitalício a todos os cursos",
                features: ["Todos os cursos vitalício", "Exercícios interativos", "Suporte prioritário", "Certificado digital", "Atualizações gratuitas", "Bônus exclusivos"],
                popular: true,
              },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                variants={itemVariants}
                className={cn(
                  "relative rounded-2xl border-2 p-8 transition-shadow hover:shadow-xl",
                  plan.popular
                    ? "border-primary-500 bg-primary-600 text-white shadow-lg shadow-primary-500/25"
                    : "border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white",
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-xs font-bold uppercase tracking-wider text-primary-950">
                    Mais Popular
                  </div>
                )}
                <h3 className="text-xl font-semibold">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className={cn("text-sm", plan.popular ? "text-white/80" : "text-gray-500 dark:text-gray-400")}>{plan.period}</span>
                </div>
                <p className={cn("mt-2 text-sm", plan.popular ? "text-white/80" : "text-gray-600 dark:text-gray-400")}>{plan.desc}</p>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <CheckCircle className={cn("h-4 w-4 shrink-0", plan.popular ? "text-amber-400" : "text-primary-600 dark:text-primary-400")} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/precos"
                  className={cn(
                    "mt-8 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all",
                    plan.popular
                      ? "bg-white text-primary-700 hover:bg-gray-100"
                      : "bg-primary-600 text-white hover:bg-primary-700",
                  )}
                >
                  {plan.popular ? "Começar Agora" : "Assinar Mensal"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Perguntas Frequentes
            </h2>
          </motion.div>

          <div className="mt-12 space-y-4">
            {faqItems.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left"
                >
                  <span className="font-medium text-gray-900 dark:text-white">{faq.q}</span>
                  <ChevronRight
                    className={cn(
                      "h-5 w-5 shrink-0 text-gray-500 transition-transform",
                      activeFaq === index && "rotate-90",
                    )}
                  />
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: activeFaq === index ? "auto" : 0, opacity: activeFaq === index ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <p className="border-t border-gray-100 px-6 py-4 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-400">
                    {faq.a}
                  </p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 py-24">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Mail className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
              Fique por dentro das novidades
            </h2>
            <p className="mt-4 text-lg text-white/80">
              Receba dicas de aprendizado, novos cursos e promoções exclusivas.
            </p>
            <form
              onSubmit={(e) => { e.preventDefault(); setEmail(""); }}
              className="mt-8 flex flex-col gap-4 sm:flex-row"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Seu melhor email"
                className="flex-1 rounded-xl border-0 bg-white/10 px-6 py-4 text-white placeholder-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                required
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-8 py-4 font-semibold text-primary-950 transition-all hover:bg-amber-400"
              >
                Inscrever-se
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* African Pattern Divider */}
      <div className="h-2 bg-gradient-to-r from-amber-400 via-primary-600 to-emerald-500" />
    </PublicLayout>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <motion.div variants={itemVariants} className="group">
      <Link
        to={`/cursos/${course.slug}`}
        className="block rounded-2xl border border-gray-200 bg-white transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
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
          {course.is_free && (
            <div className="absolute top-3 left-3 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-white">
              Grátis
            </div>
          )}
          {course.has_certificate && (
            <div className="absolute top-3 right-3 rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-primary-950">
              Certificado
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-primary-600 dark:text-primary-400">
            {course.category?.name}
          </p>
          <h3 className="mt-1 font-semibold text-gray-900 dark:text-white line-clamp-2">
            {course.title}
          </h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {course.teacher?.full_name}
          </p>
          <div className="mt-3 flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span>{Number(course.average_rating).toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{course.duration_hours}h</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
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
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-100 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white dark:bg-primary-900/50 dark:text-primary-400 dark:group-hover:bg-primary-600 dark:group-hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

