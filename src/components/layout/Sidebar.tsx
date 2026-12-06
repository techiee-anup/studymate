import React from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { NavTab, StudentProfile } from '../../types/study';
import { StudentAvatar } from '../ui/StudentAvatar';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  profile: StudentProfile;
  pendingAssignmentsCount: number;
  pendingTasksCount: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'tasks', label: 'Study Planner', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  profile,
  pendingAssignmentsCount,
  pendingTasksCount,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const renderSidebarContent = (mobileMode: boolean) => {
    const collapsed = !mobileMode && isCollapsed;

    return (
      <div className="flex flex-col h-full bg-white/90 dark:bg-slate-900/95 backdrop-blur-md border-r border-sky-200/80 dark:border-slate-800 transition-colors">
        {/* Brand Header */}
        <div
          className={`h-16 px-4 flex items-center border-b border-sky-100 dark:border-slate-800 shrink-0 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            title="StudyMate Dashboard"
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#0284C7] rounded-xl active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#0284C7] text-white flex items-center justify-center shrink-0 shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            {!collapsed && (
              <span className="font-display font-bold text-lg tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap">
                StudyMate
              </span>
            )}
          </button>

          {mobileMode ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-2 text-slate-500 hover:text-[#0F172A] dark:hover:text-slate-200 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="p-1.5 text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] rounded-lg hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed on desktop */}
        {collapsed && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-full py-2 flex items-center justify-center text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Navigation */}
        <nav
          className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const count =
              item.id === 'assignments'
                ? pendingAssignmentsCount
                : item.id === 'tasks'
                  ? pendingTasksCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center ${
                  collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                } py-2.5 rounded-xl text-sm font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-50 to-[#BAE6FD]/40 dark:from-sky-950/70 dark:to-sky-900/30 text-[#0284C7] dark:text-[#38BDF8] border border-sky-200 dark:border-sky-800/60 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-sky-50/70 dark:hover:bg-slate-800/60 hover:text-[#0F172A] dark:hover:text-slate-100 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#0284C7] dark:text-[#38BDF8]'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && count !== null && count > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isActive
                        ? 'text-[#0284C7] dark:text-[#38BDF8] font-semibold'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Student Profile Footer */}
        <div className="p-3 border-t border-sky-100 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            title={collapsed ? `${profile.name} — Settings` : undefined}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center p-1' : 'gap-3 p-2'
            } rounded-xl hover:bg-sky-50/80 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer`}
          >
            <StudentAvatar
              name={profile.name}
              avatarUrl={profile.avatarUrl}
              sizeClass={collapsed ? 'w-9 h-9' : 'w-10 h-10'}
            />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100 truncate">
                  {profile.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {profile.rollNumber || profile.semester}
                </p>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width] duration-200 ease-out ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
