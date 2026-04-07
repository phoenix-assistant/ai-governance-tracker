export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '—';
  
  if (value >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(0)}M`;
  }
  if (value >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return `$${value}`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value == null) return '—';
  return value.toLocaleString();
}

export function formatPercentage(value: number | null | undefined): string {
  if (value == null) return '—';
  return `${value.toFixed(1)}%`;
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeDate(date: string): string {
  const now = new Date();
  const eventDate = new Date(date);
  const diffDays = Math.floor((now.getTime() - eventDate.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

export const EVENT_TYPE_COLORS: Record<string, string> = {
  hire: 'bg-green-500/10 text-green-600 dark:text-green-400',
  departure: 'bg-red-500/10 text-red-600 dark:text-red-400',
  promotion: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  team_change: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  funding: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  acquisition: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  incident: 'bg-red-600/10 text-red-700 dark:text-red-500',
  policy_change: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  announcement: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
  publication: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  other: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
};

export const EVENT_TYPE_LABELS: Record<string, string> = {
  hire: 'Hire',
  departure: 'Departure',
  promotion: 'Promotion',
  team_change: 'Team Change',
  funding: 'Funding',
  acquisition: 'Acquisition',
  incident: 'Incident',
  policy_change: 'Policy Change',
  announcement: 'Announcement',
  publication: 'Publication',
  other: 'Other',
};

export const TAG_COLORS: Record<string, string> = {
  alignment: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  capabilities: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  policy: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  leadership: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  founding_team: 'bg-green-500/10 text-green-600 dark:text-green-400',
  researcher: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  engineer: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
  executive: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
};
