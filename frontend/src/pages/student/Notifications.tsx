import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatRelativeDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import type { Notification } from "@/types";
import {
  Bell,
  CheckCheck,
  Award,
  BookOpen,
  MessageCircle,
  Star,
  Zap,
  Info,
  MailOpen,
  X,
} from "lucide-react";

const typeIcons: Record<string, typeof Bell> = {
  achievement: Award,
  course_update: BookOpen,
  comment: MessageCircle,
  review: Star,
  streak: Zap,
  system: Info,
};

const typeLabels: Record<string, string> = {
  achievement: "Conquista",
  course_update: "Curso",
  comment: "Comentário",
  review: "Avaliação",
  streak: "Sequência",
  system: "Sistema",
};

const dummyNotifications: Notification[] = [
  { id: 1, notification_type: "achievement", title: "Nova conquista!", message: "Você desbloqueou 'Sequência de 7 Dias'!", action_url: "/painel/conquistas", is_read: false, created_at: "2026-05-07T10:00:00Z" },
  { id: 2, notification_type: "course_update", title: "Nova aula disponível", message: "O módulo 'Saudações' do curso básico foi atualizado.", action_url: "/painel/cursos/1/player", is_read: false, created_at: "2026-05-06T14:30:00Z" },
  { id: 3, notification_type: "comment", title: "Novo comentário", message: "Prof. Amílcar respondeu sua dúvida no curso.", action_url: "/painel/cursos/1/player", is_read: true, created_at: "2026-05-05T09:00:00Z" },
  { id: 4, notification_type: "streak", title: "Sequência mantida!", message: "Você estudou por 5 dias consecutivos!", action_url: "/painel", is_read: true, created_at: "2026-05-04T08:00:00Z" },
  { id: 5, notification_type: "system", title: "Bem-vindo!", message: "Seja bem-vindo ao BissauCursos! Comece seus estudos agora.", action_url: "/cursos", is_read: true, created_at: "2026-05-01T12:00:00Z" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.25 } },
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(dummyNotifications);
  const [filter, setFilter] = useState("all");
  const [isLoading] = useState(false);

  const filtered = filter === "all" ? notifications : filter === "unread" ? notifications.filter((n) => !n.is_read) : notifications.filter((n) => n.notification_type === filter);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAsRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const deleteNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Unique notification types for filter
  const types = [...new Set(notifications.map((n) => n.notification_type))];

  if (isLoading) {
    return (
      <StudentLayout>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} variant="text" className="h-24" />
          ))}
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <Helmet>
        <title>Notificações - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title="Notificações"
        subtitle={unreadCount > 0 ? `${unreadCount} não lida${unreadCount !== 1 ? "s" : ""}` : "Todas lidas"}
        actions={
          unreadCount > 0 ? (
            <Button variant="ghost" size="sm" leftIcon={<CheckCheck className="h-4 w-4" />} onClick={markAllAsRead}>
              Marcar todas como lidas
            </Button>
          ) : undefined
        }
      />

      {/* Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            filter === "all" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700",
          )}
        >
          Todas
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            filter === "unread" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700",
          )}
        >
          Não lidas {unreadCount > 0 && `(${unreadCount})`}
        </button>
        {types.map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              filter === type ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700",
            )}
          >
            {typeLabels[type] || type}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-2"
        >
          <AnimatePresence>
            {filtered.map((notification) => {
              const Icon = typeIcons[notification.notification_type] || Bell;
              return (
                <motion.div
                  key={notification.id}
                  variants={itemVariants}
                  layout
                  exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                >
                  <Card
                    className={cn(
                      "transition-colors",
                      !notification.is_read && "border-primary-200 bg-primary-50/50 dark:border-primary-800 dark:bg-primary-950/20",
                    )}
                  >
                    <CardContent>
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl shrink-0",
                          !notification.is_read ? "bg-primary-100 dark:bg-primary-900/30" : "bg-gray-100 dark:bg-gray-800",
                        )}>
                          <Icon className={cn(
                            "h-5 w-5",
                            !notification.is_read ? "text-primary-600 dark:text-primary-400" : "text-gray-400",
                          )} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className={cn(
                                "text-sm",
                                !notification.is_read
                                  ? "font-semibold text-gray-900 dark:text-white"
                                  : "font-medium text-gray-700 dark:text-gray-300",
                              )}>
                                {notification.title}
                              </p>
                              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                                {notification.message}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {!notification.is_read && (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-900/30 dark:hover:text-primary-400"
                                >
                                  <MailOpen className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                onClick={() => deleteNotification(notification.id)}
                                className="rounded-lg p-1.5 text-gray-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <Badge variant={!notification.is_read ? "primary" : "info"} size="sm">
                              {typeLabels[notification.notification_type] || notification.notification_type}
                            </Badge>
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              {formatRelativeDate(notification.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <EmptyState
          icon={<Bell className="h-10 w-10" />}
          title={filter !== "all" ? "Nenhuma notificação encontrada" : "Nenhuma notificação"}
          description={filter !== "all" ? "Tente alterar o filtro." : "Você receberá notificações sobre cursos, conquistas e mais."}
        />
      )}
    </StudentLayout>
  );
}
