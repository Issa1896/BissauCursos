import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDuration } from "@/lib/utils";
import { APP_NAME, LESSON_TYPES } from "@/lib/constants";
import type { Lesson, Module as ModuleType } from "@/types";
import {
  Play,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  FileDown,
  MessageCircle,
  BookOpen,
  StickyNote,
  Download,
  AlertCircle,
  Maximize2,
  Volume2,
  List,
  CheckCheck,
  ArrowLeft,
  Clock,
} from "lucide-react";

const lessonIcons: Record<string, typeof Play> = {
  video: Play,
  article: FileText,
  quiz: HelpCircle,
  exercise: FileText,
  downloadable: FileDown,
};

const moduleDummy: ModuleType[] = [
  {
    id: 1, course: 1, title: "Introdução ao Crioulo", slug: "introducao", description: "", order: 1, is_free: true,
    lessons: [
      { id: 1, module: 1, title: "Boas-vindas ao Curso", slug: "boas-vindas", description: "", content: "", video_url: "", video_duration: 300, lesson_type: "video", order: 1, is_free: true, is_published: true, estimated_duration: 5 },
      { id: 2, module: 1, title: "O que é o Crioulo Guineense?", slug: "o-que-e", description: "", content: "", video_url: "", video_duration: 600, lesson_type: "video", order: 2, is_free: true, is_published: true, estimated_duration: 10 },
      { id: 3, module: 1, title: "Alfabeto e Pronúncia", slug: "alfabeto", description: "", content: "", video_url: "", video_duration: 900, lesson_type: "article", order: 3, is_free: false, is_published: true, estimated_duration: 15 },
    ],
  },
  {
    id: 2, course: 1, title: "Saudações e Cortesia", slug: "saudacoes", description: "", order: 2, is_free: false,
    lessons: [
      { id: 4, module: 2, title: "Saudações Básicas", slug: "saudacoes-basicas", description: "", content: "", video_url: "", video_duration: 480, lesson_type: "video", order: 1, is_free: false, is_published: true, estimated_duration: 8 },
      { id: 5, module: 2, title: "Como se apresentar", slug: "apresentar", description: "", content: "", video_url: "", video_duration: 720, lesson_type: "video", order: 2, is_free: false, is_published: true, estimated_duration: 12 },
      { id: 6, module: 2, title: "Exercício de Vocabulário", slug: "exercicio-vocabulario", description: "", content: "", video_url: "", video_duration: 0, lesson_type: "exercise", order: 3, is_free: false, is_published: true, estimated_duration: 10 },
    ],
  },
];

export default function CoursePlayer() {
  const { courseId } = useParams();
  const [currentLesson, setCurrentLesson] = useState<Lesson>(moduleDummy[0].lessons[0]);
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set([1]));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notes, setNotes] = useState("");
  const [showComments, setShowComments] = useState(false);

  const modules = moduleDummy;
  const allLessons = modules.flatMap((m) => m.lessons);
  const currentIndex = allLessons.findIndex((l) => l.id === currentLesson.id);

  const toggleComplete = (lessonId: number) => {
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) next.delete(lessonId);
      else next.add(lessonId);
      return next;
    });
  };

  const goToLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    setShowComments(false);
  };

  const goNext = () => {
    if (currentIndex < allLessons.length - 1) {
      goToLesson(allLessons[currentIndex + 1]);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      goToLesson(allLessons[currentIndex - 1]);
    }
  };

  const moduleProgress = (module: ModuleType) => {
    const total = module.lessons.length;
    const completed = module.lessons.filter((l) => completedLessons.has(l.id)).length;
    return total > 0 ? (completed / total) * 100 : 0;
  };

  const courseProgress = allLessons.length > 0
    ? (completedLessons.size / allLessons.length) * 100
    : 0;

  const LessonIcon = lessonIcons[currentLesson.lesson_type] || Play;
  const isCompleted = completedLessons.has(currentLesson.id);

  return (
    <StudentLayout>
      <Helmet>
        <title>{currentLesson.title} - {APP_NAME}</title>
      </Helmet>

      <div className="flex h-[calc(100vh-3.5rem)] flex-col lg:flex-row">
        {/* Mobile sidebar toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed bottom-4 left-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg lg:hidden"
        >
          <List className="h-5 w-5" />
        </button>

        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -320, opacity: 0 }}
              className="fixed inset-y-0 left-0 z-40 w-80 border-r border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900 lg:relative lg:z-auto lg:block"
            >
              <div className="flex h-full flex-col">
                <div className="border-b border-gray-200 p-4 dark:border-gray-700">
                  <div className="mb-2 flex items-center gap-2">
                    <Link to="/painel/cursos" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <h2 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                      Curso de Crioulo
                    </h2>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Progresso</span>
                    <span>{Math.round(courseProgress)}%</span>
                  </div>
                  <Progress value={courseProgress} size="sm" color="primary" className="mt-1" />
                </div>

                <div className="flex-1 overflow-y-auto">
                  {modules.map((mod) => (
                    <div key={mod.id} className="border-b border-gray-100 dark:border-gray-800">
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-medium text-gray-900 dark:text-white">{mod.title}</h3>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {moduleProgress(mod).toFixed(0)}%
                          </span>
                        </div>
                        <Progress value={moduleProgress(mod)} size="sm" color="primary" className="mt-2" />
                      </div>
                      <div className="space-y-0.5 px-2 pb-2">
                        {mod.lessons.map((lesson) => {
                          const Icon = lessonIcons[lesson.lesson_type] || Play;
                          const done = completedLessons.has(lesson.id);
                          const isActive = currentLesson.id === lesson.id;
                          return (
                            <button
                              key={lesson.id}
                              onClick={() => goToLesson(lesson)}
                              disabled={!lesson.is_free && !true}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                                isActive
                                  ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400"
                                  : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800",
                                !lesson.is_free && "opacity-50",
                              )}
                            >
                              {done ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                              ) : (
                                <Circle className={cn("h-4 w-4 shrink-0", isActive ? "text-primary-500" : "text-gray-300 dark:text-gray-600")} />
                              )}
                              <Icon className="h-3.5 w-3.5 shrink-0" />
                              <span className="flex-1 truncate">{lesson.title}</span>
                              {lesson.estimated_duration > 0 && (
                                <span className="shrink-0 text-xs text-gray-400">
                                  {formatDuration(lesson.estimated_duration)}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Player Area */}
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-4xl p-4 lg:p-6">
              {/* Video / Content Area */}
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-gray-900">
                {currentLesson.lesson_type === "video" ? (
                  <div className="flex h-full w-full items-center justify-center">
                    <div className="text-center">
                      <Play className="mx-auto h-16 w-16 text-white/60" />
                      <p className="mt-2 text-sm text-white/40">Player de Vídeo</p>
                      <p className="text-xs text-white/30">react-player será integrado aqui</p>
                    </div>
                  </div>
                ) : currentLesson.lesson_type === "article" ? (
                  <div className="h-full overflow-y-auto bg-white p-8 dark:bg-gray-800">
                    <div className="prose prose-gray max-w-none dark:prose-invert">
                      <h1>{currentLesson.title}</h1>
                      <p>Conteúdo do artigo será carregado aqui...</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-white dark:bg-gray-800">
                    <div className="text-center">
                      {currentLesson.lesson_type === "quiz" ? (
                        <HelpCircle className="mx-auto h-16 w-16 text-primary-500" />
                      ) : (
                        <FileText className="mx-auto h-16 w-16 text-primary-500" />
                      )}
                      <p className="mt-2 text-sm text-gray-500">
                        {currentLesson.lesson_type === "quiz" ? "Quiz interativo" : "Exercício prático"}
                      </p>
                    </div>
                  </div>
                )}

                {/* Overlay controls */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="info" size="sm">
                        {currentLesson.lesson_type === "video" ? "Vídeo" :
                         currentLesson.lesson_type === "article" ? "Artigo" :
                         currentLesson.lesson_type === "quiz" ? "Quiz" : "Exercício"}
                      </Badge>
                      {currentLesson.estimated_duration > 0 && (
                        <span className="flex items-center gap-1 text-xs text-white/80">
                          <Clock className="h-3 w-3" />
                          {formatDuration(currentLesson.estimated_duration)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="rounded-lg bg-white/10 p-2 text-white/80 hover:bg-white/20">
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button className="rounded-lg bg-white/10 p-2 text-white/80 hover:bg-white/20">
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lesson Title & Actions */}
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                    {currentLesson.title}
                  </h1>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {currentLesson.description || "Nenhuma descrição disponível."}
                  </p>
                </div>
                <Button
                  variant={isCompleted ? "secondary" : "primary"}
                  size="md"
                  onClick={() => toggleComplete(currentLesson.id)}
                  leftIcon={
                    isCompleted ? (
                      <CheckCheck className="h-4 w-4" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )
                  }
                >
                  {isCompleted ? "Concluído" : "Marcar como concluído"}
                </Button>
              </div>

              {/* Download Attachments */}
              {currentLesson.lesson_type === "downloadable" && (
                <Card className="mt-4">
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileDown className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Material de apoio</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">PDF - 2.5 MB</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />}>
                        Baixar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Navigation */}
              <div className="mt-6 flex items-center justify-between gap-4">
                <Button
                  variant="outline"
                  size="md"
                  onClick={goPrev}
                  disabled={currentIndex === 0}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                >
                  Anterior
                </Button>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {currentIndex + 1} de {allLessons.length}
                </span>
                <Button
                  variant="primary"
                  size="md"
                  onClick={goNext}
                  disabled={currentIndex === allLessons.length - 1}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                >
                  Próximo
                </Button>
              </div>

              {/* Tabs: Notes / Comments */}
              <div className="mt-6">
                <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setShowComments(false)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                      !showComments
                        ? "border-b-2 border-primary-500 text-primary-600 dark:text-primary-400"
                        : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200",
                    )}
                  >
                    <StickyNote className="h-4 w-4" />
                    Anotações
                  </button>
                  <button
                    onClick={() => setShowComments(true)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                      showComments
                        ? "border-b-2 border-primary-500 text-primary-600 dark:text-primary-400"
                        : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200",
                    )}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Comentários
                  </button>
                </div>

                <div className="py-4">
                  {showComments ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
                        <Avatar size="sm" name="User" />
                        <input
                          type="text"
                          placeholder="Adicione um comentário..."
                          className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none dark:text-white"
                        />
                        <Button variant="primary" size="sm">Enviar</Button>
                      </div>
                      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                        Nenhum comentário ainda. Seja o primeiro a comentar!
                      </p>
                    </div>
                  ) : (
                    <div>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Escreva suas anotações sobre esta aula..."
                        className="min-h-[120px] w-full rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-primary-500 focus:ring-1 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}


