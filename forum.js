/* Offr Forum: lives in index.html as the #forum view (section#forum). Sample people and posts, saved in this browser only.
   Gets the site's ROLES (jobs.json), logo() and toast() from app.js as window.OFFR, so load this after app.js. */
'use strict';
(({ logo: siteLogo, toast, ROLES }) => {
const FX = document.getElementById('forum');

/* Offr's firm directory (directory.js), job board snapshot (jobs.json, 1 Dec 2026, Singapore roles)
   and firm logos collected the way offr-sg.com does: its own logo files, then logo.dev by domain. */
const FIRM_LIST = [["Reciprocus International", "Boutique"], ["Visionnaires Capital", "Boutique"], ["Abacus Capital", "Boutique"], ["Titan Capital", "Boutique"], ["Tiro Capital", "Boutique"], ["NTAN Corporate Advisory", "Boutique"], ["Ivory Capital", "Boutique"], ["Seabridge Partners", "Boutique"], ["Point Hope", "Boutique"], ["Vibranium Capital", "Boutique"], ["PrimePartners", "Boutique"], ["Solomid Capital", "Boutique"], ["SAC Capital", "Boutique"], ["Pickering Pacific", "Boutique"], ["Crossbridge Capital", "Boutique"], ["Oakwood & Drehem Capital", "Boutique"], ["Lazard", "Elite Boutique"], ["Evercore", "Elite Boutique"], ["Houlihan Lokey", "Elite Boutique"], ["Greenhill", "Elite Boutique"], ["Moelis & Company", "Elite Boutique"], ["Rothschild & Co", "Elite Boutique"], ["PJT Partners", "Elite Boutique"], ["Redpeak Advisers", "Elite Boutique"], ["Jefferies", "Elite Boutique"], ["BDA Partners", "Elite Boutique"], ["Rippledot Capital Advisers", "Elite Boutique"], ["Perella Weinberg", "Elite Boutique"], ["Raine Group", "Elite Boutique"], ["J.P. Morgan", "Bulge Bracket"], ["Goldman Sachs", "Bulge Bracket"], ["Morgan Stanley", "Bulge Bracket"], ["Bank of America", "Bulge Bracket"], ["Citi", "Bulge Bracket"], ["UBS", "Bulge Bracket"], ["Deutsche Bank", "Bulge Bracket"], ["Barclays", "Bulge Bracket"], ["HSBC", "Bulge Equivalent"], ["Nomura", "Bulge Equivalent"], ["Societe Generale", "Bulge Equivalent"], ["BNP Paribas", "Middle Market"], ["ING", "Middle Market"], ["CLSA", "Middle Market"], ["DC Advisory", "Middle Market"], ["SMBC", "Middle Market"], ["DBS", "Middle Market"], ["Macquarie Capital", "Middle Market"], ["OCBC", "Regional Bank"], ["UOB", "Regional Bank"], ["RHB", "Regional Bank"], ["ICBC", "Regional Bank"], ["Bank of China", "Regional Bank"], ["Scotiabank", "Regional Bank"], ["CIMB", "Regional Bank"], ["Maybank", "Regional Bank"], ["PwC", "Big 4 Corporate Finance"], ["Deloitte", "Big 4 Corporate Finance"], ["EY", "Big 4 Corporate Finance"], ["KPMG", "Big 4 Corporate Finance"], ["MUFG", "Other Banks and Advisers"], ["Mizuho", "Other Banks and Advisers"], ["DNB", "Other Banks and Advisers"], ["Standard Chartered", "Other Banks and Advisers"], ["FTI Consulting", "Other Banks and Advisers"], ["TD Securities", "Other Banks and Advisers"], ["LBBW", "Other Banks and Advisers"], ["Pareto Securities", "Other Banks and Advisers"], ["Campbell Lutyens", "Other Banks and Advisers"], ["Temasek", "Buy-Side"], ["GIC", "Buy-Side"], ["Ontario Teachers' Pension Plan", "Buy-Side"], ["CDPQ", "Buy-Side"], ["OMERS", "Buy-Side"], ["Macquarie Asset Management", "Buy-Side"], ["Dymon Asia", "Buy-Side"], ["ICG", "Buy-Side"], ["I Squared Capital", "Buy-Side"], ["Apollo", "Buy-Side"], ["Warburg Pincus", "Buy-Side"], ["DigitalBridge", "Buy-Side"], ["Seatown", "Buy-Side"], ["65 Equity Partners", "Buy-Side"], ["Aquilius Investment Partners", "Buy-Side"], ["Navis Capital", "Buy-Side"], ["Partners Group", "Buy-Side"], ["L Catterton", "Buy-Side"], ["Novo Holdings", "Buy-Side"], ["Balyasny Asset Management", "Buy-Side"], ["Stonepeak", "Buy-Side"], ["TPG", "Buy-Side"], ["Ardian", "Buy-Side"], ["Seraya Partners", "Buy-Side"], ["CICC", "Buy-Side"], ["Blackstone", "Buy-Side"], ["KKR", "Buy-Side"], ["BlackRock", "Buy-Side"], ["PAG", "Buy-Side"]];
/* headlines for the Deals & News rail: news.py, publisher RSS feeds. Headline, source, link, time and the link to the article's own photo. */
const NEWS = {"fetched": 1796184553892, "source": "CNA, The Business Times, The Straits Times, The Edge Singapore, e27, Tech in Asia, finews.asia, Private Equity Wire", "items": {"pe": [{"t": "Private credit’s expanding opportunity set in Asia", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/wealth/wealth-investing/private-credits-expanding-opportunity-set-asia", "ts": 1796166000000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/e39fc985d7e94f37e8dd2b6a66b4e2fb4f95d9acc2c8300bb2164e9af006945f?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "PAG raises $2.5bn for Asia private credit strategy", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/pag-raises-2-5bn-for-asia-private-credit-strategy", "ts": 1796121360000, "img": null, "firm": "PAG", "w": 0}, {"t": "KKR plans $1.06bn take-private of Japan’s Ichibanya", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/kkr-plans-1-06bn-take-private-of-japans-ichibanya", "ts": 1796120820000, "img": null, "firm": "KKR", "w": 0}, {"t": "Apac PE buyouts outpace global peers in 2026, but fundraising still constrained", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/capital-markets-currencies/apac-pe-buyouts-outpace-global-peers-2026-fundraising-and-exits-remain-constrained-report", "ts": 1796101200000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/07b2effd6e3f2bc1d24bfed60eb992e219df6b540196c3b8a72ed7ca8c722093?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Cartesian-backed Tim Hortons China explores stake sale", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/cartesian-backed-tim-hortons-china-explores-stake-sale", "ts": 1795687980000, "img": null, "firm": null, "w": 0}, {"t": "ICICI Prudential targets up to $800m for private credit and special opportunities", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/icici-prudential-targets-up-to-800m-for-private-credit-and-special-opportunities", "ts": 1795429740000, "img": null, "firm": null, "w": 0}, {"t": "China’s sovereign wealth fund seeks return to US private equity", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/chinas-sovereign-wealth-fund-seeks-return-to-us-private-equity", "ts": 1795167720000, "img": null, "firm": null, "w": 0}], "vc": [{"t": "Capital SEA: Southeast Asia’s funding landscape", "src": "Tech in Asia", "url": "https://www.techinasia.com/visual-story/capital-sea-southeast-asias-funding-landscape", "ts": 1796184000000, "img": null, "firm": null, "w": 0}, {"t": "Indian travel startup Away AI raises $1.1m in seed round", "src": "Tech in Asia", "url": "https://www.techinasia.com/news/indian-travel-startup-ai-raises-11m-seed", "ts": 1796108943000, "img": null, "firm": null, "w": 0}, {"t": "Sitara Capital unveils debut fund with $100m target", "src": "AltAssets", "url": "https://www.altassets.net/premium/sitara-capital-unveils-debut-fund-with-100m-target.html", "ts": 1796046184000, "img": null, "firm": null, "w": 0}, {"t": "Singapore draws 94% of tech funding in South-east Asia as rest of region faces deep winter: report", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/international/asean/singapore-draws-94-tech-funding-south-east-asia-rest-region-faces-deep-winter-report", "ts": 1796029871000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/314202e65dbf86ce26ed6b935f8f2583de3528f86bee651a6b27f1a816c089b0?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Seed rounds outside Singapore have fallen 88 per cent since 2022, and the recovery hasn’t reached them", "src": "e27", "url": "https://e27.co/seed-rounds-outside-singapore-have-fallen-88-per-cent-since-2022-and-the-recovery-hasnt-reached-them-20261130/", "ts": 1796022016000, "img": "https://e27.co/wp-content/uploads/2026/11/Tracxn_report.jpeg", "firm": null, "w": 690}, {"t": "Singapore venture firm founded by former Prosus staff targets US$100 million debut fund", "src": "The Straits Times", "url": "https://www.straitstimes.com/business/singapore-venture-firm-founded-by-former-prosus-staff-targets-us100-million-debut-fund", "ts": 1796019000000, "img": "https://cassette.sphdigital.com.sg/image/straitstimes/a38e2a664610653d483b257016ca372647df7397c4971e98199d31e39e7333e6?t=og", "firm": null, "w": 1200}, {"t": "Vietnam-born founder’s Duke spinout Lumius raises US$4.5M to take on GE and Philips in 3D ultrasound", "src": "e27", "url": "https://e27.co/vietnam-born-founders-duke-spinout-lumius-raises-us4-5m-to-take-on-ge-and-philips-in-3d-ultrasound-20261126/", "ts": 1795671011000, "img": "https://e27.co/wp-content/uploads/2026/11/Lumius_funding.jpeg", "firm": null, "w": 690}, {"t": "Antler-backed Nihin Media raises US$3.3M to win Japan’s clinical AI race before the window shuts", "src": "e27", "url": "https://e27.co/antler-backed-nihin-media-raises-us3-3m-to-win-japans-clinical-ai-race-before-the-window-shuts-20261126/", "ts": 1795667013000, "img": "https://e27.co/wp-content/uploads/2026/11/Nihin_Media_funding.jpeg", "firm": null, "w": 690}], "mk": [{"t": "STI up 0.2% against mixed regional showing", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/capital-markets-currencies/sti-0-2-against-mixed-regional-showing", "ts": 1796120980000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/f0c51190b3522e9bb69dc1bb52d3d3f0985d7a9f87a63f97ddfc252fe1824e81?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Dual listings power Hong Kong’s US$52 billion IPO haul in bid for global No 2 spot", "src": "South China Morning Post", "url": "https://www.scmp.com/business/markets/article/3376384/dual-listings-power-hong-kongs-us52-billion-ipo-haul-bid-global-no-2-spot", "ts": 1796104811000, "img": null, "firm": null, "w": 0}, {"t": "S&P Dow Jones will cut closely held Indonesian shares from indexes", "src": "The Straits Times", "url": "https://www.straitstimes.com/business/sp-dow-jones-will-cut-closely-held-indonesian-shares-from-indexes", "ts": 1796094720000, "img": "https://cassette.sphdigital.com.sg/image/straitstimes/e24768fab527309fc38699f94351a0d31c4c57043356636344ca729199c6a849?t=og", "firm": null, "w": 1200}, {"t": "Asian stocks rise on AI trade, bonds hold losses", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/capital-markets-currencies/asian-stocks-rise-ai-trade-bonds-hold-losses", "ts": 1796094604000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/d9ba06d5c0f12b9a28888481bb627af5d32fbd232ab24fb7aa0709b884425e44?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "STI falls 0.1%, bucking regional trend", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/capital-markets-currencies/sti-falls-0-1-bucking-regional-trend", "ts": 1796036752000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/7c314f5a666d6b95108374de89afa1f0600c28d19108848f89ed0dad12777c80?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Bursa Malaysia eyes US$700 billion market by 2030, taps Hong Kong listing link", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/international/asean/bursa-malaysia-eyes-us700-billion-market-2030-taps-hong-kong-listing-link", "ts": 1796032557000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/42f511a29bbc9371c2b91ff450a8d09d26c45646a567f03bd90c42358799204d?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Hong Kong’s bear turn leaves mega stock listings under water", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/banking-finance/hong-kongs-bear-turn-leaves-mega-stock-listings-under-water", "ts": 1796028588000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/fc3ec0a02d4f876a3f4a961dc2c2235824d6d81ec1c078fea0c30c7a752979f2?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "India’s markets regulator considering platform for trading pre-IPO shares", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/capital-markets-currencies/indias-markets-regulator-considering-platform-trading-pre-ipo-shares", "ts": 1795930359000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/08f87d2841e1b204abac4ec906003f78c6147e2e3b1277402ce4ee84c4224557?t=og&f=webp&w=960", "firm": null, "w": 1200}], "ma": [{"t": "UMS to acquire two Vietnam factories for US$7.2 million", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/ums-acquire-two-vietnam-factories-us7-2-million", "ts": 1796103625000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/2275ca15baff0e04bcb05d9ce6bbac5e3bff0b42a6541287f39137e1e758c4a9?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "VinFast to buy Mercedes-Benz and Nissan’s Mexico plant for US$370 million", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/international/asean/vinfast-buy-mercedes-benz-and-nissans-mexico-plant-us370-million", "ts": 1796087366000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/b65bdb7e346bde457910521dec6c482635baed89ae3b766b9804434190f8e0ae?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Geo Energy Resources unit faces US$1.4 million fine over late acquisition notification", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/geo-energy-resources-unit-faces-us1-4-million-fine-over-late-acquisition-notification", "ts": 1796084065000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/b2cf28a36dce2b006b9f2bb621b666c2452226294860679eb52fa6e5bfbbae6d?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Jeju Semiconductor buys into Hanoi’s chip ambitions with a US$19.5M bet on memory back-end", "src": "e27", "url": "https://e27.co/jeju-semiconductor-buys-into-hanois-chip-ambitions-with-a-us19-5m-bet-on-memory-back-end-20261130/", "ts": 1796010700000, "img": "https://e27.co/wp-content/uploads/2026/11/Jeju_semicon.jpeg", "firm": null, "w": 690}, {"t": "Igloo buys Democrance to export Southeast Asia’s embedded insurance playbook to the Gulf", "src": "e27", "url": "https://e27.co/igloo-buys-democrance-to-export-southeast-asias-embedded-insurance-playbook-to-the-gulf-20261126/", "ts": 1795665146000, "img": "https://e27.co/wp-content/uploads/2026/11/Igloo_UAE.jpeg", "firm": null, "w": 690}, {"t": "BlackRock and IFM weigh lower bid for Stack’s Asia Pacific data centres", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/blackrock-and-ifm-weigh-lower-bid-for-stacks-asia-pacific-data-centres", "ts": 1795601580000, "img": null, "firm": "BlackRock", "w": 0}, {"t": "Starbucks taps Citi and Morgan Stanley for potential Japan sale", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/starbucks-taps-citi-and-morgan-stanley-for-potential-japan-sale", "ts": 1795601220000, "img": null, "firm": "Morgan Stanley", "w": 0}], "pb": [{"t": "LGT sets out succession plan for its asia business", "src": "finews.asia", "url": "https://www.finews.asia/finance/45190-michael-chisholm-ceo-lgt-private-banking-asia-pacific", "ts": 1796111648000, "img": "https://www.finews.asia/images/news/2026/12/chisholm_LGT.webp", "firm": null, "w": 646}, {"t": "Barclays weighs Hong Kong wealth return after Singapore rebuild", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/banking-finance/barclays-weighs-hong-kong-wealth-return-after-singapore-rebuild", "ts": 1796108356000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/9ff6deffb30933634e5072ae200512eaca70bff12b9ea8d3ee0466da62ece635?t=og&f=webp&w=960", "firm": "Barclays", "w": 1200}, {"t": "Nine months into Middle East conflict, Dubai’s wealthy stay put, but eye Asian hubs as ‘plan B’", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/nine-months-middle-east-conflict-dubais-wealthy-stay-put-eye-asian-hubs-plan-b", "ts": 1796095172000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/b8c5a2ea83f6162e944d509ab2691f83ca025512344ac79e8f06b9bf06060d32?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Asia’s wealthy families tap UAE to access opportunities in the Middle East and Africa", "src": "The Straits Times", "url": "https://www.straitstimes.com/business/asias-wealthy-families-tap-uae-to-access-opportunities-in-the-middle-east-and-africa", "ts": 1796079600000, "img": "https://cassette.sphdigital.com.sg/image/straitstimes/ae3c88413a186a26cb9e18b3ec9142accd5bc3159a232803359707a85147492e?t=og", "firm": null, "w": 1200}, {"t": "Ex-UBS chief Ralph Hamers sees biggest opportunity in bridging fiat and crypto", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/companies-markets/ex-ubs-chief-ralph-hamers-sees-biggest-opportunity-bridging-fiat-and-crypto", "ts": 1796029200000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/7dcbad60270cdcbbbcee6a19653c443fce516eefa94b737872c22f96e95c7ec6?t=og&f=webp&w=960", "firm": "UBS", "w": 1200}, {"t": "How Hong Kong helps multigenerational families create a structured family office for the future", "src": "South China Morning Post", "url": "https://www.scmp.com/presented/business/topics/growing-family-offices-hong-kong/article/3375188/how-hong-kong-helps-multigenerational-families-create-structured-family-office-future", "ts": 1796011213000, "img": null, "firm": null, "w": 0}, {"t": "Schroders expands wealth management business to Asia amid uptick in generational wealth transfers", "src": "The Business Times", "url": "https://www.businesstimes.com.sg/wealth/schroders-expands-wealth-management-business-asia-amid-uptick-generational-wealth-transfers", "ts": 1795741200000, "img": "https://cassette.sphdigital.com.sg/image/businesstimes/5819d6d0558c9e2b2b4e1804129b8a7e396b772999f634558cd0508608b0adff?t=og&f=webp&w=960", "firm": null, "w": 1200}, {"t": "Danantara posts $14.2bn net profit in first annual report", "src": "Private Equity Wire", "url": "https://privateequitywire.com/news/danantara-posts-14-2bn-net-profit-in-first-annual-report", "ts": 1795688700000, "img": null, "firm": null, "w": 0}]}};

/* Offr Forum: boards, people and sample threads.
   EVERY person and post below is made up for the prototype. Times are minutes before "now". */

const BOARD_GROUPS = [
  ['Recruiting Season', ['summer27', 'offcycle', 'insight', 'offers']],
  ['Paths', ['ib', 'pe', 'vc', 'er', 'st', 'pb']],
  ['Campus', ['nus', 'smu', 'ntu', 'sutd', 'suss', 'sim', 'overseas']],
  ['Offr', ['nights', 'meta']]
];
const BOARDS = {
  summer27: { name: 'SG Summer 2027', desc: 'Applications, online tests, video interviews, superdays and offers for summer 2027 in Singapore.' },
  offcycle: { name: 'Off-Cycle', desc: 'Off-cycle and part-time internships, whenever they run.' },
  insight: { name: 'Spring & Insight', desc: 'Spring weeks, insight days and first-year programmes.' },
  offers: { name: 'Offers & Pay', desc: 'Allowances, hours, return offers and deciding between offers.' },
  ib: { name: 'Investment Banking', desc: 'M&A, capital markets and advisory, from boutiques to bulge brackets.' },
  pe: { name: 'Private Equity', desc: 'Funds, family offices and sovereign investors.' },
  vc: { name: 'Venture Capital', desc: 'Early-stage investing and growth funds.' },
  er: { name: 'Equity Research', desc: 'Sell-side and buy-side research, stock pitches and models.' },
  st: { name: 'Sales & Trading', desc: 'Markets desks, quant trading and market questions.' },
  pb: { name: 'Private Banking & Wealth', desc: 'Private banks, wealth managers and investment advisory.' },
  nus: { name: 'NUS', desc: 'For NUS students: clubs, study groups and mock interviews.' },
  smu: { name: 'SMU', desc: 'For SMU students: clubs, study groups and mock interviews.' },
  ntu: { name: 'NTU', desc: 'For NTU students: clubs, study groups and mock interviews.' },
  sutd: { name: 'SUTD', desc: 'For SUTD students: clubs, study groups and mock interviews.' },
  suss: { name: 'SUSS', desc: 'For SUSS students: clubs, study groups and mock interviews.' },
  sim: { name: 'SIM', desc: 'For SIM students: clubs, study groups and mock interviews.' },
  overseas: { name: 'Overseas Singaporeans', desc: 'Studying abroad and recruiting for roles back home.' },
  nights: { name: 'Offr Nights', desc: 'Questions for the seniors before each Offr Night, and notes after.' },
  meta: { name: 'Announcements & Feedback', desc: 'News from Offr and ideas for the forum.' }
};

const TYPES = {
  question: { name: 'Question', plural: 'Questions', desc: 'Ask the community something specific.' },
  report: { name: 'Interview Report', plural: 'Interview Reports', desc: 'What a round looked like, paraphrased. Earns 10 points and unlocks every report.' },
  pay: { name: 'Offer & Pay', plural: 'Offers & Pay', desc: 'Allowance, hours and return offers, for one internship.' },
  discussion: { name: 'Discussion', plural: 'Discussions', desc: 'Start a conversation, with an optional poll.' },
  ama: { name: 'AMA', plural: 'AMAs', desc: 'Answer questions about your internship. Verified interns only.' },
  wiki: { name: 'Wiki', plural: 'Wikis', desc: 'Kept up to date by the community.' },
  role: { name: 'Role Thread', plural: 'Role Threads', desc: 'Application updates for one listing on Offr.' }
};

/* badges: school = verified student, intern = verified intern (shown as the firm's tier, never the firm), pro = work email */
const USERS = {
  offr_team: { team: true, mod: true, pts: 0, joined: '2026-09-01', bio: 'The Offr team. We run Offr Nights and moderate the forum.' },
  coach_wen: { coach: true, school: 'SMU', intern: 'Buy-Side', pts: 640, joined: '2026-09-03', bio: 'Offr coach. Interned at a fund in Singapore, now helping students with CVs and case studies.' },
  quiet_analyst: { school: 'SMU', intern: 'Elite Boutique', pts: 420, joined: '2026-09-05' },
  superday_survivor: { school: 'NUS', intern: 'Middle Market', pts: 310, joined: '2026-09-08' },
  offcycle_pe: { intern: 'Buy-Side', pts: 280, joined: '2026-09-10' },
  ntu_mae_to_ib: { school: 'NTU', intern: 'Middle Market', pts: 190, joined: '2026-09-12' },
  markets_mo: { school: 'NUS', intern: 'Bulge Bracket', pts: 150, joined: '2026-09-15' },
  sutd_quant: { school: 'SUTD', pts: 140, joined: '2026-09-20' },
  smu_acc_y3: { school: 'SMU', pts: 120, joined: '2026-09-21' },
  nus_fin_y3: { school: 'NUS', pts: 110, joined: '2026-09-25' },
  overseas_sg: { school: 'UCL', pts: 95, joined: '2026-10-01' },
  nus_bba_y2: { school: 'NUS', pts: 85, joined: '2026-10-02' },
  pb_track: { school: 'SMU', pts: 60, joined: '2026-10-06' },
  smu_ib_hopeful: { school: 'SMU', pts: 40, joined: '2026-10-11' },
  dcf_or_bust: { pts: 22, joined: '2026-10-20' },
  y1_lost: { school: 'NTU', pts: 18, joined: '2026-11-02' },
  ntu_ecm: { school: 'NTU', pts: 12, joined: '2026-11-10' }
};

/* one-line summaries shown under each sample thread in the list; members' own posts use their opening paragraph */
const SUMS = {
  "w1": "The rules that keep this useful and safe, and how forum names and verification work.",
  "w2": "When each stage of summer recruiting usually happens, kept up to date by members.",
  "t1": "Just got the online test. How many rounds come after it, and how far apart?",
  "t2": "30 friendly minutes, but they asked \"why\" after every answer. Know your own CV.",
  "t3": "Pick the range for your current or most recent internship. It's anonymous.",
  "t4": "Every firm starts with a timed mental maths test. How did you practise?",
  "t5": "Ask about getting in, what interns actually do, and modelling tests.",
  "t6": "They look similar from outside. What's the real difference in an intern's work?",
  "t7": "A group case, a written exercise, then two interviews over half a day.",
  "t8": "First year at NTU asking if SMU and NUS really have better pipelines into banking.",
  "t9": "Most boutiques hire from emails, not postings. A short template to copy.",
  "t10": "First recorded interview next week. Same time for everyone, and can you redo it?",
  "t11": "How many summer interns got return offers this year? Firm size and team is enough.",
  "t12": "Worried the role is mostly onboarding paperwork. What do interns actually do?",
  "t13": "An analyst, a VP and a director, each on a different topic. Have a sector view ready.",
  "t14": "Superday for a markets internship coming up. What market questions came up for you?",
  "t15": "Looking for three or four people to practise technical and fit questions weekly.",
  "t16": "Numerical, logical or game-based? Asking only what kind of test to practise for.",
  "t17": "Year 3 with superdays in January, looking to swap mock interviews twice a week.",
  "t18": "Phone screen, a 48-hour take-home case, then a discussion. The risks section mattered.",
  "t19": "Year 1, no finance experience and no set area yet. What should I do this year?",
  "t20": "Offered a choice for the summer. Which teaches more, and which helps a move to M&A?",
  "t21": "Accepted a mid-size firm, then got an offer I wanted more. Is reneging a big deal?",
  "t22": "Applied in October and heard nothing. Any online tests or interview invites yet?",
  "t23": "Most VC analysts have engineering or startup experience. Can a business student get in?",
  "t24": "Interviewing for a sell-side internship. Will they expect a full pitch with a model?",
  "t25": "Post questions for the seniors on 19 Dec. The most upvoted get asked first.",
  "t26": "Year 2 in London. Do Singapore offices interview overseas students on the same timeline?",
  "t27": "It means a semester off and graduating later. Worth it for a January to June boutique role?",
  "t28": "Already in one investment club. Join a second, or go deeper and take on a role?"
};

const SEED = [
  { id: 'w1', b: 'meta', type: 'wiki', firms: [], by: 'offr_team', ago: 20160, score: 64, views: 4210, pinned: true,
    title: 'Read This First: How the Forum Works',
    body: `Offr Forum is for students recruiting into finance in Singapore. A few rules keep it useful and safe.

**Post under a forum name.** Your school email or offer letter only verifies you. Others see a badge such as *Verified · NUS* or *Interned · Elite Boutique*, never your name or your firm.

**Paraphrase assessments.** Describe what online tests and video interviews covered. Don't paste the exact questions.

**Don't name people.** Interviewers, analysts and recruiters stay unnamed. Senior public figures are fine.

**No personal data.** No phone numbers, email addresses, NRIC numbers or offer-letter screenshots.

**Claims about a firm are checked first.** A post that could read as an allegation goes to a moderator before it goes live.

**Give to get.** You can read 3 interview reports a month. Share one of your own and every report unlocks for 30 days.

#### Offr Points
- +1 for each upvote on your posts
- +10 for a Best Answer or an interview report

50 points gets you a priority seat at an Offr Night. 200 points gets you a free 30-minute session with a coach.`,
    replies: [
    ] },

  { id: 'w2', b: 'summer27', type: 'wiki', firms: [], by: 'offr_team', ago: 10080, score: 48, views: 3380, pinned: true,
    title: 'SG Summer 2027 Recruiting Calendar (Community Wiki)',
    body: `A rough guide that members keep up to date. Dates move every year, so always check the firm's own careers page.

| When | What usually happens |
|---|---|
| Jul to Sep | Bulge brackets and large banks open summer applications. Online tests follow within days. |
| Sep to Nov | Video interviews and first rounds. Superdays start at the early firms. |
| Oct to Jan | Elite boutiques and middle-market banks run their processes. |
| Jan to Apr | Boutiques, funds and family offices hire, often from referrals and cold emails. |
| Any time | Off-cycle roles, usually 3 to 6 months. |

Spotted a date? Reply with the firm, the stage and roughly when. No screenshots.`,
    replies: [
      { by: 'smu_acc_y3', ago: 7000, score: 9, body: 'Adding one: a few local banks sent video interview invites in the second half of November this year.' },
      { by: 'ntu_mae_to_ib', ago: 4300, score: 5, body: 'Boutiques I emailed in January replied faster than the ones I emailed in October. They plan later.' }
    ] },

  { id: 't1', b: 'summer27', type: 'question', firms: ['DBS'], by: 'nus_bba_y2', ago: 180, score: 24, views: 812,
    title: 'How Many Rounds Is the DBS IBG Summer Process?',
    body: 'Applied in September and just got the online test. For anyone who went through it last year, how many rounds came after, and roughly how long between each? Trying to plan around midterms.',
    replies: [
      { by: 'superday_survivor', ago: 150, score: 31, best: true,
        body: `Last cycle it was the online test, a recorded video interview, then a final round with two interviews back to back. About three to four weeks between stages for me, but friends had different gaps.

The final was one technical, one fit. The technical was standard: walk me through a DCF, why use EV/EBITDA, and what happens to the three statements if depreciation goes up by 10.`,
        kids: [
          { by: 'nus_bba_y2', ago: 140, score: 3, body: 'This is really useful, thank you. Did they ask about specific deals?' },
          { by: 'superday_survivor', ago: 120, score: 7, body: 'One deal they had announced recently, and why it made sense. Read the last few headlines and have one view you can defend.' }
        ] },
      { by: 'smu_acc_y3', ago: 130, score: 9, body: 'Same structure for me. The video interview was mostly fit: why banking, why this bank, and a time you worked in a team. 30 seconds to prepare and 2 minutes to answer.' },
      { by: 'dcf_or_bust', ago: 95, score: 3, body: 'Did anyone get feedback after the video round, or is it silence until they reject you?',
        kids: [{ by: 'smu_acc_y3', ago: 80, score: 4, body: 'Silence for about three weeks, then an email inviting me to the final.' }] }
    ] },

  { id: 't2', b: 'ib', type: 'report', firms: ['Lazard'], by: 'quiet_analyst', ago: 600, score: 41, views: 1240,
    title: 'Lazard Singapore Summer Analyst: First Round, Video Call',
    report: { role: 'Summer Analyst, Financial Advisory', round: 'First Round', format: 'Video Call', difficulty: 3, outcome: 'Moved On', when: 'Nov 2026',
      qs: [['Fit', 'Walk me through your CV, then why advisory over capital markets.'],
        ['Technical', 'How would you value a company with negative earnings?'],
        ['Technical', 'Walk me through the three statements when a company buys equipment with debt.'],
        ['Market', 'A recent M&A deal in Southeast Asia you found interesting, and why.'],
        ['Fit', 'Why a boutique over a bulge bracket?']] },
    body: '30 minutes with one person from the team. Friendly, but they asked "why" after every answer. Know your own CV properly: they picked one bullet and asked for the numbers behind it. Heard back in 10 days.',
    replies: [
      { by: 'ntu_mae_to_ib', ago: 540, score: 6, body: 'Thanks for writing this up. How deep did they go on the negative-earnings question?',
        kids: [{ by: 'quiet_analyst', ago: 500, score: 9, body: 'Revenue multiples, then a DCF where the forecast turns positive later. They wanted me to say where each method breaks.' }] },
      { by: 'smu_ib_hopeful', ago: 300, score: 5, body: 'Is the first round the same for off-cycle applicants?' }
    ] },

  { id: 't3', b: 'offers', type: 'discussion', firms: [], by: 'offr_team', ago: 2880, score: 37, views: 2104,
    title: 'Poll: What Is Your Monthly Allowance for a Finance Internship in Singapore?',
    body: "Anonymous and rough is fine. Once there are enough answers we'll publish the results by firm size. Pick the range for your current or most recent internship.",
    poll: { q: 'Monthly allowance, before any deductions', opts: [['Under S$1,000', 18], ['S$1,000 to S$1,499', 41], ['S$1,500 to S$1,999', 37], ['S$2,000 to S$2,999', 26], ['S$3,000 and above', 14]], closesIn: 7200 },
    replies: [
      { by: 'pb_track', ago: 2500, score: 11, body: 'It would help to split this by local and international banks. They are very different.',
        kids: [{ by: 'offr_team', ago: 2400, score: 8, body: 'Agreed. The results page will split by firm size and type once we pass 200 answers.' }] },
      { by: 'y1_lost', ago: 2000, score: 4, body: 'Is it normal for boutiques to pay less for a three-month role than for a six-month off-cycle?',
        kids: [{ by: 'coach_wen', ago: 1900, score: 6, body: "It varies a lot. Ask at the offer stage. It's a normal question and nobody will hold it against you." }] }
    ] },

  { id: 't4', b: 'st', type: 'discussion', firms: [], by: 'sutd_quant', ago: 200, score: 15, views: 430,
    title: 'Quant Trading Internships in Singapore: How Do You Prepare for the Maths Tests?',
    body: "Applying to quant trading internships for the summer. Every firm seems to start with a timed mental maths test. How did you practise, and how fast do you need to be?",
    replies: [
      { by: 'markets_mo', ago: 160, score: 12, body: "Speed matters more than getting every one right. I practised 20 minutes a day for three weeks with a timer, and only checked accuracy at the end of each session." },
      { by: 'nus_fin_y3', ago: 90, score: 4, body: 'The mental maths tests were the same both times I applied. Practise on a timer every day for two weeks.' }
    ] },

  { id: 't5', b: 'pe', type: 'ama', firms: [], by: 'offcycle_pe', ago: 1500, score: 52, views: 1880,
    title: 'AMA: I Did a Six-Month Off-Cycle at a Mid-Market PE Fund in Singapore',
    body: "Finished an off-cycle in the investment team at a mid-market fund earlier this year. Not naming the fund. Happy to answer questions on getting in, what interns actually do and modelling tests. I'll answer here until Friday night.",
    replies: [
      { by: 'smu_acc_y3', ago: 1400, score: 14, body: 'How did you get the role without a banking internship first?',
        kids: [{ by: 'offcycle_pe', ago: 1350, score: 22, body: "Cold emails to about 40 funds: a two-line note and my CV. Then a case study and a paper LBO. I'd done a lot of Excel at a Big 4 internship, which they cared about more than I expected." }] },
      { by: 'nus_bba_y2', ago: 1300, score: 9, body: 'What did a normal week look like?',
        kids: [{ by: 'offcycle_pe', ago: 1250, score: 15, body: "Screening three or four companies a week against the fund's criteria, updating the portfolio monitoring model and drafting parts of the investment memo. Long weeks when a deal was live." }] },
      { by: 'ntu_mae_to_ib', ago: 900, score: 6, body: 'Was the modelling test timed?',
        kids: [{ by: 'offcycle_pe', ago: 860, score: 11, body: 'A paper LBO in 30 minutes, then a three-hour take-home model. Practise the paper LBO until you can do it without a calculator.' }] }
    ] },

  { id: 't6', b: 'pe', type: 'discussion', firms: ['GIC', 'Temasek'], by: 'dcf_or_bust', ago: 540, score: 19, views: 660,
    title: 'GIC vs Temasek Internships: How Different Is the Day-to-Day?',
    body: "Both have programmes I'm looking at, and from the outside they look similar. For anyone who interned at either, what's the real difference in the work an intern gets?",
    replies: [
      { by: 'coach_wen', ago: 480, score: 14, body: 'It depends far more on the team than the institution. Ask in the interview what the last intern worked on and what they presented at the end. That answer tells you most of what you need.' },
      { by: 'quiet_analyst', ago: 400, score: 6, body: "Read both annual reviews before interviewing. Both ask how you'd think about a long-term investment, and the reviews give you their language." }
    ] },

  { id: 't7', b: 'ib', type: 'report', firms: ['HSBC'], by: 'nus_fin_y3', ago: 2900, score: 28, views: 905,
    title: 'HSBC Singapore Global Banking Summer: Assessment Centre',
    report: { role: 'Summer Analyst, Global Banking', round: 'Assessment Centre', format: 'In Person', difficulty: 4, outcome: 'Waiting', when: 'Nov 2026',
      qs: [['Case', 'Group exercise: as a team, pick which of three companies to recommend to a client, then present in 20 minutes.'],
        ['Fit', "Tell me about a time you changed someone's mind."],
        ['Technical', 'Why might a company issue a bond rather than raise equity?'],
        ['Market', 'What is happening with interest rates in Singapore right now, and why does it matter for clients?']] },
    body: "Half a day: a group case, a written exercise, then two interviews. The assessors were watching how you treat the others in the group more than whether you get the 'right' answer. Languages came up only as a question, not as a test.",
    replies: [
      { by: 'smu_ib_hopeful', ago: 2700, score: 7, body: 'How long was the written exercise?',
        kids: [{ by: 'nus_fin_y3', ago: 2650, score: 5, body: 'About 40 minutes: summarise a short pack into an email to a client. Clarity mattered more than length.' }] }
    ] },

  { id: 't8', b: 'ib', type: 'discussion', firms: [], by: 'y1_lost', ago: 1800, score: 33, views: 1500,
    title: 'Does Your School Matter for Investment Banking in Singapore?',
    body: 'First year at NTU. Seniors say SMU and NUS have better pipelines into banking. Is that true, and what should someone at NTU do differently?',
    replies: [
      { by: 'quiet_analyst', ago: 1700, score: 27, body: "Clubs and alumni matter more than the name of the school. The big societies run bank events and mock interviews, so join early and actually go. If your school's network is thinner you'll need to cold email and network more, but people from every school get offers." },
      { by: 'ntu_mae_to_ib', ago: 1600, score: 18, body: 'NTU here, now interning at a middle-market bank. I got in through an off-cycle at a boutique first. Smaller firms care about whether you can do the work.',
        kids: [
          { by: 'y1_lost', ago: 1550, score: 2, body: "That's encouraging. How did you find the boutique?" },
          { by: 'ntu_mae_to_ib', ago: 1500, score: 8, body: "Offr's firm directory, then I emailed the ones marked 'write in'. Two replied." }
        ] },
      { by: 'smu_acc_y3', ago: 1200, score: 5, body: "SMU's careers office does push banking hard, I'll give them that." }
    ] },

  { id: 't9', b: 'ib', type: 'discussion', firms: [], by: 'coach_wen', ago: 7200, score: 46, views: 2300,
    title: 'Cold Emailing Boutiques in Singapore: A Template That Works',
    body: `Most boutiques in Singapore don't post internships. They hire from emails. Keep yours short:

> Subject: NUS Year 2, interested in a summer internship
> Hi [first name], I'm a second-year business student at NUS interested in M&A advisory. I read about your work on [specific deal] and would like to learn how your team approaches [sector]. My CV is attached. Would you have 15 minutes for a call in the next few weeks?

- Send it on a Tuesday, Wednesday or Thursday morning.
- Follow up once after a week, then stop.
- Mention a real deal. Generic emails get ignored.

Offr's firm directory notes which boutiques take emails.`,
    replies: [
      { by: 'dcf_or_bust', ago: 6500, score: 8, body: 'Should I write to HR or to someone on the deal team?',
        kids: [{ by: 'coach_wen', ago: 6400, score: 11, body: "The deal team, usually an associate or VP. At a 15-person boutique, HR is often the MD's assistant." }] },
      { by: 'overseas_sg', ago: 5000, score: 6, body: 'Used a version of this from London for Singapore boutiques. Three replies from 25 emails, and one became an offer.' }
    ] },

  { id: 't10', b: 'summer27', type: 'question', firms: [], by: 'smu_ib_hopeful', ago: 100, score: 6, views: 150,
    title: 'Video Interviews: How Long Do You Get per Question?',
    body: 'First recorded video interview next week. Does everyone get the same time to think and answer, and can you re-record?',
    replies: [
      { by: 'smu_acc_y3', ago: 70, score: 3, body: 'Mine was 30 seconds to think and 2 minutes to answer, with no re-records. Practise with a timer on your phone.' }
    ] },

  { id: 't11', b: 'offers', type: 'discussion', firms: [], by: 'sutd_quant', ago: 5800, score: 12, views: 520,
    title: 'Return Offers This Year: Share Yours',
    body: 'Trying to get a sense of how many summer interns got return offers this year. Firm size and team is enough, no need to name the firm.',
    replies: [
      { by: 'nus_fin_y3', ago: 5600, score: 5, body: 'Large bank, markets desk. Most of our intern class got offers. A few were told to reapply.' },
      { by: 'smu_ib_hopeful', ago: 5200, score: 3, body: 'Mid-size advisory firm: one of three interns got an offer. They said headcount was the reason.' }
    ] },

  { id: 't12', b: 'pb', type: 'question', firms: ['UOB', 'OCBC'], by: 'pb_track', ago: 360, score: 11, views: 300,
    title: 'Private Banking Internship at a Local Bank: Real PB Work or Operations?',
    body: "Got an interview for a 'private banking intern' role at a local bank. I'm worried it's mostly operations and onboarding paperwork. Does anyone know what interns actually do?",
    replies: [
      { by: 'coach_wen', ago: 320, score: 9, body: "Ask which team you'd sit with: a relationship manager team, investment advisory or the middle office. All three get called private banking. The first two are closer to what you want.",
        kids: [{ by: 'pb_track', ago: 300, score: 2, body: "Good point. I'll ask that directly." }] }
    ] },

  { id: 't13', b: 'ib', type: 'report', firms: ['Rothschild & Co'], by: 'superday_survivor', anon: true, ago: 4400, score: 35, views: 990,
    title: 'Rothschild & Co Singapore: Superday, Three Interviews Back to Back',
    report: { role: 'Summer Analyst, Global Advisory', round: 'Superday / Final', format: 'In Person', difficulty: 4, outcome: 'Offer', when: 'Oct 2026',
      qs: [['Technical', "How would you value a family-owned company that has never raised money?"],
        ['Technical', 'Two companies merge and one has a higher P/E. Is the deal accretive?'],
        ['Fit', 'Tell me about a time you made a mistake under time pressure.'],
        ['Market', 'Pitch me a sector in Southeast Asia that will see more M&A next year.'],
        ['Fit', 'What do you know about our work in the region?']] },
    body: "Three 30-minute interviews: an analyst, a VP and a director. Each asked something different, so they had clearly split the topics. The offer came by phone five days later. Biggest tip: have a sector view ready, because they all asked some version of it.",
    replies: [
      { by: 'nus_bba_y2', ago: 4000, score: 6, body: "Congratulations! How technical was the director's interview?",
        kids: [{ by: 'superday_survivor', anon: true, ago: 3900, score: 7, body: 'Less technical, more judgement: why would a founder sell, and what would worry a buyer.' }] }
    ] },

  { id: 't14', b: 'st', type: 'question', firms: [], by: 'markets_mo', ago: 3100, score: 14, views: 470,
    title: 'Sales & Trading Interviews: Which Market Questions Should I Prepare?',
    body: 'Superday for a markets internship coming up. What market questions came up for you?',
    replies: [
      { by: 'sutd_quant', ago: 3000, score: 10, best: true, body: 'Know where these are and why they moved this month: the Fed funds rate, the US 10-year yield, USD/SGD, Brent, the STI and the S&P 500. Have one trade idea and know the risk if you are wrong.' },
      { by: 'nus_fin_y3', ago: 2800, score: 4, body: 'They asked me to pitch a stock in 60 seconds, then attacked it. Practise defending, not only pitching.' }
    ] },

  { id: 't15', b: 'nus', type: 'discussion', firms: [], by: 'nus_bba_y2', ago: 50, score: 8, views: 120,
    title: 'NUS: Anyone Want to Run Mock Interviews on Thursday Evenings?',
    body: "Looking for three or four people to practise technical and fit questions once a week, on campus or online. Aiming at IB and PE. Reply here and I'll set up a group.",
    replies: [
      { by: 'superday_survivor', ago: 40, score: 3, body: "I'm in. I can bring the questions I used for superday prep." },
      { by: 'markets_mo', ago: 25, score: 1, body: "I'd join for the fit questions." }
    ] },

  { id: 't16', b: 'summer27', type: 'question', firms: ['Goldman Sachs'], by: 'smu_ib_hopeful', ago: 1560, score: 9, views: 380,
    title: 'Goldman Sachs Singapore Online Test: Numerical or Logical?',
    body: "Just got the test invite. Is it numerical reasoning, logical or game-based? I don't want details of the questions, only what kind to practise.",
    replies: [
      { by: 'sutd_quant', ago: 1500, score: 7, body: 'Game-style tasks plus a short numerical section when I did it. Practise in general, because the exact format changes from year to year.',
        kids: [{ by: 'offr_team', ago: 1450, score: 5, body: 'Thanks for keeping it general. A reminder for everyone: describe the format, but don\'t share actual test items.' }] }
    ] },

  { id: 't17', b: 'ntu', type: 'discussion', firms: [], by: 'ntu_ecm', ago: 420, score: 5, views: 140,
    title: 'NTU: Looking for a Mock Interview Partner for IB Technicals',
    body: 'Year 3 with superdays in January. Looking for someone at NTU to swap mock interviews twice a week, on campus or online.',
    replies: [{ by: 'y1_lost', ago: 380, score: 2, body: 'NTU Year 2 here, happy to join. Do evenings work?' }] },

  { id: 't18', b: 'pe', type: 'report', firms: ['Partners Group'], by: 'overseas_sg', ago: 2200, score: 22, views: 640,
    title: 'Partners Group Singapore Intern: Phone Screen and Case Study',
    report: { role: 'Intern (6 Months)', round: 'Case Study / Modelling Test', format: 'Take-Home', difficulty: 4, outcome: 'Waiting', when: 'Nov 2026',
      qs: [['Case', 'A short case pack on a mid-sized company: recommend whether to invest and list the three biggest risks.'],
        ['Technical', 'Build a simple returns model from the numbers in the case.'],
        ['Fit', 'Why private markets rather than public markets?']] },
    body: 'A phone screen first, then a take-home case with 48 hours to submit, then a discussion of the case with two people from the team. They cared more about the risks section than the model.',
    replies: [
      { by: 'smu_acc_y3', ago: 2100, score: 3, body: 'How long was the case pack?',
        kids: [{ by: 'overseas_sg', ago: 2050, score: 4, body: 'About 12 pages. I spent most of my time on the write-up.' }] }
    ] },

  { id: 't19', b: 'insight', type: 'question', firms: [], by: 'y1_lost', ago: 3200, score: 22, views: 870,
    title: 'First Year with No Internship: Where Do I Start?',
    body: "Year 1, no finance experience, and not sure which area I want. Everyone around me seems to have a plan already. What should I do this year?",
    replies: [
      { by: 'coach_wen', ago: 3100, score: 29, best: true, body: `You're not behind. This year:

1. Take Offr's career quiz and read about the two areas it points to.
2. Apply for spring and insight programmes. They're built for first years.
3. Join one finance society and go to its events.
4. Learn the basics: the three statements and how they link.
5. Aim for any internship next summer, finance or not. Real work experience counts.

Come to an Offr Night and ask seniors what they wish they'd done in Year 1.` },
      { by: 'nus_bba_y2', ago: 3000, score: 6, body: 'Spring programmes were the best thing I did in first year. Low pressure, and you get to know the recruiters.' }
    ] },

  { id: 't20', b: 'ib', type: 'question', firms: ['CLSA'], by: 'ntu_ecm', ago: 480, score: 7, views: 210,
    title: 'ECM or DCM for a Summer in Singapore: Which Team Should I Pick?',
    body: "I've been offered a choice between ECM and DCM for the summer. Which teaches more, and which is better for moving into M&A later?",
    replies: [{ by: 'quiet_analyst', ago: 430, score: 9, body: "ECM if you want to stay close to equity and M&A, since the valuation work overlaps. DCM is great if you like rates and credit. Either way, ask which team is busier right now. A busy team teaches more." }] },

  { id: 't21', b: 'offers', type: 'discussion', firms: [], by: 'dcf_or_bust', anon: true, ago: 2600, score: 18, views: 1020,
    title: 'Reneging an Offer in Singapore: How Bad Is It Really?',
    body: 'Accepted a summer offer at a mid-size firm, then got an offer from a firm I wanted more. Is reneging a big deal in a market this small?',
    replies: [
      { by: 'coach_wen', ago: 2500, score: 21, body: "It's a small market and people talk, so if you do it, do it properly: call the person who made the offer rather than emailing, apologise and be honest. Don't renege when the start date is close. Many students are better off asking the second firm whether a later start is possible." },
      { by: 'quiet_analyst', ago: 2300, score: 7, body: 'I know someone who reneged politely and it was fine. I also know someone who ghosted, and it followed them.' }
    ] },

  { id: 't22', b: 'summer27', type: 'question', firms: ['BlackRock'], by: 'smu_acc_y3', ago: 2880, score: 10, views: 410,
    title: 'BlackRock Singapore Summer: Has Anyone Heard Back Yet?',
    body: "Applied in October and haven't heard anything. Has anyone had an online test or interview invite?",
    replies: [
      { by: 'pb_track', ago: 2600, score: 4, body: 'Got the test invite last week. Nothing since.' },
      { by: 'nus_bba_y2', ago: 2400, score: 2, body: 'Nothing here either.' }
    ] },

  { id: 't23', b: 'vc', type: 'discussion', firms: [], by: 'overseas_sg', ago: 6000, score: 13, views: 520,
    title: 'Getting into VC in Singapore Without a Technical Background',
    body: "Most VC analysts I meet have engineering degrees or startup experience. I'm a business student. Is there a realistic path?",
    replies: [{ by: 'coach_wen', ago: 5900, score: 10, body: 'Yes. Write about one sector every week, publicly, and send it to investors who focus on that sector. Startup experience helps more than the degree, so a part-time role at a startup counts.' }] },

  { id: 't24', b: 'er', type: 'question', firms: [], by: 'markets_mo', ago: 7300, score: 9, views: 300,
    title: 'Equity Research Internship: Do They Expect a Stock Pitch at Interview?',
    body: 'Interviewing for a sell-side research internship. Will they expect a full pitch with a model?',
    replies: [{ by: 'quiet_analyst', ago: 7200, score: 8, best: true, body: "A short pitch with a clear view and two or three numbers behind it. A full model wasn't expected for me, but they asked how I'd check my assumptions. Offr's Stock Pitch Workshop on 23 Jan covers exactly this." }] },

  { id: 't25', b: 'nights', type: 'ama', firms: [], by: 'offr_team', ago: 1440, score: 30, views: 760,
    title: 'Offr Night 01, Off the Record: Post Your Questions for the Seniors',
    body: "Offr Night 01 is on Sat 19 Dec 2026, 7–9pm at the NUS i3 Building. Seniors who interned in IB, PE, VC and equity research will be there. Post your questions here and we'll take the most upvoted first on the night. You can book a place from the events page.",
    replies: [
      { by: 'y1_lost', ago: 1300, score: 12, body: 'What do you wish you had known in first year?' },
      { by: 'ntu_mae_to_ib', ago: 1100, score: 9, body: 'How did you prepare for your first superday?' },
      { by: 'pb_track', ago: 700, score: 4, body: 'Will anyone from private banking be there?',
        kids: [{ by: 'offr_team', ago: 650, score: 3, body: "Not this time, but we're planning a wealth session for Offr Night 02." }] }
    ] },

  { id: 't26', b: 'overseas', type: 'question', firms: [], by: 'overseas_sg', ago: 4300, score: 11, views: 350,
    title: 'Studying in the UK: How Do I Recruit for Singapore Summer Roles?',
    body: 'Year 2 in London and I want to intern in Singapore next summer. Do Singapore offices interview overseas students on the same timeline, and by video?',
    replies: [{ by: 'quiet_analyst', ago: 4200, score: 6, body: "Most large banks run the Singapore process by video for overseas students. Boutiques are harder, so line up calls for when you're home over the holidays." }] },

  { id: 't27', b: 'offcycle', type: 'discussion', firms: [], by: 'pb_track', ago: 8600, score: 16, views: 640,
    title: 'January Off-Cycle: Is It Worth Taking a Semester Off?',
    body: 'Offered a January to June off-cycle at a boutique. It means taking a semester off and graduating later. Worth it?',
    replies: [
      { by: 'ntu_mae_to_ib', ago: 8400, score: 12, body: 'For me, yes. The off-cycle is why I got my summer offer. Check with your faculty how a leave of absence works first.' },
      { by: 'coach_wen', ago: 8200, score: 7, body: 'Ask the boutique what their last off-cycle intern did next. If they went on to good roles, that is your answer.' }
    ] },

  { id: 't28', b: 'smu', type: 'discussion', firms: [], by: 'smu_acc_y3', ago: 13000, score: 7, views: 210,
    title: 'SMU: Which Finance Clubs Are Worth Joining in Year 2?',
    body: "Already in one investment club. Is it worth joining a second one, or better to go deeper in one and take on a role?",
    replies: [{ by: 'quiet_analyst', ago: 12800, score: 5, body: 'Go deeper in one. A role where you ran something gives you better stories for fit questions than two memberships.' }] }
];

/* Offr Forum v2: the app. No framework, no build step. Everything is kept in this browser (localStorage). */

/* ---------- settings ---------- */
const BASE = '';                          // links to the rest of Offr (same page)
const KEY = 'offr-forum-v4';              // localStorage key (v4: no Helpful awards, more campuses)
const FREE_REPORTS = 3;                   // interview reports a member can read each month before sharing one
const PAGE = 12;                          // threads per page
const PERKS = [[50, 'a priority seat at an Offr Night'], [200, 'a free 30-minute coaching session'], [500, 'an invitation to coach on Offr']];

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const LOGO_COLS = ['#1E1B18', '#3A3430', '#5C554D', '#1F6B4A', '#0F3D2A'];
const initials = n => n.replace(/&|\./g, ' ').split(/\s+/).filter(w => /^[A-Za-z0-9]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const plural = (n, w, p) => `${Number(n).toLocaleString('en-SG')} ${n === 1 ? w : (p || w + 's')}`;
const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const slug = n => n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const hoverable = () => matchMedia('(hover: hover)').matches;
const lbl = (n, w, p) => n === 1 ? w : (p || w + 's');

/* ---------- firms and their real logos (Offr's logo files, then logo.dev, as on offr-sg.com) ---------- */
const FIRMS = {};
FIRM_LIST.forEach(([n, g]) => { FIRMS[n] = { name: n, group: g, slug: slug(n) }; });
const FIRM_BY_SLUG = {};
function syncFirms() {
  ROLES.forEach(r => { if (!FIRMS[r.firm]) FIRMS[r.firm] = { name: r.firm, group: 'On the Job Board', slug: slug(r.firm) }; });
  Object.values(FIRMS).forEach(f => { FIRM_BY_SLUG[f.slug] = f.name; });
}
syncFirms();
const firmGroup = n => (FIRMS[n] || {}).group || 'Other';
const logo = (n, cls = '') => siteLogo(n).replace('class="logo', `class="logo ${cls}`);   // the site's logo files, sized by cls
const firmA = (n, cls = 'f') => `<a class="${cls}" href="#forum/f/${slug(n)}" data-hc="f:${esc(n)}">${esc(n)}</a>`;
const SEC_BOARD = { IB: 'ib', PE: 'pe', VC: 'vc', ER: 'er', ST: 'st', PB: 'pb' };

/* boards: one quiet line icon each */
const BICON = { summer27: 'sun', offcycle: 'clock', insight: 'spark', offers: 'coin', ib: 'brief', pe: 'pie', vc: 'rocket', er: 'chart', st: 'pulse', pb: 'gem', nus: 'cap', smu: 'cap', ntu: 'cap', sutd: 'cap', suss: 'cap', sim: 'cap', overseas: 'globe', nights: 'moon', meta: 'mega' };
const TICON = { question: 'msg', report: 'brief', pay: 'coin', discussion: 'msg', ama: 'spark', wiki: 'pin', role: 'building' };
const btile = (b, cls = '') => `<span class="btile ${cls}" aria-hidden="true"><i class="ic ic-${BICON[b] || 'msg'}"></i></span>`;
const offrTile = (cls = '') => `<span class="btile offr ${cls}" aria-hidden="true"></span>`;
const lead = (t, cls = '') => t.firms[0] ? logo(t.firms[0], cls) : t.by === 'offr_team' ? offrTile(cls) : btile(t.b, cls);

/* verification: school email, intern evidence (shown as the firm's tier), work email */
const SCHOOLS = { 'u.nus.edu': 'NUS', 'nus.edu.sg': 'NUS', 'smu.edu.sg': 'SMU', 'e.ntu.edu.sg': 'NTU', 'ntu.edu.sg': 'NTU', 'mymail.sutd.edu.sg': 'SUTD', 'sutd.edu.sg': 'SUTD', 'singaporetech.edu.sg': 'SIT', 'suss.edu.sg': 'SUSS', 'mymail.sim.edu.sg': 'SIM', 'sim.edu.sg': 'SIM' };
const OVERSEAS = [[/\.ac\.uk$/, 'UK University'], [/\.edu\.au$/, 'Australian University'], [/\.edu$/, 'US University']];
const FREEMAIL = /(^|\.)(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|me|aol|proton|protonmail|qq|163|126|ymail)\.(com|sg|me|cn)$/i;
const schoolOf = email => {
  const d = (email.split('@')[1] || '').toLowerCase();
  const k = Object.keys(SCHOOLS).find(s => d === s || d.endsWith('.' + s));
  if (k) return SCHOOLS[k];
  const o = OVERSEAS.find(([rx]) => rx.test(d));
  return o ? o[1] : null;
};

/* ---------- state ---------- */
let S;
function seedState() {
  const now = Date.now(), threads = [], replies = [];
  let rc = 0;
  SEED.forEach(s => {
    const t = { id: s.id, b: s.b, type: s.type, firms: s.firms || [], title: s.title, body: s.body, by: s.by, anon: !!s.anon,
      ts: now - s.ago * MIN, score: s.score, views: s.views, pinned: !!s.pinned, status: 'live', best: null, edited: 0,
      report: s.report || null, pay: s.pay || null,
      poll: s.poll ? { q: s.poll.q, opts: s.poll.opts.map(([l, n]) => ({ l, n })), closes: now + s.poll.closesIn * MIN } : null };
    threads.push(t);
    const add = (r, parent) => {
      const id = 'r' + (++rc);
      replies.push({ id, t: t.id, p: parent, by: r.by, anon: !!r.anon, ts: now - r.ago * MIN, score: r.score || 0, body: r.body, edited: 0, removed: false });
      if (r.best) t.best = id;
      (r.kids || []).forEach(k => add(k, parent || id));
    };
    (s.replies || []).forEach(r => add(r, null));
  });
  return {
    v: 3, threads, replies, votes: {}, saved: [], follows: [], fboards: [], ffirms: [], seen: {}, reportsRead: [], pollVotes: {}, drafts: {},
    reported: {}, queue: [], views: [],
    notifs: [{ id: 'n0', ts: now - 2 * MIN, text: 'Welcome to Offr Forum. Start with the two-minute guide to how it works.', href: '#forum/t/w1', un: true }],
    prefs: { sort: 'hot', types: [], verified: false, firms: [], rsort: 'top', view: 'list' },
    user: { handle: null, school: null, intern: null, pro: false, pts: 0, joined: now, bio: '', contributed: 0, pendingIntern: null }
  };
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 3) return s; } catch (e) { /* fresh start */ } return seedState(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } };
S = load();
if (!S.prefs.view) S.prefs.view = 'list';
const me = () => S.user.handle;

/* ---------- lookups ---------- */
const T = id => S.threads.find(t => t.id === id);
const R = id => S.replies.find(r => r.id === id);
const repliesOf = id => S.replies.filter(r => r.t === id);
const liveReplies = id => S.replies.filter(r => r.t === id && !r.removed);
const replyCount = t => liveReplies(t.id).length;
const lastActivity = t => Math.max(t.ts, ...repliesOf(t.id).map(r => r.ts));
const visible = t => (t.status === 'live' || t.by === me()) && !(t.type === 'role' && !replyCount(t) && t.by !== me());
const uinfo = h => h && h === me() ? { school: S.user.school, intern: S.user.intern, pro: S.user.pro, pts: S.user.pts, joined: S.user.joined, bio: S.user.bio, self: true } : (USERS[h] || {});
function badges(h) {
  const u = uinfo(h), b = [];
  if (u.team) b.push('Offr Team');
  if (u.coach) b.push('Offr Coach');
  if (u.school) b.push(`Verified · ${u.school}`);
  if (u.intern) b.push(`Interned · ${u.intern}`);
  if (u.pro) b.push('Verified Professional');
  return b;
}
const isVerified = h => badges(h).length > 0;
function cred(h) {
  const u = uinfo(h);
  if (u.team) return 'Offr Team';
  const p = [];
  if (u.coach) p.push('Offr Coach');
  if (u.school) p.push(u.school);
  if (u.intern) p.push(`Interned · ${u.intern}`);
  if (u.pro) p.push('Professional');
  return p.join(' · ') || 'Unverified';
}
const vfy = h => { const b = badges(h); return b.length ? `<i class="vfy${uinfo(h).team ? ' team' : ''}" title="${esc(b.join(' · '))}" role="img" aria-label="${esc(b.join(', '))}"></i>` : ''; };
const AVC = ['#D8E7DE', '#EAE2D3', '#DAE2EB', '#EDDDDC', '#E2E8D4', '#D6E6E8', '#E7DFEB', '#E9E6D6'];
function avatar(h, anon, cls = '') {
  if (anon) return `<span class="av anon ${cls}" aria-hidden="true">?</span>`;
  if (uinfo(h).team) return `<span class="av team ${cls}" aria-hidden="true"></span>`;
  const ini = (h || '?').split('_').filter(Boolean).slice(0, cls.split(' ').includes('s') ? 1 : 2).map(w => w[0]).join('') || '?';
  return `<span class="av ${cls}" style="--c:${AVC[hash(h) % AVC.length]}" aria-hidden="true">${esc(ini)}</span>`;
}
const who = (h, anon) => anon ? `<span class="who">Anonymous</span>${vfy(h)}` : `<a class="who" href="#forum/u/${esc(h)}" data-hc="u:${esc(h)}">${esc(h)}</a>${vfy(h)}`;
const ptsOf = h => h === me() ? S.user.pts : (USERS[h] || {}).pts || 0;
const boardName = b => (BOARDS[b] || {}).name || b;
function people(t) {
  const seen = new Set(), out = [];
  [{ by: t.by, anon: t.anon }, ...liveReplies(t.id).sort((a, b) => a.ts - b.ts)].forEach(p => { const k = p.anon ? 'anon:' + p.by : p.by; if (!seen.has(k)) { seen.add(k); out.push(p); } });
  return out;
}
const stack = (list, n = 4, cls = 's') => `<span class="stack">${list.slice(0, n).map(p => avatar(p.by, p.anon, cls)).join('')}</span>`;

/* ---------- time ---------- */
function rel(ts) {
  const d = Date.now() - ts;
  if (d < MIN) return 'just now';
  if (d < HOUR) return `${Math.floor(d / MIN)}m ago`;
  if (d < DAY) return `${Math.floor(d / HOUR)}h ago`;
  if (d < 7 * DAY) return `${Math.floor(d / DAY)}d ago`;
  const x = new Date(ts), y = new Date();
  return x.toLocaleDateString('en-SG', { day: 'numeric', month: 'short', ...(x.getFullYear() !== y.getFullYear() ? { year: 'numeric' } : {}) });
}
const full = ts => new Date(ts).toLocaleString('en-SG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const timeTag = ts => { ts = isFinite(ts) ? ts : Date.now(); return `<time datetime="${new Date(ts).toISOString()}" title="${esc(full(ts))}">${rel(ts)}</time>`; };

/* ---------- text: a small, safe markdown ---------- */
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, t, u) => `<a href="${u}" target="_blank" rel="noopener nofollow">${t}</a>`);
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (m, p, u) => `${p}<a href="${u}" target="_blank" rel="noopener nofollow">${u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48)}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[\s(])@([a-z0-9_]{3,20})\b/g, (m, p, h) => `${p}<a class="men" href="#forum/u/${h}" data-hc="u:${h}">@${h}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[i]}</code>`);
}
function md(src) {
  const L = esc(String(src || '')).replace(/\r/g, '').split('\n'), out = [];
  let i = 0;
  const isTable = k => /^\|/.test(L[k] || '') && /^\|?[\s:|-]+\|?$/.test(L[k + 1] || '') && (L[k + 1] || '').includes('-');
  const cells = l => l.replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if (/^&gt; ?/.test(l)) { const q = []; while (i < L.length && /^&gt; ?/.test(L[i])) q.push(L[i++].replace(/^&gt; ?/, '')); out.push(`<blockquote>${q.filter(x => x.trim()).map(x => `<p>${inline(x)}</p>`).join('')}</blockquote>`); continue; }
    if (/^[-*] /.test(l)) { const it = []; while (i < L.length && /^[-*] /.test(L[i])) it.push(L[i++].slice(2)); out.push(`<ul>${it.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`); continue; }
    if (/^\d+\. /.test(l)) { const it = []; while (i < L.length && /^\d+\. /.test(L[i])) it.push(L[i++].replace(/^\d+\. /, '')); out.push(`<ol>${it.map(x => `<li>${inline(x)}</li>`).join('')}</ol>`); continue; }
    if (/^#{2,4} /.test(l)) { out.push(`<h4>${inline(l.replace(/^#+ /, ''))}</h4>`); i++; continue; }
    if (isTable(i)) {
      const head = cells(L[i]); i += 2; const rows = [];
      while (i < L.length && /^\|/.test(L[i])) rows.push(cells(L[i++]));
      out.push(`<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    const p = [L[i++]];
    while (i < L.length && L[i].trim() && !/^(&gt; ?|[-*] |\d+\. |#{2,4} )/.test(L[i]) && !isTable(i)) p.push(L[i++]);
    out.push(`<p>${p.map(inline).join('<br>')}</p>`);
  }
  return out.join('');
}
const plain = s => String(s || '').replace(/^\|?[\s:|-]*-{3,}[\s:|-]*$/gm, ' ').replace(/[*`>#|]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();
const reRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hl = (text, toks) => toks.length ? esc(text).replace(new RegExp(`(${toks.map(t => reRx(esc(t))).join('|')})`, 'gi'), '<mark>$1</mark>') : esc(text);
function excerpt(src, toks = [], n = 180) {
  const p = plain(src);
  if (!toks.length || p.length <= n) return hl(p.length > n ? p.slice(0, n).replace(/\s+\S*$/, '') + '…' : p, toks);
  const at = Math.max(0, p.toLowerCase().indexOf(toks[0]) - 50);
  return (at ? '…' : '') + hl(p.slice(at, at + n), toks) + (at + n < p.length ? '…' : '');
}

/* safety check before anything is posted (see the forum rules) */
function lint(text, ctx = {}) {
  const w = [];
  if (/\b[STFGM]\d{7}[A-Z]\b/i.test(text)) w.push(['stop', 'Remove the NRIC or FIN number.']);
  if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(text)) w.push(['stop', 'Remove the email address. Nobody needs it here.']);
  if (/(\+?65[\s-]?)?\b[689]\d{3}[\s-]?\d{4}\b/.test(text)) w.push(['stop', 'Remove the phone number.']);
  if (/\b(Mr|Ms|Mrs|Mdm|Dr)\.? [A-Z][a-z]+/.test(text)) w.push(['warn', "Looks like a person's name. Don't name interviewers, analysts or recruiters."]);
  if (ctx.assessment) w.push(['warn', "Online test or video interview: describe the themes in your own words. Don't paste exact questions."]);
  if (/\b(scam|fraud|frauds|toxic|illegal|harass\w*|discriminat\w*|abus\w*|corrupt\w*|lied|liars?|cheat\w*|exploit\w*)\b/i.test(text) && ctx.firmy)
    w.push(['warn', 'This could read as a claim about a firm. A moderator checks posts like this before they go live, usually within a day.']);
  return w;
}
const lintHTML = w => w.map(([k, m]) => `<p class="${k}">${esc(m)}</p>`).join('');

/* ---------- small pieces ---------- */
const sq = (n, label = 'Difficulty') => `<span class="sq" role="img" aria-label="${label} ${n} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const answered = t => !!(t.best && R(t.best) && !R(t.best).removed);
const newSince = t => { const s = S.seen[t.id]; return s ? liveReplies(t.id).filter(r => r.ts > s && r.by !== me()).length : 0; };
const vtopHTML = (id, score, mine) => { const on = S.votes[id] === 1; return `<button type="button" class="vtop" data-vote="${id}" data-dir="1" aria-pressed="${on}" aria-label="Upvote, ${score} points"${mine ? ' data-mine="1"' : ''} data-vbox><i class="ic ${on ? 'ic-voted' : 'ic-vote'} s" aria-hidden="true"></i><span>${score}</span></button>`; };
function vpillHTML(id, score, mine, mini) {
  const v = S.votes[id] || 0, m = mine ? ' data-mine="1"' : '';
  return `<span class="${mini ? 'vmini' : 'vpill'}${v === 1 ? ' on' : ''}" data-vpill="${id}"><button type="button" class="up" data-vote="${id}" data-dir="1" aria-pressed="${v === 1}" aria-label="Upvote"${m}><i class="ic ic-up" aria-hidden="true"></i></button><b>${score}</b><button type="button" class="dn" data-vote="${id}" data-dir="-1" aria-pressed="${v === -1}" aria-label="Downvote"${m}><i class="ic ic-down" aria-hidden="true"></i></button></span>`;
}

/* ---------- toast (Offr's) ---------- */

/* ---------- menus: dropdowns, suggestions, more-menus, @mentions ---------- */
let MENU = null;
function placeAt(anchor, el, { width, align = 'left', gap = 6, below: forceBelow } = {}) {
  const r = anchor.getBoundingClientRect();
  if (width) el.style.width = width + 'px'; else el.style.minWidth = Math.max(r.width, 200) + 'px';
  const h = el.offsetHeight, w = el.offsetWidth;
  let left = align === 'right' ? r.right - w : r.left;
  left = Math.max(8, Math.min(left, innerWidth - w - 8));
  const below = innerHeight - r.bottom - 8;
  el.style.left = left + 'px';
  if (forceBelow) { el.style.top = r.bottom + gap + 'px'; if (below < h) { el.style.maxHeight = Math.max(240, below - gap) + 'px'; el.style.overflowY = 'auto'; } return; }
  el.style.top = (below < h && r.top > h ? r.top - h - gap : r.bottom + gap) + 'px';
}
function openMenu(anchor, items, onPick, opts = {}) {
  closeMenu();
  if (!items.length) return;
  const ul = document.createElement('ul');
  ul.className = 'menu' + (opts.cls ? ' ' + opts.cls : '');
  ul.setAttribute('role', opts.role || 'listbox');
  ul.innerHTML = items.map((it, i) => it.h ? `<li class="mh" role="presentation">${esc(it.h)}</li>` : it.sep ? '<li class="sep" role="separator"></li>'
    : `<li role="option" data-i="${i}" class="${it.danger ? 'danger' : ''}" aria-selected="${opts.sel !== undefined && it.v === opts.sel}">${it.icon ? `<i class="ic ic-${it.icon}" aria-hidden="true"></i>` : ''}${it.html || esc(it.l)}${it.s ? `<small>${esc(it.s)}</small>` : ''}</li>`).join('');
  FX.appendChild(ul);
  placeAt(anchor, ul, { width: opts.width, align: opts.align });
  MENU = { ul, anchor, items, onPick, act: -1, keepFocus: !!opts.keepFocus };
  anchor.setAttribute('aria-expanded', 'true');
  ul.addEventListener('mousedown', e => e.preventDefault());
  ul.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) pickMenu(+li.dataset.i); });
  const cur = items.findIndex(it => opts.sel !== undefined && it.v === opts.sel);
  if (cur >= 0 && !opts.keepFocus) moveMenu(1, cur);
}
function moveMenu(d, to) {
  if (!MENU) return;
  const idx = MENU.items.map((it, i) => it.h || it.sep ? -1 : i).filter(i => i >= 0);
  if (!idx.length) return;
  if (to !== undefined) MENU.act = to;
  else { let p = idx.indexOf(MENU.act); p = p < 0 ? (d > 0 ? 0 : idx.length - 1) : (p + (d > 0 ? 1 : -1) + idx.length) % idx.length; MENU.act = idx[p]; }
  $$('li', MENU.ul).forEach(li => li.classList.toggle('act', +li.dataset.i === MENU.act));
  const li = $(`li[data-i="${MENU.act}"]`, MENU.ul); if (li) li.scrollIntoView({ block: 'nearest' });
}
function pickMenu(i) { if (!MENU) return; const { items, onPick, anchor } = MENU; closeMenu(); onPick(items[i], anchor); }
function closeMenu() { if (!MENU) return; MENU.ul.remove(); MENU.anchor.setAttribute('aria-expanded', 'false'); MENU = null; }

/* dropdown buttons (Offr's "dressed" selects) */
const DDS = {};
function dd(name, opts, val, { ph = 'Select', on, cls = '', label } = {}) {
  DDS[name] = { opts, val, on, ph };
  const l = (opts.find(o => o[0] === val) || [])[1];
  return `<button type="button" class="dd ${l ? '' : 'unset'} ${cls}" data-dd="${name}" aria-haspopup="listbox" aria-expanded="false"${label ? ` aria-label="${esc(label)}"` : ''}><span class="dd-v">${esc(l || ph)}</span><i class="ic ic-down" aria-hidden="true"></i></button>`;
}
function openDD(btn) {
  const d = DDS[btn.dataset.dd]; if (!d) return;
  if (MENU && MENU.anchor === btn) return closeMenu();
  openMenu(btn, d.opts.map(([v, l, s]) => ({ v, l, s })), it => {
    d.val = it.v; $('.dd-v', btn).textContent = it.l; btn.classList.remove('unset'); btn.focus();
    if (d.on) d.on(it.v);
  }, { sel: d.val });
}
function firmItems(q, skip = []) {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const all = Object.values(FIRMS).filter(f => !skip.includes(f.name));
  const starts = all.filter(f => f.name.toLowerCase().startsWith(s)), has = all.filter(f => !f.name.toLowerCase().startsWith(s) && f.name.toLowerCase().includes(s));
  return [...starts, ...has].slice(0, 7).map(f => ({ v: f.name, html: `${logo(f.name, 'sm')}<span>${hl(f.name, [q.trim()])}</span>`, s: f.group }));
}

/* ---------- notifications ---------- */
let NP = null;
const unread = () => S.notifs.filter(n => n.un).length;
function notify(text, href) { S.notifs.unshift({ id: uid('n'), ts: Date.now(), text, href, un: true }); save(); paintBell(); }
function paintBell() { const b = $('.bell'); if (!b) return; const n = unread(); b.innerHTML = `<i class="ic ic-bell" aria-hidden="true"></i>${n ? `<span class="cnt">${n}</span>` : ''}`; b.setAttribute('aria-label', n ? `Notifications, ${n} unread` : 'Notifications'); }
function openNotifs() {
  closeAll();
  NP = document.createElement('div');
  NP.className = 'npanel'; NP.setAttribute('role', 'dialog'); NP.setAttribute('aria-label', 'Notifications');
  const list = S.notifs.slice(0, 30);
  NP.innerHTML = `<header><b>Notifications</b>${unread() ? '<button type="button" class="linkbtn" data-np="readall">Mark All Read</button>' : ''}</header>
${list.length ? `<ol>${list.map(n => `<li class="${n.un ? 'un' : ''}"><a href="${esc(n.href)}" data-nid="${n.id}"><span>${esc(n.text)}<small>${rel(n.ts)}</small></span></a></li>`).join('')}</ol>` : '<p class="none">Nothing yet. Follow a thread or a firm and new replies show up here.</p>'}`;
  FX.appendChild(NP);
  placeAt($('.bell'), NP, { width: Math.min(380, innerWidth - 24), align: 'right' });
  NP.addEventListener('click', e => {
    const a = e.target.closest('[data-nid]'); if (a) { const n = S.notifs.find(x => x.id === a.dataset.nid); if (n) n.un = false; save(); paintBell(); closeNotifs(); }
    if (e.target.closest('[data-np=readall]')) { S.notifs.forEach(n => n.un = false); save(); paintBell(); openNotifs(); }
  });
}
function closeNotifs() { if (NP) { NP.remove(); NP = null; } }

/* ---------- hover cards for firms and people ---------- */
let HC = null, hcIn, hcOut;
function hideHC() { clearTimeout(hcIn); if (HC) { HC.remove(); HC = null; } }
function showHC(el) {
  hideHC();
  const [k, v] = [el.dataset.hc.slice(0, 1), el.dataset.hc.slice(2)];
  let html = '';
  if (k === 'f' && FIRMS[v]) {
    const n = S.threads.filter(t => visible(t) && t.firms.includes(v)).length, rep = S.threads.filter(t => visible(t) && t.type === 'report' && t.firms.includes(v)).length, roles = ROLES.filter(r => r.firm === v).length;
    const fol = S.ffirms.includes(v);
    html = `<a class="hc-t" href="#forum/f/${slug(v)}">${logo(v, 'lg')}<span><b>${esc(v)}</b><small>${esc(firmGroup(v))}</small></span></a>
<div class="stats3"><div><b>${n}</b><span>${lbl(n, 'Thread')}</span></div><div><b>${rep}</b><span>${lbl(rep, 'Report')}</span></div><div><b>${roles}</b><span>${lbl(roles, 'Open Role')}</span></div></div>
<div class="row-acts"><a class="btn sm" href="#forum/f/${slug(v)}">View Firm</a><button type="button" class="btn ghost sm" data-act="ffirm" data-f="${esc(v)}" aria-pressed="${fol}">${fol ? 'Following' : 'Follow'}</button></div>`;
  } else if (k === 'u' && (USERS[v] || v === me())) {
    const u = uinfo(v), b = badges(v);
    const th = S.threads.filter(t => t.by === v && !t.anon && visible(t)).length, rp = S.replies.filter(r => r.by === v && !r.anon && !r.removed).length;
    html = `<a class="hc-t" href="#forum/u/${esc(v)}">${avatar(v, false, 'm')}<span><b>${esc(v)}${vfy(v)}</b><small>Joined ${new Date(typeof u.joined === 'number' ? u.joined : u.joined + 'T00:00:00').toLocaleDateString('en-SG', { month: 'long', year: 'numeric' })}</small></span></a>
${b.length ? `<div class="badges">${b.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '<p class="bio">Not verified yet.</p>'}${u.bio ? `<p class="bio">${esc(u.bio)}</p>` : ''}
<div class="stats3"><div><b>${ptsOf(v)}</b><span>${lbl(ptsOf(v), 'Point')}</span></div><div><b>${th}</b><span>${lbl(th, 'Thread')}</span></div><div><b>${rp}</b><span>${lbl(rp, 'Reply', 'Replies')}</span></div></div>
<div class="row-acts"><a class="btn ghost sm" href="#forum/u/${esc(v)}">View Profile</a></div>`;
  }
  if (!html) return;
  HC = document.createElement('div');
  HC.className = 'hc'; HC.innerHTML = html; HC.setAttribute('role', 'tooltip');
  FX.appendChild(HC);
  placeAt(el, HC, { width: 300 });
  HC.addEventListener('mouseenter', () => clearTimeout(hcOut));
  HC.addEventListener('mouseleave', () => { hcOut = setTimeout(hideHC, 200); });
  HC.addEventListener('click', e => { if (e.target.closest('a')) hideHC(); });
}
document.addEventListener('mouseover', e => { if (FX.hidden) return;
  if (!hoverable()) return;
  const el = e.target.closest && e.target.closest('[data-hc]'); if (!el) return;
  clearTimeout(hcOut);
  if (HC && HC.dataset.for === el.dataset.hc) return;
  clearTimeout(hcIn); hcIn = setTimeout(() => { showHC(el); if (HC) HC.dataset.for = el.dataset.hc; }, 420);
});
document.addEventListener('mouseout', e => { if (FX.hidden) return;
  const el = e.target.closest && e.target.closest('[data-hc]'); if (!el || el.contains(e.relatedTarget)) return;
  clearTimeout(hcIn); hcOut = setTimeout(hideHC, 220);
});

/* ---------- filters popover ---------- */
let FP = null;
function fpHTML() {
  const p = S.prefs, base = scopeList(ROUTE, true);
  const kinds = ['question', 'report', 'pay', 'discussion', 'ama', 'wiki', 'role'].filter(k => base.some(t => t.type === k) || p.types.includes(k));
  return `<div><h4>Post Type</h4>${kinds.map(k => `<label class="check"><input type="checkbox" data-ftype="${k}" ${p.types.includes(k) ? 'checked' : ''}><span>${esc(TYPES[k].plural)}</span><small>${base.filter(t => t.type === k).length}</small></label>`).join('')}</div>
<div><h4>People</h4><label class="check"><input type="checkbox" data-fopt="verified" ${p.verified ? 'checked' : ''}><span>Verified authors only</span></label></div>
<div><h4>Firms</h4><input class="inp" type="text" placeholder="Add a firm, e.g. DBS" autocomplete="off" data-firmpick="filter" aria-label="Add a firm filter"><div class="picked" style="margin-top:8px">${p.firms.map(f => `<button type="button" class="chipx" data-unfirm="${esc(f)}" aria-label="Remove ${esc(f)}">${logo(f, 'xs')}${esc(f)}<i class="ic ic-close" aria-hidden="true"></i></button>`).join('')}</div></div>
<footer><button type="button" class="linkbtn" data-act="clear">Clear All</button><button type="button" class="btn sm" data-fp="done">Done</button></footer>`;
}
function openFilters(btn) {
  if (FP) return closeFilters();
  closeAll();
  // make room below the button so the panel opens downward, next to the list it filters
  const r0 = btn.getBoundingClientRect(), need = 480, room = innerHeight - r0.bottom;
  if (room < need) scrollBy({ top: Math.min(r0.top - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 0) - 76, need - room), behavior: 'instant' });
  FP = document.createElement('div');
  FP.className = 'fpop'; FP.setAttribute('role', 'dialog'); FP.setAttribute('aria-label', 'Filters');
  FP.innerHTML = fpHTML();
  FX.appendChild(FP);
  placeAt(btn, FP, { width: 310, align: 'right', below: true });
  btn.setAttribute('aria-expanded', 'true');
  FP.addEventListener('click', e => { if (e.target.closest('[data-fp=done]')) closeFilters(); });
}
function closeFilters() { if (FP) { FP.remove(); FP = null; const b = $('[data-act=filters]'); if (b) b.setAttribute('aria-expanded', 'false'); } }
function refreshFilters() { if (FP) { FP.innerHTML = fpHTML(); const b = $('[data-act=filters]'); if (b) placeAt(b, FP, { width: 310, align: 'right', below: true }); } }
const nFilters = () => S.prefs.types.length + (S.prefs.verified ? 1 : 0) + S.prefs.firms.length;
function closeAll() { closeMenu(); closeNotifs(); closeFilters(); hideHC(); }
document.addEventListener('mousedown', e => { if (FX.hidden) return;
  if (MENU && !MENU.ul.contains(e.target) && e.target !== MENU.anchor && !MENU.anchor.contains(e.target)) closeMenu();
  if (NP && !NP.contains(e.target) && !e.target.closest('.bell')) closeNotifs();
  if (FP && !FP.contains(e.target) && !e.target.closest('[data-act=filters]') && !(MENU && MENU.ul.contains(e.target))) closeFilters();
});
addEventListener('resize', () => { closeAll(); measure(); });
addEventListener('scroll', () => { if (MENU) placeAt(MENU.anchor, MENU.ul, { width: MENU.ul.style.width ? parseInt(MENU.ul.style.width) : undefined }); hideHC(); }, { passive: true });

/* ---------- things that happen a little later (sample replies, moderation, verification) ---------- */
function queue(kind, delay, data) { S.queue.push({ kind, at: Date.now() + delay, data }); save(); }
const RESPONSES = {
  question: ['coach_wen', "Good question. Add which stage you're at and your year, and people will answer faster. I'll share what I know in a bit."],
  report: ['offr_team', 'Thanks for writing this up. Reports like this are what make the forum useful, and yours has unlocked every other report for 30 days.'],
  pay: ['offr_team', "Thanks for sharing. We'll add it to the firm's pay data once a few more people have posted, so no single answer can be traced back."],
  discussion: ['quiet_analyst', 'Following this one. Curious what others say.'],
  ama: ['nus_bba_y2', 'Thanks for doing this. What would you do differently if you were applying again?']
};
function runQueue() {
  const now = Date.now(), due = S.queue.filter(q => q.at <= now);
  if (!due.length) return;
  S.queue = S.queue.filter(q => q.at > now);
  due.forEach(q => {
    const t = T(q.data.tid);
    if (q.kind === 'reply' && t) {
      const [by, body] = RESPONSES[t.type] || RESPONSES.discussion;
      const r = { id: uid('r'), t: t.id, p: null, by, anon: false, ts: Date.now(), score: 0, body, edited: 0, removed: false };
      S.replies.push(r); t.score += 1; S.user.pts += 1;
      notify(`${by} replied to "${t.title}"`, `#forum/t/${t.id}`);
      if (ROUTE.v === 'thread' && ROUTE.id === t.id) { render(false); const el = $(`#r-${r.id}`); if (el) el.classList.add('flash'); }
      toast(`New reply from ${by}`, 'View', () => { location.hash = `#forum/t/${t.id}`; });
    }
    if (q.kind === 'approve' && t && t.status === 'review') {
      t.status = 'live'; notify(`A moderator approved "${t.title}". It's live now.`, `#forum/t/${t.id}`);
      if (ROUTE.v === 'thread' && ROUTE.id === t.id) render(false);
      queue('reply', 6000, { tid: t.id });
    }
    if (q.kind === 'intern' && S.user.pendingIntern) {
      S.user.intern = firmGroup(S.user.pendingIntern.firm); S.user.pendingIntern = null;
      notify(`Intern check done: you now show "Interned · ${S.user.intern}". We've deleted your evidence.`, `#forum/u/${me()}`);
      toast(`Verified: Interned · ${S.user.intern}`); render(false);
    }
  });
  save();
}
setInterval(runQueue, 1500);

/* ---------- lists ---------- */
function hot(t) { const age = (Date.now() - lastActivity(t)) / HOUR; return (t.score + 2 * replyCount(t) + 1) / Math.pow(age + 2, 1.35); }
const SORTS = [['hot', 'Hot'], ['new', 'New'], ['top', 'Top'], ['unanswered', 'Unanswered']];
function scopeList(r, noFilters) {
  let list = S.threads.filter(visible);
  if (r.v === 'board') list = list.filter(t => t.b === r.id);
  if (r.v === 'following') list = list.filter(t => S.follows.includes(t.id) || S.fboards.includes(t.b) || t.firms.some(f => S.ffirms.includes(f)) || t.by === me());
  if (r.v === 'saved') list = list.filter(t => S.saved.includes(t.id));
  if (r.v === 'firm') list = list.filter(t => t.firms.includes(FIRM_BY_SLUG[r.id]));
  if (noFilters) return list;
  const p = S.prefs;
  if (p.types.length) list = list.filter(t => p.types.includes(t.type));
  if (p.verified) list = list.filter(t => isVerified(t.by));
  if (p.firms.length) list = list.filter(t => t.firms.some(f => p.firms.includes(f)));
  return list;
}
function sortList(list, sort, pinFirst) {
  if (sort === 'unanswered') list = list.filter(t => t.type === 'question' && !answered(t));
  const f = { hot: (a, b) => hot(b) - hot(a), new: (a, b) => b.ts - a.ts, top: (a, b) => b.score - a.score, unanswered: (a, b) => b.ts - a.ts, active: (a, b) => lastActivity(b) - lastActivity(a) }[sort] || ((a, b) => hot(b) - hot(a));
  list = list.slice().sort(f);
  if (pinFirst) list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  return list;
}
function searchThreads(q) {
  const toks = q.toLowerCase().split(/\s+/).filter(w => w.length > 1);
  if (!toks.length) return { toks, list: [] };
  const list = S.threads.filter(visible).map(t => {
    const title = t.title.toLowerCase(), meta = `${t.firms.join(' ')} ${boardName(t.b)} ${TYPES[t.type].name} ${t.anon ? '' : t.by}`.toLowerCase();
    const body = `${t.body} ${t.report ? t.report.qs.map(x => x[1]).join(' ') + ' ' + t.report.role : ''}`.toLowerCase();
    const reps = liveReplies(t.id).map(r => r.body).join(' ').toLowerCase();
    if (!toks.every(w => title.includes(w) || meta.includes(w) || body.includes(w) || reps.includes(w))) return null;
    const score = toks.reduce((s, w) => s + (title.includes(w) ? 5 : 0) + (meta.includes(w) ? 3 : 0) + (body.includes(w) ? 2 : 0) + (reps.includes(w) ? 1 : 0), 0) + t.score / 50;
    return { t, score, inReply: !toks.every(w => title.includes(w) || meta.includes(w) || body.includes(w)) };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  return { toks, list };
}

/* ---------- feed rows: a dense list (default) or cards, logo first ---------- */
const VIEWS = [['list', 'List', 'list'], ['cards', 'Cards', 'grid']];
const leadEl = (t, cls = '') => { const f = t.firms[0]; return f ? `<a class="lead" href="#forum/f/${slug(f)}" data-hc="f:${esc(f)}" tabindex="-1" aria-hidden="true">${logo(f, cls)}</a>` : `<span class="lead">${lead(t, cls)}</span>`; };
const pinIc = t => t.pinned ? '<i class="ic ic-pin s pinic" aria-label="Pinned"></i>' : '';
const pend = t => t.status === 'review' ? '<span class="pendtag">In review</span>' : '';
const shortAgo = ts => rel(ts).replace(' ago', '');
// one short line under the title: a written summary, else the post's opening paragraph (or, in a search, the part that matched)
const lede = (t, toks, n) => { const src = t.body || (t.report ? t.report.qs.map(x => x[1]).join(' ') : ''); return excerpt(toks.length ? src : src.trim().split(/\n\s*\n/)[0], toks, n); };
const summary = (t, toks) => !toks.length && SUMS[t.id] ? esc(SUMS[t.id]) : lede(t, toks, 160);
const qlBtn = t => `<button type="button" class="qlb" data-ql="${t.id}" title="Quick look" aria-label="Quick look: ${esc(t.title)}"><i class="ic ic-eye s" aria-hidden="true"></i></button>`;
function rowList(t, o = {}) {
  const n = replyCount(t), nn = newSince(t), toks = o.toks || [], last = lastActivity(t);
  return `<li><article class="lrow" data-tid="${t.id}">${leadEl(t, 'sm')}
<div class="lt"><h3>${pinIc(t)}<a href="#forum/t/${t.id}">${hl(t.title, toks)}</a>${t.type === 'question' && answered(t) ? '<i class="ic ic-check s okic" aria-label="Answered"></i>' : ''}${nn ? `<span class="newn">${nn} new</span>` : ''}${pend(t)}${qlBtn(t)}</h3>
<p class="lsum">${summary(t, toks)}</p>
<p class="lsub">${t.firms[0] ? `<span>${esc(t.firms[0])}</span>` : ''}<span>${plural(n, 'reply', 'replies')}</span><span>${timeTag(last)}</span>${o.inReply ? '<span class="newn">in replies</span>' : ''}</p></div>
<span class="lnum" title="${plural(n, 'reply', 'replies')}">${n}</span><span class="lago" title="Last activity ${esc(full(last))}">${shortAgo(last)}</span>
${vtopHTML(t.id, t.score, t.by === me())}</article></li>`;
}
function rowCard(t, o = {}) {
  const n = replyCount(t), nn = newSince(t), toks = o.toks || [], f = t.firms[0];
  const foot = [
    f ? `<a class="fname" href="#forum/f/${slug(f)}" data-hc="f:${esc(f)}">${esc(f)}</a>` : '',
    `<span class="k">${stack(people(t), 3)}${plural(n, 'reply', 'replies')}</span>`,
    t.type === 'question' && answered(t) ? '<span class="k ok"><i class="ic ic-check s" aria-hidden="true"></i>Answered</span>' : '',
    t.report ? `<span class="k">${esc(t.report.round)} ${sq(t.report.difficulty)}</span>` : '',
    `<span>${timeTag(lastActivity(t))}</span>`,
    nn ? `<span class="new">${nn} new</span>` : '',
    o.inReply ? '<span class="new">Matched in replies</span>' : '',
    qlBtn(t)
  ].filter(Boolean).join('');
  return `<li><article class="row" data-tid="${t.id}">${leadEl(t)}
<div class="rb"><div class="rtop"><h3>${pinIc(t)}<a href="#forum/t/${t.id}">${hl(t.title, toks)}</a>${pend(t)}</h3>${vtopHTML(t.id, t.score, t.by === me())}</div>
${o.ex === false ? '' : `<p class="ex">${lede(t, toks, 180)}</p>`}<div class="rfoot">${foot}</div></div></article></li>`;
}
const row = (t, o = {}) => (o.view || S.prefs.view) === 'cards' ? rowCard(t, o) : rowList(t, o);
const LIMIT = {};
function feed(list, key, o = {}) {
  const view = o.view || S.prefs.view, lim = LIMIT[key] || (view === 'list' ? 25 : PAGE);
  if (!list.length) return o.empty || '';
  return `<div class="fw">${view === 'list' ? '<div class="lhead" aria-hidden="true"><span>Topic</span><span>Replies</span><span>Active</span><span>Votes</span></div>' : ''}<ol class="feed ${view}">${list.slice(0, lim).map(t => row(t, o)).join('')}</ol></div>
${list.length > lim ? `<div class="more"><button type="button" class="btn ghost" data-act="more" data-key="${esc(key)}" data-step="${view === 'list' ? 25 : PAGE}">Load More <span class="faint">${list.length - lim} more</span></button></div>` : ''}`;
}
function chipsRow() {
  const p = S.prefs; if (!nFilters()) return '';
  return `<div class="chipsrow">${p.types.map(k => `<button type="button" class="chipx" data-untype="${k}">${esc(TYPES[k].plural)}<i class="ic ic-close" aria-hidden="true"></i></button>`).join('')}${p.verified ? '<button type="button" class="chipx" data-unverified>Verified authors<i class="ic ic-close" aria-hidden="true"></i></button>' : ''}${p.firms.map(f => `<button type="button" class="chipx" data-unfirm="${esc(f)}">${logo(f, 'xs')}${esc(f)}<i class="ic ic-close" aria-hidden="true"></i></button>`).join('')}<button type="button" class="linkbtn" data-act="clear" style="font-size:14px">Clear all</button></div>`;
}
const viewToggle = () => `<div class="vt" role="group" aria-label="Layout">${VIEWS.map(([v, l, ic]) => `<button type="button" data-view="${v}" aria-pressed="${S.prefs.view === v}" title="${l} view"><i class="ic ic-${ic} s" aria-hidden="true"></i><span class="sr">${l}</span></button>`).join('')}</div>`;
const filtersBtn = () => `<button type="button" class="fbtn" data-act="filters" aria-haspopup="dialog" aria-expanded="false"><i class="ic ic-filter s" aria-hidden="true"></i>Filters${nFilters() ? `<b>${nFilters()}</b>` : ''}</button>`;
const feedbar = h => `<div class="feedbar${h ? ' sec' : ''}">${h ? `<h2>${h}</h2>` : ''}<div class="tabs" role="tablist" aria-label="Sort">${SORTS.map(([v, l]) => `<button type="button" role="tab" data-sort="${v}" aria-selected="${S.prefs.sort === v}">${l}</button>`).join('')}</div>
<div class="fb-r">${viewToggle()}${filtersBtn()}</div></div>${chipsRow()}`;

/* ---------- Deals & News: a front page. Lead slideshow on the left, ruled list of stories on the right (news.py snapshot) ----------
   Every story links to the publisher's own article and uses that article's own preview photo (linked, not copied).
   The slideshow advances by itself, follows a finger or mouse drag, loops, and stops while you hover, focus or pause it. */
const NEWS_CATS = [['all', 'All'], ['ma', 'M&A'], ['pe', 'Private Equity'], ['vc', 'Venture'], ['pb', 'Wealth'], ['mk', 'Markets']];
const NLABEL = { ma: 'M&A', pe: 'Private Equity', vc: 'Venture', pb: 'Wealth', mk: 'Markets' };
const NICON = { ma: 'brief', pe: 'pie', vc: 'rocket', pb: 'gem', mk: 'chart' };
const SHARP = 1000, NROWS = 4;            // narrower photos stay small, in the list
let NEWS_TAB = 'all', NEWS_HOLD = false;  // NEWS_HOLD: the visitor pressed pause
const NEWS_AT = {};                       // the slide each topic was left on
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function newsItems(cat) {
  const items = (typeof NEWS !== 'undefined' && NEWS.items) || {}, seen = new Set();
  const all = cat === 'all' ? Object.entries(items).flatMap(([c, l]) => l.map(x => ({ ...x, cat: c }))) : (items[cat] || []).map(x => ({ ...x, cat }));
  const list = all.sort((a, b) => b.ts - a.ts).filter(x => { const k = x.t.slice(0, 50).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  // the lead is the newest deal story with a sharp photo; the slides after it run newest first
  const sharp = list.filter(x => x.img && (x.w || 0) >= SHARP), lead = sharp.find(x => cat !== 'all' || ['ma', 'pe', 'vc'].includes(x.cat));
  const pool = lead ? [lead, ...sharp.filter(x => x !== lead)] : sharp.length ? sharp : list.filter(x => x.img || x.firm).slice(0, 1);
  const slides = pool.slice(0, Math.max(1, Math.min(cat === 'all' ? 6 : 5, list.length - NROWS)));
  // the list beside it takes stories with a picture first, then shows them newest first
  const left = list.filter(x => !slides.includes(x)), pic = x => !!(x.img || x.firm);
  return { slides, rest: [...left.filter(pic), ...left.filter(x => !pic(x))].slice(0, NROWS).sort((a, b) => b.ts - a.ts) };
}
const nLogo = f => `<span class="nc-fb">${logo(f)}</span>`;
// the publisher's photo sits over a fallback: the firm's logo when the story names one, else the topic icon
const nPhoto = (x, eager) => `<span class="nc-img${x.firm ? ' has-firm' : ''}">${x.firm ? nLogo(x.firm) : `<span class="nc-fb"><i class="ic ic-${NICON[x.cat]}" aria-hidden="true"></i></span>`}${x.img ? `<img src="${esc(x.img)}" alt="" ${eager ? `fetchpriority="${eager}"` : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" draggable="false">` : ''}</span>`;
const nDisc = x => `<a class="nc-d" href="#forum/new?type=discussion&title=${encodeURIComponent(x.t.slice(0, 110))}&body=${encodeURIComponent('Saw this: ' + x.url)}${x.firm ? '&firm=' + encodeURIComponent(x.firm) : ''}" draggable="false" title="Start a forum thread about this story" aria-label="Discuss on the forum: ${esc(x.t.slice(0, 80))}"><i class="ic ic-chat s" aria-hidden="true"></i>Discuss</a>`;
const nLink = x => `href="${esc(x.url)}" target="_blank" rel="noopener nofollow" draggable="false"`;
const nSlide = (x, i, n) => `<li class="ss-s" data-cat="${x.cat}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}"><span class="ss-img">${nPhoto(x, i === 0 ? 'high' : 'auto')}</span>
<div class="ss-b"><span class="ss-k">${NLABEL[x.cat]}</span><a class="ss-t" ${nLink(x)}>${esc(x.t)}</a><p class="ss-m"><span>${esc(x.src || 'News')}</span><span>${rel(x.ts)}</span>${nDisc(x)}</p></div></li>`;
const nRow = x => `<li class="nl-r" data-cat="${x.cat}"><div class="nl-b"><a class="nl-t" ${nLink(x)}>${esc(x.t)}</a><p class="nl-m"><b>${NLABEL[x.cat]}</b><span>${esc(x.src || 'News')}</span><span>${shortAgo(x.ts)}</span>${nDisc(x)}</p></div>${x.img || x.firm ? `<span class="nl-th">${nPhoto(x)}</span>` : ''}</li>`;
function newsGrid() {
  const { slides, rest } = newsItems(NEWS_TAB), n = slides.length, at = Math.min(NEWS_AT[NEWS_TAB] || 0, Math.max(0, n - 1));
  if (!n && !rest.length) return '<p class="news-none">No headlines in this topic this week.</p>';
  return `${n ? `<div class="ss" role="region" aria-roledescription="carousel" aria-label="Top stories" data-at="${at}"><ol class="ss-v" tabindex="0" aria-label="${plural(n, 'story', 'stories')}. Swipe or use the arrow keys.">${slides.map((x, i) => nSlide(x, i, n)).join('')}</ol>
${n > 1 ? `<div class="ss-c"><div class="ss-segs">${slides.map((x, i) => `<button type="button" class="ss-seg" data-nseg="${i}" aria-label="Story ${i + 1}: ${esc(x.t.slice(0, 60))}"><i></i></button>`).join('')}</div>
<div class="ss-nav"><button type="button" data-act="npause" aria-pressed="${NEWS_HOLD}" aria-label="${NEWS_HOLD ? 'Play' : 'Pause'} slideshow"><i class="ic ic-${NEWS_HOLD ? 'play' : 'pause'}" aria-hidden="true"></i></button><button type="button" data-act="nprev" aria-label="Previous story"><i class="ic ic-chl" aria-hidden="true"></i></button><button type="button" data-act="nnext" aria-label="Next story"><i class="ic ic-chr" aria-hidden="true"></i></button></div></div>` : ''}</div>` : ''}
${rest.length ? `<div class="nl"><h3 class="sr">More stories</h3><ol>${rest.map(nRow).join('')}</ol></div>` : ''}`;
}
function newsStrip() {
  if (typeof NEWS === 'undefined' || !NEWS.items) return '';
  const upd = new Date(NEWS.fetched), when = `${upd.toLocaleDateString('en-SG', { day: 'numeric', month: 'short' })}, ${upd.toLocaleTimeString('en-SG', { hour: 'numeric', minute: '2-digit' })}`;
  return `<section class="news" aria-labelledby="newsH" data-key="${NEWS_TAB}"><div class="news-in">
<header class="news-h"><h2 id="newsH">Deals &amp; News</h2><div class="tabs" role="tablist" aria-label="News topic">${NEWS_CATS.map(([v, l]) => `<button type="button" role="tab" data-ntab="${v}" aria-selected="${NEWS_TAB === v}">${l}</button>`).join('')}</div><span class="news-u">Updated ${when}</span></header>
<div class="news-g">${newsGrid()}</div></div></section>`;
}
// switching topic swaps only the stories, sliding in from the side you moved towards
function newsTab(v) {
  const s = $('.news'); if (!s || v === NEWS_TAB) return;
  const ids = NEWS_CATS.map(c => c[0]), dir = ids.indexOf(v) > ids.indexOf(NEWS_TAB) ? 1 : -1, was = tabMarks();
  NEWS_TAB = v; s.dataset.key = v;
  $$('[data-ntab]', s).forEach(b => b.setAttribute('aria-selected', String(b.dataset.ntab === v)));
  const on = $('.tabs [aria-selected=true]', s), box = on.parentElement;
  if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: on.offsetLeft - 60, behavior: RM() ? 'auto' : 'smooth' });
  glideTabs(was);
  const g = $('.news-g', s); ssStop(); g.innerHTML = newsGrid(); ssMount();
  if (RM()) return;
  const o = { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }, ss = $('.ss', g);
  if (ss) ss.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], o);
  $$('.nl-r', g).forEach((r, i) => r.animate([{ opacity: 0, transform: `translateX(${dir * 20}px)` }, { opacity: 1, transform: 'none' }], { ...o, delay: 60 + i * 45 }));
}

/* slideshow: pos is a running number (1.5 = halfway from slide 1 to slide 2); a critically damped spring pulls it to its target */
const SS = { el: null, n: 0, pos: 0, to: 0, vel: 0, k: 160, raf: 0, last: 0, at: -1, hold: new Set(), drag: null, io: null };
const ssMod = (i, n) => ((i % n) + n) % n;
function ssMount() {
  const el = $('.ss'); if (!el) return ssStop();
  if (SS.el === el) return;
  ssStop();
  SS.el = el; SS.v = $('.ss-v', el); SS.s = [...SS.v.children]; SS.n = SS.s.length; SS.seg = $$('.ss-seg', el); SS.at = -1; SS.vel = 0;
  SS.pos = SS.to = +el.dataset.at || 0; SS.hold = new Set(NEWS_HOLD ? ['user'] : []);
  if (document.hidden) SS.hold.add('tab');
  if ('IntersectionObserver' in window) { SS.io = new IntersectionObserver(es => ssHold('away', !es[es.length - 1].isIntersecting), { threshold: .35 }); SS.io.observe(el); }
  ssPaint(); ssMark(); ssHold('', false);
}
function ssStop() { cancelAnimationFrame(SS.raf); SS.raf = 0; if (SS.io) SS.io.disconnect(); SS.io = null; SS.el = null; SS.drag = null; }
function ssPaint() {
  const { n, pos } = SS;
  SS.s.forEach((s, i) => {
    let d = ssMod(i - pos, n); if (d > n / 2) d -= n;
    const away = n > 1 && Math.abs(d) >= 1;
    s.style.visibility = away ? 'hidden' : '';
    if (away) return;
    s.style.transform = `translate3d(${(d * 100).toFixed(3)}%,0,0)`;
    s.style.setProperty('--px', `${(-d * 30).toFixed(3)}%`);
    s.style.setProperty('--fade', Math.max(0, 1 - Math.abs(d) * 1.7).toFixed(3));
    s.style.setProperty('--tx', `${(d * 60).toFixed(1)}px`);
  });
}
function ssMark() {
  const at = ssMod(Math.round(SS.to), SS.n); if (at === SS.at) return;
  SS.at = at; NEWS_AT[NEWS_TAB] = at; SS.el.dataset.at = at;
  SS.s.forEach((s, i) => { s.classList.toggle('on', i === at); s.toggleAttribute('inert', i !== at); });
  SS.seg.forEach((b, i) => { b.classList.toggle('on', i === at); b.classList.toggle('done', i < at); if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
function ssRun(k) {
  SS.k = k;
  if (RM()) { SS.pos = SS.to = ssMod(SS.to, SS.n); SS.vel = 0; ssPaint(); return; }
  if (SS.raf) return;
  SS.last = performance.now();
  const step = now => {
    let dt = Math.max(0, Math.min(.05, (now - SS.last) / 1000)); SS.last = now;
    const c = 2 * Math.sqrt(SS.k);
    while (dt > 0) { const h = Math.min(dt, 1 / 240); SS.vel += (-SS.k * (SS.pos - SS.to) - c * SS.vel) * h; SS.pos += SS.vel * h; dt -= h; }
    if (Math.abs(SS.pos - SS.to) < .0008 && Math.abs(SS.vel) < .01) { SS.pos = SS.to = ssMod(SS.to, SS.n); SS.vel = 0; SS.raf = 0; ssPaint(); return; }
    ssPaint(); SS.raf = requestAnimationFrame(step);
  };
  SS.raf = requestAnimationFrame(step);
}
function ssGo(by, k = 160) { if (!SS.el || SS.n < 2) return; SS.to = Math.round(SS.to) + by; ssMark(); ssRun(k); }
function ssTo(i) { const d = ssMod(i - Math.round(SS.to), SS.n); ssGo(d > SS.n / 2 ? d - SS.n : d); }
function ssHold(why, on) {
  if (why) SS.hold[on ? 'add' : 'delete'](why);
  if (!SS.el) return;
  SS.el.classList.toggle('ss-hold', SS.hold.size > 0);
  SS.v.setAttribute('aria-live', SS.hold.size ? 'polite' : 'off');
}
function ssPause() {
  NEWS_HOLD = !NEWS_HOLD; ssHold('user', NEWS_HOLD);
  const b = $('[data-act=npause]'); b.setAttribute('aria-pressed', String(NEWS_HOLD)); b.setAttribute('aria-label', `${NEWS_HOLD ? 'Play' : 'Pause'} slideshow`);
  $('.ic', b).className = `ic ic-${NEWS_HOLD ? 'play' : 'pause'}`;
}
// the active segment filling up is the timer: when it is full, move on
document.addEventListener('animationend', e => { if (FX.hidden) return; if (e.animationName === 'ss-fill' && !RM() && SS.el && SS.el.contains(e.target) && !SS.hold.size) ssGo(1, 62); });
document.addEventListener('pointerover', e => { if (FX.hidden) return; if (SS.el && e.pointerType === 'mouse') ssHold('hover', SS.el.contains(e.target)); });
document.documentElement.addEventListener('pointerleave', () => ssHold('hover', false));
document.addEventListener('focusin', e => { if (FX.hidden) return; if (SS.el) ssHold('focus', SS.el.contains(e.target) && e.target.matches(':focus-visible')); });
document.addEventListener('focusout', e => { if (FX.hidden) return; if (SS.el && SS.el.contains(e.target)) ssHold('focus', false); });
document.addEventListener('visibilitychange', () => ssHold('tab', document.hidden));
// drag with a finger or a mouse; vertical touches still scroll the page (touch-action: pan-y)
document.addEventListener('pointerdown', e => { if (FX.hidden) return;
  if (e.button !== 0 || !e.isPrimary || !SS.el || SS.n < 2 || !SS.v.contains(e.target)) return;
  SS.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: SS.pos, t: [], on: false };
});
document.addEventListener('pointermove', e => { if (FX.hidden) return;
  const d = SS.drag; if (!d || e.pointerId !== d.id) return;
  const dx = e.clientX - d.x0;
  if (!d.on) {
    if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - d.y0)) return;
    d.on = true; d.x0 = e.clientX; d.p0 = SS.pos; cancelAnimationFrame(SS.raf); SS.raf = 0; SS.vel = 0;
    SS.el.classList.add('ss-drag'); ssHold('drag', true); try { SS.v.setPointerCapture(d.id); } catch {}
  } else { SS.pos = d.p0 - dx / SS.v.clientWidth; ssPaint(); }
  d.t.push([e.timeStamp, e.clientX]); if (d.t.length > 8) d.t.shift();
});
const ssDrop = e => {
  const d = SS.drag; if (!d || e.pointerId !== d.id) return;
  SS.drag = null; if (!d.on || !SS.el) return;
  // a drag is not a click: swallow the click that follows it
  const swallow = ev => { ev.preventDefault(); ev.stopPropagation(); };
  addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() => removeEventListener('click', swallow, { capture: true }), 0);
  const a = d.t.find(p => e.timeStamp - p[0] < 110), dt = a ? (e.timeStamp - a[0]) / 1000 : 0;
  const v = dt > .01 ? -(e.clientX - a[1]) / SS.v.clientWidth / dt : 0, base = Math.round(d.p0), off = SS.pos - base;
  // a flick moves on in its direction (or takes back a drag the other way); a slow drag moves on past 30%
  const go = Math.abs(v) > .35 ? (Math.abs(off) > .02 && Math.sign(v) !== Math.sign(off) ? 0 : Math.sign(v)) : Math.abs(off) > .3 ? Math.sign(off) : 0;
  SS.to = base + go; SS.vel = Math.max(-6, Math.min(6, v));
  ssMark(); ssRun(160);
  SS.el.classList.remove('ss-drag'); ssHold('drag', false);
};
document.addEventListener('pointerup', ssDrop);
document.addEventListener('pointercancel', ssDrop);
document.addEventListener('dragstart', e => { if (FX.hidden) return; if (e.target.closest && e.target.closest('.ss')) e.preventDefault(); });
// a sideways trackpad swipe moves one story per swipe
let ssWheel = 0, ssWheelT = 0;
document.addEventListener('wheel', e => { if (FX.hidden) return;
  if (!SS.el || SS.n < 2 || !SS.v.contains(e.target) || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault(); clearTimeout(ssWheelT); ssWheelT = setTimeout(() => { ssWheel = 0; }, 160);
  if (ssWheel === Infinity) return;
  ssWheel += e.deltaX; if (Math.abs(ssWheel) > 36) { ssGo(Math.sign(ssWheel)); ssWheel = Infinity; }
}, { passive: false });
document.addEventListener('keydown', e => { if (FX.hidden) return;
  if (!SS.el || !SS.el.contains(e.target) || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault(); const inV = SS.v.contains(e.target); ssGo(e.key === 'ArrowRight' ? 1 : -1); if (inV) SS.v.focus();
});
// a publisher photo that fails to load falls back to the tile behind it
document.addEventListener('error', e => { if (FX.hidden) return; const im = e.target; if (im.tagName === 'IMG' && im.parentElement && im.parentElement.classList.contains('nc-img')) { im.remove(); } }, true);

/* ---------- motion: things glide to where they are going instead of jumping ---------- */
// tab underlines slide from the old tab to the new one
function tabMarks() {
  const m = {};
  $$('.tabs[aria-label]').forEach(t => { const s = $('[aria-selected=true],[aria-current=page]', t); if (s) m[t.getAttribute('aria-label')] = [s.offsetLeft, s.offsetWidth]; });
  return m;
}
function glideTabs(was) {
  if (RM()) return;
  $$('.tabs[aria-label]').forEach(t => {
    const o = was[t.getAttribute('aria-label')], s = $('[aria-selected=true],[aria-current=page]', t);
    if (!o || !s || !s.offsetWidth || (o[0] === s.offsetLeft && o[1] === s.offsetWidth)) return;
    try { s.animate([{ transform: `translateX(${o[0] - s.offsetLeft}px) scaleX(${o[1] / s.offsetWidth})` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.75,.2,1)', pseudoElement: '::after' }); } catch {}
  });
}
// rows that stay on screen move to their new place; rows that are new rise in
function rowMarks() { const m = new Map(); $$('.feed article[data-tid]').forEach(a => { const r = a.getBoundingClientRect(); m.set(a.dataset.tid, [r.left, r.top]); }); return m; }
function glideRows(was) {
  if (RM()) return;
  let k = 0;
  $$('.feed article[data-tid]').forEach(a => {
    const r = a.getBoundingClientRect(), o = was && was.get(a.dataset.tid), li = a.parentElement;
    if (r.top > innerHeight + 80 || r.bottom < -80) return;
    if (o) {
      const dx = o[0] - r.left, dy = Math.max(-900, Math.min(900, o[1] - r.top));
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) li.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.25,.8,.25,1)' });
    } else li.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(k++, 12) * 28, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  });
}
// one highlight follows the pointer down a list (and down the side menu) rather than each row lighting up on its own
const GLIDE = [['.fw', '.feed.list article'], ['.lnav', '.ni']];
document.addEventListener('pointerover', e => { if (FX.hidden) return;
  if (e.pointerType !== 'mouse' || !e.target.closest || innerWidth <= 900) return;
  GLIDE.forEach(([box, item]) => {
    const it = e.target.closest(item), b = it && it.closest(box);
    $$(box + '>.glide.on').forEach(g => { if (g.parentElement !== b) g.classList.remove('on'); });
    if (!b) return;
    let g = $(':scope>.glide', b); if (!g) { g = document.createElement('span'); g.className = 'glide'; g.setAttribute('aria-hidden', 'true'); b.prepend(g); }
    const br = b.getBoundingClientRect(), r = it.getBoundingClientRect(), moving = g.classList.contains('on');
    if (!moving) g.style.transition = 'opacity .15s';
    g.style.transform = `translate(${r.left - br.left + b.scrollLeft - b.clientLeft}px,${r.top - br.top + b.scrollTop - b.clientTop}px)`;
    g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    if (!moving) { void g.offsetWidth; g.style.transition = ''; }
    g.classList.add('on');
  });
});
document.documentElement.addEventListener('pointerleave', () => $$('.glide.on').forEach(g => g.classList.remove('on')));
// the banner search suggests real searches, one at a time
const HINTS = ['Search threads, firms and people', 'Try “video interview”', 'Try “Temasek”', 'Try “return offer”', 'Try “private equity”', 'Try “superday”'];
let HINT = 0;
setInterval(() => {
  const s = $('.bigq>span'); if (!s || document.hidden || RM() || scrollY > 300) return;
  HINT = (HINT + 1) % HINTS.length;
  const out = s.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-9px)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
  out.onfinish = () => {
    s.textContent = HINTS[HINT]; out.cancel();
    s.animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' });
  };
}, 3600);
// a thin bar under the forum bar shows how far through a thread you are
function readBar() {
  const b = $('#fsub'), p = ROUTE && ROUTE.v === 'thread' && $('#col'); b.classList.toggle('reading', !!p); if (!p) return;
  const r = p.getBoundingClientRect(), max = r.height - innerHeight + 150;
  b.style.setProperty('--read', max > 40 ? Math.max(0, Math.min(1, (150 - r.top) / max)).toFixed(4) : 0);
}
addEventListener('scroll', () => { if (!FX.hidden) readBar(); }, { passive: true });
// the list remembers where you were when you come back to it
history.scrollRestoration = 'manual';
const SPOTS = {}; let SPOT = 0, SPOTN = Date.now();
addEventListener('scroll', () => { if (!FX.hidden) SPOTS[SPOT] = scrollY; }, { passive: true });
function spotFor() {
  const s = history.state;
  if (s && s.spot) { SPOT = s.spot; return SPOTS[SPOT] || 0; }
  SPOT = ++SPOTN; history.replaceState({ spot: SPOT }, ''); return 0;
}
// the title you click grows into the thread's heading, and shrinks back into its row when you return
function titleEl(id) {
  const el = $('.post h1') || $(`article[data-tid="${CSS.escape(id)}"] h3 a`); if (!el) return null;
  const r = el.getBoundingClientRect(); return r.bottom > 130 && r.top < innerHeight ? el : null;
}
// a vote: the arrow hops, the number rolls up or down into place
function voteFx(el, up) {
  if (RM()) return;
  const ic = $('.ic', el), n = $('span,b', el), d = up ? 1 : -1, o = { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' };
  if (n) n.animate([{ opacity: 0, transform: `translateY(${d * 10}px)` }, { opacity: 1, transform: 'none' }], o);
  if (ic && up) ic.animate([{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.15)', offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
  if (up && el.matches('.vtop')) el.animate([{ boxShadow: '0 0 0 0 rgba(31,107,74,.32)' }, { boxShadow: '0 0 0 7px rgba(31,107,74,0)' }], { duration: 520, easing: 'ease-out' });
}

/* ---------- quick look: read a thread beside the list without leaving it ---------- */
let QL = null;
const qlList = () => $$('.feed article[data-tid]').map(a => a.dataset.tid);
const qlMark = () => $$('.feed article').forEach(a => a.classList.toggle('looking', !!QL && a.dataset.tid === QL.id));
function qlFill() {
  const { id, el } = QL, t = T(id); if (!t) return closeQL();
  const L = qlList(), i = L.indexOf(id), f = t.firms[0], rs = liveReplies(id), rp = t.report, saved = S.saved.includes(id);
  const best = rs.slice().sort((a, b) => (b.id === t.best) - (a.id === t.best) || b.score - a.score)[0];
  // an interview report still counts towards the monthly free reports, so it isn't shown here until it has been opened
  const open = t.type !== 'report' || S.user.contributed || t.by === me() || S.reportsRead.includes(id), left = Math.max(0, FREE_REPORTS - S.reportsRead.length);
  const facts = rp ? `<dl class="ql-f"><div><dt>Role</dt><dd>${esc(rp.role)}</dd></div><div><dt>Round</dt><dd>${esc(rp.round)}</dd></div><div><dt>Difficulty</dt><dd>${sq(rp.difficulty)}</dd></div></dl>` : '';
  const body = !open
    ? `<p class="ql-s">${summary(t, [])}</p>${facts}<p class="ql-lock"><i class="ic ic-lock s" aria-hidden="true"></i><span>${left ? `The questions are in the full report. Opening it uses 1 of the ${plural(left, 'free report')} you have left this month.` : 'You’ve read your free reports this month. Share one of yours to unlock every report.'}</span></p>`
    : `${facts}${t.body ? `<div class="prose">${md(t.body)}</div>` : ''}${rp ? `<ol class="qs">${rp.qs.map(([k, q]) => `<li><span>${esc(k)}</span><p>${esc(q)}</p></li>`).join('')}</ol>` : ''}${t.poll ? '<p class="ql-lock"><i class="ic ic-chart s" aria-hidden="true"></i><span>This thread has a poll. Open it to vote.</span></p>' : ''}`;
  el.innerHTML = `<header class="ql-h"><span class="ql-w">${f ? logo(f, 'sm') : lead(t, 'sm')}<span><b>${esc(f || boardName(t.b))}</b><small>${esc(TYPES[t.type].name)}</small></span></span><span class="ql-n"><button type="button" class="iconbtn" data-ql-go="-1" aria-label="Previous thread" ${i > 0 ? '' : 'disabled'}><i class="ic ic-up" aria-hidden="true"></i></button><button type="button" class="iconbtn" data-ql-go="1" aria-label="Next thread" ${i > -1 && i < L.length - 1 ? '' : 'disabled'}><i class="ic ic-down" aria-hidden="true"></i></button><button type="button" class="iconbtn" data-ql-x aria-label="Close quick look"><i class="ic ic-close" aria-hidden="true"></i></button></span></header>
<div class="ql-b"><h2>${esc(t.title)}</h2><div class="by">${avatar(t.by, t.anon, 'm')}<div><b>${who(t.by, t.anon)}</b><span class="s2"><span>${esc(cred(t.by))}</span><span>${timeTag(t.ts)}</span></span></div></div>
<div class="ql-t">${body}</div>${open && best ? `<section class="ql-r"><h3>${rs.length === 1 ? 'Reply' : 'Top Reply'}</h3><div class="by">${avatar(best.by, best.anon, 'm')}<div><b>${who(best.by, best.anon)}</b><span class="s2"><span>${timeTag(best.ts)}</span><span>${plural(best.score, 'vote')}</span></span></div></div><div class="prose">${md(best.body)}</div></section>` : ''}</div>
<footer class="ql-a">${vpillHTML(id, t.score, t.by === me())}<button type="button" class="act" data-act="save" data-id="${id}" aria-pressed="${saved}"><i class="ic ${saved ? 'ic-saved' : 'ic-save'}" aria-hidden="true"></i><span class="lbl">${saved ? 'Saved' : 'Save'}</span></button><a class="btn sm" href="#forum/t/${id}">${!open ? 'Open Report' : rs.length ? `Read ${plural(rs.length, 'Reply', 'Replies')}` : 'Open Thread'}<i class="ic ic-go s" aria-hidden="true"></i></a></footer>`;
  qlMark();
}
function quickLook(id) {
  if (!T(id)) return;
  if (QL && QL.id === id) return closeQL();
  if (QL) { QL.id = id; qlFill(); if (!RM()) $('.ql-b', QL.el).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' }); return; }
  const el = document.createElement('aside');
  el.className = 'ql'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Quick look'); FX.appendChild(el);
  QL = { id, el, back: document.activeElement }; hideHC(); qlFill();
  $('[data-ql-x]', el).focus({ preventScroll: true });
  void el.offsetWidth; el.classList.add('on');
}
function qlGo(by) {
  if (!QL) return;
  const L = qlList(), id = L[L.indexOf(QL.id) + by]; if (!id) return;
  const held = document.activeElement && document.activeElement.dataset.qlGo;
  quickLook(id);
  const a = $(`.feed article[data-tid="${id}"]`); if (a) a.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' });
  const b = held && $(`[data-ql-go="${held}"]:not(:disabled)`, QL.el) || $('[data-ql-x]', QL.el); b.focus({ preventScroll: true });
}
function closeQL(stay = true) {
  if (!QL) return;
  const { el, back } = QL; QL = null; qlMark(); el.classList.remove('on');
  if (stay && back && back.isConnected) back.focus({ preventScroll: true });
  if (RM()) el.remove(); else setTimeout(() => el.remove(), 340);
}
document.addEventListener('mousedown', e => { if (FX.hidden) return; if (QL && !QL.el.contains(e.target) && !e.target.closest('[data-ql],[data-vote],#dlg,.toast,.menu,.hc,.feed article')) closeQL(false); });

/* ---------- left nav ---------- */
function lnav(r) {
  const cur = (v, id) => (r.v === v && (id === undefined || r.id === id)) ? 'aria-current="page"' : '';
  const cnt = b => S.threads.filter(t => visible(t) && t.b === b).length;
  const since = Date.now() - 14 * DAY, act = {};
  S.threads.filter(visible).forEach(t => t.firms.forEach(f => { act[f] = (act[f] || 0) + (t.ts > since ? 3 : 1) + liveReplies(t.id).filter(x => x.ts > since).length; }));
  const myFirms = S.ffirms.slice(0, 4), top = Object.entries(act).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(f => !myFirms.includes(f)).slice(0, 8 - myFirms.length);
  const fol = S.threads.filter(t => visible(t) && (S.follows.includes(t.id) || S.fboards.includes(t.b) || t.firms.some(f => S.ffirms.includes(f)) || t.by === me())).length;
  return `<aside class="lnav" aria-label="Forum navigation">
<a class="btn" href="#forum/new"><i class="ic ic-plus" aria-hidden="true"></i>New Post</a>
<nav aria-label="You">
<a class="ni" href="#forum" ${cur('home')}><i class="ic ic-home" aria-hidden="true"></i><span class="lbl">Home</span></a>
<a class="ni" href="#forum/following" ${cur('following')}><i class="ic ic-bell" aria-hidden="true"></i><span class="lbl">Following</span></a>
<a class="ni" href="#forum/saved" ${cur('saved')}><i class="ic ic-save" aria-hidden="true"></i><span class="lbl">Saved</span></a>
<a class="ni" href="#forum/firms" ${cur('firms')}><i class="ic ic-building" aria-hidden="true"></i><span class="lbl">Firms</span></a>
${me() ? `<a class="ni" href="#forum/u/${esc(me())}" ${cur('user', me())}><i class="ic ic-user" aria-hidden="true"></i><span class="lbl">Your Profile</span></a>` : ''}
</nav>
${BOARD_GROUPS.map(([g, ids]) => `<nav class="lnboards" aria-label="${esc(g)}"><h4>${esc(g)}</h4>${ids.map(b => `<a class="ni" href="#forum/b/${b}" ${cur('board', b)}><i class="ic ic-${BICON[b]}" aria-hidden="true"></i><span class="lbl">${esc(BOARDS[b].name)}</span></a>`).join('')}</nav>`).join('')}
${myFirms.length ? `<nav class="lnfirms" aria-label="Your firms"><h4>Your Firms<a href="#forum/firms">All</a></h4>${myFirms.map(f => `<a class="ni" href="#forum/f/${slug(f)}" ${r.v === 'firm' && FIRM_BY_SLUG[r.id] === f ? 'aria-current="page"' : ''} data-hc="f:${esc(f)}">${logo(f)}<span class="lbl">${esc(f)}</span></a>`).join('')}</nav>` : ''}
</aside>`;
}

/* ---------- right rail ---------- */
function standing() {
  if (!me()) return `<section class="card"><h4>Join the Forum</h4><p>Pick a forum name to post and vote. It isn't your real name.</p><button type="button" class="btn block" data-act="handle" style="margin-top:16px">Pick a Forum Name</button></section>`;
  const pts = S.user.pts, next = PERKS.find(([n]) => pts < n), prev = [...PERKS].reverse().find(([n]) => pts >= n);
  const from = prev ? prev[0] : 0, pct = next ? Math.round((pts - from) / (next[0] - from) * 100) : 100;
  const v = badges(me());
  return `<section class="card"><a class="me-card" href="#forum/u/${esc(me())}">${avatar(me(), false, 'm')}<span><b>${esc(me())}${vfy(me())}</b><small>${esc(cred(me()))}</small></span></a>
<div class="pts"><b>${pts}</b><span>Offr Points</span></div>
<div class="bar" role="img" aria-label="${pct}% of the way to the next perk"><i style="width:${pct}%"></i></div>
<p class="perk">${next ? `${next[0] - pts} more for ${next[1]}.` : 'Every perk unlocked. Thank you.'}</p>
${v.length ? `<p class="vline"><i class="vfy" aria-hidden="true"></i>${esc(v.join(' · '))}</p>` : `<p class="vline no"><i class="ic ic-shield s" aria-hidden="true"></i>Not verified yet<button type="button" class="linkbtn" data-act="verify" style="margin-left:auto;font-size:14px">Get Verified</button></p>`}
${S.user.pendingIntern ? '<p class="perk" style="margin-top:8px">Intern check in progress.</p>' : ''}</section>`;
}
function leaders() {
  const all = [...Object.keys(USERS).filter(h => !USERS[h].team), ...(me() ? [me()] : [])].map(h => [h, ptsOf(h)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return `<section class="card"><h4>Top Contributors This Month <i class="ic ic-trophy s" aria-hidden="true" style="color:var(--faint)"></i></h4><ol class="lb">${all.map(([h, p], i) => `<li><a href="#forum/u/${esc(h)}" data-hc="u:${esc(h)}"><span class="rk">${i + 1}</span>${avatar(h)}<span><b>${esc(h)}${vfy(h)}</b><small>${esc(cred(h))}</small></span><span class="p">${p}</span></a></li>`).join('')}</ol></section>`;
}
const rules = () => `<section class="card"><h4>House Rules <a href="#forum/t/w1">Read All</a></h4><ul class="rules"><li>Post under a forum name. Only a badge shows who you are.</li><li>Paraphrase online tests and video interviews.</li><li>Don't name interviewers or staff.</li><li>No phone numbers, emails or offer letters.</li></ul></section>`;

/* ---------- views ---------- */
let ROUTE = { v: 'home' };
function viewFeed(r) {
  let head = '', hero = '', feat = '';
  if (r.v === 'home') {
    hero = `<section class="hero"><div class="wrap hero-in"><div><h1>Forum</h1><p>Finance recruiting in Singapore, from students who've sat the interviews.</p></div><button type="button" class="bigq" data-act="cmdk"><i class="ic ic-search" aria-hidden="true"></i><span>Search threads, firms and people</span><kbd>Ctrl K</kbd></button></div></section>`;
    hero += newsStrip();
  }
  if (r.v === 'board') {
    const B = BOARDS[r.id], fol = S.fboards.includes(r.id);
    head = `<header class="fhead"><div><h1>${btile(r.id)}${esc(B.name)}</h1><p>${esc(B.desc)}</p></div><div class="acts"><button type="button" class="btn ghost sm" data-act="fboard" data-b="${r.id}" aria-pressed="${fol}">${fol ? '<i class="ic ic-check s" aria-hidden="true"></i>Following' : '<i class="ic ic-plus s" aria-hidden="true"></i>Follow'}</button><a class="btn sm" href="#forum/new?board=${r.id}">New Post</a></div></header>`;
  }
  if (r.v === 'following') head = `<header class="fhead"><div><h1>Following</h1><p>Threads you follow, plus everything in the boards and firms you follow.</p></div></header>`;
  if (r.v === 'saved') head = `<header class="fhead"><div><h1>Saved</h1><p>Threads you bookmarked. Only you can see this list.</p></div></header>`;
  if (r.v === 'search') {
    const sr = searchThreads(r.id);
    const firms = firmItems(r.id).slice(0, 6);
    let list = sr.list.map(x => x.t);
    const p = S.prefs;
    if (p.types.length) list = list.filter(t => p.types.includes(t.type));
    if (p.verified) list = list.filter(t => isVerified(t.by));
    if (p.firms.length) list = list.filter(t => t.firms.some(f => p.firms.includes(f)));
    const inRep = new Set(sr.list.filter(x => x.inReply).map(x => x.t.id));
    head = `<header class="fhead"><div><h1>${list.length ? plural(list.length, 'result') : 'No results'} for “${esc(r.id)}”</h1>${firms.length ? `<p style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">${firms.map(f => `<a class="chipx" href="#forum/f/${slug(f.v)}" style="text-decoration:none">${logo(f.v, 'xs')}${esc(f.v)}</a>`).join('')}</p>` : ''}</div></header>`;
    const empty = `<div class="void"><h3>Nothing matches yet</h3><p>Try fewer words or a firm name. Or ask it: someone has probably wondered the same thing.</p><div class="ctas"><a class="btn" href="#forum/new?title=${encodeURIComponent(r.id)}">Ask the Forum</a>${nFilters() ? '<button type="button" class="btn ghost" data-act="clear">Clear Filters</button>' : ''}</div></div>`;
    const vw = S.prefs.view;
    return { cls: 'wide', left: lnav(r), main: `${head}<div class="feedbar"><div class="tabs"><button type="button" aria-selected="true">Best Match</button></div><div class="fb-r">${viewToggle()}${filtersBtn()}</div></div>${chipsRow()}${list.length ? `<div class="fw">${vw === 'list' ? '<div class="lhead" aria-hidden="true"><span>Topic</span><span>Replies</span><span>Active</span><span>Votes</span></div>' : ''}<ol class="feed ${vw}">${list.slice(0, 40).map(t => row(t, { toks: sr.toks, inReply: inRep.has(t.id) })).join('')}</ol></div>` : empty}` };
  }
  const list = sortList(scopeList(r), S.prefs.sort, r.v === 'home' || r.v === 'board');
  const emptyMsg = { saved: ['Nothing saved yet', 'Use the bookmark under any thread and it will wait for you here.'], following: ['Nothing followed yet', 'Follow a board, a firm or a thread, and new activity shows up here.'] }[r.v]
    || (nFilters() ? ['No threads match these filters', 'Remove a filter, or switch to Hot.'] : S.prefs.sort === 'unanswered' ? ['Every question has an answer', 'Nice. Check back later, or ask one of your own.'] : ['No threads here yet', 'Be the first. A good first post here gets a lot of views.']);
  const empty = `<div class="void"><h3>${emptyMsg[0]}</h3><p>${emptyMsg[1]}</p><div class="ctas">${nFilters() ? '<button type="button" class="btn ghost" data-act="clear">Clear Filters</button>' : ''}<a class="btn" href="#forum/new${r.v === 'board' ? '?board=' + r.id : ''}">Start a Thread</a></div></div>`;
  return { hero, cls: 'wide', left: lnav(r), main: `${feat}${head}${feedbar(r.v === 'home' ? 'Threads' : '')}${feed(list, JSON.stringify([r.v, r.id, S.prefs]), { board: r.v !== 'board', empty })}` };
}

function viewThread(id) {
  let t = T(id);
  if (!t && /^role-/.test(id)) t = roleThread(id.slice(5));
  if (!t || (!visible(t) && t.type !== 'role')) return { cls: 'read', main: `<div class="void"><h3>This thread isn't here</h3><p>It may have been deleted, or it's waiting for a moderator.</p><div class="ctas"><a class="btn" href="#forum">Back to the Forum</a></div></div>` };
  if (!S.views.includes(t.id)) { S.views.push(t.id); t.views++; }
  const prevSeen = S.seen[t.id];
  S.seen[t.id] = Date.now();
  const mine = t.by === me();
  let locked = false;
  if (t.type === 'report' && !mine && !S.user.contributed) {
    if (!S.reportsRead.includes(t.id)) { if (S.reportsRead.length < FREE_REPORTS) S.reportsRead.push(t.id); else locked = true; }
  }
  save();
  const reps = repliesOf(t.id), tops = reps.filter(r => !r.p), rs = S.prefs.rsort;
  const order = { top: (a, b) => (b.id === t.best) - (a.id === t.best) || b.score - a.score || a.ts - b.ts, old: (a, b) => a.ts - b.ts, new: (a, b) => b.ts - a.ts }[rs];
  const kids = p => reps.filter(r => r.p === p).sort((a, b) => a.ts - b.ts);
  const replyItem = (r, top) => {
    const k = top ? kids(r.id) : [], isBest = t.best === r.id, op = r.by === t.by && r.anon === t.anon, rmine = r.by === me();
    const visKids = k.length > 3 && !OPEN_KIDS.has(r.id) ? k.slice(0, 2) : k;
    return `<div class="rt"><div class="reply${isBest ? ' best' : ''}${r.removed ? ' removed' : ''}" id="r-${r.id}" data-rid="${r.id}">
${r.removed ? '<span class="av anon" aria-hidden="true"></span>' : avatar(r.by, r.anon)}
<div><p class="rm">${r.removed ? '<span class="x faint">Deleted</span>' : `<span class="x">${who(r.by, r.anon)}${op ? `<span class="${t.type === 'ama' ? 'host' : 'op'}">${t.type === 'ama' ? 'Host' : 'Author'}</span>` : ''}</span><span class="x">${esc(cred(r.by))}</span>`}<span class="x">${timeTag(r.ts)}</span>${isBest ? '<span class="x bestl"><i class="ic ic-check s" aria-hidden="true"></i>Best answer</span>' : ''}${S.reported[r.id] ? '<span class="x faint">Reported</span>' : ''}</p>
<div class="prose" data-body="${r.id}">${r.removed ? '<p>This reply was deleted by its author.</p>' : md(r.body)}</div>${r.edited ? `<p class="edited">Edited ${rel(r.edited)}</p>` : ''}
${r.removed ? '' : `<div class="ra">${vpillHTML(r.id, r.score, rmine, true)}
<button type="button" class="act" data-act="reply" data-rid="${top ? r.id : r.p}" data-at="${r.anon ? '' : esc(r.by)}"><i class="ic ic-reply" aria-hidden="true"></i>Reply</button>

${mine && t.type === 'question' && !rmine ? `<button type="button" class="act" data-act="best" data-rid="${r.id}" aria-pressed="${isBest}"><i class="ic ic-check" aria-hidden="true"></i>${isBest ? 'Best Answer' : 'Mark Best'}</button>` : ''}
<button type="button" class="act" data-act="rmore" data-rid="${r.id}" aria-label="More actions" aria-haspopup="menu"><i class="ic ic-more" aria-hidden="true"></i></button></div>`}
<div data-ic="${r.id}"></div></div></div>
${k.length ? `<div class="kids">${visKids.map(x => replyItem(x, false)).join('')}${visKids.length < k.length ? `<button type="button" class="showmore" data-act="kids" data-rid="${r.id}">Show ${k.length - visKids.length} more ${k.length - visKids.length === 1 ? 'reply' : 'replies'}</button>` : ''}</div>` : ''}</div>`;
  };
  const rp = t.report, pay = t.pay;
  const fl = n => `<a href="#forum/f/${slug(n)}" data-hc="f:${esc(n)}">${logo(n, 'xs')}${esc(n)}</a>`;
  const facts = rp ? `<dl class="facts"><div><dt>Firm</dt><dd>${t.firms.map(fl).join(', ')}</dd></div><div><dt>Role</dt><dd>${esc(rp.role)}</dd></div><div><dt>Round</dt><dd>${esc(rp.round)}</dd></div><div><dt>Format</dt><dd>${esc(rp.format)}</dd></div><div><dt>Difficulty</dt><dd>${sq(rp.difficulty)} ${rp.difficulty} of 5</dd></div><div><dt>Outcome</dt><dd class="${rp.outcome === 'Offer' || rp.outcome === 'Moved On' ? 'yes' : ''}">${esc(rp.outcome)}</dd></div>${rp.when ? `<div><dt>When</dt><dd>${esc(rp.when)}</dd></div>` : ''}</dl>`
    : pay ? `<dl class="facts"><div><dt>Firm</dt><dd>${t.firms.map(fl).join(', ')}</dd></div><div><dt>Role</dt><dd>${esc(pay.role)}</dd></div><div><dt>Type</dt><dd>${esc(pay.kind)}</dd></div><div><dt>Monthly Allowance</dt><dd>S$${Number(pay.amount).toLocaleString('en-SG')}</dd></div><div><dt>Hours a Week</dt><dd>${esc(pay.hours)}</dd></div><div><dt>Return Offer</dt><dd>${esc(pay.ret)}</dd></div></dl>`
    : t.type === 'role' && t.role ? roleFacts(t.role) : '';
  const qs = rp ? `<div class="qh"><h3>Questions Asked</h3><small>Paraphrased by the author</small></div><ol class="qs">${rp.qs.map(([k, q]) => `<li><span>${esc(k)}</span><p>${esc(q)}</p></li>`).join('')}</ol>` : '';
  const content = `${facts}${t.body ? `<div class="prose" data-body="${t.id}">${md(t.body)}</div>` : ''}${qs}${t.poll ? pollHTML(t) : ''}${t.edited ? `<p class="edited">Edited ${rel(t.edited)}</p>` : ''}`;
  const meter = t.type === 'report' && !mine && !S.user.contributed && !locked ? `<p class="meter"><span class="sq" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= S.reportsRead.length ? 'on' : ''}"></i>`).join('')}</span>${Math.min(S.reportsRead.length, FREE_REPORTS)} of ${FREE_REPORTS} free reports read this month<a href="#forum/new?type=report">Share one to unlock all</a></p>` : '';
  const body = locked ? `<div class="lockwrap"><div class="locked" aria-hidden="true">${content}</div>
<div class="paywall" role="region" aria-label="Locked report"><p class="k"><i class="ic ic-lock s" aria-hidden="true"></i>${FREE_REPORTS} of ${FREE_REPORTS} free reports read this month</p><h3>Share one report to unlock every report</h3>
<p>Interview reports come from members who sat the rounds. Share one of yours and every report unlocks for 30 days.</p>
<div class="pw"><div><small>Share a Report</small><b>Free</b><p>About five minutes. Paraphrased, under your forum name or anonymous.</p><a class="btn sm" href="#forum/new?type=report${t.firms[0] ? '&firm=' + encodeURIComponent(t.firms[0]) : ''}">Write a Report</a></div>
<div><small>Library Pass</small><b>S$15</b><p>Every interview pack on Offr when the Resource Library opens.</p><a class="btn ghost sm" href="${BASE}#library" target="_blank" rel="noopener">See the Library <i class="ic ic-ext s" aria-hidden="true"></i></a></div></div></div></div>` : content;
  const saved = S.saved.includes(t.id), fol = S.follows.includes(t.id), n = replyCount(t);
  const f = t.firms[0];
  const main = `<article class="post">
<div class="post-top">${f ? `<a class="f" href="#forum/f/${slug(f)}" data-hc="f:${esc(f)}">${logo(f, 'md')}<span>${esc(f)}</span></a>` : `<a class="f" href="#forum/b/${t.b}">${lead(t, 'md')}<span>${esc(boardName(t.b))}</span></a>`}
<span class="meta">${f ? `<a href="#forum/b/${t.b}" style="color:inherit;text-decoration:none">${esc(boardName(t.b))}</a>` : ''}<span>${esc(TYPES[t.type].name)}</span>${t.pinned ? '<span class="pin">Pinned</span>' : ''}${t.firms.slice(1).map(x => `<a href="#forum/f/${slug(x)}" data-hc="f:${esc(x)}" style="color:inherit;text-decoration:none;font-weight:600">${esc(x)}</a>`).join('')}</span>
<button type="button" class="iconbtn" data-act="tmore" data-id="${t.id}" aria-label="More actions" aria-haspopup="menu"><i class="ic ic-more" aria-hidden="true"></i></button></div>
<h1>${esc(t.title)}</h1>
<div class="by">${avatar(t.by, t.anon, 'm')}<div><b>${who(t.by, t.anon)}</b><span class="s2"><span>${esc(cred(t.by))}</span><span>${timeTag(t.ts)}</span><span>${plural(t.views, 'view')}</span>${t.anon && mine ? '<span>Posted anonymously</span>' : ''}</span></div></div>
${meter}${t.status === 'review' ? `<p class="held"><i class="ic ic-shield" aria-hidden="true"></i><span><b>Waiting for a moderator.</b> This post could read as a claim about a firm, so a moderator checks it before it goes live. Only you can see it until then.</span></p>` : ''}
<div class="pbody" id="tbody">${body}</div>
<div class="acts-bar">${vpillHTML(t.id, t.score, mine)}
<a class="act" href="#compose" data-act="tocompose"><i class="ic ic-reply" aria-hidden="true"></i><span class="lbl">Reply</span></a>
<button type="button" class="act" data-act="save" data-id="${t.id}" aria-pressed="${saved}"><i class="ic ${saved ? 'ic-saved' : 'ic-save'}" aria-hidden="true"></i><span class="lbl">${saved ? 'Saved' : 'Save'}</span></button>
<button type="button" class="act" data-act="follow" data-id="${t.id}" aria-pressed="${fol}"><i class="ic ic-bell" aria-hidden="true"></i><span class="lbl">${fol ? 'Following' : 'Follow'}</span></button>
<button type="button" class="act" data-act="share" data-id="${t.id}"><i class="ic ic-link" aria-hidden="true"></i><span class="lbl">Copy Link</span></button>
${!mine && S.reported[t.id] ? '<span class="act r faint" style="cursor:default">Reported</span>' : ''}</div></article>
<section class="rsec" aria-label="Replies"><div class="rhead"><h2>${n ? plural(n, 'reply', 'replies') : 'No replies yet'}</h2>${n > 1 ? `<div class="tabs" role="tablist" aria-label="Sort replies">${[['top', 'Top'], ['old', 'Oldest'], ['new', 'Newest']].map(([v, l]) => `<button type="button" role="tab" data-rsort="${v}" aria-selected="${rs === v}">${l}</button>`).join('')}</div>` : ''}</div>
${tops.length ? tops.sort(order).map(r => replyItem(r, true)).join('') : `<p class="notep">${t.type === 'role' ? 'Heard back? Share the stage and roughly when. No names, and no exact test questions.' : 'Be the first to reply.'}</p>`}
${composer(t)}</section>`;
  NEW_SINCE = prevSeen ? reps.filter(r => r.ts > prevSeen && r.by !== me()).map(r => r.id) : [];
  return { cls: 'read', main, right: threadRail(t), crumb: [[`#forum/b/${t.b}`, boardName(t.b)], [null, t.title]] };
}
let NEW_SINCE = [];
const OPEN_KIDS = new Set();
function pollHTML(t) {
  const P = t.poll, mine = S.pollVotes[t.id], closed = Date.now() > P.closes, show = mine !== undefined || closed;
  const total = P.opts.reduce((s, o) => s + o.n, 0);
  return `<div class="poll" data-poll="${t.id}"><h4>${esc(P.q)}</h4><p class="note" style="margin:0 0 6px">${plural(total, 'answer')} · ${closed ? 'Closed' : `Closes ${new Date(P.closes).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' })}`}</p>
${P.opts.map((o, i) => { const pct = total ? Math.round(o.n / total * 100) : 0; return `<button type="button" class="popt${mine === i ? ' mine' : ''}" data-act="pvote" data-id="${t.id}" data-i="${i}" ${show ? 'disabled' : ''} aria-label="${esc(o.l)}${show ? `, ${pct}%` : ''}">${show ? `<span class="fill" style="width:${pct}%" data-w="${pct}"></span>` : ''}<span>${esc(o.l)}${mine === i ? ' <i class="ic ic-check s" aria-hidden="true" style="color:var(--hi)"></i>' : ''}</span><b>${show ? pct + '%' : ''}</b></button>`; }).join('')}
<p class="note">${show ? (mine !== undefined && !closed ? `You answered. <button type="button" class="linkbtn" data-act="punvote" data-id="${t.id}">Change your answer</button>` : 'Results') : 'Pick one to see the results.'}</p></div>`;
}
function composer(t) {
  if (!me()) return `<div class="joinbox" id="compose"><div><b>Join the conversation</b><p>Pick a forum name to reply. It isn't your real name, and you can reply anonymously.</p></div><button type="button" class="btn" data-act="handle">Pick a Forum Name</button></div>`;
  const k = 'reply:' + t.id;
  return `<form class="composer" id="compose" data-form="reply" data-tid="${t.id}" novalidate>${avatar(me())}<div><h3 class="sr">Write a reply</h3>
${editorHTML(k, { ph: t.type === 'ama' && t.by !== me() ? 'Ask the host a question…' : 'Add a reply. Be specific, and paraphrase any test questions.', val: S.drafts[k] || '', short: true })}
<div class="c-foot"><span class="asl">Reply as ${dd('as-' + t.id, [['me', me()], ['anon', 'Anonymous']], 'me', { cls: 'sm', label: 'Reply as' })}</span><span class="grow"></span><span class="faint" style="font-size:13px">Ctrl + Enter</span><button type="submit" class="btn">Post Reply</button></div></div></form>`;
}
function threadRail(t) {
  const blocks = [];
  t.firms.slice(0, 2).forEach(f => {
    const roles = ROLES.filter(r => r.firm === f).length, reps = S.threads.filter(x => visible(x) && x.type === 'report' && x.firms.includes(f)).length, th = S.threads.filter(x => visible(x) && x.firms.includes(f)).length, fol = S.ffirms.includes(f);
    blocks.push(`<section class="card"><a class="fcard2" href="#forum/f/${slug(f)}">${logo(f, 'lg')}<span><b>${esc(f)}</b><small>${esc(firmGroup(f))}</small></span></a>
<div class="stats3"><div><b>${th}</b><span>${lbl(th, 'Thread')}</span></div><div><b>${reps}</b><span>${lbl(reps, 'Report')}</span></div><div><b>${roles}</b><span>${lbl(roles, 'Open Role')}</span></div></div>
<div style="display:flex;gap:8px"><a class="btn sm" href="#forum/f/${slug(f)}" style="flex:1">View Firm</a><button type="button" class="btn ghost sm" data-act="ffirm" data-f="${esc(f)}" aria-pressed="${fol}">${fol ? '<i class="ic ic-check s" aria-hidden="true"></i>Following' : '<i class="ic ic-plus s" aria-hidden="true"></i>Follow'}</button></div></section>`);
  });
  const ppl = people(t);
  blocks.push(`<section class="card"><h4>In This Thread</h4><div class="stats3" style="margin-top:0"><div><b>${t.views.toLocaleString('en-SG')}</b><span>Views</span></div><div><b>${replyCount(t)}</b><span>${lbl(replyCount(t), 'Reply', 'Replies')}</span></div><div><b>${ppl.length}</b><span>${ppl.length === 1 ? 'Person' : 'People'}</span></div></div>
<div class="ppl">${ppl.slice(0, 12).map(p => p.anon ? avatar(p.by, true) : `<a href="#forum/u/${esc(p.by)}" data-hc="u:${esc(p.by)}" aria-label="${esc(p.by)}">${avatar(p.by)}</a>`).join('')}</div>
<p style="font-size:13px;color:var(--faint);margin-top:14px">Started ${timeTag(t.ts)}. ${replyCount(t) ? `Last reply ${timeTag(lastActivity(t))}.` : 'No replies yet.'}</p></section>`);
  const rel2 = S.threads.filter(x => x.id !== t.id && visible(x) && (x.firms.some(f => t.firms.includes(f)) || x.b === t.b)).sort((a, b) => b.firms.filter(f => t.firms.includes(f)).length - a.firms.filter(f => t.firms.includes(f)).length || hot(b) - hot(a)).slice(0, 4);
  if (rel2.length) blocks.push(`<section class="card"><h4>Related</h4><ol class="tl">${rel2.map(x => `<li><a href="#forum/t/${x.id}">${lead(x)}<span><b>${esc(x.title)}</b><small>${esc(TYPES[x.type].name)} · ${plural(replyCount(x), 'reply', 'replies')}</small></span></a></li>`).join('')}</ol></section>`);
  if (!me() || !isVerified(me())) blocks.push(standing());
  return `<aside class="rail" aria-label="About this thread">${blocks.join('')}</aside>`;
}

/* role threads: one per listing on Offr's job board, made the first time someone opens it */
function postedTs(v) {
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) { const t = new Date(v.slice(0, 10) + 'T09:00:00+08:00').getTime(); if (!isNaN(t)) return Math.min(t, Date.now()); }
  if (typeof v === 'number' && isFinite(v)) return Date.now() - v * DAY;
  return Date.now();
}
function roleThread(rid) {
  const r = ROLES.find(x => String(x.id) === String(rid)); if (!r) return null;
  let t = T('role-' + r.id); if (t) return t;
  t = { id: 'role-' + r.id, b: SEC_BOARD[r.sec] || (r.type === 'Off-Cycle' || r.type === 'Part-Time' ? 'offcycle' : 'summer27'), type: 'role',
    firms: [r.firm], title: `${r.title}: Application Updates`, body: 'Use this thread to share dates and stages for this role: online tests, interviews and offers. No names, and no exact test questions.',
    by: 'offr_team', anon: false, ts: postedTs(r.posted), score: 0, views: 0, pinned: false, status: 'live', best: null, edited: 0, role: r.id };
  S.threads.push(t); save();
  return t;
}
function roleFacts(rid) {
  const r = ROLES.find(x => x.id === rid); if (!r) return '';
  return `<dl class="facts"><div><dt>Firm</dt><dd><a href="#forum/f/${slug(r.firm)}" data-hc="f:${esc(r.firm)}">${logo(r.firm, 'xs')}${esc(r.firm)}</a></dd></div><div><dt>Type</dt><dd>${esc(r.type)}</dd></div><div><dt>Location</dt><dd>${esc(r.loc)}</dd></div></dl>
<p style="display:flex;flex-wrap:wrap;gap:8px;margin:-8px 0 20px"><a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">Apply on the Firm's Site <i class="ic ic-ext s" aria-hidden="true"></i></a><a class="btn ghost sm" href="${BASE}#tracker" target="_blank" rel="noopener">Track It on Offr</a></p>`;
}

function viewFirm(sl, q) {
  const f = FIRM_BY_SLUG[sl];
  if (!f) return { cls: 'read', main: `<div class="void"><h3>We don't know that firm yet</h3><p>Search for it, or start a thread and tag it.</p><div class="ctas"><a class="btn" href="#forum/firms">See All Firms</a></div></div>` };
  const all = S.threads.filter(t => visible(t) && t.firms.includes(f));
  const reports = all.filter(t => t.type === 'report'), pays = all.filter(t => t.type === 'pay'), roles = ROLES.filter(r => r.firm === f);
  const diff = reports.length ? reports.reduce((s, t) => s + t.report.difficulty, 0) / reports.length : 0;
  const tab = q.tab || 'all', fol = S.ffirms.includes(f);
  let body = '';
  if (tab === 'all') body = feed(sortList(all, 'active', false), 'firm:' + f, { empty: `<div class="void"><h3>No one has posted about ${esc(f)} yet</h3><p>Ask about the process, or share how a round went.</p><div class="ctas"><a class="btn" href="#forum/new?firm=${encodeURIComponent(f)}">Ask About ${esc(f)}</a><a class="btn ghost" href="#forum/new?type=report&firm=${encodeURIComponent(f)}">Share an Interview Report</a></div></div>` });
  else if (tab === 'reports') {
    const ord = ['Online Assessment', 'Video Interview', 'First Round', 'Second Round', 'Assessment Centre', 'Case Study / Modelling Test', 'Superday / Final'];
    const sorted = reports.slice().sort((a, b) => ord.indexOf(a.report.round) - ord.indexOf(b.report.round) || b.ts - a.ts);
    const open = t => S.user.contributed || t.by === me() || S.reportsRead.includes(t.id) || S.reportsRead.length < FREE_REPORTS;
    body = sorted.length ? `<div class="reports">${sorted.map(t => `<a class="rep" href="#forum/t/${t.id}"><span><b>${esc(t.report.round)}</b><small>${esc(t.report.role)}${t.report.when ? ' · ' + esc(t.report.when) : ''}</small></span><span>${esc(t.report.format)}</span><span>${sq(t.report.difficulty)}</span><span class="o ${t.report.outcome === 'Offer' || t.report.outcome === 'Moved On' ? 'yes' : ''}">${esc(t.report.outcome)}</span><span class="lk">${open(t) ? 'Read <i class="ic ic-go s" aria-hidden="true"></i>' : '<i class="ic ic-lock s" aria-hidden="true"></i>Locked'}</span></a>`).join('')}</div>
<p class="notep">${S.user.contributed ? 'Every report is unlocked for you. Thank you for sharing yours.' : `${Math.max(0, FREE_REPORTS - S.reportsRead.length)} of ${FREE_REPORTS} free reads left this month. Share one report to unlock all of them.`}</p>`
      : `<div class="void"><h3>No interview reports yet</h3><p>Sat a round at ${esc(f)}? Share what it covered, paraphrased. It earns 10 points and unlocks every other report.</p><div class="ctas"><a class="btn" href="#forum/new?type=report&firm=${encodeURIComponent(f)}">Write the First Report</a></div></div>`;
  } else if (tab === 'pay') {
    const amts = pays.map(t => +t.pay.amount).filter(Boolean).sort((a, b) => a - b);
    body = pays.length >= 3 ? `<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid var(--line);background:var(--s2);margin-top:16px"><div class="kpi"><b>S$${amts[Math.floor(amts.length / 2)].toLocaleString('en-SG')}</b><span>Median monthly allowance</span></div><div class="kpi"><b>${pays.length}</b><span>Reports</span></div><div class="kpi"><b>${Math.round(pays.filter(t => t.pay.ret === 'Yes').length / pays.length * 100)}%</b><span>Return offers</span></div></div>${feed(pays, 'pay:' + f, {})}`
      : `<div class="void"><h3>Not enough pay data yet</h3><p>We show pay for ${esc(f)} once at least three people have shared, so no single answer can be traced back. ${pays.length ? `${plural(pays.length, 'person has', 'people have')} shared so far.` : ''}</p><div class="ctas"><a class="btn" href="#forum/new?type=pay&firm=${encodeURIComponent(f)}">Share Your Allowance</a></div></div>`;
  } else if (tab === 'roles') {
    body = roles.length ? `<ul class="roles">${roles.map(r => { const rt = T('role-' + r.id), n = rt ? replyCount(rt) : 0; return `<li><div><b>${esc(r.title)}</b><small>${esc(r.type)} · ${esc(r.loc)}${n ? ` · ${plural(n, 'update')}` : ''}</small></div><div class="ra2"><a class="btn ghost sm" href="#forum/t/role-${r.id}">Application Updates</a><a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">Apply <i class="ic ic-ext s" aria-hidden="true"></i></a></div></li>`; }).join('')}</ul><p class="notep">Listings come from Offr's Job Tracker. Each one has its own thread for dates and stages.</p>`
      : `<div class="void"><h3>No open roles on Offr right now</h3><p>We list a role only when its link opens the exact posting. Follow ${esc(f)} to hear when one appears.</p></div>`;
  }
  const arts = ['url(photos/g-1.jpg)', 'url(photos/g-2.jpg)', 'url(photos/g-3.jpg)', 'url(photos/g-4.jpg)'];
  const tabs = [['all', 'Discussion', all.length], ['reports', 'Interview Reports', reports.length], ['pay', 'Pay & Offers', pays.length], ['roles', 'Open Roles', roles.length]];
  const main = `<section class="cover"><div class="cover-art" style="--img:${arts[hash(f) % arts.length]}"></div>
<div class="cover-b">${logo(f, 'xl')}<div><h1>${esc(f)}</h1><p class="sub3"><span>${esc(firmGroup(f))}</span><span>${plural(all.length, 'thread')}</span>${roles.length ? `<span>${plural(roles.length, 'open role')}</span>` : ''}</p></div>
<div class="acts"><button type="button" class="btn ghost" data-act="ffirm" data-f="${esc(f)}" aria-pressed="${fol}">${fol ? '<i class="ic ic-check s" aria-hidden="true"></i>Following' : '<i class="ic ic-plus s" aria-hidden="true"></i>Follow'}</button><a class="btn" href="#forum/new?firm=${encodeURIComponent(f)}">Ask About ${esc(f)}</a></div></div>
<div class="kpis"><div class="kpi"><b>${all.length}</b><span>Threads</span></div><div class="kpi"><b>${reports.length}</b><span>Interview Reports</span></div><div class="kpi"><b>${diff ? diff.toFixed(1) : '–'}</b><span>${diff ? sq(Math.round(diff)) : ''}Average Difficulty</span></div><div class="kpi"><b>${roles.length}</b><span>Open Roles on Offr</span></div></div></section>
<div class="tabline"><nav class="tabs" aria-label="${esc(f)}">${tabs.map(([v, l, n]) => `<a href="#forum/f/${sl}${v === 'all' ? '' : '?tab=' + v}" ${tab === v ? 'aria-current="page"' : ''}>${l} <small>${n}</small></a>`).join('')}</nav></div>
${body}`;
  const peers = Object.values(FIRMS).filter(x => x.group === firmGroup(f) && x.name !== f).map(x => [x.name, S.threads.filter(t => visible(t) && t.firms.includes(x.name)).length]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6);
  const right = `<aside class="rail"><section class="card"><h4>${esc(f)} on Offr</h4><div class="links">
<a href="${BASE}#tracker" target="_blank" rel="noopener">Job Tracker <i class="ic ic-ext s" aria-hidden="true"></i></a><a href="${BASE}#reviews" target="_blank" rel="noopener">Internship Reviews <i class="ic ic-ext s" aria-hidden="true"></i></a><a href="${BASE}#library" target="_blank" rel="noopener">Interview Questions <i class="ic ic-ext s" aria-hidden="true"></i></a><a href="${BASE}#guidance" target="_blank" rel="noopener">Talk to Someone Who Interned Here <i class="ic ic-ext s" aria-hidden="true"></i></a></div></section>
${peers.length ? `<section class="card"><h4>Other ${esc(firmGroup(f))} Firms</h4><ol class="tl">${peers.map(([n, c]) => `<li><a href="#forum/f/${slug(n)}" data-hc="f:${esc(n)}">${logo(n, 'sm')}<span><b>${esc(n)}</b><small>${plural(c, 'thread')}</small></span></a></li>`).join('')}</ol></section>` : ''}
${standing()}</aside>`;
  return { cls: 'read', main, right, crumb: [['#forum/firms', 'Firms'], [null, f]] };
}

function viewFirms(q) {
  const groups = ['All', ...FIRM_GROUPS_ORDER()];
  const g = q.g && groups.includes(q.g) ? q.g : 'All', s = (q.q || '').toLowerCase();
  const list = Object.values(FIRMS).filter(f => (g === 'All' || f.group === g) && (!s || f.name.toLowerCase().includes(s)));
  const n = f => S.threads.filter(t => visible(t) && t.firms.includes(f.name)).length, roles = f => ROLES.filter(r => r.firm === f.name).length;
  const tile = f => `<a class="ft" href="#forum/f/${f.slug}">${logo(f.name)}<span><b>${esc(f.name)}</b><small>${esc(f.group)}</small>${n(f) || roles(f) ? `<span class="n">${[n(f) ? plural(n(f), 'thread') : '', roles(f) ? plural(roles(f), 'open role') : ''].filter(Boolean).join(' · ')}</span>` : ''}</span></a>`;
  const byGroup = FIRM_GROUPS_ORDER().map(gr => [gr, list.filter(f => f.group === gr)]).filter(([, l]) => l.length);
  const body = !list.length ? `<div class="void"><h3>No firms match</h3><p>Try a shorter name.</p></div>`
    : g === 'All' && !s ? byGroup.map(([gr, l]) => `<section class="grp"><h3>${esc(gr)} <small>${l.length}</small></h3><div class="fgrid">${l.sort((a, b) => n(b) - n(a) || a.name.localeCompare(b.name)).map(tile).join('')}</div></section>`).join('')
    : `<div class="fgrid">${list.sort((a, b) => n(b) - n(a) || a.name.localeCompare(b.name)).map(tile).join('')}</div>`;
  const main = `<header class="fhead"><div><h1>Firms</h1><p>Every firm in Offr's directory and on the job board. Each has its own discussion, interview reports, pay data and open roles.</p></div></header>
<div class="dirbar"><div style="min-width:220px;margin-bottom:8px">${dd('fgroup', groups.map(x => [x, x === 'All' ? 'All Groups' : x, x === 'All' ? String(Object.keys(FIRMS).length) : String(Object.values(FIRMS).filter(f => f.group === x).length)]), g, { label: 'Firm group', on: v => { location.hash = `#forum/firms${v === 'All' && !s ? '' : `?g=${encodeURIComponent(v)}${s ? '&q=' + encodeURIComponent(s) : ''}`}`; } })}</div>
<input class="inp" type="search" id="firmQ" placeholder="Search firms" value="${esc(q.q || '')}" aria-label="Search firms"></div>${body}`;
  return { cls: 'wide', left: lnav({ v: 'firms' }), main, crumb: [[null, 'Firms']] };
}
const FIRM_GROUPS_ORDER = () => [...new Set([...FIRM_LIST.map(([, g]) => g), 'On the Job Board'])];

function viewUser(h, q) {
  const self = h === me(), u = uinfo(h);
  if (!USERS[h] && !self) return { cls: 'read', main: `<div class="void"><h3>No member called ${esc(h)}</h3><p>Forum names can change. Try searching for their posts instead.</p><div class="ctas"><a class="btn" href="#forum">Back to the Forum</a></div></div>` };
  const threads = S.threads.filter(t => t.by === h && visible(t) && (self || !t.anon)).sort((a, b) => b.ts - a.ts);
  const reps = S.replies.filter(r => r.by === h && !r.removed && (self || !r.anon)).sort((a, b) => b.ts - a.ts);
  const best = S.threads.filter(t => t.best && R(t.best) && R(t.best).by === h).length;
  const tab = q.tab || 'threads';
  let body;
  if (tab === 'threads') body = feed(threads, 'u:' + h, { empty: `<div class="void"><h3>No threads yet</h3><p>${self ? 'Start one. Questions tagged with a firm get answered fastest.' : 'Nothing posted under this name yet.'}</p>${self ? '<div class="ctas"><a class="btn" href="#forum/new">Start a Thread</a></div>' : ''}</div>` });
  else if (tab === 'replies') body = reps.length ? `<ol class="feed">${reps.slice(0, 30).map(r => { const t = T(r.t); return t ? `<li><article class="row" style="grid-template-columns:44px minmax(0,1fr)">${lead(t)}<div><p class="rmeta"><span>Replied ${timeTag(r.ts)}</span><span>${esc(boardName(t.b))}</span>${r.anon ? '<span>Anonymous</span>' : ''}</p><h3><a href="#forum/t/${t.id}">${esc(t.title)}</a></h3><p class="ex">${excerpt(r.body)}</p><div class="rfoot"><span class="k"><i class="ic ic-up" aria-hidden="true"></i>${plural(r.score, 'point')}</span></div></div></article></li>` : ''; }).join('')}</ol>` : '<div class="void"><h3>No replies yet</h3></div>';
  else body = feed(S.threads.filter(t => S.saved.includes(t.id) && visible(t)), 'saved-u', { empty: '<div class="void"><h3>Nothing saved yet</h3><p>Use Save under any thread.</p></div>' });
  const tabs = [['threads', 'Threads', threads.length], ['replies', 'Replies', reps.length], ...(self ? [['saved', 'Saved', S.saved.length]] : [])];
  const joined = new Date(typeof u.joined === 'number' ? u.joined : u.joined + 'T00:00:00').toLocaleDateString('en-SG', { month: 'long', year: 'numeric' });
  const arts = ['url(photos/g-1.jpg)', 'url(photos/g-2.jpg)', 'url(photos/g-3.jpg)', 'url(photos/g-4.jpg)'];
  const main = `<section class="cover"><div class="cover-art" style="--img:${arts[hash(h) % arts.length]}"></div>
<div class="cover-b">${avatar(h, false, 'l')}<div><h1>${esc(h)}${vfy(h)}</h1><p class="sub3">${badges(h).map(b => `<span class="v">${esc(b)}</span>`).join('') || '<span>Not verified</span>'}<span>Joined ${joined}</span></p>${u.bio ? `<p class="bio">${esc(u.bio)}</p>` : ''}</div>
<div class="acts">${self ? `<button type="button" class="btn ghost" data-act="profile">Edit Profile</button>${!u.school || !u.intern ? '<button type="button" class="btn" data-act="verify">Get Verified</button>' : ''}` : ''}</div></div>
<div class="kpis"><div class="kpi"><b>${ptsOf(h)}</b><span>Offr Points</span></div><div class="kpi"><b>${threads.length}</b><span>Threads</span></div><div class="kpi"><b>${reps.length}</b><span>Replies</span></div><div class="kpi"><b>${best}</b><span>Best Answers</span></div></div></section>
<div class="tabline"><nav class="tabs">${tabs.map(([v, l, n]) => `<a href="#forum/u/${esc(h)}${v === 'threads' ? '' : '?tab=' + v}" ${tab === v ? 'aria-current="page"' : ''}>${l} <small>${n}</small></a>`).join('')}</nav></div>
${self ? '<p class="notep" style="margin-top:12px">Posts you made anonymously appear here only for you.</p>' : ''}${body}`;
  return { cls: 'read', main, right: `<aside class="rail">${self ? standing() : ''}${leaders()}${rules()}</aside>`, crumb: [[null, h]] };
}

/* ---------- new post ---------- */
let NEW = null;
const ROUNDS = ['Online Assessment', 'Video Interview', 'First Round', 'Second Round', 'Assessment Centre', 'Case Study / Modelling Test', 'Superday / Final'];
const FORMATS = ['Video Call', 'Phone', 'In Person', 'Online Test', 'Recorded Video', 'Take-Home'];
const OUTCOMES = ['Waiting', 'Moved On', 'Offer', 'Rejected', 'Withdrew'];
const QKINDS = ['Technical', 'Fit', 'Market', 'Case', 'Brainteaser'];
function freshNew(q) {
  const firm = q.firm && FIRMS[q.firm] ? q.firm : null;
  return { type: q.type && TYPES[q.type] ? q.type : null, board: q.board && BOARDS[q.board] ? q.board : null, firms: firm ? [firm] : [], title: q.title || '', body: q.body || '', anon: false,
    report: { role: '', round: null, format: null, difficulty: 0, outcome: null, when: '', qs: [['Technical', ''], ['Fit', '']] },
    pay: { role: '', kind: null, amount: '', hours: '', ret: null },
    poll: { on: false, opts: ['', ''], days: '3' }, ok1: false, ok2: false, errs: {} };
}
function guessBoard(type, firm) {
  if (type === 'pay') return 'offers';
  if (!firm) return null;
  const g = firmGroup(firm);
  return g === 'Buy-Side' ? 'pe' : ['Boutique', 'Elite Boutique', 'Bulge Bracket', 'Bulge Equivalent', 'Middle Market', 'Big 4 Corporate Finance', 'Other Banks and Advisers'].includes(g) ? 'ib' : g === 'Regional Bank' ? 'summer27' : null;
}
function viewNew(q) {
  // coming back to an unfinished post (not a fresh prefill): say so, and offer a clean start
  const restored = !!NEW && !q.title && !!(NEW.title.trim() || NEW.body.trim());
  if (!NEW) NEW = freshNew(q);
  else {
    if (q.type && TYPES[q.type]) NEW.type = q.type;
    if (q.board && BOARDS[q.board]) NEW.board = q.board;
    if (q.title) NEW.title = q.title;
    if (q.body && !NEW.body) NEW.body = q.body;
    if (q.firm && FIRMS[q.firm] && !NEW.firms.includes(q.firm)) NEW.firms = NEW.type === 'report' || NEW.type === 'pay' ? [q.firm] : [...NEW.firms, q.firm].slice(0, 3);
  }
  if (!NEW.board) NEW.board = guessBoard(NEW.type, NEW.firms[0]);
  const N = NEW, canAma = me() && (uinfo(me()).intern || uinfo(me()).coach);
  const types = ['question', 'report', 'pay', 'discussion', 'ama'];
  const main = `<div class="np-h"><h1>New Post</h1><p>Post under your forum name or anonymously. Either way, only your badge shows who you are.</p></div>
${restored ? `<p class="restored">Picked up your unfinished post: “${esc((N.title || N.body).slice(0, 60))}${(N.title || N.body).length > 60 ? '…' : ''}”<button type="button" class="linkbtn" data-act="newfresh">Start Over</button></p>` : ''}
<div class="types" role="group" aria-label="What are you posting?">${types.map(k => `<button type="button" class="type" data-ntype="${k}" aria-pressed="${N.type === k}"><span class="btile"><i class="ic ic-${TICON[k]}" aria-hidden="true"></i></span><b>${esc(TYPES[k].name)}</b><small>${esc(TYPES[k].desc)}</small>${k === 'report' ? '<em>+10 Points</em>' : k === 'ama' ? `<em>${canAma ? 'You Qualify' : 'Verified Interns'}</em>` : ''}</button>`).join('')}</div>
<div id="nform">${N.type ? newForm() : '<p class="notep">Pick what you are posting to continue.</p>'}</div>`;
  return { cls: 'read', main, right: `<aside class="np-side"><section class="pv" aria-live="polite"><h4>How It Will Look</h4><div id="pv">${previewRow()}</div></section>
<section class="card"><h4>Before You Post</h4><ul class="rules"><li>Search first. It may already have answers.</li><li>Tag the firm. Firm threads get answered fastest.</li><li>Paraphrase online tests and video interviews.</li><li>Don't name interviewers, analysts or recruiters.</li><li>No phone numbers, emails or offer letters.</li><li>Claims about a firm are checked by a moderator first.</li></ul></section></aside>`, crumb: [[null, 'New Post']] };
}
function previewRow() {
  const N = NEW || freshNew({});
  const t = { id: 'preview', b: N.board || 'summer27', type: N.type || 'question', firms: N.firms, title: N.title, body: N.body, by: me() || 'you', anon: N.anon, ts: Date.now(), score: 1, views: 0, report: N.type === 'report' ? N.report : null };
  const f = t.firms[0];
  return `<article class="row">${f ? logo(f) : lead(t)}<div class="rb"><div class="rtop"><h3><a>${N.title ? esc(N.title) : '<span class="ph">Your title appears here</span>'}</a></h3><span class="vtop" aria-hidden="true"><i class="ic ic-vote s"></i><span>1</span></span></div>
<p class="ex">${N.body ? excerpt(N.body) : '<span class="ph">The first lines of your post appear here.</span>'}</p>
<div class="rfoot">${f ? `<span class="fname">${esc(f)}</span>` : ''}<span class="k">${avatar(N.anon ? 'x' : (me() || 'you'), N.anon, 's')}${N.anon ? 'Anonymous' : esc(me() || 'you')}</span>${t.report && t.report.round ? `<span class="k">${esc(t.report.round)} ${sq(t.report.difficulty || 0)}</span>` : ''}<span>just now</span></div></div></article>`;
}
const paintPreview = debounce(() => { const p = $('#pv'); if (p) p.innerHTML = previewRow(); }, 120);
function newForm() {
  const N = NEW, E = N.errs, t = N.type;
  const err = k => E[k] ? `<span class="ferr">${esc(E[k])}</span>` : '';
  const boards = BOARD_GROUPS.flatMap(([g, ids]) => ids.filter(b => b !== 'meta').map(b => [b, BOARDS[b].name, g]));
  if (t === 'ama' && !(me() && (uinfo(me()).intern || uinfo(me()).coach))) return `<section class="sect"><header><h3>AMAs are for verified interns</h3><p>Readers trust an AMA because the host has done the internship. Verify an internship with your offer letter or LinkedIn and you can host one. We delete the evidence once it's checked.</p></header><div><button type="button" class="btn" data-act="verify">Verify an Internship</button></div></section>`;
  const firmField = `<div class="field ${E.firms ? 'bad' : ''}"><label for="nFirm">${t === 'report' || t === 'pay' ? 'Firm' : 'Firms'} ${t === 'report' || t === 'pay' ? '' : '<span class="cnt">optional, up to 3</span>'}</label>
<input id="nFirm" class="inp" type="text" placeholder="Start typing a firm, e.g. DBS" autocomplete="off" data-firmpick="new" ${(t === 'report' || t === 'pay') && N.firms.length ? 'disabled' : N.firms.length >= 3 ? 'disabled' : ''}>
<div class="picked">${N.firms.map(f => `<button type="button" class="chipx" data-unfirmn="${esc(f)}" aria-label="Remove ${esc(f)}">${logo(f, 'xs')}${esc(f)}<i class="ic ic-close" aria-hidden="true"></i></button>`).join('')}</div>${err('firms')}</div>`;
  const report = t === 'report' ? `<section class="sect"><header><h3>The Round</h3><p>One report per round. Paraphrase every question in your own words.</p></header>
<div class="two"><div class="field ${E.role ? 'bad' : ''}"><label for="nRole">Role</label><input id="nRole" data-nf="report.role" value="${esc(N.report.role)}" placeholder="e.g. Summer Analyst, M&A">${err('role')}</div>
<div class="field"><label for="nWhen">When</label><input id="nWhen" data-nf="report.when" value="${esc(N.report.when)}" placeholder="e.g. Nov 2026"></div></div>
<div class="three"><div class="field ${E.round ? 'bad' : ''}"><span class="flabel">Round</span>${dd('n-round', ROUNDS.map(x => [x, x]), N.report.round, { ph: 'Pick a round', on: v => { N.report.round = v; N.errs.round = ''; paintLint(); paintPreview(); } })}${err('round')}</div>
<div class="field ${E.format ? 'bad' : ''}"><span class="flabel">Format</span>${dd('n-format', FORMATS.map(x => [x, x]), N.report.format, { ph: 'Pick a format', on: v => { N.report.format = v; N.errs.format = ''; } })}${err('format')}</div>
<div class="field ${E.outcome ? 'bad' : ''}"><span class="flabel">Outcome</span>${dd('n-outcome', OUTCOMES.map(x => [x, x]), N.report.outcome, { ph: 'Pick one', on: v => { N.report.outcome = v; N.errs.outcome = ''; } })}${err('outcome')}</div></div>
<fieldset class="field ${E.difficulty ? 'bad' : ''}"><legend class="flabel" style="margin-bottom:6px">Difficulty</legend><div class="rate">${[1, 2, 3, 4, 5].map(i => `<label><input type="radio" name="ndiff" value="${i}" ${N.report.difficulty === i ? 'checked' : ''} data-diff><span>${i}</span></label>`).join('')}<small>1 easy · 5 very hard</small></div>${err('difficulty')}</fieldset>
<div class="field ${E.qs ? 'bad' : ''}"><span class="flabel">Questions Asked, Paraphrased</span><div class="qrows">${N.report.qs.map(([k, q], i) => `<div class="qrow">${dd('n-qk-' + i, QKINDS.map(x => [x, x]), k, { on: v => { N.report.qs[i][0] = v; } })}<input class="inp" data-q="${i}" value="${esc(q)}" placeholder="In your own words, e.g. How would you value a company with negative earnings?" aria-label="Question ${i + 1}">${N.report.qs.length > 1 ? `<button type="button" class="iconbtn bd" data-act="qdel" data-i="${i}" aria-label="Remove question ${i + 1}"><i class="ic ic-close" aria-hidden="true"></i></button>` : '<span></span>'}</div>`).join('')}</div>
${N.report.qs.length < 12 ? '<div><button type="button" class="linkbtn" data-act="qadd" style="font-size:14px;display:inline-flex;align-items:center;gap:6px"><i class="ic ic-plus s" aria-hidden="true"></i>Add a question</button></div>' : ''}${err('qs')}</div></section>` : '';
  const pay = t === 'pay' ? `<section class="sect"><header><h3>The Offer</h3><p>Shown on the firm's page only once three people have shared, so no single answer can be traced back.</p></header>
<div class="two"><div class="field ${E.prole ? 'bad' : ''}"><label for="pRole">Role</label><input id="pRole" data-nf="pay.role" value="${esc(N.pay.role)}" placeholder="e.g. Summer Analyst">${err('prole')}</div>
<div class="field ${E.kind ? 'bad' : ''}"><span class="flabel">Type</span>${dd('p-kind', ['Summer', 'Off-Cycle', 'Part-Time', 'Graduate'].map(x => [x, x]), N.pay.kind, { ph: 'Pick one', on: v => { N.pay.kind = v; N.errs.kind = ''; } })}${err('kind')}</div></div>
<div class="three"><div class="field ${E.amount ? 'bad' : ''}"><label for="pAmt">Monthly Allowance (S$)</label><input id="pAmt" type="number" min="0" step="50" inputmode="numeric" data-nf="pay.amount" value="${esc(N.pay.amount)}" placeholder="e.g. 1800">${err('amount')}</div>
<div class="field ${E.hours ? 'bad' : ''}"><label for="pHrs">Hours a Week</label><input id="pHrs" type="number" min="1" max="120" inputmode="numeric" data-nf="pay.hours" value="${esc(N.pay.hours)}" placeholder="e.g. 55">${err('hours')}</div>
<div class="field ${E.ret ? 'bad' : ''}"><span class="flabel">Return Offer</span>${dd('p-ret', ['Yes', 'No', 'Not Yet', 'Not Offered for This Role'].map(x => [x, x]), N.pay.ret, { ph: 'Pick one', on: v => { N.pay.ret = v; N.errs.ret = ''; } })}${err('ret')}</div></div></section>` : '';
  const poll = t === 'discussion' ? `<section class="sect"><label class="check" style="font-weight:600"><input type="checkbox" data-pollon ${N.poll.on ? 'checked' : ''}><span>Add a poll</span></label>
${N.poll.on ? `<div class="qrows">${N.poll.opts.map((o, i) => `<div class="qrow" style="grid-template-columns:minmax(0,1fr) 40px"><input class="inp" data-popt="${i}" value="${esc(o)}" placeholder="Option ${i + 1}" aria-label="Poll option ${i + 1}">${N.poll.opts.length > 2 ? `<button type="button" class="iconbtn bd" data-act="popdel" data-i="${i}" aria-label="Remove option ${i + 1}"><i class="ic ic-close" aria-hidden="true"></i></button>` : '<span></span>'}</div>`).join('')}</div>
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px">${N.poll.opts.length < 6 ? '<button type="button" class="linkbtn" data-act="popadd" style="font-size:14px;display:inline-flex;align-items:center;gap:6px"><i class="ic ic-plus s" aria-hidden="true"></i>Add an option</button>' : ''}<span class="asl">Closes in ${dd('p-days', [['1', '1 day'], ['3', '3 days'], ['7', '7 days'], ['14', '14 days']], N.poll.days, { cls: 'sm', on: v => { N.poll.days = v; } })}</span></div>${err('poll')}` : ''}</section>` : '';
  const assessment = t === 'report' && ['Online Assessment', 'Video Interview'].includes(N.report.round);
  return `<form class="nform" data-form="new" novalidate>
<div class="two"><div class="field ${E.board ? 'bad' : ''}"><span class="flabel">Board</span>${dd('n-board', boards, N.board, { ph: 'Pick a board', on: v => { N.board = v; N.errs.board = ''; paintPreview(); } })}${err('board')}</div>${firmField}</div>
<div class="field ${E.title ? 'bad' : ''}"><div class="lbl-row"><label for="nTitle" class="flabel">Title</label><span class="cnt" data-tc>${N.title.length}/120</span></div><input id="nTitle" maxlength="120" data-nf="title" value="${esc(N.title)}" placeholder="${t === 'report' ? 'e.g. Lazard Singapore Summer Analyst: First Round, Video Call' : t === 'pay' ? 'e.g. Boutique M&A Summer: Allowance and Hours' : t === 'ama' ? 'e.g. AMA: I did a summer in ECM at a local bank' : 'e.g. How many rounds is the DBS summer process?'}">${err('title')}<div data-similar></div></div>
${report}${pay}
<div class="field ${E.body ? 'bad' : ''}"><span class="flabel">${t === 'report' ? 'How It Went' : t === 'pay' ? 'Anything Else Worth Knowing' : t === 'ama' ? 'Introduce Yourself' : 'Details'} ${t === 'report' || t === 'pay' ? '<span class="cnt">optional</span>' : ''}</span>${editorHTML('new', { ph: t === 'report' ? 'Who interviewed you (role, not name), how long it took, what surprised you, how long until you heard back.' : t === 'ama' ? 'What you did, where (the tier is enough), and what you are happy to answer.' : 'Add the context people need: your year, your school, where you are in the process.', val: N.body, lintCtx: { assessment } })}${err('body')}</div>
${poll}
${t === 'report' ? `<div class="confirm"><label class="check"><input type="checkbox" data-ok="1" ${N.ok1 ? 'checked' : ''}><span>I've paraphrased any online test or video interview questions</span></label><label class="check"><input type="checkbox" data-ok="2" ${N.ok2 ? 'checked' : ''}><span>I haven't named any interviewer or member of staff</span></label>${err('ok')}</div>` : ''}
<div class="nsub"><span class="asl">Post as ${dd('n-as', [['me', me() || 'Your Forum Name'], ['anon', 'Anonymous']], N.anon ? 'anon' : 'me', { cls: 'sm', on: v => { N.anon = v === 'anon'; paintPreview(); } })}</span><span class="grow"></span><span class="faint" style="font-size:13px">Ctrl + Enter</span><button type="submit" class="btn">Post ${esc(TYPES[t].name)}</button></div>
</form>`;
}
function paintNew() { const box = $('#nform'); if (!box || !NEW) return; const y = scrollY; box.innerHTML = NEW.type ? newForm() : ''; scrollTo(0, y); paintLint(); paintPreview(); }
function similar(title) {
  const box = $('[data-similar]'); if (!box) return;
  const toks = title.toLowerCase().split(/\W+/).filter(w => w.length > 3 && !['what', 'does', 'with', 'from', 'your', 'this', 'that', 'have', 'anyone', 'about', 'which', 'should', 'there', 'their', 'into', 'many'].includes(w));
  if (toks.length < 2) { box.innerHTML = ''; return; }
  const hits = S.threads.filter(visible).map(t => ({ t, n: toks.filter(w => (t.title + ' ' + t.firms.join(' ')).toLowerCase().includes(w)).length })).filter(x => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, 3);
  box.innerHTML = hits.length ? `<div class="similar"><p>Already asked? ${plural(hits.length, 'similar thread')}</p>${hits.map(({ t }) => `<a href="#forum/t/${t.id}">${esc(t.title)}<small>${plural(replyCount(t), 'reply', 'replies')}</small></a>`).join('')}</div>` : '';
}
function validateNew() {
  const N = NEW, E = {}, t = N.type;
  if (!N.board) E.board = 'Pick a board.';
  if ((t === 'report' || t === 'pay') && !N.firms.length) E.firms = 'Tag the firm this is about.';
  if (N.title.trim().length < 12) E.title = 'Make the title a little longer: at least 12 characters.';
  if (['question', 'discussion', 'ama'].includes(t) && N.body.trim().length < 30) E.body = 'Add a bit more detail: at least 30 characters.';
  if (t === 'report') {
    if (!N.report.role.trim()) E.role = 'Which role was it?';
    if (!N.report.round) E.round = 'Pick the round.';
    if (!N.report.format) E.format = 'Pick the format.';
    if (!N.report.outcome) E.outcome = 'Pick the outcome, or Waiting.';
    if (!N.report.difficulty) E.difficulty = 'Rate the difficulty.';
    if (!N.report.qs.some(([, q]) => q.trim().length >= 10)) E.qs = 'Add at least one question, in your own words.';
    if (!N.ok1 || !N.ok2) E.ok = 'Tick both boxes to post.';
  }
  if (t === 'pay') {
    if (!N.pay.role.trim()) E.prole = 'Which role was it?';
    if (!N.pay.kind) E.kind = 'Pick the type.';
    if (!(+N.pay.amount > 0)) E.amount = 'Enter the monthly amount.';
    if (!(+N.pay.hours > 0 && +N.pay.hours <= 120)) E.hours = 'Enter a typical week, 1 to 120.';
    if (!N.pay.ret) E.ret = 'Pick one.';
  }
  if (t === 'discussion' && N.poll.on && N.poll.opts.filter(o => o.trim()).length < 2) E.poll = 'A poll needs at least two options.';
  if (lint([N.title, N.body, ...N.report.qs.map(q => q[1])].join('\n')).some(([k]) => k === 'stop')) E.body = E.body || 'Remove the personal details flagged under the editor.';
  N.errs = E;
  return !Object.keys(E).length;
}
function submitNew() {
  if (!needHandle(submitNew)) return;
  if (!validateNew()) { paintNew(); const f = $('.field.bad, .confirm .ferr'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('A few things to fix before this can go live'); return; }
  const N = NEW, t = N.type, text = [N.title, N.body, ...N.report.qs.map(q => q[1])].join('\n');
  const review = lint(text, { firmy: N.firms.length > 0 || Object.keys(FIRMS).some(f => f.length > 3 && text.includes(f)) }).some(([, m]) => m.startsWith('This could read'));
  const th = { id: uid('u'), b: N.board, type: t, firms: N.firms.slice(), title: N.title.trim(), body: N.body.trim(), by: me(), anon: N.anon, ts: Date.now(), score: 1, views: 0, pinned: false,
    status: review ? 'review' : 'live', best: null, edited: 0,
    report: t === 'report' ? { ...N.report, qs: N.report.qs.filter(([, q]) => q.trim()).map(([k, q]) => [k, q.trim()]) } : null,
    pay: t === 'pay' ? { ...N.pay } : null,
    poll: t === 'discussion' && N.poll.on ? { q: N.title.trim(), opts: N.poll.opts.filter(o => o.trim()).map(l => ({ l: l.trim(), n: 0 })), closes: Date.now() + +N.poll.days * DAY } : null };
  S.votes[th.id] = 1; S.threads.push(th); S.follows.push(th.id);
  S.user.pts += t === 'report' ? 10 : 2;
  if (t === 'report') S.user.contributed++;
  delete S.drafts.new;
  if (review) queue('approve', 14000, { tid: th.id }); else queue('reply', 9000, { tid: th.id });
  save(); NEW = null;
  location.hash = `#forum/t/${th.id}`;
  toast(review ? 'Sent to a moderator. You can see it, and it goes live once approved.' : t === 'report' ? 'Report posted. +10 points, and every report is now unlocked.' : `Posted to ${boardName(th.b)}`);
}

/* ---------- editor ---------- */
const EDCTX = {};
function editorHTML(key, { ph = '', val = '', lintCtx, short } = {}) {
  EDCTX[key] = lintCtx || {};
  return `<div class="editor${short ? ' short' : ''}" data-editor="${esc(key)}"><div class="etop"><div class="tabs" role="tablist" aria-label="Editor"><button type="button" role="tab" data-etab="w" aria-selected="true">Write</button><button type="button" role="tab" data-etab="p" aria-selected="false">Preview</button></div>
<div class="tools" role="toolbar" aria-label="Formatting"><button type="button" data-fmt="b" title="Bold (Ctrl + B)" aria-label="Bold">B</button><button type="button" data-fmt="i" title="Italic (Ctrl + I)" aria-label="Italic"><span class="it">I</span></button><button type="button" data-fmt="ul" title="Bulleted list" aria-label="Bulleted list"><i class="ic ic-filter s" aria-hidden="true"></i></button><button type="button" data-fmt="ol" title="Numbered list" aria-label="Numbered list">1.</button><button type="button" data-fmt="q" title="Quote" aria-label="Quote">“</button><button type="button" data-fmt="a" title="Link" aria-label="Link"><i class="ic ic-link s" aria-hidden="true"></i></button></div></div>
<textarea data-ed="${esc(key)}" placeholder="${esc(ph)}" aria-label="${esc(ph || 'Write')}">${esc(val)}</textarea><div class="preview prose" hidden></div>
<div class="efoot"><span>**bold** · *italic* · &gt; quote · - list · @name</span><span class="grow"></span><span data-cc>${val.length.toLocaleString('en-SG')} characters</span></div></div><div class="lint" data-lint="${esc(key)}" aria-live="polite">${lintHTML(lint(val, lintCtx || {}))}</div>`;
}
function paintLint() {
  $$('[data-ed]').forEach(ta => {
    const k = ta.dataset.ed, box = $(`[data-lint="${CSS.escape(k)}"]`);
    let ctx = EDCTX[k] || {};
    if (k === 'new' && NEW) ctx = { assessment: NEW.type === 'report' && ['Online Assessment', 'Video Interview'].includes(NEW.report.round), firmy: NEW.firms.length > 0 };
    const extra = k === 'new' && NEW ? [NEW.title, ...NEW.report.qs.map(q => q[1])].join('\n') : '';
    if (box) box.innerHTML = lintHTML(lint(ta.value + '\n' + extra, ctx));
  });
}
function fmt(ta, kind) {
  const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value, sel = v.slice(s, e);
  let ins, cs, ce;
  if (kind === 'b' || kind === 'i') { const m = kind === 'b' ? '**' : '*', w = sel || (kind === 'b' ? 'bold text' : 'italic text'); ins = m + w + m; cs = s + m.length; ce = cs + w.length; }
  else if (kind === 'a') { const t = sel || 'link text'; ins = `[${t}](https://)`; cs = s + t.length + 3; ce = cs + 8; }
  else { const pre = kind === 'ul' ? '- ' : kind === 'q' ? '> ' : null; ins = (sel || (kind === 'q' ? 'quoted text' : 'item')).split('\n').map((l, i) => (pre || `${i + 1}. `) + l).join('\n'); if (!(s === 0 || v[s - 1] === '\n')) ins = '\n' + ins; cs = s + ins.length; ce = cs; }
  ta.setRangeText(ins, s, e, 'end'); ta.setSelectionRange(cs, ce); ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }));
}

/* ---------- command palette (Ctrl K) ---------- */
let CK = null;
function openCmdk(q = '') {
  closeAll();
  if (CK) return;
  const w = document.createElement('div');
  w.className = 'cmdk';
  w.innerHTML = `<div class="cmdk-in" role="dialog" aria-modal="true" aria-label="Search the forum"><label class="cmdk-q"><i class="ic ic-search" aria-hidden="true"></i><span class="sr">Search</span><input id="ckq" placeholder="Search threads, firms, people and boards" autocomplete="off" spellcheck="false" value="${esc(q)}" role="combobox" aria-expanded="true" aria-controls="ckr"><kbd>Esc</kbd></label><ul class="cmdk-r" id="ckr" role="listbox"></ul>
<div class="cmdk-f"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div>`;
  FX.appendChild(w);
  CK = { w, items: [], act: 0, prev: document.activeElement };
  w.addEventListener('mousedown', e => { if (e.target === w) closeCmdk(); });
  w.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) ckGo(+li.dataset.i); });
  w.addEventListener('mousemove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== CK.act) ckAct(+li.dataset.i); });
  const inp = $('#ckq', w);
  inp.addEventListener('input', () => ckFill(inp.value));
  ckFill(q); inp.focus(); inp.setSelectionRange(q.length, q.length);
}
function closeCmdk() { if (!CK) return; CK.w.remove(); const p = CK.prev; CK = null; if (p && p.focus && document.contains(p)) p.focus(); }
function ckFill(q) {
  const s = q.trim(), items = [];
  const add = (h, list) => { if (list.length) { items.push({ h }); items.push(...list); } };
  if (!s) {
    add('Jump To', [
      { t: 'Start a new post', sub: 'Question, interview report, pay, discussion or AMA', go: '#forum/new', html: `<span class="btile"><i class="ic ic-plus" aria-hidden="true"></i></span>` },
      { t: 'Browse all firms', sub: `${Object.keys(FIRMS).length} firms with discussion, reports and roles`, go: '#forum/firms', html: `<span class="btile"><i class="ic ic-building" aria-hidden="true"></i></span>` },
      { t: me() ? 'Your profile' : 'Pick a forum name', sub: me() ? `${S.user.pts} Offr Points` : 'Post, vote and earn points', go: me() ? `#forum/u/${me()}` : () => needHandle(() => render(false)), html: `<span class="btile"><i class="ic ic-user" aria-hidden="true"></i></span>` },
      { t: 'Keyboard shortcuts', sub: 'Press ? any time', go: () => keysDlg(), html: `<span class="btile"><i class="ic ic-key" aria-hidden="true"></i></span>` }
    ]);
    add('Boards', BOARD_GROUPS.flatMap(([, ids]) => ids).slice(0, 8).map(b => ({ t: BOARDS[b].name, sub: BOARDS[b].desc, go: `#forum/b/${b}`, html: btile(b) })));
  } else {
    const { toks, list } = searchThreads(s);
    add('Firms', firmItems(s).slice(0, 4).map(f => ({ t: hl(f.v, [s]), raw: true, sub: f.s, go: `#forum/f/${slug(f.v)}`, html: logo(f.v, 'sm') })));
    add('Threads', list.slice(0, 6).map(({ t }) => ({ t: hl(t.title, toks), raw: true, sub: `${t.firms[0] ? t.firms[0] + ' · ' : ''}${boardName(t.b)} · ${plural(replyCount(t), 'reply', 'replies')}`, go: `#forum/t/${t.id}`, html: lead(t, 'sm') })));
    const sl = s.toLowerCase();
    add('Boards', Object.entries(BOARDS).filter(([, B]) => B.name.toLowerCase().includes(sl)).slice(0, 3).map(([b, B]) => ({ t: hl(B.name, [s]), raw: true, sub: B.desc, go: `#forum/b/${b}`, html: btile(b) })));
    add('People', [...Object.keys(USERS), ...(me() ? [me()] : [])].filter(h => h.includes(sl)).slice(0, 3).map(h => ({ t: hl(h, [s]), raw: true, sub: cred(h), go: `#forum/u/${h}`, html: avatar(h) })));
    items.push({ h: 'Everything' });
    items.push({ t: `Search all threads for “${esc(s)}”`, raw: true, sub: list.length ? plural(list.length, 'match', 'matches') : 'No direct matches yet', go: `#forum/search/${encodeURIComponent(s)}`, html: `<span class="btile"><i class="ic ic-search" aria-hidden="true"></i></span>` });
  }
  CK.items = items;
  const firstI = items.findIndex(it => !it.h);
  CK.act = firstI;
  $('#ckr', CK.w).innerHTML = items.length ? items.map((it, i) => it.h ? `<li class="mh" role="presentation">${esc(it.h)}</li>` : `<li data-i="${i}" role="option" class="${i === firstI ? 'act' : ''}" aria-selected="${i === firstI}">${it.html || ''}<span class="t">${it.raw ? it.t : esc(it.t)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span><i class="ic ic-go go" aria-hidden="true"></i></li>`).join('') : '<li class="none">Nothing found.</li>';
}
function ckAct(i) { if (!CK) return; CK.act = i; $$('li[data-i]', CK.w).forEach(li => { const on = +li.dataset.i === i; li.classList.toggle('act', on); li.setAttribute('aria-selected', String(on)); if (on) li.scrollIntoView({ block: 'nearest' }); }); }
function ckMove(d) { if (!CK) return; const idx = CK.items.map((it, i) => it.h ? -1 : i).filter(i => i >= 0); if (!idx.length) return; let p = idx.indexOf(CK.act); p = (p + d + idx.length) % idx.length; ckAct(idx[p]); }
function ckGo(i) { const it = CK && CK.items[i]; if (!it || it.h) return; closeCmdk(); if (typeof it.go === 'function') it.go(); else location.hash = it.go; }

/* ---------- dialogs ---------- */
function openDlg(html, { wide = false, onOpen } = {}) {
  closeAll();
  const d = $('#dlg');
  d.className = 'dlg' + (wide ? ' wide' : '');
  d.innerHTML = `<div class="dlg-in"><button type="button" class="iconbtn dlg-x" data-close aria-label="Close"><i class="ic ic-close" aria-hidden="true"></i></button>${html}</div>`;
  const h = $('h2', d); if (h) h.id = 'dlgT';
  if (!d.open) d.showModal();
  if (onOpen) onOpen(d);
  return d;
}
const closeDlg = () => { const d = $('#dlg'); if (d.open) d.close(); };
let AFTER_HANDLE = null;
function needHandle(then) { if (me()) return true; AFTER_HANDLE = then; handleDlg(); return false; }
function handleDlg() {
  const sug = 'student_' + String(1000 + Math.floor(Math.random() * 9000));
  openDlg(`<p class="k">One step first</p><h2>Pick a forum name</h2><p class="lede">This is the name people see on your posts. It isn't linked to your name on Offr, and you can still post anonymously whenever you like.</p>
<form data-form="handle" novalidate><div class="field"><label for="hIn">Forum name</label><input id="hIn" value="${sug}" maxlength="20" autocomplete="off" spellcheck="false" autocapitalize="off"><span class="hint">3 to 20 characters: lowercase letters, numbers and underscores. Avoid your real name.</span><span class="ferr" data-herr></span></div>
<div class="row-acts"><button type="submit" class="btn">Continue</button><button type="button" class="linkbtn" data-close>Not now</button></div></form>`, { onOpen: d => { const i = $('#hIn', d); i.focus(); i.select(); } });
}
function handleErr(h, current) {
  if (!/^[a-z0-9_]{3,20}$/.test(h)) return 'Use 3 to 20 lowercase letters, numbers or underscores.';
  if ((USERS[h] || h === 'anonymous' || h === 'offr' || /admin|offr_?team|moderator/.test(h)) && h !== current) return 'That name is taken. Try another.';
  return '';
}
function verifyDlg(step = 'pick', data = {}) {
  const u = S.user;
  if (step === 'pick') openDlg(`<p class="k"><i class="ic ic-shield s" aria-hidden="true"></i>Verification</p><h2>Get verified</h2><p class="lede">Verified posts carry more weight and unlock AMAs. Others see only a badge. Your email or evidence is kept apart from your forum name.</p>
<div class="vopts">
<button type="button" class="vopt" data-vstep="school" ${u.school ? 'disabled' : ''}><span class="btile"><i class="ic ic-cap" aria-hidden="true"></i></span><b>I'm a student</b><small>School email, e.g. @u.nus.edu, @smu.edu.sg or @e.ntu.edu.sg. Shows as "Verified · NUS".</small><em>${u.school ? `Done: ${esc(u.school)}` : '1 minute'}</em></button>
<button type="button" class="vopt" data-vstep="intern" ${u.intern || u.pendingIntern ? 'disabled' : ''}><span class="btile"><i class="ic ic-brief" aria-hidden="true"></i></span><b>I've done an internship</b><small>Offer letter or LinkedIn, checked by a person and then deleted. Shows the firm's tier, never the firm.</small><em>${u.intern ? `Done: ${esc(u.intern)}` : u.pendingIntern ? 'In review' : '2 days'}</em></button>
<button type="button" class="vopt" data-vstep="pro" ${u.pro ? 'disabled' : ''}><span class="btile"><i class="ic ic-building" aria-hidden="true"></i></span><b>I work in finance</b><small>Work email at your firm. Shows as "Verified Professional".</small><em>${u.pro ? 'Done' : '1 minute'}</em></button></div>`);
  if (step === 'school' || step === 'pro') openDlg(`<button type="button" class="linkbtn" data-vstep="pick" style="display:inline-flex;align-items:center;gap:6px;font-size:14px;margin-bottom:10px"><i class="ic ic-back s" aria-hidden="true"></i>All options</button><h2>${step === 'school' ? 'Your school email' : 'Your work email'}</h2><p class="lede">We send a six-digit code. The email is never shown and never linked to your posts.</p>
<form data-form="vemail" data-kind="${step}" novalidate><div class="field"><label for="vEm">${step === 'school' ? 'School email' : 'Work email'}</label><input id="vEm" type="email" autocomplete="email" placeholder="${step === 'school' ? 'name@u.nus.edu' : 'name@yourfirm.com'}" value="${esc(data.email || '')}"><span class="ferr" data-verr></span></div>
<div class="row-acts"><button type="submit" class="btn">Send Code</button></div></form>`, { onOpen: d => $('#vEm', d).focus() });
  if (step === 'code') openDlg(`<button type="button" class="linkbtn" data-vstep="${data.kind}" style="display:inline-flex;align-items:center;gap:6px;font-size:14px;margin-bottom:10px"><i class="ic ic-back s" aria-hidden="true"></i>Change email</button><h2>Enter the code</h2><p class="lede">Sent to <b>${esc(data.email)}</b>. It works for 10 minutes.</p>
<form data-form="vcode" data-kind="${data.kind}" data-school="${esc(data.school || '')}" novalidate><div class="otp" role="group" aria-label="Six-digit code">${[0, 1, 2, 3, 4, 5].map(i => `<input inputmode="numeric" maxlength="1" pattern="[0-9]" aria-label="Digit ${i + 1}" data-otp="${i}" autocomplete="${i ? 'off' : 'one-time-code'}">`).join('')}</div>
<p class="hint">Prototype: no email is sent. Any six digits work.</p><span class="ferr" data-verr></span>
<div class="row-acts"><button type="submit" class="btn" disabled>Verify</button><button type="button" class="linkbtn" data-act="resend" disabled>Resend in <span data-cd>30</span>s</button></div></form>`, { onOpen: d => { $('[data-otp="0"]', d).focus(); let n = 30; const tm = setInterval(() => { const c = $('[data-cd]', d); if (!c || !d.open) return clearInterval(tm); n--; if (n <= 0) { clearInterval(tm); const b = $('[data-act=resend]', d); b.disabled = false; b.textContent = 'Resend code'; } else c.textContent = n; }, 1000); } });
  if (step === 'intern') openDlg(`<button type="button" class="linkbtn" data-vstep="pick" style="display:inline-flex;align-items:center;gap:6px;font-size:14px;margin-bottom:10px"><i class="ic ic-back s" aria-hidden="true"></i>All options</button><h2>Verify an internship</h2><p class="lede">A person on the Offr team checks it, usually within two working days, then deletes it. Your badge shows the firm's tier, not the firm.</p>
<form data-form="vintern" novalidate><div class="field"><label for="vFirm">Firm</label><input id="vFirm" autocomplete="off" placeholder="Start typing, e.g. Rothschild" data-firmpick="verify"><span class="hint" data-vtier></span><span class="ferr" data-verr></span></div>
<fieldset class="field"><legend class="flabel" style="margin-bottom:6px">Evidence</legend><div class="radios"><label><input type="radio" name="ev" value="letter" checked><span>Offer letter or contract<small>PDF or photo. Cover your salary if you like.</small></span></label><label><input type="radio" name="ev" value="li"><span>LinkedIn profile<small>The internship must be listed.</small></span></label></div></fieldset>
<div class="row-acts"><button type="submit" class="btn">Submit for Review</button></div><p class="hint">Prototype: nothing is uploaded, and the check finishes in a few seconds.</p></form>`, { onOpen: d => $('#vFirm', d).focus() });
}
function reportDlg(id) {
  openDlg(`<p class="k"><i class="ic ic-flag s" aria-hidden="true"></i>Report</p><h2>What's wrong with this post?</h2><p class="lede">A moderator reviews every report, usually within 24 hours. The author isn't told who reported it.</p>
<form data-form="report" data-id="${id}" novalidate><div class="radios">${[['name', 'Names a person', 'Interviewers, analysts, recruiters or classmates'], ['test', 'Shares exact test or interview questions', 'Online tests and video interviews must be paraphrased'], ['personal', 'Personal details', 'Phone numbers, emails, NRIC numbers or offer letters'], ['claim', "A claim about a firm that isn't fair", 'Something presented as fact that may not be true'], ['harass', 'Harassment or hate', 'Directed at a person or a group'], ['spam', 'Spam or advertising', 'Selling something, or posted many times'], ['board', 'Wrong board', 'Fine as a post, just in the wrong place']].map(([v, l, s], i) => `<label><input type="radio" name="why" value="${v}" ${i ? '' : 'checked'}><span>${l}<small>${s}</small></span></label>`).join('')}</div>
<div class="field"><label for="rNote">Anything to add <span class="cnt">optional</span></label><textarea id="rNote" rows="3" maxlength="500"></textarea></div>
<div class="row-acts"><button type="submit" class="btn">Send Report</button><button type="button" class="linkbtn" data-close>Cancel</button></div></form>`);
}
function keysDlg() {
  openDlg(`<p class="k"><i class="ic ic-key s" aria-hidden="true"></i>Keyboard</p><h2>Shortcuts</h2><div class="keys">${[['Search', ['Ctrl', 'K'], '/'], ['New post', ['N']], ['Next or previous thread', ['J'], 'K'], ['Open the selected thread', ['O'], 'Enter'], ['Quick look at the selected thread', ['Space']], ['Forum home', ['G', 'H']], ['Post what you are writing', ['Ctrl', 'Enter']], ['Close menus and dialogs', ['Esc']], ['This list', ['?']]].map(([l, ks, alt]) => `<div><span>${l}</span><span>${ks.map(k => `<kbd>${k}</kbd>`).join('')}${alt ? `<i>or</i><kbd>${alt}</kbd>` : ''}</span></div>`).join('')}</div>`);
}
function profileDlg() {
  openDlg(`<p class="k">Your profile</p><h2>Edit profile</h2><form data-form="profile" novalidate>
<div class="field"><label for="pfH">Forum name</label><input id="pfH" value="${esc(me())}" maxlength="20" autocomplete="off" spellcheck="false"><span class="hint">Changing it updates every post made under this name.</span><span class="ferr" data-herr></span></div>
<div class="field"><label for="pfB">About you <span class="cnt">optional</span></label><textarea id="pfB" rows="3" maxlength="200" placeholder="e.g. Year 2, aiming for IB and PE. Happy to swap mock interviews.">${esc(S.user.bio)}</textarea><span class="hint">Don't include your real name or school email.</span></div>
<div class="row-acts"><button type="submit" class="btn">Save</button><button type="button" class="linkbtn" data-close>Cancel</button></div></form>`);
}

/* ---------- actions ---------- */
function vote(id, dir, btn) {
  if (btn && btn.dataset.mine) return toast("You can't vote on your own post");
  if (!needHandle(() => vote(id, dir))) return;
  const obj = T(id) || R(id); if (!obj) return;
  const prev = S.votes[id] || 0, next = prev === dir ? 0 : dir;
  obj.score += next - prev; S.votes[id] = next; save();
  const mine = obj.by === me();
  $$(`[data-vbox][data-vote="${id}"]`).forEach(b => { b.outerHTML = vtopHTML(id, obj.score, mine); });
  $$(`[data-vpill="${id}"]`).forEach(p => { p.outerHTML = vpillHTML(id, obj.score, mine, p.classList.contains('vmini')); });
  $$(`[data-vbox][data-vote="${id}"], [data-vpill="${id}"]`).forEach(el => voteFx(el, next > prev));
}
function replyFormHTML(rid, at) {
  const k = 'reply:' + ROUTE.id + ':' + rid;
  return `<form class="inline-c" data-form="reply" data-tid="${ROUTE.id}" data-parent="${rid}" novalidate>${editorHTML(k, { ph: 'Write a reply…', val: S.drafts[k] || (at ? '@' + at + ' ' : ''), short: true })}
<div class="c-foot"><span class="asl">Reply as ${dd('as-' + rid, [['me', me()], ['anon', 'Anonymous']], 'me', { cls: 'sm', label: 'Reply as' })}</span><span class="grow"></span><button type="button" class="linkbtn" data-act="cancelreply" style="font-size:14px">Cancel</button><button type="submit" class="btn sm">Post Reply</button></div></form>`;
}
function postReply(form) {
  if (!needHandle(() => postReply(form))) return;
  const ta = $('textarea', form), body = ta.value.trim(), tid = form.dataset.tid, parent = form.dataset.parent || null;
  if (body.length < 2) { ta.focus(); return toast('Write something first'); }
  if (lint(body).some(([k]) => k === 'stop')) { ta.focus(); paintLint(); return toast('Remove the personal details flagged under the editor'); }
  const anon = (DDS['as-' + (parent || tid)] || {}).val === 'anon';
  const r = { id: uid('r'), t: tid, p: parent, by: me(), anon, ts: Date.now(), score: 1, body, edited: 0, removed: false };
  S.votes[r.id] = 1; S.replies.push(r); S.user.pts += 1;
  if (!S.follows.includes(tid)) S.follows.push(tid);
  delete S.drafts[ta.dataset.ed];
  save(); render(false);
  const el = $(`#r-${r.id}`); if (el) { el.classList.add('flash'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  toast('Reply posted. +1 point.');
}
function startEdit(kind, id) {
  const obj = kind === 't' ? T(id) : R(id); if (!obj) return;
  const box = $(`[data-body="${id}"]`); if (!box) return;
  const k = 'edit:' + id;
  box.outerHTML = `<form data-form="edit" data-kind="${kind}" data-id="${id}" novalidate style="max-width:72ch;display:grid;gap:12px">${kind === 't' ? `<div class="field"><label for="eT">Title</label><input id="eT" maxlength="120" value="${esc(obj.title)}"></div>` : ''}${editorHTML(k, { val: obj.body })}<div style="display:flex;gap:12px;align-items:center"><button type="submit" class="btn sm">Save Changes</button><button type="button" class="linkbtn" data-act="canceledit" style="font-size:14px">Cancel</button></div></form>`;
  const ta = $(`[data-ed="${CSS.escape(k)}"]`); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}
function quote(r) {
  const c = $('#compose textarea'); if (!c) { needHandle(() => render(false)); return; }
  const q = r.body.split('\n').filter(Boolean).slice(0, 3).map(l => '> ' + l.replace(/^>\s?/, '')).join('\n');
  c.value = (c.value ? c.value.trimEnd() + '\n\n' : '') + q + '\n\n' + (r.anon ? '' : '@' + r.by + ' ');
  c.dispatchEvent(new Event('input', { bubbles: true }));
  c.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => { c.focus({ preventScroll: true }); c.setSelectionRange(c.value.length, c.value.length); }, 350);
}
function delThread(id) {
  const t = T(id); if (!t) return;
  const i = S.threads.indexOf(t); S.threads.splice(i, 1); save();
  location.hash = `#forum/b/${t.b}`;
  toast('Thread deleted', 'Undo', () => { S.threads.splice(i, 0, t); save(); location.hash = `#forum/t/${t.id}`; });
}
function delReply(id) {
  const r = R(id); if (!r) return;
  const hasKids = S.replies.some(x => x.p === r.id && !x.removed), i = S.replies.indexOf(r);
  if (hasKids) r.removed = true; else S.replies.splice(i, 1);
  S.user.pts = Math.max(0, S.user.pts - 1); save(); render(false);
  toast('Reply deleted', 'Undo', () => { if (hasKids) r.removed = false; else S.replies.splice(i, 0, r); S.user.pts++; save(); render(false); });
}
function share(id) { const url = `${BASE}#forum/t/${id}`; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copied')).catch(() => toast(url)); }
function moreMenu(btn, kind, id) {
  const mine = kind === 't' ? T(id).by === me() : R(id).by === me();
  const items = kind === 't'
    ? [{ v: 'share', l: 'Copy link', icon: 'link' }, ...(mine ? [{ sep: 1 }, { v: 'edit', l: 'Edit post', icon: 'edit' }, { v: 'del', l: 'Delete post', icon: 'trash', danger: 1 }] : [{ v: 'report', l: S.reported[id] ? 'Reported' : 'Report', icon: 'flag' }])]
    : [{ v: 'quote', l: 'Quote in reply', icon: 'reply' },...(mine ? [{ sep: 1 }, { v: 'edit', l: 'Edit reply', icon: 'edit' }, { v: 'del', l: 'Delete reply', icon: 'trash', danger: 1 }] : [{ v: 'report', l: S.reported[id] ? 'Reported' : 'Report', icon: 'flag' }])];
  openMenu(btn, items, it => {
    if (it.v === 'share') share(id);
    if (it.v === 'edit') startEdit(kind, id);
    if (it.v === 'del') kind === 't' ? delThread(id) : delReply(id);
    if (it.v === 'report') { if (needHandle(() => reportDlg(id))) reportDlg(id); }
    if (it.v === 'quote') quote(R(id));
  }, { role: 'menu', align: 'right', width: 200 });
}

document.addEventListener('click', e => { if (FX.hidden) return;
  const t = e.target;
  if (t.closest('.hc a, .hc button[data-act]') && !t.closest('[data-act=ffirm]')) hideHC();
  const ddb = t.closest('[data-dd]'); if (ddb) { e.preventDefault(); return openDD(ddb); }
  if (t.closest('.bell')) { if (NP) closeNotifs(); else openNotifs(); return; }
  if (t.closest('[data-close]')) return closeDlg();
  const v = t.closest('[data-vote]'); if (v) return vote(v.dataset.vote, +v.dataset.dir, v);
  const so = t.closest('[data-sort]'); if (so) { S.prefs.sort = so.dataset.sort; save(); return render(false); }
  const vw = t.closest('button[data-view]'); if (vw) { S.prefs.view = vw.dataset.view; save(); return render(false); }
  const nt2 = t.closest('[data-ntab]'); if (nt2) return newsTab(nt2.dataset.ntab);
  const sg = t.closest('[data-nseg]'); if (sg) return ssTo(+sg.dataset.nseg);
  const ql = t.closest('[data-ql]'); if (ql) { e.preventDefault(); return quickLook(ql.dataset.ql); }
  const qg = t.closest('[data-ql-go]'); if (qg) return qlGo(+qg.dataset.qlGo);
  if (t.closest('[data-ql-x]')) return closeQL();
  const rs = t.closest('[data-rsort]'); if (rs) { S.prefs.rsort = rs.dataset.rsort; save(); return render(false); }
  const pq = t.closest('[data-q]'); if (pq) return openCmdk(pq.dataset.q);
  const uf = t.closest('[data-unfirm]'); if (uf) { S.prefs.firms = S.prefs.firms.filter(f => f !== uf.dataset.unfirm); save(); return render(false, { keep: !!FP }); }
  const ut = t.closest('[data-untype]'); if (ut) { S.prefs.types = S.prefs.types.filter(k => k !== ut.dataset.untype); save(); return render(false); }
  if (t.closest('[data-unverified]')) { S.prefs.verified = false; save(); return render(false); }
  const ufn = t.closest('[data-unfirmn]'); if (ufn) { NEW.firms = NEW.firms.filter(f => f !== ufn.dataset.unfirmn); return paintNew(); }
  const nt = t.closest('[data-ntype]'); if (nt) {
    NEW.type = nt.dataset.ntype; NEW.errs = {};
    $$('[data-ntype]').forEach(b => b.setAttribute('aria-pressed', String(b === nt)));
    if ((NEW.type === 'report' || NEW.type === 'pay') && NEW.firms.length > 1) NEW.firms = NEW.firms.slice(0, 1);
    if (!NEW.board || NEW.type === 'pay') NEW.board = guessBoard(NEW.type, NEW.firms[0]) || NEW.board;
    paintNew();
    const f = $('#nform'); if (f && f.getBoundingClientRect().top > innerHeight * .6) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const et = t.closest('[data-etab]'); if (et) { const ed = et.closest('.editor'), ta = $('textarea', ed), pv = $('.preview', ed), p = et.dataset.etab === 'p'; $$('[data-etab]', ed).forEach(b => b.setAttribute('aria-selected', String(b === et))); if (p) pv.innerHTML = md(ta.value); pv.hidden = !p; ta.hidden = p; if (!p) ta.focus(); return; }
  const fb = t.closest('[data-fmt]'); if (fb) { const ta = $('textarea', fb.closest('.editor')); if (!ta.hidden) fmt(ta, fb.dataset.fmt); return; }
  const vs = t.closest('[data-vstep]'); if (vs) return verifyDlg(vs.dataset.vstep);
  const a = t.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act, id = a.dataset.id;
  switch (act) {
    case 'cmdk': openCmdk(); break;
    case 'filters': openFilters(a); break;
    case 'more': { const st = +a.dataset.step || PAGE; LIMIT[a.dataset.key] = (LIMIT[a.dataset.key] || st) + st; render(false); break; }
    case 'nprev': ssGo(-1); break;
    case 'nnext': ssGo(1); break;
    case 'npause': ssPause(); break;
    case 'newfresh': NEW = freshNew(ROUTE.q || {}); delete S.drafts.new; save(); render(false); break;
    case 'clear': S.prefs.types = []; S.prefs.verified = false; S.prefs.firms = []; save(); render(false, { keep: !!FP }); break;
    case 'handle': needHandle(() => render(false)); break;
    case 'verify': if (needHandle(() => verifyDlg())) verifyDlg(); break;
    case 'profile': profileDlg(); break;
    case 'keys': keysDlg(); break;
    case 'memenu': openMenu(a, [{ v: 'p', l: 'Your profile', icon: 'user' }, { v: 's', l: 'Saved', icon: 'save' }, { v: 'v', l: 'Get verified', icon: 'shield' }, { v: 'e', l: 'Edit profile', icon: 'edit' }, { sep: 1 }, { v: 'k', l: 'Keyboard shortcuts', icon: 'key' }, { v: 'r', l: 'Reset demo', icon: 'trash' }], it => {
      ({ p: () => { location.hash = `#forum/u/${me()}`; }, s: () => { location.hash = '#forum/saved'; }, v: () => verifyDlg(), e: () => profileDlg(), k: () => keysDlg(), r: () => resetDlg() })[it.v]();
    }, { role: 'menu', align: 'right', width: 210 }); break;
    case 'reset': resetDlg(); break;
    case 'proto': openMenu(a, [{ h: 'Sample posts and people, saved in this browser only' }, { v: 'w1', l: 'How the forum works', icon: 'pin' }, { v: 'k', l: 'Keyboard shortcuts', icon: 'key' }, { sep: 1 }, { v: 'r', l: 'Reset the demo', icon: 'trash', danger: 1 }], it => { ({ w1: () => { location.hash = '#forum/t/w1'; }, k: () => keysDlg(), r: () => resetDlg() })[it.v](); }, { role: 'menu', width: 300 }); break;
    case 'reset-yes': closeDlg(); localStorage.removeItem(KEY); S = seedState(); NEW = null; Object.keys(LIMIT).forEach(k => delete LIMIT[k]); save(); if (location.hash !== '#forum') location.hash = '#forum'; else render(); toast('Demo reset'); break;
    case 'fboard': { const b = a.dataset.b, on = S.fboards.includes(b); S.fboards = on ? S.fboards.filter(x => x !== b) : [...S.fboards, b]; save(); render(false); toast(on ? `Unfollowed ${boardName(b)}` : `Following ${boardName(b)}. New threads show in Following.`); break; }
    case 'ffirm': { const f = a.dataset.f, on = S.ffirms.includes(f); S.ffirms = on ? S.ffirms.filter(x => x !== f) : [...S.ffirms, f]; save(); hideHC(); render(false); toast(on ? `Unfollowed ${f}` : `Following ${f}. You'll hear about new threads and roles.`); break; }
    case 'save': { const on = S.saved.includes(id); S.saved = on ? S.saved.filter(x => x !== id) : [...S.saved, id]; save(); render(false); toast(on ? 'Removed from Saved' : 'Saved', on ? '' : 'View Saved', () => { location.hash = '#forum/saved'; }); break; }
    case 'follow': { const on = S.follows.includes(id); S.follows = on ? S.follows.filter(x => x !== id) : [...S.follows, id]; save(); render(false); toast(on ? 'Stopped following' : "Following. You'll be notified about new replies."); break; }
    case 'share': share(id); break;
    case 'tmore': moreMenu(a, 't', id); break;
    case 'rmore': moreMenu(a, 'r', a.dataset.rid); break;
    case 'tocompose': { e.preventDefault(); const c = $('#compose'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); const ta = $('textarea', c); if (ta) setTimeout(() => ta.focus({ preventScroll: true }), 350); else needHandle(() => render(false)); } break; }
    case 'reply': { if (!needHandle(() => render(false))) break; $$('.inline-c[data-parent]').forEach(f => f.remove()); const slot = $(`[data-ic="${a.closest('[data-rid]').dataset.rid}"]`); slot.innerHTML = replyFormHTML(a.dataset.rid, a.dataset.at); const ta = $('textarea', slot); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); break; }
    case 'cancelreply': a.closest('.inline-c').remove(); break;
    case 'best': { const tt = T(ROUTE.id); if (!tt) break; tt.best = tt.best === a.dataset.rid ? null : a.dataset.rid; save(); render(false); toast(tt.best ? 'Marked as the best answer. The thread now shows as Answered.' : 'Best answer removed'); break; }
    case 'kids': OPEN_KIDS.add(a.dataset.rid); render(false); break;
    case 'pvote': { if (!needHandle(() => render(false))) break; const tt = T(id), i = +a.dataset.i; if (S.pollVotes[id] !== undefined) break; S.pollVotes[id] = i; tt.poll.opts[i].n++; save(); render(false); requestAnimationFrame(() => $$('.popt .fill').forEach(x => { const w = x.dataset.w; x.style.width = '0'; requestAnimationFrame(() => { x.style.width = w + '%'; }); })); break; }
    case 'punvote': { const tt = T(id), i = S.pollVotes[id]; if (i === undefined) break; tt.poll.opts[i].n = Math.max(0, tt.poll.opts[i].n - 1); delete S.pollVotes[id]; save(); render(false); break; }
    case 'canceledit': render(false); break;
    case 'qadd': NEW.report.qs.push(['Technical', '']); paintNew(); { const ins = $$('[data-q]'); ins[ins.length - 1].focus(); } break;
    case 'qdel': NEW.report.qs.splice(+a.dataset.i, 1); paintNew(); break;
    case 'popadd': NEW.poll.opts.push(''); paintNew(); { const ins = $$('[data-popt]'); ins[ins.length - 1].focus(); } break;
    case 'popdel': NEW.poll.opts.splice(+a.dataset.i, 1); paintNew(); break;
    case 'resend': toast('New code sent. Prototype: any six digits work.'); a.disabled = true; break;
  }
});
function resetDlg() { openDlg(`<p class="k">Prototype</p><h2>Reset the demo?</h2><p class="lede">This clears your forum name, posts, votes and verification in this browser, and brings back the sample threads.</p><div class="row-acts" style="margin-top:20px"><button type="button" class="btn dark" data-act="reset-yes">Reset Demo</button><button type="button" class="linkbtn" data-close>Keep my changes</button></div>`); }

/* typing */
// a draft only saves if its editor is still on the page: once a post goes out, a late save must not bring it back
const saveDraft = debounce((k, v, el) => { if (!el || !el.isConnected) return; S.drafts[k] = v; save(); }, 400);
const paintSimilar = debounce(similar, 220);
const firmQ = debounce(v => { const q = new URLSearchParams((location.hash.split('?')[1]) || ''); if (v) q.set('q', v); else q.delete('q'); const s = q.toString(); history.replaceState(null, '', '#forum/firms' + (s ? '?' + s : '')); render(false); const i = $('#firmQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 200);
document.addEventListener('input', e => { if (FX.hidden) return;
  const t = e.target;
  if (t.id === 'firmQ') return firmQ(t.value.trim());
  if (t.matches('[data-ed]')) {
    const ed = t.closest('.editor'), cc = $('[data-cc]', ed); if (cc) cc.textContent = `${t.value.length.toLocaleString('en-SG')} characters`;
    if (!t.dataset.ed.startsWith('edit:')) saveDraft(t.dataset.ed, t.value, t);
    if (t.dataset.ed === 'new' && NEW) { NEW.body = t.value; paintPreview(); if (NEW.errs.body) { NEW.errs.body = ''; const f = t.closest('.field'); f.classList.remove('bad'); const er = $(':scope > .ferr', f); if (er) er.remove(); } }
    paintLint(); mention(t); return;
  }
  if (t.matches('[data-nf]') && NEW) {
    const [a, b] = t.dataset.nf.split('.');
    if (b) NEW[a][b] = t.value; else NEW[a] = t.value;
    if (t.dataset.nf === 'title') { const c = $('[data-tc]'); if (c) c.textContent = `${t.value.length}/120`; paintSimilar(t.value); paintLint(); }
    paintPreview();
    const key = { title: 'title', 'report.role': 'role', 'pay.role': 'prole', 'pay.amount': 'amount', 'pay.hours': 'hours' }[t.dataset.nf];
    if (key && NEW.errs[key]) { NEW.errs[key] = ''; const f = t.closest('.field'); f.classList.remove('bad'); const er = $('.ferr', f); if (er) er.remove(); }
    return;
  }
  if (t.matches('[data-q]') && NEW) { NEW.report.qs[+t.dataset.q][1] = t.value; paintLint(); paintPreview(); return; }
  if (t.matches('[data-popt]') && NEW) { NEW.poll.opts[+t.dataset.popt] = t.value; return; }
  if (t.matches('[data-firmpick]')) {
    const where = t.dataset.firmpick, skip = where === 'filter' ? S.prefs.firms : where === 'new' ? (NEW ? NEW.firms : []) : [];
    const items = firmItems(t.value, skip);
    if (!items.length) { closeMenu(); if (where === 'verify') { const h = $('[data-vtier]'); if (h) h.textContent = ''; } return; }
    openMenu(t, items, it => {
      if (where === 'filter') { S.prefs.firms.push(it.v); save(); render(false, { keep: true }); const i = FP && $('[data-firmpick]', FP); if (i) i.focus(); }
      else if (where === 'new') { NEW.firms.push(it.v); NEW.errs.firms = ''; if (!NEW.board) NEW.board = guessBoard(NEW.type, it.v); paintNew(); const n = $('#nFirm'); if (n && !n.disabled) n.focus(); paintSimilar(NEW.title); }
      else if (where === 'verify') { t.value = it.v; t.dataset.firm = it.v; const h = $('[data-vtier]'); if (h) h.textContent = `Your badge will read "Interned · ${firmGroup(it.v)}".`; }
    }, { keepFocus: true, width: Math.max(t.offsetWidth, 280) });
    return;
  }
  if (t.matches('[data-otp]')) {
    t.value = t.value.replace(/\D/g, '').slice(-1);
    if (t.value) { const n = $(`[data-otp="${+t.dataset.otp + 1}"]`); if (n) n.focus(); }
    $('[data-form=vcode] button[type=submit]').disabled = !$$('[data-otp]').every(i => i.value);
  }
});
document.addEventListener('change', e => { if (FX.hidden) return;
  const t = e.target;
  if (t.matches('[data-ftype]')) { const k = t.dataset.ftype; S.prefs.types = t.checked ? [...S.prefs.types, k] : S.prefs.types.filter(x => x !== k); save(); render(false, { keep: !!FP }); }
  else if (t.matches('[data-fopt]')) { S.prefs[t.dataset.fopt] = t.checked; save(); render(false, { keep: !!FP }); }
  else if (t.matches('[data-diff]')) { NEW.report.difficulty = +t.value; NEW.errs.difficulty = ''; paintPreview(); }
  else if (t.matches('[data-ok]')) { NEW['ok' + t.dataset.ok] = t.checked; if (NEW.ok1 && NEW.ok2) NEW.errs.ok = ''; }
  else if (t.matches('[data-pollon]')) { NEW.poll.on = t.checked; paintNew(); if (t.checked) { const i = $('[data-popt="0"]'); if (i) i.focus(); } }
});
document.addEventListener('paste', e => { if (FX.hidden) return;
  const t = e.target; if (!t.matches || !t.matches('[data-otp]')) return;
  const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!d) return;
  e.preventDefault(); $$('[data-otp]').forEach((i, k) => { i.value = d[k] || ''; }); const last = $(`[data-otp="${Math.min(d.length, 6) - 1}"]`); if (last) last.focus();
  $('[data-form=vcode] button[type=submit]').disabled = d.length < 6;
});

/* forms */
document.addEventListener('submit', e => { if (FX.hidden) return;
  const f = e.target, kind = f.dataset.form; if (!kind) return;
  e.preventDefault();
  if (kind === 'new') return submitNew();
  if (kind === 'reply') return postReply(f);
  if (kind === 'edit') {
    const obj = f.dataset.kind === 't' ? T(f.dataset.id) : R(f.dataset.id), body = $('textarea', f).value.trim();
    if (f.dataset.kind === 't') { const tt = $('#eT', f).value.trim(); if (tt.length < 12) return toast('The title needs at least 12 characters'); obj.title = tt; }
    if (lint(body).some(([k]) => k === 'stop')) return toast('Remove the personal details flagged under the editor');
    if (!body && f.dataset.kind === 'r') return toast("A reply can't be empty");
    obj.body = body; obj.edited = Date.now(); save(); render(false); return toast('Changes saved');
  }
  if (kind === 'handle' || kind === 'profile') {
    const inp = $(kind === 'handle' ? '#hIn' : '#pfH', f), h = inp.value.trim().toLowerCase(), err = handleErr(h, me());
    if (err) { $('[data-herr]', f).textContent = err; inp.focus(); return; }
    const old = me();
    if (old && h !== old) { S.threads.forEach(t => { if (t.by === old) t.by = h; }); S.replies.forEach(r => { if (r.by === old) r.by = h; }); }
    S.user.handle = h;
    if (kind === 'profile') S.user.bio = $('#pfB', f).value.trim();
    save(); closeDlg();
    if (kind === 'handle') { toast(`Welcome, ${h}. You can post, vote and reply now.`); const then = AFTER_HANDLE; AFTER_HANDLE = null; render(false); if (then) then(); }
    else { toast('Profile saved'); location.hash = `#forum/u/${h}`; render(false); }
    return;
  }
  if (kind === 'vemail') {
    const em = $('#vEm', f).value.trim().toLowerCase(), er = $('[data-verr]', f), k = f.dataset.kind;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { er.textContent = 'Enter a full email address.'; return; }
    if (k === 'school') { const sc = schoolOf(em); if (!sc) { er.textContent = "We don't recognise that school yet. Use your student email, e.g. @u.nus.edu or @smu.edu.sg."; return; } return verifyDlg('code', { kind: k, email: em, school: sc }); }
    if (FREEMAIL.test(em.split('@')[1]) || schoolOf(em)) { er.textContent = 'Use your work email at your firm, not a personal or school address.'; return; }
    return verifyDlg('code', { kind: k, email: em });
  }
  if (kind === 'vcode') {
    if (!/^\d{6}$/.test($$('[data-otp]', f).map(i => i.value).join(''))) { $('[data-verr]', f).textContent = 'Enter all six digits.'; return; }
    if (f.dataset.kind === 'school') S.user.school = f.dataset.school; else S.user.pro = true;
    save(); closeDlg(); render(false);
    toast(f.dataset.kind === 'school' ? `Verified · ${S.user.school}. Your posts now carry the badge.` : 'Verified Professional');
    return;
  }
  if (kind === 'vintern') {
    const fi = $('#vFirm', f), firm = fi.dataset.firm || (FIRMS[fi.value.trim()] ? fi.value.trim() : '');
    if (!firm) { $('[data-verr]', f).textContent = 'Pick the firm from the list.'; fi.focus(); return; }
    S.user.pendingIntern = { firm, ts: Date.now() }; queue('intern', 6000, {}); save(); closeDlg(); render(false);
    toast("Submitted. We'll let you know when it's checked.");
    return;
  }
  if (kind === 'report') { S.reported[f.dataset.id] = (new FormData(f)).get('why'); save(); closeDlg(); render(false); toast('Thanks. A moderator will review it within 24 hours.'); }
});

/* @mentions */
function mention(ta) {
  const m = ta.value.slice(0, ta.selectionStart).match(/(^|\s)@([a-z0-9_]{1,20})$/);
  if (!m) { if (MENU && MENU.anchor === ta) closeMenu(); return; }
  const q = m[2], ppl = [...new Set([...Object.keys(USERS), ...(me() ? [me()] : [])])].filter(h => h.includes(q)).slice(0, 6);
  if (!ppl.length) return closeMenu();
  openMenu(ta, ppl.map(h => ({ v: h, html: `${avatar(h, false, 's')}<span>${hl(h, [q])}</span>`, s: cred(h) })), it => {
    const s = ta.selectionStart - q.length; ta.setRangeText(it.v + ' ', s, ta.selectionStart, 'end'); ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }));
  }, { keepFocus: true, width: 320 });
}

/* keyboard */
let KB = -1, G = false;
document.addEventListener('keydown', e => { if (FX.hidden) return;
  if (CK) {
    if (e.key === 'ArrowDown') { e.preventDefault(); return ckMove(1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); return ckMove(-1); }
    if (e.key === 'Enter') { e.preventDefault(); return ckGo(CK.act); }
    if (e.key === 'Escape') { e.preventDefault(); return closeCmdk(); }
    return;
  }
  const tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return openCmdk(); }
  if (MENU) {
    if (e.key === 'ArrowDown') { e.preventDefault(); return moveMenu(1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); return moveMenu(-1); }
    if (e.key === 'Enter' && MENU.act >= 0) { e.preventDefault(); return pickMenu(MENU.act); }
    if (e.key === 'Escape') { e.preventDefault(); return closeMenu(); }
    if (e.key === 'Tab') closeMenu();
  }
  if (e.key === 'Escape' && (NP || FP || HC)) { closeNotifs(); closeFilters(); hideHC(); return; }
  if (e.key === 'Escape' && QL && !$('#dlg').open) { closeQL(); return; }
  if (e.target.matches && e.target.matches('[data-otp]') && e.key === 'Backspace' && !e.target.value) { const p = $(`[data-otp="${+e.target.dataset.otp - 1}"]`); if (p) { p.focus(); p.value = ''; } }
  if (typing && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { const f = e.target.closest('form'); if (f) { e.preventDefault(); f.requestSubmit(); } return; }
  if (typing && (e.ctrlKey || e.metaKey) && e.target.matches('[data-ed]') && (e.key === 'b' || e.key === 'i')) { e.preventDefault(); fmt(e.target, e.key); return; }
  if (typing || e.ctrlKey || e.metaKey || e.altKey || $('#dlg').open) return;
  if (e.key === '/') { e.preventDefault(); openCmdk(); }
  else if (e.key === 'n') { e.preventDefault(); location.hash = '#forum/new'; }
  else if (e.key === '?') { e.preventDefault(); keysDlg(); }
  else if (e.key === 'g') { G = true; setTimeout(() => G = false, 800); }
  else if (e.key === 'h' && G) { location.hash = '#forum'; }
  else if (QL && (e.key === 'j' || e.key === 'k')) qlGo(e.key === 'j' ? 1 : -1);
  else if (e.key === ' ' && KB >= 0 && !e.target.closest('a,button,[tabindex]')) { const r = $$('.feed article')[KB]; if (r) { e.preventDefault(); quickLook(r.dataset.tid); } }
  else if (e.key === 'j' || e.key === 'k') {
    const rows = $$('.feed article'); if (!rows.length) return;
    KB = Math.max(0, Math.min(rows.length - 1, KB + (e.key === 'j' ? 1 : -1)));
    rows.forEach((r, i) => r.classList.toggle('kb', i === KB));
    rows[KB].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  else if ((e.key === 'o' || (e.key === 'Enter' && !e.target.closest('a,button,[tabindex]'))) && KB >= 0) { const r = $$('.feed article')[KB]; if (r) location.hash = $('h3 a', r).getAttribute('href'); }
});

/* ---------- routing and painting ---------- */
function parse() {
  const raw = decodeURIComponent(location.hash.replace(/^#/, '')), [path, qs] = raw.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  const p = path.split('/');
  if (p[0] !== 'forum') return { v: 'home', q };
  switch (p[1]) {
    case 'b': return BOARDS[p[2]] ? { v: 'board', id: p[2], q } : { v: 'home', q };
    case 't': return { v: 'thread', id: p[2], q };
    case 'f': return { v: 'firm', id: p.slice(2).join('/'), q };
    case 'firms': return { v: 'firms', q };
    case 'u': return { v: 'user', id: p[2], q };
    case 'new': return { v: 'new', q };
    case 'search': return { v: 'search', id: p.slice(2).join('/'), q };
    case 'following': return { v: 'following', q };
    case 'saved': return { v: 'saved', q };
    default: return { v: 'home', q };
  }
}
function subbar(r, crumb) {
  const n = unread();
  return `<div class="sub-in"><a class="sub-t" href="#forum">${offrTile()}<span>Forum</span></a><button type="button" class="ptag" data-act="proto" title="Every post and person here is made up. Nothing leaves this browser." aria-haspopup="menu">Prototype</button>
${crumb && crumb.length ? `<nav class="crumb" aria-label="Breadcrumb"><span class="sl">/</span>${crumb.map(([h, l], i) => (h ? `<a href="${h}">${esc(l)}</a>` : `<span>${esc(l)}</span>`) + (i < crumb.length - 1 ? '<span class="sl">/</span>' : '')).join('')}</nav>` : ''}
<div class="sub-r"><button type="button" class="qbtn" data-act="cmdk" aria-label="Search the forum"><i class="ic ic-search s" aria-hidden="true"></i><span>Search</span><kbd>Ctrl K</kbd></button>
<button type="button" class="iconbtn bell" aria-label="${n ? `Notifications, ${n} unread` : 'Notifications'}"><i class="ic ic-bell" aria-hidden="true"></i>${n ? `<span class="cnt">${n}</span>` : ''}</button>
${me() ? `<button type="button" class="mebtn" data-act="memenu" aria-haspopup="menu" aria-label="Your account">${avatar(me())}<span><b>${esc(me())}</b><small>${S.user.pts} points</small></span></button>` : '<button type="button" class="btn ghost sm" data-act="handle">Join</button>'}
<a class="btn sm" href="#forum/new"><i class="ic ic-plus s" aria-hidden="true"></i><span class="lbl">New Post</span></a></div></div>`;
}
let IO;
function measure() {
  const top = $('.top'); if (!top) return;
  const h = getComputedStyle(top).position === 'sticky' ? top.offsetHeight : 0;
  document.documentElement.style.setProperty('--top-h', h + 'px');
}
function render(transition = true, opt = {}) {
  syncFirms();
  const from = ROUTE, fromFeed = !transition && $('.feed') ? rowMarks() : null;
  ROUTE = parse();
  const r = ROUTE;
  let out;
  if (r.v === 'thread') out = viewThread(r.id);
  else if (r.v === 'firm') out = viewFirm(r.id, r.q);
  else if (r.v === 'firms') out = viewFirms(r.q);
  else if (r.v === 'user') out = viewUser(r.id, r.q);
  else if (r.v === 'new') out = viewNew(r.q);
  else out = viewFeed(r);
  const crumb = out.crumb || (r.v === 'board' ? [[null, boardName(r.id)]] : r.v === 'following' ? [[null, 'Following']] : r.v === 'saved' ? [[null, 'Saved']] : r.v === 'search' ? [[null, 'Search']] : []);
  const paint = () => {
    closeMenu(); closeNotifs(); hideHC(); if (!opt.keep) closeFilters();
    const tabs = transition ? null : tabMarks(), news = $('.news');
    const ln = $('.lnav'), lnTop = ln ? ln.scrollTop : 0, lnLeft = ln ? ln.scrollLeft : 0;   // the sidebar is rebuilt below; keep its scroll spot
    $('#fsub').innerHTML = subbar(r, crumb);
    $('#fmain').innerHTML = `${out.hero || ''}<div class="shell ${out.cls || ''}">${out.left || ''}<div class="col" id="col">${out.main}</div>${out.right || ''}</div>`;
    document.title = r.v === 'thread' && T(r.id) ? `${T(r.id).title} | Offr Forum` : r.v === 'board' ? `${boardName(r.id)} | Offr Forum` : r.v === 'firm' && FIRM_BY_SLUG[r.id] ? `${FIRM_BY_SLUG[r.id]} | Offr Forum` : r.v === 'firms' ? 'Firms | Offr Forum' : 'Forum | Offr';
    { const n = $('.lnav'); if (n) { n.scrollTop = lnTop; n.scrollLeft = lnLeft; } }
    KB = -1;
    if (r.v === 'thread') NEW_SINCE.forEach(id => { const el = $(`#r-${id}`); if (el) el.classList.add('flash'); });
    paintLint();
    { const n = $('.news'); if (n && news && news.dataset.key === n.dataset.key) n.replaceWith(news); ssMount(); }   // keep the running slideshow
    if (QL) { if (transition) closeQL(false); else qlFill(); }
    if (r.v === 'new' && NEW && NEW.title) similar(NEW.title);
    if (opt.keep) refreshFilters();
    if (IO) IO.disconnect();
    const big = $('.bigq'), sub = $('#fsub');
    sub.classList.toggle('inhero', !!big);
    if (big && 'IntersectionObserver' in window) { IO = new IntersectionObserver(([en]) => sub.classList.toggle('inhero', en.isIntersecting), { rootMargin: '-120px 0px 0px 0px' }); IO.observe(big); }
    if (tabs) glideTabs(tabs);
  };
  const y = scrollY;
  const go = () => { const to = transition ? spotFor() : y; paint(); scrollTo(0, to); if (transition || fromFeed) glideRows(fromFeed); readBar(); };
  if (transition && document.startViewTransition && !RM()) {
    const id = (r.v === 'thread') !== (from.v === 'thread') ? (r.v === 'thread' ? r.id : from.id) : null, a = id && titleEl(id);
    let b = null; if (a) a.style.viewTransitionName = 'tt';
    const vt = document.startViewTransition(() => { if (a) a.style.viewTransitionName = ''; go(); b = a && titleEl(id); if (b) b.style.viewTransitionName = 'tt'; });
    vt.finished.catch(() => {}).then(() => { if (b) b.style.viewTransitionName = ''; });
  } else go();
}
const dlg = $('#dlg');
dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
dlg.addEventListener('close', () => closeMenu());
measure();
if ('ResizeObserver' in window) new ResizeObserver(measure).observe($('.top'));
runQueue();
window.forumRender = render;
if (location.hash.startsWith('#forum')) { spotFor(); render(false); }
window.__forum = { state: () => S, reset: () => { localStorage.removeItem(KEY); location.reload(); } };
})(window.OFFR);
