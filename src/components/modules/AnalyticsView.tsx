import React from 'react';
import { AlertCircle, BarChart3, CheckCircle2, Clock } from 'lucide-react';
import { Assignment, NavTab, StudyTask, Subject } from '../../types/study';
import { computeAnalytics } from '../../utils/validation';
import {
  AssignmentStatusDonutChart,
  StudyMinutesBarChart,
  SubjectProgressBarChart,
} from '../charts/StudyCharts';
import { AnimatedCounter } from '../ui/AnimatedCounter';

interface AnalyticsViewProps {
  subjects: Subject[];
  assignments: Assignment[];
  tasks: StudyTask[];
  onNavigate: (tab: NavTab) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  subjects,
  assignments,
  tasks,
  onNavigate,
}) => {
  const analytics = computeAnalytics(subjects, assignments, tasks);

  const unassignedCompletedMinutes = tasks
    .filter((t) => t.completed && !subjects.some((s) => s.id === t.subjectId))
    .reduce((sum, t) => sum + t.durationMinutes, 0);

  const hasAnyData =
    subjects.length > 0 || assignments.length > 0 || tasks.length > 0;

  if (!hasAnyData) {
    return (
      <div className="p-12 sm-glass-card text-center">
        <BarChart3 className="w-10 h-10 text-[#0284C7] dark:text-[#38BDF8] mx-auto" />
        <h2 className="mt-4 text-base font-semibold text-[#0F172A] dark:text-white">
          No academic data to analyze yet
        </h2>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Start by adding your semester subjects and assignments to view completion rates and subject-wise charts.
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="sm-btn-primary"
          >
            Add Subjects
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="sm-btn-secondary"
          >
            Open Study Planner
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Animated Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="sm-glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Assignment Completion
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-[#0F172A] dark:text-white">
            <AnimatedCounter value={analytics.assignmentCompletionRate} suffix="%" />
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.completedAssignments} of {analytics.totalAssignments} completed
          </p>
        </div>

        <div className="sm-glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Planner Completion
            </span>
            <BarChart3 className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-[#0F172A] dark:text-white">
            <AnimatedCounter value={analytics.taskCompletionRate} suffix="%" />
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.completedTasks} of {analytics.totalTasks} sessions done
          </p>
        </div>

        <div className="sm-glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Study Minutes Logged
            </span>
            <Clock className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-[#0F172A] dark:text-white">
            <AnimatedCounter value={analytics.completedStudyMinutes} suffix="m" />
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {(analytics.completedStudyMinutes / 60).toFixed(1)}h of{' '}
            {(analytics.totalStudyMinutesPlanned / 60).toFixed(1)}h planned
          </p>
        </div>

        <div className="sm-glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Overdue Deadlines
            </span>
            <AlertCircle
              className={`w-4 h-4 ${
                analytics.overdueAssignments > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            />
          </div>
          <p
            className={`mt-3 text-3xl font-display font-bold ${
              analytics.overdueAssignments > 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-[#0F172A] dark:text-white'
            }`}
          >
            <AnimatedCounter value={analytics.overdueAssignments} />
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.onTrackPendingAssignments} pending on track
          </p>
        </div>
      </section>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 sm-glass-card p-6">
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Assignment Status Breakdown
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 mb-6">
            Hover over a ring segment to inspect counts
          </p>
          <AssignmentStatusDonutChart
            completed={analytics.completedAssignments}
            onTrackPending={analytics.onTrackPendingAssignments}
            overdue={analytics.overdueAssignments}
          />
        </section>

        <section className="lg:col-span-7 sm-glass-card p-6">
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Subject-Wise Assignment Progress
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 mb-5">
            Completed vs. pending assignments per enrolled course
          </p>
          <SubjectProgressBarChart stats={analytics.subjectStats} />
        </section>
      </div>

      {/* Study Minutes Distribution Chart */}
      <section className="sm-glass-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Completed Study Time by Subject
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Total minutes logged from completed study sessions
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#0284C7] dark:text-[#38BDF8] font-semibold">
            Total: {analytics.completedStudyMinutes} mins
          </span>
        </div>
        <StudyMinutesBarChart
          stats={analytics.subjectStats}
          unassignedMinutes={unassignedCompletedMinutes}
        />
      </section>

      {/* Subject-Wise Performance Table */}
      <section className="sm-glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800">
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Subject-Wise Progress Table
          </h3>
        </div>

        {analytics.subjectStats.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No subjects found. Add subjects to see detailed breakdown metrics.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sky-100 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-[#F0F9FF]/70 dark:bg-slate-800/40">
                  <th className="py-3 px-6">Subject</th>
                  <th className="py-3 px-4 text-right">Credits</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Completed</th>
                  <th className="py-3 px-4 text-right">Pending</th>
                  <th className="py-3 px-4 text-right">Overdue</th>
                  <th className="py-3 px-4 text-right">Study Time</th>
                  <th className="py-3 px-6 text-right">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 dark:divide-slate-800 text-sm">
                {analytics.subjectStats.map((row) => (
                  <tr
                    key={row.subject.id}
                    className="hover:bg-sky-50/50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-2.5 min-w-[200px]">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: row.subject.color }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#0F172A] dark:text-slate-100 truncate">
                            {row.subject.name}
                          </p>
                          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {row.subject.code}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.subject.credits}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.totalAssignments}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0284C7] dark:text-[#38BDF8] font-medium">
                      {row.completedAssignments}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 font-medium">
                      {row.pendingAssignments}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono tabular-nums font-medium ${
                        row.overdueAssignments > 0
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {row.overdueAssignments}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.studyMinutesCompleted}m
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-[#0F172A] dark:text-white">
                      {row.completionRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
