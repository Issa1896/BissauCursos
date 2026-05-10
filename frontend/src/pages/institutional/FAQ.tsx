import { useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Search,
  ChevronRight,
  BookOpen,
  CreditCard,
  Award,
  HelpCircle,
  X,
  Mail,
  MessageCircle,
} from "lucide-react";

const categories = [
  { id: "all", label: "Todas", icon: HelpCircle },
  { id: "platform", label: "Plataforma", icon: BookOpen },
  { id: "payments", label: "Pagamentos", icon: CreditCard },
  { id: "certificates", label: "Certificados", icon: Award },
  { id: "courses", label: "Cursos", icon: BookOpen },
];

const faqData: Record<string, { q: string; a: string }[]> = {
  platform: [
    { q: "Como funciona o BissauCursos?", a: "O BissauCursos é uma plataforma online de ensino de Crioulo Guineense. Você se cadastra gratuitamente, escolhe um plano de assinatura ou curso avulso e começa a aprender imediatamente com aulas em vídeo, exercícios interativos e materiais complementares." },
    { q: "Preciso baixar algum aplicativo?", a: "Não é necessário baixar nada. Tudo funciona diretamente pelo navegador do seu computador, tablet ou celular. Também oferecemos aplicativo mobile para iOS e Android." },
    { q: "Posso acessar de qualquer dispositivo?", a: "Sim! Sua conta funciona em qualquer dispositivo com acesso à internet. Você pode alternar entre computador, tablet e celular sem perder seu progresso." },
    { q: "Como funciona o suporte ao aluno?", a: "Oferecemos suporte via WhatsApp, email e chat ao vivo. Nosso tempo médio de resposta é de 2 horas em dias úteis." },
  ],
  payments: [
    { q: "Quais formas de pagamento são aceitas?", a: "Aceitamos cartões de crédito (Visa, Mastercard, Elo), boleto bancário, PIX e PayPal. Todas as transações são processadas com segurança." },
    { q: "Posso cancelar minha assinatura?", a: "Sim, você pode cancelar quando quiser diretamente pelo painel do aluno. Não cobramos taxas de cancelamento. Seu acesso continua até o fim do período já pago." },
    { q: "O plano mensal renova automaticamente?", a: "Sim, a assinatura mensal é renovada automaticamente a cada mês. Você pode cancelar a qualquer momento antes da renovação." },
    { q: "Qual a diferença entre o plano mensal e o vitalício?", a: "O plano mensal dá acesso a todos os cursos enquanto a assinatura estiver ativa. O plano vitalício é um pagamento único que garante acesso permanente a todos os cursos e futuras atualizações." },
    { q: "Tem garantia?", a: "Sim! Oferecemos garantia incondicional de 7 dias para todos os planos. Se não ficar satisfeito, devolvemos 100% do seu dinheiro." },
  ],
  certificates: [
    { q: "Como recebo meu certificado?", a: "Ao concluir todas as aulas e atividades do curso, você pode gerar seu certificado digital diretamente pelo painel do aluno. Ele fica disponível para download em PDF." },
    { q: "O certificado é reconhecido?", a: "Sim, nossos certificados são reconhecidos por instituições parceiras e podem ser utilizados para horas complementares, currículo e comprovação de conhecimento." },
    { q: "Posso compartilhar meu certificado?", a: "Sim! Cada certificado possui um código de verificação único que pode ser validado online. Você pode compartilhar no LinkedIn, currículo ou redes sociais." },
    { q: "Preciso completar todas as aulas para obter o certificado?", a: "Sim, é necessário concluir pelo menos 80% do conteúdo e obter a nota mínima nas avaliações para gerar o certificado." },
  ],
  courses: [
    { q: "Quanto tempo leva para aprender crioulo?", a: "Com dedicação de 30 minutos por dia, nossos alunos conseguem manter conversas básicas em 3 meses e atingem fluência em 6-8 meses. O ritmo depende do seu empenho." },
    { q: "Preciso ter conhecimento prévio?", a: "Não! Temos cursos para todos os níveis, desde o iniciante absoluto até o avançado. Cada curso é adaptado ao nível do aluno." },
    { q: "Os cursos têm suporte de professor?", a: "Sim! Todos os alunos têm acesso a suporte com professores nativos para tirar dúvidas, corrigir exercícios e praticar conversação." },
    { q: "Posso fazer mais de um curso ao mesmo tempo?", a: "Sim! Com qualquer plano de assinatura, você tem acesso a todos os cursos da plataforma e pode estudar quantos quiser simultaneamente." },
    { q: "Como funcionam as avaliações?", a: "Cada módulo possui exercícios práticos e quizzes para fixação do conteúdo. No final do curso, há uma avaliação completa para certificação." },
  ],
};

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const allQuestions = Object.values(faqData).flat();
  const currentQuestions =
    activeCategory === "all"
      ? allQuestions
      : faqData[activeCategory] || [];

  const filteredQuestions = currentQuestions.filter(
    (faq) =>
      faq.q.toLowerCase().includes(search.toLowerCase()) ||
      faq.a.toLowerCase().includes(search.toLowerCase()),
  );

  function toggleItem(q: string) {
    setOpenItems((prev) => ({ ...prev, [q]: !prev[q] }));
  }

  return (
    <PublicLayout>
      <Helmet>
        <title>FAQ - Perguntas Frequentes - {APP_NAME}</title>
        <meta
          name="description"
          content="Tire suas dúvidas sobre o BissauCursos: plataforma, pagamentos, certificados, cursos e muito mais."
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
            Perguntas Frequentes
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-lg text-white/80"
          >
            Encontre respostas para as dúvidas mais comuns
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="relative mx-auto mt-8 max-w-md"
          >
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar perguntas..."
              className="w-full rounded-xl border-0 bg-white/10 py-3 pl-12 pr-10 text-white placeholder-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="sticky top-16 z-30 border-b border-gray-200 bg-white/80 backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/80">
        <div className="mx-auto max-w-5xl overflow-x-auto px-4 py-4 sm:px-6">
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setActiveCategory(cat.id); setSearch(""); }}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  activeCategory === cat.id
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
                )}
              >
                <cat.icon className="h-4 w-4" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
          {filteredQuestions.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              {filteredQuestions.map((faq, index) => (
                <motion.div
                  key={faq.q}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
                >
                  <button
                    onClick={() => toggleItem(faq.q)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left"
                  >
                    <span className="pr-4 font-medium text-gray-900 dark:text-white">{faq.q}</span>
                    <ChevronRight
                      className={cn(
                        "h-5 w-5 shrink-0 text-gray-500 transition-transform",
                        openItems[faq.q] && "rotate-90",
                      )}
                    />
                  </button>
                  <motion.div
                    initial={false}
                    animate={{
                      height: openItems[faq.q] ? "auto" : 0,
                      opacity: openItems[faq.q] ? 1 : 0,
                    }}
                    className="overflow-hidden"
                  >
                    <p className="border-t border-gray-100 px-6 py-4 text-sm leading-relaxed text-gray-600 dark:border-gray-700 dark:text-gray-400">
                      {faq.a}
                    </p>
                  </motion.div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="flex min-h-[30vh] flex-col items-center justify-center text-center">
              <Search className="h-12 w-12 text-gray-300 dark:text-gray-600" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                Nenhuma pergunta encontrada
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Tente buscar por outros termos ou categorias.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-50 py-16 dark:bg-gray-800/50">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Ainda tem dúvidas?
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Nossa equipe está pronta para ajudar você.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <a
              href="/contato"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 font-medium text-white hover:bg-primary-700"
            >
              <Mail className="h-5 w-5" />
              Enviar Email
            </a>
            <a
              href="https://wa.me/5511999999999"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-5 w-5" />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
