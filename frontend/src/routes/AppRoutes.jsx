import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import PublicLayout from '../components/layout/PublicLayout.jsx';
import AdminLayout from '../components/layout/AdminLayout.jsx';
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
import ContentManagementPage from '../pages/admin/ContentManagementPage.jsx';
import ServicesManagementPage from '../pages/admin/ServicesManagementPage.jsx';
import ProjectsManagementPage from '../pages/admin/ProjectsManagementPage.jsx';
import GalleryManagementPage from '../pages/admin/GalleryManagementPage.jsx';
import PressReleasesManagementPage from '../pages/admin/PressReleasesManagementPage.jsx';
import ClientsPartnersManagementPage from '../pages/admin/ClientsPartnersManagementPage.jsx';
import AdminUsersManagementPage from '../pages/admin/AdminUsersManagementPage.jsx';
import AdminModulePlaceholderPage from '../pages/admin/AdminModulePlaceholderPage.jsx';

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
            <Route path="/admin/dashboard" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />

              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'CONTENT_MANAGER']} />}>
                <Route path="content" element={<ContentManagementPage />} />
                <Route path="services" element={<ServicesManagementPage />} />
                <Route path="projects" element={<ProjectsManagementPage />} />
                <Route path="gallery" element={<GalleryManagementPage />} />
                <Route path="news" element={<PressReleasesManagementPage />} />
                <Route path="partners" element={<ClientsPartnersManagementPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'HR_MANAGER']} />}>
                <Route
                  path="jobs"
                  element={
                    <AdminModulePlaceholderPage
                      title="Job Openings Management"
                      phase="Phase 6"
                      description="Create, edit, open, and close career openings."
                    />
                  }
                />
                <Route
                  path="candidates"
                  element={
                    <AdminModulePlaceholderPage
                      title="Candidate Applications & CV Review"
                      phase="Phase 6"
                      description="Inspect applications, download uploaded CVs securely, and update hiring statuses."
                    />
                  }
                />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ENQUIRY_MANAGER']} />}>
                <Route
                  path="enquiries"
                  element={
                    <AdminModulePlaceholderPage
                      title="Client Enquiries Management"
                      phase="Phase 7"
                      description="Review client enquiries, update status, and record internal follow-up notes."
                    />
                  }
                />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
                <Route path="users" element={<AdminUsersManagementPage />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
