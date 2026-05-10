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
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search, Users, DollarSign, TrendingUp, CheckCircle, XCircle, Eye, Link, AlertCircle,
} from "lucide-react";

interface Affiliate {
  id: number;
  user: { id: number; full_name: string; email: string; avatar: string };
  referrals: number;
  commission_earned: number;
  commission_paid: number;
  commission_pending: number;
  commission_rate: number;
  status: "active" | "inactive";
  referral_code: string;
  created_at: string;
}

interface Withdrawal {
  id: number;
  affiliate: string;
  amount: number;
  method: string;
  status: "pending" | "approved" | "rejected";
  requested_at: string;
}

const sampleAffiliates: Affiliate[] = [
  { id: 1, user: { id: 1, full_name: "Maria Silva", email: "maria@email.com", avatar: "" }, referrals: 12, commission_earned: 598.80, commission_paid: 400.00, commission_pending: 198.80, commission_rate: 10, status: "active", referral_code: "MARIA01", created_at: "2025-10-15" },
  { id: 2, user: { id: 2, full_name: "João Pereira", email: "joao@email.com", avatar: "" }, referrals: 8, commission_earned: 359.20, commission_paid: 200.00, commission_pending: 159.20, commission_rate: 10, status: "active", referral_code: "JOAO02", created_at: "2025-11-20" },
  { id: 3, user: { id: 6, full_name: "Pedro Alves", email: "pedro@email.com", avatar: "" }, referrals: 3, commission_earned: 149.70, commission_paid: 0, commission_pending: 149.70, commission_rate: 10, status: "active", referral_code: "PEDRO06", created_at: "2026-01-05" },
  { id: 4, user: { id: 7, full_name: "Lúcia Oliveira", email: "lucia@email.com", avatar: "" }, referrals: 0, commission_earned: 0, commission_paid: 0, commission_pending: 0, commission_rate: 10, status: "inactive", referral_code: "LUCIA07", created_at: "2026-03-10" },
];

const sampleWithdrawals: Withdrawal[] = [
  { id: 1, affiliate: "Maria Silva", amount: 200.00, method: "pix", status: "pending", requested_at: "2026-05-06" },
  { id: 2, affiliate: "João Pereira", amount: 150.00, method: "bank_transfer", status: "pending", requested_at: "2026-05-05" },
  { id: 3, affiliate: "Maria Silva", amount: 200.00, method: "pix", status: "approved", requested_at: "2026-04-28" },
  { id: 4, affiliate: "Pedro Alves", amount: 50.00, method: "bank_transfer", status: "rejected", requested_at: "2026-04-20" },
];

export default function Affiliates() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"affiliates" | "withdrawals">("affiliates");
  const [page, setPage] = useState(1);
  const [rateModal, setRateModal] = useState(false);
  const [defaultRate, setDefaultRate] = useState(10);
  const [confirmWithdrawal, setConfirmWithdrawal] = useState<{ id: number; action: "approve" | "reject" } | null>(null);
  const [linkModal, setLinkModal] = useState(false);
  const [selectedAffiliate, setSelectedAffiliate] = useState<Affiliate | null>(null);

  const filtered = sampleAffiliates.filter((a) =>
    a.user.full_name.toLowerCase().includes(search.toLowerCase()) ||
    a.user.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleWithdrawal = () => {
    if (!confirmWithdrawal) return;
    toastify.success({
      message: confirmWithdrawal.action === "approve" ? "Saque aprovado" : "Saque rejeitado",
    });
    setConfirmWithdrawal(null);
  };

  const totalEarned = sampleAffiliates.reduce((a, aff) => a + aff.commission_earned, 0);
  const totalPending = sampleAffiliates.reduce((a, aff) => a + aff.commission_pending, 0);
  const totalPaid = sampleAffiliates.reduce((a, aff) => a + aff.commission_paid, 0);

  return (
    <AdminLayout>
      <Helmet><title>Afiliados - {APP_NAME}</title></Helmet>
      <PageHeader title="Programa de Afiliados" subtitle="Gerenciar afiliados e comissões" />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: DollarSign, label: "Comissões Geradas", value: formatCurrency(totalEarned), color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
          { icon: TrendingUp, label: "Comissões Pagas", value: formatCurrency(totalPaid), color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
          { icon: AlertCircle, label: "Comissões Pendentes", value: formatCurrency(totalPending), color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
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

      <div className="mb-4 flex gap-2">
        <Button variant={tab === "affiliates" ? "primary" : "outline"} size="sm" onClick={() => setTab("affiliates")}>Afiliados</Button>
        <Button variant={tab === "withdrawals" ? "primary" : "outline"} size="sm" onClick={() => setTab("withdrawals")}>Saques</Button>
        <div className="ml-auto">
          <Button variant="outline" size="sm" onClick={() => setRateModal(true)}>
            Taxa Padrão: {defaultRate}%
          </Button>
        </div>
      </div>

      {tab === "affiliates" ? (
        <Card>
          <CardContent className="p-6">
            <div className="mb-4">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Buscar afiliados..." value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState title="Nenhum afiliado" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Nome</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Indicações</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ganho</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Pago</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Pendente</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Taxa</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((aff) => (
                      <tr key={aff.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Avatar size="sm" name={aff.user.full_name} src={aff.user.avatar} />
                            <span className="font-medium text-gray-900 dark:text-white">{aff.user.full_name}</span>
                          </div>
                        </td>
                        <td className="py-3 text-gray-900 dark:text-white font-medium">{aff.referrals}</td>
                        <td className="py-3 font-medium text-emerald-600">{formatCurrency(aff.commission_earned)}</td>
                        <td className="py-3 text-gray-600 dark:text-gray-400">{formatCurrency(aff.commission_paid)}</td>
                        <td className="py-3 text-amber-600 font-medium">{formatCurrency(aff.commission_pending)}</td>
                        <td className="py-3 text-gray-600 dark:text-gray-400">{aff.commission_rate}%</td>
                        <td className="py-3">
                          <Badge variant={aff.status === "active" ? "success" : "danger"} size="sm">
                            {aff.status === "active" ? "Ativo" : "Inativo"}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1">
                            <button onClick={() => { setSelectedAffiliate(aff); setLinkModal(true); }}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                              <Link className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6">
            {sampleWithdrawals.length === 0 ? (
              <EmptyState title="Nenhum saque pendente" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Afiliado</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Valor</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Método</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Data</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sampleWithdrawals.map((w) => (
                      <tr key={w.id} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-3 font-medium text-gray-900 dark:text-white">{w.affiliate}</td>
                        <td className="py-3 font-medium text-gray-900 dark:text-white">{formatCurrency(w.amount)}</td>
                        <td className="py-3 capitalize text-gray-600 dark:text-gray-400">{w.method.replace("_", " ")}</td>
                        <td className="py-3">
                          <Badge variant={w.status === "approved" ? "success" : w.status === "rejected" ? "danger" : "warning"} size="sm">
                            {w.status === "approved" ? "Aprovado" : w.status === "rejected" ? "Rejeitado" : "Pendente"}
                          </Badge>
                        </td>
                        <td className="py-3 text-gray-500">{formatDate(w.requested_at)}</td>
                        <td className="py-3">
                          {w.status === "pending" && (
                            <div className="flex gap-1">
                              <button onClick={() => setConfirmWithdrawal({ id: w.id, action: "approve" })}
                                className="rounded-lg p-1.5 text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button onClick={() => setConfirmWithdrawal({ id: w.id, action: "reject" })}
                                className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                                <XCircle className="h-4 w-4" />
                              </button>
                            </div>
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
      )}

      <Modal isOpen={rateModal} onClose={() => setRateModal(false)} title="Taxa de Comissão Padrão" size="sm">
        <div className="space-y-4">
          <Input label="Taxa (%)" type="number" value={defaultRate}
            onChange={(e) => setDefaultRate(Number(e.target.value))} min={1} max={100} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setRateModal(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={() => { toastify.success({ message: "Taxa atualizada" }); setRateModal(false); }}>Salvar</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!confirmWithdrawal} onClose={() => setConfirmWithdrawal(null)}
        title={confirmWithdrawal?.action === "approve" ? "Aprovar Saque" : "Rejeitar Saque"} size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {confirmWithdrawal?.action === "approve" ? "Confirmar aprovação deste saque?" : "Confirmar rejeição deste saque?"}
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setConfirmWithdrawal(null)}>Cancelar</Button>
            <Button variant={confirmWithdrawal?.action === "approve" ? "primary" : "danger"} size="sm" onClick={handleWithdrawal}>
              {confirmWithdrawal?.action === "approve" ? "Aprovar" : "Rejeitar"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={linkModal} onClose={() => setLinkModal(false)} title="Link de Indicação" size="sm">
        {selectedAffiliate && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Link de indicação para <strong>{selectedAffiliate.user.full_name}</strong>:
            </p>
            <Input value={`${window.location.origin}/ref/${selectedAffiliate.referral_code}`} readOnly />
            <Button variant="primary" size="sm" className="w-full"
              onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/ref/${selectedAffiliate.referral_code}`); toastify.success({ message: "Link copiado!" }); }}>
              Copiar Link
            </Button>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
