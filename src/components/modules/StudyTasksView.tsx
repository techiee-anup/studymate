import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PriorityLevel, StudyTask, Subject } from '../../types/study';
import { getTodayISO, getWeekDates, shiftDateISO } from '../../utils/storage';
import {
  formatDisplayDate,
  formatPriorityLabel,
  validateTaskInput,
} from '../../utils/validation';
import { CircularProgress } from '../ui/CircularProgress';
import { Modal } from '../ui/Modal';

interface StudyTasksViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  autoOpenAdd: boolean;
  onAutoOpenHandled: () => void;
  onAddTask: (data: Omit<StudyTask, 'id' | 'completed' | 'completedAt' | 'createdAt'>) => void;
  onUpdateTask: (
    id: string,
    updates: Omit<StudyTask, 'id' | 'completed' | 'completedAt' | 'createdAt'>
  ) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (task: StudyTask) => void;
}

type PlannerMode = 'weekly' | 'daily' | 'list';
type TaskFilter = 'all' | 'today' | 'pending' | 'completed';

function formatDayHeader(isoDate: string): { weekday: string; dayNum: string; month: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: String(date.getDate()).padStart(2, '0'),
    month: date.toLocaleDateString('en-US', { month: 'short' }),
  };
}

export const StudyTasksView: React.FC<StudyTasksViewProps> = ({
  subjects,
  tasks,
  autoOpenAdd,
  onAutoOpenHandled,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const todayISO = getTodayISO();

  const [plannerMode, setPlannerMode] = useState<PlannerMode>('weekly');
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick inline add form (adds to selectedDate in daily/weekly, or today in list)
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSubjectId, setQuickSubjectId] = useState('');
  const [quickTime, setQuickTime] = useState('10:00');
  const [quickMinutes, setQuickMinutes] = useState('45');
  const [quickError, setQuickError] = useState('');

  // Modal state for adding/editing study sessions
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [targetDate, setTargetDate] = useState(todayISO);
  const [startTime, setStartTime] = useState('09:00');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (autoOpenAdd) {
      openCreateModal(selectedDate);
      onAutoOpenHandled();
    }
  }, [autoOpenAdd, onAutoOpenHandled, selectedDate]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const completedMinutes = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.durationMinutes, 0);
  const plannedMinutes = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);

  const openCreateModal = (presetDate = selectedDate) => {
    setEditingTask(null);
    setTitle('');
    setSubjectId(subjects[0]?.id || '');
    setTargetDate(presetDate);
    setStartTime('09:00');
    setDurationMinutes('45');
    setPriority('medium');
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (task: StudyTask) => {
    setEditingTask(task);
    setTitle(task.title);
    setSubjectId(task.subjectId);
    setTargetDate(task.targetDate);
    setStartTime(task.startTime || '');
    setDurationMinutes(String(task.durationMinutes));
    setPriority(task.priority);
    setErrors({});
    setIsModalOpen(true);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const numericMinutes = Number(quickMinutes);
    const activeDate = plannerMode === 'list' ? todayISO : selectedDate;
    const validation = validateTaskInput({
      title: quickTitle,
      targetDate: activeDate,
      durationMinutes: numericMinutes,
    });

    if (!validation.valid) {
      setQuickError(
        validation.errors.title ||
          validation.errors.durationMinutes ||
          'Please check study session inputs.'
      );
      return;
    }

    onAddTask({
      title: quickTitle.trim(),
      subjectId: quickSubjectId,
      targetDate: activeDate,
      startTime: quickTime || undefined,
      durationMinutes: numericMinutes,
      priority: 'medium',
    });

    setQuickTitle('');
    setQuickError('');
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericMinutes = Number(durationMinutes);
    const validation = validateTaskInput({
      title,
      targetDate,
      durationMinutes: numericMinutes,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const payload = {
      title: title.trim(),
      subjectId,
      targetDate,
      startTime: startTime.trim() || undefined,
      durationMinutes: numericMinutes,
      priority,
    };

    if (editingTask) {
      onUpdateTask(editingTask.id, payload);
    } else {
      onAddTask(payload);
    }
    setIsModalOpen(false);
  };

  const sortTasksChronologically = (list: StudyTask[]) =>
    [...list].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const timeA = a.startTime || '23:59';
      const timeB = b.startTime || '23:59';
      if (a.targetDate !== b.targetDate) return a.targetDate.localeCompare(b.targetDate);
      return timeA.localeCompare(timeB);
    });

  const selectedDayTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortTasksChronologically(
      tasks.filter((t) => {
        if (t.targetDate !== selectedDate) return false;
        if (!q) return true;
        const sub = subjectMap.get(t.subjectId);
        return (
          t.title.toLowerCase().includes(q) ||
          Boolean(sub?.name.toLowerCase().includes(q)) ||
          Boolean(sub?.code.toLowerCase().includes(q))
        );
      })
    );
  }, [tasks, selectedDate, searchQuery, subjectMap]);

  const selectedDayCompleted = selectedDayTasks.filter((t) => t.completed).length;
  const selectedDayPct =
    selectedDayTasks.length > 0
      ? Math.round((selectedDayCompleted / selectedDayTasks.length) * 100)
      : 0;

  const counts = useMemo(() => {
    return {
      all: tasks.length,
      today: tasks.filter((t) => t.targetDate === todayISO).length,
      pending: tasks.filter((t) => !t.completed).length,
      completed: tasks.filter((t) => t.completed).length,
    };
  }, [tasks, todayISO]);

  const filteredListTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortTasksChronologically(
      tasks.filter((t) => {
        if (filter === 'today' && t.targetDate !== todayISO) return false;
        if (filter === 'pending' && t.completed) return false;
        if (filter === 'completed' && !t.completed) return false;
        if (q) {
          const sub = subjectMap.get(t.subjectId);
          const matchTitle = t.title.toLowerCase().includes(q);
          const matchSub =
            sub?.name.toLowerCase().includes(q) ||
            sub?.code.toLowerCase().includes(q);
          if (!matchTitle && !matchSub) return false;
        }
        return true;
      })
    );
  }, [tasks, filter, searchQuery, todayISO, subjectMap]);

  const filterTabs: Array<{ id: TaskFilter; label: string; count: number }> = [
    { id: 'all', label: 'All Sessions', count: counts.all },
    { id: 'today', label: 'Today', count: counts.today },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  const renderTaskRow = (task: StudyTask) => {
    const subject = subjectMap.get(task.subjectId);
    return (
      <li
        key={task.id}
        className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-sky-50/50 dark:hover:bg-slate-800/30 transition-colors"
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onToggleTask(task.id)}
            aria-label={
              task.completed
                ? `Mark "${task.title}" as pending`
                : `Mark "${task.title}" as completed`
            }
            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 active:scale-90 cursor-pointer ${
              task.completed
                ? 'bg-[#0284C7] border-[#0284C7] text-white'
                : 'border-sky-300 dark:border-slate-600 hover:border-[#0284C7] dark:hover:border-[#38BDF8]'
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5" />}
          </button>

          <div className="min-w-0 flex-1">
            <p
              className={`text-sm font-medium ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-[#0F172A] dark:text-slate-100'
              }`}
            >
              {task.title}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {subject ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] dark:text-slate-300">
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: subject.color }}
                    aria-hidden="true"
                  />
                  <span className="font-mono">{subject.code}</span>
                </span>
              ) : (
                <span>General Study</span>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {task.targetDate === todayISO ? 'Today' : formatDisplayDate(task.targetDate)}
              </span>
              {task.startTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#0284C7] dark:text-[#38BDF8]">
                    {task.startTime}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {task.durationMinutes} mins
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatPriorityLabel(task.priority)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => openEditModal(task)}
            aria-label={`Edit ${task.title}`}
            title="Edit study session"
            className="p-2 text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteTask(task)}
            aria-label={`Delete ${task.title}`}
            title="Delete study session"
            className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      {/* Study Planner Progress Header */}
      <section className="p-6 rounded-2xl bg-gradient-to-r from-white via-[#F0F9FF] to-[#BAE6FD]/40 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/30 border border-sky-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <CircularProgress percentage={completionPct} size={76} strokeWidth={7} />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
                Study Planner Completion
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                {completedTasks} of {totalTasks} study sessions completed · {completedMinutes} of{' '}
                {plannedMinutes} mins logged
              </p>
              <div className="mt-3 h-2 w-full max-w-md bg-sky-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#38BDF8] to-[#0284C7] rounded-full transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Planner View Mode Switcher */}
          <div className="inline-flex items-center gap-1 p-1 bg-white/90 dark:bg-slate-900 border border-sky-200 dark:border-slate-700 rounded-xl self-start md:self-center shrink-0">
            <button
              type="button"
              onClick={() => setPlannerMode('weekly')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                plannerMode === 'weekly'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Weekly</span>
            </button>
            <button
              type="button"
              onClick={() => setPlannerMode('daily')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                plannerMode === 'daily'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Daily</span>
            </button>
            <button
              type="button"
              onClick={() => setPlannerMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                plannerMode === 'list'
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>All List</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Inline Study Session Scheduler */}
      <section className="sm-glass-card p-5">
        <form onSubmit={handleQuickAdd} className="space-y-3" noValidate>
          <div className="flex flex-col xl:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="quick-task-title" className="sr-only">
                Quick add study session
              </label>
              <input
                id="quick-task-title"
                type="text"
                value={quickTitle}
                onChange={(e) => {
                  setQuickTitle(e.target.value);
                  if (quickError) setQuickError('');
                }}
                placeholder={`Schedule study session for ${
                  plannerMode === 'list'
                    ? 'today'
                    : selectedDate === todayISO
                      ? 'today'
                      : formatDisplayDate(selectedDate)
                }...`}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F0F9FF]/60 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <select
                value={quickSubjectId}
                onChange={(e) => setQuickSubjectId(e.target.value)}
                aria-label="Subject for study session"
                className="px-3 py-2.5 text-sm bg-[#F0F9FF]/60 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0284C7] min-w-[140px]"
              >
                <option value="">General Study</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>

              <input
                type="time"
                value={quickTime}
                onChange={(e) => setQuickTime(e.target.value)}
                aria-label="Session start time"
                className="px-3 py-2.5 text-sm font-mono bg-[#F0F9FF]/60 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />

              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={5}
                  max={480}
                  step={5}
                  value={quickMinutes}
                  onChange={(e) => {
                    setQuickMinutes(e.target.value);
                    if (quickError) setQuickError('');
                  }}
                  aria-label="Duration in minutes"
                  className="w-20 px-3 py-2.5 text-sm font-mono tabular-nums bg-[#F0F9FF]/60 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">min</span>
              </div>

              <button type="submit" className="sm-btn-primary">
                <Plus className="w-4 h-4" />
                <span>Add Session</span>
              </button>
            </div>
          </div>

          {quickError && (
            <p className="text-xs text-red-600 dark:text-red-400">{quickError}</p>
          )}
        </form>
      </section>

      {/* WEEKLY CALENDAR VIEW */}
      {plannerMode === 'weekly' && (
        <div className="space-y-5">
          {/* Week Navigation Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDate(shiftDateISO(selectedDate, -7))}
                aria-label="Previous week"
                className="p-2 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(todayISO)}
                className="px-3.5 py-2 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(shiftDateISO(selectedDate, 7))}
                aria-label="Next week"
                className="p-2 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              </button>
              <span className="ml-2 text-sm font-semibold text-[#0F172A] dark:text-white tabular-nums">
                {formatDisplayDate(weekDates[0])} – {formatDisplayDate(weekDates[6])}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openCreateModal(selectedDate)}
              className="sm-btn-secondary text-xs"
            >
              <Plus className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
              <span>Detailed Session</span>
            </button>
          </div>

          {/* 7-Day Interactive Calendar Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {weekDates.map((dateISO) => {
              const dayMeta = formatDayHeader(dateISO);
              const isToday = dateISO === todayISO;
              const isSelected = dateISO === selectedDate;
              const dayTasks = sortTasksChronologically(
                tasks.filter((t) => t.targetDate === dateISO)
              );
              const doneCount = dayTasks.filter((t) => t.completed).length;

              return (
                <div
                  key={dateISO}
                  onClick={() => setSelectedDate(dateISO)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDate(dateISO);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between min-h-[210px] transition-all duration-150 cursor-pointer text-left ${
                    isSelected
                      ? 'bg-white dark:bg-slate-900 border-[#0284C7] ring-2 ring-[#38BDF8]/40'
                      : 'bg-white/85 dark:bg-slate-900/80 border-sky-200/80 dark:border-slate-800 hover:border-[#38BDF8]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-sky-100 dark:border-slate-800">
                      <div>
                        <p
                          className={`text-xs font-medium ${
                            isToday
                              ? 'text-[#0284C7] dark:text-[#38BDF8] font-semibold'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {dayMeta.weekday} {isToday ? '· Today' : ''}
                        </p>
                        <p className="text-lg font-display font-bold text-[#0F172A] dark:text-white tabular-nums">
                          {dayMeta.dayNum}{' '}
                          <span className="text-xs font-normal text-slate-400">
                            {dayMeta.month}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDate(dateISO);
                          openCreateModal(dateISO);
                        }}
                        aria-label={`Add study session on ${formatDisplayDate(dateISO)}`}
                        title="Add session on this day"
                        className="p-1.5 text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-sky-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 space-y-2">
                      {dayTasks.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                          No sessions
                        </p>
                      ) : (
                        dayTasks.map((task) => {
                          const sub = subjectMap.get(task.subjectId);
                          return (
                            <div
                              key={task.id}
                              onClick={(e) => e.stopPropagation()}
                              className={`p-2 rounded-xl border text-xs transition-colors ${
                                task.completed
                                  ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 opacity-75'
                                  : 'bg-[#F0F9FF]/70 dark:bg-sky-950/30 border-sky-200/70 dark:border-sky-900/50'
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <input
                                  type="checkbox"
                                  checked={task.completed}
                                  onChange={() => onToggleTask(task.id)}
                                  aria-label={`Toggle ${task.title}`}
                                  className="mt-0.5 w-3.5 h-3.5 rounded border-sky-300 text-[#0284C7] focus:ring-[#0284C7] cursor-pointer shrink-0"
                                />
                                <button
                                  type="button"
                                  onClick={() => openEditModal(task)}
                                  className="min-w-0 flex-1 text-left cursor-pointer"
                                >
                                  <p
                                    className={`font-medium line-clamp-2 ${
                                      task.completed
                                        ? 'line-through text-slate-400'
                                        : 'text-[#0F172A] dark:text-slate-100'
                                    }`}
                                  >
                                    {task.title}
                                  </p>
                                  <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                    {task.startTime ? `${task.startTime} · ` : ''}
                                    {task.durationMinutes}m
                                    {sub ? ` · ${sub.code}` : ''}
                                  </p>
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {dayTasks.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-sky-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        {doneCount}/{dayTasks.length} done
                      </span>
                      <span className="font-mono">
                        {dayTasks.reduce((s, t) => s + t.durationMinutes, 0)}m
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Selected Day Detailed Panel below Weekly Grid */}
          <section className="sm-glass-card overflow-hidden">
            <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
                  {selectedDate === todayISO
                    ? `Today's Schedule (${formatDisplayDate(selectedDate)})`
                    : `Schedule for ${formatDisplayDate(selectedDate)}`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {selectedDayCompleted} of {selectedDayTasks.length} sessions completed ({selectedDayPct}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCreateModal(selectedDate)}
                className="sm-btn-primary text-xs px-3.5 py-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Session for Day</span>
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100">
                  No study sessions scheduled for {formatDisplayDate(selectedDate)}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Use the quick scheduler above or click Add Session for Day.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-sky-100 dark:divide-slate-800">
                {selectedDayTasks.map(renderTaskRow)}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* DAILY SCHEDULE VIEW */}
      {plannerMode === 'daily' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDate(shiftDateISO(selectedDate, -1))}
                aria-label="Previous day"
                className="p-2 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(todayISO)}
                className="px-3.5 py-2 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(shiftDateISO(selectedDate, 1))}
                aria-label="Next day"
                className="p-2 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              </button>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                aria-label="Select date"
                className="ml-1 px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                Day Progress: <strong className="text-[#0284C7] dark:text-[#38BDF8]">{selectedDayPct}%</strong>
              </span>
              <button
                type="button"
                onClick={() => openCreateModal(selectedDate)}
                className="sm-btn-primary text-xs px-3.5 py-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Session</span>
              </button>
            </div>
          </div>

          <section className="sm-glass-card overflow-hidden">
            {selectedDayTasks.length === 0 ? (
              <div className="p-12 text-center">
                <Calendar className="w-10 h-10 text-[#38BDF8] mx-auto" />
                <h3 className="mt-4 text-base font-semibold text-[#0F172A] dark:text-white">
                  No study sessions on {formatDisplayDate(selectedDate)}
                </h3>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Plan focused study blocks with start times and durations for this day.
                </p>
                <button
                  type="button"
                  onClick={() => openCreateModal(selectedDate)}
                  className="mt-5 sm-btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  <span>Schedule Session</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-sky-100 dark:divide-slate-800">
                {selectedDayTasks.map(renderTaskRow)}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* ALL SESSIONS LIST VIEW */}
      {plannerMode === 'list' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-sky-100/80 dark:bg-slate-800/80 border border-sky-200/70 dark:border-slate-700/60 rounded-xl self-start">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white dark:bg-slate-900 text-[#0284C7] dark:text-[#38BDF8] shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search study sessions..."
                  aria-label="Search study sessions"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white/90 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <button
                type="button"
                onClick={() => openCreateModal(todayISO)}
                className="sm-btn-secondary"
              >
                Detailed Form
              </button>
            </div>
          </div>

          {tasks.length === 0 ? (
            <div className="p-12 sm-glass-card text-center">
              <CheckSquare className="w-10 h-10 text-[#0284C7] dark:text-[#38BDF8] mx-auto" />
              <h3 className="mt-4 text-base font-semibold text-[#0F172A] dark:text-white">
                No study sessions created yet
              </h3>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Break down your syllabus and exam prep into focused study sessions using the scheduler above.
              </p>
            </div>
          ) : filteredListTasks.length === 0 ? (
            <div className="p-10 sm-glass-card text-center">
              <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100">
                No study sessions match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline cursor-pointer"
              >
                Show all sessions
              </button>
            </div>
          ) : (
            <div className="sm-glass-card overflow-hidden">
              <ul className="divide-y divide-sky-100 dark:divide-slate-800">
                {filteredListTasks.map(renderTaskRow)}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Detailed Study Session Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? 'Edit Study Session' : 'New Study Session'}
        subtitle="Schedule a focused study session with target date, time, and duration."
      >
        <form onSubmit={handleModalSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
            >
              Session Title <span className="text-red-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="e.g., Practice Dijkstra shortest path dry runs"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-subject"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Subject (Optional)
              </label>
              <select
                id="task-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              >
                <option value="">General Study</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-date"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Target Date <span className="text-red-500">*</span>
              </label>
              <input
                id="task-date"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  if (errors.targetDate) setErrors((prev) => ({ ...prev, targetDate: '' }));
                }}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              {errors.targetDate && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.targetDate}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="task-time"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Start Time
              </label>
              <input
                id="task-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div>
              <label
                htmlFor="task-duration"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Minutes (5–480) <span className="text-red-500">*</span>
              </label>
              <input
                id="task-duration"
                type="number"
                min={5}
                max={480}
                value={durationMinutes}
                onChange={(e) => {
                  setDurationMinutes(e.target.value);
                  if (errors.durationMinutes)
                    setErrors((prev) => ({ ...prev, durationMinutes: '' }));
                }}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              {errors.durationMinutes && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.durationMinutes}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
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
              {editingTask ? 'Save Changes' : 'Create Session'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
