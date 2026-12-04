// Posts the roles that are new since the last run to the Offr Telegram channel, grouped by sector (IB, PE, S&T...).
// Runs in the daily refresh (.github/workflows/refresh-jobs.yml) right after jobs.json is updated.
//
// Needs two GitHub secrets: TELEGRAM_BOT_TOKEN (from @BotFather) and TELEGRAM_CHAT_ID (the channel, e.g. @offrsg).
// Without them it prints what it would post and exits, so the refresh never fails over Telegram.
// telegram-posted.json remembers what has been posted. The first run only records today's roles and posts nothing,
// so the channel doesn't get the whole board at once.
//
// Try it locally without sending:  DRY=1 node post-telegram.mjs
// One-off post of the newest N roles in each sector (leaves the memory alone):  TOP=5 [JOBS=path/to/jobs.json] node post-telegram.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const here = p => new URL(p, import.meta.url);
const STATE = here('./telegram-posted.json');
const { roles } = JSON.parse(readFileSync(process.env.JOBS || here('./jobs.json'), 'utf8'));
const TOP = +process.env.TOP || 0;
const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID, dry = !!process.env.DRY || !token || !chat;
const MAX = 40;   // most roles in one run; anything over is recorded as posted, so a big day never floods the channel

const SECTORS = [['IB', 'Investment Banking 🏦'], ['PE', 'Private Equity 💼'], ['VC', 'Venture Capital 🚀'], ['ER', 'Equity Research 📊'],
  ['ST', 'Sales & Trading 📈'], ['PB', 'Private Banking & Wealth 💎'], ['OTHER', 'Other Finance 🗂️']];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const today = new Date().toISOString().slice(0, 10);
const open = r => !r.due || r.due >= today;

const live = roles.filter(open);
const newest = (a, b) => String(b.posted || '').localeCompare(String(a.posted || ''));
const secOf = r => SECTORS.some(([s]) => s === r.sec) ? r.sec : 'OTHER';
const seen = TOP ? new Set() : existsSync(STATE) ? new Set(JSON.parse(readFileSync(STATE, 'utf8')).ids) : null;
const save = ids => writeFileSync(STATE, JSON.stringify({ updated: new Date().toISOString(), ids: [...ids] }, null, 1) + '\n');

if (!seen) {
  save(live.map(r => r.id));
  console.log(`First run: recorded ${live.length} current roles, posted nothing.`);
  process.exit(0);
}

const fresh = live.filter(r => !seen.has(r.id)).sort(newest);
const post = TOP ? SECTORS.flatMap(([k]) => fresh.filter(r => secOf(r) === k).slice(0, TOP)) : fresh.slice(0, MAX);
if (!post.length) { console.log('No new roles.'); if (!TOP) save(live.map(r => r.id)); process.exit(0); }

// a date as d/m in Singapore time (4/12), or '' when it can't be read
const dm = v => { const d = new Date(v); if (isNaN(d)) return ''; const [{ value: a }, , { value: b }] = new Intl.DateTimeFormat('en-SG', { timeZone: 'Asia/Singapore', day: 'numeric', month: 'numeric' }).formatToParts(d); return `${+a}/${+b}`; };
// one line per role: firm, the role (linked to its application page), and its type and place when they add something
const line = r => {
  const bits = [r.type && r.type !== 'Internship' ? r.type : '', r.loc && r.loc !== 'Singapore' ? r.loc : '', r.posted ? `posted ${dm(r.posted)}` : ''].filter(Boolean).join(' · ');
  return `- <b>${esc(r.firm)}</b> – <a href="${esc(r.url)}">${esc(r.title)}</a>${bits ? ` <i>(${esc(bits)})</i>` : ''}`;
};
const blocks = SECTORS.map(([k, name]) => {
  const list = post.filter(r => secOf(r) === k).sort((a, b) => a.firm.localeCompare(b.firm));
  return list.length ? `<b>${esc(name)}:</b>\n${list.map(line).join('\n')}` : '';
}).filter(Boolean);

// 4/12/2026 Job Postings, in Singapore time
const [{ value: dd }, , { value: mm }, , { value: yyyy }] = new Intl.DateTimeFormat('en-SG', { timeZone: 'Asia/Singapore', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(new Date());
const head = `<b>${+dd}/${+mm}/${yyyy} Job Postings 🔎</b>`;
const foot = 'Track every application free: offr-sg.com';
// Telegram caps a message at 4096 characters: split between sectors (or between lines in a huge sector)
const messages = [];
let cur = head;
for (const b of blocks) for (const part of b.length > 3500 ? b.split('\n') : [b]) {
  if ((cur + '\n\n' + part).length > 3800) { messages.push(cur); cur = part; } else cur += (cur === head || b.length <= 3500 ? '\n\n' : '\n') + part;
}
messages.push(cur + '\n\n' + foot);

if (dry) {
  console.log(messages.join('\n\n----- next message -----\n\n'));
  console.log(`\n(${post.length} new roles, ${messages.length} message${messages.length > 1 ? 's' : ''}; not sent${!token || !chat ? ': TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set' : ''})`);
  process.exit(0);
}
for (const text of messages) {
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
  });
  const j = await r.json();
  if (!j.ok) { console.error('Telegram refused the message:', j.description); process.exit(1); }   // state not saved: these roles go out next run
  await new Promise(res => setTimeout(res, 1500));
}
if (!TOP) save(new Set([...live.map(r => r.id), ...fresh.map(r => r.id)]));
console.log(TOP ? `Posted the newest ${TOP} per sector: ${post.length} roles in ${messages.length} message(s).` : `Posted ${post.length} new roles in ${messages.length} message(s)${fresh.length > MAX ? `; ${fresh.length - MAX} more recorded without posting` : ''}.`);
