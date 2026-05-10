import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/hooks/useAuth";
import { cn, getLevelTitle } from "@/lib/utils";
import { APP_NAME, RANKING_PERIODS } from "@/lib/constants";
import type { LeaderboardEntry } from "@/types";
import {
  Medal,
  TrendingUp,
  TrendingDown,
  Minus,
  Crown,
  Award,
  Zap,
  Star,
  Users,
} from "lucide-react";

type Period = (typeof RANKING_PERIODS)[number];

const periodLabels: Record<Period, string> = {
  weekly: "Semanal",
  monthly: "Mensal",
  all_time: "Todo Tempo",
};

const dummyLeaderboard: LeaderboardEntry[] = [
  { user: { id: 1, full_name: "Maria Silva", avatar: "" }, score: 12500, rank: 1 },
  { user: { id: 2, full_name: "João Pereira", avatar: "" }, score: 10200, rank: 2 },
  { user: { id: 3, full_name: "Ana Costa", avatar: "" }, score: 8900, rank: 3 },
  { user: { id: 4, full_name: "Carlos Mendes", avatar: "" }, score: 7600, rank: 4 },
  { user: { id: 5, full_name: "Beatriz Oliveira", avatar: "" }, score: 7200, rank: 5 },
  { user: { id: 6, full_name: "Daniel Santos", avatar: "" }, score: 6800, rank: 6 },
  { user: { id: 7, full_name: "Eduarda Lima", avatar: "" }, score: 6100, rank: 7 },
  { user: { id: 8, full_name: "Felipe Souza", avatar: "" }, score: 5700, rank: 8 },
  { user: { id: 9, full_name: "Gabriela Rocha", avatar: "" }, score: 5200, rank: 9 },
  { user: { id: 10, full_name: "Henrique Alves", avatar: "" }, score: 4800, rank: 10 },
];

const currentUserId = 5;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

export default function Ranking() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<Period>("weekly");
  const [isLoading] = useState(false);

  const leaderboard = dummyLeaderboard;
  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  const myEntry = leaderboard.find((e) => e.user.id === (user?.id || currentUserId));
  const myRank = myEntry?.rank || leaderboard.length;

  if (isLoading) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <Skeleton variant="card" className="h-24" />
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} variant="card" className="h-48" />
            ))}
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} variant="text" className="h-16" />
          ))}
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <Helmet>
        <title>Ranking - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title="Ranking"
        subtitle="Veja como você se compara com outros alunos"
      />

      {/* My Position Card */}
      {myEntry && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-6 overflow-hidden border-primary-200 bg-gradient-to-r from-primary-50 to-primary-100/50 dark:border-primary-800 dark:from-primary-950/30 dark:to-primary-900/20">
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/25">
                  <Crown className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Sua posição</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">#{myRank}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      de {leaderboard.length}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {myEntry.score.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">XP total</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Tab Switcher */}
      <div className="mb-6 flex gap-2">
        {RANKING_PERIODS.map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={cn(
              "rounded-lg px-5 py-2.5 text-sm font-medium transition-colors",
              period === p
                ? "bg-primary-600 text-white shadow-lg shadow-primary-500/25"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700",
            )}
          >
            {periodLabels[p]}
          </button>
        ))}
      </div>

      {/* Podium */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {[1, 0, 2].map((idx) => {
          const entry = topThree[idx];
          if (!entry) return null;
          const isFirst = idx === 0;
          const isSecond = idx === 1;
          const podiumColors = [
            "from-amber-400 to-yellow-500 shadow-amber-500/25",
            "from-gray-300 to-gray-400 shadow-gray-400/25",
            "from-orange-400 to-amber-500 shadow-orange-500/25",
          ];
          const crownColors = [
            "text-amber-400",
            "text-gray-400",
            "text-orange-400",
          ];

          return (
            <motion.div
              key={entry.user.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.15 }}
            >
              <Card className={cn(
                "relative overflow-hidden text-center",
                entry.user.id === (user?.id || currentUserId) && "ring-2 ring-primary-500",
              )}>
                <CardContent className="p-6">
                  <div className={cn(
                    "mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br shadow-lg",
                    podiumColors[idx],
                  )}>
                    <Medal className="h-7 w-7 text-white" />
                  </div>
                  <Crown className={cn("mx-auto h-5 w-5", crownColors[idx])} />
                  <Avatar
                    size="lg"
                    name={entry.user.full_name}
                    src={entry.user.avatar}
                    className="mx-auto mt-2"
                  />
                  <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">
                    {entry.user.full_name}
                  </h3>
                  <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                    {entry.score.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">XP</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Rest of Leaderboard */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-2"
      >
        {rest.map((entry, idx) => {
          const isCurrentUser = entry.user.id === (user?.id || currentUserId);
          return (
            <motion.div
              key={entry.user.id}
              variants={itemVariants}
              custom={idx}
            >
              <Card
                className={cn(
                  "transition-colors",
                  isCurrentUser && "border-primary-500 bg-primary-50 dark:bg-primary-950/20",
                )}
              >
                <CardContent>
                  <div className="flex items-center gap-4">
                    <span className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                      idx + 4 <= 3
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
                    )}>
                      {idx + 4}
                    </span>
                    <Avatar size="md" name={entry.user.full_name} src={entry.user.avatar} />
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "truncate font-medium",
                        isCurrentUser ? "text-primary-700 dark:text-primary-400" : "text-gray-900 dark:text-white",
                      )}>
                        {entry.user.full_name}
                        {isCurrentUser && (
                          <Badge variant="primary" size="sm" className="ml-2">Você</Badge>
                        )}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <Zap className="h-3 w-3" />
                        Nível {Math.floor(entry.score / 1000)}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {entry.score.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">XP</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {idx < 3 ? (
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                      ) : idx > 6 ? (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      ) : (
                        <Minus className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </StudentLayout>
  );
}
