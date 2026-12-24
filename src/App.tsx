import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { FloatingDock } from './components/common/FloatingDock';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { TeamsPage } from './pages/TeamsPage';
import { CreateTeamPage } from './pages/CreateTeamPage';
import { TeamDetailPage } from './pages/TeamDetailPage';
import { ManageTeamPage } from './pages/ManageTeamPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ChatsPage } from './pages/ChatsPage';
import { ProfileEditPage } from './pages/ProfileEditPage';
import { AboutPage } from './pages/AboutPage';
import { WelcomePreviewPage } from './pages/WelcomePreviewPage';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode; requireOnboarding?: boolean }> = ({
  children,
  requireOnboarding = true
}) => {
  const { currentUser, studentProfile, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        color: 'var(--text-secondary)'
      }}>
        Authenticating session...
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requireOnboarding && (!studentProfile || !studentProfile.onboardingCompleted)) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const Router = isFileProtocol ? HashRouter : BrowserRouter;

  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', position: 'relative' }}>
            <Navbar />
            <FloatingDock />
            <main style={{ flex: 1 }}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/home.html" element={<LandingPage />} />
                <Route path="/index.html" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/welcome-preview" element={<WelcomePreviewPage />} />

                {/* Directory & Public Discovery */}
                <Route path="/discover" element={<DiscoverPage />} />
                <Route path="/discover/:studentId" element={<StudentProfilePage />} />
                <Route path="/teams" element={<TeamsPage />} />
                <Route path="/teams/:teamId" element={<TeamDetailPage />} />

                {/* Authenticated Routes */}
                <Route
                  path="/onboarding"
                  element={
                    <ProtectedRoute requireOnboarding={false}>
                      <OnboardingPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/teams/create"
                  element={
                    <ProtectedRoute>
                      <CreateTeamPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/teams/:teamId/manage"
                  element={
                    <ProtectedRoute>
                      <ManageTeamPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/applications"
                  element={
                    <ProtectedRoute>
                      <ApplicationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/chats"
                  element={
                    <ProtectedRoute>
                      <ChatsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/chats/:teamId"
                  element={
                    <ProtectedRoute>
                      <ChatsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <ProtectedRoute>
                      <NotificationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <StudentProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile/edit"
                  element={
                    <ProtectedRoute>
                      <ProfileEditPage />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all 404 */}
                <Route
                  path="*"
                  element={
                    <div className="container-custom" style={{ padding: '80px 24px', textAlign: 'center' }}>
                      <h2 className="font-serif" style={{ fontSize: '32px' }}>Page Not Found</h2>
                      <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                        The requested route does not exist.
                      </p>
                      <a href="/" className="pill-button-primary" style={{ marginTop: '20px', display: 'inline-flex' }}>
                        Return to Homepage
                      </a>
                    </div>
                  }
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
};
