import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { APP_NAME } from "@/lib/constants";
import {
  Search,
  Home,
  ArrowLeft,
  BookOpen,
  Mail,
  MessageCircle,
  Compass,
} from "lucide-react";

const quickLinks = [
  { icon: Home, label: "Página Inicial", href: "/" },
  { icon: BookOpen, label: "Cursos", href: "/cursos" },
  { icon: Mail, label: "Contato", href: "/contato" },
  { icon: MessageCircle, label: "Suporte", href: "/suporte" },
];

export default function NotFound() {
  const [search, setSearch] = useState("");

  return (
    <PublicLayout>
      <Helmet>
        <title>Página não encontrada - {APP_NAME}</title>
        <meta name="description" content="A página que você procura não foi encontrada." />
      </Helmet>

      <section className="flex min-h-[80vh] items-center justify-center">
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          {/* Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative mx-auto h-48 w-48"
          >
            <div className="flex h-full w-full items-center justify-center">
              <div className="relative">
                <div className="text-9xl font-bold text-primary-200 dark:text-primary-900">
                  404
                </div>
                <motion.div
                  initial={{ rotate: -10 }}
                  animate={{ rotate: 10 }}
                  transition={{ repeat: Infinity, repeatType: "reverse", duration: 3 }}
                  className="absolute -top-4 -right-4"
                >
                  <Compass className="h-12 w-12 text-amber-500" />
                </motion.div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="mt-8 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Página não encontrada
            </h1>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Desculpe, a página que você procura não existe ou foi movida.
              Talvez você tenha digitado o endereço errado.
            </p>
          </motion.div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mx-auto mt-8 max-w-md"
          >
            <form onSubmit={(e) => e.preventDefault()} className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cursos..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
              />
            </form>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4"
          >
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
              >
                <link.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {link.label}
                </span>
              </Link>
            ))}
          </motion.div>

          {/* Navigation Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 flex flex-wrap justify-center gap-4"
          >
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-700"
            >
              <Home className="h-4 w-4" />
              Página Inicial
            </Link>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
