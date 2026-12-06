import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  Plus,
} from 'lucide-react';
import {
  Assignment,
  NavTab,
  StudentProfile,
  StudyTask,
  Subject,
} from '../../types/study';
import { getTodayISO } from '../../utils/storage';
import {
  computeAnalytics,
  formatDisplayDate,
  formatPriorityLabel,
  getDeadlineInfo,
} from '../../utils/validation';
import { AssignmentStatusDonutChart } from '../charts/StudyCharts';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { CircularProgress } from '../ui/CircularProgress';

interface DashboardViewProps {
  profile: StudentProfile;
  subjects: Subject[];
  assignments: Assignment[];
  tasks: StudyTask[];
  onNavigate: (tab: NavTab) => void;
  onToggleAssignmentStatus: (id: string) => void;
  onToggleTaskStatus: (id: string) => void;
  onOpenNewSubject: () => void;
  onOpenNewAssignment: () => void;
  onOpenNewTask: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  subjects,
  assignments,
  tasks,
  onNavigate,
  onToggleAssignmentStatus,
  onToggleTaskStatus,
  onOpenNewSubject,
  onOpenNewAssignment,
  onOpenNewTask,
}) => {
  const analytics = computeAnalytics(subjects, assignments, tasks);
  const todayISO = getTodayISO();
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  // Upcoming pending assignments sorted by nearest deadline
  const upcomingAssignments = assignments
    .filter((a) => a.status === 'pending')
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5);

  // Recently added assignments sorted by createdAt descending
  const recentAssignments = [...assignments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  // Today's study sessions first, otherwise recent sessions
  const todaysTasks = tasks.filter((t) => t.targetDate === todayISO);
  const dashboardTasks = (todaysTasks.length > 0 ? todaysTasks : tasks).slice(0, 5);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const kpis = [
    {
      label: 'Total Subjects',
      value: analytics.totalSubjects,
      detail: `${subjects.reduce((acc, s) => acc + s.credits, 0)} total credits`,
      icon: BookOpen,
      onClick: () => onNavigate('subjects'),
    },
    {
      label: 'Total Assignments',
      value: analytics.totalAssignments,
      detail: `${analytics.assignmentCompletionRate}% completion rate`,
      icon: ClipboardList,
      onClick: () => onNavigate('assignments'),
    },
    {
      label: 'Pending Assignments',
      value: analytics.pendingAssignments,
      detail:
        analytics.overdueAssignments > 0
          ? `${analytics.overdueAssignments} overdue`
          : 'All deadlines on track',
      icon: Clock,
      highlightDanger: analytics.overdueAssignments > 0,
      onClick: () => onNavigate('assignments'),
    },
    {
      label: 'Completed Assignments',
      value: analytics.completedAssignments,
      detail: `${analytics.completedTasks}/${analytics.totalTasks} study sessions done`,
      icon: CheckCircle2,
      onClick: () => onNavigate('analytics'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header & Quick Action Buttons */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8]">
            {todayFormatted}
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#0F172A] dark:text-white text-balance">
            Welcome back, {profile.name.split(' ')[0] || 'Student'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {profile.department}
            {profile.semester ? ` · ${profile.semester}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button type="button" onClick={onOpenNewSubject} className="sm-btn-secondary">
            <Plus className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
            <span>Add Subject</span>
          </button>
          <button type="button" onClick={onOpenNewTask} className="sm-btn-secondary">
            <Plus className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
            <span>Study Session</span>
          </button>
          <button type="button" onClick={onOpenNewAssignment} className="sm-btn-primary">
            <Plus className="w-4 h-4" />
            <span>New Assignment</span>
          </button>
        </div>
      </section>

      {/* 4-Column Animated KPI Strip */}
      <section
        aria-label="Academic overview statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="sm-glass-interactive text-left p-5 focus-visible:outline-2 focus-visible:outline-[#0284C7] cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-900/50 flex items-center justify-center shrink-0 group-hover:bg-[#BAE6FD]/50 dark:group-hover:bg-sky-900/60 transition-colors">
                  <Icon className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-display font-bold text-[#0F172A] dark:text-white">
                <AnimatedCounter value={kpi.value} />
              </p>
              <p
                className={`mt-1.5 text-xs font-medium tabular-nums ${
                  kpi.highlightDanger
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {kpi.detail}
              </p>
            </button>
          );
        })}
      </section>

      {/* Study Progress Overview with Circular Progress Indicators & Interactive Donut Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <section className="xl:col-span-7 p-6 rounded-2xl bg-gradient-to-br from-white via-[#F0F9FF] to-[#BAE6FD]/45 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/35 border border-sky-200/90 dark:border-slate-800 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
                Study Progress Indicators
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Real-time academic completion across coursework and planned sessions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Full Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-2">
            <CircularProgress
              percentage={analytics.overallStudyProgress}
              size={84}
              strokeWidth={8}
              label="Overall Score"
              sublabel="Combined pace"
              vertical
            />
            <CircularProgress
              percentage={analytics.assignmentCompletionRate}
              size={84}
              strokeWidth={8}
              label="Assignments"
              sublabel={`${analytics.completedAssignments}/${analytics.totalAssignments} done`}
              vertical
            />
            <CircularProgress
              percentage={analytics.taskCompletionRate}
              size={84}
              strokeWidth={8}
              label="Study Planner"
              sublabel={`${analytics.completedStudyMinutes}m logged`}
              vertical
            />
          </div>

          <div className="pt-4 border-t border-sky-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span>
              Pending Deadlines:{' '}
              <strong className="text-[#0F172A] dark:text-slate-100">
                {analytics.pendingAssignments}
              </strong>
            </span>
            <span aria-hidden="true" className="text-sky-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Enrolled Credits:{' '}
              <strong className="text-[#0F172A] dark:text-slate-100">
                {subjects.reduce((acc, s) => acc + s.credits, 0)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-sky-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Planned Study:{' '}
              <strong className="text-[#0F172A] dark:text-slate-100">
                {analytics.totalStudyMinutesPlanned} mins
              </strong>
            </span>
          </div>
        </section>

        <section className="xl:col-span-5 sm-glass-card p-6 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Assignment Status Chart
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hover segments to inspect completed, pending, and overdue counts
            </p>
          </div>
          <AssignmentStatusDonutChart
            completed={analytics.completedAssignments}
            onTrackPending={analytics.onTrackPendingAssignments}
            overdue={analytics.overdueAssignments}
          />
        </section>
      </div>

      {/* Upcoming Deadlines + Today's Study Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 sm-glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
                Upcoming Deadlines
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Nearest pending assignment due dates
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          </div>

          {upcomingAssignments.length === 0 ? (
            <div className="p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-[#0284C7] dark:text-[#38BDF8] mx-auto" />
              <p className="mt-3 text-sm font-medium text-[#0F172A] dark:text-slate-100">
                No pending deadlines
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {assignments.length === 0
                  ? 'Add your first assignment to start tracking deadlines.'
                  : 'All current assignments have been completed.'}
              </p>
              <button
                type="button"
                onClick={onOpenNewAssignment}
                className="mt-4 sm-btn-primary text-xs px-3.5 py-2"
              >
                Add Assignment
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-sky-100 dark:divide-slate-800">
              {upcomingAssignments.map((item) => {
                const subject = subjectMap.get(item.subjectId);
                const deadlineInfo = getDeadlineInfo(item.deadline, item.status);

                return (
                  <li
                    key={item.id}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-sky-50/50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        {subject && (
                          <>
                            <span
                              className="w-2 h-2 rounded-xs shrink-0"
                              style={{ backgroundColor: subject.color }}
                              aria-hidden="true"
                            />
                            <span className="font-mono font-medium text-[#0F172A] dark:text-slate-300">
                              {subject.code}
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="truncate">
                          {subject ? subject.name : 'Unassigned Subject'}
                        </span>
                      </div>

                      <p className="mt-1 text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate">
                        {item.title}
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDisplayDate(item.deadline)}
                        </span>
                        <span aria-hidden="true" className="text-sky-200 dark:text-slate-700">
                          ·
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            deadlineInfo.isOverdue
                              ? 'text-red-600 dark:text-red-400'
                              : deadlineInfo.isDueSoon
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-[#0284C7] dark:text-[#38BDF8]'
                          }`}
                        >
                          {deadlineInfo.isOverdue && <AlertCircle className="w-3.5 h-3.5" />}
                          {deadlineInfo.label}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleAssignmentStatus(item.id)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/60 hover:bg-[#BAE6FD]/50 dark:hover:bg-sky-900/60 rounded-xl transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Mark Done
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right Column: Today's Study Sessions + Recently Added Assignments */}
        <div className="lg:col-span-5 space-y-6">
          <section className="sm-glass-card overflow-hidden">
            <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
                  {todaysTasks.length > 0 ? "Today's Study Sessions" : 'Planned Study Sessions'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {analytics.completedTasks} of {analytics.totalTasks} completed
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Planner
              </button>
            </div>

            {dashboardTasks.length === 0 ? (
              <div className="p-8 text-center">
                <CheckSquare className="w-8 h-8 text-[#38BDF8] mx-auto" />
                <p className="mt-3 text-sm font-medium text-[#0F172A] dark:text-slate-100">
                  No study sessions scheduled
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Schedule daily or weekly study blocks in the Study Planner.
                </p>
                <button
                  type="button"
                  onClick={onOpenNewTask}
                  className="mt-4 sm-btn-primary text-xs px-3.5 py-2"
                >
                  Schedule Session
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-sky-100 dark:divide-slate-800">
                {dashboardTasks.map((task) => {
                  const subject = subjectMap.get(task.subjectId);
                  return (
                    <li
                      key={task.id}
                      className="px-6 py-3.5 flex items-start gap-3 hover:bg-sky-50/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <input
                        id={`dash-task-${task.id}`}
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => onToggleTaskStatus(task.id)}
                        className="mt-1 w-4 h-4 rounded border-sky-300 dark:border-slate-600 text-[#0284C7] focus:ring-[#0284C7] cursor-pointer shrink-0"
                      />
                      <label
                        htmlFor={`dash-task-${task.id}`}
                        className="flex-1 min-w-0 cursor-pointer"
                      >
                        <span
                          className={`block text-sm font-medium ${
                            task.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-[#0F172A] dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {subject ? `${subject.code} · ` : ''}
                          {task.startTime ? `${task.startTime} · ` : ''}
                          {task.durationMinutes} mins
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recently Added Assignments */}
          <section className="sm-glass-card overflow-hidden">
            <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
                  Recently Added Assignments
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Latest coursework logged
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('assignments')}
                className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Manage
              </button>
            </div>

            {recentAssignments.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No assignments added yet.
              </div>
            ) : (
              <ul className="divide-y divide-sky-100 dark:divide-slate-800">
                {recentAssignments.map((item) => {
                  const subject = subjectMap.get(item.subjectId);
                  return (
                    <li
                      key={item.id}
                      className="px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-sky-50/40 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium truncate ${
                            item.status === 'completed'
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-[#0F172A] dark:text-slate-100'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                          {subject ? `${subject.code} · ` : ''}
                          {formatPriorityLabel(item.priority)} · Due {formatDisplayDate(item.deadline)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleAssignmentStatus(item.id)}
                        className={`text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                          item.status === 'completed'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#0284C7] dark:text-[#38BDF8] hover:underline'
                        }`}
                      >
                        {item.status === 'completed' ? 'Completed' : 'Complete'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
