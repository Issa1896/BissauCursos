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
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { toastify } from "@/components/ui/Toast";
import { formatDate, formatRelativeDate, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search, MessageSquare, AlertCircle, User, CalendarDays, Send, Paperclip,
  ChevronRight, Plus, Filter,
} from "lucide-react";

interface TicketMessage {
  id: number;
  author: string;
  author_type: "user" | "staff";
  message: string;
  created_at: string;
  attachments: string[];
}

interface Ticket {
  id: number;
  user: { id: number; full_name: string; email: string; avatar: string };
  subject: string;
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "pending" | "closed";
  assigned_to: string | null;
  created_at: string;
  last_message: string;
  messages: TicketMessage[];
}

const sampleTickets: Ticket[] = [
  {
    id: 1, user: { id: 1, full_name: "Maria Silva", email: "maria@email.com", avatar: "" },
    subject: "Problema no pagamento", category: "pagamento", priority: "high", status: "open",
    assigned_to: null, created_at: "2026-05-07T10:00:00Z", last_message: "Já tentei com 3 cartões diferentes",
    messages: [
      { id: 1, author: "Maria Silva", author_type: "user", message: "Olá, estou tentando fazer um pagamento mas aparece erro.", created_at: "2026-05-07T10:00:00Z", attachments: [] },
      { id: 2, author: "Admin", author_type: "staff", message: "Olá Maria, pode me informar qual cartão está usando?", created_at: "2026-05-07T10:30:00Z", attachments: [] },
      { id: 3, author: "Maria Silva", author_type: "user", message: "Já tentei com 3 cartões diferentes, todos dão erro.", created_at: "2026-05-07T11:00:00Z", attachments: [] },
    ],
  },
  {
    id: 2, user: { id: 2, full_name: "João Pereira", email: "joao@email.com", avatar: "" },
    subject: "Dúvida sobre módulo 3", category: "conteudo", priority: "medium", status: "open",
    assigned_to: null, created_at: "2026-05-06T14:00:00Z", last_message: "Não consigo acessar o módulo 3",
    messages: [
      { id: 4, author: "João Pereira", author_type: "user", message: "Não consigo acessar o módulo 3 do curso de Crioulo.", created_at: "2026-05-06T14:00:00Z", attachments: [] },
    ],
  },
  {
    id: 3, user: { id: 3, full_name: "Ana Costa", email: "ana@email.com", avatar: "" },
    subject: "Certificado não aparece", category: "certificado", priority: "high", status: "pending",
    assigned_to: "Admin", created_at: "2026-05-06T09:00:00Z", last_message: "Já se passaram 3 dias",
    messages: [
      { id: 5, author: "Ana Costa", author_type: "user", message: "Terminei o curso mas meu certificado não aparece.", created_at: "2026-05-03T09:00:00Z", attachments: [] },
      { id: 6, author: "Admin", author_type: "staff", message: "Olá Ana, vou verificar o status do seu certificado.", created_at: "2026-05-04T10:00:00Z", attachments: [] },
    ],
  },
  {
    id: 4, user: { id: 5, full_name: "Beatriz Santos", email: "beatriz@email.com", avatar: "" },
    subject: "Erro ao fazer login", category: "tecnico", priority: "urgent", status: "open",
    assigned_to: null, created_at: "2026-05-05T18:00:00Z", last_message: "Não consigo entrar na plataforma",
    messages: [
      { id: 7, author: "Beatriz Santos", author_type: "user", message: "Não consigo entrar na plataforma, diz que minha senha está errada mas tenho certeza que é a correta.", created_at: "2026-05-05T18:00:00Z", attachments: [] },
    ],
  },
  {
    id: 5, user: { id: 4, full_name: "Carlos Mendes", email: "carlos@email.com", avatar: "" },
    subject: "Sugestão de curso", category: "sugestao", priority: "low", status: "closed",
    assigned_to: "Admin", created_at: "2026-05-04T11:00:00Z", last_message: "Obrigado pela sugestão!",
    messages: [
      { id: 8, author: "Carlos Mendes", author_type: "user", message: "Seria ótimo ter um curso de Mandarim.", created_at: "2026-05-04T11:00:00Z", attachments: [] },
      { id: 9, author: "Admin", author_type: "staff", message: "Obrigado pela sugestão, vamos avaliar!", created_at: "2026-05-04T15:00:00Z", attachments: [] },
    ],
  },
];

export default function AdminSupport() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  const filtered = sampleTickets.filter((t) => {
    const matchesSearch = t.subject.toLowerCase().includes(search.toLowerCase()) || t.user.full_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const openTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setDetailOpen(true);
    setReplyText("");
  };

  const handleReply = () => {
    if (!replyText.trim()) return;
    toastify.success({ message: "Resposta enviada" });
    setReplyText("");
  };

  const handleCloseTicket = () => {
    toastify.success({ message: "Ticket fechado" });
    setDetailOpen(false);
  };

  const handleAssign = () => {
    toastify.success({ message: "Ticket atribuído" });
  };

  const totalOpen = sampleTickets.filter((t) => t.status === "open").length;

  return (
    <AdminLayout>
      <Helmet><title>Suporte - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Tickets de Suporte"
        subtitle={`${totalOpen} tickets abertos`}
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Buscar tickets..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
            </div>
            <Select options={[
              { value: "all", label: "Todos status" },
              { value: "open", label: "Abertos" },
              { value: "pending", label: "Pendentes" },
              { value: "closed", label: "Fechados" },
            ]} value={statusFilter} onChange={setStatusFilter} />
            <Select options={[
              { value: "all", label: "Todas prioridades" },
              { value: "urgent", label: "Urgente" },
              { value: "high", label: "Alta" },
              { value: "medium", label: "Média" },
              { value: "low", label: "Baixa" },
            ]} value={priorityFilter} onChange={setPriorityFilter} />
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="Nenhum ticket encontrado" />
          ) : (
            <div className="space-y-2">
              {filtered.map((ticket) => (
                <div key={ticket.id}
                  className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-100 p-4 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800/50"
                  onClick={() => openTicket(ticket)}>
                  <Avatar size="md" name={ticket.user.full_name} src={ticket.user.avatar} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 dark:text-white">{ticket.subject}</span>
                      <Badge variant={ticket.priority === "urgent" ? "danger" : ticket.priority === "high" ? "warning" : "info"} size="sm">
                        {ticket.priority === "urgent" ? "Urgente" : ticket.priority === "high" ? "Alta" : ticket.priority === "medium" ? "Média" : "Baixa"}
                      </Badge>
                      <Badge variant={ticket.status === "open" ? "success" : ticket.status === "pending" ? "warning" : "danger"} size="sm">
                        {ticket.status === "open" ? "Aberto" : ticket.status === "pending" ? "Pendente" : "Fechado"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-500 truncate">{ticket.last_message}</p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-400">
                      <span>{ticket.user.full_name}</span>
                      <span>{formatRelativeDate(ticket.created_at)}</span>
                      {ticket.assigned_to && <span>Atribuído a: {ticket.assigned_to}</span>}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selectedTicket?.subject || "Ticket"} size="xl">
        {selectedTicket && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar size="md" name={selectedTicket.user.full_name} src={selectedTicket.user.avatar} />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedTicket.user.full_name}</p>
                  <p className="text-xs text-gray-500">{selectedTicket.user.email}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleAssign}>Atribuir</Button>
                {selectedTicket.status !== "closed" && (
                  <Button variant="danger" size="sm" onClick={handleCloseTicket}>Fechar</Button>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <Badge variant={selectedTicket.priority === "urgent" ? "danger" : selectedTicket.priority === "high" ? "warning" : "info"} size="sm">
                {selectedTicket.priority === "urgent" ? "Urgente" : selectedTicket.priority === "high" ? "Alta" : selectedTicket.priority === "medium" ? "Média" : "Baixa"}
              </Badge>
              <Badge variant="info" size="sm">{selectedTicket.category}</Badge>
              <Badge variant={selectedTicket.status === "open" ? "success" : selectedTicket.status === "pending" ? "warning" : "danger"} size="sm">
                {selectedTicket.status === "open" ? "Aberto" : selectedTicket.status === "pending" ? "Pendente" : "Fechado"}
              </Badge>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {selectedTicket.messages.map((msg) => (
                <div key={msg.id} className={cn("flex", msg.author_type === "staff" ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-3",
                    msg.author_type === "staff"
                      ? "bg-primary-50 text-primary-900 dark:bg-primary-900/30 dark:text-primary-100"
                      : "bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-gray-100",
                  )}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium">{msg.author}</span>
                      <span className="text-[10px] text-gray-400">{formatRelativeDate(msg.created_at)}</span>
                    </div>
                    <p className="text-sm">{msg.message}</p>
                    {msg.attachments.length > 0 && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-primary-600">
                        <Paperclip className="h-3 w-3" />
                        {msg.attachments.length} anexo(s)
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selectedTicket.status !== "closed" && (
              <div className="flex items-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                <div className="flex-1">
                  <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Escreva sua resposta..."
                    className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={3} />
                </div>
                <Button variant="primary" size="md" leftIcon={<Send className="h-4 w-4" />}
                  onClick={handleReply} disabled={!replyText.trim()}>
                  Enviar
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
