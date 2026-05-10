import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { APP_NAME } from "@/lib/constants";

export default function Privacy() {
  return (
    <PublicLayout>
      <Helmet>
        <title>Política de Privacidade - {APP_NAME}</title>
        <meta
          name="description"
          content="Política de privacidade do BissauCursos. Saiba como tratamos seus dados pessoais em conformidade com a LGPD."
        />
      </Helmet>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
            Política de Privacidade
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Última atualização: 15 de dezembro de 2024
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-10 space-y-8 text-gray-700 dark:text-gray-300 leading-relaxed"
        >
          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">1. Introdução</h2>
            <p className="mt-3">
              O {APP_NAME} ("nós", "nosso" ou "plataforma") está comprometido com a proteção da sua privacidade.
              Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos
              seus dados pessoais em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
            </p>
            <p className="mt-3">
              Ao utilizar nossa plataforma, você concorda com as práticas descritas nesta política.
              Se não concordar, solicitamos que não utilize nossos serviços.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">2. Dados que Coletamos</h2>
            <p className="mt-3">Podemos coletar os seguintes dados pessoais:</p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li><strong>Dados de identificação:</strong> nome completo, CPF, data de nascimento</li>
              <li><strong>Dados de contato:</strong> email, telefone, endereço</li>
              <li><strong>Dados de acesso:</strong> endereço IP, navegador, dispositivo, cookies</li>
              <li><strong>Dados de pagamento:</strong> informações de cartão de crédito (processadas por gateways seguros)</li>
              <li><strong>Dados de aprendizado:</strong> progresso em cursos, notas, certificados</li>
              <li><strong>Dados de comunicação:</strong> mensagens enviadas através do suporte</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">3. Como Usamos seus Dados</h2>
            <p className="mt-3">Utilizamos seus dados para:</p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Fornecer, manter e melhorar nossos serviços educacionais</li>
              <li>Processar matrículas, pagamentos e emitir certificados</li>
              <li>Personalizar sua experiência de aprendizado</li>
              <li>Enviar comunicações relacionadas ao serviço (notificações, atualizações)</li>
              <li>Enviar comunicações de marketing com seu consentimento</li>
              <li>Cumprir obrigações legais e regulatórias</li>
              <li>Prevenir fraudes e garantir a segurança da plataforma</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">4. Base Legal para o Tratamento</h2>
            <p className="mt-3">
              Tratamos seus dados pessoais com base nas seguintes hipóteses legais previstas na LGPD:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li><strong>Execução de contrato:</strong> para fornecer os serviços contratados</li>
              <li><strong>Consentimento:</strong> para comunicações de marketing e cookies não essenciais</li>
              <li><strong>Obrigação legal:</strong> para cumprir exigências legais e regulatórias</li>
              <li><strong>Legítimo interesse:</strong> para melhorar nossos serviços e prevenir fraudes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">5. Compartilhamento de Dados</h2>
            <p className="mt-3">
              Podemos compartilhar seus dados com:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Processadores de pagamento (Stripe, PayPal, Mercado Pago)</li>
              <li>Provedores de infraestrutura em nuvem (hospedagem)</li>
              <li>Ferramentas de analytics e marketing (com seu consentimento)</li>
              <li>Autoridades legais, quando exigido por lei</li>
            </ul>
            <p className="mt-3">
              Todos os parceiros estão contratualmente obrigados a proteger seus dados
              e seguir esta política de privacidade.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">6. Cookies e Tecnologias Semelhantes</h2>
            <p className="mt-3">
              Utilizamos cookies e tecnologias semelhantes para:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Manter você logado em sua conta</li>
              <li>Lembrar suas preferências</li>
              <li>Analisar o uso da plataforma</li>
              <li>Personalizar conteúdo e anúncios</li>
            </ul>
            <p className="mt-3">
              Você pode gerenciar suas preferências de cookies a qualquer momento através
              das configurações do seu navegador.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">7. Seus Direitos (LGPD)</h2>
            <p className="mt-3">
              Como titular de dados, você possui os seguintes direitos, garantidos pela LGPD:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li><strong>Confirmação e acesso:</strong> saber se tratamos seus dados e acessá-los</li>
              <li><strong>Correção:</strong> solicitar a correção de dados incompletos ou desatualizados</li>
              <li><strong>Anonimização:</strong> solicitar a anonimização de dados desnecessários</li>
              <li><strong>Portabilidade:</strong> solicitar a portabilidade dos dados a outro fornecedor</li>
              <li><strong>Eliminação:</strong> solicitar a exclusão dos dados tratados com consentimento</li>
              <li><strong>Revogação de consentimento:</strong> retirar seu consentimento a qualquer momento</li>
              <li><strong>Oposição:</strong> opor-se ao tratamento realizado com base no legítimo interesse</li>
            </ul>
            <p className="mt-3">
              Para exercer seus direitos, entre em contato conosco pelo email{" "}
              <a href="mailto:privacidade@bissaucursos.com" className="text-primary-600 hover:underline dark:text-primary-400">
                privacidade@bissaucursos.com
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">8. Segurança dos Dados</h2>
            <p className="mt-3">
              Adotamos medidas técnicas e organizacionais para proteger seus dados pessoais:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Criptografia SSL/TLS em todas as comunicações</li>
              <li>Armazenamento seguro com criptografia em repouso</li>
              <li>Controle de acesso baseado em função</li>
              <li>Monitoramento contínuo de segurança</li>
              <li>Backups regulares e planos de recuperação de desastres</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">9. Retenção de Dados</h2>
            <p className="mt-3">
              Mantemos seus dados pessoais pelo tempo necessário para cumprir as finalidades
              descritas nesta política, a menos que um período de retenção mais longo seja
              exigido por lei. Quando não houver mais necessidade, seus dados serão excluídos
              ou anonimizados de forma segura.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">10. Transferência Internacional</h2>
            <p className="mt-3">
              Seus dados podem ser transferidos e processados em países diferentes do seu país
              de residência. Garantimos que todas as transferências estão em conformidade com
              a LGPD e adotam medidas de proteção adequadas.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">11. Alterações nesta Política</h2>
            <p className="mt-3">
              Podemos atualizar esta política periodicamente. Notificaremos você sobre quaisquer
              alterações significativas através do email cadastrado ou por aviso em nossa plataforma.
              Recomendamos revisar esta política regularmente.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">12. Contato do Encarregado (DPO)</h2>
            <p className="mt-3">
              Caso tenha dúvidas, reclamações ou queira exercer seus direitos, entre em contato
              com nosso Encarregado de Proteção de Dados (DPO):
            </p>
            <div className="mt-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
              <p className="font-semibold text-gray-900 dark:text-white">Encarregado de Dados (DPO)</p>
              <p className="mt-1 text-sm">Email: dpo@bissaucursos.com</p>
              <p className="text-sm">Endereço: [Endereço comercial]</p>
            </div>
            <p className="mt-3">
              Você também pode entrar em contato com a Autoridade Nacional de Proteção de Dados (ANPD)
              caso não fique satisfeito com nossa resposta.
            </p>
          </section>
        </motion.div>
      </section>
    </PublicLayout>
  );
}
