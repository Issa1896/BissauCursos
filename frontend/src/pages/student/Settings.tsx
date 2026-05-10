import { useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/hooks/useAuth";
import useUIStore from "@/store/uiStore";
import { cn } from "@/lib/utils";
import { APP_NAME, PAYMENT_METHODS } from "@/lib/constants";
import {
  User,
  Bell,
  Shield,
  CreditCard,
  Link2,
  Globe,
  Moon,
  Sun,
  Palette,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  LogOut,
} from "lucide-react";

type SettingsTab = "profile" | "notifications" | "security" | "payments" | "connected" | "language" | "theme";

const tabs: { id: SettingsTab; label: string; icon: typeof User }[] = [
  { id: "profile", label: "Perfil", icon: User },
  { id: "notifications", label: "Notificações", icon: Bell },
  { id: "security", label: "Segurança", icon: Shield },
  { id: "payments", label: "Pagamentos", icon: CreditCard },
  { id: "connected", label: "Contas Conectadas", icon: Link2 },
  { id: "language", label: "Idioma", icon: Globe },
  { id: "theme", label: "Aparência", icon: Palette },
];

const languages = [
  { code: "pt-BR", label: "Português (Brasil)", flag: "🇧🇷" },
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
];

export default function Settings() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useUIStore();
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [saving, setSaving] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [language, setLanguage] = useState("pt-BR");
  const [showPassword, setShowPassword] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ current: "", newPassword: "", confirm: "" });

  const [notifications, setNotifications] = useState({
    email_updates: true,
    email_promotions: false,
    push_lessons: true,
    push_streak: true,
  });

  const [savedCards] = useState([
    { id: 1, brand: "Visa", last4: "4242", exp: "12/27", isDefault: true },
    { id: 2, brand: "Mastercard", last4: "8888", exp: "08/26", isDefault: false },
  ]);

  const connectedAccounts = [
    { name: "Google", connected: true, email: user?.email || "" },
    { name: "Facebook", connected: false },
    { name: "Apple", connected: false },
  ];

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
  };

  const inputClasses = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

  const TabContent = ({ children }: { children: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {children}
    </motion.div>
  );

  return (
    <StudentLayout>
      <Helmet>
        <title>Configurações - {APP_NAME}</title>
      </Helmet>

      <PageHeader title="Configurações" subtitle="Personalize sua experiência" />

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar Tabs */}
        <div className="lg:w-64 shrink-0">
          <nav className="space-y-1 rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-900">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    activeTab === tab.id
                      ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400"
                      : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
            <hr className="my-2 border-gray-200 dark:border-gray-700" />
            <button
              onClick={() => setShowLogoutModal(true)}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6">
          {activeTab === "profile" && (
            <TabContent>
              <Card>
                <CardContent className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Informações da Conta</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                      <input type="text" defaultValue={user?.full_name} className={inputClasses} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                      <input type="email" defaultValue={user?.email} className={inputClasses} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Telefone</label>
                      <input type="tel" defaultValue={user?.phone} className={inputClasses} placeholder="+55 (11) 99999-9999" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Bio</label>
                      <textarea className={`${inputClasses} min-h-[80px] resize-none`} placeholder="Conte um pouco sobre você..." />
                    </div>
                  </div>
                  <Button variant="primary" size="md" loading={saving} leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
                    Salvar
                  </Button>
                </CardContent>
              </Card>
            </TabContent>
          )}

          {activeTab === "notifications" && (
            <TabContent>
              <Card>
                <CardContent className="space-y-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Preferências de Notificação</h3>
                  <div className="space-y-3">
                    {[
                      { key: "email_updates", label: "Atualizações de cursos (Email)" },
                      { key: "email_promotions", label: "Promoções (Email)" },
                      { key: "push_lessons", label: "Lembretes de aula (Push)" },
                      { key: "push_streak", label: "Sequência de estudos (Push)" },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                        <p className="text-sm text-gray-900 dark:text-white">{item.label}</p>
                        <label className="relative inline-flex cursor-pointer items-center">
                          <input
                            type="checkbox"
                            checked={notifications[item.key as keyof typeof notifications]}
                            onChange={() => setNotifications({ ...notifications, [item.key as keyof typeof notifications]: !notifications[item.key as keyof typeof notifications] })}
                            className="peer sr-only"
                          />
                          <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-primary-600 peer-checked:after:translate-x-full dark:bg-gray-700" />
                        </label>
                      </label>
                    ))}
                  </div>
                  <Button variant="primary" size="md" loading={saving} leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
                    Salvar preferências
                  </Button>
                </CardContent>
              </Card>
            </TabContent>
          )}

          {activeTab === "security" && (
            <TabContent>
              <Card>
                <CardContent className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Alterar Senha</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Senha atual</label>
                      <div className="relative">
                        <input type={showPassword ? "text" : "password"} value={passwordForm.current} onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })} className={inputClasses} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nova senha</label>
                      <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className={inputClasses} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Confirmar nova senha</label>
                      <input type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} className={inputClasses} />
                    </div>
                  </div>
                  <Button variant="primary" size="md" leftIcon={<Shield className="h-4 w-4" />}>
                    Atualizar senha
                  </Button>
                </CardContent>
              </Card>

              <Card className="mt-4">
                <CardContent className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Autenticação de Dois Fatores</h3>
                  <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                      <Shield className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">Proteção 2FA</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Adicione uma camada extra de segurança</p>
                      </div>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-primary-600 peer-checked:after:translate-x-full dark:bg-gray-700" />
                    </label>
                  </div>
                </CardContent>
              </Card>
            </TabContent>
          )}

          {activeTab === "payments" && (
            <TabContent>
              <Card>
                <CardContent className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Métodos de Pagamento</h3>
                  {savedCards.map((card) => (
                    <div key={card.id} className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {card.brand} •••• {card.last4}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Expira em {card.exp}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {card.isDefault && <Badge variant="primary" size="sm">Principal</Badge>}
                        <button className="text-xs text-red-500 hover:underline">Remover</button>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" size="md" leftIcon={<CreditCard className="h-4 w-4" />}>
                    Adicionar cartão
                  </Button>
                </CardContent>
              </Card>
            </TabContent>
          )}

          {activeTab === "connected" && (
            <TabContent>
              <Card>
                <CardContent className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Contas Conectadas</h3>
                  {connectedAccounts.map((acc) => (
                    <div key={acc.name} className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800">
                          <span className="text-sm font-bold text-gray-600 dark:text-gray-400">{acc.name[0]}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{acc.name}</p>
                          {acc.connected && <p className="text-xs text-gray-500 dark:text-gray-400">{acc.email}</p>}
                        </div>
                      </div>
                      <Button variant={acc.connected ? "ghost" : "primary"} size="sm">
                        {acc.connected ? "Desconectar" : "Conectar"}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabContent>
          )}

          {activeTab === "language" && (
            <TabContent>
              <Card>
                <CardContent className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Idioma da Plataforma</h3>
                  <div className="space-y-2">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setLanguage(lang.code)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                          language === lang.code
                            ? "border-primary-500 bg-primary-50 dark:bg-primary-950/20"
                            : "border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800",
                        )}
                      >
                        <span className="text-xl">{lang.flag}</span>
                        <span className="flex-1 text-sm font-medium text-gray-900 dark:text-white">{lang.label}</span>
                        {language === lang.code && <CheckCircle2 className="h-5 w-5 text-primary-600 dark:text-primary-400" />}
                      </button>
                    ))}
                  </div>
                  <Button variant="primary" size="md" loading={saving} leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
                    Salvar idioma
                  </Button>
                </CardContent>
              </Card>
            </TabContent>
          )}

          {activeTab === "theme" && (
            <TabContent>
              <Card>
                <CardContent className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Aparência</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setTheme("light")}
                      className={cn(
                        "flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all",
                        theme === "light"
                          ? "border-primary-500 bg-primary-50 dark:bg-primary-950/20"
                          : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600",
                      )}
                    >
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-amber-100">
                        <Sun className="h-8 w-8 text-amber-600" />
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-gray-900 dark:text-white">Claro</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Tema claro padrão</p>
                      </div>
                      {theme === "light" && <CheckCircle2 className="h-5 w-5 text-primary-600" />}
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={cn(
                        "flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all",
                        theme === "dark"
                          ? "border-primary-500 bg-primary-50 dark:bg-primary-950/20"
                          : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600",
                      )}
                    >
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-indigo-900">
                        <Moon className="h-8 w-8 text-indigo-200" />
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-gray-900 dark:text-white">Escuro</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Tema escuro suave</p>
                      </div>
                      {theme === "dark" && <CheckCircle2 className="h-5 w-5 text-primary-600" />}
                    </button>
                  </div>

                  <div className="mt-4">
                    <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Cor primária</p>
                    <div className="flex gap-3">
                      {["#7C3AED", "#2563EB", "#059669", "#D97706", "#DC2626"].map((color) => (
                        <button
                          key={color}
                          className="h-8 w-8 rounded-full ring-2 ring-offset-2 ring-offset-white dark:ring-offset-gray-900 transition-all hover:scale-110"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabContent>
          )}
        </div>
      </div>

      {/* Logout Modal */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Sair da conta"
        size="sm"
        footer={
          <div className="flex w-full gap-3">
            <Button variant="ghost" size="md" className="flex-1" onClick={() => setShowLogoutModal(false)}>
              Cancelar
            </Button>
            <Button variant="danger" size="md" className="flex-1" onClick={logout}>
              Sair
            </Button>
          </div>
        }
      >
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Tem certeza que deseja sair da sua conta? Você precisará fazer login novamente para acessar seus cursos.
        </p>
      </Modal>
    </StudentLayout>
  );
}
