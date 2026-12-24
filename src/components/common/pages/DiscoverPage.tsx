import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockStore } from '../services/mockStore';
import { getAllStudentProfiles } from '../services/firebase/profiles';
import { StudentCard } from '../components/student/StudentCard';
import { InviteStudentModal } from '../components/team/InviteStudentModal';
import { calculateStudentToStudentMatch } from '../services/firebase/matching';
import { StudentProfile } from '../types';
import {
  matchesDepartment,
  matchesStudyYear,
  matchesTechnicalRole
} from '../constants/discoverFilters';
import {
  DiscoverFilterPanel,
  FilterState
} from '../components/discover/DiscoverFilterPanel';
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  X,
  RotateCcw,
  Sparkles,
  Users
} from 'lucide-react';

export const DiscoverPage: React.FC = () => {
  const { studentProfile } = useAuth();
  const [allStudents, setAllStudents] = useState<StudentProfile[]>(() => {
    const list = mockStore.getAllStudents();
    if (studentProfile && !list.some(s => s.uid === studentProfile.uid)) {
      return [studentProfile, ...list];
    }
    return list;
  });

  useEffect(() => {
    getAllStudentProfiles().then(sts => {
      if (sts && sts.length > 0) {
        if (studentProfile && !sts.some(s => s.uid === studentProfile.uid)) {
          setAllStudents([studentProfile, ...sts]);
        } else {
          setAllStudents(sts);
        }
      }
    });
  }, [studentProfile]);

  // Search & Sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'match' | 'name' | 'hackathons'>('match');

  // Multi-select Filtering state
  const [filters, setFilters] = useState<FilterState>({
    departments: [],
    years: [],
    roles: [],
    availability: 'All',
    minMatchScore: 0
  });

  // Filter panel visibility toggle (defaults to expanded for immediate discovery)
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(true);

  // Invite modal state
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [candidateToInvite, setCandidateToInvite] = useState<StudentProfile | null>(null);

  // Compute matches and explanations
  const studentsWithMatch = useMemo(() => {
    return allStudents.map(student => {
      const match = studentProfile
        ? calculateStudentToStudentMatch(studentProfile, student)
        : {
            score: 75,
            skillScore: 70,
            interestScore: 70,
            roleScore: 70,
            availabilityScore: 70,
            experienceScore: 70,
            matchedSkills: [],
            complementarySkills: [],
            missingSkills: [],
            explanations: []
          };
      return { student, match };
    });
  }, [allStudents, studentProfile]);

  // Apply multi-select filtering logic
  const filtered = useMemo(() => {
    return studentsWithMatch
      .filter(({ student, match }) => {
        // 1. Text search: matches name, college, skills, interests, roles, bio
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          const inName = (student.fullName || '').toLowerCase().includes(query);
          const inCollege = (student.collegeName || '').toLowerCase().includes(query);
          const inDept = (student.department || '').toLowerCase().includes(query);
          const inSkills = (student.skills || []).some((s: any) => {
            const name = typeof s === 'string' ? s : s?.name || '';
            return name.toLowerCase().includes(query);
          });
          const inInterests = (student.interests || []).some(i => i.toLowerCase().includes(query));
          const inRoles = (student.preferredRoles || []).some(r => r.toLowerCase().includes(query));
          const inBio = (student.bio || student.aboutMe || '').toLowerCase().includes(query);

          if (!inName && !inCollege && !inDept && !inSkills && !inInterests && !inRoles && !inBio) {
            return false;
          }
        }

        // 2. Multi-select Department Filter
        if (!matchesDepartment(student.department, filters.departments)) {
          return false;
        }

        // 3. Multi-select Study Year Filter
        if (!matchesStudyYear(student.academicYear || student.year, filters.years)) {
          return false;
        }

        // 4. Multi-select Technical Roles Filter (Hardware + Software)
        if (!matchesTechnicalRole(student, filters.roles)) {
          return false;
        }

        // 5. Availability Status Filter
        if (filters.availability !== 'All' && student.availability?.status !== filters.availability) {
          return false;
        }

        // 6. Minimum match score filter
        if (filters.minMatchScore > 0 && match.score < filters.minMatchScore) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'match') {
          return b.match.score - a.match.score;
        } else if (sortBy === 'name') {
          return a.student.fullName.localeCompare(b.student.fullName);
        } else if (sortBy === 'hackathons') {
          return (b.student.hackathonExperience?.count || 0) - (a.student.hackathonExperience?.count || 0);
        }
        return 0;
      });
  }, [studentsWithMatch, searchQuery, filters, sortBy]);

  // Count of currently active filters
  const activeFilterCount = useMemo(() => {
    return (
      filters.departments.length +
      filters.years.length +
      filters.roles.length +
      (filters.availability !== 'All' ? 1 : 0) +
      (filters.minMatchScore > 0 ? 1 : 0)
    );
  }, [filters]);

  // Clear all filters
  const handleClearAll = () => {
    setSearchQuery('');
    setFilters({
      departments: [],
      years: [],
      roles: [],
      availability: 'All',
      minMatchScore: 0
    });
  };

  // Remove individual filter chip
  const handleRemoveDepartment = (dept: string) => {
    setFilters(prev => ({ ...prev, departments: prev.departments.filter(d => d !== dept) }));
  };

  const handleRemoveYear = (year: string) => {
    setFilters(prev => ({ ...prev, years: prev.years.filter(y => y !== year) }));
  };

  const handleRemoveRole = (role: string) => {
    setFilters(prev => ({ ...prev, roles: prev.roles.filter(r => r !== role) }));
  };

  const handleRemoveAvailability = () => {
    setFilters(prev => ({ ...prev, availability: 'All' }));
  };

  const handleRemoveMinMatch = () => {
    setFilters(prev => ({ ...prev, minMatchScore: 0 }));
  };

  const handleOpenInvite = (student: StudentProfile) => {
    setCandidateToInvite(student);
    setInviteModalOpen(true);
  };

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px' }}>
      
      {/* Page Title & Mission */}
      <div style={{ marginBottom: '28px' }}>
        <div
          style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-terracotta)',
            fontWeight: 700
          }}
        >
          TALENT DIRECTORY & SQUAD SEARCH
        </div>
        <h1
          className="font-serif"
          style={{
            fontSize: '36px',
            fontWeight: 500,
            color: 'var(--text-main)',
            marginTop: '4px'
          }}
        >
          Discover Teammates
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Explore peer engineers, designers, and innovators calibrated with explainable compatibility scores.
        </p>
      </div>

      {/* Primary Search & Control Bar */}
      <div
        className="card-white"
        style={{
          padding: '16px 20px',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}
        >
          {/* Search Input */}
          <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
            <input
              type="text"
              placeholder="Search by student name, technical skill (React, ESP32, PyTorch), domain, or college..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '11px 14px 11px 38px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-light)',
                fontSize: '13px',
                backgroundColor: 'var(--bg-page-subtle)',
                outline: 'none'
              }}
            />
            <Search
              size={16}
              style={{ position: 'absolute', left: '13px', top: '12px', color: 'var(--text-muted)' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '12px', top: '12px', color: 'var(--text-muted)' }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Filter Panel Toggle Button */}
          <button
            type="button"
            onClick={() => setIsFilterPanelOpen(prev => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: 'var(--radius-pill)',
              border: `1.5px solid ${isFilterPanelOpen || activeFilterCount > 0 ? 'var(--text-main)' : 'var(--border-light-strong)'}`,
              backgroundColor: isFilterPanelOpen ? 'var(--text-main)' : '#FFFFFF',
              color: isFilterPanelOpen ? '#FFFFFF' : 'var(--text-main)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.18s ease'
            }}
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span
                style={{
                  backgroundColor: isFilterPanelOpen ? '#FFFFFF' : 'var(--accent-terracotta)',
                  color: isFilterPanelOpen ? 'var(--text-main)' : '#FFFFFF',
                  borderRadius: 'var(--radius-pill)',
                  padding: '1px 7px',
                  fontSize: '11px',
                  fontWeight: 800
                }}
              >
                {activeFilterCount}
              </span>
            )}
            {isFilterPanelOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {/* Sort By Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Sort:
            </span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              style={{
                padding: '9px 14px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-light)',
                fontSize: '12px',
                fontWeight: 600,
                backgroundColor: '#FFFFFF',
                color: 'var(--text-main)',
                outline: 'none'
              }}
            >
              <option value="match">Match Percentage (High to Low)</option>
              <option value="hackathons">Hackathon Experience</option>
              <option value="name">Alphabetical (A - Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* The Multi-Select Filter Panel */}
      <DiscoverFilterPanel
        filterState={filters}
        onApplyFilters={newFilters => {
          setFilters(newFilters);
        }}
        onClearFilters={handleClearAll}
        isExpanded={isFilterPanelOpen}
        onToggleExpanded={() => setIsFilterPanelOpen(prev => !prev)}
      />

      {/* Active Filter Chips / Summary Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '20px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Showing <strong>{filtered.length}</strong> compatible student profiles
          </div>

          {/* Render individual removable chips */}
          {filters.departments.map(dept => (
            <span
              key={dept}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 9px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--bg-page-subtle)',
                border: '1px solid var(--border-light-strong)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--text-main)'
              }}
            >
              <span>Dept: {dept.replace(/^(BE|B\.Tech)\s*–\s*/, '')}</span>
              <button
                type="button"
                onClick={() => handleRemoveDepartment(dept)}
                style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {filters.years.map(year => (
            <span
              key={year}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 9px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--accent-terracotta-subtle)',
                border: '1px solid rgba(232, 89, 58, 0.2)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--accent-terracotta)'
              }}
            >
              <span>Year: {year}</span>
              <button
                type="button"
                onClick={() => handleRemoveYear(year)}
                style={{ display: 'flex', alignItems: 'center', color: 'var(--accent-terracotta)' }}
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {filters.roles.map(role => (
            <span
              key={role}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 9px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--bg-dark-island)',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 600
              }}
            >
              <span>Role: {role}</span>
              <button
                type="button"
                onClick={() => handleRemoveRole(role)}
                style={{ display: 'flex', alignItems: 'center', color: 'rgba(255, 255, 255, 0.7)' }}
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {filters.availability !== 'All' && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 9px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'rgba(56, 102, 65, 0.1)',
                border: '1px solid rgba(56, 102, 65, 0.2)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--accent-sage)'
              }}
            >
              <span>Status: {filters.availability}</span>
              <button
                type="button"
                onClick={handleRemoveAvailability}
                style={{ display: 'flex', alignItems: 'center', color: 'var(--accent-sage)' }}
              >
                <X size={12} />
              </button>
            </span>
          )}

          {filters.minMatchScore > 0 && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 9px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--accent-terracotta-subtle)',
                border: '1px solid rgba(232, 89, 58, 0.2)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--accent-terracotta)'
              }}
            >
              <span>Min {filters.minMatchScore}% Match</span>
              <button
                type="button"
                onClick={handleRemoveMinMatch}
                style={{ display: 'flex', alignItems: 'center', color: 'var(--accent-terracotta)' }}
              >
                <X size={12} />
              </button>
            </span>
          )}
        </div>

        {(searchQuery || activeFilterCount > 0) && (
          <button
            onClick={handleClearAll}
            style={{
              fontSize: '12px',
              color: 'var(--accent-terracotta)',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px'
            }}
          >
            <RotateCcw size={12} />
            Reset All Filters
          </button>
        )}
      </div>

      {/* Students Profiles Grid */}
      {filtered.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px'
          }}
        >
          {filtered.map(({ student }) => (
            <StudentCard
              key={student.uid}
              student={student}
              currentUserProfile={studentProfile}
              onInvite={handleOpenInvite}
            />
          ))}
        </div>
      ) : (
        /* Empty State with Action */
        <div
          className="card-white"
          style={{
            padding: '56px 24px',
            textAlign: 'center',
            borderRadius: 'var(--radius-xl)',
            border: '1px dashed var(--border-light-strong)',
            backgroundColor: 'var(--bg-surface)'
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent-terracotta-subtle)',
              color: 'var(--accent-terracotta)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}
          >
            <SlidersHorizontal size={24} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)' }}>
            No matching student profiles found
          </h3>
          <p
            style={{
              fontSize: '13px',
              color: 'var(--text-secondary)',
              marginTop: '6px',
              maxWidth: '440px',
              margin: '6px auto 20px auto',
              lineHeight: 1.5
            }}
          >
            No students currently match all selected filters. Try broadening your criteria, removing specialized roles, or lowering the compatibility threshold.
          </p>
          <button
            onClick={handleClearAll}
            className="pill-button-primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              padding: '8px 22px'
            }}
          >
            <RotateCcw size={14} />
            Reset All Filters
          </button>
        </div>
      )}

      {/* Invite Modal */}
      {candidateToInvite && (
        <InviteStudentModal
          isOpen={inviteModalOpen}
          onClose={() => {
            setInviteModalOpen(false);
            setCandidateToInvite(null);
          }}
          candidate={candidateToInvite}
        />
      )}

    </div>
  );
};
