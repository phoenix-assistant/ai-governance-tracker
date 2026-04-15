import Database from 'better-sqlite3';
import path from 'path';
import { Lab, SafetyTeam, Researcher, GovernanceEvent, Alert, EventFilter } from './models';

export class Storage {
  db: Database.Database;

  constructor(dbPath?: string) {
    this.db = new Database(dbPath || path.join(process.cwd(), 'ai-governance.db'));
    this.init();
  }

  private init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS labs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        hq_location TEXT NOT NULL,
        founded_year INTEGER NOT NULL,
        compute_capacity_pflops REAL NOT NULL DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS safety_teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lab_id INTEGER NOT NULL REFERENCES labs(id),
        name TEXT NOT NULL,
        headcount INTEGER NOT NULL DEFAULT 0,
        budget_usd REAL NOT NULL DEFAULT 0,
        focus_area TEXT NOT NULL DEFAULT '',
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS researchers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT '',
        lab_id INTEGER REFERENCES labs(id),
        safety_team_id INTEGER REFERENCES safety_teams(id),
        expertise TEXT NOT NULL DEFAULT '',
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        severity TEXT NOT NULL DEFAULT 'low',
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        lab_id INTEGER REFERENCES labs(id),
        researcher_id INTEGER REFERENCES researchers(id),
        event_date TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id INTEGER NOT NULL REFERENCES events(id),
        alert_type TEXT NOT NULL,
        message TEXT NOT NULL,
        acknowledged INTEGER NOT NULL DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);
  }

  addLab(lab: Omit<Lab, 'id' | 'created_at'>): Lab {
    const stmt = this.db.prepare('INSERT INTO labs (name, hq_location, founded_year, compute_capacity_pflops) VALUES (?, ?, ?, ?)');
    const result = stmt.run(lab.name, lab.hq_location, lab.founded_year, lab.compute_capacity_pflops);
    return { ...lab, id: result.lastInsertRowid as number };
  }

  getLabs(): Lab[] {
    return this.db.prepare('SELECT * FROM labs ORDER BY name').all() as Lab[];
  }

  addSafetyTeam(team: Omit<SafetyTeam, 'id' | 'created_at'>): SafetyTeam {
    const stmt = this.db.prepare('INSERT INTO safety_teams (lab_id, name, headcount, budget_usd, focus_area) VALUES (?, ?, ?, ?, ?)');
    const result = stmt.run(team.lab_id, team.name, team.headcount, team.budget_usd, team.focus_area);
    return { ...team, id: result.lastInsertRowid as number };
  }

  getSafetyTeams(labId?: number): SafetyTeam[] {
    if (labId) return this.db.prepare('SELECT * FROM safety_teams WHERE lab_id = ?').all(labId) as SafetyTeam[];
    return this.db.prepare('SELECT * FROM safety_teams ORDER BY name').all() as SafetyTeam[];
  }

  addResearcher(r: Omit<Researcher, 'id' | 'created_at'>): Researcher {
    const stmt = this.db.prepare('INSERT INTO researchers (name, role, lab_id, safety_team_id, expertise) VALUES (?, ?, ?, ?, ?)');
    const result = stmt.run(r.name, r.role, r.lab_id, r.safety_team_id, r.expertise);
    return { ...r, id: result.lastInsertRowid as number };
  }

  getResearchers(labId?: number): Researcher[] {
    if (labId) return this.db.prepare('SELECT * FROM researchers WHERE lab_id = ?').all(labId) as Researcher[];
    return this.db.prepare('SELECT * FROM researchers ORDER BY name').all() as Researcher[];
  }

  addEvent(e: Omit<GovernanceEvent, 'id' | 'created_at'>): GovernanceEvent {
    const stmt = this.db.prepare('INSERT INTO events (event_type, severity, title, description, lab_id, researcher_id, event_date) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const result = stmt.run(e.event_type, e.severity, e.title, e.description, e.lab_id, e.researcher_id, e.event_date);
    return { ...e, id: result.lastInsertRowid as number };
  }

  getEvents(filter?: EventFilter): GovernanceEvent[] {
    let sql = 'SELECT * FROM events WHERE 1=1';
    const params: any[] = [];
    if (filter?.event_type) { sql += ' AND event_type = ?'; params.push(filter.event_type); }
    if (filter?.severity) { sql += ' AND severity = ?'; params.push(filter.severity); }
    if (filter?.lab_id) { sql += ' AND lab_id = ?'; params.push(filter.lab_id); }
    if (filter?.from_date) { sql += ' AND event_date >= ?'; params.push(filter.from_date); }
    if (filter?.to_date) { sql += ' AND event_date <= ?'; params.push(filter.to_date); }
    sql += ' ORDER BY event_date DESC';
    return this.db.prepare(sql).all(...params) as GovernanceEvent[];
  }

  addAlert(a: Omit<Alert, 'id' | 'created_at'>): Alert {
    const stmt = this.db.prepare('INSERT INTO alerts (event_id, alert_type, message, acknowledged) VALUES (?, ?, ?, ?)');
    const result = stmt.run(a.event_id, a.alert_type, a.message, a.acknowledged ? 1 : 0);
    return { ...a, id: result.lastInsertRowid as number };
  }

  getAlerts(unacknowledgedOnly = false): Alert[] {
    const sql = unacknowledgedOnly
      ? 'SELECT * FROM alerts WHERE acknowledged = 0 ORDER BY created_at DESC'
      : 'SELECT * FROM alerts ORDER BY created_at DESC';
    return this.db.prepare(sql).all() as Alert[];
  }

  acknowledgeAlert(id: number): void {
    this.db.prepare('UPDATE alerts SET acknowledged = 1 WHERE id = ?').run(id);
  }

  getStats() {
    const labs = (this.db.prepare('SELECT COUNT(*) as c FROM labs').get() as any).c;
    const teams = (this.db.prepare('SELECT COUNT(*) as c FROM safety_teams').get() as any).c;
    const researchers = (this.db.prepare('SELECT COUNT(*) as c FROM researchers').get() as any).c;
    const events = (this.db.prepare('SELECT COUNT(*) as c FROM events').get() as any).c;
    const pendingAlerts = (this.db.prepare('SELECT COUNT(*) as c FROM alerts WHERE acknowledged = 0').get() as any).c;
    return { labs, teams, researchers, events, pendingAlerts };
  }

  close() { this.db.close(); }
}
