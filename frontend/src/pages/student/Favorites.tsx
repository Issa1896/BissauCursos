import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import {
  Heart,
  BookOpen,
  Star,
  Clock,
  Trash2,
  ShoppingCart,
} from "lucide-react";

interface FavoriteCourse {
  id: number;
  title: string;
  teacher: string;
  thumbnail: string;
  price: number;
  rating: number;
  duration: number;
  category: string;
}

const dummyFavorites: FavoriteCourse[] = [
  {
    id: 1,
    title: "Crioulo Guineense Básico A1",
    teacher: "Prof. Amílcar Mendes",
    thumbnail: "",
    price: 29.9,
    rating: 4.8,
    duration: 20,
    category: "Básico",
  },
  {
    id: 2,
    title: "Conversação Avançada em Crioulo",
    teacher: "Profa. Fátima Sá",
    thumbnail: "",
    price: 49.9,
    rating: 4.9,
    duration: 30,
    category: "Conversação",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function Favorites() {
  const [favorites, setFavorites] = useState<FavoriteCourse[]>(dummyFavorites);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const handleRemove = (id: number) => {
    setRemovingId(id);
    setTimeout(() => {
      setFavorites((prev) => prev.filter((f) => f.id !== id));
      setRemovingId(null);
    }, 300);
  };

  return (
    <StudentLayout>
      <Helmet>
        <title>Cursos Favoritos - {APP_NAME}</title>
      </Helmet>

      <PageHeader
        title="Cursos Favoritos"
        subtitle={`${favorites.length} curso${favorites.length !== 1 ? "s" : ""} salvo${favorites.length !== 1 ? "s" : ""}`}
      />

      {favorites.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence>
            {favorites.map((course) => (
              <motion.div
                key={course.id}
                variants={itemVariants}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                layout
              >
                <Card variant="hover" padding="none" className="group relative overflow-hidden">
                  <button
                    onClick={() => handleRemove(course.id)}
                    className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-red-500 shadow-lg backdrop-blur-sm transition-colors hover:bg-red-500 hover:text-white dark:bg-gray-900/90 dark:hover:bg-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <div className="relative aspect-[16/9] overflow-hidden">
                    {course.thumbnail ? (
                      <img src={course.thumbnail} alt={course.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-red-500 to-pink-600">
                        <Heart className="h-10 w-10 text-white/60" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <Badge variant="primary" size="sm" className="absolute bottom-3 left-3">
                      {course.category}
                    </Badge>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{course.teacher}</p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {course.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {course.duration}h
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatCurrency(course.price)}
                      </span>
                      <Button variant="primary" size="sm" leftIcon={<ShoppingCart className="h-4 w-4" />}>
                        Matricular
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <EmptyState
          icon={<Heart className="h-10 w-10" />}
          title="Nenhum favorito ainda"
          description="Salve cursos para acessá-los rapidamente depois!"
          action={{ label: "Explorar cursos", onClick: () => window.location.href = "/cursos" }}
        />
      )}
    </StudentLayout>
  );
}
