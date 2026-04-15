#!/usr/bin/env node
import { Command } from 'commander';
import { readFileSync } from 'fs';
import { parse } from 'csv-parse/sync';
import { Storage } from './storage';
import { startDashboard } from './dashboard';
import { evaluateEvent } from './alerts';
import { GovernanceEvent } from './models';

const program = new Command();
program.name('ai-gov').description('AI Governance Tracker CLI').version('1.0.0');

function getStorage() { return new Storage(); }

program.command('add-event')
  .description('Add a governance event')
  .requiredOption('-t, --title <title>', 'Event title')
  .requiredOption('--type <type>', 'Event type (researcher_move|team_change|compute_update|policy|incident|other)')
  .option('-s, --severity <severity>', 'Severity (low|medium|high|critical)', 'low')
  .option('-d, --description <desc>', 'Event description', '')
  .option('--date <date>', 'Event date (YYYY-MM-DD)', new Date().toISOString().slice(0, 10))
  .option('--lab-id <id>', 'Lab ID')
  .option('--researcher-id <id>', 'Researcher ID')
  .action((opts) => {
    const storage = getStorage();
    const event = storage.addEvent({
      event_type: opts.type as GovernanceEvent['event_type'],
      severity: opts.severity as GovernanceEvent['severity'],
      title: opts.title,
      description: opts.description,
      lab_id: opts.labId ? parseInt(opts.labId) : null,
      researcher_id: opts.researcherId ? parseInt(opts.researcherId) : null,
      event_date: opts.date,
    });
    evaluateEvent(storage, event);
    console.log(`✅ Event #${event.id} added: ${event.title}`);
    storage.close();
  });

program.command('add-lab')
  .description('Add an AI lab')
  .requiredOption('-n, --name <name>', 'Lab name')
  .option('-l, --location <loc>', 'HQ location', 'Unknown')
  .option('-y, --year <year>', 'Founded year', '2020')
  .option('-c, --compute <pflops>', 'Compute capacity in PFLOPS', '0')
  .action((opts) => {
    const storage = getStorage();
    const lab = storage.addLab({ name: opts.name, hq_location: opts.location, founded_year: parseInt(opts.year), compute_capacity_pflops: parseFloat(opts.compute) });
    console.log(`✅ Lab #${lab.id} added: ${lab.name}`);
    storage.close();
  });

program.command('add-researcher')
  .description('Add a researcher')
  .requiredOption('-n, --name <name>', 'Researcher name')
  .option('-r, --role <role>', 'Role', '')
  .option('--lab-id <id>', 'Lab ID')
  .option('--team-id <id>', 'Safety team ID')
  .option('-e, --expertise <exp>', 'Expertise', '')
  .action((opts) => {
    const storage = getStorage();
    const r = storage.addResearcher({ name: opts.name, role: opts.role, lab_id: opts.labId ? parseInt(opts.labId) : null, safety_team_id: opts.teamId ? parseInt(opts.teamId) : null, expertise: opts.expertise });
    console.log(`✅ Researcher #${r.id} added: ${r.name}`);
    storage.close();
  });

program.command('import')
  .description('Import data from JSON or CSV')
  .requiredOption('-f, --file <path>', 'File to import')
  .requiredOption('--entity <type>', 'Entity type (labs|researchers|events)')
  .action((opts) => {
    const storage = getStorage();
    const raw = readFileSync(opts.file, 'utf-8');
    let records: any[];
    if (opts.file.endsWith('.csv')) {
      records = parse(raw, { columns: true, skip_empty_lines: true });
    } else {
      records = JSON.parse(raw);
    }
    let count = 0;
    for (const rec of records) {
      try {
        if (opts.entity === 'labs') storage.addLab(rec);
        else if (opts.entity === 'researchers') storage.addResearcher(rec);
        else if (opts.entity === 'events') { const e = storage.addEvent(rec); evaluateEvent(storage, e); }
        count++;
      } catch (e: any) { console.error(`Skipped: ${e.message}`); }
    }
    console.log(`✅ Imported ${count}/${records.length} ${opts.entity}`);
    storage.close();
  });

program.command('dashboard')
  .description('Start the web dashboard')
  .option('-p, --port <port>', 'Port', '3377')
  .action((opts) => { startDashboard(parseInt(opts.port)); });

program.command('report')
  .description('Print a summary report')
  .action(() => {
    const storage = getStorage();
    const stats = storage.getStats();
    const alerts = storage.getAlerts(true);
    const recent = storage.getEvents().slice(0, 5);
    console.log('\n📊 AI Governance Tracker Report');
    console.log('═'.repeat(40));
    console.log(`Labs: ${stats.labs} | Safety Teams: ${stats.teams} | Researchers: ${stats.researchers}`);
    console.log(`Events: ${stats.events} | Pending Alerts: ${stats.pendingAlerts}`);
    if (alerts.length) {
      console.log('\n⚠️  Active Alerts:');
      alerts.forEach(a => console.log(`  • ${a.message}`));
    }
    if (recent.length) {
      console.log('\n📅 Recent Events:');
      recent.forEach(e => console.log(`  [${e.event_date}] [${e.severity}] ${e.title}`));
    }
    console.log('');
    storage.close();
  });

program.command('alerts')
  .description('List alerts')
  .option('--all', 'Include acknowledged')
  .action((opts) => {
    const storage = getStorage();
    const alerts = storage.getAlerts(!opts.all);
    if (!alerts.length) { console.log('No alerts.'); storage.close(); return; }
    alerts.forEach(a => console.log(`[${a.acknowledged ? '✅' : '⏳'}] #${a.id} ${a.message}`));
    storage.close();
  });

program.parse();
