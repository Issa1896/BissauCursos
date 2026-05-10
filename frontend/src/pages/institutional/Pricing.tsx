import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { cn, formatCurrency } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  CheckCircle,
  ChevronRight,
  HelpCircle,
  Infinity,
  Zap,
  Star,
  Shield,
  ArrowRight,
} from "lucide-react";

const plans = [
  {
    id: "monthly",
    name: "Mensal",
    price: 29.90,
    period: "/mês",
    description: "Ideal para quem quer testar a plataforma",
    features: [
      "Acesso a todos os cursos",
      "Aulas em vídeo HD",
      "Exercícios interativos",
      "Suporte via WhatsApp",
      "Certificado digital",
      "Acesso por 30 dias",
    ],
    cta: "Assinar Mensal",
    popular: false,
  },
  {
    id: "lifetime",
    name: "Vitalício",
    price: 497,
    period: "único",
    description: "Para quem leva o aprendizado a sério",
    features: [
      "Acesso vitalício a todos os cursos",
      "Aulas em vídeo HD",
      "Exercícios interativos",
      "Suporte prioritário 24/7",
      "Certificado digital",
      "Atualizações gratuitas",
      "Bônus exclusivos",
      "Acesso offline",
    ],
    cta: "Garantir Acesso Vitalício",
    popular: true,
  },
];

const comparisonFeatures = [
  { name: "Acesso a todos os cursos", monthly: true, lifetime: true },
  { name: "Aulas em vídeo HD", monthly: true, lifetime: true },
  { name: "Exercícios interativos", monthly: true, lifetime: true },
  { name: "Suporte via WhatsApp", monthly: true, lifetime: true },
  { name: "Certificado digital", monthly: true, lifetime: true },
  { name: "Suporte prioritário 24/7", monthly: false, lifetime: true },
  { name: "Bônus exclusivos", monthly: false, lifetime: true },
  { name: "Acesso offline", monthly: false, lifetime: true },
  { name: "Atualizações gratuitas", monthly: false, lifetime: true },
];

const faqItems = [
  {
    q: "Posso cancelar a assinatura mensal?",
    a: "Sim, você pode cancelar quando quiser. Seu acesso continua até o final do período já pago.",
  },
  {
    q: "O plano vitalício realmente é para sempre?",
    a: "Sim! O plano vitalício garante acesso permanente a todos os cursos atuais e futuros, sem nenhum custo adicional.",
  },
  {
    q: "Tem garantia?",
    a: "Oferecemos 7 dias de garantia incondicional. Se não gostar, devolvemos 100% do seu dinheiro.",
  },
  {
    q: "Posso mudar do plano mensal para o vitalício?",
    a: "Sim! Você pode fazer upgrade para o plano vitalício a qualquer momento. O valor já pago será descontado.",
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

export default function Pricing() {
  const [billing, setBilling] = useState<"monthly" | "lifetime">("lifetime");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  return (
    <PublicLayout>
      <Helmet>
        <title>Preços - {APP_NAME}</title>
        <meta
          name="description"
          content="Escolha o plano ideal para aprender Crioulo Guineense. Planos mensais e vitalícios com acesso a todos os cursos."
        />
      </Helmet>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            Preços Simples e Transparentes
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-lg text-white/80"
          >
            Invista no seu aprendizado com preços acessíveis
          </motion.p>

          {/* Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 inline-flex items-center rounded-2xl bg-white/10 p-1.5 backdrop-blur-sm"
          >
            {(["monthly", "lifetime"] as const).map((option) => (
              <button
                key={option}
                onClick={() => setBilling(option)}
                className={cn(
                  "rounded-xl px-6 py-2.5 text-sm font-medium transition-all",
                  billing === option
                    ? "bg-white text-primary-900 shadow-sm"
                    : "text-white/80 hover:text-white",
                )}
              >
                {option === "monthly" ? "Mensal" : "Vitalício"}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Plans */}
      <section className="relative -mt-16 z-10 mx-auto max-w-5xl px-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-8 md:grid-cols-2"
        >
          {plans.map((plan) => {
            if (billing === "monthly" && plan.id === "lifetime") return null;
            if (billing === "lifetime" && plan.id === "monthly") return null;

            return (
              <motion.div
                key={plan.id}
                variants={itemVariants}
                className={cn(
                  "relative rounded-2xl border-2 p-8 transition-shadow hover:shadow-xl",
                  plan.popular
                    ? "border-primary-500 bg-primary-600 text-white shadow-lg shadow-primary-500/25"
                    : "border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white",
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-xs font-bold uppercase tracking-wider text-primary-950">
                    Mais Popular
                  </div>
                )}
                <div className="flex items-center gap-2">
                  {plan.popular ? (
                    <Zap className="h-6 w-6 text-amber-400" />
                  ) : (
                    <Star className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                  )}
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-bold">
                    {formatCurrency(plan.price)}
                  </span>
                  <span className={cn("text-base", plan.popular ? "text-white/80" : "text-gray-500 dark:text-gray-400")}>
                    {plan.period}
                  </span>
                </div>
                <p className={cn("mt-2 text-sm", plan.popular ? "text-white/80" : "text-gray-600 dark:text-gray-400")}>
                  {plan.description}
                </p>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <CheckCircle className={cn("h-4 w-4 shrink-0", plan.popular ? "text-amber-400" : "text-primary-600 dark:text-primary-400")} />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/auth/register"
                  className={cn(
                    "mt-8 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition-all",
                    plan.popular
                      ? "bg-white text-primary-700 hover:bg-gray-100"
                      : "bg-primary-600 text-white hover:bg-primary-700",
                  )}
                >
                  {plan.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Savings Badge */}
      <section className="pt-24 pb-8">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 p-6 text-primary-950">
            <p className="text-lg font-bold">
              🔥 Economize até 72% com o plano vitalício!
            </p>
            <p className="mt-1 text-sm opacity-90">
              Menos de R$ 1 por dia para aprender crioulo para sempre
            </p>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Recursos
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900 dark:text-white">
                    Mensal
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-primary-600 dark:text-primary-400">
                    Vitalício
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {comparisonFeatures.map((feature) => (
                  <tr key={feature.name} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {feature.name}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {feature.monthly ? (
                        <CheckCircle className="mx-auto h-5 w-5 text-emerald-500" />
                      ) : (
                        <span className="text-gray-300 dark:text-gray-600">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="mx-auto h-5 w-5 text-emerald-500" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 py-16 dark:bg-gray-800/50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900 dark:text-white">
            Dúvidas sobre Preços
          </h2>
          <div className="mt-8 space-y-3">
            {faqItems.map((faq, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left"
                >
                  <span className="font-medium text-gray-900 dark:text-white">{faq.q}</span>
                  <ChevronRight
                    className={cn(
                      "h-5 w-5 shrink-0 text-gray-500 transition-transform",
                      openFaq === i && "rotate-90",
                    )}
                  />
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: openFaq === i ? "auto" : 0, opacity: openFaq === i ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <p className="border-t border-gray-100 px-6 py-4 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-400">
                    {faq.a}
                  </p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Pronto para começar?
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Junte-se a mais de 1000 alunos que já estão aprendendo crioulo guineense.
          </p>
          <Link
            to="/auth/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-8 py-4 font-semibold text-white transition-all hover:bg-primary-700"
          >
            Começar Agora
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
