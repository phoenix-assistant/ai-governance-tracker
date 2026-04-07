const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  type: string;
  founded: string | null;
  hq_location: string | null;
  website: string | null;
  description: string | null;
  logo_url: string | null;
  total_funding_usd: number | null;
  latest_valuation_usd: number | null;
  funding_stage: string | null;
  total_headcount: number | null;
  safety_headcount: number | null;
  capabilities_headcount: number | null;
  headcount_updated_at: string | null;
  estimated_compute_flops: string | null;
  compute_source: string | null;
  created_at: string;
  updated_at: string;
  funding_rounds?: FundingRound[];
  headcount_history?: HeadcountSnapshot[];
}

export interface FundingRound {
  id: string;
  org_id: string;
  round_type: string;
  amount_usd: number | null;
  valuation_usd: number | null;
  date: string;
  lead_investors: string[] | null;
  all_investors: string[] | null;
  source_url: string | null;
}

export interface HeadcountSnapshot {
  id: string;
  org_id: string;
  date: string;
  total: number | null;
  safety: number | null;
  alignment: number | null;
  capabilities: number | null;
  policy: number | null;
  source: string;
  notes: string | null;
}

export interface Person {
  id: string;
  name: string;
  slug: string;
  linkedin_url: string | null;
  twitter_handle: string | null;
  website_url: string | null;
  photo_url: string | null;
  bio: string | null;
  current_org_id: string | null;
  current_title: string | null;
  current_start_date: string | null;
  is_notable: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
  current_organization?: { id: string; name: string; slug: string } | null;
}

export interface TimelineEvent {
  id: string;
  type: string;
  title: string;
  date: string;
  significance: number;
  orgs: { id: string; name: string; slug: string }[];
  people: { id: string; name: string; slug: string }[];
  categories: string[];
}

export interface Event {
  id: string;
  type: string;
  title: string;
  description: string | null;
  date: string;
  source_url: string | null;
  source_type: string;
  significance: number;
  categories: string[];
  verified: boolean;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
  organizations: { id: string; name: string; slug: string }[];
  people: { id: string; name: string; slug: string }[];
}

export interface OrgSummaryCard {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  total_headcount: number | null;
  safety_headcount: number | null;
  safety_percentage: number | null;
  latest_valuation_usd: number | null;
  recent_events_count: number;
  headcount_trend: 'up' | 'down' | 'stable' | 'unknown';
}

export interface DashboardMetrics {
  total_organizations: number;
  total_people: number;
  total_events: number;
  events_last_30_days: number;
  notable_departures_last_90_days: number;
  total_safety_headcount: number;
  avg_safety_percentage: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `API error: ${res.status}`);
  }

  return res.json();
}

// Dashboard
export const getDashboardMetrics = () => 
  fetchApi<DashboardMetrics>('/dashboard/metrics');

// Organizations
export const getOrganizations = (page = 1, pageSize = 20) =>
  fetchApi<PaginatedResponse<OrgSummaryCard>>(`/organizations?page=${page}&page_size=${pageSize}`);

export const getOrganization = (slug: string) =>
  fetchApi<Organization>(`/organizations/${slug}`);

// People
export const getPeople = (page = 1, pageSize = 20, notableOnly = false) =>
  fetchApi<PaginatedResponse<Person>>(`/people?page=${page}&page_size=${pageSize}&notable_only=${notableOnly}`);

export const getPerson = (slug: string) =>
  fetchApi<Person>(`/people/${slug}`);

// Events
export const getEvents = (page = 1, pageSize = 20) =>
  fetchApi<PaginatedResponse<Event>>(`/events?page=${page}&page_size=${pageSize}`);

export const getTimeline = (limit = 50, minSignificance = 3) =>
  fetchApi<TimelineEvent[]>(`/events/timeline?limit=${limit}&min_significance=${minSignificance}`);

export const getEvent = (id: string) =>
  fetchApi<Event>(`/events/${id}`);
