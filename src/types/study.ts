/**
 * Core TypeScript interfaces for StudyMate.
 * Defines the data structures stored in browser LocalStorage.
 */

export type NavTab =
  | 'dashboard'
  | 'subjects'
  | 'assignments'
  | 'tasks'
  | 'analytics'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export type PriorityLevel = 'low' | 'medium' | 'high';

export type AssignmentStatus = 'pending' | 'completed';

export interface Subject {
  id: string;
  name: string;
  code: string;
  instructor: string;
  credits: number;
  color: string; // Hex color code for subtle subject identification
  createdAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectId: string;
  deadline: string; // YYYY-MM-DD
  priority: PriorityLevel;
  description: string;
  status: AssignmentStatus;
  completedAt: string | null;
  createdAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string; // Optional link to subject, or '' for general study
  targetDate: string; // YYYY-MM-DD
  startTime?: string; // Optional HH:MM 24h time for study session scheduling
  durationMinutes: number;
  priority: PriorityLevel;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface StudentProfile {
  name: string;
  college: string;
  department: string;
  semester: string;
  rollNumber: string;
  email: string;
  avatarUrl: string;
}

export interface StudyMateData {
  subjects: Subject[];
  assignments: Assignment[];
  tasks: StudyTask[];
  profile: StudentProfile;
  theme: ThemeMode;
  initializedAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface SubjectProgressStat {
  subject: Subject;
  totalAssignments: number;
  completedAssignments: number;
  pendingAssignments: number;
  overdueAssignments: number;
  completionRate: number;
  totalTasks: number;
  completedTasks: number;
  studyMinutesCompleted: number;
}
