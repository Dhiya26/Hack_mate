import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  Brain, 
  Cpu, 
  ShieldCheck, 
  Users, 
  Award, 
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const factors = [
    {
      title: 'Complementary Technical Skills',
      weight: '30%',
      desc: 'Matches students who provide complementary skills that fill missing team capabilities rather than redundant identical expertise.'
    },
    {
      title: 'Shared Project Interests',
      weight: '25%',
      desc: 'Aligns students passion across domains such as AI & Machine Learning, Robotics, Embedded IoT, Web3, and Healthcare Tech.'
    },
    {
      title: 'Preferred Role Compatibility',
      weight: '20%',
      desc: 'Matches individuals who fill active open positions (e.g. Frontend Engineer, ML Scientist, Hardware Architect, UI/UX Designer).'
    },
    {
      title: 'Availability Compatibility',
      weight: '15%',
      desc: 'Compares real sprint availability and weekly hour commitments to eliminate ghosting and schedule friction.'
    },
    {
      title: 'Relevant Project Experience',
      weight: '10%',
      desc: 'Recognizes project history and hackathon achievements while warmly welcoming ambitious beginners.'
    }
  ];

  return (
    <div className="container-custom" style={{ paddingTop: '36px', paddingBottom: '80px', maxWidth: '880px' }}>
      
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'var(--accent-terracotta)',
          marginBottom: '10px'
        }}>
          <Sparkles size={13} />
          <span>ALGORITHMIC TRANSPARENCY</span>
        </div>
        <h1 className="font-serif" style={{ fontSize: '42px', fontWeight: 500, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
          Spaces That Inspire Innovation
        </h1>
        <p style={{ fontSize: '16px', color: 'var(--text-secondary)', marginTop: '8px', maxWidth: '580px', margin: '8px auto 0 auto', lineHeight: '1.6' }}>
          HackMate is engineered to solve the hardest part of student competitions: building balanced, high-trust, complementary squads.
        </p>
      </div>

      {/* Explanatory Dark Hero Island */}
      <div
        className="card-dark"
        style={{
          padding: '40px',
          borderRadius: 'var(--radius-xl)',
          marginBottom: '48px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            backgroundColor: 'var(--accent-terracotta-subtle)',
            color: 'var(--accent-terracotta)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Brain size={22} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#FAF7F2' }}>
            The Explainable Matching Formula
          </h2>
        </div>

        <p style={{ fontSize: '14px', color: '#A9A59E', lineHeight: '1.65', marginBottom: '24px' }}>
          Unlike opaque black-box systems, HackMate operates on a deterministic, auditable compatibility engine. Every percentage returned directly corresponds to five normalized dimensions:
        </p>

        {/* 5-Factor Weighted List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {factors.map(f => (
            <div
              key={f.title}
              style={{
                backgroundColor: '#1E1E1E',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 'var(--radius-md)',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '16px'
              }}
            >
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFF' }}>
                  {f.title}
                </div>
                <div style={{ fontSize: '13px', color: '#8E8A81', marginTop: '4px', lineHeight: '1.45' }}>
                  {f.desc}
                </div>
              </div>

              <div style={{
                backgroundColor: 'rgba(232, 89, 58, 0.15)',
                color: 'var(--accent-terracotta)',
                fontSize: '15px',
                fontWeight: 800,
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                flexShrink: 0
              }}>
                {f.weight}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust & Campus Verification Features */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '24px',
        marginBottom: '48px'
      }}>
        <div className="card-white" style={{ padding: '28px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: 'var(--accent-sage-subtle)',
            color: 'var(--accent-sage)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px'
          }}>
            <ShieldCheck size={22} />
          </div>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
            Verified Student Roster
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Profiles are backed by verified university domains, ensuring legitimate competitors and student eligibility.
          </p>
        </div>

        <div className="card-white" style={{ padding: '28px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: 'var(--accent-terracotta-subtle)',
            color: 'var(--accent-terracotta)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px'
          }}>
            <Layers size={22} />
          </div>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
            Skill-Gap Analysis
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Teams view real-time coverage audits highlighting missing technical capabilities and getting candidate recommendations.
          </p>
        </div>

        <div className="card-white" style={{ padding: '28px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: 'var(--accent-amber-subtle)',
            color: 'var(--accent-amber)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px'
          }}>
            <Lock size={22} />
          </div>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
            Hardened Security Rules
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Strict Firestore and Storage rules ensure students own their data, prevent roster overflows, and protect private alerts.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center' }}>
        <Link to="/discover" className="pill-button-primary" style={{ padding: '14px 32px', fontSize: '15px' }}>
          <span>Explore Teammates</span>
          <ArrowRight size={16} />
        </Link>
      </div>

    </div>
  );
};
