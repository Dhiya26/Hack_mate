export type AcademicYear = '1st Year' | '2nd Year' | '3rd Year' | '4th Year' | 'Postgraduate' | 'Alumni';

export const ACADEMIC_YEAR_OPTIONS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year'
];

export const DEPARTMENT_OPTIONS = [
  'BE Computer Science and Engineering',
  'BE Electronics and Communication Engineering',
  'BE Electrical and Electronics Engineering',
  'BE Mechanical Engineering',
  'BE Civil Engineering',
  'BE Instrumentation and Control Engineering',
  'BE Robotics and Artificial Intelligence',
  'B.Tech Artificial Intelligence and Data Science',
  'B.Tech Electronics Engineering (VLSI Design & Technology)'
] as const;

export type DepartmentType = typeof DEPARTMENT_OPTIONS[number];

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface StudentSkill {
  name: string;
  level: SkillLevel;
}

export interface StudentProject {
  title: string;
  description: string;
  role: string;
  technologies?: string[];
  link?: string;
}

export interface UserProfileProject {
  id: string;
  role: string;
  competitionName?: string;
  projectName: string;
  participated: boolean;
  won: boolean;
  winningPosition?: number | null;
}

export interface UserProfileExperience {
  id: string;
  role: string;
  association: string;
}

export interface StudentProfile {
  uid: string;
  name?: string;
  fullName: string;
  email: string;
  year?: string;
  academicYear: AcademicYear;
  collegeId?: string;
  collegeName?: string;
  department: string;
  bio?: string;
  aboutMe?: string;
  avatarUrl?: string;
  skills: any[]; // supports string[] as well as StudentSkill[]
  interests?: string[];
  preferredRoles?: string[];
  availability?: {
    hoursPerWeek: number;
    status: 'Available' | 'Busy' | 'Looking for Team' | 'In a Team';
    preferredTimes?: string[];
  };
  projects: any[]; // supports UserProfileProject[] as well as StudentProject[]
  experiences?: UserProfileExperience[];
  hackathonExperience?: {
    count: number;
    wins?: number;
    highlights?: string;
  };
  profileVisibility?: 'public' | 'college-only' | 'private';
  onboardingCompleted: boolean;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  phone?: string;
  education?: string;
  certifications?: string[];
  achievements?: string[];
  resumeUrl?: string;
  resumeFileName?: string;
  resumeFileSize?: number;
  resumeUploadedAt?: any;
  resumeStoragePath?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface ExtractedResumeData {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  department: string | null;
  academicYear: AcademicYear | null;
  technicalSkills: string[];
  programmingLanguages: string[];
  projects: UserProfileProject[];
  internships: UserProfileExperience[];
  workExperience: UserProfileExperience[];
  certifications: string[];
  achievements: string[];
  education: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
}

export interface OpenRole {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  positionsAvailable: number;
  status: 'open' | 'filled';
  createdAt?: any;
}

export interface TeamMember {
  userId: string;
  fullName: string;
  avatarUrl?: string;
  role: string;
  membershipRole: 'leader' | 'member';
  joinedAt: any;
  status: 'active' | 'inactive';
}

export interface Team {
  id: string;
  name: string;
  projectTitle: string;
  description: string;
  category: string;
  hackathonName?: string;
  createdBy: string;
  creatorName?: string;
  creatorAvatar?: string;
  collegeId: string;
  collegeName?: string;
  teamSizeLimit: number;
  memberCount: number;
  applicationDeadline?: string;
  visibility: 'public' | 'college-only' | 'private';
  status: 'recruiting' | 'full' | 'in-progress' | 'completed';
  requiredSkills: string[];
  openRoles: OpenRole[];
  members?: TeamMember[];
  memberIds?: string[];
  createdAt?: any;
  updatedAt?: any;
}

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';

export interface Application {
  id: string;
  teamId: string;
  teamName: string;
  applicantId: string;
  applicantName: string;
  applicantAvatar?: string;
  roleId: string;
  roleTitle: string;
  message: string;
  status: ApplicationStatus;
  matchScore?: number;
  createdAt: any;
  updatedAt: any;
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export interface Invitation {
  id: string;
  teamId: string;
  teamName: string;
  roleId?: string;
  roleTitle?: string;
  inviterId: string;
  inviterName: string;
  inviteeId: string;
  inviteeName: string;
  inviteeAvatar?: string;
  status: InvitationStatus;
  createdAt: any;
  updatedAt: any;
}

export type NotificationType = 
  | 'new_application'
  | 'application_accepted'
  | 'application_rejected'
  | 'team_invitation'
  | 'invitation_accepted'
  | 'invitation_declined'
  | 'connection_request';

export interface InAppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  actorId?: string;
  actorName?: string;
  recipientId?: string;
  relatedEntityType?: 'team' | 'user' | 'application' | 'invitation';
  relatedEntityId?: string;
  invitationId?: string;
  invitationMessage?: string;
  senderId?: string;
  senderName?: string;
  teamId?: string;
  teamName?: string;
  status?: 'pending' | 'accepted' | 'rejected' | 'declined';
  isRead: boolean;
  createdAt: any;
}

export interface MatchScoreResult {
  score: number; // 0 - 100 rounded
  skillScore: number;
  interestScore: number;
  roleScore: number;
  availabilityScore: number;
  experienceScore: number;
  matchedSkills: string[];
  complementarySkills: string[];
  missingSkills: string[];
  explanations: string[];
  isIncompleteProfile?: boolean;
}

export interface SkillGapItem {
  skill: string;
  status: 'covered' | 'partially-covered' | 'missing';
  coveredBy?: string[];
  recommendedStudents?: StudentProfile[];
}

export interface HackathonSprint {
  id: string;
  title: string;
  organizer: string;
  statusBadge: string;
  badgeType: 'urgent' | 'warning' | 'info' | 'success';
  prizePool: string;
  teamCount: number;
  startDate: string;
  endDate: string;
  tags: string[];
  description: string;
}

export interface ChatAttachment {
  id: string;
  name: string;
  type: 'file' | 'image' | 'github';
  url: string;
  size?: string;
  meta?: any;
}

export interface ChatPollOption {
  id: string;
  text: string;
  votes: string[]; // userIds
}

export interface ChatPoll {
  id: string;
  question: string;
  options: ChatPollOption[];
  totalVotes: number;
  createdBy: string;
}

export interface ChatReplyReference {
  id: string;
  senderName: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  createdAt: any;
  editedAt?: any;
  isEdited?: boolean;
  isDeleted?: boolean;
  isPinned?: boolean;
  pinnedAt?: any;
  pinnedBy?: string;
  isAnnouncement?: boolean;
  replyTo?: ChatReplyReference;
  reactions?: { [emoji: string]: string[] }; // emoji -> array of userIds
  attachments?: ChatAttachment[];
  poll?: ChatPoll;
  readBy?: string[];
}

export interface ChatSharedFile {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: any;
  size?: string;
}

export interface ChatGroup {
  id: string; // matches teamId
  teamId: string;
  teamName: string;
  projectTitle?: string;
  description?: string;
  category?: string;
  memberIds: string[];
  members?: TeamMember[];
  createdBy: string;
  adminId?: string;
  createdAt: any;
  updatedAt: any;
  lastMessage?: string;
  lastMessageAt?: any;
  lastSenderId?: string;
  lastSenderName?: string;
  unreadCount?: number;
  pinnedMessages?: ChatMessage[];
  sharedFiles?: ChatSharedFile[];
}

export interface HackathonEvent {
  id: string;
  name: string;
  category: string;
  status: string;
  importantAnnouncement?: string | null;
  expectedTimeline: string;
  exactDate?: string | null; // e.g. '2026-10-31'
  hasExactDate: boolean;
  dateNote?: string;
  releaseDateISO?: string;
  description: string;
  accentColor?: string;
  isNearest?: boolean;
  remindersEnabled?: boolean;
  badgeText: string;
  location?: string;
  organizer?: string;
}

export type SprintTaskStatus = 'BACKLOG' | 'TO DO' | 'IN PROGRESS' | 'COMPLETED';
export type SprintTaskPriority = 'Low' | 'Medium' | 'High';

export interface SprintTask {
  id: string;
  sprintId: string;
  teamId?: string;
  title: string;
  description?: string;
  assigneeName: string;
  assigneeAvatar?: string;
  priority: SprintTaskPriority;
  dueDate: string; // e.g. '2026-10-31'
  status: SprintTaskStatus;
  createdAt: string;
}

export interface SprintPhase {
  id: string;
  number: string;
  title: string;
  shortName: string;
  duration: string;
  description: string;
}

export interface DashboardActivity {
  id: string;
  type: 'member_joined' | 'invitation_accepted' | 'announcement' | 'message' | 'task_updated';
  title: string;
  subtitle: string;
  timestamp: string;
  teamName?: string;
  avatarUrl?: string;
}


