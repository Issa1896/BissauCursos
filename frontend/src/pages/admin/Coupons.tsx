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
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { toastify } from "@/components/ui/Toast";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { Search, Plus, Tag, Copy, Percent, DollarSign, Eye, MoreHorizontal, AlertCircle } from "lucide-react";

interface Coupon {
  id: number;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  min_amount: number;
  max_uses: number;
  used_count: number;
  is_active: boolean;
  valid_from: string;
  valid_until: string;
  created_at: string;
}

const sampleCoupons: Coupon[] = [
  { id: 1, code: "BEMVINDO10", type: "percentage", value: 10, min_amount: 0, max_uses: 100, used_count: 45, is_active: true, valid_from: "2026-01-01", valid_until: "2026-12-31", created_at: "2025-12-01" },
  { id: 2, code: "LANCAMENTO20", type: "percentage", value: 20, min_amount: 50, max_uses: 50, used_count: 32, is_active: true, valid_from: "2026-03-01", valid_until: "2026-06-30", created_at: "2026-02-15" },
  { id: 3, code: "VIP50", type: "fixed", value: 50, min_amount: 200, max_uses: 10, used_count: 3, is_active: true, valid_from: "2026-04-01", valid_until: "2026-07-31", created_at: "2026-03-20" },
  { id: 4, code: "INDICACAO", type: "percentage", value: 15, min_amount: 0, max_uses: 200, used_count: 78, is_active: true, valid_from: "2026-01-01", valid_until: "2026-12-31", created_at: "2025-12-01" },
  { id: 5, code: "BLACKFRIDAY30", type: "percentage", value: 30, min_amount: 100, max_uses: 500, used_count: 0, is_active: false, valid_from: "2026-11-20", valid_until: "2026-11-30", created_at: "2026-10-01" },
];

const defaultForm = { code: "", type: "percentage" as const, value: 0, min_amount: 0, max_uses: 0, valid_from: "", valid_until: "" };

export default function Coupons() {
  const [search, setSearch] = useState("");
  const [showActive, setShowActive] = useState<boolean | null>(null);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const filtered = sampleCoupons.filter((c) => {
    const matchesSearch = c.code.toLowerCase().includes(search.toLowerCase());
    if (showActive === null) return matchesSearch;
    return matchesSearch && c.is_active === showActive;
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditingId(coupon.id);
    setForm({ code: coupon.code, type: coupon.type, value: coupon.value, min_amount: coupon.min_amount, max_uses: coupon.max_uses, valid_from: coupon.valid_from, valid_until: coupon.valid_until });
    setModalOpen(true);
  };

  const handleSave = () => {
    toastify.success({ message: editingId ? "Cupom atualizado" : "Cupom criado" });
    setModalOpen(false);
  };

  const toggleActive = (id: number) => {
    toastify.success({ message: "Status do cupom alterado" });
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toastify.success({ message: "Código copiado!" });
  };

  return (
    <AdminLayout>
      <Helmet><title>Cupons - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Cupons de Desconto"
        subtitle={`${sampleCoupons.length} cupons cadastrados`}
        actions={
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Novo Cupom
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Buscar cupons..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
            </div>
            <Select options={[
              { value: "all", label: "Todos" },
              { value: "true", label: "Ativos" },
              { value: "false", label: "Inativos" },
            ]} value={showActive === null ? "all" : String(showActive)} onChange={(v) => setShowActive(v === "all" ? null : v === "true")} />
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="Nenhum cupom encontrado" action={{ label: "Criar Cupom", onClick: openCreate }} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Código</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Desconto</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Usos</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Máx. Usos</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Validade</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((coupon) => (
                    <tr key={coupon.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-primary-500" />
                          <code className="font-mono font-bold text-gray-900 dark:text-white">{coupon.code}</code>
                          <button onClick={() => copyCode(coupon.code)}
                            className="rounded p-0.5 text-gray-400 hover:text-gray-600">
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 font-medium text-gray-900 dark:text-white">
                        {coupon.type === "percentage" ? `${coupon.value}%` : formatCurrency(coupon.value)}
                      </td>
                      <td className="py-3 text-gray-900 dark:text-white font-medium">{coupon.used_count}</td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{coupon.max_uses || "Ilimitado"}</td>
                      <td className="py-3 text-gray-500 text-xs">
                        {formatDate(coupon.valid_from)} - {formatDate(coupon.valid_until)}
                      </td>
                      <td className="py-3">
                        <Badge variant={coupon.is_active ? "success" : "danger"} size="sm">
                          {coupon.is_active ? "Ativo" : "Inativo"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(coupon)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button onClick={() => toggleActive(coupon.id)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                            {coupon.is_active ? <Percent className="h-4 w-4 text-amber-400" /> : <Percent className="h-4 w-4" />}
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editingId ? "Editar Cupom" : "Novo Cupom"} size="md">
        <div className="space-y-4">
          <Input label="Código" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="Ex: PROMO20" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Tipo" options={[
              { value: "percentage", label: "Percentual (%)" },
              { value: "fixed", label: "Valor Fixo (R$)" },
            ]} value={form.type} onChange={(v) => setForm({ ...form, type: v as "percentage" | "fixed" })} />
            <Input label={form.type === "percentage" ? "Valor (%)" : "Valor (R$)"} type="number" value={form.value}
              onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Valor mínimo (R$)" type="number" value={form.min_amount}
              onChange={(e) => setForm({ ...form, min_amount: Number(e.target.value) })} />
            <Input label="Máximo de usos (0 = ilimitado)" type="number" value={form.max_uses}
              onChange={(e) => setForm({ ...form, max_uses: Number(e.target.value) })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Válido de" type="date" value={form.valid_from}
              onChange={(e) => setForm({ ...form, valid_from: e.target.value })} />
            <Input label="Válido até" type="date" value={form.valid_until}
              onChange={(e) => setForm({ ...form, valid_until: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleSave}>Salvar</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
