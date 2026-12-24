import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllTeams } from '../services/firebase/teams';
import { TeamCard } from '../components/team/TeamCard';
import { Team } from '../types';
import { PlusCircle, Search, Filter, X } from 'lucide-react';

export const TeamsPage: React.FC = () => {
  const { studentProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const initialHackathon = searchParams.get('hackathon') || '';

  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    getAllTeams().then(teams => {
      if (isMounted) {
        setAllTeams(teams);
        setLoading(false);
      }
    }).catch(() => {
      if (isMounted) setLoading(false);
    });
    return () => { isMounted = false; };
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedHackathon, setSelectedHackathon] = useState<string>(initialHackathon || 'All');
  const [onlyWithOpenRoles, setOnlyWithOpenRoles] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allTeams.forEach(t => { if (t.category) set.add(t.category); });
    return ['All', ...Array.from(set)];
  }, [allTeams]);

  const hackathons = useMemo(() => {
    const set = new Set<string>();
    allTeams.forEach(t => { if (t.hackathonName) set.add(t.hackathonName); });
    return ['All', ...Array.from(set)];
  }, [allTeams]);

  const filteredTeams = useMemo(() => {
    return allTeams.filter(team => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inName = team.name.toLowerCase().includes(q);
        const inTitle = team.projectTitle.toLowerCase().includes(q);
        const inDesc = team.description.toLowerCase().includes(q);
        const inSkills = (team.requiredSkills || []).some(s => s.toLowerCase().includes(q));
        if (!inName && !inTitle && !inDesc && !inSkills) return false;
      }

      if (selectedCategory !== 'All' && team.category !== selectedCategory) {
        return false;
      }

      if (selectedHackathon !== 'All' && team.hackathonName !== selectedHackathon) {
        return false;
      }

      if (onlyWithOpenRoles) {
        const hasOpen = (team.openRoles || []).some(r => r.status === 'open');
        if (!hasOpen) return false;
      }

      return true;
    });
  }, [allTeams, searchQuery, selectedCategory, selectedHackathon, onlyWithOpenRoles]);

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px' }}>
      
      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <div>
          <div style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-terracotta)',
            fontWeight: 700
          }}>
            COLLABORATIVE REPOSITORIES & SPRINTS
          </div>
          <h1 className="font-serif" style={{ fontSize: '36px', fontWeight: 500, color: 'var(--text-main)', marginTop: '4px' }}>
            Browse Project Squads
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
            Join existing college teams preparing for hackathons, research demos, and technical challenges.
          </p>
        </div>

        <Link to="/teams/create" className="pill-button-primary">
          <PlusCircle size={16} />
          <span>Create New Team</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card-white"
        style={{
          padding: '20px 24px',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="text"
              placeholder="Search projects by title, description, or required skills (e.g. FastAPI, ESP32, React)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px 12px 40px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-light)',
                fontSize: '14px',
                backgroundColor: 'var(--bg-page-subtle)',
                outline: 'none'
              }}
            />
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: 'var(--text-muted)' }} />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '14px', top: '12px', color: 'var(--text-muted)' }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '16px',
          paddingTop: '12px',
          borderTop: '1px solid var(--border-light)'
        }}>
          {/* Category Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Category:</span>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-light)',
                fontSize: '12px',
                backgroundColor: '#FFF'
              }}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Hackathon Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Hackathon:</span>
            <select
              value={selectedHackathon}
              onChange={e => setSelectedHackathon(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-light)',
                fontSize: '12px',
                backgroundColor: '#FFF'
              }}
            >
              {hackathons.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>

          {/* Open Roles Toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)', cursor: 'pointer', marginLeft: 'auto' }}>
            <input
              type="checkbox"
              checked={onlyWithOpenRoles}
              onChange={e => setOnlyWithOpenRoles(e.target.checked)}
            />
            <span>Only teams with open positions</span>
          </label>
        </div>
      </div>

      {/* Grid of Teams */}
      {filteredTeams.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px'
        }}>
          {filteredTeams.map(team => (
            <TeamCard key={team.id} team={team} currentUserProfile={studentProfile} />
          ))}
        </div>
      ) : (
        <div
          className="card-white"
          style={{
            padding: '48px',
            textAlign: 'center',
            borderRadius: 'var(--radius-xl)'
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)' }}>
            No teams match your criteria
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Try clearing filters or be the first to create a team for this track!
          </p>
          <Link to="/teams/create" className="pill-button-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>
            Create This Team
          </Link>
        </div>
      )}

    </div>
  );
};
