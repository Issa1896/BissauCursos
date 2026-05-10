import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  MessageCircle,
  Mail,
  FileText,
  ChevronRight,
  Search,
  Send,
  Loader2,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  BookOpen,
  CreditCard,
  Award,
  ArrowRight,
} from "lucide-react";

const supportCategories = [
  { icon: BookOpen, label: "Problemas com Cursos", href: "/faq?category=courses" },
  { icon: CreditCard, label: "Pagamentos e Faturamento", href: "/faq?category=payments" },
  { icon: Award, label: "Certificados", href: "/faq?category=certificates" },
  { icon: HelpCircle, label: "Dúvidas Gerais", href: "/faq" },
];

export default function Support() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    priority: "medium",
    category: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSubmitted(true);
    } catch {
      setError("Erro ao abrir ticket. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <PublicLayout>
        <Helmet>
          <title>Suporte - {APP_NAME}</title>
        </Helmet>
        <div className="flex min-h-[70vh] items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/50">
              <CheckCircle className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">
              Ticket Aberto com Sucesso!
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Nossa equipe responderá em até 24 horas úteis.
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Você receberá uma confirmação no email informado.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
            >
              Voltar ao Início
            </Link>
          </motion.div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <Helmet>
        <title>Suporte - {APP_NAME}</title>
        <meta
          name="description"
          content="Central de suporte do BissauCursos. Abra um ticket, tire dúvidas ou fale conosco pelo WhatsApp."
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
            Central de Suporte
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-lg text-white/80"
          >
            Estamos aqui para ajudar você
          </motion.p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Left Column */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Quick Support Links */}
              <div className="space-y-4">
                {/* WhatsApp */}
                <a
                  href="https://wa.me/5511999999999"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl bg-emerald-600 p-5 text-white transition-colors hover:bg-emerald-700"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Fale pelo WhatsApp</p>
                    <p className="text-sm text-white/80">Resposta em até 2 horas</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-white/60" />
                </a>

                {/* Email */}
                <a
                  href="mailto:suporte@bissaucursos.com"
                  className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">suporte@bissaucursos.com</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Respondemos em até 24h</p>
                  </div>
                  <ChevronRight className="ml-auto h-5 w-5 text-gray-400" />
                </a>
              </div>

              {/* FAQ Categories */}
              <div className="mt-10">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Dúvidas Frequentes
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {supportCategories.map((cat) => (
                    <Link
                      key={cat.label}
                      to={cat.href}
                      className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                    >
                      <cat.icon className="h-5 w-5 shrink-0 text-primary-600 dark:text-primary-400" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {cat.label}
                      </span>
                    </Link>
                  ))}
                </div>
                <Link
                  to="/faq"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
                >
                  Ver todas as perguntas
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Ticket Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Abrir Ticket de Suporte
                </h2>
              </div>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Preencha o formulário abaixo e nossa equipe entrará em contato.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="support-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Nome *
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                      placeholder="Seu nome"
                    />
                  </div>
                  <div>
                    <label htmlFor="support-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email *
                    </label>
                    <input
                      id="support-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      className="mt-1 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                      placeholder="seu@email.com"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="support-category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Categoria *
                    </label>
                    <select
                      id="support-category"
                      required
                      value={formData.category}
                      onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                      className="mt-1 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                    >
                      <option value="">Selecione</option>
                      <option value="technical">Problema Técnico</option>
                      <option value="billing">Faturamento</option>
                      <option value="course">Conteúdo do Curso</option>
                      <option value="account">Conta e Acesso</option>
                      <option value="other">Outro</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="support-priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Prioridade
                    </label>
                    <select
                      id="support-priority"
                      value={formData.priority}
                      onChange={(e) => setFormData((p) => ({ ...p, priority: e.target.value }))}
                      className="mt-1 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                    >
                      <option value="low">Baixa</option>
                      <option value="medium">Média</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="support-subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Assunto *
                  </label>
                  <input
                    id="support-subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData((p) => ({ ...p, subject: e.target.value }))}
                    className="mt-1 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                    placeholder="Resumo do problema"
                  />
                </div>

                <div>
                  <label htmlFor="support-message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Descrição *
                  </label>
                  <textarea
                    id="support-message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                    className="mt-1 block w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                    placeholder="Descreva detalhadamente seu problema..."
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3.5 font-semibold text-white transition-colors hover:bg-primary-700 disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" />
                      Abrir Ticket
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </PublicLayout>
  );
}
