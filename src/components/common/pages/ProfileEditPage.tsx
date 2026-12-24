import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  DEPARTMENT_OPTIONS, 
  ACADEMIC_YEAR_OPTIONS, 
  AcademicYear, 
  UserProfileProject, 
  UserProfileExperience 
} from '../types';
import { 
  User, 
  Mail, 
  GraduationCap, 
  Building2, 
  Linkedin, 
  Plus, 
  Trash2, 
  Briefcase, 
  FolderGit2, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ArrowLeft 
} from 'lucide-react';

export const ProfileEditPage: React.FC = () => {
  const { currentUser, studentProfile, updateProfile } = useAuth();
  const navigate = useNavigate();

  // Basic Information
  const [fullName, setFullName] = useState(
    studentProfile?.name || studentProfile?.fullName || currentUser?.displayName || ''
  );
  const [academicYear, setAcademicYear] = useState<AcademicYear>(
    (studentProfile?.year as AcademicYear) || studentProfile?.academicYear || '1st Year'
  );
  const [department, setDepartment] = useState<string>(
    studentProfile?.department || DEPARTMENT_OPTIONS[0]
  );
  const email = currentUser?.email || studentProfile?.email || '';
  const [linkedinUrl, setLinkedinUrl] = useState(studentProfile?.linkedinUrl || '');
  const [aboutMe, setAboutMe] = useState(studentProfile?.bio || studentProfile?.aboutMe || '');

  // Skills
  const [skills, setSkills] = useState<string[]>(() => {
    if (studentProfile?.skills && studentProfile.skills.length > 0) {
      return studentProfile.skills.map((s: any) => (typeof s === 'string' ? s : s.name));
    }
    return [''];
  });

  // Projects
  const [projects, setProjects] = useState<UserProfileProject[]>(() => {
    if (studentProfile?.projects && studentProfile.projects.length > 0) {
      return studentProfile.projects.map((p: any, idx: number) => ({
        id: p.id || `proj-${Date.now()}-${idx}`,
        role: p.role || '',
        competitionName: p.competitionName || '',
        projectName: p.projectName || p.title || '',
        participated: p.participated ?? true,
        won: p.won ?? false,
        winningPosition: p.winningPosition ?? null
      }));
    }
    return [
      {
        id: `proj-${Date.now()}-0`,
        role: '',
        competitionName: '',
        projectName: '',
        participated: false,
        won: false,
        winningPosition: null
      }
    ];
  });

  // Experiences
  const [experiences, setExperiences] = useState<UserProfileExperience[]>(() => {
    if (studentProfile?.experiences && studentProfile.experiences.length > 0) {
      return studentProfile.experiences.map((exp: any, idx: number) => ({
        id: exp.id || `exp-${Date.now()}-${idx}`,
        role: exp.role || '',
        association: exp.association || ''
      }));
    }
    return [
      {
        id: `exp-${Date.now()}-0`,
        role: '',
        association: ''
      }
    ];
  });

  // Status & Feedback
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sync state if studentProfile loads asynchronously
  useEffect(() => {
    if (studentProfile) {
      if (!fullName) setFullName(studentProfile.name || studentProfile.fullName || '');
      if (studentProfile.year || studentProfile.academicYear) {
        setAcademicYear((studentProfile.year as AcademicYear) || studentProfile.academicYear);
      }
      if (studentProfile.department) setDepartment(studentProfile.department);
      if (studentProfile.linkedinUrl) setLinkedinUrl(studentProfile.linkedinUrl);
      if (studentProfile.bio || studentProfile.aboutMe) setAboutMe(studentProfile.bio || studentProfile.aboutMe || '');
      if (studentProfile.skills && studentProfile.skills.length > 0 && skills.length === 1 && skills[0] === '') {
        setSkills(studentProfile.skills.map((s: any) => (typeof s === 'string' ? s : s.name)));
      }
      if (studentProfile.projects && studentProfile.projects.length > 0 && projects.length === 1 && !projects[0].projectName) {
        setProjects(
          studentProfile.projects.map((p: any, idx: number) => ({
            id: p.id || `proj-${Date.now()}-${idx}`,
            role: p.role || '',
            competitionName: p.competitionName || '',
            projectName: p.projectName || p.title || '',
            participated: p.participated ?? true,
            won: p.won ?? false,
            winningPosition: p.winningPosition ?? null
          }))
        );
      }
      if (studentProfile.experiences && studentProfile.experiences.length > 0 && experiences.length === 1 && !experiences[0].role) {
        setExperiences(
          studentProfile.experiences.map((exp: any, idx: number) => ({
            id: exp.id || `exp-${Date.now()}-${idx}`,
            role: exp.role || '',
            association: exp.association || ''
          }))
        );
      }
    }
  }, [studentProfile]);

  // -------------------------------------------------------------
  // Dynamic Skills Handlers
  // -------------------------------------------------------------
  const handleSkillChange = (index: number, value: string) => {
    const updated = [...skills];
    updated[index] = value;
    setSkills(updated);
  };

  const addSkillField = (index: number) => {
    if (skills.some(s => s.trim() === '')) {
      return;
    }
    const updated = [...skills];
    updated.splice(index + 1, 0, '');
    setSkills(updated);
  };

  const removeSkillField = (index: number) => {
    if (skills.length <= 1) {
      setSkills(['']);
      return;
    }
    setSkills(skills.filter((_, i) => i !== index));
  };

  // -------------------------------------------------------------
  // Dynamic Projects Handlers
  // -------------------------------------------------------------
  const addProjectCard = () => {
    setProjects([
      ...projects,
      {
        id: `proj-${Date.now()}-${projects.length}`,
        role: '',
        competitionName: '',
        projectName: '',
        participated: false,
        won: false,
        winningPosition: null
      }
    ]);
  };

  const updateProjectField = (index: number, updates: Partial<UserProfileProject>) => {
    const updated = [...projects];
    const current = { ...updated[index], ...updates };

    if (updates.won === true) {
      current.won = true;
      current.participated = true;
      if (!current.winningPosition) {
        current.winningPosition = 1;
      }
    } else if (updates.won === false) {
      current.won = false;
      current.winningPosition = null;
    }

    if (updates.participated === false && current.won) {
      current.won = false;
      current.winningPosition = null;
    }

    updated[index] = current;
    setProjects(updated);
  };

  const removeProjectCard = (index: number) => {
    if (projects.length <= 1) {
      setProjects([
        {
          id: `proj-${Date.now()}-0`,
          role: '',
          competitionName: '',
          projectName: '',
          participated: false,
          won: false,
          winningPosition: null
        }
      ]);
      return;
    }
    setProjects(projects.filter((_, i) => i !== index));
  };

  // -------------------------------------------------------------
  // Dynamic Experience Handlers
  // -------------------------------------------------------------
  const addExperienceCard = () => {
    setExperiences([
      ...experiences,
      {
        id: `exp-${Date.now()}-${experiences.length}`,
        role: '',
        association: ''
      }
    ]);
  };

  const updateExperienceField = (index: number, updates: Partial<UserProfileExperience>) => {
    const updated = [...experiences];
    updated[index] = { ...updated[index], ...updates };
    setExperiences(updated);
  };

  const removeExperienceCard = (index: number) => {
    if (experiences.length <= 1) {
      setExperiences([
        {
          id: `exp-${Date.now()}-0`,
          role: '',
          association: ''
        }
      ]);
      return;
    }
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  // -------------------------------------------------------------
  // Validation and Submission
  // -------------------------------------------------------------
  const validateForm = (): boolean => {
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage('Full Name is required.');
      return false;
    }

    if (!academicYear) {
      setErrorMessage('Please select your Academic Year.');
      return false;
    }

    if (!department) {
      setErrorMessage('Please select your Department.');
      return false;
    }

    if (linkedinUrl.trim()) {
      try {
        const parsed = new URL(linkedinUrl.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          throw new Error();
        }
      } catch {
        setErrorMessage('Please enter a valid URL for your LinkedIn Profile (e.g. https://www.linkedin.com/in/your-profile).');
        return false;
      }
    }

    const validSkills = skills.map(s => s.trim()).filter(Boolean);
    if (validSkills.length === 0) {
      setErrorMessage('Please add at least one technical skill.');
      return false;
    }

    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      const hasAnyField = p.projectName.trim() || p.role.trim() || p.competitionName?.trim() || p.won || p.participated;
      if (hasAnyField) {
        if (!p.projectName.trim()) {
          setErrorMessage(`Project #${i + 1}: Project Name is required.`);
          return false;
        }
        if (!p.role.trim()) {
          setErrorMessage(`Project #${i + 1}: Role is required.`);
          return false;
        }
        if (p.won) {
          const pos = Number(p.winningPosition);
          if (!pos || pos < 1 || !Number.isInteger(pos)) {
            setErrorMessage(`Project #${i + 1}: Winning Position must be a positive integer (e.g. 1, 2, 3).`);
            return false;
          }
        }
      }
    }

    for (let i = 0; i < experiences.length; i++) {
      const exp = experiences[i];
      const hasAnyField = exp.role.trim() || exp.association.trim();
      if (hasAnyField) {
        if (!exp.role.trim()) {
          setErrorMessage(`Experience #${i + 1}: Role is required.`);
          return false;
        }
        if (!exp.association.trim()) {
          setErrorMessage(`Experience #${i + 1}: Association is required.`);
          return false;
        }
      }
    }

    return true;
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const cleanedSkills = skills
        .map(s => s.trim())
        .filter(Boolean);

      const cleanedProjects: UserProfileProject[] = projects
        .filter(p => p.projectName.trim() && p.role.trim())
        .map(p => ({
          id: p.id || `proj-${Date.now()}`,
          projectName: p.projectName.trim(),
          role: p.role.trim(),
          competitionName: p.competitionName?.trim() || '',
          participated: Boolean(p.participated || p.won),
          won: Boolean(p.won),
          winningPosition: p.won && p.winningPosition ? Math.floor(Number(p.winningPosition)) : null
        }));

      const cleanedExperiences: UserProfileExperience[] = experiences
        .filter(exp => exp.role.trim() && exp.association.trim())
        .map(exp => ({
          id: exp.id || `exp-${Date.now()}`,
          role: exp.role.trim(),
          association: exp.association.trim()
        }));

      await updateProfile({
        name: fullName.trim(),
        fullName: fullName.trim(),
        year: academicYear,
        academicYear,
        department,
        email,
        linkedinUrl: linkedinUrl.trim() || '',
        bio: aboutMe.trim() || '',
        aboutMe: aboutMe.trim() || '',
        skills: cleanedSkills,
        projects: cleanedProjects,
        experiences: cleanedExperiences,
        onboardingCompleted: true
      });

      setSuccessMessage('Your profile has been updated successfully!');

      setTimeout(() => {
        navigate('/profile');
      }, 700);
    } catch (err: any) {
      console.error('Failed to update profile:', err);
      if (err?.code === 'unavailable' || err?.message?.toLowerCase().includes('offline')) {
        setErrorMessage(
          'Cloud Firestore database is not yet created in your Firebase project (hack-mate-d216d). Please open Firebase Console -> Build -> Firestore Database and click "Create database".'
        );
      } else {
        setErrorMessage(err?.message || 'Failed to update profile. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-page)', minHeight: 'calc(100vh - var(--header-height))', padding: '36px 16px 80px' }}>
      <div className="container-custom" style={{ maxWidth: '860px', margin: '0 auto' }}>
        
        {/* Back Link */}
        <div style={{ marginBottom: '16px' }}>
          <Link
            to="/profile"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              textDecoration: 'none'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to Profile</span>
          </Link>
        </div>

        {/* Page Title & Narrative */}
        <div style={{ marginBottom: '28px' }}>
          <h1 className="font-serif" style={{ fontSize: '32px', fontWeight: 500, color: 'var(--text-main)', margin: '0 0 6px 0' }}>
            Edit Your Profile
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
            Update your academic details, skills inventory, projects, or organizational affiliations.
          </p>
        </div>

        {/* Notifications */}
        {errorMessage && (
          <div style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#B91C1C',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '24px'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div style={{
            backgroundColor: 'var(--accent-sage-subtle)',
            border: '1px solid rgba(56, 102, 65, 0.3)',
            color: 'var(--accent-sage)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '24px'
          }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* ======================================================== */}
          {/* SECTION A: BASIC INFORMATION                             */}
          {/* ======================================================== */}
          <div className="card-white" style={{ padding: '32px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid var(--border-light)' }}>
              <User size={20} style={{ color: 'var(--accent-terracotta)' }} />
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                  Basic Information
                </h2>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Name, department, and academic credentials
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '18px' }}>
              
              {/* Full Name */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                  Full Name <span style={{ color: 'var(--accent-terracotta)' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Rivera"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 38px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                      fontSize: '14px',
                      backgroundColor: '#FFFFFF',
                      outline: 'none'
                    }}
                  />
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              {/* Academic Year & Department */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                    Academic Year <span style={{ color: 'var(--accent-terracotta)' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <select
                      value={academicYear}
                      onChange={e => setAcademicYear(e.target.value as AcademicYear)}
                      required
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 38px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-light)',
                        fontSize: '14px',
                        backgroundColor: '#FFFFFF',
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {ACADEMIC_YEAR_OPTIONS.map(yr => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                    <GraduationCap size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                    Department <span style={{ color: 'var(--accent-terracotta)' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <select
                      value={department}
                      onChange={e => setDepartment(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 38px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-light)',
                        fontSize: '13px',
                        backgroundColor: '#FFFFFF',
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {DEPARTMENT_OPTIONS.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    <Building2 size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  </div>
                </div>
              </div>

              {/* Email Address (Read-only) */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                  Email Address <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>(Linked to account — Read-only)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    readOnly
                    value={email}
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 38px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                      fontSize: '14px',
                      backgroundColor: 'var(--bg-page-subtle)',
                      color: 'var(--text-secondary)',
                      cursor: 'not-allowed',
                      outline: 'none'
                    }}
                  />
                  <Mail size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              {/* LinkedIn Profile URL */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                  LinkedIn Profile URL <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="url"
                    placeholder="https://www.linkedin.com/in/your-profile"
                    value={linkedinUrl}
                    onChange={e => setLinkedinUrl(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 38px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                      fontSize: '14px',
                      backgroundColor: '#FFFFFF',
                      outline: 'none'
                    }}
                  />
                  <Linkedin size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              {/* About Me */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                  About Me <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <textarea
                    rows={3}
                    placeholder="Tell potential teammates about your interests, what you're passionate about, and what hackathon projects you want to build..."
                    value={aboutMe}
                    onChange={e => setAboutMe(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                      fontSize: '14px',
                      backgroundColor: '#FFFFFF',
                      outline: 'none',
                      resize: 'vertical',
                      fontFamily: 'inherit',
                      lineHeight: '1.5'
                    }}
                  />
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                  A short bio introducing yourself to potential teammates and hackathon collaborators.
                </span>
              </div>

            </div>
          </div>

          {/* ======================================================== */}
          {/* SECTION B: SKILLS                                        */}
          {/* ======================================================== */}
          <div className="card-white" style={{ padding: '32px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '14px', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                  Skills
                </h2>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Add or edit your technical skills. Click the [+] button beside any entry to add another.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {skills.map((skill, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <input
                      type="text"
                      placeholder="e.g. Embedded C, Python, ESP32, PCB Design"
                      value={skill}
                      onChange={e => handleSkillChange(index, e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-light)',
                        fontSize: '14px',
                        backgroundColor: '#FFFFFF',
                        outline: 'none'
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => addSkillField(index)}
                    title="Add another skill"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-page-subtle)',
                      border: '1px solid var(--border-light)',
                      color: 'var(--accent-terracotta)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <Plus size={18} />
                  </button>

                  {skills.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSkillField(index)}
                      title="Remove skill"
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: '#FEF2F2',
                        border: '1px solid #FCA5A5',
                        color: '#B91C1C',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ======================================================== */}
          {/* SECTION C: PROJECTS                                      */}
          {/* ======================================================== */}
          <div className="card-white" style={{ padding: '32px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid var(--border-light)', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                  Projects
                </h2>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Manage your technical projects and competition history
                </span>
              </div>

              <button
                type="button"
                onClick={addProjectCard}
                className="pill-button-outline"
                style={{ fontSize: '12px', padding: '6px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={14} />
                <span>Add Project +</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {projects.map((proj, index) => (
                <div
                  key={proj.id || index}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: '20px',
                    backgroundColor: 'var(--bg-page-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '1px solid rgba(20,20,19,0.06)', paddingBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-terracotta)' }}>
                      PROJECT {index + 1}
                    </span>

                    {projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProjectCard(index)}
                        style={{
                          fontSize: '12px',
                          color: '#B91C1C',
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontWeight: 600
                        }}
                      >
                        <Trash2 size={13} />
                        <span>Remove Project</span>
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                    {/* Project Name */}
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                        Project Name <span style={{ color: 'var(--accent-terracotta)' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your project name"
                        value={proj.projectName}
                        onChange={e => updateProjectField(index, { projectName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-light)',
                          fontSize: '13px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none'
                        }}
                      />
                    </div>

                    {/* Role */}
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                        Role <span style={{ color: 'var(--accent-terracotta)' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Hardware Integration, Dataset Training, Backend Development, etc."
                        value={proj.role}
                        onChange={e => updateProjectField(index, { role: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-light)',
                          fontSize: '13px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none'
                        }}
                      />
                    </div>

                    {/* Competition Name (Optional) */}
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                        Competition Name <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>(Optional — leave blank if independent)</span>
                      </label>
                      <input
                        type="text"
                        placeholder="SIH, Hackathon, Internal Hackathon, Project Expo, etc."
                        value={proj.competitionName || ''}
                        onChange={e => updateProjectField(index, { competitionName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-light)',
                          fontSize: '13px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>

                  {/* Participation & Winning Status Checkboxes */}
                  <div style={{
                    marginTop: '16px',
                    paddingTop: '12px',
                    borderTop: '1px dashed var(--border-light)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '20px'
                  }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={proj.participated}
                        onChange={e => updateProjectField(index, { participated: e.target.checked })}
                      />
                      <span>Participated</span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={proj.won}
                        onChange={e => updateProjectField(index, { won: e.target.checked })}
                      />
                      <span>Won</span>
                    </label>

                    {/* Conditional Winning Position */}
                    {proj.won && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-terracotta)' }}>
                          Winning Position:
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          required
                          placeholder="e.g. 1, 2, 3"
                          value={proj.winningPosition ?? ''}
                          onChange={e => {
                            const val = e.target.value ? parseInt(e.target.value, 10) : null;
                            updateProjectField(index, { winningPosition: val });
                          }}
                          style={{
                            width: '100px',
                            padding: '6px 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--accent-terracotta)',
                            fontSize: '13px',
                            backgroundColor: '#FFFFFF',
                            outline: 'none',
                            fontWeight: 700
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ======================================================== */}
          {/* SECTION D: TECHNICAL EXPERIENCE                           */}
          {/* ======================================================== */}
          <div className="card-white" style={{ padding: '32px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid var(--border-light)', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                  Technical Experience
                </h2>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Student teams, engineering subsystems, clubs, or tech associations
                </span>
              </div>

              <button
                type="button"
                onClick={addExperienceCard}
                className="pill-button-outline"
                style={{ fontSize: '12px', padding: '6px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={14} />
                <span>Add Experience +</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {experiences.map((exp, index) => (
                <div
                  key={exp.id || index}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: '20px',
                    backgroundColor: 'var(--bg-page-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid rgba(20,20,19,0.06)', paddingBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-sage)' }}>
                      TECHNICAL EXPERIENCE {index + 1}
                    </span>

                    {experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExperienceCard(index)}
                        style={{
                          fontSize: '12px',
                          color: '#B91C1C',
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontWeight: 600
                        }}
                      >
                        <Trash2 size={13} />
                        <span>Remove Experience</span>
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                        Role / Subsystem <span style={{ color: 'var(--accent-terracotta)' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Powertrain"
                        value={exp.role}
                        onChange={e => updateExperienceField(index, { role: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-light)',
                          fontSize: '13px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                        Team / Club / Association <span style={{ color: 'var(--accent-terracotta)' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Asterix"
                        value={exp.association}
                        onChange={e => updateExperienceField(index, { association: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-light)',
                          fontSize: '13px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ======================================================== */}
          {/* SUBMIT BUTTON: [ Update Profile ]                        */}
          {/* ======================================================== */}
          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            <button
              type="submit"
              disabled={submitting}
              className="pill-button-primary"
              style={{
                padding: '14px 44px',
                fontSize: '15px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                minWidth: '220px',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-md)'
              }}
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Updating Profile...</span>
                </>
              ) : (
                <span>Update Profile</span>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
