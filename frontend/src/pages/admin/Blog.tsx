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
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { formatDate, slugify, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search, Plus, Eye, Edit, Trash2, Star, FileText, Tag, Settings, Image, AlertCircle,
} from "lucide-react";

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  author: { id: number; full_name: string; avatar: string };
  category: { id: number; name: string };
  status: "published" | "draft";
  views: number;
  is_featured: boolean;
  published_at: string;
  created_at: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  post_count: number;
}

const samplePosts: BlogPost[] = [
  { id: 1, title: "Como aprender crioulo guineense rápido", slug: "como-aprender-crioulo", author: { id: 1, full_name: "Admin", avatar: "" }, category: { id: 1, name: "Dicas" }, status: "published", views: 1234, is_featured: true, published_at: "2026-05-01", created_at: "2026-04-28" },
  { id: 2, title: "Benefícios do aprendizado de idiomas", slug: "beneficios-aprendizado", author: { id: 1, full_name: "Admin", avatar: "" }, category: { id: 2, name: "Educação" }, status: "published", views: 856, is_featured: false, published_at: "2026-04-25", created_at: "2026-04-22" },
  { id: 3, title: "Guia completo de pronúncia", slug: "guia-pronuncia", author: { id: 1, full_name: "Admin", avatar: "" }, category: { id: 1, name: "Dicas" }, status: "draft", views: 0, is_featured: false, published_at: "", created_at: "2026-05-05" },
  { id: 4, title: "Cultura da Guiné-Bissau", slug: "cultura-guine-bissau", author: { id: 2, full_name: "Prof. Antônio", avatar: "" }, category: { id: 3, name: "Cultura" }, status: "published", views: 2100, is_featured: true, published_at: "2026-04-15", created_at: "2026-04-10" },
  { id: 5, title: "Diferenças entre português e crioulo", slug: "diferencas-portugues-crioulo", author: { id: 1, full_name: "Admin", avatar: "" }, category: { id: 4, name: "Comparativos" }, status: "draft", views: 0, is_featured: false, published_at: "", created_at: "2026-05-07" },
];

const sampleCategories: Category[] = [
  { id: 1, name: "Dicas", slug: "dicas", post_count: 12 },
  { id: 2, name: "Educação", slug: "educacao", post_count: 8 },
  { id: 3, name: "Cultura", slug: "cultura", post_count: 6 },
  { id: 4, name: "Comparativos", slug: "comparativos", post_count: 4 },
];

export default function AdminBlog() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("posts");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<BlogPost> | null>(null);
  const [categoryModal, setCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const [form, setForm] = useState({
    title: "", slug: "", content: "", category: "", meta_title: "", meta_description: "",
  });

  const filtered = samplePosts.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    if (statusFilter === "all") return matchesSearch;
    return matchesSearch && p.status === statusFilter;
  });

  const openEditor = (post?: BlogPost) => {
    if (post) {
      setEditingPost(post);
      setForm({ title: post.title, slug: post.slug, content: "", category: String(post.category.id), meta_title: "", meta_description: "" });
    } else {
      setEditingPost(null);
      setForm({ title: "", slug: "", content: "", category: "", meta_title: "", meta_description: "" });
    }
    setEditorOpen(true);
  };

  const handleSavePost = () => {
    toastify.success({ message: editingPost ? "Post atualizado" : "Post criado" });
    setEditorOpen(false);
  };

  const toggleFeatured = (id: number) => {
    toastify.success({ message: "Post destacado atualizado" });
  };

  const handleDelete = () => {
    toastify.success({ message: "Post excluído" });
    setDeleteConfirm(null);
  };

  const addCategory = () => {
    toastify.success({ message: `Categoria "${newCategory}" criada` });
    setNewCategory("");
    setCategoryModal(false);
  };

  return (
    <AdminLayout>
      <Helmet><title>Blog - {APP_NAME}</title></Helmet>
      <PageHeader
        title="Blog"
        subtitle="Gerenciar posts e categorias"
        actions={
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => openEditor()}>
            Novo Post
          </Button>
        }
      />

      <Tabs tabs={[
        { id: "posts", label: "Posts", icon: <FileText className="h-4 w-4" /> },
        { id: "categories", label: "Categorias", icon: <Tag className="h-4 w-4" /> },
      ]} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-6">
        <TabPanel id="posts" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6">
              <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1 max-w-xs">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder="Buscar posts..." value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" />
                </div>
                <Select options={[
                  { value: "all", label: "Todos" },
                  { value: "published", label: "Publicados" },
                  { value: "draft", label: "Rascunhos" },
                ]} value={statusFilter} onChange={setStatusFilter} />
              </div>

              {filtered.length === 0 ? (
                <EmptyState title="Nenhum post" description="Crie seu primeiro post" action={{ label: "Criar Post", onClick: () => openEditor() }} />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Título</th>
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Autor</th>
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Categoria</th>
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Visualizações</th>
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Publicação</th>
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Destaque</th>
                        <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((post) => (
                        <tr key={post.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3">
                            <span className="font-medium text-gray-900 dark:text-white">{post.title}</span>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <Avatar size="sm" name={post.author.full_name} src={post.author.avatar} />
                              <span className="text-gray-600 dark:text-gray-400">{post.author.full_name}</span>
                            </div>
                          </td>
                          <td className="py-3 text-gray-600 dark:text-gray-400">{post.category.name}</td>
                          <td className="py-3">
                            <Badge variant={post.status === "published" ? "success" : "warning"} size="sm">
                              {post.status === "published" ? "Publicado" : "Rascunho"}
                            </Badge>
                          </td>
                          <td className="py-3 text-gray-900 dark:text-white font-medium">{post.views.toLocaleString()}</td>
                          <td className="py-3 text-gray-500">{post.published_at ? formatDate(post.published_at) : "—"}</td>
                          <td className="py-3">
                            {post.is_featured && <Star className="h-4 w-4 text-amber-400" />}
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-1">
                              <button onClick={() => openEditor(post)}
                                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                                <Edit className="h-4 w-4" />
                              </button>
                              <button onClick={() => toggleFeatured(post.id)}
                                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                                <Star className="h-4 w-4" />
                              </button>
                              <button onClick={() => setDeleteConfirm(post.id)}
                                className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                                <Trash2 className="h-4 w-4" />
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
        </TabPanel>

        <TabPanel id="categories" activeTab={activeTab}>
          <Card>
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 dark:text-white">Categorias</h3>
                <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => setCategoryModal(true)}>
                  Nova Categoria
                </Button>
              </div>
              <div className="space-y-2">
                {sampleCategories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                      <Tag className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-gray-900 dark:text-white">{cat.name}</span>
                      <Badge variant="info" size="sm">{cat.post_count} posts</Badge>
                    </div>
                    <div className="flex gap-1">
                      <button className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabPanel>
      </div>

      <Modal isOpen={editorOpen} onClose={() => setEditorOpen(false)}
        title={editingPost ? "Editar Post" : "Novo Post"} size="xl">
        <div className="space-y-4">
          <Input label="Título" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value, slug: slugify(e.target.value) })} />
          <Input label="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          <Select label="Categoria" options={[
            { value: "", label: "Selecione..." },
            ...sampleCategories.map((c) => ({ value: String(c.id), label: c.name })),
          ]} value={form.category} onChange={(v) => setForm({ ...form, category: v })} />
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Conteúdo</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={12} />
          </div>
          <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
            <h4 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">SEO</h4>
            <Input label="Meta Title" value={form.meta_title} onChange={(e) => setForm({ ...form, meta_title: e.target.value })} />
            <div className="mt-3">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Meta Description</label>
              <textarea value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100" rows={2} />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setEditorOpen(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleSavePost}>Salvar</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={categoryModal} onClose={() => setCategoryModal(false)} title="Nova Categoria" size="sm">
        <div className="space-y-4">
          <Input label="Nome" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setCategoryModal(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={addCategory}>Criar</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Excluir Post" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">Tem certeza que deseja excluir este post?</p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancelar</Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>Excluir</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
