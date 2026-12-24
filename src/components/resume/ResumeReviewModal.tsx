import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  AlertTriangle,
  FileText,
  Sparkles,
  Loader2
} from 'lucide-react';
import {
  ACADEMIC_YEAR_OPTIONS,
  AcademicYear,
  DEPARTMENT_OPTIONS,
  ExtractedResumeData,
  StudentProfile,
  UserProfileExperience,
  UserProfileProject
} from '../../types';

interface ResumeReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  extracted: ExtractedResumeData | null;
  currentProfile: StudentProfile;
  onApply: (updates: Partial<StudentProfile>) => Promise<void>;
}

type FieldKey =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'department'
  | 'academicYear'
  | 'linkedinUrl'
  | 'githubUrl'
  | 'education'
  | 'skills'
  | 'projects'
  | 'experiences'
  | 'certifications'
  | 'achievements';

function parseCommaList(val: string): string[] {
  return val
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

function parseLineList(val: string): string[] {
  return val
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);
}

function mergeUniqueStrings(existing: string[], incoming: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of [...existing, ...incoming]) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

export const ResumeReviewModal: React.FC<ResumeReviewModalProps> = ({
  isOpen,
  onClose,
  extracted,
  currentProfile,
  onApply
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState<string>('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [education, setEducation] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [projectsText, setProjectsText] = useState('');
  const [experiencesText, setExperiencesText] = useState('');
  const [certificationsText, setCertificationsText] = useState('');
  const [achievementsText, setAchievementsText] = useState('');

  const [selected, setSelected] = useState<Record<FieldKey, boolean>>({
    fullName: false,
    email: false,
    phone: false,
    department: false,
    academicYear: false,
    linkedinUrl: false,
    githubUrl: false,
    education: false,
    skills: false,
    projects: false,
    experiences: false,
    certifications: false,
    achievements: false
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !extracted) return;

    const combinedSkills = mergeUniqueStrings(
      [],
      [...extracted.technicalSkills, ...extracted.programmingLanguages]
    );
    const combinedExp = [...extracted.internships, ...extracted.workExperience];

    setFullName(extracted.fullName || '');
    setEmail(extracted.email || '');
    setPhone(extracted.phone || '');
    setDepartment(extracted.department || '');
    setAcademicYear(extracted.academicYear || '');
    setLinkedinUrl(extracted.linkedinUrl || '');
    setGithubUrl(extracted.githubUrl || '');
    setEducation(extracted.education || '');
    setSkillsText(combinedSkills.join(', '));
    setProjectsText(
      extracted.projects
        .map(p => `${p.projectName} | ${p.role}${p.competitionName ? ` | ${p.competitionName}` : ''}`)
        .join('\n')
    );
    setExperiencesText(
      combinedExp.map(e => `${e.role} | ${e.association}`).join('\n')
    );
    setCertificationsText(extracted.certifications.join('\n'));
    setAchievementsText(extracted.achievements.join('\n'));

    // Non-destructive defaults: check only fields that are currently empty AND were found in the PDF
    const existingName = Boolean((currentProfile.fullName || currentProfile.name || '').trim());
    const existingEmail = Boolean((currentProfile.email || '').trim());
    const existingPhone = Boolean((currentProfile.phone || '').trim());
    const existingDept = Boolean((currentProfile.department || '').trim());
    const existingYear = Boolean((currentProfile.academicYear || currentProfile.year || '').trim());
    const existingLinkedin = Boolean((currentProfile.linkedinUrl || '').trim());
    const existingGithub = Boolean((currentProfile.githubUrl || '').trim());
    const existingEdu = Boolean((currentProfile.education || '').trim());
    const existingSkills = (currentProfile.skills || []).length > 0;
    const existingProjects = (currentProfile.projects || []).length > 0;
    const existingExp = (currentProfile.experiences || []).length > 0;
    const existingCerts = (currentProfile.certifications || []).length > 0;
    const existingAch = (currentProfile.achievements || []).length > 0;

    setSelected({
      fullName: Boolean(extracted.fullName && !existingName),
      email: Boolean(extracted.email && !existingEmail),
      phone: Boolean(extracted.phone && !existingPhone),
      department: Boolean(extracted.department && !existingDept),
      academicYear: Boolean(extracted.academicYear && !existingYear),
      linkedinUrl: Boolean(extracted.linkedinUrl && !existingLinkedin),
      githubUrl: Boolean(extracted.githubUrl && !existingGithub),
      education: Boolean(extracted.education && !existingEdu),
      skills: Boolean(combinedSkills.length > 0 && !existingSkills),
      projects: Boolean(extracted.projects.length > 0 && !existingProjects),
      experiences: Boolean(combinedExp.length > 0 && !existingExp),
      certifications: Boolean(extracted.certifications.length > 0 && !existingCerts),
      achievements: Boolean(extracted.achievements.length > 0 && !existingAch)
    });
    setSaveError(null);
  }, [isOpen, extracted, currentProfile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, saving, onClose]);

  if (!isOpen || !extracted) return null;

  const toggle = (key: FieldKey) => {
    setSelected(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleConfirm = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const updates: Partial<StudentProfile> = {};

      if (selected.fullName && fullName.trim()) {
        updates.fullName = fullName.trim();
        updates.name = fullName.trim();
      }
      if (selected.email && email.trim()) {
        updates.email = email.trim();
      }
      if (selected.phone && phone.trim()) {
        updates.phone = phone.trim();
      }
      if (selected.department && department.trim()) {
        updates.department = department.trim();
      }
      if (selected.academicYear && academicYear.trim()) {
        updates.academicYear = academicYear.trim() as AcademicYear;
        updates.year = academicYear.trim();
      }
      if (selected.linkedinUrl && linkedinUrl.trim()) {
        updates.linkedinUrl = linkedinUrl.trim();
      }
      if (selected.githubUrl && githubUrl.trim()) {
        updates.githubUrl = githubUrl.trim();
      }
      if (selected.education && education.trim()) {
        updates.education = education.trim();
      }
      if (selected.skills) {
        const parsedSkills = parseCommaList(skillsText);
        if (parsedSkills.length > 0) {
          const existingNames = (currentProfile.skills || []).map((s: any) =>
            typeof s === 'string' ? s : s?.name || ''
          );
          updates.skills = mergeUniqueStrings(existingNames, parsedSkills);
        }
      }
      if (selected.projects) {
        const parsedProjects: UserProfileProject[] = parseLineList(projectsText)
          .map((line, idx) => {
            const parts = line.split('|').map(p => p.trim());
            if (!parts[0]) return null;
            return {
              id: `proj-resume-${Date.now()}-${idx}`,
              projectName: parts[0],
              role: parts[1] || 'Contributor',
              competitionName: parts[2] || '',
              participated: Boolean(parts[2]),
              won: false,
              winningPosition: null
            };
          })
          .filter(Boolean) as UserProfileProject[];
        if (parsedProjects.length > 0) {
          const existingProj = (currentProfile.projects || []) as UserProfileProject[];
          const seen = new Set(existingProj.map(p => String(p.projectName || '').toLowerCase()));
          updates.projects = [
            ...existingProj,
            ...parsedProjects.filter(p => !seen.has(p.projectName.toLowerCase()))
          ];
        }
      }
      if (selected.experiences) {
        const parsedExps: UserProfileExperience[] = parseLineList(experiencesText)
          .map((line, idx) => {
            const parts = line.split('|').map(p => p.trim());
            if (!parts[0]) return null;
            return {
              id: `exp-resume-${Date.now()}-${idx}`,
              role: parts[0],
              association: parts[1] || 'Organization'
            };
          })
          .filter(Boolean) as UserProfileExperience[];
        if (parsedExps.length > 0) {
          const existingExps = currentProfile.experiences || [];
          const seen = new Set(existingExps.map(e => `${e.role}|${e.association}`.toLowerCase()));
          updates.experiences = [
            ...existingExps,
            ...parsedExps.filter(e => !seen.has(`${e.role}|${e.association}`.toLowerCase()))
          ];
        }
      }
      if (selected.certifications) {
        const parsed = parseLineList(certificationsText);
        if (parsed.length > 0) {
          updates.certifications = mergeUniqueStrings(currentProfile.certifications || [], parsed);
        }
      }
      if (selected.achievements) {
        const parsed = parseLineList(achievementsText);
        if (parsed.length > 0) {
          updates.achievements = mergeUniqueStrings(currentProfile.achievements || [], parsed);
        }
      }

      await onApply(updates);
      onClose();
    } catch (err: any) {
      setSaveError(err?.message || 'Could not update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-light)',
    backgroundColor: '#FFFFFF',
    fontSize: '13px',
    color: 'var(--text-main)',
    outline: 'none'
  };

  const existingValueMap: Record<FieldKey, string> = {
    fullName: currentProfile.fullName || currentProfile.name || '',
    email: currentProfile.email || '',
    phone: currentProfile.phone || '',
    department: currentProfile.department || '',
    academicYear: currentProfile.academicYear || currentProfile.year || '',
    linkedinUrl: currentProfile.linkedinUrl || '',
    githubUrl: currentProfile.githubUrl || '',
    education: currentProfile.education || '',
    skills: (currentProfile.skills || []).map((s: any) => (typeof s === 'string' ? s : s?.name || '')).filter(Boolean).join(', '),
    projects: (currentProfile.projects || []).map((p: any) => p.projectName || p.title || '').filter(Boolean).join(', '),
    experiences: (currentProfile.experiences || []).map(e => `${e.role} (${e.association})`).join(', '),
    certifications: (currentProfile.certifications || []).join(', '),
    achievements: (currentProfile.achievements || []).join(', ')
  };

  const fieldsConfig: Array<{
    key: FieldKey;
    label: string;
    hasExtracted: boolean;
    helper?: string;
    renderInput: () => React.ReactNode;
  }> = [
    {
      key: 'fullName',
      label: 'Full Name',
      hasExtracted: Boolean(extracted.fullName),
      renderInput: () => (
        <input value={fullName} onChange={e => setFullName(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'email',
      label: 'Email Address',
      hasExtracted: Boolean(extracted.email),
      renderInput: () => (
        <input value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'phone',
      label: 'Phone Number',
      hasExtracted: Boolean(extracted.phone),
      renderInput: () => (
        <input value={phone} onChange={e => setPhone(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'department',
      label: 'Department',
      hasExtracted: Boolean(extracted.department),
      renderInput: () => (
        <select value={department} onChange={e => setDepartment(e.target.value)} style={inputStyle}>
          <option value="">Select department</option>
          {DEPARTMENT_OPTIONS.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )
    },
    {
      key: 'academicYear',
      label: 'Year of Study',
      hasExtracted: Boolean(extracted.academicYear),
      renderInput: () => (
        <select value={academicYear} onChange={e => setAcademicYear(e.target.value)} style={inputStyle}>
          <option value="">Select year</option>
          {ACADEMIC_YEAR_OPTIONS.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )
    },
    {
      key: 'linkedinUrl',
      label: 'LinkedIn Profile',
      hasExtracted: Boolean(extracted.linkedinUrl),
      renderInput: () => (
        <input value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'githubUrl',
      label: 'GitHub Profile',
      hasExtracted: Boolean(extracted.githubUrl),
      renderInput: () => (
        <input value={githubUrl} onChange={e => setGithubUrl(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'education',
      label: 'Education',
      hasExtracted: Boolean(extracted.education),
      renderInput: () => (
        <textarea rows={2} value={education} onChange={e => setEducation(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'skills',
      label: 'Technical Skills & Programming Languages',
      hasExtracted: extracted.technicalSkills.length > 0 || extracted.programmingLanguages.length > 0,
      helper: 'Comma-separated (merged without removing your existing skills)',
      renderInput: () => (
        <textarea rows={2} value={skillsText} onChange={e => setSkillsText(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'projects',
      label: 'Projects',
      hasExtracted: extracted.projects.length > 0,
      helper: 'One per line: Project Name | Role | Competition (optional)',
      renderInput: () => (
        <textarea rows={3} value={projectsText} onChange={e => setProjectsText(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'experiences',
      label: 'Internships & Work Experience',
      hasExtracted: extracted.internships.length > 0 || extracted.workExperience.length > 0,
      helper: 'One per line: Role | Company or Organization',
      renderInput: () => (
        <textarea rows={3} value={experiencesText} onChange={e => setExperiencesText(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'certifications',
      label: 'Certifications',
      hasExtracted: extracted.certifications.length > 0,
      helper: 'One per line',
      renderInput: () => (
        <textarea rows={2} value={certificationsText} onChange={e => setCertificationsText(e.target.value)} style={inputStyle} />
      )
    },
    {
      key: 'achievements',
      label: 'Achievements',
      hasExtracted: extracted.achievements.length > 0,
      helper: 'One per line',
      renderInput: () => (
        <textarea rows={2} value={achievementsText} onChange={e => setAchievementsText(e.target.value)} style={inputStyle} />
      )
    }
  ];

  const foundFields = fieldsConfig.filter(f => f.hasExtracted);
  const missingFields = fieldsConfig.filter(f => !f.hasExtracted);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Review extracted resume details"
      onClick={() => !saving && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(18, 18, 18, 0.72)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '720px',
          maxHeight: '88vh',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-light)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-light)',
            backgroundColor: '#FAF7F2',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#121212',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Sparkles size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Review Extracted Resume Details
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                Select and edit the fields you want to update. Existing profile values are unchecked by default.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close review modal"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: '1px solid var(--border-light)',
              backgroundColor: '#FFFFFF',
              color: 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {saveError && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FCA5A5',
                color: '#991B1B',
                fontSize: '13px'
              }}
            >
              {saveError}
            </div>
          )}

          {foundFields.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-secondary)' }}>
              <FileText size={32} style={{ margin: '0 auto 10px auto', opacity: 0.5 }} />
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                No selectable text detected in this PDF
              </div>
              <p style={{ fontSize: '12px', marginTop: '6px', marginBottom: 0 }}>
                Your resume PDF is still saved and viewable. If this is a scanned image PDF, update your profile fields manually.
              </p>
            </div>
          ) : (
            foundFields.map(field => {
              const existingVal = existingValueMap[field.key];
              const isChecked = selected[field.key];

              return (
                <div
                  key={field.key}
                  style={{
                    border: `1px solid ${isChecked ? '#121212' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: '14px',
                    backgroundColor: isChecked ? '#FAF7F2' : '#FFFFFF',
                    transition: 'border-color 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: 'var(--text-main)',
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggle(field.key)}
                        style={{ width: '15px', height: '15px', accentColor: '#121212', cursor: 'pointer' }}
                      />
                      <span>{field.label}</span>
                    </label>

                    {existingVal ? (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '10px',
                          fontWeight: 700,
                          color: '#B45309',
                          backgroundColor: '#FEF3C7',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-pill)'
                        }}
                      >
                        <AlertTriangle size={11} />
                        <span>Already set — check to update</span>
                      </span>
                    ) : (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '10px',
                          fontWeight: 700,
                          color: '#166534',
                          backgroundColor: '#DCFCE7',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-pill)'
                        }}
                      >
                        <Check size={11} />
                        <span>New field</span>
                      </span>
                    )}
                  </div>

                  {existingVal && (
                    <div
                      style={{
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        marginBottom: '6px',
                        paddingLeft: '23px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Current: {existingVal}
                    </div>
                  )}

                  <div style={{ paddingLeft: '23px' }}>
                    {field.renderInput()}
                    {field.helper && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {field.helper}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {missingFields.length > 0 && foundFields.length > 0 && (
            <div
              style={{
                fontSize: '11px',
                color: 'var(--text-muted)',
                paddingTop: '6px',
                borderTop: '1px solid var(--border-light)'
              }}
            >
              Not found in resume (left unchanged):{' '}
              {missingFields.map(f => f.label).join(', ')}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--border-light)',
            backgroundColor: '#FAF7F2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {selectedCount} {selectedCount === 1 ? 'field' : 'fields'} selected
          </span>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="pill-button-outline"
              style={{ padding: '8px 18px', fontSize: '12px' }}
            >
              Skip
            </button>
            <button
              type="button"
              disabled={saving || selectedCount === 0}
              onClick={handleConfirm}
              style={{
                padding: '8px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: 'var(--radius-pill)',
                backgroundColor: selectedCount === 0 ? '#A9A59E' : '#121212',
                color: '#FFFFFF',
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: selectedCount === 0 || saving ? 'not-allowed' : 'pointer'
              }}
            >
              {saving && <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />}
              <span>{saving ? 'Updating...' : 'Apply Selected Changes'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
