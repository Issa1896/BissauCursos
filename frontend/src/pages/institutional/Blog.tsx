import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { cn, formatRelativeDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Tag,
  User,
  X,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";

const categories = [
  { id: "all", label: "Todos" },
  { id: "aprendizado", label: "Dicas de Aprendizado" },
  { id: "cultura", label: "Cultura Guineense" },
  { id: "linguistica", label: "Linguística" },
  { id: "viagem", label: "Viagem e Turismo" },
  { id: "noticias", label: "Notícias" },
];

const blogPosts = [
  {
    id: 1,
    title: "10 Expressões Essenciais de Crioulo Guineense para Iniciantes",
    excerpt: "Comece sua jornada no crioulo com as expressões mais usadas no dia a dia em Guiné-Bissau.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&q=80",
    category: "aprendizado",
    author: "Prof. Amílcar Mendes",
    authorAvatar: "https://i.pravatar.cc/40?img=11",
    date: "2024-12-15",
    readTime: "5 min",
    tags: ["iniciante", "vocabulário"],
  },
  {
    id: 2,
    title: "A História do Crioulo: Como Nasceu a Língua da Guiné-Bissau",
    excerpt: "Entenda as origens fascinantes do crioulo guineense e sua evolução ao longo dos séculos.",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&q=80",
    category: "linguistica",
    author: "Profa. Fátima Sá",
    authorAvatar: "https://i.pravatar.cc/40?img=5",
    date: "2024-12-01",
    readTime: "8 min",
    tags: ["história", "linguística"],
  },
  {
    id: 3,
    title: "Festivais Culturais em Guiné-Bissau: Um Guia Completo",
    excerpt: "Descubra os principais festivais e celebrações que fazem parte da rica cultura guineense.",
    image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&q=80",
    category: "cultura",
    author: "Prof. Carlos Gomes",
    authorAvatar: "https://i.pravatar.cc/40?img=12",
    date: "2024-11-20",
    readTime: "6 min",
    tags: ["cultura", "festivais"],
  },
  {
    id: 4,
    title: "Como Aprender Crioulo Guineense em 30 Dias: Guia Prático",
    excerpt: "Um plano de estudos detalhado para você sair do zero e já conversar em crioulo em apenas um mês.",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&q=80",
    category: "aprendizado",
    author: "Profa. Marta Lopes",
    authorAvatar: "https://i.pravatar.cc/40?img=9",
    date: "2024-11-10",
    readTime: "7 min",
    tags: ["guia", "estudo"],
  },
  {
    id: 5,
    title: "Diferenças Entre o Crioulo da Guiné-Bissau e de Cabo Verde",
    excerpt: "Entenda as principais diferenças linguísticas entre os crioulos da África Ocidental.",
    image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80",
    category: "linguistica",
    author: "Profa. Fátima Sá",
    authorAvatar: "https://i.pravatar.cc/40?img=5",
    date: "2024-10-25",
    readTime: "10 min",
    tags: ["comparação", "crioulo"],
  },
  {
    id: 6,
    title: "Conheça a Culinária Tradicional de Guiné-Bissau",
    excerpt: "Explore os sabores únicos da gastronomia guineense e aprenda os nomes dos pratos em crioulo.",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
    category: "cultura",
    author: "Prof. Carlos Gomes",
    authorAvatar: "https://i.pravatar.cc/40?img=12",
    date: "2024-10-15",
    readTime: "6 min",
    tags: ["culinária", "gastronomia"],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Blog() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  const filteredPosts = blogPosts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === "all" || post.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const displayedPosts = filteredPosts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage,
  );

  return (
    <PublicLayout>
      <Helmet>
        <title>Blog - {APP_NAME}</title>
        <meta
          name="description"
          content="Acompanhe artigos, dicas e conteúdos sobre aprendizado de Crioulo Guineense, cultura guineense e muito mais."
        />
      </Helmet>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            Blog
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-4 max-w-xl text-white/80"
          >
            Dicas, histórias e conteúdos sobre a língua e cultura de Guiné-Bissau
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onSubmit={(e) => e.preventDefault()}
            className="mx-auto mt-8 max-w-md"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Buscar artigos..."
                className="w-full rounded-xl border-0 bg-white/10 py-3 pl-12 pr-4 text-white placeholder-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </motion.form>
        </div>
      </section>

      {/* Categories */}
      <section className="sticky top-16 z-30 border-b border-gray-200 bg-white/80 backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/80">
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setActiveCategory(cat.id); setCurrentPage(1); }}
                className={cn(
                  "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  activeCategory === cat.id
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          {displayedPosts.length > 0 ? (
            <>
              <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                {filteredPosts.length} artigo{filteredPosts.length !== 1 ? "s" : ""} encontrado{filteredPosts.length !== 1 ? "s" : ""}
              </p>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
              >
                {displayedPosts.map((post, index) => (
                  <motion.article
                    key={post.id}
                    variants={itemVariants}
                    className="group rounded-2xl border border-gray-200 bg-white overflow-hidden transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
                  >
                    <Link to={`/blog/${post.id}`}>
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        <span className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-3 py-1 text-xs font-medium text-gray-700 backdrop-blur-sm dark:bg-gray-900/90 dark:text-gray-300">
                          {categories.find((c) => c.id === post.category)?.label || post.category}
                        </span>
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatRelativeDate(post.date)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {post.readTime}
                          </span>
                        </div>
                        <h3 className="mt-3 font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                          {post.title}
                        </h3>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {post.excerpt}
                        </p>
                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <img
                              src={post.authorAvatar}
                              alt={post.author}
                              className="h-6 w-6 rounded-full object-cover"
                            />
                            <span className="text-xs text-gray-600 dark:text-gray-400">{post.author}</span>
                          </div>
                          <span className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400">
                            Ler mais
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                ))}
              </motion.div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-4">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-300 text-gray-600 transition-colors hover:border-primary-500 hover:text-primary-600 disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:border-primary-400 dark:hover:text-primary-400"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="flex gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => setCurrentPage(i + 1)}
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl text-sm font-medium transition-colors",
                          currentPage === i + 1
                            ? "bg-primary-600 text-white"
                            : "border border-gray-300 text-gray-700 hover:border-primary-500 hover:text-primary-600 dark:border-gray-600 dark:text-gray-300 dark:hover:border-primary-400",
                        )}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-300 text-gray-600 transition-colors hover:border-primary-500 hover:text-primary-600 disabled:opacity-50 dark:border-gray-600 dark:text-gray-400 dark:hover:border-primary-400 dark:hover:text-primary-400"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
              <Search className="h-16 w-16 text-gray-300 dark:text-gray-600" />
              <h3 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                Nenhum artigo encontrado
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Tente buscar por outros termos ou categorias.
              </p>
              <button
                onClick={() => { setSearch(""); setActiveCategory("all"); }}
                className="mt-4 rounded-xl bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Limpar busca
              </button>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
