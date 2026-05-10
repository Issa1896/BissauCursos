import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { cn, formatDate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Calendar,
  Clock,
  User,
  Tag,
  ChevronLeft,
  ChevronRight,
  Facebook,
  Twitter,
  Linkedin,
  Link as LinkIcon,
  MessageCircle,
  Heart,
  Bookmark,
  ArrowLeft,
  ThumbsUp,
  Share2,
  CheckCircle,
} from "lucide-react";

const relatedPosts = [
  {
    id: 2,
    title: "A História do Crioulo: Como Nasceu a Língua da Guiné-Bissau",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&q=80",
    category: "Linguística",
    date: "2024-12-01",
  },
  {
    id: 4,
    title: "Como Aprender Crioulo Guineense em 30 Dias: Guia Prático",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&q=80",
    category: "Aprendizado",
    date: "2024-11-10",
  },
  {
    id: 5,
    title: "Diferenças Entre o Crioulo da Guiné-Bissau e de Cabo Verde",
    image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80",
    category: "Linguística",
    date: "2024-10-25",
  },
];

const comments = [
  {
    id: 1,
    name: "Maria Silva",
    avatar: "https://i.pravatar.cc/40?img=1",
    text: "Muito bom! Essas expressões realmente me ajudaram no meu primeiro contato com o crioulo. Parabéns pelo conteúdo!",
    date: "2024-12-16",
    likes: 12,
  },
  {
    id: 2,
    name: "João Pereira",
    avatar: "https://i.pravatar.cc/40?img=2",
    text: "Excelente artigo. Estou aprendendo crioulo e conteúdos como esse fazem toda a diferença.",
    date: "2024-12-17",
    likes: 8,
  },
];

export default function BlogPost() {
  const { id } = useParams();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [commentText, setCommentText] = useState("");

  const post = {
    id: Number(id) || 1,
    title: "10 Expressões Essenciais de Crioulo Guineense para Iniciantes",
    content: `
      <p>Aprender um novo idioma é sempre uma jornada emocionante, e quando se trata do crioulo guineense, essa jornada se torna ainda mais especial. Neste artigo, vamos explorar as 10 expressões mais úteis para quem está começando.</p>
      
      <h2>1. "Bon dia!" - Bom dia!</h2>
      <p>A saudação mais básica e importante. Use "Bon dia" pela manhã até o meio-dia. A pronúncia é similar ao português, mas com o 'o' mais fechado.</p>
      
      <h2>2. "Bô tardi!" - Boa tarde!</h2>
      <p>Usada do meio-dia até o anoitecer. É uma das primeiras expressões que você vai usar em qualquer conversa.</p>
      
      <h2>3. "Bô noti!" - Boa noite!</h2>
      <p>Saudação noturna, usada após o pôr do sol. Também pode ser usada como despedida à noite.</p>
      
      <h2>4. "Kuma ku bô sta?" - Como você está?</h2>
      <p>Uma das perguntas mais comuns no dia a dia. A resposta típica é "M'sta dretu" (Estou bem).</p>
      
      <h2>5. "Obrigadu" - Obrigado</h2>
      <p>Demonstre gratidão com essa palavra. Use "Obrigada" se você for mulher, seguindo a mesma regra do português.</p>
      
      <h2>Dicas de Aprendizado</h2>
      <p>Pratique essas expressões diariamente. Tente usá-las em conversas simples e não tenha medo de errar. A prática leva à perfeição!</p>
    `,
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1200&q=80",
    category: "Dicas de Aprendizado",
    author: "Prof. Amílcar Mendes",
    authorAvatar: "https://i.pravatar.cc/80?img=11",
    authorBio: "Professor nativo de Guiné-Bissau com mais de 10 anos de experiência no ensino do crioulo guineense.",
    date: "2024-12-15",
    readTime: "5 min",
    tags: ["iniciante", "vocabulário", "expressões"],
    likes: 47,
  };

  return (
    <PublicLayout>
      <Helmet>
        <title>{post.title} - Blog {APP_NAME}</title>
        <meta name="description" content={post.content.slice(0, 160)} />
      </Helmet>

      <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          to="/blog"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o Blog
        </Link>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-primary-100 px-3 py-1 font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300">
              {post.category}
            </span>
            <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.date)}
            </span>
            <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime} de leitura
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>

          <div className="mt-6 flex items-center gap-3">
            <img
              src={post.authorAvatar}
              alt={post.author}
              className="h-12 w-12 rounded-full object-cover"
            />
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">{post.author}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{post.authorBio}</p>
            </div>
          </div>
        </motion.div>

        {/* Featured Image */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-8 overflow-hidden rounded-2xl"
        >
          <img
            src={post.image}
            alt={post.title}
            className="w-full object-cover aspect-video"
          />
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="prose prose-lg mt-10 max-w-none dark:prose-invert prose-headings:text-gray-900 prose-p:text-gray-700 dark:prose-headings:text-white dark:prose-p:text-gray-300"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Tags */}
        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-b border-gray-200 py-6 dark:border-gray-700">
          <Tag className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Share & Actions */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLiked(!liked)}
              className={cn(
                "flex items-center gap-2 text-sm transition-colors",
                liked ? "text-primary-600 dark:text-primary-400" : "text-gray-500 dark:text-gray-400",
              )}
            >
              <ThumbsUp className={cn("h-5 w-5", liked && "fill-current")} />
              {post.likes + (liked ? 1 : 0)}
            </button>
            <button
              onClick={() => setSaved(!saved)}
              className={cn(
                "flex items-center gap-2 text-sm transition-colors",
                saved ? "text-amber-500" : "text-gray-500 dark:text-gray-400",
              )}
            >
              <Bookmark className={cn("h-5 w-5", saved && "fill-current")} />
              Salvar
            </button>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400"
            >
              <Share2 className="h-5 w-5" />
              Compartilhar
            </button>
            {showShareMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 top-full mt-2 rounded-xl border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex gap-2">
                  {[
                    { icon: Facebook, label: "Facebook" },
                    { icon: Twitter, label: "Twitter" },
                    { icon: Linkedin, label: "LinkedIn" },
                    { icon: LinkIcon, label: "Copiar link" },
                  ].map((share) => (
                    <button
                      key={share.label}
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-600 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-primary-900/50"
                      title={share.label}
                    >
                      <share.icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Author Card */}
        <div className="mt-10 rounded-2xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-800/50">
          <div className="flex items-center gap-4">
            <img
              src={post.authorAvatar}
              alt={post.author}
              className="h-16 w-16 rounded-full object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{post.author}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{post.authorBio}</p>
            </div>
          </div>
        </div>

        {/* Comments */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Comentários ({comments.length})
          </h2>

          <form
            onSubmit={(e) => { e.preventDefault(); setCommentText(""); }}
            className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
          >
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Deixe seu comentário..."
              rows={3}
              className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="rounded-xl bg-primary-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
              >
                Comentar
              </button>
            </div>
          </form>

          <div className="mt-8 space-y-6">
            {comments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4"
              >
                <img
                  src={comment.avatar}
                  alt={comment.name}
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                />
                <div className="flex-1 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900 dark:text-white">{comment.name}</p>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(comment.date)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{comment.text}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    <button className="flex items-center gap-1 hover:text-primary-600 dark:hover:text-primary-400">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {comment.likes}
                    </button>
                    <button className="hover:text-primary-600 dark:hover:text-primary-400">Responder</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Related Posts */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Artigos Relacionados</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((related) => (
              <Link
                key={related.id}
                to={`/blog/${related.id}`}
                className="group rounded-xl border border-gray-200 overflow-hidden transition-all hover:shadow-lg dark:border-gray-700"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={related.image}
                    alt={related.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-primary-600 dark:text-primary-400">{related.category}</p>
                  <h3 className="mt-1 text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                    {related.title}
                  </h3>
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{formatDate(related.date)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </PublicLayout>
  );
}
