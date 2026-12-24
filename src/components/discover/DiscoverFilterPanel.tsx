import React, { useState, useMemo } from 'react';
import {
  DEPARTMENT_FILTER_OPTIONS,
  STUDY_YEAR_FILTER_OPTIONS,
  HARDWARE_ROLES_OPTIONS,
  SOFTWARE_ROLES_OPTIONS,
  ALL_TECHNICAL_ROLES,
  getRoleCategory
} from '../../constants/discoverFilters';
import {
  GraduationCap,
  Calendar,
  Cpu,
  RotateCcw,
  Check,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  X,
  Sparkles
} from 'lucide-react';

export interface FilterState {
  departments: string[];
  years: string[];
  roles: string[];
  availability: string;
  minMatchScore: number;
}

interface DiscoverFilterPanelProps {
  filterState: FilterState;
  onApplyFilters: (newState: FilterState) => void;
  onClearFilters: () => void;
  isExpanded: boolean;
  onToggleExpanded: () => void;
}

export const DiscoverFilterPanel: React.FC<DiscoverFilterPanelProps> = ({
  filterState,
  onApplyFilters,
  onClearFilters,
  isExpanded,
  onToggleExpanded
}) => {
  // Local staged state so changes only take effect upon clicking "Apply Filters"
  const [stagedDepartments, setStagedDepartments] = useState<string[]>(filterState.departments);
  const [stagedYears, setStagedYears] = useState<string[]>(filterState.years);
  const [stagedRoles, setStagedRoles] = useState<string[]>(filterState.roles);
  const [stagedAvailability, setStagedAvailability] = useState<string>(filterState.availability);
  const [stagedMinMatchScore, setStagedMinMatchScore] = useState<number>(filterState.minMatchScore);

  // Sync staged state when external filterState resets (e.g. from Clear All)
  React.useEffect(() => {
    setStagedDepartments(filterState.departments);
    setStagedYears(filterState.years);
    setStagedRoles(filterState.roles);
    setStagedAvailability(filterState.availability);
    setStagedMinMatchScore(filterState.minMatchScore);
  }, [filterState]);

  // Role category tab: 'all' | 'hardware' | 'software'
  const [activeRoleCategory, setActiveRoleCategory] = useState<'all' | 'hardware' | 'software'>('all');
  const [roleSearchQuery, setRoleSearchQuery] = useState('');

  // Department toggle handler
  const handleToggleDepartment = (label: string) => {
    setStagedDepartments(prev =>
      prev.includes(label) ? prev.filter(d => d !== label) : [...prev, label]
    );
  };

  // Year toggle handler
  const handleToggleYear = (year: string) => {
    setStagedYears(prev =>
      prev.includes(year) ? prev.filter(y => y !== year) : [...prev, year]
    );
  };

  // Role toggle handler
  const handleToggleRole = (role: string) => {
    setStagedRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    );
  };

  // Counts of selected items in staged state
  const hardwareSelectedCount = useMemo(() => {
    return stagedRoles.filter(r => HARDWARE_ROLES_OPTIONS.includes(r)).length;
  }, [stagedRoles]);

  const softwareSelectedCount = useMemo(() => {
    return stagedRoles.filter(r => SOFTWARE_ROLES_OPTIONS.includes(r)).length;
  }, [stagedRoles]);

  const totalStagedFilterCount =
    stagedDepartments.length +
    stagedYears.length +
    stagedRoles.length +
    (stagedAvailability !== 'All' ? 1 : 0) +
    (stagedMinMatchScore > 0 ? 1 : 0);

  // Filtered roles based on category and optional text search
  const displayedRoles = useMemo(() => {
    let list: string[] = [];
    if (activeRoleCategory === 'hardware') list = HARDWARE_ROLES_OPTIONS;
    else if (activeRoleCategory === 'software') list = SOFTWARE_ROLES_OPTIONS;
    else list = ALL_TECHNICAL_ROLES;

    if (roleSearchQuery.trim()) {
      const q = roleSearchQuery.toLowerCase().trim();
      list = list.filter(r => r.toLowerCase().includes(q));
    }
    return list;
  }, [activeRoleCategory, roleSearchQuery]);

  // Handle local Clear All
  const handleLocalClearAll = () => {
    setStagedDepartments([]);
    setStagedYears([]);
    setStagedRoles([]);
    setStagedAvailability('All');
    setStagedMinMatchScore(0);
    setRoleSearchQuery('');
    onClearFilters();
  };

  // Handle Apply
  const handleApply = () => {
    onApplyFilters({
      departments: stagedDepartments,
      years: stagedYears,
      roles: stagedRoles,
      availability: stagedAvailability,
      minMatchScore: stagedMinMatchScore
    });
  };

  // Check if staged matches currently applied
  const hasUnappliedChanges = useMemo(() => {
    const arraysEqual = (a: string[], b: string[]) => {
      if (a.length !== b.length) return false;
      const sortedA = [...a].sort();
      const sortedB = [...b].sort();
      return sortedA.every((val, idx) => val === sortedB[idx]);
    };

    return (
      !arraysEqual(stagedDepartments, filterState.departments) ||
      !arraysEqual(stagedYears, filterState.years) ||
      !arraysEqual(stagedRoles, filterState.roles) ||
      stagedAvailability !== filterState.availability ||
      stagedMinMatchScore !== filterState.minMatchScore
    );
  }, [
    stagedDepartments,
    stagedYears,
    stagedRoles,
    stagedAvailability,
    stagedMinMatchScore,
    filterState
  ]);

  if (!isExpanded) {
    return null;
  }

  return (
    <div
      className="card-white"
      style={{
        padding: '24px',
        borderRadius: 'var(--radius-xl)',
        marginBottom: '28px',
        border: '1px solid var(--border-light-strong)',
        boxShadow: 'var(--shadow-md)',
        transition: 'all 0.3s ease'
      }}
    >
      {/* Top Header of the Panel */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--border-light)',
          marginBottom: '24px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-dark-island)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <SlidersHorizontal size={16} />
          </div>
          <div>
            <h2
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: 'var(--text-main)',
                lineHeight: 1.2
              }}
            >
              Filter Candidates
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Multi-select departments, study years, and technical roles
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {totalStagedFilterCount > 0 && (
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--accent-terracotta)',
                backgroundColor: 'var(--accent-terracotta-subtle)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid rgba(232, 89, 58, 0.2)'
              }}
            >
              {totalStagedFilterCount} selected
            </span>
          )}

          <button
            onClick={handleLocalClearAll}
            disabled={totalStagedFilterCount === 0}
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: totalStagedFilterCount > 0 ? 'var(--text-secondary)' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--border-light)',
              backgroundColor: 'transparent',
              opacity: totalStagedFilterCount > 0 ? 1 : 0.5,
              cursor: totalStagedFilterCount > 0 ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease'
            }}
          >
            <RotateCcw size={12} />
            Clear All
          </button>
        </div>
      </div>

      {/* FILTER BODY: 3 CORE SECTIONS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        
        {/* 1. DEPARTMENT FILTER */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GraduationCap size={16} style={{ color: 'var(--accent-terracotta)' }} />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '0.02em' }}>
                DEPARTMENT
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                (Select one or multiple)
              </span>
            </div>
            {stagedDepartments.length > 0 && (
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {stagedDepartments.length} chosen
              </span>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '8px'
            }}
          >
            {DEPARTMENT_FILTER_OPTIONS.map(dept => {
              const isSelected = stagedDepartments.includes(dept.label);
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => handleToggleDepartment(dept.label)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${isSelected ? 'var(--text-main)' : 'var(--border-light)'}`,
                    backgroundColor: isSelected ? 'var(--text-main)' : 'var(--bg-page-subtle)',
                    color: isSelected ? '#FFFFFF' : 'var(--text-main)',
                    fontSize: '12px',
                    fontWeight: isSelected ? 600 : 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                >
                  {/* Checkbox Icon */}
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      border: `1.5px solid ${isSelected ? '#FFFFFF' : 'var(--border-light-strong)'}`,
                      backgroundColor: isSelected ? 'var(--accent-terracotta)' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </div>

                  {/* Degree Badge */}
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : 'rgba(20, 20, 19, 0.06)',
                      color: isSelected ? '#FFFFFF' : 'var(--text-secondary)',
                      flexShrink: 0
                    }}
                  >
                    {dept.short}
                  </span>

                  {/* Department Name */}
                  <span style={{ flex: 1, lineHeight: '1.3' }}>
                    {dept.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. STUDY YEAR FILTER */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={16} style={{ color: 'var(--accent-terracotta)' }} />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '0.02em' }}>
                STUDY YEAR
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                (Current academic year)
              </span>
            </div>
            {stagedYears.length > 0 && (
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {stagedYears.length} chosen
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {STUDY_YEAR_FILTER_OPTIONS.map(year => {
              const isSelected = stagedYears.includes(year);
              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => handleToggleYear(year)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 18px',
                    borderRadius: 'var(--radius-pill)',
                    border: `1.5px solid ${isSelected ? 'var(--accent-terracotta)' : 'var(--border-light)'}`,
                    backgroundColor: isSelected ? 'var(--accent-terracotta-subtle)' : '#FFFFFF',
                    color: isSelected ? 'var(--accent-terracotta)' : 'var(--text-main)',
                    fontSize: '13px',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.18s ease'
                  }}
                >
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: `1.5px solid ${isSelected ? 'var(--accent-terracotta)' : 'var(--border-light-strong)'}`,
                      backgroundColor: isSelected ? 'var(--accent-terracotta)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {isSelected && <Check size={10} color="#FFFFFF" strokeWidth={3} />}
                  </div>
                  <span>{year}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. TECHNICAL ROLE FILTER */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Cpu size={16} style={{ color: 'var(--accent-terracotta)' }} />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '0.02em' }}>
                TECHNICAL ROLES
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                (Hardware & Software specialization)
              </span>
            </div>

            {/* Quick in-category Search */}
            <div style={{ position: 'relative', width: '220px' }}>
              <input
                type="text"
                placeholder="Find role..."
                value={roleSearchQuery}
                onChange={e => setRoleSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 28px 6px 28px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid var(--border-light)',
                  fontSize: '12px',
                  backgroundColor: 'var(--bg-page-subtle)',
                  outline: 'none'
                }}
              />
              <Search
                size={14}
                style={{ position: 'absolute', left: '10px', top: '8px', color: 'var(--text-muted)' }}
              />
              {roleSearchQuery && (
                <button
                  onClick={() => setRoleSearchQuery('')}
                  style={{ position: 'absolute', right: '8px', top: '8px', color: 'var(--text-muted)' }}
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Sub-category Tabs (Hardware / Software / All) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '14px',
              padding: '3px',
              backgroundColor: 'var(--bg-page-subtle)',
              borderRadius: 'var(--radius-pill)',
              width: 'fit-content',
              border: '1px solid var(--border-light)'
            }}
          >
            <button
              type="button"
              onClick={() => setActiveRoleCategory('all')}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '12px',
                fontWeight: activeRoleCategory === 'all' ? 700 : 500,
                backgroundColor: activeRoleCategory === 'all' ? '#FFFFFF' : 'transparent',
                color: activeRoleCategory === 'all' ? 'var(--text-main)' : 'var(--text-secondary)',
                boxShadow: activeRoleCategory === 'all' ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>All Roles</span>
              <span style={{ fontSize: '10px', opacity: 0.7 }}>({ALL_TECHNICAL_ROLES.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoleCategory('hardware')}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '12px',
                fontWeight: activeRoleCategory === 'hardware' ? 700 : 500,
                backgroundColor: activeRoleCategory === 'hardware' ? '#FFFFFF' : 'transparent',
                color: activeRoleCategory === 'hardware' ? 'var(--text-main)' : 'var(--text-secondary)',
                boxShadow: activeRoleCategory === 'hardware' ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Hardware</span>
              <span style={{ fontSize: '10px', opacity: 0.7 }}>({HARDWARE_ROLES_OPTIONS.length})</span>
              {hardwareSelectedCount > 0 && (
                <span
                  style={{
                    backgroundColor: 'var(--accent-terracotta)',
                    color: '#FFFFFF',
                    borderRadius: '50%',
                    width: '16px',
                    height: '16px',
                    fontSize: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700
                  }}
                >
                  {hardwareSelectedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveRoleCategory('software')}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '12px',
                fontWeight: activeRoleCategory === 'software' ? 700 : 500,
                backgroundColor: activeRoleCategory === 'software' ? '#FFFFFF' : 'transparent',
                color: activeRoleCategory === 'software' ? 'var(--text-main)' : 'var(--text-secondary)',
                boxShadow: activeRoleCategory === 'software' ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Software</span>
              <span style={{ fontSize: '10px', opacity: 0.7 }}>({SOFTWARE_ROLES_OPTIONS.length})</span>
              {softwareSelectedCount > 0 && (
                <span
                  style={{
                    backgroundColor: 'var(--accent-terracotta)',
                    color: '#FFFFFF',
                    borderRadius: '50%',
                    width: '16px',
                    height: '16px',
                    fontSize: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700
                  }}
                >
                  {softwareSelectedCount}
                </span>
              )}
            </button>
          </div>

          {/* Selectable Role Chips */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              maxHeight: '260px',
              overflowY: 'auto',
              paddingRight: '4px'
            }}
          >
            {displayedRoles.map(role => {
              const isSelected = stagedRoles.includes(role);
              const isHardware = HARDWARE_ROLES_OPTIONS.includes(role);

              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleToggleRole(role)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '7px 12px',
                    borderRadius: 'var(--radius-pill)',
                    border: `1px solid ${isSelected ? 'var(--text-main)' : 'var(--border-light)'}`,
                    backgroundColor: isSelected ? 'var(--text-main)' : '#FFFFFF',
                    color: isSelected ? '#FFFFFF' : 'var(--text-main)',
                    fontSize: '12px',
                    fontWeight: isSelected ? 600 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '3px',
                      border: `1.5px solid ${isSelected ? '#FFFFFF' : 'var(--border-light-strong)'}`,
                      backgroundColor: isSelected ? 'var(--accent-terracotta)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {isSelected && <Check size={10} color="#FFFFFF" strokeWidth={3} />}
                  </div>

                  <span>{role}</span>

                  {/* Category tag */}
                  <span
                    style={{
                      fontSize: '9px',
                      textTransform: 'uppercase',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      backgroundColor: isSelected
                        ? 'rgba(255, 255, 255, 0.2)'
                        : isHardware
                        ? 'rgba(232, 89, 58, 0.08)'
                        : 'rgba(37, 99, 235, 0.08)',
                      color: isSelected
                        ? '#FFFFFF'
                        : isHardware
                        ? 'var(--accent-terracotta)'
                        : 'var(--accent-blue)',
                      fontWeight: 700
                    }}
                  >
                    {isHardware ? 'HW' : 'SW'}
                  </span>
                </button>
              );
            })}
            {displayedRoles.length === 0 && (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '8px 0' }}>
                No technical roles match "{roleSearchQuery}".
              </div>
            )}
          </div>
        </div>

        {/* 4. ADDITIONAL PREFERENCES (Preserved from legacy Discover Page) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-light)'
          }}
        >
          {/* Availability Status */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--text-muted)',
                marginBottom: '6px',
                letterSpacing: '0.04em'
              }}
            >
              AVAILABILITY STATUS
            </label>
            <select
              value={stagedAvailability}
              onChange={e => setStagedAvailability(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                fontSize: '12px',
                backgroundColor: '#FFFFFF',
                color: 'var(--text-main)',
                outline: 'none'
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Looking for Team">Looking for Team (Active)</option>
              <option value="Available">Available (Open)</option>
              <option value="In a Team">In a Team</option>
            </select>
          </div>

          {/* Min Match Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  letterSpacing: '0.04em'
                }}
              >
                MIN MATCH COMPATIBILITY
              </label>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-terracotta)' }}>
                {stagedMinMatchScore > 0 ? `${stagedMinMatchScore}%+` : 'Any Score'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="95"
              step="5"
              value={stagedMinMatchScore}
              onChange={e => setStagedMinMatchScore(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-terracotta)' }}
            />
          </div>
        </div>

      </div>

      {/* FOOTER ACTION BAR */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '24px',
          paddingTop: '16px',
          borderTop: '1px solid var(--border-light)',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            <strong>{totalStagedFilterCount}</strong> criteria selected
          </span>
          {hasUnappliedChanges && (
            <span
              style={{
                fontSize: '11px',
                color: 'var(--accent-terracotta)',
                fontWeight: 600
              }}
            >
              (Pending apply)
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={onToggleExpanded}
            style={{
              padding: '9px 18px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--border-light-strong)',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Hide Filters
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="pill-button-primary"
            style={{
              padding: '9px 24px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Apply Filters {totalStagedFilterCount > 0 ? `(${totalStagedFilterCount})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
};
