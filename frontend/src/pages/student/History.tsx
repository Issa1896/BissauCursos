import { useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatRelativeDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Clock,
  PlayCircle,
  CheckCircle2,
  Award,
  BookOpen,
  Trophy,
  Zap,
  Filter,
  AlertCircle,
} from "lucide-react";

interface Activity {
  id: number;
  type: "lesson_completed" | "course_completed" | "achievement" | "quiz_passed" | "certificate";
  title: string;
  description: string;
  date: string;
  xp_earned: number;
}

const dummyActivities: Activity[] = [
  { id: 1, type: "lesson_completed", title: "Saudações Básicas", description: "Aula concluída", date: "2026-05-07T10:30:00Z", xp_earned: 10 },
  { id: 2, type: "achievement", title: "Sequência de 7 Dias", description: "Conquista desbloqueada", date: "2026-05-06T08:00:00Z", xp_earned: 50 },
  { id: 3, type: "course_completed", title: "Crioulo Guineense Básico A1", description: "Curso concluído", date: "2026-05-05T14:00:00Z", xp_earned: 100 },
  { id: 4, type: "certificate", title: "Certificado - Crioulo Básico A1", description: "Certificado emitido", date: "2026-05-05T14:05:00Z", xp_earned: 0 },
  { id: 5, type: "quiz_passed", title: "Quiz - Vocabulário", description: "Nota: 10/10", date: "2026-05-04T09:15:00Z", xp_earned: 20 },
  { id: 6, type: "lesson_completed", title: "Alfabeto e Pronúncia", description: "Aula concluída", date: "2026-05-03T11:00:00Z", xp_earned: 10 },
  { id: 7, type: "achievement", title: "Primeira Aula", description: "Conquista desbloqueada", date: "2026-05-01T08:30:00Z", xp_earned: 10 },
];

const typeConfig: Record<string, { icon: typeof PlayCircle; color: string; bg: string }> = {
  lesson_completed: { icon: PlayCircle, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
  course_completed: { icon: BookOpen, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
  achievement: { icon: Trophy, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
  quiz_passed: { icon: Zap, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" },
  certificate: { icon: Award, color: "text-cyan-500", bg: "bg-cyan-50 dark:bg-cyan-900/20" },
};

const filterOptions = [
  { id: "all", label: "Todas" },
  { id: "lesson_completed", label: "Aulas" },
  { id: "course_completed", label: "Cursos" },
  { id: "achievement", label: "Conquistas" },
  { id: "quiz_passed", label: "Quizzes" },
  { id: "certificate", label: "Certificados" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

export default function History() {
  const [filter, setFilter] = useState("all");
  const [isLoading] = useState(false);

  const activities = dummyActivities;
  const filtered = filter === "all" ? activities : activities.filter((a) => a.type === filter);
  const totalXp = activities.reduce((sum, a) => sum + a.xp_earned, 0);

  if (isLoading) {
    return (
      <StudentLayout>
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="text" className="h-20" />
          ))}
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <Helmet>
        <title>Histórico de Atividades - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title="Histórico de Atividades"
        subtitle="Acompanhe toda sua jornada de aprendizado"
      />

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20">
                <PlayCircle className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {activities.filter((a) => a.type === "lesson_completed").length}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Aulas concluídas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {activities.filter((a) => a.type === "course_completed").length}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Cursos concluídos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-900/20">
                <Zap className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalXp} XP</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total ganho</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setFilter(opt.id)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              filter === opt.id
                ? "bg-primary-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Activity List */}
      {filtered.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {filtered.map((activity) => {
            const config = typeConfig[activity.type];
            const Icon = config.icon;
            return (
              <motion.div key={activity.id} variants={itemVariants}>
                <Card className="transition-colors hover:border-gray-300 dark:hover:border-gray-600">
                  <CardContent>
                    <div className="flex items-center gap-4">
                      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl shrink-0", config.bg)}>
                        <Icon className={cn("h-5 w-5", config.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{activity.description}</p>
                      </div>
                      <div className="text-right">
                        {activity.xp_earned > 0 && (
                          <Badge variant="warning" size="sm">
                            +{activity.xp_earned} XP
                          </Badge>
                        )}
                        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                          {formatRelativeDate(activity.date)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <EmptyState
          icon={<Clock className="h-10 w-10" />}
          title="Nenhuma atividade encontrada"
          description="Complete aulas e cursos para ver seu histórico aqui."
          action={{ label: "Ver cursos", onClick: () => window.location.href = "/painel/cursos" }}
        />
      )}
    </StudentLayout>
  );
}
