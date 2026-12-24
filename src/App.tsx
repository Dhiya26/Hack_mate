import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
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
  requireOnboarding = false
}) => {
  const { currentUser, studentProfile, loading, isGuest } = useAuth();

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
    if (isGuest) {
      return (
        <div className="container-custom" style={{ padding: '80px 24px', maxWidth: '560px', textAlign: 'center' }}>
          <div className="card-white" style={{ padding: '40px 32px' }}>
            <div style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--accent-terracotta)',
              marginBottom: '10px'
            }}>
              Guest Preview Mode
            </div>
            <h2 className="font-serif" style={{ fontSize: '28px', color: 'var(--text-main)', marginBottom: '10px' }}>
              Sign in to access this page
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '24px' }}>
              You can browse Home, Discover, Teams, and About as a guest. Create an account or sign in to use personal dashboards, chats, applications, and team management.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/login" className="pill-button-primary" style={{ padding: '10px 22px' }}>
                Sign In
              </Link>
              <Link to="/signup" className="pill-button-outline" style={{ padding: '10px 22px' }}>
                Create Account
              </Link>
              <Link to="/home" className="pill-button-outline" style={{ padding: '10px 22px' }}>
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return <Navigate to="/login" replace />;
  }

  if (requireOnboarding && (!studentProfile || !studentProfile.onboardingCompleted)) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

const RootRoute: React.FC = () => {
  const { currentUser, isGuest, loading } = useAuth();
  if (loading) {
    return null;
  }
  if (currentUser || isGuest) {
    return <LandingPage />;
  }
  return <LoginPage />;
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const { currentUser, isGuest } = useAuth();
  const isLoginScreen =
    location.pathname === '/login' ||
    (location.pathname === '/' && !currentUser && !isGuest);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', position: 'relative' }}>
      <Navbar />
      <FloatingDock />
      <main style={{ flex: 1 }}>
        <Routes>
          {/* Root opens on Login unless signed in or exploring as guest */}
          <Route path="/" element={<RootRoute />} />
          <Route path="/home" element={<LandingPage />} />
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
                      <Link to="/home" className="pill-button-primary" style={{ marginTop: '20px', display: 'inline-flex' }}>
                        Return to Homepage
                      </Link>
                    </div>
                  }
                />
        </Routes>
      </main>
      {!isLoginScreen && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const Router = isFileProtocol ? HashRouter : BrowserRouter;

  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <AppShell />
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
};
