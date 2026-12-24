import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resetPassword } from '../services/firebase/auth';
import { mockStore } from '../services/mockStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Volume2, 
  VolumeX, 
  FastForward, 
  CheckCircle2, 
  Sparkles, 
  AlertCircle 
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { currentUser, login, register, studentProfile, enterGuestMode } = useAuth();
  const navigate = useNavigate();

  const handleExploreAsGuest = () => {
    enterGuestMode();
    navigate('/home');
  };

  // Active Tab: 'signin' | 'signup' | 'reset'
  const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'reset'>('signin');

  // Form Fields
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  // Password Visibility toggles
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  // States
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  // Post-login animation states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedInName, setLoggedInName] = useState('Innovator');
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(6.0);
  const [isMuted, setIsMuted] = useState(true);
  const [currentScene, setCurrentScene] = useState<1 | 2 | 3 | 4 | 5>(1);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Password strength logic
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'Awaiting input', statusClass: 'text-[#5e5e5c]' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;
    if (pass.length >= 12 && /[A-Z]/.test(pass) && /[^A-Za-z0-9]/.test(pass)) score++;

    if (score === 1) return { score: 1, label: 'Basic', statusClass: 'text-[#8d706b]' };
    if (score === 2) return { score: 2, label: 'Robust', statusClass: 'text-[#ad2b19]' };
    return { score: 3, label: 'Fortified', statusClass: 'text-[#ad2b19] font-semibold' };
  };

  const pwdStrength = getPasswordStrength(signUpPassword);

  // Auto-redirect if user already has an active session
  useEffect(() => {
    if (currentUser) {
      const student = studentProfile || mockStore.getStudent(currentUser.uid);
      if (!student || !student.onboardingCompleted) {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    }
  }, [currentUser, studentProfile, navigate]);

  // Handle escape key to skip
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isLoggedIn) {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoggedIn]);

  const handleSkip = useCallback(() => {
    const student = studentProfile || (currentUser ? mockStore.getStudent(currentUser.uid) : null);
    if (!student || !student.onboardingCompleted) {
      navigate('/onboarding');
    } else {
      navigate('/dashboard');
    }
  }, [navigate, studentProfile, currentUser]);

  // Fallback safety: only if the full video hangs or fails to fire onEnded
  useEffect(() => {
    if (isLoggedIn) {
      const fallbackTimer = setTimeout(() => {
        handleSkip();
      }, 8500);
      return () => clearTimeout(fallbackTimer);
    }
  }, [isLoggedIn, handleSkip]);

  // Sign in submit
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(signInEmail, signInPassword);
      const namePart = signInEmail.split('@')[0];
      const cleanName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      setLoggedInName(cleanName || 'Innovator');
      setIsLoggedIn(true);
    } catch (err: any) {
      setError(err?.message || 'Invalid credentials. Please verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  // Sign up submit
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      await register(signUpEmail, signUpPassword, signUpName);
      setLoggedInName(signUpName || 'Innovator');
      setIsLoggedIn(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to create student account.');
    } finally {
      setSubmitting(false);
    }
  };

  // Reset password submit with real Firebase Authentication
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setSubmitting(true);
    setError(null);
    try {
      await resetPassword(resetEmail);
      setResetSent(true);
    } catch (err: any) {
      setError(err?.message || 'Could not send password reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  // Video time tracker
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const t = video.currentTime;
    const dur = video.duration || 6.0;
    setVideoTime(t);
    setVideoDuration(dur);

    if (t < 1.2) {
      setCurrentScene(1);
    } else if (t < 2.8) {
      setCurrentScene(2);
    } else if (t < 4.2) {
      setCurrentScene(3);
    } else if (t < 5.5) {
      setCurrentScene(4);
    } else {
      setCurrentScene(5);
    }
  };

  const handleVideoEnded = () => {
    handleSkip();
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const videoProgress = videoDuration > 0 ? (videoTime / videoDuration) * 100 : 0;

  return (
    <div style={{
      backgroundColor: '#fbf9f1',
      color: '#1b1c17',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
    }}>
      {/* Main Canvas Wrapper */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        width: '100%',
        maxWidth: '1440px',
        margin: '0 auto',
        minHeight: '100vh',
      }}
      className="stitch-main-layout"
      >
        {/* ========================================================= */}
        {/* LEFT PANEL: Multi-View Authentication Engine              */}
        {/* ========================================================= */}
        <section style={{
          width: isLoggedIn ? '40%' : '50%',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#fbf9f1',
          borderRight: '1px solid #e4e3db',
          transition: 'width 0.4s ease',
        }}
        className="stitch-left-panel"
        >
          <div style={{ width: '100%', maxWidth: '420px', margin: '0 auto' }}>
            
            {/* PRE-LOGIN VIEW */}
            {!isLoggedIn ? (
              <>
                {/* Tab Switcher */}
                <div style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px',
                  backgroundColor: '#f5f4ec',
                  borderRadius: '8px',
                  border: '1px solid #e4e3db',
                  marginBottom: '28px',
                }}>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('signin'); setError(null); }}
                    style={{
                      flex: 1,
                      padding: '7px 0',
                      textAlign: 'center',
                      fontSize: '12px',
                      fontWeight: activeTab === 'signin' ? 600 : 500,
                      borderRadius: '6px',
                      transition: 'all 0.15s ease',
                      backgroundColor: activeTab === 'signin' ? '#ffffff' : 'transparent',
                      color: activeTab === 'signin' ? '#1b1c17' : '#5e5e5c',
                      boxShadow: activeTab === 'signin' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                    }}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('signup'); setError(null); }}
                    style={{
                      flex: 1,
                      padding: '7px 0',
                      textAlign: 'center',
                      fontSize: '12px',
                      fontWeight: activeTab === 'signup' ? 600 : 500,
                      borderRadius: '6px',
                      transition: 'all 0.15s ease',
                      backgroundColor: activeTab === 'signup' ? '#ffffff' : 'transparent',
                      color: activeTab === 'signup' ? '#1b1c17' : '#5e5e5c',
                      boxShadow: activeTab === 'signup' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                    }}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('reset'); setError(null); setResetSent(false); }}
                    style={{
                      flex: 1,
                      padding: '7px 0',
                      textAlign: 'center',
                      fontSize: '12px',
                      fontWeight: activeTab === 'reset' ? 600 : 500,
                      borderRadius: '6px',
                      transition: 'all 0.15s ease',
                      backgroundColor: activeTab === 'reset' ? '#ffffff' : 'transparent',
                      color: activeTab === 'reset' ? '#1b1c17' : '#5e5e5c',
                      boxShadow: activeTab === 'reset' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                    }}
                  >
                    Reset Password
                  </button>
                </div>

                {error && (
                  <div style={{
                    backgroundColor: '#ffdad6',
                    border: '1px solid #ba1a1a',
                    color: '#93000a',
                    padding: '10px 14px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '18px',
                  }}>
                    <AlertCircle size={15} />
                    <span>{error}</span>
                  </div>
                )}

                {/* 1. SIGN IN TAB */}
                {activeTab === 'signin' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ marginBottom: '4px' }}>
                      <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#1b1c17', letterSpacing: '-0.01em', lineHeight: '30px' }}>
                        Welcome back
                      </h2>
                      <p style={{ fontSize: '13px', color: '#5e5e5c', marginTop: '2px' }}>
                        Sign in to continue building something great.
                      </p>
                    </div>

                    {/* Continue with Google */}
                    <button
                      type="button"
                      onClick={() => { setError("Please sign in or create an account using your email and password below."); }}
                      style={{
                        width: '100%',
                        height: '42px',
                        padding: '0 16px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e4e3db',
                        color: '#1b1c17',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        cursor: 'pointer',
                        transition: 'border-color 0.15s ease',
                      }}
                    >
                      <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                      </svg>
                      <span>Continue with Google</span>
                    </button>

                    {/* Divider */}
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '4px 0' }}>
                      <div style={{ width: '100%', borderTop: '1px solid #e4e3db' }} />
                      <span style={{
                        position: 'absolute',
                        backgroundColor: '#fbf9f1',
                        padding: '0 12px',
                        fontSize: '11px',
                        fontFamily: '"JetBrains Mono", monospace',
                        color: '#5e5e5c',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}>
                        or continue with email
                      </span>
                    </div>

                    {/* Sign In Form */}
                    <form onSubmit={handleSignInSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1b1c17', marginBottom: '6px' }}>
                          Email address
                        </label>
                        <input
                          type="email"
                          required
                          value={signInEmail}
                          onChange={e => setSignInEmail(e.target.value)}
                          placeholder="xxxxxx@psgitech.ac.in"
                          style={{
                            width: '100%',
                            height: '44px',
                            padding: '0 14px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #8d706b',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#1b1c17',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <label style={{ fontSize: '13px', fontWeight: 500, color: '#1b1c17' }}>
                            Password
                          </label>
                          <button
                            type="button"
                            onClick={() => setActiveTab('reset')}
                            style={{ fontSize: '12px', color: '#ad2b19', fontWeight: 500, cursor: 'pointer' }}
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div style={{ position: 'relative' }}>
                          <input
                            type={showSignInPassword ? 'text' : 'password'}
                            required
                            value={signInPassword}
                            onChange={e => setSignInPassword(e.target.value)}
                            placeholder="••••••••••••"
                            style={{
                              width: '100%',
                              height: '44px',
                              padding: '0 40px 0 14px',
                              backgroundColor: '#ffffff',
                              border: '1px solid #8d706b',
                              borderRadius: '4px',
                              fontSize: '14px',
                              color: '#1b1c17',
                              outline: 'none',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignInPassword(!showSignInPassword)}
                            style={{
                              position: 'absolute',
                              right: '10px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: '#5e5e5c',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                              {showSignInPassword ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          id="remember-me"
                          type="checkbox"
                          style={{ width: '16px', height: '16px', borderRadius: '4px', accentColor: '#1b1c17' }}
                        />
                        <label htmlFor="remember-me" style={{ fontSize: '13px', color: '#5e5e5c', cursor: 'pointer' }}>
                          Remember me on this machine
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        style={{
                          width: '100%',
                          height: '42px',
                          backgroundColor: '#1b1c17',
                          color: '#ffffff',
                          fontSize: '13px',
                          fontWeight: 500,
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          marginTop: '4px',
                          transition: 'background-color 0.15s ease',
                        }}
                      >
                        <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_forward</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExploreAsGuest}
                        style={{
                          width: '100%',
                          height: '42px',
                          backgroundColor: '#ffffff',
                          color: '#1b1c17',
                          border: '1px solid #8d706b',
                          fontSize: '13px',
                          fontWeight: 500,
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <span>Explore as Guest</span>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>explore</span>
                      </button>
                      <p style={{ textAlign: 'center', fontSize: '11px', color: '#5e5e5c', marginTop: '-6px' }}>
                        View teams, projects, and talent discovery without signing in.
                      </p>
                    </form>

                    <p style={{ textAlign: 'center', fontSize: '13px', color: '#5e5e5c', paddingTop: '4px' }}>
                      New to HackMate?{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTab('signup')}
                        style={{ color: '#ad2b19', fontWeight: 500, cursor: 'pointer' }}
                      >
                        Create an account
                      </button>
                    </p>
                  </div>
                )}

                {/* 2. CREATE ACCOUNT TAB */}
                {activeTab === 'signup' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ marginBottom: '2px' }}>
                      <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#1b1c17', letterSpacing: '-0.01em', lineHeight: '30px' }}>
                        Create your builder account
                      </h2>
                      <p style={{ fontSize: '13px', color: '#5e5e5c', marginTop: '2px' }}>
                        Join thousands of engineers, designers, and founders.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => { setError("Please sign up with email and password below."); }}
                      style={{
                        width: '100%',
                        height: '42px',
                        padding: '0 16px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e4e3db',
                        color: '#1b1c17',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        cursor: 'pointer',
                      }}
                    >
                      <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                      </svg>
                      <span>Sign up with Google</span>
                    </button>

                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: '100%', borderTop: '1px solid #e4e3db' }} />
                      <span style={{
                        position: 'absolute',
                        backgroundColor: '#fbf9f1',
                        padding: '0 12px',
                        fontSize: '11px',
                        fontFamily: '"JetBrains Mono", monospace',
                        color: '#5e5e5c',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}>
                        or sign up with email
                      </span>
                    </div>

                    <form onSubmit={handleSignUpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1b1c17', marginBottom: '6px' }}>
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={signUpName}
                          onChange={e => setSignUpName(e.target.value)}
                          placeholder="Riya"
                          style={{
                            width: '100%',
                            height: '44px',
                            padding: '0 14px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #8d706b',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#1b1c17',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1b1c17', marginBottom: '6px' }}>
                          Email address
                        </label>
                        <input
                          type="email"
                          required
                          value={signUpEmail}
                          onChange={e => setSignUpEmail(e.target.value)}
                          placeholder="xxxxxx@psgitech.ac.in"
                          style={{
                            width: '100%',
                            height: '44px',
                            padding: '0 14px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #8d706b',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#1b1c17',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1b1c17', marginBottom: '6px' }}>
                          Set Password
                        </label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type={showSignUpPassword ? 'text' : 'password'}
                            required
                            value={signUpPassword}
                            onChange={e => setSignUpPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            style={{
                              width: '100%',
                              height: '44px',
                              padding: '0 40px 0 14px',
                              backgroundColor: '#ffffff',
                              border: '1px solid #8d706b',
                              borderRadius: '4px',
                              fontSize: '14px',
                              color: '#1b1c17',
                              outline: 'none',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                            style={{
                              position: 'absolute',
                              right: '10px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: '#5e5e5c',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                              {showSignUpPassword ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>

                        {/* Password strength bar */}
                        <div style={{ marginTop: '8px' }}>
                          <div style={{ width: '100%', height: '4px', backgroundColor: '#e4e3db', borderRadius: '999px', overflow: 'hidden', display: 'flex' }}>
                            <div style={{
                              width: '33.33%',
                              height: '100%',
                              backgroundColor: pwdStrength.score >= 1 ? (pwdStrength.score === 1 ? '#8d706b' : '#ad2b19') : 'transparent',
                              transition: 'background-color 0.2s',
                            }} />
                            <div style={{
                              width: '33.33%',
                              height: '100%',
                              borderLeft: '1px solid #fbf9f1',
                              backgroundColor: pwdStrength.score >= 2 ? '#ad2b19' : 'transparent',
                              transition: 'background-color 0.2s',
                            }} />
                            <div style={{
                              width: '33.33%',
                              height: '100%',
                              borderLeft: '1px solid #fbf9f1',
                              backgroundColor: pwdStrength.score >= 3 ? '#ad2b19' : 'transparent',
                              transition: 'background-color 0.2s',
                            }} />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontFamily: '"JetBrains Mono", monospace', color: '#5e5e5c', marginTop: '4px' }}>
                            <span>Password requirements: 8+ chars, 1 number</span>
                            <span className={pwdStrength.statusClass}>{pwdStrength.label}</span>
                          </div>
                        </div>
                      </div>

                      <p style={{ fontSize: '12px', color: '#5e5e5c', lineHeight: 1.5, marginTop: '2px' }}>
                        By creating an account, you agree to the HackMate{' '}
                        <a href="#" style={{ color: '#1b1c17', textDecoration: 'underline' }}>Terms of Service</a> and{' '}
                        <a href="#" style={{ color: '#1b1c17', textDecoration: 'underline' }}>Code of Conduct</a>.
                      </p>

                      <button
                        type="submit"
                        disabled={submitting}
                        style={{
                          width: '100%',
                          height: '42px',
                          backgroundColor: '#1b1c17',
                          color: '#ffffff',
                          fontSize: '13px',
                          fontWeight: 500,
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          marginTop: '4px',
                        }}
                      >
                        <span>{submitting ? 'Creating account...' : 'Create account'}</span>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_forward</span>
                      </button>
                    </form>

                    <p style={{ textAlign: 'center', fontSize: '13px', color: '#5e5e5c', paddingTop: '2px' }}>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTab('signin')}
                        style={{ color: '#ad2b19', fontWeight: 500, cursor: 'pointer' }}
                      >
                        Sign in
                      </button>
                    </p>
                  </div>
                )}

                {/* 3. RESET PASSWORD TAB */}
                {activeTab === 'reset' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ marginBottom: '4px' }}>
                      <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#1b1c17', letterSpacing: '-0.01em', lineHeight: '30px' }}>
                        Reset your password
                      </h2>
                      <p style={{ fontSize: '13px', color: '#5e5e5c', marginTop: '2px' }}>
                        Enter your verified account email. We will dispatch an authenticated recovery sequence.
                      </p>
                    </div>

                    {resetSent ? (
                      <div style={{
                        padding: '16px',
                        backgroundColor: '#f0eee6',
                        border: '1px solid #e4e3db',
                        borderRadius: '8px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ad2b19', fontSize: '13px', fontWeight: 600 }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>mark_email_read</span>
                          <span>Check your inbox</span>
                        </div>
                        <p style={{ fontSize: '13px', color: '#5e5e5c' }}>
                          If an account is associated with that email, we've sent password reset instructions and a direct magic token.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#1b1c17', marginBottom: '6px' }}>
                            Registered email address
                          </label>
                          <input
                            type="email"
                            required
                            value={resetEmail}
                            onChange={e => setResetEmail(e.target.value)}
                            placeholder="alex@builder.dev"
                            style={{
                              width: '100%',
                              height: '42px',
                              padding: '0 12px',
                              backgroundColor: '#ffffff',
                              border: '1px solid #e4e3db',
                              borderRadius: '4px',
                              fontSize: '14px',
                              color: '#1b1c17',
                              outline: 'none',
                            }}
                          />
                        </div>

                        <button
                          type="submit"
                          style={{
                            width: '100%',
                            height: '42px',
                            backgroundColor: '#1b1c17',
                            color: '#ffffff',
                            fontSize: '13px',
                            fontWeight: 500,
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          <span>Send reset link</span>
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>send</span>
                        </button>
                      </form>
                    )}

                    <div style={{ textAlign: 'center', paddingTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => setActiveTab('signin')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: '#5e5e5c',
                          fontSize: '12px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_back</span>
                        <span>Return to sign in</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* POST-LOGIN CONSOLE IN LEFT PANEL */
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  width: 'fit-content',
                }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', boxShadow: '0 0 8px #10B981' }} />
                  <span style={{ fontSize: '11px', fontFamily: '"JetBrains Mono", monospace', fontWeight: 600, color: '#065F46' }}>
                    SESSION AUTHENTICATED
                  </span>
                </div>

                <div>
                  <h1 className="font-serif" style={{ fontSize: '30px', fontWeight: 500, color: '#1b1c17', lineHeight: 1.25 }}>
                    Welcome, {loggedInName}
                  </h1>
                  <p style={{ fontSize: '14px', color: '#5e5e5c', marginTop: '6px', lineHeight: 1.5 }}>
                    Your collaborative workspace is initializing. Watch your innovation sequence on the right.
                  </p>
                </div>

                {/* Live Progress Bar */}
                <div style={{
                  backgroundColor: '#f5f4ec',
                  borderRadius: '8px',
                  padding: '14px 16px',
                  border: '1px solid #e4e3db',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontFamily: '"JetBrains Mono", monospace', color: '#5e5e5c', marginBottom: '8px' }}>
                    <span>SYNERGY ENGINE</span>
                    <span>{Math.round(videoProgress)}%</span>
                  </div>
                  <div style={{ height: '4px', backgroundColor: '#e4e3db', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${videoProgress}%`, backgroundColor: '#ad2b19', transition: 'width 0.1s linear' }} />
                  </div>
                </div>

                {/* Steps List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { s: 1, title: 'Stream Initialized', desc: 'Secure connection active' },
                    { s: 2, title: 'The Seed', desc: 'Solitary idea in motion' },
                    { s: 3, title: 'Warp Influx', desc: 'Gravitating complementary minds' },
                    { s: 4, title: 'Celestial Iris Bloom', desc: 'Alone Imagine, Together Innovate' },
                    { s: 5, title: 'Dashboard Ready', desc: 'Transitioning to sprint workspace' },
                  ].map(item => {
                    const isActive = currentScene === item.s;
                    const isDone = currentScene > item.s;
                    return (
                      <div
                        key={item.s}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          backgroundColor: isActive ? '#ffffff' : 'transparent',
                          border: isActive ? '1px solid #e4e3db' : '1px solid transparent',
                          boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.04)' : 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: isDone ? '#10B981' : isActive ? '#ad2b19' : '#dcdad2',
                        }} />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '12px', fontWeight: isActive ? 600 : 500, color: isActive ? '#1b1c17' : '#5e5e5c' }}>
                            {item.title}
                          </span>
                        </div>
                        {isDone && <CheckCircle2 size={14} color="#10B981" />}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleSkip}
                  style={{
                    width: '100%',
                    height: '42px',
                    backgroundColor: '#1b1c17',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 500,
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    marginTop: '6px',
                  }}
                >
                  <span>Skip to Dashboard</span>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_forward</span>
                </button>
              </motion.div>
            )}
          </div>
        </section>

        {/* ========================================================= */}
        {/* RIGHT PANEL: Visual Proof (Pre-Login Image)               */}
        {/* ========================================================= */}
        <section style={{
          width: '50%',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(245, 244, 236, 0.5)',
        }}
        className="stitch-right-panel"
        >
          {/* Visual Container */}
          <div style={{
            width: '100%',
            height: '100%',
            minHeight: '520px',
            maxHeight: '680px',
            overflow: 'hidden',
            border: '1px solid #e4e3db',
            backgroundColor: '#ffffff',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '16px',
            position: 'relative',
          }}>
            <img
              alt="Gravitational lensing black hole data stream"
              src="/welcome-thumb.jpg"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'contrast(1.05)',
                borderRadius: '16px',
                display: 'block',
              }}
            />
          </div>
        </section>
      </main>

      {/* ========================================================= */}
      {/* FULLSCREEN LANDSCAPE VIDEO TAKEOVER (Fills 1280x1024 Screen) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isLoggedIn && (
          <motion.div
            key="fullscreen-video-takeover"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              width: '100vw',
              height: '100vh',
              zIndex: 9999,
              backgroundColor: '#070707',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {/* The Exact Video Occupying 100% of the Laptop Screen */}
            <video
              ref={videoRef}
              src="/welcome-video.mp4"
              poster="/welcome-thumb.jpg"
              autoPlay
              muted={isMuted}
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleVideoEnded}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                objectFit: 'cover',
                objectPosition: 'center center',
                filter: 'contrast(1.1) brightness(1.02)',
              }}
            />

            {/* Ambient Dark Radial Edge Vignette */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at center, rgba(7, 7, 7, 0) 45%, rgba(7, 7, 7, 0.6) 80%, #070707 100%)',
              pointerEvents: 'none',
              zIndex: 2,
            }} />

            {/* Top 2px Terracotta Progress Bar */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '3px',
              width: `${videoProgress}%`,
              backgroundColor: '#E8593A',
              boxShadow: '0 0 12px #E8593A',
              zIndex: 30,
              transition: 'width 0.1s linear',
            }} />

            {/* Fullscreen Video Top HUD: Telemetry, Audio Toggle & Skip Button */}
            <div style={{
              position: 'absolute',
              top: '28px',
              left: '32px',
              right: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 20,
            }}>
              {/* Telemetry Badge */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(0, 0, 0, 0.65)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '11px',
                fontFamily: '"JetBrains Mono", monospace',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                letterSpacing: '0.04em',
              }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#E8593A', boxShadow: '0 0 8px #E8593A' }} />
                <span>
                  {currentScene === 1 && 'AUTHENTICATED // STREAM INITIALIZED'}
                  {currentScene === 2 && 'PHASE 01 // THE SEED'}
                  {currentScene === 3 && 'PHASE 02 // WARP INFLUX'}
                  {currentScene === 4 && 'PHASE 03 // CELESTIAL IRIS'}
                  {currentScene === 5 && 'ENTERING DASHBOARD'}
                </span>
              </div>

              {/* Action Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* 4K Quality Badge */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(0, 0, 0, 0.65)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  padding: '5px 11px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontWeight: 600,
                  color: '#ffffff',
                  letterSpacing: '0.04em',
                }}>
                  <span style={{
                    backgroundColor: '#E8593A',
                    color: '#ffffff',
                    padding: '1px 5px',
                    borderRadius: '3px',
                    fontWeight: 700,
                    fontSize: '10px',
                    letterSpacing: '0.05em',
                  }}>
                    4K
                  </span>
                  <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>2160P UHD</span>
                </div>

                <button
                  type="button"
                  onClick={toggleMute}
                  title={isMuted ? 'Unmute' : 'Mute'}
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.65)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    color: '#ffffff',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.65)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.22)',
                    color: '#ffffff',
                    padding: '8px 18px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>Skip to Dashboard</span>
                  <span style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    padding: '2px 5px',
                    borderRadius: '4px',
                    marginLeft: '2px',
                  }}>
                    ESC
                  </span>
                </button>
              </div>
            </div>

            {/* Central Synchronized Storyboard Overlay */}
            <div style={{
              position: 'relative',
              zIndex: 15,
              width: '100%',
              maxWidth: '860px',
              padding: '0 24px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}>
              <AnimatePresence mode="wait">
                {/* Scene 1: Transition */}
                {currentScene === 1 && (
                  <motion.div
                    key="fs-sub-1"
                    initial={{ opacity: 0, y: 12, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 1.05 }}
                    transition={{ duration: 0.4 }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                  >
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '14px',
                      backgroundColor: 'rgba(18, 18, 18, 0.85)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '14px',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                    }}>
                      <span style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '20px', fontFamily: '"JetBrains Mono", monospace' }}>
                        H
                      </span>
                    </div>
                    <p style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '13px', color: 'rgba(255, 255, 255, 0.85)', letterSpacing: '0.04em' }}>
                      Authentication confirmed. Entering HackMate...
                    </p>
                  </motion.div>
                )}

                {/* Scene 2: The Idea */}
                {currentScene === 2 && (
                  <motion.div
                    key="fs-sub-2"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.06 }}
                    transition={{ duration: 0.5 }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                  >
                    <motion.div
                      animate={{ scale: [1, 1.25, 1], opacity: 1 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        backgroundColor: '#E8593A',
                        boxShadow: '0 0 28px #E8593A, 0 0 60px rgba(232, 89, 58, 0.6)',
                        marginBottom: '20px',
                      }}
                    />
                    <h2 className="font-serif" style={{
                      fontSize: 'clamp(32px, 4.5vw, 44px)',
                      fontWeight: 400,
                      fontStyle: 'italic',
                      color: '#FAF7F2',
                      marginBottom: '8px',
                      textShadow: '0 2px 20px rgba(0, 0, 0, 0.9)',
                    }}>
                      "Alone, you imagine..."
                    </h2>
                    <p style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: '13px',
                      color: 'rgba(255, 255, 255, 0.7)',
                      letterSpacing: '0.04em',
                      textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
                    }}>
                      Every breakthrough starts as a solitary idea in motion.
                    </p>
                  </motion.div>
                )}

                {/* Scene 3: Connection */}
                {currentScene === 3 && (
                  <motion.div
                    key="fs-sub-3"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.45 }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                  >
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: 'rgba(232, 89, 58, 0.22)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(232, 89, 58, 0.45)',
                      padding: '6px 16px',
                      borderRadius: '999px',
                      marginBottom: '16px',
                    }}>
                      <Sparkles size={13} color="#E8593A" />
                      <span style={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#FFA18C',
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                      }}>
                        Neural Synergy // 5-Factor Alignment (98.6%)
                      </span>
                    </div>

                    <h2 className="font-serif" style={{
                      fontSize: 'clamp(34px, 5vw, 48px)',
                      fontWeight: 500,
                      color: '#FAF7F2',
                      marginBottom: '16px',
                      textShadow: '0 4px 28px rgba(0, 0, 0, 0.9)',
                    }}>
                      Gravitating Minds Together.
                    </h2>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                      {['AI / ML Engineer', 'Product Designer', 'Systems & Cloud', 'Full-Stack Lead'].map((role) => (
                        <span
                          key={role}
                          style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            backgroundColor: 'rgba(255, 255, 255, 0.12)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255, 255, 255, 0.22)',
                            padding: '6px 14px',
                            borderRadius: '999px',
                            color: '#FAF7F2',
                            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
                          }}
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Scene 4: The Reveal */}
                {currentScene === 4 && (
                  <motion.div
                    key="fs-sub-4"
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.55 }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
                      <div style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '16px',
                        backgroundColor: 'rgba(18, 18, 18, 0.92)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 12px 32px rgba(232, 89, 58, 0.35)',
                      }}>
                        <span style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '22px', fontFamily: '"JetBrains Mono", monospace' }}>
                          H
                        </span>
                      </div>
                      <span style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px', color: '#FFFFFF', textShadow: '0 2px 20px rgba(0, 0, 0, 0.8)' }}>
                        hackmate<span style={{ color: '#E8593A' }}>.</span>
                      </span>
                    </div>

                    <h1 className="font-serif" style={{
                      fontSize: 'clamp(34px, 5.2vw, 50px)',
                      fontWeight: 500,
                      color: '#FAF7F2',
                      lineHeight: 1.25,
                      marginBottom: '12px',
                      letterSpacing: '-0.02em',
                      textShadow: '0 4px 30px rgba(0, 0, 0, 0.95)',
                    }}>
                      Alone, You Imagine.{' '}
                      <span style={{ fontStyle: 'italic', color: '#E8593A' }}>
                        Together, You Innovate.
                      </span>
                    </h1>

                    <p style={{ fontSize: '15px', color: 'rgba(255, 255, 255, 0.85)', letterSpacing: '0.02em', textShadow: '0 2px 14px rgba(0, 0, 0, 0.9)' }}>
                      Welcome back, <strong style={{ color: '#FFFFFF' }}>{loggedInName}</strong>. Your sprint workspace is ready.
                    </p>
                  </motion.div>
                )}

                {/* Scene 5: Launching Dashboard */}
                {currentScene === 5 && (
                  <motion.div
                    key="fs-sub-5"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.04 }}
                    transition={{ duration: 0.35 }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      backgroundColor: 'rgba(255, 255, 255, 0.14)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      padding: '12px 28px',
                      borderRadius: '999px',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                    }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10B981', boxShadow: '0 0 10px #10B981' }} />
                      <span style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>
                        Entering Dashboard
                      </span>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#FFFFFF' }}>arrow_forward</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Footer Telemetry */}
            <div style={{
              position: 'absolute',
              bottom: '24px',
              left: 0,
              right: 0,
              textAlign: 'center',
              zIndex: 20,
            }}>
              <p style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.45)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}>
                HackMate Collaboration Protocol v2.4 • 5-Factor Synergy
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
