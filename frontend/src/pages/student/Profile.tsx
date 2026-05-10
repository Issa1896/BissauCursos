import { useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/hooks/useAuth";
import { APP_NAME } from "@/lib/constants";
import {
  Camera,
  Lock,
  ShieldCheck,
  Trash2,
  Save,
  AlertTriangle,
  Eye,
  EyeOff,
} from "lucide-react";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "notifications">("profile");
  const [saving, setSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [form, setForm] = useState({
    name: user?.full_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
    dateOfBirth: "",
    country: "",
    city: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [notifications, setNotifications] = useState({
    email_course_updates: true,
    email_promotions: false,
    email_new_lessons: true,
    push_completion: true,
    push_streak: true,
    push_achievements: true,
    sms_reminders: false,
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1500));
    updateUser({ full_name: form.name, phone: form.phone, bio: form.bio });
    setSaving(false);
  };

  const inputClasses = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

  return (
    <StudentLayout>
      <Helmet>
        <title>Meu Perfil - {APP_NAME}</title>
      </Helmet>

      <PageHeader title="Meu Perfil" subtitle="Gerencie suas informações pessoais" />

      {/* Tab Switcher */}
      <div className="mb-6 flex gap-2 border-b border-gray-200 dark:border-gray-700">
        {(["profile", "security", "notifications"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? "border-primary-500 text-primary-600 dark:text-primary-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            {tab === "profile" ? "Perfil" : tab === "security" ? "Segurança" : "Notificações"}
          </button>
        ))}
      </div>

      {activeTab === "profile" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 lg:grid-cols-3"
        >
          {/* Avatar Card */}
          <Card>
            <CardContent>
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <Avatar size="xl" name={user?.full_name} src={user?.avatar} />
                  <button className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg hover:bg-primary-700 transition-colors">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">{user?.full_name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                <Badge variant="primary" size="sm" className="mt-2">
                  Nível {user?.level || 1}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Edit Form */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Informações Pessoais</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Nome completo
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Telefone
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className={inputClasses}
                      placeholder="+55 (11) 99999-9999"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Data de Nascimento
                    </label>
                    <input
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      País
                    </label>
                    <input
                      type="text"
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      className={inputClasses}
                      placeholder="Brasil"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className={inputClasses}
                      placeholder="São Paulo"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Bio
                  </label>
                  <textarea
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className={`${inputClasses} min-h-[100px] resize-none`}
                    placeholder="Conte um pouco sobre você..."
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between">
              <Button
                variant="danger"
                size="md"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setShowDeleteModal(true)}
              >
                Excluir conta
              </Button>
              <Button
                variant="primary"
                size="lg"
                loading={saving}
                leftIcon={<Save className="h-4 w-4" />}
                onClick={handleSave}
              >
                {saving ? "Salvando..." : "Salvar alterações"}
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === "security" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 lg:grid-cols-2"
        >
          <Card>
            <CardContent className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Alterar Senha</h3>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Senha atual</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordForm.current}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                    className={inputClasses}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nova senha</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className={inputClasses}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Confirmar nova senha</label>
                <input type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} className={inputClasses} />
              </div>
              <Button variant="primary" size="md" leftIcon={<Lock className="h-4 w-4" />}>
                Atualizar senha
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Autenticação de Dois Fatores (2FA)</h3>
              <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Proteção adicional</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Adicione uma camada extra de segurança</p>
                  </div>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input type="checkbox" className="peer sr-only" />
                  <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-primary-600 peer-checked:after:translate-x-full dark:bg-gray-700" />
                </label>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Ao ativar o 2FA, você precisará inserir um código adicional enviado ao seu celular ao fazer login.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {activeTab === "notifications" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardContent className="space-y-6">
              <h3 className="font-semibold text-gray-900 dark:text-white">Preferências de Notificação</h3>

              <div>
                <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Email</p>
                <div className="space-y-3">
                  {[
                    { key: "email_course_updates", label: "Atualizações de cursos" },
                    { key: "email_promotions", label: "Promoções e ofertas" },
                    { key: "email_new_lessons", label: "Novas aulas disponíveis" },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                      <div>
                        <p className="text-sm text-gray-900 dark:text-white">{item.label}</p>
                      </div>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                          className="peer sr-only"
                        />
                        <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-primary-600 peer-checked:after:translate-x-full dark:bg-gray-700" />
                      </label>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Push (Navegador)</p>
                <div className="space-y-3">
                  {[
                    { key: "push_completion", label: "Conclusão de aulas" },
                    { key: "push_streak", label: "Lembretes de sequência" },
                    { key: "push_achievements", label: "Novas conquistas" },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                      <p className="text-sm text-gray-900 dark:text-white">{item.label}</p>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                          className="peer sr-only"
                        />
                        <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-primary-600 peer-checked:after:translate-x-full dark:bg-gray-700" />
                      </label>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">SMS</p>
                <label className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                  <div>
                    <p className="text-sm text-gray-900 dark:text-white">Lembretes por SMS</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Receba lembretes de estudo via SMS</p>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={notifications.sms_reminders}
                      onChange={() => setNotifications({ ...notifications, sms_reminders: !notifications.sms_reminders })}
                      className="peer sr-only"
                    />
                    <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-primary-600 peer-checked:after:translate-x-full dark:bg-gray-700" />
                  </label>
                </label>
              </div>

              <Button variant="primary" size="md" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                Salvar preferências
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Delete Account Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Excluir conta"
        size="sm"
        footer={
          <div className="flex w-full gap-3">
            <Button variant="ghost" size="md" className="flex-1" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </Button>
            <Button variant="danger" size="md" className="flex-1" leftIcon={<Trash2 className="h-4 w-4" />}>
              Excluir permanentemente
            </Button>
          </div>
        }
      >
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
            <AlertTriangle className="h-7 w-7 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
            Tem certeza?
          </h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Esta ação é irreversível. Todos os seus dados, progresso e certificados serão perdidos permanentemente.
          </p>
          <div className="mt-4 rounded-xl bg-red-50 p-3 dark:bg-red-900/10">
            <p className="text-xs text-red-600 dark:text-red-400">
              Digite <strong>EXCLUIR</strong> para confirmar
            </p>
            <input
              type="text"
              placeholder="EXCLUIR"
              className="mt-2 w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-center text-sm dark:border-red-800 dark:bg-gray-800"
            />
          </div>
        </div>
      </Modal>
    </StudentLayout>
  );
}
