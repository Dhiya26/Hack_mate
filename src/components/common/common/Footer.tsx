import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--bg-page)',
      borderTop: '1px solid var(--border-light)',
      padding: '48px 0 36px 0',
      marginTop: 'auto'
    }}>
      <div className="container-custom">
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
          paddingBottom: '28px',
          borderBottom: '1px solid var(--border-light)'
        }}>
          {/* Logo & Tagline */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                backgroundColor: 'var(--bg-dark-island)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{ color: '#FFF', fontWeight: 800, fontSize: '13px' }}>H</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
                hackmate<span style={{ color: 'var(--accent-terracotta)' }}>.</span>
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px', maxWidth: '340px' }}>
              The explainable student teammate matching platform for hackathons, engineering competitions, and innovative projects.
            </p>
          </div>

          {/* Quick Links */}
          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            <Link to="/discover" style={{ color: 'inherit' }}>Discover Students</Link>
            <Link to="/teams" style={{ color: 'inherit' }}>Curated Teams</Link>
            <Link to="/dashboard" style={{ color: 'inherit' }}>Dashboard</Link>
            <Link to="/about" style={{ color: 'inherit' }}>Matching Algorithm</Link>
          </div>
        </div>

        {/* Bottom Credits */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          paddingTop: '24px',
          fontSize: '12px',
          color: 'var(--text-muted)'
        }}>
          <div>
            © 2026 HackMate Inc. All rights reserved. Built with Firebase & React.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Campus Verification</span>
            <span>Status: Normal</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
