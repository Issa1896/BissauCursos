import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { toastify } from "@/components/ui/Toast";
import { formatDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { Search, Download, AlertCircle, Filter, Clock, User, Activity, Monitor, Globe } from "lucide-react";

interface AuditLog {
  id: number;
  timestamp: string;
  user: string;
  action: string;
  model: string;
  object: string;
  ip_address: string;
  user_agent: string;
  details: string;
}

const sampleLogs: AuditLog[] = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  timestamp: new Date(Date.now() - i * 3600000).toISOString(),
  user: ["Admin", "Maria Silva", "João Pereira", "Sistema"][i % 4],
  action: ["create", "update", "delete", "login", "logout", "payment", "refund", "publish"][i % 8],
  model: ["Course", "User", "Payment", "Certificate", "Module", "Lesson", "Coupon", "BlogPost"][i % 8],
  object: ["Curso de Português", "Usuário #123", "Pagamento #456", "Certificado #789", "Módulo 3", "Aula 5", "Cupom PROMO20", "Post do Blog"][i % 8],
  ip_address: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
  user_agent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0",
  details: "Detalhes da ação realizada",
}));

const actionLabels: Record<string, { label: string; variant: "success" | "danger" | "warning" | "info" | "primary" }> = {
  create: { label: "Criação", variant: "success" },
  update: { label: "Atualização", variant: "info" },
  delete: { label: "Exclusão", variant: "danger" },
  login: { label: "Login", variant: "primary" },
  logout: { label: "Logout", variant: "primary" },
  payment: { label: "Pagamento", variant: "success" },
  refund: { label: "Reembolso", variant: "warning" },
  publish: { label: "Publicação", variant: "success" },
};

export default function AdminLogs() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const isLoading = false;

  const filtered = sampleLogs.filter((log) => {
    const matchesSearch = log.user.toLowerCase().includes(search.toLowerCase()) ||
      log.model.toLowerCase().includes(search.toLowerCase()) ||
      log.object.toLowerCase().includes(search.toLowerCase());
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesUser = userFilter === "all" || log.user === userFilter;
    return matchesSearch && matchesAction && matchesUser;
  });

  const uniqueUsers = [...new Set(sampleLogs.map((l) => l.user))];

  const exportCSV = () => {
    const headers = ["Timestamp", "Usuário", "Ação", "Modelo", "Objeto", "IP", "User Agent"];
    const rows = filtered.map((l) => [l.timestamp, l.user, l.action, l.model, l.object, l.ip_address, l.user_agent]);
    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toastify.success({ message: "Logs exportados" });
  };

  return (
    <AdminLayout>
      <Helmet><title>Logs do Sistema - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Logs de Auditoria"
        subtitle="Registro de todas as ações do sistema"
        actions={
          <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={exportCSV}>
            Exportar Logs
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Buscar logs..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
            </div>
            <Select options={[
              { value: "all", label: "Todas ações" },
              ...Object.entries(actionLabels).map(([k, v]) => ({ value: k, label: v.label })),
            ]} value={actionFilter} onChange={setActionFilter} />
            <Select options={[
              { value: "all", label: "Todos usuários" },
              ...uniqueUsers.map((u) => ({ value: u, label: u })),
            ]} value={userFilter} onChange={setUserFilter} />
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="max-w-[160px]" />
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="max-w-[160px]" />
          </div>

          {isLoading ? (
            <SkeletonTable rows={10} />
          ) : filtered.length === 0 ? (
            <EmptyState title="Nenhum registro encontrado" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Timestamp</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Usuário</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ação</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Modelo</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Objeto</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">IP</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">User Agent</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((log) => (
                    <tr key={log.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 text-xs text-gray-500 whitespace-nowrap">
                        {formatDate(log.timestamp, "dd/MM/yyyy HH:mm:ss")}
                      </td>
                      <td className="py-3">
                        <span className="font-medium text-gray-900 dark:text-white">{log.user}</span>
                      </td>
                      <td className="py-3">
                        <Badge variant={actionLabels[log.action]?.variant || "info"} size="sm">
                          {actionLabels[log.action]?.label || log.action}
                        </Badge>
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{log.model}</td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{log.object}</td>
                      <td className="py-3 text-gray-500 font-mono text-xs">{log.ip_address}</td>
                      <td className="py-3 text-gray-400 text-xs max-w-[200px] truncate">{log.user_agent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 flex justify-center">
            <Pagination currentPage={page} totalPages={Math.ceil(filtered.length / 20)} onPageChange={setPage} />
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
