// Constants for AI Governance Tracker

export const TRACKED_ORGANIZATIONS = [
  'openai',
  'anthropic',
  'google-deepmind',
  'meta-ai',
  'microsoft-ai',
  'xai',
  'mistral',
  'cohere',
  'amazon-ai',
  'inflection',
] as const;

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

export const EVENT_TYPE_COLORS: Record<string, string> = {
  hire: '#22c55e',
  departure: '#ef4444',
  promotion: '#3b82f6',
  team_change: '#f59e0b',
  funding: '#8b5cf6',
  acquisition: '#6366f1',
  incident: '#dc2626',
  policy_change: '#0ea5e9',
  announcement: '#64748b',
  publication: '#14b8a6',
  other: '#94a3b8',
};

export const SIGNIFICANCE_LABELS: Record<number, string> = {
  1: 'Minor',
  2: 'Minor',
  3: 'Moderate',
  4: 'Moderate',
  5: 'Significant',
  6: 'Significant',
  7: 'Major',
  8: 'Major',
  9: 'Critical',
  10: 'Critical',
};

export const DEPARTMENT_LABELS: Record<string, string> = {
  safety: 'Safety',
  alignment: 'Alignment',
  capabilities: 'Capabilities',
  policy: 'Policy',
  engineering: 'Engineering',
  research: 'Research',
  leadership: 'Leadership',
  operations: 'Operations',
  other: 'Other',
};

export const ORG_TYPE_LABELS: Record<string, string> = {
  frontier_lab: 'Frontier Lab',
  safety_org: 'Safety Organization',
  research_lab: 'Research Lab',
  government: 'Government',
  investor: 'Investor',
  other: 'Other',
};

export const FUNDING_STAGE_LABELS: Record<string, string> = {
  seed: 'Seed',
  series_a: 'Series A',
  series_b: 'Series B',
  series_c: 'Series C',
  series_d_plus: 'Series D+',
  public: 'Public',
  non_profit: 'Non-Profit',
  government: 'Government',
};

export const API_VERSION = 'v1';
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
