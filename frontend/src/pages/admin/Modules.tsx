import { useState } from "react";
import { useParams } from "react-router-dom";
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
import { toastify } from "@/components/ui/Toast";
import { APP_NAME } from "@/lib/constants";
import {
  Plus, GripVertical, Trash2, Edit, ChevronDown, ChevronUp, Video, FileText, HelpCircle, BookOpen, X,
} from "lucide-react";

interface Lesson {
  id?: number;
  title: string;
  type: string;
  video_url: string;
  content: string;
  order: number;
  duration: number;
  is_free: boolean;
  is_published: boolean;
}

interface Module {
  id?: number;
  title: string;
  description: string;
  order: number;
  lessons: Lesson[];
}

const demoModules: Module[] = [
  {
    id: 1, title: "Introdução", description: "Conceitos básicos da língua", order: 1,
    lessons: [
      { id: 1, title: "Bem-vindo ao curso", type: "video", video_url: "https://vimeo.com/123", content: "", order: 1, duration: 10, is_free: true, is_published: true },
      { id: 2, title: "O alfabeto", type: "article", video_url: "", content: "Conteúdo do alfabeto...", order: 2, duration: 15, is_free: true, is_published: true },
      { id: 3, title: "Primeiras palavras", type: "video", video_url: "https://vimeo.com/456", content: "", order: 3, duration: 20, is_free: false, is_published: true },
    ],
  },
  {
    id: 2, title: "Gramática Básica", description: "Estruturas fundamentais", order: 2,
    lessons: [
      { id: 4, title: "Pronomes pessoais", type: "video", video_url: "https://vimeo.com/789", content: "", order: 1, duration: 25, is_free: false, is_published: true },
      { id: 5, title: "Verbos no presente", type: "article", video_url: "", content: "Conteúdo dos verbos...", order: 2, duration: 30, is_free: false, is_published: false },
    ],
  },
];

export default function Modules() {
  const { courseId } = useParams();
  const [modules, setModules] = useState<Module[]>(demoModules);
  const [moduleModal, setModuleModal] = useState(false);
  const [lessonModal, setLessonModal] = useState(false);
  const [editingModule, setEditingModule] = useState<{ index: number; data: Module } | null>(null);
  const [editingLesson, setEditingLesson] = useState<{ moduleIndex: number; lessonIndex: number; data: Lesson } | null>(null);

  const addModule = () => {
    setEditingModule({ index: modules.length, data: { title: "", description: "", order: modules.length + 1, lessons: [] } });
    setModuleModal(true);
  };

  const editModule = (index: number) => {
    setEditingModule({ index, data: { ...modules[index] } });
    setModuleModal(true);
  };

  const saveModule = () => {
    if (!editingModule) return;
    if (editingModule.index < modules.length) {
      const updated = [...modules];
      updated[editingModule.index] = editingModule.data;
      setModules(updated);
    } else {
      setModules([...modules, editingModule.data]);
    }
    setModuleModal(false);
    setEditingModule(null);
    toastify.success({ message: "Módulo salvo" });
  };

  const removeModule = (index: number) => {
    setModules((prev) => prev.filter((_, i) => i !== index));
    toastify.success({ message: "Módulo removido" });
  };

  const moveModule = (index: number, dir: "up" | "down") => {
    const updated = [...modules];
    const target = dir === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= updated.length) return;
    [updated[index], updated[target]] = [updated[target], updated[index]];
    setModules(updated);
  };

  const addLesson = (moduleIndex: number) => {
    setEditingLesson({
      moduleIndex,
      lessonIndex: modules[moduleIndex].lessons.length,
      data: { title: "", type: "video", video_url: "", content: "", order: modules[moduleIndex].lessons.length + 1, duration: 0, is_free: false, is_published: true },
    });
    setLessonModal(true);
  };

  const editLesson = (moduleIndex: number, lessonIndex: number) => {
    setEditingLesson({ moduleIndex, lessonIndex, data: { ...modules[moduleIndex].lessons[lessonIndex] } });
    setLessonModal(true);
  };

  const saveLesson = () => {
    if (!editingLesson) return;
    const updated = [...modules];
    if (editingLesson.lessonIndex < updated[editingLesson.moduleIndex].lessons.length) {
      updated[editingLesson.moduleIndex].lessons[editingLesson.lessonIndex] = editingLesson.data;
    } else {
      updated[editingLesson.moduleIndex].lessons.push(editingLesson.data);
    }
    setModules(updated);
    setLessonModal(false);
    setEditingLesson(null);
    toastify.success({ message: "Aula salva" });
  };

  const removeLesson = (moduleIndex: number, lessonIndex: number) => {
    const updated = [...modules];
    updated[moduleIndex].lessons = updated[moduleIndex].lessons.filter((_, i) => i !== lessonIndex);
    setModules(updated);
    toastify.success({ message: "Aula removida" });
  };

  return (
    <AdminLayout>
      <Helmet><title>Gerenciar Módulos - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Gerenciar Módulos e Aulas"
        subtitle="Organize o conteúdo do curso"
        actions={
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={addModule}>
            Novo Módulo
          </Button>
        }
      />

      <div className="space-y-4">
        {modules.map((mod, modIdx) => (
          <Card key={mod.id || modIdx}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      Módulo {mod.order}: {mod.title}
                    </h3>
                    {mod.description && <p className="text-xs text-gray-500">{mod.description}</p>}
                  </div>
                  <Badge variant="info" size="sm">{mod.lessons.length} aulas</Badge>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => moveModule(modIdx, "up")} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button onClick={() => moveModule(modIdx, "down")} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <button onClick={() => editModule(modIdx)} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button onClick={() => removeModule(modIdx)} className="rounded-lg p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {mod.lessons
                  .sort((a, b) => a.order - b.order)
                  .map((lesson, lesIdx) => (
                    <div key={lesson.id || lesIdx}
                      className="flex items-center gap-3 rounded-xl border border-gray-100 px-3 py-2.5 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      {lesson.type === "video" && <Video className="h-4 w-4 text-blue-400" />}
                      {lesson.type === "article" && <FileText className="h-4 w-4 text-emerald-400" />}
                      {lesson.type === "quiz" && <HelpCircle className="h-4 w-4 text-amber-400" />}
                      <span className="flex-1 text-sm text-gray-900 dark:text-white">{lesson.title}</span>
                      <span className="text-xs text-gray-500">{lesson.duration}min</span>
                      {lesson.is_free && <Badge variant="success" size="sm">Grátis</Badge>}
                      {!lesson.is_published && <Badge variant="warning" size="sm">Rascunho</Badge>}
                      <button onClick={() => editLesson(modIdx, lesIdx)}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => removeLesson(modIdx, lesIdx)}
                        className="rounded-lg p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                <Button variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => addLesson(modIdx)}>
                  Adicionar Aula
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {modules.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">Nenhum módulo</h3>
              <p className="mt-2 text-sm text-gray-500">Adicione o primeiro módulo do curso</p>
              <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} className="mt-4" onClick={addModule}>
                Criar Módulo
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <Modal isOpen={moduleModal} onClose={() => { setModuleModal(false); setEditingModule(null); }}
        title={editingModule && editingModule.index < modules.length ? "Editar Módulo" : "Novo Módulo"} size="md">
        {editingModule && (
          <div className="space-y-4">
            <Input label="Título" value={editingModule.data.title}
              onChange={(e) => setEditingModule({ ...editingModule, data: { ...editingModule.data, title: e.target.value } })} />
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Descrição</label>
              <textarea value={editingModule.data.description}
                onChange={(e) => setEditingModule({ ...editingModule, data: { ...editingModule.data, description: e.target.value } })}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={3} />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => { setModuleModal(false); setEditingModule(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={saveModule}>Salvar</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={lessonModal} onClose={() => { setLessonModal(false); setEditingLesson(null); }}
        title={editingLesson && editingLesson.lessonIndex < modules[editingLesson.moduleIndex]?.lessons.length ? "Editar Aula" : "Nova Aula"} size="lg">
        {editingLesson && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Título" value={editingLesson.data.title}
                onChange={(e) => setEditingLesson({ ...editingLesson, data: { ...editingLesson.data, title: e.target.value } })} />
              <Select label="Tipo" options={[
                { value: "video", label: "Vídeo" },
                { value: "article", label: "Artigo" },
                { value: "quiz", label: "Quiz" },
                { value: "exercise", label: "Exercício" },
              ]} value={editingLesson.data.type}
                onChange={(v) => setEditingLesson({ ...editingLesson, data: { ...editingLesson.data, type: v } })} />
            </div>
            {editingLesson.data.type === "video" && (
              <Input label="URL do Vídeo" value={editingLesson.data.video_url}
                onChange={(e) => setEditingLesson({ ...editingLesson, data: { ...editingLesson.data, video_url: e.target.value } })} />
            )}
            {editingLesson.data.type === "article" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Conteúdo</label>
                <textarea value={editingLesson.data.content}
                  onChange={(e) => setEditingLesson({ ...editingLesson, data: { ...editingLesson.data, content: e.target.value } })}
                  className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={6} />
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              <Input label="Duração (min)" type="number" value={editingLesson.data.duration}
                onChange={(e) => setEditingLesson({ ...editingLesson, data: { ...editingLesson.data, duration: Number(e.target.value) } })} />
              <Input label="Ordem" type="number" value={editingLesson.data.order}
                onChange={(e) => setEditingLesson({ ...editingLesson, data: { ...editingLesson.data, order: Number(e.target.value) } })} />
              <label className="flex items-center gap-2 pt-6 text-sm text-gray-700 dark:text-gray-300">
                <input type="checkbox" checked={editingLesson.data.is_free}
                  onChange={(e) => setEditingLesson({ ...editingLesson, data: { ...editingLesson.data, is_free: e.target.checked } })}
                  className="rounded border-gray-300" />
                Aula gratuita
              </label>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => { setLessonModal(false); setEditingLesson(null); }}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={saveLesson}>Salvar Aula</Button>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
