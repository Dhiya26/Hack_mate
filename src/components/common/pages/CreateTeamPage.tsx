import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createTeam } from '../services/firebase/teams';
import { OpenRole, StudentProfile } from '../types';
import { PlusCircle, Trash2, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

const CATEGORIES = [
  'AI & Machine Learning',
  'Web Development',
  'IoT & Embedded Systems',
  'Robotics',
  'Healthcare Technology',
  'Sustainability',
  'FinTech',
  'Developer Tools',
  'Cybersecurity'
];

export const CreateTeamPage: React.FC = () => {
  const { currentUser, studentProfile } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [hackathonName, setHackathonName] = useState('');
  const [teamSizeLimit, setTeamSizeLimit] = useState(4);
  const [applicationDeadline, setApplicationDeadline] = useState('2026-11-15');
  const [visibility, setVisibility] = useState<'public' | 'college-only' | 'private'>('public');

  // Skills
  const [requiredSkills, setRequiredSkills] = useState<string[]>(['React', 'Python']);
  const [skillInput, setSkillInput] = useState('');

  // Open Roles
  const [openRoles, setOpenRoles] = useState<OpenRole[]>([
    {
      id: 'role-1',
      title: 'Full-Stack Developer',
      description: 'Build core application UI and API endpoints.',
      requiredSkills: ['React', 'TypeScript'],
      positionsAvailable: 1,
      status: 'open'
    }
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addSkill = () => {
    if (skillInput.trim() && !requiredSkills.includes(skillInput.trim())) {
      setRequiredSkills([...requiredSkills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (sk: string) => {
    setRequiredSkills(requiredSkills.filter(s => s !== sk));
  };

  const addRole = () => {
    setOpenRoles([
      ...openRoles,
      {
        id: `role-${Date.now()}`,
        title: '',
        description: '',
        requiredSkills: [],
        positionsAvailable: 1,
        status: 'open'
      }
    ]);
  };

  const updateRole = (index: number, updates: Partial<OpenRole>) => {
    setOpenRoles(openRoles.map((r, i) => i === index ? { ...r, ...updates } : r));
  };

  const removeRole = (index: number) => {
    setOpenRoles(openRoles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveProfile: StudentProfile | null = studentProfile || (currentUser ? {
      uid: currentUser.uid,
      fullName: currentUser.displayName || 'Team Leader',
      email: currentUser.email || '',
      avatarUrl: currentUser.photoURL || '',
      academicYear: '4th Year',
      department: 'Computer Science',
      collegeId: '',
      collegeName: 'Verified College',
      skills: [],
      projects: [],
      availability: { hoursPerWeek: 15, status: 'Available', preferredTimes: ['Evenings', 'Weekends'] },
      onboardingCompleted: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } : null);

    if (!effectiveProfile) {
      setError('You must be logged in to create a team.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const newTeam = await createTeam(
        {
          name,
          projectTitle,
          description,
          category,
          hackathonName,
          teamSizeLimit,
          applicationDeadline,
          visibility,
          requiredSkills,
          openRoles: openRoles.filter(r => r.title.trim().length > 0)
        },
        effectiveProfile
      );

      navigate(`/teams/${newTeam.id}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to create team.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px', maxWidth: '800px' }}>
      
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--accent-terracotta)',
          fontWeight: 700
        }}>
          NEW PROJECT COLLABORATION
        </div>
        <h1 className="font-serif" style={{ fontSize: '36px', fontWeight: 500, color: 'var(--text-main)', marginTop: '4px' }}>
          Create a Hackathon Team
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Post your project specifications, required skills, and open positions to recruit compatible students.
        </p>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#FEF2F2',
          border: '1px solid #FCA5A5',
          color: '#B91C1C',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '24px'
        }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        
        {/* Section 1: Overview */}
        <div className="card-white" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
            1. Project Overview
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  Team / Repository Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prism Engine"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Real-Time Distributed Agentic IDE"
                  value={projectTitle}
                  onChange={e => setProjectTitle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  Project Category *
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px',
                    backgroundColor: '#FFF'
                  }}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  Target Hackathon / Competition (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Global Agent Hack 2025"
                  value={hackathonName}
                  onChange={e => setHackathonName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                Project Description & Goals *
              </label>
              <textarea
                rows={4}
                required
                placeholder="Explain the problem you're tackling, the technical architecture, and what you aim to ship by the deadline."
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '13px',
                  resize: 'none'
                }}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Required Skills */}
        <div className="card-white" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
            2. Required Technical Capabilities
          </h3>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Add required skill (e.g. PyTorch, React, ESP32, Docker)"
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              style={{
                flex: 1,
                padding: '9px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                fontSize: '13px'
              }}
            />
            <button
              type="button"
              onClick={addSkill}
              className="pill-button-dark"
              style={{ padding: '8px 16px', fontSize: '12px' }}
            >
              Add Skill
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {requiredSkills.map(sk => (
              <span
                key={sk}
                style={{
                  backgroundColor: 'var(--bg-page)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '4px 10px',
                  fontSize: '12px',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{sk}</span>
                <button type="button" onClick={() => removeSkill(sk)} style={{ color: '#DC2626' }}>×</button>
              </span>
            ))}
          </div>
        </div>

        {/* Section 3: Open Positions */}
        <div className="card-white" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>
              3. Open Positions & Roles
            </h3>
            <button
              type="button"
              onClick={addRole}
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--accent-terracotta)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <PlusCircle size={14} /> Add Role
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {openRoles.map((role, idx) => (
              <div
                key={role.id || idx}
                style={{
                  backgroundColor: 'var(--bg-page-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  border: '1px solid var(--border-light)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Role Title (e.g. Lead Machine Learning Engineer)"
                    value={role.title}
                    onChange={e => updateRole(idx, { title: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                      fontSize: '13px',
                      fontWeight: 700
                    }}
                  />
                  {openRoles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRole(idx)}
                      style={{ color: '#DC2626', padding: '6px' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <textarea
                  rows={2}
                  placeholder="Responsibilities & what this teammate will focus on..."
                  value={role.description}
                  onChange={e => updateRole(idx, { description: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    fontSize: '12px',
                    resize: 'none'
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Capacity & Governance */}
        <div className="card-white" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
            4. Capacity & Governance
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                Maximum Team Size
              </label>
              <select
                value={teamSizeLimit}
                onChange={e => setTeamSizeLimit(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '13px',
                  backgroundColor: '#FFF'
                }}
              >
                <option value={2}>2 Members</option>
                <option value={3}>3 Members</option>
                <option value={4}>4 Members (Standard Hackathon)</option>
                <option value={5}>5 Members</option>
                <option value={6}>6 Members</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                Visibility
              </label>
              <select
                value={visibility}
                onChange={e => setVisibility(e.target.value as any)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '13px',
                  backgroundColor: '#FFF'
                }}
              >
                <option value="public">Public (All verified students)</option>
                <option value="college-only">College-only</option>
                <option value="private">Private (Invite only)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div style={{ textAlign: 'right' }}>
          <button
            type="submit"
            disabled={submitting}
            className="pill-button-primary"
            style={{ padding: '14px 32px', fontSize: '15px' }}
          >
            <span>{submitting ? 'Publishing Team...' : 'Launch Team & Start Matching'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};
