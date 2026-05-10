import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import useAuthStore from "./store/authStore";
import useUIStore from "./store/uiStore";

// Layouts
import { PublicLayout } from "./components/layout/PublicLayout";
import { AuthLayout } from "./components/layout/AuthLayout";
import { StudentLayout } from "./components/layout/StudentLayout";
import { AdminLayout } from "./components/layout/AdminLayout";

// Auth Pages
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";
import { ForgotPassword } from "./pages/auth/ForgotPassword";
import { ResetPassword } from "./pages/auth/ResetPassword";
import { VerifyEmail } from "./pages/auth/VerifyEmail";
import { Locked } from "./pages/auth/Locked";

// Institutional Pages
import Home from "./pages/institutional/Home";
import About from "./pages/institutional/About";
import Courses from "./pages/institutional/Courses";
import CourseDetail from "./pages/institutional/CourseDetail";
import Teachers from "./pages/institutional/Teachers";
import Blog from "./pages/institutional/Blog";
import BlogPost from "./pages/institutional/BlogPost";
import Contact from "./pages/institutional/Contact";
import FAQ from "./pages/institutional/FAQ";
import Pricing from "./pages/institutional/Pricing";
import Affiliates from "./pages/institutional/Affiliates";
import Support from "./pages/institutional/Support";
import Privacy from "./pages/institutional/Privacy";
import Terms from "./pages/institutional/Terms";
import LGPD from "./pages/institutional/LGPD";
import NotFound from "./pages/institutional/NotFound";

// Student Pages
import StudentDashboard from "./pages/student/Dashboard";
import MyCourses from "./pages/student/MyCourses";
import CoursePlayer from "./pages/student/CoursePlayer";
import StudentCertificates from "./pages/student/Certificates";
import CertificadoVerificationPublic from "./pages/student/CertificadoVerificationPublic";
import Ranking from "./pages/student/Ranking";
import Achievements from "./pages/student/Achievements";
import StudentProfile from "./pages/student/Profile";
import Favorites from "./pages/student/Favorites";
import History from "./pages/student/History";
import StudentNotifications from "./pages/student/Notifications";
import StudentSettings from "./pages/student/Settings";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminStudents from "./pages/admin/Students";
import AdminTeachers from "./pages/admin/Teachers";
import AdminCourses from "./pages/admin/Courses";
import AdminCourseForm from "./pages/admin/CourseForm";
import AdminModules from "./pages/admin/Modules";
import AdminPayments from "./pages/admin/Payments";
import AdminSubscriptions from "./pages/admin/Subscriptions";
import AdminCoupons from "./pages/admin/Coupons";
import AdminCertificates from "./pages/admin/Certificates";
import AdminCertificateTemplates from "./pages/admin/CertificateTemplates";
import AdminBlog from "./pages/admin/Blog";
import AdminAffiliates from "./pages/admin/Affiliates";
import AdminSupport from "./pages/admin/Support";
import AdminSettings from "./pages/admin/Settings";
import AdminLogs from "./pages/admin/Logs";
import AdminPermissions from "./pages/admin/Permissions";

function PrivateRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole?: string }) {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (requiredRole === "admin" && user && !user.is_staff) {
    return <Navigate to="/student/dashboard" replace />;
  }

  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  return <PrivateRoute requiredRole="admin">{children}</PrivateRoute>;
}

export default function App() {
  const { loadUser, isLoading } = useAuthStore();
  const { theme } = useUIStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
          <p className="text-gray-500 dark:text-gray-400">Carregando BissauCursos...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Institutional Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/sobre" element={<About />} />
          <Route path="/cursos" element={<Courses />} />
          <Route path="/cursos/:slug" element={<CourseDetail />} />
          <Route path="/professores" element={<Teachers />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contato" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/precos" element={<Pricing />} />
          <Route path="/afiliados" element={<Affiliates />} />
          <Route path="/suporte" element={<Support />} />
          <Route path="/privacidade" element={<Privacy />} />
          <Route path="/termos" element={<Terms />} />
          <Route path="/lgpd" element={<LGPD />} />
          <Route path="/certificado/verificar" element={<CertificadoVerificationPublic />} />
        </Route>

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Register />} />
          <Route path="/auth/recuperar-senha" element={<ForgotPassword />} />
          <Route path="/auth/redefinir-senha/:token" element={<ResetPassword />} />
          <Route path="/auth/verificar-email" element={<VerifyEmail />} />
          <Route path="/auth/bloqueado" element={<Locked />} />
        </Route>

        {/* Student Routes */}
        <Route
          element={
            <PrivateRoute>
              <StudentLayout />
            </PrivateRoute>
          }
        >
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/cursos" element={<MyCourses />} />
          <Route path="/student/cursos/:courseSlug" element={<CoursePlayer />} />
          <Route path="/student/certificados" element={<StudentCertificates />} />
          <Route path="/student/ranking" element={<Ranking />} />
          <Route path="/student/conquistas" element={<Achievements />} />
          <Route path="/student/perfil" element={<StudentProfile />} />
          <Route path="/student/favoritos" element={<Favorites />} />
          <Route path="/student/historico" element={<History />} />
          <Route path="/student/notificacoes" element={<StudentNotifications />} />
          <Route path="/student/configuracoes" element={<StudentSettings />} />
        </Route>

        {/* Admin Routes */}
        <Route
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/alunos" element={<AdminStudents />} />
          <Route path="/admin/professores" element={<AdminTeachers />} />
          <Route path="/admin/cursos" element={<AdminCourses />} />
          <Route path="/admin/cursos/novo" element={<AdminCourseForm />} />
          <Route path="/admin/cursos/:id/editar" element={<AdminCourseForm />} />
          <Route path="/admin/modulos" element={<AdminModules />} />
          <Route path="/admin/pagamentos" element={<AdminPayments />} />
          <Route path="/admin/assinaturas" element={<AdminSubscriptions />} />
          <Route path="/admin/cupons" element={<AdminCoupons />} />
          <Route path="/admin/certificados" element={<AdminCertificates />} />
          <Route path="/admin/modelos-certificados" element={<AdminCertificateTemplates />} />
          <Route path="/admin/blog" element={<AdminBlog />} />
          <Route path="/admin/afiliados" element={<AdminAffiliates />} />
          <Route path="/admin/suporte" element={<AdminSupport />} />
          <Route path="/admin/configuracoes" element={<AdminSettings />} />
          <Route path="/admin/logs" element={<AdminLogs />} />
          <Route path="/admin/permissoes" element={<AdminPermissions />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<PublicLayout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
