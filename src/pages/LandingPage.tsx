import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FloatingDock } from '../components/common/FloatingDock';
import { TeamCard } from '../components/team/TeamCard';
import { INITIAL_TEAMS, INITIAL_HACKATHONS } from '../services/mockStore';
import { 
  ArrowRight, 
  Sparkles, 
  Users, 
  Trophy, 
  Calendar, 
  Terminal, 
  Compass, 
  ChevronRight,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { currentUser, studentProfile } = useAuth();
  const [selectedTrack, setSelectedTrack] = useState<string>('All Tracks');

  const tracks = [
    'All Tracks',
    'AI & Machine Learning',
    'Web Development',
    'IoT & Embedded Systems'
  ];

  const filteredTeams = selectedTrack === 'All Tracks'
    ? INITIAL_TEAMS
    : INITIAL_TEAMS.filter(t => t.category === selectedTrack);

  return (
    <div style={{ position: 'relative', overflowX: 'hidden' }}>
      
      {/* Main Container */}
      <div className="container-custom" style={{ paddingTop: '24px', paddingBottom: '80px' }}>
        
        {/* ======================================================== */}
        {/* HERO SECTION: Dark Floating Island Matching Figma        */}
        {/* ======================================================== */}
        <section
          className="card-dark"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '56px 48px',
            marginBottom: '48px',
            borderRadius: 'var(--radius-xl)',
            backgroundColor: '#111111',
            border: '1px solid var(--border-dark)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
          }}
        >
          {/* Subtle Ambient Glow */}
          <div style={{
            position: 'absolute',
            top: '-80px',
            right: '-80px',
            width: '450px',
            height: '450px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(232, 89, 58, 0.08) 0%, rgba(0,0,0,0) 70%)',
            pointerEvents: 'none',
            zIndex: 1
          }} />

          {/* Seamless Cinematic Teamwork Image Integration (Hands emerging into #111111) */}
          <div
            className="hero-teamwork-backdrop"
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '58%',
              height: '84%',
              zIndex: 1,
              pointerEvents: 'none',
              overflow: 'hidden',
            }}
          >
            <img
              src="/images/teamwork.png"
              alt="HackMate Teamwork"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 30%',
                filter: 'contrast(120%) brightness(95%)',
                transform: 'scale(1.04)',
              }}
            />

            {/* Multi-Layer Edge Dissolve Gradients into #111111 */}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, #111111 0%, #111111 14%, rgba(17, 17, 17, 0.95) 28%, rgba(17, 17, 17, 0.55) 55%, rgba(17, 17, 17, 0.15) 80%, rgba(17, 17, 17, 0.02) 100%)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #111111 0%, rgba(17, 17, 17, 0.95) 18%, rgba(17, 17, 17, 0.45) 45%, transparent 75%)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, #111111 0%, rgba(17, 17, 17, 0.75) 10%, transparent 35%)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to left, #111111 0%, rgba(17, 17, 17, 0.5) 8%, transparent 28%)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 65% at 60% 40%, transparent 30%, rgba(17, 17, 17, 0.45) 65%, #111111 100%)' }} />
          </div>

          {/* Upper Hero Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.15fr 0.85fr',
              gap: '40px',
              alignItems: 'center',
              minHeight: '380px',
              marginBottom: '52px',
              position: 'relative',
              zIndex: 2
            }}
            className="hero-top-grid"
          >
            {/* Left Column: Editorial Headline & Actions */}
            <div style={{ maxWidth: '530px', position: 'relative', zIndex: 2 }}>
              {/* Category Pill Tag */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: '#A9A59E',
                marginBottom: '18px'
              }}>
                <span style={{
                  display: 'inline-block',
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-terracotta)'
                }} />
                <span>Next-Gen Teammate Intelligence Platform</span>
              </div>

              {/* Title with Serif Contrast */}
              <h1 style={{
                fontSize: 'clamp(38px, 4.8vw, 60px)',
                lineHeight: '1.1',
                letterSpacing: '-1.2px',
                fontWeight: 400,
                color: '#FAF7F2',
                marginBottom: '22px'
              }}>
                <span className="font-serif" style={{ display: 'block' }}>Alone, You Imagine.</span>
                <span className="italic-serif" style={{ color: '#E8E5DD', display: 'block', marginTop: '6px' }}>Together, You Innovate.</span>
              </h1>

              {/* Subtext Paragraph */}
              <p style={{
                fontSize: 'clamp(15px, 1.6vw, 17px)',
                lineHeight: '1.65',
                color: '#C4BFB5',
                maxWidth: '490px',
                marginBottom: '32px',
                fontWeight: 400
              }}>
                Discover teammates who share your vision, complement your skills, and challenge what's possible.
              </p>

              {/* CTA Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
                <Link
                  to="/discover"
                  className="pill-button-primary"
                  style={{
                    padding: '12px 26px',
                    fontSize: '14px',
                    letterSpacing: '-0.2px'
                  }}
                >
                  <span>Explore Teammates →</span>
                </Link>

                <Link
                  to="/teams"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#FAF7F2',
                    padding: '11px 24px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '14px',
                    fontWeight: 600,
                    border: '1px solid rgba(255, 255, 255, 0.22)',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span>Browse Teams</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Visual Stage for the Seamless Teamwork Imagery */}
            <div
              className="hero-visual-stage"
              style={{
                position: 'relative',
                height: '360px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-end',
                pointerEvents: 'none'
              }}
            >
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(17, 17, 17, 0.65)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent-terracotta)' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#FAF7F2' }}>
                  Active Innovation Sprints
                </span>
                <span style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  padding: '2px 7px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#FFF',
                  marginLeft: '4px'
                }}>
                  Live
                </span>
              </div>
            </div>
          </div>

                    {/* Lower Hero: 3 Highlight Cards matching Figma */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            position: 'relative',
            zIndex: 2
          }}>
            
            {/* Card 1: Featured Project Graphic Card */}
            <div style={{
              backgroundColor: '#181818',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <img
                src="https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&q=80&w=200"
                alt="Archive Villa"
                style={{
                  width: '74px',
                  height: '74px',
                  borderRadius: 'var(--radius-md)',
                  objectFit: 'cover',
                  border: '1px solid rgba(255, 255, 255, 0.15)'
                }}
              />
              <div>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-terracotta)', fontWeight: 700 }}>
                  Curated Sprint
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFF', marginTop: '2px' }}>
                  Prism Engine Architecture
                </div>
                <div style={{ fontSize: '11px', color: '#8E8A81', marginTop: '2px' }}>
                  Stanford University • 2 Spots Available
                </div>
              </div>
            </div>

            {/* Card 2: White Stat Card */}
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: 'var(--text-main)',
              boxShadow: 'var(--shadow-md)'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.5px' }}>350+</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>Hackathons</div>
              </div>
              <div style={{ width: '1px', height: '28px', backgroundColor: 'var(--border-light)' }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.5px' }}>12k+</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>Active Students</div>
              </div>
              <div style={{ width: '1px', height: '28px', backgroundColor: 'var(--border-light)' }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--accent-sage)', letterSpacing: '-0.5px' }}>97%</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>Match Rate</div>
              </div>
            </div>

            {/* Card 3: Dark Teammate Match Card */}
            <div style={{
              backgroundColor: '#181818',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              padding: '18px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--accent-terracotta)', fontWeight: 700 }}>
                  <Sparkles size={13} />
                  <span>INTELLIGENT MATCHING</span>
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFF', marginTop: '2px' }}>
                  Find Your Ideal Teammate
                </div>
                <div style={{ fontSize: '11px', color: '#8E8A81', marginTop: '2px' }}>
                  Skills, interests & schedule complementarity
                </div>
              </div>

              <Link
                to="/discover"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFF',
                  flexShrink: 0
                }}
              >
                <ArrowRight size={16} />
              </Link>
            </div>

          </div>
        </section>


        {/* ======================================================== */}
        {/* SECTION 1: Curated Active Projects Matching Figma        */}
        {/* ======================================================== */}
        <section style={{ marginBottom: '64px' }}>
          
          {/* Section Header & Track Filter Pills */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '28px'
          }}>
            <div>
              <div style={{
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--accent-terracotta)',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <span style={{
                  display: 'inline-block',
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-terracotta)'
                }} />
                <span>LIVE SPRINT / CURATED TEAMS</span>
              </div>
              <h2 className="font-serif" style={{
                fontSize: '32px',
                fontWeight: 500,
                color: 'var(--text-main)',
                marginTop: '4px',
                letterSpacing: '-0.5px'
              }}>
                Curated Active Projects
              </h2>
            </div>

            {/* Filter Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {tracks.map(track => (
                <button
                  key={track}
                  onClick={() => setSelectedTrack(track)}
                  className={`filter-pill ${selectedTrack === track ? 'active' : ''}`}
                >
                  {track}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Column Projects Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {filteredTeams.map(team => (
              <TeamCard key={team.id} team={team} currentUserProfile={studentProfile} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <Link to="/teams" className="pill-button-outline">
              <span>View All Active Teams</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>


        {/* ======================================================== */}
        {/* SECTION 2: Hackathon Calendar & Sprints Matching Figma  */}
        {/* ======================================================== */}
        <section style={{ marginBottom: '64px' }}>
          
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '28px'
          }}>
            <div>
              <div style={{
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--accent-terracotta)',
                fontWeight: 700
              }}>
                UPCOMING COMPETITIONS
              </div>
              <h2 className="font-serif" style={{
                fontSize: '32px',
                fontWeight: 500,
                color: 'var(--text-main)',
                marginTop: '4px',
                letterSpacing: '-0.5px'
              }}>
                Hackathon Calendar & Sprints
              </h2>
            </div>

            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              LIST YOUR EVENT • VIEW FULL CALENDAR
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {INITIAL_HACKATHONS.map(hack => {
              const badgeBg = hack.badgeType === 'urgent' ? 'var(--accent-terracotta-subtle)' : (hack.badgeType === 'warning' ? '#FEF3C7' : '#EDF4ED');
              const badgeColor = hack.badgeType === 'urgent' ? 'var(--accent-terracotta)' : (hack.badgeType === 'warning' ? '#B45309' : '#2D5A27');

              return (
                <div
                  key={hack.id}
                  className="card-white"
                  style={{
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{
                        backgroundColor: badgeBg,
                        color: badgeColor,
                        fontSize: '10px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-pill)',
                        letterSpacing: '0.04em'
                      }}>
                        {hack.statusBadge}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {hack.organizer}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                      {hack.title}
                    </h3>

                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '16px' }}>
                      {hack.description}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                      {hack.tags.map(tag => (
                        <span
                          key={tag}
                          style={{
                            backgroundColor: 'var(--bg-page-subtle)',
                            color: 'var(--text-secondary)',
                            fontSize: '11px',
                            fontWeight: 500,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-pill)'
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '16px',
                    borderTop: '1px solid var(--border-light)'
                  }}>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>PRIZE POOL</div>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)' }}>{hack.prizePool}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>TEAMS JOINED</div>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)' }}>{hack.teamCount} Teams</div>
                    </div>

                    <Link
                      to={`/teams?hackathon=${encodeURIComponent(hack.title)}`}
                      className="pill-button-primary"
                      style={{ padding: '6px 14px', fontSize: '12px' }}
                    >
                      Find Team
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>


        {/* ======================================================== */}
        {/* BOTTOM CTA BANNER: Matching Dark Pill in Figma           */}
        {/* ======================================================== */}
        <section
          style={{
            backgroundColor: 'var(--bg-dark-island)',
            borderRadius: 'var(--radius-xl)',
            padding: '48px 44px',
            color: '#FFFFFF',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            border: '1px solid var(--border-dark)',
            boxShadow: 'var(--shadow-dark)'
          }}
        >
          <div style={{ maxWidth: '580px' }}>
            <h2 className="font-serif" style={{ fontSize: '34px', fontWeight: 400, color: '#FAF7F2', lineHeight: '1.2' }}>
              Build something that matters <br />
              <span className="italic-serif">this weekend.</span>
            </h2>
            <p style={{ fontSize: '14px', color: '#A9A59E', marginTop: '12px', lineHeight: '1.6' }}>
              Join thousands of college innovators discovering their next project, hackathon sprint, and ideal co-founders on HackMate.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/teams/create" className="pill-button-primary" style={{ padding: '12px 26px' }}>
              <span>Post a Project</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/discover"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#FFF',
                padding: '11px 22px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '14px',
                fontWeight: 600,
                border: '1px solid rgba(255, 255, 255, 0.25)',
                backgroundColor: 'rgba(255, 255, 255, 0.05)'
              }}
            >
              <span>Find a Team</span>
            </Link>
          </div>
        </section>

      </div>

      <style>{`
        @media (max-width: 900px) {
          .hero-top-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
