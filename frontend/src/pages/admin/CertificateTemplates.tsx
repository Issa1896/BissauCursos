import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { toastify } from "@/components/ui/Toast";
import { APP_NAME } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";
import {
  Plus, Edit, Star, Trash2, Palette, Image, Type, Layout, Eye, CheckCircle,
} from "lucide-react";

interface Template {
  id: number;
  name: string;
  is_default: boolean;
  bg_color: string;
  text_color: string;
  accent_color: string;
  font_family: string;
  logo_url: string;
  background_url: string;
  layout: "classic" | "modern" | "elegant";
  created_at: string;
}

const sampleTemplates: Template[] = [
  { id: 1, name: "Padrão Clássico", is_default: true, bg_color: "#ffffff", text_color: "#1e293b", accent_color: "#6366f1", font_family: "Inter", logo_url: "", background_url: "", layout: "classic", created_at: "2026-01-01" },
  { id: 2, name: "Moderno Escuro", is_default: false, bg_color: "#0f172a", text_color: "#f8fafc", accent_color: "#f59e0b", font_family: "Inter", logo_url: "", background_url: "", layout: "modern", created_at: "2026-02-15" },
  { id: 3, name: "Elegante Dourado", is_default: false, bg_color: "#faf5ff", text_color: "#1e293b", accent_color: "#d97706", font_family: "Playfair Display", logo_url: "", background_url: "", layout: "elegant", created_at: "2026-03-20" },
];

const fontOptions = [
  { value: "Inter", label: "Inter" },
  { value: "Playfair Display", label: "Playfair Display" },
  { value: "Roboto", label: "Roboto" },
  { value: "Merriweather", label: "Merriweather" },
  { value: "Poppins", label: "Poppins" },
];

const layoutOptions = [
  { value: "classic", label: "Clássico" },
  { value: "modern", label: "Moderno" },
  { value: "elegant", label: "Elegante" },
];

function TemplatePreview({ template }: { template: Template }) {
  return (
    <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 dark:border-gray-600 dark:bg-gray-800/50">
      <div
        className="flex aspect-[1.414/1] w-full max-w-sm flex-col items-center justify-center rounded-xl p-8 shadow-lg"
        style={{ backgroundColor: template.bg_color, color: template.text_color, fontFamily: template.font_family }}
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: template.accent_color + "20" }}>
          <Award className="h-8 w-8" style={{ color: template.accent_color }} />
        </div>
        <h3 className="text-center text-xl font-bold" style={{ color: template.accent_color }}>Certificado</h3>
        <div className="my-3 h-0.5 w-24 rounded-full" style={{ backgroundColor: template.accent_color }} />
        <p className="text-center text-xs opacity-75">Nome do Estudante</p>
        <p className="mt-1 text-center text-sm font-semibold">Maria Silva</p>
        <p className="mt-4 text-[10px] text-center opacity-60">Concluiu o curso com êxito</p>
        <p className="text-[10px] opacity-60">Português Básico</p>
        <p className="mt-4 text-[9px] opacity-40">Código: BC-2026-0001</p>
      </div>
    </div>
  );
}

export default function CertificateTemplates() {
  const [templates, setTemplates] = useState<Template[]>(sampleTemplates);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openEdit = (template: Template) => {
    setEditingTemplate({ ...template });
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditingTemplate({
      id: templates.length + 1, name: "", is_default: false, bg_color: "#ffffff", text_color: "#1e293b",
      accent_color: "#6366f1", font_family: "Inter", logo_url: "", background_url: "", layout: "classic", created_at: new Date().toISOString(),
    });
    setModalOpen(true);
  };

  const saveTemplate = () => {
    if (!editingTemplate) return;
    if (editingTemplate.id && templates.some((t) => t.id === editingTemplate.id)) {
      setTemplates(templates.map((t) => t.id === editingTemplate.id ? editingTemplate : t));
    } else {
      setTemplates([...templates, editingTemplate]);
    }
    setModalOpen(false);
    setEditingTemplate(null);
    toastify.success({ message: "Modelo salvo" });
  };

  const setDefault = (id: number) => {
    setTemplates(templates.map((t) => ({ ...t, is_default: t.id === id })));
    toastify.success({ message: "Modelo definido como padrão" });
  };

  const deleteTemplate = (id: number) => {
    setTemplates(templates.filter((t) => t.id !== id));
    toastify.success({ message: "Modelo removido" });
  };

  return (
    <AdminLayout>
      <Helmet><title>Modelos de Certificado - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Modelos de Certificado"
        subtitle="Personalize a aparência dos certificados"
        breadcrumbs={[
          { label: "Certificados", href: "/admin/certificados" },
          { label: "Modelos" },
        ]}
        actions={
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Novo Modelo
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {templates.length === 0 ? (
          <div className="lg:col-span-3">
            <EmptyState title="Nenhum modelo" description="Crie seu primeiro modelo de certificado" action={{ label: "Criar Modelo", onClick: openCreate }} />
          </div>
        ) : (
          templates.map((template) => (
            <Card key={template.id} className={cn(template.is_default && "ring-2 ring-primary-500")}>
              <CardContent className="p-4">
                <TemplatePreview template={template} />
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{template.name}</h3>
                    {template.is_default && <Badge variant="primary" size="sm">Padrão</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Layout: {template.layout}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex -space-x-1">
                      <div className="h-5 w-5 rounded-full border-2 border-white" style={{ backgroundColor: template.bg_color }} />
                      <div className="h-5 w-5 rounded-full border-2 border-white" style={{ backgroundColor: template.accent_color }} />
                      <div className="h-5 w-5 rounded-full border-2 border-white" style={{ backgroundColor: template.text_color }} />
                    </div>
                    <span className="text-xs text-gray-500">{template.font_family}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-1">
                    <button onClick={() => openEdit(template)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                      <Edit className="h-4 w-4" />
                    </button>
                    {!template.is_default && (
                      <>
                        <button onClick={() => setDefault(template.id)}
                          className="rounded-lg p-1.5 text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                          <Star className="h-4 w-4" />
                        </button>
                        <button onClick={() => deleteTemplate(template.id)}
                          className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editingTemplate?.id && templates.some((t) => t.id === editingTemplate?.id) ? "Editar Modelo" : "Novo Modelo"} size="lg">
        {editingTemplate && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nome do Modelo" value={editingTemplate.name}
                onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })} />
              <Select label="Layout" options={layoutOptions} value={editingTemplate.layout}
                onChange={(v) => setEditingTemplate({ ...editingTemplate, layout: v as "classic" | "modern" | "elegant" })} />
            </div>
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Cores</h4>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-gray-500">Fundo</label>
                  <input type="color" value={editingTemplate.bg_color}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, bg_color: e.target.value })}
                    className="h-10 w-full cursor-pointer rounded-lg border border-gray-200 dark:border-gray-700" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-500">Texto</label>
                  <input type="color" value={editingTemplate.text_color}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, text_color: e.target.value })}
                    className="h-10 w-full cursor-pointer rounded-lg border border-gray-200 dark:border-gray-700" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-500">Destaque</label>
                  <input type="color" value={editingTemplate.accent_color}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, accent_color: e.target.value })}
                    className="h-10 w-full cursor-pointer rounded-lg border border-gray-200 dark:border-gray-700" />
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Fonte" options={fontOptions} value={editingTemplate.font_family}
                onChange={(v) => setEditingTemplate({ ...editingTemplate, font_family: v })} />
            </div>
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Imagens</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-gray-500">Logo</label>
                  <div className="flex h-20 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-800">
                    <Image className="h-6 w-6 text-gray-400" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-500">Background</label>
                  <div className="flex h-20 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-800">
                    <Image className="h-6 w-6 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={saveTemplate}>Salvar Modelo</Button>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
