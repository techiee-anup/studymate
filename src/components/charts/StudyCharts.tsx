import React, { useState } from 'react';
import { SubjectProgressStat } from '../../types/study';

interface AssignmentStatusDonutProps {
  completed: number;
  onTrackPending: number;
  overdue: number;
}

export const AssignmentStatusDonutChart: React.FC<AssignmentStatusDonutProps> = ({
  completed,
  onTrackPending,
  overdue,
}) => {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const total = completed + onTrackPending + overdue;

  const segments = [
    {
      key: 'completed',
      label: 'Completed',
      value: completed,
      color: '#0284C7',
    },
    {
      key: 'pending',
      label: 'Pending (On Track)',
      value: onTrackPending,
      color: '#38BDF8',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      value: overdue,
      color: '#DC2626',
    },
  ];

  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const activeSegment = segments.find((s) => s.key === hoveredSegment);
  const centerValue = activeSegment
    ? activeSegment.value
    : total > 0
      ? `${Math.round((completed / total) * 100)}%`
      : '0%';
  const centerLabel = activeSegment ? activeSegment.label : 'Completion';

  let accumulatedPercent = 0;

  return (
    <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-6">
      <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="w-full h-full -rotate-90"
          role="img"
          aria-label="Assignment completion donut chart"
        >
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="16"
            className="text-sky-100 dark:text-slate-800"
          />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value === 0) return null;
              const fraction = seg.value / total;
              const strokeDasharray = `${fraction * circumference} ${circumference}`;
              const strokeDashoffset = -accumulatedPercent * circumference;
              accumulatedPercent += fraction;
              const isHovered = hoveredSegment === seg.key;

              return (
                <circle
                  key={seg.key}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? '20' : '16'}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="butt"
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={() => setHoveredSegment(seg.key)}
                  onMouseLeave={() => setHoveredSegment(null)}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <span className="text-2xl font-display font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
            {centerValue}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[100px]">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div
              key={seg.key}
              onMouseEnter={() => setHoveredSegment(seg.key)}
              onMouseLeave={() => setHoveredSegment(null)}
              className={`flex items-center justify-between py-2 px-3 rounded-xl transition-colors cursor-default ${
                hoveredSegment === seg.key
                  ? 'bg-sky-50 dark:bg-slate-800/70'
                  : 'hover:bg-sky-50/60 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
                  {seg.label}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm tabular-nums">
                <span className="font-semibold text-[#0F172A] dark:text-slate-100">
                  {seg.value}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 w-10 text-right font-mono">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface SubjectProgressBarChartProps {
  stats: SubjectProgressStat[];
}

export const SubjectProgressBarChart: React.FC<SubjectProgressBarChartProps> = ({ stats }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (stats.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
        Add subjects and assignments to visualize subject-wise completion.
      </div>
    );
  }

  const maxAssignments = Math.max(1, ...stats.map((s) => s.totalAssignments));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-5 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#0284C7] inline-block" aria-hidden="true" />
          Completed
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#BAE6FD] dark:bg-slate-700 inline-block" aria-hidden="true" />
          Pending
        </span>
      </div>

      <div className="space-y-3.5">
        {stats.map((item) => {
          const totalWidthPct =
            item.totalAssignments > 0 ? (item.totalAssignments / maxAssignments) * 100 : 0;
          const completedPctOfBar =
            item.totalAssignments > 0
              ? (item.completedAssignments / item.totalAssignments) * 100
              : 0;
          const isHovered = hoveredId === item.subject.id;

          return (
            <div
              key={item.subject.id}
              onMouseEnter={() => setHoveredId(item.subject.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group"
            >
              <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: item.subject.color }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0">
                    {item.subject.code}
                  </span>
                  <span className="font-medium text-[#0F172A] dark:text-slate-200 truncate">
                    {item.subject.name}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                  {item.completedAssignments}/{item.totalAssignments} ({item.completionRate}%)
                </span>
              </div>

              <div className="h-3 w-full bg-[#F0F9FF] dark:bg-slate-800/80 rounded-md overflow-hidden border border-sky-100 dark:border-slate-800">
                {item.totalAssignments > 0 && (
                  <div
                    className={`h-full flex rounded-sm overflow-hidden transition-opacity duration-150 ${
                      isHovered ? 'opacity-100' : 'opacity-90'
                    }`}
                    style={{ width: `${Math.max(totalWidthPct, 6)}%` }}
                  >
                    <div
                      className="h-full bg-gradient-to-r from-[#38BDF8] to-[#0284C7] transition-all duration-300"
                      style={{ width: `${completedPctOfBar}%` }}
                    />
                    <div
                      className="h-full bg-[#BAE6FD] dark:bg-slate-600 transition-all duration-300"
                      style={{ width: `${100 - completedPctOfBar}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface StudyMinutesBarChartProps {
  stats: SubjectProgressStat[];
  unassignedMinutes: number;
}

export const StudyMinutesBarChart: React.FC<StudyMinutesBarChartProps> = ({
  stats,
  unassignedMinutes,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const bars = [
    ...stats.map((s) => ({
      label: s.subject.code,
      fullName: s.subject.name,
      minutes: s.studyMinutesCompleted,
      color: s.subject.color,
    })),
  ];

  if (unassignedMinutes > 0) {
    bars.push({
      label: 'GEN',
      fullName: 'General Study',
      minutes: unassignedMinutes,
      color: '#38BDF8',
    });
  }

  const maxMinutes = Math.max(60, ...bars.map((b) => b.minutes));
  const chartHeight = 160;

  if (bars.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
        Complete study sessions to chart subject-wise study time.
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="relative pt-4">
        <svg
          viewBox={`0 0 ${Math.max(bars.length * 76, 320)} ${chartHeight + 36}`}
          className="w-full h-52 overflow-visible"
          role="img"
          aria-label="Completed study minutes per subject bar chart"
        >
          <defs>
            <linearGradient id="skyBarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((step) => {
            const y = chartHeight - step * chartHeight;
            return (
              <line
                key={step}
                x1="0"
                y1={y}
                x2={Math.max(bars.length * 76, 320)}
                y2={y}
                stroke="currentColor"
                strokeDasharray="3 3"
                className="text-sky-100 dark:text-slate-800"
              />
            );
          })}

          {bars.map((bar, index) => {
            const colWidth = Math.max(bars.length * 76, 320) / bars.length;
            const barWidth = Math.min(38, colWidth * 0.55);
            const x = index * colWidth + (colWidth - barWidth) / 2;
            const barHeight = Math.max(
              bar.minutes > 0 ? 10 : 3,
              (bar.minutes / maxMinutes) * (chartHeight - 16)
            );
            const y = chartHeight - barHeight;
            const isHovered = hoveredIdx === index;

            return (
              <g
                key={`${bar.label}-${index}`}
                onMouseEnter={() => setHoveredIdx(index)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="6"
                  fill={bar.minutes > 0 ? 'url(#skyBarGrad)' : 'currentColor'}
                  className={
                    bar.minutes > 0
                      ? isHovered
                        ? 'opacity-100'
                        : 'opacity-85 transition-opacity'
                      : 'text-sky-100 dark:text-slate-800'
                  }
                />
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  className="fill-[#0F172A] dark:fill-slate-300 text-[11px] font-mono tabular-nums font-medium"
                >
                  {bar.minutes}m
                </text>
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
                >
                  {bar.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {hoveredIdx !== null && bars[hoveredIdx] && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 text-center tabular-nums">
          {bars[hoveredIdx].fullName}:{' '}
          <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">
            {bars[hoveredIdx].minutes} minutes
          </span>{' '}
          completed
        </p>
      )}
    </div>
  );
};
