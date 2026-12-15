import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import PublicLayout from '../components/layout/PublicLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import HomePage from '../pages/public/HomePage.jsx';
import AboutPage from '../pages/public/AboutPage.jsx';
import ServicesPage from '../pages/public/ServicesPage.jsx';
import ProjectsPage from '../pages/public/ProjectsPage.jsx';
import GalleryPage from '../pages/public/GalleryPage.jsx';
import PressReleasesPage from '../pages/public/PressReleasesPage.jsx';
import PressReleaseDetailPage from '../pages/public/PressReleaseDetailPage.jsx';
import CareersPage from '../pages/public/CareersPage.jsx';
import ApplyPage from '../pages/public/ApplyPage.jsx';
import ClientsPartnersPage from '../pages/public/ClientsPartnersPage.jsx';
import ContactPage from '../pages/public/ContactPage.jsx';
import NotFoundPage from '../pages/public/NotFoundPage.jsx';
import AdminLoginPage from '../pages/admin/AdminLoginPage.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/news" element={<PressReleasesPage />} />
            <Route path="/news/:id" element={<PressReleaseDetailPage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/clients-partners" element={<ClientsPartnersPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
