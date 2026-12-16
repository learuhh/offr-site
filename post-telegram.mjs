// Posts new roles to the Offr Telegram channel twice a day, at 12:05pm and 8:05pm Singapore, grouped by sector (IB, PE, S&T...).
// Each post covers only what its scrape found since the previous post: 12:05pm = the 11:45am scrape vs last night's 8pm one (16h),
// 8:05pm = the 8pm scrape vs the noon one (8h). Postings carry a date, not a time, so the noon post takes roles dated yesterday
// or today and the 8pm post only today's; an old posting the scraper finds late (e.g. posted 3 Aug) is skipped.
// A role already posted, or the same role from another source (same-role.mjs), never goes out twice.
// Other Finance roles are posted too, in their own section last (Lara, 7 Dec 2026).
// Runs at the end of each refresh (.github/workflows/refresh-jobs.yml), which waits until :05 before calling it.
// DAILY=1 (set by that workflow) posts at most once per slot (noon or evening, Singapore time), so a re-run can't post twice.
//
// Needs two GitHub secrets: TELEGRAM_BOT_TOKEN (from @BotFather) and TELEGRAM_CHAT_ID (the channel, e.g. @offrsg).
// Without them it prints what it would post and exits, so the refresh never fails over Telegram.
// telegram-posted.json remembers what has been posted. The first run only records today's roles and posts nothing,
// so the channel doesn't get the whole board at once.
//
// Try it locally without sending:  DRY=1 node post-telegram.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { sameRole } from './same-role.mjs';

const here = p => new URL(p, import.meta.url);
const STATE = here('./telegram-posted.json');
const { roles } = JSON.parse(readFileSync(process.env.JOBS || here('./jobs.json'), 'utf8'));
const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID, dry = !!process.env.DRY || !token || !chat;

const SECTORS = [['IB', 'Investment Banking 🏦'], ['PE', 'Private Equity 💼'], ['VC', 'Venture Capital 🚀'], ['ER', 'Equity Research 📊'],
  ['ST', 'Sales & Trading 📈'], ['PB', 'Private Banking & Wealth 💎'], ['OTHER', 'Other Finance 💰']];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const now = new Date(process.env.NOW || Date.now());   // NOW=2026-12-08T12:05:00+08:00 to test a slot
const today = now.toISOString().slice(0, 10);
const sgDay = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' });   // 2026-12-05
const sgHour = +now.toLocaleString('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', hourCycle: 'h23' });
const noon = sgHour < 16, slot = `${sgDay} ${noon ? 'noon' : 'evening'}`;
const sgYesterday = new Date(Date.parse(sgDay) - 864e5).toISOString().slice(0, 10);
// shortcut: one-off for 16 Dec 8pm (Lara): these four opened before the bot could see them. Does nothing after that slot; delete then.
const extra = slot !== '2026-12-16 evening' ? [] : ['live-goldman-sachs--campushiring-job-169894', 'live-morgan-stanley-asia-singapore-b291d92ea7e0615eed5ccac8',
  'live-bnp-paribas-bc651144a0c79b1abbba64dc', 'live-bda-partners-e-4885-86f6-527f3dfa007d'];
const recent = r => String(r.posted || '').slice(0, 10) >= (noon ? sgYesterday : sgDay);   // posted is YYYY-MM-DD
const open = r => !r.due || r.due >= today;

const live = roles.filter(open);
const newest = (a, b) => String(b.posted || '').localeCompare(String(a.posted || ''));
const secOf = r => SECTORS.some(([s]) => s === r.sec) ? r.sec : 'OTHER';
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : null;
// ids/board = the board at the previous post; sent = roles posted in the last two days (kept to catch one that comes back under a new link)
const seen = state ? new Set(state.ids) : null;
const before = [...(state?.board || []), ...(state?.sent || [])];
const save = (ids, posted = []) => writeFileSync(STATE, JSON.stringify({
  updated: new Date().toISOString(), slot, ids: [...ids],
  board: live.map(r => ({ firm: r.firm, title: r.title })),
  sent: [...(state?.sent || []).filter(s => s.day >= sgYesterday), ...posted.map(r => ({ firm: r.firm, title: r.title, day: sgDay }))]
}, null, 1) + '\n');
if (process.env.DAILY && state?.slot === slot) { console.log(`Already posted this slot (${slot}).`); process.exit(0); }

if (!seen) {
  save(live.map(r => r.id));
  console.log(`First run: recorded ${live.length} current roles, posted nothing.`);
  process.exit(0);
}

const fresh = live.filter(r => extra.includes(r.id) || (!seen.has(r.id) && recent(r) && !before.some(b => sameRole(b, r)))).sort(newest);
const post = fresh;
if (!post.length) { console.log('No new roles.'); if (!dry) save(live.map(r => r.id)); process.exit(0); }

// a date as d/m in Singapore time (4/12), or '' when it can't be read
const dm = v => { const d = new Date(v); if (isNaN(d)) return ''; const [{ value: a }, , { value: b }] = new Intl.DateTimeFormat('en-SG', { timeZone: 'Asia/Singapore', day: 'numeric', month: 'numeric' }).formatToParts(d); return `${+a}/${+b}`; };
// one line per role: firm, the role (linked to its application page), and its type and place when they add something
const line = r => {
  const bits = [/^(Summer|Off-Cycle|Part-Time)$/.test(r.type) ? `${r.type} Internship` : r.type, r.loc && r.loc !== 'Singapore' ? r.loc : '', r.posted ? `posted ${dm(r.posted)}` : ''].filter(Boolean).join(' · ');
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
  const send = () => fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
  });
  // GitHub sometimes can't reach Telegram (14 Dec 8pm post was lost that way): four tries, 20s apart
  let r; for (let i = 1; !r; i++) try { r = await send(); } catch (e) { if (i === 4) throw e; console.log(`Telegram unreachable (try ${i}), trying again`); await new Promise(res => setTimeout(res, 20000)); }
  const j = await r.json();
  if (!j.ok) { console.error('Telegram refused the message:', j.description); process.exit(1); }   // state not saved: these roles go out next run
  await new Promise(res => setTimeout(res, 1500));
}
save(new Set([...live.map(r => r.id), ...fresh.map(r => r.id)]), fresh);
console.log(`Posted ${post.length} new roles in ${messages.length} message(s).`);
