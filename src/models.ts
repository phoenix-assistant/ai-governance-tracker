export interface Lab {
  id?: number;
  name: string;
  hq_location: string;
  founded_year: number;
  compute_capacity_pflops: number;
  created_at?: string;
}

export interface SafetyTeam {
  id?: number;
  lab_id: number;
  name: string;
  headcount: number;
  budget_usd: number;
  focus_area: string;
  created_at?: string;
}

export interface Researcher {
  id?: number;
  name: string;
  role: string;
  lab_id: number | null;
  safety_team_id: number | null;
  expertise: string;
  created_at?: string;
}

export interface GovernanceEvent {
  id?: number;
  event_type: 'researcher_move' | 'team_change' | 'compute_update' | 'policy' | 'incident' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  lab_id: number | null;
  researcher_id: number | null;
  event_date: string;
  created_at?: string;
}

export interface Alert {
  id?: number;
  event_id: number;
  alert_type: string;
  message: string;
  acknowledged: boolean;
  created_at?: string;
}

export type EventFilter = {
  event_type?: string;
  severity?: string;
  lab_id?: number;
  from_date?: string;
  to_date?: string;
};
