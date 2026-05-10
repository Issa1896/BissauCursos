import { useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { toastify } from "@/components/ui/Toast";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  Shield, ShieldCheck, ShieldOff, Plus, Edit, Trash2, Users, UserCheck, UserCog,
  BookOpen, CreditCard, MessageSquare, Settings, Award, FileText, BarChart3, Bell, AlertCircle,
} from "lucide-react";

interface Role {
  id: number;
  name: string;
  description: string;
  user_count: number;
  is_system: boolean;
  permissions: Record<string, string[]>;
}

interface UserAssignment {
  id: number;
  user: { id: number; full_name: string; email: string; avatar: string };
  role: string;
}

const moduleIcons: Record<string, typeof Shield> = {
  courses: BookOpen, payments: CreditCard, users: Users, support: MessageSquare,
  blog: FileText, certificates: Award, reports: BarChart3, notifications: Bell,
  settings: Settings,
};

const moduleLabels: Record<string, string> = {
  courses: "Cursos", payments: "Pagamentos", users: "Usuários", support: "Suporte",
  blog: "Blog", certificates: "Certificados", reports: "Relatórios", notifications: "Notificações",
  settings: "Configurações",
};

const actions = ["view", "create", "edit", "delete", "publish"];

const actionLabels: Record<string, string> = {
  view: "Visualizar", create: "Criar", edit: "Editar", delete: "Excluir", publish: "Publicar",
};

const sampleRoles: Role[] = [
  {
    id: 1, name: "Administrador", description: "Acesso completo ao sistema", user_count: 3, is_system: true,
    permissions: Object.fromEntries(
      Object.keys(moduleLabels).map((m) => [m, actions]),
    ),
  },
  {
    id: 2, name: "Moderador", description: "Gerenciar cursos e usuários", user_count: 5, is_system: false,
    permissions: {
      courses: ["view", "create", "edit"], payments: ["view"], users: ["view", "edit"],
      support: ["view", "edit"], blog: ["view", "create", "edit"], certificates: ["view"],
      reports: ["view"], notifications: ["view"], settings: [],
    },
  },
  {
    id: 3, name: "Suporte", description: "Apenas suporte e tickets", user_count: 4, is_system: false,
    permissions: {
      courses: ["view"], payments: ["view"], users: ["view"],
      support: ["view", "create", "edit", "delete"], blog: [], certificates: ["view"],
      reports: [], notifications: ["view", "create"], settings: [],
    },
  },
  {
    id: 4, name: "Professor", description: "Gerenciar próprios cursos", user_count: 12, is_system: false,
    permissions: {
      courses: ["view", "create", "edit", "publish"], payments: [], users: [],
      support: ["view"], blog: ["view", "create"], certificates: ["view"],
      reports: [], notifications: ["view"], settings: [],
    },
  },
];

const sampleAssignments: UserAssignment[] = [
  { id: 1, user: { id: 1, full_name: "Admin Principal", email: "admin@bissaucursos.com", avatar: "" }, role: "Administrador" },
  { id: 2, user: { id: 6, full_name: "Moderador Silva", email: "moderador@bissaucursos.com", avatar: "" }, role: "Moderador" },
  { id: 3, user: { id: 7, full_name: "Suporte Costa", email: "suporte@bissaucursos.com", avatar: "" }, role: "Suporte" },
  { id: 4, user: { id: 1, full_name: "Prof. Antônio", email: "antonio@email.com", avatar: "" }, role: "Professor" },
];

export default function Permissions() {
  const [activeTab, setActiveTab] = useState("roles");
  const [roles, setRoles] = useState<Role[]>(sampleRoles);
  const [roleModal, setRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const openCreateRole = () => {
    setEditingRole({
      name: "", description: "", permissions: Object.fromEntries(
        Object.keys(moduleLabels).map((m) => [m, []]),
      ),
    });
    setRoleModal(true);
  };

  const openEditRole = (role: Role) => {
    setEditingRole({ ...role });
    setRoleModal(true);
  };

  const togglePermission = (module: string, action: string) => {
    if (!editingRole) return;
    const perms = { ...editingRole.permissions };
    const current = perms[module] || [];
    perms[module] = current.includes(action)
      ? current.filter((a) => a !== action)
      : [...current, action];
    setEditingRole({ ...editingRole, permissions: perms });
  };

  const saveRole = () => {
    if (!editingRole || !editingRole.name) return;
    if (editingRole.id) {
      setRoles(roles.map((r) => r.id === editingRole.id ? editingRole as Role : r));
    } else {
      setRoles([...roles, { ...editingRole, id: roles.length + 1, user_count: 0, is_system: false } as Role]);
    }
    setRoleModal(false);
    setEditingRole(null);
    toastify.success({ message: editingRole.id ? "Função atualizada" : "Função criada" });
  };

  const deleteRole = () => {
    if (!deleteConfirm) return;
    setRoles(roles.filter((r) => r.id !== deleteConfirm));
    setDeleteConfirm(null);
    toastify.success({ message: "Função removida" });
  };

  return (
    <AdminLayout>
      <Helmet><title>Permissões - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Permissões e Funções"
        subtitle="Gerenciar funções e permissões do sistema"
      />

      <Tabs tabs={[
        { id: "roles", label: "Funções", icon: <Shield className="h-4 w-4" /> },
        { id: "assignments", label: "Atribuições", icon: <UserCheck className="h-4 w-4" /> },
      ]} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-6">
        <TabPanel id="roles" activeTab={activeTab}>
          <div className="mb-4 flex justify-end">
            <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreateRole}>
              Nova Função
            </Button>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {roles.map((role) => (
              <Card key={role.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        role.is_system ? "bg-primary-50 dark:bg-primary-900/20" : "bg-amber-50 dark:bg-amber-900/20",
                      )}>
                        {role.is_system
                          ? <ShieldCheck className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                          : <Shield className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        }
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{role.name}</h3>
                        <p className="text-xs text-gray-500">{role.description}</p>
                        <Badge variant="info" size="sm" className="mt-1">{role.user_count} usuários</Badge>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEditRole(role)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Edit className="h-4 w-4" />
                      </button>
                      {!role.is_system && (
                        <button onClick={() => setDeleteConfirm(role.id)}
                          className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-1">
                    {Object.entries(role.permissions).map(([mod, perms]) => {
                      const Icon = moduleIcons[mod] || Shield;
                      return perms.length > 0 ? (
                        <div key={mod} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                          <Icon className="h-3 w-3" />
                          <span className="font-medium">{moduleLabels[mod]}:</span>
                          <span>{perms.map((a) => actionLabels[a]).join(", ")}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabPanel>

        <TabPanel id="assignments" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Usuário</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Email</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Função</th>
                      <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sampleAssignments.map((a) => (
                      <tr key={a.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Avatar size="sm" name={a.user.full_name} src={a.user.avatar} />
                            <span className="font-medium text-gray-900 dark:text-white">{a.user.full_name}</span>
                          </div>
                        </td>
                        <td className="py-3 text-gray-600 dark:text-gray-400">{a.user.email}</td>
                        <td className="py-3">
                          <Badge variant="primary" size="sm">{a.role}</Badge>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1">
                            <button className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabPanel>
      </div>

      <Modal isOpen={!!editingRole && roleModal} onClose={() => { setRoleModal(false); setEditingRole(null); }}
        title={editingRole?.id ? "Editar Função" : "Nova Função"} size="xl">
        {editingRole && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nome da Função" value={editingRole.name}
                onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })} />
              <Input label="Descrição" value={editingRole.description || ""}
                onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })} />
            </div>
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Permissões</h4>
              <div className="space-y-2">
                {Object.keys(moduleLabels).map((mod) => {
                  const Icon = moduleIcons[mod] || Shield;
                  const perms = editingRole.permissions?.[mod] || [];
                  return (
                    <div key={mod} className="flex items-center gap-3 rounded-xl border border-gray-100 px-4 py-3 dark:border-gray-700">
                      <Icon className="h-4 w-4 text-gray-400 shrink-0" />
                      <span className="w-28 text-sm font-medium text-gray-700 dark:text-gray-300">{moduleLabels[mod]}</span>
                      <div className="flex flex-wrap gap-1">
                        {actions.map((action) => (
                          <button key={action}
                            onClick={() => togglePermission(mod, action)}
                            className={cn(
                              "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                              perms.includes(action)
                                ? "bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400"
                                : "bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600",
                            )}>
                            {actionLabels[action]}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => { setRoleModal(false); setEditingRole(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={saveRole}>Salvar</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Excluir Função" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">Tem certeza que deseja excluir esta função?</p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancelar</Button>
            <Button variant="danger" size="sm" onClick={deleteRole}>Excluir</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
