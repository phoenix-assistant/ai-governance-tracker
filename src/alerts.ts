import { GovernanceEvent } from './models';
import { Storage } from './storage';

const SEVERITY_THRESHOLDS: Record<string, boolean> = {
  high: true,
  critical: true,
};

const ALERT_TYPES: Record<string, string[]> = {
  researcher_move: ['critical', 'high'],
  team_change: ['critical', 'high', 'medium'],
  compute_update: ['critical', 'high'],
  incident: ['critical', 'high', 'medium', 'low'],
  policy: ['critical', 'high'],
};

export function evaluateEvent(storage: Storage, event: GovernanceEvent): void {
  const types = ALERT_TYPES[event.event_type] || [];
  if (!types.includes(event.severity)) return;

  const message = buildAlertMessage(event);
  storage.addAlert({
    event_id: event.id!,
    alert_type: `${event.event_type}_${event.severity}`,
    message,
    acknowledged: false,
  });
}

function buildAlertMessage(event: GovernanceEvent): string {
  const prefix = event.severity === 'critical' ? '🚨 CRITICAL' : event.severity === 'high' ? '⚠️ HIGH' : 'ℹ️';
  return `${prefix}: ${event.title} — ${event.description || 'No details'}`;
}

export function getUnacknowledgedAlerts(storage: Storage) {
  return storage.getAlerts(true);
}
