/* Offr Prepare: Career Quiz (#quiz), CV Review (#cv), Resource Library (#library) and Technicals Practice (#tools).
   Built from Jonathan's standalone pages (9 Dec 2026) and folded into the site on 11 Dec 2026: the site's header, router,
   logos, toast and Lenis are used; each view draws into its #prep-<view> box. CSS: prep.css, every rule scoped under .prep.
   Nothing here needs a server: answers, ticks and the CV stay in the browser (localStorage 'offr-prepare-v1'). */
'use strict';
{
const OFFR = window.OFFR;
const ROLES = OFFR.ROLES;
const TOOL_IDS = ["paper-lbo", "accrete", "dcf", "maths", "walk"];
/* Firm tiers for investment banking in Singapore, from the tier chart Offr uses
   (Boutique / Accounting Firms / Entry -> Middle Market -> Bulge Bracket / Elite Boutique),
   plus the extra firms in Offr's directory (directory.js) placed on the same three rungs.
   pat: how the firm shows up on a CV. Short capitals are matched case-sensitively so "ING" never matches "marketing". */
const TIERS = {
  1: { name: 'Boutique, Accounting Firms & Entry', short: 'Boutique & Entry' },
  2: { name: 'Middle Market', short: 'Middle Market' },
  3: { name: 'Bulge Bracket & Elite Boutique', short: 'Bulge Bracket & Elite Boutique' }
};
const LADDER = [
  // 1. Big 4, mid-tier accounting firms and boutiques (chart column one, in its order)
  ['PwC', 1, /\bPwC\b|Pricewaterhouse/i, 'big4'], ['KPMG', 1, /\bKPMG\b/, 'big4'], ['EY', 1, /\bEY\b|Ernst\s*&\s*Young|EY-Parthenon/, 'big4'], ['Deloitte', 1, /Deloitte/i, 'big4'],
  ['Forvis Mazars', 1, /Mazars/i, 'acct'], ['BDO', 1, /\bBDO\b/, 'acct'], ['RSM', 1, /\bRSM\b/, 'acct'], ['Crowe', 1, /\bCrowe\b/, 'acct'], ['Grant Thornton', 1, /Grant\s+Thornton/i, 'acct'], ['Baker Tilly', 1, /Baker\s+Tilly/i, 'acct'],
  ['Reciprocus International', 1, /Reciprocus/i], ['Vibranium Holdings', 1, /Vibranium/i], ['Abacus Capital', 1, /Abacus\s+Capital/i], ['Seabridge Partners', 1, /SEA\s?bridge/i],
  ['Titan Capital', 1, /Titan\s+Capital/i], ['Tiro Capital', 1, /\bTiro\b/i], ['Aura Group', 1, /\bAURA\b|Aura\s+(Group|Capital)/], ['North Ridge Partners', 1, /North\s*Ridge/i],
  ['Pickering Pacific', 1, /Pickering\s+Pacific/i], ['Ivory Capital', 1, /Ivory\s+Capital/i], ['TC Capital', 1, /\bTC\s+Capital/i], ['GAO Capital', 1, /\bGAO\s+Capital/i],
  ['Alpha Advisory', 1, /Alpha\s+Advisory/i], ['Point Hope', 1, /Point\s*Hope/i], ['Avista Advisory', 1, /\bAvista\b/i], ['Provident Capital Partners', 1, /Provident\s+Capital/i],
  ['NSQ Advisors', 1, /\bNSQ\b/], ['Paloe', 1, /\bPaloe\b/i], ['Seine Pacific Capital Partners', 1, /Seine\s+Pacific/i],
  ['Visionnaires Capital', 1, /Visionnaires/i], ['NTAN Corporate Advisory', 1, /\bNTAN\b/i], ['PrimePartners', 1, /Prime\s?Partners/i], ['Solomid Capital', 1, /Solomid/i],
  ['SAC Capital', 1, /\bSAC\s+Capital/i], ['Crossbridge Capital', 1, /Crossbridge/i], ['Oakwood & Drehem Capital', 1, /Oakwood/i],
  // 2. middle market (chart column two), then the directory's other banks and advisers
  ['HSBC', 2, /\bHSBC\b/], ['ING', 2, /\bING\b(?![a-z])/], ['Jefferies', 2, /Jefferies/i], ['Rippledot Capital Advisers', 2, /Rippledot/i], ['Redpeak Advisers', 2, /Redpeak/i],
  ['BDA Partners', 2, /\bBDA\b/], ['Temasek', 2, /Temasek(?!\s+(Polytechnic|Junior|Foundation|Hall|Secondary|Primary|Club|Life|Shield))/i], ['Macquarie Capital', 2, /Macquarie(?!\s+University)/i], ['SMBC', 2, /\bSMBC\b|Sumitomo\s+Mitsui/i], ['Nomura', 2, /Nomura/i],
  ['MUFG', 2, /\bMUFG\b|Mitsubishi\s+UFJ/i], ['DC Advisory', 2, /Daiwa|DC\s+Advisory/i], ['CICC', 2, /\bCICC\b|China\s+International\s+Capital/i], ['CLSA', 2, /\bCLSA\b/],
  ['CMB International', 2, /CMB\s+International|\bCMBI\b/i], ['Houlihan Lokey', 2, /Houlihan/i], ['Standard Chartered', 2, /Standard\s+Chartered(?!\s+(Marathon|Run))|StanChart/i], ['BNP Paribas', 2, /\bBNP\b/],
  ['LBBW', 2, /\bLBBW\b/], ['Equiteq', 2, /Equiteq/i], ['DNB', 2, /\bDNB\b/], ['OCBC', 2, /\bOCBC\b|Bank\s+of\s+Singapore/], ['DBS', 2, /\bDBS\b/], ['UOB', 2, /\bUOB\b/],
  ['Maybank', 2, /Maybank/i], ['RHB', 2, /\bRHB\b/], ['CIMB', 2, /\bCIMB\b/],
  ['Societe Generale', 2, /Soci[eé]t[eé]\s+G[eé]n[eé]rale|SocGen/i], ['Mizuho', 2, /Mizuho/i], ['ICBC', 2, /\bICBC\b/], ['Bank of China', 2, /Bank\s+of\s+China/i], ['Scotiabank', 2, /Scotiabank/i],
  ['Credit Agricole', 2, /Cr[eé]dit\s+Agricole|CA-CIB/i], ['Natixis', 2, /Natixis/i], ['FTI Consulting', 2, /\bFTI\b/], ['TD Securities', 2, /TD\s+Securities/i], ['Campbell Lutyens', 2, /Campbell\s+Lutyens/i],
  // 3. bulge bracket and elite boutiques (chart column three), then the directory's other elite boutiques
  ['J.P. Morgan', 3, /J\.?\s?P\.?\s?Morgan|JPMorgan|\bJPMC\b/i], ['Morgan Stanley', 3, /Morgan\s+Stanley/i], ['Goldman Sachs', 3, /Goldman/i], ['Citi', 3, /\bCiti(group|bank)?\b/],
  ['Bank of America', 3, /Bank\s+of\s+America|\bBofA\b|Merrill\s+Lynch/i], ['UBS', 3, /\bUBS\b/], ['Barclays', 3, /Barclays/i], ['Deutsche Bank', 3, /Deutsche\s+Bank/i],
  ['Lazard', 3, /Lazard/i], ['Evercore', 3, /Evercore/i], ['Rothschild & Co', 3, /Rothschild/i], ['Greenhill', 3, /Greenhill/i],
  ['Moelis & Company', 3, /Moelis/i], ['PJT Partners', 3, /\bPJT\b/], ['Perella Weinberg', 3, /Perella/i], ['Raine Group', 3, /\bRaine\b/]
];
/* the logos shown on each rung of the ladder (the tier chart's own firms) */
const RUNG_SHOW = {
  1: ['PwC', 'KPMG', 'EY', 'Deloitte', 'Forvis Mazars', 'BDO', 'RSM', 'Grant Thornton', 'Baker Tilly', 'Reciprocus International', 'Vibranium Holdings', 'Abacus Capital', 'Seabridge Partners', 'Tiro Capital', 'North Ridge Partners', 'Pickering Pacific', 'Ivory Capital', 'TC Capital', 'Alpha Advisory', 'Point Hope', 'Avista Advisory', 'NSQ Advisors', 'Paloe', 'Seine Pacific Capital Partners'],
  2: ['HSBC', 'Jefferies', 'Macquarie Capital', 'Houlihan Lokey', 'DBS', 'Standard Chartered', 'Nomura', 'SMBC', 'MUFG', 'OCBC', 'UOB', 'BNP Paribas', 'DC Advisory', 'CICC', 'CLSA', 'ING', 'Rippledot Capital Advisers', 'Redpeak Advisers', 'BDA Partners', 'LBBW', 'Equiteq', 'DNB', 'Maybank', 'RHB', 'CIMB'],
  3: ['J.P. Morgan', 'Morgan Stanley', 'Goldman Sachs', 'Citi', 'Bank of America', 'UBS', 'Barclays', 'Deutsche Bank', 'Lazard', 'Evercore', 'Rothschild & Co', 'Greenhill']
};
/* investors and other finance employers: not on the banking ladder, but worth recognising on a CV */
const BUYSIDE = [
  ['KKR', /\bKKR\b/], ['PAG', /\bPAG\b/], ['Partners Group', /Partners\s+Group/i], ['Warburg Pincus', /Warburg/i], ['TPG', /\bTPG\b/], ['Navis Capital', /Navis/i], ['Ardian', /Ardian/i],
  ['L Catterton', /Catterton/i], ['Blackstone', /Blackstone/i], ['Apollo', /\bApollo\s+(Global|Management)/i], ['Carlyle', /Carlyle/i], ['Bain Capital', /Bain\s+Capital/i], ['EQT', /\bEQT\b/],
  ['CVC Capital Partners', /\bCVC\b/], ['General Atlantic', /General\s+Atlantic/i], ['GIC', /\bGIC\b/], ['Vertex Holdings', /Vertex\s+(Holdings|Ventures|Growth)/i], ['Insignia Ventures Partners', /Insignia\s+Ventures/i],
  ['Openspace Capital', /Openspace/i], ['Point72', /Point72/i], ['Schonfeld', /Schonfeld/i], ['Dymon Asia', /Dymon/i], ['Fullerton Fund Management', /Fullerton\s+Fund/i], ['BlackRock', /BlackRock/i],
  ['Seatown', /Seatown/i], ['Clifford Capital', /Clifford\s+Capital/i], ['ICG', /\bICG\b/], ['Axiom Asia Private Capital', /Axiom\s+Asia/i],
  ['Balyasny Asset Management', /Balyasny/i], ['ExodusPoint', /ExodusPoint/i], ['Millennium', /Millennium\s+(Management|Capital|Partners)/i], ['Citadel', /\bCitadel\b/],
  ['Pinpoint Asset Management', /Pinpoint\s+Asset/i], ['Nuveen', /Nuveen/i], ['Allianz Global Investors', /Allianz\s+Global\s+Investors|\bAllianzGI\b/i], ['Fidelity', /Fidelity\s+(International|Investments)/i],
  ['Stonepeak', /Stonepeak/i], ['I Squared Capital', /I\s+Squared/i], ['Seraya Partners', /Seraya\s+Partners/i], ['Aquilius Investment Partners', /Aquilius/i], ['65 Equity Partners', /65\s+Equity/i],
  ['Novo Holdings', /Novo\s+Holdings/i], ['CDPQ', /\bCDPQ\b|Caisse\s+de\s+d[eé]p[oô]t/i], ['Tikehau Capital', /Tikehau/i], ['Eurazeo', /Eurazeo/i], ['Hillhouse', /Hillhouse/i],
  ['Ascendent Capital Partners', /Ascendent/i], ['Creador', /Creador/i], ['Quadria Capital', /Quadria/i], ['Heliconia Capital', /Heliconia/i], ['Northstar Group', /Northstar\s+(Group|Equity|Advisors)/i],
  ['B Capital', /\bB\s+Capital\b/], ['SG Growth Capital', /SG\s+Growth/i], ['Softbank Investment Advisers', /SoftBank\s+(Investment|Vision)/i], ['Granite Asia', /Granite\s+Asia|\bGGV\b/i],
  ['Jungle Ventures', /Jungle\s+Ventures/i], ['East Ventures', /East\s+Ventures/i], ['Golden Gate Ventures', /Golden\s+Gate\s+Ventures/i], ['Peak XV Partners', /Peak\s*XV|Sequoia\s+(Capital\s+)?(India|Southeast)/i]
];
/* what kind of employer each tracker firm is, for matching roles to a path */
const KIND = {
  VC: ['Insignia Ventures Partners', 'Vertex Holdings', 'Openspace Capital', 'SG Growth Capital', 'Softbank Investment Advisers', 'Trirec', 'Velocity Ventures', 'B Capital', 'TNB Aura'],
  PE: ['KKR', 'CVC Capital Partners', 'General Atlantic', 'Partners Group', 'ICG', 'Eurazeo', 'Axiom Asia Private Capital', 'DigitalBridge', 'Sun Venture', 'BlueOrchard', 'Tikehau Capital', 'Ardian', 'Navis Capital', 'TPG', 'PAG', 'Warburg Pincus', 'L Catterton', 'Apollo', 'Blackstone', 'Stonepeak', 'I Squared Capital', 'Seraya Partners', 'Aquilius Investment Partners', '65 Equity Partners', 'Novo Holdings', 'Caisse de dépôt et placement du Québec (CDPQ)', 'CDPQ', 'ESR Group', 'CapitaLand', 'Mapletree', 'Hongkong Land', 'Kibo Invest', 'JSW', 'SWC Global', 'EZA Hill', 'GrandWay Family Office', 'KMXK Investment', 'Banyan Group', 'Siemens', 'Saison International'],
  AM: ['Point72', 'Schonfeld', 'Dymon', 'Dymon Asia', 'Balyasny Asset Management', 'ExodusPoint', 'Pinpoint Asset Management', 'Fullerton Fund Management', 'Nuveen', 'Allianz Global Investors', 'BlackRock', 'Fidelity', 'Cambridge Associates', 'Income Insurance', 'Great Eastern', 'ACPG Asset Management', 'Academic Capital Partners', 'GIC', 'Seatown', 'Swaen Capital', 'Crossinvest (Asia)', 'Munich Re'],
  ST: ['Optiver', 'Jump Trading', 'DRW', 'Hudson River Trading', 'Tower Research Capital', 'Virtu Financial', 'Squarepoint Capital', 'Qube Research & Technologies', 'Flow Traders', 'IMC Trading', 'Ameropa Asia'],
  ER: ['CGS International', 'Guotai Junan International']
};


const BOUTIQUES = [{"n": "Alpha Advisory", "disp": "Alpha Advisory", "g": "adv", "what": "M&A, divestments, restructuring and capital markets for Asian companies.", "how": "No careers page. Write to HR.", "warn": null, "email": "hr@alphaadvisory.com", "ek": "careers", "src": "http://alphaadvisory.com/contact.html", "alt": "connect@alphaadvisory.com", "web": "http://alphaadvisory.com/", "careers": null, "form": null}, {"n": "Ivory Capital", "disp": "Ivory Capital Asia", "g": "adv", "what": "Independent Asian boutique bank: M&A, buyouts, equity and debt financing.", "how": "Email your CV to the careers inbox.", "warn": null, "email": "careers@ivorycapitalasia.com", "ek": "careers", "src": "https://www.ivorycapitalasia.com/contact-us", "alt": "enquiries@ivorycapitalasia.com", "web": "https://www.ivorycapitalasia.com/", "careers": "https://www.ivorycapitalasia.com/contact-us", "form": null}, {"n": "Oakwood & Drehem Capital", "disp": "Oakwood & Drehem Capital", "g": "adv", "what": "Private credit investor and M&A and capital raising boutique.", "how": "Private Credit & M&A internships, Jan–Jun or Jun–Dec 2027; apply with the careers page form.", "warn": null, "email": "enquiries@oakwoodgrp.com", "ek": "general", "src": "https://oakwoodgrp.com/contact-us/", "alt": null, "web": "https://oakwoodgrp.com", "careers": "https://oakwoodgrp.com/careers/", "form": "https://oakwoodgrp.com/careers/"}, {"n": "Pickering Pacific", "disp": "Pickering Pacific", "g": "adv", "what": "Buy-side and sell-side M&A for consumer, tech, logistics and industrial firms.", "how": "Posts six-month M&A internships on LinkedIn; career questions go to HR.", "warn": null, "email": "hr@pickeringpacific.com", "ek": "careers", "src": "https://pickeringpacific.com/contactus", "alt": "info@pickeringpacific.com", "web": "https://pickeringpacific.com/", "careers": "https://www.linkedin.com/showcase/career-at-pickering-pacific", "form": null}, {"n": "Reciprocus International", "disp": "Reciprocus International", "g": "adv", "what": "M&A and capital raising for growing companies, mostly cross-border tech deals.", "how": "No careers page. Write to the general inbox.", "warn": null, "email": "info@reciprocus.com", "ek": "general", "src": "https://reciprocus.com/contact-us/", "alt": null, "web": "https://reciprocus.com/", "careers": null, "form": null}, {"n": "Seabridge Partners", "disp": "SEAbridge Partners", "g": "adv", "what": "Fundraising, M&A and exits for Southeast Asian tech companies.", "how": "Careers page asks for a cover letter and CV by email.", "warn": "Their website’s security certificate had expired when we checked (Dec 2026).", "email": "contact@seabridge.asia", "ek": "general", "src": "https://seabridgeasia.com/careers/", "alt": null, "web": "https://seabridgeasia.com/", "careers": "https://seabridgeasia.com/careers/", "form": null}, {"n": "Seine Pacific Capital Partners", "disp": "Seine Pacific", "g": "adv", "what": "Invests in and advises Southeast Asian SMEs on M&A, growth and operations.", "how": "Advertises 3–6 month M&A analyst internships. Email CV and cover letter.", "warn": null, "email": "careers@seinepacific.com", "ek": "careers", "src": "https://www.seinepacific.com/blank-1", "alt": "enquiries@seinepacific.com", "web": "https://www.seinepacific.com/", "careers": "https://www.seinepacific.com/blank-1", "form": null}, {"n": "Solomid Capital", "disp": "Solomid Capital", "g": "adv", "what": "Independent M&A and capital raising for Southeast Asian companies, ex-Evercore team.", "how": "No careers page or general inbox.", "warn": "The firm publishes only its partners’ own addresses. This is the founding partner’s.", "email": "alvin@solomidcapital.com", "ek": "named", "src": "https://www.solomidcapital.com/", "alt": "nicole.ng@solomidcapital.com", "web": "https://www.solomidcapital.com/", "careers": null, "form": null}, {"n": "TC Capital", "disp": "TC Capital", "g": "adv", "what": "Pan-Asian M&A, IPO and private capital advice for mid-sized companies.", "how": "Email a cover letter and CV to HR; hires entry-level graduates.", "warn": null, "email": "hr@tccapital.com", "ek": "careers", "src": "https://www.tccapital.com/", "alt": "info@tccapital.com", "web": "https://www.tccapital.com/", "careers": "https://www.tccapital.com/", "form": null}, {"n": "Titan Capital", "disp": "Titan Capital", "g": "adv", "what": "Cross-border M&A and fundraising, plus its own private equity investing.", "how": "Internship page has an application form for your CV (PDF).", "warn": null, "email": "admin@titancapitalasia.com", "ek": "general", "src": "https://titancapitalasia.com/contact-us/", "alt": null, "web": "https://titancapitalasia.com/", "careers": "https://titancapitalasia.com/internships/", "form": "https://titancapitalasia.com/internships/"}, {"n": "Vibranium Holdings", "disp": "Vibranium Holdings", "g": "adv", "what": "Sell-side and buy-side M&A and fundraising for Southeast Asian tech companies.", "how": "Intern hires go through the application form on their intern page.", "warn": "The address is the managing partner’s, from the firm’s own deck.", "email": "teesing@vibranium.sg", "ek": "named", "src": "https://www.vibranium.sg/_files/ugd/60f44b_7b46405f00824bbdbfb5a64af9ef30a4.pdf", "alt": null, "web": "https://www.vibranium.sg/", "careers": "https://www.vibranium.sg/copy-of-professional-hires", "form": "https://www.vibranium.sg/copy-of-professional-hires"}, {"n": "Visionnaires Capital", "disp": "Visionnaires Capital", "g": "adv", "what": "Cross-border M&A for Asia-Pacific mid-market companies, US$30–300m deals.", "how": "No careers page. Write to the general inbox.", "warn": null, "email": "info@vision-cap.com", "ek": "general", "src": "https://www.vision-cap.com/contact", "alt": null, "web": "https://www.vision-cap.com/", "careers": null, "form": null}, {"n": "Abacus Capital", "disp": "Abacus Capital", "g": "adv", "what": "Multi-family office: M&A, capital raising and restructuring for family businesses.", "how": "Use the contact form on their website.", "warn": null, "email": null, "ek": null, "src": null, "alt": null, "web": "https://www.abacuscapital.com/", "careers": "https://www.abacuscapital.com/contact-us", "form": "https://www.abacuscapital.com/contact-us"}, {"n": "Avista Advisory", "disp": "Avista Advisory", "g": "adv", "what": "Pan-Asian M&A, private financing and restructuring advice.", "how": "Mentions an eight-week undergraduate internship but gives no way to apply. Use the contact form.", "warn": null, "email": null, "ek": null, "src": null, "alt": null, "web": "https://avistaadvisory.com/", "careers": "https://avistaadvisory.com/careers/", "form": "https://avistaadvisory.com/careers/"}, {"n": "North Ridge Partners", "disp": "North Ridge Partners", "g": "adv", "what": "M&A and capital raising for growth-stage tech companies across Asia Pacific.", "how": "Careers page has an online form.", "warn": null, "email": null, "ek": null, "src": null, "alt": null, "web": "https://www.northridgepartners.com/", "careers": "https://www.northridgepartners.com/careers/we-are-hiring", "form": "https://www.northridgepartners.com/careers/we-are-hiring"}, {"n": "NSQ Advisors", "disp": "NSQ Advisors", "g": "adv", "what": "Small Singapore corporate finance boutique: M&A and capital raising.", "how": "Use the contact form on their website.", "warn": null, "email": null, "ek": null, "src": null, "alt": null, "web": "https://nsqadvisors.com/", "careers": "https://www.nsqadvisors.com/contact-us", "form": "https://www.nsqadvisors.com/contact-us"}, {"n": "Tiro Capital", "disp": "Tiro Capital", "g": "adv", "what": "M&A, corporate finance and restructuring; headquartered in Hong Kong.", "how": "No form either; they list a phone number only.", "warn": null, "email": null, "ek": null, "src": null, "alt": null, "web": "https://tirocapital.com/", "careers": null, "form": null}, {"n": "PrimePartners", "disp": "PrimePartners", "g": "spon", "what": "SGX Catalist sponsor: listings, capital raising and M&A for SMEs.", "how": "Takes internships all year. Email your CV with the subject “Internships”.", "warn": null, "email": "career@ppcf.com.sg", "ek": "careers", "src": "https://www.primepartners.com.sg/careers-experienced-professionals.html", "alt": "enquiry@ppcf.com.sg", "web": "https://www.primepartners.com.sg/", "careers": "https://www.primepartners.com.sg/careers-experienced-professionals.html", "form": null}, {"n": "SAC Capital", "disp": "SAC Capital", "g": "spon", "what": "SGX Catalist sponsor: IPOs, placements, M&A and small-cap research.", "how": "Invites internship enquiries by email or the careers page form.", "warn": null, "email": "careers@saccapital.com.sg", "ek": "careers", "src": "https://www.saccapital.com.sg/sac-capital-careers/", "alt": "enquiry@saccapital.com.sg", "web": "https://www.saccapital.com.sg/", "careers": "https://www.saccapital.com.sg/sac-capital-careers/", "form": null}, {"n": "Baker Tilly", "disp": "Baker Tilly", "g": "acct", "what": "Deal Advisory: due diligence, M&A advice, structuring, valuations.", "how": "Email your CV and their application form to HR.", "warn": null, "email": "hr@bakertilly.sg", "ek": "careers", "src": "https://www.bakertilly.sg/vacancies/assurance-intern", "alt": null, "web": "https://www.bakertilly.sg/", "careers": "https://www.bakertilly.sg/careers/internship", "form": null}, {"n": "BDO", "disp": "BDO", "g": "acct", "what": "Deal Advisory: M&A, transaction support, valuations.", "how": "Email your CV to the careers inbox; vacancies are also on JobStreet.", "warn": null, "email": "career@bdo.com.sg", "ek": "careers", "src": "https://www.bdo.com.sg/en-gb/careers", "alt": null, "web": "https://www.bdo.com.sg/en-gb", "careers": "https://www.bdo.com.sg/en-gb/careers", "form": null}, {"n": "Grant Thornton", "disp": "Grant Thornton", "g": "acct", "what": "Deals Advisory: corporate finance, due diligence, valuations.", "how": "Apply with the online form; questions to the careers inbox.", "warn": null, "email": "career@sg.gt.com", "ek": "careers", "src": "https://www.grantthornton.sg/careers/students-and-graduates/", "alt": null, "web": "https://www.grantthornton.sg/", "careers": "https://www.grantthornton.sg/careers/students-and-graduates/", "form": null}, {"n": "Crowe", "disp": "Acclime (formerly Crowe Singapore)", "g": "acct", "what": "Now part of Acclime: due diligence, valuation and M&A support.", "how": "Acclime’s Singapore careers page had no openings when we checked.", "warn": "Crowe Singapore was bought by Acclime in 2025.", "email": null, "ek": null, "src": null, "alt": null, "web": "https://singapore.acclime.com/", "careers": "https://www.acclime.com/recruitment/singapore/", "form": "https://www.acclime.com/recruitment/singapore/"}, {"n": "Forvis Mazars", "disp": "Forvis Mazars", "g": "acct", "what": "Deals team: M&A advice, due diligence, valuations, restructuring.", "how": "Apply on their Asia careers portal; there’s a Deals Advisory intern track.", "warn": null, "email": null, "ek": null, "src": null, "alt": null, "web": "https://www.forvismazars.com/sg/en", "careers": "https://careers-asia.forvismazars.com/job-offer/internships/", "form": "https://careers-asia.forvismazars.com/job-offer/internships/"}, {"n": "RSM", "disp": "RSM", "g": "acct", "what": "Transaction advisory: due diligence, M&A advice, valuations.", "how": "Apply online to the Transaction Advisory and Valuation intern postings.", "warn": null, "email": null, "ek": null, "src": null, "alt": null, "web": "https://www.rsm.global/singapore/", "careers": "https://www.rsm.global/singapore/careers/join-our-rsm-family-interns", "form": "https://www.rsm.global/singapore/careers/join-our-rsm-family"}, {"n": "Aura Group", "disp": "AURA Group", "g": "fund", "what": "Funds manager whose Capital Solutions arm advises on raising money and M&A.", "how": "Runs an internship programme; apply with the form on their careers page.", "warn": null, "email": "info@aura.co", "ek": "general", "src": "https://www.aura.co/contact-us", "alt": null, "web": "https://www.aura.co/", "careers": "https://www.aura.co/careers", "form": "https://www.aura.co/careers"}, {"n": "GAO Capital", "disp": "GAO Capital", "g": "fund", "what": "A hedge fund manager, not an adviser: runs a multi-strategy fund.", "how": "Career questions go through the form on their Team page.", "warn": "On the tier chart, but it’s an investor, not an M&A boutique.", "email": "info@gao-cap.com", "ek": "general", "src": "https://gao-cap.com/", "alt": null, "web": "https://gao-cap.com/", "careers": "https://gao-cap.com/team", "form": "https://gao-cap.com/team"}, {"n": "Point Hope", "disp": "Point Hope", "g": "fund", "what": "Fund manager; its M&A internship runs with a Japanese corporate advisory institute.", "how": "Send CV and transcript; M&A applicants apply through the partner’s online form. Three months minimum.", "warn": "A fund manager rather than an M&A boutique.", "email": "admin@pointhopegroup.com", "ek": "careers", "src": "https://pointhopegroup.com/contact-point-hope/", "alt": null, "web": "https://pointhopegroup.com/", "careers": "https://pointhopegroup.com/internship-opportunities/", "form": "https://pointhopegroup.com/internship-opportunities/"}, {"n": "Provident Capital Partners", "disp": "Provident Capital Partners", "g": "fund", "what": "Builds and invests in Indonesian businesses: mining, digital infrastructure, energy.", "how": "Apply for its Singapore intern investment analyst role with the form on its careers page.", "warn": "A principal investor, not an adviser.", "email": null, "ek": null, "src": null, "alt": null, "web": "https://www.procap-partners.com/", "careers": "https://www.procap-partners.com/careers", "form": "https://www.procap-partners.com/careers"}, {"n": "NTAN Corporate Advisory", "disp": "nTan Corporate Advisory", "g": "other", "what": "Mainly restructuring, insolvency and forensics; M&A and valuation are smaller.", "how": "Careers page says to email your CV; aimed at experienced hires.", "warn": null, "email": "info57@ntan.com.sg", "ek": "general", "src": "https://www.ntan.com.sg/our_careers.html", "alt": null, "web": "https://www.ntan.com.sg/", "careers": "https://www.ntan.com.sg/our_careers.html", "form": null}, {"n": "Paloe", "disp": "Paloe", "g": "other", "what": "Part-time CFO, fundraising, valuation and exit planning for startups and SMEs.", "how": "Careers page form has an “Intern” option.", "warn": "Closer to CFO services than to M&A.", "email": "enquiry@paloe.com.sg", "ek": "general", "src": "https://www.paloe.com.sg/contact-us/", "alt": null, "web": "https://www.paloe.com.sg/", "careers": "https://www.paloe.com.sg/careers-and-culture/", "form": "https://www.paloe.com.sg/careers-and-culture/"}];
/* the Big 4 deals teams, for the email list (they hire through student portals) */
const DIRECTORY = [["PwC", "Big 4 Corporate Finance", "https://www.pwc.com/sg/en/careers.html"], ["Deloitte", "Big 4 Corporate Finance", "https://www.deloitte.com/southeast-asia/en/careers/students.html"], ["EY", "Big 4 Corporate Finance", "https://www.ey.com/en_sg/careers"], ["KPMG", "Big 4 Corporate Finance", "https://kpmg.com/sg/en/careers.html"]];

const GUIDES = [], QUESTIONS = [], TEMPLATE_FILES = {};   // paid: in prep-full.js only

/* Offr Prepare: shared helpers, the header menus and the router (#quiz, #guidance). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'with', 'from', 'into', 'per']);
const tc = s => String(s).split(' ').map((w, i, a) => (i && !/[.?!:]$/.test(a[i - 1]) && SMALL.has(w.toLowerCase())) ? w.toLowerCase() : /^[a-z]/.test(w) ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
const TODAY = new Date();
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = d => { const x = new Date(d); return `${x.getDate()} ${MONTHS[x.getMonth()]}`; };
const ago = d => { const n = Math.round((TODAY - new Date(d)) / 864e5); return n <= 0 ? 'Posted today' : n === 1 ? 'Posted yesterday' : n < 30 ? `Posted ${n} days ago` : n < 365 ? `Posted ${Math.round(n / 30)} mo ago` : 'Posted over a year ago'; };

/* storage: the quiz result is kept so the CV review knows what you're aiming for */
const STORE = 'offr-prepare-v1';
const store = { get() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } }, set(p) { try { localStorage.setItem(STORE, JSON.stringify({ ...store.get(), ...p })); } catch {} } };

/* logos, as offr-sg.com draws them: the firm's own logo (.logo.img), else its initials on a coloured square */
function logo(name, cls = '', title = true) {
  return OFFR.logo(name).replace('class="logo', 'class="logo' + (cls ? ' ' + cls : '')).replace(/^<span /, title ? `<span title="${esc(name)}" ` : '<span ');
}
/* every page is built like offr-sg.com's: the site's header (build.py), a photo hero with the title centred, bands of content, the site's footer */
const evhero = (h1, lede, extra = '', cls = '') => `<div class="evhero dr${cls ? ' ' + cls : ''}"><div class="wrap" data-up>${h1 ? `<h1 tabindex="-1">${h1}</h1>` : ''}${lede ? `<p class="lede">${lede}</p>` : ''}${extra}</div></div>`;
/* a row from the site's home page: the words on one side, a black-and-white photo with a small card over it on the other */
const featRow = ({ h, p, cta, art, photo, flip }) => `<div class="feat${flip ? ' flip' : ''}"><div class="feat-txt"><h3>${h}</h3><p>${p}</p>${cta || ''}</div><div class="feat-art hb" data-ph="${photo}" aria-hidden="true">${art}</div></div>`;
/* the marked-up bullet, small: on the quiz's last rows and on the CV page */
const miniCV = () => `<div class="mini mcv">
<p class="mcv-r"><b>Summer Analyst, M&amp;A</b><span>Jun – Aug 2026</span></p>
<ul><li class="ok"><span>Built a DCF for the S$45m sale of a logistics firm</span></li>
<li class="bad"><span>Assisted in preparing pitch books for clients</span><em>which part was yours?</em></li>
<li class="meh"><span>Was responsible for the deal tracker</span></li></ul></div>`;
const view = (name, html) => html;   // the site already has a section per view

/* the job tracker snapshot, sorted into the same paths as the quiz */
const RX = {
  skip: /audit|assurance|compliance|\bkyc\b|operations|middle office|investor relations|treasury|risk|business excellence|business finance|(?<!corporate )\bfinance\b.*intern|intern.*(?<!corporate )\bfinance\b|\btax\b|communication/i,
  PB: /private bank|wealth|advisor program/i,
  ER: /equity research|fundamental research|equity strategy|research analyst|holt/i,
  ST: /trad(e|ing|er)|\bsales\b|\bs&t\b|markets|ficc|quant|dealing|xva|commodit|execution/i,
  IB: /investment bank|global banking|corporate finance|m&a|merger|\bdeals?\b|transaction|capital markets|\bdcm\b|\becm\b|leveraged|financial institutions|advisory|diligence|valuation|coverage/i,
  VC: /venture/i,
  PE: /private equity|private credit|direct invest|co-invest|buyout|infrastructure|private markets|real estate invest|private real estate/i
};
const KIND_OF = {}; for (const k in KIND) for (const f of KIND[k]) KIND_OF[f] = k;
function rolePath(r) {
  const t = r.title, k = KIND_OF[r.firm];
  if (RX.PB.test(t)) return 'PB';
  if (RX.skip.test(t) && !/market risk/i.test(t)) return '';
  if (k === 'ST') return 'ST';
  if (RX.ER.test(t) && k !== 'AM') return 'ER';
  if (RX.ST.test(t) && !/investment/i.test(t)) return 'ST';
  if (RX.IB.test(t)) return 'IB';
  if (r.firm === 'Macquarie Capital' && /^analyst$/i.test(t)) return 'IB';
  if (RX.VC.test(t) || k === 'VC') return 'VC';
  if (RX.PE.test(t)) return 'PE';
  if (k === 'AM') return /invest|research|strategy|analyst|economist|portfolio|fund|^(summer |off-cycle )?intern(ship)?$/i.test(t) ? 'AM' : '';
  if (k === 'PE') return /invest|analyst|intern/i.test(t) ? 'PE' : '';
  if (r.sec && ['IB', 'PE', 'ER', 'ST', 'PB'].includes(r.sec)) return r.sec;
  return '';
}

const TIER_OF = {}; LADDER.forEach(([n, t]) => { TIER_OF[n] = t; });
const ALIAS = { 'Dymon': 'Dymon Asia', 'Ivory Capital Asia': 'Ivory Capital' };
const tierOf = name => TIER_OF[name] || TIER_OF[ALIAS[name]] || 0;
const typeLabel = r => r.type === 'Internship' ? 'Internship' : r.type;
/* one open role, ruled like the Job Tracker's list */
function roleRow(r) {
  return `<li><a class="jrow" href="${esc(r.url)}" target="_blank" rel="noopener">${logo(r.firm)}<div><b>${esc(r.title)}</b><p>${esc(r.firm)} &middot; ${esc(typeLabel(r))} &middot; ${esc(ago(r.posted))}</p></div><span class="go">Apply <i class="ic ic-ext" aria-hidden="true"></i></span></a></li>`;
}

/* ---- motion, as on offr-sg.com ---- */
/* smooth scrolling (Lenis, loaded from unpkg as the site does); with reduced motion, or if it doesn't load, the page scrolls natively */
const lenis = OFFR.lenis;
const toTop = () => lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
const topH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 0;
function goTo(el, gap = 0) {
  if (!el) return;
  const off = -(topH() + gap);
  if (lenis) { lenis.resize();   // it may not have measured content that was just drawn
    lenis.scrollTo(el, { offset: off, duration: 1.1 }); }
  else {   // match Lenis, which also counts the page's scroll-padding and the element's scroll-margin
    const pad = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + off - pad, behavior: RM() ? 'auto' : 'smooth' });
  }
}
/* blocks fade up 30px the first time they scroll into view, a short stagger within a group: the children of any [data-up] */
const upIO = 'IntersectionObserver' in window && !RM() ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('up-in'); upIO.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' }) : null;
/* hero titles rise word by word, each word from behind its own line */
function splitHero(root = document) {
  if (RM()) return;
  $$('.prep .evhero h1:not(.ws)', root).forEach(h => {
    if (h.children.length || !h.textContent.trim()) return;
    const t = h.textContent.trim();
    h.setAttribute('aria-label', t);
    h.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--w:${i}">${esc(w)}</span></span>`).join(' ');
    h.classList.add('ws');
  });
}
/* the hero photo scrolls a little slower than the page */
let pxRaf = 0;
function heroPx() {
  pxRaf = 0;
  $$('.evhero.dr').forEach(h => { const r = h.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; h.style.setProperty('--py', Math.max(0, Math.min(-r.top * .14, r.height * .07)).toFixed(1) + 'px'); });
}
if (!RM()) addEventListener('scroll', () => { if (!pxRaf) pxRaf = requestAnimationFrame(heroPx); }, { passive: true });
function reveal(root = document) {
  splitHero(root);
  if (!upIO) return;
  $$('[data-up]>*:not(.up)', root).forEach(el => { el.style.setProperty('--i', [...el.parentNode.children].indexOf(el) % 4); el.classList.add('up'); upIO.observe(el); });
}
/* a change of view cross-fades: the old one fades out fast, the new one fades in and rises 8px (the site's View Transition) */
function swap(fn) {
  if (RM() || !document.startViewTransition || document.hidden) return fn();
  document.startViewTransition(fn).ready.catch(() => {});
}
/* numbers count up when they first show */
function countUp(el, to, d = 900) {
  if (!el) return;
  if (RM()) { el.textContent = to; return; }
  const t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1 && el.isConnected) requestAnimationFrame(f); };
  el.textContent = 0; requestAnimationFrame(f);
  setTimeout(() => { if (el.isConnected) el.textContent = to; }, d + 400);   // in case frames are paused, as in a background tab
}

/* small things */
const toast = msg => OFFR.toast(msg);
async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); } catch {} ta.remove();
  }
  if (btn) { btn.classList.add('copied'); setTimeout(() => btn.classList.remove('copied'), 1400); }
  toast('Copied');
}

/* the header's height, for things that stick below it (it's taller when the menu wraps, and scrolls away on phones) */
function setTopH() { const t = $('.top'); document.documentElement.style.setProperty('--top-h', (t && getComputedStyle(t).position === 'sticky' ? t.offsetHeight : 0) + 'px'); }
addEventListener('resize', setTopH);
setTopH();

/* links between the views */
const LINK = { quiz: '#quiz', guidance: '#cv', library: '#library' };
const VIEWS = {};
let current = '';
const HOST = () => document.getElementById('prep-' + current);


/* ---------------- Career Quiz ----------------
   Ten questions: seven on how you like to work (each answer moves six traits), three on where you are now.
   Each path has a trait profile; your fit is how close your traits sit to it, plus a nudge from answers that point
   straight at one path. The result explains itself from your own answers, then turns where you are into next steps. */

const TRAITS = [
  { k: 'pace', name: 'Deadline Intensity', lo: 'Steady weeks', hi: 'Sprints, late nights' },
  { k: 'people', name: 'Clients and Selling', lo: 'Behind the scenes', hi: 'Front of the room' },
  { k: 'markets', name: 'Live Markets', lo: 'Slow-moving problems', hi: 'Prices every second' },
  { k: 'view', name: 'Making the Call', lo: 'Carry out the plan', hi: 'Own the decision' },
  { k: 'horizon', name: 'Time Horizon', lo: 'Today', hi: 'Years' },
  { k: 'craft', name: 'Detail and Polish', lo: 'Good enough, fast', hi: 'Every number checked' }
];
// profiles in TRAITS order: pace, people, markets, view, horizon, craft
const PATHS = {
  IB: { name: 'Investment Banking', short: 'IB', prof: [.95, .5, .25, .3, .3, .95],
    what: 'Advising companies on selling themselves, buying others and raising money. You build the models and the pages; senior bankers win and run the deals.',
    fitLine: 'Those answers match the long hours and attention to detail that banking needs.',
    week: ['Updating a model for a company being sold', 'Building a buyer list and pulling comparable deals', 'Turning numbers into pages the MD can present'],
    hard: 'Live deals run late and without warning, and much of the first year is checking numbers and formatting pages. You advise; the client decides.',
    route: 'A common route: a boutique or Big 4 deals internship, then a middle-market bank, then a bulge-bracket or elite-boutique summer in your penultimate year.',
    test: 'Technical interviews: walk me through a DCF, enterprise value versus equity value, how the three statements link.',
    firms: ['Goldman Sachs', 'J.P. Morgan', 'DBS', 'Lazard', 'Rothschild & Co', 'HSBC', 'Jefferies', 'Houlihan Lokey', 'PwC', 'Abacus Capital'],
    alt: 'Advising on deals, with long hours and a lot of modelling.' },
  PE: { name: 'Private Equity', short: 'PE', prof: [.8, .4, .2, .85, .95, .75],
    what: 'Buying stakes in companies, helping run them better for three to seven years, then selling.',
    fitLine: 'Those answers point to investing: you want to make the decision, not advise on it.',
    week: ['Screening companies against the fund’s criteria', 'Building a returns model for a possible buyout', 'Writing up why the fund should or shouldn’t invest'],
    hard: 'There are very few student seats, and most analysts in Singapore join after two years of banking. Deals die often; you can spend weeks on a company you never buy.',
    route: 'The usual path is two years in investment banking, then private equity. Off-cycle internships at funds and family offices are the student way in, and the tracker lists many.',
    test: 'A paper LBO, a case on a real company, and “would you invest?” judgement questions.',
    firms: ['KKR', 'PAG', 'Partners Group', 'Warburg Pincus', 'TPG', 'Navis Capital', 'Ardian', 'L Catterton', 'CVC Capital Partners', 'General Atlantic'],
    alt: 'Investing in private companies and holding them for years.' },
  VC: { name: 'Venture Capital', short: 'VC', prof: [.45, .9, .15, .8, .85, .25],
    what: 'Backing young companies before they’re proven. Less modelling, more judgement about founders and markets, and a lot of conversations.',
    fitLine: 'Those answers fit early-stage investing, which is mostly judging founders and their markets.',
    week: ['Meeting founders and writing up their pitch', 'Sizing a market from scratch', 'A short memo on a very young company'],
    hard: 'Teams are tiny and hiring runs on networks. Your calls take years to prove right or wrong, and early pay trails banking.',
    route: 'Off-cycle internships at Singapore funds, startup operating experience, or a few years in banking or consulting first. A sharp view on one sector beats a perfect model.',
    test: 'Pitch a startup you’d back and why, size a market, and often a take-home investment memo.',
    firms: ['Vertex Holdings', 'Insignia Ventures Partners', 'Openspace Ventures', 'B Capital', 'SG Growth Capital', 'SoftBank Investment Advisers', 'Velocity Ventures'],
    alt: 'Backing early-stage companies, with less modelling and more time with founders.' },
  ER: { name: 'Equity Research', short: 'ER', prof: [.6, .45, .7, .85, .45, .9],
    what: 'Covering a set of listed companies, building their earnings models and publishing a view: buy, hold or sell.',
    fitLine: 'Those answers fit research: forming a view and backing it with analysis.',
    week: ['Updating an earnings model after results', 'Writing a note on whether a stock is mispriced', 'Calling management or industry contacts'],
    hard: 'Results seasons are intense and teams are small. Your calls are public, and some of them will be wrong in front of clients.',
    route: 'Research internships at regional brokers and banks. A written stock pitch is the usual test, so have one ready before you apply.',
    test: 'A stock pitch, an earnings model and often a timed writing test.',
    firms: ['Morgan Stanley', 'DBS', 'Maybank', 'J.P. Morgan', 'UOB', 'CGS International', 'CLSA'],
    alt: 'Analysing listed companies and publishing a view on them, with busy results seasons.' },
  ST: { name: 'Sales & Trading', short: 'S&T', prof: [.85, .75, .95, .4, .1, .3],
    what: 'Making markets and serving clients in bonds, currencies, rates and equities, at banks or at proprietary trading firms.',
    fitLine: 'Those answers fit markets work: quick decisions and results you see every day.',
    week: ['Reading overnight news before the open', 'Pricing products and answering clients live', 'Tracking positions and P&L through the day'],
    hard: 'Early starts and a P&L that judges you daily. Trading firms test mental maths and probability hard, under a clock.',
    route: 'Bank summer programmes in the penultimate year. Trading firms such as Optiver and Jump run their own internships with numerical tests and market-making games.',
    test: 'Mental maths, probability puzzles, “pitch me a trade”, and what moved markets this week.',
    firms: ['J.P. Morgan', 'Citi', 'Goldman Sachs', 'Standard Chartered', 'OCBC', 'Optiver', 'Jump Trading', 'Hudson River Trading', 'Flow Traders'],
    alt: 'Pricing and trading in live markets, with clients on the phone.' },
  AM: { name: 'Hedge Funds & Asset Management', short: 'HF/AM', prof: [.65, .25, .85, .95, .6, .5],
    what: 'Investing in listed markets for a fund: finding mispriced stocks or bonds, sizing positions, and being measured on returns.',
    fitLine: 'Those answers fit public-markets investing: forming a view and deciding how much to put behind it.',
    week: ['Digging into a company before its results', 'Arguing a position with the portfolio manager', 'Watching how your ideas did against the market'],
    hard: 'Very few student seats; most people join from research, banking or a graduate programme. Performance is visible and unforgiving.',
    route: 'Investment internships at sovereign funds, asset managers and some hedge funds in Singapore, plus a strong stock pitch. Research internships are a common first step.',
    test: 'A stock pitch you can defend under questioning, portfolio questions and markets knowledge.',
    firms: ['GIC', 'Point72', 'Schonfeld', 'Balyasny Asset Management', 'Fullerton Fund Management', 'BlackRock', 'Allianz Global Investors'],
    alt: 'Investing in listed markets and being measured on returns.' },
  PB: { name: 'Private Banking & Wealth', short: 'PB', prof: [.45, .95, .6, .35, .85, .5],
    what: 'Looking after wealthy families’ money: investment ideas, portfolio reviews and relationships that last years. Singapore is one of the world’s biggest centres for it.',
    fitLine: 'Those answers fit private banking, where long client relationships matter most.',
    week: ['Preparing portfolio reviews for client meetings', 'Researching products and investment ideas', 'Sitting in on meetings with relationship managers'],
    hard: 'Later on you’re measured on the money you bring in. Trust takes years to build, and markets will test it.',
    route: 'Graduate and analyst programmes at private banks, and internships supporting relationship managers. Mandarin, Bahasa or another regional language is a real edge.',
    test: 'Markets questions, a client role-play, and “pitch me an investment for this client”.',
    firms: ['UBS', 'J.P. Morgan', 'DBS', 'Citi', 'OCBC', 'Union Bancaire Privée', 'Crossinvest (Asia)'],
    alt: 'Managing money for wealthy clients over long relationships.' }
};
const PKEYS = Object.keys(PATHS);

const QS = [
  { part: 'How You Work', short: 'The 11pm deck', q: 'It’s 11pm. The deck goes to the client at 8am and one number doesn’t tie. What do you do?', o: [
    { t: 'Stay until it ties, then fix the fonts while I’m at it', d: { pace: 2, craft: 2 }, why: 'you’d stay late until the number ties' },
    { t: 'Ask whether the client will even read that page', d: { view: 2, craft: -1 }, why: 'you’d ask whether the page matters at all' },
    { t: 'Flag it, suggest a fix and go home. I’m sharper at 7am', d: { pace: -1, horizon: 1 }, why: 'you’d protect your sleep over the deadline' },
    { t: 'Call the client first thing and walk them through it myself', d: { people: 2, pace: 1 }, why: 'you’d rather explain it to the client yourself' }] },
  { part: 'How You Work', short: 'Your scoreboard', q: 'Which scoreboard would you rather be judged on?', o: [
    { t: 'Deals closed this year, with my name on them', d: { pace: 1, craft: 1 }, p: { IB: 1 }, why: 'you want deals closed with your name on them' },
    { t: 'What the companies I picked are worth in five years', d: { horizon: 2, view: 1 }, p: { PE: 1 }, why: 'you’d be judged on what your picks are worth years later' },
    { t: 'Today’s P&L, marked at the close', d: { markets: 2, pace: 1, horizon: -2 }, p: { ST: 1 }, why: 'you like a score that updates every day' },
    { t: 'How many clients trust me with more of their money', d: { people: 2, horizon: 1 }, p: { PB: 1 }, why: 'you’d measure yourself by how much clients trust you' }] },
  { part: 'How You Work', short: 'A free afternoon', q: 'A free afternoon. Which rabbit hole wins?', o: [
    { t: 'Why a listed company’s margins fell, and whether the market has noticed', d: { view: 2, markets: 1 }, p: { ER: 1, AM: 1 }, why: 'you’d dig into why a stock might be mispriced' },
    { t: 'A startup nobody’s heard of yet, and the founders behind it', d: { people: 1, view: 1, horizon: 1 }, p: { VC: 2 }, why: 'unproven startups and their founders pull you in' },
    { t: 'How the next Fed move ripples through rates, currencies and stocks', d: { markets: 2 }, p: { ST: 1 }, why: 'you follow how one move ripples across markets' },
    { t: 'How a family business could double if someone ran it properly', d: { horizon: 2, view: 1 }, p: { PE: 1 }, why: 'you think about how a business could be run better' }] },
  { part: 'How You Work', short: 'Your weeks', q: 'How do you want your weeks to feel?', o: [
    { t: 'Sprints: a few brutal weeks, then it’s signed and done', d: { pace: 2, horizon: -1 }, why: 'you like intense sprints that end in a signature' },
    { t: 'Market hours: early start, flat out all day, done at the close', d: { markets: 1, pace: 1, horizon: -1 }, why: 'you want flat-out days that end at the close' },
    { t: 'Steady: deep work most days, busy weeks around results', d: { pace: -1, view: 1, craft: 1 }, p: { ER: 2 }, why: 'you want steady, deep work' },
    { t: 'Out and about: meetings and coffees with new people every week', d: { people: 2, pace: -1 }, why: 'you want a week full of new people' }] },
  { part: 'How You Work', short: 'The compliment', q: 'Which compliment would you most like to hear?', o: [
    { t: 'Your work is flawless. I didn’t have to check it', d: { craft: 2 }, why: 'you want your work to need no checking' },
    { t: 'You called that before anyone else', d: { view: 2, markets: 1 }, p: { ER: 1 }, why: 'you want to be the one who called it' },
    { t: 'Clients keep asking for you by name', d: { people: 2 }, why: 'you want clients asking for you by name' },
    { t: 'You stayed calm when everything was moving', d: { markets: 1, pace: 1 }, why: 'you’d like to be known for staying calm when everything moves' }] },
  { part: 'How You Work', short: 'S$10,000 to invest', q: 'You’re given S$10,000 to invest for someone else. You…', o: [
    { t: 'Spend a week on one stock and put most of it there', d: { view: 2, markets: 1 }, p: { AM: 1 }, why: 'you’d back one idea you’d researched hard' },
    { t: 'Back a founder I believe in, at an early stage', d: { horizon: 1, people: 1, view: 1 }, p: { VC: 1 }, why: 'you’d back a founder you believe in' },
    { t: 'Trade the news: small sizes, in and out, tight stops', d: { markets: 2, horizon: -2, pace: 1 }, p: { ST: 1 }, why: 'you’d trade the news' },
    { t: 'Ask what they need it for first, then build a mix that fits', d: { people: 2, horizon: 1, view: -1, markets: 1 }, p: { PB: 2 }, why: 'you’d start from what the client needs' }] },
  { part: 'How You Work', short: 'Why you’d quit', q: 'What would make you quit after two years?', o: [
    { t: 'Never seeing what happens after the deal closes', d: { horizon: 2 }, p: { PE: 1 }, why: 'you want to see what happens after the deal' },
    { t: 'Being stuck behind a spreadsheet all day', d: { people: 2, craft: -1 }, why: 'you don’t want to live in spreadsheets' },
    { t: 'Never having my own calls proven right or wrong', d: { view: 2, markets: 1 }, p: { AM: 1 }, why: 'you want your calls proven right or wrong' },
    { t: 'Learning too slowly. I want the steepest curve going', d: { pace: 2, craft: 1 }, p: { IB: 1 }, why: 'you want the steepest learning curve going' }] },
  { part: 'Where You Are', id: 'year', short: 'Year of study', q: 'Where are you in your studies?', hint: 'Penultimate is the year before your final year. Pick it even if it’s also your second year.', o: [
    { t: 'First year', v: 'y1' }, { t: 'Second year', v: 'y2' }, { t: 'Penultimate year', v: 'pen' }, { t: 'Final year', v: 'final' }, { t: 'Graduated', v: 'grad' }] },
  { part: 'Where You Are', id: 'exp', short: 'Experience so far', q: 'Your finance experience so far?', hint: 'Pick the highest you’ve done. Logos are examples.', o: [
    { t: 'None yet', v: 'none' },
    { t: 'A boutique or a Big 4 deals team', v: 't1', logos: ['Abacus Capital', 'PwC', 'Reciprocus International'] },
    { t: 'A middle-market bank or adviser', v: 't2', logos: ['HSBC', 'Jefferies', 'DBS'] },
    { t: 'A bulge bracket or elite boutique', v: 't3', logos: ['J.P. Morgan', 'Goldman Sachs', 'Lazard'] },
    { t: 'A fund or investment firm', v: 'buy', logos: ['GIC', 'Point72', 'KKR'] }] },
  { part: 'Where You Are', id: 'dcf', short: 'The DCF', q: 'Could you walk someone through a DCF right now?', hint: 'A DCF values a company from the cash it will make. It’s a standard question in banking technical interviews.', o: [
    { t: 'Yes, without notes', v: 'yes' }, { t: 'Roughly', v: 'some' }, { t: 'Not yet', v: 'no' }] }
];
const NWORK = QS.filter(q => !q.id).length;

/* Offr's own events, matched to paths. offr-sg.com/#events lists none as of 7 Dec 2026 (its EVENTS list is empty and the
   page says Coming Soon), so none are shown here. Add them back in this shape when the site lists them again:
   { date: '2027-01-09', title: 'Technicals for Boutique M&A Interviews', place: 'Central, 10am–1pm', for: ['IB', 'PE'], note: '…' } */
const EVENTS = [];
/* the date of the next listed event that matches, for a Next Steps line; empty when none is listed */
const evWhen = (rx, label) => { const e = EVENTS.find(e => rx.test(e.title) && new Date(e.date) >= new Date(TODAY.toDateString())); return e ? `${fmtDate(e.date)}, ${label}` : ''; };

/* ---- scoring ---- */
function traitScores(ans, partial) {
  const sum = {}, lo = {}, hi = {};
  TRAITS.forEach(({ k }) => { sum[k] = lo[k] = hi[k] = 0; });
  QS.slice(0, NWORK).forEach((q, i) => {
    if (partial && ans[i] == null) return;
    TRAITS.forEach(({ k }) => { const v = q.o.map(o => o.d[k] || 0); lo[k] += Math.min(...v); hi[k] += Math.max(...v); });
    const o = q.o[ans[i]]; if (o) for (const k in o.d) sum[k] += o.d[k];
  });
  return Object.fromEntries(TRAITS.map(({ k }) => [k, hi[k] - lo[k] ? (sum[k] - lo[k]) / (hi[k] - lo[k]) : partial ? .5 : 0]));
}
function fits(ans, partial) {
  const tr = traitScores(ans, partial);
  const out = PKEYS.map(p => {
    const prof = PATHS[p].prof;
    const d = Math.sqrt(TRAITS.reduce((s, { k }, i) => s + (tr[k] - prof[i]) ** 2, 0) / TRAITS.length);
    const bonus = QS.slice(0, NWORK).reduce((s, q, i) => s + ((q.o[ans[i]] || {}).p?.[p] || 0), 0);
    const raw = 1 - d / .55 + bonus * .045;
    return { p, d, bonus, pct: Math.max(12, Math.min(98, Math.round(40 + 72 * raw))) };
  }).sort((a, b) => b.pct - a.pct || a.d - b.d);
  return { tr, list: out };
}
function whyFor(p, ans) {
  const prof = PATHS[p].prof;
  return QS.slice(0, NWORK).map((q, i) => {
    const o = q.o[ans[i]]; if (!o) return null;
    const s = TRAITS.reduce((a, { k }, j) => a + (o.d[k] || 0) * (prof[j] - .5), 0) + .6 * (o.p?.[p] || 0);
    return { s, why: o.why, i };
  }).filter(x => x && x.s > .15).sort((a, b) => b.s - a.s).slice(0, 3).sort((a, b) => a.i - b.i);
}
const GAP = {
  pace: ['The job has more late nights than your answers suggest you want.', 'The job runs at a steadier pace than you said you like.'],
  people: ['The job has more client contact than you said you want.', 'The job has less client contact than you said you want.'],
  markets: ['The job follows live markets more closely than you said you’d like.', 'The job follows live markets less than you’d like.'],
  view: ['The job expects you to make and defend your own calls.', 'Early on, you mostly carry out other people’s decisions.'],
  horizon: ['Results take longer to show than you said you’d like.', 'Results are judged sooner than you tend to think.'],
  craft: ['Every number gets checked, and small errors get noticed.', 'Speed counts for more than the polish you said you care about.']
};
function gapsFor(p, tr, why = []) {
  const prof = PATHS[p].prof, quoted = why.map(w => QS[w.i].o[QZ.a[w.i]]);
  return TRAITS.map(({ k }, i) => ({ k, diff: tr[k] - prof[i] })).filter(g => Math.abs(g.diff) > .3 && !quoted.some(o => (o.d[g.k] || 0) * g.diff < 0))
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)).slice(0, 2).map(g => GAP[g.k][g.diff < 0 ? 0 : 1]);
}

/* how your answers sit against a path, trait by trait: [you sit lower than the job, you sit higher] */
const LEAN = {
  pace: ['You want steadier weeks than it runs', 'You like more intensity than it asks for'],
  people: ['You lean more behind the scenes', 'You want more time with clients than it gives'],
  markets: ['You prefer slower-moving problems', 'You want more live markets than it has'],
  view: ['You’d rather carry out the plan', 'You want to make more of the calls'],
  horizon: ['You want to see results sooner', 'You think longer term than it does'],
  craft: ['You lean towards good enough, fast', 'You care about polish more than it rewards']
};

/* ---- what to do next: where you are, what's open, and the time of year ---- */
const openFor = (p, type) => ROLES.filter(r => r.path === p && (!type || r.type === type));
function seasonLine() {
  const m = TODAY.getMonth();
  if (m >= 9 || m <= 1) return 'Right now, banks and funds are hiring off-cycle interns for January to June. Most bulge-bracket summer programmes for next year have closed or are interviewing.';
  if (m <= 5) return 'Right now, firms are hiring off-cycle interns for July to December, and summer programmes for next year open from around July.';
  return 'Right now, summer programmes for next year are opening (applications run roughly July to October), and off-cycles for January to June hire soon after.';
}
function moves(p, year, exp, dcf) {
  const n = t => openFor(p, t).length, early = year === 'y1' || year === 'y2', late = year === 'final' || year === 'grad';
  const cv = { h: 'Get your CV marked up', p: 'Upload it to see which lines to fix and which tier of firm to apply to next.', link: LINK.guidance, lt: 'Check My CV' };
  const tech = { h: 'Get your technicals solid', p: 'Work through accounting, enterprise value and the DCF in the Resource Library. Answer each question out loud before you open the answer.', when: evWhen(/Technicals/, 'Technicals Workshop'), link: '#library', lt: 'Start the Learning Path' };
  const timing = early
    ? { h: 'Do an off-cycle before your penultimate year', p: 'An internship on your CV makes summer interviews much more likely. Boutiques and funds hire off-cycle interns all year.' }
    : late
      ? { h: 'Go for graduate roles and off-cycles', p: `${n('Graduate') ? `${plural(n('Graduate'), 'graduate role')} for this path ${n('Graduate') === 1 ? 'is' : 'are'} open in the tracker.` : `${plural(ROLES.filter(r => r.type === 'Graduate').length, 'graduate role')} across all paths are in the tracker.`} An off-cycle can bridge you to a full-time offer.`, link: '#tracker', lt: 'Browse Roles', ext: 1 }
      : n('Summer')
        ? { h: 'Apply for what’s still open for the summer', p: `${plural(n('Summer'), 'summer role')} for this path ${n('Summer') === 1 ? 'is' : 'are'} open in the tracker. Pair summer applications with an off-cycle.`, link: '#tracker', lt: 'Browse Roles', ext: 1 }
        : { h: 'Apply for off-cycles now', p: `${n('Off-Cycle') ? `${plural(n('Off-Cycle'), 'off-cycle role')} for this path ${n('Off-Cycle') === 1 ? 'is' : 'are'} open in the tracker.` : 'Off-cycle roles for this path open through the year.'} An off-cycle now makes next year’s summer interviews easier to get.`, link: '#tracker', lt: 'Browse Roles', ext: 1 };
  if (p === 'IB') {
    const first = {
      none: { h: 'Land a first deals internship', p: 'Boutiques and Big 4 deals teams take students with no experience. Most boutiques hire by email rather than job portals, and the CV check lists who to email.', link: LINK.guidance, lt: 'See Who to Email' },
      t1: { h: 'Aim for the middle market next', p: 'With boutique experience, the next tier is HSBC, Jefferies, Macquarie, Houlihan Lokey or a local bank’s IB team. A second boutique with live deals also works.', link: LINK.guidance, lt: 'See Where You Stand' },
      t2: { h: 'Go for bulge bracket and elite boutiques', p: 'With middle-market experience you’re in range for J.P. Morgan, Goldman Sachs, Morgan Stanley, Lazard, Evercore and Rothschild. Put your deals first on your CV.', link: LINK.guidance, lt: 'See Where You Stand' },
      t3: { h: 'Convert the return offer', p: 'Ask early what it takes to convert, and keep one or two other applications going as a backup.' },
      buy: { h: 'Use your fund experience to aim higher', p: 'Banks often count an internship at a well-known fund like middle-market experience, so bulge brackets and elite boutiques are in range. It isn’t a fixed rule: it depends on the fund and on whether you worked on deals, so keep a few middle-market applications as a backup. Expect to be asked why you want to advise rather than invest.', link: LINK.guidance, lt: 'See Where You Stand' }
    }[exp];
    return [first, exp === 't3' ? { h: 'Think two years ahead', p: 'Some large funds start recruiting analysts in their first banking year. Be ready to talk through every deal you worked on.' } : timing, dcf === 'yes' ? cv : tech];
  }
  const own = {
    PE: [exp === 'none'
      ? { h: 'Start in deals', p: 'Banking first is the usual way into private equity in Singapore. Boutique or Big 4 deals experience also helps you land fund off-cycles.', link: LINK.guidance, lt: 'See Who to Email' }
      : { h: 'Apply to fund internships now', p: n() ? `${plural(n(), 'private equity role')} ${n() === 1 ? 'is' : 'are'} open in the tracker, at large funds and at smaller funds and family offices.` : 'Funds and family offices hire interns off-cycle. Check the tracker each week.', link: '#tracker', lt: 'Browse Roles', ext: 1 },
      { h: 'Learn the paper LBO', p: 'Funds test whether you can work out returns on paper, without a model. The paper LBO in Technicals Practice shows where the return comes from as you change each input.', when: evWhen(/LBO/, 'Paper LBO Workshop'), link: '#tools/paper-lbo', lt: 'Open the Paper LBO' }],
    VC: [{ h: 'Pick a sector and write memos', p: 'Write one-page memos on three Southeast Asian startups you’d back, and why. They’re good interview preparation, and you can attach one to a cold email.', link: '#library/guide/pe-vs-vc', lt: 'How PE and VC Differ' },
      { h: 'Apply to fund internships', p: `${plural(n(), 'venture role')} ${n() === 1 ? 'is' : 'are'} open in the tracker. Many funds also hire interns off-cycle and through referrals.`, link: '#tracker', lt: 'Browse Roles', ext: 1 }],
    ER: [{ h: 'Write a stock pitch', p: 'Pick a listed company in Singapore or the region, build a simple earnings model, and write a two-page buy or sell note.', when: evWhen(/Stock Pitch/, 'Stock Pitch Workshop'), link: '#library/guide/first-stock-pitch', lt: 'Read the Stock Pitch Guide' },
      { h: 'Apply to research internships', p: `${plural(n(), 'research role')} ${n() === 1 ? 'is' : 'are'} open in the tracker, and regional brokers take off-cycle interns too.`, link: '#tracker', lt: 'Browse Roles', ext: 1 }],
    ST: [{ h: 'Train mental maths and probability', p: 'Trading firms test both under time pressure. Practise a little every day for a month before you apply.', link: '#library/questions/mental-maths-and-probability', lt: 'Practise the Questions' },
      { h: 'Follow three markets closely', p: `Explain what moved rates, currencies and one stock market this week, and pitch a trade. ${plural(n(), 'markets role')} ${n() === 1 ? 'is' : 'are'} open in the tracker.`, link: '#tracker', lt: 'Browse Roles', ext: 1 }],
    AM: [{ h: 'Build a pitch you can defend', p: 'One stock, one page, and a clear reason the market has it wrong. Interviewers will question it in detail.', when: evWhen(/Stock Pitch/, 'Stock Pitch Workshop'), link: '#library/guide/hedge-fund-pitch', lt: 'Pitching to a Hedge Fund' },
      { h: 'Keep a record of your calls', p: `Log your ideas with dates, right and wrong. ${plural(n(), 'investing role')} ${n() === 1 ? 'is' : 'are'} open in the tracker now.`, link: '#tracker', lt: 'Browse Roles', ext: 1 }],
    PB: [{ h: 'Look at the graduate programmes', p: `Private banks hire into analyst and advisor programmes. ${plural(n(), 'wealth role')} ${n() === 1 ? 'is' : 'are'} open in the tracker.`, link: '#tracker', lt: 'Browse Roles', ext: 1 },
      { h: 'Use your languages', p: 'Mandarin, Bahasa or another regional language is valued by clients here. Put it near the top of your CV, with your level.', link: '#library/guide/private-banking-analyst', lt: 'Read the Guide' }]
  }[p];
  return [...own, early ? timing : cv];
}

/* ---- view ---- */
const QZ = { i: 0, a: [] };
(() => { const s = store.get().quiz; if (s && Array.isArray(s.a)) { QZ.a = s.a.slice(0, QS.length); QZ.i = Math.min(QZ.a.length, QS.length); } })();
const save = () => store.set({ quiz: { a: QZ.a, at: Date.now() } });
const done = () => QZ.a.length >= QS.length && QZ.a.every(v => v != null);
const prof = () => { const at = id => { const i = QS.findIndex(q => q.id === id); return QS[i].o[QZ.a[i]]?.v; }; return { year: at('year'), exp: at('exp'), dcf: at('dcf') }; };
function quizResult() { if (!done()) return null; const f = fits(QZ.a); return { ...f, top: f.list[0].p, ...prof() }; }

/* the page, laid out like the site's own #quiz: the photo hero, one question at a time below it, and what to do next.
   The hero turns into the result when you finish. */
function quizPage() {
  if ($('#qbox')) return;
  HOST().innerHTML = view('quiz', `<div id="qhero"></div>
<div id="qbox"></div>
<div id="after"></div>`);
}
const QHERO = () => evhero('Which Part of Finance Fits You?', 'Ten questions about how you like to work and where you are in your degree. About three minutes.', '', 'slim');
VIEWS.quiz = (rest, changed) => {
  const first = changed || !$('#qbox');
  if (changed) HOST().innerHTML = '';
  // which question (or the result) is settled now, so a fast answer during the cross-fade isn't undone when it lands
  let res = null;
  if (rest[0] === 'result' && done()) res = [rest[1]];
  else if (rest[0] === 'q' && rest[1] != null) QZ.i = Math.max(0, Math.min(+rest[1] || 0, QS.length - 1, QZ.a.length));
  else if (done()) res = [null];
  else QZ.i = Math.min(QZ.a.length, QS.length - 1);
  const draw = () => { quizPage(); res ? renderResult(res[0], first) : renderQ(first); };
  first ? draw() : swap(draw);
};

/* ---- one question ---- */
function renderQ(first) {
  const Q = QS[QZ.i], sel = QZ.a[QZ.i], N = QS.length, box = $('#qbox'), K = 'ABCDE';
  if (!$('#qhero .qh-q')) { $('#qhero').innerHTML = QHERO(); $('#qhero .evhero').classList.add('qh-q'); $('#after').innerHTML = afterHTML(); }
  box.setAttribute('aria-live', 'polite');
  box.innerHTML = `<div class="band qband"><div class="wrap"><div class="qapp${first ? ' qa-in' : ''}">
<div class="qcard">
<div class="qprog"><span class="qcount">Question ${QZ.i + 1} of ${N}<span> · ${esc(Q.part)}</span></span><span class="qnav">${QZ.i > 0 ? '<button type="button" class="linkbtn" data-qz="back"><i class="ic ic-back" aria-hidden="true"></i> Back</button>' : ''}${sel != null ? '<button type="button" class="linkbtn" data-qz="next">Next <i class="ic ic-go" aria-hidden="true"></i></button>' : ''}</span></div>
<div class="qsegs" role="group" aria-label="Questions">${QS.map((q, i) => `<button type="button" data-qgo="${i}" class="${i === QZ.i ? 'now' : QZ.a[i] != null ? 'ans' : ''}" title="${i + 1}. ${esc(q.short)}" aria-label="Question ${i + 1}: ${esc(q.short)}"${i === QZ.i ? ' aria-current="step"' : ''}${i > QZ.a.length ? ' disabled' : ''}></button>`).join('')}</div>
<h2 tabindex="-1" id="qh">${esc(tc(Q.q))}</h2>${Q.hint ? `<p class="qhint">${esc(Q.hint)}</p>` : ''}
<div class="opts" role="group" aria-labelledby="qh">${Q.o.map((o, j) => `<button type="button" class="opt" data-opt="${j}" aria-pressed="${sel === j}" style="--j:${j}"><kbd>${K[j]}</kbd><span class="ot">${esc(o.t)}</span>${o.logos ? `<em class="ologos">${o.logos.map(n => logo(n, '', false)).join('')}</em>` : ''}<i class="ic ${sel === j ? 'ic-check' : 'ic-go'}" aria-hidden="true"></i></button>`).join('')}</div>
<p class="qkeys">Or press ${K.slice(0, Q.o.length).split('').map(k => `<kbd>${k}</kbd>`).join('')} on your keyboard${QZ.i ? `, and <kbd>←</kbd> to go back` : ''}.</p>
${fitPanel()}
</div>
</div></div></div>`;
  if (first) reveal();
  else $('#qh').focus({ preventScroll: true });
}
function fitPanel() {
  const n = QS.slice(0, NWORK).filter((q, i) => QZ.a[i] != null).length;
  if (n < 2) return '';
  const list = fits(QZ.a, true).list.slice(0, 3);
  const note = n < NWORK ? `After ${n} of ${NWORK} questions on how you work` : 'Set by your answers on how you work';
  return `<aside class="qa-fit" aria-label="Your fit so far"><div class="qa-fhw"><p class="qa-fh">Leaning Towards</p><p class="qa-fn">${note}</p></div>
<ol class="qa-bars">${list.map((x, r) => `<li style="view-transition-name:qf-${x.p};--r:${r}"${!r ? ' class="qa-lead"' : ''}><span>${esc(PATHS[x.p].name)}</span><b>${x.pct}%</b><i><i style="--f:${x.pct / 100};view-transition-name:qb-${x.p}"></i></i></li>`).join('')}</ol></aside>`;
}
function goQ(i) {
  if (QZ.busy) return;
  QZ.i = i; history.replaceState(null, '', '#quiz/q/' + i);
  swap(() => renderQ(false));
  const c = $('.qcard'); if (c && c.getBoundingClientRect().top < topH()) goTo($('#qbox'), 24);
}
function answer(j) {
  if (QZ.busy) return; QZ.busy = true;
  QZ.a[QZ.i] = j; QZ.a.length = Math.max(QZ.a.length, QZ.i + 1); save();
  const b = $(`.opt[data-opt="${j}"]`);
  $$('.opt').forEach(x => { x.setAttribute('aria-pressed', String(x === b)); x.querySelector('.ic').className = 'ic ' + (x === b ? 'ic-check' : 'ic-go'); });
  b.classList.add('picked');
  setTimeout(() => {
    QZ.busy = false;
    const next = QZ.i + 1;
    if (next >= QS.length) { QZ.i = QS.length; location.hash = '#quiz/result'; }
    else goQ(next);
  }, RM() ? 0 : 260);
}
document.addEventListener('click', e => {
  if (current !== 'quiz') return;
  const o = e.target.closest('.opt'); if (o) return answer(+o.dataset.opt);
  const g = e.target.closest('[data-qgo]'); if (g && !g.disabled) return goQ(+g.dataset.qgo);
  const b = e.target.closest('[data-qz]'); if (!b) return;
  const v = b.dataset.qz;
  if (v === 'back' && QZ.i > 0) goQ(QZ.i - 1);
  if (v === 'next' && QZ.a[QZ.i] != null) answer(QZ.a[QZ.i]);
  if (v === 'top') { goTo($('#qbox'), 24); return; }
  if (v === 'retake') { QZ.a = []; QZ.i = 0; save(); location.hash = '#quiz/q/0'; }
});
document.addEventListener('click', e => { const t = e.target.closest('.qp-t'); if (t && current === 'quiz' && matchMedia('(hover: none)').matches) t.classList.toggle('is-flipped'); });
document.addEventListener('keydown', e => {
  if (current !== 'quiz' || !$('.opts') || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select')) return;
  const n = $$('.opt').length, k = e.key.toUpperCase();
  let j = 'ABCDE'.indexOf(k); if (j < 0 && /^[1-5]$/.test(k)) j = +k - 1;
  if (j >= 0 && j < n) { e.preventDefault(); answer(j); }
  else if ((e.key === 'Backspace' || e.key === 'ArrowLeft') && QZ.i > 0) { e.preventDefault(); goQ(QZ.i - 1); }
});

/* ---- the result: the hero becomes your match, and the page below explains it ---- */
function renderResult(focusKey, first) {
  const R = quizResult(), f = PATHS[focusKey] ? focusKey : R.top, P = PATHS[f], me = R.list.find(x => x.p === f);
  const isTop = f === R.top, rank = R.list.indexOf(me) + 1, why = whyFor(f, QZ.a), gaps = gapsFor(f, R.tr, why);
  const wq = why.map(w => `<em class="rq-hl">${esc(w.why)}</em>`);
  const whyHtml = wq.length ? `You said ${wq.length > 2 ? wq.slice(0, -1).join('; ') + '; and ' + wq.at(-1) : wq.join(' and ')}.` : isTop ? `Your answers sit closest to ${esc(P.name)} overall, without one answer pointing straight at it.` : `None of your answers points strongly to ${esc(P.name)}.`;
  const qn = why.map(w => w.i + 1), qList = qn.length > 1 ? qn.slice(0, -1).join(', ') + ' and ' + qn.at(-1) : qn[0];
  const all = openFor(f), roles = all.slice().sort((a, b) => String(b.posted).localeCompare(String(a.posted))).slice(0, 5);
  const evs = EVENTS.filter(e => e.for.includes(f) && new Date(e.date) >= new Date(TODAY.toDateString())).slice(0, 2);
  const mv = moves(f, R.year, R.exp, R.dcf), ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
  const ord = ['', 'Closest', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'][rank] || `Number ${rank}`;
  const quoted = why.map(w => QS[w.i].o[QZ.a[w.i]]);
  const lean = (k, i) => { const d = R.tr[k] - P.prof[i]; return Math.abs(d) < .15 ? 'A close fit' : quoted.some(o => (o.d[k] || 0) * d < 0) ? 'Your answers point both ways' : LEAN[k][d < 0 ? 0 : 1]; };
  // the three widest gaps, preferring ones your quoted answers don't argue with
  const mixed = (k, i) => quoted.some(o => (o.d[k] || 0) * (R.tr[k] - P.prof[i]) < 0);
  const wide = TRAITS.map((t, i) => ({ ...t, i, gap: Math.abs(R.tr[t.k] - P.prof[i]), mx: mixed(t.k, i) })).sort((a, b) => a.mx - b.mx || b.gap - a.gap).slice(0, 3).sort((a, b) => a.i - b.i);
  // the firm strip, as on the site's home page: two rows running opposite ways, each list repeated until it is wider than the screen, then copied once so the loop is seamless
  const half = Math.ceil(P.firms.length / 2), fill = l => { const o = []; while (o.length < 9) o.push(...l); return o; };
  const track = (l, cls) => { const row = fill(l).map(n => `<span class="mq-item">${logo(n, '', false)}${esc(n)}</span>`).join(''); return `<div class="mq-track${cls}"><div class="mq-row">${row}</div><div class="mq-row">${row}</div></div>`; };
  $('#qhero').innerHTML = `<div class="evhero dr rhero"><div class="wrap" data-up>
<p class="lab">${isTop ? 'Your Closest Match' : `Your ${ord} Match · <a href="#quiz/result">Back to Your Top Match</a>`}</p>
<h1 tabindex="-1" id="rh">${esc(P.name)}</h1>
<p class="lede">${esc(P.what)}</p>
<p class="rstat"><b><span id="pctN">${me.pct}</span>%</b> match with how you work</p>
<div class="hero-cta"><a class="btn big" href="${LINK.guidance}" data-aim="${f}">Check My CV for ${esc(P.short)} <i class="ic ic-go" aria-hidden="true"></i></a><button type="button" class="btn ghost big" data-qz="retake">Retake the Quiz</button></div>
</div></div>`;
  const box = $('#qbox'); box.removeAttribute('aria-live');
  box.innerHTML = `
<div class="band rq-band"><div class="wrap rq-in" data-up>
<p class="lab">Why It Fits</p>
<p class="rq-txt">${whyHtml}</p>
<p class="rq-fit">${esc(isTop ? P.fitLine : `${P.name} is your number ${rank}. Here’s how it compares with the work.`)}</p>
${qn.length ? `<p class="rq-sig"><span>From your answers to</span> Questions ${qList}</p>` : ''}
</div></div>

<div class="band soft"><div class="wrap faqwrap rk-wrap" data-up>
<div class="rk-h"><p class="lab">How You Matched</p><h2>All Seven Paths, Ranked</h2>
<p class="body">Select a path to see how it fits.</p></div>
<ol class="rk">${R.list.map((x, i) => `<li><button type="button" class="rk-r${x.p === f ? ' on' : ''}" data-fit="${x.p}" aria-pressed="${x.p === f}" style="--k:${i}">
<span class="rk-n">${String(i + 1).padStart(2, '0')}</span><span class="rk-t"><b>${esc(PATHS[x.p].name)}</b><small>${esc(PATHS[x.p].alt)}</small></span><span class="rk-bar" aria-hidden="true"><i style="width:${Math.max(3, x.pct)}%"></i></span><span class="rk-p">${x.pct}%</span><i class="ic ic-go" aria-hidden="true"></i></button></li>`).join('')}</ol>
</div></div>

<div class="band"><div class="wrap">
<div class="shead" data-up><p class="lab">The Work</p><h2>${esc(P.name)}, Day to Day</h2></div>
<div class="wk" data-up>
<article class="wk-t"><div class="wk-ph" data-ph="p-intern" aria-hidden="true"></div><span class="wk-n">01</span><h3>A Normal Week</h3><ul class="wk-l">${P.week.map(w => `<li>${esc(w)}</li>`).join('')}</ul></article>
<article class="wk-t"><div class="wk-ph" data-ph="p-nights" aria-hidden="true"></div><span class="wk-n">02</span><h3>The Hard Part</h3><p>${esc(P.hard)}</p>${gaps.length ? `<div class="wk-you"><p class="wk-k">From your answers</p>${gaps.map(g => `<p>${esc(g)}</p>`).join('')}</div>` : `<div class="wk-you"><p class="wk-k">From your answers</p><p>No big gaps: your answers line up with how ${esc(P.name)} works.</p></div>`}</article>
<article class="wk-t"><div class="wk-ph" data-ph="p-student" aria-hidden="true"></div><span class="wk-n">03</span><h3>How People Get In</h3><p>${esc(P.route)}</p><div class="wk-you"><p class="wk-k">The interview</p><p>${esc(P.test)}</p><a class="wk-a" href="#library/questions">Practise the Questions <i class="ic ic-go" aria-hidden="true"></i></a></div></article>
</div></div></div>

<div class="band soft"><div class="wrap">
<div class="shead rq-cmp-h" data-up><div><p class="lab">Your Answers Against the Job</p><h2>Where You Differ Most From ${esc(P.short)}</h2></div>
<p class="legend"><span><i></i>Where you are</span><span><i class="n"></i>What ${esc(P.short)} rewards</span></p></div>
<div class="tr6" data-up>${wide.map(({ k, name, lo, hi, i }) => { const y = R.tr[k] * 100, n = P.prof[i] * 100; return `<div class="tr" style="--k:${i}"><b>${esc(name)}</b><p class="tr-v">${esc(lean(k, i))}</p>
<div class="axis" role="img" aria-label="${esc(name)}: you ${Math.round(y)} out of 100, ${esc(P.short)} rewards ${Math.round(n)}"><span class="span" style="left:${Math.min(y, n)}%;width:${Math.abs(y - n)}%"></span><i class="need" style="left:${n}%"></i><i class="you" style="left:${y}%"></i></div>
<p class="tr-e"><small>${esc(lo)}</small><small>${esc(hi)}</small></p></div>`; }).join('')}</div>
</div></div>

<div class="marquee rq-mq"><p class="lab">Who Hires for ${esc(P.short)} in Singapore</p>
<p class="sr">${esc(P.firms.join(', '))}</p>
<div class="mq" aria-hidden="true">${track(P.firms.slice(0, half), '')}${track(P.firms.slice(half), ' rev')}</div></div>

<div class="band"><div class="wrap">
<div class="shead" data-up><p class="lab">What to Do Next</p><h2>Your Next Three Steps</h2><p class="body rq-season">${esc(seasonLine())}</p></div>
<ol class="rq-steps" data-up>${mv.map((m, i) => `<li><span class="rq-sn">${String(i + 1).padStart(2, '0')}</span><h3>${esc(tc(m.h))}</h3>${m.when ? `<p class="rq-when"><a href="#events">${esc(m.when)}</a></p>` : ''}<p>${esc(m.p)}</p>${m.link ? `<a href="${esc(m.link)}"${ext(m.link)}>${esc(m.lt)} <i class="ic ${m.ext ? 'ic-ext' : 'ic-go'}" aria-hidden="true"></i></a>` : ''}</li>`).join('')}</ol>
<div class="faqwrap rq-open" data-up>
<div><p class="lab">Open Now</p><h2>${esc(P.short)} Roles in the Job Tracker <span class="cnt">${all.length}</span></h2>
<p class="body">The newest ${roles.length === 1 ? 'role' : 'roles'} for ${esc(P.name)} in Singapore, from the Offr Job Tracker.</p>
${hireSnap(all)}
<a class="linkbtn rq-all" href="#tracker">Open the Job Tracker <i class="ic ic-go" aria-hidden="true"></i></a>
${evs.length ? `<ul class="evlist">${evs.map(e => `<li><a href="#events"><span class="evd">${fmtDate(e.date)}</span><span><b>${esc(e.title)}</b><small>${esc(e.place)}. ${esc(e.note)}</small></span></a></li>`).join('')}</ul>` : ''}</div>
${roles.length ? `<ul class="jlist">${roles.map(roleRow).join('')}</ul>` : `<p class="empty">No open ${esc(P.name)} roles in the tracker today.</p>`}
</div>
</div></div>`;
  $('#after').innerHTML = afterHTML(f);
  toTop(); reveal();
  countUp($('#pctN'), me.pct);
  $('#rh').focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fit]'); if (b && current === 'quiz') location.hash = '#quiz/result/' + b.dataset.fit;
  const a = e.target.closest('[data-aim]'); if (a) store.set({ aim: a.dataset.aim });
});

/* ---- after the quiz: three rows like the site's home page, each a photo with a small card from the page it links to ---- */
const FORUM_ASKS = [['DBS', 'How Many Rounds Is the DBS IBG Summer Process?', 'Interviews'], ['Lazard', 'Lazard Singapore Summer Analyst: First Round, Video Call', 'Interviews'], ['Rothschild & Co', 'Rothschild & Co Singapore: Superday, Three Interviews Back to Back', 'Interviews']];
function afterHTML(p) {
  const pool = ROLES.filter(r => r.path && (!p || r.path === p)), roles = (pool.length >= 3 ? pool : ROLES.filter(r => r.path)).slice().sort((a, b) => String(b.posted).localeCompare(String(a.posted))).slice(0, 3);
  const short = d => { const n = Math.round((TODAY - new Date(d)) / 864e5); return n <= 0 ? 'Today' : n < 30 ? `${n}d` : `${Math.round(n / 30)}mo`; };
  return `${p ? '' : pathsBand()}<div class="band soft"><div class="wrap">
<div class="shead center" data-up><p class="lab">${p ? 'Before Your Interviews' : 'After the Quiz'}</p><h2>${p ? 'Practise, Then Ask' : 'Then Get Ready to Apply'}</h2></div>
<div class="feats" data-up>
${p ? '' : featRow({ photo: 'p-coaching', h: 'Get Your CV Marked Up', p: `Upload your CV and get it back with the weak lines circled, the reason for each mark, and a rewrite to start from${p ? `, judged for ${esc(PATHS[p].name)}` : ''}.`, cta: `<a class="btn" href="${LINK.guidance}"${p ? ` data-aim="${p}"` : ''}>Check My CV <i class="ic ic-go" aria-hidden="true"></i></a>`, art: miniCV() })}
${p ? featRow({ photo: 'p-coaching', h: 'Practise the Interview Questions', p: `Questions for ${esc(PATHS[p].name)} with model answers, what the interviewer is testing and the common mistake. Answer out loud, then check.`, cta: `<a class="btn" href="#library/questions">Open the Questions <i class="ic ic-go" aria-hidden="true"></i></a>`, art: libMini(p) }) : ''}
${document.documentElement.classList.contains('forum-soon') ? '' : featRow({ photo: 'p-interview', flip: true, h: 'Ask Seniors Who’ve Sat It', p: 'Students who’ve interned at the banks and funds you’re applying to answer questions on the Forum: how many rounds, which technicals, and what the work is like.', cta: `<a class="btn" href="#forum">Open the Forum <i class="ic ic-go" aria-hidden="true"></i></a>`,
    art: `<div class="mini mlist2"><p class="mh"><b>Forum</b><span>Interviews</span></p><ul>${FORUM_ASKS.map(([n, t]) => `<li>${logo(n, '', false)}<span>${esc(t)}</span></li>`).join('')}</ul></div>` })}
${p ? '' : featRow({ photo: 'p-roles', h: p ? `${esc(PATHS[p].name)} Roles Open Now` : 'Apply While Roles Are Open', p: 'The Job Tracker lists internships at boutiques, funds and banks in Singapore, and follows each application through its interview rounds to the offer.', cta: `<a class="btn" href="#tracker">Open the Job Tracker <i class="ic ic-go" aria-hidden="true"></i></a>`,
    art: `<div class="mini mlist2"><p class="mh"><b>Job Tracker</b><span>Singapore</span></p><ul>${roles.map(r => `<li>${logo(r.firm, '', false)}<span><b>${esc(r.title)}</b><small>${esc(r.firm)}</small></span><em>${short(r.posted)}</em></li>`).join('')}</ul></div>` })}
</div></div></div>`;
}

function libMini(p) {
  const T = { IB: ['Accounting', 'Enterprise and Equity Value', 'DCF and WACC'], PE: ['LBO and Private Equity', 'Credit and Leveraged Finance', 'Deal Experience'],
    VC: ['Venture Capital', 'Mini Cases', 'Fit and Story'], ER: ['Stock Pitch and Research', 'Valuation and Multiples', 'Accounting'],
    ST: ['Mental Maths and Probability', 'Markets and Fixed Income', 'Fit and Story'], AM: ['Stock Pitch and Research', 'Valuation and Multiples', 'Markets and Fixed Income'],
    PB: ['Private Banking', 'Markets and Fixed Income', 'Fit and Story'] }[p];
  return `<div class="mini mlist2"><p class="mh"><b>Interview Questions</b><span>${esc(PATHS[p].short)}</span></p><ul>${T.map(t => `<li><span class="lq-n">Q</span><span><b>${esc(t)}</b><small>Model answers, what’s tested, the common mistake</small></span></li>`).join('')}</ul></div>`;
}

/* under the questions, before you finish: the seven paths the quiz can match you to */
function pathsBand() {
  return `<div class="band qp-band"><div class="wrap">
<div class="shead" data-up><p class="lab">The Paths</p><h2>Seven Parts of Finance the Quiz Can Match You To</h2>
<p class="body">Your answers are compared with all seven. Turn a card over for a normal week.</p></div>
<ol class="qp" data-up>${PKEYS.map((k, i) => `<li class="qp-t" tabindex="0" aria-label="${esc(PATHS[k].name)}: ${esc(PATHS[k].alt)} A normal week: ${esc(PATHS[k].week.join('; '))}."><div class="flip"><div class="flip-in" aria-hidden="true">
<div class="flip-face flip-front"><span class="qp-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(PATHS[k].name)}</h3><p>${esc(PATHS[k].alt)}</p><ul class="qp-l">${PATHS[k].firms.filter(n => OFFR.hasLogo(n)).slice(0, 3).map(n => `<li>${logo(n, '', false)}<span>${esc(n)}</span></li>`).join('')}</ul></div>
<div class="flip-face flip-back"><p class="qp-k">A normal week in ${esc(PATHS[k].short)}</p><ul>${PATHS[k].week.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>
</div></div></li>`).join('')}
<li class="qp-cta"><h3>Pick Up Where You Left Off</h3><p>Your answers so far stay in this browser.</p><button type="button" class="btn ghost" data-qz="top">Back to the Questions <i class="ic ic-up" aria-hidden="true"></i></button></li></ol>
</div></div>`;
}

/* the tracker's roles for one path, at a glance: how many firms are hiring and how recent the roles are */
function hireSnap(all) {
  if (!all.length) return '';
  const recent = all.filter(r => r.posted && (TODAY - new Date(r.posted)) / 864e5 <= 30).length;
  const firms = [...new Set(all.map(r => r.firm))];
  return `<div class="hs"><div class="hs-n"><div><b>${firms.length}</b><span>${firms.length === 1 ? 'firm' : 'firms'} hiring</span></div><div><b>${recent}</b><span>posted in the last 30 days</span></div></div>
</div>`;
}

/* ---------- the site's router hands these views over (app.js swapView / route) ---------- */
window.prepRender = h => {
  if (!VIEWS[h]) { current = ''; return; }
  let hash = location.hash.replace(/^#\/?/, '');
  if (hash === 'guides') hash = 'library/guides';
  const [v, ...rest] = hash.split('/');
  ROLES.forEach(r => { if (r.path === undefined) r.path = rolePath(r); });   // jobs.json may have added roles since
  const changed = h !== current; current = h;
  // the library and the tools share ids (#lbBody, #lbHero), as the quiz and CV once did on their own pages: only the open view keeps its markup
  if (changed) document.querySelectorAll('.prep').forEach(p => { if (p.id !== 'prep-' + h) p.innerHTML = ''; });
  VIEWS[h](v === h ? rest : [], changed);
};
{ const v = document.querySelector('.view:not([hidden])')?.dataset.view; if (v) window.prepRender(v); }   // app.js routed before this file loaded

}
