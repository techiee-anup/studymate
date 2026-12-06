/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { AnalyticsView } from './components/modules/AnalyticsView';
import { AssignmentsView } from './components/modules/AssignmentsView';
import { DashboardView } from './components/modules/DashboardView';
import { SettingsView } from './components/modules/SettingsView';
import { StudyTasksView } from './components/modules/StudyTasksView';
import { SubjectsView } from './components/modules/SubjectsView';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { ToastContainer } from './components/ui/ToastContainer';
import {
  Assignment,
  NavTab,
  StudentProfile,
  StudyMateData,
  StudyTask,
  Subject,
  ThemeMode,
  ToastMessage,
} from './types/study';
import {
  createEmptyData,
  exportDataAsJson,
  generateId,
  getInitialSampleData,
  loadAppData,
  saveAppData,
} from './utils/storage';

const SIDEBAR_COLLAPSE_KEY = 'studymate_sidebar_collapsed_v1';

interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant: 'danger' | 'primary';
  onConfirm: () => void;
}

export default function App() {
  const [appData, setAppData] = useState<StudyMateData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isTopBarLoading, setIsTopBarLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Flags used to open the "Add" modal inside target views from TopBar or Dashboard
  const [autoOpenSubjectAdd, setAutoOpenSubjectAdd] = useState(false);
  const [autoOpenAssignmentAdd, setAutoOpenAssignmentAdd] = useState(false);
  const [autoOpenTaskAdd, setAutoOpenTaskAdd] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    variant: 'danger',
    onConfirm: () => {},
  });

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme class on <html> and persist entire state to browser LocalStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', appData.theme === 'dark');
    const saved = saveAppData(appData);
    if (!saved) {
      addToast('error', 'Storage Warning', 'Could not save changes to browser Local Storage.');
    }
  }, [appData, addToast]);

  const handleToggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab === activeTab) return;
    setIsTopBarLoading(true);
    setActiveTab(tab);
    window.setTimeout(() => setIsTopBarLoading(false), 150);
  };

  // Theme handlers
  const handleToggleTheme = () => {
    setAppData((prev) => {
      const nextTheme: ThemeMode = prev.theme === 'dark' ? 'light' : 'dark';
      return { ...prev, theme: nextTheme };
    });
  };

  const handleSetTheme = (theme: ThemeMode) => {
    setAppData((prev) => ({ ...prev, theme }));
    addToast(
      'info',
      theme === 'dark' ? 'Dark mode enabled' : 'Sky Blue light theme enabled'
    );
  };

  // Subject CRUD handlers
  const handleAddSubject = (subjectInput: Omit<Subject, 'id' | 'createdAt'>) => {
    const newSubject: Subject = {
      ...subjectInput,
      id: generateId('sub'),
      createdAt: new Date().toISOString(),
    };
    setAppData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubject],
    }));
    addToast('success', 'Subject added', `${newSubject.code} · ${newSubject.name}`);
  };

  const handleUpdateSubject = (
    id: string,
    updates: Omit<Subject, 'id' | 'createdAt'>
  ) => {
    setAppData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
    addToast('success', 'Subject updated', `${updates.code} · ${updates.name}`);
  };

  const handleRequestDeleteSubject = (subject: Subject) => {
    const linkedAssignments = appData.assignments.filter(
      (a) => a.subjectId === subject.id
    ).length;
    const linkedTasks = appData.tasks.filter(
      (t) => t.subjectId === subject.id
    ).length;

    const details =
      linkedAssignments > 0 || linkedTasks > 0
        ? ` This will also remove ${linkedAssignments} linked assignment(s) and unlink ${linkedTasks} study session(s).`
        : '';

    setConfirmDialog({
      isOpen: true,
      title: `Delete ${subject.code}?`,
      message: `Are you sure you want to delete "${subject.name}"?${details}`,
      confirmLabel: 'Delete Subject',
      variant: 'danger',
      onConfirm: () => {
        setAppData((prev) => ({
          ...prev,
          subjects: prev.subjects.filter((s) => s.id !== subject.id),
          assignments: prev.assignments.filter((a) => a.subjectId !== subject.id),
          tasks: prev.tasks.map((t) =>
            t.subjectId === subject.id ? { ...t, subjectId: '' } : t
          ),
        }));
        addToast('success', 'Subject deleted', `${subject.code} was removed.`);
      },
    });
  };

  // Assignment CRUD handlers
  const handleAddAssignment = (
    input: Omit<Assignment, 'id' | 'status' | 'completedAt' | 'createdAt'>
  ) => {
    const newAssignment: Assignment = {
      ...input,
      id: generateId('asg'),
      status: 'pending',
      completedAt: null,
      createdAt: new Date().toISOString(),
    };
    setAppData((prev) => ({
      ...prev,
      assignments: [newAssignment, ...prev.assignments],
    }));
    addToast('success', 'Assignment created', newAssignment.title);
  };

  const handleUpdateAssignment = (
    id: string,
    updates: Omit<Assignment, 'id' | 'status' | 'completedAt' | 'createdAt'>
  ) => {
    setAppData((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      ),
    }));
    addToast('success', 'Assignment updated', updates.title);
  };

  const handleToggleAssignmentStatus = (id: string) => {
    const target = appData.assignments.find((a) => a.id === id);
    if (!target) return;
    const nextStatus = target.status === 'completed' ? 'pending' : 'completed';

    setAppData((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id
          ? {
              ...a,
              status: nextStatus,
              completedAt: nextStatus === 'completed' ? new Date().toISOString() : null,
            }
          : a
      ),
    }));

    addToast(
      'success',
      nextStatus === 'completed' ? 'Assignment completed' : 'Assignment reopened',
      target.title
    );
  };

  const handleRequestDeleteAssignment = (assignment: Assignment) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete assignment?',
      message: `Are you sure you want to delete "${assignment.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete Assignment',
      variant: 'danger',
      onConfirm: () => {
        setAppData((prev) => ({
          ...prev,
          assignments: prev.assignments.filter((a) => a.id !== assignment.id),
        }));
        addToast('success', 'Assignment deleted', assignment.title);
      },
    });
  };

  // Study Session / Task CRUD handlers
  const handleAddTask = (
    input: Omit<StudyTask, 'id' | 'completed' | 'completedAt' | 'createdAt'>
  ) => {
    const newTask: StudyTask = {
      ...input,
      id: generateId('tsk'),
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    };
    setAppData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    addToast('success', 'Study session added', newTask.title);
  };

  const handleUpdateTask = (
    id: string,
    updates: Omit<StudyTask, 'id' | 'completed' | 'completedAt' | 'createdAt'>
  ) => {
    setAppData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
    addToast('success', 'Study session updated', updates.title);
  };

  const handleToggleTask = (id: string) => {
    const target = appData.tasks.find((t) => t.id === id);
    if (!target) return;
    const nextCompleted = !target.completed;

    setAppData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : null,
            }
          : t
      ),
    }));
  };

  const handleRequestDeleteTask = (task: StudyTask) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete study session?',
      message: `Remove "${task.title}" from your study planner?`,
      confirmLabel: 'Delete Session',
      variant: 'danger',
      onConfirm: () => {
        setAppData((prev) => ({
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== task.id),
        }));
        addToast('success', 'Study session removed', task.title);
      },
    });
  };

  // Profile & Data Management handlers
  const handleSaveProfile = (profile: StudentProfile) => {
    setAppData((prev) => ({ ...prev, profile }));
    addToast('success', 'Profile saved', 'Your student details have been updated.');
  };

  const handleExportData = () => {
    exportDataAsJson(appData);
    addToast('success', 'Backup exported', 'Downloaded StudyMate JSON backup.');
  };

  const handleRequestResetSample = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Restore sample CSE data?',
      message:
        'This replaces your current subjects, assignments, and study sessions with the default B.Tech CSE sample dataset.',
      confirmLabel: 'Restore Sample Data',
      variant: 'primary',
      onConfirm: () => {
        const sample = getInitialSampleData();
        setAppData((prev) => ({
          ...sample,
          theme: prev.theme,
          profile: prev.profile,
        }));
        addToast('success', 'Sample data restored', 'Loaded default CSE subjects and assignments.');
      },
    });
  };

  const handleRequestClearAll = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Clear all academic data?',
      message:
        'This will permanently remove all subjects, assignments, and study sessions from Local Storage. Your profile and theme preference will be preserved.',
      confirmLabel: 'Clear All Data',
      variant: 'danger',
      onConfirm: () => {
        setAppData((prev) => createEmptyData(prev.profile, prev.theme));
        addToast('info', 'Academic records cleared', 'You can start fresh anytime.');
      },
    });
  };

  // Contextual Quick-Add triggers
  const openNewAssignmentView = () => {
    setActiveTab('assignments');
    setAutoOpenAssignmentAdd(true);
  };

  const openNewSubjectView = () => {
    setActiveTab('subjects');
    setAutoOpenSubjectAdd(true);
  };

  const openNewTaskView = () => {
    setActiveTab('tasks');
    setAutoOpenTaskAdd(true);
  };

  const handleTopBarQuickAdd = () => {
    if (activeTab === 'subjects') {
      openNewSubjectView();
    } else if (activeTab === 'tasks') {
      openNewTaskView();
    } else {
      openNewAssignmentView();
    }
  };

  const pendingAssignmentsCount = appData.assignments.filter(
    (a) => a.status === 'pending'
  ).length;
  const pendingTasksCount = appData.tasks.filter((t) => !t.completed).length;

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#F0F9FF] via-white to-[#BAE6FD]/35 dark:from-slate-950 dark:via-slate-950 dark:to-sky-950/20 text-[#0F172A] dark:text-slate-100 transition-colors">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        profile={appData.profile}
        pendingAssignmentsCount={pendingAssignmentsCount}
        pendingTasksCount={pendingTasksCount}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeTab={activeTab}
          theme={appData.theme}
          isLoading={isTopBarLoading}
          onToggleTheme={handleToggleTheme}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onQuickAdd={handleTopBarQuickAdd}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={appData.profile}
              subjects={appData.subjects}
              assignments={appData.assignments}
              tasks={appData.tasks}
              onNavigate={handleSelectTab}
              onToggleAssignmentStatus={handleToggleAssignmentStatus}
              onToggleTaskStatus={handleToggleTask}
              onOpenNewSubject={openNewSubjectView}
              onOpenNewAssignment={openNewAssignmentView}
              onOpenNewTask={openNewTaskView}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              subjects={appData.subjects}
              assignments={appData.assignments}
              tasks={appData.tasks}
              autoOpenAdd={autoOpenSubjectAdd}
              onAutoOpenHandled={() => setAutoOpenSubjectAdd(false)}
              onAddSubject={handleAddSubject}
              onUpdateSubject={handleUpdateSubject}
              onDeleteSubject={handleRequestDeleteSubject}
            />
          )}

          {activeTab === 'assignments' && (
            <AssignmentsView
              subjects={appData.subjects}
              assignments={appData.assignments}
              autoOpenAdd={autoOpenAssignmentAdd}
              onAutoOpenHandled={() => setAutoOpenAssignmentAdd(false)}
              onAddAssignment={handleAddAssignment}
              onUpdateAssignment={handleUpdateAssignment}
              onToggleStatus={handleToggleAssignmentStatus}
              onDeleteAssignment={handleRequestDeleteAssignment}
              onNavigate={handleSelectTab}
            />
          )}

          {activeTab === 'tasks' && (
            <StudyTasksView
              subjects={appData.subjects}
              tasks={appData.tasks}
              autoOpenAdd={autoOpenTaskAdd}
              onAutoOpenHandled={() => setAutoOpenTaskAdd(false)}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleRequestDeleteTask}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              subjects={appData.subjects}
              assignments={appData.assignments}
              tasks={appData.tasks}
              onNavigate={handleSelectTab}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={appData.profile}
              theme={appData.theme}
              counts={{
                subjects: appData.subjects.length,
                assignments: appData.assignments.length,
                tasks: appData.tasks.length,
              }}
              onSaveProfile={handleSaveProfile}
              onSetTheme={handleSetTheme}
              onExportData={handleExportData}
              onRequestResetSample={handleRequestResetSample}
              onRequestClearAll={handleRequestClearAll}
            />
          )}
        </main>
      </div>

      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        variant={confirmDialog.variant}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
