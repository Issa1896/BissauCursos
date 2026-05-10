import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";
import {
  Target,
  Eye,
  Heart,
  BookOpen,
  Users,
  Award,
  Globe,
  Quote,
  MapPin,
  GraduationCap,
  CheckCircle,
} from "lucide-react";

const stats = [
  { icon: Users, value: "1000+", label: "Alunos" },
  { icon: BookOpen, value: "50+", label: "Cursos" },
  { icon: Award, value: "5+", label: "Anos" },
  { icon: GraduationCap, value: "500+", label: "Certificados" },
];

const values = [
  {
    icon: Globe,
    title: "Preservação Cultural",
    desc: "Compromisso com a preservação e valorização da língua crioula e cultura guineense.",
  },
  {
    icon: Users,
    title: "Inclusão",
    desc: "Acesso democrático ao aprendizado para todos, independente de localização ou condição.",
  },
  {
    icon: Heart,
    title: "Paixão pelo Ensino",
    desc: "Professores dedicados que compartilham o conhecimento com amor e expertise.",
  },
  {
    icon: Award,
    title: "Excelência",
    desc: "Padrão de qualidade em cada conteúdo, garantindo o melhor aprendizado.",
  },
];

const team = [
  {
    name: "Amílcar Mendes",
    role: "CEO & Fundador",
    avatar: "https://i.pravatar.cc/300?img=11",
    bio: "Guineense apaixonado por educação e tecnologia. Fundou o BissauCursos para conectar o mundo à cultura de Guiné-Bissau.",
  },
  {
    name: "Fátima Sá",
    role: "Diretora Pedagógica",
    avatar: "https://i.pravatar.cc/300?img=5",
    bio: "Doutoranda em Linguística Africana. Especialista em metodologias de ensino de línguas crioulas.",
  },
  {
    name: "Carlos Gomes",
    role: "Diretor Cultural",
    avatar: "https://i.pravatar.cc/300?img=12",
    bio: "Historiador e pesquisador, responsável por garantir a autenticidade cultural dos conteúdos.",
  },
  {
    name: "Marta Lopes",
    role: "Coordenadora de Cursos",
    avatar: "https://i.pravatar.cc/300?img=9",
    bio: "Educadora com vasta experiência em desenvolvimento curricular para ensino de idiomas.",
  },
];

const milestones = [
  { year: "2019", event: "Fundação do BissauCursos" },
  { year: "2020", event: "Primeiros 100 alunos matriculados" },
  { year: "2021", event: "Lançamento de 10 cursos completos" },
  { year: "2022", event: "Parceria com instituições de ensino" },
  { year: "2023", event: "Mais de 500 certificados emitidos" },
  { year: "2024", event: "Expansão internacional para 15 países" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function About() {
  return (
    <PublicLayout>
      <Helmet>
        <title>Sobre Nós - {APP_NAME}</title>
        <meta
          name="description"
          content={`Conheça a história do ${APP_NAME}, nossa missão, visão, valores e o time por trás da plataforma de ensino de Crioulo Guineense.`}
        />
      </Helmet>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-24">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl"
          >
            Sobre Nós
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-white/80"
          >
            Conectando o mundo à língua e cultura de Guiné-Bissau através da educação online de qualidade.
          </motion.p>
        </div>
      </section>

      {/* Mission/Vision/Values */}
      <section className="relative -mt-16 z-10 mx-auto max-w-5xl px-4">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Target, title: "Missão", desc: "Democratizar o ensino do Crioulo Guineense, preservando a cultura e conectando pessoas através da língua." },
            { icon: Eye, title: "Visão", desc: "Ser a plataforma referência mundial no ensino de Crioulo Guineense até 2030." },
            { icon: Heart, title: "Valores", desc: "Preservação cultural, inclusão, excelência, inovação e compromisso com o aluno." },
          ].map((item) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                Nossa História
              </h2>
              <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
                O {APP_NAME} nasceu da paixão por preservar e compartilhar a língua crioula guineense.
                Fundado em 2019 por um grupo de educadores e entusiastas da cultura guineense,
                nossa plataforma cresceu para se tornar a maior referência no ensino online de Crioulo Guineense.
              </p>
              <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
                Acreditamos que a língua é a chave para entender uma cultura. Por isso, nossos cursos
                vão além do vocabulário e gramática — mergulhamos na rica história, tradições e
                costumes de Guiné-Bissau.
              </p>
              <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
                Hoje, temos alunos em mais de 15 países, todos unidos pelo desejo de aprender e
                se conectar com a cultura guineense.
              </p>

              <div className="mt-8 flex items-center gap-4 rounded-2xl bg-primary-50 p-6 dark:bg-primary-900/20">
                <Quote className="h-8 w-8 shrink-0 text-primary-600 dark:text-primary-400" />
                <p className="text-sm italic text-gray-700 dark:text-gray-300">
                  "Nosso objetivo é criar pontes culturais através da língua. Cada aluno que aprende
                  crioulo é mais um elo fortaleciendo a conexão entre Guiné-Bissau e o mundo."
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="rounded-3xl bg-gradient-to-br from-primary-600 to-primary-800 p-1">
                <div className="rounded-2xl bg-white p-8 dark:bg-gray-800">
                  <div className="space-y-6">
                    {milestones.map((m, i) => (
                      <div key={m.year} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                            {m.year.slice(2)}
                          </div>
                          {i < milestones.length - 1 && (
                            <div className="h-8 w-0.5 bg-primary-200 dark:bg-primary-800" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">{m.year}</p>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{m.event}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary-600 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-8 md:grid-cols-4"
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={itemVariants} className="text-center">
                <stat.icon className="mx-auto h-8 w-8 text-amber-400" />
                <p className="mt-2 text-3xl font-bold text-white">{stat.value}</p>
                <p className="text-sm text-white/80">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Nossos Valores
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Princípios que guiam cada decisão e conteúdo
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {values.map((value) => (
              <motion.div
                key={value.title}
                variants={itemVariants}
                className="rounded-2xl border border-gray-200 bg-white p-6 text-center transition-shadow hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                  <value.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{value.title}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{value.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-gray-50 py-24 dark:bg-gray-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Nosso Time
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Conheça as pessoas apaixonadas por trás do {APP_NAME}
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {team.map((member) => (
              <motion.div
                key={member.name}
                variants={itemVariants}
                className="group rounded-2xl border border-gray-200 bg-white p-6 text-center transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
              >
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="mx-auto h-28 w-28 rounded-full object-cover ring-4 ring-primary-100 dark:ring-primary-900"
                />
                <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">{member.name}</h3>
                <p className="text-sm font-medium text-primary-600 dark:text-primary-400">{member.role}</p>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{member.bio}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Cultural Connection */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="aspect-[4/3] rounded-3xl bg-gradient-to-br from-amber-500 to-amber-700 p-1">
                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-white dark:bg-gray-800">
                  <div className="p-8 text-center">
                    <MapPin className="mx-auto h-16 w-16 text-amber-500" />
                    <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Guiné-Bissau</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                      País de rica diversidade cultural e linguística
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      {["Crioulo", "Português", "Fula", "Mandinga", "Balanta"].map((lang) => (
                        <span
                          key={lang}
                          className="rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-300"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                Conexão Cultural
              </h2>
              <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
                Guiné-Bissau é um país de extraordinária diversidade, com mais de 20 grupos étnicos
                e línguas. O crioulo guineense é a língua franca que une este mosaico cultural.
              </p>
              <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
                Aprender crioulo é mais que dominar um idioma — é mergulhar em uma cultura rica
                em tradições, música, culinária e história. Nosso compromisso vai além do ensino:
                queremos ser embaixadores da cultura guineense para o mundo.
              </p>
              <div className="mt-6 space-y-3">
                {[
                  "Valorizamos a diversidade étnica e linguística",
                  "Promovemos a cultura guineense globalmente",
                  "Preservamos tradições através da educação",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    {item}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
