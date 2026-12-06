import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Flag,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Assignment,
  NavTab,
  PriorityLevel,
  Subject,
} from '../../types/study';
import { getRelativeDateISO } from '../../utils/storage';
import {
  formatDisplayDate,
  formatPriorityLabel,
  getDeadlineInfo,
  validateAssignmentInput,
} from '../../utils/validation';
import { Modal } from '../ui/Modal';

interface AssignmentsViewProps {
  subjects: Subject[];
  assignments: Assignment[];
  autoOpenAdd: boolean;
  onAutoOpenHandled: () => void;
  onAddAssignment: (data: Omit<Assignment, 'id' | 'status' | 'completedAt' | 'createdAt'>) => void;
  onUpdateAssignment: (
    id: string,
    updates: Omit<Assignment, 'id' | 'status' | 'completedAt' | 'createdAt'>
  ) => void;
  onToggleStatus: (id: string) => void;
  onDeleteAssignment: (assignment: Assignment) => void;
  onNavigate: (tab: NavTab) => void;
}

type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';
type SortOption = 'deadline-asc' | 'deadline-desc' | 'recent' | 'priority-high' | 'title-asc';

const PRIORITY_RANK: Record<PriorityLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const AssignmentsView: React.FC<AssignmentsViewProps> = ({
  subjects,
  assignments,
  autoOpenAdd,
  onAutoOpenHandled,
  onAddAssignment,
  onUpdateAssignment,
  onToggleStatus,
  onDeleteAssignment,
  onNavigate,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('deadline-asc');
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [deadline, setDeadline] = useState(getRelativeDateISO(3));
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (autoOpenAdd) {
      openCreateModal();
      onAutoOpenHandled();
    }
  }, [autoOpenAdd, onAutoOpenHandled]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const openCreateModal = () => {
    setEditingAssignment(null);
    setTitle('');
    setSubjectId(subjects[0]?.id || '');
    setDeadline(getRelativeDateISO(3));
    setPriority('medium');
    setDescription('');
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setTitle(assignment.title);
    setSubjectId(assignment.subjectId);
    setDeadline(assignment.deadline);
    setPriority(assignment.priority);
    setDescription(assignment.description);
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAssignmentInput({
      title,
      subjectId,
      deadline,
      description,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const payload = {
      title: title.trim(),
      subjectId,
      deadline,
      priority,
      description: description.trim(),
    };

    if (editingAssignment) {
      onUpdateAssignment(editingAssignment.id, payload);
    } else {
      onAddAssignment(payload);
    }
    setIsModalOpen(false);
  };

  const counts = useMemo(() => {
    const pending = assignments.filter((a) => a.status === 'pending');
    const completed = assignments.filter((a) => a.status === 'completed');
    const overdue = pending.filter(
      (a) => getDeadlineInfo(a.deadline, a.status).isOverdue
    );
    return {
      all: assignments.length,
      pending: pending.length,
      completed: completed.length,
      overdue: overdue.length,
    };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignments
      .filter((a) => {
        if (statusFilter === 'pending' && a.status !== 'pending') return false;
        if (statusFilter === 'completed' && a.status !== 'completed') return false;
        if (
          statusFilter === 'overdue' &&
          !(a.status === 'pending' && getDeadlineInfo(a.deadline, a.status).isOverdue)
        ) {
          return false;
        }
        if (subjectFilter !== 'all' && a.subjectId !== subjectFilter) return false;
        if (q) {
          const subject = subjectMap.get(a.subjectId);
          const matchTitle = a.title.toLowerCase().includes(q);
          const matchDesc = a.description.toLowerCase().includes(q);
          const matchSub =
            subject?.name.toLowerCase().includes(q) ||
            subject?.code.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchSub) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline-asc') return a.deadline.localeCompare(b.deadline);
        if (sortBy === 'deadline-desc') return b.deadline.localeCompare(a.deadline);
        if (sortBy === 'recent') return b.createdAt.localeCompare(a.createdAt);
        if (sortBy === 'priority-high') {
          return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        }
        return a.title.localeCompare(b.title);
      });
  }, [assignments, statusFilter, subjectFilter, searchQuery, sortBy, subjectMap]);

  const filterTabs: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'completed', label: 'Completed', count: counts.completed },
    { id: 'overdue', label: 'Overdue', count: counts.overdue },
  ];

  return (
    <div className="space-y-6">
      {/* Filter & Controls Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-sky-100/80 dark:bg-slate-800/80 border border-sky-200/70 dark:border-slate-700/60 rounded-xl self-start">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-[#0284C7] dark:text-[#38BDF8] shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-200'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assignments..."
              aria-label="Search assignments"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white/90 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
            className="px-3 py-2 text-sm bg-white/90 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} · {s.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort assignments"
            className="px-3 py-2 text-sm bg-white/90 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
          >
            <option value="deadline-asc">Deadline: Earliest</option>
            <option value="deadline-desc">Deadline: Latest</option>
            <option value="recent">Recently Added</option>
            <option value="priority-high">Priority: High First</option>
            <option value="title-asc">Title: A–Z</option>
          </select>

          <button type="button" onClick={openCreateModal} className="sm-btn-primary">
            <Plus className="w-4 h-4" />
            <span>New Assignment</span>
          </button>
        </div>
      </div>

      {/* Assignments List */}
      {assignments.length === 0 ? (
        <div className="p-12 sm-glass-card text-center">
          <ClipboardList className="w-10 h-10 text-[#0284C7] dark:text-[#38BDF8] mx-auto" />
          <h3 className="mt-4 text-base font-semibold text-[#0F172A] dark:text-white">
            No assignments recorded yet
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Create your first assignment with a subject and deadline to keep track of submissions.
          </p>
          <button type="button" onClick={openCreateModal} className="mt-5 sm-btn-primary">
            <Plus className="w-4 h-4" />
            <span>Create Assignment</span>
          </button>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="p-10 sm-glass-card text-center">
          <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100">
            No assignments match the active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSubjectFilter('all');
              setSearchQuery('');
            }}
            className="mt-3 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="sm-glass-card overflow-hidden">
          <ul className="divide-y divide-sky-100 dark:divide-slate-800">
            {filteredAssignments.map((assignment) => {
              const subject = subjectMap.get(assignment.subjectId);
              const deadlineInfo = getDeadlineInfo(assignment.deadline, assignment.status);
              const isCompleted = assignment.status === 'completed';

              return (
                <li
                  key={assignment.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-sky-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(assignment.id)}
                      aria-label={
                        isCompleted
                          ? `Mark "${assignment.title}" as pending`
                          : `Mark "${assignment.title}" as completed`
                      }
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 active:scale-90 cursor-pointer ${
                        isCompleted
                          ? 'bg-[#0284C7] border-[#0284C7] text-white'
                          : 'border-sky-300 dark:border-slate-600 hover:border-[#0284C7] dark:hover:border-[#38BDF8]'
                      }`}
                    >
                      {isCompleted && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        {subject ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] dark:text-slate-300">
                            <span
                              className="w-2 h-2 rounded-xs shrink-0"
                              style={{ backgroundColor: subject.color }}
                              aria-hidden="true"
                            />
                            <span className="font-mono">{subject.code}</span>
                            <span>·</span>
                            <span>{subject.name}</span>
                          </span>
                        ) : (
                          <span>Unassigned Subject</span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            assignment.priority === 'high'
                              ? 'text-red-600 dark:text-red-400'
                              : assignment.priority === 'medium'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <Flag className="w-3 h-3" />
                          {formatPriorityLabel(assignment.priority)}
                        </span>
                      </div>

                      <h3
                        className={`mt-1 text-base font-semibold ${
                          isCompleted
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-[#0F172A] dark:text-white'
                        }`}
                      >
                        {assignment.title}
                      </h3>

                      {assignment.description && (
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                          {assignment.description}
                        </p>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
                        <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          Due {formatDisplayDate(assignment.deadline)}
                        </span>

                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Completed
                          </span>
                        ) : (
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
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(assignment.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer ${
                        isCompleted
                          ? 'text-[#0F172A] dark:text-slate-200 bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 hover:bg-sky-100 dark:hover:bg-slate-700'
                          : 'text-[#0284C7] dark:text-[#38BDF8] bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/60 hover:bg-[#BAE6FD]/50 dark:hover:bg-sky-900/60'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reopen</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Completed</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(assignment)}
                      aria-label={`Edit ${assignment.title}`}
                      title="Edit assignment"
                      className="p-2 text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteAssignment(assignment)}
                      aria-label={`Delete ${assignment.title}`}
                      title="Delete assignment"
                      className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Add / Edit Assignment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAssignment ? 'Edit Assignment' : 'New Assignment'}
        subtitle={
          editingAssignment
            ? 'Update assignment title, subject, deadline, or notes.'
            : 'Add a coursework assignment and track its deadline.'
        }
      >
        {subjects.length === 0 ? (
          <div className="py-4 text-center space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You need at least one subject before adding an assignment.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="sm-btn-secondary"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  onNavigate('subjects');
                }}
                className="sm-btn-primary"
              >
                Go to Subjects
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="assignment-title"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Assignment Title <span className="text-red-500">*</span>
              </label>
              <input
                id="assignment-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                }}
                placeholder="e.g., Binary Search Tree Lab Report"
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.title}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="assignment-subject"
                  className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
                >
                  Subject <span className="text-red-500">*</span>
                </label>
                <select
                  id="assignment-subject"
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    if (errors.subjectId) setErrors((prev) => ({ ...prev, subjectId: '' }));
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                >
                  <option value="">Select subject...</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} · {s.name}
                    </option>
                  ))}
                </select>
                {errors.subjectId && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.subjectId}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="assignment-deadline"
                  className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
                >
                  Deadline <span className="text-red-500">*</span>
                </label>
                <input
                  id="assignment-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => {
                    setDeadline(e.target.value);
                    if (errors.deadline) setErrors((prev) => ({ ...prev, deadline: '' }));
                  }}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
                {errors.deadline && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.deadline}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="assignment-priority"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Priority Level
              </label>
              <select
                id="assignment-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="assignment-description"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Instructions / Notes
              </label>
              <textarea
                id="assignment-description"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
                }}
                placeholder="Optional syllabus guidelines, submission link, or rubric notes..."
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7] resize-y"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.description}</p>
              )}
            </div>

            <div className="pt-4 border-t border-sky-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="sm-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="sm-btn-primary">
                {editingAssignment ? 'Save Changes' : 'Add Assignment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
