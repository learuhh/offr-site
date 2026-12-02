// Pulls live internship postings from firms' public job-board feeds and writes jobs.json,
// which the Job Tracker loads. Every role links to its own posting (see isPosting below).
//
// This is how job sites like Jorb stay fresh: instead of scraping web pages, they read the
// public JSON feeds that applicant tracking systems (Greenhouse, Lever, Ashby, SmartRecruiters, Oracle)
// publish for every company's careers page, plus MyCareersFuture for local Singapore firms. Each posting carries its own application link.
//
// Usage (Node 18+):  node fetch-jobs.mjs
// Edit jobs-sources.json to add firms. It runs every morning on GitHub (.github/workflows/refresh-jobs.yml).
//
// Oracle careers sites are read through the same public search their pages use.
// Workday sites refuse requests from this script (HTTP 429), so Workday firms appear only in the
// Firm Directory (directory.js) with how to apply.

import { readFileSync, writeFileSync } from 'node:fs';

const here = p => new URL(p, import.meta.url);
const { sources, keep } = JSON.parse(readFileSync(process.env.SOURCES || here('./jobs-sources.json'), 'utf8'));
const where = new RegExp(keep.locations, 'i');
const what = new RegExp(keep.titles, 'i');
const skip = new RegExp(keep.exclude, 'i');
const UA = { 'User-Agent': 'OffrJobsBot/1.0 (student internship board; reads public job-board feeds once a day)' };

const get = async url => {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};

// each reader returns [{ title, loc, url, posted }]
const readers = {
  greenhouse: async s => (await get(`https://boards-api.greenhouse.io/v1/boards/${s.board}/jobs`)).jobs
    .map(j => ({ title: j.title, loc: j.location?.name || '', url: j.absolute_url, posted: j.first_published || j.updated_at })),
  lever: async s => (await get(`https://api.lever.co/v0/postings/${s.board}?mode=json`))
    .map(j => ({ title: j.text, loc: j.categories?.location || '', url: j.hostedUrl, posted: new Date(j.createdAt).toISOString() })),
  ashby: async s => (await get(`https://api.ashbyhq.com/posting-api/job-board/${s.board}`)).jobs
    .map(j => ({ title: j.title, loc: [j.location, ...(j.secondaryLocations || []).map(l => l.location)].join(' / '), url: j.jobUrl, posted: j.publishedAt })),
  // Oracle Recruiting Cloud (J.P. Morgan, Lazard): the same public search the careers site runs, 25 jobs a page
  oracle: async s => {
    const all = [];
    for (let offset = 0; offset < (s.max || 300); offset += 25) {
      const q = `finder=findReqs;siteNumber=${s.site},keyword=${encodeURIComponent(s.keyword || '')},limit=25,offset=${offset},sortBy=POSTING_DATES_DESC`;
      const page = (await get(`https://${s.host}/hcmRestApi/resources/latest/recruitingCEJobRequisitions?onlyData=true&expand=requisitionList.secondaryLocations&${q}`)).items[0];
      all.push(...page.requisitionList);
      if (offset + 25 >= page.TotalJobsCount) break;
      await new Promise(r => setTimeout(r, 800));
    }
    return all.map(j => ({ title: j.Title, loc: [j.PrimaryLocation, ...(j.secondaryLocations || []).map(l => l.Name)].join(' / '), url: `https://${s.host}/hcmUI/CandidateExperience/en/sites/${s.site}/job/${j.Id}`, posted: j.PostedDate }));
  },
  // MyCareersFuture: Singapore's government job portal, where many local firms post. Matched by company name
  mycareersfuture: async s => {
    const r = await fetch('https://api.mycareersfuture.gov.sg/v2/search?limit=100&page=0', { method: 'POST', headers: { ...UA, 'Content-Type': 'application/json' }, body: JSON.stringify({ search: s.search, sortBy: ['new_posting_date'] }), signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const who = new RegExp(s.company, 'i');
    return (await r.json()).results.filter(j => who.test(j.postedCompany?.name || ''))
      .map(j => ({ title: j.title, loc: 'Singapore', url: j.metadata.jobDetailsUrl, posted: j.metadata.newPostingDate }));
  },
  // MyCareersFuture across the whole market: every finance internship any Singapore employer posts there
  mcfsearch: async s => {
    const seen = new Map(), drop = new RegExp(s.excludeCompanies, 'i');
    for (const q of s.queries) {
      for (let page = 0; page < 3; page++) {
        const r = await fetch(`https://api.mycareersfuture.gov.sg/v2/search?limit=100&page=${page}`, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/json' }, body: JSON.stringify({ search: q, ...(s.categories ? { categories: s.categories } : {}), sortBy: ['new_posting_date'] }), signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d = await r.json();
        for (const j of d.results) if (!drop.test(j.postedCompany?.name || '')) seen.set(j.uuid, j);
        if ((page + 1) * 100 >= d.total) break;
        await new Promise(r => setTimeout(r, 600));
      }
    }
    return [...seen.values()].map(j => ({ firm: tidy(j.postedCompany.name), title: j.title, loc: 'Singapore', url: j.metadata.jobDetailsUrl, posted: j.metadata.newPostingDate }));
  },
  // Public Telegram job channels, read through Telegram's own web preview (t.me/s/<channel>).
  // We keep the links the posts give; LinkedIn links are passed through as-is and never fetched.
  telegram: async s => {
    const out = [], since = Date.now() - (s.days || 60) * 864e5;
    let before = '';
    for (let page = 0; page < (s.pages || 10); page++) {
      const r = await fetch(`https://t.me/s/${s.channel}${before ? `?before=${before}` : ''}`, { headers: UA, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const html = await r.text();
      const posts = html.split('<div class="tgme_widget_message_wrap').slice(1);
      if (!posts.length) break;
      for (const p of posts) {
        const when = (p.match(/<time datetime="([^"]+)"/) || [])[1] || '';
        const body = (p.match(/<div class="tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
        if (!body || (when && Date.parse(when) < since)) continue;
        const links = [...body.matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => ({ url: dec(m[1]), text: dec(m[2].replace(/<[^>]+>/g, '')).trim() }));
        const text = dec(body.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, ''));
        const loc = /hong kong/i.test(text) && !/singapore/i.test(text) ? 'Hong Kong' : 'Singapore';
        // style 1: one line per job, "Firm - Role" as the link text
        for (const l of links) {
          const m = l.text.match(/^(.+?)\s+[-–]\s+(.+)$/);
          if (m && /^https?:/.test(l.url) && !/t\.me\//.test(l.url)) out.push({ firm: firmFrom(alias(m[1].trim()), l.url), title: m[2].trim(), loc, url: l.url, posted: when });
        }
        // style 2: "Firm (site) is looking for a Role to join ... apply: <link>"
        const m2 = text.match(/^\s*(.+?)\s*\([^)]*\)\s*is (?:still )?(?:hiring|looking for)\s+(?:an?\s+)?(.+?)\s+to join/i);
        if (m2) {
          const real = links.filter(l => /^https?:/.test(l.url) && !/t\.me\//.test(l.url));
          const apply = real.filter(l => !/^https?:\/\/(www\.)?[^/]+\/?$/.test(l.url)).pop() || real.pop();
          if (apply && !/t\.me\//.test(apply.url)) out.push({ firm: firmFrom(alias(m2[1].trim()), apply.url), title: m2[2].trim(), loc, url: apply.url, posted: when });
        }
      }
      before = (html.match(/data-before="?(\d+)/) || [])[1];
      const oldest = (html.match(/<time datetime="([^"]+)"/) || [])[1];
      if (!before || (oldest && Date.parse(oldest) < since)) break;
      await new Promise(r => setTimeout(r, 1200));
    }
    return out;
  },
  smartrecruiters: async s => (await get(`https://api.smartrecruiters.com/v1/companies/${s.board}/postings?limit=100`)).content
    .map(j => ({ title: j.name, loc: [j.location?.city, j.location?.country].filter(Boolean).join(', '), url: `https://jobs.smartrecruiters.com/${s.board}/${j.id}`, posted: j.releasedDate }))
};

// MyCareersFuture shows company names in capitals with legal suffixes: "LIM & TAN SECURITIES PTE LTD" -> "Lim & Tan Securities"
const tidy = n => n.replace(/\(?\b(pte\.?|private|ltd\.?|limited|llp|llc|inc\.?|p\.?j\.?s\.?c)\b\)?\.?/gi, '').replace(/[.,\s]+$/, '').replace(/\s+/g, ' ').trim()
  .toLowerCase().replace(/\b([a-z])/g, c => c.toUpperCase()).replace(/\b(Uob|Dbs|Ocbc|Gic|Kgi|Cgs|Hl|Ifast|Nbd|Ubs|Hsbc|Cimb)\b/g, w => w.toUpperCase());
// sector from the title, for feeds that mix every kind of finance role
const secOf = t => /private bank|wealth|family office/i.test(t) ? 'PB' : /m&a|investment bank|corporate finance|capital markets|\becm\b|\bdcm\b|advisory/i.test(t) ? 'IB' : /private equity|private credit|buyout|\bpe\b/i.test(t) ? 'PE' : /venture/i.test(t) ? 'VC' : /research|equity analyst/i.test(t) ? 'ER' : /trad|quant|markets|sales|treasury (?:and|&) markets|treasury.*(?:trading|markets)/i.test(t) ? 'ST' : /wealth|private bank|family office/i.test(t) ? 'PB' : null;
const isGrad = t => /graduate|new grad|\b20\d\d grads?\b|analyst|program|trainee|management associate/i.test(t) && !/\bintern|attachment|placement/i.test(t);
// a role is kept only when its link opens that exact posting, not a firm's careers or home page
const cleanUrl = u => String(u || '').replace(/&amp;/g, '&').replace(/&amp;/g, '&').trim();
const isPosting = u => {
  try {
    const x = new URL(u), path = x.pathname.replace(/\/+$/, ''), q = x.search + x.hash;
    if (/\/go\//i.test(path)) return false;                                   // category pages, e.g. /go/Students/123
    if (!path && !/gh_jid|jobid|jobId|job_id|requisition/i.test(q)) return false; // bare domain
    if (/^\/(careers?|jobs?|students?|graduates?|opportunities|open-positions|join-us|programmes?|programs?)$/i.test(path) && !/gh_jid|jobid|jobId|id=\d/i.test(q)) return false;
    return /\d{4,}|[0-9a-f]{8}-[0-9a-f]{4}|\/job\/|\/jobs\/[^/]+|\/position\/|\/offer\/|\/listing\/|jobdetail|requisition|\/view\/|\/forms\//i.test(path + q);
  } catch (e) { return false; }
};
// the firm's own website, when the posting lives on it (not on a job board), so the site can show its logo
const ATS = /greenhouse|lever\.co|ashbyhq|smartrecruiters|oraclecloud|myworkdayjobs|linkedin|mycareersfuture|careers\.gov|yello\.co|brassring|avature|csod\.com|darwinbox|talentview|forms\.|successfactors|taleo|icims|jobvite|workable|bamboohr|t\.me/i;
const siteOf = u => { try { const h = new URL(u).hostname; return ATS.test(h) ? undefined : h.replace(/^(www|jobs|careers|career|recruitment|job|join|apply)\./, ''); } catch (e) { return undefined; } };

// Title Case for labels and headings; acronyms (IB, DCF, NUS) stay as they are
const SMALL = /^(a|an|and|as|at|but|by|for|in|into|of|on|or|the|to|vs|via|with|from|per)$/i;
const tc = s => { const str = String(s), last = str.search(/[A-Za-z][\w'’&.]*[^A-Za-z]*$/); return str.replace(/[A-Za-z][\w'’&.]*/g, (w, i) => (i > 0 && i !== last && SMALL.test(w)) ? w.toLowerCase() : (w.length > 1 && w === w.toUpperCase()) ? w : w[0].toUpperCase() + w.slice(1)); };
// tidy names and titles from job feeds: no shouting, no "PTE. LTD.", no [tags]
const tidyName = s => {
  let t = String(s || '').replace(/^\s*\[[^\]]*\]\s*/, '').replace(/[\s,]*\b(pte\.?\s*ltd\.?|private limited|limited|ltd\.?)\s*$/i, '').trim();
  if (t.length > 4 && t === t.toUpperCase()) t = t.toLowerCase().replace(/[a-z][a-z'&.-]*/g, w => ACRONYMS.test(w) || !(/[aeiouy]/.test(w) || w.length > 4) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1));
  return t.replace(/ Of /g, ' of ').replace(/ And /g, ' and ').replace(/ The /g, ' the ');
};

// one display name per firm, and acronyms that must stay in capitals
const FIRM_ALIAS = { 'Eza Hill Property Management': 'EZA Hill', 'Eza Hill': 'EZA Hill', 'The Bank of Nova Scotia': 'Scotiabank', 'ScotiaBank': 'Scotiabank', 'CapitaLand Investment Limited (CLI)': 'CapitaLand', 'Macquarie Group': 'Macquarie Capital', 'Citic Clsa': 'CLSA', 'CITIC CLSA': 'CLSA', 'CGS International Securities': 'CGS International', 'Bank Of China': 'Bank of China' };
const ACRONYMS = /^(citic|clsa|kpmg|hsbc|ubs|dbs|ocbc|uob|gic|kkr|tpg|cvc|eqt|ey|pwc|bnp|smbc|mufg|cdpq|icbc|abn|ing|jsw|sgx|mas|esr|stt|gdc)$/i;
const firmName = s => { const t = tidyName(s); return FIRM_ALIAS[t] || FIRM_ALIAS[s] || t; };
// feed titles like "2026 | APEJ | Singapore | FICC Sales | Off-Cycle Internship": keep the role parts
const roleTitle = s => {
  let t = String(s || '');
  if (t.includes('|')) t = t.split('|').map(x => x.trim()).filter(x => x && !/^(\d{4}|apej|apac|asia|emea|singapore|hong kong|sg|hk)$/i.test(x)).join(' – ');
  return tc(tidyName(t.replace(/\boff-?cycle\b/ig, 'Off-Cycle').replace(/\s*\/\s*/g, '/').replace(/\s+[-—]\s+/g, ' – ').replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*-\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, '$1–$2')));
};
// the board is for finance roles: drop non-finance employers and roles, fix firm size for the big banks
const NOT_FINANCE_FIRM = /^(broadrick capital|salesforce|stripe|danone|sinochem|etonhouse|global schools|accountant-general|lvmh|ingredion|ihg|coliwoo|carousell|everise|bitdeer|digital realty|st telemedia|raydian|fast-p|torchcast|luca)/i;
const NOT_FINANCE_ROLE = /\b(audit|actuar|tax\b|accounts payable|teacher|pre-?school|marketing|human resources|\bhr\b|legal|software|developer|engineer|collections|technical operations|infrastructure|applications specialist|enterprise data|data centre|experienced professionals)/i;
const BAD_TITLE = /(\breq|^\d{4} internship)\s*$|\(2026 graduates\)/i;   // truncated feed titles
const isFinanceRole = r => !NOT_FINANCE_FIRM.test(r.firm || '') && !NOT_FINANCE_ROLE.test(r.title || '') && !BAD_TITLE.test(String(r.title || '').trim());
const LARGE_FIRMS = /^(hsbc|standard chartered|credit agricole|deutsche bank|kpmg|deloitte|ey|pwc|ubs|bnp paribas|barclays|citi|j\.p\. morgan|goldman sachs|morgan stanley|bank of america|nomura|mizuho|smbc|mufg|dbs|ocbc|uob|macquarie|scotiabank|the bank of nova scotia|bank of china|blackrock|blackstone|kkr|gic|temasek|point72|citadel|jane street|optiver|imc|flow traders|jump trading|hudson river|tower research|squarepoint|exoduspoint|schonfeld|balyasny|fidelity|allianz|nuveen|general atlantic|cvc|bloomberg)/i;
const tierOf = r => LARGE_FIRMS.test(r.firm || '') ? 'L' : r.tier;
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const ALIAS = { 'JP Morgan': 'J.P. Morgan', 'JPMorgan': 'J.P. Morgan', 'JPM': 'J.P. Morgan', 'Deutsche': 'Deutsche Bank', 'GS': 'Goldman Sachs', 'MS': 'Morgan Stanley', 'StanChart': 'Standard Chartered', 'SCB': 'Standard Chartered', 'BofA': 'Bank of America', 'BAML': 'Bank of America', 'Citigroup': 'Citi', 'Macquarie': 'Macquarie Capital', 'Rothschild': 'Rothschild & Co', 'Moelis': 'Moelis & Company' };
const alias = n => ALIAS[n] || n;
// when a post leads with the level ("Associate - EY-Parthenon ...") the firm comes from the link instead
const HOSTS = { eyglobal: 'EY', ey: 'EY', pwc: 'PwC', kpmg: 'KPMG', deloitte: 'Deloitte', bloomberg: 'Bloomberg', ubs: 'UBS', db: 'Deutsche Bank', ocbc: 'OCBC', standardchartered: 'Standard Chartered' };
const firmFrom = (name, url) => {
  if (!/^(associate|intern|analyst|graduate|trainee|risk services|news\b.*|assurance|tax|consulting|advisory)$/i.test(name)) return name;
  const h = new URL(url).hostname.split('.').filter(x => !/^(www|jobs|careers?|fa|wd\d+|myworkdayjobs|com|sg|net|co|avature|yello)$/i.test(x))[0] || name;
  return HOSTS[h.toLowerCase()] || h.replace(/^./, c => c.toUpperCase());
};
const typeOf = t => isGrad(t) ? 'Graduate' : /part[- ]?time/i.test(t) ? 'Part-Time' : /off[- ]?cycle|\d+[- ]month|spring|autumn|winter|(?:jan|feb|mar|jul|aug|sep)\w*\s*[–-]/i.test(t) ? 'Off-Cycle' : 'Summer';
const locOf = l => (l.match(where) || [l])[0].replace(/^./, c => c.toUpperCase());
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const out = [];
for (const s of sources) {
  try {
    const t = s.titles ? new RegExp(s.titles, 'i') : what;
    const x = s.exclude ? new RegExp(s.exclude, 'i') : skip;
    const raw = await readers[s.ats](s);
    if (process.env.DEBUG) console.log(s.firm, 'raw', raw.length, JSON.stringify(raw.slice(0, 3)));
    const jobs = raw.filter(j => where.test(j.loc) && t.test(j.title) && !x.test(j.title) && !skip.test(j.title));
    for (const j of jobs) if (isPosting(cleanUrl(j.url)) && isFinanceRole({ firm: firmName(j.firm || s.firm), title: j.title })) out.push({ id: `live-${slug(j.firm || s.firm)}-${slug(j.url).slice(-24)}`, firm: firmName(j.firm || s.firm), title: roleTitle(j.title.trim()), sec: s.sec || secOf(j.title), tier: s.tier, type: typeOf(j.title), loc: locOf(j.loc), url: cleanUrl(j.url), domain: siteOf(cleanUrl(j.url)), posted: (j.posted || '').slice(0, 10) });
    console.log(`${s.firm}: ${jobs.length}`);
  } catch (e) {
    console.log(`${s.firm}: skipped (${e.message})`);
  }
  await new Promise(r => setTimeout(r, 500)); // be gentle
}

// the same job often appears in several feeds: keep the first copy by link, then by firm + title
const norm = u => u.replace(/([?&])utm_[^&#]*/gi, '$1').replace(/[?&]+$/, '').replace(/\/$/, '').toLowerCase();
const seenUrl = new Set(), seenName = new Set();
const unique = out.filter(r => { const a = norm(r.url), b = (r.firm + '|' + r.title).toLowerCase(); if (seenUrl.has(a) || seenName.has(b)) return false; seenUrl.add(a); seenName.add(b); return true; });
out.length = 0; out.push(...unique);
writeFileSync(process.env.OUT || here('./jobs.json'), JSON.stringify({ updated: new Date().toISOString(), roles: out }, null, 1));
console.log(`\nWrote ${out.length} live roles to jobs.json`);
