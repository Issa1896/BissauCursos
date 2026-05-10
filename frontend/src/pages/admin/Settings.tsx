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
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { toastify } from "@/components/ui/Toast";
import { APP_NAME } from "@/lib/constants";
import {
  Globe, CreditCard, Mail, Trophy, Award, Shield, Wifi, Settings as SettingsIcon,
  Save, Eye, EyeOff, Image,
} from "lucide-react";

const sections = [
  { id: "general", label: "Geral", icon: <Globe className="h-4 w-4" /> },
  { id: "payment", label: "Pagamentos", icon: <CreditCard className="h-4 w-4" /> },
  { id: "email", label: "Email", icon: <Mail className="h-4 w-4" /> },
  { id: "gamification", label: "Gamificação", icon: <Trophy className="h-4 w-4" /> },
  { id: "certificate", label: "Certificados", icon: <Award className="h-4 w-4" /> },
  { id: "security", label: "Segurança", icon: <Shield className="h-4 w-4" /> },
  { id: "integrations", label: "Integrações", icon: <Wifi className="h-4 w-4" /> },
];

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("general");
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  const toggleKey = (key: string) => setShowKeys((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleSave = () => {
    toastify.success({ message: "Configurações salvas" });
  };

  const renderSensitiveField = (label: string, id: string, value: string) => (
    <div className="relative">
      <Input label={label} type={showKeys[id] ? "text" : "password"} value={value} readOnly />
      <button onClick={() => toggleKey(id)}
        className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600">
        {showKeys[id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );

  return (
    <AdminLayout>
      <Helmet><title>Configurações - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Configurações"
        subtitle="Gerencie as configurações do sistema"
        actions={
          <Button variant="primary" size="sm" leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
            Salvar Alterações
          </Button>
        }
      />

      <Tabs tabs={sections} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-6">
        <TabPanel id="general" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <Input label="Nome do Site" defaultValue={APP_NAME} />
              <Input label="Descrição" defaultValue="Plataforma de cursos online" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Logo</label>
                  <div className="flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-800">
                    <Image className="h-8 w-8 text-gray-400" />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Favicon</label>
                  <div className="flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-800">
                    <Image className="h-8 w-8 text-gray-400" />
                  </div>
                </div>
              </div>
              <Input label="Email de Contato" type="email" defaultValue="contato@bissaucursos.com" />
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="payment" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Gateways de Pagamento</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {renderSensitiveField("Stripe Secret Key", "stripe", "sk_live_xxxxxxxxxxxxx")}
                <Input label="Stripe Publishable Key" defaultValue="pk_live_xxxxxxxxxxxxx" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {renderSensitiveField("PayPal Client ID", "paypal", "xxxxxxxxxxxxx")}
                {renderSensitiveField("PayPal Secret", "paypal_secret", "xxxxxxxxxxxxx")}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {renderSensitiveField("MercadoPago Access Token", "mercadopago", "xxxxxxxxxxxxx")}
                <Input label="MercadoPago Public Key" defaultValue="xxxxxxxxxxxxx" />
              </div>
              <Select label="Moeda Padrão" options={[
                { value: "BRL", label: "BRL (R$)" },
                { value: "USD", label: "USD ($)" },
                { value: "EUR", label: "EUR (€)" },
              ]} defaultValue="BRL" />
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="email" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Configurações SMTP</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="SMTP Host" defaultValue="smtp.sendgrid.net" />
                <Input label="SMTP Port" type="number" defaultValue="587" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="SMTP Username" defaultValue="apikey" />
                {renderSensitiveField("SMTP Password", "smtp", "xxxxxxxxxxxxx")}
              </div>
              <Input label="Email Remetente" type="email" defaultValue="noreply@bissaucursos.com" />
              <h3 className="mt-6 font-semibold text-gray-900 dark:text-white">Modelos de Email</h3>
              <div className="space-y-2">
                {["Boas-vindas", "Confirmação de email", "Recuperação de senha", "Certificado emitido", "Notificação de pagamento"].map((tmpl) => (
                  <div key={tmpl} className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 dark:border-gray-700">
                    <span className="text-sm text-gray-900 dark:text-white">{tmpl}</span>
                    <Button variant="ghost" size="sm">Editar</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="gamification" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Valores de XP</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="XP por aula concluída" type="number" defaultValue="10" />
                <Input label="XP por curso concluído" type="number" defaultValue="50" />
                <Input label="XP por sequência de login" type="number" defaultValue="5" />
                <Input label="XP por quiz aprovado" type="number" defaultValue="20" />
                <Input label="XP por conquista" type="number" defaultValue="30" />
                <Input label="XP por avaliação" type="number" defaultValue="15" />
              </div>
              <h3 className="mt-6 font-semibold text-gray-900 dark:text-white">Níveis</h3>
              <div className="space-y-2">
                {[
                  { level: 1, title: "Iniciante", xp: 0 },
                  { level: 2, title: "Aprendiz", xp: 100 },
                  { level: 3, title: "Estudante", xp: 250 },
                  { level: 5, title: "Dedicado", xp: 500 },
                  { level: 10, title: "Mestre", xp: 2000 },
                ].map((lvl) => (
                  <div key={lvl.level} className="grid grid-cols-3 gap-3">
                    <Input label={`Nível ${lvl.level}`} value={lvl.title} />
                    <Input label="XP Mínimo" type="number" value={lvl.xp} className="col-span-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="certificate" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Configurações de Certificado</h3>
              <Select label="Modelo Padrão" options={[
                { value: "1", label: "Padrão Clássico" },
                { value: "2", label: "Moderno Escuro" },
                { value: "3", label: "Elegante Dourado" },
              ]} defaultValue="1" />
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" defaultChecked className="rounded border-gray-300" />
                  Verificação pública de certificados
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" defaultChecked className="rounded border-gray-300" />
                  Gerar certificado automaticamente ao concluir
                </label>
              </div>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="security" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Política de Senha</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input label="Tamanho mínimo" type="number" defaultValue="8" />
                <Input label="Requer maiúsculas" type="number" defaultValue="1" />
                <Input label="Requer números" type="number" defaultValue="1" />
              </div>
              <h3 className="mt-6 font-semibold text-gray-900 dark:text-white">Rate Limiting</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input label="Tentativas de login" type="number" defaultValue="5" />
                <Input label="Bloqueio (minutos)" type="number" defaultValue="15" />
                <Input label="Timeout entre tentativas (s)" type="number" defaultValue="2" />
              </div>
              <h3 className="mt-6 font-semibold text-gray-900 dark:text-white">Manutenção</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" className="rounded border-gray-300" />
                  Modo de manutenção
                </label>
              </div>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="integrations" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-6">
              <h3 className="font-semibold text-gray-900 dark:text-white">Integrações</h3>
              <div className="space-y-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Vimeo</h4>
                  <Input label="Access Token" type="password" defaultValue="" />
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Cloudinary</h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Cloud Name" defaultValue="" />
                    <Input label="API Key" defaultValue="" />
                    {renderSensitiveField("API Secret", "cloudinary", "")}
                  </div>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">WhatsApp</h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Número" defaultValue="" />
                    {renderSensitiveField("API Token", "whatsapp", "")}
                  </div>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">SMS</h4>
                  <Input label="API Key" defaultValue="" />
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Google Analytics</h4>
                  <Input label="Measurement ID" defaultValue="G-XXXXXXXXXX" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabPanel>
      </div>
    </AdminLayout>
  );
}
