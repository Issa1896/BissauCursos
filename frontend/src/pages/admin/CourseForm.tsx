import { useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import { Modal } from "@/components/ui/Modal";
import { toastify } from "@/components/ui/Toast";
import { useQuery } from "@tanstack/react-query";
import { slugify, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Save, Send, Plus, X, GripVertical, Trash2, Edit, Video, FileText, HelpCircle,
  ChevronDown, ChevronUp, Image, Globe, Settings, BookOpen, ListChecks,
} from "lucide-react";

interface LessonForm {
  title: string;
  type: string;
  video_url: string;
  content: string;
  duration: number;
  is_free: boolean;
}

interface ModuleForm {
  title: string;
  description: string;
  lessons: LessonForm[];
}

const defaultLesson: LessonForm = { title: "", type: "video", video_url: "", content: "", duration: 0, is_free: false };
const defaultModule: ModuleForm = { title: "", description: "", lessons: [] };

const tabs = [
  { id: "basic", label: "Informações Básicas", icon: <BookOpen className="h-4 w-4" /> },
  { id: "pricing", label: "Preços", icon: <Globe className="h-4 w-4" /> },
  { id: "content", label: "Módulos e Aulas", icon: <ListChecks className="h-4 w-4" /> },
  { id: "seo", label: "SEO", icon: <Settings className="h-4 w-4" /> },
];

const lessonTypeIcons: Record<string, typeof Video> = { video: Video, article: FileText, quiz: HelpCircle };

function LessonFormRow({ lesson, index, onChange, onRemove }: {
  lesson: LessonForm;
  index: number;
  onChange: (idx: number, field: keyof LessonForm, value: string | number | boolean) => void;
  onRemove: (idx: number) => void;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">Aula {index + 1}</span>
          </div>
          <button onClick={() => onRemove(index)} className="rounded-lg p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Título" value={lesson.title} onChange={(e) => onChange(index, "title", e.target.value)} />
          <Select label="Tipo" options={[
            { value: "video", label: "Vídeo" },
            { value: "article", label: "Artigo" },
            { value: "quiz", label: "Quiz" },
            { value: "exercise", label: "Exercício" },
          ]} value={lesson.type} onChange={(v) => onChange(index, "type", v)} />
          {lesson.type === "video" && (
            <Input label="URL do Vídeo" value={lesson.video_url} onChange={(e) => onChange(index, "video_url", e.target.value)} />
          )}
          <Input label="Duração (min)" type="number" value={lesson.duration} onChange={(e) => onChange(index, "duration", Number(e.target.value))} />
          {lesson.type === "article" && (
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Conteúdo</label>
              <textarea value={lesson.content} onChange={(e) => onChange(index, "content", e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={4} />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={lesson.is_free} onChange={(e) => onChange(index, "is_free", e.target.checked)}
              className="rounded border-gray-300" />
            Aula gratuita
          </label>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CourseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  const [activeTab, setActiveTab] = useState("basic");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    subtitle: "",
    description: "",
    short_description: "",
    category: "",
    teacher: "",
    price_monthly: "",
    price_lifetime: "",
    promotional_price: "",
    level: "beginner",
    language: "Português",
    duration_hours: 0,
    thumbnail: "",
    requirements: [""],
    learn_items: [""],
    meta_title: "",
    meta_description: "",
    meta_keywords: "",
  });

  const [modules, setModules] = useState<ModuleForm[]>([]);
  const [moduleModal, setModuleModal] = useState(false);
  const [editingModule, setEditingModule] = useState<{ index: number; data: ModuleForm } | null>(null);

  const handleChange = (field: string, value: string | number) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "title" && !isEditing) updated.slug = slugify(String(value));
      return updated;
    });
  };

  const addRequirement = () => setForm((prev) => ({ ...prev, requirements: [...prev.requirements, ""] }));
  const removeRequirement = (idx: number) => setForm((prev) => ({ ...prev, requirements: prev.requirements.filter((_, i) => i !== idx) }));
  const updateRequirement = (idx: number, value: string) => {
    setForm((prev) => {
      const reqs = [...prev.requirements];
      reqs[idx] = value;
      return { ...prev, requirements: reqs };
    });
  };

  const addLearnItem = () => setForm((prev) => ({ ...prev, learn_items: [...prev.learn_items, ""] }));
  const removeLearnItem = (idx: number) => setForm((prev) => ({ ...prev, learn_items: prev.learn_items.filter((_, i) => i !== idx) }));
  const updateLearnItem = (idx: number, value: string) => {
    setForm((prev) => {
      const items = [...prev.learn_items];
      items[idx] = value;
      return { ...prev, learn_items: items };
    });
  };

  const addModule = () => {
    setEditingModule({ index: modules.length, data: { title: "", description: "", lessons: [] } });
    setModuleModal(true);
  };

  const saveModule = () => {
    if (!editingModule) return;
    if (editingModule.index < modules.length) {
      const updated = [...modules];
      updated[editingModule.index] = editingModule.data;
      setModules(updated);
    } else {
      setModules((prev) => [...prev, editingModule.data]);
    }
    setModuleModal(false);
    setEditingModule(null);
  };

  const editModule = (index: number) => {
    setEditingModule({ index, data: { ...modules[index] } });
    setModuleModal(true);
  };

  const removeModule = (index: number) => {
    setModules((prev) => prev.filter((_, i) => i !== index));
  };

  const moveModule = (index: number, direction: "up" | "down") => {
    const newModules = [...modules];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= newModules.length) return;
    [newModules[index], newModules[target]] = [newModules[target], newModules[index]];
    setModules(newModules);
  };

  const addLesson = (moduleIndex: number) => {
    const updated = [...modules];
    updated[moduleIndex].lessons.push({ ...defaultLesson });
    setModules(updated);
  };

  const updateLesson = (moduleIndex: number, lessonIndex: number, field: keyof LessonForm, value: string | number | boolean) => {
    const updated = [...modules];
    updated[moduleIndex].lessons[lessonIndex] = { ...updated[moduleIndex].lessons[lessonIndex], [field]: value };
    setModules(updated);
  };

  const removeLesson = (moduleIndex: number, lessonIndex: number) => {
    const updated = [...modules];
    updated[moduleIndex].lessons = updated[moduleIndex].lessons.filter((_, i) => i !== lessonIndex);
    setModules(updated);
  };

  const handleSave = async (publish: boolean) => {
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 1000));
      toastify.success({ message: publish ? "Curso publicado com sucesso!" : "Curso salvo como rascunho" });
      navigate("/admin/cursos");
    } catch {
      toastify.error({ message: "Erro ao salvar curso" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <Helmet><title>{isEditing ? "Editar Curso" : "Novo Curso"} - {APP_NAME}</title></Helmet>
      <PageHeader
        title={isEditing ? "Editar Curso" : "Novo Curso"}
        subtitle="Preencha as informações do curso"
        breadcrumbs={[
          { label: "Cursos", href: "/admin/cursos" },
          { label: isEditing ? "Editar" : "Novo" },
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" leftIcon={<Save className="h-4 w-4" />}
              loading={saving} onClick={() => handleSave(false)}>
              Salvar Rascunho
            </Button>
            <Button variant="primary" size="sm" leftIcon={<Send className="h-4 w-4" />}
              loading={saving} onClick={() => handleSave(true)}>
              Publicar
            </Button>
          </div>
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-6">
        <TabPanel id="basic" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Título do Curso" value={form.title} onChange={(e) => handleChange("title", e.target.value)} />
                <Input label="Slug" value={form.slug} onChange={(e) => handleChange("slug", e.target.value)} />
              </div>
              <Input label="Subtítulo" value={form.subtitle} onChange={(e) => handleChange("subtitle", e.target.value)} />
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Descrição</label>
                <textarea value={form.description} onChange={(e) => handleChange("description", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={6} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select label="Categoria" options={[
                  { value: "", label: "Selecione..." },
                  { value: "1", label: "Português" },
                  { value: "2", label: "Crioulo" },
                  { value: "3", label: "Inglês" },
                  { value: "4", label: "Francês" },
                  { value: "5", label: "Espanhol" },
                ]} value={form.category} onChange={(v) => handleChange("category", v)} />
                <Select label="Professor" options={[
                  { value: "", label: "Selecione..." },
                  { value: "1", label: "Prof. Antônio Ferreira" },
                  { value: "2", label: "Profa. Carla Mendes" },
                  { value: "5", label: "Prof. Marcos Paulo" },
                ]} value={form.teacher} onChange={(v) => handleChange("teacher", v)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Select label="Nível" options={[
                  { value: "beginner", label: "Iniciante" },
                  { value: "intermediate", label: "Intermediário" },
                  { value: "advanced", label: "Avançado" },
                  { value: "all", label: "Todos os níveis" },
                ]} value={form.level} onChange={(v) => handleChange("level", v)} />
                <Input label="Idioma" value={form.language} onChange={(e) => handleChange("language", e.target.value)} />
                <Input label="Duração (horas)" type="number" value={form.duration_hours}
                  onChange={(e) => handleChange("duration_hours", Number(e.target.value))} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Thumbnail</label>
                <div className="flex items-center gap-4">
                  <div className="flex h-24 w-40 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-800">
                    <Image className="h-8 w-8 text-gray-400" />
                  </div>
                  <Button variant="outline" size="sm">Upload</Button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Requisitos</label>
                <div className="space-y-2">
                  {form.requirements.map((req, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input value={req} onChange={(e) => updateRequirement(idx, e.target.value)} />
                      {form.requirements.length > 1 && (
                        <button onClick={() => removeRequirement(idx)}
                          className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={addRequirement}>
                    Adicionar requisito
                  </Button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">O que você vai aprender</label>
                <div className="space-y-2">
                  {form.learn_items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input value={item} onChange={(e) => updateLearnItem(idx, e.target.value)} />
                      {form.learn_items.length > 1 && (
                        <button onClick={() => removeLearnItem(idx)}
                          className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={addLearnItem}>
                    Adicionar item
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="pricing" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Input label="Preço Mensal (R$)" type="number" value={form.price_monthly}
                  onChange={(e) => handleChange("price_monthly", e.target.value)} />
                <Input label="Preço Vitalício (R$)" type="number" value={form.price_lifetime}
                  onChange={(e) => handleChange("price_lifetime", e.target.value)} />
                <Input label="Preço Promocional (R$)" type="number" value={form.promotional_price}
                  onChange={(e) => handleChange("promotional_price", e.target.value)} />
              </div>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="content" activeTab={activeTab}>
          <div className="space-y-4">
            {modules.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <BookOpen className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                  <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">Nenhum módulo ainda</h3>
                  <p className="mt-2 text-sm text-gray-500">Adicione módulos e aulas ao curso</p>
                  <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} className="mt-4" onClick={addModule}>
                    Adicionar Módulo
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{modules.length} módulos</h3>
                  <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={addModule}>
                    Adicionar Módulo
                  </Button>
                </div>
                {modules.map((mod, modIdx) => (
                  <Card key={modIdx}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            Módulo {modIdx + 1}: {mod.title || "Sem título"}
                          </span>
                          <Badge variant="info" size="sm">{mod.lessons.length} aulas</Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveModule(modIdx, "up")}
                            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button onClick={() => moveModule(modIdx, "down")}
                            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <ChevronDown className="h-4 w-4" />
                          </button>
                          <button onClick={() => editModule(modIdx)}
                            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button onClick={() => removeModule(modIdx)}
                            className="rounded-lg p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      {mod.description && (
                        <p className="mb-3 text-sm text-gray-500">{mod.description}</p>
                      )}
                      <div className="space-y-2">
                        {mod.lessons.map((lesson, lesIdx) => (
                          <div key={lesIdx} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                            {(() => {
                              const Icon = lessonTypeIcons[lesson.type] || Video;
                              return <Icon className="h-4 w-4 text-gray-400" />;
                            })()}
                            <span className="flex-1 text-sm text-gray-900 dark:text-white">{lesson.title || "Aula sem título"}</span>
                            {lesson.is_free && <Badge variant="success" size="sm">Grátis</Badge>}
                            <button onClick={() => removeLesson(modIdx, lesIdx)}
                              className="rounded-lg p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <Button variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />}
                          onClick={() => addLesson(modIdx)}>
                          Adicionar Aula
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            )}
          </div>

          <Modal isOpen={moduleModal} onClose={() => { setModuleModal(false); setEditingModule(null); }}
            title={editingModule && editingModule.index < modules.length ? "Editar Módulo" : "Novo Módulo"} size="lg">
            {editingModule && (
              <div className="space-y-4">
                <Input label="Título do Módulo" value={editingModule.data.title}
                  onChange={(e) => setEditingModule({ ...editingModule, data: { ...editingModule.data, title: e.target.value } })} />
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Descrição</label>
                  <textarea value={editingModule.data.description}
                    onChange={(e) => setEditingModule({ ...editingModule, data: { ...editingModule.data, description: e.target.value } })}
                    className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={3} />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" size="sm" onClick={() => { setModuleModal(false); setEditingModule(null); }}>Cancelar</Button>
                  <Button variant="primary" size="sm" onClick={saveModule}>Salvar Módulo</Button>
                </div>
              </div>
            )}
          </Modal>
        </TabPanel>

        <TabPanel id="seo" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <Input label="Meta Title" value={form.meta_title} onChange={(e) => handleChange("meta_title", e.target.value)} />
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Meta Description</label>
                <textarea value={form.meta_description} onChange={(e) => handleChange("meta_description", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={3} />
              </div>
              <Input label="Palavras-chave (separadas por vírgula)" value={form.meta_keywords}
                onChange={(e) => handleChange("meta_keywords", e.target.value)} />
            </CardContent>
          </Card>
        </TabPanel>
      </div>
    </AdminLayout>
  );
}
