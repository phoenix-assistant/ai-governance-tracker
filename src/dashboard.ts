import express from 'express';
import { Storage } from './storage';
import { EventFilter } from './models';

export function createApp(storage: Storage): express.Application {
  const app = express();
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());

  const html = (title: string, body: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — AI Governance Tracker</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}body{font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0;padding:1rem}
a{color:#38bdf8;text-decoration:none}a:hover{text-decoration:underline}
h1{font-size:1.5rem;margin-bottom:1rem;color:#38bdf8}h2{font-size:1.2rem;margin:1rem 0 .5rem;color:#94a3b8}
.card{background:#1e293b;border-radius:8px;padding:1rem;margin-bottom:1rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem}
.stat{text-align:center}.stat .num{font-size:2rem;font-weight:700;color:#38bdf8}.stat .label{font-size:.85rem;color:#94a3b8}
table{width:100%;border-collapse:collapse;margin-top:.5rem}th,td{padding:.5rem;text-align:left;border-bottom:1px solid #334155}
th{color:#94a3b8;font-size:.85rem}
.badge{display:inline-block;padding:2px 8px;border-radius:4px;font-size:.75rem;font-weight:600}
.critical{background:#dc2626;color:#fff}.high{background:#f59e0b;color:#000}.medium{background:#3b82f6;color:#fff}.low{background:#64748b;color:#fff}
nav{margin-bottom:1rem}nav a{margin-right:1rem;font-weight:600}
form{margin-bottom:1rem}select,input{background:#334155;color:#e2e8f0;border:1px solid #475569;padding:.4rem;border-radius:4px;margin-right:.5rem}
button{background:#38bdf8;color:#0f172a;border:none;padding:.4rem 1rem;border-radius:4px;cursor:pointer;font-weight:600}
.alert-card{border-left:4px solid #f59e0b;padding:.75rem;margin-bottom:.5rem;background:#1e293b;border-radius:0 8px 8px 0}
.alert-card.critical{border-color:#dc2626}
</style></head><body>
<nav><a href="/">Dashboard</a><a href="/events">Events</a><a href="/labs">Labs</a><a href="/researchers">Researchers</a><a href="/alerts">Alerts</a></nav>
${body}</body></html>`;

  app.get('/', (_req, res) => {
    const stats = storage.getStats();
    const recentEvents = storage.getEvents().slice(0, 10);
    const alerts = storage.getAlerts(true).slice(0, 5);
    res.send(html('Dashboard', `
      <h1>AI Governance Tracker</h1>
      <div class="card grid">
        <div class="stat"><div class="num">${stats.labs}</div><div class="label">Labs</div></div>
        <div class="stat"><div class="num">${stats.teams}</div><div class="label">Safety Teams</div></div>
        <div class="stat"><div class="num">${stats.researchers}</div><div class="label">Researchers</div></div>
        <div class="stat"><div class="num">${stats.events}</div><div class="label">Events</div></div>
        <div class="stat"><div class="num">${stats.pendingAlerts}</div><div class="label">Pending Alerts</div></div>
      </div>
      ${alerts.length ? `<h2>⚠️ Active Alerts</h2>${alerts.map(a => `<div class="alert-card ${a.alert_type.includes('critical') ? 'critical' : ''}">${a.message}</div>`).join('')}` : ''}
      <h2>Recent Events</h2>
      <div class="card"><table><tr><th>Date</th><th>Type</th><th>Severity</th><th>Title</th></tr>
      ${recentEvents.map(e => `<tr><td>${e.event_date}</td><td>${e.event_type}</td><td><span class="badge ${e.severity}">${e.severity}</span></td><td>${e.title}</td></tr>`).join('')}
      </table></div>
    `));
  });

  app.get('/events', (req, res) => {
    const filter: EventFilter = {};
    if (req.query.type) filter.event_type = req.query.type as string;
    if (req.query.severity) filter.severity = req.query.severity as string;
    if (req.query.from) filter.from_date = req.query.from as string;
    if (req.query.to) filter.to_date = req.query.to as string;
    const events = storage.getEvents(filter);
    res.send(html('Events', `
      <h1>Events Timeline</h1>
      <form method="get" action="/events">
        <select name="type"><option value="">All Types</option>${['researcher_move','team_change','compute_update','policy','incident','other'].map(t => `<option value="${t}" ${filter.event_type===t?'selected':''}>${t}</option>`).join('')}</select>
        <select name="severity"><option value="">All Severities</option>${['low','medium','high','critical'].map(s => `<option value="${s}" ${filter.severity===s?'selected':''}>${s}</option>`).join('')}</select>
        <input type="date" name="from" value="${filter.from_date||''}" placeholder="From">
        <input type="date" name="to" value="${filter.to_date||''}" placeholder="To">
        <button type="submit">Filter</button>
      </form>
      <div class="card"><table><tr><th>Date</th><th>Type</th><th>Severity</th><th>Title</th><th>Description</th></tr>
      ${events.map(e => `<tr><td>${e.event_date}</td><td>${e.event_type}</td><td><span class="badge ${e.severity}">${e.severity}</span></td><td>${e.title}</td><td>${e.description}</td></tr>`).join('')}
      </table></div>
    `));
  });

  app.get('/labs', (_req, res) => {
    const labs = storage.getLabs();
    res.send(html('Labs', `
      <h1>AI Labs</h1>
      <div class="card"><table><tr><th>Name</th><th>HQ</th><th>Founded</th><th>Compute (PFLOPS)</th></tr>
      ${labs.map(l => `<tr><td>${l.name}</td><td>${l.hq_location}</td><td>${l.founded_year}</td><td>${l.compute_capacity_pflops}</td></tr>`).join('')}
      </table></div>
    `));
  });

  app.get('/researchers', (_req, res) => {
    const researchers = storage.getResearchers();
    res.send(html('Researchers', `
      <h1>Researchers</h1>
      <div class="card"><table><tr><th>Name</th><th>Role</th><th>Expertise</th></tr>
      ${researchers.map(r => `<tr><td>${r.name}</td><td>${r.role}</td><td>${r.expertise}</td></tr>`).join('')}
      </table></div>
    `));
  });

  app.get('/alerts', (_req, res) => {
    const alerts = storage.getAlerts();
    res.send(html('Alerts', `
      <h1>Alerts</h1>
      <div class="card"><table><tr><th>Type</th><th>Message</th><th>Status</th></tr>
      ${alerts.map(a => `<tr><td>${a.alert_type}</td><td>${a.message}</td><td>${a.acknowledged ? '✅' : '⏳'}</td></tr>`).join('')}
      </table></div>
    `));
  });

  app.get('/api/events', (req, res) => {
    const filter: EventFilter = {};
    if (req.query.type) filter.event_type = req.query.type as string;
    if (req.query.severity) filter.severity = req.query.severity as string;
    res.json(storage.getEvents(filter));
  });

  app.get('/api/stats', (_req, res) => res.json(storage.getStats()));

  return app;
}

export function startDashboard(port = 3377, dbPath?: string) {
  const storage = new Storage(dbPath);
  const app = createApp(storage);
  app.listen(port, () => console.log(`AI Governance Tracker dashboard running at http://localhost:${port}`));
  return app;
}
