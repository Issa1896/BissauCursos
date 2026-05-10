import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { cn, formatCurrency } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Users,
  TrendingUp,
  Gift,
  BarChart3,
  CheckCircle,
  ChevronRight,
  ArrowRight,
  DollarSign,
  Percent,
  Share2,
  Globe,
  MessageCircle,
  Star,
  Copy,
  Check,
} from "lucide-react";

const benefits = [
  {
    icon: Percent,
    title: "Comissão de até 30%",
    desc: "Ganhe comissões em cada venda realizada através do seu link de afiliado.",
  },
  {
    icon: Gift,
    title: "Bônus por Performance",
    desc: "Ganhe bônus extras ao atingir metas mensais de vendas.",
  },
  {
    icon: BarChart3,
    title: "Painel Completo",
    desc: "Acompanhe suas vendas, comissões e métricas em tempo real.",
  },
  {
    icon: Globe,
    title: "Trabalhe de Qualquer Lugar",
    desc: "Gerencie suas vendas de onde estiver, 100% online.",
  },
];

const howItWorks = [
  {
    step: 1,
    title: "Cadastre-se Gratuitamente",
    desc: "Faça seu cadastro no programa de afiliados em poucos minutos.",
  },
  {
    step: 2,
    title: "Compartilhe seu Link",
    desc: "Divulgue seu link exclusivo nas redes sociais, blog ou WhatsApp.",
  },
  {
    step: 3,
    title: "Ganhe Comissões",
    desc: "Receba até 30% de comissão por cada venda realizada.",
  },
  {
    step: 4,
    title: "Receba seus Ganhos",
    desc: "Saque suas comissões mensalmente via PIX ou transferência.",
  },
];

const commissionTiers = [
  {
    tier: "Bronze",
    sales: "0-10 vendas/mês",
    commission: "15%",
    color: "bg-amber-700",
    icon: Star,
  },
  {
    tier: "Prata",
    sales: "11-30 vendas/mês",
    commission: "20%",
    color: "bg-gray-400",
    icon: Star,
  },
  {
    tier: "Ouro",
    sales: "31-60 vendas/mês",
    commission: "25%",
    color: "bg-yellow-500",
    icon: Star,
  },
  {
    tier: "Diamante",
    sales: "60+ vendas/mês",
    commission: "30%",
    color: "bg-cyan-500",
    icon: Star,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Affiliates() {
  const [copied, setCopied] = useState(false);
  const referralLink = `${window.location.origin}/?ref=SEU_CODIGO`;

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  return (
    <PublicLayout>
      <Helmet>
        <title>Programa de Afiliados - {APP_NAME}</title>
        <meta
          name="description"
          content="Torne-se um afiliado do BissauCursos e ganhe até 30% de comissão divulgando nossos cursos de Crioulo Guineense."
        />
      </Helmet>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur-sm"
          >
            <TrendingUp className="h-4 w-4 text-amber-400" />
            Programa de Afiliados
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-4xl font-bold text-white sm:text-5xl lg:text-6xl"
          >
            Ganhe Dinheiro Divulgando o {APP_NAME}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-white/80"
          >
            Transforme sua audiência em renda. Ganhe comissões de até 30% por cada aluno que você indicar.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap justify-center gap-4"
          >
            <Link
              to="/auth/register?type=affiliate"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-8 py-4 font-semibold text-primary-950 shadow-lg shadow-amber-500/30 transition-all hover:bg-amber-400"
            >
              Quero ser Afiliado
              <ArrowRight className="h-5 w-5" />
            </Link>
            <button className="inline-flex items-center gap-2 rounded-xl border-2 border-white/30 bg-white/10 px-8 py-4 font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20">
              <MessageCircle className="h-5 w-5" />
              Tirar Dúvidas
            </button>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative -mt-16 z-10 mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { value: "30%", label: "Comissão Máxima" },
            { value: "200+", label: "Afiliados Ativos" },
            { value: "R$ 5K", label: "Ganho Médio/Mês" },
            { value: "7 dias", label: "Prazo de Cookie" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-lg dark:border-gray-700 dark:bg-gray-800"
            >
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{stat.value}</p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Por que ser um Afiliado?
            </h2>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {benefits.map((benefit) => (
              <motion.div
                key={benefit.title}
                variants={itemVariants}
                className="rounded-2xl border border-gray-200 bg-white p-6 text-center transition-shadow hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                  <benefit.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{benefit.title}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{benefit.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Commission Tiers */}
      <section className="bg-gray-50 py-24 dark:bg-gray-800/50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Tabela de Comissões
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Quanto mais você vende, maior sua comissão
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {commissionTiers.map((tier) => (
              <motion.div
                key={tier.tier}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="rounded-2xl border border-gray-200 bg-white p-6 text-center dark:border-gray-700 dark:bg-gray-800"
              >
                <div className={cn("mx-auto flex h-12 w-12 items-center justify-center rounded-full", tier.color, "bg-opacity-20")}>
                  <tier.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mt-3 text-lg font-bold text-gray-900 dark:text-white">{tier.tier}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{tier.sales}</p>
                <p className="mt-3 text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {tier.commission}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">de comissão</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Como Funciona
            </h2>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-12 space-y-8"
          >
            {howItWorks.map((step, index) => (
              <motion.div
                key={step.step}
                variants={itemVariants}
                className="flex items-start gap-6"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white">
                  {step.step}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{step.title}</h3>
                  <p className="mt-1 text-gray-600 dark:text-gray-400">{step.desc}</p>
                </div>
                {index < howItWorks.length - 1 && (
                  <div className="hidden h-8 w-0.5 bg-primary-200 lg:block dark:bg-primary-800" />
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Referral Link Demo */}
      <section className="bg-primary-600 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Share2 className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
              Seu Link de Afiliado
            </h2>
            <p className="mt-4 text-lg text-white/80">
              Após se cadastrar, você receberá um link exclusivo como este:
            </p>
            <div className="mt-6 flex items-center justify-center">
              <div className="flex w-full max-w-lg items-center rounded-xl bg-white/10 p-1 backdrop-blur-sm">
                <input
                  type="text"
                  readOnly
                  value={referralLink}
                  className="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder-white/60 focus:outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-primary-950 transition-colors hover:bg-amber-400"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copiar
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Comece a Ganhar Agora
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Cadastre-se gratuitamente no programa de afiliados e comece a divulgar hoje mesmo.
          </p>
          <Link
            to="/auth/register?type=affiliate"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-8 py-4 font-semibold text-white transition-all hover:bg-primary-700"
          >
            Quero ser Afiliado
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
