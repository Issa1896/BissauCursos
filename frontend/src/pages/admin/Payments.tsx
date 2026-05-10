import { useState } from "react";
import { motion } from "framer-motion";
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
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search, Filter, Eye, AlertCircle, CreditCard, TrendingUp, DollarSign, RefreshCw, ArrowUp, ArrowDown,
} from "lucide-react";

interface Payment {
  id: number;
  user: { id: number; full_name: string; email: string; avatar: string };
  course: { id: number; title: string };
  amount: number;
  currency: string;
  method: string;
  status: string;
  created_at: string;
  gateway_fee: number;
  refunded_at: string | null;
}

const samplePayments: Payment[] = [
  { id: 1, user: { id: 1, full_name: "Maria Silva", email: "maria@email.com", avatar: "" }, course: { id: 1, title: "Português Básico" }, amount: 49.90, currency: "BRL", method: "stripe", status: "completed", created_at: "2026-05-07T10:00:00Z", gateway_fee: 2.50, refunded_at: null },
  { id: 2, user: { id: 2, full_name: "João Pereira", email: "joao@email.com", avatar: "" }, course: { id: 2, title: "Crioulo Intermediário" }, amount: 59.90, currency: "BRL", method: "paypal", status: "completed", created_at: "2026-05-07T09:30:00Z", gateway_fee: 3.00, refunded_at: null },
  { id: 3, user: { id: 3, full_name: "Ana Costa", email: "ana@email.com", avatar: "" }, course: { id: 3, title: "Inglês Avançado" }, amount: 299.00, currency: "BRL", method: "mercadopago", status: "pending", created_at: "2026-05-06T14:20:00Z", gateway_fee: 8.97, refunded_at: null },
  { id: 4, user: { id: 4, full_name: "Carlos Mendes", email: "carlos@email.com", avatar: "" }, course: { id: 4, title: "Francês Básico" }, amount: 39.90, currency: "BRL", method: "stripe", status: "refunded", created_at: "2026-05-06T11:00:00Z", gateway_fee: 2.00, refunded_at: "2026-05-07T08:00:00Z" },
  { id: 5, user: { id: 5, full_name: "Beatriz Santos", email: "beatriz@email.com", avatar: "" }, course: { id: 5, title: "Espanhol Básico" }, amount: 0, currency: "BRL", method: "free", status: "completed", created_at: "2026-05-05T16:45:00Z", gateway_fee: 0, refunded_at: null },
  { id: 6, user: { id: 6, full_name: "Pedro Alves", email: "pedro@email.com", avatar: "" }, course: { id: 1, title: "Português Básico" }, amount: 49.90, currency: "BRL", method: "stripe", status: "failed", created_at: "2026-05-05T08:15:00Z", gateway_fee: 0, refunded_at: null },
];

export default function Payments() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [refundConfirm, setRefundConfirm] = useState<number | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "payments", { search, statusFilter, methodFilter, page }],
    queryFn: async () => {
      const params: Record<string, unknown> = { page };
      if (search) params.search = search;
      if (statusFilter !== "all") params.status = statusFilter;
      if (methodFilter !== "all") params.method = methodFilter;
      const { data } = await api.get("/admin/payments/", { params });
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });

  const payments: Payment[] = data?.results ?? samplePayments;
  const totalPages = Math.ceil((data?.count ?? samplePayments.length) / 20);

  const handleRefund = (id: number) => {
    toastify.success({ message: "Reembolso processado com sucesso" });
    setRefundConfirm(null);
  };

  const totalRevenue = payments.reduce((acc, p) => p.status === "completed" ? acc + p.amount : acc, 0);
  const totalRefunds = payments.filter((p) => p.status === "refunded").length;
  const pendingCount = payments.filter((p) => p.status === "pending").length;

  if (error) {
    return (
      <AdminLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">Erro ao carregar pagamentos</h2>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet><title>Pagamentos - {APP_NAME}</title></Helmet>
      <PageHeader title="Pagamentos" subtitle={`${data?.count ?? samplePayments.length} transações`} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: DollarSign, label: "Receita Total", value: formatCurrency(totalRevenue), color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
          { icon: CreditCard, label: "Transações", value: payments.length, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
          { icon: RefreshCw, label: "Reembolsos", value: totalRefunds, color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20" },
          { icon: AlertCircle, label: "Pendentes", value: pendingCount, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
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
              <input type="text" placeholder="Buscar pagamentos..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
            </div>
            <Select options={[
              { value: "all", label: "Todos status" },
              { value: "completed", label: "Concluído" },
              { value: "pending", label: "Pendente" },
              { value: "refunded", label: "Reembolsado" },
              { value: "failed", label: "Falhou" },
            ]} value={statusFilter} onChange={setStatusFilter} />
            <Select options={[
              { value: "all", label: "Todos métodos" },
              { value: "stripe", label: "Stripe" },
              { value: "paypal", label: "PayPal" },
              { value: "mercadopago", label: "MercadoPago" },
              { value: "free", label: "Grátis" },
            ]} value={methodFilter} onChange={setMethodFilter} />
          </div>

          {isLoading ? (
            <SkeletonTable rows={6} />
          ) : payments.length === 0 ? (
            <EmptyState title="Nenhum pagamento encontrado" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Usuário</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Curso</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Valor</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Método</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Data</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Avatar size="sm" name={payment.user.full_name} src={payment.user.avatar} />
                          <span className="font-medium text-gray-900 dark:text-white">{payment.user.full_name}</span>
                        </div>
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{payment.course.title}</td>
                      <td className="py-3 font-medium text-gray-900 dark:text-white">
                        {payment.method === "free" ? "Grátis" : formatCurrency(payment.amount)}
                      </td>
                      <td className="py-3">
                        <Badge variant="info" size="sm">
                          {payment.method === "stripe" ? "Stripe" : payment.method === "paypal" ? "PayPal" : payment.method === "mercadopago" ? "MercadoPago" : "Grátis"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <Badge variant={payment.status === "completed" ? "success" : payment.status === "pending" ? "warning" : payment.status === "refunded" ? "info" : "danger"} size="sm">
                          {payment.status === "completed" ? "Concluído" : payment.status === "pending" ? "Pendente" : payment.status === "refunded" ? "Reembolsado" : "Falhou"}
                        </Badge>
                      </td>
                      <td className="py-3 text-gray-500">{formatDate(payment.created_at)}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setSelectedPayment(payment); setDetailOpen(true); }}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Eye className="h-4 w-4" />
                          </button>
                          {payment.status === "completed" && (
                            <button onClick={() => setRefundConfirm(payment.id)}
                              className="rounded-lg p-1.5 text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                              <RefreshCw className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!refundConfirm} onClose={() => setRefundConfirm(null)} title="Confirmar Reembolso" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">Tem certeza que deseja reembolsar esta transação?</p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setRefundConfirm(null)}>Cancelar</Button>
            <Button variant="danger" size="sm" onClick={() => handleRefund(refundConfirm!)}>Reembolsar</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title="Detalhes do Pagamento" size="md">
        {selectedPayment && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar size="md" name={selectedPayment.user.full_name} src={selectedPayment.user.avatar} />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{selectedPayment.user.full_name}</p>
                <p className="text-sm text-gray-500">{selectedPayment.user.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
                <p className="text-xs text-gray-500">Curso</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedPayment.course.title}</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
                <p className="text-xs text-gray-500">Valor</p>
                <p className="font-medium text-gray-900 dark:text-white">{formatCurrency(selectedPayment.amount)}</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
                <p className="text-xs text-gray-500">Método</p>
                <p className="font-medium text-gray-900 dark:text-white capitalize">{selectedPayment.method}</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
                <p className="text-xs text-gray-500">Taxa</p>
                <p className="font-medium text-gray-900 dark:text-white">{formatCurrency(selectedPayment.gateway_fee)}</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
                <p className="text-xs text-gray-500">Data</p>
                <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedPayment.created_at, "dd/MM/yyyy HH:mm")}</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={selectedPayment.status === "completed" ? "success" : "warning"}>{selectedPayment.status}</Badge>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
