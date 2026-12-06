// Posts new roles to the Offr Telegram channel twice a day, at 12:05pm and 8:05pm Singapore, grouped by sector (IB, PE, S&T...).
// "New" = not on the board the day before, so the 8:05pm post repeats the noon roles and adds the afternoon's.
// Only roles posted today or yesterday go out, so an old posting the scraper finds late (e.g. posted 3 Aug) is skipped.
// Other Finance roles stay on the website but are never posted here.
// Runs at the end of each refresh (.github/workflows/refresh-jobs.yml), which waits until :05 before calling it.
// DAILY=1 (set by that workflow) posts at most once per slot (noon or evening, Singapore time), so a re-run can't post twice.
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

const SECTORS = [['IB', 'Investment Banking 🏦'], ['PE', 'Private Equity 💼'], ['VC', 'Venture Capital 🚀'], ['ER', 'Equity Research 📊'],
  ['ST', 'Sales & Trading 📈'], ['PB', 'Private Banking & Wealth 💎']];   // Other Finance: website only, never posted
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const today = new Date().toISOString().slice(0, 10);
const sgDay = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' });   // 2026-12-05
const sgHour = +new Date().toLocaleString('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', hourCycle: 'h23' });
const slot = `${sgDay} ${sgHour < 16 ? 'noon' : 'evening'}`;
const sgYesterday = new Date(Date.parse(sgDay) - 864e5).toISOString().slice(0, 10);
const recent = r => String(r.posted || '').slice(0, 10) >= sgYesterday;   // posted is YYYY-MM-DD
const open = r => !r.due || r.due >= today;

const live = roles.filter(open);
const newest = (a, b) => String(b.posted || '').localeCompare(String(a.posted || ''));
const secOf = r => SECTORS.some(([s]) => s === r.sec) ? r.sec : 'OTHER';
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : null;
// base = the board as it stood the day before: on the first post of a new Singapore day, the last list we saw becomes the base
const base = !state ? null : state.baseDay === sgDay ? state.base : state.ids;
const seen = TOP ? new Set() : state ? new Set(base) : null;
const save = ids => writeFileSync(STATE, JSON.stringify({ updated: new Date().toISOString(), slot, baseDay: sgDay, base: base || [...ids], ids: [...ids] }, null, 1) + '\n');
if (process.env.DAILY && !TOP && state?.slot === slot) { console.log(`Already posted this slot (${slot}).`); process.exit(0); }

if (!seen) {
  save(live.map(r => r.id));
  console.log(`First run: recorded ${live.length} current roles, posted nothing.`);
  process.exit(0);
}

const fresh = live.filter(r => !seen.has(r.id) && secOf(r) !== 'OTHER' && (TOP || recent(r))).sort(newest);
const post = TOP ? SECTORS.flatMap(([k]) => fresh.filter(r => secOf(r) === k).slice(0, TOP)) : fresh;
if (!post.length) { console.log('No new roles.'); if (!TOP && !dry) save(live.map(r => r.id)); process.exit(0); }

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
console.log(TOP ? `Posted the newest ${TOP} per sector: ${post.length} roles in ${messages.length} message(s).` : `Posted ${post.length} new roles in ${messages.length} message(s).`);
