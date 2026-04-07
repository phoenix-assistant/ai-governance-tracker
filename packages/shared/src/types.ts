// Core data types for AI Governance Tracker

export interface Organization {
  id: string;
  name: string;
  slug: string;
  type: OrganizationType;
  founded: string | null;
  hq_location: string | null;
  website: string | null;
  description: string | null;
  logo_url: string | null;
  
  // Funding
  total_funding_usd: number | null;
  latest_valuation_usd: number | null;
  funding_stage: FundingStage | null;
  
  // Headcount
  total_headcount: number | null;
  safety_headcount: number | null;
  capabilities_headcount: number | null;
  headcount_updated_at: string | null;
  
  // Compute (estimates)
  estimated_compute_flops: string | null;
  compute_source: string | null;
  
  // Metadata
  created_at: string;
  updated_at: string;
}

export type OrganizationType = 
  | 'frontier_lab'
  | 'safety_org'
  | 'research_lab'
  | 'government'
  | 'investor'
  | 'other';

export type FundingStage =
  | 'seed'
  | 'series_a'
  | 'series_b'
  | 'series_c'
  | 'series_d_plus'
  | 'public'
  | 'non_profit'
  | 'government';

export interface Person {
  id: string;
  name: string;
  slug: string;
  linkedin_url: string | null;
  twitter_handle: string | null;
  website_url: string | null;
  photo_url: string | null;
  bio: string | null;
  
  // Current position
  current_org_id: string | null;
  current_title: string | null;
  current_start_date: string | null;
  
  // Classification
  is_notable: boolean;
  tags: PersonTag[];
  
  // Metadata
  created_at: string;
  updated_at: string;
}

export type PersonTag =
  | 'alignment'
  | 'capabilities'
  | 'policy'
  | 'leadership'
  | 'founding_team'
  | 'researcher'
  | 'engineer'
  | 'executive';

export interface Employment {
  id: string;
  person_id: string;
  org_id: string;
  title: string;
  department: Department | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  source_url: string | null;
  created_at: string;
  updated_at: string;
}

export type Department =
  | 'safety'
  | 'alignment'
  | 'capabilities'
  | 'policy'
  | 'engineering'
  | 'research'
  | 'leadership'
  | 'operations'
  | 'other';

export interface Event {
  id: string;
  type: EventType;
  title: string;
  description: string | null;
  date: string;
  
  // Related entities
  org_ids: string[];
  person_ids: string[];
  
  // Source
  source_url: string | null;
  source_type: SourceType;
  
  // Classification
  significance: number; // 1-10
  categories: EventCategory[];
  
  // Metadata
  verified: boolean;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
}

export type EventType =
  | 'hire'
  | 'departure'
  | 'promotion'
  | 'team_change'
  | 'funding'
  | 'acquisition'
  | 'incident'
  | 'policy_change'
  | 'announcement'
  | 'publication'
  | 'other';

export type SourceType =
  | 'linkedin'
  | 'twitter'
  | 'press_release'
  | 'news_article'
  | 'sec_filing'
  | 'blog_post'
  | 'academic_paper'
  | 'manual'
  | 'community_tip';

export type EventCategory =
  | 'safety'
  | 'governance'
  | 'personnel'
  | 'funding'
  | 'product'
  | 'research'
  | 'policy'
  | 'controversy';

export interface FundingRound {
  id: string;
  org_id: string;
  round_type: string;
  amount_usd: number | null;
  valuation_usd: number | null;
  date: string;
  lead_investors: string[];
  all_investors: string[];
  source_url: string | null;
  created_at: string;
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
  created_at: string;
}

export interface Alert {
  id: string;
  event_id: string;
  type: AlertType;
  title: string;
  body: string;
  sent_at: string | null;
  created_at: string;
}

export type AlertType =
  | 'notable_departure'
  | 'notable_hire'
  | 'safety_team_change'
  | 'funding_round'
  | 'incident'
  | 'policy_change';

export interface AlertSubscription {
  id: string;
  email: string;
  webhook_url: string | null;
  org_ids: string[] | null; // null = all orgs
  event_types: EventType[] | null; // null = all types
  min_significance: number;
  created_at: string;
  updated_at: string;
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ApiError {
  error: string;
  message: string;
  details?: Record<string, unknown>;
}

// Dashboard metrics
export interface DashboardMetrics {
  total_organizations: number;
  total_people: number;
  total_events: number;
  events_last_30_days: number;
  notable_departures_last_90_days: number;
  total_safety_headcount: number;
  avg_safety_percentage: number;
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

export interface TimelineEvent {
  id: string;
  type: EventType;
  title: string;
  date: string;
  significance: number;
  orgs: { id: string; name: string; slug: string }[];
  people: { id: string; name: string; slug: string }[];
  categories: EventCategory[];
}
