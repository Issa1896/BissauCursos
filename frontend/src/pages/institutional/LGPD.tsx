import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { APP_NAME } from "@/lib/constants";
import {
  Shield,
  CheckCircle,
  FileText,
  UserCheck,
  Lock,
  Eye,
  Trash2,
  Download,
  MessageCircle,
  ArrowRight,
} from "lucide-react";

const rights = [
  {
    icon: Eye,
    title: "Confirmação e Acesso",
    desc: "Saiba se tratamos seus dados e acesse todas as informações que temos sobre você.",
  },
  {
    icon: FileText,
    title: "Correção",
    desc: "Solicite a correção de dados incompletos, inexatos ou desatualizados.",
  },
  {
    icon: Lock,
    title: "Anonimização",
    desc: "Solicite a anonimização de dados desnecessários ou excessivos.",
  },
  {
    icon: Trash2,
    title: "Eliminação",
    desc: "Solicite a exclusão dos seus dados pessoais quando tratados com consentimento.",
  },
  {
    icon: Download,
    title: "Portabilidade",
    desc: "Solicite a portabilidade dos seus dados para outro fornecedor.",
  },
  {
    icon: UserCheck,
    title: "Revogação",
    desc: "Retire seu consentimento para tratamento de dados a qualquer momento.",
  },
];

export default function LGPD() {
  return (
    <PublicLayout>
      <Helmet>
        <title>LGPD - Lei Geral de Proteção de Dados - {APP_NAME}</title>
        <meta
          name="description"
          content="Conheça como o BissauCursos está em conformidade com a Lei Geral de Proteção de Dados (LGPD). Saiba seus direitos e como exercê-los."
        />
      </Helmet>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur-sm"
          >
            <Shield className="h-4 w-4 text-amber-400" />
            LGPD - Lei nº 13.709/2018
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            Proteção de Dados Pessoais
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-4 max-w-2xl text-lg text-white/80"
          >
            Estamos comprometidos com a proteção da sua privacidade em conformidade com a
            Lei Geral de Proteção de Dados Pessoais.
          </motion.p>
        </div>
      </section>

      {/* Overview */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Nosso Compromisso com a LGPD
              </h2>
            </div>
            <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
              O {APP_NAME} leva a sério a proteção dos dados pessoais de seus usuários. Estamos
              totalmente alinhados com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018),
              implementando medidas técnicas e organizacionais para garantir a segurança,
              confidencialidade e integridade das informações que nos são confiadas.
            </p>
            <p className="mt-3 leading-relaxed text-gray-600 dark:text-gray-400">
              Acreditamos que a proteção de dados é um direito fundamental e trabalhamos
              continuamente para manter os mais altos padrões de privacidade e segurança.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Principles */}
      <section className="bg-gray-50 py-16 dark:bg-gray-800/50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Princípios da LGPD que Seguimos
            </h2>
          </motion.div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Finalidade", desc: "Tratamos dados apenas para propósitos legítimos, específicos e informados ao titular." },
              { title: "Adequação", desc: "O tratamento é compatível com as finalidades informadas e dentro do contexto do serviço." },
              { title: "Necessidade", desc: "Coletamos apenas os dados estritamente necessários para atingir as finalidades." },
              { title: "Transparência", desc: "Garantimos informações claras e acessíveis sobre como tratamos seus dados." },
              { title: "Segurança", desc: "Adotamos medidas técnicas e administrativas para proteger seus dados." },
              { title: "Prevenção", desc: "Implementamos medidas para prevenir danos e incidentes de segurança." },
            ].map((principle) => (
              <motion.div
                key={principle.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800"
              >
                <h3 className="font-semibold text-gray-900 dark:text-white">{principle.title}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{principle.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Your Rights */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Seus Direitos como Titular
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              A LGPD garante a você diversos direitos sobre seus dados pessoais
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {rights.map((right) => (
              <div
                key={right.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                  <right.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{right.title}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{right.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How to Exercise */}
      <section className="bg-gray-50 py-16 dark:bg-gray-800/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Como Exercer seus Direitos
              </h2>
            </div>
            <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
              Para exercer qualquer um dos seus direitos garantidos pela LGPD, entre em contato
              com nosso Encarregado de Proteção de Dados (DPO) através dos canais abaixo.
              Responderemos sua solicitação em até 15 dias úteis.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                <p className="font-semibold text-gray-900 dark:text-white">Email do DPO</p>
                <a
                  href="mailto:dpo@bissaucursos.com"
                  className="text-sm text-primary-600 hover:underline dark:text-primary-400"
                >
                  dpo@bissaucursos.com
                </a>
              </div>
              <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                <p className="font-semibold text-gray-900 dark:text-white">Formulário</p>
                <a
                  href="/contato"
                  className="text-sm text-primary-600 hover:underline dark:text-primary-400"
                >
                  Enviar solicitação via formulário
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Measures */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center text-3xl font-bold text-gray-900 dark:text-white"
          >
            Medidas de Segurança Implementadas
          </motion.h2>

          <div className="mt-8 space-y-4">
            {[
              "Criptografia SSL/TLS em todas as comunicações",
              "Armazenamento seguro com criptografia AES-256",
              "Controle de acesso baseado em papéis (RBAC)",
              "Autenticação em dois fatores (2FA)",
              "Monitoramento contínuo e detecção de intrusões",
              "Backups criptografados com retenção segura",
              "Testes de penetração periódicos",
              "Política de privacidade desde a concepção (Privacy by Design)",
            ].map((measure) => (
              <div key={measure} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                <CheckCircle className="h-5 w-5 shrink-0 text-emerald-500" />
                {measure}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DPO Contact */}
      <section className="bg-primary-600 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <UserCheck className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
              Fale com nosso DPO
            </h2>
            <p className="mt-4 text-lg text-white/80">
              Se tiver dúvidas sobre como tratamos seus dados pessoais, nosso Encarregado de
              Proteção de Dados está à disposição.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a
                href="mailto:dpo@bissaucursos.com"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 font-semibold text-primary-950 transition-colors hover:bg-amber-400"
              >
                <MessageCircle className="h-5 w-5" />
                dpo@bissaucursos.com
              </a>
              <a
                href="/privacidade"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <FileText className="h-5 w-5" />
                Política de Privacidade
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
