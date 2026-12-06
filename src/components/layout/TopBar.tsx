import React from 'react';
import { Loader2, Menu, Moon, Plus, Sun } from 'lucide-react';
import { NavTab, ThemeMode } from '../../types/study';

interface TopBarProps {
  activeTab: NavTab;
  theme: ThemeMode;
  isLoading?: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onQuickAdd: () => void;
}

const TAB_LABELS: Record<NavTab, string> = {
  dashboard: 'Dashboard',
  subjects: 'Subjects',
  assignments: 'Assignments',
  tasks: 'Study Planner',
  analytics: 'Progress Analytics',
  settings: 'Settings',
};

const TAB_CTA_LABELS: Record<NavTab, string | null> = {
  dashboard: 'New Assignment',
  subjects: 'Add Subject',
  assignments: 'New Assignment',
  tasks: 'New Session',
  analytics: null,
  settings: null,
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  theme,
  isLoading = false,
  onToggleTheme,
  onOpenMobileMenu,
  onQuickAdd,
}) => {
  const ctaLabel = TAB_CTA_LABELS[activeTab];

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-sky-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-400 dark:text-slate-500 hidden sm:inline whitespace-nowrap">
            StudyMate
          </span>
          <span className="text-sky-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-base sm:text-lg text-[#0F172A] dark:text-slate-100 truncate">
            {TAB_LABELS[activeTab]}
          </h1>
          {isLoading && (
            <Loader2
              className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] animate-spin shrink-0"
              aria-label="Updating view"
            />
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Sky Blue light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to Sky Blue light mode' : 'Switch to dark mode'}
          className="p-2.5 text-[#0284C7] dark:text-[#38BDF8] bg-sky-50 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700 hover:bg-[#BAE6FD]/50 dark:hover:bg-slate-700 rounded-xl transition-all duration-150 active:scale-95 shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {ctaLabel && (
          <button
            type="button"
            onClick={onQuickAdd}
            className="sm-btn-primary"
          >
            <Plus className="w-4 h-4" />
            <span>{ctaLabel}</span>
          </button>
        )}
      </div>
    </header>
  );
};
