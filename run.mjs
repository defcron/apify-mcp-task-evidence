import { readFile, writeFile } from 'node:fs/promises';

const fixture = process.argv.includes('--fixture');
const inputPath = process.argv.find((arg, index) => index > 1 && !arg.startsWith('--'));
const outputPath = process.argv.find((arg, index) => index > 1 && arg.startsWith('--output='))?.slice(9) ?? 'report.md';

async function loadItems() {
  if (fixture) return JSON.parse(await readFile(new URL('./sample-items.json', import.meta.url), 'utf8'));
  if (!inputPath) throw new Error('Pass a JSON file exported from an Apify Actor dataset, or use --fixture.');
  return JSON.parse(await readFile(inputPath, 'utf8'));
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value && Array.isArray(value.items)) return value.items;
  throw new Error('Expected an array of records or an object with an items array.');
}

function clean(value) {
  return String(value ?? '').replace(/[\r\n|]+/g, ' ').trim();
}

function record(row, index) {
  const title = clean(row.title ?? row.name ?? row.issue_title) || `Record ${index + 1}`;
  const taskUrl = clean(row.url ?? row.html_url ?? row.issue_url);
  const payer = clean(row.payer ?? row.sponsor ?? row.organization);
  const amount = clean(row.reward ?? row.amount ?? row.bounty);
  const fundingUrl = clean(row.funding_url ?? row.reward_url ?? row.source_url);
  const status = clean(row.status ?? row.state) || 'unknown';
  const acceptance = clean(row.acceptance_criteria ?? row.criteria);
  const missing = [];
  if (!taskUrl) missing.push('task URL');
  if (!payer) missing.push('named payer');
  if (!amount) missing.push('stated reward');
  if (!fundingUrl) missing.push('independent funding evidence URL');
  if (!acceptance) missing.push('acceptance criteria');
  return { title, taskUrl, payer, amount, fundingUrl, status, acceptance, missing };
}

const rows = asArray(await loadItems()).map(record);
const lines = [
  '# Task and payment evidence preflight',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '> This report organizes supplied records. It does not verify escrow, reserve a task, or guarantee payment. Open each evidence URL and confirm current terms before doing work.',
  '',
  `Records: ${rows.length}`,
  '',
];
for (const [index, item] of rows.entries()) {
  lines.push(`## ${index + 1}. ${item.title}`, '',
    `- Task: ${item.taskUrl || 'MISSING'}`,
    `- Payer: ${item.payer || 'MISSING'}`,
    `- Reward: ${item.amount || 'MISSING'}`,
    `- Funding evidence: ${item.fundingUrl || 'MISSING'}`,
    `- Status: ${item.status}`,
    `- Acceptance criteria: ${item.acceptance || 'MISSING'}`,
    `- Follow-up: ${item.missing.length ? `Verify ${item.missing.join(', ')}.` : 'Check all links and confirm the terms are current.'}`,
    '');
}
await writeFile(outputPath, `${lines.join('\n')}\n`);
console.log(`Wrote ${rows.length} record(s) to ${outputPath}`);
