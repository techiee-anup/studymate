import React, { useEffect, useState } from 'react';
import {
  Download,
  Loader2,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
} from 'lucide-react';
import { StudentProfile, ThemeMode } from '../../types/study';
import { DEFAULT_AVATAR_PATH } from '../../utils/storage';
import { validateProfileInput } from '../../utils/validation';
import { StudentAvatar } from '../ui/StudentAvatar';

interface SettingsViewProps {
  profile: StudentProfile;
  theme: ThemeMode;
  counts: {
    subjects: number;
    assignments: number;
    tasks: number;
  };
  onSaveProfile: (profile: StudentProfile) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onExportData: () => void;
  onRequestResetSample: () => void;
  onRequestClearAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  theme,
  counts,
  onSaveProfile,
  onSetTheme,
  onExportData,
  onRequestResetSample,
  onRequestClearAll,
}) => {
  const [formState, setFormState] = useState<StudentProfile>(profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    setFormState(profile);
  }, [profile]);

  const handleFieldChange = (field: keyof StudentProfile, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProfileInput(formState);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setIsSaving(true);
    window.setTimeout(() => {
      onSaveProfile({
        ...formState,
        name: formState.name.trim(),
        college: formState.college.trim(),
        department: formState.department.trim(),
        semester: formState.semester.trim(),
        rollNumber: formState.rollNumber.trim(),
        email: formState.email.trim(),
      });
      setIsSaving(false);
    }, 180);
  };

  const handleExportClick = () => {
    setIsExporting(true);
    window.setTimeout(() => {
      onExportData();
      setIsExporting(false);
    }, 180);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Student Profile Form */}
      <section className="lg:col-span-7 sm-glass-card p-6">
        <div className="pb-5 border-b border-sky-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <StudentAvatar
              name={formState.name}
              avatarUrl={formState.avatarUrl}
              sizeClass="w-14 h-14"
            />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
                Student Profile
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Personal academic details stored locally in your browser
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {formState.avatarUrl ? (
              <button
                type="button"
                onClick={() => handleFieldChange('avatarUrl', '')}
                className="px-3 py-1.5 text-xs font-medium text-[#0F172A] dark:text-slate-300 border border-sky-200 dark:border-slate-700 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Use Initials
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleFieldChange('avatarUrl', DEFAULT_AVATAR_PATH)}
                className="px-3 py-1.5 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] border border-sky-200 dark:border-sky-800 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-950/50 transition-colors cursor-pointer"
              >
                Use Portrait
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="profile-name"
                type="text"
                value={formState.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-roll"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Roll Number / Student ID
              </label>
              <input
                id="profile-roll"
                type="text"
                value={formState.rollNumber}
                onChange={(e) => handleFieldChange('rollNumber', e.target.value)}
                placeholder="e.g., CSE-2024-042"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-college"
              className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
            >
              College / University <span className="text-red-500">*</span>
            </label>
            <input
              id="profile-college"
              type="text"
              value={formState.college}
              onChange={(e) => handleFieldChange('college', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            {errors.college && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.college}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-dept"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Department / Branch <span className="text-red-500">*</span>
              </label>
              <input
                id="profile-dept"
                type="text"
                value={formState.department}
                onChange={(e) => handleFieldChange('department', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              {errors.department && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.department}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-semester"
                className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
              >
                Current Semester / Year
              </label>
              <input
                id="profile-semester"
                type="text"
                value={formState.semester}
                onChange={(e) => handleFieldChange('semester', e.target.value)}
                placeholder="e.g., Semester 5"
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-sm font-medium text-[#0F172A] dark:text-slate-300 mb-1.5"
            >
              Student Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={formState.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder="name@university.edu"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-700 rounded-xl text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
            )}
          </div>

          <div className="pt-4 border-t border-sky-100 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="sm-btn-primary disabled:opacity-70"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right Column: Theme Mode + Local Storage Data Management */}
      <div className="lg:col-span-5 space-y-6">
        <section className="sm-glass-card p-6">
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Appearance Theme
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Sky Blue is active by default, or switch to low-glare Dark Mode.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              className={`p-4 rounded-2xl border text-left transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                theme === 'light'
                  ? 'border-[#0284C7] bg-sky-50 dark:bg-sky-950/40 text-[#0284C7] dark:text-[#38BDF8]'
                  : 'border-sky-200 dark:border-slate-800 hover:bg-sky-50/50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="w-5 h-5" />
              <p className="mt-2.5 text-sm font-semibold">Sky Blue Light</p>
              <p className="text-xs opacity-80 mt-0.5">Default bright theme</p>
            </button>

            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              className={`p-4 rounded-2xl border text-left transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                theme === 'dark'
                  ? 'border-[#38BDF8] bg-sky-50 dark:bg-sky-950/40 text-[#0284C7] dark:text-[#38BDF8]'
                  : 'border-sky-200 dark:border-slate-800 hover:bg-sky-50/50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="w-5 h-5" />
              <p className="mt-2.5 text-sm font-semibold">Dark Mode</p>
              <p className="text-xs opacity-80 mt-0.5">Low-glare slate</p>
            </button>
          </div>
        </section>

        <section className="sm-glass-card p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Local Storage &amp; Backup
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All records are saved automatically in your browser&apos;s Local Storage.
            </p>
          </div>

          <div className="py-3 border-y border-sky-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span>{counts.subjects} Subjects</span>
            <span aria-hidden="true" className="text-sky-200 dark:text-slate-700">
              ·
            </span>
            <span>{counts.assignments} Assignments</span>
            <span aria-hidden="true" className="text-sky-200 dark:text-slate-700">
              ·
            </span>
            <span>{counts.tasks} Sessions</span>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleExportClick}
              disabled={isExporting}
              className="w-full sm-btn-secondary justify-center disabled:opacity-70"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
              ) : (
                <Download className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              )}
              <span>{isExporting ? 'Preparing Backup...' : 'Export JSON Backup'}</span>
            </button>

            <button
              type="button"
              onClick={onRequestResetSample}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] bg-sky-50 dark:bg-sky-950/40 hover:bg-[#BAE6FD]/50 dark:hover:bg-sky-900/50 border border-sky-200 dark:border-sky-900 rounded-xl transition-all duration-150 active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Sample CSE Data</span>
            </button>

            <button
              type="button"
              onClick={onRequestClearAll}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/60 border border-red-200 dark:border-red-900/70 rounded-xl transition-all duration-150 active:scale-[0.98] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Academic Data</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
