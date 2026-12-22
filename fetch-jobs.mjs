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
import { sameRole } from './same-role.mjs';

const here = p => new URL(p, import.meta.url);
const { sources, keep, checked = {} } = JSON.parse(readFileSync(process.env.SOURCES || here('./jobs-sources.json'), 'utf8'));
const where = new RegExp(keep.locations, 'i');
const what = new RegExp(keep.titles, 'i');
const skip = new RegExp(keep.exclude, 'i');
const UA = { 'User-Agent': 'OffrJobsBot/1.0 (student internship board; reads public job-board feeds once a day)' };

const get = async url => {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};

// each reader returns [{ title, loc, url, posted, text? }]; text is the posting's own description, when the feed gives it
const plain = h => dec(dec(String(h || '')).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
// MyCareersFuture search results carry no description: fetched only for the jobs we keep
const CLOSED = /no longer accepting|not accepting (?:any )?(?:further )?applica|job is (?:no longer|not) available|posting (?:has|might have) (?:been )?closed|might have closed|position has been filled|submissions for this form are now closed|this job has expired|job has been closed/i;
// LinkedIn, logged out only (no account): one request every 6s, and after its first "too many requests" (429) we stop asking for the rest of the run
let liNext = 0, liBlocked = false, liStart = 0;
const liFetch = async url => {
  if (liBlocked) return null;
  // when LinkedIn does let us in, checking every job takes 12+ minutes and would hold up the 8:05pm Telegram post: stop after 6
  liStart ||= Date.now();
  if (Date.now() - liStart > 6 * 60e3) { liBlocked = true; console.log('LinkedIn: 6 minutes used, no more LinkedIn requests this run'); return null; }
  await new Promise(r => setTimeout(r, Math.max(0, liNext - Date.now()))); liNext = Date.now() + 6000;
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (r.status === 429 || r.status === 999) { liBlocked = true; console.log('LinkedIn: rate-limited, no more LinkedIn requests this run'); return null; }
  return r;
};
const liId = u => (String(u).match(/linkedin\.com\/jobs\/view\/(?:[^/?#]*-)?(\d{6,})/) || [])[1];
const page = async url => {
  try {
    if (liId(url)) {   // a LinkedIn job: read its public page; unknown (blocked, empty) never counts as closed
      const r = await liFetch(`https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${liId(url)}`);
      if (!r) return { closed: false, text: '' };
      if (r.status === 404 || r.status === 410) return { closed: true, text: '' };
      const text = r.ok ? plain((await r.text()).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')) : '';
      return { closed: CLOSED.test(text), text };
    }
    const mcf = /mycareersfuture\.gov\.sg\/job\/.*-([0-9a-f]{32})/.exec(url);   // its page is drawn by script: read the text from its API
    if (mcf) return { closed: false, text: await mcfText(mcf[1]) };
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
    if (r.status === 404 || r.status === 410) return { closed: true, text: '' };
    const text = r.ok ? plain((await r.text()).slice(0, 300000).replace(/<(script|style)(?![^>]*ld\+json)[\s\S]*?<\/\1>/gi, ' ')) : '';
    return { closed: CLOSED.test(text), text };
  } catch (e) { return { closed: false, text: '' }; }
};
const mcfText = async id => { try { return plain((await get(`https://api.mycareersfuture.gov.sg/v2/jobs/${id}`)).description); } catch (e) { return ''; } };
const readers = {
  greenhouse: async s => (await get(`https://boards-api.greenhouse.io/v1/boards/${s.board}/jobs?content=true`)).jobs
    .map(j => ({ title: j.title, loc: j.location?.name || '', url: j.absolute_url, posted: j.first_published || j.updated_at, text: plain(j.content) })),
  lever: async s => (await get(`https://api.lever.co/v0/postings/${s.board}?mode=json`))
    .map(j => ({ title: j.text, loc: j.categories?.location || '', url: j.hostedUrl, posted: new Date(j.createdAt).toISOString(), text: [j.descriptionPlain, ...(j.lists || []).map(l => l.text + ' ' + plain(l.content)), j.additionalPlain].join(' ') })),
  ashby: async s => (await get(`https://api.ashbyhq.com/posting-api/job-board/${s.board}`)).jobs
    .map(j => ({ title: j.title, loc: [j.location, ...(j.secondaryLocations || []).map(l => l.location)].join(' / '), url: j.jobUrl, posted: j.publishedAt, text: j.descriptionPlain || '' })),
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
      .map(j => ({ title: j.title, loc: 'Singapore', url: j.metadata.jobDetailsUrl, posted: j.metadata.newPostingDate, more: () => mcfText(j.uuid) }));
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
    return [...seen.values()].map(j => ({ firm: tidy(j.postedCompany.name), title: j.title, loc: 'Singapore', url: j.metadata.jobDetailsUrl, posted: j.metadata.newPostingDate, more: () => mcfText(j.uuid) }));
  },
  // LinkedIn's logged-out job search (Lara, 7 Dec 2026): Singapore, internship + entry level, last 7 days, s.pages x 25 per query
  linkedin: async s => {
    const seen = new Map();
    // the search covers the last week, newest first; LinkedIn roles already on the board (last 30 days) are always carried over
    const withBoard = () => {
      const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      let prev = []; try { prev = JSON.parse(readFileSync(here('./jobs.json'), 'utf8')).roles.filter(p => liId(p.url) && String(p.posted) >= since); } catch (e) {}
      for (const p of prev) if (!seen.has(liId(p.url))) seen.set(liId(p.url), { firm: p.firm, title: p.title, loc: p.loc, url: p.url, posted: p.posted });
      console.log(`LinkedIn: carried over ${prev.length} roles from the last board`);
      return [...seen.values()];
    };
    const cut = (c, re) => dec(((c.match(re) || [])[1] || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    for (const q of s.queries) for (let start = 0; start < (s.pages || 1) * 25; start += 25) {
      const r = await liFetch(`https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${encodeURIComponent(q)}&location=Singapore&f_E=1%2C2&f_TPR=r604800&sortBy=DD&start=${start}`);
      if (!r) { console.log(`LinkedIn: blocked after ${seen.size} search results`); return withBoard(); }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const cards = (await r.text()).split('<li>').slice(1);
      for (const c of cards) {
        const id = (c.match(/jobPosting:(\d+)/) || [])[1];
        if (id) seen.set(id, { firm: tidy(cut(c, /base-search-card__subtitle[^>]*>([\s\S]*?)<\/h4>/)), title: cut(c, /base-search-card__title[^>]*>([\s\S]*?)<\/h3>/),
          loc: cut(c, /job-search-card__location[^>]*>([\s\S]*?)<\/span>/), url: `https://www.linkedin.com/jobs/view/${id}/`, posted: (c.match(/datetime="([^"]+)"/) || [])[1] || '',
          pic: ((c.match(/data-delayed-url="(https:\/\/media\.licdn\.com\/[^"]*company-logo[^"]*)"/) || [])[1] || '').replace(/&amp;/g, '&') });
      }
      if (cards.length < 25) break;
    }
    return withBoard();
  },
  // Public Telegram job channels, read through Telegram's own web preview (t.me/s/<channel>).
  // We keep the links the posts give; LinkedIn links are checked through LinkedIn's public job page (see page()).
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
        // style 3: one job per post (NBS since Dec 2026 splits "Firm - Role" over several links), so read the post's first line
        const jobUrls = [...new Set(links.filter(l => /^https?:/.test(l.url) && !/t\.me\/|linkedin\.com\/company\//.test(l.url)).map(l => l.url))];
        const line1 = jobUrls.length === 1 && (text.split('\n').map(t => t.trim()).find(Boolean) || '');
        // or no dash: "CITIC Securities International Internship Programme 2027" = firm, then the programme
        const m3 = line1 && (line1.match(/^(.+?)\s+[-–]\s+(.+)$/) || (PROGRAMME.test(line1) && line1.match(/^(.+?)\s+((?:20\d\d\s+)?(?:summer\s+|off[- ]?cycle\s+|spring\s+|winter\s+)?(?:internships?|graduate|analyst)\b.*)$/i)));
        if (m3) out.push({ firm: firmFrom(alias(m3[1].trim()), jobUrls[0]), title: m3[2].trim(), loc, url: jobUrls[0], posted: when, text });
        // style 1: one line per job, "Firm - Role" as the link text
        for (const l of m3 ? [] : links) {
          const m = l.text.match(/^(.+?)\s+[-–]\s+(.+)$/);
          if (m && /^https?:/.test(l.url) && !/t\.me\//.test(l.url)) {
            // "Income Insurance" on the first line, then links like "Summer Internship 2027 - Compliance": the first line is the firm
            const head = text.split('\n').map(t => t.trim()).find(Boolean) || '';
            if (PROGRAMME.test(m[1]) && head && head.length < 60 && !l.text.includes(head)) { out.push({ firm: firmFrom(alias(head), l.url), title: l.text, loc, url: l.url, posted: when }); continue; }
            const name = alias(m[1].trim()), firm = firmFrom(name, l.url);
            // when the careers site names the firm, the post's first part is a team: keep it in the title ("Markets – Sales and Trading")
            const team = firm !== name && !/^(associate|intern|analyst|graduate|trainee)$/i.test(name) && !name.toLowerCase().includes(firm.toLowerCase().split(' ')[0]);
            out.push({ firm, title: team ? `${name} – ${m[2].trim()}` : m[2].trim(), loc, url: l.url, posted: when });
          }
        }
        // style 2: "Firm (site) is looking for a Role to join ... apply: <link>"
        const m2 = text.match(/^\s*(.+?)\s*\([^)]*\)\s*is (?:still )?(?:hiring|looking for)\s+(?:an?\s+)?(.+?)\s+to join/i);
        if (m2 && !m3) {
          const real = links.filter(l => /^https?:/.test(l.url) && !/t\.me\//.test(l.url));
          const apply = real.filter(l => !/^https?:\/\/(www\.)?[^/]+\/?$/.test(l.url)).pop() || real.pop();
          if (apply && !/t\.me\//.test(apply.url)) out.push({ firm: firmFrom(alias(m2[1].trim()), apply.url), title: m2[2].trim(), loc, url: apply.url, posted: when, text });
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
const PROGRAMME = /\b(intern(ship)?s?|graduate|summer|off[- ]?cycle)\b.*(\b20\d\d\b|program)|\b20\d\d\b.*\b(intern(ship)?s?|graduate|summer)\b/i;   // a programme's name, not a firm
// a plain "Investment Analyst" whose posting asks for 2+ years of experience isn't a student role ("0-2 years" is fine)
const STUDENT = /\bintern|graduate|\bgrads?\b|trainee|program|summer|spring|\bfall\b|autumn|winter|off[- ]?cycle|placement|attachment|new analyst/i;
const YEARS = /(?<![\d.]|\d\s*(?:-|–|to)\s*)([2-9]|1\d)\s*(?:\+|(?:-|–|to)\s*\d+\+?)?\s*(?:or more )?years?['’]?\s[^.]{0,60}experience/i;
const experienced = (title, text) => !STUDENT.test(title) && YEARS.test(text || '');
// Lara's rule (16 Dec 2026): a season or a fixed timeframe in the title means an internship, never Graduate.
// A length alone doesn't turn a named graduate or full-time programme into one ("2-Year Graduate Programme").
const SEASON = /\b(summer|spring|fall|autumn|winter)\b|off[- ]?cycle/i;
const FIXED = /\b\d+[- ]?(?:months?|weeks?)\b|\b\d+[- ]?years?[- ]contract/i;
const timed = t => SEASON.test(t) || ((FIXED.test(t) || RANGE.test(t)) && !/graduate|\bgrads?\b|management associate|full[- ]?time/i.test(t));
const isGrad = t => !timed(t) && /graduate|new grad|\b20\d\d grads?\b|analyst|program|trainee|associate|junior/i.test(t) && !/\bintern|attachment|placement/i.test(t);
// a role is kept only when its link opens that exact posting, not a firm's careers or home page
const cleanUrl = u => String(u || '').replace(/&amp;/g, '&').replace(/&amp;/g, '&').trim();
const isPosting = u => {
  try {
    const x = new URL(u), path = x.pathname.replace(/\/+$/, ''), q = x.search + x.hash;
    if (/\/go\//i.test(path)) return false;                                   // category pages, e.g. /go/Students/123
    if (!path && !/gh_jid|jobid|jobId|job_id|requisition/i.test(q)) return false; // bare domain
    if (/^\/(careers?|jobs?|students?|graduates?|opportunities|open-positions|join-us|programmes?|programs?)$/i.test(path) && !/gh_jid|jobid|jobId|id=\d|[?&]job=/i.test(q)) return false;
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
const FIRM_ALIAS = { 'Citibank': 'Citi', 'Union Bancaire Privee, Ubp Sa': 'Union Bancaire Privée', 'Eza Hill Property Management': 'EZA Hill', 'Eza Hill': 'EZA Hill', 'The Bank of Nova Scotia': 'Scotiabank', 'ScotiaBank': 'Scotiabank', 'CapitaLand Investment Limited (CLI)': 'CapitaLand', 'Macquarie Group': 'Macquarie Capital', 'Citic Clsa': 'CLSA', 'CITIC CLSA': 'CLSA', 'CGS International Securities': 'CGS International', 'Bank Of China': 'Bank of China', 'Pwc': 'PwC', 'Bnp Paribas': 'BNP', 'BNP Paribas': 'BNP', 'Blueorchard Finance': 'BlueOrchard Finance', 'Sttgdc': 'STT GDC', 'Dymon': 'Dymon Asia', 'EFG': 'EFG Bank', 'Morgan Stanley Asia': 'Morgan Stanley' };
const ACRONYMS = /^(citic|clsa|kpmg|hsbc|ubs|dbs|ocbc|uob|gic|kkr|tpg|cvc|eqt|ey|pwc|bnp|smbc|mufg|cdpq|icbc|abn|ing|jsw|sgx|mas|esr|stt|gdc)$/i;
// how firms spell their own names, whatever case a feed sends (keep app.js and fetch-jobs.mjs the same)
const BRANDS = ['KKR', 'MFS', 'PIMCO', 'BlackRock', 'CapitaLand', 'DigitalBridge', 'IQ-EQ', 'TNB Aura', 'TRIREC', 'HKDAG', 'ENGIE', 'LUCA SGP', 'ANEXT', 'ADDX', 'EY', 'ExxonMobil', 'StashAway', 'M-DAQ', 'SemiAnalysis', 'BlueOrchard', 'ExodusPoint', 'PineBridge', 'GrandWay', 'AIA', 'ANZ', 'AXA', 'BBVA', 'BDO', 'BNY', 'CBRE', 'CGS', 'CICC', 'CIMB', 'CITIC', 'CLSA', 'CVC', 'DBS', 'DNB', 'DWS', 'EFG', 'EQT', 'ESR', 'FTI', 'GIC', 'GLP', 'GXS', 'HSBC', 'ICBC', 'ICG', 'JLL', 'KPMG', 'LBBW', 'LGT', 'MUFG', 'OCBC', 'OMERS', 'OUE', 'PGIM', 'PwC', 'QCP', 'RBC', 'REIT', 'RHB', 'RWE', 'SMBC', 'TPG', 'TRIVE', 'UBP', 'UBS', 'UOB'];
const BRAND_RX = new RegExp(`(?<![\\w.])(?:${BRANDS.join('|')})(?![\\w])`, 'gi'), BRAND_BY = Object.fromEntries(BRANDS.map(b => [b.toLowerCase(), b]));
const brand = s => s.replace(BRAND_RX, w => BRAND_BY[w.toLowerCase()]);
// LinkedIn adds the country ("Standard Chartered Singapore", "Hongkong Land (Singapore)"): drop it so one firm has one name
const firmName = s => { const t = tidyName(s).replace(/\s*\(?\bsingapore\)?$/i, '') || tidyName(s); return brand(FIRM_ALIAS[t] || FIRM_ALIAS[s] || t); };
// feed titles like "2026 | APEJ | Singapore | FICC Sales | Off-Cycle Internship": keep the role parts
const roleTitle = s => {
  let t = String(s || '');
  if (t.includes('|')) t = t.split('|').map(x => x.trim()).filter(x => x && !/^(\d{4}|apej|apac|asia|emea|singapore|hong kong|sg|hk)$/i.test(x)).join(' – ');
  return tc(tidyName(t.replace(/\boff-?cycle\b/ig, 'Off-Cycle').replace(/\s*\/\s*/g, '/').replace(/\s+[-—]\s+/g, ' – ').replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*-\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, '$1–$2')));
};
// the board is for finance roles: drop non-finance employers and roles, fix firm size for the big banks
const NOT_FINANCE_FIRM = /^(broadrick capital|salesforce|stripe|danone|sinochem|etonhouse|global schools|accountant-general|lvmh|ingredion|ihg|coliwoo|carousell|everise|bitdeer|digital realty|raydian|fast-p|torchcast)/i;   // LUCA SGP is an MAS-licensed PE fund manager: finance (wrongly listed here until 7 Dec 2026)
const NOT_FINANCE_ROLE = /\b(audit|actuar|tax\b|accounts payable|teacher|pre-?school|marketing|human resources?|talent attraction|\bhr\b|legal|software|developer|engineer|collections|technical operations|it intern|infrastructure|applications specialist|enterprise data|data centre|experienced professionals)/i;
const BAD_TITLE = /(\breq|^\d{4} internship)\s*$|\(2026 graduates\)/i;   // truncated feed titles
const isFinanceRole = r => !NOT_FINANCE_FIRM.test(r.firm || '') && !NOT_FINANCE_ROLE.test(r.title || '') && !BAD_TITLE.test(String(r.title || '').trim());
const LARGE_FIRMS = /^(hsbc|standard chartered|credit agricole|deutsche bank|kpmg|deloitte|ey|pwc|ubs|bnp paribas|barclays|citi|j\.p\. morgan|goldman sachs|morgan stanley|bank of america|nomura|mizuho|smbc|mufg|dbs|ocbc|uob|macquarie|scotiabank|the bank of nova scotia|bank of china|blackrock|blackstone|kkr|gic|temasek|point72|citadel|jane street|optiver|imc|flow traders|jump trading|hudson river|tower research|squarepoint|exoduspoint|schonfeld|balyasny|fidelity|allianz|nuveen|general atlantic|cvc|bloomberg)/i;
const tierOf = r => LARGE_FIRMS.test(r.firm || '') ? 'L' : r.tier;
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const ALIAS = { 'JP Morgan': 'J.P. Morgan', 'JPMorgan': 'J.P. Morgan', 'JPM': 'J.P. Morgan', 'Deutsche': 'Deutsche Bank', 'GS': 'Goldman Sachs', 'MS': 'Morgan Stanley', 'StanChart': 'Standard Chartered', 'SCB': 'Standard Chartered', 'BofA': 'Bank of America', 'BAML': 'Bank of America', 'Citigroup': 'Citi', 'Macquarie': 'Macquarie Capital', 'Rothschild': 'Rothschild & Co', 'Moelis': 'Moelis & Company' };
const alias = n => ALIAS[n] || n;
// when a post leads with the level ("Associate - EY-Parthenon ...") the firm comes from the link instead
const HOSTS = { eyglobal: 'EY', ey: 'EY', pwc: 'PwC', kpmg: 'KPMG', deloitte: 'Deloitte', bloomberg: 'Bloomberg', ubs: 'UBS', db: 'Deutsche Bank', ocbc: 'OCBC', standardchartered: 'Standard Chartered', citi: 'Citi', ms: 'Morgan Stanley', morganstanley: 'Morgan Stanley', goldmansachs: 'Goldman Sachs', jpmc: 'J.P. Morgan', hlb: 'Hong Leong Bank' };
const GENERIC = /^(associate|intern|analyst|graduate|trainee|risk services|news\b.*|assurance|tax|consulting|advisory|markets|research)$/i;   // a role or team, not a firm
const firmFrom = (name, url) => {
  // a known firm's own careers site wins over the post's wording ("Markets - Sales and Trading" on citi.wd5.myworkdayjobs.com is Citi)
  const known = new URL(url).hostname.toLowerCase().split('.').find(x => HOSTS[x]);
  if (known) return HOSTS[known];
  if (!GENERIC.test(name)) return name;
  const h = new URL(url).hostname.split('.').filter(x => !/^(www|jobs|careers?|fa|wd\d+|myworkdayjobs|com|sg|net|co|avature|yello)$/i.test(x))[0] || name;
  return HOSTS[h.toLowerCase()] || h.replace(/^./, c => c.toUpperCase());
};
const MON = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec';
const SPAN = `\\b(${MON})[a-z]*(?:\\/(?:${MON})[a-z]*)?\\.?(?:\\s+20\\d\\d)?\\s*(?:-|–|to)\\s*(${MON})`;
const RANGE = new RegExp(SPAN, 'i');
const TEXT_RANGE = new RegExp(`(?:duration|period|internship|from)[^.\\n]{0,30}?${SPAN}`, 'i');
const WORDS = { three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const LEN = /\b(\d{1,2})(?:\s*(?:-|–|to)\s*(\d{1,2}))?[- ]?(months?|weeks?)\b|\b(three|four|five|six|seven|eight|nine|ten|eleven|twelve)[- ](months?|weeks?)\b/gi;
const nearRole = (text, i) => /intern|duration|period|program|placement|attachment|commit|tenure|contract|start|availab|at least|minimum|preferably/i.test(text.slice(Math.max(0, i - 90), i + 90));
const lookback = (text, i) => /(last|past|within|previous|recent)\s+$/i.test(text.slice(Math.max(0, i - 20), i));   // "applied within the last 12 months"
// longest internship length the text gives, in months (weeks count as a quarter-ish month)
const lengthIn = text => Math.max(0, ...[...text.matchAll(LEN)].filter(m => nearRole(text, m.index) && !lookback(text, m.index))
  .map(m => { const n = m[4] ? WORDS[m[4].toLowerCase()] : +(m[2] || m[1]); return /week/i.test(m[3] || m[5]) ? n / 4.3 : n; }).filter(n => n > 0 && n <= 12));
const inSummer = r => /^(may|jun)/i.test(r[1]) && /^(jul|aug)/i.test(r[2]);
// internship type from the title first, then the posting's own text; when nothing says, "Internship" instead of guessing Summer
const typeOf = (t, text = '') => {
  if (isGrad(t)) return 'Graduate';
  if (/part[- ]?time/i.test(t)) return 'Part-Time';
  if (/\d+[- ]?weeks?\b/i.test(t) && !/off[- ]?cycle|spring|\bfall\b|autumn|winter/i.test(t)) return 'Summer';
  if (/off[- ]?cycle|\d+[- ]?months?\b|\d+[- ]?years?[- ]contract|\bspring\b|\bfall\b|autumn|winter/i.test(t)) return 'Off-Cycle';
  const r = t.match(RANGE) || text.match(TEXT_RANGE);   // "(Jan to May 2027)", "Duration: January - June 2027"
  if (r) return inSummer(r) ? 'Summer' : 'Off-Cycle';
  if (/summer/i.test(t)) return 'Summer';
  const m = lengthIn(text);
  if (/off[- ]?cycle/i.test(text) || m >= 4) return 'Off-Cycle';
  if (/summer|10[- ]week/i.test(text) || m > 0) return 'Summer';
  return 'Internship';
};
if (process.argv.includes('--test-types')) {   // node fetch-jobs.mjs --test-types
  const eq = (a, b) => { if (a !== b) { console.error('FAIL', a, '!==', b); process.exitCode = 1; } };
  eq(typeOf('Project Intern, Markets (Jan to May 2027)'), 'Off-Cycle');
  eq(typeOf('Project Intern (Dec 2026 to May 2027)'), 'Off-Cycle');
  eq(typeOf('Summer Analyst (Jun – Aug)'), 'Summer');
  eq(typeOf('Investment Associate'), 'Graduate'); eq(typeOf('Associate Trader, Securities Lending', 'summer'), 'Graduate'); eq(typeOf('Summer Associate'), 'Summer');
  eq(typeOf('Summer Internship 2027'), 'Summer');
  eq(typeOf('Investment Intern', 'This is a 6-month internship starting in January.'), 'Off-Cycle');
  eq(typeOf('Investment Intern', 'Internship duration: 3 to 6 months'), 'Off-Cycle');
  eq(typeOf('Investment Intern', 'A 10-week summer programme.'), 'Summer');
  eq(typeOf('Investment Intern', 'You will have 12 months of experience in Excel.'), 'Internship');
  eq(typeOf('Investment Intern'), 'Internship');
  eq(typeOf('Graduate Analyst Programme'), 'Graduate');
  eq(typeOf('2027 Investment Banking Summer Analyst Program'), 'Summer');
  eq(typeOf('2027 Spring Analyst Program'), 'Off-Cycle'); eq(typeOf('Fall Analyst'), 'Off-Cycle'); eq(typeOf('Winter Analyst Programme'), 'Off-Cycle');
  eq(typeOf('Operations Analyst, Fixed Income (6-Month)'), 'Off-Cycle'); eq(typeOf('Trainee – Global Markets (1-Year Contract)'), 'Off-Cycle');
  eq(typeOf('Analyst (Jan to May 2027)'), 'Off-Cycle'); eq(typeOf('10-Week Analyst Program'), 'Summer');
  eq(typeOf('2-Year Graduate Programme'), 'Graduate'); eq(typeOf('Graduate Analyst (24 Months)'), 'Graduate'); eq(typeOf('Full Time Analyst – 2027'), 'Graduate');
  eq(typeOf('Trading Intern', 'This internship will last for 6 weeks. Have you applied for the Trading Intern position within the last 12 months?'), 'Summer');
  eq(typeOf('Placement', 'Start Date and Duration: May 2027; 12 Weeks'), 'Summer');
  eq(typeOf('Business Excellence Internship', 'Duration : January - June 2027'), 'Off-Cycle');
  eq(typeOf('Research Intern', 'Internship period: May/June 2027 to August 2027'), 'Summer');
  eq(typeOf('Investment Intern', 'Availability to work at least three months, preferably for 6 months.'), 'Off-Cycle');
  eq(typeOf('Economist Intern', 'commit to an initial three-month internship, with the possibility of extending for a total of up to six months'), 'Off-Cycle');
  eq(experienced('Investment Analyst', '2 to 3 years of hands-on work experience in investment banking'), true);
  eq(experienced('Credit Analyst', 'Minimum 3+ years of relevant experience'), true);
  eq(experienced('Equity Analyst', 'Candidates with 0-2 years of relevant experience'), false);
  eq(experienced('Equity Analyst', 'Candidates with 0 to 2 years of relevant experience'), false);
  eq(experienced('Graduate Trainee', 'led by a manager with 12 years of experience'), false);
  eq(isPosting('https://bdaway.co/careers?job=dd5397e5-2c4e-4885-86f6-527f3dfa007d'), true); eq(isPosting('https://bdaway.co/careers'), false);
  eq(PROGRAMME.test('Summer Internship 2027'), true); eq(PROGRAMME.test('Consulting'), false); eq(PROGRAMME.test('Manulife'), false);
  const same = (f, a, b) => sameRole({ firm: f, title: a }, { firm: f, title: b });
  eq(same('Partners Group', 'Intern, Private Credit (6 Months)', 'Private Credit Intern'), true);
  eq(same('Partners Group', 'Intern, Private Real Estate (6 Months)', 'Private Real Estate Investments Intern'), true);
  eq(same('Point72', '2027 Asia Summer Internship – Investment Services', '2027 Asia Investment Services Internship'), true);
  eq(same('B Capital', 'Investor Relations Operations, Intern', 'Investor Relations Intern'), true);
  eq(same('Cambridge Associates', 'Investment Analyst', 'Investment Intern'), false);
  eq(same('J.P. Morgan', '2027 Global Private Bank Advisor Program – Full Time Analyst – Singapore', '2027 Global Private Bank Program – Full Time Analyst – Hong Kong'), false);
  eq(same('Sun Venture', 'Private Equity Intern (Direct Investments)', 'Private Equity Intern (Fund Investments)'), false);
  eq(sameRole({ firm: 'CapitaLand', title: 'Investment Intern' }, { firm: 'Capitaland', title: 'Intern, Investment' }), true);
  eq(sameRole({ firm: 'UOB', title: 'Investment Intern' }, { firm: 'DBS', title: 'Investment Intern' }), false);
  eq(sameRole({ firm: 'Allianz Global Investors', title: 'Intern, Private Equity Fund & Co-Investment AP' }, { firm: 'Allianz', title: 'Intern, Private Equity Fund & Co-Investment AP' }), true);
  eq(sameRole({ firm: 'Maybank Investment Banking Group', title: 'Intern' }, { firm: 'Maybank', title: 'Intern, Client Engagement' }), false);
  for (const [a, b] of [['KKR', 'KKR'], ['Kkr', 'KKR'], ['Mfs Investment Management', 'MFS Investment Management'], ['PIMCO', 'PIMCO'], ['HKDAG (SINGAPORE) PTE. LTD.', 'HKDAG'], ['Tnb Aura', 'TNB Aura'], ['BLACKROCK', 'BlackRock'], ['Iq-eq', 'IQ-EQ'], ['Luca SGP', 'LUCA SGP'], ['Apollo', 'Apollo'], ['Ey', 'EY'], ['Exxonmobil', 'ExxonMobil'], ['M-Daq Global', 'M-DAQ Global'], ['Stashaway', 'StashAway']]) eq(firmName(a), b);
  eq(firmName('Standard Chartered Singapore'), 'Standard Chartered'); eq(firmName('Bnp Paribas'), 'BNP'); eq(firmName('PwC Singapore'), 'PwC'); eq(firmName('Hongkong Land (Singapore)'), 'Hongkong Land'); eq(firmName('Singapore'), 'Singapore');
  console.log(process.exitCode ? 'type tests failed' : 'type tests passed'); process.exit();
}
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
    for (const j of jobs) if (j.more && isPosting(cleanUrl(j.url))) { j.text = await j.more(); await new Promise(r => setTimeout(r, 300)); }
    // read the posting page itself when the feed gives no dates, or the link came from Telegram or LinkedIn and may have gone stale;
    // a page that says the job is closed drops the role
    for (const j of jobs) if ((s.ats === 'telegram' || s.ats === 'linkedin' || typeOf(j.title, j.text || '') === 'Internship') && isPosting(cleanUrl(j.url))) {
      const pg = await page(cleanUrl(j.url)); j.closed = pg.closed; j.text = (j.text || '') + ' ' + pg.text; await new Promise(r => setTimeout(r, 300));
    }
    for (const j of jobs) if (!j.closed && !experienced(j.title, j.text) && checked[cleanUrl(j.url)] !== 'closed' && isPosting(cleanUrl(j.url)) && isFinanceRole({ firm: firmName(j.firm || s.firm), title: j.title })) out.push({ id: `live-${slug(j.firm || s.firm)}-${slug(j.url).slice(-24)}`, firm: firmName(j.firm || s.firm), title: roleTitle(j.title.trim()), sec: s.sec || secOf(j.title), tier: s.tier, type: checked[cleanUrl(j.url)] || typeOf(j.title, j.text || ''), loc: locOf(j.loc), url: cleanUrl(j.url), domain: siteOf(cleanUrl(j.url)), pic: j.pic, posted: (j.posted || '').slice(0, 10) });
    console.log(`${s.firm}: ${jobs.length}`);
  } catch (e) {
    console.log(`${s.firm}: skipped (${e.message})`);
  }
  await new Promise(r => setTimeout(r, 500)); // be gentle
}

// the same job often appears in several feeds: keep one copy per link or sameRole; the first wins, except a firm's own link replaces a LinkedIn one
const norm = u => liId(u) ? `linkedin:${liId(u)}` : u.replace(/([?&])(?:utm_[^&#]*|source=[^&#]*|event=[^&#]*)/gi, '$1').replace(/[?&]+$/, '').replace(/\/$/, '').toLowerCase();
const unique = [];
for (const r of out) {
  const i = unique.findIndex(u => norm(u.url) === norm(r.url) || sameRole(u, r));
  if (i < 0) unique.push(r);
  else if (liId(unique[i].url) && !liId(r.url)) unique[i] = r;   // the firm's own link beats a LinkedIn one
}
out.length = 0; out.push(...unique);
// an id is the link's last 24 characters, but some sites (Standard Chartered, EY, Clifford Capital) end every link with the same
// tracking code. Roles whose ids collide take theirs from the link's path instead; the rest keep theirs, so saved tracker entries stay put.
const idCount = {}; out.forEach(r => { idCount[r.id] = (idCount[r.id] || 0) + 1; });
out.forEach(r => { if (idCount[r.id] > 1) r.id = `live-${slug(r.firm)}-${slug(r.url.split('?')[0]).slice(-24)}`; });
// links that differ only in the query (BNP: ...JobDetails?jobId=116074) still collide: add a short hash of the whole link
const idCount2 = {}; out.forEach(r => { idCount2[r.id] = (idCount2[r.id] || 0) + 1; });
const hash = u => [...u].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
out.forEach(r => { if (idCount2[r.id] > 1) r.id += '-' + hash(r.url); });
const dupIds = out.map(r => r.id).filter((id, i, a) => a.indexOf(id) !== i);
if (dupIds.length) console.warn('Roles still sharing an id (one In/Out button would tick them all):', [...new Set(dupIds)]);
// logos for firms the site has no picture of yet: find the firm's website (from the posting, app.js, or Clearbit's name lookup),
// save its logo from logo.dev into logos/, and point the role at it. Firms with no match keep their letter tile.
// Clearbit's suggest endpoint only gives the name -> domain; the picture itself comes from logo.dev with the site's own key.
try {
  const app = readFileSync(here('./app.js'), 'utf8');
  const obj = re => { const m = app.match(re); return m ? Function(`return ${m[1]}`)() : {}; };
  const LOGO_FILES = obj(/const LOGO_FILES = (\{[\s\S]*?\});/), DOMAINS = obj(/const DOMAINS = (\{[\s\S]*?\});/);
  const key = (app.match(/logoKey:\s*'(pk_[^']+)'/) || [])[1];
  const { existsSync, mkdirSync } = await import('node:fs');
  mkdirSync(here('./logos/'), { recursive: true });
  const lookup = async name => {
    for (const q of [name, name.replace(/\s*\(.*?\)\s*/g, ' ').trim()]) {
      const r = await fetch(`https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(q)}`).then(r => r.ok ? r.json() : []).catch(() => []);
      const hit = r.find(c => c.domain && fits(c.name, name));
      if (hit) return hit.domain;
    }
  };
  // "RHB Bank", "CGS International Securities Pte Ltd" etc. reuse the logo already saved for "RHB", "CGS International"
  const STOP = /\b(bank|berhad|bhd|group|holdings?|limited|ltd|pte|plc|inc|llc|corp(oration)?|co|company|singapore|sg|asia|securities)\b/g;
  const nameKey = n => n.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/&/g, 'and').replace(/[^a-z0-9 ]/g, ' ').replace(STOP, ' ').replace(/\s+/g, ' ').trim();
  // a suggested company only counts if every word of its name is in the firm's name: "Keppel" must not match "Keppel Dental"
  const fits = (c, n) => { const w = nameKey(n).split(' '); return nameKey(c).split(' ').every(x => x && w.includes(x)); };
  if (fits('Keppel Dental', 'Keppel (Fund Management & Investment)') || !fits('KEPPEL LTD', 'Keppel (Fund Management & Investment)') || !fits('RHB Bank Berhad', 'RHB')) throw new Error('fits() check failed');
  const known = {};
  for (const [n, f] of Object.entries(LOGO_FILES)) if (nameKey(n).length > 2) known[nameKey(n)] ??= f;
  const { find } = await import('./logo-find.mjs');
  const done = {}, missing = [];
  for (const r of out) {
    if (LOGO_FILES[r.firm]) continue;
    if (!(r.firm in done)) {
      const base = `logos/${slug(r.firm)}`;
      done[r.firm] = known[nameKey(r.firm)] || ['png', 'jpg', 'svg', 'webp'].map(e => `${base}.${e}`).find(f => existsSync(here(`./${f}`))) || null;
      const domain = !done[r.firm] && key && (DOMAINS[r.firm] || r.domain || await lookup(r.firm));
      if (domain) {
        // logo.dev, then the firm's own site icon / header logo, then Google's favicon cache
        const got = await find(`https://${domain}`, key).catch(() => null);
        if (got) { const file = `${base}.${got[1]}`; writeFileSync(here(`./${file}`), got[0]); done[r.firm] = file; console.log(`logo: ${r.firm} <- ${domain}`); }
        else console.log(`logo: ${r.firm} (${domain}) none found`);
      }
      // no website logo: the company logo from its LinkedIn job card
      const pic = !done[r.firm] && out.find(o => o.firm === r.firm && o.pic)?.pic;
      if (pic) {
        const res = await fetch(pic).catch(() => null);
        if (res?.ok) { const file = `${base}.png`; writeFileSync(here(`./${file}`), Buffer.from(await res.arrayBuffer())); done[r.firm] = file; console.log(`logo: ${r.firm} <- LinkedIn`); }
      }
      if (!done[r.firm]) missing.push(r.firm);
    }
    if (done[r.firm]) r.logo = done[r.firm];
  }
  // firms still on a letter tile: shown as a warning on the Actions run and in its summary
  if (missing.length) {
    console.log(`::warning::No logo found for: ${missing.join(', ')}`);
    if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `### Firms without a logo\n${missing.map(f => `- ${f}`).join('\n')}\n`, { flag: 'a' });
  }
} catch (e) { console.log(`logos skipped (${e.message})`); }

out.forEach(r => delete r.pic);
writeFileSync(process.env.OUT || here('./jobs.json'), JSON.stringify({ updated: new Date().toISOString(), roles: out }, null, 1));
console.log(`\nWrote ${out.length} live roles to jobs.json`);
