import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, X, FastForward, Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface PostLoginWelcomeProps {
  userName?: string;
  onComplete: () => void;
  autoPlayDuration?: number; // fallback duration if needed
  isStandalonePreview?: boolean;
}

export const PostLoginWelcome: React.FC<PostLoginWelcomeProps> = ({
  userName = 'Innovator',
  onComplete,
  isStandalonePreview = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(6.0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [currentScene, setCurrentScene] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Check prefers-reduced-motion
  useEffect(() => {
    const isPrefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(isPrefersReduced);

    if (isPrefersReduced) {
      const timer = setTimeout(() => {
        handleSkip();
      }, 1600);
      return () => clearTimeout(timer);
    }
  }, []);

  // Handle escape key to skip
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSkip = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onComplete();
    }, 280);
  }, [onComplete]);

  // Handle video playback events
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const t = video.currentTime;
    const dur = video.duration || 6.0;
    setCurrentTime(t);
    setDuration(dur);

    // Map exact video timestamp to storyboard scenes:
    // Video breakdown:
    // 0.0s - 1.2s: Initial event horizon with swirling code curvature
    // 1.2s - 2.8s: Camera pull towards the singularity core
    // 2.8s - 4.2s: Code streaks accelerate radially inward (warp velocity)
    // 4.2s - 5.5s: Singularity blooms into fiery cosmic iris / portal
    // 5.5s - 6.0s: Transition into dashboard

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

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 9999,
        backgroundColor: '#070707',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Exact Video Player with High-Fidelity Cinematic Vignette */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          zIndex: 1,
        }}
      >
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
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            maxHeight: '100vh',
            maxWidth: '100vw',
            filter: 'contrast(1.08) brightness(1.02)',
          }}
        />

        {/* Ambient Dark Vignette around edges to seamlessly blend video with viewport */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at center, rgba(7, 7, 7, 0) 45%, rgba(7, 7, 7, 0.65) 80%, #070707 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Top Header Controls: Telemetry, Audio, and Accessible Skip Button */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        {/* Status Telemetry */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#E8593A',
              boxShadow: '0 0 10px #E8593A',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.7)',
            }}
          >
            {currentScene === 1 && 'Authentication Verified // Stream Initialized'}
            {currentScene === 2 && 'Phase 01 // The Individual Seed'}
            {currentScene === 3 && 'Phase 02 // Gravitational Synergy'}
            {currentScene === 4 && 'Phase 03 // Innovation Portal'}
            {currentScene === 5 && 'Entering Platform // Dashboard Ready'}
          </span>
        </div>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* 4K UHD Quality Badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            padding: '5px 11px',
            borderRadius: '999px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            fontWeight: 600,
            color: '#FFFFFF',
            letterSpacing: '0.04em',
          }}>
            <span style={{
              backgroundColor: '#E8593A',
              color: '#FFFFFF',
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

          {/* Mute/Unmute toggle */}
          <button
            onClick={toggleMute}
            title={isMuted ? 'Unmute' : 'Mute'}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              color: '#FFFFFF',
              width: '34px',
              height: '34px',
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

          {isStandalonePreview && (
            <button
              onClick={togglePlay}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                color: '#FFFFFF',
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '12px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          )}

          {/* Accessible Skip Button */}
          <button
            onClick={handleSkip}
            className="skip-btn"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              padding: '6px 16px',
              borderRadius: 'var(--radius-pill)',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <span>Skip to Dashboard</span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                padding: '2px 5px',
                borderRadius: '4px',
                marginLeft: '2px',
              }}
            >
              ESC
            </span>
          </button>
        </div>
      </div>

      {/* Top Edge Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: '2px',
          width: `${progressPercent}%`,
          backgroundColor: '#E8593A',
          boxShadow: '0 0 12px #E8593A',
          zIndex: 25,
          transition: 'width 0.1s linear',
        }}
      />

      {/* Central Brand & Narrative Overlay Synchronized to Exact Video */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: '840px',
          padding: '0 24px',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        <AnimatePresence mode="wait">
          {/* SCENE 1: The Transition (0.0s - 1.2s) */}
          {currentScene === 1 && (
            <motion.div
              key="scene-1"
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 1.05 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  backgroundColor: 'rgba(18, 18, 18, 0.85)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '14px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                }}
              >
                <span
                  style={{
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '19px',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  H
                </span>
              </div>
              <p
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  letterSpacing: '0.04em',
                }}
              >
                Authentication confirmed. Entering HackMate...
              </p>
            </motion.div>
          )}

          {/* SCENE 2: The Idea (1.2s - 2.8s) — Code Swirling into Event Horizon */}
          {currentScene === 2 && (
            <motion.div
              key="scene-2"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [1, 1.25, 1], opacity: 1 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: '#E8593A',
                  boxShadow: '0 0 24px #E8593A, 0 0 48px rgba(232, 89, 58, 0.6)',
                  marginBottom: '20px',
                }}
              />
              <h2
                className="font-serif"
                style={{
                  fontSize: 'clamp(30px, 4.5vw, 42px)',
                  fontWeight: 400,
                  fontStyle: 'italic',
                  color: '#FAF7F2',
                  marginBottom: '8px',
                  textShadow: '0 2px 16px rgba(0, 0, 0, 0.8)',
                }}
              >
                "Alone, you imagine..."
              </h2>
              <p
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.65)',
                  letterSpacing: '0.04em',
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)',
                }}
              >
                Every project begins with a single idea in motion.
              </p>
            </motion.div>
          )}

          {/* SCENE 3: Connection (2.8s - 4.2s) — Radial Streaks / Warp Influx */}
          {currentScene === 3 && (
            <motion.div
              key="scene-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'rgba(232, 89, 58, 0.2)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(232, 89, 58, 0.4)',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  marginBottom: '16px',
                }}
              >
                <Sparkles size={13} color="#E8593A" />
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#FFA18C',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  Neural Synergy // 5-Factor Alignment (98.6%)
                </span>
              </div>

              <h2
                className="font-serif"
                style={{
                  fontSize: 'clamp(32px, 4.8vw, 46px)',
                  fontWeight: 500,
                  color: '#FAF7F2',
                  marginBottom: '12px',
                  textShadow: '0 4px 24px rgba(0, 0, 0, 0.85)',
                }}
              >
                Gravitating Minds Together.
              </h2>

              {/* Complementary Role Tags */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                {['AI / ML Engineer', 'Product Designer', 'Systems & Cloud', 'Full-Stack Lead'].map((role) => (
                  <span
                    key={role}
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      backgroundColor: 'rgba(255, 255, 255, 0.12)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-pill)',
                      color: '#FAF7F2',
                    }}
                  >
                    {role}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* SCENE 4: The Reveal (4.2s - 5.5s) — The Cosmic Iris / Portal Opens */}
          {currentScene === 4 && (
            <motion.div
              key="scene-4"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              {/* Official Brand Logo Mark */}
              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  marginBottom: '18px',
                }}
              >
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '16px',
                    backgroundColor: 'rgba(18, 18, 18, 0.9)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 12px 32px rgba(232, 89, 58, 0.35)',
                  }}
                >
                  <span
                    style={{
                      color: '#FFFFFF',
                      fontWeight: 800,
                      fontSize: '22px',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    H
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '34px',
                    fontWeight: 800,
                    letterSpacing: '-1px',
                    color: '#FFFFFF',
                    textShadow: '0 2px 20px rgba(0, 0, 0, 0.8)',
                  }}
                >
                  hackmate<span style={{ color: '#E8593A' }}>.</span>
                </span>
              </motion.div>

              {/* Exact Tagline */}
              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.5 }}
                className="font-serif"
                style={{
                  fontSize: 'clamp(32px, 5vw, 48px)',
                  fontWeight: 500,
                  color: '#FAF7F2',
                  lineHeight: 1.25,
                  marginBottom: '12px',
                  letterSpacing: '-0.02em',
                  textShadow: '0 4px 28px rgba(0, 0, 0, 0.9)',
                }}
              >
                Alone, You Imagine.{' '}
                <span style={{ fontStyle: 'italic', color: '#E8593A' }}>
                  Together, You Innovate.
                </span>
              </motion.h1>

              {/* Personalized Subtext */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.4 }}
                style={{
                  fontSize: '14px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  letterSpacing: '0.02em',
                  textShadow: '0 2px 14px rgba(0, 0, 0, 0.9)',
                }}
              >
                Welcome back, <strong style={{ color: '#FFFFFF' }}>{userName}</strong>. Your workspace is ready.
              </motion.p>
            </motion.div>
          )}

          {/* SCENE 5: Enter the Platform (5.5s - 6.0s) */}
          {currentScene === 5 && (
            <motion.div
              key="scene-5"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  padding: '12px 28px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                }}
              >
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#10B981',
                    boxShadow: '0 0 10px #10B981',
                  }}
                />
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>
                  Entering Dashboard
                </span>
                <ArrowRight size={15} color="#FFFFFF" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Protocol Info */}
      <div
        style={{
          position: 'absolute',
          bottom: '24px',
          left: 0,
          right: 0,
          textAlign: 'center',
          zIndex: 20,
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'rgba(255, 255, 255, 0.45)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          HackMate Collaboration Protocol v2.4 • 5-Factor Synergy
        </p>
      </div>
    </motion.div>
  );
};
