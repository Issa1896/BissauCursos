import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGamification } from "@/hooks/useApi";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Achievement } from "@/types";
import {
  Award,
  Lock,
  Gift,
  Sparkles,
  Zap,
  Star,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";

const categories = [
  { id: "all", label: "Todas", icon: Award },
  { id: "course", label: "Cursos", icon: Gift },
  { id: "streak", label: "Sequência", icon: Zap },
  { id: "social", label: "Social", icon: Star },
  { id: "special", label: "Especiais", icon: Sparkles },
];

const dummyAchievements: Achievement[] = [
  { id: 1, code: "first_lesson", title: "Primeira Aula", description: "Complete sua primeira aula", badge_icon: "⭐", xp_reward: 10, unlocked: true, unlocked_at: "2026-01-10T10:00:00Z", progress_percentage: 100 },
  { id: 2, code: "streak_7", title: "Sequência de 7 Dias", description: "Mantenha uma sequência de 7 dias de estudo", badge_icon: "🔥", xp_reward: 50, unlocked: true, unlocked_at: "2026-02-15T08:30:00Z", progress_percentage: 100 },
  { id: 3, code: "streak_30", title: "Mês Dedicado", description: "Mantenha uma sequência de 30 dias", badge_icon: "💪", xp_reward: 200, unlocked: true, unlocked_at: "2026-03-20T09:00:00Z", progress_percentage: 100 },
  { id: 4, code: "course_complete", title: "Curso Concluído", description: "Complete um curso inteiro", badge_icon: "🎓", xp_reward: 100, unlocked: true, unlocked_at: "2026-04-05T14:00:00Z", progress_percentage: 100 },
  { id: 5, code: "xp_1000", title: "Colecionador de XP", description: "Acumule 1.000 XP", badge_icon: "⚡", xp_reward: 75, unlocked: false, unlocked_at: "", progress_percentage: 65 },
  { id: 6, code: "quiz_master", title: "Mestre dos Quizzes", description: "Complete 10 quizzes com nota máxima", badge_icon: "🧠", xp_reward: 150, unlocked: false, unlocked_at: "", progress_percentage: 30 },
  { id: 7, code: "social_butterfly", title: "Borboleta Social", description: "Comente em 20 aulas", badge_icon: "🦋", xp_reward: 50, unlocked: false, unlocked_at: "", progress_percentage: 10 },
  { id: 8, code: "speed_learner", title: "Aprendiz Rápido", description: "Complete 5 aulas em um dia", badge_icon: "🚀", xp_reward: 100, unlocked: false, unlocked_at: "", progress_percentage: 0 },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.35 } },
};

export default function Achievements() {
  const { data: gamification, isLoading, error } = useGamification();
  const [category, setCategory] = useState("all");
  const [justUnlocked, setJustUnlocked] = useState<number | null>(null);

  const achievements = (gamification?.achievements || dummyAchievements) as Achievement[];
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;

  const filtered = category === "all"
    ? achievements
    : achievements.filter((a) => a.code.startsWith(category));

  if (error) {
    return (
      <StudentLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              Erro ao carregar conquistas
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Tente novamente mais tarde.
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <Helmet>
        <title>Conquistas - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title="Conquistas"
        subtitle={`${unlockedCount} de ${totalCount} conquistas desbloqueadas`}
      />

      {/* Overview Card */}
      <Card className="mb-6">
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/25">
                <Trophy className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Progresso total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {unlockedCount}/{totalCount}
                </p>
              </div>
            </div>
            <div className="flex-1 sm:max-w-xs">
              <Progress value={(unlockedCount / totalCount) * 100} size="lg" color="primary" showLabel animated />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                category === cat.id
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700",
              )}
            >
              <Icon className="h-4 w-4" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} variant="card" className="h-44" />
          ))}
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filtered.map((achievement) => (
            <motion.div
              key={achievement.id}
              variants={itemVariants}
              layout
              className={cn(
                "relative overflow-hidden rounded-2xl border p-5 transition-all",
                achievement.unlocked
                  ? "border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 dark:border-amber-800 dark:from-amber-950/30 dark:to-yellow-950/30"
                  : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900",
              )}
            >
              {justUnlocked === achievement.id && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-2xl z-10"
                >
                  <div className="text-center">
                    <motion.div
                      animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.5 }}
                    >
                      <Sparkles className="mx-auto h-12 w-12 text-amber-400" />
                    </motion.div>
                    <p className="mt-2 text-lg font-bold text-white">Nova Conquista!</p>
                    <p className="text-sm text-white/80">{achievement.title}</p>
                  </div>
                </motion.div>
              )}

              <div className="flex items-start justify-between">
                <div className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-xl text-2xl",
                  achievement.unlocked ? "" : "grayscale opacity-50",
                )}>
                  {achievement.badge_icon || <Gift className="h-6 w-6 text-gray-400" />}
                </div>
                {achievement.unlocked ? (
                  <Badge variant="success" size="sm">
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Desbloqueado
                  </Badge>
                ) : (
                  <Badge variant="warning" size="sm">
                    <Lock className="mr-1 h-3 w-3" />
                    Bloqueado
                  </Badge>
                )}
              </div>

              <h3 className={cn(
                "mt-3 font-semibold",
                achievement.unlocked ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400",
              )}>
                {achievement.title}
              </h3>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {achievement.description}
              </p>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">Progresso</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {Math.round(achievement.progress_percentage)}%
                  </span>
                </div>
                <Progress
                  value={achievement.progress_percentage}
                  size="sm"
                  color={achievement.unlocked ? "success" : "primary"}
                  className="mt-1"
                  animated={!achievement.unlocked}
                />
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <Zap className="h-3 w-3" />
                  +{achievement.xp_reward} XP
                </div>
                {achievement.unlocked && (
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    <Clock className="mr-1 inline h-3 w-3" />
                    {achievement.unlocked_at ? new Date(achievement.unlocked_at).toLocaleDateString() : ""}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="py-16 text-center">
          <Award className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
            Nenhuma conquista encontrada
          </h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Tente selecionar outra categoria.
          </p>
        </div>
      )}
    </StudentLayout>
  );
}
