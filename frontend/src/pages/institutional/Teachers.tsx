import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { APP_NAME } from "@/lib/constants";
import {
  BookOpen,
  Star,
  Globe,
  GraduationCap,
  MessageCircle,
  Award,
  ChevronRight,
  Quote,
} from "lucide-react";

const teachers = [
  {
    name: "Prof. Amílcar Mendes",
    role: "Professor de Crioulo",
    avatar: "https://i.pravatar.cc/300?img=11",
    specialties: ["Conversação", "Gramática", "Cultura Guineense"],
    students: 350,
    rating: 4.9,
    bio: "Nativo de Bissau, Amílcar é professor de crioulo há mais de 10 anos. Formado em Letras pela Universidade Amílcar Cabral, desenvolveu uma metodologia própria que combina ensino tradicional com recursos multimídia. É apaixonado por compartilhar a riqueza cultural de Guiné-Bissau através da língua.",
    courses: 8,
  },
  {
    name: "Profa. Fátima Sá",
    role: "Especialista em Linguística",
    avatar: "https://i.pravatar.cc/300?img=5",
    specialties: ["Linguística", "Fonética", "Pesquisa"],
    students: 280,
    rating: 4.8,
    bio: "Doutoranda em Linguística Africana pela Universidade de São Paulo. Fátima pesquisa as variações dialetais do crioulo guineense e sua relação com as línguas de substrato. Seus cursos são reconhecidos pela profundidade acadêmica e aplicabilidade prática.",
    courses: 5,
  },
  {
    name: "Prof. Carlos Gomes",
    role: "Professor de Cultura",
    avatar: "https://i.pravatar.cc/300?img=12",
    specialties: ["História", "Tradições", "Música"],
    students: 220,
    rating: 4.7,
    bio: "Historiador formado pela Universidade de Lisboa, Carlos é especialista em história da África Ocidental. Seus cursos mergulham nas tradições, música e costumes de Guiné-Bissau, proporcionando uma experiência imersiva que vai além do idioma.",
    courses: 4,
  },
  {
    name: "Profa. Marta Lopes",
    role: "Coordenadora Pedagógica",
    avatar: "https://i.pravatar.cc/300?img=9",
    specialties: ["Pedagogia", "Didática", "Avaliação"],
    students: 190,
    rating: 4.9,
    bio: "Pedagoga com especialização em ensino de idiomas, Marta é responsável pela qualidade pedagógica de todos os cursos do BissauCursos. Desenvolve materiais didáticos inclusivos e acessíveis para alunos de todos os níveis.",
    courses: 3,
  },
  {
    name: "Prof. João Baldé",
    role: "Professor de Crioulo Avançado",
    avatar: "https://i.pravatar.cc/300?img=53",
    specialties: ["Literatura", "Poesia", "Escrita"],
    students: 150,
    rating: 4.8,
    bio: "Escritor e poeta guineense, João é referência no ensino do crioulo escrito. Autor de livros didáticos e obras literárias em crioulo, ele traz uma perspectiva única para o aprendizado da língua em sua forma mais expressiva.",
    courses: 4,
  },
  {
    name: "Profa. Isabel da Costa",
    role: "Professora de Iniciação",
    avatar: "https://i.pravatar.cc/300?img=23",
    specialties: ["Iniciantes", "Vocabulário", "Pronúncia"],
    students: 310,
    rating: 4.9,
    bio: "Com uma abordagem acolhedora e paciente, Isabel é a professora preferida dos iniciantes. Sua metodologia foca na construção de confiança desde a primeira aula, tornando o aprendizado do crioulo uma experiência prazerosa e eficaz.",
    courses: 6,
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

export default function Teachers() {
  return (
    <PublicLayout>
      <Helmet>
        <title>Professores - {APP_NAME}</title>
        <meta
          name="description"
          content="Conheça nossos professores nativos de Crioulo Guineense. Especialistas apaixonados pelo ensino da língua e cultura guineense."
        />
      </Helmet>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 py-24">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl"
          >
            Nossos Professores
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-white/80"
          >
            Aprenda com profissionais nativos apaixonados pelo ensino da língua e cultura guineense
          </motion.p>
        </div>
      </section>

      {/* Teacher Grid */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            {teachers.map((teacher) => (
              <motion.div
                key={teacher.name}
                variants={itemVariants}
                className="group rounded-2xl border border-gray-200 bg-white transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="relative overflow-hidden rounded-t-2xl bg-gradient-to-br from-primary-600 to-primary-800 p-8 text-center">
                  <img
                    src={teacher.avatar}
                    alt={teacher.name}
                    className="mx-auto h-28 w-28 rounded-full border-4 border-white/50 object-cover shadow-lg"
                  />
                  <h3 className="mt-4 text-xl font-bold text-white">{teacher.name}</h3>
                  <p className="text-sm text-white/80">{teacher.role}</p>
                </div>
                <div className="p-6">
                  <div className="mb-4 flex items-center justify-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="font-medium text-gray-900 dark:text-white">{teacher.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                      <GraduationCap className="h-4 w-4" />
                      <span>{teacher.students} alunos</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                      <BookOpen className="h-4 w-4" />
                      <span>{teacher.courses} cursos</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    {teacher.specialties.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900/50 dark:text-primary-300"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-700">
                    <div className="flex items-start gap-2">
                      <Quote className="mt-0.5 h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
                      <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 line-clamp-3">
                        {teacher.bio}
                      </p>
                    </div>
                  </div>

                  <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
                    Ver Cursos do Professor
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Globe className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
              Quer se tornar um professor?
            </h2>
            <p className="mt-4 text-lg text-white/80">
              Se você é nativo de Guiné-Bissau e tem paixão por ensinar, junte-se ao nosso time de professores.
            </p>
            <button className="mt-8 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-8 py-4 font-semibold text-primary-950 transition-all hover:bg-amber-400">
              <MessageCircle className="h-5 w-5" />
              Fale Conosco
            </button>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
