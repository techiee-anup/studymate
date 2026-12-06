import {
  Assignment,
  PriorityLevel,
  StudentProfile,
  StudyTask,
  Subject,
  SubjectProgressStat,
} from '../types/study';
import { getTodayISO } from './storage';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validates subject creation/editing input fields.
 */
export function validateSubjectInput(
  input: { name: string; code: string; instructor: string; credits: number },
  existingSubjects: Subject[],
  editingId?: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = input.name.trim();
  const trimmedCode = input.code.trim().toUpperCase();

  if (!trimmedName) {
    errors.name = 'Subject name is required.';
  } else if (trimmedName.length < 2 || trimmedName.length > 80) {
    errors.name = 'Subject name must be between 2 and 80 characters.';
  }

  if (!trimmedCode) {
    errors.code = 'Subject code is required (e.g., CS301).';
  } else if (!/^[A-Z0-9-]{2,14}$/.test(trimmedCode)) {
    errors.code = 'Use 2–14 letters, numbers, or hyphens (e.g., CS-301).';
  } else {
    const duplicate = existingSubjects.some(
      (s) => s.code.toUpperCase() === trimmedCode && s.id !== editingId
    );
    if (duplicate) {
      errors.code = `Subject code "${trimmedCode}" already exists.`;
    }
  }

  if (input.instructor.trim().length > 60) {
    errors.instructor = 'Instructor name must be under 60 characters.';
  }

  if (!Number.isFinite(input.credits) || input.credits < 1 || input.credits > 10) {
    errors.credits = 'Credits must be between 1 and 10.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates assignment creation/editing input fields.
 */
export function validateAssignmentInput(input: {
  title: string;
  subjectId: string;
  deadline: string;
  description: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.title.trim()) {
    errors.title = 'Assignment title is required.';
  } else if (input.title.trim().length < 3 || input.title.trim().length > 120) {
    errors.title = 'Title must be between 3 and 120 characters.';
  }

  if (!input.subjectId) {
    errors.subjectId = 'Please select a subject.';
  }

  if (!input.deadline) {
    errors.deadline = 'Please set a deadline date.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(input.deadline)) {
    errors.deadline = 'Invalid date format.';
  }

  if (input.description.trim().length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates daily study task input fields.
 */
export function validateTaskInput(input: {
  title: string;
  targetDate: string;
  durationMinutes: number;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.title.trim()) {
    errors.title = 'Task description is required.';
  } else if (input.title.trim().length < 3 || input.title.trim().length > 140) {
    errors.title = 'Task must be between 3 and 140 characters.';
  }

  if (!input.targetDate) {
    errors.targetDate = 'Please select a target date.';
  }

  if (
    !Number.isFinite(input.durationMinutes) ||
    input.durationMinutes < 5 ||
    input.durationMinutes > 480
  ) {
    errors.durationMinutes = 'Duration must be between 5 and 480 minutes.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates student profile settings form.
 */
export function validateProfileInput(input: StudentProfile): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name.trim()) {
    errors.name = 'Student name is required.';
  }
  if (!input.college.trim()) {
    errors.college = 'College / university name is required.';
  }
  if (!input.department.trim()) {
    errors.department = 'Department / degree program is required.';
  }
  if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Formats YYYY-MM-DD into a readable short academic date (e.g. "Dec 06, 2026").
 */
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export interface DeadlineStatus {
  isOverdue: boolean;
  isDueToday: boolean;
  isDueSoon: boolean;
  daysDiff: number;
  label: string;
}

/**
 * Calculates deadline urgency relative to today without relying on color alone.
 */
export function getDeadlineInfo(deadline: string, status: Assignment['status']): DeadlineStatus {
  const todayStr = getTodayISO();
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [dy, dm, dd] = deadline.split('-').map(Number);

  const today = new Date(ty, tm - 1, td);
  const due = new Date(dy, dm - 1, dd);
  const daysDiff = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (status === 'completed') {
    return {
      isOverdue: false,
      isDueToday: false,
      isDueSoon: false,
      daysDiff,
      label: 'Completed',
    };
  }

  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return {
      isOverdue: true,
      isDueToday: false,
      isDueSoon: false,
      daysDiff,
      label: overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`,
    };
  }

  if (daysDiff === 0) {
    return {
      isOverdue: false,
      isDueToday: true,
      isDueSoon: true,
      daysDiff,
      label: 'Due today',
    };
  }

  if (daysDiff === 1) {
    return {
      isOverdue: false,
      isDueToday: false,
      isDueSoon: true,
      daysDiff,
      label: 'Due tomorrow',
    };
  }

  if (daysDiff <= 3) {
    return {
      isOverdue: false,
      isDueToday: false,
      isDueSoon: true,
      daysDiff,
      label: `Due in ${daysDiff} days`,
    };
  }

  return {
    isOverdue: false,
    isDueToday: false,
    isDueSoon: false,
    daysDiff,
    label: `${daysDiff} days left`,
  };
}

/**
 * Formats priority labels cleanly in Title Case.
 */
export function formatPriorityLabel(priority: PriorityLevel): string {
  switch (priority) {
    case 'high':
      return 'High Priority';
    case 'medium':
      return 'Medium Priority';
    case 'low':
      return 'Low Priority';
  }
}

/**
 * Computes holistic analytics metrics across subjects, assignments, and study tasks.
 */
export function computeAnalytics(
  subjects: Subject[],
  assignments: Assignment[],
  tasks: StudyTask[]
) {
  const totalSubjects = subjects.length;
  const totalAssignments = assignments.length;
  const completedAssignments = assignments.filter((a) => a.status === 'completed').length;
  const pendingAssignmentsList = assignments.filter((a) => a.status === 'pending');
  const pendingAssignments = pendingAssignmentsList.length;

  const overdueAssignments = pendingAssignmentsList.filter(
    (a) => getDeadlineInfo(a.deadline, a.status).isOverdue
  ).length;
  const onTrackPendingAssignments = pendingAssignments - overdueAssignments;

  const assignmentCompletionRate =
    totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskCompletionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalStudyMinutesPlanned = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);
  const completedStudyMinutes = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.durationMinutes, 0);

  // Combined study progress blends assignment completion (60%) and daily tasks (40%)
  // when both exist, or reflects whichever has items.
  let overallStudyProgress = 0;
  if (totalAssignments > 0 && totalTasks > 0) {
    overallStudyProgress = Math.round(assignmentCompletionRate * 0.6 + taskCompletionRate * 0.4);
  } else if (totalAssignments > 0) {
    overallStudyProgress = assignmentCompletionRate;
  } else if (totalTasks > 0) {
    overallStudyProgress = taskCompletionRate;
  }

  const subjectStats: SubjectProgressStat[] = subjects.map((subject) => {
    const subAssignments = assignments.filter((a) => a.subjectId === subject.id);
    const subCompleted = subAssignments.filter((a) => a.status === 'completed').length;
    const subPendingList = subAssignments.filter((a) => a.status === 'pending');
    const subOverdue = subPendingList.filter(
      (a) => getDeadlineInfo(a.deadline, a.status).isOverdue
    ).length;

    const subTasks = tasks.filter((t) => t.subjectId === subject.id);
    const subTasksCompleted = subTasks.filter((t) => t.completed).length;
    const subStudyMinutes = subTasks
      .filter((t) => t.completed)
      .reduce((sum, t) => sum + t.durationMinutes, 0);

    const completionRate =
      subAssignments.length > 0
        ? Math.round((subCompleted / subAssignments.length) * 100)
        : subTasks.length > 0
          ? Math.round((subTasksCompleted / subTasks.length) * 100)
          : 0;

    return {
      subject,
      totalAssignments: subAssignments.length,
      completedAssignments: subCompleted,
      pendingAssignments: subPendingList.length,
      overdueAssignments: subOverdue,
      completionRate,
      totalTasks: subTasks.length,
      completedTasks: subTasksCompleted,
      studyMinutesCompleted: subStudyMinutes,
    };
  });

  return {
    totalSubjects,
    totalAssignments,
    completedAssignments,
    pendingAssignments,
    overdueAssignments,
    onTrackPendingAssignments,
    assignmentCompletionRate,
    totalTasks,
    completedTasks,
    taskCompletionRate,
    totalStudyMinutesPlanned,
    completedStudyMinutes,
    overallStudyProgress,
    subjectStats,
  };
}
