import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PostLoginWelcome } from '../components/animation/PostLoginWelcome';
import { Play, RotateCcw, Sparkles, Layers, Sliders, ArrowRight } from 'lucide-react';

export const WelcomePreviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [testName, setTestName] = useState('Dhiya');
  const [playCount, setPlayCount] = useState(1);

  const handleLaunch = () => {
    setPlayCount(c => c + 1);
    setIsPlaying(true);
  };

  const handleComplete = () => {
    setIsPlaying(false);
  };

  return (
    <div style={{ minHeight: 'calc(100vh - var(--header-height) - 100px)', padding: '40px 24px' }}>
      <div className="container-custom" style={{ maxWidth: '960px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'var(--accent-terracotta-subtle)',
            color: 'var(--accent-terracotta)',
            padding: '4px 12px',
            borderRadius: 'var(--radius-pill)',
            fontSize: '12px',
            fontWeight: 700,
            marginBottom: '12px',
            letterSpacing: '0.04em'
          }}>
            <Sparkles size={13} />
            <span>CINEMATIC ONBOARDING SUITE</span>
          </div>
          <h1 className="font-serif" style={{ fontSize: '36px', fontWeight: 500, color: 'var(--text-main)' }}>
            Cinematic Post-Login Welcome Experience
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginTop: '8px', maxWidth: '700px', lineHeight: 1.6 }}>
            Featuring the exact gravitational code-singularity video from your reference, synchronized with HackMate's 
            editorial typography, collaborative narrative, and seamless dashboard transition.
          </p>
        </div>

        {/* Video Preview Stage Card */}
        <div style={{
          backgroundColor: '#0D0D0C',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          border: '1px solid var(--border-dark)',
          boxShadow: 'var(--shadow-dark)',
          position: 'relative',
          minHeight: '440px',
          marginBottom: '32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          backgroundImage: 'radial-gradient(circle at center, rgba(232, 89, 58, 0.12) 0%, rgba(13, 13, 12, 0.95) 75%), url(/welcome-thumb.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '48px 24px'
        }}>
          {/* Centered Play Button */}
          <button
            onClick={handleLaunch}
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent-terracotta)',
              border: '4px solid rgba(255, 255, 255, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 0 40px rgba(232, 89, 58, 0.65), 0 12px 32px rgba(0, 0, 0, 0.6)',
              cursor: 'pointer',
              marginBottom: '24px',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              transform: 'scale(1)',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <Play size={36} fill="#FFFFFF" style={{ marginLeft: '4px' }} />
          </button>

          <h2 className="font-serif" style={{ fontSize: '28px', fontWeight: 500, color: '#FAF7F2', marginBottom: '8px', textShadow: '0 2px 14px rgba(0,0,0,0.8)' }}>
            Play Fullscreen Welcome Animation
          </h2>
          <p style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.75)', maxWidth: '440px', lineHeight: 1.5, marginBottom: '24px', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
            Plays the exact video sequence with synchronized HackMate branding, headline reveals, and dashboard handoff.
          </p>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={handleLaunch}
              className="pill-button-primary"
              style={{ padding: '11px 26px', gap: '8px' }}
            >
              <Play size={15} fill="#FFFFFF" />
              <span>Launch Experience</span>
            </button>
            <button
              onClick={() => navigate('/login')}
              className="pill-button-outline"
              style={{ color: '#FFFFFF', borderColor: 'rgba(255, 255, 255, 0.3)', padding: '11px 22px' }}
            >
              <span>Test From Login Page</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Fullscreen Video Overlay when Playing */}
        {isPlaying && (
          <PostLoginWelcome
            key={playCount}
            userName={testName}
            onComplete={handleComplete}
            isStandalonePreview={true}
          />
        )}

        {/* Controls Card */}
        <div className="card-white" style={{ padding: '28px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <Sliders size={18} color="var(--accent-terracotta)" />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
              Motion Configuration & Test Variables
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            {/* Persona Name */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Personalized Test Name
              </label>
              <input
                type="text"
                value={testName}
                onChange={e => setTestName(e.target.value)}
                placeholder="Enter name (e.g. Dhiya, Alex)"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light-strong)',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            {/* Quick Actions */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Trigger Action
              </label>
              <button
                type="button"
                onClick={handleLaunch}
                className="pill-button-dark"
                style={{ width: '100%', padding: '10px 18px', gap: '8px', fontSize: '13px' }}
              >
                <RotateCcw size={14} />
                <span>Trigger Fullscreen Sequence</span>
              </button>
            </div>
          </div>
        </div>

        {/* Storyboard Architecture Guide */}
        <div className="card-white" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Layers size={18} color="var(--accent-terracotta)" />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
              Exact Video Synchronized Storyboard
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div style={{ backgroundColor: 'var(--bg-page-subtle)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', fontFamily: 'var(--font-mono)' }}>SCENE 01 // 0.0s – 1.2s</div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '6px 0 4px', color: 'var(--text-main)' }}>The Seamless Transition</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Authentication verified. The login card dissolves into the dark gravitational field with the exact video starting playback.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-page-subtle)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', fontFamily: 'var(--font-mono)' }}>SCENE 02 // 1.2s – 2.8s</div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '6px 0 4px', color: 'var(--text-main)' }}>The Idea (Individual Spark)</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Streams of code curve around the event horizon. Narrative reveals: <em>"Collaboration meets innovation..."</em> with a pulsing terracotta spark.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-page-subtle)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', fontFamily: 'var(--font-mono)' }}>SCENE 03 // 2.8s – 4.2s</div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '6px 0 4px', color: 'var(--text-main)' }}>Connection (Warp Acceleration)</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Code lines accelerate into radial streaks. Teammate affinity lock badges (AI/ML, Design, Systems, Frontend) align in synergy.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-page-subtle)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', fontFamily: 'var(--font-mono)' }}>SCENE 04 // 4.2s – 5.5s</div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '6px 0 4px', color: 'var(--text-main)' }}>The Reveal (Celestial Iris Bloom)</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                The singularity blooms into a fiery celestial iris, revealing the HackMate emblem, wordmark, and <strong>"Collaboration Meets Innovation."</strong>
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-page-subtle)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', fontFamily: 'var(--font-mono)' }}>SCENE 05 // 5.5s – 6.0s</div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '6px 0 4px', color: 'var(--text-main)' }}>Enter The Platform</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                The video and welcome layer dissolve seamlessly into the live HackMate dashboard, completing the onboarding moment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
