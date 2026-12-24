import { StudentProfile, Team, Application, Invitation, InAppNotification, HackathonSprint, ChatGroup, ChatMessage } from '../types';

export const INITIAL_STUDENTS: StudentProfile[] = [];

export const INITIAL_TEAMS: Team[] = [
  {
    id: 'team-prism-engine',
    name: 'Prism Engine',
    projectTitle: 'Prism Engine: High-Frequency Agentic IDE',
    description: 'Next-gen distributed execution workspace for high-speed AI agent loops, real-time tree-sitter telemetry, and low-latency collaboration.',
    category: 'AI & Machine Learning',
    hackathonName: 'Global Agent Hack 2025',
    createdBy: 'student-alex',
    creatorName: 'Alex Rivera',
    creatorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    collegeId: 'stanford',
    collegeName: 'Stanford University',
    teamSizeLimit: 4,
    memberCount: 2,
    applicationDeadline: '2026-11-05',
    visibility: 'public',
    status: 'recruiting',
    requiredSkills: ['Python', 'FastAPI', 'PyTorch', 'React', 'TypeScript'],
    memberIds: ['student-alex', 'student-marcus'],
    openRoles: [
      {
        id: 'role-ai-ml',
        title: 'AI/ML Systems Engineer',
        description: 'Optimize quantized LLM inference pipelines and build vector embeddings cache.',
        requiredSkills: ['Python', 'PyTorch', 'FastAPI'],
        positionsAvailable: 1,
        status: 'open'
      },
      {
        id: 'role-ui-ux',
        title: 'Product & Visual Designer',
        description: 'Refine interaction design, latency HUD graphs, and dark theme design tokens.',
        requiredSkills: ['UI/UX Design', 'Figma'],
        positionsAvailable: 1,
        status: 'open'
      }
    ],
    members: [
      {
        userId: 'student-alex',
        fullName: 'Alex Rivera',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
        role: 'Frontend Architect',
        membershipRole: 'leader',
        joinedAt: '2026-10-01',
        status: 'active'
      },
      {
        userId: 'student-marcus',
        fullName: 'Marcus Vance',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
        role: 'Backend Engineer',
        membershipRole: 'member',
        joinedAt: '2026-10-04',
        status: 'active'
      }
    ]
  },
  {
    id: 'team-omnitrace',
    name: 'OmniTrace',
    projectTitle: 'OmniTrace: Autonomous Drone Wildfire Swarm',
    description: 'Hardware-accelerated edge AI on drones paired with thermal sensor mesh to detect early-stage wildfire hotspots and stream live telemetry.',
    category: 'IoT & Embedded Systems',
    hackathonName: 'ETHGlobal London 25',
    createdBy: 'student-david',
    creatorName: 'David Kim',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    collegeId: 'mit',
    collegeName: 'MIT',
    teamSizeLimit: 4,
    memberCount: 2,
    applicationDeadline: '2026-11-12',
    visibility: 'public',
    status: 'recruiting',
    requiredSkills: ['ESP32', 'C and C++', 'Embedded Systems', 'React', 'Computer Vision'],
    memberIds: ['student-david'],
    openRoles: [
      {
        id: 'role-cv-engineer',
        title: 'Computer Vision Engineer',
        description: 'Process edge infrared thermal frames to flag flare-ups with low false-positive rate.',
        requiredSkills: ['Python', 'Computer Vision', 'PyTorch'],
        positionsAvailable: 1,
        status: 'open'
      },
      {
        id: 'role-frontend-dash',
        title: 'Incident Command UI Lead',
        description: 'Build web dashboard displaying real-time GPS drone positions and heat maps.',
        requiredSkills: ['React', 'TypeScript', 'Mapbox'],
        positionsAvailable: 1,
        status: 'open'
      }
    ],
    members: [
      {
        userId: 'student-david',
        fullName: 'David Kim',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
        role: 'Firmware & Hardware Lead',
        membershipRole: 'leader',
        joinedAt: '2026-10-08',
        status: 'active'
      }
    ]
  },
  {
    id: 'team-loom-ui',
    name: 'Loom UI',
    projectTitle: 'Loom UI: Zero-Runtime Accessible Design Canvas',
    description: 'Next generation generative design workspace mapping Figma tokens to production-ready React 19 components with zero style drift.',
    category: 'Web Development',
    hackathonName: 'Open Knowledge Summit Sprint',
    createdBy: 'student-sarah',
    creatorName: 'Sarah Chen',
    creatorAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
    collegeId: 'cmu',
    collegeName: 'Carnegie Mellon University',
    teamSizeLimit: 3,
    memberCount: 1,
    applicationDeadline: '2026-11-20',
    visibility: 'public',
    status: 'recruiting',
    requiredSkills: ['UI/UX Design', 'React', 'TypeScript', 'Tailwind CSS'],
    openRoles: [
      {
        id: 'role-lead-frontend',
        title: 'Full-Stack React Engineer',
        description: 'Convert AST code trees and implement export pipelines for Next.js and Vite.',
        requiredSkills: ['React', 'TypeScript', 'Node.js'],
        positionsAvailable: 1,
        status: 'open'
      }
    ],
    members: [
      {
        userId: 'student-sarah',
        fullName: 'Sarah Chen',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
        role: 'Lead Design Systems',
        membershipRole: 'leader',
        joinedAt: '2026-10-10',
        status: 'active'
      }
    ]
  }
];

export const INITIAL_HACKATHONS: HackathonSprint[] = [
  {
    id: 'hack-agent-2025',
    title: 'Global Agent Hack 2025',
    organizer: 'AI Innovation Foundation',
    statusBadge: 'OPENS IN 12 HRS',
    badgeType: 'urgent',
    prizePool: '$150,000 USD',
    teamCount: 120,
    startDate: 'Nov 1, 2026',
    endDate: 'Nov 3, 2026',
    tags: ['Autonomous Agents', 'Reasoning Models', 'Tool Use'],
    description: '48-hour global sprint building next-generation agent workflows and multi-modal assistants.'
  },
  {
    id: 'hack-knowledge-summit',
    title: 'Open Knowledge Summit Sprint',
    organizer: 'Decentralized Science Guild',
    statusBadge: 'REGISTRATION OPEN',
    badgeType: 'success',
    prizePool: '$75,000 USD',
    teamCount: 64,
    startDate: 'Nov 14, 2026',
    endDate: 'Nov 16, 2026',
    tags: ['DeSci', 'Open Source', 'Scientific Literature'],
    description: 'Accelerate collaborative peer review, academic knowledge graphs, and open science.'
  },
  {
    id: 'hack-ethglobal-london',
    title: 'ETHGlobal London 25',
    organizer: 'ETHGlobal',
    statusBadge: 'STARTS IN 5 DAYS',
    badgeType: 'warning',
    prizePool: '$250,000 USD',
    teamCount: 190,
    startDate: 'Nov 20, 2026',
    endDate: 'Nov 22, 2026',
    tags: ['Web3', 'Zero-Knowledge', 'Smart Contracts'],
    description: 'Europe premier hackathon uniting developers building verifiable applications.'
  }
];

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app-001',
    teamId: 'team-prism-engine',
    teamName: 'Prism Engine',
    applicantId: 'student-priya',
    applicantName: 'Priya Sharma',
    applicantAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    roleId: 'role-ai-ml',
    roleTitle: 'AI/ML Systems Engineer',
    message: 'Hey Alex! I have extensive PyTorch and FastAPI experience from my research at Berkeley and would love to build the agent memory and embeddings module.',
    status: 'pending',
    matchScore: 94,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString()
  }
];

export const INITIAL_INVITATIONS: Invitation[] = [
  {
    id: 'inv-001',
    teamId: 'team-omnitrace',
    teamName: 'OmniTrace',
    roleId: 'role-frontend-dash',
    roleTitle: 'Incident Command UI Lead',
    inviterId: 'student-david',
    inviterName: 'David Kim',
    inviteeId: 'student-alex',
    inviteeName: 'Alex Rivera',
    inviteeAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

export const INITIAL_NOTIFICATIONS: InAppNotification[] = [
  {
    id: 'notif-1',
    recipientId: 'student-alex',
    type: 'new_application',
    title: 'New Team Application',
    message: 'Priya Sharma applied to join "Prism Engine" as AI/ML Systems Engineer (94% Compatibility).',
    actorId: 'student-priya',
    actorName: 'Priya Sharma',
    relatedEntityType: 'team',
    relatedEntityId: 'team-prism-engine',
    isRead: false,
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'notif-2',
    recipientId: 'student-alex',
    type: 'team_invitation',
    title: 'Team Invitation Received! ✉️',
    message: 'David Kim invited you to join "OmniTrace" as Incident Command UI Lead.',
    actorId: 'student-david',
    actorName: 'David Kim',
    relatedEntityType: 'team',
    relatedEntityId: 'team-omnitrace',
    isRead: false,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

export const INITIAL_CHATS: ChatGroup[] = [
  {
    id: 'team-prism-engine',
    teamId: 'team-prism-engine',
    teamName: 'Prism Engine',
    category: 'AI & Machine Learning',
    memberIds: ['student-alex', 'student-marcus'],
    createdBy: 'student-alex',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    lastMessage: 'Let\'s finalize the model quantization specs tonight.',
    lastMessageAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    lastSenderId: 'student-alex',
    lastSenderName: 'Alex Rivera'
  },
  {
    id: 'team-omnitrace',
    teamId: 'team-omnitrace',
    teamName: 'OmniTrace',
    category: 'IoT & Embedded Systems',
    memberIds: ['student-david'],
    createdBy: 'student-david',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    lastMessage: 'Squad created! Welcome to the group chat.',
    lastMessageAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    lastSenderId: 'system',
    lastSenderName: 'HackMate'
  }
];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'team-prism-engine': [
    {
      id: 'msg-p1',
      chatId: 'team-prism-engine',
      senderId: 'system',
      senderName: 'HackMate',
      senderAvatar: '',
      text: 'Welcome to Prism Engine! Group chat is ready.',
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
    },
    {
      id: 'msg-p2',
      chatId: 'team-prism-engine',
      senderId: 'student-alex',
      senderName: 'Alex Rivera',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      text: 'Hey Marcus! Good to have you on board.',
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
    },
    {
      id: 'msg-p3',
      chatId: 'team-prism-engine',
      senderId: 'student-marcus',
      senderName: 'Marcus Vance',
      senderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
      text: 'Stoked to build this! Working on the FastAPI telemetry server now.',
      createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
    },
    {
      id: 'msg-p4',
      chatId: 'team-prism-engine',
      senderId: 'student-alex',
      senderName: 'Alex Rivera',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      text: 'Let\'s finalize the model quantization specs tonight.',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ],
  'team-omnitrace': [
    {
      id: 'msg-o1',
      chatId: 'team-omnitrace',
      senderId: 'system',
      senderName: 'HackMate',
      senderAvatar: '',
      text: 'Welcome to OmniTrace! Real-time group chat is active.',
      createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
    }
  ]
};

// Helper LocalStorage persistent mock database
class MockStore {
  private students: StudentProfile[] = INITIAL_STUDENTS;
  public teams: Team[] = INITIAL_TEAMS;
  public applications: Application[] = INITIAL_APPLICATIONS;
  public invitations: Invitation[] = INITIAL_INVITATIONS;
  public notifications: InAppNotification[] = INITIAL_NOTIFICATIONS;
  public chats: ChatGroup[] = INITIAL_CHATS;
  public messages: Record<string, ChatMessage[]> = INITIAL_MESSAGES;
  private currentStudentId: string = '';
  private chatListeners: ((chats: ChatGroup[]) => void)[] = [];
  private messageListeners: Record<string, ((msgs: ChatMessage[]) => void)[]> = {};
  private notificationListeners: ((notifs: InAppNotification[]) => void)[] = [];

  constructor() {
    this.load();
  }

  private load() {
    try {
      const stored = localStorage.getItem('hackmate_mock_store');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.students && Array.isArray(parsed.students) && parsed.students.length > 0) {
          const userCreated = parsed.students.filter((s: any) => s && s.uid && !s.uid.startsWith("student-") && !s.uid.startsWith("mock-student-"));
          const storedUids = new Set(userCreated.map((s: any) => s.uid));
          const initialRemaining = INITIAL_STUDENTS.filter(s => !storedUids.has(s.uid));
          this.students = [...userCreated, ...initialRemaining];
        } else {
          this.students = [...INITIAL_STUDENTS];
        }
        if (parsed.teams) this.teams = parsed.teams;
        if (parsed.applications) this.applications = parsed.applications;
        if (parsed.invitations) this.invitations = parsed.invitations;
        if (parsed.notifications) this.notifications = parsed.notifications;
        if (parsed.chats) this.chats = parsed.chats;
        if (parsed.messages) this.messages = parsed.messages;
        if (parsed.currentStudentId) this.currentStudentId = parsed.currentStudentId;
      }
    } catch {
      // Ignore fallback
    }
  }

  private save() {
    try {
      localStorage.setItem('hackmate_mock_store', JSON.stringify({
        students: this.students,
        teams: this.teams,
        applications: this.applications,
        invitations: this.invitations,
        notifications: this.notifications,
        chats: this.chats,
        messages: this.messages,
        currentStudentId: this.currentStudentId
      }));
    } catch {
      // Ignore
    }
  }

  getCurrentUser(): StudentProfile {
    return this.students.find(s => s.uid === this.currentStudentId) || this.students[0];
  }

  switchUser(studentId: string): StudentProfile {
    this.currentStudentId = studentId;
    this.save();
    return this.getCurrentUser();
  }

  getAllStudents(): StudentProfile[] {
    return [...this.students];
  }

  getStudent(uid: string): StudentProfile | undefined {
    return this.students.find(s => s.uid === uid);
  }

  saveProfile(profile: StudentProfile): StudentProfile {
    const idx = this.students.findIndex(s => s.uid === profile.uid);
    if (idx >= 0) {
      this.students[idx] = { ...this.students[idx], ...profile, updatedAt: new Date().toISOString() };
    } else {
      this.students.push({ ...profile, createdAt: new Date().toISOString() });
    }
    this.save();
    return profile;
  }

  getAllTeams(): Team[] {
    return [...this.teams];
  }

  getTeam(id: string): Team | undefined {
    return this.teams.find(t => t.id === id);
  }

  createTeam(team: Partial<Team>, leader?: StudentProfile): Team {
    const user = leader || this.getCurrentUser();
    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name: team.name || 'New Project Team',
      projectTitle: team.projectTitle || team.name || 'New Project',
      description: team.description || '',
      category: team.category || 'General',
      hackathonName: team.hackathonName || '',
      createdBy: user.uid,
      creatorName: user.fullName,
      creatorAvatar: user.avatarUrl,
      collegeId: user.collegeId || '',
      collegeName: user.collegeName,
      teamSizeLimit: team.teamSizeLimit || 4,
      memberCount: 1,
      visibility: team.visibility || 'public',
      status: 'recruiting',
      requiredSkills: team.requiredSkills || [],
      memberIds: [user.uid],
      openRoles: team.openRoles || [],
      members: [
        {
          userId: user.uid,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
          role: 'Team Leader',
          membershipRole: 'leader',
          joinedAt: new Date().toISOString(),
          status: 'active'
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.teams.unshift(newTeam);

    // Initialize mock chat for this team
    const newChat: ChatGroup = {
      id: newTeam.id,
      teamId: newTeam.id,
      teamName: newTeam.name,
      category: newTeam.category,
      memberIds: [user.uid],
      createdBy: user.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: 'Squad created! Group chat is ready.',
      lastMessageAt: new Date().toISOString(),
      lastSenderName: 'HackMate'
    };
    this.chats.unshift(newChat);
    this.messages[newTeam.id] = [
      {
        id: `msg-${Date.now()}`,
        chatId: newTeam.id,
        senderId: 'system',
        senderName: 'HackMate',
        senderAvatar: '',
        text: `Welcome to ${newTeam.name}! Group chat is active.`,
        createdAt: new Date().toISOString()
      }
    ];
    this.notifyChatListeners();

    this.save();
    return newTeam;
  }

  applyToTeam(
    teamId: string,
    roleId: string,
    roleTitle: string,
    message: string,
    matchScore: number,
    applicant?: StudentProfile,
    existingId?: string
  ): Application {
    const user = applicant || this.getCurrentUser();
    const team = this.getTeam(teamId);
    const newApp: Application = {
      id: existingId || `app-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      teamId,
      teamName: team?.name || 'Team',
      applicantId: user.uid,
      applicantName: user.fullName,
      applicantAvatar: user.avatarUrl,
      roleId,
      roleTitle,
      message,
      status: 'pending',
      matchScore,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const existingIdx = this.applications.findIndex(a => a.id === newApp.id);
    if (existingIdx >= 0) {
      this.applications[existingIdx] = newApp;
    } else {
      this.applications.unshift(newApp);
    }

    // Add intimation notification specifically to team leader
    if (team) {
      this.notifications.unshift({
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        recipientId: team.createdBy,
        type: 'new_application',
        title: 'New Team Application',
        message: `${user.fullName} applied for ${roleTitle} in "${team.name}" (${matchScore}% Match).`,
        actorId: user.uid,
        actorName: user.fullName,
        relatedEntityType: 'team',
        relatedEntityId: teamId,
        isRead: false,
        createdAt: new Date().toISOString()
      });
      this.notifyNotificationListeners();
    }

    this.save();
    return newApp;
  }

  acceptApplication(applicationId: string): boolean {
    const app = this.applications.find(a => a.id === applicationId);
    if (!app || app.status !== 'pending') return false;

    const team = this.teams.find(t => t.id === app.teamId);
    if (!team) return false;

    if (team.memberCount >= team.teamSizeLimit) {
      throw new Error(`Team has already reached capacity (${team.teamSizeLimit} members).`);
    }

    app.status = 'accepted';
    app.updatedAt = new Date().toISOString();

    const applicant = this.getStudent(app.applicantId);
    team.memberCount += 1;
    team.members = team.members || [];
    team.members.push({
      userId: app.applicantId,
      fullName: app.applicantName,
      avatarUrl: app.applicantAvatar,
      role: app.roleTitle,
      membershipRole: 'member',
      joinedAt: new Date().toISOString(),
      status: 'active'
    });
    team.memberIds = Array.from(new Set([...(team.memberIds || []), app.applicantId]));

    // Also update / create team chat
    let chat = this.chats.find(c => c.teamId === app.teamId);
    if (!chat) {
      chat = {
        id: app.teamId,
        teamId: app.teamId,
        teamName: team.name,
        category: team.category,
        memberIds: [team.createdBy, app.applicantId],
        createdBy: team.createdBy,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMessage: `${app.applicantName} joined the squad!`,
        lastMessageAt: new Date().toISOString(),
        lastSenderName: 'HackMate'
      };
      this.chats.unshift(chat);
    } else {
      chat.memberIds = Array.from(new Set([...chat.memberIds, app.applicantId]));
      chat.updatedAt = new Date().toISOString();
      chat.lastMessage = `${app.applicantName} joined the squad!`;
      chat.lastMessageAt = new Date().toISOString();
      chat.lastSenderName = 'HackMate';
    }
    if (!this.messages[app.teamId]) this.messages[app.teamId] = [];
    this.messages[app.teamId].push({
      id: `msg-${Date.now()}`,
      chatId: app.teamId,
      senderId: 'system',
      senderName: 'HackMate',
      senderAvatar: '',
      text: `${app.applicantName} joined the squad as ${app.roleTitle}! Group chat is active.`,
      createdAt: new Date().toISOString()
    });
    this.notifyChatListeners();
    this.notifyMessageListeners(app.teamId);

    // Mark open role filled if positions filled
    const role = team.openRoles?.find(r => r.id === app.roleId);
    if (role) {
      role.positionsAvailable -= 1;
      if (role.positionsAvailable <= 0) role.status = 'filled';
    }

    // Notify applicant with direct intimation
    this.notifications.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      recipientId: app.applicantId,
      type: 'application_accepted',
      title: 'Application Accepted! 🎉',
      message: `Your application to join "${team.name}" as ${app.roleTitle} was accepted!`,
      actorId: team.createdBy,
      actorName: team.creatorName,
      relatedEntityType: 'team',
      relatedEntityId: team.id,
      isRead: false,
      createdAt: new Date().toISOString()
    });
    this.notifyNotificationListeners();

    this.save();
    return true;
  }

  rejectApplication(applicationId: string): boolean {
    const app = this.applications.find(a => a.id === applicationId);
    if (!app) return false;
    app.status = 'rejected';
    app.updatedAt = new Date().toISOString();

    const team = this.getTeam(app.teamId);
    this.notifications.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      recipientId: app.applicantId,
      type: 'application_rejected',
      title: 'Application Update',
      message: `Your application to join "${team?.name || 'the squad'}" for ${app.roleTitle || 'a position'} was reviewed and not selected.`,
      actorId: team?.createdBy,
      actorName: team?.creatorName,
      relatedEntityType: 'team',
      relatedEntityId: app.teamId,
      isRead: false,
      createdAt: new Date().toISOString()
    });
    this.notifyNotificationListeners();

    this.save();
    return true;
  }

  getApplicationsForTeam(teamId: string): Application[] {
    return this.applications.filter(a => a.teamId === teamId);
  }

  getUserApplications(userId: string): Application[] {
    return this.applications.filter(a => a.applicantId === userId);
  }

  getInvitationsForUser(userId: string): Invitation[] {
    return this.invitations.filter(i => i.inviteeId === userId);
  }

  respondToInvitation(invitationId: string, accept: boolean): boolean {
    const inv = this.invitations.find(i => i.id === invitationId);
    if (!inv || inv.status !== 'pending') return false;

    inv.status = accept ? 'accepted' : 'declined';
    inv.updatedAt = new Date().toISOString();

    if (accept) {
      const team = this.getTeam(inv.teamId);
      if (team && team.memberCount < team.teamSizeLimit) {
        team.memberCount += 1;
        team.members = team.members || [];
        team.members.push({
          userId: inv.inviteeId,
          fullName: inv.inviteeName,
          avatarUrl: inv.inviteeAvatar,
          role: inv.roleTitle || 'Member',
          membershipRole: 'member',
          joinedAt: new Date().toISOString(),
          status: 'active'
        });
        team.memberIds = Array.from(new Set([...(team.memberIds || []), inv.inviteeId]));
      }

      // Add to singular team group chat
      let chat = this.chats.find(c => c.teamId === inv.teamId);
      if (!chat) {
        chat = {
          id: inv.teamId,
          teamId: inv.teamId,
          teamName: team?.name || inv.teamName,
          category: team?.category || 'General',
          memberIds: Array.from(new Set([...(team?.memberIds || []), team?.createdBy, inv.inviteeId].filter(Boolean))) as string[],
          createdBy: team?.createdBy || inv.inviterId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastMessage: `${inv.inviteeName} joined the squad!`,
          lastMessageAt: new Date().toISOString(),
          lastSenderName: 'HackMate'
        };
        this.chats.unshift(chat);
      } else {
        chat.memberIds = Array.from(new Set([...chat.memberIds, inv.inviteeId]));
        chat.updatedAt = new Date().toISOString();
        chat.lastMessage = `${inv.inviteeName} joined the squad!`;
        chat.lastMessageAt = new Date().toISOString();
        chat.lastSenderName = 'HackMate';
      }

      if (!this.messages[inv.teamId]) this.messages[inv.teamId] = [];
      this.messages[inv.teamId].push({
        id: `msg-${Date.now()}`,
        chatId: inv.teamId,
        senderId: 'system',
        senderName: 'HackMate',
        senderAvatar: '',
        text: `${inv.inviteeName} joined the squad as ${inv.roleTitle || 'Member'}. Group chat is ready!`,
        createdAt: new Date().toISOString()
      });

      this.notifyChatListeners();
      this.notifyMessageListeners(inv.teamId);
    }

    this.save();
    return true;
  }

  ensureGroupChat(teamId: string, teamName?: string, memberIds?: string[], createdBy?: string): ChatGroup {
    let chat = this.chats.find(c => c.teamId === teamId);
    if (!chat) {
      const team = this.getTeam(teamId);
      const members = Array.from(new Set([...(team?.memberIds || []), ...(memberIds || []), team?.createdBy, createdBy].filter(Boolean))) as string[];
      chat = {
        id: teamId,
        teamId,
        teamName: teamName || team?.name || 'Squad Chat',
        category: team?.category || 'General',
        memberIds: members,
        createdBy: createdBy || team?.createdBy || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMessage: 'Squad group chat ready. Welcome!',
        lastMessageAt: new Date().toISOString(),
        lastSenderName: 'HackMate'
      };
      this.chats.unshift(chat);
      if (!this.messages[teamId]) {
        this.messages[teamId] = [
          {
            id: `msg-${Date.now()}`,
            chatId: teamId,
            senderId: 'system',
            senderName: 'HackMate',
            senderAvatar: '',
            text: `Welcome to ${chat.teamName}! Real-time group chat is active.`,
            createdAt: new Date().toISOString()
          }
        ];
      }
      this.notifyChatListeners();
    } else if (memberIds && memberIds.length > 0) {
      chat.memberIds = Array.from(new Set([...chat.memberIds, ...memberIds]));
      this.notifyChatListeners();
    }
    this.save();
    return chat;
  }

  getUserChats(userId: string): ChatGroup[] {
    return this.chats
      .filter(c => c.memberIds?.includes(userId))
      .sort((a, b) => new Date(b.lastMessageAt || b.updatedAt).getTime() - new Date(a.lastMessageAt || a.updatedAt).getTime());
  }

  getGroupChat(teamId: string): ChatGroup | null {
    return this.chats.find(c => c.teamId === teamId) || null;
  }

  getMessages(teamId: string): ChatMessage[] {
    return this.messages[teamId] || [];
  }

  subscribeToUserChats(userId: string, callback: (chats: ChatGroup[]) => void): () => void {
    callback(this.getUserChats(userId));
    const listener = (allChats: ChatGroup[]) => {
      callback(allChats.filter(c => c.memberIds?.includes(userId)));
    };
    this.chatListeners.push(listener);
    return () => {
      this.chatListeners = this.chatListeners.filter(l => l !== listener);
    };
  }

  subscribeToMessages(teamId: string, callback: (messages: ChatMessage[]) => void): () => void {
    callback(this.getMessages(teamId));
    if (!this.messageListeners[teamId]) {
      this.messageListeners[teamId] = [];
    }
    this.messageListeners[teamId].push(callback);
    return () => {
      if (this.messageListeners[teamId]) {
        this.messageListeners[teamId] = this.messageListeners[teamId].filter(l => l !== callback);
      }
    };
  }

  sendMessage(teamId: string, sender: { uid: string; fullName: string; avatarUrl?: string }, text: string): ChatMessage {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      chatId: teamId,
      senderId: sender.uid,
      senderName: sender.fullName,
      senderAvatar: sender.avatarUrl,
      text,
      createdAt: new Date().toISOString()
    };

    if (!this.messages[teamId]) {
      this.messages[teamId] = [];
    }
    this.messages[teamId].push(newMsg);

    const chat = this.chats.find(c => c.teamId === teamId);
    if (chat) {
      chat.lastMessage = text;
      chat.lastMessageAt = new Date().toISOString();
      chat.lastSenderId = sender.uid;
      chat.lastSenderName = sender.fullName;
      chat.updatedAt = new Date().toISOString();
    }

    this.notifyChatListeners();
    this.notifyMessageListeners(teamId);
    this.save();
    return newMsg;
  }

  private notifyChatListeners() {
    this.chatListeners.forEach(listener => listener([...this.chats]));
  }

  private notifyMessageListeners(teamId: string) {
    const list = this.messageListeners[teamId];
    if (list) {
      const msgs = this.getMessages(teamId);
      list.forEach(listener => listener([...msgs]));
    }
  }

  getNotifications(userId: string): InAppNotification[] {
    // Return all notifications intended for this user or broadcasts, sorted descending
    return [...this.notifications]
      .filter(n => !n.recipientId || n.recipientId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  subscribeToNotifications(userId: string, callback: (notifs: InAppNotification[]) => void): () => void {
    callback(this.getNotifications(userId));
    const listener = () => {
      callback(this.getNotifications(userId));
    };
    this.notificationListeners.push(listener);
    return () => {
      this.notificationListeners = this.notificationListeners.filter(l => l !== listener);
    };
  }

  notifyNotificationListeners() {
    this.notificationListeners.forEach(listener => {
      try {
        listener(this.notifications);
      } catch (err) {
        console.warn('Notification listener callback error:', err);
      }
    });
  }

  markNotificationRead(notificationId: string) {
    const notif = this.notifications.find(n => n.id === notificationId);
    if (notif) notif.isRead = true;
    this.save();
    this.notifyNotificationListeners();
  }

  markAllNotificationsRead() {
    this.notifications.forEach(n => { n.isRead = true; });
    this.save();
    this.notifyNotificationListeners();
  }
}

export const mockStore = new MockStore();
