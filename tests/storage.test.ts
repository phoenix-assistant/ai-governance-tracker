import { Storage } from '../src/storage';
import { evaluateEvent } from '../src/alerts';
import { GovernanceEvent } from '../src/models';
import { unlinkSync } from 'fs';
import path from 'path';

const TEST_DB = path.join(__dirname, 'test.db');

let storage: Storage;

beforeEach(() => { storage = new Storage(TEST_DB); });
afterEach(() => { storage.close(); try { unlinkSync(TEST_DB); } catch {} });

test('add and retrieve labs', () => {
  const lab = storage.addLab({ name: 'TestLab', hq_location: 'SF', founded_year: 2023, compute_capacity_pflops: 100 });
  expect(lab.id).toBeDefined();
  const labs = storage.getLabs();
  expect(labs).toHaveLength(1);
  expect(labs[0].name).toBe('TestLab');
});

test('add and retrieve safety teams', () => {
  const lab = storage.addLab({ name: 'Lab1', hq_location: 'NY', founded_year: 2020, compute_capacity_pflops: 50 });
  const team = storage.addSafetyTeam({ lab_id: lab.id!, name: 'Alignment', headcount: 10, budget_usd: 1000000, focus_area: 'alignment' });
  expect(team.id).toBeDefined();
  expect(storage.getSafetyTeams(lab.id!)).toHaveLength(1);
});

test('add and retrieve researchers', () => {
  const lab = storage.addLab({ name: 'Lab2', hq_location: 'London', founded_year: 2021, compute_capacity_pflops: 200 });
  const r = storage.addResearcher({ name: 'Alice', role: 'Lead', lab_id: lab.id!, safety_team_id: null, expertise: 'interpretability' });
  expect(r.id).toBeDefined();
  expect(storage.getResearchers(lab.id!)).toHaveLength(1);
});

test('add events and filter', () => {
  storage.addEvent({ event_type: 'policy', severity: 'high', title: 'New policy', description: 'Test', lab_id: null, researcher_id: null, event_date: '2026-01-01' });
  storage.addEvent({ event_type: 'incident', severity: 'low', title: 'Minor', description: '', lab_id: null, researcher_id: null, event_date: '2026-02-01' });
  expect(storage.getEvents()).toHaveLength(2);
  expect(storage.getEvents({ event_type: 'policy' })).toHaveLength(1);
  expect(storage.getEvents({ severity: 'high' })).toHaveLength(1);
  expect(storage.getEvents({ from_date: '2026-01-15' })).toHaveLength(1);
});

test('alerts are created for high severity events', () => {
  const event = storage.addEvent({ event_type: 'incident', severity: 'critical', title: 'Major incident', description: 'Bad', lab_id: null, researcher_id: null, event_date: '2026-03-01' });
  evaluateEvent(storage, event);
  const alerts = storage.getAlerts(true);
  expect(alerts.length).toBeGreaterThanOrEqual(1);
  expect(alerts[0].message).toContain('CRITICAL');
});

test('acknowledge alert', () => {
  const event = storage.addEvent({ event_type: 'incident', severity: 'high', title: 'Test', description: '', lab_id: null, researcher_id: null, event_date: '2026-04-01' });
  evaluateEvent(storage, event);
  const alerts = storage.getAlerts(true);
  expect(alerts).toHaveLength(1);
  storage.acknowledgeAlert(alerts[0].id!);
  expect(storage.getAlerts(true)).toHaveLength(0);
});

test('stats returns correct counts', () => {
  storage.addLab({ name: 'L1', hq_location: 'X', founded_year: 2020, compute_capacity_pflops: 0 });
  storage.addEvent({ event_type: 'other', severity: 'low', title: 'E1', description: '', lab_id: null, researcher_id: null, event_date: '2026-01-01' });
  const stats = storage.getStats();
  expect(stats.labs).toBe(1);
  expect(stats.events).toBe(1);
});
