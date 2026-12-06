import { StudyMateData } from '../types/study';

export const STORAGE_KEY = 'studymate_app_data_v1';
export const DEFAULT_AVATAR_PATH = '/src/assets/images/student_avatar_1796445338738.jpg';

/**
 * Generates a unique ID using crypto.randomUUID with a safe fallback.
 */
export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Returns a YYYY-MM-DD date string offset by `days` from today in local time.
 */
export function getRelativeDateISO(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's YYYY-MM-DD date string in local time.
 */
export function getTodayISO(): string {
  return getRelativeDateISO(0);
}

/**
 * Shifts a YYYY-MM-DD date string by a given number of days.
 */
export function shiftDateISO(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + deltaDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the 7 YYYY-MM-DD dates (Monday through Sunday) for the week containing anchorISO.
 */
export function getWeekDates(anchorISO: string): string[] {
  const [y, m, d] = anchorISO.split('-').map(Number);
  const anchor = new Date(y, (m || 1) - 1, d || 1);
  const dayOfWeek = anchor.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() + diffToMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + index);
    const year = dayDate.getFullYear();
    const month = String(dayDate.getMonth() + 1).padStart(2, '0');
    const day = String(dayDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
}

/**
 * Provides realistic B.Tech CSE sample data on first launch so the dashboard
 * demonstrates real academic workflows immediately.
 */
export function getInitialSampleData(): StudyMateData {
  const now = new Date().toISOString();
  const today = getTodayISO();

  return {
    subjects: [
      {
        id: 'sub_dsa',
        name: 'Data Structures & Algorithms',
        code: 'CS301',
        instructor: 'Dr. Arvind Mehta',
        credits: 4,
        color: '#2563EB',
        createdAt: now,
      },
      {
        id: 'sub_dbms',
        name: 'Database Management Systems',
        code: 'CS302',
        instructor: 'Prof. Sneha Kulkarni',
        credits: 4,
        color: '#0284C7',
        createdAt: now,
      },
      {
        id: 'sub_os',
        name: 'Operating Systems',
        code: 'CS303',
        instructor: 'Dr. Rajesh Nair',
        credits: 3,
        color: '#4F46E5',
        createdAt: now,
      },
      {
        id: 'sub_cn',
        name: 'Computer Networks',
        code: 'CS304',
        instructor: 'Prof. Kavita Verma',
        credits: 3,
        color: '#0D9488',
        createdAt: now,
      },
      {
        id: 'sub_web',
        name: 'Web Engineering & UI Systems',
        code: 'CS305',
        instructor: 'Prof. Rohan Deshmukh',
        credits: 3,
        color: '#D97706',
        createdAt: now,
      },
    ],
    assignments: [
      {
        id: 'asg_1',
        title: 'AVL Tree & Red-Black Tree Implementation',
        subjectId: 'sub_dsa',
        deadline: getRelativeDateISO(2),
        priority: 'high',
        description: 'Implement insertion, deletion, and rotation balancing with complexity analysis.',
        status: 'pending',
        completedAt: null,
        createdAt: now,
      },
      {
        id: 'asg_2',
        title: 'ER Diagram to BCNF Normalization Lab',
        subjectId: 'sub_dbms',
        deadline: getRelativeDateISO(4),
        priority: 'medium',
        description: 'Convert university library schema into normalized tables up to BCNF with SQL DDL scripts.',
        status: 'pending',
        completedAt: null,
        createdAt: now,
      },
      {
        id: 'asg_3',
        title: 'CPU Scheduling Simulator (SJF & Round Robin)',
        subjectId: 'sub_os',
        deadline: getRelativeDateISO(-1),
        priority: 'high',
        description: 'Write a simulator calculating average waiting time and turnaround time for 10 processes.',
        status: 'pending',
        completedAt: null,
        createdAt: now,
      },
      {
        id: 'asg_4',
        title: 'Subnetting & CIDR Routing Table Worksheet',
        subjectId: 'sub_cn',
        deadline: getRelativeDateISO(6),
        priority: 'low',
        description: 'Design IPv4 subnet masks for 4 campus departments and trace packet hops.',
        status: 'pending',
        completedAt: null,
        createdAt: now,
      },
      {
        id: 'asg_5',
        title: 'Graph Traversal Lab (BFS, DFS & Dijkstra)',
        subjectId: 'sub_dsa',
        deadline: getRelativeDateISO(-3),
        priority: 'medium',
        description: 'Adjacency list implementation and shortest-path benchmark on weighted graphs.',
        status: 'completed',
        completedAt: now,
        createdAt: now,
      },
      {
        id: 'asg_6',
        title: 'SQL Joins & Indexing Query Report',
        subjectId: 'sub_dbms',
        deadline: getRelativeDateISO(-2),
        priority: 'medium',
        description: 'Compare execution plans before and after B-Tree index creation on 50k rows.',
        status: 'completed',
        completedAt: now,
        createdAt: now,
      },
      {
        id: 'asg_7',
        title: 'Responsive Campus Portal Wireframe & Prototype',
        subjectId: 'sub_web',
        deadline: getRelativeDateISO(1),
        priority: 'high',
        description: 'Build semantic HTML5/CSS3 layout with accessible navigation and form validation.',
        status: 'completed',
        completedAt: now,
        createdAt: now,
      },
    ],
    tasks: [
      {
        id: 'tsk_1',
        title: 'Revise Dynamic Programming memoization patterns',
        subjectId: 'sub_dsa',
        targetDate: today,
        startTime: '09:00',
        durationMinutes: 60,
        priority: 'high',
        completed: false,
        completedAt: null,
        createdAt: now,
      },
      {
        id: 'tsk_2',
        title: 'Practice 10 SQL nested subquery problems',
        subjectId: 'sub_dbms',
        targetDate: today,
        startTime: '11:30',
        durationMinutes: 45,
        priority: 'medium',
        completed: true,
        completedAt: now,
        createdAt: now,
      },
      {
        id: 'tsk_3',
        title: 'Read Chapter 5: Deadlock Avoidance & Banker Algorithm',
        subjectId: 'sub_os',
        targetDate: today,
        startTime: '16:00',
        durationMinutes: 40,
        priority: 'high',
        completed: false,
        completedAt: null,
        createdAt: now,
      },
      {
        id: 'tsk_4',
        title: 'Summarize TCP 3-way handshake and congestion control notes',
        subjectId: 'sub_cn',
        targetDate: getRelativeDateISO(1),
        startTime: '10:00',
        durationMinutes: 35,
        priority: 'low',
        completed: true,
        completedAt: now,
        createdAt: now,
      },
      {
        id: 'tsk_5',
        title: 'Refactor JavaScript LocalStorage CRUD helper functions',
        subjectId: 'sub_web',
        targetDate: getRelativeDateISO(2),
        startTime: '14:30',
        durationMinutes: 50,
        priority: 'medium',
        completed: true,
        completedAt: now,
        createdAt: now,
      },
    ],
    profile: {
      name: 'Ananya Sharma',
      college: 'National Institute of Engineering & Technology',
      department: 'B.Tech Computer Science & Engineering',
      semester: 'Semester 5 (Third Year)',
      rollNumber: 'CSE-2024-042',
      email: 'ananya.sharma@student.edu',
      avatarUrl: DEFAULT_AVATAR_PATH,
    },
    theme: 'light',
    initializedAt: now,
  };
}

/**
 * Returns a clean empty state structure (used when student clears all academic records).
 */
export function createEmptyData(currentProfile?: StudyMateData['profile'], currentTheme: StudyMateData['theme'] = 'light'): StudyMateData {
  return {
    subjects: [],
    assignments: [],
    tasks: [],
    profile: currentProfile ?? getInitialSampleData().profile,
    theme: currentTheme,
    initializedAt: new Date().toISOString(),
  };
}

/**
 * Loads StudyMate data from browser LocalStorage.
 * Seeds initial sample data only if no saved state exists yet.
 */
export function loadAppData(): StudyMateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = getInitialSampleData();
      saveAppData(seeded);
      return seeded;
    }

    const parsed = JSON.parse(raw) as Partial<StudyMateData>;
    const defaults = getInitialSampleData();

    return {
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects : defaults.subjects,
      assignments: Array.isArray(parsed.assignments) ? parsed.assignments : defaults.assignments,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks,
      profile: parsed.profile ? { ...defaults.profile, ...parsed.profile } : defaults.profile,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      initializedAt: parsed.initializedAt || new Date().toISOString(),
    };
  } catch {
    const fallback = getInitialSampleData();
    saveAppData(fallback);
    return fallback;
  }
}

/**
 * Persists the full StudyMate state to browser LocalStorage.
 */
export function saveAppData(data: StudyMateData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/**
 * Triggers a JSON download of the student's stored academic data.
 */
export function exportDataAsJson(data: StudyMateData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `studymate-backup-${getTodayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
