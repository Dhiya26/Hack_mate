import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { mockStore } from '../services/mockStore';
import { getAllStudentProfiles } from '../services/firebase/profiles';
import { getAllTeams } from '../services/firebase/teams';
import { getUserApplications } from '../services/firebase/applications';
import { getUserInvitations } from '../services/firebase/invitations';
import { calculateStudentToStudentMatch } from '../services/firebase/matching';
import { StudentProfile, Team, Application, Invitation, HackathonEvent, SprintTask, SprintTaskStatus, SprintTaskPriority } from '../types';
import { 
  DEFAULT_HACKATHON_EVENTS, 
  DEFAULT_SPRINT_PHASES, 
  getStoredSprintTasks, 
  saveStoredSprintTasks,
  getStoredEventReminders,
  saveStoredEventReminders,
  getStoredCalendarEvents,
  saveStoredCalendarEvents,
  DEFAULT_ACTIVITIES
} from '../services/sprintCalendarStore';
import { 
  Sparkles, 
  Users, 
  PlusCircle, 
  FileText, 
  Mail, 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  Compass,
  MessageSquare,
  Calendar,
  Kanban,
  ChevronLeft,
  ChevronRight,
  Bell,
  BellOff,
  Check,
  AlertCircle,
  ExternalLink,
  Plus,
  Trash2,
  TrendingUp,
  Share2,
  CalendarPlus,
  Layers,
  Flame,
  ArrowLeft
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { studentProfile } = useAuth();
  const { notifications, unreadCount } = useNotifications();
  const navigate = useNavigate();

  // Active top-level tab: 'overview' | 'calendar' | 'sprint'
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'sprint'>('overview');

  // Firebase / Mock Data State
  const [allStudents, setAllStudents] = useState<StudentProfile[]>(() =>
    studentProfile ? mockStore.getAllStudents().filter(s => s.uid !== studentProfile.uid) : []
  );
  const [allTeams, setAllTeams] = useState<Team[]>(() => mockStore.getAllTeams());
  const [myApplications, setMyApplications] = useState<Application[]>(() =>
    studentProfile ? mockStore.getUserApplications(studentProfile.uid) : []
  );
  const [myInvitations, setMyInvitations] = useState<Invitation[]>(() =>
    studentProfile ? mockStore.getInvitationsForUser(studentProfile.uid) : []
  );

  // Calendar State
  // Default to October 2026 (0-indexed month: 9 = October)
  const [calYear, setCalYear] = useState<number>(2026);
  const [calMonth, setCalMonth] = useState<number>(9);
  const [selectedDateStr, setSelectedDateStr] = useState<string>('2026-10-31');
  const [calendarViewMode, setCalendarViewMode] = useState<'month' | 'upcoming'>('month');
  const [selectedEventModal, setSelectedEventModal] = useState<HackathonEvent | null>(null);

  // Sprint Planner State
  const [sprintTasks, setSprintTasks] = useState<SprintTask[]>(() => getStoredSprintTasks());
  const [selectedSprintFilter, setSelectedSprintFilter] = useState<string>('all');
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState<boolean>(false);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // New Task Form
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState(studentProfile?.fullName || 'Dhiya D');
  const [newTaskPriority, setNewTaskPriority] = useState<SprintTaskPriority>('High');
  const [newTaskDueDate, setNewTaskDueDate] = useState('2026-10-31');
  const [newTaskSprintId, setNewTaskSprintId] = useState('sprint-1');

  // Reminders & User Calendar
  const [eventReminders, setEventReminders] = useState<Record<string, boolean>>(() => getStoredEventReminders());
  const [userCalendarEvents, setUserCalendarEvents] = useState<string[]>(() => getStoredCalendarEvents());

  // Countdown timer for Ideathon (31 Oct 2026, 09:00:00 IST)
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const target = new Date('2026-10-31T09:00:00+05:30').getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (studentProfile?.uid) {
      getAllStudentProfiles().then(sts => {
        if (sts && sts.length > 0) setAllStudents(sts.filter(s => s.uid !== studentProfile.uid));
      });
      getAllTeams().then(tms => {
        if (tms && tms.length > 0) setAllTeams(tms);
      });
      getUserApplications(studentProfile.uid).then(apps => {
        if (apps && apps.length > 0) setMyApplications(apps);
      });
      getUserInvitations(studentProfile.uid).then(invs => {
        if (invs && invs.length > 0) setMyInvitations(invs);
      });
    }
  }, [studentProfile?.uid]);

  // Persist tasks whenever changed
  const updateTasks = (newTasks: SprintTask[]) => {
    setSprintTasks(newTasks);
    saveStoredSprintTasks(newTasks);
  };

  const toggleReminder = (eventId: string) => {
    const next = { ...eventReminders, [eventId]: !eventReminders[eventId] };
    setEventReminders(next);
    saveStoredEventReminders(next);
  };

  const toggleAddToCalendar = (eventId: string) => {
    let next: string[];
    if (userCalendarEvents.includes(eventId)) {
      next = userCalendarEvents.filter(id => id !== eventId);
    } else {
      next = [...userCalendarEvents, eventId];
    }
    setUserCalendarEvents(next);
    saveStoredCalendarEvents(next);
  };

  // Move task column
  const moveTask = (taskId: string, targetStatus: SprintTaskStatus) => {
    const updated = sprintTasks.map(t => (t.id === taskId ? { ...t, status: targetStatus } : t));
    updateTasks(updated);
  };

  // Accessible move column left/right
  const shiftTaskStatus = (taskId: string, direction: 'left' | 'right') => {
    const columns: SprintTaskStatus[] = ['BACKLOG', 'TO DO', 'IN PROGRESS', 'COMPLETED'];
    const current = sprintTasks.find(t => t.id === taskId);
    if (!current) return;
    const idx = columns.indexOf(current.status);
    const newIdx = direction === 'left' ? Math.max(0, idx - 1) : Math.min(columns.length - 1, idx + 1);
    moveTask(taskId, columns[newIdx]);
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = sprintTasks.filter(t => t.id !== taskId);
    updateTasks(updated);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: SprintTask = {
      id: `task-${Date.now()}`,
      sprintId: newTaskSprintId,
      teamId: 'team-prism-engine',
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim(),
      assigneeName: newTaskAssignee,
      assigneeAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
      priority: newTaskPriority,
      dueDate: newTaskDueDate,
      status: 'TO DO',
      createdAt: new Date().toISOString().split('T')[0]
    };

    updateTasks([...sprintTasks, newTask]);
    setIsAddTaskModalOpen(false);
    setNewTaskTitle('');
    setNewTaskDesc('');
  };

  // Dynamic metrics
  const totalTasks = sprintTasks.length;
  const todoTasks = sprintTasks.filter(t => t.status === 'TO DO').length;
  const inProgressTasks = sprintTasks.filter(t => t.status === 'IN PROGRESS').length;
  const completedTasks = sprintTasks.filter(t => t.status === 'COMPLETED').length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Filter tasks by selected sprint
  const filteredTasks = selectedSprintFilter === 'all'
    ? sprintTasks
    : sprintTasks.filter(t => t.sprintId === selectedSprintFilter);

  // User's project squads
  const myTeams = allTeams.filter(t => 
    !studentProfile ? false : (t.createdBy === studentProfile.uid || (t.members || []).some(m => m.userId === studentProfile.uid))
  );

  // Recommended teammates (sorted by score, max 4)
  const recommendedStudents = allStudents
    .map(st => ({
      student: st,
      match: studentProfile ? calculateStudentToStudentMatch(studentProfile, st) : { score: 85, reasons: [] }
    }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 4);

  // Time of day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Calendar Helpers
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const navigateMonth = (delta: number) => {
    let nextMonth = calMonth + delta;
    let nextYear = calYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear--;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear++;
    }
    setCalMonth(nextMonth);
    setCalYear(nextYear);
  };

  const jumpToToday = () => {
    const now = new Date();
    setCalYear(now.getFullYear());
    setCalMonth(now.getMonth());
    setSelectedDateStr(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`);
  };

  // Days in month
  const firstDayIndex = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();

  // Find events and tasks for the currently selected date
  const eventsOnSelectedDate = DEFAULT_HACKATHON_EVENTS.filter(e => e.exactDate === selectedDateStr);
  const tasksOnSelectedDate = sprintTasks.filter(t => t.dueDate === selectedDateStr);

  return (
    <div className="container-custom" style={{ paddingTop: '28px', paddingBottom: '90px' }}>
      
      {/* ========================================================================= */}
      {/* 1. PERSONALIZED WELCOME GREETING & ACTION BAR                             */}
      {/* ========================================================================= */}
      <div
        className="card-dark"
        style={{
          padding: '32px 36px',
          borderRadius: 'var(--radius-xl)',
          marginBottom: '28px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.22)'
        }}
      >
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-terracotta)',
            marginBottom: '6px'
          }}>
            <Sparkles size={13} />
            <span>STUDENT COLLABORATION WORKSPACE</span>
          </div>

          <h1 className="font-serif" style={{ fontSize: '32px', fontWeight: 500, color: '#FAF7F2', margin: 0 }}>
            {getGreeting()}, {studentProfile?.fullName || 'Dhiya'}! 👋
          </h1>

          <p style={{ fontSize: '14px', color: '#A9A59E', marginTop: '6px', margin: '6px 0 0 0' }}>
            Ready to build something extraordinary? Here's your collaboration overview.
          </p>
        </div>

        {/* Primary Actions */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link
            to="/teams/create"
            className="pill-button-primary"
            style={{
              padding: '11px 22px',
              fontSize: '14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <PlusCircle size={16} />
            <span>+ Create Project</span>
          </Link>
          <Link
            to="/discover"
            className="pill-button-outline"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              color: '#FFFFFF',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              padding: '11px 20px',
              fontSize: '14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Compass size={16} />
            <span>Discover Teammates</span>
          </Link>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. OVERVIEW STATISTICS CARDS (4 MINIMAL STAT CARDS)                      */}
      {/* ========================================================================= */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '28px'
      }}>
        {/* Card 1: My Projects */}
        <div
          className="card-white"
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '20px 24px',
            borderRadius: 'var(--radius-lg)',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              MY PROJECTS
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(232, 89, 58, 0.1)', color: 'var(--accent-terracotta)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers size={16} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)' }}>
            {String(myTeams.length || 1).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Active builds & squads
          </div>
        </div>

        {/* Card 2: Active Teams */}
        <div
          className="card-white"
          onClick={() => navigate('/teams')}
          style={{
            padding: '20px 24px',
            borderRadius: 'var(--radius-lg)',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              ACTIVE TEAMS
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(49, 151, 149, 0.1)', color: '#319795', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={16} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)' }}>
            02
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Prism Engine & OmniTrace
          </div>
        </div>

        {/* Card 3: Pending Invitations */}
        <div
          className="card-white"
          onClick={() => navigate('/applications')}
          style={{
            padding: '20px 24px',
            borderRadius: 'var(--radius-lg)',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              PENDING INVITATIONS
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(217, 119, 6, 0.1)', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail size={16} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)' }}>
            {String(myInvitations.length || 4).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--accent-terracotta)', fontWeight: 600, marginTop: '4px' }}>
            Review pending requests →
          </div>
        </div>

        {/* Card 4: Unread Messages */}
        <div
          className="card-white"
          onClick={() => navigate('/chats')}
          style={{
            padding: '20px 24px',
            borderRadius: 'var(--radius-lg)',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              UNREAD MESSAGES
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(94, 53, 177, 0.1)', color: '#5E35B1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageSquare size={16} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)' }}>
            {String(unreadCount || 8).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Across 2 Squad group chats
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. INTERACTIVE SECTION TABS SWITCHER                                      */}
      {/* ========================================================================= */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        borderBottom: '1px solid var(--border-light)',
        paddingBottom: '14px',
        marginBottom: '28px',
        overflowX: 'auto'
      }}>
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '9px 18px',
            borderRadius: 'var(--radius-pill)',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: activeTab === 'overview' ? 'var(--bg-dark-island)' : 'transparent',
            color: activeTab === 'overview' ? '#FFFFFF' : 'var(--text-secondary)',
            transition: 'all 0.2s ease'
          }}
        >
          <Layers size={15} />
          <span>Collaboration Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          style={{
            padding: '9px 18px',
            borderRadius: 'var(--radius-pill)',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: activeTab === 'calendar' ? 'var(--bg-dark-island)' : 'transparent',
            color: activeTab === 'calendar' ? '#FFFFFF' : 'var(--text-secondary)',
            position: 'relative',
            transition: 'all 0.2s ease'
          }}
        >
          <Calendar size={15} />
          <span>Hackathon Calendar</span>
          <span style={{
            fontSize: '10px',
            backgroundColor: 'var(--accent-terracotta)',
            color: '#FFF',
            padding: '2px 6px',
            borderRadius: 'var(--radius-pill)',
            fontWeight: 800
          }}>
            1 Tomorrow
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sprint')}
          style={{
            padding: '9px 18px',
            borderRadius: 'var(--radius-pill)',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: activeTab === 'sprint' ? 'var(--bg-dark-island)' : 'transparent',
            color: activeTab === 'sprint' ? '#FFFFFF' : 'var(--text-secondary)',
            transition: 'all 0.2s ease'
          }}
        >
          <Kanban size={15} />
          <span>Project Sprint</span>
          <span style={{
            fontSize: '10px',
            backgroundColor: 'rgba(20, 20, 19, 0.08)',
            color: 'var(--text-main)',
            padding: '2px 6px',
            borderRadius: 'var(--radius-pill)',
            fontWeight: 800
          }}>
            {completionPercentage}%
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* VIEW A: COLLABORATION OVERVIEW                                            */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
          
          {/* Main 2-Column Section: My Projects vs Upcoming Deadlines */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '28px' }}>
            
            {/* Left Column: My Projects */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                    My Projects
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                    Active hackathons & engineering prototypes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/teams')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-terracotta)',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  View All ({myTeams.length || 1}) →
                </button>
              </div>

              {/* Project Card 1: Prism Engine */}
              <div
                className="card-white"
                style={{
                  padding: '22px 24px',
                  borderRadius: 'var(--radius-lg)',
                  marginBottom: '16px',
                  border: '1px solid var(--border-light)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <span style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontWeight: 800,
                      color: 'var(--accent-terracotta)',
                      backgroundColor: 'var(--accent-terracotta-subtle)',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      marginBottom: '6px'
                    }}>
                      AI & Hardware Development
                    </span>
                    <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                      Prism Engine: Distributed Agentic Workspace
                    </h3>
                  </div>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#319795',
                    backgroundColor: 'rgba(49, 151, 149, 0.1)',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-pill)'
                  }}>
                    Sprint 01 Active
                  </span>
                </div>

                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                  Team: <strong>Prism Engine Squad</strong> • Your Role: <strong>Hardware Architect & Team Lead</strong>
                </div>

                {/* Team Member Avatars & Action */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', marginLeft: '6px' }}>
                      <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" alt="Dhiya" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #FFF', objectFit: 'cover' }} />
                      <img src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100" alt="Arjun" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #FFF', objectFit: 'cover', marginLeft: '-8px' }} />
                      <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" alt="Kavya" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #FFF', objectFit: 'cover', marginLeft: '-8px' }} />
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>3 members</span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab('sprint')}
                      className="pill-button-outline"
                      style={{ fontSize: '12px', padding: '6px 14px' }}
                    >
                      Sprint Board
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/chats')}
                      className="pill-button-primary"
                      style={{ fontSize: '12px', padding: '6px 14px' }}
                    >
                      Squad Chat
                    </button>
                  </div>
                </div>
              </div>

              {/* Project Card 2: Smart Edge Telemetry Node */}
              <div
                className="card-white"
                style={{
                  padding: '22px 24px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-light)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <span style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontWeight: 800,
                      color: '#4A5568',
                      backgroundColor: 'rgba(74, 85, 104, 0.1)',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      marginBottom: '6px'
                    }}>
                      IoT & Embedded Systems
                    </span>
                    <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                      Smart Edge Telemetry & Sensing Node
                    </h3>
                  </div>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#B45309',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-pill)'
                  }}>
                    Ideathon Preparation
                  </span>
                </div>

                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                  Target: <strong>Ideathon 2026</strong> • Your Role: <strong>Embedded Developer</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--accent-terracotta)', fontWeight: 600 }}>
                    Problem Statement releases Oct 31
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('calendar')}
                    className="pill-button-outline"
                    style={{ fontSize: '12px', padding: '6px 14px' }}
                  >
                    View Timeline
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Upcoming Deadlines & Mini Calendar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                    Upcoming Deadlines
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                    Milestones, releases & submission dates
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('calendar')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-terracotta)',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Full Calendar →
                </button>
              </div>

              {/* Featured Nearest Event Card: Ideathon Release Countdown */}
              <div
                style={{
                  padding: '20px 22px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: '#FFFFFF',
                  border: '2px solid var(--accent-terracotta)',
                  boxShadow: '0 8px 24px rgba(232, 89, 58, 0.1)',
                  marginBottom: '16px',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Flame size={16} color="var(--accent-terracotta)" />
                    <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent-terracotta)', letterSpacing: '0.04em' }}>
                      NEAREST EVENT • TOMORROW
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 700, backgroundColor: 'var(--accent-terracotta-subtle)', color: 'var(--accent-terracotta)', padding: '3px 8px', borderRadius: 'var(--radius-pill)' }}>
                    Ideathon
                  </span>
                </div>

                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
                  Problem Statement Release – Saturday, 31 October 2026
                </h3>

                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 14px 0', lineHeight: 1.4 }}>
                  Get ready to explore the problem statements, brainstorm innovative solutions, and start building your ideas.
                </p>

                {/* Live Countdown Display */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '8px',
                  textAlign: 'center',
                  marginBottom: '14px',
                  backgroundColor: 'var(--bg-page-subtle)',
                  padding: '10px',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent-terracotta)' }}>{String(timeLeft.days).padStart(2, '0')}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Days</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>{String(timeLeft.hours).padStart(2, '0')}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Hours</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>{String(timeLeft.minutes).padStart(2, '0')}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Mins</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>{String(timeLeft.seconds).padStart(2, '0')}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Secs</div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedEventModal(DEFAULT_HACKATHON_EVENTS[0])}
                    className="pill-button-primary"
                    style={{ fontSize: '12px', padding: '6px 16px' }}
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleAddToCalendar('event-ideathon-2026')}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: userCalendarEvents.includes('event-ideathon-2026') ? '#10B981' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Check size={14} />
                    <span>{userCalendarEvents.includes('event-ideathon-2026') ? 'In My Calendar' : '+ Add to Calendar'}</span>
                  </button>
                </div>
              </div>

              {/* Other upcoming list */}
              <div className="card-white" style={{ padding: '16px 20px', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                        29 Solution Edition 2
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Innovation / Hackathon • Expected: January 2027 (TBA)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEventModal(DEFAULT_HACKATHON_EVENTS[1])}
                      className="pill-button-outline"
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      Details
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                        Pragyanya Hackathon
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Hackathon • Expected: February 2027 (TBA)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEventModal(DEFAULT_HACKATHON_EVENTS[2])}
                      className="pill-button-outline"
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ========================================================================= */}
          {/* 4. RECOMMENDED TEAMMATES ("PEOPLE YOU MAY WANT TO WORK WITH")             */}
          {/* ========================================================================= */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  People You May Want to Work With
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                  Personalized teammate matches calibrated by academic discipline, year, and technical skills
                </p>
              </div>
              <Link to="/discover" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-terracotta)', textDecoration: 'none' }}>
                Explore All Teammates →
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
              {recommendedStudents.map(({ student, match }) => (
                <div
                  key={student.uid}
                  className="card-white"
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-lg)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    {/* Header: Avatar, Name, Compatibility */}
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                      <img
                        src={student.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                        alt={student.fullName}
                        style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {student.fullName}
                        </h4>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {student.academicYear || '2nd Year'} • {student.department?.split('–')[1] || student.department || 'ECE'}
                        </div>
                      </div>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: 800,
                        color: 'var(--accent-sage)',
                        backgroundColor: 'rgba(56, 161, 105, 0.1)',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-pill)',
                        whiteSpace: 'nowrap'
                      }}>
                        ★ {match.score}%
                      </span>
                    </div>

                    {/* Hardware / Software Preference Tag */}
                    <div style={{ marginBottom: '10px' }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: 'var(--bg-page-subtle)',
                        color: 'var(--text-main)',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-sm)',
                        display: 'inline-block'
                      }}>
                        ⚡ Preferred Role: {student.preferredRoles?.[0] || 'Embedded Systems Engineer'}
                      </span>
                    </div>

                    {/* Skill chips */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                      {(student.skills || []).slice(0, 3).map((sk: any, i: number) => {
                        const name = typeof sk === 'string' ? sk : sk.name;
                        return (
                          <span
                            key={i}
                            style={{
                              fontSize: '11px',
                              backgroundColor: 'rgba(20, 20, 19, 0.05)',
                              color: 'var(--text-secondary)',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-pill)',
                              fontWeight: 600
                            }}
                          >
                            {name}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions: View Profile, Invite */}
                  <div style={{ display: 'flex', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                    <Link
                      to={`/students/${student.uid}`}
                      className="pill-button-outline"
                      style={{ flex: 1, fontSize: '12px', textAlign: 'center', padding: '6px 0', textDecoration: 'none' }}
                    >
                      View Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => alert(`Invitation sent to ${student.fullName} for Prism Engine!`)}
                      className="pill-button-primary"
                      style={{ flex: 1, fontSize: '12px', padding: '6px 0' }}
                    >
                      + Invite
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 5. RECENT TEAM ACTIVITY                                                   */}
          {/* ========================================================================= */}
          <div className="card-white" style={{ padding: '24px 28px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Recent Activity
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                  Live collaboration updates from your teams & network
                </p>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--accent-terracotta)', fontWeight: 700 }}>
                ● Real-time
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {DEFAULT_ACTIVITIES.map(act => (
                <div key={act.id} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <img
                    src={act.avatarUrl}
                    alt="avatar"
                    style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', marginTop: '2px' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {act.title}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {act.subtitle}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {act.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 6. QUICK NAVIGATION                                                       */}
          {/* ========================================================================= */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>
              Quick Navigation
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              <Link
                to="/discover"
                className="card-white"
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  color: 'var(--text-main)'
                }}
              >
                <Compass size={18} color="var(--accent-terracotta)" />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>Discover Teammates</span>
              </Link>

              <Link
                to="/teams"
                className="card-white"
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  color: 'var(--text-main)'
                }}
              >
                <Users size={18} color="#319795" />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>My Teams</span>
              </Link>

              <Link
                to="/chats"
                className="card-white"
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  color: 'var(--text-main)'
                }}
              >
                <MessageSquare size={18} color="#5E35B1" />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>Group Chats</span>
              </Link>

              <Link
                to="/applications"
                className="card-white"
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  color: 'var(--text-main)'
                }}
              >
                <Mail size={18} color="#D97706" />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>My Invitations</span>
              </Link>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW B: FULL HACKATHON CALENDAR                                           */}
      {/* ========================================================================= */}
      {activeTab === 'calendar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-terracotta)', letterSpacing: '0.08em' }}>
                COMPETITION RADAR
              </div>
              <h2 className="font-serif" style={{ fontSize: '30px', fontWeight: 500, color: 'var(--text-main)', margin: '4px 0 2px 0' }}>
                Hackathon Calendar
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
                Stay ahead of opportunities. Never miss a chance to innovate.
              </p>
            </div>

            {/* View Mode Toggle */}
            <div style={{ display: 'flex', gap: '8px', backgroundColor: 'var(--bg-page-subtle)', padding: '4px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-light)' }}>
              <button
                type="button"
                onClick={() => setCalendarViewMode('month')}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: calendarViewMode === 'month' ? '#FFFFFF' : 'transparent',
                  color: calendarViewMode === 'month' ? 'var(--text-main)' : 'var(--text-secondary)',
                  boxShadow: calendarViewMode === 'month' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                Month Grid View
              </button>
              <button
                type="button"
                onClick={() => setCalendarViewMode('upcoming')}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: calendarViewMode === 'upcoming' ? '#FFFFFF' : 'transparent',
                  color: calendarViewMode === 'upcoming' ? 'var(--text-main)' : 'var(--text-secondary)',
                  boxShadow: calendarViewMode === 'upcoming' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                Upcoming Events View ({DEFAULT_HACKATHON_EVENTS.length})
              </button>
            </div>
          </div>

          {/* Month Navigation Bar */}
          <div className="card-white" style={{ padding: '16px 20px', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <button
                type="button"
                onClick={() => navigateMonth(-1)}
                className="pill-button-outline"
                style={{ width: '36px', height: '36px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ChevronLeft size={16} />
              </button>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', margin: 0, minWidth: '170px' }}>
                {monthNames[calMonth]} {calYear}
              </h3>
              <button
                type="button"
                onClick={() => navigateMonth(1)}
                className="pill-button-outline"
                style={{ width: '36px', height: '36px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={jumpToToday}
                className="pill-button-outline"
                style={{ fontSize: '12px', padding: '6px 14px' }}
              >
                Today
              </button>

              {/* Indicator Legend */}
              <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-secondary)', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-terracotta)' }} />
                  Ideathon / Problem Release
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#319795' }} />
                  Hackathon
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#5E35B1' }} />
                  Sprint Deadline
                </span>
              </div>
            </div>
          </div>

          {/* Monthly Calendar View */}
          {calendarViewMode === 'month' && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
              
              {/* Calendar Grid */}
              <div className="card-white" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
                {/* Weekday Labels */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontWeight: 700, fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  <span>Sun</span>
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                </div>

                {/* Days Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
                  {/* Previous month padding cells */}
                  {Array.from({ length: firstDayIndex }).map((_, i) => (
                    <div
                      key={`prev-${i}`}
                      style={{
                        height: '74px',
                        padding: '6px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'rgba(0,0,0,0.02)',
                        color: '#C4C0B9',
                        fontSize: '12px'
                      }}
                    >
                      {daysInPrevMonth - firstDayIndex + i + 1}
                    </div>
                  ))}

                  {/* Current month days */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const isToday = calYear === 2026 && calMonth === 9 && day === 30; // 30 Oct 2026
                    const isSelected = selectedDateStr === dateStr;

                    // Events & Tasks on this date
                    const hasEvent = DEFAULT_HACKATHON_EVENTS.some(e => e.exactDate === dateStr);
                    const taskCount = sprintTasks.filter(t => t.dueDate === dateStr).length;

                    return (
                      <div
                        key={`day-${day}`}
                        onClick={() => setSelectedDateStr(dateStr)}
                        style={{
                          height: '74px',
                          padding: '6px',
                          borderRadius: 'var(--radius-md)',
                          border: isSelected ? '2px solid var(--accent-terracotta)' : isToday ? '1px solid var(--accent-sage)' : '1px solid var(--border-light)',
                          backgroundColor: isSelected ? 'rgba(232, 89, 58, 0.05)' : isToday ? 'rgba(56, 161, 105, 0.04)' : '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{
                            fontSize: '13px',
                            fontWeight: isToday || isSelected ? 800 : 600,
                            color: isToday ? 'var(--accent-sage)' : 'var(--text-main)',
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: isToday ? 'rgba(56, 161, 105, 0.15)' : 'transparent'
                          }}>
                            {day}
                          </span>
                          {isToday && (
                            <span style={{ fontSize: '9px', fontWeight: 800, color: 'var(--accent-sage)', textTransform: 'uppercase' }}>
                              Today
                            </span>
                          )}
                        </div>

                        {/* Badges / Indicators */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          {hasEvent && (
                            <div style={{
                              fontSize: '9px',
                              fontWeight: 800,
                              backgroundColor: 'var(--accent-terracotta)',
                              color: '#FFFFFF',
                              padding: '2px 4px',
                              borderRadius: '3px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}>
                              ⚡ Ideathon
                            </div>
                          )}
                          {taskCount > 0 && (
                            <div style={{
                              fontSize: '9px',
                              fontWeight: 700,
                              backgroundColor: 'rgba(94, 53, 177, 0.12)',
                              color: '#5E35B1',
                              padding: '1px 4px',
                              borderRadius: '3px',
                              whiteSpace: 'nowrap'
                            }}>
                              📋 {taskCount} task{taskCount > 1 ? 's' : ''}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Date Information Sidebar */}
              <div className="card-white" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent-terracotta)' }}>
                    DAY SCHEDULE
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0 0 0' }}>
                    {selectedDateStr}
                  </h3>
                </div>

                {/* Events list on this date */}
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Hackathons & Ideathons
                  </h4>
                  {eventsOnSelectedDate.length > 0 ? (
                    eventsOnSelectedDate.map(evt => (
                      <div
                        key={evt.id}
                        style={{
                          padding: '12px',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--accent-terracotta)',
                          backgroundColor: 'var(--accent-terracotta-subtle)',
                          marginBottom: '8px'
                        }}
                      >
                        <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-main)' }}>
                          {evt.name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--accent-terracotta)', fontWeight: 700, marginTop: '2px' }}>
                          {evt.importantAnnouncement || evt.status}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          {evt.description}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedEventModal(evt)}
                          className="pill-button-primary"
                          style={{ fontSize: '11px', padding: '4px 10px', marginTop: '10px' }}
                        >
                          View Full Details
                        </button>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      No major hackathon releases on this date.
                    </div>
                  )}
                </div>

                {/* Tasks due on this date */}
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Sprint Tasks Due
                  </h4>
                  {tasksOnSelectedDate.length > 0 ? (
                    tasksOnSelectedDate.map(tsk => (
                      <div
                        key={tsk.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--bg-page-subtle)',
                          border: '1px solid var(--border-light)',
                          marginBottom: '8px'
                        }}
                      >
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                          {tsk.title}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                          <span>Assignee: {tsk.assigneeName}</span>
                          <span style={{
                            fontWeight: 700,
                            color: tsk.priority === 'High' ? '#DC2626' : tsk.priority === 'Medium' ? '#D97706' : '#10B981'
                          }}>
                            {tsk.priority} Priority
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      No task deadlines assigned for this day.
                    </div>
                  )}
                </div>

                {/* Quick Add Sprint around Date */}
                <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setNewTaskDueDate(selectedDateStr);
                      setIsAddTaskModalOpen(true);
                    }}
                    className="pill-button-outline"
                    style={{ width: '100%', fontSize: '12px', padding: '8px 0', textAlign: 'center' }}
                  >
                    + Add Task For This Date
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Upcoming Events View (Full 3 Event Cards) */}
          {(calendarViewMode === 'upcoming' || true) && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Featured Hackathons & Innovation Competitions
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Exact dates confirmed where verified
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                {DEFAULT_HACKATHON_EVENTS.map(evt => {
                  const isInCalendar = userCalendarEvents.includes(evt.id);
                  const isReminderOn = eventReminders[evt.id] ?? false;

                  return (
                    <div
                      key={evt.id}
                      className="card-white"
                      style={{
                        padding: '24px',
                        borderRadius: 'var(--radius-lg)',
                        border: evt.isNearest ? '2px solid var(--accent-terracotta)' : '1px solid var(--border-light)',
                        boxShadow: evt.isNearest ? '0 10px 30px rgba(232, 89, 58, 0.12)' : 'none',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        {/* Header: Category and Status */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            color: evt.isNearest ? 'var(--accent-terracotta)' : '#4A5568',
                            backgroundColor: evt.isNearest ? 'var(--accent-terracotta-subtle)' : 'rgba(74, 85, 104, 0.1)',
                            padding: '3px 10px',
                            borderRadius: 'var(--radius-pill)'
                          }}>
                            {evt.category}
                          </span>

                          <span style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: evt.hasExactDate ? '#D97706' : '#4A5568',
                            backgroundColor: evt.hasExactDate ? 'rgba(217, 119, 6, 0.1)' : 'rgba(0,0,0,0.05)',
                            padding: '3px 10px',
                            borderRadius: 'var(--radius-pill)'
                          }}>
                            {evt.status}
                          </span>
                        </div>

                        {/* Title & Timeline */}
                        <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px 0' }}>
                          {evt.name}
                        </h3>

                        <div style={{ fontSize: '13px', fontWeight: 700, color: evt.isNearest ? 'var(--accent-terracotta)' : 'var(--text-secondary)', marginBottom: '10px' }}>
                          Timeline: {evt.expectedTimeline} {evt.dateNote ? `• ${evt.dateNote}` : ''}
                        </div>

                        {/* Announcement Box if any */}
                        {evt.importantAnnouncement && (
                          <div style={{
                            backgroundColor: 'rgba(232, 89, 58, 0.08)',
                            borderLeft: '3px solid var(--accent-terracotta)',
                            padding: '8px 12px',
                            borderRadius: '0 4px 4px 0',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'var(--accent-terracotta)',
                            marginBottom: '12px'
                          }}>
                            📢 {evt.importantAnnouncement}
                          </div>
                        )}

                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '0 0 16px 0' }}>
                          {evt.description}
                        </p>

                        {/* Countdown for Event 1 */}
                        {evt.hasExactDate && (
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: '6px',
                            textAlign: 'center',
                            backgroundColor: 'var(--bg-page-subtle)',
                            padding: '10px',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '16px'
                          }}>
                            <div>
                              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--accent-terracotta)' }}>{String(timeLeft.days).padStart(2, '0')}</div>
                              <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Days</div>
                            </div>
                            <div>
                              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>{String(timeLeft.hours).padStart(2, '0')}</div>
                              <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Hours</div>
                            </div>
                            <div>
                              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>{String(timeLeft.minutes).padStart(2, '0')}</div>
                              <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Mins</div>
                            </div>
                            <div>
                              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>{String(timeLeft.seconds).padStart(2, '0')}</div>
                              <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Secs</div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card Footer: Buttons & Reminder Toggle */}
                      <div style={{ paddingTop: '14px', borderTop: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={isReminderOn}
                              onChange={() => toggleReminder(evt.id)}
                            />
                            <span>Event Reminders {isReminderOn ? '(On)' : '(Off)'}</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => toggleAddToCalendar(evt.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              fontSize: '12px',
                              fontWeight: 700,
                              color: isInCalendar ? '#10B981' : 'var(--text-secondary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer'
                            }}
                          >
                            <CalendarPlus size={14} />
                            <span>{isInCalendar ? 'Added to Calendar' : '+ Add to Calendar'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedEventModal(evt)}
                          className={evt.isNearest ? 'pill-button-primary' : 'pill-button-outline'}
                          style={{ width: '100%', fontSize: '13px', padding: '8px 0', textAlign: 'center' }}
                        >
                          View Details & Sprint Objectives
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW C: FULL PROJECT SPRINT PLANNER                                       */}
      {/* ========================================================================= */}
      {activeTab === 'sprint' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-terracotta)', letterSpacing: '0.08em' }}>
                MILESTONE TRACKER
              </div>
              <h2 className="font-serif" style={{ fontSize: '30px', fontWeight: 500, color: 'var(--text-main)', margin: '4px 0 2px 0' }}>
                Project Sprint
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
                Turn your ideas into milestones. Track your team's progress.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsAddTaskModalOpen(true)}
              className="pill-button-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 20px', fontSize: '13px' }}
            >
              <Plus size={16} />
              <span>+ Create Task</span>
            </button>
          </div>

          {/* Sprint Overview: 4 Calculated Summary Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            <div className="card-white" style={{ padding: '18px 20px', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                TOTAL TASKS
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginTop: '4px' }}>
                {String(totalTasks).padStart(2, '0')}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Across all sprint phases
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#D97706', textTransform: 'uppercase' }}>
                TO DO
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#D97706', marginTop: '4px' }}>
                {String(todoTasks).padStart(2, '0')}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Ready for implementation
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-terracotta)', textTransform: 'uppercase' }}>
                IN PROGRESS
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-terracotta)', marginTop: '4px' }}>
                {String(inProgressTasks).padStart(2, '0')}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Actively being built
              </div>
            </div>

            <div className="card-white" style={{ padding: '18px 20px', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#10B981', textTransform: 'uppercase' }}>
                COMPLETED
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>
                {String(completedTasks).padStart(2, '0')}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Verified & merged
              </div>
            </div>
          </div>

          {/* Team Progress Indicator Card */}
          <div className="card-white" style={{ padding: '20px 24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-main)' }}>
                Sprint Completion Progress
              </div>
              <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--accent-terracotta)' }}>
                {completionPercentage}% Complete ({completedTasks} of {totalTasks} Tasks)
              </span>
            </div>

            {/* Visual Progress Bar */}
            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(20, 20, 19, 0.08)', borderRadius: '4px', overflow: 'hidden', marginBottom: '10px' }}>
              <div style={{ width: `${completionPercentage}%`, height: '100%', backgroundColor: 'var(--accent-terracotta)', transition: 'width 0.3s ease' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <span>Current Sprint: <strong>SPRINT 01 – IDEA & RESEARCH</strong></span>
              <span>Next Milestone Deadline: <strong>31 October 2026 (Ideathon Problem Release)</strong></span>
            </div>
          </div>

          {/* Sprint Timeline Selector */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            <button
              type="button"
              onClick={() => setSelectedSprintFilter('all')}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                backgroundColor: selectedSprintFilter === 'all' ? 'var(--bg-dark-island)' : 'var(--bg-page-subtle)',
                color: selectedSprintFilter === 'all' ? '#FFF' : 'var(--text-main)',
                whiteSpace: 'nowrap'
              }}
            >
              All Sprints ({sprintTasks.length})
            </button>

            {DEFAULT_SPRINT_PHASES.map(ph => {
              const count = sprintTasks.filter(t => t.sprintId === ph.id).length;
              return (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => setSelectedSprintFilter(ph.id)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-pill)',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: selectedSprintFilter === ph.id ? 'var(--bg-dark-island)' : 'var(--bg-page-subtle)',
                    color: selectedSprintFilter === ph.id ? '#FFF' : 'var(--text-main)',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {ph.title} ({count})
                </button>
              );
            })}
          </div>

          {/* Kanban Board (4 Columns) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '16px',
            alignItems: 'start'
          }}>
            {(['BACKLOG', 'TO DO', 'IN PROGRESS', 'COMPLETED'] as SprintTaskStatus[]).map(columnStatus => {
              const colTasks = filteredTasks.filter(t => t.status === columnStatus);

              return (
                <div
                  key={columnStatus}
                  onDragOver={e => e.preventDefault()}
                  onDrop={() => {
                    if (draggedTaskId) {
                      moveTask(draggedTaskId, columnStatus);
                      setDraggedTaskId(null);
                    }
                  }}
                  style={{
                    backgroundColor: 'var(--bg-page-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '16px',
                    minHeight: '440px',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  {/* Column Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: columnStatus === 'COMPLETED' ? '#10B981' : columnStatus === 'IN PROGRESS' ? 'var(--accent-terracotta)' : columnStatus === 'TO DO' ? '#D97706' : '#718096'
                      }} />
                      <h4 style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                        {columnStatus}
                      </h4>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)' }}>
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Tasks List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                    {colTasks.map(task => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        className="card-white"
                        style={{
                          padding: '14px',
                          borderRadius: 'var(--radius-md)',
                          cursor: 'grab',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                          border: '1px solid var(--border-light)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 6px',
                            borderRadius: '3px',
                            backgroundColor: task.priority === 'High' ? 'rgba(220, 38, 38, 0.1)' : task.priority === 'Medium' ? 'rgba(217, 119, 6, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                            color: task.priority === 'High' ? '#DC2626' : task.priority === 'Medium' ? '#D97706' : '#10B981'
                          }}>
                            {task.priority} Priority
                          </span>

                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            title="Delete task"
                            style={{ background: 'none', border: 'none', color: '#A9A59E', cursor: 'pointer', padding: 0 }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        <h5 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 6px 0', lineHeight: 1.3 }}>
                          {task.title}
                        </h5>

                        {task.description && (
                          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 10px 0', lineHeight: 1.3 }}>
                            {task.description}
                          </p>
                        )}

                        {/* Assignee & Due Date */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--text-muted)', paddingTop: '8px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <img
                              src={task.assigneeAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                              alt="assignee"
                              style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <span>{task.assigneeName.split(' ')[0]}</span>
                          </div>

                          <span>📅 {task.dueDate.slice(5)}</span>
                        </div>

                        {/* Accessible Move Buttons */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', paddingTop: '6px', borderTop: '1px dashed rgba(0,0,0,0.05)' }}>
                          <button
                            type="button"
                            onClick={() => shiftTaskStatus(task.id, 'left')}
                            disabled={columnStatus === 'BACKLOG'}
                            style={{
                              background: 'none',
                              border: 'none',
                              fontSize: '11px',
                              color: columnStatus === 'BACKLOG' ? '#D1D5DB' : 'var(--text-secondary)',
                              cursor: columnStatus === 'BACKLOG' ? 'not-allowed' : 'pointer'
                            }}
                          >
                            ← Prev
                          </button>

                          <button
                            type="button"
                            onClick={() => shiftTaskStatus(task.id, 'right')}
                            disabled={columnStatus === 'COMPLETED'}
                            style={{
                              background: 'none',
                              border: 'none',
                              fontSize: '11px',
                              fontWeight: 700,
                              color: columnStatus === 'COMPLETED' ? '#D1D5DB' : 'var(--accent-terracotta)',
                              cursor: columnStatus === 'COMPLETED' ? 'not-allowed' : 'pointer'
                            }}
                          >
                            Next →
                          </button>
                        </div>
                      </div>
                    ))}

                    {colTasks.length === 0 && (
                      <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)', fontSize: '12px' }}>
                        No tasks in {columnStatus.toLowerCase()}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: EVENT DETAILS MODAL                                              */}
      {/* ========================================================================= */}
      {selectedEventModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(18, 18, 18, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setSelectedEventModal(null)}
        >
          <div
            className="card-white"
            style={{
              maxWidth: '560px',
              width: '100%',
              padding: '28px 32px',
              borderRadius: 'var(--radius-xl)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.25)'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--accent-terracotta)',
                  backgroundColor: 'var(--accent-terracotta-subtle)',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-pill)',
                  display: 'inline-block',
                  marginBottom: '6px'
                }}>
                  {selectedEventModal.category}
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  {selectedEventModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEventModal(null)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                ✕
              </button>
            </div>

            {/* Announcement banner */}
            {selectedEventModal.importantAnnouncement && (
              <div style={{
                backgroundColor: 'rgba(232, 89, 58, 0.08)',
                borderLeft: '4px solid var(--accent-terracotta)',
                padding: '12px 14px',
                borderRadius: '0 6px 6px 0',
                fontSize: '13px',
                fontWeight: 700,
                color: 'var(--accent-terracotta)',
                marginBottom: '16px'
              }}>
                📢 {selectedEventModal.importantAnnouncement}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              <div><strong>Timeline:</strong> {selectedEventModal.expectedTimeline} {selectedEventModal.dateNote ? `(${selectedEventModal.dateNote})` : ''}</div>
              <div><strong>Status:</strong> {selectedEventModal.status}</div>
              <div><strong>Organizer:</strong> {selectedEventModal.organizer || 'Campus Innovation Cell'}</div>
              <div><strong>Venue / Format:</strong> {selectedEventModal.location || 'Hybrid / Virtual'}</div>
            </div>

            <p style={{ fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '24px' }}>
              {selectedEventModal.description}
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  toggleAddToCalendar(selectedEventModal.id);
                  setSelectedEventModal(null);
                }}
                className="pill-button-primary"
                style={{ flex: 1, padding: '10px 0', textAlign: 'center' }}
              >
                {userCalendarEvents.includes(selectedEventModal.id) ? '✓ In My Calendar' : '+ Add to My Calendar'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedEventModal(null);
                  setActiveTab('sprint');
                }}
                className="pill-button-outline"
                style={{ flex: 1, padding: '10px 0', textAlign: 'center' }}
              >
                Plan Project Sprint →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: ADD SPRINT TASK MODAL                                            */}
      {/* ========================================================================= */}
      {isAddTaskModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(18, 18, 18, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setIsAddTaskModalOpen(false)}
        >
          <div
            className="card-white"
            style={{
              maxWidth: '520px',
              width: '100%',
              padding: '28px',
              borderRadius: 'var(--radius-xl)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.25)'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Create Sprint Task
              </h3>
              <button
                type="button"
                onClick={() => setIsAddTaskModalOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Design sensor telemetry PCB layout"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Specific requirements, deliverables, or libraries to use..."
                  value={newTaskDesc}
                  onChange={e => setNewTaskDesc(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '13px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    Assignee
                  </label>
                  <select
                    value={newTaskAssignee}
                    onChange={e => setNewTaskAssignee(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  >
                    <option value="Dhiya D">Dhiya D (Lead)</option>
                    <option value="Arjun Ramanathan">Arjun Ramanathan (Embedded)</option>
                    <option value="Kavya Sundaram">Kavya Sundaram (Full-Stack)</option>
                    <option value="Vikram Patel">Vikram Patel (Cloud)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    Priority
                  </label>
                  <select
                    value={newTaskPriority}
                    onChange={e => setNewTaskPriority(e.target.value as SprintTaskPriority)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTaskDueDate}
                    onChange={e => setNewTaskDueDate(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    Sprint Phase
                  </label>
                  <select
                    value={newTaskSprintId}
                    onChange={e => setNewTaskSprintId(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  >
                    {DEFAULT_SPRINT_PHASES.map(ph => (
                      <option key={ph.id} value={ph.id}>{ph.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsAddTaskModalOpen(false)}
                  className="pill-button-outline"
                  style={{ flex: 1, padding: '10px 0', textAlign: 'center' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pill-button-primary"
                  style={{ flex: 1, padding: '10px 0', textAlign: 'center' }}
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
