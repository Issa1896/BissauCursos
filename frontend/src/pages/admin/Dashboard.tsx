import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton, SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { cn, formatCurrency, formatDate, formatRelativeDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from "recharts";
import {
  Users, BookOpen, CreditCard, TrendingUp, MessageSquare, UserPlus, Clock, Award, AlertCircle,
  FileText, CheckCircle2, XCircle, ArrowUp, ArrowDown,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, duration: 0.4 },
};

const revenueData = [
  { day: "01/05", revenue: 4200 },
  { day: "05/05", revenue: 3800 },
  { day: "10/05", revenue: 5100 },
  { day: "15/05", revenue: 4700 },
  { day: "20/05", revenue: 6200 },
  { day: "25/05", revenue: 5400 },
  { day: "30/05", revenue: 7100 },
];

const enrollmentChartData = [
  { name: "Português", enrolled: 145 },
  { name: "Crioulo", enrolled: 112 },
  { name: "Inglês", enrolled: 89 },
  { name: "Francês", enrolled: 67 },
  { name: "Espanhol", enrolled: 53 },
];

const userGrowthData = [
  { month: "Jan", users: 120 },
  { month: "Fev", users: 180 },
  { month: "Mar", users: 250 },
  { month: "Abr", users: 310 },
  { month: "Mai", users: 420 },
  { month: "Jun", users: 560 },
];

const recentEnrollments = [
  { id: 1, student: "Maria Silva", course: "Português Básico", date: "2026-05-07", status: "active" },
  { id: 2, student: "João Pereira", course: "Crioulo Intermediário", date: "2026-05-07", status: "active" },
  { id: 3, student: "Ana Costa", course: "Inglês Avançado", date: "2026-05-06", status: "active" },
  { id: 4, student: "Carlos Mendes", course: "Francês Básico", date: "2026-05-06", status: "active" },
  { id: 5, student: "Beatriz Santos", course: "Espanhol Básico", date: "2026-05-05", status: "completed" },
  { id: 6, student: "Pedro Alves", course: "Português Intermediário", date: "2026-05-05", status: "active" },
  { id: 7, student: "Lúcia Oliveira", course: "Crioulo Básico", date: "2026-05-04", status: "active" },
  { id: 8, student: "Ricardo Souza", course: "Inglês Intermediário", date: "2026-05-04", status: "pending" },
  { id: 9, student: "Fernanda Lima", course: "Francês Avançado", date: "2026-05-03", status: "active" },
  { id: 10, student: "Gabriel Rocha", course: "Crioulo Avançado", date: "2026-05-03", status: "active" },
];

const pendingCertificates = [
  { id: 1, student: "Maria Silva", course: "Português Básico", date: "2026-05-07" },
  { id: 2, student: "Pedro Alves", course: "Português Intermediário", date: "2026-05-05" },
  { id: 3, student: "Beatriz Santos", course: "Espanhol Básico", date: "2026-05-05" },
];

const recentTickets = [
  { id: 1, user: "Maria Silva", subject: "Problema no pagamento", priority: "high", status: "open", date: "2026-05-07" },
  { id: 2, user: "João Pereira", subject: "Dúvida sobre módulo 3", priority: "medium", status: "open", date: "2026-05-06" },
  { id: 3, user: "Ana Costa", subject: "Certificado não aparece", priority: "high", status: "pending", date: "2026-05-06" },
  { id: 4, user: "Carlos Mendes", subject: "Sugestão de curso", priority: "low", status: "closed", date: "2026-05-05" },
  { id: 5, user: "Beatriz Santos", subject: "Erro ao fazer login", priority: "urgent", status: "open", date: "2026-05-05" },
];

export default function AdminDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState("7d");

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: async () => {
      const { data } = await api.get("/admin/dashboard/stats/");
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });

  const statCards = [
    { icon: Users, label: "Total de Estudantes", value: stats?.total_students ?? 1248, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20", change: "+12%", trend: "up" },
    { icon: BookOpen, label: "Total de Cursos", value: stats?.total_courses ?? 48, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20", change: "+3", trend: "up" },
    { icon: CreditCard, label: "Receita (Mensal)", value: formatCurrency(stats?.monthly_revenue ?? 54700), color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20", change: "+8.5%", trend: "up" },
    { icon: TrendingUp, label: "Assinaturas Ativas", value: stats?.active_subscriptions ?? 386, color: "text-cyan-500", bg: "bg-cyan-50 dark:bg-cyan-900/20", change: "+5%", trend: "up" },
    { icon: MessageSquare, label: "Tickets Pendentes", value: stats?.pending_tickets ?? 12, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20", change: "+2", trend: "down" },
    { icon: UserPlus, label: "Novos Hoje", value: stats?.new_users_today ?? 18, color: "text-rose-500", bg: "bg-rose-50 dark:bg-rose-900/20", change: "+18", trend: "up" },
  ];

  if (error) {
    return (
      <AdminLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">Erro ao carregar dashboard</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Não foi possível carregar os dados. Tente novamente mais tarde.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet><title>Dashboard - {APP_NAME}</title></Helmet>
      <PageHeader title="Dashboard" subtitle="Visão geral da plataforma" />

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} variant="card" />)}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton variant="card" className="h-80" />
            <Skeleton variant="card" className="h-80" />
          </div>
          <SkeletonTable rows={5} />
        </div>
      ) : (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {statCards.map((stat, idx) => (
              <motion.div key={stat.label} variants={itemVariants}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", stat.bg)}>
                        <stat.icon className={cn("h-5 w-5", stat.color)} />
                      </div>
                      <span className={cn(
                        "flex items-center gap-0.5 text-xs font-medium",
                        stat.trend === "up" ? "text-emerald-600" : "text-red-600",
                      )}>
                        {stat.trend === "up" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                        {stat.change}
                      </span>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold text-gray-900 dark:text-white">Receita (últimos 30 dias)</h2>
                    <div className="flex gap-1">
                      {["7d", "30d", "90d"].map((p) => (
                        <button key={p} onClick={() => setSelectedPeriod(p)}
                          className={cn("rounded-lg px-3 py-1 text-xs font-medium transition-colors",
                            selectedPeriod === p
                              ? "bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400"
                              : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800",
                          )}>
                          {p === "7d" ? "7 dias" : p === "30d" ? "30 dias" : "90 dias"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" tickFormatter={(v) => `R$${v}`} />
                      <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid #374151", borderRadius: "12px" }} />
                      <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revenueGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold text-gray-900 dark:text-white">Matrículas por Curso</h2>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={enrollmentChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                      <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} stroke="#9ca3af" width={90} />
                      <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid #374151", borderRadius: "12px" }} />
                      <Bar dataKey="enrolled" fill="#6366f1" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                      <h2 className="font-semibold text-gray-900 dark:text-white">Matrículas Recentes</h2>
                    </div>
                    <Link to="/admin/usuarios" className="text-xs font-medium text-primary-600 hover:text-primary-500">Ver todos</Link>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Estudante</th>
                          <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Curso</th>
                          <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Data</th>
                          <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentEnrollments.map((enr) => (
                          <tr key={enr.id} className="border-b border-gray-100 dark:border-gray-800">
                            <td className="py-3 text-gray-900 dark:text-white">{enr.student}</td>
                            <td className="py-3 text-gray-600 dark:text-gray-400">{enr.course}</td>
                            <td className="py-3 text-gray-500">{formatDate(enr.date)}</td>
                            <td className="py-3">
                              <Badge variant={enr.status === "active" ? "success" : enr.status === "completed" ? "info" : "warning"} size="sm">
                                {enr.status === "active" ? "Ativo" : enr.status === "completed" ? "Concluído" : "Pendente"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <Award className="h-5 w-5 text-amber-500" />
                    <h2 className="font-semibold text-gray-900 dark:text-white">Certificados Pendentes</h2>
                  </div>
                  {pendingCertificates.length === 0 ? (
                    <EmptyState title="Nenhum pendente" description="Todos os certificados foram emitidos" />
                  ) : (
                    <div className="space-y-3">
                      {pendingCertificates.map((cert) => (
                        <div key={cert.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/20">
                            <FileText className="h-4 w-4 text-amber-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{cert.student}</p>
                            <p className="text-xs text-gray-500">{cert.course} - {formatDate(cert.date)}</p>
                          </div>
                          <Button variant="ghost" size="sm">Emitir</Button>
                        </div>
                      ))}
                    </div>
                  )}
                  <Link to="/admin/certificados" className="mt-3 flex items-center justify-center gap-1 rounded-xl border border-gray-200 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800">
                    Gerenciar certificados
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-amber-500" />
                      <h2 className="font-semibold text-gray-900 dark:text-white">Tickets de Suporte Recentes</h2>
                    </div>
                    <Link to="/admin/suporte" className="text-xs font-medium text-primary-600 hover:text-primary-500">Ver todos</Link>
                  </div>
                  <div className="space-y-2">
                    {recentTickets.slice(0, 5).map((ticket) => (
                      <div key={ticket.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                        <Avatar size="sm" name={ticket.user} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{ticket.subject}</p>
                          <p className="text-xs text-gray-500">{ticket.user} - {formatRelativeDate(ticket.date)}</p>
                        </div>
                        <div className="flex gap-1">
                          <Badge variant={ticket.priority === "urgent" ? "danger" : ticket.priority === "high" ? "warning" : "info"} size="sm">
                            {ticket.priority === "urgent" ? "Urgente" : ticket.priority === "high" ? "Alta" : ticket.priority === "medium" ? "Média" : "Baixa"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-emerald-500" />
                      <h2 className="font-semibold text-gray-900 dark:text-white">Crescimento de Usuários</h2>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={userGrowthData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid #374151", borderRadius: "12px" }} />
                      <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AdminLayout>
  );
}
