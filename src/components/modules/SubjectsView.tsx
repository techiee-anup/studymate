import React, { useEffect, useState } from 'react';
import { BookOpen, Edit3, Plus, Search, Trash2, User } from 'lucide-react';
import { Assignment, StudyTask, Subject } from '../../types/study';
import { validateSubjectInput } from '../../utils/validation';
import { Modal } from '../ui/Modal';

interface SubjectsViewProps {
  subjects: Subject[];
  assignments: Assignment[];
  tasks: StudyTask[];
  autoOpenAdd: boolean;
  onAutoOpenHandled: () => void;
  onAddSubject: (subject: Omit<Subject, 'id' | 'createdAt'>) => void;
  onUpdateSubject: (id: string, updates: Omit<Subject, 'id' | 'createdAt'>) => void;
  onDeleteSubject: (subject: Subject) => void;
}

const SUBJECT_COLORS = [
  { label: 'Ocean Sky', value: '#0284C7' },
  { label: 'Sky Blue', value: '#38BDF8' },
  { label: 'Cobalt Blue', value: '#2563EB' },
  { label: 'Indigo', value: '#4F46E5' },
  { label: 'Teal', value: '#0D9488' },
  { label: 'Amber', value: '#D97706' },
  { label: 'Rose', value: '#E11D48' },
];

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  assignments,
  tasks,
  autoOpenAdd,
  onAutoOpenHandled,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [credits, setCredits] = useState('4');
  const [color, setColor] = useState(SUBJECT_COLORS[0].value);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (autoOpenAdd) {
      openCreateModal();
      onAutoOpenHandled();
    }
  }, [autoOpenAdd, onAutoOpenHandled]);

  const openCreateModal = () => {
    setEditingSubject(null);
    setName('');
    setCode('');
    setInstructor('');
    setCredits('4');
    setColor(SUBJECT_COLORS[0].value);
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setName(subject.name);
    setCode(subject.code);
    setInstructor(subject.instructor);
    setCredits(String(subject.credits));
    setColor(subject.color);
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericCredits = Number(credits);
    const validation = validateSubjectInput(
      { name, code, instructor, credits: numericCredits },
      subjects,
      editingSubject?.id
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const payload = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      instructor: instructor.trim(),
      credits: numericCredits,
      color,
    };

    if (editingSubject) {
      onUpdateSubject(editingSubject.id, payload);
    } else {
      onAddSubject(payload);
    }
    setIsModalOpen(false);
  };

  const filteredSubjects = subjects.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.instructor.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subjects by name, code, or faculty..."
            aria-label="Search subjects"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/90 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-xl text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
          />
        </div>

        <button type="button" onClick={openCreateModal} className="sm-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Subject Grid */}
      {subjects.length === 0 ? (
        <div className="p-12 sm-glass-card text-center">
          <BookOpen className="w-10 h-10 text-[#0284C7] dark:text-[#38BDF8] mx-auto" />
          <h3 className="mt-4 text-base font-semibold text-[#0F172A] dark:text-white">
            No subjects added yet
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Add your enrolled semester courses to organize assignments, study sessions, and subject-wise progress.
          </p>
          <button type="button" onClick={openCreateModal} className="mt-5 sm-btn-primary">
            <Plus className="w-4 h-4" />
            <span>Add First Subject</span>
          </button>
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="p-10 sm-glass-card text-center">
          <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100">
            No subjects match &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline cursor-pointer"
          >
            Clear search filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSubjects.map((subject) => {
            const subAssignments = assignments.filter((a) => a.subjectId === subject.id);
            const completedCount = subAssignments.filter((a) => a.status === 'completed').length;
            const pendingCount = subAssignments.length - completedCount;
            const subTasksCount = tasks.filter((t) => t.subjectId === subject.id).length;
            const rate =
              subAssignments.length > 0
                ? Math.round((completedCount / subAssignments.length) * 100)
                : 0;

            return (
              <article
                key={subject.id}
                className="sm-glass-interactive p-5 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: subject.color }}
                        aria-hidden="true"
                      />
                      <span className="font-mono font-semibold text-[#0F172A] dark:text-slate-300">
                        {subject.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{subject.credits} Credits</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(subject)}
                        aria-label={`Edit ${subject.name}`}
                        title="Edit subject"
                        className="p-1.5 text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-sky-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject)}
                        aria-label={`Delete ${subject.name}`}
                        title="Delete subject"
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2.5 text-base font-semibold text-[#0F172A] dark:text-white leading-snug">
                    {subject.name}
                  </h3>

                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span>{subject.instructor || 'Faculty not specified'}</span>
                  </p>
                </div>

                <div className="pt-4 border-t border-sky-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-600 dark:text-slate-400">
                      {completedCount}/{subAssignments.length} assignments · {subTasksCount} sessions
                    </span>
                    <span className="font-mono font-semibold text-[#0F172A] dark:text-slate-100">
                      {rate}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-sky-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${rate}%`, backgroundColor: subject.color }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {pendingCount === 0
                      ? subAssignments.length > 0
                        ? 'All assignments completed'
                        : 'No assignments yet'
                      : `${pendingCount} pending ${pendingCount === 1 ? 'assignment' : 'assignments'}`}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSubject ? 'Edit Subject' : 'Add New Subject'}
        subtitle={
          editingSubject
            ? 'Update course details for your semester schedule.'
            : 'Enroll a new subject to organize assignments and study sessions.'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="subject-name"
              className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
            >
              Subject Name <span className="text-red-500">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="e.g., Data Structures & Algorithms"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="subject-code"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Subject Code <span className="text-red-500">*</span>
              </label>
              <input
                id="subject-code"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  if (errors.code) setErrors((prev) => ({ ...prev, code: '' }));
                }}
                placeholder="e.g., CS301"
                className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              {errors.code && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.code}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="subject-credits"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Credits (1–10) <span className="text-red-500">*</span>
              </label>
              <input
                id="subject-credits"
                type="number"
                min={1}
                max={10}
                value={credits}
                onChange={(e) => {
                  setCredits(e.target.value);
                  if (errors.credits) setErrors((prev) => ({ ...prev, credits: '' }));
                }}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              {errors.credits && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.credits}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="subject-instructor"
              className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
            >
              Faculty / Instructor
            </label>
            <input
              id="subject-instructor"
              type="text"
              value={instructor}
              onChange={(e) => {
                setInstructor(e.target.value);
                if (errors.instructor) setErrors((prev) => ({ ...prev, instructor: '' }));
              }}
              placeholder="e.g., Dr. Arvind Mehta"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            {errors.instructor && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.instructor}</p>
            )}
          </div>

          <div>
            <span className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-2">
              Color Marker
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {SUBJECT_COLORS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => setColor(swatch.value)}
                  aria-label={swatch.label}
                  title={swatch.label}
                  className={`w-8 h-8 rounded-xl transition-transform cursor-pointer ${
                    color === swatch.value
                      ? 'ring-2 ring-offset-2 ring-[#0284C7] dark:ring-offset-slate-900 scale-105'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.value }}
                />
              ))}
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
              {editingSubject ? 'Save Changes' : 'Add Subject'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
