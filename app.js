{
/* ---------- settings: edit before going live ---------- */
const CONFIG = {
  email: 'offrsingapore@gmail.com', // every on-page address and mailto link reads from this
  registerUrl: '',  // Google Form link for Offr Night sign-ups
  formEndpoint: '', // e.g. a Formspree URL so the coaching forms actually send
  supabaseUrl: 'https://brvmdhgecfulhbkabncb.supabase.co',  // Supabase project URL. Blank = tracker saved on this device only, no sign-in (see supabase/README.md)
  supabaseKey: 'sb_publishable_ScnaHw75gdmcwBIJ8fzxwQ_T2iCnqnc',  // Supabase publishable (public) key. Safe to publish: row-level security decides what each account can read
  googleSignIn: false, // true shows Continue with Google (turn on the Google provider in Supabase first)
  prepCheckoutUrl: '', // live Stripe link for the S$15 Prep Pass (CV Review, Technicals, Library). Blank = "Request to Unlock" collects emails
  fileCheckoutUrl: '', // Stripe payment link for one S$6 firm file. Leave blank until the legal read is in
  forumLive: false,   // true shows the forum; false shows "Coming Soon" (its posts are still samples)
  libraryLive: false, // true shows the interview-question catalogue and guides; false shows "Launching Soon"
  logoKey: 'pk_Q8NPdZ_FQ1Gtukav5dLFQw' // logo.dev publishable key (pk_...). Blank = letter tiles instead of logos
};
const PRICE = { file: 6 };
const AUTH = { sb: null, user: null, unlocks: new Set(), pass: false, index: {}, files: {} };
if (!CONFIG.libraryLive) document.documentElement.classList.add('lib-soon');
if (!CONFIG.forumLive) document.documentElement.classList.add('forum-soon');

/* ---------- smooth scroll (Lenis 1.3.29, loaded from unpkg in index.html) ----------
   One driver: autoRaf. Hash links are left to our own router (no `anchors`), so views still swap.
   allowNestedScroll keeps the event dialog, dropdown menus and wide tables scrolling on their own.
   Reduced motion: Lenis turns smoothing off by itself (respectReducedMotion default). If the CDN fails, the page scrolls natively. */
const lenis = window.Lenis ? new Lenis({ autoRaf: true, allowNestedScroll: true, autoToggle: true, stopInertiaOnNavigate: true }) : null;
const toTop = () => lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0);

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Title Case for labels and headings; acronyms (IB, DCF, NUS) stay as they are */
const SMALL = /^(a|an|and|as|at|but|by|for|in|into|of|on|or|the|to|vs|via|with|from|per)$/i;
const tc = s => { const str = String(s), last = str.search(/[A-Za-z][\w'’&.]*[^A-Za-z]*$/); return str.replace(/[A-Za-z][\w'’&.]*/g, (w, i) => (i > 0 && i !== last && SMALL.test(w)) ? w.toLowerCase() : (w.length > 1 && w === w.toUpperCase()) ? w : w[0].toUpperCase() + w.slice(1)); };
/* tidy names and titles from job feeds: no shouting, no "PTE. LTD.", no [tags] */
const tidyName = s => {
  let t = String(s || '').replace(/^\s*\[[^\]]*\]\s*/, '').replace(/[\s,]*\b(pte\.?\s*ltd\.?|private limited|limited|ltd\.?)\s*$/i, '').trim();
  if (t.length > 4 && t === t.toUpperCase()) t = t.toLowerCase().replace(/[a-z][a-z'&.-]*/g, w => ACRONYMS.test(w) || !(/[aeiouy]/.test(w) || w.length > 4) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1));
  return t.replace(/ Of /g, ' of ').replace(/ And /g, ' and ').replace(/ The /g, ' the ');
};
/* one display name per firm, and acronyms that must stay in capitals */
const FIRM_ALIAS = { 'Eza Hill Property Management': 'EZA Hill', 'Eza Hill': 'EZA Hill', 'The Bank of Nova Scotia': 'Scotiabank', 'ScotiaBank': 'Scotiabank', 'CapitaLand Investment Limited (CLI)': 'CapitaLand', 'Macquarie Group': 'Macquarie Capital', 'Citic Clsa': 'CLSA', 'CITIC CLSA': 'CLSA', 'CGS International Securities': 'CGS International', 'Bank Of China': 'Bank of China' };
const ACRONYMS = /^(citic|clsa|kpmg|hsbc|ubs|dbs|ocbc|uob|gic|kkr|tpg|cvc|eqt|ey|pwc|bnp|smbc|mufg|cdpq|icbc|abn|ing|jsw|sgx|mas|esr|stt|gdc)$/i;
// how firms spell their own names, whatever case a feed sends (keep app.js and fetch-jobs.mjs the same)
const BRANDS = ['KKR', 'MFS', 'PIMCO', 'BlackRock', 'CapitaLand', 'DigitalBridge', 'IQ-EQ', 'TNB Aura', 'TRIREC', 'HKDAG', 'ENGIE', 'LUCA SGP', 'ANEXT', 'ADDX', 'EY', 'ExxonMobil', 'StashAway', 'M-DAQ', 'SemiAnalysis', 'BlueOrchard', 'ExodusPoint', 'PineBridge', 'GrandWay', 'AIA', 'ANZ', 'AXA', 'BBVA', 'BDO', 'BNY', 'CBRE', 'CGS', 'CICC', 'CIMB', 'CITIC', 'CLSA', 'CVC', 'DBS', 'DNB', 'DWS', 'EFG', 'EQT', 'ESR', 'FTI', 'GIC', 'GLP', 'GXS', 'HSBC', 'ICBC', 'ICG', 'JLL', 'KPMG', 'LBBW', 'LGT', 'MUFG', 'OCBC', 'OMERS', 'OUE', 'PGIM', 'PwC', 'QCP', 'RBC', 'REIT', 'RHB', 'RWE', 'SMBC', 'TPG', 'TRIVE', 'UBP', 'UBS', 'UOB'];
const BRAND_RX = new RegExp(`(?<![\\w.])(?:${BRANDS.join('|')})(?![\\w])`, 'gi'), BRAND_BY = Object.fromEntries(BRANDS.map(b => [b.toLowerCase(), b]));
const brand = s => s.replace(BRAND_RX, w => BRAND_BY[w.toLowerCase()]);
const firmName = s => { const t = tidyName(s); return brand(FIRM_ALIAS[t] || FIRM_ALIAS[s] || t); };
/* feed titles like "2026 | APEJ | Singapore | FICC Sales | Off-Cycle Internship": keep the role parts */
const roleTitle = s => {
  let t = String(s || '');
  if (t.includes('|')) t = t.split('|').map(x => x.trim()).filter(x => x && !/^(\d{4}|apej|apac|asia|emea|singapore|hong kong|sg|hk)$/i.test(x)).join(' – ');
  return tc(tidyName(t.replace(/\boff-?cycle\b/ig, 'Off-Cycle').replace(/\s*\/\s*/g, '/').replace(/\s+[-—]\s+/g, ' – ').replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*-\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, '$1–$2')));
};
/* the board is for finance roles: drop non-finance employers and roles, fix firm size for the big banks */
const NOT_FINANCE_FIRM = /^(salesforce|stripe|danone|sinochem|etonhouse|global schools|accountant-general|lvmh|ingredion|ihg|coliwoo|carousell|everise|bitdeer|digital realty|raydian|fast-p|torchcast)/i;
const NOT_FINANCE_ROLE = /\b(audit|actuar|tax\b|accounts payable|teacher|pre-?school|marketing|human resources?|talent attraction|\bhr\b|legal|software|developer|engineer|collections|technical operations|it intern|infrastructure|applications specialist|enterprise data|data centre|experienced professionals)/i;
const BAD_TITLE = /(\breq|^\d{4} internship)\s*$|\(2026 graduates\)/i;   // truncated feed titles
const isFinanceRole = r => !NOT_FINANCE_FIRM.test(r.firm || '') && !NOT_FINANCE_ROLE.test(r.title || '') && !BAD_TITLE.test(String(r.title || '').trim());
const LARGE_FIRMS = /^(hsbc|standard chartered|credit agricole|deutsche bank|kpmg|deloitte|ey|pwc|ubs|bnp paribas|barclays|citi|j\.p\. morgan|goldman sachs|morgan stanley|bank of america|nomura|mizuho|smbc|mufg|dbs|ocbc|uob|macquarie|scotiabank|the bank of nova scotia|bank of china|blackrock|blackstone|kkr|gic|temasek|point72|citadel|jane street|optiver|imc|flow traders|jump trading|hudson river|tower research|squarepoint|exoduspoint|schonfeld|balyasny|fidelity|allianz|nuveen|general atlantic|cvc|bloomberg)/i;
const PB_ROLE = /private bank|wealth|family office/i;
const tierOf = r => LARGE_FIRMS.test(r.firm || '') ? 'L' : r.tier;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const DAY = 864e5;
const today = new Date(); today.setHours(0, 0, 0, 0);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = n => iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + n));
const daysTo = s => Math.round((parse(s) - today) / DAY);
const fmt = (s, o) => parse(s).toLocaleDateString('en-SG', o);
const short = s => fmt(s, { day: 'numeric', month: 'short' });
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const LOGO_COLS = ['#1E1B18', '#3A3430', '#5C554D', '#1F6B4A', '#0F3D2A'];
const initials = n => n.replace(/&|\./g, ' ').split(/\s+/).filter(w => /^[A-Za-z0-9]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
/* Firm logos. With CONFIG.logoKey set, logos load from logo.dev by each firm's web domain.
   A file in logos/ listed in LOGO_FILES wins over that. Anything missing or failing gets a letter tile. */
const LOGO_FILES = {
  "Grant Thornton Singapore": "logos/grant-thornton-singapore.png",
  "BDO Singapore": "logos/bdo-singapore.png",
  "Eastern Epic Capitals": "logos/eastern-epic-capitals.png",
  "Citadel": "logos/citadel.png",
  "Citadel Securities": "logos/citadel-securities.png",
  "Millennium": "logos/millennium.png",
  "FengHe Fund Management": "logos/fenghe.png",
  "Susquehanna (SIG)": "logos/susquehanna-sig.png",
  "Schonfeld": "logos/schonfeld.png",
  "Acrophyte Hospitality": "logos/acrophyte-hospitality.png",
  "Atlas Asset Management": "logos/atlas-asset-management.png",
  "Aurigin Capital Management": "logos/aurigin-capital-management.png",
  "Azure Capital": "logos/azure-capital.png",
  "Crest Capital Asia": "logos/crest-capital-asia.jpg",
  "Franklin Medici Fund Management": "logos/franklin-medici-fund-management.jpg",
  "Lighthouse Advisors": "logos/lighthouse-advisors.png",
  "Mirae Asset Securities": "logos/mirae-asset-securities.png",
  "Modular Asset Management": "logos/modular-asset-management.jpg",
  "Naga Capital Partners": "logos/naga-capital-partners.jpg",
  "Nordea Asset Management Singapore": "logos/nordea-asset-management-singapore.png",
  "OneApex": "logos/oneapex.png",
  "One Hill Capital": "logos/one-hill-capital.png",
  "OUE REIT": "logos/oue-reit.png",
  "OWW Capital Partners": "logos/oww-capital-partners.png",
  "Polymer Capital Management": "logos/polymer-capital-management.jpg",
  "Prime Asia Asset Management": "logos/prime-asia-asset-management.png",
  "PrimeMovers Equity": "logos/primemovers-equity.png",
  "Q Investment Partners": "logos/q-investment-partners.png",
  "Red Beacon Asset Management": "logos/red-beacon-asset-management.png",
  "Regal Funds Management": "logos/regal-funds-management.jpg",
  "RHT Group of Companies": "logos/rht-group-of-companies.png",
  "Serenity Capital Management": "logos/serenity-capital-management.jpg",
  "Singapore Consortium Investment Management": "logos/singapore-consortium-investment-management.jpg",
  "Spectra FX Solutions": "logos/spectra-fx-solutions.png",
  "StateSquare Capital": "logos/statesquare-capital.webp",
  "Sundaram Asset Management Singapore": "logos/sundaram-asset-management-singapore.png",
  "Sunrate": "logos/sunrate.png",
  "Swiss-Asia": "logos/swiss-asia.png",
  "Symphony International Holdings": "logos/symphony-international-holdings.png",
  "The Rohatyn Group": "logos/the-rohatyn-group.jpg",
  "TNT Global Capital": "logos/tnt-global-capital.jpg",
  "Trust Chain Partners": "logos/trust-chain-partners.jpg",
  "Valverde Investment Partners": "logos/valverde-investment-partners.jpg",
  "BHG Retail REIT": "logos/bhg-retail-reit.jpg",
  "Eu Capital": "logos/eu-capital.jpg",
  "Eureka Investment Group": "logos/eureka-investment-group.jpg",
  "Southern Capital Group": "logos/southern-capital-group.jpg",
  "Seatown": "logos/seatown-holdings-international.png",
  "Hermes GPE": "logos/hermes-gpe.png",
  "Pinpoint Asset Management": "logos/pinpoint-asset-management.png",
  "Motion Ventures": "logos/motion-ventures.png",
  "Primavera Capital Group": "logos/primavera-capital-group.png",
  "Plenary Group": "logos/plenary-group.png",
  "Quantum Asset Management": "logos/quantum-asset-management.png",
  "Rainforest Research": "logos/rainforest-research.png",
  "NewMargin Ventures": "logos/newmargin-ventures.png",
  "Oriens Asset Management": "logos/oriens-asset-management.png",
  "Nippon Life India Asset Management Singapore": "logos/nippon-life-india-asset-management-singapore.png",
  "SeedRock Asia": "logos/seedrock-asia.png",
  "SRF": "logos/srf.png",
  "Synergy Financial Advisers": "logos/synergy-financial-advisers.png",
  "Sriwijaya Capital": "logos/sriwijaya-capital.png",
  "Anlian Capital": "logos/anlian-capital.png",
  "Brandes Investment Partners": "logos/brandes-investment-partners.png",
  "Bits x Bites": "logos/bits-x-bites.png",
  "BitRock Capital": "logos/bitrock-capital.png",
  "Boyu Capital": "logos/boyu-capital.png",
  "Bravestandard": "logos/bravestandard.png",
  "BAQ Capital Partners": "logos/baq-capital-partners.png",
  "Blue Ashva Capital": "logos/blue-ashva-capital.png",
  "BNI Securities": "logos/bni-securities.png",
  "Brahman Capital Management": "logos/brahman-capital-management.png",
  "British and Malayan Trustees": "logos/british-and-malayan-trustees.png",
  "Brilliance Alpha Asset Management": "logos/brilliance-alpha-asset-management.png",
  "BSQ Capital Partners": "logos/bsq-capital-partners.png",
  "CDH Investments": "logos/cdh-investments.png",
  "Caldera Pacific": "logos/caldera-pacific.png",
  "Centrum Capital": "logos/centrum-capital.png",
  "China Renaissance": "logos/china-renaissance.png",
  "Committed Advisors": "logos/committed-advisors.png",
  "Chartered Asset Management": "logos/chartered-asset-management.png",
  "CenterSquare Investment Management": "logos/centersquare-investment-management.png",
  "Claremont Partners": "logos/claremont-partners.png",
  "CDL Hospitality Trusts": "logos/cdl-hospitality-trusts.png",
  "CoBank": "logos/cobank.png",
  "Conduit Group": "logos/conduit-group.png",
  "CMB International Capital": "logos/cmb-international-capital.png",
  "Clifford Capital": "logos/clifford-capital.png",
  "Churchill Capital": "logos/churchill-capital.png",
  "Clearwater Capital": "logos/clearwater-capital.png",
  "Convera": "logos/convera.png",
  "DEG Deutsche Investitions und Entwicklungsgesellschaft": "logos/deg-deutsche-investitions-und-entwicklungsgesellschaft.png",
  "Eightstone": "logos/eightstone.png",
  "E Fund Management": "logos/e-fund-management.png",
  "Digital Core REIT": "logos/digital-core-reit.png",
  "Daiwa Capital Markets Singapore": "logos/daiwa-capital-markets-singapore.png",
  "EastBridge Partners": "logos/eastbridge-partners.png",
  "Crescere Asset Management": "logos/crescere-asset-management.png",
  "CSF Ventures": "logos/csf-ventures.png",
  "Corona Asset Management": "logos/corona-asset-management.png",
  "EASTvine Capital": "logos/eastvine-capital.png",
  "Daiwa House Logistics Trust": "logos/daiwa-house-logistics-trust.png",
  "Delphic Capital Partners": "logos/delphic-capital-partners.png",
  "Crossinvest Asia": "logos/crossinvest-asia.png",
  "DH Wealth Management": "logos/dh-wealth-management.png",
  "Export-Import Bank of India": "logos/export-import-bank-of-india.png",
  "ExodusPoint Capital Management": "logos/exoduspoint-capital-management.png",
  "Far East Hospitality Trust": "logos/far-east-hospitality-trust.png",
  "ESR Group": "logos/esr-group.png",
  "Essentia Partners": "logos/essentia-partners.png",
  "ESR REIT": "logos/esr-reit.png",
  "Figurati Capital": "logos/figurati-capital.png",
  "Evolve Capital Advisory": "logos/evolve-capital-advisory.png",
  "Elara Capital": "logos/elara-capital.png",
  "Farrer Wealth Advisors": "logos/farrer-wealth-advisors.png",
  "Emerald Technology Ventures": "logos/emerald-technology-ventures.png",
  "Engineers Gate": "logos/engineers-gate.png",
  "Enam Asset Management": "logos/enam-asset-management.png",
  "Finalto Group": "logos/finalto-group.png",
  "First Trust Global Portfolios": "logos/first-trust-global-portfolios.png",
  "Foundation Private Equity": "logos/foundation-private-equity.png",
  "Flexstone Partners": "logos/flexstone-partners.png",
  "First Degree Global Asset Management": "logos/first-degree-global-asset-management.png",
  "Foord Asset Management": "logos/foord-asset-management.png",
  "Frasers Centrepoint Trust": "logos/frasers-centrepoint-trust.png",
  "Fullerton Fund Management": "logos/fullerton-fund-management.png",
  "Firmus Capital": "logos/firmus-capital.png",
  "First Real Estate Investment Trust": "logos/first-real-estate-investment-trust.png",
  "Frontier Tech Capital": "logos/frontier-tech-capital.png",
  "Fleur Capital": "logos/fleur-capital.png",
  "First Plus Financial Holdings": "logos/first-plus-financial-holdings.png",
  "Fraxtor": "logos/fraxtor.png",
  "Fosun Hive Capital Management": "logos/fosun-hive-capital-management.png",
  "Fortress Investment Management": "logos/fortress-investment-management.png",
  "Guotai Junan International": "logos/guotai-junan-international.png",
  "Greystar Worldwide": "logos/greystar-worldwide.png",
  "Golden Hill Asset Management": "logos/golden-hill-asset-management.png",
  "Good Startup": "logos/good-startup.png",
  "GokuTech": "logos/gokutech.png",
  "Funding Societies": "logos/funding-societies.png",
  "Fuzsion Capital": "logos/fuzsion-capital.png",
  "Golden Equator Capital": "logos/golden-equator-capital.png",
  "Global Evolution Asset Management": "logos/global-evolution-asset-management.png",
  "Gateway Partners": "logos/gateway-partners.png",
  "Graticule Asset Management Asia": "logos/graticule-asset-management-asia.png",
  "Gallium Investment": "logos/gallium-investment.png",
  "FundON": "logos/fundon.png",
  "G Capital Partners": "logos/g-capital-partners.png",
  "Gryphus Capital Group": "logos/gryphus-capital-group.png",
  "GYC Financial Advisory": "logos/gyc-financial-advisory.png",
  "Makrana Capital Management": "logos/makrana-capital-management.png",
  "JMC Capital Asset Management Singapore": "logos/jmc-capital-asset-management-singapore.svg",
  "Heritage Capital Management": "logos/heritage-capital-management.png",
  "Modus Partners": "logos/modus-partners.png",
  "Himension Capital": "logos/himension-capital.png",
  "Hillhouse Investment": "logos/hillhouse-investment.png",
  "Haven Capital": "logos/haven-capital.png",
  "MKP Capital Management": "logos/mkp-capital-management.png",
  "Mitsui Bussan Pana Harrison": "logos/mitsui-bussan-pana-harrison.png",
  "ION Insurance Brokers": "logos/ion-insurance-brokers.jpg",
  "Haitong International Securities Group": "logos/haitong-international-securities-group.png",
  "Helios Capital Management": "logos/helios-capital-management.png",
  "Motilal Oswal Financial Services": "logos/motilal-oswal-financial-services.png",
  "Nalanda Capital": "logos/nalanda-capital.png",
  "Odyssey Group": "logos/odyssey-group.webp",
  "Octave Capital": "logos/octave-capital.png",
  "Nanhua Singapore": "logos/nanhua-singapore.png",
  "Nandha Capital": "logos/nandha-capital.png",
  "Nuvest Capital": "logos/nuvest-capital.png",
  "Nittan Capital": "logos/nittan-capital.png",
  "Mount Logan Capital": "logos/mount-logan-capital.webp",
  "Nuevo Asia Capital": "logos/nuevo-asia-capital.svg",
  "Pharos Asset Management": "logos/pharos-asset-management.png",
  "Peak Capital Management": "logos/peak-capital-management.png",
  "Pilgrim Partners Asia": "logos/pilgrim-partners-asia.webp",
  "Pangaea Alternative Advisors": "logos/pangaea-alternative-advisors.webp",
  "PC Financial SG": "logos/pc-financial-sg.png",
  "Perseverance Asset Management": "logos/perseverance-asset-management.png",
  "Quantos Capital": "logos/quantos-capital.webp",
  "Progress Asia Capital and Advisors": "logos/progress-asia-capital-and-advisors.png",
  "Quantedge": "logos/quantedge.svg",
  "PruLev Capital": "logos/prulev-capital.png",
  "Quarz Capital": "logos/quarz-capital.png",
  "Red Oak Capital": "logos/red-oak-capital.png",
  "Qiming Venture Partners": "logos/qiming-venture-partners.svg",
  "Privium Fund Management": "logos/privium-fund-management.png",
  "Saison Capital": "logos/saison-capital.png",
  "Rhicon Currency Management": "logos/rhicon-currency-management.png",
  "SC Capital Partners": "logos/sc-capital-partners.png",
  "Seviora Capital": "logos/seviora-capital.png",
  "Silverdale Capital": "logos/silverdale-capital.png",
  "RV Capital Management": "logos/rv-capital-management.svg",
  "SC Oscar Fund Management": "logos/sc-oscar-fund-management.png",
  "SFP Asset Management": "logos/sfp-asset-management.png",
  "SBI Ven Capital": "logos/sbi-ven-capital.png",
  "S Cube": "logos/s-cube.png",
  "StashAway": "logos/stashaway.png",
  "Southern Ridges Capital": "logos/southern-ridges-capital.jpg",
  "Sistema Asia Capital": "logos/sistema-asia-capital.png",
  "Stone Harbor Investment Partners": "logos/stone-harbor-investment-partners.png",
  "TAEL Partners": "logos/tael-partners.png",
  "Tetsujin Asset Management": "logos/tetsujin-asset-management.jpg",
  "Tan Phi Funds Management": "logos/tan-phi-funds-management.png",
  "Ternary Fund Management": "logos/ternary-fund-management.png",
  "Synaptic Partner": "logos/synaptic-partner.png",
  "Swiss Asia Capital": "logos/swiss-asia-capital.jpg",
  "Tantallon Capital Advisors": "logos/tantallon-capital-advisors.jpg",
  "Taurus Wealth": "logos/taurus-wealth.webp",
  "Symmetry Investments": "logos/symmetry-investments.svg",
  "VisionStone Investment": "logos/visionstone-investment.png",
  "22Health Ventures": "logos/22health-ventures.png",
  "ABC Arbitrage": "logos/abc-arbitrage.png",
  "Accelerating Asia": "logos/accelerating-asia.png",
  "500 Global": "logos/500-global.png",
  "Abacus Asia Wealth Management": "logos/abacus-asia-wealth-management.png",
  "A2Z Private Capital": "logos/a2z-private-capital.png",
  "Abound Capital": "logos/abound-capital.png",
  "Acres100 Capital Management": "logos/acres100-capital-management.png",
  "Acore Capital Investments": "logos/acore-capital-investments.png",
  "42 Wealth Management": "logos/42-wealth-management.png",
  "3D Investment Partners": "logos/3d-investment-partners.png",
  "8F Asset Management": "logos/8f-asset-management.png",
  "8 Capital Asset Management": "logos/8-capital-asset-management.png",
  "Acorn International Network": "logos/acorn-international-network.png",
  "Acre Capital": "logos/acre-capital.png",
  "AgFunder": "logos/agfunder.png",
  "AlphaGen Venture Capital": "logos/alphagen-venture-capital.png",
  "AIP Investment Partners": "logos/aip-investment-partners.png",
  "Alpha Alternatives": "logos/alpha-alternatives.png",
  "Aggregate Asset Management": "logos/aggregate-asset-management.png",
  "AIMS APAC REIT": "logos/aims-apac-reit.png",
  "ADM Investor Services": "logos/adm-investor-services.png",
  "AEW": "logos/aew.png",
  "ACV Capital": "logos/acv-capital.png",
  "AIGF Advisors": "logos/aigf-advisors.png",
  "Alpha Advisory": "logos/alpha-advisory.png",
  "Albizia Capital": "logos/albizia-capital.png",
  "Aglaia Family Office": "logos/aglaia-family-office.png",
  "AGT Partners": "logos/agt-partners.png",
  "Affirma Capital": "logos/affirma-capital.png",
  "Arborvitae Capital": "logos/arborvitae-capital.png",
  "Amova Asset Management": "logos/amova-asset-management.png",
  "Arbor Ventures": "logos/arbor-ventures.png",
  "Alpha Quest": "logos/alpha-quest.png",
  "APS Asset Management": "logos/aps-asset-management.png",
  "Amicorp Group": "logos/amicorp-group.png",
  "AlTi Tiedemann Global": "logos/alti-tiedemann-global.png",
  "Arabesque": "logos/arabesque.png",
  "Analog Capital": "logos/analog-capital.png",
  "Alpha Intelligence Capital": "logos/alpha-intelligence-capital.png",
  "Aravest": "logos/aravest.png",
  "Antares Ventures": "logos/antares-ventures.png",
  "Alpha JWC Ventures": "logos/alpha-jwc-ventures.png",
  "APAC Family Office": "logos/apac-family-office.png",
  "Arcane Capital Advisors": "logos/arcane-capital-advisors.png",
  "Arrowpoint Investment Partners": "logos/arrowpoint-investment-partners.png",
  "Arta Finance": "logos/arta-finance.png",
  "Artesian": "logos/artesian.png",
  "Arisaig Partners": "logos/arisaig-partners.png",
  "Aristagora Asset Management": "logos/aristagora-asset-management.png",
  "Aregence Capital Management": "logos/aregence-capital-management.png",
  "Arkenomics Capital": "logos/arkenomics-capital.png",
  "Arki Finance": "logos/arki-finance.png",
  "Ninety One Asia": "logos/ninety-one-asia.png",
  "AR Capital": "logos/ar-capital.png",
  "Arohi Asset Management": "logos/arohi-asset-management.png",
  "ARK Wealth Management Singapore": "logos/ark-wealth-management-singapore.png",
  "ArchCap": "logos/archcap.png",
  "Archipelago Capital Partners": "logos/archipelago-capital-partners.png",
  "Ascend Wealth": "logos/ascend-wealth.png",
  "Armour Asset Management": "logos/armour-asset-management.png",
  "Asia Partners": "logos/asia-partners.png",
  "Ascertis Credit": "logos/ascertis-credit.png",
  "Ashmore Group": "logos/ashmore-group.png",
  "Aura Group": "logos/aura-group.png",
  "Auric Group": "logos/auric-group.png",
  "August One": "logos/august-one.png",
  "Astignes Capital Asia": "logos/astignes-capital-asia.png",
  "Astrid First Wealth Advisory": "logos/astrid-first-wealth-advisory.png",
  "August Global Partners": "logos/august-global-partners.png",
  "Auspac Investment Management": "logos/auspac-investment-management.png",
  "AT Asset Management": "logos/at-asset-management.png",
  "Aspire FT": "logos/aspire-ft.png",
  "Asia Growth Capital Advisors": "logos/asia-growth-capital-advisors.png",
  "Avendus Group": "logos/avendus-group.png",
  "Azimut Investment Management Singapore": "logos/azimut-investment-management-singapore.png",
  "AXSA Investment Partners": "logos/axsa-investment-partners.png",
  "B and I Capital": "logos/b-and-i-capital.png",
  "Banjaran Asset Management": "logos/banjaran-asset-management.png",
  "Avanda Investment Management": "logos/avanda-investment-management.png",
  "Bankside Capital": "logos/bankside-capital.png",
  "Azalea Asset Management": "logos/azalea-asset-management.png",
  "Axiom Asia Private Capital": "logos/axiom-asia-private-capital.png",
  "Azura Partners": "logos/azura-partners.png",
  "Avenue Capital Group": "logos/avenue-capital-group.png",
  "Avallis Investments": "logos/avallis-investments.png",
  "AV Capital": "logos/av-capital.png",
  "Avrio Wealth": "logos/avrio-wealth.png",
  "AVM Capital": "logos/avm-capital.png",
  "B Capital Group": "logos/b-capital-group.png",
  "Blair Road Capital": "logos/blair-road-capital.png",
  "Bonham Investments": "logos/bonham-investments.png",
  "Blackforest Global Management": "logos/blackforest-global-management.png",
  "Blauwpark Partners": "logos/blauwpark-partners.png",
  "BlueRed Partners": "logos/bluered-partners.png",
  "BigFundr": "logos/bigfundr.png",
  "Blue Ocean Invest": "logos/blue-ocean-invest.png",
  "Blue Altitude Capital": "logos/blue-altitude-capital.png",
  "Banque Transatlantique": "logos/banque-transatlantique.png",
  "BPI Wealth Singapore": "logos/bpi-wealth-singapore.png",
  "CapBridge": "logos/capbridge.jpg",
  "Brain Too Free Ventures": "logos/brain-too-free-ventures.jpg",
  "Cambridge RE Partners": "logos/cambridge-re-partners.png",
  "CAP 1 Financial Group": "logos/cap-1-financial-group.png",
  "BPI Financial Group": "logos/bpi-financial-group.png",
  "Bordier": "logos/bordier.png",
  "BugleRock Capital": "logos/buglerock-capital.png",
  "Cento Ventures": "logos/cento-ventures.png",
  "Capitale Ventures": "logos/capitale-ventures.jpg",
  "Centiva Capital": "logos/centiva-capital.png",
  "Catalyst Funds Management": "logos/catalyst-funds-management.png",
  "Cerebrium Capital": "logos/cerebrium-capital.png",
  "Charlie Chan Capital Partners": "logos/charlie-chan-capital-partners.png",
  "Caygan Capital": "logos/caygan-capital.png",
  "Capritaur Ventures": "logos/capritaur-ventures.png",
  "Chartered Investment Managers": "logos/chartered-investment-managers.png",
  "Capsquare Asia": "logos/capsquare-asia.jpg",
  "CenterBook Partners": "logos/centerbook-partners.png",
  "Chicago Global Capital": "logos/chicago-global-capital.png",
  "CMG Wealth Management": "logos/cmg-wealth-management.png",
  "Clime Capital Management": "logos/clime-capital-management.jpg",
  "Circulate Capital": "logos/circulate-capital.png",
  "CMIA Capital Partners": "logos/cmia-capital-partners.png",
  "City of London Investment Management": "logos/city-of-london-investment-management.png",
  "Coalition Capital Partners": "logos/coalition-capital-partners.png",
  "Chocolate Finance": "logos/chocolate-finance.png",
  "Chiliogon Asia": "logos/chiliogon-asia.png",
  "Crestwave Capital": "logos/crestwave-capital.png",
  "Cornerpiece Capital Partners": "logos/cornerpiece-capital-partners.png",
  "CP Global Asset Management": "logos/cp-global-asset-management.png",
  "CW Asset Management": "logos/cw-asset-management.jpg",
  "Convex Strategies": "logos/convex-strategies.jpg",
  "Corum Butler": "logos/corum-butler.png",
  "Dacheng Capital Management": "logos/dacheng-capital-management.png",
  "Covenant Capital": "logos/covenant-capital.jpg",
  "DeltaFlex Capital Management": "logos/deltaflex-capital-management.png",
  "DA Financial Service": "logos/da-financial-service.png",
  "Eastern Epic Capitals ([easternepic.vc](https://www.easternepic.vc/coming-soon-03))": "logos/eastern-epic-capitals-easternepic-vc-https-www-easternepic-vc-coming-soon-03.png",
  "DSG Consumer Partners": "logos/dsg-consumer-partners.png",
  "DCG Capital": "logos/dcg-capital.png",
  "Ericsenz Capital": "logos/ericsenz-capital.png",
  "EuroFin Asia": "logos/eurofin-asia.png",
  "eToro": "logos/etoro.png",
  "Euro Asia Asset Management": "logos/euro-asia-asset-management.png",
  "Evia Capital Partners": "logos/evia-capital-partners.png",
  "Enova Capital Management": "logos/enova-capital-management.png",
  "Elite UK REIT": "logos/elite-uk-reit.png",
  "Emplify Capital Partners": "logos/emplify-capital-partners.png",
  "EXS Capital": "logos/exs-capital.png",
  "Expara": "logos/expara.jpg",
  "Farquhar Venture Capital": "logos/farquhar-venture-capital.png",
  "Farallon Capital Management": "logos/farallon-capital-management.png",
  "FAO Partners": "logos/fao-partners.png",
  "Finapac Capital": "logos/finapac-capital.png",
  "Finexis Asset Management": "logos/finexis-asset-management.png",
  "Financial Alliance": "logos/financial-alliance.png",
  "Fintonia Group": "logos/fintonia-group.png",
  "Four Seasons Asia Investment": "logos/four-seasons-asia-investment.png",
  "First Sentier Investors": "logos/first-sentier-investors.png",
  "Fitch Ratings": "logos/fitch-ratings.png",
  "Foundational Capital": "logos/foundational-capital.png",
  "Galilee Investment Management": "logos/galilee-investment-management.jpg",
  "Foxmont Capital Partners": "logos/foxmont-capital-partners.png",
  "FundedHere": "logos/fundedhere.png",
  "FundBridge Capital": "logos/fundbridge-capital.png",
  "Future Standard": "logos/future-standard.png",
  "Fund for Sustainability and Energy": "logos/fund-for-sustainability-and-energy.png",
  "Fuchs Capital Partners": "logos/fuchs-capital-partners.png",
  "FXHB Asset Management": "logos/fxhb-asset-management.png",
  "GAO Capital": "logos/gao-capital.png",
  "Genesis Alternative Ventures": "logos/genesis-alternative-ventures.png",
  "GenInnov": "logos/geninnov.png",
  "Generations Asset Management": "logos/generations-asset-management.png",
  "Gifted Group": "logos/gifted-group.png",
  "Global Brain": "logos/global-brain.png",
  "GLMX Technologies": "logos/glmx-technologies.png",
  "GEM Asset Management": "logos/gem-asset-management.png",
  "GEMS Capital": "logos/gems-capital.png",
  "Genedant Capital": "logos/genedant-capital.png",
  "IQ EQ Fund Management (Singapore)": "logos/iq-eq-fund-management-singapore.png",
  "Golden Vision Capital": "logos/golden-vision-capital.png",
  "Golden Horse Fund Management": "logos/golden-horse-fund-management.png",
  "Granite Asia": "logos/granite-asia.png",
  "GoldenTree Asset Management": "logos/goldentree-asset-management.png",
  "Grasshopper Asset Management": "logos/grasshopper-asset-management.png",
  "GTN Group Holding": "logos/gtn-group-holding.png",
  "Green Giraffe Advisory": "logos/green-giraffe-advisory.png",
  "Gulf Capital": "logos/gulf-capital.jpg",
  "Harvest Advisors": "logos/harvest-advisors.png",
  "Helicap": "logos/helicap.png",
  "Hive Ventures": "logos/hive-ventures.png",
  "HPS Investment Partners": "logos/hps-investment-partners.png",
  "Hera Capital Partners": "logos/hera-capital-partners.png",
  "Hildrics Capital": "logos/hildrics-capital.png",
  "Heliconia Capital Management": "logos/heliconia-capital-management.png",
  "HP Wealth Management": "logos/hp-wealth-management.png",
  "Havenport Investments": "logos/havenport-investments.png",
  "iCapital": "logos/icapital.png",
  "IGIS Asset Management": "logos/igis-asset-management.png",
  "iFAST Corporation": "logos/ifast-corporation.png",
  "IFS Asset Management": "logos/ifs-asset-management.png",
  "ICH Asset Management": "logos/ich-asset-management.png",
  "iGlobe Partners": "logos/iglobe-partners.png",
  "Infinity Capital Management": "logos/infinity-capital-management.png",
  "IAM Asia Capital": "logos/iam-asia-capital.png",
  "Impact Capital Asset Management": "logos/impact-capital-asset-management.png",
  "IGQ Capital": "logos/igq-capital.png",
  "Incomlend": "logos/incomlend.png",
  "Ikhlas Capital": "logos/ikhlas-capital.png",
  "Incrementum Investment Partners": "logos/incrementum-investment-partners.png",
  "InCred Global Wealth": "logos/incred-global-wealth.png",
  "Inclusif Capital": "logos/inclusif-capital.png",
  "Indies Capital Partners": "logos/indies-capital-partners.png",
  "IREIT Global": "logos/ireit-global.png",
  "Investible": "logos/investible.png",
  "Investbanq": "logos/investbanq.png",
  "IPP Financial Advisers": "logos/ipp-financial-advisers.png",
  "Instinet": "logos/instinet.png",
  "Integra Partners": "logos/integra-partners.png",
  "IP Investment Management": "logos/ip-investment-management.png",
  "Infracrowd Capital": "logos/infracrowd-capital.png",
  "InnoVen Capital": "logos/innoven-capital.png",
  "Instantiapay SG": "logos/instantiapay-sg.png",
  "Insitor Partners": "logos/insitor-partners.png",
  "Ivory Capital Asia": "logos/ivory-capital-asia.png",
  "Invisage Capital": "logos/invisage-capital.png",
  "IN Fund": "logos/in-fund.png",
  "Insurance Market": "logos/insurance-market.png",
  "Kilde": "logos/kilde.png",
  "K3 Venture Partners": "logos/k3-venture-partners.png",
  "Kendall Court": "logos/kendall-court.png",
  "Jupiter Asset Management": "logos/jupiter-asset-management.png",
  "Kaizenvest": "logos/kaizenvest.png",
  "JAFCO Investment Asia Pacific": "logos/jafco-investment-asia-pacific.png",
  "Kadita Partners": "logos/kadita-partners.png",
  "Jain Global": "logos/jain-global.png",
  "Jin Investment Management": "logos/jin-investment-management.png",
  "Javelin Wealth Management": "logos/javelin-wealth-management.png",
  "J O Hambro Capital Management": "logos/j-o-hambro-capital-management.png",
  "JCube Capital Partners": "logos/jcube-capital-partners.png",
  "JIA Asia Asset Management": "logos/jia-asia-asset-management.png",
  "Jubilee Capital Management": "logos/jubilee-capital-management.png",
  "IWC Management": "logos/iwc-management.png",
  "Koru Partners": "logos/koru-partners.png",
  "Lendlease Global Commercial REIT": "logos/lendlease-global-commercial-reit.png",
  "Kristal": "logos/kristal.png",
  "Lanchi Ventures": "logos/lanchi-ventures.png",
  "Lightspeed Venture Partners": "logos/lightspeed-venture-partners.png",
  "Klay Capital": "logos/klay-capital.png",
  "Kora Management": "logos/kora-management.png",
  "Leo Wealth": "logos/leo-wealth.png",
  "LC Capital Management": "logos/lc-capital-management.png",
  "Lighthouse Canton": "logos/lighthouse-canton.png",
  "KV Asia Capital": "logos/kv-asia-capital.png",
  "Kredens Capital": "logos/kredens-capital.png",
  "LeapFrog Investments": "logos/leapfrog-investments.png",
  "LGZ Capital": "logos/lgz-capital.png",
  "Leafgreen Capital": "logos/leafgreen-capital.png",
  "LYFE Capital": "logos/lyfe-capital.png",
  "Liquidnet Holdings": "logos/liquidnet-holdings.png",
  "Lion Global Investors": "logos/lion-global-investors.png",
  "Lumiere Capital": "logos/lumiere-capital.png",
  "Loomis Sayles": "logos/loomis-sayles.png",
  "Lingfeng Capital": "logos/lingfeng-capital.png",
  "Lion X Ventures": "logos/lion-x-ventures.png",
  "Long Bridge Securities": "logos/long-bridge-securities.png",
  "Lumens Capital Partners": "logos/lumens-capital-partners.png",
  "LYZZ Capital": "logos/lyzz-capital.png",
  "M45 Capital Partners": "logos/m45-capital-partners.png",
  "Look Capital": "logos/look-capital.png",
  "LongHash Ventures": "logos/longhash-ventures.png",
  "Lucerne Asset Management": "logos/lucerne-asset-management.png",
  "Lion Trust Singapore": "logos/lion-trust-singapore.png",
  "Marex Group": "logos/marex-group.png",
  "Madison India Capital": "logos/madison-india-capital.png",
  "Mapletree Pan Asia Commercial Trust": "logos/mapletree-pan-asia-commercial-trust.png",
  "Mawer Investment Management": "logos/mawer-investment-management.png",
  "Makers Fund": "logos/makers-fund.png",
  "M DAQ Global": "logos/m-daq-global.png",
  "Majuven": "logos/majuven.png",
  "Makara Capital": "logos/makara-capital.png",
  "MBG Capital": "logos/mbg-capital.png",
  "MainNet Capital": "logos/mainnet-capital.png",
  "MA Financial Group": "logos/ma-financial-group.png",
  "MAIORA Asset Management": "logos/maiora-asset-management.png",
  "Meridian and Saturn Capital": "logos/meridian-and-saturn-capital.png",
  "Mapletree Industrial Trust": "logos/mapletree-industrial-trust.png",
  "Mandiri Investment Management": "logos/mandiri-investment-management.png",
  "Mex Capital": "logos/mex-capital.png",
  "Meyzer Capital Management": "logos/meyzer-capital-management.png",
  "MonFX": "logos/monfx.png",
  "Monterey Capital Management": "logos/monterey-capital-management.png",
  "MW Venture Capital": "logos/mw-venture-capital.png",
  "Mindful Wealth": "logos/mindful-wealth.png",
  "Milltrust International Group": "logos/milltrust-international-group.png",
  "Muzinich": "logos/muzinich.png",
  "Namara Wealth Advisors": "logos/namara-wealth-advisors.png",
  "Navis Capital Partners": "logos/navis-capital-partners.jpg",
  "New Energy Nexus Ventures": "logos/new-energy-nexus-ventures.png",
  "Navegar": "logos/navegar.png",
  "Nanyang Investment Management": "logos/nanyang-investment-management.png",
  "New Dimensions Capital": "logos/new-dimensions-capital.png",
  "Nippon Wealth PB": "logos/nippon-wealth-pb.jpg",
  "Nech Capital": "logos/nech-capital.png",
  "N PrimePartners Capital": "logos/n-primepartners-capital.png",
  "NeoSci Ventures": "logos/neosci-ventures.webp",
  "Nuvama Group": "logos/nuvama-group.png",
  "Northwaters Capital": "logos/northwaters-capital.jpg",
  "North Rock Capital Management": "logos/north-rock-capital-management.png",
  "Novo Tellus Capital Partners": "logos/novo-tellus-capital-partners.png",
  "OANDA": "logos/oanda.png",
  "OCP Asia": "logos/ocp-asia.webp",
  "Noviscient": "logos/noviscient.png",
  "Octis Asset Management": "logos/octis-asset-management.png",
  "Oakwood and Drehem Capital": "logos/oakwood-and-drehem-capital.png",
  "NTT DC REIT": "logos/ntt-dc-reit.png",
  "Openspace Capital": "logos/openspace-capital.png",
  "OurCrowd": "logos/ourcrowd.png",
  "Orchestra Private Equity": "logos/orchestra-private-equity.png",
  "Orion Capital Asia": "logos/orion-capital-asia.png",
  "Origgin Ventures": "logos/origgin-ventures.png",
  "One Stone Capital": "logos/one-stone-capital.jpg",
  "OneRock Investments": "logos/onerock-investments.png",
  "Oneglobal Broking": "logos/oneglobal-broking.png",
  "One Tree Partners": "logos/one-tree-partners.jpg",
  "Omni Spectrum Capital Partners": "logos/omni-spectrum-capital-partners.png",
  "Peak XV Partners": "logos/peak-xv-partners.png",
  "Penguin Securities": "logos/penguin-securities.png",
  "Paragon Capital Management": "logos/paragon-capital-management.png",
  "PE Investments": "logos/pe-investments.png",
  "Pangaea Wealth": "logos/pangaea-wealth.png",
  "Paraclete Capital": "logos/paraclete-capital.png",
  "Penco Capital Management": "logos/penco-capital-management.png",
  "Pentagreen Capital": "logos/pentagreen-capital.png",
  "Peirce Capital": "logos/peirce-capital.png",
  "Pinetree Securities": "logos/pinetree-securities.png",
  "Polaris Partners": "logos/polaris-partners.png",
  "PhillipCapital": "logos/phillipcapital.png",
  "Play Ventures": "logos/play-ventures.png",
  "PIVOT Fintech": "logos/pivot-fintech.png",
  "Portcullis Group": "logos/portcullis-group.png",
  "PHEIM Asset Management Asia": "logos/pheim-asset-management-asia.png",
  "Pinnacle Capital Asia": "logos/pinnacle-capital-asia.png",
  "Polunin Capital Partners": "logos/polunin-capital-partners.png",
  "Phillip Capital Management": "logos/phillip-capital-management.png",
  "Phillip Nova": "logos/phillip-nova.png",
  "Point Hope Group": "logos/point-hope-group.jpg",
  "Prudence Financial Group": "logos/prudence-financial-group.png",
  "Qualgro Partners": "logos/qualgro-partners.png",
  "PvX Partners": "logos/pvx-partners.png",
  "Proterra Investment Partners Asia": "logos/proterra-investment-partners-asia.png",
  "Providend": "logos/providend.png",
  "Prusik Investment Management": "logos/prusik-investment-management.png",
  "RheinGold Family Office": "logos/rheingold-family-office.png",
  "RealVantage": "logos/realvantage.png",
  "RHT Capital": "logos/rht-capital.png",
  "Quest Ventures": "logos/quest-ventures.png",
  "Raths Raths and Johnson": "logos/raths-raths-and-johnson.png",
  "Raintree Asset Management": "logos/raintree-asset-management.png",
  "River Valley Asset Management": "logos/river-valley-asset-management.png",
  "Safe Harbor Capital Management": "logos/safe-harbor-capital-management.png",
  "Sasseur REIT": "logos/sasseur-reit.png",
  "Saxo Capital Markets": "logos/saxo-capital-markets.png",
  "Salter Brothers": "logos/salter-brothers.webp",
  "Santa Lucia Asset Management": "logos/santa-lucia-asset-management.png",
  "Robeco Singapore": "logos/robeco-singapore.png",
  "RTG Capital": "logos/rtg-capital.png",
  "SafeRE Management": "logos/safere-management.png",
  "Rockstead Capital": "logos/rockstead-capital.png",
  "Salzworth Asset Management": "logos/salzworth-asset-management.png",
  "RJ Family Office": "logos/rj-family-office.webp",
  "SBVA": "logos/sbva.png",
  "SEAVI Advent Management": "logos/seavi-advent-management.png",
  "ShipsFocus Services": "logos/shipsfocus-services.png",
  "Shinfalls Commodities": "logos/shinfalls-commodities.png",
  "Select Alternative Investments": "logos/select-alternative-investments.png",
  "SeaTown Holdings International": "logos/seatown-holdings-international.png",
  "SilverSea Asset Management": "logos/silversea-asset-management.png",
  "Six One Commodities": "logos/six-one-commodities.png",
  "Sixteenth Street Capital": "logos/sixteenth-street-capital.png",
  "Sino Suisse Capital": "logos/sino-suisse-capital.png",
  "BlueFiveSidra": "logos/bluefivesidra.png",
  "Sky9 Capital": "logos/sky9-capital.png",
  "SingAlliance": "logos/singalliance.png",
  "Southeastern Asset Management": "logos/southeastern-asset-management.jpg",
  "Shorea Capital": "logos/shorea-capital.png",
  "Stirling Coleman Capital": "logos/stirling-coleman-capital.png",
  "Square Peg Capital": "logos/square-peg-capital.png",
  "Spiral Ventures": "logos/spiral-ventures.png",
  "StarisLand Global Investors": "logos/starisland-global-investors.png",
  "Stonegroup": "logos/stonegroup.png",
  "Starwood Capital Group": "logos/starwood-capital-group.png",
  "SPX Capital": "logos/spx-capital.png",
  "Stoic Capital": "logos/stoic-capital.png",
  "Sunova Capital Management": "logos/sunova-capital-management.png",
  "Straits Asset Management": "logos/straits-asset-management.png",
  "Swaen Capital": "logos/swaen-capital.png",
  "Syfe": "logos/syfe.png",
  "Sweef Capital": "logos/sweef-capital.png",
  "SUSI Partners": "logos/susi-partners.png",
  "Sylvan Capital": "logos/sylvan-capital.png",
  "Sunline": "logos/sunline.png",
  "Sumitomo Mitsui Trust Asset Management": "logos/sumitomo-mitsui-trust-asset-management.png",
  "Symphony Financial Partners": "logos/symphony-financial-partners.png",
  "Sumitomo Mitsui DS Asset Management Singapore": "logos/sumitomo-mitsui-ds-asset-management-singapore.png",
  "Teja Ventures": "logos/teja-ventures.png",
  "Tahan Capital Management": "logos/tahan-capital-management.png",
  "Tanglin Venture Partners": "logos/tanglin-venture-partners.png",
  "Systematica Investments": "logos/systematica-investments.png",
  "Tembusu Partners": "logos/tembusu-partners.png",
  "Taronga Group": "logos/taronga-group.png",
  "Tin Men Capital": "logos/tin-men-capital.png",
  "The TCW Group": "logos/the-tcw-group.png",
  "Tickrs Financial Singapore": "logos/tickrs-financial-singapore.png",
  "TOP Financial Group": "logos/top-financial-group.png",
  "Timefolio Asset Management": "logos/timefolio-asset-management.png",
  "TIH": "logos/tih.png",
  "Times Insurance Brokers": "logos/times-insurance-brokers.png",
  "Titus Investment Management": "logos/titus-investment-management.png",
  "Three S Asset Management": "logos/three-s-asset-management.png",
  "Tiger Fund Management": "logos/tiger-fund-management.png",
  "Townshend Capital": "logos/townshend-capital.png",
  "Tigris Asset Management": "logos/tigris-asset-management.png",
  "Torch Investment Management": "logos/torch-investment-management.png",
  "Tradition": "logos/tradition.png",
  "Tokio Marine Asset Management International": "logos/tokio-marine-asset-management-international.png",
  "TR Capital": "logos/tr-capital.png",
  "Turning Leaf Asset Management": "logos/turning-leaf-asset-management.png",
  "TRIVE": "logos/trive.png",
  "Trendlines Group": "logos/trendlines-group.png",
  "Turmeric Capital": "logos/turmeric-capital.png",
  "Tree Line Investment Management": "logos/tree-line-investment-management.png",
  "True Vine Capital Partners": "logos/true-vine-capital-partners.png",
  "Tsao Family Office": "logos/tsao-family-office.png",
  "True Light Capital": "logos/true-light-capital.png",
  "TRIREC Fund Management": "logos/trirec-fund-management.png",
  "Trust Capital Alternative": "logos/trust-capital-alternative.png",
  "Trihill Capital": "logos/trihill-capital.png",
  "Trinity Innovation Bioventure Singapore": "logos/trinity-innovation-bioventure-singapore.png",
  "TransAsia Private Capital": "logos/transasia-private-capital.png",
  "Triple P Capital": "logos/triple-p-capital.png",
  "UntroD": "logos/untrod.png",
  "Vahoca": "logos/vahoca.png",
  "UCAP Asset Management": "logos/ucap-asset-management.png",
  "United Hampshire": "logos/united-hampshire.png",
  "Venturi Partners": "logos/venturi-partners.png",
  "Verge Capital Management": "logos/verge-capital-management.png",
  "Vanda Global Capital": "logos/vanda-global-capital.png",
  "Vantage Point Asset Management": "logos/vantage-point-asset-management.png",
  "Velocity Trade": "logos/velocity-trade.png",
  "uSMART Securities": "logos/usmart-securities.png",
  "Validus Group": "logos/validus-group.png",
  "UTI International": "logos/uti-international.png",
  "Vertex Growth": "logos/vertex-growth.png",
  "Velocity Ventures": "logos/velocity-ventures.png",
  "Vertex Holdings": "logos/vertex-holdings.png",
  "Vickers Venture Partners": "logos/vickers-venture-partners.png",
  "Vista Global Asset Management": "logos/vista-global-asset-management.png",
  "VL Asset Management": "logos/vl-asset-management.png",
  "Vulpes Investment Management": "logos/vulpes-investment-management.png",
  "Wealth Management Alliance": "logos/wealth-management-alliance.png",
  "Vibranium Holdings": "logos/vibranium-holdings.png",
  "Westgrove Partners": "logos/westgrove-partners.png",
  "Wavemaker Ventures": "logos/wavemaker-ventures.png",
  "Vivo Capital": "logos/vivo-capital.png",
  "Walden International Singapore": "logos/walden-international-singapore.png",
  "Vertical Rock Capital": "logos/vertical-rock-capital.png",
  "W Capital Markets": "logos/w-capital-markets.png",
  "VP Bank": "logos/vp-bank.png",
  "VI Asset Management": "logos/vi-asset-management.png",
  "Victory Nest Asset Management": "logos/victory-nest-asset-management.png",
  "WorldFirst": "logos/worldfirst.png",
  "Woodsford Capital Management": "logos/woodsford-capital-management.png",
  "ZACD Group": "logos/zacd-group.png",
  "Yeoman Capital Management": "logos/yeoman-capital-management.png",
  "Yongan International Financial": "logos/yongan-international-financial.png",
  "ZICO Holdings": "logos/zico-holdings.png",
  "Whitefield Capital Management": "logos/whitefield-capital-management.png",
  "Whitetail Asia": "logos/whitetail-asia.png",
  "White Oak": "logos/white-oak.png",
  "YKN Lux International": "logos/ykn-lux-international.png",
  "Maybank Investment Banking Group": "logos/maybank.png",
  "Maybank Singapore": "logos/maybank.png",
  "BNP": "logos/bnp-paribas.png",
  "BlueOrchard Finance": "logos/blueorchard.png",
  "Blueorchard Finance": "logos/blueorchard.png",
  "GXS Bank": "logos/gxs-bank.png",
  "M-DAQ Global": "logos/m-daq-global.png",
  "QCP": "logos/qcp.png",
  "Oneteam": "logos/oneteam.png",
  "LUCA SGP": "logos/luca-sgp.png",
  "STT GDC": "logos/stt-gdc.png",
  "Sttgdc": "logos/stt-gdc.png",
  "ENGIE - International Supply & Energy Management": "logos/engie.png",
  "Victoire Financial": "logos/victoire-financial.png",
  "J.P. Morgan": "logos/j-p-morgan.png",
  "Goldman Sachs": "logos/goldman-sachs.png",
  "Morgan Stanley": "logos/morgan-stanley.png",
  "Bank of America": "logos/bank-of-america.png",
  "Citi": "logos/citi.png",
  "UBS": "logos/ubs.png",
  "Deutsche Bank": "logos/deutsche-bank.png",
  "Barclays": "logos/barclays.png",
  "HSBC": "logos/hsbc.png",
  "Nomura": "logos/nomura.png",
  "Lazard": "logos/lazard.png",
  "Evercore": "logos/evercore.png",
  "Houlihan Lokey": "logos/houlihan-lokey.png",
  "Moelis & Company": "logos/moelis-and-company.png",
  "Rothschild & Co": "logos/rothschild-and-co.png",
  "Jefferies": "logos/jefferies.png",
  "BDA Partners": "logos/bda-partners.png",
  "Macquarie Capital": "logos/macquarie-capital.png",
  "DBS": "logos/dbs.png",
  "CLSA": "logos/clsa.png",
  "SMBC": "logos/smbc.png",
  "Sumitomo Mitsui Banking Corporation": "logos/smbc.png",
  "Zico Capital": "logos/zico-capital.png",
  "TNB Aura": "logos/tnb-aura.png",
  "Schroders Private Equity": "logos/schroders.png",
  "Amundi Asset Management": "logos/amundi.png",
  "MFS Investment Management": "logos/mfs-investment-management.png",
  "Dymon Asia Private Equity": "logos/dymon-asia.png",
  "ICG Asset Management": "logos/icg.png",
  "OCBC": "logos/ocbc.png",
  "UOB": "logos/uob.png",
  "Maybank": "logos/maybank.png",
  "CIMB": "logos/cimb.png",
  "DealFlow.sg": "logos/dealflow-sg.png",
  "Blackstone": "logos/blackstone.png",
  "KKR": "logos/kkr.png",
  "TPG": "logos/tpg.png",
  "Apollo": "logos/apollo.png",
  "PAG": "logos/pag.png",
  "GIC": "logos/gic.png",
  "Temasek": "logos/temasek.png",
  "Navis Capital": "logos/navis-capital.png",
  "Creador": "logos/creador.png",
  "Quadria Capital": "logos/quadria-capital.png",
  "Peak XV": "logos/peak-xv.png",
  "East Ventures": "logos/east-ventures.png",
  "Openspace Ventures": "logos/openspace-ventures.png",
  "Jungle Ventures": "logos/jungle-ventures.png",
  "Golden Gate Ventures": "logos/golden-gate-ventures.png",
  "Insignia Ventures": "logos/insignia-ventures.png",
  "Antler": "logos/antler.png",
  "Iterative": "logos/iterative.png",
  "Hustle Fund": "logos/hustle-fund.png",
  "Maybank Securities": "logos/maybank-securities.png",
  "DBS Group Research": "logos/dbs-group-research.png",
  "UOB Kay Hian": "logos/uob-kay-hian.png",
  "Phillip Securities": "logos/phillip-securities.png",
  "Lim & Tan Securities": "logos/lim-and-tan-securities.png",
  "Standard Chartered": "logos/standard-chartered.png",
  "Optiver": "logos/optiver.png",
  "IMC Trading": "logos/imc-trading.png",
  "Flow Traders": "logos/flow-traders.png",
  "Point72": "logos/point72.png",
  "Jane Street": "logos/jane-street.png",
  "Jump Trading": "logos/jump-trading.png",
  "DRW": "logos/drw.png",
  "Hudson River Trading": "logos/hudson-river-trading.png",
  "Tower Research Capital": "logos/tower-research-capital.png",
  "Virtu Financial": "logos/virtu-financial.png",
  "Squarepoint Capital": "logos/squarepoint-capital.png",
  "Favour Capital": "logos/favour-capital.png",
  "CGS International": "logos/cgs-international.png",
  "Heliconia Capital": "logos/heliconia-capital.png",
  "Reciprocus International": "logos/reciprocus-international.png",
  "Visionnaires Capital": "logos/visionnaires-capital.png",
  "Abacus Capital": "logos/abacus-capital.png",
  "Tiro Capital": "logos/tiro-capital.png",
  "NTAN Corporate Advisory": "logos/ntan-corporate-advisory.png",
  "Ivory Capital": "logos/ivory-capital.png",
  "Seabridge Partners": "logos/seabridge-partners.png",
  "Point Hope": "logos/point-hope.png",
  "Vibranium Capital": "logos/vibranium-capital.png",
  // firms on the CV review's tier chart, the quiz and the boutique email list (prep.js), 11 Dec 2026
  "Forvis Mazars": "logos/forvis-mazars.png", "BDO": "logos/bdo.png", "RSM": "logos/rsm.png", "Grant Thornton": "logos/grant-thornton.png", "Baker Tilly": "logos/baker-tilly.png", "Crowe": "logos/crowe.png",
  "North Ridge Partners": "logos/north-ridge-partners.png", "Avista Advisory": "logos/avista-advisory.png", "NSQ Advisors": "logos/nsq-advisors.png", "Paloe": "logos/paloe.png", "Seine Pacific Capital Partners": "logos/seine-pacific-capital-partners.png",
  "Provident Capital Partners": "logos/provident-capital-partners.png", "Equiteq": "logos/equiteq.png", "CMB International": "logos/cmb-international.png", "Natixis": "logos/natixis.png", "Credit Agricole": "logos/credit-agricole.png",
  "Carlyle": "logos/carlyle.png", "Bain Capital": "logos/bain-capital.png", "EQT": "logos/eqt.png", "Hillhouse": "logos/hillhouse.png", "Ascendent Capital Partners": "logos/ascendent-capital-partners.png",
  "CVC Capital Partners": "logos/cvc-capital-partners.png", "General Atlantic": "logos/general-atlantic.png", "Insignia Ventures Partners": "logos/insignia-ventures-partners.png", "ExodusPoint": "logos/exoduspoint.png",
  "Nuveen": "logos/nuveen.png", "Allianz Global Investors": "logos/allianz-global-investors.png", "Fidelity": "logos/fidelity.png", "Tikehau Capital": "logos/tikehau-capital.png", "Eurazeo": "logos/eurazeo.png",
  "B Capital": "logos/b-capital.png", "Crossinvest (Asia)": "logos/crossinvest-asia.png", "SoftBank Investment Advisers": "logos/softbank-investment-advisers.png", "Softbank Investment Advisers": "logos/softbank-investment-advisers.png",
  "PrimePartners": "logos/primepartners.png",
  "Solomid Capital": "logos/solomid-capital.png",
  "SAC Capital": "logos/sac-capital.png",
  "Pickering Pacific": "logos/pickering-pacific.png",
  "Crossbridge Capital": "logos/crossbridge-capital.png",
  "Oakwood & Drehem Capital": "logos/oakwood-and-drehem-capital.png",
  "Greenhill": "logos/greenhill.png",
  "PJT Partners": "logos/pjt-partners.png",
  "Redpeak Advisers": "logos/redpeak-advisers.png",
  "Rippledot Capital Advisers": "logos/rippledot-capital-advisers.png",
  "Perella Weinberg": "logos/perella-weinberg.png",
  "Raine Group": "logos/raine-group.png",
  "Societe Generale": "logos/societe-generale.png",
  "BNP Paribas": "logos/bnp-paribas.png",
  "ING": "logos/ing.png",
  "DC Advisory": "logos/dc-advisory.png",
  "RHB": "logos/rhb.png",
  "RHB Bank": "logos/rhb.png",
  "Amex": "logos/amex.png",
  "ICBC": "logos/icbc.png",
  "Bank of China": "logos/bank-of-china.png",
  "Scotiabank": "logos/scotiabank.png",
  "PwC": "logos/pwc.png",
  "Deloitte": "logos/deloitte.png",
  "EY": "logos/ey.png",
  "KPMG": "logos/kpmg.png",
  "MUFG": "logos/mufg.png",
  "Mizuho": "logos/mizuho.png",
  "DNB": "logos/dnb.png",
  "FTI Consulting": "logos/fti-consulting.png",
  "TD Securities": "logos/td-securities.png",
  "LBBW": "logos/lbbw.png",
  "Pareto Securities": "logos/pareto-securities.png",
  "Campbell Lutyens": "logos/campbell-lutyens.png",
  "Ontario Teachers' Pension Plan": "logos/ontario-teachers-pension-plan.png",
  "CDPQ": "logos/cdpq.png",
  "OMERS": "logos/omers.png",
  "Macquarie Asset Management": "logos/macquarie-asset-management.png",
  "Dymon Asia": "logos/dymon-asia.png",
  "ICG": "logos/icg.png",
  "I Squared Capital": "logos/i-squared-capital.png",
  "Warburg Pincus": "logos/warburg-pincus.png",
  "DigitalBridge": "logos/digitalbridge.png",
  "65 Equity Partners": "logos/65-equity-partners.png",
  "Aquilius Investment Partners": "logos/aquilius-investment-partners.png",
  "Partners Group": "logos/partners-group.png",
  "L Catterton": "logos/l-catterton.png",
  "Novo Holdings": "logos/novo-holdings.png",
  "Balyasny Asset Management": "logos/balyasny-asset-management.png",
  "Stonepeak": "logos/stonepeak.png",
  "Ardian": "logos/ardian.png",
  "Seraya Partners": "logos/seraya-partners.png",
  "CICC": "logos/cicc.png",
  "BlackRock": "logos/blackrock.png",
  "Sea": "logos/sea.png",
  "Vertex Ventures": "logos/vertex-ventures.png",
  "1982 Ventures": "logos/1982-ventures.png",
  "Northstar Group": "logos/northstar-group.png",
  "Novo Tellus": "logos/novo-tellus.png",
  "TC Capital": "logos/tc-capital.png",
  "Tower Capital Asia": "logos/tower-capital-asia.png",
  "Evercrest": "logos/evercrest.png",
  "HKDAG": "logos/hkdag.png",
  "The Private Infrastructure Development Group (PIDG)": "logos/private-infrastructure-development-group.png",
  "Keppel (Fund Management & Investment)": "logos/keppel.png",
  "Natixis Investment Managers": "logos/natixis.png",
  "AustralAsian Property Group": "logos/australasian-property-group.png",
  "Pantheon": "logos/pantheon.png",
  "TRIREC": "logos/trirec.png",
  "SG Growth Capital": "logos/sg-growth-capital.png",
  "GrandWay Family Office": "logos/grandway-family-office.png",
  "KMXK Investment": "logos/kmxk-investment.png",
  "OXZ Capital": "logos/oxz-capital.png",
  "Kibo Invest": "logos/kibo-invest.png",
  "ACPG Asset Management": "logos/acpg-asset-management.png",
  "EZA Hill": "logos/eza-hill.png",
  "Sun Venture": "logos/sun-venture.png",
  "Titan Capital": "logos/titan-capital.png",
  "Academic Capital Partners": "logos/academic-capital-partners.png",
  "RWE": "logos/rwe.png",
  "Siemens": "logos/siemens.png",
  "Union Bancaire Privée": "logos/ubp.png",
  "Hong Leong Bank": "logos/hong-leong-bank.png",
};
const DOMAINS = {
  'Ministry of Finance': 'mof.gov.sg',
  'J.P. Morgan': 'jpmorgan.com', 'Goldman Sachs': 'goldmansachs.com', 'Morgan Stanley': 'morganstanley.com', 'Bank of America': 'bankofamerica.com',
  'Citi': 'citi.com', 'UBS': 'ubs.com', 'Deutsche Bank': 'db.com', 'Barclays': 'barclays.com', 'HSBC': 'hsbc.com', 'Nomura': 'nomura.com',
  'Lazard': 'lazard.com', 'Evercore': 'evercore.com', 'Houlihan Lokey': 'hl.com', 'Moelis & Company': 'moelis.com', 'Rothschild & Co': 'rothschildandco.com',
  'Jefferies': 'jefferies.com', 'BDA Partners': 'bdapartners.com', 'Macquarie Capital': 'macquarie.com', 'DBS': 'dbs.com', 'CLSA': 'clsa.com',
  'SMBC': 'smbc.co.jp', 'OCBC': 'ocbc.com', 'UOB': 'uob.com.sg', 'Maybank': 'maybank.com', 'CIMB': 'cimb.com', 'DealFlow.sg': 'dealflow.sg',
  'Blackstone': 'blackstone.com', 'KKR': 'kkr.com', 'TPG': 'tpg.com', 'Apollo': 'apollo.com', 'PAG': 'pag.com', 'GIC': 'gic.com.sg', 'Temasek': 'temasek.com.sg',
  'Navis Capital': 'naviscapital.com', 'Creador': 'creador.com', 'Quadria Capital': 'quadriacap.com',
  'Peak XV': 'peakxv.com', 'East Ventures': 'east.vc', 'Openspace Ventures': 'openspace.vc', 'Jungle Ventures': 'jungle.vc', 'Golden Gate Ventures': 'goldengate.vc',
  'Insignia Ventures': 'insignia.vc', 'Antler': 'antler.co', 'Iterative': 'iterative.vc', 'Hustle Fund': 'hustlefund.vc',
  'Maybank Securities': 'maybank.com', 'DBS Group Research': 'dbs.com', 'UOB Kay Hian': 'uobkayhian.com', 'Phillip Securities': 'phillip.com.sg',
  'Lim & Tan Securities': 'limtan.com.sg', 'Standard Chartered': 'sc.com', 'Optiver': 'optiver.com', 'IMC Trading': 'imc.com', 'Flow Traders': 'flowtraders.com',
  'Point72': 'point72.com', 'Jane Street': 'janestreet.com', 'Jump Trading': 'jumptrading.com', 'DRW': 'drw.com', 'Hudson River Trading': 'hudsonrivertrading.com',
  'Tower Research Capital': 'tower-research.com', 'Virtu Financial': 'virtu.com', 'Squarepoint Capital': 'squarepoint-capital.com',
  'Favour Capital': 'favourcapital.com', 'CGS International': 'cgsi.com', 'Heliconia Capital': 'heliconia.com.sg', 'Southern Capital Group': 'southern-capital.com',
  'Reciprocus International': 'reciprocus.com', 'Visionnaires Capital': 'vision-cap.com', 'Abacus Capital': 'abacuscapital.com', 'Tiro Capital': 'tirocapital.com', 'NTAN Corporate Advisory': 'ntan.com.sg', 'Ivory Capital': 'ivorycapitalasia.com', 'Seabridge Partners': 'seabridgeasia.com', 'Point Hope': 'pointhopegroup.com', 'Vibranium Capital': 'vibranium.sg', 'PrimePartners': 'primepartners.com.sg', 'Solomid Capital': 'solomidcapital.com', 'SAC Capital': 'saccapital.com.sg', 'Pickering Pacific': 'pickeringpacific.com', 'Crossbridge Capital': 'crossbridgecapital.com', 'Oakwood & Drehem Capital': 'oakwoodgrp.com', 'Greenhill': 'greenhill.com', 'PJT Partners': 'pjtpartners.com', 'Redpeak Advisers': 'redpeak.sg', 'Rippledot Capital Advisers': 'rippledot.com', 'Perella Weinberg': 'pwpartners.com', 'Raine Group': 'raine.com', 'Societe Generale': 'societegenerale.com', 'BNP Paribas': 'bnpparibas.com', 'ING': 'ing.com', 'DC Advisory': 'dcadvisory.com', 'RHB': 'rhbgroup.com', 'ICBC': 'icbc.com.sg', 'Bank of China': 'bankofchina.com', 'Scotiabank': 'scotiabank.com', 'PwC': 'pwc.com', 'Deloitte': 'deloitte.com', 'EY': 'ey.com', 'KPMG': 'kpmg.com', 'MUFG': 'mufg.jp', 'Mizuho': 'mizuhogroup.com', 'DNB': 'dnb.no', 'FTI Consulting': 'fticonsulting.com', 'TD Securities': 'tdsecurities.com', 'LBBW': 'lbbw.de', 'Pareto Securities': 'paretosec.com', 'Campbell Lutyens': 'campbell-lutyens.com', "Ontario Teachers' Pension Plan": 'otpp.com', 'CDPQ': 'cdpq.com', 'OMERS': 'omers.com', 'Macquarie Asset Management': 'macquarie.com', 'Dymon Asia': 'dymonasia.com', 'ICG': 'icgam.com', 'I Squared Capital': 'isquaredcapital.com', 'Warburg Pincus': 'warburgpincus.com', 'DigitalBridge': 'digitalbridge.com', 'Seatown': 'seatowninternational.com', '65 Equity Partners': '65equitypartners.com', 'Aquilius Investment Partners': 'aquilius.com', 'Partners Group': 'partnersgroup.com', 'L Catterton': 'lcatterton.com', 'Novo Holdings': 'novoholdings.dk', 'Balyasny Asset Management': 'bamfunds.com', 'Stonepeak': 'stonepeak.com', 'Ardian': 'ardian.com', 'Seraya Partners': 'serayapartners.com', 'CICC': 'cicc.com', 'BlackRock': 'blackrock.com',
  'ExodusPoint': 'exoduspoint.com',
  'Schonfeld': 'schonfeld.com',
  'Qube Research & Technologies': 'qube-rt.com',
  'Amber Group': 'ambergroup.io',
  'Cleantech Solar Development Company': 'cleantechsolar.com',
  'Bank Of China': 'boc.cn',
  'Crossinvest (Asia)': 'crossinvest.sg',
  'Swaen Capital': 'swaencapital.com',
  'Sinochem International Oil (Singapore)': 'sinochem.com',
  'Ameropa Asia': 'ameropa.com',
  'The Bank Of Nova Scotia': 'scotiabank.com',
  'ScotiaBank': 'scotiabank.com',
  'Scotiabank': 'scotiabank.com',
  'Bank of China': 'boc.cn',
  'Emirates NBD Bank': 'emiratesnbd.com',
  'Great Eastern': 'greateasternlife.com',
  'Clifford Capital': 'cliffordcapital.sg',
  'Munich Re': 'munichre.com',
  'Income Insurance': 'income.com.sg',
  'Danone': 'danone.com',
  'CGS International Securities': 'cgsi.com',
  'CGS INTERNATIONAL SECURITIES': 'cgsi.com',
  'Sea Ltd': 'sea.com',
  'TNB Aura': 'tnbaura.vc',
  'Credit Agricole': 'ca-cib.com',
  'LVMH': 'lvmh.com',
  'Dymon': 'dymonasia.com',
  "Accountant-General's Department": 'agd.gov.sg',
  'Stripe': 'stripe.com',
  'Tikehau Capital': 'tikehaucapital.com',
  'B Capital': 'b.capital',
  'Salesforce': 'salesforce.com',
  'Eurazeo': 'eurazeo.com',
  'ETONHOUSE PRE-SCHOOL PTE LTD': 'etonhouse.com.sg',
  'Bloomberg': 'bloomberg.com',
  'Insignia Ventures Partners': 'insignia.vc',
  'Axiom Asia Private Capital': 'axiomasia.com',
  'Caisse de dépôt et placement du Québec (CDPQ)': 'cdpq.com',
  'CapitaLand': 'capitaland.com',
  'CapitaLand Investment Limited (CLI)': 'capitaland.com',
  'BlueOrchard': 'blueorchard.com',
  'Carousell': 'carousell.com',
  'CITIC CLSA': 'clsa.com',
  'ESR Group': 'esr.com',
  'Everise': 'weareeverise.com',
  'Vertex Holdings': 'vertexholdings.com',
  'Nuveen': 'nuveen.com',
  'Cambridge Associates': 'cambridgeassociates.com',
  'Guotai Junan International': 'gtjai.com',
  'Allianz Global Investors': 'allianzgi.com',
  'Macquarie Group': 'macquarie.com',
  'ST Telemedia Global Data Centres (STT GDC)': 'sttelemediagdc.com',
  'Saison International': 'saison-international.com',
  'Hongkong Land': 'hkland.com',
  'IHG Hotels & Resorts': 'ihg.com',
  'Mapletree': 'mapletree.com.sg',
  'Bitdeer': 'bitdeer.com',
  'Digital Realty': 'digitalrealty.com',
  'General Atlantic': 'generalatlantic.com',
  'Koru Partners': 'korupartners.com',
  'SWC Global': 'swcglobal.com',
  'Ingredion': 'ingredion.com',
  'Banyan Group': 'banyangroup.com',
  'Softbank Investment Advisers': 'visionfund.com',
  'CVC Capital Partners': 'cvc.com',
  'Velocity Ventures': 'velocityventures.vc',
  'Openspace Capital': 'openspace.vc',
  'JSW': 'jsw.in',
  'Fullerton Fund Management': 'fullertonfund.com',
  'Coliwoo': 'coliwoo.com',
  'Fidelity': 'fidelityinternational.com',
  'Sea': 'sea.com',
  'Vertex Ventures': 'vertexventures.sg',
  '1982 Ventures': '1982.vc',
  'Northstar Group': 'nsgroup.com',
  'Novo Tellus': 'novotellus.com',
  'TC Capital': 'tccapital.com',
  'Tower Capital Asia': 'towercapitalasia.com',
  'Evercrest': 'evercrestcapital.org',
  'TRIREC': 'trirec.co',
  'SG Growth Capital': 'sggc.sg',
  'GrandWay Family Office': 'grandway.sg',
  'KMXK Investment': 'kmxkinvestment.com',
  'OXZ Capital': 'oxz.capital',
  'Kibo Invest': 'kiboinvest.com',
  'ACPG Asset Management': 'acpgam.com',
  'EZA Hill': 'ezahill.com',
  'Sun Venture': 'sunventure.com',
  'RWE': 'rwe.com',
  'Siemens': 'siemens.com',
  'Union Bancaire Privée': 'ubp.com',
  'Hong Leong Bank': 'hlb.com.my',
};
const logoSrc = n => LOGO_FILES[n] || (CONFIG.logoKey && DOMAINS[n] ? `https://img.logo.dev/${DOMAINS[n]}?token=${encodeURIComponent(CONFIG.logoKey)}&size=96&format=png&retina=true` : '');
const tile = n => `<span class="logo" style="background:${LOGO_COLS[hash(n) % LOGO_COLS.length]}" aria-hidden="true">${esc(initials(n))}</span>`;
const logo = n => logoSrc(n)
  ? `<span class="logo img" aria-hidden="true"><img src="${esc(logoSrc(n))}" alt="" loading="lazy" referrerpolicy="origin" data-firm="${esc(n)}"></span>`
  : tile(n);
/* if a logo fails to load, swap in the letter tile */
document.addEventListener('error', e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.firm) return;
  const box = img.closest('.logo.img');
  if (box) box.outerHTML = tile(img.dataset.firm);
}, true);
const S$ = n => `S$${n}`;

let toastTimer;
function toast(msg, action, fn) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}`;
  if (action) $('button', t).onclick = () => { fn(); t.classList.remove('on'); };
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 5000);
}
function chips(el, items, cur, cb) {
  el.innerHTML = items.map(([v, l]) => `<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${v === cur}">${esc(l)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('.chip'); if (b) cb(b.dataset.v); };
}

/* ---------- sectors ---------- */
const SECTORS = {
  IB: { short: 'IB', name: 'Investment Banking', col: '#1F6B4A',
    desc: 'You like building things that have to be right, and you can live with long weeks when a deal is close. At a boutique the team is small, so you see the whole deal.',
    week: ['Updating a model for a company being sold', 'Building a buyer list and pulling comparable deals', 'Turning numbers into pages the MD can present'] },
  PE: { short: 'PE', name: 'Private Equity', col: '#1F6B4A',
    desc: 'You want to own the decision, not just advise on it. You like asking whether a business is worth holding for years, then proving it with numbers.',
    week: ['Screening companies against the fund\'s criteria', 'Building a returns model for a possible buyout', 'Writing up why the fund should or shouldn\'t invest'] },
  VC: { short: 'VC', name: 'Venture Capital', col: '#1F6B4A',
    desc: 'You\'re drawn to people and ideas before they\'re proven. Less modelling, more judgement, and a lot of conversations with founders.',
    week: ['Meeting founders and writing up their pitch', 'Sizing a market from scratch', 'A short memo on a very young company'] },
  ER: { short: 'ER', name: 'Equity Research', col: '#1F6B4A',
    desc: 'You like going deep on one question until you have a view, then defending it in writing. Steadier hours, a lot of reading.',
    week: ['Updating an earnings model after results', 'Writing a note on whether a stock is mispriced', 'Calling management or industry contacts'] },
  ST: { short: 'S&T', name: 'Sales & Trading', col: '#1F6B4A',
    desc: 'You think fast, like a scoreboard, and want decisions in minutes rather than months. The day starts early and ends when the market closes.',
    week: ['Reading overnight news before the open', 'Pricing products and answering clients live', 'Tracking positions and P&L through the day'] },
  PB: { short: 'PB', name: 'Private Banking & Wealth Management', col: '#1F6B4A',
    desc: 'You care about people as much as markets. The work is about earning a client\'s trust over years and looking after their money well.',
    week: ['Preparing portfolio reviews for client meetings', 'Researching products and investment ideas', 'Sitting in on meetings with relationship managers'] }
};
const KEYS = Object.keys(SECTORS);
const BANK_SECS = ['IB', 'PE', 'VC', 'ER', 'ST'];
const TIER_NAMES = { L: 'Large', M: 'Medium', S: 'Small' };

/* ---------- events ---------- */
const KINDS = { night: 'Offr Night', workshop: 'Workshop', clinic: 'Clinic' };
// No event is confirmed yet (4 Dec 2026), so Events, the home panel and What We Do 03 say Coming Soon.
// To list one: add { id, date, time, kind, confirmed, short, title, place, who, desc } here and restore the home panel's When/Where/Who (see ../offr-site-before-soon).
const EVENTS = [];
const ev = { from: iso(today), type: 'all', view: 'agenda', shown: 6, weeks: 6 };
const byType = () => EVENTS.filter(e => ev.type === 'all' || e.kind === ev.type).sort((a, b) => a.date.localeCompare(b.date));
const dayLabel = s => `${fmt(s, { weekday: 'short' })} ${parse(s).getDate()} ${fmt(s, { month: 'short' })}`;
const fullDate = s => `${dayLabel(s)} ${parse(s).getFullYear()}`;
const tagLabel = d => `${d.getDate()}<span class="dt-m${d.getDate() === 1 ? ' first' : ''}"> ${d.toLocaleDateString('en-SG', { month: 'short' })}</span>`;
// event photos: black and white, pixelating toward the top-right corner (made by make-photos.py)
const PHOTOS = { panel: "photos/panel.jpg", fair: "photos/fair.jpg" };
const photoOf = e => PHOTOS[e.photo || (e.kind === 'clinic' ? 'fair' : 'panel')];
// poster: the event photo with the day set large
const poster = e => `<span class="poster" style="background-image:url(${photoOf(e)})" aria-hidden="true"><span class="po-n">${parse(e.date).getDate()}<small>${fmt(e.date, { month: 'short' })}</small></span></span>`;
function bookBtn(e, full) {
  const w = full ? ' wide' : '';
  if (daysTo(e.date) < 0) return `<button type="button" class="btn ghost${w}" disabled>Past Event</button>`;
  if (!e.confirmed) return `<button type="button" class="btn ghost${w}" disabled>Coming Soon</button>`;
  return CONFIG.registerUrl
    ? `<a class="btn${w}" href="${esc(CONFIG.registerUrl)}" target="_blank" rel="noopener">Book Now <i class="ic ic-ext" aria-hidden="true"></i></a>`
    : `<button type="button" class="btn${w}" data-notify="event:${esc(e.id)}" data-n-title="Book ${esc(e.title)}" data-n-text="${esc(fullDate(e.date))}, ${esc(e.time)}, ${esc(e.place)}. We'll email you to confirm your place.">Book Now <i class="ic ic-go" aria-hidden="true"></i></button>`;
}
function renderAgenda() {
  const list = byType().filter(e => e.date >= ev.from);
  const box = $('#evAgenda');
  if (!list.length) { box.innerHTML = '<p class="empty">There are no events after this date.</p>'; return; }
  box.innerHTML = `<ol class="evgrid">${list.slice(0, ev.shown).map(e => `<li class="evc" id="ev-${e.id}">
<button type="button" class="evc-art flip" data-open="${e.id}" aria-label="${esc(e.title)}, ${dayLabel(e.date)}. Details"><span class="flip-in">
<span class="flip-face flip-front">${poster(e)}<span class="evc-cap"><span class="evc-t">${esc(e.short)}</span></span></span>
<span class="flip-face flip-back evc-back" aria-hidden="true"><span class="evc-bk">${esc(KINDS[e.kind])}</span><span class="evc-bt">${esc(e.title)}</span>
<span class="evc-bl"><b>When</b>${esc(fullDate(e.date))}, ${esc(e.time)}</span><span class="evc-bl"><b>Where</b>${esc(e.place)}</span><span class="evc-bl"><b>Who</b>${esc(e.who)}</span>
<span class="evc-more">View Details <i class="ic ic-go" aria-hidden="true"></i></span></span></span></button>
<p class="evc-meta"><span class="nw">${esc(e.time)}</span>, ${esc(e.place)}</p>
${bookBtn(e, true)}</li>`).join('')}</ol>
${ev.shown < list.length ? '<div class="more"><button type="button" class="btn ghost" id="evMore">Load More</button></div>' : '<p class="more-end">No More Events To Show</p>'}`;
}
function renderCal() {
  const f = parse(ev.from), start = new Date(f.getFullYear(), f.getMonth(), f.getDate() - (f.getDay() + 6) % 7), byDay = {};
  byType().forEach(e => (byDay[e.date] ||= []).push(e));
  let html = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => `<div class="dow"><span>${d}</span><span aria-hidden="true">${d.slice(0, 3)}</span></div>`).join('');
  for (let i = 0; i < ev.weeks * 7; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = iso(d), es = byDay[k] || [];
    let inner = '';
    if (es.length === 1) inner = `<button type="button" class="cpo" style="background-image:url(${photoOf(es[0])})" data-open="${es[0].id}" aria-label="${esc(es[0].title)}, details"><span class="cpo-t"><span class="cl-full">${esc(es[0].short)}</span><span class="cl-mini">${esc(es[0].short.replace(/^Offr /, '').replace(/ Workshop$/, '').replace(/ Day$/, ''))}</span></span></button>`;
    else if (es.length > 1) inner = `<ul class="clist">${es.map(e => `<li><button type="button" data-open="${e.id}">${esc(e.short)}</button></li>`).join('')}</ul>`;
    html += `<div class="day${k < iso(today) ? ' past' : ''}${k === iso(today) ? ' today' : ''}${es.length === 1 ? ' one' : ''}"><span class="dt">${tagLabel(d)}</span>${inner}</div>`;
  }
  $('#evCalendar').innerHTML = `<div class="cal" id="cal">${html}</div><div class="more"><button type="button" class="btn ghost" id="calMore">Show More Weeks</button></div>`;
}
function openEvent(id) {
  const e = EVENTS.find(x => x.id === id); if (!e) return;
  $('#evDlgBody').innerHTML = `${poster(e)}<div class="evdlg-txt">
<button type="button" class="iconbtn evdlg-x" data-close aria-label="Close"><i class="ic ic-close" aria-hidden="true"></i></button>
<p class="ag-date">${fullDate(e.date)}</p>
<h2 id="evDlgT">${esc(e.title)}</h2>
<dl class="www"><div><dt>When</dt><dd>${esc(e.time)}</dd></div><div><dt>Where</dt><dd>${esc(e.place)}</dd></div><div><dt>Who</dt><dd>${esc(e.who)}</dd></div></dl>
<p class="evdlg-desc">${esc(e.desc)}</p>
<div class="evdlg-act">${bookBtn(e)}</div>
</div>`;
  $('#evDlg').showModal();
}
function renderEvents() {
  $('#evDate').value = ev.from; $('#evType').value = ev.type;
  $$('[data-evv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.evv === ev.view)));
  $('#evAgenda').hidden = ev.view !== 'agenda'; $('#evCalendar').hidden = ev.view !== 'calendar';
  renderAgenda(); renderCal();
}
$('#evDate').onchange = e => { ev.from = e.target.value || iso(today); ev.shown = 6; ev.weeks = 6; renderEvents(); };
$('#evType').onchange = e => { ev.type = e.target.value; ev.shown = 6; renderEvents(); };
$$('[data-evv]').forEach(b => b.onclick = () => { ev.view = b.dataset.evv; renderEvents(); });
$('#evAgenda').addEventListener('click', e => { if (e.target.closest('#evMore')) { ev.shown += 6; renderAgenda(); } });
$('#evCalendar').addEventListener('click', e => { if (e.target.closest('#calMore')) { ev.weeks += 6; renderCal(); } });
$('[data-view=events]').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openEvent(b.dataset.open); });
$('#evDlg').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.closest('[data-close]')) e.currentTarget.close(); });
function renderFeature() {
  const e = EVENTS.filter(x => x.confirmed && daysTo(x.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!e) return; // no confirmed event: the panel keeps its Coming Soon text
  $('#feature .f-title').textContent = e.title;
  $('#feature .f-when').textContent = `${fullDate(e.date)}, ${e.time}`;
  $('#feature .f-where').textContent = e.place;
  $('#featPoster').innerHTML = poster(e);
}

/* ---------- interview question bank ---------- */
const TIERS = {
  IB: { L: 'Bulge brackets and equivalents', M: 'Elite boutiques, middle-market and regional banks', S: 'Independent boutique advisers' },
  PE: { L: 'Global funds and sovereign investors', M: 'Regional mid-market funds', S: 'Small-cap funds' },
  VC: { L: 'Multi-stage regional funds', M: 'Early-stage funds', S: 'Seed funds and micro VCs' },
  ER: { L: 'Global bank research', M: 'Regional brokers and local banks', S: 'Local brokers' },
  ST: { L: 'Global banks', M: 'Local and regional banks', S: 'Proprietary trading firms' }
};
const F = s => s.split(';').map(x => { const [n, k] = x.split('|'); return { n: n.trim(), k: k.trim() }; });
const FIRMS = {
  IB: { L: F('J.P. Morgan|Bulge Bracket;Goldman Sachs|Bulge Bracket;Morgan Stanley|Bulge Bracket;Bank of America|Bulge Bracket;Citi|Bulge Bracket;UBS|Bulge Bracket;Deutsche Bank|Bulge Bracket;Barclays|Bulge Bracket;HSBC|Bulge Equivalent;Nomura|Bulge Equivalent'),
        M: F('Lazard|Elite Boutique;Evercore|Elite Boutique;Houlihan Lokey|Elite Boutique;Moelis & Company|Elite Boutique;Rothschild & Co|Elite Boutique;Jefferies|Elite Boutique;BDA Partners|Elite Boutique;Macquarie Capital|Middle Market;DBS|Middle Market;CLSA|Middle Market;SMBC|Middle Market;OCBC|Regional Bank;UOB|Regional Bank;Maybank|Regional Bank;CIMB|Regional Bank'),
        S: F('TC Capital|Boutique Adviser;Favour Capital|Boutique Adviser;DealFlow.sg|Boutique Adviser;Evercrest|Boutique Adviser') },
  PE: { L: F('Blackstone|Global Fund;KKR|Global Fund;TPG|Global Fund;Apollo|Global Fund;PAG|Asia Fund;GIC|Sovereign Investor;Temasek|Sovereign Investor'),
        M: F('Northstar Group|Mid-Market;Navis Capital|Mid-Market;Creador|Mid-Market;Quadria Capital|Healthcare;Heliconia Capital|Growth'),
        S: F('Southern Capital Group|Small-Cap;Tower Capital Asia|Small-Cap;Novo Tellus|Small-Cap') },
  VC: { L: F('Peak XV|Multi-Stage;Vertex Ventures|Multi-Stage;East Ventures|Multi-Stage;Openspace Ventures|Growth'),
        M: F('Jungle Ventures|Early Stage;Golden Gate Ventures|Early Stage;Insignia Ventures|Early Stage;Antler|Pre-Seed'),
        S: F('Iterative|Seed;1982 Ventures|Seed, Fintech;Hustle Fund|Pre-Seed') },
  ER: { L: F('J.P. Morgan|Global Research;Morgan Stanley|Global Research;Goldman Sachs|Global Research;UBS|Global Research'),
        M: F('CLSA|Regional Broker;Maybank Securities|Regional Broker;CGS International|Regional Broker;DBS Group Research|Local Bank;UOB Kay Hian|Local Broker'),
        S: F('Phillip Securities|Local Broker;Lim & Tan Securities|Local Broker') },
  ST: { L: F('J.P. Morgan|Global Markets;Goldman Sachs|Global Markets;Citi|Global Markets;Barclays|Global Markets'),
        M: F('DBS|Treasury and Markets;OCBC|Global Markets;UOB|Global Markets;Standard Chartered|Financial Markets'),
        S: F('Optiver|Prop Trading;IMC Trading|Prop Trading;Flow Traders|Prop Trading') }
};
const R = (code, name, desc, eg) => ({ code, name, desc, eg });
const ROUNDS = {
  IB_L: [R('OA', 'Online Assessment', 'HireVue video and numerical tests', 'Tell us about a time you worked under pressure. (recorded, 60 seconds)'),
         R('R1', 'First Round', 'HR and fit with an analyst or associate', 'Walk me through your CV.'),
         R('R2', 'Second Round', 'Technicals with associates and VPs', 'Walk me through a DCF.'),
         R('SD', 'Superday', 'Back-to-back interviews with VPs and MDs', 'Tell me about a deal you\'ve followed recently.')],
  IB_S: [R('R1', 'First Round', 'Call with an analyst', 'Why a boutique over a bulge bracket?'),
         R('MT', 'Modelling Test', 'Timed three-statement or valuation exercise', 'Build a three-statement model from these assumptions in 60 minutes.'),
         R('R2', 'Second Round', 'Technicals and deal discussion', 'How would you value a company with negative earnings?'),
         R('FN', 'Final Round', 'Meeting the MD or partners', 'Pick a sector in Southeast Asia and tell me where the deals are.')],
  PE: [R('R1', 'First Round', 'Fit and a deal walk-through', 'Walk me through a deal on your CV.'),
       R('MT', 'Modelling Test', 'Paper LBO, then a timed Excel LBO', 'Buy at 8x EBITDA with 50% debt, exit in five years at the same multiple. What\'s the IRR?'),
       R('CS', 'Case Study', 'Investment recommendation on a sample company', 'Would you invest in this business? What are the three biggest risks?'),
       R('FN', 'Partner Round', 'Investment judgement and fit', 'What company would you buy today, and why?')],
  VC: [R('R1', 'First Round', 'Fit and why VC', 'Why VC and not banking or PE?'),
       R('TK', 'Take-Home Task', 'Investment memo or market map', 'Map a sector in Southeast Asia and pick one startup to back.'),
       R('FN', 'Partner Round', 'Pitch a startup you\'d back', 'Pitch us a startup we haven\'t heard of.')],
  ER: [R('R1', 'First Round', 'Fit and markets', 'What\'s moving the market this week?'),
       R('SP', 'Stock Pitch', 'Written or verbal pitch on a listed company', 'Pitch a stock you\'d buy, with a target price.'),
       R('FN', 'Final Round', 'Modelling and sector questions', 'How would you forecast revenue for a REIT?')],
  ST: [R('OA', 'Online Assessment', 'Mental maths and probability', 'What is 17 × 24? (timed)'),
       R('R1', 'First Round', 'Markets and fit', 'Pitch me a trade.'),
       R('SD', 'Superday', 'Desk interviews and trading games', 'You roll two dice. What\'s the chance the sum is 7?')]
};
const roundsFor = (sec, tier) => sec === 'IB' ? (tier === 'L' ? ROUNDS.IB_L : ROUNDS.IB_S) : ROUNDS[sec];
const qCount = (sec, tier, firm, code) => { const span = { L: [16, 26], M: [10, 18], S: [6, 10] }[tier]; return span[0] + hash(sec + firm + code) % span[1]; };
const bank = { sec: 'IB', tier: 'M', q: '', open: null };

function renderBank() {
  chips($('#bankSec'), BANK_SECS.map(k => [k, SECTORS[k].name]), bank.sec, v => { bank.sec = v; bank.open = null; renderBank(); });
  $('#bankTier').innerHTML = ['L', 'M', 'S'].map(t => `<button type="button" class="tier" data-t="${t}" aria-pressed="${t === bank.tier}"><b>${TIER_NAMES[t]}</b><span>${esc(tc(TIERS[bank.sec][t]))}</span></button>`).join('');
  const list = FIRMS[bank.sec][bank.tier].filter(f => !bank.q || f.n.toLowerCase().includes(bank.q));
  $('#firmCount').textContent = `${plural(list.length, 'Firm')} in ${TIER_NAMES[bank.tier]} ${SECTORS[bank.sec].short}`;
  $('#firmGrid').after($('#firmDetail'));
  $('#firmGrid').innerHTML = list.length ? `<div class="firm-h" aria-hidden="true"><span></span><span>Firm</span><span>Rounds</span><span>Questions</span><span>Firm File</span><span></span></div>` + list.map(f => {
    const rs = roundsFor(bank.sec, bank.tier), total = rs.reduce((t, r) => t + qCount(bank.sec, bank.tier, f.n, r.code), 0);
    return `<button type="button" class="firm" data-f="${esc(f.n)}" aria-expanded="${bank.open === f.n}">${logo(f.n)}<span class="fm-n"><b>${esc(f.n)}</b><small>${esc(f.k)}</small></span><span class="fm-c">${rs.length}<small> rounds</small></span><span class="fm-c">${total}<small> questions</small></span><span class="fm-c">${S$(PRICE.file)}</span><i class="ic ic-plus" aria-hidden="true"></i></button>`;
  }).join('') : '<p class="empty">No firms match that search.</p>';
  renderFirm();
  const row = bank.open && $$('#firmGrid .firm').find(b => b.dataset.f === bank.open);
  if (row) row.after($('#firmDetail'));
}
function renderFirm() {
  const box = $('#firmDetail'), f = bank.open && FIRMS[bank.sec][bank.tier].find(x => x.n === bank.open);
  if (!f) { box.hidden = true; return; }
  const rs = roundsFor(bank.sec, bank.tier), base = `${bank.sec}:${f.n}`;
  const total = rs.reduce((t, r) => t + qCount(bank.sec, bank.tier, f.n, r.code), 0);
  box.innerHTML = `<div class="fd-head"><p>${esc(f.k)}, ${TIER_NAMES[bank.tier]} ${esc(SECTORS[bank.sec].name)}. ${rs.length} rounds, ${total} questions. Every round unlocks with the ${S$(PRICE.file)} Firm File.</p></div>
<div class="rounds">${rs.map((r, i) => {
    return `<div class="round"><span class="rn">Rd ${i + 1}</span><div><h4>${esc(r.name)}</h4><p>${esc(r.desc)}. ${qCount(bank.sec, bank.tier, f.n, r.code)} questions.</p><p class="eg"><i>Example:</i> ${esc(r.eg)}</p></div></div>`;
  }).join('')}</div>`;
  box.hidden = false;
}
$('#bankTier').addEventListener('click', e => { const b = e.target.closest('.tier'); if (!b) return; bank.tier = b.dataset.t; bank.open = null; renderBank(); });
$('#firmQ').oninput = e => { bank.q = e.target.value.trim().toLowerCase(); renderBank(); };
$('#firmGrid').addEventListener('click', e => {
  const b = e.target.closest('.firm'); if (!b) return;
  bank.open = bank.open === b.dataset.f ? null : b.dataset.f; renderBank();
  if (bank.open) $('#firmDetail').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

/* ---------- guides and templates ---------- */
const LIB = [
  { t: 'What Boutique IB Interns Actually Do in Week One', s: ['IB'], type: 'guide', len: '8 min read', b: 'The model you inherit, the pages you fix, and the questions worth asking early.' },
  { t: 'PE vs VC, the Honest Version', s: ['PE', 'VC'], type: 'guide', len: '10 min read', b: 'How the work, hours and hiring differ, and which suits you if you\'re still deciding.' },
  { t: 'How to Find Firms That Never Come to Career Fairs', s: ['ALL'], type: 'guide', len: '6 min read', b: 'Where small advisers, funds and family offices post roles, and how to reach them when they don\'t.' },
  { t: 'Recruiting Timeline for Singapore Finance Internships', s: ['ALL'], type: 'guide', len: '5 min read', b: 'When banks, funds and boutiques open applications, month by month.' },
  { t: 'Your First Stock Pitch, Start to Finish', s: ['ER'], type: 'guide', len: '12 min read', b: 'Picking a name, building a simple view, and fitting the pitch on one page.' },
  { t: 'Sales & Trading Without the Jargon', s: ['ST'], type: 'guide', len: '9 min read', b: 'Desks, products and what a day on the floor looks like for an intern.' },
  { t: 'What a Private Banking Analyst Does', s: ['PB'], type: 'guide', len: '7 min read', b: 'Client reviews, product work and how the analyst role differs from relationship management.' },
  { t: 'Internship Reviews: Boutique Advisory', s: ['IB'], type: 'review', len: '6 reviews', b: 'Hours, pay, how much real work interns got, and whether they\'d go back.' },
  { t: 'Internship Reviews: Family Offices', s: ['PE', 'PB'], type: 'review', len: '3 reviews', b: 'What interning at a family office is like, from students who did it.' },
  { t: 'Internship Reviews: Early-Stage VC', s: ['VC'], type: 'review', len: '4 reviews', b: 'Sourcing, memos and how much time you actually spend with founders.' },
  { t: 'One-Page Finance CV Template', s: ['ALL'], type: 'template', len: 'Word and Google Docs', b: 'The right order, and bullet points that lead with the result.' },
  { t: 'Cold Email and LinkedIn Templates', s: ['ALL'], type: 'template', len: '8 templates', b: 'Short notes for reaching people at small firms, and how to follow up.' },
  { t: 'Paper LBO Worksheet', s: ['PE'], type: 'template', len: '1 page', b: 'A blank sheet laid out the way interviewers expect you to work.' }
];
const TYPES = { guide: 'Guide', review: 'Internship Reviews', template: 'Template' };
const lib = { tab: 'bank', sector: 'all', type: 'all', q: '' };
$('#libType').innerHTML = `<option value="all">All Types</option>${Object.entries(TYPES).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}`;
$('#libType').onchange = e => { lib.type = e.target.value; renderRes(); };
$('#libQ').oninput = e => { lib.q = e.target.value.trim().toLowerCase(); renderRes(); };
const SECTOR_CHIPS = [['all', 'All'], ...KEYS.map(k => [k, k === 'PB' ? 'PB & Wealth' : SECTORS[k].short])];
function renderRes() {
  chips($('#libChips'), SECTOR_CHIPS, lib.sector, v => { lib.sector = v; renderRes(); });
  const items = LIB.filter(it => (lib.sector === 'all' || it.s.includes(lib.sector) || it.s.includes('ALL')) && (lib.type === 'all' || it.type === lib.type) && (!lib.q || (it.t + ' ' + it.b).toLowerCase().includes(lib.q)));
  $('#libCount').textContent = `Showing ${items.length} of ${LIB.length}`;
  $('#libGrid').innerHTML = items.map(it => `<article class="res"><div class="res-k"><span>${TYPES[it.type]}</span></div><h3>${esc(it.t)}</h3><p>${esc(it.b)}</p><div class="res-f"><span>${it.s.map(k => k === 'ALL' ? 'All Sectors' : SECTORS[k].short).join(', ')}</span><span>${esc(it.len)}</span></div></article>`).join('')
    || `<p class="empty">Nothing matches that yet. <a href="#guidance" data-topic="Something Else">Tell us what you'd like to see.</a></p>`;
}
// tabs inside a page each have their own address: #directory, #interview-questions, #guides (#tracker and #library still work)
const SUBS = { directory: ['tracker', 'dir'], 'interview-questions': ['library', 'bank'], guides: ['library', 'res'] };
const TAB_HASH = { browse: 'tracker', dir: 'directory', bank: 'interview-questions', res: 'guides' };
const TAB_TITLE = { browse: 'Job Tracker', dir: 'Firm Directory', bank: 'Interview Questions', res: 'Guides' };
// a tab switch inside the page it belongs to rewrites the address in place (no new history entry)
function tabAddress(view, t) {
  const h = location.hash.slice(1);
  if ((SUBS[h] || [h])[0] !== view) return;
  if (h !== TAB_HASH[t]) history.replaceState(null, '', '#' + TAB_HASH[t]);
  document.title = `${TAB_TITLE[t]} | Offr`; markNav(TAB_HASH[t]);
}
function setLibTab(t) {
  lib.tab = t; tabAddress('library', t);
  $$('[data-lt]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.lt === t)));
  $('#libBank').hidden = t !== 'bank'; $('#libRes').hidden = t !== 'res';
}
$$('[data-lt]').forEach(b => b.onclick = () => setLibTab(b.dataset.lt));

/* ---------- job tracker ---------- */
/* a role is listed only when its link opens that exact posting, not a firm's careers or home page */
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
/* every role on the board is a live posting from jobs.json (fetch-jobs.mjs) */
const ROLES = [];
const STAGES = [['saved', 'Saved', '#B7BEBA'], ['applied', 'Applied', '#8A827A'], ['interview', 'Interviewing', '#2B2724'], ['offer', 'Offer', '#1F6B4A'], ['closed', 'Closed', '#626A66']];
const stageName = v => STAGES.find(s => s[0] === v)[1];
// no example applications: the tracker starts empty. Old example entries (ids s0–s5) saved by earlier visits are dropped.
let apps = (store.get('fs-apps2', null) || []).filter(a => !/^s\d+$/.test(String(a.id)));
let outs = new Set(store.get('fs-outs', []));
const saveApps = () => { store.set('fs-apps2', apps); store.set('fs-outs', [...outs]); pushTracker(); };
const jf = { q: '', sec: new Set(), type: new Set(), loc: new Set() };
// every open role, Out ones included: the list, the tab badge and each filter's counts all start from this, so the counts add up to the total
const boardRoles = () => ROLES.filter(r => !r.due || daysTo(r.due) >= 0);
let jtView = 'browse', layout = 'list', editing = null;

function fgroup(el, key, opts) {
  el.innerHTML = opts.map(([v, l]) => `<label><input type="checkbox" value="${esc(v)}"${jf[key].has(v) ? ' checked' : ''}><span>${esc(l)}</span><small>${boardRoles().filter(r => (key === 'sec' ? r.sec || 'OTHER' : r[key]) === v).length}</small></label>`).join('');
  el.onchange = e => { const v = e.target.value; e.target.checked ? jf[key].add(v) : jf[key].delete(v); renderJobs(); };
}
function buildFilters() {
  fgroup($('#fSector'), 'sec', [...[...BANK_SECS, 'PB'].map(k => [k, SECTORS[k].name]), ['OTHER', 'Other Finance']]);
  fgroup($('#fType'), 'type', [['Summer', 'Summer'], ['Off-Cycle', 'Off-Cycle'], ['Internship', 'Dates Not Stated'], ['Part-Time', 'Part-Time'], ['Graduate', 'Graduate']]);
  // one option per country in the job list, biggest first, so a new country shows up by itself
  const locs = {}; boardRoles().forEach(r => { locs[r.loc] = (locs[r.loc] || 0) + 1; });
  fgroup($('#fLoc'), 'loc', Object.keys(locs).sort((a, b) => locs[b] - locs[a] || a.localeCompare(b)).map(l => [l, l]));
}
$('#rQ').oninput = e => { jf.q = e.target.value.trim().toLowerCase(); renderJobs(); };
$('#fToggle').onclick = e => { const f = $('#filters'), on = f.classList.toggle('show'); e.currentTarget.setAttribute('aria-expanded', String(on)); };
$('#fReset').onclick = () => { ['sec', 'type', 'loc'].forEach(k => jf[k].clear()); jf.q = ''; $('#rQ').value = ''; buildFilters(); renderJobs(); };
const posted = n => n === 0 ? 'Posted today' : n === 1 ? 'Posted yesterday' : `Posted ${n}d ago`;
/* the filter column and the role list each scroll on their own, so the page heading stays put: each one's height is the
   space left on screen below its top edge, whether it sits under the heading or is stuck under the header (wide screens only) */
const fitPanes = () => ['#filters', '#jobs'].forEach(s => {
  const f = $(s); if (!f) return;
  if (!matchMedia('(min-width: 901px)').matches || !f.offsetParent) { f.style.maxHeight = ''; return; }
  f.style.maxHeight = Math.max(240, innerHeight - Math.max(f.getBoundingClientRect().top, 90) - 20) + 'px';
});
addEventListener('scroll', fitPanes, { passive: true });
addEventListener('resize', fitPanes);
if ('ResizeObserver' in window) new ResizeObserver(() => fitPanes()).observe(document.body);   // fonts, the job list arriving, tab switches
function renderJobs() {
  const ok = (set, v) => !set.size || set.has(v);
  let list = boardRoles().filter(r => ok(jf.sec, r.sec || 'OTHER') && ok(jf.type, r.type) && ok(jf.loc, r.loc) &&
    (!jf.q || (r.firm + ' ' + r.title).toLowerCase().includes(jf.q)));
  list.sort((a, b) => a.posted - b.posted);
  $('#rCount').textContent = plural(list.length, 'role');
  $('#jobs').innerHTML = list.map(r => {
    const isIn = apps.some(a => a.src === r.id), isOut = outs.has(r.id), n = r.due ? daysTo(r.due) : null;
    return `<li class="${isIn ? 'in' : ''}" style="${isOut ? 'opacity:.5' : ''}">${logo(r.firm)}
<div><h3>${esc(r.title)}</h3><div class="jmeta"><span class="firmname">${esc(r.firm)}</span>${r.sec && SECTORS[r.sec] ? `<span>${SECTORS[r.sec].short}</span>` : ''}<span>${esc(r.loc)}</span><span>${esc(r.type)}</span><span>${posted(r.posted)}</span></div></div>
<div class="jside">${r.due ? `<p class="jdue${n <= 7 ? ' soon' : ''}">Closes ${short(r.due)}<small>${n === 0 ? 'today' : 'in ' + plural(n, 'day')}</small></p>` : ''}
${r.url ? `<a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener" data-apply="${esc(r.id)}">Apply <i class="ic ic-ext" aria-hidden="true"></i></a>` : ''}
<div class="io" role="group" aria-label="Interested in ${esc(r.title)} at ${esc(r.firm)}?"><button type="button" class="out-b" data-io="out" data-id="${r.id}" aria-pressed="${isOut}">Out</button><button type="button" class="in-b" data-io="in" data-id="${r.id}" aria-pressed="${isIn}"><span class="swap"><i class="ic ic-plus" aria-hidden="true"></i><i class="ic ic-check" aria-hidden="true"></i></span>In</button></div></div></li>`;
  }).join('') || '<li class="empty" style="display:block">No roles match these filters.</li>';
  $('#roleCount').textContent = boardRoles().length;
}
$('#jobs').addEventListener('click', e => {
  const b = e.target.closest('[data-io]'); if (!b) return;
  const r = ROLES.find(x => x.id === b.dataset.id);
  if (b.dataset.io === 'in') {
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    const later = fn => setTimeout(fn, 240);
    const i = apps.findIndex(a => a.src === r.id);
    if (i >= 0) { const a = apps.splice(i, 1)[0]; saveApps(); later(renderAll); toast('Removed from My Applications', 'Undo', () => { apps.splice(i, 0, a); saveApps(); renderAll(); }); }
    else { outs.delete(r.id); apps.push({ id: 'a' + Date.now(), src: r.id, firm: r.firm, role: r.title, status: 'saved', due: r.due, link: r.url }); saveApps(); later(renderAll); toast('Saved to My Applications', 'View', () => setJt('mine')); }
  } else {
    if (outs.has(r.id)) { outs.delete(r.id); saveApps(); renderAll(); return; }
    outs.add(r.id); saveApps(); renderAll();
    toast(`Out on ${r.firm}`, 'Undo', () => { outs.delete(r.id); saveApps(); renderAll(); });
  }
});

/* clicking Apply opens the firm's real application page and moves the role to Applied */
document.addEventListener('click', e => {
  const l = e.target.closest('[data-apply]'); if (!l) return;
  const r = ROLES.find(x => x.id === l.dataset.apply); if (!r) return;
  let a = apps.find(x => x.src === r.id);
  if (!a) { a = { id: 'a' + Date.now(), src: r.id, firm: r.firm, role: r.title, due: r.due, link: r.url }; apps.push(a); }
  if (a.status === 'saved' || !a.status) { a.status = 'applied'; a.applied = a.applied || iso(today); }
  a.link = a.link || r.url; outs.delete(r.id);
  saveApps(); setTimeout(renderAll, 300);
  toast(`${r.firm} moved to Applied`, 'View', () => setJt('mine'));
});

function dueText(a) {
  if (!a.due) return '<span class="muted">–</span>';
  const n = daysTo(a.due);
  if (a.status === 'closed') return `<span class="due gone">${short(a.due)}</span>`;
  return `<span class="due${n >= 0 && n <= 3 ? ' soon' : n < 0 ? ' gone' : ''}">${short(a.due)}</span> <span class="muted">${n === 0 ? 'today' : n > 0 ? 'in ' + n + 'd' : -n + 'd ago'}</span>`;
}
const stageSel = a => `<select data-act="stage" aria-label="Stage for ${esc(a.role)}">${STAGES.map(([v, l]) => `<option value="${v}"${v === a.status ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
// empty tracker: a faded example of a filled-in tracker, with a "how it works" card floating over it (kinds of firm, never real ones)
const TUT_ROWS = [['Global Bank', 'Summer Analyst, Investment Banking', 'Interviewing', 'Rd 2 on Thu', 'Superday next week, revise DCF'],
  ['Boutique Adviser', 'M&A Intern', 'Applied', 'Applied 2 Dec', ''], ['Family Office', 'Investment Intern', 'Saved', 'Closes 15 Dec', '']];
const tutorial = () => `<div class="tut"><div class="tut-demo" aria-hidden="true"><table class="apps"><thead><tr><th>Firm</th><th>Role</th><th>Stage</th><th>Next</th><th>Notes</th></tr></thead><tbody>${TUT_ROWS.map(([f, r, s, d, n]) => `<tr><td class="firmcell"><div class="fc"><span class="tut-ic">${f[0]}</span>${f}</div></td><td>${r}</td><td><span class="tut-st">${s}</span></td><td>${d}</td><td class="muted">${n}</td></tr>`).join('')}</tbody></table></div>
<div class="tut-pop" role="note"><p class="lab">How It Works</p><h3>Your Applications Will Show Here</h3><ol><li>Tap In on a role in Browse Roles, or add one yourself.</li><li>Move it along as you hear back: Applied, Interviewing, Offer.</li><li>Open its File to log every round, date and note.</li></ol><div class="tut-cta"><a class="btn" href="#tracker">Browse Roles</a><button type="button" class="btn ghost" id="tutAdd">Add an Application</button></div></div></div>`;
function renderMine() {
  const c = v => apps.filter(a => a.status === v).length;
  const sent = apps.filter(a => a.status !== 'saved').length, heard = c('interview') + c('offer');
  $('#kpis').innerHTML = [[c('saved'), 'Saved'], [sent, 'Applied'], [heard, 'Interviews'], [c('offer'), 'Offers'], [sent ? Math.round(heard / sent * 100) + '%' : '–', 'Response Rate']]
    .map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
  $$('[data-lv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lv === layout)));
  const sorted = apps.slice().sort((a, b) => STAGES.findIndex(s => s[0] === a.status) - STAGES.findIndex(s => s[0] === b.status) || (a.due || '9').localeCompare(b.due || '9'));
  if (!apps.length) { $('#mine').innerHTML = tutorial(); return; }
  if (layout === 'list') {
    $('#mine').innerHTML = `<div class="tscroll"><table class="apps"><thead><tr><th>Firm</th><th>Role</th><th>Stage</th><th>Deadline</th><th>Applied</th><th>Notes</th><th></th></tr></thead><tbody>${sorted.map(a => `<tr data-id="${esc(a.id)}">
<td class="firmcell"><div class="fc">${logo(a.firm)}${esc(a.firm)}</div></td><td class="rolecell">${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.role)} <i class="ic ic-ext" aria-hidden="true"></i></a>` : esc(a.role)}</td><td>${stageSel(a)}</td>
<td data-l="Deadline">${dueText(a)}</td><td data-l="Applied">${a.applied ? short(a.applied) : '<span class="muted">–</span>'}</td><td class="notecell muted">${esc(a.note || '')}</td>
<td class="acts"><button type="button" class="linkbtn" data-act="file">Open File</button><button type="button" class="linkbtn" data-act="edit">Edit</button><button type="button" class="linkbtn" data-act="del">Delete</button></td></tr>`).join('')}</tbody></table></div>`;
  } else {
    $('#mine').innerHTML = `<div class="board">${STAGES.map(([v, l, col]) => { const list = sorted.filter(a => a.status === v); return `<section class="col" style="--c:${col}"><h3>${l}<span>${list.length}</span></h3>${list.map(a => `<article class="card" data-id="${esc(a.id)}"><h4>${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.role)}</a>` : esc(a.role)}</h4><p>${esc(a.firm)}</p>${a.due ? `<p>${dueText(a)}</p>` : ''}${stageSel(a)}<div><button type="button" class="linkbtn" data-act="file">Open File</button><button type="button" class="linkbtn" data-act="edit">Edit</button><button type="button" class="linkbtn" data-act="del">Delete</button></div></article>`).join('')}</section>`; }).join('')}</div>`;
  }
}
function renderAll() { renderJobs(); renderMine(); }
$('#mine').addEventListener('change', e => {
  const s = e.target.closest('[data-act=stage]'); if (!s) return;
  const a = apps.find(x => x.id === s.closest('[data-id]').dataset.id);
  a.status = s.value; if (a.status !== 'saved' && !a.applied) a.applied = iso(today);
  saveApps(); renderAll(); toast(`Moved to ${stageName(a.status)}`);
});
$('#mine').addEventListener('click', e => {
  if (e.target.closest('#tutAdd')) { openForm(null); $('#appForm').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const id = b.closest('[data-id]').dataset.id, i = apps.findIndex(x => x.id === id), a = apps[i];
  if (b.dataset.act === 'file') { openFile(id); return; }
  if (b.dataset.act === 'edit') { openForm(a); $('#appForm').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  else { apps.splice(i, 1); saveApps(); renderAll(); toast(`Deleted ${a.firm}`, 'Undo', () => { apps.splice(i, 0, a); saveApps(); renderAll(); }); }
});
$$('[data-lv]').forEach(b => b.onclick = () => { layout = b.dataset.lv; renderMine(); });
$('#fStage').innerHTML = STAGES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
function openForm(a) {
  editing = a ? a.id : null;
  $('#formTitle').textContent = a ? 'Edit Application' : 'Add an Application';
  $('#fSave').textContent = a ? 'Save Changes' : 'Save';
  $('#fFirm').value = a?.firm || ''; $('#fRole').value = a?.role || ''; $('#fStage').value = a?.status || 'saved';
  $('#fDue').value = a?.due || ''; $('#fLink').value = a?.link || ''; $('#fNote').value = a?.note || '';
  $('#appForm').hidden = false; $('#fFirm').focus();
}
$('#addBtn').onclick = () => openForm(null);
$('#fCancel').onclick = () => { $('#appForm').hidden = true; editing = null; };
$('#appForm').onsubmit = e => {
  e.preventDefault(); if (!e.target.reportValidity()) return;
  const d = { firm: $('#fFirm').value.trim(), role: $('#fRole').value.trim(), status: $('#fStage').value, due: $('#fDue').value, link: $('#fLink').value.trim(), note: $('#fNote').value.trim() };
  if (d.status !== 'saved') d.applied = iso(today);
  if (editing) { const a = apps.find(x => x.id === editing); if (a.applied) d.applied = a.applied; if (d.status === 'saved') delete d.applied; Object.assign(a, d); toast('Saved your changes'); }
  else { apps.push({ id: 'a' + Date.now(), ...d }); toast(`Added to ${stageName(d.status)}`); }
  saveApps(); $('#appForm').hidden = true; editing = null; renderAll();
};
function setJt(v) {
  if (v === 'mine') { location.hash = '#account'; return; }   // My Applications lives in My Account
  jtView = v;
  $$('[data-jt]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.jt === v)));
  $('#jtBrowse').hidden = v !== 'browse'; $('#jtDir').hidden = v !== 'dir';
  fitPanes();
  $('#jtTitle').textContent = v === 'dir' ? 'Firm Directory' : 'Job Tracker';
  tabAddress('tracker', v);
  if (v === 'dir') renderDir();
}
$$('[data-jt]').forEach(b => b.onclick = () => setJt(b.dataset.jt));

/* ---------- firm directory ---------- */
const dir = { g: 'all', t: 'all', q: '' };
const brs = f => f[1].split(';');
const openRoles = n => ROLES.filter(r => r.firm.toLowerCase() === n.toLowerCase() && (!r.due || daysTo(r.due) >= 0));
function renderDir() {
  chips($('#dirChips'), [['all', 'All'], ...DIR_GROUPS.map(g => [g, g])], dir.g, v => { dir.g = v; dir.t = 'all'; renderDir(); });
  // IB is split by bank tier, every other branch by firm size
  const SIZES = ['Boutique', 'Mid-Market', 'Large'];
  const tiers = (dir.g === 'Investment Banking' ? DIR_TIERS.filter(t => !SIZES.slice(1).includes(t)) : SIZES).filter(t => DIRECTORY.some(f => f[5] === t && brs(f).includes(dir.g)));
  $('#dirTiers').hidden = !tiers.length;
  chips($('#dirTiers'), [['all', 'All Tiers'], ...tiers.map(t => [t, t])], dir.t, v => { dir.t = v; renderDir(); });
  const list = DIRECTORY.filter(f => (dir.g === 'all' || brs(f).includes(dir.g)) && (dir.t === 'all' || f[5] === dir.t) && (!dir.q || f[0].toLowerCase().includes(dir.q)));
  // All: each firm once, under its main branch. A chosen branch also lists firms where it is a secondary branch.
  const groups = dir.g === 'all' ? DIR_GROUPS.map(g => [g, list.filter(f => brs(f)[0] === g)]) : [[dir.g, list]];
  $('#dirList').innerHTML = groups.filter(([, fs]) => fs.length).map(([g, fs]) => `<section class="dir-group"><h3>${esc(g)} <span>${fs.length}</span></h3><ul class="dir">${fs.map(([n, , url, how, email, tier, apply]) => {
    const roles = openRoles(n);
    return `<li>${logo(n)}<div><b>${esc(n)}</b>${tier ? ` <span class="dir-tier">${esc(tier)}</span>` : ''}${apply ? ` <span class="dir-how">${esc(apply)}</span>` : ''}${how ? `<p>${esc(how)}</p>` : ''}</div><div class="dir-act">${roles.length ? `<button type="button" class="linkbtn" data-dirroles="${esc(n)}">${plural(roles.length, 'Open Role')}</button>` : ''}${email ? `<a class="linkbtn" href="mailto:${esc(email)}">${esc(email)}</a>` : ''}${url ? `<a class="btn ghost sm" href="${esc(url)}" target="_blank" rel="noopener">Website <i class="ic ic-ext" aria-hidden="true"></i></a>` : '<span class="muted">Email address coming</span>'}</div></li>`;
  }).join('')}</ul></section>`).join('') || '<p class="empty">No firms match.</p>';
  $('#dirCount').textContent = DIRECTORY.length;
}
$('#dirQ').oninput = e => { dir.q = e.target.value.trim().toLowerCase(); renderDir(); };
$('#dirList').addEventListener('click', e => {
  const b = e.target.closest('[data-dirroles]'); if (!b) return;
  jf.q = b.dataset.dirroles.toLowerCase(); $('#rQ').value = b.dataset.dirroles; setJt('browse'); renderJobs(); toTop();
});
$('#dirCount').textContent = DIRECTORY.length;

/* ---------- mailing lists and form sign-ups: Supabase table `inbox` (supabase/inbox.sql) ---------- */
// Anyone can add a row; nobody can read them from the site. 409 means already on that list, which is fine.
// shortcut: no captcha or rate limit; turn on Supabase's captcha if spam shows up.
async function toInbox(kind, topic, email, data = {}) {
  if (!CONFIG.supabaseUrl) return false;
  try {
    const r = await fetch(`${CONFIG.supabaseUrl}/rest/v1/inbox`, { method: 'POST', headers: { apikey: CONFIG.supabaseKey, Authorization: `Bearer ${CONFIG.supabaseKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ kind, topic, email: email || null, data }) });
    return r.ok || r.status === 409;
  } catch (e) { return false; }
}
// every "email me" button: data-notify="<list>" opens one pop-up that adds the visitor's email to that list
let notifyTopic = '';
function openNotify(topic, title, text) {
  notifyTopic = topic; $('#ndT').textContent = title; $('#ndP').textContent = text; $('#ndMsg').textContent = '';
  if (AUTH.user?.email && !$('#ndEmail').value) $('#ndEmail').value = AUTH.user.email;
  $$('dialog[open]').forEach(d => d.close());
  $('#notifyDlg').showModal(); $('#ndEmail').focus();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-notify]'); if (b) { e.preventDefault(); if (CONFIG.prepCheckoutUrl && b.closest('.gate')) return buyPrep(); openNotify(b.dataset.notify, b.dataset.nTitle, b.dataset.nText); } });
$('#notifyDlg').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.closest('[data-close], a[href^="#"]')) e.currentTarget.close(); });
$('#notifyForm').onsubmit = async e => {
  e.preventDefault(); const f = e.currentTarget, msg = $('#ndMsg');
  if (!f.reportValidity()) return;
  msg.textContent = 'Saving…';
  if (await toInbox('list', notifyTopic, $('#ndEmail').value.trim(), { name: $('#ndName').value.trim(), page: location.hash })) {
    if (notifyTopic.startsWith('firm-file:')) { notified.add(notifyTopic.slice(10)); store.set('fs-notify', [...notified]); if (fileId) renderAccount(); }
    f.reset(); $('#notifyDlg').close(); toast('You’re on the list. We’ll email you.'); return;
  }
  msg.innerHTML = `That didn’t save. Email <a href="mailto:${CONFIG.email}?subject=${encodeURIComponent('Add me: ' + notifyTopic)}">${CONFIG.email}</a> and we’ll add you.`;
};

/* ---------- personal guidance and hiring forms ---------- */
const LABELS = { rv_firm: 'Firm', rv_role: 'Role', rv_when: 'When', rv_type: 'Type', rv_overall: 'Overall', rv_learning: 'Learning', rv_mentorship: 'Mentorship', rv_culture: 'Culture', rv_balance: 'Work-life balance', rv_offer: 'Return offer', rv_interview: 'Interview difficulty', rv_pros: 'Pros', rv_cons: 'Cons', rv_advice: 'Advice', name: 'Name', email: 'Email', telegram: 'Telegram', school: 'School', year: 'Year', interest: 'Interested in', session: 'Request', price_seen: 'Mock price shown', consent: 'Privacy consent', times: 'Good times', message: 'Message', firm: 'Firm', roles: 'Roles', timing: 'Timing', help: 'Interested in' };
$('#sInterest').innerHTML = [...KEYS.map(k => SECTORS[k].name), 'Not Sure Yet'].map(n => `<label><input type="checkbox" name="interest" value="${esc(n)}"><span>${esc(n)}</span></label>`).join('');
/* hiring form: one block per role, + adds another */
let roleN = 0;
function roleRow(first) {
  const n = ++roleN;
  return `<div class="role"><div class="role-head"><b>Role 1</b>${first ? '' : '<button type="button" class="linkbtn" data-rm>Remove</button>'}</div>
<div class="role-grid"><div class="field"><label for="rT${n}">Role Title</label><input id="rT${n}" name="role_title" placeholder="e.g. M&amp;A Intern"></div>
<div class="field"><label for="rS${n}">Number of Spots</label><input id="rS${n}" name="role_spots" type="number" min="1" max="99" inputmode="numeric" placeholder="e.g. 2"></div>
<div class="field"><label for="rP${n}">Time Period</label><input id="rP${n}" name="role_period" placeholder="e.g. May–Aug 2027"></div></div></div>`;
}
function numberRoles() { $$('#roleRows .role-head b').forEach((b, i, all) => { b.textContent = `Role ${i + 1}`; }); }
function resetRoles() { $('#roleRows').innerHTML = roleRow(true); numberRoles(); }
function roleLines(form) {
  return $$('.role', form).map(r => {
    const [t, s, p] = $$('input', r).map(i => i.value.trim());
    return [t, s && `${s} ${+s === 1 ? 'spot' : 'spots'}`, p].filter(Boolean).join(', ');
  }).filter(Boolean).map((v, i, all) => [all.length > 1 ? `Role ${i + 1}` : 'Role', v]);
}
resetRoles();
$('#addRole').onclick = () => {
  $('#roleRows').insertAdjacentHTML('beforeend', roleRow(false)); numberRoles();
  $('#roleRows .role:last-child input').focus();
};
$('#roleRows').addEventListener('click', e => {
  const b = e.target.closest('[data-rm]'); if (!b) return;
  b.closest('.role').replaceWith(); numberRoles(); $('#addRole').focus();
});
function wireForm(form, subject) {
  const done = form.nextElementSibling;
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!form.reportValidity()) return;
    const fd = new FormData(form), seen = new Set(), lines = [], fields = {};
    for (const k of fd.keys()) {
      if (seen.has(k)) continue; seen.add(k);
      if (k.startsWith('role_')) { if (k === 'role_title') roleLines(form).forEach(([l, v]) => { lines.push(`${l}: ${v}`); fields[l] = v; }); continue; }
      let v = fd.getAll(k).map(x => String(x).trim()).filter(Boolean).join(', ');
      if (k === 'telegram' && v && !v.startsWith('@')) v = '@' + v;
      if (v) { lines.push(`${LABELS[k] || k}: ${v}`); fields[LABELS[k] || k] = v; }
    }
    const text = lines.join('\n'), subj = subject(fd);
    let ok = false;
    if (CONFIG.formEndpoint) {
      try { ok = (await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: subj, ...fields }) })).ok; } catch (err) { /* fall back below */ }
    } else ok = await toInbox('form', form.id, fd.get('email'), { subject: subj, ...fields });
    if (ok) { done.innerHTML = '<h3>Thanks, That\'s With Us</h3><p>We\'ll reply by email.</p>'; form.hidden = true; done.hidden = false; form.reset(); if (form.id === 'firmForm') resetRoles(); return; }
    done.innerHTML = `<h3>Almost There</h3><p>That didn't send, so nothing has reached us yet. Copy the message and email it to <strong>${CONFIG.email}</strong>.</p>
<pre class="msg">${esc('Subject: ' + subj + '\n\n' + text)}</pre>
<div class="ctas"><button type="button" class="btn" data-d="copy">Copy Message</button><a class="btn ghost" href="mailto:${CONFIG.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(text)}">Open Email App</a><button type="button" class="linkbtn" data-d="edit">Edit</button></div>`;
    form.hidden = true; done.hidden = false;
    done.onclick = ev => {
      const d = ev.target.closest('[data-d]'); if (!d) return;
      if (d.dataset.d === 'edit') { done.hidden = true; form.hidden = false; return; }
      navigator.clipboard.writeText('Subject: ' + subj + '\n\n' + text).then(() => toast('Copied. Paste it into an email to ' + CONFIG.email))
        .catch(() => { const r = document.createRange(); r.selectNodeContents($('.msg', done)); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('Selected. Press Ctrl+C or Cmd+C to copy'); });
    };
  });
}
// Mock price test (8 Dec to 31 Jan): each browser sees one price, S$30 or S$45, and keeps it.
// shortcut: no analytics, the price shown rides along in each request email; count those until bookings run through Stripe.
const MOCK = store.get('fs-mock', 0) || (Math.random() < 0.5 ? 30 : 45); store.set('fs-mock', MOCK);
$$('.js-mock').forEach(el => { el.textContent = S$(MOCK); });
$('#studentForm [name=price_seen]').defaultValue = S$(MOCK);
wireForm($('#studentForm'), fd => `Personal guidance request: ${fd.get('session')} (${fd.get('name')})`);
wireForm($('#firmForm'), fd => `Hiring enquiry: ${fd.get('firm')}`);
wireForm($('#reviewForm'), fd => `Internship review: ${fd.get('rv_firm')} (${fd.get('rv_role')})`);

/* ---------- social proof: offers our past clients landed ---------- */
// They are not paying customers, so the section says who they are. Names are masked on purpose; each senior agreed to the quote written for them.
const TESTIMONIALS = [
  { name: 'A***** T**', quote: 'I didn’t know boutiques like Zico even took interns until a senior mentioned it. Most of my prep was asking people who’d sat the same interviews what actually came up.', firms: ['Zico Capital', 'Reciprocus International'] },
  { name: 'L*** W***', quote: 'I applied to a lot of places and lost track of half of them by October. Writing down every round as it happened is the only reason I didn’t miss a deadline.', firms: ['Oakwood & Drehem Capital', 'Dymon Asia Private Equity', 'ICG Asset Management', 'Sumitomo Mitsui Banking Corporation', 'MFS Investment Management', 'DBS'] },
  { name: 'I***** G****', quote: 'The technicals I could learn from guides. What helped was a mock with someone who’d done the PE interview the year before and told me exactly where I was rambling.', firms: ['TNB Aura', 'Schroders Private Equity'] },
  { name: 'J******* L**', quote: 'I spent weeks on modelling and almost no time on the firms themselves. A senior who’d sat the Dymon rounds told me they’d ask why this fund, and that turned out to be most of the interview.', firms: ['Titan Capital', 'Dymon Asia Private Equity', 'OCBC'] }
];
const tstTile = t => `<article class="tst" tabindex="0" aria-label="${esc(t.name)}, ${t.firms.length} offers. Press Enter to see the firms">
<div class="flip"><div class="flip-in">
<div class="flip-face flip-front">${t.quote ? `<span class="tst-mark" aria-hidden="true">“</span><blockquote class="tst-q">${esc(t.quote)}</blockquote>` : ''}<dl class="tst-id"><div><dt>Name</dt><dd>${esc(t.name)}</dd></div><div><dt>Offers</dt><dd>${t.firms.length} firms</dd></div></dl></div>
<div class="flip-face flip-back" aria-hidden="true"><p class="tst-k">Accepted By</p><ul class="tst-firms">${t.firms.map(f => `<li>${logo(f)}<span>${esc(f)}</span></li>`).join('')}</ul></div>
</div></div></article>`;
// flip on tap (touch screens have no hover) and with Enter/Space from the keyboard
document.addEventListener('click', e => { const t = e.target.closest('.tst'); if (!t || e.target.closest('a')) return; if (matchMedia('(hover: none)').matches) t.classList.toggle('is-flipped'); });
document.addEventListener('keydown', e => { const t = e.target.closest && e.target.closest('.tst'); if (!t || e.target !== t || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); t.classList.toggle('is-flipped'); const back = t.querySelector('.flip-back'); back.setAttribute('aria-hidden', String(!t.classList.contains('is-flipped'))); });
['#tstHome', '#tstGuide'].forEach(sel => { const el = $(sel); if (el) el.innerHTML = TESTIMONIALS.map(tstTile).join(''); });

/* ---------- internship reviews (Glassdoor-style) ---------- */
// Approved reviews live in reviews.json: { "reviews": [ { firm, role, when, type, overall, learning, mentorship,
// culture, balance, offer, interview, pros, cons, advice, date } ] }. New submissions come in through the form for checking.
let REVIEWS = [];
const rv = { q: '', firm: null };
const RV_PARTS = [['learning', 'Learning'], ['mentorship', 'Mentorship'], ['culture', 'Culture'], ['balance', 'Work-Life Balance']];
const avg = xs => { const v = xs.filter(x => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
const squares = (n, label) => `<span class="sq" role="img" aria-label="${label || 'Rated'} ${n.toFixed(1)} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${n >= i - .25 ? 'on' : n >= i - .75 ? 'half' : ''}"></i>`).join('')}</span>`;
function renderReviews() {
  const box = $('#rvList'), firmBox = $('#rvFirm'), writing = !$('#rvWriteBox').hidden;
  box.hidden = writing || !!rv.firm; firmBox.hidden = writing || !rv.firm;
  const byFirm = {};
  REVIEWS.forEach(r => (byFirm[r.firm] ||= []).push(r));
  if (rv.firm) {
    const list = byFirm[rv.firm] || [], o = avg(list.map(r => r.overall)), offers = list.filter(r => r.offer === 'Yes').length;
    firmBox.innerHTML = `<button type="button" class="linkbtn" data-rvback><i class="ic ic-back" aria-hidden="true"></i> All Firms</button>
<div class="rv-head">${logo(rv.firm)}<div><h2>${esc(rv.firm)}</h2><p>${plural(list.length, 'Review')}</p></div><div class="rv-score"><b>${o.toFixed(1)}</b>${squares(o, 'Overall')}</div></div>
<div class="rv-break">${RV_PARTS.map(([k, l]) => { const a = avg(list.map(r => r[k])); return `<div><span>${l}</span><span class="bar"><i style="width:${a / 5 * 100}%"></i></span><b>${a ? a.toFixed(1) : '–'}</b></div>`; }).join('')}
<div><span>Return Offer</span><span class="bar"><i style="width:${list.length ? offers / list.length * 100 : 0}%"></i></span><b>${list.length ? Math.round(offers / list.length * 100) + '%' : '–'}</b></div></div>
<ol class="rv-items">${list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(r => `<li><div class="rv-meta"><b>${esc(r.role)}</b><span>${esc([r.when && r.type && String(r.when).toLowerCase().includes(String(r.type).toLowerCase()) ? '' : r.type, r.when].filter(Boolean).join(', '))}</span>${squares(r.overall || 0, 'Overall')}</div>
<dl><div><dt>Pros</dt><dd>${esc(r.pros)}</dd></div><div><dt>Cons</dt><dd>${esc(r.cons)}</dd></div>${r.advice ? `<div><dt>Advice</dt><dd>${esc(r.advice)}</dd></div>` : ''}</dl>
<p class="rv-foot">${r.interview ? `Interview: ${esc(r.interview)}` : ''}${r.offer ? ` · Return offer: ${esc(r.offer)}` : ''}</p></li>`).join('')}</ol>`;
    return;
  }
  const firms = Object.keys(byFirm).filter(f => !rv.q || f.toLowerCase().includes(rv.q)).sort((a, b) => byFirm[b].length - byFirm[a].length || a.localeCompare(b));
  box.innerHTML = firms.length
    ? `<div class="firm-h rv-h" aria-hidden="true"><span></span><span>Firm</span><span>Rating</span><span>Reviews</span><span></span></div>` + firms.map(f => { const o = avg(byFirm[f].map(r => r.overall)); return `<button type="button" class="firm rv-row" data-rvfirm="${esc(f)}">${logo(f)}<span class="fm-n"><b>${esc(f)}</b></span><span class="fm-c">${o.toFixed(1)} ${squares(o)}</span><span class="fm-c">${byFirm[f].length}</span><i class="ic ic-go" aria-hidden="true"></i></button>`; }).join('')
    : `<div class="rv-empty"><h2>${rv.q ? 'No Reviews for That Firm Yet' : 'No Reviews Yet'}</h2><p class="body">${rv.q ? 'Did you intern there? Your review would be the first.' : 'The first reviews go live once they’re checked. Interned somewhere? Be the first to write one.'}</p><button type="button" class="btn" data-rvwrite>Write a Review <i class="ic ic-go" aria-hidden="true"></i></button></div>`;
}
function openReviewForm(open) {
  $('#rvWriteBox').hidden = !open; rv.firm = open ? null : rv.firm; renderReviews();
  if (open) setTimeout(() => { $('#rvWriteBox').scrollIntoView({ block: 'start' }); $('#rvFirmIn').focus({ preventScroll: true }); }, 60);
}
// rating pickers: five square buttons per question (radio inputs underneath)
$$('#reviewForm .rate').forEach(el => {
  const n = el.dataset.name;
  el.innerHTML = [1, 2, 3, 4, 5].map(i => `<label><input type="radio" name="${n}" value="${i}"${el.dataset.required !== undefined && i === 1 ? ' required' : ''}><span>${i}</span></label>`).join('') + '<small>1 Poor · 5 Excellent</small>';
});
$('#rvQ').oninput = e => { rv.q = e.target.value.trim().toLowerCase(); rv.firm = null; renderReviews(); };
document.addEventListener('click', e => {
  if (e.target.closest('[data-rvwrite]')) { openReviewForm(true); return; }
  if (e.target.closest('[data-rvclose]')) { openReviewForm(false); return; }
  if (e.target.closest('[data-rvback]')) { rv.firm = null; renderReviews(); return; }
  const f = e.target.closest('[data-rvfirm]'); if (f) { rv.firm = f.dataset.rvfirm; renderReviews(); window.scrollTo(0, 0); }
});
fetch('reviews.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j && Array.isArray(j.reviews)) { REVIEWS = j.reviews; renderReviews(); } }).catch(() => {});
renderReviews();

/* ---------- my account: sign-in (Supabase) and the personal tracker ----------
   With CONFIG.supabaseUrl/supabaseKey blank, the tracker is kept on this device only and nobody can sign in.
   Set both (see supabase/README.md) and students sign in with an emailed link; their tracker is saved to
   the `trackers` table and follows them across devices. */
const authOn = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseKey);
const fkey = n => String(n || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
/* ---------- Prepare pages: free quiz for everyone, paid pages for accounts in prep_access ----------
   The published prep.js holds only the quiz (make-prep.mjs). CV Review, the Resource Library and Technicals Practice
   are in prep-full.js in the private Storage bucket "paid", which Supabase sends only to accounts listed in
   prep_access (supabase/prep-access.sql). That account gets the full file instead, and the paywalls come off. */
let prepPaid = false, prepFree = false;   // which Prepare file this tab loaded
async function loadPrep() {
  let src = 'prep.js?v=9fed0f7a';
  if (AUTH.sb) {
    const { data: { session } } = await AUTH.sb.auth.getSession();
    if (session) {
      const paid = AUTH.sb.storage.from('paid');
      const { data } = await paid.download('prep-full.js');
      if (data) {
        const names = ['Offr-CV-Template.docx', 'Offr-DCF-Template-Blank.xlsx', 'Offr-DCF-Template-Worked.xlsx', 'Offr-LBO-Template-Blank.xlsx', 'Offr-LBO-Template-Worked.xlsx'];
        const { data: links } = await paid.createSignedUrls(names.map(n => 'templates/' + n), 6 * 3600, { download: true });
        window.OFFR.paidLinks = Object.fromEntries((links || []).filter(l => l.signedUrl).map((l, i) => [names[i], l.signedUrl]));
        src = URL.createObjectURL(new Blob([await data.text()], { type: 'text/javascript' }));
        prepPaid = true;
        $$('.gate').forEach(g => { g.querySelector('.paywall')?.remove(); const p = g.querySelector('.prep'); p.inert = false; p.removeAttribute('aria-hidden'); g.classList.remove('gate', 'file-lock'); });
      }
    }
  }
  prepFree = !prepPaid;
  await loadScript(src).catch(() => toast('Couldn’t load this page. Refresh to try again.'));
}
// The Prep Pass is tied to an account, so the buyer signs in first; the Stripe webhook reads "<user id>__prep" and adds prep_access
function buyPrep() {
  if (!AUTH.user) { location.hash = '#account'; toast('Sign in first, then unlock'); return; }
  const u = new URL(CONFIG.prepCheckoutUrl);
  u.searchParams.set('client_reference_id', `${AUTH.user.id}__prep`);
  if (AUTH.user.email) u.searchParams.set('prefilled_email', AUTH.user.email);
  sessionStorage.removeItem('prep-reloaded');   // a tester whose tab already reloaded once still gets the pages after paying
  location.href = u.href;
}
/* ---------- access codes: days of Prepare access, checked and counted by redeem_code (supabase/access-codes.sql) ---------- */
if (authOn()) $$('.gate .paywall').forEach(p => p.insertAdjacentHTML('beforeend', '<details class="pw-code"><summary>Have a Code?</summary><form class="pw-codef"><div class="field"><input name="code" required maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Your code"></div><button class="btn ghost" type="submit">Use Code</button></form><p class="pw-p" role="status"></p></details>'));
const CODE_NO = { used: 'This account has already used a code.', ended: 'That code has been used up or has ended.', already: 'You already have the Prep Pass. Refresh the page.', wrong: 'That code doesn’t match. Check it and try again.' };
async function useCode(code, say) {
  const { data, error } = await AUTH.sb.rpc('redeem_code', { p_code: code });
  if (error || !data) { say('We couldn’t check that code. Try again in a minute.'); return false; }
  if (!data.ok) { say(CODE_NO[data.reason] || CODE_NO.wrong); return false; }
  say(`Unlocked until ${new Date(data.until).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' })}.`);
  await new Promise(ok => setTimeout(ok, 2000));   // long enough to read the date
  return true;
}
document.addEventListener('submit', async e => {
  const f = e.target.closest('.pw-codef'); if (!f) return;
  e.preventDefault();
  const code = f.elements.code.value.trim(), b = f.querySelector('button'), msg = f.nextElementSibling;
  if (!code) return;
  if (!AUTH.user) {   // the sign-in link opens a new tab, so the code waits in localStorage (afterAuth uses it)
    localStorage.setItem('fs-code', JSON.stringify({ code, back: location.hash }));
    location.hash = '#account'; toast('Sign in and we’ll use your code'); return;
  }
  b.disabled = true; msg.textContent = 'Checking…';
  if (await useCode(code, t => { msg.textContent = t; })) location.reload();
  b.disabled = false;
});
async function initAuth() {
  renderWho();
  if (!authOn()) return;
  try { await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'); } catch (e) { return; }
  AUTH.sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, { auth: { flowType: 'pkce' } });
  AUTH.sb.auth.onAuthStateChange((ev, session) => {
    const u = session?.user || null;
    if ((u && u.id) === (AUTH.user && AUTH.user.id)) return;
    AUTH.user = u;
    setTimeout(afterAuth);   // Supabase asks that its own calls wait until this callback has returned
  });
  AUTH.sb.from('firm_file_index').select('*').then(({ data }) => {
    (data || []).forEach(r => { AUTH.index[r.firm_key] = r; });
    if (fileId) renderAccount();
  });
  renderWho();
}
async function afterAuth() {
  renderWho();
  if (!AUTH.user) { renderAll(); renderAccount(); return; }
  const [{ data: t }, { data: u }] = await Promise.all([
    AUTH.sb.from('trackers').select('apps').eq('user_id', AUTH.user.id).maybeSingle(),
    AUTH.sb.from('unlocks').select('firm_key').eq('user_id', AUTH.user.id)
  ]);
  const { data: pass } = await AUTH.sb.from('passes').select('user_id').eq('user_id', AUTH.user.id).maybeSingle();
  AUTH.pass = !!pass;
  const remote = Array.isArray(t?.apps) ? t.apps : [], ids = new Set(remote.map(a => a.id));
  apps = [...remote, ...apps.filter(a => !ids.has(a.id))];   // anything tracked before signing in joins the account
  AUTH.unlocks = new Set((u || []).map(x => x.firm_key));
  saveApps(); renderAll(); renderAccount();
  const held = JSON.parse(localStorage.getItem('fs-code') || 'null');   // a code typed before signing in
  if (held) {
    localStorage.removeItem('fs-code');
    if (await useCode(held.code, toast)) { history.replaceState(null, '', held.back || '#library'); location.reload(); return; }
  }
  // just signed in with Prepare access while this tab has the free file: reload once to get the paid pages
  if (prepFree && !sessionStorage.getItem('prep-reloaded')) {
    let acc = null;
    const tries = new URLSearchParams(location.search).get('paid') === 'prep' ? 15 : 1;   // back from Stripe: its webhook can take a few seconds
    for (let i = 0; i < tries && !acc; i++) {
      if (i) await new Promise(ok => setTimeout(ok, 2000));
      ({ data: acc } = await AUTH.sb.from('prep_access').select('expires_at').eq('user_id', AUTH.user.id).maybeSingle());
      if (acc?.expires_at && new Date(acc.expires_at) < new Date()) acc = null;   // a code that has run out
    }
    if (acc) { sessionStorage.setItem('prep-reloaded', '1'); location.reload(); }
  }
}
let pushT = null;
function pushTracker() {
  if (!AUTH.user) return;
  clearTimeout(pushT);
  pushT = setTimeout(() => AUTH.sb.from('trackers').upsert({ user_id: AUTH.user.id, apps, updated_at: new Date().toISOString() })
    .then(({ error }) => { if (error) toast('Couldn’t reach your account. Saved on this device for now.'); }), 600);
}
// a tab left open on a second device would push an old tracker over newer changes: re-read the account on return
document.addEventListener('visibilitychange', () => { if (!document.hidden && AUTH.user) afterAuth(); });
function renderWho() {
  const who = $('#acctWho'), on = authOn() && AUTH.sb;
  if (AUTH.user) who.innerHTML = `<span>Signed in as ${esc(AUTH.user.email || 'you')}</span><button type="button" class="linkbtn" id="signOut">Sign Out</button>`;
  else if (on) who.innerHTML = '';
  else who.innerHTML = '';
  $('#signIn').hidden = !on || !!AUTH.user;
  $('#siGoogle').hidden = !CONFIG.googleSignIn;
  $('#saveNote').textContent = AUTH.user ? 'Saved to your Offr account.' : on ? 'Saved on this device. Sign in to keep it across devices.' : 'Saved on this device.';
}
$('#signIn').onsubmit = async e => {
  e.preventDefault();
  const email = $('#siEmail').value.trim(), msg = $('#siMsg');
  if (!/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = 'Enter your email address first.'; $('#siEmail').focus(); return; }
  if (!$('#siConsent').checked) { msg.textContent = 'Tick the box to agree to the Privacy Notice first.'; return; }
  msg.textContent = 'Sending…';
  const { error } = await AUTH.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname + '#account' } });
  msg.textContent = error ? 'That didn’t send. Check the address and try again.' : `Check ${email} for your sign-in link. Open it in this browser.`;
};
$('#siGoogle').onclick = () => !$('#siConsent').checked ? ($('#siMsg').textContent = 'Tick the box to agree to the Privacy Notice first.') : AUTH.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname + '#account' } });
document.addEventListener('click', async e => {
  if (!e.target.closest('#signOut')) return;
  await AUTH.sb.auth.signOut();
  apps = []; AUTH.unlocks = new Set(); AUTH.pass = false; fileId = null;   // a shared laptop keeps nothing of yours
  saveApps(); renderAll(); renderAccount(); toast('Signed out');
  if (prepPaid) location.reload();   // drop the paid pages from this tab
});

/* ---------- application file: one per tracked role, paywalled per firm ----------
   A firm's file unlocks for PRICE.file once, for every role tracked at that firm.
   The questions live in Supabase (`firm_files`) and are only sent to accounts with a row in `unlocks`,
   which the Stripe webhook adds after payment. Firms with no file yet show "Being Built" instead of a price. */
const FILE_ROUNDS = [['applied', 'Applied'], ['test', 'Online Test or HireVue'], ['case', 'Case Study'], ['r1', 'Round 1'], ['r2', 'Round 2'], ['final', 'Final Round or Superday']];
const OUTCOMES = [['', 'Still Going'], ['offer', 'Offer'], ['rejected', 'Rejected'], ['withdrew', 'Withdrew']];
let fileId = null;
const notified = new Set(store.get('fs-notify', []));
function openFile(id) { fileId = id; if (location.hash !== '#account') location.hash = '#account'; else { renderAccount(); toTop(); } }
function renderAccount() {
  const a = fileId && apps.find(x => x.id === fileId);
  if (!a) fileId = null;
  $('#acctMain').hidden = !!a; $('#appFile').hidden = !a;
  if (a) renderFile(a);
}
const nextRound = a => { const rs = FILE_ROUNDS.slice(1), last = rs.map(([k]) => !!a.rounds?.[k]?.done).lastIndexOf(true), r = rs[last + 1]; return r ? r[1] : null; };
function syncStatus(a) {
  const rs = a.rounds || {};
  if (a.outcome === 'offer') a.status = 'offer';
  else if (a.outcome) a.status = 'closed';
  else if (FILE_ROUNDS.slice(1).some(([k]) => rs[k] && rs[k].done)) a.status = 'interview';
  else if (rs.applied && rs.applied.done) a.status = 'applied';
  if (rs.applied && rs.applied.done) a.applied = rs.applied.date || a.applied || iso(today);
}
const askText = (a, what) => [`${what} for ${a.role} at ${a.firm}.`, nextRound(a) && `Next round: ${nextRound(a)}.`, a.next && `Interview on ${short(a.next)}.`].filter(Boolean).join(' ');
async function loadFirmFile(k) {
  const { data } = await AUTH.sb.from('firm_files').select('*').eq('firm_key', k).maybeSingle();
  AUTH.files[k] = data || { rounds: [] };
}
/* Firm packs: Lara writes firm-packs/<firm>.json; `node firm-packs/check.mjs` turns them into firm-packs/index.json
   (public: rounds and question counts, no questions) and firm_files.sql (the questions, for Supabase). */
const PACKS = {};
fetch('firm-packs/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.firms) { Object.assign(PACKS, j.firms); if (fileId) renderAccount(); } }).catch(() => {});
const roundMeta = r => { const m = [['Format', r.format], ['Who', r.who], ['Length', r.duration], ['Tests', r.tests]].filter(x => x[1]); return m.length ? `<dl class="fq-meta">${m.map(([t, d]) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>` : ''; };
const qItem = q => typeof q === 'string' ? `<li>${esc(q)}</li>`   // older Supabase files hold plain strings
  : `<li><p>${esc(q.text)}</p><p class="fq-t">${esc(tc(q.type || ''))}${q.reported > 1 ? ` · Reported ${q.reported} Times` : ''}</p>${q.answer ? `<p class="fq-a">${esc(q.answer)}</p>` : ''}</li>`;
function renderFile(a) {
  if (!a.rounds) { a.rounds = {}; if (a.applied) a.rounds.applied = { done: true, date: a.applied }; }
  const k = fkey(a.firm), info = PACKS[k] || AUTH.index[k], open = AUTH.unlocks.has(k) || (AUTH.pass && !!info), content = AUTH.files[k];
  if (open && !content && AUTH.sb) loadFirmFile(k).then(() => { if (fileId === a.id) renderFile(a); });
  const nx = nextRound(a), n = a.next ? daysTo(a.next) : null, soon = n !== null && n >= 0 && n <= 7;
  const when = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `in ${n} Days`;
  const help = `<section class="file-sec file-help${soon ? ' urgent' : ''}"><h3>${soon ? `Your ${esc(nx || 'Interview')} Is ${when}` : 'Before Your Next Round'}</h3>
<ul class="file-acts">
<li><div><b>Speak to a Senior Who Worked at ${esc(a.firm)}</b><span>Ask how their ${esc(a.firm)} rounds went and what the team looks for</span></div><a class="btn" href="#guidance" data-topic="Senior Call for a Specific Firm" data-ask="${esc(askText(a, 'Senior call'))}">Request a Call</a></li>
<li><div><b>${nx ? `Book a Mock for Your ${esc(nx)}` : 'Book a Mock Interview'}</b><span>Run the round with a senior, then get written notes</span></div><a class="btn ghost" href="#guidance" data-topic="Mock Interview" data-ask="${esc(askText(a, 'Mock interview'))}">Book a Mock</a></li>
</ul></section>`;
  const rounds = `<section class="file-sec"><h3>Your Rounds</h3>
<div class="file-next"><div class="field"><label for="fxNext">Next Interview Date</label><input id="fxNext" type="date" data-fx="next" value="${esc(a.next || '')}"></div>${n !== null && n >= 0 ? `<p class="${soon ? 'soon' : ''}">${n === 0 ? 'Today' : 'In ' + plural(n, 'day')}</p>` : ''}</div>
<ol class="rounds">${FILE_ROUNDS.map(([rk, l]) => { const r = a.rounds[rk] || {}; return `<li class="${r.done ? 'done' : ''}"><label class="rchk"><input type="checkbox" data-rk="${rk}"${r.done ? ' checked' : ''}><span>${l}</span></label><div class="field"><label class="sr" for="rd-${rk}">${l} Date</label><input id="rd-${rk}" type="date" data-rd="${rk}" value="${esc(r.date || '')}"></div><div class="field"><label class="sr" for="rn-${rk}">${l} Notes</label><input id="rn-${rk}" data-rn="${rk}" value="${esc(r.note || '')}" placeholder="Notes"></div></li>`; }).join('')}</ol>
<div class="field file-out"><label for="fxOut">Outcome</label><select id="fxOut" data-fx="outcome">${OUTCOMES.map(([v, l]) => `<option value="${v}"${(a.outcome || '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div></section>`;
  const qRounds = open && content ? content.rounds : (info ? info.rounds : FILE_ROUNDS.slice(1).map(([, l]) => ({ name: l })));
  const qs = `<section class="file-sec"><h3>Past ${esc(a.firm)} Questions</h3>${open && content && !content.rounds.length ? '<p class="muted">Questions for this firm are being added.</p>' : ''}
${qRounds.map(r => `<details class="fq"${open ? '' : ' open'}><summary>${esc(r.name)}<span>${r.questions ? plural(r.questions.length, 'question') : r.count !== undefined ? plural(r.count, 'question') : 'From seniors'}</span></summary>${roundMeta(r)}${r.questions ? (r.questions.length ? `<ol>${r.questions.map(qItem).join('')}</ol>` : '') : '<p class="muted">What seniors were asked in this round, with notes on what a strong answer covers.</p>'}</details>`).join('')}
${open && content && content.tips && content.tips.length ? `<div class="fq-tips"><h4>Tips</h4><ul>${content.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
${open && content && content.seniors ? `<p class="muted">${plural(content.seniors, 'senior')} who worked at ${esc(a.firm)} can take a call.</p>` : ''}</section>`;
  const lockedQs = open ? qs : `<div class="file-lock"><div class="file-body locked" inert aria-hidden="true">${qs}</div>${paywall(a, k, info)}</div>`;
  const body = `${soon ? help : ''}${rounds}${lockedQs}${soon ? '' : help}`;
  $('#appFile').innerHTML = `<div class="wrap file">
<button type="button" class="linkbtn file-back" data-file="back"><i class="ic ic-back" aria-hidden="true"></i> My Applications</button>
<div class="file-head">${logo(a.firm)}<div><p class="lab">Application File</p><h2>${esc(a.firm)}</h2><p class="file-role">${esc(a.role)}${a.link ? ` · <a href="${esc(a.link)}" target="_blank" rel="noopener">See Posting <i class="ic ic-ext" aria-hidden="true"></i></a>` : ''}</p></div></div>
${a.next && daysTo(a.next) < 0 ? `<section class="file-sec file-help"><h3>How Did It Go?</h3><ul class="file-acts"><li><div><b>Add the Questions You Were Asked</b><span>It helps the next student, and your next firm file is free</span></div><a class="btn" href="#guidance" data-topic="Contribute Interview Questions" data-ask="${esc(`Questions from my ${a.firm} interview (${a.role}):`)}">Add Your Questions</a></li></ul></section>` : ''}
${body}</div>`;
}
function paywall(a, k, info) {
  const F = esc(a.firm);
  const list = `<ul class="pw-list"><li>Questions seniors were asked at ${F}, round by round</li><li>What each round tests, with notes on strong answers</li></ul>`;
  const link = (url, ref) => { const u = new URL(url); u.searchParams.set('client_reference_id', `${AUTH.user.id}__${ref}`); if (AUTH.user.email) u.searchParams.set('prefilled_email', AUTH.user.email); return u.href; };
  const buy = (url, ref, label, ghost, subject) => !AUTH.user
    ? `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-file="signin">Sign In to Unlock</button>`
    : url ? `<a class="btn${ghost ? ' ghost' : ''}" href="${esc(link(url, ref))}">${label}</a>`
    : `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-notify="unlock:${esc(ref)}" data-n-title="${esc(subject)}" data-n-text="Online payment isn't switched on yet. Leave your email and we'll send you a payment link.">Request to Unlock</button>`;
  const firmOpt = `<div class="pw-opt"><p class="pw-k">This Firm</p><p class="pw-price">${S$(PRICE.file)}</p><p class="pw-s">One-off, for every role you track at ${F}. Or any 3 firms for S$15.</p>${buy(CONFIG.fileCheckoutUrl, k, `Unlock ${F}`, false, `Unlock my ${a.firm} application file`)}</div>`;
  let act;
  if (!info) act = `<p class="pw-p">We’re collecting ${F} questions from seniors who’ve been through it. It unlocks for ${S$(PRICE.file)}, or S$15 for any 3 firms, once it’s ready.</p>
<div class="pw-btns">${notified.has(k) ? '<p class="pw-done">We’ll Let You Know</p>' : `<button type="button" class="btn" data-file="notify">Notify Me When It’s Ready</button>`}<a class="btn ghost" href="#guidance" data-topic="Senior Call for a Specific Firm" data-ask="${esc(askText(a, 'Senior call'))}">Speak to a Senior Now</a></div>`;
  else act = `<div class="pw-opts one">${firmOpt}</div>${AUTH.user && !CONFIG.fileCheckoutUrl ? '<p class="pw-p">Online payment isn’t switched on yet, so we unlock it by email.</p>' : ''}`;
  return `<div class="paywall" role="dialog" aria-labelledby="pwT"><p class="lab">Application File</p><h3 id="pwT">${info ? `Unlock Your ${F} File` : `Your ${F} File Is Being Built`}</h3>${list}${act}
<button type="button" class="linkbtn" data-file="back">Back to My Applications</button></div>`;
}
$('#appFile').addEventListener('click', async e => {
  const b = e.target.closest('[data-file]'); if (!b) return;
  const a = apps.find(x => x.id === fileId); if (!a) return;
  const v = b.dataset.file, k = fkey(a.firm);
  if (v === 'back') { fileId = null; renderAccount(); toTop(); return; }
  if (v === 'signin') { fileId = null; renderAccount(); toTop(); $('#siEmail').focus(); return; }
  if (v === 'notify') {
    if (AUTH.user) {
      const { error } = await AUTH.sb.from('file_requests').insert({ user_id: AUTH.user.id, firm_key: k, firm: a.firm });
      if (error && error.code !== '23505') { toast('That didn’t go through. Try again.'); return; }
    } else { openNotify(`firm-file:${k}`, `Email Me When the ${a.firm} File Is Ready`, `We'll email you once the ${a.firm} file is checked and live.`); return; }
    notified.add(k); store.set('fs-notify', [...notified]); renderFile(a);
    toast(`We’ll tell you when the ${a.firm} file is ready`);
  }
});
$('#appFile').addEventListener('change', e => {
  const a = apps.find(x => x.id === fileId); if (!a) return;
  const t = e.target, d = t.dataset, rs = a.rounds;
  if (d.rk) { const r = rs[d.rk] = rs[d.rk] || {}; r.done = t.checked; if (t.checked && !r.date) r.date = iso(today); }
  else if (d.rd) { (rs[d.rd] = rs[d.rd] || {}).date = t.value; }
  else if (d.rn) { (rs[d.rn] = rs[d.rn] || {}).note = t.value.trim(); }
  else if (d.fx === 'next') a.next = t.value;
  else if (d.fx === 'outcome') a.outcome = t.value;
  else return;
  syncStatus(a); saveApps(); renderAll();
  if (d.rk || d.fx) renderFile(a);   // notes and dates save quietly so typing isn't interrupted
});

/* ---------- routing ---------- */
const NAMES = { privacy: 'Privacy Notice', terms: 'Terms and Refunds', home: 'Offr', events: 'Events', library: 'Resource Library', tracker: 'Job Tracker', quiz: 'Career Quiz', guidance: 'Personal Guidance', hiring: 'Hire Through Offr', reviews: 'Internship Reviews', account: 'My Account', forum: 'Forum', cv: 'CV Review', tools: 'Technicals Practice' };
const PREP = /^#?(quiz|library|tools|cv)(\/|$)/;   // views drawn by prep.js, which also draws their sub-pages (#library/guides, #tools/dcf ...)
let pending = null;
function applyPending() {
  if (!pending) return;
  if (pending.ask) $('#sMsg').value = pending.ask;
  if (pending.topic) { const sel = $('#sSession'); if ([...sel.options].some(o => o.value === pending.topic)) sel.value = pending.topic; }
  pending = null;
}
// tab changes fade and rise (browser View Transitions); instant on first load, in older browsers and with reduced motion
let firstRoute = true;
function route() {
  const fv = $('[data-view=forum]');
  if (location.hash.startsWith('#forum') && fv && !fv.hidden) { window.forumRender?.(true); return; }   // forum to forum: forum.js draws and animates its own pages
  const pv = location.hash.match(PREP)?.[1];
  if (pv && !$(`[data-view=${pv}]`).hidden) { window.prepRender?.(pv); return; }   // within a prep.js view: it draws its own sub-pages
  const go = () => swapView();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (firstRoute || calm || !document.startViewTransition) { firstRoute = false; go(); return; }
  const cur = $('.view:not([hidden])'), next = location.hash.slice(1) === 'coaching' ? 'guidance' : ((SUBS[location.hash.slice(1)] || [])[0] || location.hash.slice(1).split('/')[0] || 'home');
  if (cur && cur.dataset.view === next) { go(); return; }   // same tab: no animation
  document.startViewTransition(go).ready.catch(() => {});   // a second click cancels the first fade; that's fine
}
function markNav(h) {
  $$('.nav a').forEach(a => a.getAttribute('href') === '#' + h && h !== 'account' && (!a.dataset.jtab || a.dataset.jtab === jtView) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $$('.nav-g').forEach(g => g.classList.toggle('on', !!g.querySelector('a[aria-current]')));
}
function swapView() {
  let h = location.hash.slice(1);
  if (h === 'coaching') h = 'guidance';   // old links
  if (h.startsWith('forum/')) h = 'forum';   // forum pages: #forum/b/ib, #forum/t/t1 ...
  if (PREP.test(h)) h = h.split('/')[0];
  const sub = SUBS[h]; if (sub) h = sub[0];
  if (!NAMES[h]) h = 'home';
  $$('.view').forEach(v => v.hidden = v.dataset.view !== h);
  markNav(sub ? location.hash.slice(1) : h);
  $$(`[data-view=${h}] form.form[hidden]`).forEach(f => { f.hidden = false; f.nextElementSibling.hidden = true; });
  document.title = h === 'home' ? 'Offr | Unlock Your Next Offr' : `${h === 'tracker' && jtView === 'dir' ? 'Firm Directory' : NAMES[h]} | Offr`;
  $('#acctLink').toggleAttribute('aria-current', h === 'account'); if (h === 'account') { $('#acctLink').setAttribute('aria-current', 'page'); renderAccount(); }
  if (h === 'guidance') applyPending();
  toTop();
  fitPanes();
  if (h === 'forum') window.forumRender?.(false);
  window.prepRender?.(h);
  if (sub) (h === 'tracker' ? setJt : setLibTab)(sub[1]);
  countView();
}
// visitor counts: one per page opened (/tools, /cv ...), since GoatCounter can't see # addresses. A post's ?ref= tag goes along.
let countedView = '';
window.countView = () => {
  const v = $('.view:not([hidden])')?.dataset.view;
  if (!v || v === countedView || !window.goatcounter?.count) return;   // count.js calls this again once it has loaded
  if (/[?&]code=/.test(location.search)) return;   // never send a sign-in code to the counter
  countedView = v;
  goatcounter.count({ path: '/' + v, title: document.title });
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const d = a.dataset;
  if (d.lib) setLibTab(d.lib);
  if (a.getAttribute('href') === '#tracker') setJt(d.jtab || 'browse');
  if (a.getAttribute('href') === '#reviews' && d.rvwrite === undefined) openReviewForm(false);
  if (d.banksec) { bank.sec = d.banksec; bank.open = null; renderBank(); }
  if (d.sector) { lib.sector = d.sector; lib.type = 'all'; lib.q = ''; $('#libQ').value = ''; renderRes(); }
  if (d.topic || d.tab || d.ask) pending = { topic: d.topic, tab: d.tab, ask: d.ask };
  if (a.getAttribute('href') === '#account' && !a.closest('#appFile')) fileId = null;
  if (d.scroll) setTimeout(() => { const el = document.getElementById(d.scroll); if (!el) return; el.scrollIntoView({ block: 'center' }); el.querySelector('input')?.focus({ preventScroll: true }); }, 150);
  if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#home' && !location.hash)) { e.preventDefault(); route(); }
});
window.addEventListener('hashchange', route);
const navClose = () => $$('.nav-b[aria-expanded=true]').forEach(b => { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls')).hidden = true; });
document.addEventListener('click', e => {
  const b = e.target.closest('.nav-b'), open = b && b.getAttribute('aria-expanded') === 'true';
  navClose();
  if (b && !open) { b.setAttribute('aria-expanded', 'true'); $('#' + b.getAttribute('aria-controls')).hidden = false; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.nav-b[aria-expanded=true]')) { const b = $('.nav-b[aria-expanded=true]'); navClose(); b.focus(); } });

/* firm strip: the firms behind the newest open roles, two copies so the loop is seamless.
   shortcut: capped at 16 firms, since a much wider strip is too wide for iPhone Safari to draw */
const firmStrip = () => { const fs = [...new Set([...ROLES].sort((a, b) => a.posted - b.posted).map(r => r.firm))].slice(0, 32), half = Math.ceil(fs.length / 2);
  const track = (list, cls) => { const row = list.map(n => `<span class="mq-item">${logo(n)}${esc(n)}</span>`).join(''); return `<div class="mq-track${cls}"><div class="mq-row">${row}</div><div class="mq-row" aria-hidden="true">${row}</div></div>`; };
  $('#mq').innerHTML = track(fs.slice(0, half), '') + track(fs.slice(half), ' rev'); };
$$('.js-mail').forEach(a => { a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email; });
/* home hero preview: the newest open roles */
const heroRoles = () => { $('#heroRoles').innerHTML = [...ROLES].sort((a, b) => a.posted - b.posted).slice(0, 5).map(r => `<li>${logo(r.firm)}<div><b>${esc(r.title)}</b><span>${esc(r.firm)} · ${esc(r.type)} · ${esc(r.loc)}</span></div><em class="${r.due && daysTo(r.due) <= 10 ? 'soon' : ''}">${r.due ? 'Closes ' + short(r.due) : posted(r.posted)}</em>${r.url ? `<a class="aw-in" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="Apply: ${esc(r.title)} at ${esc(r.firm)}">Apply</a>` : '<a class="aw-in" href="#tracker">View</a>'}</li>`).join(''); };
heroRoles(); firmStrip();
/* live roles: jobs.json is written by fetch-jobs.mjs from firms' public job-board feeds */
fetch('jobs.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => {
  if (!j?.roles?.length) return;
  const have = new Set(ROLES.map(r => r.id));
  j.roles.forEach(r => { const f = firmName(r.firm); if (r.domain && !DOMAINS[f]) DOMAINS[f] = r.domain; if (r.logo && !LOGO_FILES[f]) LOGO_FILES[f] = r.logo; });
  j.roles.map(r => ({ ...r, firm: firmName(r.firm), title: roleTitle(r.title), url: cleanUrl(r.url) })).filter(isFinanceRole).map(r => ({ ...r, tier: tierOf(r), sec: PB_ROLE.test(r.title) ? 'PB' : r.firm === 'Point72' ? (/trad|quant/i.test(r.title) ? 'ST' : /research|analyst/i.test(r.title) ? 'ER' : null) : r.sec })).filter(r => !have.has(r.id) && isPosting(r.url)).forEach(r => ROLES.push({ ...r, posted: r.posted ? Math.max(0, -daysTo(r.posted)) : 30, due: null, live: true }));
  buildFilters(); renderAll(); heroRoles(); firmStrip();
}).catch(() => {});
buildFilters(); renderEvents(); renderFeature(); renderBank(); renderRes(); renderAll(); route();
{ // no saved sign-in on this browser: the free quiz loads straight away instead of waiting for Supabase
  const signedIn = Object.keys(localStorage).some(k => /^sb-.+-auth-token/.test(k));
  if (signedIn) initAuth().finally(loadPrep);
  else { prepFree = true; initAuth(); loadScript('prep.js?v=9fed0f7a').catch(() => {}); }
}

/* ---------- dropdowns and date pickers, drawn by us instead of the browser (Zouk style) ---------- */
// The native <select> / <input type=date> stays in the page, hidden, and keeps the value.
// Code that sets .value keeps working: the setter is wrapped so the visible control follows.
let ddOpen = null;
function ddClose() { if (!ddOpen) return; ddOpen.pop.remove(); ddOpen.btn.setAttribute('aria-expanded', 'false'); ddOpen = null; }
function ddPlace(btn, pop) {
  const r = btn.getBoundingClientRect(), h = pop.offsetHeight, below = innerHeight - r.bottom;
  pop.style.minWidth = r.width + 'px';
  pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px';
  pop.style.top = (below < h + 12 && r.top > h + 12 ? r.top - h - 4 : r.bottom + 4) + 'px';
}
function ddOpenWith(btn, pop, onKey) {
  ddClose();
  document.body.appendChild(pop); ddPlace(btn, pop);
  btn.setAttribute('aria-expanded', 'true');
  ddOpen = { btn, pop, onKey };
}
document.addEventListener('pointerdown', e => { if (ddOpen && !ddOpen.pop.contains(e.target) && !ddOpen.btn.contains(e.target)) ddClose(); });
addEventListener('resize', ddClose);
addEventListener('scroll', e => { if (ddOpen && !ddOpen.pop.contains(e.target)) ddPlace(ddOpen.btn, ddOpen.pop); }, true);
document.addEventListener('keydown', e => {
  if (!ddOpen) return;
  if (e.key === 'Escape') { const b = ddOpen.btn; ddClose(); b.focus(); e.preventDefault(); return; }
  if (e.key === 'Tab') { ddClose(); return; }
  ddOpen.onKey && ddOpen.onKey(e);
});
const fire = el => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
function watchValue(el, proto, after) {
  const d = Object.getOwnPropertyDescriptor(proto, 'value');
  Object.defineProperty(el, 'value', { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v); after(); } });
  const form = el.form; if (form) form.addEventListener('reset', () => setTimeout(after));
}
function labelFor(el, btn) {
  if (el.id) { const l = document.querySelector(`label[for="${el.id}"]`); if (l) { l.htmlFor = btn.id; return; } }
  const wrap = el.closest('label');
  if (wrap) { const c = wrap.cloneNode(true); c.querySelectorAll('select,input,button').forEach(n => n.remove()); btn.dataset.name = c.textContent.trim(); return; }
  if (el.getAttribute('aria-label')) btn.dataset.name = el.getAttribute('aria-label');
}
const nameIt = btn => { if (btn.dataset.name) btn.setAttribute('aria-label', `${btn.dataset.name}: ${btn.querySelector('.dd-v').textContent}`); };
let ddN = 0;

function dressSelect(sel) {
  sel.dataset.dressed = '1';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'dd'; btn.id = 'dd' + (++ddN);
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span class="dd-v"></span><i class="ic ic-down" aria-hidden="true"></i>';
  sel.classList.add('dressed'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  sel.after(btn); labelFor(sel, btn);
  const show = () => { const o = sel.options[sel.selectedIndex]; btn.firstChild.textContent = o ? o.textContent : ''; nameIt(btn); };
  watchValue(sel, HTMLSelectElement.prototype, show);
  new MutationObserver(show).observe(sel, { childList: true, subtree: true, characterData: true });
  sel.addEventListener('change', show);
  show();
  btn.addEventListener('click', () => {
    if (ddOpen && ddOpen.btn === btn) { ddClose(); return; }
    const pop = document.createElement('ul');
    pop.className = 'dd-menu'; pop.setAttribute('role', 'listbox'); pop.id = btn.id + '-list';
    btn.setAttribute('aria-controls', pop.id);
    pop.innerHTML = [...sel.options].map((o, i) => `<li role="option" tabindex="-1" data-i="${i}" aria-selected="${i === sel.selectedIndex}">${esc(o.textContent)}</li>`).join('');
    const items = [...pop.children];
    const pick = i => { if (i !== sel.selectedIndex) { sel.selectedIndex = i; show(); fire(sel); } ddClose(); btn.focus(); };
    pop.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(+li.dataset.i); });
    ddOpenWith(btn, pop, e => {
      const at = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = Math.max(0, Math.min(items.length - 1, (at < 0 ? sel.selectedIndex : at) + (e.key === 'ArrowDown' ? 1 : -1))); items[n].focus(); }
      else if ((e.key === 'Enter' || e.key === ' ') && at >= 0) { e.preventDefault(); pick(at); }
    });
    (items[sel.selectedIndex] || items[0])?.focus({ preventScroll: true });
  });
  btn.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !ddOpen) { e.preventDefault(); btn.click(); } });
}

const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function dressDate(inp) {
  inp.dataset.dressed = '1';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'dd dd-date'; btn.id = 'dd' + (++ddN);
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i class="ic ic-cal" aria-hidden="true"></i><span class="dd-v"></span><i class="ic ic-down" aria-hidden="true"></i>';
  inp.classList.add('dressed'); inp.tabIndex = -1; inp.setAttribute('aria-hidden', 'true');
  inp.after(btn); labelFor(inp, btn);
  const show = () => {
    const v = inp.value, t = btn.querySelector('.dd-v');
    t.textContent = v ? new Date(v + 'T00:00').toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Pick a Date';
    btn.classList.toggle('empty', !v); nameIt(btn);
  };
  watchValue(inp, HTMLInputElement.prototype, show);
  inp.addEventListener('change', show);
  show();
  btn.addEventListener('click', () => {
    if (ddOpen && ddOpen.btn === btn) { ddClose(); return; }
    const pop = document.createElement('div');
    pop.className = 'dd-menu dp'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Choose a date');
    const now = new Date(), cur = inp.value ? new Date(inp.value + 'T00:00') : now;
    let m = new Date(cur.getFullYear(), cur.getMonth(), 1);
    const draw = () => {
      const lead = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      let cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span class="dp-dow">${d}</span>`).join('') + '<span></span>'.repeat(lead);
      for (let d = 1; d <= days; d++) {
        const k = isoOf(new Date(m.getFullYear(), m.getMonth(), d));
        cells += `<button type="button" class="dp-d${k === inp.value ? ' on' : ''}${k === isoOf(now) ? ' now' : ''}" data-d="${k}">${d}</button>`;
      }
      pop.innerHTML = `<div class="dp-head"><button type="button" class="dp-nav" data-m="-1" aria-label="Previous month"><i class="ic ic-back" aria-hidden="true"></i></button><b>${m.toLocaleDateString('en-SG', { month: 'long', year: 'numeric' })}</b><button type="button" class="dp-nav" data-m="1" aria-label="Next month"><i class="ic ic-go" aria-hidden="true"></i></button></div><div class="dp-grid">${cells}</div>${inp.required ? '' : '<div class="dp-foot"><button type="button" class="linkbtn" data-clear>Clear</button><button type="button" class="linkbtn" data-today>Today</button></div>'}`;
    };
    const set = v => { inp.value = v; fire(inp); ddClose(); btn.focus(); };
    pop.addEventListener('click', e => {
      const nav = e.target.closest('[data-m]'); if (nav) { m = new Date(m.getFullYear(), m.getMonth() + +nav.dataset.m, 1); draw(); return; }
      const d = e.target.closest('[data-d]'); if (d) { set(d.dataset.d); return; }
      if (e.target.closest('[data-clear]')) set('');
      if (e.target.closest('[data-today]')) set(isoOf(now));
    });
    draw();
    ddOpenWith(btn, pop, e => {
      const days = [...pop.querySelectorAll('.dp-d')], at = days.indexOf(document.activeElement);
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (step && at >= 0) { e.preventDefault(); const n = at + step; if (days[n]) days[n].focus(); }
    });
    (pop.querySelector('.dp-d.on') || pop.querySelector('.dp-d.now') || pop.querySelector('.dp-d'))?.focus({ preventScroll: true });
  });
}
function dress(root = document) {
  $$('select:not([data-dressed])', root).forEach(dressSelect);
  $$('input[type=date]:not([data-dressed])', root).forEach(dressDate);
}
dress();
new MutationObserver(ms => { if (ms.some(m => m.addedNodes.length)) dress(); }).observe(document.body, { childList: true, subtree: true });
/* Crimson-style entrance: blocks fade up 30px the first time they scroll into view, a short stagger within a group */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('up-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  $$('.hero-in > *, .band > .wrap > *:not(.hero-in):not(.feats), .feats > .feat').forEach(el => { el.style.setProperty('--i', [...el.parentNode.children].indexOf(el) % 4); el.classList.add('up'); io.observe(el); });
}
/* forum.js (the #forum view) uses these */
window.OFFR = { logo, toast, ROLES, lenis, hasLogo: n => !!LOGO_FILES[n] };   // prep.js uses these too
}
