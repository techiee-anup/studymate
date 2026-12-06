import React, { useId } from 'react';
import { AnimatedCounter } from './AnimatedCounter';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  accentColor?: string;
  vertical?: boolean;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  percentage,
  size = 88,
  strokeWidth = 8,
  label,
  sublabel,
  accentColor,
  vertical = false,
}) => {
  const gradientId = useId();
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const center = size / 2;
  const radius = center - strokeWidth / 2 - 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={
        vertical
          ? 'flex flex-col items-center text-center gap-2.5'
          : 'flex items-center gap-3.5'
      }
    >
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={label ? `${label}: ${clamped}%` : `${clamped}% progress`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={accentColor || '#38BDF8'} />
              <stop offset="100%" stopColor={accentColor || '#0284C7'} />
            </linearGradient>
          </defs>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-sky-100 dark:text-slate-800"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <AnimatedCounter
            value={clamped}
            suffix="%"
            className="text-sm font-display font-bold text-[#0F172A] dark:text-white"
          />
        </div>
      </div>

      {(label || sublabel) && (
        <div className="min-w-0">
          {label && (
            <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
              {label}
            </p>
          )}
          {sublabel && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {sublabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
