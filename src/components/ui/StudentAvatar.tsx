import React, { useEffect, useState } from 'react';

interface StudentAvatarProps {
  name: string;
  avatarUrl: string;
  sizeClass?: string;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  name,
  avatarUrl,
  sizeClass = 'w-10 h-10',
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'SM';

  if (!avatarUrl || imgError) {
    return (
      <div
        className={`${sizeClass} rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#0284C7] text-white font-display font-semibold flex items-center justify-center shrink-0 select-none text-sm`}
        aria-label={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={`${name} profile avatar`}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${sizeClass} rounded-xl object-cover shrink-0 border border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800`}
    />
  );
};
