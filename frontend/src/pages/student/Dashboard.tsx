import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useGamification, useEnrollments } from "@/hooks/useApi";
import { cn, formatRelativeDate, getLevelTitle } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Enrollment, DailyGoal, Achievement, LeaderboardEntry } from "@/types";
import {
  Zap,
  Flame,
  Trophy,
  Target,
  BookOpen,
  Clock,
  Award,
  TrendingUp,
  ChevronRight,
  CheckCircle2,
  Circle,
  CalendarDays,
  Users,
  Gift,
  ArrowRight,
  Play,
  AlertCircle,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const statCards = [
  { icon: BookOpen, label: "Cursos Matriculados", color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
  { icon: CheckCircle2, label: "Concluídos", color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
  { icon: Award, label: "Certificados", color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
  { icon: Flame, label: "Dias de Sequência", color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-900/20" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { data: gamification, isLoading: gamificationLoading, error: gamificationError } = useGamification();
  const { data: enrollmentsData, isLoading: enrollmentsLoading } = useEnrollments();

  const isLoading = gamificationLoading || enrollmentsLoading;
  const enrollments = (enrollmentsData?.results || []) as Enrollment[];

  const stats = [
    { value: enrollments.length, label: "Cursos Matriculados" },
    { value: enrollments.filter((e) => e.is_completed).length, label: "Concluídos" },
    { value: enrollments.filter((e) => e.certificate_generated).length, label: "Certificados" },
    { value: gamification?.user_stats?.streak_days ?? user?.streak_days ?? 0, label: "Dias de Sequência" },
  ];

  const xpToNextLevel = gamification?.user_stats?.next_level_xp ?? 1000;
  const currentXp = gamification?.user_stats?.xp_points ?? user?.xp_points ?? 0;
  const level = gamification?.user_stats?.level ?? user?.level ?? 1;
  const progressPct = gamification?.user_stats?.progress_to_next_level ?? Math.min((currentXp / xpToNextLevel) * 100, 100);
  const streakDays = gamification?.user_stats?.streak_days ?? user?.streak_days ?? 0;

  if (gamificationError) {
    return (
      <StudentLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              Erro ao carregar dashboard
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Não foi possível carregar seus dados. Tente novamente mais tarde.
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <Helmet>
        <title>Dashboard - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title={`Olá, ${user?.full_name?.split(" ")[0] || "Estudante"}!`}
        subtitle="Aqui está um resumo da sua jornada de aprendizado"
      />

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} variant="card" />
            ))}
          </div>
          <Skeleton variant="card" className="h-48" />
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton variant="card" className="h-64" />
            <Skeleton variant="card" className="h-64" />
          </div>
        </div>
      ) : (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
          {/* Streak + XP Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Streak Card */}
            <motion.div variants={itemVariants}>
              <Card className="relative overflow-hidden">
                <div className="absolute right-0 top-0 h-24 w-24 translate-x-6 -translate-y-6 rounded-full bg-orange-500/10" />
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 shadow-lg shadow-orange-500/25">
                      <Flame className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{streakDays}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Dias de sequência</p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-1">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "h-2 flex-1 rounded-full transition-colors",
                          i < streakDays % 7
                            ? "bg-orange-500"
                            : "bg-gray-200 dark:bg-gray-700",
                        )}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* XP Card */}
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 shadow-lg shadow-primary-500/25">
                      <Zap className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{currentXp.toLocaleString()} XP</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Nível {level} - {getLevelTitle(level)}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>Progresso para nível {level + 1}</span>
                      <span>{Math.round(progressPct)}%</span>
                    </div>
                    <Progress value={progressPct} size="sm" color="primary" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Stats */}
            {stats.slice(2).map((stat, idx) => (
              <motion.div key={stat.label} variants={itemVariants}>
                <Card>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", statCards[idx + 2].bg)}>
                        <stat.icon className={cn("h-6 w-6", statCards[idx + 2].color)} />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Daily Goals */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card>
                <CardContent>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                      <h2 className="font-semibold text-gray-900 dark:text-white">Metas Diárias</h2>
                    </div>
                    <Badge variant="primary" size="sm">
                      {gamification?.daily_goals?.filter((g: DailyGoal) => g.is_completed).length || 0}/{gamification?.daily_goals?.length || 3}
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    {(gamification?.daily_goals?.length ? gamification.daily_goals : [
                      { id: 1, goal_type: "lesson", target_value: 1, current_value: 0, is_completed: false, date: "" },
                      { id: 2, goal_type: "xp", target_value: 50, current_value: 30, is_completed: false, date: "" },
                      { id: 3, goal_type: "streak", target_value: 1, current_value: 1, is_completed: true, date: "" },
                    ] as DailyGoal[]).map((goal: DailyGoal) => (
                      <label
                        key={goal.id}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-100 p-3 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                      >
                        {goal.is_completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <Circle className="h-5 w-5 text-gray-300 dark:text-gray-600" />
                        )}
                        <div className="flex-1">
                          <p className={cn("text-sm font-medium", goal.is_completed ? "text-gray-400 line-through" : "text-gray-900 dark:text-white")}>
                            {goal.goal_type === "lesson" && "Assistir 1 aula"}
                            {goal.goal_type === "xp" && `Ganhar ${goal.target_value} XP`}
                            {goal.goal_type === "streak" && "Manter sequência diária"}
                            {goal.goal_type === "quiz" && "Completar 1 quiz"}
                            {goal.goal_type === "exercise" && "Fazer 1 exercício"}
                          </p>
                          {!goal.is_completed && goal.goal_type === "xp" && (
                            <Progress value={(goal.current_value / goal.target_value) * 100} size="sm" color="primary" className="mt-1" />
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Leaderboard Preview */}
            <motion.div variants={itemVariants}>
              <Card className="h-full">
                <CardContent>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-amber-500" />
                      <h2 className="font-semibold text-gray-900 dark:text-white">Ranking</h2>
                    </div>
                    <Link
                      to="/painel/ranking"
                      className="text-xs font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
                    >
                      Ver completo
                    </Link>
                  </div>
                  <div className="space-y-3">
                    {(gamification?.leaderboard?.slice(0, 3) || []).map((entry: LeaderboardEntry, idx: number) => (
                      <div
                        key={entry.user.id}
                        className={cn(
                          "flex items-center gap-3 rounded-xl p-3",
                          entry.user.id === user?.id && "bg-primary-50 dark:bg-primary-900/20",
                        )}
                      >
                        <span className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                          idx === 0 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" :
                          idx === 1 ? "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300" :
                          "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
                        )}>
                          {idx + 1}
                        </span>
                        <Avatar size="sm" name={entry.user.full_name} src={entry.user.avatar} />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{entry.user.full_name}</p>
                        </div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{entry.score} XP</span>
                      </div>
                    ))}
                    {(!gamification?.leaderboard || gamification.leaderboard.length === 0) && (
                      <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">
                        Nenhum dado disponível ainda
                      </p>
                    )}
                  </div>
                  <Link
                    to="/painel/ranking"
                    className="mt-3 flex items-center justify-center gap-1 rounded-xl border border-gray-200 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
                  >
                    Ver ranking completo
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Continue Learning */}
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Play className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                      <h2 className="font-semibold text-gray-900 dark:text-white">Continuar Aprendendo</h2>
                    </div>
                    <Link
                      to="/painel/cursos"
                      className="text-xs font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
                    >
                      Ver todos
                    </Link>
                  </div>
                  <div className="space-y-3">
                    {enrollments.filter((e) => !e.is_completed).slice(0, 4).map((enrollment) => (
                      <Link
                        key={enrollment.id}
                        to={`/painel/cursos/${enrollment.course.id}/player`}
                        className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700">
                          <BookOpen className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                            {enrollment.course.title}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <Progress value={enrollment.progress_percentage} size="sm" color="primary" className="flex-1" />
                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                              {Math.round(enrollment.progress_percentage)}%
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </Link>
                    ))}
                    {enrollments.filter((e) => !e.is_completed).length === 0 && (
                      <div className="py-8 text-center">
                        <BookOpen className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600" />
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          Nenhum curso em andamento
                        </p>
                        <Link to="/cursos">
                          <Button variant="primary" size="sm" className="mt-3">
                            Explorar cursos
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Achievements */}
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-amber-500" />
                      <h2 className="font-semibold text-gray-900 dark:text-white">Conquistas Recentes</h2>
                    </div>
                    <Link
                      to="/painel/conquistas"
                      className="text-xs font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
                    >
                      Ver todas
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {(gamification?.achievements?.filter((a: Achievement) => a.unlocked).slice(0, 4) || []).length > 0 ? (
                      (gamification?.achievements?.filter((a: Achievement) => a.unlocked).slice(0, 4) || []).map((achievement: Achievement) => (
                        <div
                          key={achievement.id}
                          className="flex flex-col items-center rounded-xl border border-gray-100 p-4 text-center dark:border-gray-700"
                        >
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-2xl dark:bg-amber-900/30">
                            {achievement.badge_icon || <Gift className="h-6 w-6 text-amber-600 dark:text-amber-400" />}
                          </div>
                          <p className="mt-2 text-xs font-medium text-gray-900 dark:text-white">{achievement.title}</p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400">
                            {achievement.unlocked_at ? formatRelativeDate(achievement.unlocked_at) : ""}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 py-8 text-center">
                        <Trophy className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600" />
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          Nenhuma conquista ainda
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          Complete aulas para ganhar conquistas
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Upcoming Deadlines */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardContent>
                <div className="mb-4 flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-red-500" />
                  <h2 className="font-semibold text-gray-900 dark:text-white">Próximos Prazos</h2>
                </div>
                <div className="flex items-center gap-4 rounded-xl bg-amber-50 p-4 dark:bg-amber-900/10">
                  <AlertCircle className="h-8 w-8 text-amber-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Nenhum prazo próximo
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Você está em dia com seus estudos!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </StudentLayout>
  );
}
