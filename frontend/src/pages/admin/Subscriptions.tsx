import { useState } from "react";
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
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search, AlertCircle, CreditCard, PauseCircle, PlayCircle, XCircle, Users, TrendingUp, DollarSign,
} from "lucide-react";

interface Subscription {
  id: number;
  user: { id: number; full_name: string; email: string; avatar: string };
  plan_type: string;
  status: "active" | "paused" | "cancelled" | "expired" | "trial";
  current_period_end: string;
  next_billing_date: string;
  amount: number;
  created_at: string;
}

const sampleSubscriptions: Subscription[] = [
  { id: 1, user: { id: 1, full_name: "Maria Silva", email: "maria@email.com", avatar: "" }, plan_type: "mensal", status: "active", current_period_end: "2026-06-07", next_billing_date: "2026-06-07", amount: 49.90, created_at: "2026-01-07" },
  { id: 2, user: { id: 2, full_name: "João Pereira", email: "joao@email.com", avatar: "" }, plan_type: "anual", status: "active", current_period_end: "2027-05-07", next_billing_date: "2027-05-07", amount: 399.00, created_at: "2025-05-07" },
  { id: 3, user: { id: 3, full_name: "Ana Costa", email: "ana@email.com", avatar: "" }, plan_type: "mensal", status: "paused", current_period_end: "2026-06-06", next_billing_date: "2026-06-06", amount: 49.90, created_at: "2026-02-06" },
  { id: 4, user: { id: 4, full_name: "Carlos Mendes", email: "carlos@email.com", avatar: "" }, plan_type: "mensal", status: "cancelled", current_period_end: "2026-05-06", next_billing_date: "2026-05-06", amount: 49.90, created_at: "2025-11-06" },
  { id: 5, user: { id: 6, full_name: "Pedro Alves", email: "pedro@email.com", avatar: "" }, plan_type: "trial", status: "trial", current_period_end: "2026-05-15", next_billing_date: "2026-05-15", amount: 0, created_at: "2026-05-05" },
  { id: 6, user: { id: 7, full_name: "Lúcia Oliveira", email: "lucia@email.com", avatar: "" }, plan_type: "anual", status: "active", current_period_end: "2027-04-22", next_billing_date: "2027-04-22", amount: 399.00, created_at: "2025-04-22" },
];

export default function Subscriptions() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<{ id: number; action: string } | null>(null);

  const filtered = sampleSubscriptions.filter((s) => {
    const matchesSearch = s.user.full_name.toLowerCase().includes(search.toLowerCase());
    if (statusFilter === "all") return matchesSearch;
    return matchesSearch && s.status === statusFilter;
  });

  const handleAction = (id: number, action: string) => {
    toastify.success({ message: `Assinatura ${action === "cancel" ? "cancelada" : action === "pause" ? "pausada" : "ativada"} com sucesso` });
    setConfirmAction(null);
  };

  const activeCount = sampleSubscriptions.filter((s) => s.status === "active").length;
  const mrr = sampleSubscriptions.filter((s) => s.status === "active").reduce((acc, s) => acc + s.amount, 0);

  return (
    <AdminLayout>
      <Helmet><title>Assinaturas - {APP_NAME}</title></Helmet>
      <PageHeader title="Assinaturas" subtitle={`${sampleSubscriptions.length} assinaturas`} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: Users, label: "Assinaturas Ativas", value: activeCount, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
          { icon: DollarSign, label: "MRR", value: formatCurrency(mrr), color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
          { icon: TrendingUp, label: "Taxa de Retenção", value: "78%", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", stat.bg)}>
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Buscar assinantes..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
            </div>
            <Select options={[
              { value: "all", label: "Todos" },
              { value: "active", label: "Ativas" },
              { value: "paused", label: "Pausadas" },
              { value: "cancelled", label: "Canceladas" },
              { value: "trial", label: "Trial" },
              { value: "expired", label: "Expiradas" },
            ]} value={statusFilter} onChange={setStatusFilter} />
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="Nenhuma assinatura encontrada" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Usuário</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Plano</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Valor</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Próxima cobrança</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((sub) => (
                    <tr key={sub.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Avatar size="sm" name={sub.user.full_name} src={sub.user.avatar} />
                          <span className="font-medium text-gray-900 dark:text-white">{sub.user.full_name}</span>
                        </div>
                      </td>
                      <td className="py-3 capitalize text-gray-900 dark:text-white font-medium">{sub.plan_type}</td>
                      <td className="py-3">
                        <Badge variant={sub.status === "active" ? "success" : sub.status === "paused" ? "warning" : sub.status === "trial" ? "info" : "danger"} size="sm">
                          {sub.status === "active" ? "Ativa" : sub.status === "paused" ? "Pausada" : sub.status === "cancelled" ? "Cancelada" : sub.status === "trial" ? "Trial" : "Expirada"}
                        </Badge>
                      </td>
                      <td className="py-3 font-medium text-gray-900 dark:text-white">
                        {sub.amount === 0 ? "Grátis" : formatCurrency(sub.amount)}
                      </td>
                      <td className="py-3 text-gray-500">{formatDate(sub.next_billing_date)}</td>
                      <td className="py-3">
                        {sub.status === "active" && (
                          <div className="flex gap-1">
                            <button onClick={() => setConfirmAction({ id: sub.id, action: "pause" })}
                              className="rounded-lg p-1.5 text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                              <PauseCircle className="h-4 w-4" />
                            </button>
                            <button onClick={() => setConfirmAction({ id: sub.id, action: "cancel" })}
                              className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                        {sub.status === "paused" && (
                          <button onClick={() => setConfirmAction({ id: sub.id, action: "activate" })}
                            className="rounded-lg p-1.5 text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                            <PlayCircle className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!confirmAction} onClose={() => setConfirmAction(null)} title="Confirmar Ação" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {confirmAction?.action === "cancel" ? "Tem certeza que deseja cancelar esta assinatura?" :
             confirmAction?.action === "pause" ? "Tem certeza que deseja pausar esta assinatura?" :
             "Tem certeza que deseja ativar esta assinatura?"}
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setConfirmAction(null)}>Cancelar</Button>
            <Button variant={confirmAction?.action === "cancel" ? "danger" : "primary"} size="sm"
              onClick={() => confirmAction && handleAction(confirmAction.id, confirmAction.action)}>
              Confirmar
            </Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
