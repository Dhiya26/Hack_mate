import { HackathonEvent, SprintTask, SprintPhase, DashboardActivity } from '../types';

export const DEFAULT_HACKATHON_EVENTS: HackathonEvent[] = [
  {
    id: 'event-ideathon-2026',
    name: 'Ideathon',
    category: 'Ideathon',
    status: 'Problem Statement Releasing Soon',
    importantAnnouncement: 'Problem Statement Release – This Saturday, 31 October 2026.',
    expectedTimeline: '31 October 2026',
    exactDate: '2026-10-31',
    hasExactDate: true,
    releaseDateISO: '2026-10-31T09:00:00+05:30',
    description: 'Get ready to explore the problem statements, brainstorm innovative solutions, and start building your ideas.',
    accentColor: '#E8593A',
    isNearest: true,
    remindersEnabled: true,
    badgeText: 'Problem Statement Releasing Soon',
    location: 'Campus Innovation Center & Virtual Hub',
    organizer: 'HackMate & Campus Innovation Cell'
  },
  {
    id: 'event-29solution-2027',
    name: '29 Solution Edition 2',
    category: 'Innovation / Hackathon',
    status: 'Upcoming',
    importantAnnouncement: null,
    expectedTimeline: 'January 2027',
    exactDate: null,
    hasExactDate: false,
    dateNote: 'Date to be announced',
    description: 'Prepare your team, explore innovative problem-solving opportunities, and get ready for the second edition.',
    accentColor: '#4A5568',
    isNearest: false,
    remindersEnabled: false,
    badgeText: 'Upcoming',
    location: 'Main Auditorium & Hardware Prototyping Lab',
    organizer: '29 Solution Foundation'
  },
  {
    id: 'event-pragyanya-2027',
    name: 'Pragyanya Hackathon',
    category: 'Hackathon',
    status: 'Upcoming',
    importantAnnouncement: null,
    expectedTimeline: 'February 2027',
    exactDate: null,
    hasExactDate: false,
    dateNote: 'Date to be announced',
    description: 'Start preparing your team and project ideas for the upcoming Pragyanya Hackathon.',
    accentColor: '#319795',
    isNearest: false,
    remindersEnabled: false,
    badgeText: 'Upcoming',
    location: 'Tech Park Campus',
    organizer: 'Pragyanya Tech Forum'
  }
];

export const DEFAULT_SPRINT_PHASES: SprintPhase[] = [
  {
    id: 'sprint-1',
    number: '01',
    title: 'SPRINT 01 – IDEA & RESEARCH',
    shortName: 'Idea & Research',
    duration: 'Week 1 • Oct 28 - Nov 03',
    description: 'Understand problem statement, research existing solutions, finalize project idea.'
  },
  {
    id: 'sprint-2',
    number: '02',
    title: 'SPRINT 02 – DESIGN & DEVELOPMENT',
    shortName: 'Design & Dev',
    duration: 'Week 2 • Nov 04 - Nov 17',
    description: 'Finalize system architecture, design hardware/software components, begin implementation.'
  },
  {
    id: 'sprint-3',
    number: '03',
    title: 'SPRINT 03 – INTEGRATION & TESTING',
    shortName: 'Integration & Test',
    duration: 'Week 3 • Nov 18 - Nov 27',
    description: 'Integrate all modules, test functionality, fix bugs.'
  },
  {
    id: 'sprint-4',
    number: '04',
    title: 'SPRINT 04 – FINAL SUBMISSION',
    shortName: 'Final Submission',
    duration: 'Week 4 • Nov 28 - Dec 05',
    description: 'Prepare documentation, create presentation, finalize prototype, submit project.'
  }
];

export const DEFAULT_SPRINT_TASKS: SprintTask[] = [
  {
    id: 'task-1',
    sprintId: 'sprint-1',
    teamId: 'team-prism-engine',
    title: 'Understand Ideathon problem statements',
    description: 'Analyze the problem statements released on 31 October and map out potential technology stacks.',
    assigneeName: 'Dhiya D',
    assigneeAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
    priority: 'High',
    dueDate: '2026-10-31',
    status: 'IN PROGRESS',
    createdAt: '2026-10-28'
  },
  {
    id: 'task-2',
    sprintId: 'sprint-1',
    teamId: 'team-prism-engine',
    title: 'Research existing campus solutions & benchmarks',
    description: 'Literature and patent scan for smart edge device telemetry and energy consumption.',
    assigneeName: 'Arjun Ramanathan',
    assigneeAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100',
    priority: 'Medium',
    dueDate: '2026-11-01',
    status: 'BACKLOG',
    createdAt: '2026-10-28'
  },
  {
    id: 'task-3',
    sprintId: 'sprint-1',
    teamId: 'team-prism-engine',
    title: 'Finalize multidisciplinary project concept & pitch',
    description: 'Draft the 1-pager proposal combining hardware sensing and real-time dashboard.',
    assigneeName: 'Kavya Sundaram',
    assigneeAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
    priority: 'High',
    dueDate: '2026-11-03',
    status: 'TO DO',
    createdAt: '2026-10-29'
  },
  {
    id: 'task-4',
    sprintId: 'sprint-2',
    teamId: 'team-prism-engine',
    title: 'Draft system architecture diagram & component schematics',
    description: 'Define block diagrams for ESP32 microcontroller, sensors, and Firestore pipeline.',
    assigneeName: 'Dhiya D',
    assigneeAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
    priority: 'High',
    dueDate: '2026-11-07',
    status: 'TO DO',
    createdAt: '2026-10-29'
  },
  {
    id: 'task-5',
    sprintId: 'sprint-2',
    teamId: 'team-prism-engine',
    title: 'Implement sensor telemetry backend ingestion',
    description: 'Create API endpoints and streaming listener for high-frequency telemetry data.',
    assigneeName: 'Vikram Patel',
    assigneeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
    priority: 'Medium',
    dueDate: '2026-11-12',
    status: 'BACKLOG',
    createdAt: '2026-10-29'
  },
  {
    id: 'task-6',
    sprintId: 'sprint-3',
    teamId: 'team-prism-engine',
    title: 'Integrate hardware sensors with frontend dashboard',
    description: 'Verify live socket / Firestore push updates on sensor trigger.',
    assigneeName: 'Arjun Ramanathan',
    assigneeAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100',
    priority: 'High',
    dueDate: '2026-11-20',
    status: 'BACKLOG',
    createdAt: '2026-10-30'
  },
  {
    id: 'task-7',
    sprintId: 'sprint-3',
    teamId: 'team-prism-engine',
    title: 'Execute stress testing & edge-case validation',
    description: 'Ensure 0 packet loss when connection disconnects and reconnects.',
    assigneeName: 'Kavya Sundaram',
    assigneeAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
    priority: 'Medium',
    dueDate: '2026-11-24',
    status: 'BACKLOG',
    createdAt: '2026-10-30'
  },
  {
    id: 'task-8',
    sprintId: 'sprint-1',
    teamId: 'team-prism-engine',
    title: 'Form HackMate project team & assign core roles',
    description: 'Recruited members across Hardware, Embedded, and Frontend disciplines.',
    assigneeName: 'Dhiya D',
    assigneeAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
    priority: 'High',
    dueDate: '2026-10-27',
    status: 'COMPLETED',
    createdAt: '2026-10-26'
  },
  {
    id: 'task-9',
    sprintId: 'sprint-1',
    teamId: 'team-prism-engine',
    title: 'Set up GitHub repository & HackMate Squad Group Chat',
    description: 'Configured branch rules, shared repository link, and initialized squad communication.',
    assigneeName: 'Vikram Patel',
    assigneeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
    priority: 'Low',
    dueDate: '2026-10-28',
    status: 'COMPLETED',
    createdAt: '2026-10-26'
  }
];

export const DEFAULT_ACTIVITIES: DashboardActivity[] = [
  {
    id: 'act-1',
    type: 'task_updated',
    title: 'Dhiya D marked "Set up GitHub repository" as COMPLETED',
    subtitle: 'Prism Engine • Sprint 01',
    timestamp: '15 mins ago',
    teamName: 'Prism Engine',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
  },
  {
    id: 'act-2',
    type: 'member_joined',
    title: 'Arjun Ramanathan accepted invitation to join Prism Engine',
    subtitle: 'Assigned Role: Embedded Systems Engineer',
    timestamp: '2 hours ago',
    teamName: 'Prism Engine',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100'
  },
  {
    id: 'act-3',
    type: 'announcement',
    title: 'Ideathon Problem Statement Release – This Saturday, 31 October 2026',
    subtitle: 'Campus Innovation Cell • Important Announcement',
    timestamp: '5 hours ago',
    teamName: 'Ideathon',
    avatarUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=100'
  },
  {
    id: 'act-4',
    type: 'message',
    title: 'Kavya Sundaram posted new message in Prism Engine Squad Chat',
    subtitle: '"Reviewing our power budget for the sensor node!"',
    timestamp: '1 day ago',
    teamName: 'Prism Engine',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'
  }
];

export function getStoredSprintTasks(): SprintTask[] {
  try {
    const raw = localStorage.getItem('HACKMATE_SPRINT_TASKS');
    return raw ? JSON.parse(raw) : DEFAULT_SPRINT_TASKS;
  } catch (e) {
    return DEFAULT_SPRINT_TASKS;
  }
}

export function saveStoredSprintTasks(tasks: SprintTask[]): void {
  try {
    localStorage.setItem('HACKMATE_SPRINT_TASKS', JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save sprint tasks to localStorage:', e);
  }
}

export function getStoredEventReminders(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem('HACKMATE_EVENT_REMINDERS');
    return raw ? JSON.parse(raw) : { 'event-ideathon-2026': true };
  } catch (e) {
    return { 'event-ideathon-2026': true };
  }
}

export function saveStoredEventReminders(reminders: Record<string, boolean>): void {
  try {
    localStorage.setItem('HACKMATE_EVENT_REMINDERS', JSON.stringify(reminders));
  } catch (e) {
    console.error('Failed to save reminders:', e);
  }
}

export function getStoredCalendarEvents(): string[] {
  try {
    const raw = localStorage.getItem('HACKMATE_USER_CALENDAR');
    return raw ? JSON.parse(raw) : ['event-ideathon-2026'];
  } catch (e) {
    return ['event-ideathon-2026'];
  }
}

export function saveStoredCalendarEvents(eventIds: string[]): void {
  try {
    localStorage.setItem('HACKMATE_USER_CALENDAR', JSON.stringify(eventIds));
  } catch (e) {
    console.error('Failed to save user calendar:', e);
  }
}
