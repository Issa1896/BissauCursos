import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { APP_NAME } from "@/lib/constants";

export default function Terms() {
  return (
    <PublicLayout>
      <Helmet>
        <title>Termos de Uso - {APP_NAME}</title>
        <meta
          name="description"
          content="Termos e condições de uso do BissauCursos. Ao utilizar nossa plataforma, você concorda com estes termos."
        />
      </Helmet>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
            Termos de Uso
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
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">1. Aceitação dos Termos</h2>
            <p className="mt-3">
              Ao acessar ou utilizar a plataforma {APP_NAME}, você concorda com estes Termos de Uso.
              Se você não concordar com qualquer parte destes termos, não utilize nossos serviços.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">2. Definições</h2>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li><strong>Plataforma:</strong> site e aplicativo {APP_NAME}</li>
              <li><strong>Usuário:</strong> qualquer pessoa que acesse a plataforma</li>
              <li><strong>Aluno:</strong> usuário matriculado em um ou mais cursos</li>
              <li><strong>Professor:</strong> profissional que cria e ministra cursos</li>
              <li><strong>Conteúdo:</strong> aulas, vídeos, materiais, exercícios e avaliações</li>
              <li><strong>Certificado:</strong> documento digital que comprova a conclusão de um curso</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">3. Cadastro e Conta</h2>
            <p className="mt-3">
              Para acessar funcionalidades completas, você deve criar uma conta. Você é responsável
              por manter a confidencialidade de suas credenciais e por todas as atividades realizadas
              em sua conta.
            </p>
            <p className="mt-3">
              Ao se cadastrar, você declara que:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Tem pelo menos 18 anos ou possui autorização legal</li>
              <li>As informações fornecidas são verdadeiras e atualizadas</li>
              <li>Não compartilhará sua conta com terceiros</li>
              <li>Não utilizará a plataforma para fins ilegais</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">4. Serviços Oferecidos</h2>
            <p className="mt-3">
              O {APP_NAME} oferece cursos online de Crioulo Guineense através de:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Aulas em vídeo sob demanda</li>
              <li>Exercícios e quizzes interativos</li>
              <li>Material complementar para download</li>
              <li>Suporte de professores</li>
              <li>Certificados digitais de conclusão</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">5. Planos e Pagamentos</h2>
            <p className="mt-3">
              Oferecemos as seguintes modalidades de acesso:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li><strong>Plano Mensal:</strong> assinatura recorrente com renovação automática</li>
              <li><strong>Plano Vitalício:</strong> pagamento único para acesso permanente</li>
              <li><strong>Cursos Avulsos:</strong> compra individual de cursos específicos</li>
            </ul>
            <p className="mt-3">
              Os pagamentos são processados por gateways seguros. Não armazenamos informações
              completas de cartão de crédito. Os preços podem ser alterados mediante aviso prévio.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">6. Cancelamento e Reembolso</h2>
            <p className="mt-3">
              <strong>Cancelamento de assinatura mensal:</strong> Você pode cancelar quando quiser.
              O acesso continua até o fim do período já pago.
            </p>
            <p className="mt-3">
              <strong>Reembolso:</strong> Oferecemos garantia de 7 dias para todos os planos.
              Se não ficar satisfeito, solicite reembolso dentro deste prazo.
            </p>
            <p className="mt-3">
              <strong>Plano Vitalício:</strong> Também coberto pela garantia de 7 dias.
              Após este período, não há reembolso, mas o acesso é mantido vitaliciamente.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">7. Propriedade Intelectual</h2>
            <p className="mt-3">
              Todo o conteúdo disponível na plataforma (vídeos, textos, imagens, materiais) é
              propriedade do {APP_NAME} ou de seus licenciadores e está protegido por leis
              de direitos autorais.
            </p>
            <p className="mt-3">
              É proibido:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Copiar, distribuir ou reproduzir o conteúdo sem autorização</li>
              <li>Compartilhar credenciais de acesso</li>
              <li>Baixar vídeos para uso offline (exceto quando o recurso é oferecido)</li>
              <li>Utilizar o conteúdo para fins comerciais não autorizados</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">8. Conduta do Usuário</h2>
            <p className="mt-3">Você concorda em não:</p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>Utilizar a plataforma para atividades ilegais</li>
              <li>Assediar, intimidar ou discriminar outros usuários</li>
              <li>Introduzir malware ou tentar comprometer a segurança</li>
              <li>Violar direitos de propriedade intelectual</li>
              <li>Criar múltiplas contas para obter benefícios indevidos</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">9. Limitação de Responsabilidade</h2>
            <p className="mt-3">
              O {APP_NAME} se esforça para manter a plataforma disponível e os conteúdos precisos,
              mas não garante que:
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-2">
              <li>A plataforma estará disponível ininterruptamente</li>
              <li>Os resultados de aprendizado serão atingidos dentro de prazos específicos</li>
              <li>O conteúdo estará livre de erros ou omissões</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">10. Rescisão</h2>
            <p className="mt-3">
              Podemos suspender ou encerrar sua conta se você violar estes termos. Em caso de
              rescisão por nossa parte por violação, não haverá reembolso. Você pode encerrar
              sua conta a qualquer momento através do painel do aluno.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">11. Disposições Gerais</h2>
            <p className="mt-3">
              Estes termos são regidos pelas leis brasileiras. Qualquer disputa será resolvida
              no foro da cidade de [Cidade], [Estado]. Caso alguma disposição seja considerada
              inválida, as demais permanecerão em vigor.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">12. Contato</h2>
            <p className="mt-3">
              Para questões relacionadas a estes termos, entre em contato:
            </p>
            <div className="mt-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
              <p className="font-semibold text-gray-900 dark:text-white">{APP_NAME}</p>
              <p className="mt-1 text-sm">Email: contato@bissaucursos.com</p>
              <p className="text-sm">Suporte: suporte@bissaucursos.com</p>
            </div>
          </section>
        </motion.div>
      </section>
    </PublicLayout>
  );
}
