import {useState} from 'react';
import type {OnlineStatus} from '../types/applicant';

interface AvatarProps {
  src: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  status?: OnlineStatus;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-14 w-14 text-lg',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function Avatar({src, name, size = 'md', status}: AvatarProps) {
  const [hasError, setHasError] = useState(false);

  const statusColor =
    status === 'Online'
      ? 'bg-emerald-600'
      : status === 'Active 12m ago'
        ? 'bg-amber-500'
        : 'bg-slate-400';

  return (
    <div className="relative inline-flex shrink-0">
      {!hasError && src ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`${SIZE_CLASSES[size]} rounded-full object-cover border border-slate-200 bg-slate-100`}
        />
      ) : (
        <div
          aria-label={name}
          className={`${SIZE_CLASSES[size]} rounded-full border border-slate-200 bg-slate-100 text-slate-700 font-semibold flex items-center justify-center`}
        >
          {getInitials(name)}
        </div>
      )}
      {status && (
        <span
          title={`Presence: ${status}`}
          aria-label={`Presence: ${status}`}
          className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white ${statusColor}`}
        />
      )}
    </div>
  );
}
