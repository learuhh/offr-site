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

const GUIDES = [{"slug": "recruiting-timeline", "title": "Recruiting Timeline for Singapore Finance Internships", "dek": "When banks, funds and boutiques open applications, month by month.", "tag": "All Sectors", "mins": 5, "photo": "p-nights", "html": "<p>Most large banks open summer internship applications between July and October, eight to eleven months before the internship starts. Boutiques, Big 4 deals teams and most funds hire all year, mainly for off-cycle internships. Dates move by a few weeks each year and differ by firm, so read the table as a pattern and check each firm’s own page.</p><h2 id=\"the-summer-that-leads-to-a-graduate-offer\">The Summer That Leads to a Graduate Offer</h2><p>Banks fill most of their graduate analyst places with their own summer interns. That makes the summer after your penultimate year the main route to a graduate offer at a large bank. Return offers usually come at the end of the internship.</p><p>Applications for that summer open at the start of your penultimate year. Say you graduate in mid-2029. Your penultimate-year summer is in 2028, and bulge-bracket applications for it open between July and October 2027. Large banks’ summer programmes run for about ten weeks from June.</p><p>If you miss it, final-year graduate applications open at the same time of year, with fewer places.</p><h2 id=\"why-off-cycles-exist-here\">Why Off-Cycles Exist Here</h2><p>Singapore universities let you intern during term, often for credit. NUS Business School’s longest internship course runs for 24 weeks, typically January to June or June to December. SMU’s work-study electives last at least 20 weeks in term time. Several NTU schools run 20-week internships from January to May or August to December.</p><p>So firms here hire interns for three to six months at any point in the year, most often January to June, May to August or July to December. An off-cycle before your penultimate year is the usual way to have deal experience on your CV when summer applications open.</p><h2 id=\"month-by-month\">Month by Month</h2><p class=\"lb-calkey\"><span class=\"o\">Hiring or applications open</span><span class=\"c\">Closing or nearly full</span></p><div class=\"lb-tbl lb-cal\" tabindex=\"0\" data-up><table><thead><tr><th>Month</th><th>Bulge bracket and large banks</th><th>Middle market and local banks</th><th>Boutiques and Big 4 deals teams</th><th>PE and VC funds</th><th>Graduate roles</th></tr></thead><tbody><tr data-m=\"0\" style=\"--r:0\"><td>Jan</td><td class=c>Last summer interviews and offers</td><td class=o>Some summer applications still open</td><td>Jan to Jun off-cycles start; late hires still possible</td><td>Jan to Jun off-cycles start</td><td>Late offers</td></tr><tr data-m=\"1\" style=\"--r:1\"><td>Feb</td><td class=c>Summer hiring mostly done</td><td class=c>Last summer deadlines</td><td class=o>Hiring for summer and Jul to Dec</td><td class=o>Off-cycle hiring as needed</td><td class=o>Boutiques hire when a role opens</td></tr><tr data-m=\"2\" style=\"--r:2\"><td>Mar</td><td class=c>Few places left</td><td>Summer offers</td><td class=o>Hiring for Jul to Dec</td><td class=o>Off-cycle hiring as needed</td><td class=o>Boutiques hire when a role opens</td></tr><tr data-m=\"3\" style=\"--r:3\"><td>Apr</td><td class=c>Few places left</td><td>Summer offers</td><td class=o>Hiring for Jul to Dec</td><td class=o>Off-cycle hiring as needed</td><td class=o>Boutiques hire when a role opens</td></tr><tr data-m=\"4\" style=\"--r:4\"><td>May</td><td>Quiet</td><td>Summer internships start at some banks</td><td>Summer internships start</td><td class=o>Off-cycle hiring as needed</td><td class=o>Boutiques hire when a role opens</td></tr><tr data-m=\"5\" style=\"--r:5\"><td>Jun</td><td>Summer internships start</td><td>Summer internships under way</td><td class=c>Last hires for Jul to Dec</td><td class=o>Off-cycle hiring as needed</td><td class=c>Most bank places already filled</td></tr><tr data-m=\"6\" style=\"--r:6\"><td>Jul</td><td class=o>Next summer’s applications open</td><td class=o>Some applications open</td><td>Jul to Dec off-cycles start</td><td class=o>Large investors publish summer programmes</td><td class=o>New analysts start; final-year applications open</td></tr><tr data-m=\"7\" style=\"--r:7\"><td>Aug</td><td class=o>Peak applications; return offers to this year’s interns</td><td class=o>Applications open</td><td class=o>Hiring for Jan to Jun</td><td class=o>Summer programme applications</td><td class=o>Applications open, including local bank programmes</td></tr><tr data-m=\"8\" style=\"--r:8\"><td>Sep</td><td class=c>Deadlines, online tests and video interviews</td><td class=o>Applications open</td><td class=o>Hiring for Jan to Jun</td><td class=o>Hiring for Jan to Jun</td><td class=c>Deadlines and tests</td></tr><tr data-m=\"9\" style=\"--r:9\"><td>Oct</td><td class=c>Last deadlines; final-round interviews</td><td class=o>Applications open</td><td class=o>Hiring for Jan to Jun</td><td class=o>Hiring for Jan to Jun</td><td>Interviews</td></tr><tr data-m=\"10\" style=\"--r:10\"><td>Nov</td><td class=c>Most closed or interviewing</td><td class=o>Still taking applications</td><td class=o>Hiring for Jan to Jun</td><td class=o>Hiring for Jan to Jun</td><td>Offers</td></tr><tr data-m=\"11\" style=\"--r:11\"><td>Dec</td><td class=c>Offers; very few roles open</td><td class=o>Some still open</td><td class=c>Last hires for Jan to Jun</td><td class=c>Last hires for Jan to Jun</td><td>Offers</td></tr></tbody></table></div><aside class=\"lb-note\"><p>As of December 2026. Check each firm’s careers page for this year’s dates.</p></aside><h2 id=\"how-dates-differ-by-firm\">How Dates Differ by Firm</h2><ul><li>Each bank sets its own dates. For summer 2027, Morgan Stanley opened its Asia internship applications in early July 2026, and Standard Chartered’s Singapore global banking internship closed on 9 October 2026.</li><li>Most large banks review applications as they arrive, so a role can fill before its deadline. Apply in the first few weeks.</li><li>Some banks cap your applications. Goldman Sachs limits how many business and location combinations you can apply to in a recruiting year, so check a bank’s current rules before you choose.</li><li>Local banks often keep summer applications open longer. Bank of Singapore, OCBC’s private bank, set a 31 January 2027 deadline for its 2027 summer programme. DBS’s institutional banking internship has one summer intake a year, from May to August.</li><li>Local bank graduate programmes follow the same calendar. UOB’s Management Associate Programme takes applications in August and September, and DBS’s 2027 Management Associate intake starts on 5 July 2027.</li><li>Large investors run structured programmes. Temasek, for example, had opened applications for its 2027 Singapore summer programme by early September 2026. Smaller funds and family offices hire when a deal needs help.</li><li>Boutique roles have no season. Check Offr’s <a href=\"#tracker\">Job Tracker</a> every week, and write to firms directly.</li></ul>", "toc": [{"id": "the-summer-that-leads-to-a-graduate-offer", "t": "The Summer That Leads to a Graduate Offer"}, {"id": "why-off-cycles-exist-here", "t": "Why Off-Cycles Exist Here"}, {"id": "month-by-month", "t": "Month by Month"}, {"id": "how-dates-differ-by-firm", "t": "How Dates Differ by Firm"}], "words": 831}, {"slug": "firms-off-career-fairs", "title": "How to Find Firms That Never Come to Career Fairs", "dek": "Where small advisers, funds and family offices post roles, and how to reach them when they don't.", "tag": "All Sectors", "mins": 6, "photo": "p-hiring", "html": "<p>You find them by building your own list from public sources: SGX filings, league tables, MAS’s register of fund managers and fund websites. Between them, these name hundreds of small firms that never book a booth at a fair.</p><h2 id=\"why-small-firms-skip-campus\">Why Small Firms Skip Campus</h2><p>A boutique of ten people might take two or three interns a year. A career fair costs a banker a day away from deals and brings in hundreds of CVs for those few places. It’s simpler for the firm to post on LinkedIn or pick from the CVs that arrive by email.</p><p>Small firms also hire when the work arrives. A boutique that wins a sell-side mandate in March wants an extra pair of hands in April, and next summer is too late. So their off-cycle roles appear all year, and an email can land at the right moment even when nothing is advertised.</p><h2 id=\"where-they-post-roles\">Where They Post Roles</h2><ul><li>On their own website. Look for a careers page, or a careers or HR address on the contact page. Several boutiques in Offr’s list, such as Alpha Advisory and Reciprocus International, have no careers page at all, only an inbox.</li><li>On LinkedIn. Check the firm’s Jobs tab, and follow the firm and its partners so their posts reach your feed. Pickering Pacific, for example, sends applicants to its LinkedIn page. Set alerts for “M&amp;A intern Singapore” and “investment intern Singapore”.</li><li>On <a href=\"https://www.mycareersfuture.gov.sg/\" target=\"_blank\" rel=\"noopener\">MyCareersFuture</a>, the government’s jobs portal. You apply with Singpass. Search for a role, such as “corporate finance intern”, rather than for a firm.</li><li>On your university’s careers portal, such as TalentConnect at NUS. Firms that skip the fair can still post there.</li><li>On Offr’s <a href=\"#tracker\">Job Tracker</a>, which lists open roles at boutiques, funds and family offices as well as banks.</li></ul><h2 id=\"building-a-target-list\">Building a Target List</h2><p>Keep one spreadsheet with a row per firm: name, type, what it does, how it hires, the published email, the date you wrote and any reply. These sources fill it.</p><h3 id=\"sgx-s-catalist-sponsor-list\">SGX’s Catalist Sponsor List</h3><p>Every company on Catalist, SGX’s board for smaller companies, has a sponsor approved by SGX. The sponsor brings the company to market and then supervises it. SGX publishes the <a href=\"https://regco.sgx.com/catalist-sponsors-companies\" target=\"_blank\" rel=\"noopener\">list of active sponsors</a>, and the same page shows which sponsor looks after each company. The list mixes banks such as DBS, OCBC and UOB with small corporate finance firms such as PrimePartners, SAC Capital, Novus Corporate Finance and ZICO Capital. The small ones are your targets.</p><h3 id=\"deal-announcements-and-circulars\">Deal Announcements and Circulars</h3><p>When an SGX-listed company buys or sells a business, it announces the deal on SGX, and the announcement often names the advisers. The Edge Singapore and The Business Times cover the bigger deals. Note every adviser you don’t recognise.</p><p>Circulars are even more useful. In a takeover, the target’s board must get independent advice and tell shareholders what it says. That advice is a letter from an independent financial adviser (IFA), printed in the circular. Many interested person transactions, where a listed company deals with its own directors or major shareholders, need an IFA letter too. Small corporate finance firms write a lot of them. In June 2026, for example, Novus Corporate Finance was the IFA on the offer for Bromat Holdings.</p><h3 id=\"league-tables\">League Tables</h3><p>Mergermarket and LSEG publish M&amp;A league tables that rank advisers by deal value and by number of deals. The full tables sit behind a paywall, but the press reports the leaders and advisers quote their own rankings. Look at the tables ranked by number of deals. Boutiques do many small deals, so they rarely show up in rankings by value.</p><h3 id=\"big-4-and-mid-tier-deals-teams\">Big 4 and Mid-Tier Deals Teams</h3><p>PwC, Deloitte, EY and KPMG all have corporate finance and deals teams in Singapore, as do mid-tier firms such as BDO, Grant Thornton, RSM, Baker Tilly and Forvis Mazars. They hire interns in several intakes a year, including off-cycle. Unlike most firms in this guide, they take applications through their careers sites.</p><h3 id=\"mas-s-financial-institutions-directory\">MAS’s Financial Institutions Directory</h3><p>Fund managers in Singapore need a capital markets services licence from MAS unless they’re exempt, and MAS lists every licensee in its <a href=\"https://eservices.mas.gov.sg/fid\" target=\"_blank\" rel=\"noopener\">Financial Institutions Directory</a>. Choose the Capital Markets sector, then Capital Markets Services Licensee, then an activity.</p><ul><li>“Fund Management” returns more than a thousand firms.</li><li>“Venture Capital Fund Management” narrows it to VC managers.</li><li>“Advising on Corporate Finance” lists licensed corporate finance advisers.</li></ul><p>Each entry gives an address and a phone number, and usually the CEO’s name. Most single-family offices are exempt from licensing, so you’ll find those through LinkedIn and news coverage instead.</p><h3 id=\"vc-portfolio-pages\">VC Portfolio Pages</h3><p>Start with a fund you know, such as Vertex, Openspace, Jungle Ventures or Insignia Ventures Partners. Its portfolio page lists the companies it has backed. Look up each company’s funding announcements and note the other investors named in them. Those co-investors are the next funds on your list, and the startups themselves hire finance and strategy interns too.</p><h2 id=\"finding-a-published-email\">Finding a Published Email</h2><p>Write only to an address the firm publishes. That means a careers or HR inbox, a general inbox, or a named person whose address appears on the firm’s own website or documents. Check the contact page, the careers page, the site footer and any PDF the firm has posted.</p><p>Don’t guess. A guessed address such as firstname@firm.com bounces, reaches the wrong person, or shows the reader you guessed. If the firm has only a contact form, use the form and paste a shorter version of your email. Offr’s CV check lists Singapore boutiques with each address checked at the source, and flags where the only published address is a partner’s.</p><h2 id=\"what-a-cold-email-needs\">What a Cold Email Needs</h2><p>Keep it under 150 words. A partner reads it between calls.</p><ul><li>A subject line that says who and what, such as “Internship enquiry: [Name], NUS (graduating 2028)”.</li><li>One line on who you are, with your year, course and university.</li><li>One specific reason you’re writing to this firm, such as a deal it announced, a sector it covers or the size of deal it does. “Your firm’s reputation” isn’t a reason.</li><li>One line on relevant experience, with a number if you have one.</li><li>The exact dates you can work, such as “10 May to 13 August 2027”.</li><li>Your CV attached as a PDF named Firstname-Lastname-CV.pdf, not CV_final(2).pdf.</li></ul><figure class=\"lb-letter\"><div class=\"lb-letter-b\"><p>Subject: Internship enquiry: [Name], SMU (graduating 2028)</p><p>Dear [Firm] team,</p><p>I’m a second-year Accountancy student at SMU, and I’d like to ask whether [Firm] could take an intern from 10 May to 13 August 2027.</p><p>I read that [Firm] advised [Company] on its [S$__m] sale to [Buyer] in October, and I’d like to work on deals like it. Last summer I interned in [team] at [firm], where I updated the comps for two sell-side mandates.</p><p>My CV is attached. I’d be glad to take a short call or a test.</p><p>Best regards,<br>[Name]<br>[Phone] | [Email]</p></div><button type=\"button\" class=\"lb-copy\" data-copyq><i class=\"ic ic-copy\" aria-hidden=\"true\"></i> Copy email</button></figure><h2 id=\"following-up-once\">Following Up Once</h2><p>If nothing comes back, reply on the same thread after a week. Two lines are enough: say you’re still interested, repeat your dates and attach your CV again. Then stop, and note the date in your spreadsheet. If the firm announces a new deal a few months later, that’s a fair reason to write once more.</p>", "toc": [{"id": "why-small-firms-skip-campus", "t": "Why Small Firms Skip Campus"}, {"id": "where-they-post-roles", "t": "Where They Post Roles"}, {"id": "building-a-target-list", "t": "Building a Target List"}, {"id": "finding-a-published-email", "t": "Finding a Published Email"}, {"id": "what-a-cold-email-needs", "t": "What a Cold Email Needs"}, {"id": "following-up-once", "t": "Following Up Once"}], "words": 1245}, {"slug": "boutique-ib-week-one", "title": "What Boutique IB Interns Actually Do in Week One", "dek": "The model you inherit, the pages you fix, and the questions worth asking early.", "tag": "IB", "mins": 8, "photo": "p-intern", "html": "<p>In week one at a boutique, you mostly update and check work that someone else started. That might be last month’s comps, a buyer list that needs 30 more names, or a deck covered in the director’s handwriting. Nobody expects you to build a model on day two. They do expect every number you touch to be right.</p><h2 id=\"what-a-singapore-boutique-looks-like\">What a Singapore Boutique Looks Like</h2><p>Most Singapore M&amp;A boutiques are small: a few partners, one or two associates, an analyst or two, and interns. You’ll sit close enough to hear the partners’ calls, and on some deals you’ll be the only junior.</p><p>The deals are mostly mid-market. A common mandate is a founder selling a company worth tens of millions of dollars, which is sell-side work. Others are a regional company raising money or buying a competitor. Visionnaires Capital, for example, advises on cross-border deals of US$30m to US$300m. PrimePartners and SAC Capital are Catalist sponsors, so many of their clients are listed on Catalist, SGX’s board for smaller companies. A sponsor brings a company to list and then checks that it keeps to the listing rules.</p><p>Buyers often come from outside Singapore. A Japanese or Thai company wanting a foothold here, a Malaysian listed group and a regional private equity fund might all bid for the same business. That brings different currencies, year-ends and accounting rules, and a lot of week-one work is lining them up.</p><h2 id=\"the-documents-on-a-sell-side-deal\">The Documents on a Sell-Side Deal</h2><p>A sale runs through the same documents in roughly this order. You’ll touch most of them within a month.</p><ol><li>The buyer list is a spreadsheet of every company or fund that might buy, with a line on why. It doubles as the tracker for who has received what.</li><li>The teaser is a two-page summary of the business with the name left off. It goes to the buyer list to test interest.</li><li>The NDA (non-disclosure agreement) is the contract a buyer signs before it gets the company’s name and numbers.</li><li>The IM, also called the CIM (confidential information memorandum), is the long document on the business: history, customers, operations, financials and a forecast. Buyers value the company from it.</li><li>The process letter sets the rules for bids, including what to put in them, the deadline and where to send them.</li><li>An IOI (indication of interest) is a first-round bid. It isn’t binding, and it gives a price range and the main assumptions behind it.</li><li>The management presentation is the meeting where shortlisted bidders hear from the founder and the management team. You’ll work on the deck for it.</li><li>The data room is a secure online folder of the company’s documents, such as contracts, accounts, leases and licences. Bidders use it for due diligence, their detailed checks on the business.</li><li>An LOI (letter of intent) is a firmer second-round offer setting out price, structure and conditions. It often asks for exclusivity, a period when the seller talks to no one else. Most of it isn’t binding.</li><li>The SPA (sale and purchase agreement) is the binding contract. The lawyers draft it, and you might check that its numbers match the model.</li></ol><h2 id=\"a-worked-example-selling-a-logistics-business\">A Worked Example: Selling a Logistics Business</h2><p>Say your boutique is selling a Singapore logistics company for about S$40m. The founder owns all of it. Last year it made S$5m of EBITDA (earnings before interest, tax, depreciation and amortisation), so the price is 8 times EBITDA.</p><aside class=\"lb-note\"><p>Every number in this example is made up to show how a sale narrows down.</p></aside><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Stage</th><th>Example count</th><th>Your part</th></tr></thead><tbody><tr><td>Buyer list</td><td>70 names</td><td>Researching buyers and writing why each might buy</td></tr><tr><td>Teaser sent</td><td>50</td><td>Logging who received it and chasing NDAs</td></tr><tr><td>NDAs signed</td><td>20</td><td>Sending the IM and setting up data room access</td></tr><tr><td>IOIs received</td><td>6</td><td>Putting the bids side by side in one table</td></tr><tr><td>Management presentations</td><td>3</td><td>Fixing the deck and taking minutes</td></tr><tr><td>LOIs received</td><td>2</td><td>Checking each bid’s numbers against the model</td></tr><tr><td>SPA signed</td><td>1</td><td>Checking figures in the drafts</td></tr></tbody></table></div><p>Each stage sends you back to the model. One IOI might offer 7x to 8x EBITDA, but on S$4.6m rather than S$5m, because the bidder took out a one-off gain. That’s S$32m to S$37m, where the headline multiple suggested S$35m to S$40m. Your bid table should show both, so the partner sees the gap straight away.</p><h2 id=\"your-week-one-tasks\">Your Week-One Tasks</h2><h3 id=\"picking-up-an-inherited-model\">Picking Up an Inherited Model</h3><p>The model was probably built by the last intern or the analyst, under a deadline. Before you change anything, save a copy with the next version number. Then find the inputs (blue font at most firms), the outputs (a summary or valuation tab) and the links between them. Trace one output back to its source, cell by cell. If you find a typed-in number where a formula should be, flag it to your associate rather than fixing it quietly. Someone may have typed it in on purpose.</p><h3 id=\"updating-comps-and-precedents\">Updating Comps and Precedents</h3><p>Comps (comparable companies) value the business against similar listed companies. Precedents value it against past deals. A week-one update means new share prices, the latest results, and everything in one currency and one year-end.</p><p>Pull figures from Capital IQ or whatever database the firm pays for, and check anything odd against the company’s own filings. A company with a June year-end needs its numbers calendarised, which means adjusted to a December year, or you’re comparing different 12 months. For precedents, note which deals disclosed a price. Many private deals in the region don’t.</p><h3 id=\"fixing-the-deck\">Fixing the Deck</h3><p>Expect small jobs at first: swapping blurry logos, aligning boxes, making fonts consistent and adding sources under charts. Check that units match from page to page, so it’s S$m everywhere and never S$m on one page and S$'000 on the next. Deals have codenames to keep the client’s name out of emails and file names. Use the codename wherever the template asks for it.</p><h3 id=\"researching-buyers\">Researching Buyers</h3><p>Buyer research means screening in Capital IQ or a similar database, then reading each candidate’s website and annual report. For each name, note what it does, its size, its acquisitions in the last few years and one reason it would want this business. “Large logistics group” isn’t a reason. “Bought two Malaysian warehouse operators in 2025 and has no cold-chain business in Singapore” is.</p><h3 id=\"indexing-the-data-room\">Indexing the Data Room</h3><p>You may build or check the data room index, a numbered list of every document with its folder, date and file name. Open every file. Check that scans are readable, nothing is password-locked, and the numbers in the index match the folders. Some folders are visible only to certain bidders, so check permissions before anything goes live.</p><h3 id=\"taking-minutes\">Taking Minutes</h3><p>On calls, write down who attended, what was decided, and each action with an owner and a date. Send the draft to your associate within a few hours. They’ll decide what goes to the client.</p><h2 id=\"habits-that-catch-mistakes-early\">Habits That Catch Mistakes Early</h2><ul><li>Name files the same way every time, with codename, document, version and date, as in Harbour_Comps_v05_2026-12-08.xlsx. Never call anything “final”, and never save over the last version.</li><li>Make totals tie. If the IM says revenue was S$61.2m and the segment chart adds up to S$59.8m, find the missing S$1.4m before a bidder’s analyst does.</li><li>Check every number that appears in more than one place. EBITDA on the summary page, the valuation page and the teaser should be the same figure to the same decimal.</li><li>Look at outliers first. A comp trading at 150x EBITDA usually means a currency or unit mistake in its row.</li><li>After a page turn, when the director goes through the deck page by page and marks changes, list every comment and tick each one off. Then read the whole PDF again, because a change on one page often moves something on another.</li><li>Don’t mention a client or a deal outside the office, including on LinkedIn, until it’s announced.</li></ul><h2 id=\"questions-to-ask-in-the-first-few-days\">Questions to Ask in the First Few Days</h2><p>Ask the associate or analyst you report to:</p><ul><li>Which deals am I on, and which comes first if two deadlines clash?</li><li>Where do the files live, and what’s the naming rule?</li><li>Is there a deck template or a formatting guide?</li><li>How do you want work sent back, and when should I check in?</li><li>Can I email anyone outside the firm? (At first, usually not.)</li></ul><p>Ask the office manager about logins, database and data room access, and claims. Ask the analyst or the other interns about Excel shortcuts, old models you can reuse and what the director checks first.</p><p>Ask the partner or director once, early on, for ten minutes on each deal: who the client is, why they’re selling, and who they expect to buy. Your buyer research improves as soon as you know the answer to the last one.</p><p>Save up questions and ask several at once. Spend 15 minutes trying on your own first, and write the answers down so you only ask once.</p><h2 id=\"sending-work-back\">Sending Work Back</h2><p>Every file you send back needs a short note in the email. Say what changed, what isn’t done and what you’re unsure of, so your associate knows where to look before opening anything. For a comps update, it might read:</p><ul><li>v05 is in the Harbour folder.</li><li>Prices are updated to the 4 December close, and I’ve added the two Malaysian names you sent.</li><li>I’ve calendarised the three June year-end companies to December.</li><li>Median EV/EBITDA moved from 8.4x to 7.9x, mostly because of the Malaysian names.</li><li>Precedents aren’t done yet. I’ll send them by 3pm.</li><li>Please check row 14. That company’s FY2025 EBITDA includes a one-off gain, which I’ve left in and highlighted.</li></ul>", "toc": [{"id": "what-a-singapore-boutique-looks-like", "t": "What a Singapore Boutique Looks Like"}, {"id": "the-documents-on-a-sell-side-deal", "t": "The Documents on a Sell-Side Deal"}, {"id": "a-worked-example-selling-a-logistics-business", "t": "A Worked Example: Selling a Logistics Business"}, {"id": "your-week-one-tasks", "t": "Your Week-One Tasks"}, {"id": "habits-that-catch-mistakes-early", "t": "Habits That Catch Mistakes Early"}, {"id": "questions-to-ask-in-the-first-few-days", "t": "Questions to Ask in the First Few Days"}, {"id": "sending-work-back", "t": "Sending Work Back"}], "words": 1676}, {"slug": "pe-vs-vc", "title": "How PE and VC Jobs Differ", "dek": "How the work, hours and hiring differ, and which suits you if you're still deciding.", "tag": "PE, VC", "mins": 10, "photo": "p-roles", "html": "<p>Private equity (PE) funds buy control of established, profitable companies, mostly with borrowed money, and sell them a few years later for more. Venture capital (VC) funds buy small stakes in young companies that may not make a profit for years, knowing most of them will fail. Almost every other difference between the two jobs follows from that.</p><h2 id=\"what-each-fund-buys\">What Each Fund Buys</h2><p>A PE fund usually buys a majority of a company, often all of it, in a leveraged buyout (LBO). Control means the fund picks the board, can replace the chief executive and decides when to sell. The targets are mature businesses with steady cash flow, such as a chain of clinics or a logistics firm. Banks and credit funds lend against that cash flow, so the fund can borrow a large part of the price.</p><p>A VC fund buys a minority stake in a company that is often losing money on purpose to grow faster. The founders keep running it. The fund gets some rights in the term sheet (the short document setting out the deal) and, if it leads the round, usually a board seat. Lenders won’t put much into a business with no profit, so a VC round is almost all equity.</p><aside class=\"lb-note\"><p>The numbers in the two examples below are made up to show how each deal works.</p></aside><h3 id=\"a-buyout-worked-through\">A Buyout, Worked Through</h3><ol><li>A fund buys a company with S$25m of EBITDA (earnings before interest, tax, depreciation and amortisation, a rough measure of operating cash profit) at 8x EBITDA, so S$200m.</li><li>It borrows S$100m, half the price and 4x EBITDA, and puts in S$100m of equity.</li><li>Over five years, EBITDA grows about 7% a year to S$35m. The company uses its spare cash to repay S$60m of debt, leaving S$40m.</li><li>The fund sells at the same 8x, so 8 × S$35m = S$280m.</li><li>It pays off the remaining S$40m of debt and keeps S$240m.</li></ol><p>The fund turned S$100m into S$240m. That’s 2.4x its money, or about 19% a year (the internal rate of return, IRR). The business itself became only 40% more valuable, from S$200m to S$280m. The fund’s equity grew 140% because lenders paid half the price and get back only what they lent, plus interest. Large buyouts in recent years have been funded with roughly half debt, and with more when credit was cheaper.</p><h3 id=\"a-series-a-worked-through\">A Series A, Worked Through</h3><ol><li>A startup raises S$5m in its Series A, usually its first large round. The fund gets 20% of the company, a normal share at this stage.</li><li>That values the company at S$25m after the new money (the post-money valuation), or S$20m before it (pre-money).</li><li>Over the next six or so years, the company raises three more rounds. If each one sells 20% of the company to new investors, the fund’s stake shrinks to about 10% (20% × 0.8 × 0.8 × 0.8 = 10.2%).</li><li>For that stake to be worth about S$100m, 20 times the cheque, the company has to sell or list for about S$1bn. That’s 40 times its Series A valuation.</li></ol><p>The fund knows most of its companies will never reach S$1bn. It invests for the few that might.</p><h2 id=\"how-each-one-makes-money\">How Each One Makes Money</h2><p>A buyout fund makes money in three ways, and the example above uses two of them.</p><ul><li>EBITDA growth. S$10m more EBITDA, sold at 8x, added S$80m of value.</li><li>Debt paydown. Repaying S$60m of debt moved S$60m of value from the lenders to the fund. The S$80m and the S$60m together make the S$140m the fund earned.</li><li>A higher exit multiple. Sell at 9x instead of 8x and the exit is S$315m. The fund keeps S$275m, which is 2.75x its money or about 22% a year.</li></ul><p>Most funds build their case on the first two and treat a higher multiple as a bonus, because nobody controls what buyers will pay in five years. A PE fund expects most of its deals to make money, and picks apart the ones that don’t. Funds usually hold a company for three to seven years, and lately towards the longer end.</p><p>A VC fund’s returns follow what investors call a power law, where one or two companies make most of the money. Here is an example S$100m fund that writes twenty S$5m cheques, ignoring fees and later top-up investments.</p><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Outcome</th><th class=num>Companies</th><th class=num>Money returned</th></tr></thead><tbody><tr><td>Fails</td><td class=num>10</td><td class=num>S$0</td></tr><tr><td>Returns its money</td><td class=num>6</td><td class=num>S$30m</td></tr><tr><td>Returns 3x</td><td class=num>3</td><td class=num>S$45m</td></tr><tr><td>Returns 20x</td><td class=num>1</td><td class=num>S$100m</td></tr><tr><td>Total</td><td class=num>20</td><td class=num>S$175m</td></tr></tbody></table></div><p>The fund returns 1.75x. Without its one winner, it gets back S$75m and loses money. So the two kinds of fund look at a deal from opposite ends. A PE fund starts with how much it could lose. A VC fund starts with how big the company could get if everything goes right. A company that will certainly grow into a steady S$50m business is a poor VC investment at S$25m. It might be a good PE target ten years later.</p><h2 id=\"what-you-do-week-to-week\">What You Do Week to Week</h2><h3 id=\"in-private-equity\">In Private Equity</h3><p>As an analyst or intern on a deal team, most of your week goes on companies the fund might buy.</p><ul><li>Screening. You read teasers (short anonymous summaries of a company for sale) and information memorandums (IMs, the full sale document), and check them against the fund’s criteria.</li><li>Modelling. You build or update the LBO model and run the bad cases: slower growth, a lower exit multiple, a lost year.</li><li>Diligence. You work through the data room (the online folder of company documents) and write questions for management. You also read the reports from the accountants, lawyers and consultants the fund hires.</li><li>The IC memo. You draft parts of the paper the investment committee votes on, usually the market and financial pages. The associate rewrites them.</li><li>Portfolio monitoring. You track monthly numbers from companies the fund already owns and help prepare board papers.</li></ul><p>Most deals die. You can spend six weeks on a company and then lose it to a higher bid, or kill it yourself after diligence. Interns at smaller funds and family offices tend to get more screening and less live-deal modelling.</p><h3 id=\"in-venture-capital\">In Venture Capital</h3><p>The work is wider and shallower. You see many more companies and spend less time on each.</p><ul><li>Sourcing. You find startups through founders, accelerator demo days, university programmes, LinkedIn and startup databases.</li><li>First calls. You sit in on founder calls, then write up what the company does, how it makes money and if it’s worth a second meeting.</li><li>Market maps. You build a one-page grid of every company in a space, say B2B payments in Indonesia, grouped by what they do and who has funded them.</li><li>Memos. You write investment memos on companies a partner wants to push. A good one is two to five pages and takes a side.</li><li>Diligence. You call the startup’s customers and former staff, and check the founder’s numbers, which often live in one spreadsheet.</li><li>Portfolio help. You make introductions for portfolio companies and tidy up their fundraising decks.</li></ul><p>There’s much less modelling. You’ll build cap tables (who owns what, and how that changes each round) and simple revenue builds, but rarely a full three-statement model.</p><h2 id=\"hours-and-pace\">Hours and Pace</h2><p>PE hours follow the deal calendar. On a live deal near a bid deadline or signing, expect banking-style weeks with late nights and weekend work. Between deals the hours are more predictable, and at many funds shorter than banking.</p><p>VC hours are steadier and closer to office hours, but calls chop up the day. Evening events with founders and other investors count as work. There are few hard deadlines, so you can be busy all week and still have nothing to show for it.</p><h2 id=\"how-singapore-funds-hire\">How Singapore Funds Hire</h2><p>Most PE analysts and associates in Singapore have done deals before. The usual background is about two years of investment banking. A smaller number come from consulting or Big 4 transaction services, the accounting firms’ deals teams that do financial due diligence and valuations. Some large funds start recruiting bankers in their first year, mostly through headhunters.</p><p>For students, the way in is an off-cycle internship, one that runs outside the summer window, often for three to six months. Seats at the large global funds are few and tend to go to students who already have a banking or Big 4 deals internship. Regional funds, family offices and corporate investment arms take more interns, and many hire through referrals and direct emails. Offr’s <a href=\"#tracker\">Job Tracker</a> lists open roles at funds from KKR and Partners Group down to small family offices.</p><p>VC hires from a wider pool. Analysts come from banking, consulting, startup operating roles, engineering and product management, and some have run startups of their own. Funds care more about what you know of a sector, and how you write, than about your modelling. A semester at a startup through NUS Overseas Colleges can count for more than a polished DCF. So can being able to talk for twenty minutes about logistics software in Southeast Asia. Most VC teams in Singapore are small, so intern seats are few. They often go to someone who was referred, or who sent a one-page memo with their first email. Local funds such as Vertex Holdings, Insignia Ventures Partners and Jungle Ventures belong on your list.</p><h2 id=\"what-the-interviews-test\">What the Interviews Test</h2><p>PE interviews check that you could do the analyst job on day one and that your investment calls are sensible.</p><ul><li>A paper LBO. A buyout like the one above, worked with pen and paper in about 10 to 15 minutes. Know that 2x your money in five years is about 15% a year, and 3x is about 25%.</li><li>A modelling test. You build an LBO in Excel against the clock, often in two to three hours, or take a case home over a weekend with an IM.</li><li>A case. You decide if you’d buy a company, name the two or three things that drive your answer, and say what you’d check in diligence.</li><li>Your deals. Every deal on your CV, in detail, including the multiple paid and if you’d have bought it at that price.</li><li>Technicals. The same accounting and valuation questions banks ask.</li></ul><p>VC interviews test your judgement and how you write.</p><ul><li>Pitch a startup. Pick one you’d back and explain why this team, why now and how big it could get. A company the interviewer hasn’t heard of works better than a famous one.</li><li>Size a market. Work out loud, from the bottom up, how big a market is in Southeast Asia.</li><li>Write a memo. A take-home on a real company, usually over a few days. They’re marking the writing as much as the view.</li><li>Give opinions. Sectors you’d avoid, a company in their portfolio you like, a well-known deal you think was a mistake.</li><li>Light numbers. A cap table after a new round, or what a company must sell for to return the fund.</li></ul><h2 id=\"pe-and-vc-side-by-side\">PE and VC Side by Side</h2><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th></th><th>Private equity</th><th>Venture capital</th></tr></thead><tbody><tr><td>What it buys</td><td>Control of mature, profitable companies</td><td>Minority stakes in young, often loss-making companies</td></tr><tr><td>Typical stake</td><td>51% to 100%</td><td>10% to 25% per round</td></tr><tr><td>Debt</td><td>Often about half the price</td><td>None, or very little</td></tr><tr><td>How it makes money</td><td>EBITDA growth, debt paydown, sometimes a higher exit multiple</td><td>A few companies growing 20x or more</td></tr><tr><td>Holding period</td><td>About three to seven years</td><td>Often five to ten years</td></tr><tr><td>Your main output</td><td>LBO model and IC memo</td><td>Call notes, market maps and memos</td></tr><tr><td>Hours</td><td>Long in bursts around live deals</td><td>Steadier, broken up by calls and events</td></tr><tr><td>Who gets hired</td><td>Mostly ex-bankers, some consultants and Big 4 deals staff</td><td>Bankers, consultants, operators, engineers, ex-founders</td></tr><tr><td>Interviews</td><td>Paper LBO, modelling test, case</td><td>Startup pitch, market sizing, memo</td></tr></tbody></table></div><h2 id=\"signals-that-point-you-one-way\">Signals That Point You One Way</h2><p>The best evidence is what you’ve already enjoyed doing. Think back over your internships, case competitions and projects, and see which of these are true.</p><p>You probably lean towards PE if:</p><ul><li>You enjoyed the model more than the meeting. A model that finally ties at 1am feels like a win.</li><li>You’d rather know one company very well than twenty companies a little.</li><li>In a case, your first instinct is to look for what could go wrong.</li><li>You’d do two years of banking to get there. In Singapore that’s the usual route, so if banking hours already put you off, count that against PE too.</li></ul><p>You probably lean towards VC if:</p><ul><li>You read about startups when nobody asks you to, and you have views on which ones will fail.</li><li>You leave a founder conversation with more energy than you went in with.</li><li>You write quickly and clearly, and people act on what you write.</li><li>You can live with being wrong most of the time and not finding out for years.</li><li>You know one sector better than most of your classmates, from a job, a family business or time at a startup.</li></ul><p>If you’re still split, test it. Over two weekends, do a paper LBO on a listed company you know, and write a one-page memo on a Southeast Asian startup. Notice which one you finished without pushing yourself, and which one you wanted to redo. Apply for the internship that matches. The skills overlap, so a VC internship won’t shut you out of PE later, and a Big 4 deals internship helps with both.</p>", "toc": [{"id": "what-each-fund-buys", "t": "What Each Fund Buys"}, {"id": "how-each-one-makes-money", "t": "How Each One Makes Money"}, {"id": "what-you-do-week-to-week", "t": "What You Do Week to Week"}, {"id": "hours-and-pace", "t": "Hours and Pace"}, {"id": "how-singapore-funds-hire", "t": "How Singapore Funds Hire"}, {"id": "what-the-interviews-test", "t": "What the Interviews Test"}, {"id": "pe-and-vc-side-by-side", "t": "PE and VC Side by Side"}, {"id": "signals-that-point-you-one-way", "t": "Signals That Point You One Way"}], "words": 2293}, {"slug": "first-stock-pitch", "title": "Your First Stock Pitch, Start to Finish", "dek": "Picking a name, building a simple view, and fitting the pitch on one page.", "tag": "ER, AM", "mins": 12, "photo": "p-student", "html": "<p>A stock pitch is a recommendation to buy or sell, a 12-month target price, and a short argument for why the market has the price wrong. You then defend it under questioning. Research and asset-management interviews usually include one. This guide builds a pitch from scratch around a Singapore-listed food retailer we’ll call Harbour Foods.</p><aside class=\"lb-note\"><p>Harbour Foods is made up. Its numbers are invented, but they’re consistent, so you can check every step.</p></aside><h2 id=\"pick-a-stock-you-can-say-something-about\">Pick a Stock You Can Say Something About</h2><p>A weak pick is hard to rescue with a good model. Look for these four things.</p><ul><li>It’s listed on SGX or elsewhere in the region, such as Malaysia, Thailand or Indonesia. Interviewers at Singapore brokers and funds know these markets and will notice if a number is off.</li><li>A few brokers cover it, say two to six. That’s enough published research to find out what the market expects, and few enough that not every angle has been written up.</li><li>You can explain the business from the customer’s side, because you’ve shopped there, used the product or worked in the industry.</li><li>It’s well documented, with annual reports, results slides and a few years of history on SGX’s company announcements pages.</li></ul><p>Avoid these for a first pitch:</p><ul><li>The largest Straits Times Index (STI) names, such as DBS or Singtel. Many analysts cover them, and finding something they’ve all missed is hard.</li><li>Thinly traded stocks with no coverage, common on Catalist (SGX’s board for smaller companies, supervised by sponsor firms). You can’t check your view against anyone’s, and a fund couldn’t buy enough shares to matter.</li><li>Companies under a takeover or privatisation offer. The price sits near the offer.</li><li>Single-event bets, such as a biotech waiting on one trial.</li><li>S-REITs (Singapore real estate investment trusts), unless the team you’re applying to covers them. They’re valued on distribution yield and asset value, which makes for a different kind of pitch.</li></ul><p>Before the interview, find out the firm’s own rating on your stock if you can. Pitching against their analyst’s call is fine, as long as you know what it is and can say where you differ.</p><p>Harbour Foods passes. It runs 80 neighbourhood supermarkets in Singapore and trades on the SGX Mainboard at S$1.30 a share. With 415m shares, it’s worth about S$540m. Two local brokers cover it.</p><h2 id=\"find-the-variant-view\">Find the Variant View</h2><p>The variant view is the specific point where you disagree with the market. Write it as three sentences before you build anything.</p><ol><li>What the market thinks.</li><li>What you think.</li><li>Why the gap exists.</li></ol><p>To learn what the market thinks, start with consensus, the average of the brokers’ forecasts. Your university’s finance lab or library may have Bloomberg or Capital IQ, which show it directly. Then read the broker notes, or the summaries of them in The Edge Singapore’s broker roundups and the business pages. Read the company’s latest results slides too, and the recording or transcript of its results briefing if there is one.</p><p>For Harbour Foods, the three parts look like this.</p><ol><li>The market sees a mature grocer with flat same-store sales. It expects the EBIT (operating profit) margin to return to 6.0% next year once a one-off cost drops out. Both brokers forecast earnings per share (EPS) of about 10.3 cents for FY2027.</li><li>You think the margin reaches 7.0%, because the distribution centre Harbour Foods opened this year will cut logistics costs by about 1% of sales. Management has said so, and the centre is already running.</li><li>This year the company paid to run its old warehouses and the new centre side by side, a one-off cost of S$8m. That cut this year’s EPS to about 8.2 cents, so on screens the stock looks expensive at about 16x this year’s earnings. Both brokers are holding margin at 6.0% until the savings show up in reported numbers. Few other investors are checking a S$540m company with two analysts.</li></ol><p>Interviewers push hardest on the third part. Gaps usually come from one of these:</p><ul><li>a company too small for many analysts to watch</li><li>a one-off that makes reported numbers misleading</li><li>a change that isn’t in the numbers yet</li><li>an overreaction to bad news</li></ul><p>If you can’t say why the gap exists, assume the market is right and pick another stock.</p><p>In a real pitch, your own legwork goes here. Visit stores, read competitors’ results, and look for job ads that show what the company is building.</p><h2 id=\"build-a-simple-model\">Build a Simple Model</h2><p>Keep it to one sheet, with three years of history and one or two years of forecast. Model the lines your thesis depends on with care, and hold the rest close to their history.</p><h3 id=\"revenue-and-margin\">Revenue and Margin</h3><p>Build revenue from its drivers rather than growing last year’s figure by a percentage. For a retailer, that’s stores × sales per store. For a bank, it would be loans × net interest margin.</p><p>For Harbour Foods:</p><ul><li>Stores. It opens about four a year, so the average number trading rises from 80 this year to 84 in FY2027.</li><li>Sales per store. You hold this flat at S$10.0m. Same-store sales have been flat, and holding them there means your case doesn’t rely on shoppers spending more.</li><li>Revenue. 84 × S$10.0m = S$840m.</li><li>EBIT margin. This year’s reported margin is 5.0%. Without the S$8m one-off, which is 1.0% of this year’s S$800m revenue, it’s 6.0%. Add 1.0 point of logistics savings and you get 7.0%.</li></ul><h3 id=\"from-profit-to-eps\">From Profit to EPS</h3><p>Below EBIT, add interest, take off tax, then divide by the number of shares. Use the effective tax rate from the annual report. Singapore’s headline corporate tax rate is 17%, and that’s what we use for Harbour Foods. Take the share count from the latest results.</p><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Harbour Foods, FY2027 forecast</th><th>Working</th><th class=num>S$m</th></tr></thead><tbody><tr><td>Revenue</td><td>84 stores × S$10.0m</td><td class=num>840.0</td></tr><tr><td>EBIT</td><td>7.0% × 840.0</td><td class=num>58.8</td></tr><tr><td>Net interest income</td><td>On S$40m of net cash</td><td class=num>1.2</td></tr><tr><td>Profit before tax</td><td>58.8 + 1.2</td><td class=num>60.0</td></tr><tr><td>Tax</td><td>17% × 60.0</td><td class=num>(10.2)</td></tr><tr><td>Net profit</td><td>60.0 − 10.2</td><td class=num>49.8</td></tr><tr><td>EPS</td><td>49.8 ÷ 415m shares</td><td class=num>12.0 cents</td></tr></tbody></table></div><p>Now run the same model at a 6.0% margin. EBIT is S$50.4m, profit before tax S$51.6m, net profit S$42.8m and EPS 10.3 cents. That matches the brokers, so you know the whole gap between you and the market is the margin. Your EPS is about 16% above consensus. Rebuilding consensus like this is the quickest way to see what the market is assuming.</p><h2 id=\"turn-eps-into-a-target-price\">Turn EPS Into a Target Price</h2><p>The simplest target price is a multiple times next year’s EPS. P/E (share price ÷ EPS) suits a steady, profitable business like a grocer. Use EV/EBITDA instead when the companies you’re comparing carry very different amounts of debt. EV (enterprise value) values the whole business, debt included, and EBITDA is profit before interest, tax, depreciation and amortisation. Neither depends on how the company is funded.</p><p>For the multiple, look at what similar listed companies trade at, and at the stock’s own range over the past few years. Say the regional grocers you compare it with trade at 12x to 15x next year’s earnings. Harbour Foods is smaller and trades less than most of them, so you use 13x, near the low end.</p><ul><li>Target price: 13 × 12.0 cents = 156 cents, or S$1.56.</li><li>Upside: (S$1.56 − S$1.30) ÷ S$1.30 = 20%.</li></ul><p>Today the stock trades at 12.6x consensus EPS (S$1.30 ÷ 10.3 cents). Almost all of your upside comes from higher earnings, and very little from a higher multiple. A pitch that needs both higher earnings and a higher multiple is two bets, and both have to come off.</p><h3 id=\"the-dcf-check\">The DCF Check</h3><p>A discounted cash flow (DCF) valuation tests the multiple. For a mature business, a one-line version is enough: next year’s free cash flow ÷ (discount rate − long-term growth rate).</p><p>Free cash flow for FY2027:</p><ul><li>EBIT after tax: S$58.8m × (1 − 17%) = S$48.8m.</li><li>Add back depreciation of S$20.0m, which reduced EBIT but isn’t a cash cost.</li><li>Take off capital spending of S$24.0m, for four new stores and upkeep of the rest.</li><li>Free cash flow: S$48.8m + S$20.0m − S$24.0m = S$44.8m.</li></ul><p>Grocers collect cash from shoppers before they pay suppliers, so you can leave working capital out of a rough check.</p><p>Say the discount rate is 9% and long-term growth is 2%. S$44.8m ÷ (9% − 2%) = S$640m for the business. Add S$40m of net cash for S$680m of equity, or S$1.64 a share (S$680m ÷ 415m shares). That’s about 5% above the S$1.56 from P/E, so the two methods agree.</p><p>Now move the discount rate by one point. At 10% the DCF gives S$1.45, and at 8% it gives S$1.90. Small changes in the inputs move a DCF a long way. That’s why most pitches lead with the multiple and use the DCF to check it.</p><h2 id=\"catalysts-with-dates\">Catalysts With Dates</h2><p>A catalyst is a dated event that will show the market what you already think. Your target is for 12 months, so every catalyst should land inside that window. For a company with a 31 December year-end, SGX rules set the latest dates for results.</p><ul><li>FY2026 results, due by 1 March 2027 (60 days after the year-end). They confirm the size of the one-off cost and give management a chance to repeat the savings target.</li><li>First-half FY2027 results, due by 14 August 2027 (45 days after 30 June). This is the first half-year without double-running costs. If the EBIT margin is near 7%, both brokers will have to raise their forecasts. This is your main catalyst.</li><li>Store openings through the year, announced on SGX. Each one on schedule supports your revenue line.</li></ul><p>Since 2020, most SGX companies have reported every half-year instead of every quarter, so you get fewer results dates than you would in the US. Plan around the two you have.</p><h2 id=\"risks-and-what-would-make-you-wrong\">Risks and What Would Make You Wrong</h2><p>List the risks to your thesis, with numbers where you can. Leave out generic risks that apply to every stock.</p><ul><li>Savings arrive late or come in smaller. Each 0.5 point of margin is S$4.2m of EBIT and about 0.8 cents of EPS. At a 6.5% margin, EPS is 11.2 cents and the target falls to S$1.45, about 12% upside.</li><li>A price war. If a larger rival cuts prices in the heartland estates, Harbour Foods may have to pass its savings on to shoppers.</li><li>Wages, rent and electricity rising faster than shelf prices.</li><li>Low trading volume, so a fund could struggle to buy or sell a large position.</li></ul><p>Then give the downside case. If the margin stays at 6.0%, EPS is 10.3 cents. Put that on 12x, the bottom of the peer range, and the stock is worth S$1.24, about 5% below today’s price. About 20% upside against about 5% downside is the trade you’re asking the interviewer to accept.</p><p>Finally, say in advance what would prove you wrong. For Harbour Foods, it’s a first-half EBIT margin below 6.5% with no new one-off cost to explain it. If that happens, the thesis has failed and you’d cut the stock to Hold. Interviewers often ask for this, and a clear answer shows you’d change your mind for a reason, before the share price forces you to.</p><h2 id=\"the-one-page-layout\">The One-Page Layout</h2><p>Put the answer at the top and the support underneath, in this order. Date the page and give the share price you used.</p><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Section</th><th>Harbour Foods</th></tr></thead><tbody><tr><td>Recommendation</td><td>Buy</td></tr><tr><td>Price, target and upside</td><td>S$1.30, S$1.56, 20% over 12 months</td></tr><tr><td>Thesis in three points</td><td>1. Logistics savings lift EBIT margin from 6.0% to 7.0% in FY2027. 2. That gives EPS of 12.0 cents, 16% above consensus of 10.3 cents. 3. This year’s one-off cost makes the stock look expensive on screens, and with two brokers covering it, few investors look past that.</td></tr><tr><td>Valuation</td><td>13x FY2027 EPS, near the low end of a 12x to 15x peer range. The DCF check gives S$1.64.</td></tr><tr><td>Catalysts</td><td>FY2026 results by 1 March 2027. First-half FY2027 results by 14 August 2027. Store openings through the year.</td></tr><tr><td>Risks</td><td>Savings late or smaller (S$1.45 at a 6.5% margin). Price war. Rising costs. Low trading volume. Downside case S$1.24.</td></tr></tbody></table></div><p>Under that, add a small table of the key numbers.</p><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th></th><th class=num>FY2026 estimate</th><th class=num>FY2027, yours</th><th class=num>FY2027, consensus</th></tr></thead><tbody><tr><td>Revenue (S$m)</td><td class=num>800</td><td class=num>840</td><td class=num>840</td></tr><tr><td>EBIT margin</td><td class=num>5.0%</td><td class=num>7.0%</td><td class=num>6.0%</td></tr><tr><td>EPS (cents)</td><td class=num>8.2</td><td class=num>12.0</td><td class=num>10.3</td></tr><tr><td>P/E at S$1.30</td><td class=num>15.8x</td><td class=num>10.8x</td><td class=num>12.6x</td></tr></tbody></table></div><p>If there’s room for anything else, make it one chart, such as EBIT margin over five years. Leave out the company history, a SWOT table and anything else the interviewer can look up.</p><h2 id=\"delivering-it-in-two-minutes\">Delivering It in Two Minutes</h2><p>Two minutes is about 250 words at a steady speaking pace. Write the pitch out in full, read it aloud against a timer, then cut it down to notes.</p><ol><li>Recommendation, target and upside, in about 15 seconds. “I’d buy Harbour Foods. My 12-month target is S$1.56, 20% above today’s S$1.30.”</li><li>The three thesis points, in about 60 seconds, with one number each.</li><li>Valuation, in about 20 seconds: the multiple, why you chose it, and the DCF check.</li><li>The main catalyst and what would make you wrong, in about 25 seconds.</li></ol><p>Then stop and let them ask. If you’re running long, cut company background first. The interviewer can read it.</p><h2 id=\"taking-questions\">Taking Questions</h2><p>Most of the interview happens in the questions. Have an answer of a sentence or two ready for each of these.</p><ul><li>What consensus expects and why you differ. Give 10.3 and 12.0 cents and the margin that separates them.</li><li>How you get from revenue to EPS. You should be able to walk through it from memory in five lines.</li><li>Why the market hasn’t seen it. That’s the third part of your variant view.</li><li>Your downside. S$1.24, and the 6.5% margin test.</li><li>What competitors are doing, and what a price war would do to your numbers.</li><li>The price at which you’d stop recommending it. Above about S$1.42, your upside to S$1.56 is under 10%.</li></ul><p>When you don’t know something, say so and say how you’d find out. When a point is weak, concede it and show what’s left. For Harbour Foods, even with no savings at all, the downside is about 5%. Bring the model, on a laptop or printed, since some interviewers ask to see it. Check the share price on the morning of the interview, and redo the upside if it has moved.</p>", "toc": [{"id": "pick-a-stock-you-can-say-something-about", "t": "Pick a Stock You Can Say Something About"}, {"id": "find-the-variant-view", "t": "Find the Variant View"}, {"id": "build-a-simple-model", "t": "Build a Simple Model"}, {"id": "turn-eps-into-a-target-price", "t": "Turn EPS Into a Target Price"}, {"id": "catalysts-with-dates", "t": "Catalysts With Dates"}, {"id": "risks-and-what-would-make-you-wrong", "t": "Risks and What Would Make You Wrong"}, {"id": "the-one-page-layout", "t": "The One-Page Layout"}, {"id": "delivering-it-in-two-minutes", "t": "Delivering It in Two Minutes"}, {"id": "taking-questions", "t": "Taking Questions"}], "words": 2583}, {"slug": "hedge-fund-pitch", "title": "How to Pitch a Stock to a Hedge Fund", "dek": "What a fund asks about your idea, how that differs from a research note, and the record of calls to bring.", "tag": "AM, ER", "mins": 9, "photo": "p-interview", "html": "<p>Pitch the stock as a trade the fund could put money into: long or short, the price, a target, a downside case and the event that will show whether you’re right. Then expect questions on each of those, and on how quickly the fund could sell if you’re wrong. To build the pitch itself, with the model and the one-page layout, start with <a href=\"#library/guide/first-stock-pitch\">Your First Stock Pitch, Start to Finish</a>.</p><p>At a fund, analysts research ideas and a portfolio manager (PM) decides what goes into the portfolio and how much. Many hedge funds can also short a stock, which means selling borrowed shares to profit if the price falls, so a reasoned sell is a full pitch. Long-only asset managers can only buy. They’re usually measured against a benchmark index, so their version of a sell is to hold less of a stock than the index does. In an interview, the person questioning you is playing the PM.</p><h2 id=\"how-a-fund-pitch-differs-from-a-sell-side-note\">How a Fund Pitch Differs From a Sell-Side Note</h2><p>Sell-side analysts work at brokers and banks. They publish research on a list of companies for the broker’s clients, many of which are funds. A pitch to a fund uses the same method, but the reader and the stakes differ.</p><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th></th><th>Sell-side research note</th><th>Pitch to a fund</th></tr></thead><tbody><tr><td>Written for</td><td>The broker’s clients, often many funds at once</td><td>One PM deciding whether to commit the fund’s money</td></tr><tr><td>The call</td><td>A rating such as Buy, Hold or Sell, and a 12-month target price</td><td>Long, short or no position, with a target, a downside and a size</td></tr><tr><td>Which stocks</td><td>Every company on the analyst’s coverage list, updated after each set of results</td><td>Only stocks where you disagree with the market. Most ideas are dropped</td></tr><tr><td>Consensus</td><td>The analyst’s forecasts are part of it</td><td>The idea makes money only if consensus is wrong</td></tr><tr><td>Timing</td><td>Usually a 12-month view</td><td>As long as the catalyst takes, while the money could be earning elsewhere</td></tr><tr><td>Being wrong</td><td>A later note changes the rating</td><td>The fund loses money, and the position is cut or closed</td></tr></tbody></table></div><p>Consensus is the average of the brokers’ forecasts for a company. Two sell-side habits weaken a fund pitch. The first is covering everything, from company history to every business segment, when the PM wants the one or two things that will move the price. The second is a target price with no downside. A fund weighs what it could lose as closely as what it could make.</p><h2 id=\"what-the-market-believes-and-why-you-disagree\">What the Market Believes and Why You Disagree</h2><p>The variant view is where you part from the market. At a fund, start from the share price and work out what it assumes. If the price already reflects your view, there’s no trade.</p><aside class=\"lb-note\"><p>Rochor Components and every figure about it are made up. They’re consistent, so you can check each step.</p></aside><p>Rochor Components makes parts for chip-making equipment and is listed on the SGX Mainboard. It trades at S$2.00 a share, and with 500m shares it’s worth S$1.0bn. Its largest customer cut orders through 2026 while it used up its own stock of parts.</p><ol><li>What the market believes. Orders stay weak through 2027. Consensus earnings per share (EPS) for FY2027 is 16.0 cents, or net profit of S$80m. At S$2.00 the stock trades at 12.5x that (S$2.00 ÷ 16.0 cents), close to its average over the past five years. The price assumes consensus is right.</li><li>What you believe. Orders recover from the second quarter of 2027. You forecast FY2027 net profit of S$110m, or EPS of 22.0 cents.</li><li>Why the gap exists. In its latest results, the customer said its stock of parts is back to normal and it plans to spend more in 2027. The brokers covering Rochor are waiting for Rochor’s own orders to turn before they raise their forecasts.</li></ol><p>At today’s 12.5x, EPS of 22.0 cents gives a target of S$2.75 (12.5 × 22.0 cents), 37.5% above the current price. All of that upside comes from earnings and none from a higher multiple.</p><p>A fund pushes hardest on the third line, and asks who is on the other side of your trade. The customer’s results are public, so others have read them. Your answer has to explain why they haven’t acted. For example, most of Rochor’s holders may track its own reported orders, which lag the customer’s by a quarter or two. Your edge has to come from public information you’ve worked on harder. Trading on material information that isn’t public is insider trading, a crime in Singapore.</p><p>Expect a challenge on the multiple too. Investors often pay less for a cyclical company’s earnings when they’re high, because they expect them to fall again. Show the target at 11x as well. That’s S$2.42 (11 × 22.0 cents), still 21% upside.</p><h2 id=\"catalysts-and-timing\">Catalysts and Timing</h2><p>A catalyst is a dated event that will make the market see what you see. At a fund, timing is part of the thesis. A position that sits still for a year has cost the fund what that money could have earned elsewhere. A position that falls first may be cut before you’re proved right.</p><p>For Rochor, with a 31 December year-end:</p><ul><li>The customer’s quarterly results. They show whether its orders are rising before Rochor reports its own.</li><li>Rochor’s FY2026 results, due by 1 March 2027, 60 days after the year-end under SGX rules. Management will comment on orders.</li><li>Rochor’s first-half FY2027 results, due by 14 August 2027 (45 days after 30 June). This is the main catalyst. If revenue is rising, the brokers will have to raise their forecasts.</li></ul><p>Say in advance what you’d do if a catalyst passes and nothing changes. If the first-half results don’t show the recovery, the thesis is late or wrong. You’d cut the position instead of waiting for the next set of results.</p><h2 id=\"what-would-prove-you-wrong\">What Would Prove You Wrong</h2><p>Name the test before the interviewer asks. Make it something you can check, and tie it to the thesis.</p><p>For Rochor, you’d be wrong if:</p><ul><li>first-half FY2027 revenue is no higher than in the second half of FY2026</li><li>the customer cuts its spending plans for 2027</li></ul><p>Some funds also cut any position after a set loss, whatever the reason. Know which rule you’d follow, thesis or price, and say so. An analyst who can’t say what would change their mind sounds like one who’d hold a loser too long.</p><h2 id=\"downside-and-position-size\">Downside and Position Size</h2><p>The downside case is the price you’d expect if your thesis fails. For Rochor, orders stay weak and EPS comes in at 15.0 cents, a little below consensus. Put that on 11x, the bottom of the stock’s range over five years, and the price is S$1.65, 17.5% below today.</p><p>So you’re offering 37.5% upside against 17.5% downside, a little over 2 to 1. That’s the ratio a PM will compare with other ideas.</p><p>The PM decides the size, but you should know what your downside costs the fund. Size is usually stated as a share of the fund’s capital. Say the fund has S$500m and puts 3% into Rochor.</p><ul><li>Position: 3% × S$500m = S$15m.</li><li>Loss in the downside case: 17.5% × S$15m = S$2.6m, about 0.5% of the fund.</li><li>Share of Rochor: S$15m ÷ S$1.0bn = 1.5% of the company.</li></ul><p>Funds set their own limits on how much one position can lose, so ask what this one uses rather than guessing. A clearer catalyst and a more liquid stock both support a larger position. Many funds size a short smaller than a long, because a price can rise without limit, so the possible loss has no ceiling.</p><h2 id=\"liquidity-and-getting-out\">Liquidity and Getting Out</h2><p>Liquidity is how quickly the fund could buy or sell without moving the price. Check the stock’s average daily traded value, in dollars, over the past three months.</p><p>Say Rochor trades S$3m a day, and the fund keeps its own trading to, say, 20% of each day’s volume. It can buy S$0.6m a day, so a S$15m position takes 25 trading days to build, and as long to sell. If the thesis breaks, the fund needs five weeks to get out. That’s why liquidity limits position size in smaller SGX stocks, and why a PM will ask about it.</p><p>Shorts add their own problems. The fund borrows the shares and pays the lender a fee, and for small companies the shares can be expensive or impossible to borrow. If the price rises fast, short sellers buying back to limit their losses can push it higher still. This is a short squeeze.</p><h2 id=\"the-opening-minute\">The Opening Minute</h2><p>Start with the trade, the numbers and the test. Background comes later, if the PM asks for it.</p><p>“I’d buy Rochor Components at S$2.00. My target is S$2.75 by the end of August 2027, 37.5% higher, and my downside case is S$1.65, 17.5% lower. Consensus has FY2027 EPS at 16 cents. I have 22, because the largest customer’s own results show orders turning from the second quarter. The catalyst is the first-half results, due by 14 August. I’m wrong if first-half revenue isn’t above the second half of 2026, and then I’d sell.”</p><p>That takes under a minute. Then stop and let them ask.</p><h2 id=\"a-dated-record-of-your-calls\">A Dated Record of Your Calls</h2><p>Fund interviewers may ask what you’ve recommended before and how it turned out. A dated record answers with evidence. It shows that you formed views before you knew the result, that you measure yourself against the market, and what you did when a call went against you.</p><aside class=\"lb-note\"><p>Stocks A, B and C are made up, to show the format.</p></aside><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Date</th><th>Stock</th><th>Call</th><th class=num>Price</th><th class=num>Target</th><th>Wrong if</th><th>Result</th><th>Index, same period</th></tr></thead><tbody><tr><td>10 Mar 2025</td><td>Stock A</td><td>Long</td><td class=num>S$1.20</td><td class=num>S$1.50</td><td>Half-year sales fall</td><td>S$1.44 after 12 months, up 20%</td><td>Up 8%</td></tr><tr><td>2 Jun 2025</td><td>Stock B</td><td>Short</td><td class=num>S$4.00</td><td class=num>S$3.00</td><td>Price above S$4.60</td><td>Closed at S$4.60 in August, a 15% loss</td><td>Up 3%</td></tr><tr><td>15 Sep 2025</td><td>Stock C</td><td>Long</td><td class=num>S$0.80</td><td class=num>S$1.00</td><td>Margin below 10%</td><td>S$0.84 after 12 months, up 5%</td><td>Up 9%</td></tr></tbody></table></div><p>Stock C made money and still trailed the index by 4 percentage points, so owning the index would have done better. Stock B lost 15%, and you closed it at the level you set in advance. Be ready to talk through both.</p><p>To keep the record honest:</p><ul><li>Write each entry on the day, with the price, before you know the outcome.</li><li>Never edit an old entry. Add updates as new, dated lines.</li><li>Compare each result with the index over the same period.</li><li>Keep it somewhere that dates entries for you, such as an email to yourself or a document with version history.</li></ul><h2 id=\"a-checklist-before-the-interview\">A Checklist Before the Interview</h2><ul><li>The trade in one sentence: long or short, price, target and downside.</li><li>The variant view in three lines, with the consensus figure you differ from.</li><li>What today’s price implies, worked back from the multiple.</li><li>Dated catalysts inside your time frame.</li><li>What would prove you wrong, as a number or an event.</li><li>Your downside case, and what it would cost the fund at a stated size.</li><li>Average daily traded value, and how many days it would take to sell.</li><li>The opposing case, argued as well as its holders would argue it.</li><li>Today’s share price, checked that morning, with the upside redone.</li><li>Your record of calls, with at least one that lost money.</li></ul>", "toc": [{"id": "how-a-fund-pitch-differs-from-a-sell-side-note", "t": "How a Fund Pitch Differs From a Sell-Side Note"}, {"id": "what-the-market-believes-and-why-you-disagree", "t": "What the Market Believes and Why You Disagree"}, {"id": "catalysts-and-timing", "t": "Catalysts and Timing"}, {"id": "what-would-prove-you-wrong", "t": "What Would Prove You Wrong"}, {"id": "downside-and-position-size", "t": "Downside and Position Size"}, {"id": "liquidity-and-getting-out", "t": "Liquidity and Getting Out"}, {"id": "the-opening-minute", "t": "The Opening Minute"}, {"id": "a-dated-record-of-your-calls", "t": "A Dated Record of Your Calls"}, {"id": "a-checklist-before-the-interview", "t": "A Checklist Before the Interview"}], "words": 2006}, {"slug": "sales-trading-basics", "title": "Sales & Trading Without the Jargon", "dek": "Desks, products and what a day on the floor looks like for an intern.", "tag": "S&T", "mins": 9, "photo": "p-interview", "html": "<p>Sales and trading is the part of a bank that buys and sells financial products for clients, then manages the risk those trades leave behind. The clients are mostly institutions, such as fund managers, insurers, companies, central banks and private banks. The bank earns the gap between the prices it buys and sells at, and loses money when the positions it holds move against it.</p><h2 id=\"sales-trading-and-structuring\">Sales, Trading and Structuring</h2><p><strong>Salespeople</strong> look after clients. A salesperson knows what each fund holds and what it’s worried about, sends it trade ideas and takes its orders to the traders.</p><p><strong>Traders</strong> set prices and own the risk. When a client sells, the trader buys and holds the position until they can offset it.</p><p><strong>Structurers</strong> build custom products from standard parts, such as a bond combined with an option, for clients whose needs no standard product meets. An option is the right to buy or sell something at a fixed price later.</p><h3 id=\"one-client-trade-step-by-step\">One Client Trade, Step by Step</h3><aside class=\"lb-note\"><p>The prices in this example are made up.</p></aside><p>A Singapore fund holds US$50m of US bonds and reports its returns in Singapore dollars. If the US dollar falls against the Singapore dollar, the fund loses money even when the bonds do well. It decides to hedge, which means locking in an exchange rate now.</p><ol><li>The fund’s dealer messages the bank’s FX salesperson: “Price to sell US$50m against SGD, three months forward.” A forward is an agreement to exchange currencies at a fixed rate on a future date.</li><li>The salesperson asks the forwards trader. The spot rate, for exchanging money now, is 1.3000. US interest rates are higher than Singapore’s in this example, so the three-month forward rate is lower, at 1.2950.</li><li>The trader quotes 1.2948 / 1.2952. The bid, 1.2948, is where the bank buys US dollars. The ask, 1.2952, is where it sells them. The gap is the spread, here 4 pips. A pip is 0.0001.</li><li>The fund sells at 1.2948. In three months it receives S$64.74m for its US$50m, whatever the exchange rate does in between.</li><li>The bank bought 2 pips below the mid-price of 1.2950. Each pip on US$50m is worth S$5,000, so the trade made S$10,000 on paper.</li><li>The trader now holds the risk. A 10-pip drop in USD/SGD before they offset it would cost S$50,000, five times what the spread earned. So they offset most of it within minutes, with other banks or against other clients’ orders.</li></ol><p>That is flow trading. Flow is the stream of client orders coming through a desk, and a flow trader’s job is to price it well and avoid losing money while holding it.</p><p>The fund pays for its hedge too. Locking in 1.2950 instead of 1.3000 costs 50 pips, or S$250,000 over three months. That cost reflects the gap between US and Singapore interest rates, and it’s a form of carry. Carry is what a position earns or costs you over time if prices don’t move.</p><p>A structurer joins if the fund wants something custom, say protection below 1.2800 that still lets it keep the gains if the US dollar rises. That needs an option, which the structurer designs and prices.</p><h2 id=\"the-main-desks-and-what-they-trade\">The Main Desks and What They Trade</h2><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Desk</th><th>What it trades</th><th>What moves it</th></tr></thead><tbody><tr><td>Rates</td><td>Government bonds, such as US Treasuries and Singapore Government Securities, and interest rate swaps, where one side pays a fixed rate and the other a floating rate such as SORA, Singapore’s benchmark overnight rate</td><td>Central banks, inflation, jobs data</td></tr><tr><td>FX</td><td>Currencies for now (spot) and later (forwards), and options on them. Asian desks also trade non-deliverable forwards (NDFs), settled in US dollars, for currencies such as the Korean won that can’t move freely offshore</td><td>Interest rate gaps, trade flows, central banks</td></tr><tr><td>Credit</td><td>Company bonds, including Asian companies’ US dollar bonds, and credit default swaps, which pay out if a company defaults</td><td>Company results, appetite for risk</td></tr><tr><td>Equities and derivatives</td><td>Shares traded for funds (cash equities), plus options and structured notes, which are bonds whose payout depends on shares or indices</td><td>Earnings, index moves, volatility</td></tr><tr><td>Commodities</td><td>Oil, metals and farm products, mostly through futures (forwards traded on an exchange) and swaps</td><td>Supply, demand, shipping, weather</td></tr></tbody></table></div><h2 id=\"why-singapore-is-an-fx-and-rates-hub\">Why Singapore Is an FX and Rates Hub</h2><p>In the Bank for International Settlements’ latest three-yearly survey, <a href=\"https://www.mas.gov.sg/news/media-releases/2025/singapore-strengthens-position-as-third-largest-global-fx-centre\" target=\"_blank\" rel=\"noopener\">FX trading in Singapore averaged US$1.49tn a day in April 2025</a>. That makes it the third-largest FX centre after the UK and the US, and the largest in Asia. Over-the-counter interest rate derivatives, traded directly between two parties rather than on an exchange, averaged US$208bn a day.</p><p>There’s a local reason FX matters too. <a href=\"https://www.mas.gov.sg/-/media/mas-media-library/monetary-policy/singapores-monetary-policy-framework/faqs/mp_faqs.pdf\" target=\"_blank\" rel=\"noopener\">MAS runs monetary policy through the exchange rate</a>. It steers the Singapore dollar against a basket of currencies and doesn’t set an interest rate. As a result, SORA generally tracks US rates, and a Singapore rates trader watches the Fed and the currency market all day.</p><h2 id=\"banks-versus-trading-firms\">Banks Versus Trading Firms</h2><p>Bank desks are flow desks. They earn most of their money from clients and are judged on P&amp;L, short for profit and loss, the running total of what a desk has made or lost.</p><p>Proprietary trading firms such as Optiver, IMC, Jane Street and Flow Traders trade their own money. Most of what they do is market making, which means quoting a bid and an ask on exchanges all day and earning small spreads on a huge number of trades. Software does most of the quoting, and traders set the strategy and manage the risk.</p><p>They also hire differently.</p><ul><li><strong>Banks</strong> hire mainly through penultimate-year summer programmes. Expect online tests and a video interview, then a final round on markets and motivation. Many programmes rotate you across two or three desks before offers.</li><li><strong>Trading firms</strong> test how fast you handle numbers. Optiver, for example, has used a short timed mental maths test with no calculator early in its process. Later rounds at most trading firms use probability questions and market-making games, where you quote a bid and ask on something uncertain, such as the sum of three dice, while the interviewer trades against you. Jane Street says its <a href=\"https://www.janestreet.com/join-jane-street/internships/trading/\" target=\"_blank\" rel=\"noopener\">trading internship</a> assumes no finance knowledge.</li></ul><h2 id=\"an-intern-s-day-on-a-bank-desk\">An Intern’s Day on a Bank Desk</h2><p>Times are Singapore time during a summer internship. Desks differ, but the shape is similar.</p><ul><li><strong>6:45am.</strong> Read the overnight news: the US close, Treasury yields, and handover notes from the bank’s London and New York desks.</li><li><strong>7:15am.</strong> Morning meeting. Strategists give their view, each desk covers what moved and what clients did, and someone lists the day’s data releases. On many desks an intern gives a one-minute market recap.</li><li><strong>8:00am.</strong> Tokyo opens, and Singapore stocks follow at 9:00am. Sit with a trader or salesperson, listen to their calls, and note every term you don’t know to ask about when it’s quiet.</li><li><strong>12:00pm.</strong> Asia slows down over lunch. Work on your project, such as a chart of SORA against US rates for a client note.</li><li><strong>3:00pm.</strong> London opens and the desk picks up again.</li><li><strong>5:30pm.</strong> The desk values its positions at closing prices and the day’s P&amp;L comes out. Ask a trader how much came from client trades and how much from the market moving.</li><li><strong>7:00pm.</strong> Most interns go home. Big US data, such as the monthly jobs report, comes out at 8:30pm Singapore time in the northern summer.</li></ul><p>Some desks give interns a paper portfolio of trade ideas and ask for its P&amp;L each evening.</p><h2 id=\"what-interviews-test\">What Interviews Test</h2><ul><li><strong>A market view you can defend.</strong> Say where one market is going and why, in three sentences, then say what would prove you wrong. Interviewers push back on purpose. Hold your view unless they give you a real reason to change it.</li><li><strong>A trade pitch.</strong> Give the trade, why now, the target, the stop-loss (the level where you exit and take the loss) and the carry. For example, you expect MAS to slow the Singapore dollar’s rise at its next review, so you buy USD/SGD at 1.3000, with a target of 1.3200 and a stop at 1.2900. You risk 100 pips to make 200, and because US rates are higher in this example, you earn carry while you wait.</li><li><strong>Mental maths.</strong> Expect questions like 0.25% of US$50m (US$125,000), a 15-pip move on US$20m of USD/SGD (S$30,000), or 17 × 23 (391).</li><li><strong>Probability.</strong> You roll a die and win S$1 for each dot, so a fair price to play is S$3.50. With one optional reroll, you reroll on 1, 2 or 3. Half the time you keep a roll averaging 5, and half the time you reroll and expect 3.5, so the price rises to S$4.25.</li><li><strong>Bonds.</strong> A bond’s yield is the return you get if you buy at today’s price and hold it to the end. Price and yield move in opposite directions. If a bond pays a fixed 3% and new bonds pay 4%, its price falls until it yields about 4% to a new buyer.</li><li><strong>Duration.</strong> Duration is roughly the percentage change in a bond’s price when yields move 1 percentage point. A bond with a duration of 7 loses about 1.75% if yields rise 25 basis points (a basis point is 0.01%). On S$10m, that’s about S$175,000. Carry on a bond is the coupon you earn minus the cost of borrowing to hold it.</li><li><strong>FX.</strong> Know what moves USD/SGD, and how MAS’s exchange rate policy feeds through to SORA.</li></ul><h2 id=\"how-to-prepare\">How to Prepare</h2><p><strong>Follow three markets every morning.</strong> For example, the US 10-year Treasury yield, USD/SGD and the S&amp;P 500 or the Straits Times Index. Write down the level, the change and a one-line reason. After a month you can talk about any of them without notes.</p><p><strong>Keep a trade journal.</strong> Log each idea before you know how it turns out, then record the result. Here’s an example entry.</p><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Date</th><th>Trade</th><th class=num>Entry</th><th class=num>Target</th><th class=num>Stop</th><th>Reason</th><th>Result</th></tr></thead><tbody><tr><td>3 Mar</td><td>Buy USD/SGD</td><td class=num>1.3000</td><td class=num>1.3200</td><td class=num>1.2900</td><td>Expect MAS to slow the Singapore dollar’s rise</td><td>Stopped out at 1.2900, lost 100 pips</td></tr></tbody></table></div><p>Be ready to talk through two or three entries in an interview, including one that lost.</p><p><strong>Practise mental maths daily</strong> for a month before you apply, using timed drills.</p><p><strong>Read MAS’s Monetary Policy Statement.</strong> MAS publishes it four times a year, in January, April, July and October. It’s short, and it shows how MAS reads the economy and why the Singapore dollar moves.</p>", "toc": [{"id": "sales-trading-and-structuring", "t": "Sales, Trading and Structuring"}, {"id": "the-main-desks-and-what-they-trade", "t": "The Main Desks and What They Trade"}, {"id": "why-singapore-is-an-fx-and-rates-hub", "t": "Why Singapore Is an FX and Rates Hub"}, {"id": "banks-versus-trading-firms", "t": "Banks Versus Trading Firms"}, {"id": "an-intern-s-day-on-a-bank-desk", "t": "An Intern's Day on a Bank Desk"}, {"id": "what-interviews-test", "t": "What Interviews Test"}, {"id": "how-to-prepare", "t": "How to Prepare"}], "words": 1833}, {"slug": "private-banking-analyst", "title": "What a Private Banking Analyst Does", "dek": "Client reviews, product work and how the analyst role differs from relationship management.", "tag": "PB", "mins": 7, "photo": "p-coaching", "html": "<p>A private banking analyst does the preparation behind a relationship manager (RM) and their clients. You build portfolio reviews, research products, collect onboarding documents and check that trades went through. The RM owns the clients and leads the conversations. Your job is to make sure they never walk into a meeting without the right numbers.</p><p>Some banks call the role assistant relationship manager or associate. The work is much the same.</p><h2 id=\"who-private-banks-serve\">Who Private Banks Serve</h2><p>Clients are wealthy individuals and families from Singapore and across Asia. They include founders, people who have sold a business, and the family offices some of them set up to manage their money.</p><p>In Singapore, private banks serve accredited investors. That’s a category set out in <a href=\"https://sso.agc.gov.sg/Act/SFA2001?ProvIds=pr4A-\" target=\"_blank\" rel=\"noopener\">section 4A of the Securities and Futures Act</a> for individuals with net personal assets above S$2m (counting their home at no more than S$1m), net financial assets above S$1m, or income of at least S$300,000 in the past 12 months. Clients must opt in to be treated as one. In return they can buy products closed to retail investors, with fewer safeguards.</p><p>Banks set their own minimums on top of that, and few publish them. One of the local banks, for example, <a href=\"https://www.dbs.com.sg/private-banking/why-us.page\" target=\"_blank\" rel=\"noopener\">states US$5m</a> in investable assets for its private bank.</p><h2 id=\"the-team-around-a-client\">The Team Around a Client</h2><ul><li><strong>Relationship manager.</strong> Also called a client adviser or private banker. Owns the client and is measured on revenue and net new money, meaning the assets clients bring in minus what they take out.</li><li><strong>Analyst or assistant RM.</strong> Supports one RM or a small team.</li><li><strong>Investment counsellor or adviser.</strong> A markets specialist who turns the bank’s house view, its official view on markets, into ideas for each portfolio and joins client meetings.</li><li><strong>Product specialists.</strong> Experts in one area, such as bonds, equities, FX, funds or structured products (packages of a bond and an option), who price trades and explain products.</li><li><strong>Credit.</strong> Approves and monitors loans, mostly Lombard loans, which are loans secured on the client’s portfolio.</li><li><strong>Compliance and onboarding.</strong> Check who the client is and where their money came from, before the account opens and for as long as it stays open.</li></ul><h2 id=\"the-analyst-s-weekly-work\">The Analyst’s Weekly Work</h2><ul><li><strong>Portfolio reviews.</strong> Pull each client’s holdings, performance and asset mix, and compare them with the risk profile the client agreed to.</li><li><strong>Meeting packs.</strong> Turn the review into a few pages the RM can talk through, with product ideas that fit.</li><li><strong>Product research.</strong> Read term sheets (the summary of a product’s terms), screen bonds by maturity, rating and yield, and compare funds.</li><li><strong>KYC and onboarding.</strong> KYC means know your customer. You collect identity documents and evidence of source of wealth, meaning how the client made their money. If a client sold a logistics company for, say, S$40m, compliance will want the sale agreement and the bank statement showing the money arriving.</li><li><strong>Trade support.</strong> Prepare order details, check that the client’s profile and paperwork allow the product, and confirm the trade settled. Advising and dealing for clients are regulated, so until the bank registers you with MAS as a representative, you work behind the RM.</li><li><strong>Monitoring.</strong> Track bond maturities, corporate actions such as rights issues, loan limits and KYC reviews coming due.</li></ul><h3 id=\"a-worked-portfolio-review\">A Worked Portfolio Review</h3><aside class=\"lb-note\"><p>This client and these numbers are an example.</p></aside><p>A business owner has US$10m at the bank, a balanced risk profile and a US$2m Lombard loan. Before the quarterly meeting, your review shows this.</p><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th>Holding</th><th class=num>Value</th><th class=num>Share</th><th>Target</th></tr></thead><tbody><tr><td>Equities</td><td class=num>US$4.8m</td><td class=num>48%</td><td>40%</td></tr><tr><td>One listed stock, within equities</td><td class=num>US$1.6m</td><td class=num>16%</td><td>10% maximum</td></tr><tr><td>Bonds</td><td class=num>US$3.5m</td><td class=num>35%</td><td>40%</td></tr><tr><td>Funds</td><td class=num>US$1.0m</td><td class=num>10%</td><td>10%</td></tr><tr><td>Cash</td><td class=num>US$0.7m</td><td class=num>7%</td><td>10%</td></tr></tbody></table></div><p>Equities are 8 percentage points over target after a strong year. Selling US$0.6m of the single stock and US$0.2m of other shares brings equities to 40% and the stock to 10%. Putting US$0.5m of the proceeds into bonds brings bonds to 40%, and the other US$0.3m takes cash to 10%.</p><p>A US$1m bond matures on 15 January, so the RM needs reinvestment ideas ready. And a 30% fall in that one stock would cost the client US$480,000 and shrink what the loan is secured on, which the credit team will ask about.</p><p>You don’t decide any of this. The RM and the investment counsellor do. You make sure the numbers are right and on the page.</p><h2 id=\"how-the-analyst-role-differs-from-the-rm-s\">How the Analyst Role Differs from the RM’s</h2><div class=\"lb-tbl\" tabindex=\"0\"><table><thead><tr><th></th><th>Relationship manager</th><th>Analyst</th></tr></thead><tbody><tr><td>Clients</td><td>Owns them and the relationship</td><td>Supports the RM’s clients and handles their requests</td></tr><tr><td>Targets</td><td>Revenue and net new money, which drive the bonus</td><td>Usually none of their own</td></tr><tr><td>Time</td><td>Meetings, calls and travel to see clients</td><td>Mostly at the desk on reviews, packs and paperwork</td></tr><tr><td>Next step</td><td>Senior RM, team head</td><td>Junior RM, investment counsellor or product specialist</td></tr></tbody></table></div><p>The RM job is a sales job, and RM pay follows the money clients bring and keep at the bank. At most banks the step up is to junior RM, with a few clients handed over and a target to grow them.</p><h2 id=\"licences-and-exams-in-singapore\">Licences and Exams in Singapore</h2><p>You don’t need any of these to apply or to intern. The bank tells you which to take once you join.</p><ul><li><strong>CACS.</strong> The industry’s Private Banking Code of Conduct requires anyone at a private bank who advises accredited investors in a client-facing role to pass the <a href=\"https://www.ibf.org.sg/exams/cacs/details/register\" target=\"_blank\" rel=\"noopener\">Client Adviser Competency Standards</a> exams before giving advice. The Institute of Banking and Finance (IBF) runs them. Paper 1 covers legislation, regulations and industry codes. Paper 2 covers industry and product knowledge. CFA charterholders are exempt from Paper 2.</li><li><strong>CMFAS.</strong> The Capital Markets and Financial Advisory Services exams, run by IBF and the Singapore College of Insurance, are the exams most people who advise or deal for clients in Singapore must pass. Under MAS’s rules, private bankers who advise only accredited investors don’t need them, as long as any dealing is limited to passing on their own clients’ orders and they’ve passed CACS. Staff hired mainly to execute trades still need the CMFAS dealing modules.</li></ul><h2 id=\"graduate-programmes-and-internships\">Graduate Programmes and Internships</h2><p>The large Swiss, US and local private banks in Singapore hire graduates into analyst or associate programmes. These usually start with training on products and rules, then place you with an RM team, an investment team or a product desk.</p><p>Interns usually join an RM team, for a summer or off-cycle, and do a lighter version of the analyst work above. Smaller private banks and independent wealth managers hire when they need people.</p><h2 id=\"skills-that-matter\">Skills That Matter</h2><p><strong>Languages.</strong> Many banks organise RM teams by client market, such as Greater China, Indonesia or India. Mandarin, Bahasa Indonesia, Thai or another regional language can decide which team takes you. Put it near the top of your CV, and be ready to use it in the interview.</p><p><strong>Clean client notes.</strong> The RM logs a note after every client call or meeting, and analysts often draft it. Compliance can review it, and whoever covers the client next relies on it.</p><ul><li>Weak: “Discussed markets. Client keen on bonds.”</li><li>Clear: “11 Dec call, RM and client, 20 minutes. Client wants the US$1m bond maturing 15 Jan reinvested in investment-grade US dollar bonds (rated BBB- or higher), 3 to 5 years, no more than US$250,000 per issuer. Not interested in structured notes this quarter. Next step: investment counsellor sends three bond ideas by 16 Dec.”</li></ul><p><strong>Product knowledge.</strong> Know how each product loses money as well as how it makes it. A fixed coupon note, a common structured note, pays a high coupon, but if the linked stock falls far enough, the client can end up owning the shares at well above their market price. With a Lombard loan, a fall in the portfolio can trigger a margin call, where the bank asks for more collateral.</p><h2 id=\"what-interviews-ask\">What Interviews Ask</h2><ul><li><strong>Why private banking.</strong> Tie your reason to clients and long relationships, and know how the job differs from investment banking.</li><li><strong>Markets.</strong> Explain this month’s moves in rates, the US dollar, gold and stocks as you would to a client, without jargon.</li><li><strong>An investment for a client.</strong> For example, a 55-year-old business owner with US$8m wants income and plans to retire in five years. Start by asking what the money is for, when it’s needed, in which currency, and how big a fall the client could live with. Then suggest a mix and explain its risks.</li><li><strong>Products.</strong> Expect to explain what happens to a bond’s price when interest rates rise, and what can go wrong with a structured note.</li><li><strong>A client role-play.</strong> The interviewer plays a client upset about losses, or one pushing for a product that doesn’t fit their profile. Listen before you answer, and don’t promise returns.</li><li><strong>Ethics and KYC.</strong> For example, a client wants to move S$5m in quickly and won’t say where it came from. Raise it with compliance, and don’t warn the client.</li></ul>", "toc": [{"id": "who-private-banks-serve", "t": "Who Private Banks Serve"}, {"id": "the-team-around-a-client", "t": "The Team Around a Client"}, {"id": "the-analyst-s-weekly-work", "t": "The Analyst's Weekly Work"}, {"id": "how-the-analyst-role-differs-from-the-rm-s", "t": "How the Analyst Role Differs from the RM's"}, {"id": "licences-and-exams-in-singapore", "t": "Licences and Exams in Singapore"}, {"id": "graduate-programmes-and-internships", "t": "Graduate Programmes and Internships"}, {"id": "skills-that-matter", "t": "Skills That Matter"}, {"id": "what-interviews-ask", "t": "What Interviews Ask"}], "words": 1526}];
const QUESTIONS = [];
/* Offr question bank, part 1: Fit and Story, Deal Experience, Accounting, Enterprise and Equity Value, Valuation and Multiples.
   Fields: id, topic, q, a (blank line = new paragraph, "- " = list item), test, trap, level (1 Core, 2 Standard, 3 Stretch),
   paths (IB PE VC ER ST AM PB, or all), guide (slug), tpl (dcf, lbo, cv, email, paper-lbo). Written by Offr; all figures are examples. */
QUESTIONS.push(

/* ---------- Fit and Story ---------- */
{id:'fit-cv', topic:'Fit and Story', level:1, paths:['all'], tpl:'cv',
q:`Walk me through your CV.`,
a:`Aim for 90 seconds. Tell it as a line, where each step explains the next one.

- Where you study and what, in one sentence.
- Two or three experiences in order, each with one thing you did and what it taught you.
- How that leads to this role.

An example of the shape: "I’m a penultimate-year accountancy student at NTU. In first year I joined the investment society and wrote a pitch on a Catalist logistics company. I wanted to see deals from the inside, so last summer I interned at a corporate finance boutique. I built comps and fixed pages for two sell-side mandates. I enjoyed the modelling and want bigger, more complex deals, which is why I’m applying to M&A here."`,
test:`Whether you can tell a clear story in under two minutes, and whether it explains why you’re in the room.`,
trap:`Reading every line of the CV in order, including the hall committee and the bubble tea job.`},

{id:'fit-why-ib', topic:'Fit and Story', level:1, paths:['IB'], guide:'boutique-ib-week-one',
q:`Why investment banking?`,
a:`Give two reasons, each tied to something you’ve already done. The interviewer is listening for evidence.

Reasons that work are specific. You enjoyed a part of the work you’ve tried, such as building comps against a deadline. You want a lot of training in a short time. You want to see how companies make their largest decisions.

An example: "On my internship I built the comps for a sell-side deal and then watched the buyer use its own comps to argue price down. I want to be closer to that negotiation. Banking puts me on more deals in two years than any other job I could take. I learn by repetition."

Reasons that don’t work: pay, prestige, "a fast-paced environment", or exit options as your first reason.`,
test:`Whether your motivation is real and based on contact with the work.`,
trap:`Saying you plan to move to private equity in two years.`},

{id:'fit-why-firm', topic:'Fit and Story', level:1, paths:['all'], guide:'firms-off-career-fairs',
q:`Why our firm?`,
a:`Name things that are true of this firm and not of its closest three peers. Use three sources.

- Recent deals, from the firm’s press releases, SGX announcements or DealStreetAsia. Know the firm’s role on one of them, such as sole financial adviser to the seller.
- The shape of the team. A boutique gives analysts more of the model and more client contact. A large bank gives bigger deals, more structure and a larger training programme.
- People you’ve spoken to. If you had a coffee chat, say what you learnt from it.

Finish with how those facts fit what you want to learn.`,
test:`Whether you’ve researched the firm past its About page.`,
trap:`Praising the firm’s culture without one fact to back it up.`},

{id:'fit-fail', topic:'Fit and Story', level:2, paths:['all'],
q:`Tell me about a time you failed.`,
a:`Pick a real failure that had a cost and where you were the cause. Spend most of the answer on what you changed.

- The situation, in one line.
- What you did wrong.
- What it cost.
- What you do differently now, with proof that you’ve done it since.

An example of the shape: as treasurer of a society, you sent a budget to a sponsor with a formula error. The sponsor caught it and the society looked careless. You now check every total against a second source before anything leaves your hands, and you did exactly that on your internship model.`,
test:`Self-awareness, honesty and whether you learn from mistakes.`,
trap:`Choosing a failure that is secretly a success, or one caused by a teammate.`},

{id:'fit-weakness', topic:'Fit and Story', level:1, paths:['all'],
q:`What’s your greatest weakness?`,
a:`Pick a real weakness that wouldn’t stop you doing the job, and show what you’re doing about it.

An example: "I used to say yes to everything and then rush the last piece of work. On my last internship I started writing each deadline down when I accepted work. I flagged clashes to my associate the same day."

Don’t use perfectionism or working too hard. Don’t pick something central to the role, such as attention to detail for an analyst.`,
test:`Honesty and self-awareness.`,
trap:`Naming a weakness that is the job itself.`},

{id:'fit-team', topic:'Fit and Story', level:1, paths:['all'],
q:`Tell me about a time you worked in a team under pressure.`,
a:`Use the STAR order (situation, task, action, result), but keep the situation and task to two sentences. Spend most of the answer on what you did.

Say "I" for your own actions. Give a result you can measure: the team placed second of 40, the deck went out on time, the client signed.

If there was a conflict, say how you handled it with the person directly. Interviewers want to know you’ll be easy to work with at 2am.`,
test:`Whether you can work in a small deal team without friction.`,
trap:`Saying "we" throughout, so the interviewer can’t tell what you did.`},

{id:'fit-five-years', topic:'Fit and Story', level:1, paths:['all'],
q:`Where do you see yourself in five years?`,
a:`Show you’ve thought about the path at this firm. For a bank, "analyst for two or three years, then associate" is a fine answer.

Add what you want to be good at by then. For example: running a model end to end, managing a junior, or leading the client work on smaller deals.`,
test:`Commitment, and whether your plans fit the role.`,
trap:`Naming a different career, or saying you plan to start a company.`},

/* ---------- Deal Experience ---------- */
{id:'deal-walk', topic:'Deal Experience', level:2, paths:['IB','PE'],
q:`Walk me through a deal you worked on.`,
a:`Keep it to four parts and about two minutes.

- The company. What it does, how it makes money, and its rough size (revenue or EBITDA).
- The deal. Sell-side or buy-side, the type of buyer, your firm’s role, and the stage you saw.
- Your work. Name the two or three things you built or wrote: "I built the trading comps and the football field."
- Your view now. The valuation range, the main risk, or whether you’d have done the deal.

Check what you’re allowed to say first. If the deal isn’t public, use a code name and drop details that would identify it.`,
test:`Whether you understood the deal as a whole, beyond your own tasks.`,
trap:`Sharing confidential names or numbers from a live deal.`},

/* ---------- Accounting ---------- */
{id:'acc-three', topic:'Accounting', level:1, paths:['all'],
q:`Walk me through the three financial statements.`,
a:`The income statement shows revenue, expenses and profit over a period. It ends in net income.

The balance sheet shows assets, liabilities and equity at a point in time. Assets equal liabilities plus equity.

The cash flow statement starts with net income. It adjusts for non-cash items and changes in working capital, then adds investing and financing cash flows. It ends with the change in cash for the period.`,
test:`Basic fluency.`,
trap:`Spending two minutes listing every line item.`},

{id:'acc-link', topic:'Accounting', level:1, paths:['all'],
q:`Which lines connect the income statement, balance sheet and cash flow statement?`,
a:`- Net income is the first line of the cash flow statement.
- Net income, less dividends, adds to retained earnings on the balance sheet.
- The cash flow statement adds back non-cash charges, such as D&A, and adjusts for changes in receivables, inventory and payables.
- Capex adds to PP&E. Depreciation reduces it.
- Debt raised or repaid changes the debt balance.
- Closing cash on the cash flow statement is the cash on the balance sheet.`,
test:`Whether you understand the model’s plumbing.`,
trap:`Forgetting that dividends reduce retained earnings.`},

{id:'acc-dep', topic:'Accounting', level:1, paths:['all'],
q:`Depreciation rises by S$20 and the tax rate is 17%. What happens on each statement?`,
a:`- Income statement: pre-tax income falls by S$20. Tax falls by S$3.40, so net income falls by S$16.60.
- Cash flow statement: net income is down S$16.60, and you add back S$20 more depreciation. Cash is up S$3.40.
- Balance sheet: cash is up S$3.40 and PP&E is down S$20, so assets fall by S$16.60. Retained earnings fall by S$16.60. Both sides fall by S$16.60.

The S$3.40 is the tax saved by the larger deduction. Depreciation itself isn’t a cash cost.`,
test:`Whether you can move a change through all three statements.`,
trap:`Saying cash falls because an expense went up.`},

{id:'acc-inventory', topic:'Accounting', level:2, paths:['all'],
q:`A company buys S$100 of inventory on credit, then sells it for S$150 cash. Walk me through it. Tax is 20%, paid in cash.`,
a:`Step one, the purchase. Inventory rises by S$100 and accounts payable rise by S$100. Nothing hits the income statement or cash.

Step two, the sale.

- Income statement: revenue S$150, cost of goods sold S$100, pre-tax income S$50, tax S$10, net income S$40.
- Cash flow statement: net income S$40, plus S$100 from the fall in inventory. Cash from operations is S$140.
- Balance sheet: cash is up S$140 and inventory is back to where it started. On the other side, payables are still up S$100 and retained earnings are up S$40. Both sides are up S$140.

The supplier hasn’t been paid yet. When it is, cash and payables both fall by S$100.`,
test:`Working capital mechanics.`,
trap:`Treating the purchase as an expense on the day you buy it.`},

{id:'acc-goodwill', topic:'Accounting', level:2, paths:['IB','PE','ER'],
q:`What is goodwill, and what happens when it’s impaired?`,
a:`Goodwill is the purchase price above the fair value of the target’s identifiable net assets. It covers things that can’t be separated and sold, such as the workforce and expected synergies.

Under IFRS, goodwill isn’t amortised. It’s tested for impairment at least once a year.

An impairment is a non-cash charge. Net income falls, goodwill falls and equity falls. You add it back on the cash flow statement. It’s usually not tax-deductible, so there’s no tax saving.`,
test:`Acquisition accounting.`,
trap:`Saying impairment uses cash.`},

{id:'acc-nwc', topic:'Accounting', level:1, paths:['all'],
q:`What is working capital, and why does it matter?`,
a:`Operating working capital is receivables plus inventory, minus payables and other operating liabilities. It leaves out cash and debt.

When it rises, cash is tied up. A business growing 20% a year with 60 days of receivables needs more cash every year just to fund customers.

Some businesses run negative working capital. A supermarket collects cash at the till and pays suppliers in 45 days, so growth releases cash.`,
test:`The link between growth and cash.`,
trap:`Including cash in working capital.`},

{id:'acc-fcf', topic:'Accounting', level:1, paths:['all'],
q:`What’s the difference between operating cash flow and free cash flow?`,
a:`Cash flow from operations is net income adjusted for non-cash items and working capital.

Free cash flow takes off the capex needed to run and grow the business. A common version is operating cash flow minus capex.

Free cash flow is what’s left for lenders and shareholders. A company with strong operating cash flow but heavy capex can still have little free cash.`,
test:`Basic cash flow definitions.`,
trap:`Forgetting capex.`},

/* ---------- Enterprise and Equity Value ---------- */
{id:'ev-diff', topic:'Enterprise and Equity Value', level:1, paths:['all'],
q:`What’s the difference between enterprise value and equity value?`,
a:`Equity value is the value of the shareholders’ claim. For a listed company it’s share price × diluted shares.

Enterprise value is the value of the operating business to everyone who funds it. It’s equity value plus debt, preferred shares and non-controlling interests, minus cash and non-operating assets.

A house is a good comparison. A S$1m flat with a S$600k mortgage has S$400k of equity. To buy it, you pay the owner S$400k and take on, or repay, the S$600k loan. The flat is worth S$1m either way.`,
test:`The core idea behind every valuation question.`,
trap:`Saying EV is what you pay to buy the company and stopping there.`},

{id:'ev-bridge', topic:'Enterprise and Equity Value', level:1, paths:['all'],
q:`Starting from market capitalisation, what do you add and subtract to reach enterprise value?`,
a:`Start from equity value and:

- add debt, including lease liabilities if your EBITDA is after IFRS 16;
- add preferred shares;
- add non-controlling interests;
- subtract cash;
- subtract investments in associates and other non-operating assets.

The rule behind each line is consistency. EV should match what EBITDA measures. EBITDA includes 100% of subsidiaries, so you add the minority holders’ share. It excludes associates’ profit, so you take associates out.`,
test:`Whether you know why each item is there.`,
trap:`Reciting the formula without the reason.`},

{id:'ev-raise-debt', topic:'Enterprise and Equity Value', level:1, paths:['all'],
q:`A company raises S$50m of debt and keeps it as cash. What happens to enterprise value and equity value? What if it then pays it all out as a dividend?`,
a:`Raising the debt changes neither. Debt rises by S$50m and cash rises by S$50m, so they cancel in the bridge.

Paying the dividend reduces equity value by S$50m, because the cash has left the company. EV doesn’t change. Equity value falls by S$50m and cash falls by S$50m, which cancel.

The operating business is the same throughout, so EV stays the same.`,
test:`Whether you see EV as the value of operations.`,
trap:`Saying EV rises because debt rose.`},

{id:'ev-tsm', topic:'Enterprise and Equity Value', level:2, paths:['IB','ER','PE'],
q:`The share price is S$10 and there are 100m basic shares. There are 5m options with a S$6 strike. What is the diluted share count?`,
a:`Use the treasury stock method.

- The options are in the money, so assume they’re exercised: 5m new shares.
- The company receives 5m × S$6 = S$30m.
- It uses that to buy back shares at S$10: 3m shares.
- Net new shares: 5m − 3m = 2m.

Diluted shares are 102m, so equity value is S$1,020m. Options with a strike above the share price are left out.`,
test:`Calculation under pressure.`,
trap:`Adding all 5m options to the share count.`},

{id:'ev-negative', topic:'Enterprise and Equity Value', level:2, paths:['IB','ER','AM'],
q:`Can enterprise value be negative?`,
a:`Yes. It happens when cash is larger than equity value plus debt. For example, a company with S$300m of net cash and a S$200m market value has an EV of −S$100m.

Markets do this when they expect the company to burn the cash, when the cash is trapped (in a subsidiary or a country with capital controls), or when they doubt the accounts.

Market equity value can’t go below zero. Book equity can.`,
test:`Understanding of what EV represents.`,
trap:`Saying it’s impossible.`},

{id:'ev-multiples', topic:'Enterprise and Equity Value', level:1, paths:['all'],
q:`Which multiples go with enterprise value, and which with equity value?`,
a:`EV goes with metrics before interest, because they belong to lenders and shareholders: revenue, EBITDA and EBIT.

Equity value goes with metrics after interest, which belong only to shareholders: net income (P/E), book value (P/B) and free cash flow to equity.

EV/net income is wrong. Net income is after interest paid to lenders, but EV includes the lenders’ claim.`,
test:`Matching numerators and denominators.`,
trap:`Using EV with net income.`},

/* ---------- Valuation and Multiples ---------- */
{id:'val-methods', topic:'Valuation and Multiples', level:1, paths:['all'], tpl:'dcf',
q:`What are the main ways to value a company?`,
a:`- Trading comps: what similar listed companies trade at.
- Precedent transactions: what buyers paid for similar companies.
- DCF: the present value of future cash flows.

Others depend on the business. An LBO shows what a sponsor could pay. Sum-of-the-parts suits groups with different divisions. NAV suits property companies and REITs. A dividend discount model suits banks.

Banks show the results on a football field: one bar per method, so the client can see where they overlap.`,
test:`Basic valuation literacy.`,
trap:`Listing methods without saying when each fits.`},

{id:'val-sector', topic:'Valuation and Multiples', level:2, paths:['IB','ER','AM'],
q:`Which multiples would you use for a bank, a REIT, a software company and a shipping company?`,
a:`- Bank: P/B or price to tangible book, compared with ROE. P/E as a check.
- REIT: price to NAV and distribution yield. S-REITs are usually quoted on DPU yield.
- Software: EV/revenue or EV/ARR while profits are small, read with growth and margins.
- Shipping: price to NAV, based on vessel values, and EV/EBITDA averaged across the cycle.

The choice follows what drives value in each business.`,
test:`Sector awareness.`,
trap:`Using EV/EBITDA for a bank.`},

{id:'val-precedents', topic:'Valuation and Multiples', level:1, paths:['IB','PE'],
q:`Why do precedent transactions usually come out higher than trading comps?`,
a:`Buyers pay a control premium. Owning a company outright lets you change its strategy, management and capital structure, and capture synergies.

Precedents also reflect the market when each deal happened. A deal done at the 2021 peak can sit well above today’s trading levels.`,
test:`Control premium and timing.`,
trap:`Treating precedents as more accurate because they’re real prices.`},

{id:'val-ltm-fwd', topic:'Valuation and Multiples', level:2, paths:['IB','ER','PE'],
q:`Should you use LTM or forward multiples?`,
a:`For trading comps, forward multiples are standard, because share prices reflect expected earnings. LTM is fine for stable businesses or where forecasts are unreliable.

For precedent transactions, use LTM. It’s what both sides knew at announcement, and it’s the only figure available for many private deals.

Whatever you choose, apply it to the target and every comp in the same way.`,
test:`Consistency.`,
trap:`Mixing LTM and forward multiples in one table.`},

{id:'val-expensive', topic:'Valuation and Multiples', level:2, paths:['ER','AM','IB'],
q:`A company trades at 12x EBITDA. Its peers trade at 8x. Is it overvalued?`,
a:`Not necessarily. Check what could explain the gap first.

- Faster growth, or higher margins and returns.
- EBITDA that’s temporarily low, which inflates the multiple.
- Accounting differences, such as IFRS 16 or capitalised costs.
- A different business mix from the "peers".
- Liquidity or index membership.

If none of these explain it, the stock may be expensive. That can be the start of a short idea.`,
test:`Whether you jump to conclusions.`,
trap:`Calling it overvalued on the multiple alone.`},

{id:'val-calendarise', topic:'Valuation and Multiples', level:2, paths:['IB','ER'],
q:`A comp’s financial year ends in June. How do you put it on a calendar-year basis?`,
a:`Weight the two financial years that overlap the calendar year.

Calendar 2026 runs from January to December 2026. It covers the second half of FY June 2026 and the first half of FY June 2027. So calendar 2026 EBITDA ≈ 0.5 × FY26 + 0.5 × FY27.

For a March year-end, use 0.25 × FY Mar-26 + 0.75 × FY Mar-27.`,
test:`Attention to detail in comps.`,
trap:`Comparing a June year-end company with December year-end peers without adjusting.`},

{id:'val-pe-ebitda', topic:'Valuation and Multiples', level:1, paths:['all'],
q:`Why might EV/EBITDA be more useful than P/E?`,
a:`P/E is affected by capital structure, tax, depreciation policy and one-off items. Two identical businesses with different debt levels have different P/Es.

EV/EBITDA is neutral to capital structure and to depreciation policy, so it compares operations more cleanly.

EBITDA ignores capex, though. For capital-heavy businesses, also look at EV/EBIT or EV/(EBITDA − capex).`,
test:`Strengths and limits of common multiples.`,
trap:`Saying EBITDA is the same as cash flow.`},

{id:'val-football', topic:'Valuation and Multiples', level:1, paths:['IB'],
q:`What is a football field?`,
a:`A chart that shows the valuation range from each method as a horizontal bar, on one scale. Typical bars are the 52-week trading range, trading comps, precedents, DCF and LBO.

It helps a client see where methods agree and where the price offered sits. In a fairness opinion it supports the conclusion that the price is fair.`,
test:`Familiarity with banker outputs.`,
trap:`Describing it as a single valuation.`},

/* ---------- added: original questions ---------- */
{id:'fit-disagree', topic:'Fit and Story', level:2, paths:['all'],
q:`Tell me about a time you disagreed with someone more senior.`,
a:`Pick a case where you had evidence, raised it properly, and accepted the outcome either way.

- What the disagreement was about, in one line.
- What evidence you had.
- How you raised it: privately, early and with a suggested fix.
- What happened, including if they overruled you.

Interviewers want to see that you’ll speak up about a wrong number, and that you won’t turn it into a contest.`,
test:`Judgement, and how you handle hierarchy.`,
trap:`A story where you were right and the senior person looks foolish.`},

{id:'fit-sg', topic:'Fit and Story', level:1, paths:['all'],
q:`Why do you want to start your career in Singapore?`,
a:`Give reasons tied to the work, then one tied to you.

- The work: Singapore is where many regional deals, funds and trading desks are run. You’d cover several countries from one seat.
- The firm: name the coverage you want, such as Southeast Asian mid-market deals.
- You: family, language or a long-term plan to stay.

International students should also show they know the visa process and are ready for it.`,
test:`Commitment to the location.`,
trap:`Talking only about lifestyle and food.`},

{id:'deal-learn', topic:'Deal Experience', level:1, paths:['all'],
q:`What did your last internship teach you that university didn’t?`,
a:`Name one or two concrete things, with the moment you learnt them.

Good examples: how much checking goes into a number before a client sees it; how a model is built to be changed quickly; how a director reads a deck page by page. Then say how you work differently now.

Avoid a list of software you used.`,
test:`Whether you reflect on your experience.`,
trap:`"I learnt to work in a fast-moving team."`},

{id:'deal-redo', topic:'Deal Experience', level:2, paths:['IB','PE','ER'],
q:`Looking back, what would you change about the work you did on that deal?`,
a:`Show you can review your own work honestly.

Pick something specific and fixable. For example, you built the comps from the database without checking each company’s year-end, and had to redo three of them. Or you’d now set up the model so the scenarios sit on one sheet.

Then say what you did about it, or would do next time.`,
test:`Self-awareness about technical work.`,
trap:`Saying you’d change nothing.`},

{id:'deal-news', topic:'Deal Experience', level:1, paths:['all'],
q:`Tell me about a deal in the news that you’ve followed.`,
a:`Pick one announced in the last six months, in a sector you can talk about. A Singapore or Southeast Asian deal shows you follow the market you’re applying to.

Cover five things in about a minute:

- Who bought what, and from whom.
- The price, and the multiple if it was published.
- Why the buyer did it: growth, a new market, cost savings, or a business it couldn’t build itself.
- How it was paid for: cash, new debt or shares.
- Your view, with one reason.

For example: "A listed logistics group agreed to buy a cold-chain operator for S$420m, about 12 times EBITDA, paid in cash and new loans. The buyer gets temperature-controlled warehouses it would take years to build. I think the price is full, because it needs cost savings to earn back the premium." The deal here is made up, so use a real one.

Read the press release and the buyer’s announcement to the exchange, not only a news summary.`,
test:`Whether you follow deals and can form a view.`,
trap:`Choosing a famous US deal you can only describe from headlines.`},

{id:'deal-explain', topic:'Deal Experience', level:1, paths:['all'],
q:`Explain the deal on your CV to someone who has never worked in finance.`,
a:`Use three plain sentences: who, what, and what you did.

For example: "A family that owned 40 bakeries wanted to sell the business. We found possible buyers, asked them to bid, and helped the family choose the best offer. I built the spreadsheet that showed what the business was worth."

Leave out sell-side, EBITDA and multiples unless you’re asked. Interviewers use this question to check you understand your own work, and to see how you’d talk to a client.`,
test:`Whether you can explain your work simply.`,
trap:`Repeating the CV bullet, jargon and all.`},

{id:'deal-buyer', topic:'Deal Experience', level:2, paths:['IB','PE'],
q:`On the deal you worked on, who was the most likely buyer, and why?`,
a:`Compare the two kinds of buyer.

- A trade buyer, meaning a company in the same or a nearby industry, can often pay more. It can cut shared costs or sell more through the target, so the business is worth more to it.
- A private equity fund pays for the cash flow and its plan to grow it. It looks for steady earnings that can carry debt, and a business that could buy smaller rivals.

Then apply it to your deal. Say who bid, if that’s public, and whether the result matched what you’d expect. If a fund won against trade buyers, explain what the fund saw that they didn’t.`,
test:`Commercial thinking about who pays most, and why.`,
trap:`Saying "whoever pays the most" without saying who that would be.`},

{id:'acc-van', topic:'Accounting', level:2, paths:['all'],
q:`A company buys a S$60,000 van that lasts five years. Tax is 17%. What happens in year one?`,
a:`Depreciation is S$12,000 a year, straight-line, with nothing left at the end.

- Income statement: pre-tax income falls by S$12,000. Tax falls by S$2,040. Net income falls by S$9,960.
- Cash flow statement: net income −S$9,960, add back depreciation S$12,000, so operating cash flow is +S$2,040. Capex is −S$60,000. Cash falls by S$57,960.
- Balance sheet: cash −S$57,960 and PP&E +S$48,000, so assets fall by S$9,960. Retained earnings fall by S$9,960.`,
test:`Capex, depreciation and tax together.`,
trap:`Expensing the whole S$60,000 in year one.`},

{id:'acc-writedown', topic:'Accounting', level:2, paths:['all'],
q:`A retailer writes down S$10 of inventory. Assume the loss is tax-deductible at 17%. Walk me through it.`,
a:`- Income statement: the write-down is an expense, so pre-tax income falls by S$10. Tax falls by S$1.70. Net income falls by S$8.30.
- Cash flow statement: net income −S$8.30. Add back the S$10 write-down, because no cash left the business. Cash rises by S$1.70.
- Balance sheet: inventory −S$10 and cash +S$1.70, so assets fall by S$8.30. Retained earnings fall by S$8.30.

The only cash effect is the tax saving.`,
test:`Non-cash charges outside depreciation.`,
trap:`Saying cash falls by S$10.`},

{id:'acc-shares', topic:'Accounting', level:1, paths:['all'],
q:`A company issues S$100 of new shares and spends the money on equipment. What changes?`,
a:`- Income statement: nothing yet. Depreciation starts next period.
- Cash flow statement: +S$100 in financing, −S$100 in investing. Net cash is unchanged.
- Balance sheet: PP&E +S$100. Share capital +S$100. Both sides rise by S$100.`,
test:`Financing and investing flows.`,
trap:`Putting the share issue through the income statement.`},

{id:'acc-dividend', topic:'Accounting', level:1, paths:['all'],
q:`A company pays a S$20 dividend. Walk me through it.`,
a:`- Income statement: nothing. Dividends are a distribution of profit, not an expense.
- Cash flow statement: −S$20 in financing.
- Balance sheet: cash −S$20, retained earnings −S$20.`,
test:`What is and isn’t an expense.`,
trap:`Deducting dividends before net income.`},

{id:'acc-equity-method', topic:'Accounting', level:2, paths:['IB','PE','ER'],
q:`A company owns 40% of a supplier. Why doesn’t the supplier’s revenue appear in its accounts?`,
a:`At 40% it has significant influence but not control, so the supplier is an associate. Associates use the equity method, not consolidation.

- Only one line reaches the income statement: 40% of the supplier’s net income, usually shown below operating profit.
- The balance sheet carries one investment figure. It rises with the share of profit and falls with dividends received.

Because the associate’s profit isn’t in EBITDA, you subtract the investment when you bridge from equity value to EV.`,
test:`Consolidation rules and their effect on valuation.`,
trap:`Adding 40% of the supplier’s revenue to the company’s revenue.`},

{id:'acc-lease-comps', topic:'Accounting', level:3, paths:['IB','PE','ER'],
q:`Your comps mix companies that report EBITDA before lease costs and companies that report it after. How do you make them comparable?`,
a:`Put them all on one basis, and match EV to it.

- Basis one, leases as debt (the IFRS 16 and SFRS(I) 16 way): use EBITDA before lease costs, and include lease liabilities in each company’s EV.
- Basis two, leases as operating costs: take lease depreciation and lease interest off EBITDA, and leave lease liabilities out of EV.

Pick the basis most of your comps already use, adjust the rest, and footnote it. Companies with many shops or offices move the most.`,
test:`Consistency between numerator and denominator.`,
trap:`Adjusting EBITDA but leaving EV unchanged.`},

{id:'ev-convertible', topic:'Enterprise and Equity Value', level:3, paths:['IB','ER'],
q:`How do you treat a convertible bond when you calculate equity value and enterprise value?`,
a:`Check whether it’s in the money.

- If the share price is above the conversion price, treat it as shares. Add the new shares to the diluted count and leave the bond out of debt.
- If not, treat it as debt.

Example: a S$100m convertible with a S$5 conversion price, and shares at S$8. It converts into 20m shares, so add 20m to the share count and remove S$100m from debt.

Counting it as both shares and debt double-counts it.`,
test:`Dilution and capital structure detail.`,
trap:`Counting the convertible twice.`},

{id:'val-sotp', topic:'Valuation and Multiples', level:2, paths:['IB','ER','AM'],
q:`When would you use a sum-of-the-parts valuation?`,
a:`When a group runs businesses that markets value very differently, such as a property arm and an engineering arm.

Value each division on its own peers’ multiple and add them up. Subtract head-office costs, capitalised at a multiple. That gives the group’s EV, which you compare with the market’s.

Example: division A makes S$50m EBITDA and peers trade at 12x, so S$600m. Division B makes S$30m and peers trade at 6x, so S$180m. Total EV is S$780m. If the group trades at S$650m of EV, that’s a 17% conglomerate discount.

The pitch is usually that a spin-off or sale would close the gap.`,
test:`Valuing groups with mixed businesses.`,
trap:`Applying one blended multiple to the whole group.`}

);

/* Offr question bank, part 2: DCF and WACC, M&A, LBO and Private Equity, Credit and Leveraged Finance, Venture Capital.
   Same fields as part 1. All figures are examples unless a source is named. */
QUESTIONS.push(

/* ---------- DCF and WACC ---------- */
{id:'dcf-walk', topic:'DCF and WACC', level:1, paths:['IB','PE','ER','AM'], tpl:'dcf',
q:`Walk me through a DCF.`,
a:`- Forecast unlevered free cash flow for five to ten years: EBIT × (1 − tax rate), plus D&A, minus capex, minus the increase in working capital.
- Discount each year’s cash flow at WACC.
- Work out a terminal value for the years after the forecast, with a perpetuity growth rate or an exit multiple, and discount it too.
- Add the present values to get enterprise value.
- Bridge to equity value by subtracting net debt and other claims, then divide by diluted shares for a value per share.`,
test:`Whether you know the full sequence.`,
trap:`Forgetting to discount the terminal value.`},

{id:'dcf-wacc', topic:'DCF and WACC', level:1, paths:['IB','PE','ER','AM'], tpl:'dcf',
q:`How do you calculate WACC?`,
a:`WACC = E ÷ (D + E) × cost of equity + D ÷ (D + E) × cost of debt × (1 − tax rate).

- Weights use market values at the target capital structure, often the peer median.
- Cost of equity uses CAPM: risk-free rate + beta × equity risk premium. Add a size or country premium where it applies.
- Cost of debt is what the company would pay to borrow today, after tax.

Example: 75% equity at 11.0% and 25% debt at 5.5% pre-tax, with 17% tax. WACC = 0.75 × 11.0% + 0.25 × 5.5% × 0.83 = 8.25% + 1.14% = 9.4%.`,
test:`The formula and where each input comes from.`,
trap:`Using book values for the weights.`},

{id:'dcf-beta', topic:'DCF and WACC', level:2, paths:['IB','PE','ER'], tpl:'dcf',
q:`Why do you unlever and relever beta?`,
a:`A peer’s observed beta includes the risk from its own debt. To compare peers, remove the debt effect, then add back your target’s.

- Unlever: βu = βL ÷ (1 + (1 − t) × D/E).
- Take the median of the peers’ unlevered betas.
- Relever at the target’s D/E: βL = βu × (1 + (1 − t) × D/E).

Example: a peer beta of 1.20 at D/E 0.50 and 17% tax unlevers to 1.20 ÷ 1.415 = 0.848. Relevered at D/E 0.25, it becomes 0.848 × 1.2075 = 1.02.`,
test:`Mechanics of CAPM in practice.`,
trap:`Using one peer’s levered beta as the target’s beta.`},

{id:'dcf-tv', topic:'DCF and WACC', level:1, paths:['IB','PE','ER'], tpl:'dcf',
q:`What are the two ways to calculate terminal value, and which is better?`,
a:`- Perpetuity growth: TV = final-year free cash flow × (1 + g) ÷ (WACC − g).
- Exit multiple: TV = final-year EBITDA × an EV/EBITDA multiple.

Use both and check each against the other. Work out the multiple implied by the growth method, and the growth rate implied by the multiple.

The growth method is sounder in theory, but very sensitive to g. Keep g at or below long-run nominal GDP growth. The multiple method ties to the market, but imports today’s market mood into a value 5 years out.`,
test:`Whether you can cross-check your own work.`,
trap:`Using a 5% perpetual growth rate.`},

{id:'dcf-tv-share', topic:'DCF and WACC', level:2, paths:['IB','PE','ER'], tpl:'dcf',
q:`Terminal value is 75% of your DCF value. Is that a problem?`,
a:`Not by itself. For a growing company with a five-year forecast, 60% to 80% is common.

Check three things.

- Is the last forecast year a steady state? Margins, growth and capex should have settled.
- Would a longer forecast change the answer?
- How sensitive is value to WACC and g? Show a sensitivity table.

Above about 85%, the forecast probably stops too early.`,
test:`Whether you understand where DCF value comes from.`,
trap:`Saying the DCF is useless.`},

{id:'dcf-midyear', topic:'DCF and WACC', level:2, paths:['IB','PE','ER'], tpl:'dcf',
q:`How does the mid-year convention change a DCF?`,
a:`It assumes cash arrives evenly through each year, so on average at the middle. You discount year one at 0.5 years, year two at 1.5 years, and so on.

It raises value a little, because cash arrives earlier than year-end discounting assumes. Use it for businesses with steady cash flow through the year.

For terminal value, use N − 0.5 with the perpetuity growth method, to match the flows. With an exit multiple, use N, because the sale happens at year-end.`,
test:`Attention to detail in discounting.`,
trap:`Applying mid-year to the exit-multiple terminal value.`},

{id:'dcf-sens', topic:'DCF and WACC', level:2, paths:['IB','PE','ER'],
q:`Which moves a DCF more: 1% lower WACC or 1% higher revenue growth?`,
a:`Usually WACC, because it changes the terminal value, which is most of the value.

Take a terminal-year cash flow of S$100m and g of 2%. At a 9% WACC, TV is 100 ÷ 0.07 = S$1,429m. At 8%, it’s 100 ÷ 0.06 = S$1,667m, 17% higher.

Growth that’s 1% higher for five years raises final-year revenue by about 5%, and the TV by a similar amount.`,
test:`Intuition for sensitivities.`,
trap:`Answering without reasoning through the terminal value.`},

/* ---------- M&A ---------- */
{id:'ma-calc', topic:'M&A', level:2, paths:['IB'],
q:`An acquirer earns S$100m with 100m shares at S$15. It buys a target earning S$20m for S$240m in stock. Accretive or dilutive? What if it uses debt at 5% instead? Tax is 17%.`,
a:`All stock: new shares = 240 ÷ 15 = 16m. Combined earnings are S$120m on 116m shares. EPS rises from S$1.00 to S$1.034, 3.4% accretive.

All debt: interest is 240 × 5% = S$12m, or S$9.96m after tax. Earnings are 120 − 9.96 = S$110.04m on 100m shares. EPS is S$1.10, 10.0% accretive.

Check with yields. The acquirer’s earnings yield is 1 ÷ 15 = 6.7%. The target’s is 20 ÷ 240 = 8.3%. After-tax debt costs 4.15%. Both funding sources cost less than the target yields.`,
test:`Accretion arithmetic under time pressure.`,
trap:`Forgetting the tax shield on interest.`},

{id:'ma-why', topic:'M&A', level:1, paths:['IB','PE'],
q:`Why do companies make acquisitions, and why do so many fail?`,
a:`Common reasons:

- Grow faster than they could organically.
- Enter a new market or country.
- Buy a capability or technology.
- Cut costs by combining overlapping functions.
- Sell more by cross-selling products.
- Remove a competitor.

Deals fail when buyers overpay, when integration goes badly, or when synergies are overestimated. Revenue synergies are the most often missed.`,
test:`Commercial awareness.`,
trap:`Listing reasons without any downside.`},

{id:'ma-synergies', topic:'M&A', level:2, paths:['IB','PE'],
q:`How do you value synergies?`,
a:`Split them into cost synergies and revenue synergies. Cost synergies, such as closing a duplicate office, are more reliable. Revenue synergies depend on customers behaving as planned.

A quick method is to capitalise the run-rate synergies at a multiple, then subtract one-off integration costs. Example: S$10m of run-rate cost savings at 10x EBITDA is S$100m. Less S$15m of integration costs, that’s S$85m.

A fuller method is a DCF of the synergies, phased in over two or three years. If the buyer pays the seller all S$85m as premium, the buyer’s shareholders keep none of it.`,
test:`Valuation of something uncertain.`,
trap:`Counting revenue synergies at full value.`},

{id:'ma-sellside', topic:'M&A', level:1, paths:['IB'], guide:'boutique-ib-week-one',
q:`What happens in each round of a sell-side auction?`,
a:`- Preparation: the bank builds the model and writes a teaser (a one-page anonymous summary) and an information memorandum (IM, the full sales document). It agrees a buyer list with the client.
- First round: interested buyers sign an NDA (a confidentiality agreement), receive the IM and submit non-binding offers, called IOIs.
- Second round: a shortlist gets data room access, management presentations and site visits. They submit binding offers with a mark-up of the sale and purchase agreement (SPA).
- Signing: the seller picks a buyer and they sign the SPA.
- Closing: after regulatory and shareholder approvals, money changes hands.

The whole process often takes four to nine months.`,
test:`Whether you know what the analyst works on at each stage.`,
trap:`Mixing up the order of the IM and the NDA.`},

{id:'ma-ppa', topic:'M&A', level:3, paths:['IB','PE'],
q:`A buyer pays S$500m for a target with S$200m of book equity. Intangibles are written up by S$100m. Tax is 17%. How much goodwill is created?`,
a:`- Price paid: S$500m.
- Book equity: S$200m.
- Write-up of intangibles: +S$100m.
- Deferred tax liability on the write-up: 17% × 100 = −S$17m.
- Fair value of net assets: 200 + 100 − 17 = S$283m.
- Goodwill: 500 − 283 = S$217m.

The deferred tax liability arises because the write-up is depreciated in the accounts but not for tax.`,
test:`Purchase price allocation.`,
trap:`Forgetting the deferred tax on the write-up.`},

{id:'ma-cash-stock', topic:'M&A', level:2, paths:['IB'],
q:`Why would an acquirer pay with stock instead of cash?`,
a:`Stock makes sense when the acquirer’s shares are highly valued, when it can’t raise more debt, or when it wants the sellers to share the risk of the combined company.

Cash makes sense when the acquirer believes its shares are undervalued, when debt is cheap, or when it wants certainty and speed.

Sellers usually prefer cash for certainty. Some take stock to share in the upside or to defer tax.`,
test:`Trade-offs in deal structuring.`,
trap:`Saying cash is always better.`},

{id:'ma-sgx', topic:'M&A', level:3, paths:['IB'],
q:`How do you take over a company listed on SGX?`,
a:`There are two main routes.

- General offer, under the Singapore Code on Take-overs and Mergers. Buying 30% or more of the voting rights triggers a mandatory offer. So does buying more than 1% in six months while holding between 30% and 50%. With 90% acceptances, the buyer can compulsorily acquire the rest.
- Scheme of arrangement, under the Companies Act. The court approves it after a shareholder vote, which needs 75% by value of those voting and usually a majority by number.

A scheme gives all-or-nothing certainty. A general offer can be launched without the board’s support.`,
test:`Singapore market knowledge.`,
trap:`Describing only the US process.`},

/* ---------- LBO and Private Equity ---------- */
{id:'lbo-walk', topic:'LBO and Private Equity', level:1, paths:['PE','IB'], tpl:'lbo',
q:`Walk me through an LBO.`,
a:`- Set the purchase price, usually an EBITDA multiple.
- Build sources and uses. Uses are the purchase price and fees. Sources are the debt tranches and the sponsor’s equity, which fills the gap.
- Project the business for five years and work out the cash available to repay debt each year.
- Repay debt from that cash, in order of seniority.
- At exit, value the business on a multiple, subtract remaining net debt and get the equity value.
- Compare exit equity with the equity put in to get MOIC and IRR.`,
test:`The model’s logic from start to end.`,
trap:`Forgetting fees in the uses.`},

{id:'lbo-drivers', topic:'LBO and Private Equity', level:1, paths:['PE'], tpl:'lbo',
q:`Where do the returns in a buyout come from?`,
a:`- EBITDA growth, from revenue growth and margin improvement.
- Debt paydown, which moves value from lenders to the equity.
- Multiple expansion: exiting at a higher multiple than entry.

Buying cheaply, using more debt and holding for less time also raise IRR.

Most sponsors underwrite with no multiple expansion, so the case stands on growth and paydown.`,
test:`Value creation logic.`,
trap:`Relying on multiple expansion.`},

{id:'lbo-paper', topic:'LBO and Private Equity', level:2, paths:['PE','IB'], tpl:'paper-lbo',
q:`Paper LBO. A business makes S$50m EBITDA. You buy it at 8x with 4x debt. EBITDA grows to S$65m in five years and you repay S$100m of debt. You exit at 8x. What are MOIC and IRR?`,
a:`- Entry EV: 8 × 50 = S$400m. Debt: 4 × 50 = S$200m. Equity: S$200m.
- Exit EV: 8 × 65 = S$520m.
- Debt at exit: 200 − 100 = S$100m.
- Exit equity: 520 − 100 = S$420m.
- MOIC: 420 ÷ 200 = 2.1x.
- IRR: 2.1^(1/5) − 1 ≈ 16%.

For the IRR, use anchors. Over five years, 2.0x is about 15%, 2.5x about 20% and 3.0x about 25%.

Of the S$220m gain, S$120m came from EBITDA growth (15 × 8) and S$100m from debt paydown.`,
test:`Mental arithmetic and LBO logic together.`,
trap:`Forgetting to subtract debt at exit.`},

{id:'lbo-candidate', topic:'LBO and Private Equity', level:1, paths:['PE'],
q:`What makes a good LBO candidate?`,
a:`- Stable, predictable cash flow to service debt.
- Low capex needs.
- A strong market position.
- Little existing debt.
- Assets that lenders can take as security.
- Clear ways to grow EBITDA or cut costs.
- A capable management team.
- A realistic exit route, such as a trade sale, another sponsor or an IPO.`,
test:`Investment judgement.`,
trap:`Picking a high-growth, cash-burning tech company.`},

{id:'lbo-irr-moic', topic:'LBO and Private Equity', level:1, paths:['PE','VC'],
q:`What’s the difference between IRR and MOIC?`,
a:`MOIC is money out ÷ money in. It ignores time.

IRR is the annual return, so it rewards speed. Doubling your money in three years is a 26% IRR. Doubling it in seven years is 10.4%.

Sponsors watch both. A quick flip can show a high IRR on a small gain. A long hold can show a good MOIC with a weak IRR.`,
test:`Return metrics.`,
trap:`Treating them as interchangeable.`},

{id:'lbo-debt-schedule', topic:'LBO and Private Equity', level:2, paths:['PE','IB'], tpl:'lbo',
q:`What goes into a debt schedule, line by line?`,
a:`For each tranche, by year:

- opening balance;
- mandatory repayment (amortisation), capped at the opening balance;
- optional repayment, or cash sweep, using cash available after mandatory payments and minimum cash, capped at what’s left of the tranche;
- closing balance;
- interest on the balance.

Repay in order of seniority. Interest on the average balance creates a circular reference, because interest affects cash, which affects repayment. Use opening balances, or add a circularity switch.`,
test:`Whether you’ve actually built one.`,
trap:`Letting the sweep repay more than the tranche balance.`},

{id:'lbo-recap', topic:'LBO and Private Equity', level:2, paths:['PE'],
q:`What is a dividend recap, and why do sponsors do it?`,
a:`The company borrows new debt and pays it out as a dividend to the sponsor.

It returns cash early, which raises IRR. MOIC is roughly unchanged, because the money would have come back at exit anyway, and the extra interest reduces it slightly.

It raises leverage and risk. Lenders allow it when the business has paid down debt and credit markets are open.`,
test:`Sponsor behaviour.`,
trap:`Saying a recap creates value.`},

{id:'lbo-why-pe', topic:'LBO and Private Equity', level:1, paths:['PE'], guide:'pe-vs-vc',
q:`Why private equity?`,
a:`Show that you want to make investment decisions and own the result, and that you’ve tested this.

Good evidence includes:

- a stock pitch with a view you held
- a deal where you thought about returns
- an investment society role where you argued for or against an idea

Name what you’d enjoy: judging a business, working with management after the deal, and living with the outcome for five years.`,
test:`Genuine interest in investing.`,
trap:`Saying PE is the natural next step after banking.`},

/* ---------- Credit and Leveraged Finance ---------- */
{id:'cr-calc', topic:'Credit and Leveraged Finance', level:1, paths:['IB','PE','AM'],
q:`EBITDA is S$80m, debt is S$300m, cash is S$60m and interest is S$21m. Calculate net leverage and interest cover. Are they acceptable?`,
a:`- Net leverage: (300 − 60) ÷ 80 = 3.0x.
- Interest cover: 80 ÷ 21 = 3.8x.

Whether that’s acceptable depends on how stable EBITDA is. A business with contracted revenue can carry more debt than a cyclical one. Compare with peers, similar recent loans and the rating agencies’ thresholds for the sector.

Then stress it. If EBITDA falls 25% to S$60m, leverage rises to 4.0x and cover falls to 2.9x.`,
test:`Calculation and judgement.`,
trap:`Calling 3.0x safe without context.`},

{id:'cr-cfads', topic:'Credit and Leveraged Finance', level:2, paths:['IB','PE','AM'], tpl:'lbo',
q:`In a buyout model, how much cash is left each year to pay down debt?`,
a:`EBITDA
− cash taxes
− capex
− increase in working capital
− cash interest
= levered free cash flow

Then subtract any minimum cash the business needs to operate. What’s left can go to optional debt repayment.

Use cash taxes and cash interest, not the accounting figures, if they differ.`,
test:`Cash flow for lenders.`,
trap:`Forgetting interest.`},

/* ---------- Venture Capital ---------- */
{id:'vc-why', topic:'Venture Capital', level:1, paths:['VC'], guide:'pe-vs-vc',
q:`Why venture capital and not private equity?`,
a:`Base it on what you’ve done. Strong answers point to time spent with early-stage companies, such as an internship at a startup, a product you built, or a market you’ve followed closely.

Say what draws you to the work. You judge founders and markets before the numbers exist. Most of the job is finding deals and helping companies after you invest.

Show you understand the maths. Most investments fail, and a few large wins return the fund.`,
test:`Whether you know what VC work is.`,
trap:`Saying VC is more exciting than PE.`},

{id:'vc-pre-post', topic:'Venture Capital', level:1, paths:['VC'],
q:`A startup raises S$2m at an S$8m pre-money valuation. What does the investor own?`,
a:`Post-money = pre-money + new money = S$10m.

The investor owns 2 ÷ 10 = 20%.

Existing holders go from 100% to 80%. Watch for option pools. If the round requires a new pool created before the money comes in, it dilutes existing holders only.`,
test:`Round arithmetic.`,
trap:`Dividing by the pre-money.`},

{id:'vc-method', topic:'Venture Capital', level:2, paths:['VC'],
q:`How do VCs value an early-stage startup?`,
a:`Rarely with a DCF. Most use the VC method and market comparisons.

The VC method works backwards from the exit. Say you expect the company to sell for S$300m in seven years. You invest S$5m for 20%, and later rounds dilute you to 10%. Your stake at exit is S$30m, 6x your money.

If the fund needs a 10x chance on each deal, that price is too high. Negotiate a lower valuation or pass.

Founders also anchor on recent rounds for similar companies. That’s market pricing, which moves with funding conditions.`,
test:`Early-stage valuation logic.`,
trap:`Building a ten-year DCF for a seed company.`},

{id:'vc-power', topic:'Venture Capital', level:2, paths:['VC'],
q:`Why does a VC need every investment to be able to return the whole fund?`,
a:`Returns follow a power law. Most startups fail or return little, and a few return many times the fund.

A S$100m fund needs to return at least S$300m to be good. If it owns 10% of a company at exit, that company must sell for S$1bn just to return the fund once.

So VCs pass on decent businesses whose market can’t support a large outcome. A company that will reliably reach S$50m revenue and stop is a fine business but a poor VC investment.`,
test:`Fund economics.`,
trap:`Assessing a startup the way you’d assess a stock.`},

{id:'vc-liq-pref', topic:'Venture Capital', level:2, paths:['VC','PE'],
q:`An investor puts in S$10m for 25% with a 1x non-participating liquidation preference. The company sells for S$30m. Then for S$100m. What does the investor receive?`,
a:`With a non-participating preference, the investor takes the larger of its money back and its share as if converted to ordinary shares.

- At S$30m: preference S$10m, or 25% × 30 = S$7.5m. It takes S$10m. Everyone else shares S$20m.
- At S$100m: preference S$10m, or 25% × 100 = S$25m. It converts and takes S$25m.

The preference protects investors in modest exits. It decides how founders fare when a company sells below its last round price.`,
test:`Term sheet literacy.`,
trap:`Taking 25% of the price in both cases.`},

{id:'vc-saas', topic:'Venture Capital', level:2, paths:['VC'],
q:`Which metrics matter most for a software startup?`,
a:`- ARR growth: annual recurring revenue, and how fast it grows.
- Net revenue retention: revenue this year from last year’s customers, including upgrades and churn. Above 100% means existing customers grow.
- Gross margin.
- CAC payback: months of gross profit to recover what it cost to win a customer.
- Burn multiple: cash burned ÷ new ARR added. Lower is better.

Read them together. Fast growth with a burn multiple of 4x means the company buys growth expensively.`,
test:`Fluency in startup metrics.`,
trap:`Quoting user numbers without revenue.`},

{id:'vc-market', topic:'Venture Capital', level:2, paths:['VC'],
q:`How would you size the market for a point-of-sale app for Singapore restaurants?`,
a:`Build it from the bottom up.

- Number of outlets: find the figure from Singapore government statistics on F&B establishments. Say it’s 10,000 for this example.
- Share that would pay for a POS app: say 60%, so 6,000.
- Price: say S$150 a month, so S$1,800 a year.
- Market: 6,000 × S$1,800 = S$10.8m a year.

That’s small for a VC, so the founder’s plan needs to cover payments, other services, or the rest of Southeast Asia.`,
test:`Structured estimation.`,
trap:`Quoting a top-down industry report figure with no build.`},

/* ---------- added: original questions ---------- */
{id:'dcf-steps', topic:'DCF and WACC', level:1, paths:['IB','PE','ER'], tpl:'dcf',
q:`What are the steps from revenue to unlevered free cash flow?`,
a:`Revenue
− operating costs
= EBITDA
− D&A
= EBIT
− tax on EBIT
= NOPAT (after-tax operating profit)
+ D&A
− capex
− increase in working capital
= unlevered free cash flow

Interest is left out, because this cash belongs to lenders and shareholders together. The tax benefit of debt goes into WACC instead.`,
test:`The FCF build, line by line.`,
trap:`Subtracting interest.`},

{id:'dcf-negative', topic:'DCF and WACC', level:2, paths:['IB','PE','ER','VC'],
q:`How would you value a company whose free cash flow is negative for the next few years?`,
a:`A DCF still works if you forecast far enough for the business to reach a steady state.

- Extend the forecast to 10 years or more, until growth slows and margins settle.
- Check that the company can fund the losses. Who pays for the negative years, and does that dilute shareholders?
- Expect most of the value in the terminal value, and test it hard.
- Cross-check with EV/revenue multiples of peers at a similar stage.`,
test:`Handling difficult cases.`,
trap:`Giving up on the DCF entirely.`},

{id:'dcf-rates', topic:'DCF and WACC', level:1, paths:['all'],
q:`Which should have the higher discount rate: a regulated utility or a software startup? Why?`,
a:`The startup. Its cash flows are far less certain, so investors want a higher return.

In CAPM terms, its beta is higher because its value swings more with the market. It also usually has no debt, so its WACC is almost all cost of equity.

The utility has stable, regulated revenue and carries cheap debt, so its WACC is low.`,
test:`Risk and return intuition.`,
trap:`Saying the startup’s rate is lower because it grows faster.`},

{id:'ma-breakfee', topic:'M&A', level:2, paths:['IB'],
q:`What is a break fee, and why would a buyer ask for one?`,
a:`A break fee is an amount the seller pays the buyer if the seller walks away, usually to accept a higher offer.

The buyer spends months and millions on lawyers, accountants and bankers. A break fee covers some of that and discourages the seller from shopping the deal after signing.

A reverse break fee runs the other way. The buyer pays if it fails to complete, for example if it can’t get regulatory approval or financing.`,
test:`Deal terms.`,
trap:`Confusing it with a deposit.`},

{id:'lbo-exit', topic:'LBO and Private Equity', level:1, paths:['PE'],
q:`How does a private equity fund get its money back?`,
a:`- Trade sale: selling to a company in the same industry, which can often pay more because of synergies.
- Secondary buyout: selling to another PE fund.
- IPO: listing the company and selling shares over time.
- Dividend recap: borrowing to pay a dividend, which returns part of the money while the fund keeps the company.

Funds plan the exit before they buy. A deal with no realistic buyer in five years is a hard sell to the investment committee.`,
test:`The end of the investment cycle.`,
trap:`Forgetting that IPO exits take years to complete.`},

{id:'cr-ratios', topic:'Credit and Leveraged Finance', level:1, paths:['IB','PE','AM','ST'],
q:`Which ratios does a lender look at first, and what does each tell them?`,
a:`- Debt ÷ EBITDA: how many years of earnings the debt represents.
- EBITDA ÷ interest: how easily earnings cover interest.
- Free cash flow ÷ debt: how fast the company could repay from cash.
- Loan-to-value: the loan against the value of what secures it.
- Liquidity: cash plus undrawn facilities against what falls due in the next year.

The ratios start the conversation. The lender then asks how stable EBITDA is and what happens in a bad year.`,
test:`Credit basics.`,
trap:`Listing ratios without saying what they show.`},

{id:'cr-maint-incur', topic:'Credit and Leveraged Finance', level:2, paths:['IB','PE','AM'],
q:`What’s the difference between a maintenance covenant and an incurrence covenant?`,
a:`A maintenance covenant is tested regularly, usually every quarter. If net leverage goes above, say, 4.5x at any test date, the company is in breach. Bank loans and private credit often have them.

An incurrence covenant is only tested when the company does something, such as borrowing more or paying a dividend. If the action would push leverage over the limit, it isn’t allowed. High-yield bonds usually have only incurrence covenants.

Maintenance covenants give lenders earlier warning. That’s why private credit lenders often insist on them.`,
test:`Loan documentation.`,
trap:`Thinking all covenants are tested quarterly.`},

{id:'cr-loan-bond', topic:'Credit and Leveraged Finance', level:2, paths:['IB','PE','AM','ST'],
q:`How does a senior secured loan differ from a high-yield bond?`,
a:`| | Senior secured loan | High-yield bond |
|---|---|---|
| Rate | Floating, such as SORA or SOFR plus a margin | Usually fixed |
| Security | Secured on assets, ranks first | Often unsecured or second-ranking |
| Covenants | Often maintenance covenants | Incurrence covenants |
| Repayment | Can usually be repaid early at little cost | Call protection, so early repayment costs a premium |
| Holders | Banks, private credit funds, CLOs | Bond funds, insurers |

Companies often use both: a loan for the cheaper, senior part and a bond for the rest.`,
test:`Debt products.`,
trap:`Saying bonds are always cheaper.`},

{id:'cr-rcf', topic:'Credit and Leveraged Finance', level:1, paths:['IB','PE','AM'],
q:`What is a revolving credit facility, and why do companies keep one undrawn?`,
a:`A revolving credit facility (RCF) works like a corporate credit card. The company can draw, repay and redraw up to a limit during the facility’s life. It pays a small commitment fee on the undrawn part and interest on what it draws.

Companies keep it undrawn as a cushion for working capital swings, seasonal needs or a bad quarter. Lenders and rating agencies count undrawn RCF as liquidity.

Watch for a covenant that applies only when the RCF is drawn beyond a set level, called a springing covenant.`,
test:`Liquidity management.`,
trap:`Treating an undrawn RCF as debt.`},

{id:'cr-waterfall', topic:'Credit and Leveraged Finance', level:2, paths:['IB','PE','AM'],
q:`A company defaults and its business is worth S$300m. It has S$250m of senior secured loans and S$150m of unsecured bonds. Who gets what?`,
a:`Value goes down the capital structure in order of ranking.

- Senior secured loans: S$250m owed, S$250m paid. Full recovery.
- Unsecured bonds: S$50m left for S$150m of claims. Recovery is 33 cents per dollar.
- Shareholders: nothing.

In practice, restructuring costs and negotiation change the split, and bondholders may take equity in the restructured company instead of cash.`,
test:`Seniority and recovery.`,
trap:`Splitting the S$300m pro rata across all debt.`},

{id:'cr-pik', topic:'Credit and Leveraged Finance', level:2, paths:['PE','AM'],
q:`What is PIK interest, and why would a borrower agree to it?`,
a:`PIK means payment in kind. The interest isn’t paid in cash. It’s added to the loan balance, so the debt grows each year.

A borrower uses PIK when it needs its cash for the business. Two common cases are a turnaround and a holding company with no cash flow of its own.

PIK is expensive. A S$100m loan at 12% PIK grows to about S$176m in five years (1.12⁵ ≈ 1.76), all due at maturity. Lenders take more risk, so they charge a higher rate.`,
test:`Debt structuring.`,
trap:`Thinking PIK interest is free because no cash is paid.`},

{id:'cr-ebitda-fall', topic:'Credit and Leveraged Finance', level:2, paths:['IB','PE','AM'],
q:`A company’s leverage is 5.0x. EBITDA falls 20% and debt stays the same. What is leverage now, and why does that worry lenders?`,
a:`Leverage = debt ÷ EBITDA. With EBITDA at 80% of its old level, leverage is 5.0 ÷ 0.8 = 6.25x.

A 20% fall in earnings lifted leverage by 25%. Debt doesn’t shrink when earnings do.

If the loan has a 6.0x maintenance covenant, the company is now in breach. Interest cover falls by the same 20%, so the cushion for interest payments shrinks too.`,
test:`How leverage reacts to earnings.`,
trap:`Saying leverage rises 20% to 6.0x.`},

{id:'cr-toll', topic:'Credit and Leveraged Finance', level:3, paths:['IB','PE'],
q:`How would a bank decide how much to lend to a new toll road?`,
a:`It would size the loan on the road’s own cash flow, because the lenders can’t usually claim on the sponsor (project finance).

- Forecast traffic and tolls, and stress them: lower traffic, delays, cost overruns.
- Work out cash flow available for debt service (CFADS) each year.
- Set a minimum debt service cover ratio (DSCR). Say CFADS is S$26m a year and the bank requires 1.30x. Debt service can be at most S$20m a year.
- Size the loan so that S$20m a year repays it, with interest, within the concession period.

The bank also wants a reserve account, fixed-price construction contracts and security over the project’s contracts and accounts.`,
test:`Infrastructure lending logic.`,
trap:`Sizing the loan on an EBITDA multiple.`}

);

/* Offr question bank, part 3: Markets and Fixed Income, Stock Pitch and Research, Private Banking, Mini Cases,
   Mental Maths and Probability. Same fields as part 1. All figures are examples unless a source is named. */
QUESTIONS.push(

/* ---------- Markets and Fixed Income ---------- */
{id:'mk-bond-price', topic:'Markets and Fixed Income', level:1, paths:['ST','AM','PB'],
q:`Why do bond prices fall when interest rates rise?`,
a:`A bond’s coupons are fixed. When market rates rise, new bonds pay more, so nobody will pay full price for the old one. Its price falls until its yield matches the market.

Example: a 10-year bond with a 3% coupon is priced at par when yields are 3%. If yields rise to 4%, its price falls to about S$91.9 per S$100.

Longer bonds fall more, because more of their cash flow is far in the future.`,
test:`Bond basics.`,
trap:`Saying the coupon changes.`},

{id:'mk-curve', topic:'Markets and Fixed Income', level:2, paths:['ST','AM','PB'],
q:`What is the yield curve, and what does an inverted curve tell you?`,
a:`The yield curve plots government bond yields against maturity. Normally longer bonds yield more, to pay for locking money up.

An inverted curve means short rates are above long rates. Markets usually expect the central bank to cut rates, often because they expect growth to slow. In the US, inversions have come before most recessions in recent decades.

Singapore differs. MAS runs monetary policy through the Singapore dollar’s exchange rate against a basket of currencies (the S$NEER), not an interest rate. So SORA and SGS yields tend to follow US rates and capital flows.`,
test:`Macro literacy, with local knowledge.`,
trap:`Assuming MAS sets an interest rate like the Fed.`},

{id:'mk-fed-cut', topic:'Markets and Fixed Income', level:2, paths:['ST','AM','PB'],
q:`The Fed cuts rates by 50bp, more than expected. What happens to bonds, equities, the US dollar and gold?`,
a:`The usual first reaction:

- Bonds rally. Short-dated yields fall most, so the curve steepens.
- Equities rise, because future cash flows are discounted at a lower rate.
- The US dollar weakens, because dollar deposits now pay less.
- Gold rises, because holding it costs less in lost interest and the dollar is weaker.

It depends on why the Fed cut. A surprise cut can signal the Fed sees trouble ahead. In that case equities may fall.`,
test:`Cross-asset reasoning.`,
trap:`Listing reactions without the reasons.`},

{id:'mk-trade', topic:'Markets and Fixed Income', level:2, paths:['ST','AM'], guide:'sales-trading-basics',
q:`Pitch me a trade.`,
a:`Use five parts and keep it under two minutes.

- The view. What do you expect, and over what period?
- Why. What does the market price in, and why is it wrong?
- How. Which instrument expresses the view most cleanly, and how much would you risk?
- The catalyst. What event will move the price?
- What would make you wrong, and where you’d exit.

Pick something you’ve followed for weeks. The interviewer is testing your reasoning more than your forecast.`,
test:`Whether you think like a risk-taker.`,
trap:`Giving a view with no instrument, sizing or exit.`},

{id:'mk-mm', topic:'Markets and Fixed Income', level:1, paths:['ST'],
q:`What does a market maker do, and how does it make money?`,
a:`It quotes prices to buy (bid) and sell (ask) at the same time. For example, a bond at 99.50 bid and 99.60 ask. It earns the gap, called the spread, when clients trade on both sides.

The risk is holding inventory while prices move. Market makers manage it by hedging, adjusting their quotes to attract the opposite flow, and limiting position size.`,
test:`Basic S&T knowledge.`,
trap:`Saying market makers bet on direction.`},

{id:'mk-fx-fwd', topic:'Markets and Fixed Income', level:2, paths:['ST','PB'],
q:`USD/SGD spot is 1.3500. One-year US dollar rates are 4.0% and Singapore dollar rates are 2.5%. What is the one-year forward?`,
a:`Use interest rate parity. Forward = spot × (1 + SGD rate) ÷ (1 + USD rate).

1.3500 × 1.025 ÷ 1.040 = 1.3305.

The US dollar, with the higher interest rate, trades at a forward discount. If it didn’t, you could borrow Singapore dollars, buy US dollars, earn the higher rate and lock in the exchange back at no risk.`,
test:`Pricing from first principles.`,
trap:`Saying the forward is a forecast of the future spot rate.`},

{id:'mk-options', topic:'Markets and Fixed Income', level:2, paths:['ST','PB','AM'],
q:`What drives an option’s price? Why would you buy a put on a stock you own?`,
a:`- Spot price against the strike.
- Volatility: higher volatility raises both call and put prices.
- Time to expiry: more time means a higher price, all else equal.
- Interest rates and dividends, which matter less for short-dated options.

Buying a put on a stock you own works as insurance. You keep the upside and set a floor on the loss, at the cost of the premium.`,
test:`Options intuition.`,
trap:`Saying volatility only raises call prices.`},

{id:'mk-story', topic:'Markets and Fixed Income', level:1, paths:['ST','AM','PB','ER'],
q:`Tell me about a market story you’re following.`,
a:`Pick one story you’ve followed for at least a few weeks, and prepare it properly.

- What happened, in two sentences, with the numbers.
- Why it matters, and who wins and loses.
- What the market expects next.
- Your view, and what would change it.

Expect follow-up questions. Choose a story where you can go two levels deeper than the headline.`,
test:`Genuine interest and how you think.`,
trap:`Choosing yesterday’s headline and having nothing more to say.`},

/* ---------- Stock Pitch and Research ---------- */
{id:'sp-structure', topic:'Stock Pitch and Research', level:1, paths:['ER','AM','PE'], guide:'first-stock-pitch',
q:`How do you structure a stock pitch?`,
a:`- The call: buy or sell, target price and upside.
- The company in two sentences.
- Two or three thesis points that the market is missing, each with evidence.
- Valuation: how you reached the target price.
- Catalysts: what will make the market see it, and when.
- Risks, and what would make you wrong.

Lead with the call. Interviewers stop listening if the recommendation arrives after three minutes of background.`,
test:`Clear communication of an investment view.`,
trap:`Opening with the company’s history.`},

{id:'sp-variant', topic:'Stock Pitch and Research', level:2, paths:['ER','AM'],
q:`What is your variant view, and how do you know the market doesn’t already price it in?`,
a:`A variant view is where you disagree with consensus, with evidence. Work out what the market already believes first.

- Compare your forecasts with consensus. Where do you differ, and by how much?
- Run a reverse DCF. What growth or margin does today’s price imply?
- Read recent broker notes and the last earnings call questions.

If the price implies 5% growth and you have evidence for 12%, that’s a variant view. If you agree with consensus, there’s no pitch.`,
test:`Whether you know where returns come from.`,
trap:`Calling something "undervalued" without knowing what the price implies.`},

{id:'sp-catalyst', topic:'Stock Pitch and Research', level:2, paths:['ER','AM'],
q:`What is a catalyst, and why does it matter?`,
a:`A catalyst is an event that makes the market recognise the gap between price and value within your time frame. Examples: results, a contract award, an asset sale, a dividend policy change or an index inclusion.

Without one, a cheap stock can stay cheap for years. That’s a value trap.`,
test:`Practical investing.`,
trap:`Naming "the market will realise" as the catalyst.`},

{id:'sp-reit', topic:'Stock Pitch and Research', level:2, paths:['ER','AM','PB'],
q:`What would you look at when pitching an S-REIT?`,
a:`- Distribution per unit (DPU) and its growth.
- Occupancy and rental reversions: are new leases signed above or below the old rent?
- WALE: weighted average lease expiry, which shows how secure income is.
- Aggregate leverage and interest cover, against the MAS limits for S-REITs.
- Cost of debt, how much is hedged, and when it reprices.
- Price to NAV and distribution yield against peers.
- The sponsor, and whether it has assets to inject.`,
test:`Sector knowledge for a big part of SGX.`,
trap:`Valuing a REIT on P/E.`},

{id:'sp-target', topic:'Stock Pitch and Research', level:2, paths:['ER','AM'],
q:`Your stock has hit your target price. What do you do?`,
a:`Re-underwrite it. Update your forecasts and valuation with what you now know.

- If new evidence supports a higher value, raise the target and explain why.
- If not, sell or cut the position, and say so.

Changing the target only to justify holding is a common mistake.`,
test:`Discipline.`,
trap:`Raising the target without new evidence.`},

{id:'sp-er-job', topic:'Stock Pitch and Research', level:1, paths:['ER'],
q:`What does an equity research analyst actually do?`,
a:`A team covers a sector, often 10 to 20 stocks.

- Builds and updates a model for each stock.
- Writes notes after results and news, and longer initiation reports.
- Speaks to company management, industry contacts and the bank’s sales team.
- Answers client questions from fund managers.

A junior analyst spends most of the time on models, data and first drafts. Results season is the busiest period.`,
test:`Understanding of the role.`,
trap:`Describing it as picking stocks for yourself.`},

{id:'sp-short', topic:'Stock Pitch and Research', level:3, paths:['ER','AM'],
q:`Pitch me a short.`,
a:`Shorts need more than overvaluation. The stock can keep rising, losses are unlimited and you pay to borrow the shares.

A strong short has:

- fundamentals getting worse in ways the market hasn’t priced, such as falling market share or margins under pressure;
- warning signs in the accounts;
- a clear catalyst with a date;
- a manageable borrow cost and enough liquidity to exit.

Size it smaller than a long and set a stop level.`,
test:`Advanced investing judgement.`,
trap:`Shorting a company because it’s expensive.`},

{id:'sp-flags', topic:'Stock Pitch and Research', level:2, paths:['ER','AM','PE'],
q:`What warning signs do you look for in a company’s accounts?`,
a:`- Receivables growing faster than revenue.
- Inventory building up.
- Operating cash flow below net income, year after year.
- "One-off" charges that recur.
- More costs capitalised onto the balance sheet.
- Large related-party transactions.
- A change of auditor, or a qualified or emphasis-of-matter opinion.
- Late filings.

One sign isn’t proof. Two or three together deserve a hard look.`,
test:`Forensic reading of accounts.`,
trap:`Only reading the income statement.`},

{id:'sp-model', topic:'Stock Pitch and Research', level:1, paths:['ER'],
q:`What goes into an equity research model?`,
a:`- A revenue build from drivers, such as volume and price, or segments.
- Income statement, balance sheet and cash flow statement, linked.
- Valuation: usually a DCF plus multiples, with a target price.
- A comparison of your estimates with consensus.
- Scenarios or sensitivities on the main drivers.

The revenue build is where the analyst’s view shows.`,
test:`Practical modelling knowledge.`,
trap:`Forecasting revenue as last year plus a growth rate.`},

/* ---------- Private Banking ---------- */
{id:'pb-role', topic:'Private Banking', level:1, paths:['PB'], guide:'private-banking-analyst',
q:`What does an analyst in a private banking team do?`,
a:`The analyst supports relationship managers who look after wealthy clients.

- Prepares portfolio reviews and investment proposals.
- Pulls together market updates and the bank’s house view.
- Handles account opening and KYC documents.
- Helps place and track trades, and answers client queries.

The work rewards accuracy, client manners and market knowledge in roughly equal parts.`,
test:`Whether you know the role.`,
trap:`Describing it as stock picking for rich people.`},

{id:'pb-kyc', topic:'Private Banking', level:1, paths:['PB'],
q:`What is KYC? What’s the difference between source of wealth and source of funds?`,
a:`KYC (know your customer) means verifying who the client is, understanding their business and wealth, and rating the money-laundering risk. In Singapore, banks follow MAS Notice 626 on anti-money laundering.

- Source of wealth is how the client built their total wealth, such as selling a business or an inheritance.
- Source of funds is where the specific money being deposited came from, such as the proceeds of a property sale.

Both need documents, and the story must hang together.`,
test:`Compliance awareness.`,
trap:`Treating the two terms as the same.`},

{id:'pb-portfolio', topic:'Private Banking', level:2, paths:['PB','AM'],
q:`A 55-year-old client has S$5m to invest and wants income at moderate risk. How would you build the portfolio?`,
a:`Ask questions before suggesting anything.

- How much income, and when?
- When might they need cash?
- What else do they own, such as property or a business?
- Where are they tax resident, and which currency do they spend in?
- How did they react in past market falls?

Then an example mix: 50% investment-grade bonds staggered by maturity, 30% dividend-paying global equities, 10% REITs, 10% cash. Check the expected income meets the target, and limit any single issuer or currency.`,
test:`Suitability first, products second.`,
trap:`Recommending products before asking questions.`},

{id:'pb-ai', topic:'Private Banking', level:2, paths:['PB'],
q:`Who counts as an accredited investor in Singapore?`,
a:`Under the Securities and Futures Act, an individual qualifies with any one of:

- net personal assets above S$2m, where the primary home counts for at most S$1m;
- net financial assets above S$1m;
- income of at least S$300,000 in the past 12 months.

Since 2019, qualifying individuals must opt in to be treated as accredited. Accredited investors can buy products with fewer disclosure protections, so banks must explain what they give up.`,
test:`Regulatory basics in Singapore.`,
trap:`Saying anyone with S$1m in total assets qualifies.`},

{id:'pb-fcn', topic:'Private Banking', level:3, paths:['PB','ST'],
q:`Explain a fixed coupon note to a client.`,
a:`Say what it pays, then what can go wrong.

"This note pays you, say, 8% a year, linked to a stock. If the stock stays above a set level, you get the coupons and your money back. If it falls below that level, you may receive the shares at the agreed price instead of cash. You could end up holding shares worth much less than you paid."

Then cover the rest: the client is in effect selling a put option, the note depends on the issuing bank’s credit, and it’s hard to sell before maturity.`,
test:`Plain explanation of a risky product.`,
trap:`Leading with the coupon and burying the downside.`},

{id:'pb-gold', topic:'Private Banking', level:1, paths:['PB'],
q:`A client asks whether to buy gold now. What do you say?`,
a:`Don’t predict the price. Ask what the gold is for: protection against a crisis, a currency hedge or a trade.

Check what they already hold and how much gold would add. Explain what gold does well and badly. It pays no income and can fall for years.

Then give the bank’s house view and a sensible size for their portfolio.`,
test:`Client handling and suitability.`,
trap:`Giving a personal price forecast.`},

{id:'pb-why', topic:'Private Banking', level:1, paths:['PB'],
q:`Why private banking instead of investment banking?`,
a:`Give reasons with evidence. Strong answers mention long relationships with clients over years, the breadth of products and markets, and enjoying explaining complex ideas simply.

Back each with something you’ve done, such as a client-facing job, managing your own portfolio, or a markets competition.`,
test:`Motivation for the role.`,
trap:`Saying the hours are better.`},

/* ---------- Mini Cases ---------- */
{id:'case-tuition', topic:'Mini Cases', level:2, paths:['IB','PE'],
q:`The owner of three tuition centres wants to sell. How would you value the business?`,
a:`Start by cleaning up the earnings.

- Normalise profit. Adjust the owner’s salary to a market rate, and remove one-off and personal costs.
- Check the drivers: enrolment trends, fees, tutor costs and how full each centre is.
- Check key-person risk. If students follow two star tutors, the business may leave with them.
- Read the leases: rent, renewal dates and any landlord consent needed for a sale.

Then value it on a multiple of normalised EBITDA from small private deals, checked with a simple DCF. A small business with key-person risk deserves a lower multiple than a listed education group.

Price on a cash-free, debt-free basis, and consider an earn-out tied to enrolment after the sale.`,
test:`Applying valuation to a real small business.`,
trap:`Applying a listed company multiple directly.`},

{id:'case-margin', topic:'Mini Cases', level:2, paths:['all'],
q:`A food court operator’s revenue rose 15%, but profit fell. What could explain it?`,
a:`Profit is revenue minus costs, so look at which costs grew faster than revenue.

- Rent: new leases at higher rates.
- Staff: wage increases, or more staff for the new outlets.
- Food and utilities: input cost inflation not passed on.
- Mix: growth from lower-margin outlets or products.
- New outlets still ramping up.
- One-off costs, such as renovation or pre-opening expenses.

Ask for the profit bridge from last year to this year, by outlet.`,
test:`Structured thinking.`,
trap:`Listing causes without a structure.`},

/* ---------- Mental Maths and Probability ---------- */
{id:'mm-dice', topic:'Mental Maths and Probability', level:2, paths:['ST','AM'],
q:`You roll a die and win the number shown in dollars. You may roll again once, but then you must take the second roll. What would you pay to play?`,
a:`Work backwards. The second roll is worth 3.5 on average.

So keep the first roll if it’s 4, 5 or 6, and roll again on 1, 2 or 3.

Value = ½ × average of 4, 5, 6 + ½ × 3.5 = ½ × 5 + ½ × 3.5 = S$4.25.

You’d pay up to S$4.25 to break even.`,
test:`Expected value with a decision.`,
trap:`Answering 3.5.`},

{id:'mm-pct', topic:'Mental Maths and Probability', level:1, paths:['all'],
q:`What is 17% of 240?`,
a:`Break it up: 10% is 24, 5% is 12, 2% is 4.8. So 17% is 24 + 12 + 4.8 = 40.8.

Practise splitting percentages into 10%, 5% and 1% pieces. It’s faster than multiplying in your head.`,
test:`Speed with numbers.`,
trap:`Freezing and asking for a calculator.`},

{id:'mm-cagr', topic:'Mental Maths and Probability', level:1, paths:['all'],
q:`Revenue doubles in six years. What is the annual growth rate?`,
a:`Use the rule of 72: 72 ÷ 6 = 12%. The exact answer is 12.2%.

The rule works because doubling time ≈ 72 ÷ growth rate in percent. It’s accurate for rates between about 5% and 15%.`,
test:`Quick compounding.`,
trap:`Answering 16.7% (100% ÷ 6).`},

{id:'mm-ball', topic:'Mental Maths and Probability', level:1, paths:['all'],
q:`A bat and a ball cost S$1.10 together. The bat costs S$1.00 more than the ball. How much is the ball?`,
a:`Five cents.

If the ball costs x, the bat costs x + 1.00. So 2x + 1.00 = 1.10, and x = 0.05.

The quick answer of 10 cents gives a bat of S$1.10 and a total of S$1.20.`,
test:`Whether you check your instinct.`,
trap:`Answering 10 cents.`},

{id:'mm-clock', topic:'Mental Maths and Probability', level:2, paths:['ST'],
q:`What is the angle between the hands of a clock at 3:15?`,
a:`The minute hand is at 90°.

The hour hand moves 30° per hour and 0.5° per minute. At 3:15 it is at 90 + 7.5 = 97.5°.

The angle is 7.5°.`,
test:`Careful reasoning under pressure.`,
trap:`Answering 0°.`},

{id:'mm-cards', topic:'Mental Maths and Probability', level:2, paths:['ST','AM'],
q:`You draw two cards from a deck without replacement. What is the chance both are aces?`,
a:`4/52 for the first, then 3/51 for the second.

4/52 × 3/51 = 1/13 × 1/17 = 1/221, about 0.45%.`,
test:`Conditional probability.`,
trap:`Using 4/52 twice.`},

{id:'mm-heads', topic:'Mental Maths and Probability', level:1, paths:['ST','AM'],
q:`You toss a fair coin three times. What is the chance of at least one head?`,
a:`Work out the opposite. The chance of no heads is ½ × ½ × ½ = 1/8.

So the chance of at least one head is 1 − 1/8 = 7/8.

"At least one" questions are almost always easier from the complement.`,
test:`Probability shortcuts.`,
trap:`Adding ½ three times.`},

{id:'mm-girls', topic:'Mental Maths and Probability', level:3, paths:['ST'],
q:`A family has two children. At least one is a girl. What is the chance both are girls?`,
a:`List the equally likely families: boy-boy, boy-girl, girl-boy, girl-girl.

"At least one girl" rules out boy-boy, leaving three. One of those is girl-girl. The answer is 1/3.

If you’re told the older child is a girl, the answer changes to 1/2, because only girl-boy and girl-girl remain.`,
test:`Careful reading of conditions.`,
trap:`Answering 1/2 without listing the cases.`},

{id:'mm-coffee', topic:'Mental Maths and Probability', level:2, paths:['all'],
q:`Estimate how many cups of coffee are sold in Singapore each day.`,
a:`State each assumption, round it, and keep going.

- Population: about 6 million.
- Adults: say 80%, so 4.8 million.
- Share who buy coffee on a given day: say 50%, so 2.4 million.
- Cups each: say 1.5, so about 3.6 million cups.

Then sanity-check: is that plausible per coffee shop and kopitiam? Say what you’d refine with more time, such as tourists and coffee made at home.`,
test:`Structured estimation.`,
trap:`Guessing a number with no build.`},

{id:'mm-squares', topic:'Mental Maths and Probability', level:1, paths:['ST'],
q:`What is 65 squared?`,
a:`For numbers ending in 5, multiply the leading digit by the next number up, then append 25.

6 × 7 = 42, so 65² = 4,225.

The same works for 35² (3 × 4 = 12, so 1,225) and 85² (8 × 9 = 72, so 7,225).`,
test:`Speed tricks.`,
trap:`Doing long multiplication out loud.`},

{id:'mm-market', topic:'Mental Maths and Probability', level:3, paths:['ST'],
q:`Make me a market on the sum of two dice.`,
a:`The expected sum is 7, so centre your quote there. Quote a bid and an offer around it, such as 6.8 bid, 7.2 offered.

Widen the spread if you’re unsure, or if the other side might know something. Narrow it if you want the business.

If someone keeps buying at 7.2, ask what they know. Raise your quote or reduce your size.`,
test:`Trading instincts: fair value, spread and adjusting to flow.`,
trap:`Quoting a single number.`},

/* ---------- added: original questions ---------- */
{id:'mk-coupon-dur', topic:'Markets and Fixed Income', level:2, paths:['ST','AM','PB'],
q:`Two bonds mature in 10 years. One pays a 2% coupon, the other 8%. Which is more sensitive to interest rates?`,
a:`The 2% bond. More of its value comes from the final repayment, far in the future, so it has the longer duration.

The 8% bond returns more of its value early through coupons, which shortens its duration.

At the extreme, a zero-coupon bond’s duration equals its maturity.`,
test:`Duration intuition.`,
trap:`Saying they’re equally sensitive because the maturity is the same.`},

{id:'mk-real', topic:'Markets and Fixed Income', level:2, paths:['ST','AM','PB'],
q:`What are real interest rates, and why do they matter for gold?`,
a:`The real rate is the nominal rate minus expected inflation. A 4% bond yield with 3% expected inflation is a 1% real rate.

Gold pays no interest. When real rates are high, holding gold means giving up a real return, so gold tends to fall. When real rates fall or turn negative, gold tends to rise.

Other forces matter too, such as central bank buying and demand for safety in a crisis.`,
test:`Macro links between assets.`,
trap:`Saying gold rises whenever inflation rises.`},

{id:'case-per-outlet', topic:'Mini Cases', level:2, paths:['all'],
q:`A bubble tea chain’s total sales are up 25%, but sales per outlet are down 10%. What’s going on?`,
a:`Revenue = outlets × sales per outlet. If total sales rose 25% while each outlet sells 10% less, outlet numbers rose about 39% (1.25 ÷ 0.9 ≈ 1.39).

Possible causes:

- New outlets still ramping up.
- New outlets taking customers from old ones nearby.
- Weaker demand at existing outlets, hidden by the growth in outlets.

Split the figures into outlets open over a year (same-store sales) and new ones. If same-store sales are falling, the chain has a demand problem that new openings are covering up.`,
test:`Breaking a number into drivers.`,
trap:`Calling it healthy growth without splitting the data.`},

{id:'case-price-cut', topic:'Mini Cases', level:2, paths:['all'],
q:`A gym charges S$100 a month. Each member costs S$20 a month to serve. If it cuts the fee to S$80, how many more members does it need to make the same profit?`,
a:`Compare the contribution per member, which is the fee minus the cost to serve.

- Now: S$100 − S$20 = S$80.
- After the cut: S$80 − S$20 = S$60.

To earn the same total, it needs 80 ÷ 60 = 1.33 times as many members. That’s 33% more.

Then ask whether a 20% price cut will bring in 33% more members, and whether the gym has room for them at peak hours.`,
test:`Contribution margin and pricing.`,
trap:`Answering 20% more members.`},

{id:'case-earnout', topic:'Mini Cases', level:2, paths:['IB','PE'],
q:`What is an earn-out, and when would you use one?`,
a:`An earn-out pays part of the price later, only if the business hits agreed targets after the sale.

Example: S$20m at completion, plus up to S$5m if EBITDA reaches S$4m in the second year.

It helps when buyer and seller disagree on the forecast. The seller gets paid for the growth they promise, and the buyer pays only if it happens.

The risks are disputes over how the target is measured, and the buyer running the business in a way that misses it. Define the accounts used, and agree what the buyer can and can’t change.`,
test:`Bridging valuation gaps.`,
trap:`Treating an earn-out as guaranteed money.`},

{id:'case-stall', topic:'Mini Cases', level:2, paths:['all'],
q:`Estimate the annual revenue of a busy chicken rice stall.`,
a:`Build it from what you can picture.

- Plates a day: say 300 (about 30 an hour over 10 hours, busier at lunch).
- Average spend: say S$5.50, including drinks and extras.
- Days open: say 330 a year, allowing for rest days and holidays.
- Revenue: 300 × S$5.50 × 330 ≈ S$545,000.

Then sanity-check. Can two or three people serve 30 plates an hour? Does the rent of a hawker stall make sense against that revenue? Say which assumption you’d test first.`,
test:`Structured estimation.`,
trap:`Giving a number without the build.`},

{id:'case-entry', topic:'Mini Cases', level:2, paths:['IB','PE'],
q:`A Singapore logistics company wants to expand into one more country: Malaysia, Vietnam or Indonesia. How would you decide?`,
a:`Set the criteria first, then score each country against them.

- Market: size, growth and how fragmented it is.
- Customers: will existing clients follow, and is there demand from them?
- Competition: who leads, and on what?
- Rules: foreign ownership limits, licences and customs.
- Cost and route in: build from scratch, partner or acquire.
- Risk: currency, politics and payment terms.

Weight the criteria by what matters to this company, and say what data you’d need. A recommendation backed by two or three clear reasons beats a long list.`,
test:`Structuring an open question.`,
trap:`Choosing a country before setting the criteria.`}

);
/* downloadable files (templates/) */
const TEMPLATE_FILES = {"Offr-CV-Template.docx": {"size": 38327, "url": "templates/Offr-CV-Template.docx"}, "Offr-DCF-Template-Blank.xlsx": {"size": 29523, "url": "templates/Offr-DCF-Template-Blank.xlsx"}, "Offr-DCF-Template-Worked.xlsx": {"size": 31224, "url": "templates/Offr-DCF-Template-Worked.xlsx"}, "Offr-LBO-Template-Blank.xlsx": {"size": 28606, "url": "templates/Offr-LBO-Template-Blank.xlsx"}, "Offr-LBO-Template-Worked.xlsx": {"size": 31340, "url": "templates/Offr-LBO-Template-Worked.xlsx"}};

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

/* ---------------- reading a CV ----------------
   PDF: pdf.js gives every run of text with its position, so the review can circle the exact sentence on the page.
   Word: mammoth turns it into HTML, drawn as a page; each word is measured so circles land in the same way.
   Both become one model: pages [{w, h}] and lines [{p, text, x, y, w, h, size, bold, bullet, bx, runs}].
   Nothing is uploaded: the file is read in the browser. */

/* pdf.js 4.7.76 (Mozilla, Apache 2.0) is inside the page, gzipped (build.py, vendor/), so reading a PDF needs no download.
   Its worker runs on the page's own thread: no worker file to fetch, and a one- or two-page CV doesn't notice.
   Word files load mammoth from jsdelivr, or unpkg if it doesn't answer. */
const DOCX_LIB = ['https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js',   // the CDNs the site already uses (privacy notice)
  'https://unpkg.com/mammoth@1.6.0/mammoth.browser.min.js'];
const loaded = {};
function loadScript(src) {
  return loaded[src] ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.async = true; s.crossOrigin = 'anonymous';
    s.onload = ok; s.onerror = () => { delete loaded[src]; s.remove(); no(new Error('Couldn’t load the Word reader. Check your connection and try again, or upload a PDF.')); };
    document.head.append(s);
  });
}
async function loadFirst(srcs) {
  let err;
  for (const src of srcs) { try { return await loadScript(src); } catch (e) { err = e; } }
  throw err;
}
/* pdf.js 4.7.76 (Mozilla, Apache 2.0) from jsdelivr, loaded the first time a PDF is chosen; its worker runs on the page's thread */
let pdfReady;
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/';
function loadPDFjs() {
  return pdfReady ||= (async () => {
    Promise.withResolvers ||= function () { let resolve, reject; const promise = new this((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
    if (!globalThis.pdfjsWorker) globalThis.pdfjsWorker = await import(PDFJS + 'pdf.worker.min.mjs');
    const lib = await import(PDFJS + 'pdf.min.mjs');
    globalThis.pdfjsLib = lib;
    return lib;
  })().catch(() => { pdfReady = null; throw new Error('Couldn’t load the PDF reader. Check your connection and try again.'); });
}
const BULLET = /^[•●▪■◦○‣⁃∙·➢►▸✓✔❖◆♦★–—*\-]$/;
const BULLET_START = /^[•●▪■◦○‣⁃∙·➢►▸✓✔❖◆♦★]\s*|^[\-–*]\s+/;

let measureCtx;
function textWidth(s, size = 10) { measureCtx ||= document.createElement('canvas').getContext('2d'); measureCtx.font = `${size}px Arial`; return measureCtx.measureText(s).width; }

/* x-position of character k in a line, from the runs it was built from */
function charX(line, k) {
  for (const r of line.runs) {
    if (k <= r.off + r.s.length) {
      const j = Math.max(0, k - r.off); if (!r.s.length) return r.x;
      const full = textWidth(r.s) || 1; return r.x + r.w * (textWidth(r.s.slice(0, j)) / full);
    }
  }
  const last = line.runs.at(-1); return last ? last.x + last.w : line.x + line.w;
}
function spanRect(line, a, b) { const x0 = charX(line, a), x1 = charX(line, b); return { p: line.p, x: x0, y: line.y, w: Math.max(4, x1 - x0), h: line.h }; }

/* group positioned runs into lines, and split each line into segments where there's a wide gap (role on the left, dates on the right) */
function buildLines(items, p) {
  items.sort((a, b) => a.base - b.base || a.x - b.x);
  const rows = [];
  for (const it of items) {
    const row = rows.find(r => Math.abs(r.base - it.base) < Math.max(2, it.h * .4) && !(it.x < r.maxX - it.h * .2 && Math.abs(r.base - it.base) > 1.2));
    if (row) { row.items.push(it); row.maxX = Math.max(row.maxX, it.x + it.w); } else rows.push({ base: it.base, items: [it], maxX: it.x + it.w });
  }
  rows.sort((a, b) => a.base - b.base);
  const lines = [];
  for (const r of rows) {
    r.items.sort((a, b) => a.x - b.x);
    const segs = []; let seg = null;
    for (const it of r.items) {
      const gap = seg ? it.x - (seg.x + seg.w) : 0;
      if (!seg || gap > Math.max(it.h * 1.8, 16)) { seg = { items: [], x: it.x, w: 0 }; segs.push(seg); }
      seg.items.push(it); seg.w = it.x + it.w - seg.x;
    }
    let text = '', runs = [];
    const segOut = segs.map((s, si) => {
      if (si) text += '   ';
      const start = text.length;
      s.items.forEach((it, ii) => {
        const prev = s.items[ii - 1];
        if (prev && it.x - (prev.x + prev.w) > it.h * .12 && !/\s$/.test(text) && !/^\s/.test(it.s)) text += ' ';
        runs.push({ s: it.s, x: it.x, w: it.w, off: text.length }); text += it.s;
      });
      return { text: text.slice(start).trim(), x: s.x, w: s.w, a: start, b: text.length };
    });
    const sizes = r.items.map(i => i.h), size = Math.max(...sizes);
    const top = Math.min(...r.items.map(i => i.top)), bottom = Math.max(...r.items.map(i => i.top + i.h));
    let bullet = false, bx = segs[0].x;
    const first = r.items[0];
    if (BULLET.test(first.s.trim()) && r.items.length > 1) { bullet = true; bx = r.items[1].x; }
    else if (BULLET_START.test(text)) { bullet = true; bx = null; }
    const line = { p, text, segs: segOut, runs, x: segs[0].x, y: top, w: segs.at(-1).x + segs.at(-1).w - segs[0].x, h: bottom - top, size, base: r.base,
      bold: r.items.filter(i => i.bold).reduce((a, i) => a + i.s.length, 0) > text.replace(/\s/g, '').length * .6, bullet, bx };
    // glyph and text came as one run: the text starts after the glyph and its space
    if (bx == null) line.bx = charX(line, text.match(BULLET_START)[0].length);
    lines.push(line);
  }
  return lines;
}

async function readPDF(buf) {
  const lib = await loadPDFjs();
  const pdf = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
  const pages = [], lines = [];
  for (let n = 1; n <= Math.min(pdf.numPages, 4); n++) {
    const page = await pdf.getPage(n), vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    let fonts = {};
    try { await page.getOperatorList(); for (const id of new Set(tc.items.map(i => i.fontName))) { try { const f = page.commonObjs.get(id); fonts[id] = (f && (f.name || '')) + (f && f.bold ? ' Bold' : ''); } catch {} } } catch {}
    const items = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim() && it.str.length < 2) continue;
      const tx = lib.Util.transform(vp.transform, it.transform);
      const fh = Math.hypot(tx[2], tx[3]); if (fh < 2) continue;
      const st = tc.styles[it.fontName] || {}, asc = st.ascent && st.ascent > .5 ? st.ascent : .8, desc = st.descent ? Math.abs(st.descent) : .2;
      const fam = (fonts[it.fontName] || '') + ' ' + (st.fontFamily || '');
      items.push({ s: it.str, x: tx[4], base: tx[5], top: tx[5] - fh * asc, h: fh * Math.min(1.25, asc + desc), w: it.width * vp.scale, bold: /bold|black|heavy|semibold|demi/i.test(fam) });
    }
    pages.push({ w: vp.width, h: vp.height, page });
    lines.push(...buildLines(items, n - 1));
  }
  return { kind: 'pdf', pages, lines, numPages: pdf.numPages, pdf };
}

/* Word: draw the document as a page, then measure every word */
async function readDOCX(buf, host) {
  await loadFirst(DOCX_LIB);
  const res = await window.mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: ['b => strong'] });
  const W = 794, page = document.createElement('div');
  page.className = 'dpage'; page.style.cssText = `position:absolute;left:-9999px;top:0;width:${W}px`;
  page.innerHTML = res.value; host.append(page);
  const base = page.getBoundingClientRect(), lines = [];
  const blocks = $$('p,li,h1,h2,h3,h4,h5,h6,td', page).filter(b => !b.querySelector('p,li,td'));
  for (const b of blocks) {
    const words = [], walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    let node; while ((node = walker.nextNode())) {
      const re = /\S+/g; let m;
      while ((m = re.exec(node.data))) {
        const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
        const rc = r.getBoundingClientRect(); if (!rc.width) continue;
        const el = node.parentElement, cs = getComputedStyle(el);
        words.push({ s: m[0], x: rc.left - base.left, top: rc.top - base.top, h: rc.height, w: rc.width, base: rc.bottom - base.top, bold: +cs.fontWeight >= 600, size: parseFloat(cs.fontSize) * .75 });
      }
    }
    const rows = [];
    for (const w of words) { const row = rows.find(r => Math.abs(r.top - w.top) < w.h * .5); if (row) row.items.push(w); else rows.push({ top: w.top, items: [w] }); }
    rows.forEach((r, ri) => {
      let text = ''; const runs = [];
      r.items.forEach((w, i) => { if (i) text += ' '; runs.push({ s: w.s, x: w.x, w: w.w, off: text.length }); text += w.s; });
      const x = r.items[0].x, last = r.items.at(-1);
      lines.push({ p: 0, text, segs: [{ text, x, w: last.x + last.w - x, a: 0, b: text.length }], runs, x, y: Math.min(...r.items.map(i => i.top)), w: last.x + last.w - x,
        h: Math.max(...r.items.map(i => i.h)), size: Math.max(...r.items.map(i => i.size)), base: r.items[0].base,
        bold: r.items.filter(i => i.bold).length > r.items.length * .6 || /^H\d$/.test(b.tagName), bullet: b.tagName === 'LI' && ri === 0, cont: b.tagName === 'LI' && ri > 0, bx: x });
    });
  }
  const h = Math.max(page.scrollHeight, 1123);
  page.remove(); page.style.cssText = `width:${W}px`;
  return { kind: 'docx', pages: [{ w: W, h, el: page }], lines, numPages: Math.max(1, Math.round(page.scrollHeight / 1123 + .35)), estPages: page.scrollHeight / 1123 };
}

async function readCV(file, host) {
  const buf = file.data || await file.arrayBuffer();
  const name = file.name || 'CV.pdf';
  const isPDF = /\.pdf$/i.test(name) || file.type === 'application/pdf';
  const isDOCX = /\.docx$/i.test(name);
  if (!isPDF && !isDOCX) throw new Error(/\.doc$/i.test(name) ? 'That’s an old Word file (.doc). Save it as .docx or PDF and try again.' : 'Upload a PDF or a Word file (.docx).');
  const doc = isPDF ? await readPDF(buf) : await readDOCX(buf, host);
  doc.name = name;
  doc.lines = doc.lines.filter(l => l.text.trim());
  doc.lines.forEach((l, i) => { l.i = i; });
  if (doc.lines.length < 8) throw new Error('We couldn’t find much text in that file. If it’s a scan or a picture, export your CV from Word or Google Docs as a PDF instead.');
  return doc;
}

/* ---------------- reviewing a CV ----------------
   Finds the sections, the roles and their bullets, then checks each bullet the way a banker screening CVs would:
   does it open with a real verb, carry a number, say what the deal or model was, and fit on two lines?
   Every problem is tied to the exact line on the page, so it can be circled, with a rewrite to start from. */

const HEAD = [
  ['edu', /^(education|academic (background|qualifications?)|qualifications?)$/i],
  ['exp', /^((work|professional|relevant|finance|financial services|internship|employment|industry)\s+)*(experience|experiences|employment|internships?|work history)$/i],
  ['lead', /^(leadership|leadership (and|&) (activities|involvement|experience)|activities|extra-?curricular( activities)?|co-?curricular( activities)?|ccas?|campus involvement|community (service|involvement)|volunteer(ing| work)?|leadership experience)$/i],
  ['proj', /^(projects?|case competitions?|competitions?|research( experience)?)$/i],
  ['skills', /^(skills|technical skills|skills (and|&) (interests|languages|certifications|additional information)|additional( information)?|other( information)?|certifications?|languages?|skills, (interests|languages).*)$/i],
  ['awards', /^(awards?|honou?rs?( and awards)?|achievements?|awards (and|&) (honou?rs|achievements)|scholarships?)$/i],
  ['int', /^(interests|hobbies|personal interests|interests (and|&) hobbies)$/i],
  ['summ', /^(summary|profile|personal (statement|profile)|objective|career objective|about me|professional summary)$/i]
];
const BODY_SECS = new Set(['exp', 'lead', 'proj']);
const WEAK = /^(was responsible for|(?:was|were) involved in|was part of|responsible for|assisted (in|with|on)?|assisting( in| with)?|helped( to| with| in)?|helping( to)?|worked on|working on|involved in|participated in|took part in|tasked with|duties included|in charge of|supported|supporting|exposure to|gained exposure( to| in)?|gained experience( in)?|learned|learnt|handled|did)\b/i;
const METRIC = /\d|%|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|fifty|dozens?|hundreds?|thousands?|millions?|billions?)\b|S\$|US\$|\$|€|£|¥|\bRM\b|\bbn\b|\bmn\b/i;
const FIN = /\bdcf\b|\blbo\b|\bcomps?\b|comparable|precedent|valuation|\bmodel|three[- ]statement|3[- ]statement|merger|accretion|due diligence|\bdd\b|\bcim\b|teaser|pitch ?book|pitch deck|information memorandum|\bim\b|buyer|investor|data ?room|term sheet|\bipo\b|\bbonds?\b|financing|\bdeals?\b|transaction|m&a|fund ?rais|capital rais|earnings|portfolio|returns?\b|irr\b|ebitda|multiples?|equity research|credit (analysis|memo)|sell-side|buy-side|mandate|placement|rights issue|listing/i;
const FLUFF = [[/\bvarious\b/i, 'Name them'], [/\bseveral\b/i, 'Give the number'], [/\bnumerous\b/i, 'Give the number'], [/\ba lot of\b|\blots of\b/i, 'Give the number'], [/\bmany\b/i, 'Give the number'],
  [/\betc\.?/i, 'Finish the list or cut it'], [/\bthings\b|\bstuff\b/i, 'Say what they were'], [/\bsuccessfully\b/i, 'Cut it'], [/\butili[sz](e|ed|ing)\b/i, 'Say “used”'],
  [/\bleverag(ed|ing)\b|(^|\bto\s+)leverage\b/i, 'Say “used”'], [/\b(hard-?working|passionate|team player|detail[- ]oriented|go-getter|self[- ]motivated|results[- ]driven|dynamic|fast-paced|synerg(y|ies))\b/i, 'Show it with a result']];
const PRESENT = new Set(['build', 'builds', 'analyse', 'analyses', 'analyze', 'analyzes', 'manage', 'manages', 'lead', 'leads', 'conduct', 'conducts', 'prepare', 'prepares', 'assist', 'assists', 'support', 'supports', 'develop', 'develops', 'create', 'creates', 'perform', 'performs', 'research', 'researches', 'draft', 'drafts', 'execute', 'executes', 'coordinate', 'coordinates', 'model', 'models', 'screen', 'screens', 'organise', 'organises', 'organize', 'organizes', 'run', 'runs', 'write', 'writes', 'review', 'reviews', 'monitor', 'monitors', 'track', 'tracks', 'compile', 'compiles', 'present', 'presents', 'work', 'works', 'help', 'helps', 'handle', 'handles', 'oversee', 'oversees', 'design', 'designs', 'evaluate', 'evaluates']);
const IRREG = { build: 'built', run: 'ran', write: 'wrote', make: 'made', lead: 'led', draw: 'drew', take: 'took', hold: 'held', meet: 'met', set: 'set', put: 'put', find: 'found', bring: 'brought', buy: 'bought', sell: 'sold', teach: 'taught', think: 'thought', speak: 'spoke', grow: 'grew', win: 'won', begin: 'began', get: 'got', oversee: 'oversaw', undertake: 'undertook', do: 'did', spend: 'spent', send: 'sent', give: 'gave', keep: 'kept' };
const E_STEMS = new Set(['prepar', 'creat', 'analys', 'analyz', 'organis', 'organiz', 'manag', 'compil', 'coordinat', 'updat', 'valu', 'sourc', 'comput', 'execut', 'structur', 'produc', 'synthesis', 'summaris', 'evaluat', 'facilitat', 'generat', 'negotiat', 'estimat', 'calculat', 'automat', 'compar', 'writ', 'liais', 'reconcil', 'consolidat', 'stress-test', 'initiat', 'translat', 'investigat', 'formulat', 'us', 'shar', 'driv', 'improv', 'secur', 'clos', 'determin', 'examin', 'outlin', 'scop', 'cur', 'rais', 'issu', 'pric', 'trad', 'mak', 'tak', 'achiev', 'serv', 'resolv', 'involv']);
function baseOf(w) {
  w = w.toLowerCase();
  if (/ing$/.test(w)) { const st = w.slice(0, -3); if (/(.)\1$/.test(st) && !/ll$|ss$/.test(st)) return st.slice(0, -1); if (E_STEMS.has(st)) return st + 'e'; return st; }
  return w;
}
function pastOf(base) {
  const b = base.toLowerCase();
  if (IRREG[b]) return IRREG[b];
  if (/e$/.test(b)) return b + 'd';
  if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied';
  if (/(model|travel|label|cancel|signal|fuel|channel|level|total)$/.test(b)) return b + 'led';
  if (/^(plan|ship|stop|scrap|map|tag|chat|pin|top|rob)$/.test(b)) return b + b.slice(-1) + 'ed';
  return b + 'ed';
}
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function pickVerb(t) {
  if (/model|dcf|lbo|valuation|forecast|projection/i.test(t)) return 'Built';
  if (/screen|sourc|identif|long ?list|short ?list/i.test(t)) return 'Screened';
  if (/diligence|\bdd\b/i.test(t)) return 'Ran';
  if (/deck|pitch|memo|report|presentation|slides|note|teaser|\bcim\b|\bim\b/i.test(t)) return 'Drafted';
  if (/research|analys|market|industry|sector|compan|data/i.test(t)) return 'Analysed';
  if (/client|investor|stakeholder|customer/i.test(t)) return 'Managed';
  if (/event|club|committee|workshop|members|volunteers/i.test(t)) return 'Ran';
  return 'Delivered';
}
function metricHint(t, fin) {
  if (/\[__\]/.test(t)) return '';
  if (fin) {
    if (/tracker|pipeline|database/i.test(t)) return ', covering [__] live deals';
    if (/model|dcf|lbo|valuation|deal|transaction|m&a|merger|acquisition/i.test(t)) return /\bfor (a|an|the)\b/i.test(t) ? ', for its [S$__m] [sale]' : ' for a [S$__m] [sell-side M&A] deal';
    if (/sample|vouch|testing|controls|working papers|reconcil|statements/i.test(t)) return ', covering [__] accounts or samples';
    if (/screen|research|compan|market|industry|sector|targets?|buyers?/i.test(t)) return ' across [__] companies';
    if (/deck|pitch|presentation|slides|memo|report|note|teaser/i.test(t)) return /\bfor \[/.test(t) ? '' : ' for [a __ company’s S$__m sale]';
    if (/investor|fund ?rais|capital/i.test(t)) return ' to [__] investors, raising [S$__m]';
    if (/client|customer/i.test(t)) return ' for [__] clients';
    return ', [with a number: S$__m / __ companies / __ deals]';
  }
  if (/social media|content|posts?|instagram|tiktok|followers|campaign/i.test(t)) return ', growing followers by [__%]';
  if (/event|club|workshop|members|attendees|participants|volunteers|sessions/i.test(t)) return ' for [__] people';
  if (/survey/i.test(t)) return ' of [__] users';
  if (/deck|pitch ?books?|presentation|slides/i.test(t)) return ', [__ decks for __ clients]';
  if (/customers|clients|guests|enquir/i.test(t)) return ', [about __ a day]';
  if (/report|research|analys|recommendation|proposal|strategy/i.test(t)) return ', [used to decide __]';
  return ', [with a result: __% faster / __ people / S$__]';
}
const DATE_RX = /\b(?<mon>jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s*'?(?<my>\d{4}|\d{2})\b|\b(?<mm>0?[1-9]|1[0-2])\s*[\/.]\s*(?<mmy>20\d{2})\b|\b(?<yy>20\d{2}|19\d{2})\b|\bpresent\b|\bcurrent\b|\bongoing\b|\bnow\b/gi;
const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
function parseDates(text) {
  const out = []; let m; DATE_RX.lastIndex = 0;
  while ((m = DATE_RX.exec(text))) {
    const g = m.groups, at = { idx: m.index, len: m[0].length };
    if (g.mon) { let y = +g.my; if (y < 100) y += 2000; out.push({ y, m: MON[g.mon.slice(0, 3).toLowerCase()], style: g.mon.length > 4 && !/^sept$/i.test(g.mon) ? 'Month YYYY' : 'Mon YYYY', ...at }); }
    else if (g.mm) out.push({ y: +g.mmy, m: +g.mm - 1, style: 'MM/YYYY', ...at });
    else if (g.yy) out.push({ y: +g.yy, m: 5, style: 'YYYY', ...at });
    else out.push({ y: 9999, m: 11, present: true, style: 'present', ...at });
  }
  return out;
}
const SCHOOLS = [['NUS', /National University of Singapore|\bNUS\b/i], ['NTU', /Nanyang Technological|\bNTU\b/i], ['SMU', /Singapore Management University|\bSMU\b/i], ['SUTD', /Singapore University of Technology|\bSUTD\b/i], ['SUSS', /Singapore University of Social|\bSUSS\b/i], ['SIT', /Singapore Institute of Technology/i], ['LSE', /London School of Economics|\bLSE\b/i], ['Imperial', /Imperial College/i], ['Oxford', /University of Oxford/i], ['Cambridge', /University of Cambridge/i], ['Warwick', /University of Warwick/i], ['UCL', /University College London|\bUCL\b/i], ['Melbourne', /University of Melbourne/i], ['HKU', /University of Hong Kong|\bHKU\b/i]];

function sectionOf(line, bodySize) {
  const t = line.text.replace(/[:|]+$/, '').replace(/\s{2,}.*/, '').trim();
  if (t.length > 46 || /[.,;]$/.test(t)) return null;
  const caps = t === t.toUpperCase() && /[A-Z]{3}/.test(t);
  for (const [k, rx] of HEAD) if (rx.test(t.replace(/\s+/g, ' ')) && (caps || line.bold || line.size > bodySize * 1.08 || t.split(' ').length <= 4)) return k;
  return null;
}
const median = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] || 10; };
const words = t => t.trim().split(/\s+/).filter(Boolean);

function structure(doc) {
  const L = doc.lines, bodySize = median(L.map(l => l.size));
  doc.bodySize = bodySize;
  let sec = 'top', secLine = null; const sections = [{ k: 'top', line: null, lines: [] }];
  for (const l of L) {
    const k = l.bullet ? null : sectionOf(l, bodySize);
    if (k) { sec = k; secLine = l; sections.push({ k, line: l, lines: [] }); l.heading = k; continue; }
    l.sec = sec; sections.at(-1).lines.push(l);
  }
  doc.sections = sections;
  // entries and bullets inside experience-like sections
  doc.entries = []; doc.bullets = [];
  for (const s of sections) {
    const hasGlyph = s.lines.some(l => l.bullet);
    let entry = null, bul = null;
    for (const l of s.lines) {
      const dates = parseDates(l.text);
      const isCont = bul && !l.bullet && (l.cont || (hasGlyph && l.p === bul.lines.at(-1).p && Math.abs(l.x - bul.lines[0].bx) < Math.max(6, l.h * .6) && l.y - bul.lines.at(-1).y < bul.lines.at(-1).h * 1.9) || (!hasGlyph && /^[a-z(]/.test(l.text.trim()) && !/[.]$/.test(bul.lines.at(-1).text.trim())));
      if (isCont) { bul.lines.push(l); bul.text += ' ' + l.text.trim(); continue; }
      const sentence = !hasGlyph && BODY_SECS.has(s.k) && words(l.text).length >= 7 && !l.bold && !dates.length;
      if (l.bullet || sentence) {
        bul = { lines: [l], text: l.text.replace(BULLET_START, '').replace(/^\S\s/, m => BULLET.test(m.trim()) ? '' : m).trim(), sec: s.k, entry };
        if (BULLET.test(bul.text[0]) ) bul.text = bul.text.slice(1).trim();
        doc.bullets.push(bul); if (entry) entry.bullets.push(bul);
        continue;
      }
      bul = null;
      if (s.k === 'top') continue;
      // a header line: firm, role or dates. Two header lines in a row belong to the same entry.
      if (entry && !entry.bullets.length && entry.lines.length < 3 && l.y - entry.lines.at(-1).y < entry.lines.at(-1).h * 2.2) { entry.lines.push(l); entry.dates.push(...dates); entry.text += ' | ' + l.text; }
      else { entry = { sec: s.k, lines: [l], dates: [...dates], bullets: [], text: l.text }; doc.entries.push(entry); }
    }
  }
  for (const e of doc.entries) {
    const ds = e.dates.filter(d => d.y > 1990);
    e.start = ds[0]; e.end = ds.length > 1 ? ds.at(-1) : ds[0];
    e.present = ds.some(d => d.present);
    e.past = !e.present && e.end && (e.end.y < TODAY.getFullYear() || e.end.y === TODAY.getFullYear() && e.end.m < TODAY.getMonth());
    const segs = e.lines.flatMap(l => l.segs.map(s => s.text)).filter(t => !parseDates(t).length || t.replace(DATE_RX, '').replace(/[\s\-–—,|to]+/gi, '').length > 3);
    e.org = (segs[0] || '').replace(DATE_RX, '').replace(/[\s\-–—,|]+$/, '').trim();
    e.role = (segs[1] || '').replace(DATE_RX, '').replace(/[\s\-–—,|]+$/, '').trim();
  }
  return doc;
}

/* who is this: contact details, school, graduation */
function profileOf(doc) {
  const all = doc.lines.map(l => l.text).join('\n');
  const top = doc.lines.filter(l => l.p === 0).slice(0, 8);
  const nameLine = [...top].sort((a, b) => b.size - a.size)[0];
  const email = (all.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/) || [])[0] || '';
  const phone = (all.match(/(\+65[\s-]?)?\b[689]\d{3}[\s-]?\d{4}\b|\+\d{1,3}[\s-]?\d[\d\s-]{6,12}\d/) || [])[0] || '';
  const linkedin = (all.match(/linkedin\.com\/in\/[\w-]+/i) || [])[0] || '';
  const school = (SCHOOLS.find(([, rx]) => rx.test(all)) || [])[0] || '';
  const edu = doc.sections.find(s => s.k === 'edu');
  const eduText = edu ? edu.lines.map(l => l.text).join(' ') : '';
  const years = parseDates(eduText).filter(d => d.y > 2015 && d.y < 2035 && !d.present).map(d => d.y);
  const grad = years.length ? Math.max(...years) : null;
  const degree = (eduText.match(/Bachelor of [A-Z][\w&\s]+?(?=\s{2}|,|\(|\||\d|$)|\bB\.?(Sc|A|Acc|BA|Eng|Comp)\b[\w\s()&]*?(?=\s{2}|,|\||\d|$)|\bBBA\b|\bBAcc\b|\bMSc\b[\w\s]*/) || [])[0] || '';
  const gpa = /\b(GPA|CAP|CGPA)\b|\d\.\d{1,2}\s*\/\s*[45](\.0{1,2})?|first class|second (class )?(upper|lower)|(highest )?distinction|summa|magna|dean'?s list/i.test(eduText);
  const name = nameLine && nameLine.text.length < 40 && !/@|\d/.test(nameLine.text) ? nameLine.text.replace(/\s{2,}.*/, '').trim() : '';
  const yr = TODAY.getMonth() >= 6 ? TODAY.getFullYear() + 1 : TODAY.getFullYear(); // the year of the next graduation round
  let stage = '';
  if (grad) stage = grad < yr ? 'grad' : grad === yr ? 'final' : grad === yr + 1 ? 'pen' : 'early';
  return { name, first: name.split(/\s+/)[0] || '', email, phone, linkedin, school, grad, degree: degree.trim(), gpa, stage, nameLine };
}

/* ---- what each problem is called, the note in the margin, and why a screener cares ---- */
const SKILL_CLAIM = /\b(developed|improved|honed|enhanced|strengthened|gained|built|sharpened|demonstrated)\s+(my\s+|strong\s+|good\s+|excellent\s+)*(communication|teamwork|team-?work|leadership|interpersonal|analytical|problem[- ]solving|presentation|time[- ]management|organi[sz]ational|soft|people|critical[- ]thinking)\s+(and\s+\w+\s+)?skills?\b/i;
const RESULT = /\b(to (help|support|inform|decide|pick|select|choose|win|cut|reduce|raise|grow|improve|identify|price|value|close|secure|guide|shape|speed up|set)|so that|which (was|were) used|resulting|leading to|led to|helping (the|a|an)\b|saving|saved|cutting|reducing|reduced|raising|raised|increasing|increased|growing|grew|winning|won|placed|achiev\w*|improv\w*|used (by|in|to|for)|adopted|presented (to|at)|approved|closed|secured|shortlist\w*|selected|chosen|enabl\w*|allowing|so the|read by|attended by)\b/i;
const MONEY = /S\$|US\$|\$|€|£|\bbn\b|\d\s?m\b|million|billion/i;
const DEALISH = /\bdeal|transaction|m&a|merger|acquisition|valuation|\bdcf\b|\blbo\b|three[- ]statement|3[- ]statement|\bmodel|pitch ?book|teaser|\bcim\b|\bipo\b|mandate|sell-side|buy-side|fund ?rais|placement|listing/i;
const SECTOR = /logistic|f&b|food|beverage|restaurant|health|hospital|pharma|biotech|medtech|tech|software|saas|fintech|internet|e-?commerce|consumer|retail|fashion|luxury|real estate|property|reit|industrial|manufactur|chemical|energy|oil|gas|renewable|solar|power|utilit|infrastructure|telecom|media|tmt|education|edtech|insurance|insurtech|bank|financial institution|\bfig\b|shipping|maritime|aviation|airline|transport|automotive|\bev\b|semiconductor|hotel|hospitality|travel|gaming|agri|mining|construction|data cent|ai\b|crypto|blockchain|payments?|wealth|asset manag|education|childcare|beauty|cosmetic|sports|f&b|grocery|supermarket|telco|cyber/i;
const KNOWN_ACRO = new Set('DCF LBO M&A IPO ECM DCM CIM IM NDA ESG SGX ASEAN AUM IRR EBITDA EBIT EV KPI GPA CAP CGPA VBA SQL CFA FRM ACCA CPA CA NUS SMU NTU SUTD SUSS SIT LSE UCL HKU USD SGD MD VP AVP CEO CFO COO CTO CIO HR IT AI ML API UI UX P&L PE VC IB ER HF AM REIT FX OTC ETF B2B B2C SME F&B TMT FIG MAS GIC CPF PDF CRM ERP SAP FY YOY YoY QOQ ROE ROI ROA EPS NAV NPV WACC CAGR GDP US UK EU SG HK APAC SEA MNC CCA NS NSF IBD SPAC EY KPMG PWC BDO RSM DBS UOB OCBC HSBC ING SMBC MUFG CLSA CICC BNP UBS JPM GS MS BOFA CEO MBA BBA BSC BA BACC BBM BEng BSc MSc PhD CS EE IS NGO SPV JV MOU LOI SPA DD Q1 Q2 Q3 Q4 H1 H2 OKR PR SEO SEM KOL CSR ESG TAM SAM SOM CAC LTV ARR MRR GMV OKRs AGM EGM CPA SAT IELTS TOEFL GMAT IB A-LEVEL A-LEVELS IGCSE GCE SPM STPM MCQ OCR NLP LLM GPT BI ETL KYC AML CDD SOP SLA CV PPT MS'.split(' '));
function openerNote(w, t) {
  const W = cap(w);
  if (/^(assist|help|support)/i.test(w)) return [`Replace “${W}” with what you did`, 'whose work?', `“${W}” tells the reader someone else did the work and you were nearby. Say which part was yours: the comps, the industry pages, the buyer list, the first draft.`];
  if (/^(was |were )?(responsible|in charge|tasked|duties)/i.test(w)) return [`Open with an action instead of “${W}”`, 'weak verb', `“${W}” describes the job ad. Start with what you actually did, in the past tense: built, ran, checked, drafted.`];
  if (/^((was |were )?(involved|part of)|participated|took part)/i.test(w)) return [`Say what you did there`, 'doing what?', `“${W}” only says you were in the room. Say what you did and how it went: what you built, what you presented, where you placed.`];
  if (/^(gained|learn|exposure)/i.test(w)) return [`Swap what you learned for what you did`, 'did what?', `“${W}” is about what the role gave you; a screener wants what you gave the role. Turn it into an action: what you built, wrote or checked while learning it.`];
  return [`Use a sharper verb than “${W}”`, 'weak verb', `“${W}” is too loose to picture. Use the verb for the actual task: built, drafted, checked, ran, negotiated.`];
}
function countNote(t, fin, job) {
  if (/tracker|pipeline|database|crm|dashboard/i.test(t)) return ['Say what it covered', 'how many?', 'Say what it tracked and how much, e.g. “a tracker of 40 live deals used in the Monday pipeline meeting”. Without that it reads as admin.'];
  if (/social media|content|posts?|instagram|tiktok|linkedin|followers|campaign|marketing/i.test(t)) return ['Give the before and after', 'growth?', 'Give the before and after: followers, open rate, sign-ups. Without it this reads as posting, not marketing.'];
  if (/model|dcf|lbo|valuation|deal|transaction|m&a|merger|acquisition|mandate/i.test(t)) return ['Give the deal size', 'deal size?', 'Give the deal size, even roughly (“a S$40m sale”). A model with no deal attached reads like a classroom exercise; a size tells the screener it was real and how much was riding on it.'];
  if (/screen|long ?list|short ?list|\btargets?\b|\bbuyers?\b|\bcompanies\b|\bstocks\b|universe/i.test(t)) return ['Say how many companies', 'how many?', 'Say how many you looked at and how many made the cut (“screened 120, shortlisted 25”). The count shows the size of the job; the cut shows judgement.'];
  if (/deck|pitch ?books?|presentation|slides|memo|teaser|\bcim\b|report|note|newsletter/i.test(t)) return ['Say how many, and what for', 'for what?', 'Say how many and what they were for: the client’s sector, the deal type or the size. “Pitch books” alone could mean formatting slides; “3 pitch books for a S$60m F&B sale” is something an interviewer can ask you about.'];
  if (/sample|vouch|testing|controls|working papers|reconcil|statements|audit|tax/i.test(t)) return ['Give the scale', 'how big?', 'Give the scale: how many clients, accounts or samples, and what kind of company. Audit and tax work counts for more when the reader can see the size of the clients.'];
  if (/client|customer|investor|account/i.test(t)) return ['Say how many clients', 'how many?', 'Say how many clients or investors, and what they had in common (sector, size). It turns a duty into a responsibility someone trusted you with.'];
  if (/event|workshop|session|talk|seminar|members|attendees|participants|volunteers|camp|orientation/i.test(t)) return ['Say how many came', 'how many?', 'Say how many people came or took part, and how often it ran. Turnout is the plainest evidence that something you ran worked.'];
  if (/fund ?rais|raised|sponsor/i.test(t)) return ['Give the amount raised', 'how much?', 'Give the amount raised and from how many sponsors. Money raised is the clearest result a club role can show.'];
  if (/compet|challenge|hackathon|case/i.test(t)) return ['Give your placing', 'placed?', 'Say where you placed and out of how many teams. Without a placing, a competition only says you entered.'];
  return ['Add something you can count', job ? 'number?' : 'how much?', 'Add one thing you can count: how many, how much, how often, or what changed because of it. Screeners skim, and a number is what sticks.'];
}
function goodNote(t, job) {
  if (DEALISH.test(t) && MONEY.test(t)) return ['Names the deal and its size', 'A screener can picture this: the work, the deal and how big it was. Know the numbers behind it, because interviewers ask about bullets like this.'];
  if (RESULT.test(t)) return ['Shows what it led to', 'It says what you did and what came of it, with a number to back it up.'];
  if (/\b\d+\s+(people|members|students|attendees|participants|readers|users|volunteers)\b/i.test(t)) return ['Shows the reach', 'The number says how many people your work reached, which is the right measure for this kind of role.'];
  return ['Specific and countable', job ? 'A clear action with a number attached, so the reader can size the work at a glance.' : 'Specific and measurable, so the reader can size it at a glance.'];
}

/* ---- the checks ---- */
let MID = 0;
function mark(kind, cat, title, opts = {}) { return { id: ++MID, kind, cat, title, why: [], ...opts }; }
function bulletRects(b) { return b.lines.map(l => { const a = l === b.lines[0] ? Math.max(0, l.text.indexOf(b.text.slice(0, 6))) : 0; const end = l.segs[0].b; return spanRect(l, a < 0 ? 0 : a, end); }); }
function findSpan(b, rx) {
  for (const l of b.lines) { const m = l.text.match(rx); if (m) return spanRect(l, m.index, m.index + m[0].length); }
  return null;
}

/* the checks on one bullet. cx says what the whole CV decided about it (a finance job? a job at all?) and carries the
   counters that stop a check repeating down the page; the bullet checker passes a fresh cx and a bullet with no lines. */
function bulletIssues(b, cx) {
  const t = b.text, words_ = words(t), e = b.entry, iss = [], span = [];
  const m = t.match(WEAK), hasNum = METRIC.test(t), fin = cx.fin, job = cx.job;
  const add = (k, p, title, pen, why, cat = 'clarity', fix = false) => iss.push({ k, p, title, pen, why, cat, fix });
  const fs = rx => b.lines && b.lines.length ? findSpan(b, rx) : null;
  if (m) {
    const [title, pen, why] = openerNote(m[0].trim(), t);
    add('opener', 1, title, pen, why, 'impact', true);
    const r = fs(new RegExp('^\\W*' + m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')); if (r) span.push(r);
  }
  const sk = t.match(SKILL_CLAIM);
  if (sk) { add('claim', 2, 'Show the skill, don’t name it', 'show, don’t tell', `Many student CVs say it “${sk[0].trim().toLowerCase()}”, so screeners read past it. Cut the claim and let a result prove it: “Presented the valuation to the deal team” shows communication without saying the word.`, 'impact', job); const r = fs(SKILL_CLAIM); if (r) span.push(r); }
  if (e && e.past && PRESENT.has(b.first)) { const pt = cap(pastOf(b.first.replace(/s$/, '').replace(/ie$/, 'y'))); add('tense', 3, 'Past tense for a finished role', 'tense', `This role has ended, so write “${pt}”, not “${cap(b.first)}”. Present tense on an old role reads as copied from the job description, and mixed tenses make the page look unchecked.`, 'clarity', true); }
  if (!hasNum && (job || words_.length > 9)) { const [title, pen, why] = countNote(t, fin, job); add('num', fin ? 4 : 8, title, pen, why, 'impact', fin); }
  const fp = t.match(/\b(I|me|my|we|our)\b/); if (fp) { add('fp', 5, `Drop “${fp[0]}”`, `no “${fp[0]}”`, `CV bullets leave out “${fp[0]}”: the reader knows it’s you. Start with the verb. “We” also hides which part was yours, which is the thing they want to know.`); const r = fs(/\b(I|me|my|we|our)\b/); if (r) span.push(r); }
  for (const [rx, fix] of FLUFF) { const f = t.match(rx); if (f) { const w = f[0].trim(); add('vague', 6, `Replace “${w}”`, 'which?', `“${w}”: ${fix}. Vague words make a screener wonder what you are covering up; specific ones give them something to ask about.`); const r = fs(rx); if (r) span.push(r); break; } }
  const pv = t.match(/\b(was|were|been|being)\s+\w+(ed|en)\b/i);
  if (pv && !m && (pv.index < 24 || /\b(which|that)\s+(was|were)\s/i.test(t))) add('passive', 7, 'Make it active', 'who did it?', 'Passive voice (“was prepared”, “were analysed”) hides who did the work. Make yourself the subject: “Prepared…”, “Analysed…”.');
  if (hasNum && job && cx.results < 2 && words_.length >= 8 && !RESULT.test(t) && !(DEALISH.test(t) && MONEY.test(t)) && ++cx.results) add('result', 9, 'Say what it led to', 'so what?', `You’ve said what you did and how much, but not what came of it. Add who used it or what it changed, e.g. “…used by the MD to pick the final 3 buyers”. A result is what separates your bullet from the job description.`, 'impact');
  if (fin && cx.sectorAsks < 2 && DEALISH.test(t) && !/tracker|pipeline|database/i.test(t) && !SECTOR.test(t) && !SECTOR.test(e ? e.text : '')) { cx.sectorAsks++; add('sector', 10, 'Name the sector', 'what sector?', 'Say what kind of company it was: logistics, F&B, healthcare, a REIT. Interviewers pick a bullet and ask about it, and the sector gives them a question you can answer well. It also shows the deal was real, without naming the client.', 'finance'); }
  const acro = (t.match(/\b[A-Z][A-Z&]{1,5}s?\b/g) || []).find(a => !KNOWN_ACRO.has(a.replace(/s$/, '')) && !cx.acroSeen.has(a) && !cx.orgs.includes(a) && !LADDER.some(([, , rx]) => rx.test(a)) && !BUYSIDE.some(([, rx]) => rx.test(a)));
  if (acro) { cx.acroSeen.add(acro); add('acro', 11, `Spell out “${acro}”`, 'spell out', `Not every reader will know “${acro}”. A screener at a bank may not be from your school, club or firm. Write it out the first time, or use the plain name.`); const r = fs(new RegExp('\\b' + acro + '\\b')); if (r) span.push(r); }
  if (words_.length >= 20 && (/;/.test(t) || (t.match(/(?:,|\band)\s+(?:then\s+)?[a-z]+(?:ed|t)\b(?!\s+(?:by|to|for|in|with)\b)/g) || []).length >= 2)) add('split', 12, 'Two points in one bullet', 'split', 'This bullet does two jobs, so neither lands. Split it in two, or keep the stronger half. One bullet, one thing you did and what came of it.');
  const ni = words_.findIndex(w => METRIC.test(w));
  if (hasNum && ni > 15 && !iss.length) add('buried', 13, 'Move the number forward', 'lead with it', `The number arrives after word ${ni + 1}. Screeners skim the start of each bullet, so put the figure in the first half.`);
  if ((b.lines || []).length >= 3) add('long', 14, 'Cut it to two lines', 'too long', `${words_.length} words over ${plural((b.lines || []).length, 'line')}. Past two lines the eye skips to the next bullet. Cut the setup and keep the action and the result.`);
  else if (words_.length > 34) add('long', 14, 'Cut it down', 'too long', `${words_.length} words is a lot for one bullet. Cut the setup and keep the action and the result.`);
  else if (words_.length < 6) add('thin', 14, 'Say more', 'say more', 'Too short to show anything. Add what you did and what came of it.');
  if (b.nth === 3 && b.first.length > 3) add('again', 15, 'Vary the verb', `3rd “${b.first}”`, `This is the third bullet that starts with “${cap(b.first)}”. Repeated openers make the bullets blur together. Use the verb that fits each task.`);
  return { iss, span, m, hasNum, fin, job };
}
/* one bullet on its own, checked as it's typed (the bullet checker): read as a finished job, the way most CV bullets are */
function checkOne(text, { past = true, fin = false } = {}) {
  const t = String(text || '').replace(/\s+/g, ' ').trim().replace(/^[•▪●◦*–-]\s*/, '');
  const b = { text: t, sec: 'exp', lines: [], entry: { past, text: '' }, first: (t.match(/^[A-Za-z-]+/) || [''])[0].toLowerCase() };
  const r = bulletIssues(b, { fin, job: true, results: 0, sectorAsks: 0, acroSeen: new Set(), orgs: '' });
  r.iss.sort((x, y) => x.p - y.p);
  return { ...r, t, kind: !t ? 'none' : r.iss.some(i => i.fix) ? 'fix' : r.iss.length ? 'soft' : 'good', rewrite: t && r.iss.length ? rewrite(b, r.m, r.hasNum, fin) : '' };
}
function review(doc, aim = 'IB') {
  MID = 0; structure(doc); const P = profileOf(doc); doc.profile = P;
  const marks = [], body = doc.bullets.filter(b => BODY_SECS.has(b.sec));
  const firstWords = {};
  body.forEach(b => { const w = (b.text.match(/^[A-Za-z-]+/) || [''])[0].toLowerCase(); b.first = w; firstWords[w] = (firstWords[w] || 0) + 1; b.nth = firstWords[w]; });
  // finance jobs: held to a higher standard (a number, and the deal or model named). Not societies, case competitions or spring weeks.
  const finEntries = new Set();
  for (const e of doc.entries) {
    if (!BODY_SECS.has(e.sec) || !e.bullets.length || NOT_A_JOB.test(e.text)) continue;
    if (e.sec !== 'exp' && (!/\b(intern|internship|analyst|associate)\b/i.test(e.text) || /society|club|association|committee|council|student-run/i.test(e.org))) continue;
    if (LADDER.some(([, , rx]) => rx.test(e.text)) || BUYSIDE.some(([, rx]) => rx.test(e.text)) || /capital|partners|advis|invest|bank|securities|asset|fund|finance|equity|ventures|wealth/i.test(e.org) && !/school|university|college|institute|polytechnic|society|club/i.test(e.org)) finEntries.add(e);
  }
  const orgs = doc.entries.map(e => e.text).join(' '), cx = { results: 0, sectorAsks: 0, acroSeen: new Set(), orgs };
  for (const b of body) {
    const e = b.entry; cx.fin = !!(e && finEntries.has(e)); cx.job = b.sec === 'exp' && !(e && NOT_A_JOB.test(e.text));
    const { iss, span, m, hasNum, fin, job } = bulletIssues(b, cx), t = b.text;
    if (!iss.length) {
      if (hasNum && !m) { const [gt, gw] = goodNote(t, job); marks.push(mark('good', 'impact', gt, { b, rects: bulletRects(b), quote: t, why: [gw] })); }
      continue;
    }
    iss.sort((x, y) => x.p - y.p);
    const top = iss[0], kind = iss.some(i => i.fix) ? 'fix' : 'soft';
    marks.push(mark(kind, top.cat, top.title, { b, fin, rects: bulletRects(b), span, quote: t, why: iss.map(i => i.why), labels: iss.map(i => i.title), keys: iss.map(i => i.k), pen: top.pen, rewrite: rewrite(b, m, hasNum, fin) }));
  }
  // a finance job where no bullet says what the work was
  for (const e of finEntries) {
    if (e.bullets.some(b => FIN.test(b.text)) || /audit|assurance|\btax\b|compliance|operations|risk|technology/i.test(e.text)) continue;
    const b = e.bullets[0], ex = marks.find(x => x.b === b), title = 'Say what the finance work was';
    const msg = `None of your bullets at ${e.org || 'this firm'} mention a deal, a model or a valuation, so a screener can’t tell what you did there. Name the transaction or analysis you worked on; you don’t need the client’s name.`;
    if (ex && ex.kind !== 'good') { ex.why.push(msg); (ex.labels ||= []).push(title); (ex.keys ||= []).push('finwork'); ex.kind = 'fix'; }
    else { if (ex) marks.splice(marks.indexOf(ex), 1); marks.push(mark('fix', 'finance', title, { b, rects: bulletRects(b), quote: b.text, why: [msg], labels: [title], keys: ['finwork'], pen: 'what deal?', rewrite: rewrite(b, null, METRIC.test(b.text), true) })); }
  }
  // audit or tax work on a CV aimed at banking, PE or research: say what a deal team would care about
  const au = ['IB', 'PE', 'ER'].includes(aim) && doc.entries.find(e => e.sec === 'exp' && e.bullets.length && /audit|assurance|\btax\b/i.test(e.text) && !e.bullets.some(b => DEALISH.test(b.text)));
  if (au) {
    const l = au.lines[0], sg = l.segs[0];
    marks.push(mark('soft', 'finance', 'Point the audit work at deals', { rects: [spanRect(l, sg.a, sg.b)], note: 'link it to deals', keys: ['audit'], why: [`You’re aiming for ${PATHS[aim] ? PATHS[aim].name : 'banking'}, and this role reads as audit only. Say what a deal team would care about: the clients’ sector and size, and any work on revenue, working capital or a valuation. Leave out procedure names like vouching; they mean little to a deal team and they use up the line.`] }));
  }
  docChecks(doc, P, marks, aim);
  return { marks: marks.sort((a, b) => order(a) - order(b)), profile: P, score: scoreOf(doc, P, marks) };
}
const order = m => { const r = m.rects && m.rects[0]; return r ? r.p * 1e5 + r.y + r.x / 1e3 : -1; };   // top to bottom, so the numbers run down the page

/* what verb a task takes: "helped the team with market research" -> "Conducted market research for the team" */
function taskVerb(t) {
  const h = t.split(/\s+(?:for|on|at|of|in|to|with|across|from|by|using)\s+/i)[0];
  if (/model|dcf|lbo|forecast|projection|tracker|dashboard|database|spreadsheet/i.test(h)) return 'Built';
  if (/deck|pitch ?book|presentation|slides|memo|report|note|teaser|\bcim\b|paper|proposal|materials|newsletter|content|posts?/i.test(h)) return 'Prepared';
  if (/research|analys[ie]s|diligence|survey|interview|observation|stock ?take|audit|review|check|testing/i.test(h)) return 'Conducted';
  if (/enquir|quer(y|ies)|request|complaint|order|booking|ticket|returns/i.test(h)) return 'Handled';
  if (/event|workshop|session|fair|campaign|launch/i.test(h)) return 'Ran';
  if (/account|budget|portfolio|relationship/i.test(h)) return 'Managed';
  return null;
}
const START_NOUN_ING = /^(financing|banking|pricing|marketing|accounting|trading|planning|listing|offering|funding|engineering)$/i;
const NOUN_ING = /^(financing|banking|pricing|marketing|accounting|trading|planning|listing|offering|funding|engineering|meeting|training|reporting|consulting|underwriting|restructuring|modelling|modeling|investing|housing|clothing|building)$/i;
function rewrite(b, weak, hasNum, fin) {
  let t = b.text.replace(/[.;]\s*$/, '').trim(), verb = '', hint = !hasNum && BODY_SECS.has(b.sec);
  t = t.replace(/\s*(,\s*)?and (learned|learnt|gained exposure to|gained|developed|picked up) (about |an understanding of |knowledge of )?[^,.;]*/i, '').replace(/,?\s*(and|or) other things|,?\s*and so on|,?\s*etc\.?/gi, '');
  if (weak) {
    const w = weak[0].trim();
    let rest = t.slice(w.length).trim().replace(/^(to|with|in|on)\s+/i, '');
    const g = rest.match(/^([A-Za-z]+ing)\b\s*/);
    const xw = /^(helped|helping|assisted|assisting|supported|supporting)\b/i.test(w) && !g && rest.match(/^((?:the |a |an |my |our )?[\w&'’-]+(?:\s[\w&'’-]+){0,3}?)\s+(?:with|in|on)\s+(.+)$/i);
    if (/^(participated in|took part in|involved in|was involved in|were involved in|was part of)$/i.test(w) && !g) {
      if (/pitch/i.test(rest)) { verb = 'Pitched'; rest = `[__] stocks at ${rest}, [including a buy on __ with __% upside]`; }
      else if (/competition|challenge|hackathon/i.test(rest)) { verb = 'Competed in'; rest = `${rest}, [placing __ of __ teams]`; }
      else if (/workshop|training|course|programme|program|bootcamp/i.test(rest)) { verb = 'Completed'; rest = `${rest}, [covering __]`; }
      else { verb = '[What you did]'; rest = 'in ' + rest; }
      hint = false;
    } else if (xw && taskVerb(xw[2])) {
      verb = taskVerb(xw[2]);
      rest = `${xw[2].replace(new RegExp('\\band ' + verb.toLowerCase() + '\\s+', 'i'), 'and ')} for ${xw[1].replace(/^(my|our)\s+/i, 'the ')}`;
    } else if (g && !START_NOUN_ING.test(g[1])) { verb = cap(pastOf(baseOf(g[1]))); rest = rest.slice(g[0].length); }
    else {
      const v = rest.match(/^(build|prepare|analyse|analyze|draft|create|develop|conduct|research|model|screen|run|write|review|compile|coordinate|organise|organize|manage|lead|execute|perform|update)\b\s*/i);
      if (v) { verb = cap(pastOf(v[1])); rest = rest.slice(v[0].length); } else verb = taskVerb(rest) || pickVerb(rest);
    }
    t = verb + ' ' + rest.replace(/^the\s+(preparation|creation|development|analysis) of\s+/i, '');
    // keep a list of actions in the same tense: "Managed X and creating Y" -> "Managed X and created Y"
    t = t.replace(/\b(and|while|then)\s+([a-z]+ing)\b/g, (x, c, gg) => NOUN_ING.test(gg) ? x : `${c} ${pastOf(baseOf(gg))}`);
  } else if (b.entry && b.entry.past && PRESENT.has(b.first)) {
    t = cap(pastOf(b.first.replace(/s$/, '').replace(/ie$/, 'y'))) + t.slice(b.first.length);
  }
  t = t.replace(/\b(I|we)\s+/g, '').replace(/\b(my|our)\s+/gi, '').replace(/\bsuccessfully\s+/i, '').replace(/\butili[sz](e|ed|ing)\b/i, (x, y) => y === 'ing' ? 'using' : y === 'e' ? 'use' : 'used').replace(/\bleverag(ed|ing)\b/i, (x, y) => y === 'ing' ? 'using' : 'used').replace(/(^|\bto\s+)leverage\b/i, '$1use');
  t = t.replace(/\bvarious\b/i, '[name them]').replace(/\b(several|numerous|many|a lot of|lots of)\b/i, '[__]');
  t = t.replace(/\s(which|that) (was|were) /i, ' ');
  if (fin) t = t.replace(/\b(pitch ?books?|decks?|presentations?)\s+for\s+(?:the\s+)?(?:clients?|team)\b/i, (x, d) => `[__] ${d} for [a __ company’s S$__m sale]`);
  if (hint) t += b.entry && /competition|challenge|hackathon/i.test(b.entry.text) && !/\[__\]/.test(t) ? ', [placing __ of __ teams]' : metricHint(t, fin);
  return cap(t.replace(/\s{2,}/g, ' ').replace(/\s+,/g, ',').trim());
}

function docChecks(doc, P, marks, aim) {
  const L = doc.lines, first = L[0], hdr = P.nameLine || first;
  const at = (l, a, b) => l ? [spanRect(l, a ?? 0, b ?? l.segs.at(-1).b)] : null;
  const pages = doc.kind === 'pdf' ? doc.numPages : doc.estPages > 1.08 ? 2 : 1;
  if (pages > 1) {
    const l2 = L.find(l => l.p === 1) || L.at(-1);
    const p2 = L.filter(l => l.p === 1);
    marks.push(mark('doc', 'format', 'Cut it to one page', { rects: at(l2), fill: p2.length ? { p: 1, y0: Math.min(...p2.map(l => l.y)) - 4, y1: Math.max(...p2.map(l => l.y + l.h)) + 4, top: true } : null, note: 'cut to one page', why: [`Your CV runs to ${doc.kind === 'pdf' ? plural(pages, 'page') : 'about ' + doc.estPages.toFixed(1) + ' pages'}. Student CVs for banks and funds in Singapore are one page. Cut the weakest bullets, not the font size.`] }));
  }
  const miss = [!P.email && 'an email address', !P.phone && 'a phone number', !P.linkedin && 'your LinkedIn'].filter(Boolean);
  if (miss.length) marks.push(mark(miss.length > 1 || !P.email ? 'doc' : 'doc', 'format', `Add ${miss.join(' and ').replace(/ and (?=.* and )/, ', ')}`, { rects: at(hdr), note: '+ ' + (miss.includes('your LinkedIn') && miss.length === 1 ? 'LinkedIn' : 'contact'), why: ['Put your phone number, email and LinkedIn on one line under your name.'] }));
  const firstSec = doc.sections.find(s => s.k !== 'top' && s.k !== 'summ');
  const edu = doc.sections.find(s => s.k === 'edu');
  if (firstSec && firstSec.k !== 'edu' && edu && P.stage && P.stage !== 'grad') marks.push(mark('doc', 'format', 'Put Education first', { rects: at(firstSec.line), why: ['While you’re a student, banks read Education first: school, degree, grades and graduation date.'] }));
  if (edu && !P.gpa) marks.push(mark('doc', 'format', 'Add your grades', { rects: at(edu.line), note: 'GPA?', why: ['Banks screen on grades. Add your GPA (e.g. 3.8 / 5.0), honours class or Dean’s List.'] }));
  if (edu && !P.grad) marks.push(mark('doc', 'format', 'Add your graduation date', { rects: at(edu.line), why: ['Firms hire by graduation year. Write “Expected May 2028” next to your degree.'] }));
  const summ = doc.sections.find(s => s.k === 'summ');
  if (summ) marks.push(mark('soft', 'clarity', 'Cut the summary', { rects: at(summ.line), why: ['A summary rarely tells a screener anything the rest of the CV doesn’t. Use the space for another bullet with a number.'] }));
  const small = doc.kind === 'pdf' ? median(doc.bullets.map(b => b.lines[0].size)) : 0;
  if (small && small < 8.6) marks.push(mark('doc', 'format', 'Text is too small', { rects: at(doc.bullets[0]?.lines[0]), why: [`Your bullets are set at about ${small.toFixed(1)}pt. Below 9pt is hard to read on a screen; cut words instead of shrinking them.`] }));
  // dates written two ways
  const styles = {}; doc.entries.forEach(e => e.dates.forEach(d => { if (d.style !== 'present' && d.style !== 'YYYY') (styles[d.style] = styles[d.style] || []).push({ e, d }); }));
  const ks = Object.keys(styles).filter(k => !(k === 'Mon YYYY' && styles['Month YYYY'] && false));
  if (ks.length > 1) {
    const minor = ks.sort((a, b) => styles[a].length - styles[b].length)[0], ex = styles[minor][0];
    const l = ex.e.lines.find(l => l.segs.some(s => parseDates(s.text).some(d => d.style === minor))) || ex.e.lines[0], sg = l.segs.find(s => parseDates(s.text).some(d => d.style === minor));
    // a date from the CV itself in each style, e.g. "Jun 2026" and "June 2026"
    const sample = st => { for (const { e } of styles[st]) for (const ln of e.lines) { const d = parseDates(ln.text).find(d => d.style === st); if (d) return ln.text.substr(d.idx, d.len).trim(); } return { 'Mon YYYY': 'Jun 2026', 'Month YYYY': 'June 2026', 'MM/YYYY': '06/2026' }[st]; };
    marks.push(mark('soft', 'format', 'Dates are written two ways', { rects: sg ? [spanRect(l, sg.a, sg.b)] : at(l), why: [`Most dates look like “${sample(ks.at(-1))}”, but some look like “${sample(minor)}”. Pick one.`] }));
  }
  // reverse-chronological order
  for (const s of doc.sections.filter(s => s.k === 'exp')) {
    const es = doc.entries.filter(e => e.sec === 'exp' && e.start && s.lines.includes(e.lines[0]));
    for (let i = 1; i < es.length; i++) { const a = es[i - 1].end || es[i - 1].start, b = es[i].end || es[i].start; if (a && b && (b.y * 12 + b.m) > (a.y * 12 + a.m) + 1) { marks.push(mark('soft', 'format', 'Put your latest role first', { rects: [spanRect(es[i].lines[0], es[i].lines[0].segs[0].a, es[i].lines[0].segs[0].b)], why: ['List experience newest first. This one is more recent than the role above it.'] })); break; } }
  }
  // full stops on some bullets and not others
  const withDot = doc.bullets.filter(b => /\.$/.test(b.text.trim())).length, without = doc.bullets.length - withDot;
  if (withDot >= 2 && without >= 2) { const odd = doc.bullets.find(b => /\.$/.test(b.text.trim()) === (withDot < without)); marks.push(mark('soft', 'format', 'Full stops on some bullets, not others', { rects: odd && [spanRect(odd.lines.at(-1), Math.max(0, odd.lines.at(-1).segs[0].b - 1), odd.lines.at(-1).segs[0].b)], why: [`${withDot} bullets end with a full stop and ${without} don’t. Pick one style.`] })); }
  // British and American spelling mixed
  const all = L.map(l => l.text).join(' ');
  const gb = all.match(/\b\w+(is(e|ed|ing|ation)s?)\b/gi)?.filter(w => !/^(rise|wise|raise|praise|promise|exercise|advise|advised|advising|premise|enterprise|surprise|otherwise|revise|revised|precise|concise|expertise|franchise|merchandise|supervise|supervised|televise|comprise|comprised|devise|despise|disguise|noise|poise|paradise|cruise|treatise|demise|chemise|apprise|arise|anise|vise)$/i.test(w)) || [];
  const us = all.match(/\b\w+(iz(e|ed|ing|ation)s?)\b/gi)?.filter(w => !/^(size|sized|sizing|prize|seize|seized)$/i.test(w)) || [];
  if (gb.length && us.length) { const w = (gb.length < us.length ? gb : us)[0]; const l = L.find(l => l.text.includes(w)); marks.push(mark('soft', 'clarity', 'British and American spelling mixed', { rects: l ? [spanRect(l, l.text.indexOf(w), l.text.indexOf(w) + w.length)] : null, why: [`“${w}” versus “${(gb.length < us.length ? us : gb)[0]}” elsewhere. Singapore firms mostly use British spelling: analyse, organise.`] })); }
  // skills line
  const skills = doc.sections.find(s => s.k === 'skills');
  const tools = /excel|powerpoint|bloomberg|capital ?iq|capiq|factset|pitchbook|refinitiv|python|vba|sql|tableau|financial model/i;
  if (!skills || !tools.test(skills.lines.map(l => l.text).join(' '))) marks.push(mark('doc', 'finance', skills ? 'Name your tools' : 'Add a skills line', { rects: skills ? at(skills.line) : at(L.at(-1)), note: skills ? null : '+ skills', why: ['Add one line: Excel (financial modelling), PowerPoint, and Bloomberg, Capital IQ or Python if you’ve used them. Then languages, with your level.'] }));
  // interests that could be anyone's
  const ints = L.filter(l => (l.sec === 'int' || l.sec === 'skills' && /^interests?\b/i.test(l.text.trim())));
  const generic = ints.find(l => /\b(reading|travell?ing|music|movies|films|sports|hiking|cooking|swimming|gym|football|basketball|badminton|running|photography|gaming)\b/i.test(l.text) && !/\d/.test(l.text));
  if (generic) { const w = generic.text.match(/\b(reading|travell?ing|music|movies|films|sports|hiking|cooking|swimming|gym|football|basketball|badminton|running|photography|gaming)\b/i); marks.push(mark('soft', 'clarity', 'Make your interests specific', { rects: [spanRect(generic, w.index, w.index + w[0].length)], why: [`“${cap(w[0])}” is too general. Be specific, e.g. “Ran the 2025 Standard Chartered Marathon in 4:10”.`] })); }
  // a page that ends halfway down
  if (pages === 1 && doc.kind === 'pdf') { const last = Math.max(...L.filter(l => l.p === 0).map(l => l.y + l.h)); if (last < doc.pages[0].h * .72) marks.push(mark('soft', 'format', 'Fill the page', { rects: at(L.filter(l => l.p === 0).at(-1)), fill: { p: 0, y0: last + 14, y1: doc.pages[0].h * .9 }, note: 'room for one more role', why: ['A third of the page is empty. Add a project, a case competition or a club role with a number in it.'] })); }
}

/* score: impact 40, clarity 25, finance 20, format 15 */
function scoreOf(doc, P, marks) {
  const body = doc.bullets.filter(b => BODY_SECS.has(b.sec)), n = Math.max(1, body.length);
  const weak = body.filter(b => WEAK.test(b.text)).length, nums = body.filter(b => b.sec === 'exp' ? METRIC.test(b.text) : true).length;
  const impact = Math.round(40 * Math.max(0, (nums / n) * .65 + (1 - weak / n) * .35));
  const clar = marks.filter(m => m.cat === 'clarity' || (m.keys || []).some(k => ['long', 'passive', 'fp', 'again', 'tense', 'vague', 'split', 'acro'].includes(k))).length;
  const clarity = Math.max(5, 25 - clar * 2.5);
  const finE = doc.entries.filter(e => BODY_SECS.has(e.sec) && (LADDER.some(([, , rx]) => rx.test(e.text)) || BUYSIDE.some(([, rx]) => rx.test(e.text))));
  const finWords = body.filter(b => FIN.test(b.text)).length;
  const finance = Math.min(20, finE.length * 6 + Math.min(8, finWords * 2) + (marks.some(m => /Name your tools|skills line/.test(m.title)) ? 0 : 4));
  const fmt = marks.filter(m => m.cat === 'format').length;
  const format = Math.max(3, 15 - fmt * 3);
  const nFix = marks.filter(m => m.kind === 'fix').length, red = nFix + marks.filter(m => m.kind === 'doc').length;   // red: bullet fixes and whole-CV marks
  const total = Math.max(18, Math.min(98, nFix >= 3 ? 79 : nFix === 2 ? 85 : 98, Math.round(impact + clarity + finance + format)));
  const verdict = total >= 82 ? (red ? ['Nearly There', `Fix the ${red} red ${red === 1 ? 'mark' : 'marks'} before you apply.`] : ['Ready to Send', 'Only small fixes left.'])
    : total >= 68 ? ['Nearly There', red ? 'Fix the red marks before you apply.' : 'Work through the amber marks before you apply.']
    : total >= 52 ? ['Needs Work', 'Rewrite the circled bullets before you apply.'] : ['Needs a Rewrite', `Start with the ${red ? 'red' : 'amber'} marks, top to bottom.`];
  return { total, verdict, parts: [['Impact', impact, 40], ['Clarity', Math.round(clarity), 25], ['Finance', finance, 20], ['Format', format, 15]] };
}

/* ---------------- where you stand in the market ----------------
   Reads the firms on a CV against the tier chart (Boutique & Entry -> Middle Market -> Bulge Bracket & Elite Boutique),
   works out the rung you've reached and the one to aim for next, then lists what's open at that rung in Offr's
   job tracker and the boutiques you can write to directly. */

const NOT_A_JOB = /case comp|competition|challenge|spring (week|insight|programme|program)|insight (day|week|series|programme|program)|discovery (day|programme|program)|virtual (internship|experience)|forage|job simulation|workshop|bootcamp|boot camp|masterclass|mentorship|mentee|shadowing|open day|webinar|hackathon|stock pitch|trading game/i;
const DEAL_ROLE = /investment bank|\bibd?\b|global banking|corporate finance|\bm&a\b|mergers|\becm\b|\bdcm\b|leveraged|capital markets|advisory|transaction|\bdeals?\b|valuation|due diligence|restructuring|coverage|origination|corporate banking|institutional banking|financial sponsors|parthenon|strategy (and|&) transactions|deal advisory/i;
const SUPPORT_ROLE = /audit|assurance|\btax\b|compliance|operations|\bops\b|middle office|back office|\bkyc\b|\baml\b|\brisk\b|technology|\bIT\b|software|engineer|data (analyst|engineer|science)|human resources|\bHR\b|marketing|communications|consumer banking|retail banking|customer|teller|branch|consulting/;
const MARKETS_ROLE = /sales|trading|markets|ficc|equities|equity research|research analyst|wealth|private bank|asset management|portfolio|treasury/i;
const FIN_FIRM = /capital|partners|advis|securities|investment|ventures|asset|fund|equity|finance|financial|family office|\bbank\b/i;
const OTHER_FIRM = /bank|partners|capital|securities/i;
/* a fund that isn't on our list: the firm's name or the role says investing, and the role isn't advisory */
const FUND_FIRM = /\bventures?\b|\bfunds?\b|asset management|investment management|capital management|family office|private equity|hedge fund|\binvestments\b/i;
const INVEST_ROLE = /investment (analyst|intern|associate|team)|investments? (intern|analyst)|private equity|venture capital|hedge fund|family office|portfolio (management|manager|analyst)|investment research|buy[- ]side/i, PEVC = /\b(PE|VC)\b/;
const ADVISORY = /investment bank|\bibd?\b|corporate finance|\bm&a\b|mergers|advisory|capital markets|\becm\b|\bdcm\b/i;

/* one entry on the CV -> what it counts for on the banking ladder */
function readEntry(e) {
  const head = e.lines.map(l => l.text).join('  '), all = head + ' ' + e.bullets.map(b => b.text).join(' ');
  let firm = null, tier = 0, kind = '', buy = null;
  for (const [n, t, rx, k] of LADDER) if (rx.test(head)) { firm = n; tier = t; kind = k || ''; break; }
  if (!firm) for (const [n, rx] of BUYSIDE) if (rx.test(head)) { buy = n; break; }
  const incoming = /\bincoming\b/i.test(head) || (e.start && !e.start.present && (e.start.y > TODAY.getFullYear() || e.start.y === TODAY.getFullYear() && e.start.m > TODAY.getMonth()));
  const job = e.sec === 'exp' || /\b(intern|internship|analyst|associate|summer)\b/i.test(head);
  const base = { org: e.org, role: e.role, e, incoming, present: e.present, past: e.past, dates: e.start ? fmtSpan(e) : '' };
  // operations, risk or tech at a fund is a good name but not investing work
  const fundJob = () => (SUPPORT_ROLE.test(head) || /\b(audit|operations|risk|compliance|technology)\b/i.test(head)) && !/invest/i.test(e.role || '') ? 'support' : 'buy';
  if (!firm && !buy) {
    if (e.sec === 'exp' && !NOT_A_JOB.test(head) && (FUND_FIRM.test(e.org) || INVEST_ROLE.test(head) || PEVC.test(head)) && !ADVISORY.test(head))
      return { ...base, firm: e.org, tier: 0, type: fundJob(), small: true };
    if (e.sec !== 'exp' || !FIN_FIRM.test(e.org) || NOT_A_JOB.test(head)) return null;
    // a finance firm that isn't on the chart: read it as a boutique if the work was deal work
    return { ...base, firm: e.org, tier: 1, type: DEAL_ROLE.test(all) || FIN.test(all) ? 'unlisted' : 'support', unlisted: true };
  }
  if (NOT_A_JOB.test(head) || !job) return { ...base, firm: firm || buy, tier, kind, type: 'exposure' };
  if (buy) return { ...base, firm: buy, tier: 0, type: fundJob() };
  if (kind === 'big4' || kind === 'acct') return { ...base, firm, tier, kind, type: DEAL_ROLE.test(head) ? 'deal' : 'acct' };
  if (DEAL_ROLE.test(head)) return { ...base, firm, tier, kind, type: 'deal' };
  if (SUPPORT_ROLE.test(head) || /\b(audit|operations|risk|compliance|technology)\b/i.test(head)) return { ...base, firm, tier, kind, type: 'support' };
  if (MARKETS_ROLE.test(head)) return { ...base, firm, tier, kind, type: 'front' };
  // an internship at a boutique is deal work; at a bank with no team named, read the bullets
  return { ...base, firm, tier, kind, type: tier === 1 || FIN.test(all) ? 'deal' : 'front' };
}
function fmtSpan(e) {
  const f = d => d.present ? 'Present' : d.style === 'YYYY' ? String(d.y) : `${MONTHS[d.m]} ${d.y}`;
  return e.start === e.end || !e.end ? f(e.start) : `${f(e.start)} – ${f(e.end)}`;
}
/* how far up the ladder each kind of entry takes you */
const RUNG_OF = f => f.type === 'deal' ? f.tier : f.type === 'front' ? Math.max(1, f.tier - 1) : f.type === 'buy' ? (f.small ? 1 : 2) : f.type === 'unlisted' ? 1 : 0;

function marketOf(doc, aim = 'IB') {
  const P = doc.profile || profileOf(doc);
  const found = [];
  for (const e of doc.entries) {
    if (e.sec === 'edu' || e.sec === 'top' || e.sec === 'skills' || e.sec === 'int' || e.sec === 'awards') continue;
    const f = readEntry(e); if (!f) continue;
    if (found.some(x => x.firm === f.firm && x.type === f.type)) continue;
    f.rung = RUNG_OF(f); found.push(f);
  }
  found.sort((a, b) => b.rung - a.rung || (b.type === 'deal') - (a.type === 'deal'));
  const pos = Math.max(0, ...found.map(f => f.rung));
  const best = found.find(f => f.rung === pos && pos > 0);
  const top = pos === 3;
  const target = top ? 3 : pos + 1;
  const has = t => found.some(f => f.type === t);
  const M = { P, found, pos, target, best, top, aim, stage: P.stage };
  M.roles = rolesFor(M);
  Object.assign(M, storyOf(M, has));
  M.season = seasonFor(P.stage);
  return M;
}

/* tracker roles at a rung, ordered for where you are in your degree */
function rolesFor(M) {
  const want = { early: ['Off-Cycle', 'Internship', 'Summer'], pen: ['Summer', 'Off-Cycle', 'Internship'], final: ['Graduate', 'Off-Cycle', 'Internship', 'Summer'], grad: ['Graduate', 'Off-Cycle', 'Internship'] }[M.stage] || ['Summer', 'Off-Cycle', 'Internship', 'Graduate'];
  const rank = r => { const i = want.indexOf(r.type); return i < 0 ? 9 : i; };
  const sort = a => a.sort((x, y) => rank(x) - rank(y) || String(y.posted).localeCompare(String(x.posted)));
  const ib = ROLES.filter(r => r.path === 'IB' && (M.stage === 'grad' || M.stage === 'final' || r.type !== 'Graduate' || !M.stage));
  const at = t => sort(ib.filter(r => tierOf(r.firm) === t));
  const out = { target: at(M.target), stretch: M.target < 3 ? at(M.target + 1) : [], all: sort([...ib]) };
  if (M.aim && M.aim !== 'IB') out.aim = sort(ROLES.filter(r => r.path === M.aim));
  return out;
}

const an = s => /^[aeiouAEIOU]/.test(s) || /^[FHLMNRSX][A-Z&]/.test(s) ? 'an' : 'a';
const roleWords = s => s.replace(/\b(Intern|Internship|Analyst|Associate|Summer|Assistant|Trainee|Member|Director|Treasurer|President|Vice-President)\b/g, w => w.toLowerCase());
const lc = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const names = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
function storyOf(M, has) {
  const { pos, target, best, P } = M, early = P.stage === 'early';
  const chart = n => { const i = RUNG_SHOW[target].indexOf(n); return i < 0 ? 99 : i; };
  const openFirms = [...new Set(M.roles.target.map(r => r.firm))].sort((a, b) => chart(a) - chart(b));
  const exampleFirms = (openFirms.length >= 2 ? openFirms : RUNG_SHOW[target].filter(n => !openFirms.includes(n)).slice(0, 4 - openFirms.length).concat(openFirms)).slice(0, 3);
  // "Summer Analyst, IBD" -> "summer analyst role at Goldman Sachs"; a line that isn't a job title (a city, say) -> "time at Goldman Sachs"
  const where = f => {
    let r = (f.role || '').trim().split(/\s*,\s*/)[0];
    if (!/\b(intern(ship)?|analyst|associate|trainee|assistant|officer|executive|consultant|specialist|banker|trader|summer|graduate)\b/i.test(r)) return `time at ${f.firm}`;
    r = (r === r.toUpperCase() ? r.replace(/\b[A-Z]{4,}\b/g, w => w.toLowerCase()) : r).replace(/\b[A-Z][a-z]+\b/g, w => w.toLowerCase());
    if (/\bintern(ship)?$/i.test(r) && r.split(/\s+/).length <= 4) return `${r.replace(/\s*\bintern(ship)?$/i, '')} internship at ${f.firm}`.trim();
    return `${r} role at ${f.firm}`;
  };
  const nOpen = M.roles.target.length;
  const openLine = nOpen ? `The Job Tracker has ${plural(nOpen, 'open role')} at ${TIERS[target].short.toLowerCase().replace(' & ', ' and ')} firms.` : '';
  if (M.top) {
    const live = best.present || best.incoming;
    return live
      ? { headline: 'Turn the Internship Into an Offer', body: `Your ${where(best)} is in the top tier. The next step is the return offer, so ask for feedback early in the internship rather than at the end. If it doesn’t convert, the internship still helps you get interviews at other bulge-bracket and elite-boutique banks.` }
      : { headline: `Apply Across the Top Tier ${P.stage === 'final' || P.stage === 'grad' ? 'for Graduate Roles' : 'for Summer'}`, body: `Your ${where(best)} is top-tier experience. Put it first on your CV and apply across bulge-bracket and elite-boutique ${P.stage === 'final' || P.stage === 'grad' ? 'graduate programmes' : 'summer programmes'}. ${openLine}` };
  }
  if (pos === 0) {
    const acct = M.found.find(f => f.type === 'acct'), sup = M.found.find(f => f.type === 'support'), exp = M.found.find(f => f.type === 'exposure');
    const start = early
      ? 'Try to fit one in before you apply for penultimate-year summer internships.'
      : 'Start with the firms under Who to Email below.';
    if (acct) return { headline: 'Get From Audit Onto a Deals Team', body: `${acct.firm} helps, but banks count ${acct.role ? acct.role.toLowerCase().replace(/\s+(intern|internship)$/i, '') || 'audit' : 'audit'} as accounting, not deal work. Look for an internship or an internal transfer into a deals team (corporate finance, transaction services or valuations) at ${acct.kind === 'big4' ? 'a Big 4 firm' : 'a mid-tier firm or a boutique'}. ${start}` };
    if (sup) return { headline: 'Get Some Deal Experience', body: `${sup.firm} is a good name to have, but ${sup.role ? 'a ' + sup.role.toLowerCase().replace(/\s+(intern|internship)$/i, '') + ' role' : 'a support role'} isn’t deal experience. The usual first step is a boutique or a Big 4 deals team, where interns work on the model and the deck. ${start}` };
    if (exp) return { headline: 'Get Your First Deals Internship', body: `${exp.firm} shows interest, but screeners don’t count case competitions or spring weeks as work experience. Most students do their first internship at a boutique or a Big 4 deals team. ${start}` };
    return { headline: 'Start at a Boutique or a Big 4 Deals Team', body: `There’s no deal work on your CV yet, which is common at this stage. Most students start at a boutique adviser or a Big 4 corporate finance team, where the deals are smaller and interns work on the model, the deck and the buyer list. ${start}` };
  }
  const head = { 1: 'Aim for the Middle Market Next', 2: 'Aim for a Bulge Bracket or Elite Boutique Next' }[pos];
  const why = pos === 1 && best.type === 'buy'
    ? `Your ${where(best)} is investing experience. ${best.firm} isn’t on our list of funds, so we’ve read it as boutique and entry for now. Banks often count an internship at a well-known fund like middle-market experience, but it isn’t a fixed rule: it depends on the fund and on whether you worked on deals. Apply to middle-market banks such as ${names(exampleFirms)} first, and add two or three bulge-bracket applications as a stretch.`
    : pos === 1
    ? `Your ${where(best)} counts as deal experience at the boutique and entry tier. middle-market banks look for interns who have already worked on live deals, so they are your realistic next step${openFirms.length >= 2 ? `; ${names(openFirms.slice(0, 3))} have roles open in the tracker` : `, at banks such as ${names(exampleFirms)}`}. Apply there first, add two or three bulge-bracket applications as a stretch, and keep a boutique off-cycle as a backup.`
    : best.type === 'buy'
      ? `Your ${where(best)} is on the investor side. Banks often count an internship at a fund like ${best.firm} the same as middle-market experience, so bulge-bracket and elite-boutique programmes such as ${names(exampleFirms)} are in range. It isn’t a fixed rule: it depends on the fund and on whether you worked on deals or investments, so keep two or three middle-market applications as a backup. Expect to be asked why you want to move from investing to advising.`
      : `Your ${where(best)} is middle-market deal experience, which bulge-bracket and elite-boutique banks such as ${names(exampleFirms)} look for. Apply there first, and keep one or two middle-market applications as a backup.`;
  return { headline: head, body: (pos === 1 && openFirms.length >= 2 ? why : `${why} ${openLine}`).trim() };
}

function seasonFor(stage) {
  const m = TODAY.getMonth(), y = TODAY.getFullYear(), ny = m >= 6 ? y + 1 : y;
  const now = m >= 6 && m <= 9
    ? `Summer ${ny} programmes are open and most fill on a rolling basis, so apply soon after a role is posted.`
    : m >= 10 || m === 0
      ? `Most bulge-bracket summer ${ny} programmes have closed or are interviewing. Some middle-market and local banks are still taking applications, and January-to-June off-cycles are hiring now.`
      : `Summer ${y} hiring is mostly done. Boutiques and Big 4 deals teams are hiring off-cycle interns for three to six months. Summer ${y + 1} programmes open from around July.`;
  const you = { early: 'An off-cycle before your penultimate year will help your summer applications.', pen: 'At large banks, most graduate places go to their own summer interns.', final: 'In your final year, apply for graduate roles and for off-cycles that can convert to a full-time offer.', grad: 'Apply for analyst roles and for off-cycles that can convert. Boutiques often hire graduates directly.' }[stage] || '';
  return `${now} ${you}`.trim();
}

/* ---------------- rendering ---------------- */
const PILL = { deal: f => [TIERS[f.tier].short, f.tier], front: f => ['Markets side', f.tier], buy: f => ['Buy side', f.rung], unlisted: () => ['Boutique (not on the chart)', 1], acct: () => ['Not deal work', 0], support: () => ['Not front office', 0], exposure: () => ['Exposure', 0] };
const FOUND_NOTE = {
  deal: f => [f.role, f.dates].filter(Boolean).join(' · '),
  front: f => `${f.role || 'Markets'}: counts for less on this banking chart`,
  buy: f => [f.role, f.small ? 'Fund not on our list: read as Boutique & Entry' : 'Often counted like Middle Market'].filter(Boolean).join(' · '),
  unlisted: f => `Not on the tier chart, so treated as a boutique${f.dates ? ' · ' + f.dates : ''}`,
  acct: f => `${f.role || 'Audit or tax'}: banks count this as accounting`,
  support: f => `${f.role || 'Support role'}: a good name, but not deal work`,
  exposure: () => 'Shows interest, but isn’t work experience'
};

/* one thing to add to the CV for each path other than banking (Private Equity has none of its own) */
const AIM_TIP = {
  ER: 'Add a stock pitch: the stock, your call and what happened.',
  AM: 'Add a stock pitch: the stock, your call and what happened.',
  ST: 'Show speed with numbers: a trading competition placing, a maths competition or coding.',
  VC: 'Name a sector you know and why.',
  PB: 'List languages near the top, with your level.'
};
function renderStand(M) {
  const here = M.pos, tgt = M.target;
  const onRung = f => f.type === 'buy' ? f.rung : f.type === 'exposure' ? 0 : f.tier;
  const you = new Set(M.found.filter(f => onRung(f)).map(f => f.firm));
  const rung = t => {
    const show = [...new Set([...M.found.filter(f => onRung(f) === t).map(f => f.firm), ...RUNG_SHOW[t]])];
    const cap = 6;
    const flag = t === here && t === tgt ? 'You’re here' : t === here ? 'You’re here' : t === tgt ? (here ? 'Aim here next' : 'Start here') : '';
    return `<div class="rung${t === here ? ' here' : ''}${t === tgt ? ' target' : ''}" data-t="${t}">${flag ? `<span class="flag">${flag}</span>` : ''}
<p class="rung-h"><span>Tier ${t}</span>${esc(TIERS[t].name)}</p><ul class="rung-b">${show.slice(0, cap).map(n => `<li${you.has(n) ? ' class="you"' : ''}>${logo(n, you.has(n) ? 'you' : '', false)}<span>${esc(n)}</span></li>`).join('')}</ul>${show.length > cap ? `<p class="more-n">+${show.length - cap} more</p>` : ''}</div>`;
  };
  const list = M.found.length ? `<ul class="found">${M.found.map(f => { const [pl, t] = PILL[f.type](f); return `<li>${logo(f.firm)}<div><b>${esc(f.incoming ? 'Incoming: ' + f.firm : f.firm)}</b><small>${esc(FOUND_NOTE[f.type](f))}</small></div><span class="tier-t" data-t="${t}">${esc(pl)}</span></li>`; }).join('')}</ul>`
    : `<p class="body">We didn’t find a bank, a fund or an adviser in your experience. If one’s there, check its name is on its own line above the bullets.</p>`;
  const other = M.aim && M.aim !== 'IB' && PATHS[M.aim] ? PATHS[M.aim].name : '', tip = other && AIM_TIP[M.aim];
  return `<header class="shead st-head"><p class="lab">${other ? 'Where You Stand in Banking' : 'Where You Stand'}</p><h2>${esc(M.headline)}</h2><p class="body">The firms on your CV, placed on Offr’s tier chart from boutiques up to the bulge bracket.${other ? ` The chart covers investment banking only. Roles for your aim are in the ${esc(other)} tab further down.` : ''}</p></header>
<div class="ladder" id="ladder">${[1, 2, 3].map(rung).join('')}<svg class="ladder-arrow" aria-hidden="true"></svg></div>
<div class="stand"><div><h3 class="smh">What to Do Next</h3><p class="body">${esc(M.body)}</p>${tip ? `<h3 class="smh">For ${esc(other)}</h3><p class="body">${esc(tip)}</p>` : ''}<h3 class="smh">Timing, as of ${esc(TODAY.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }))}</h3><p class="body">${esc(M.season)}</p></div>
<div><h3 class="smh">Firms on Your CV</h3>${list}</div></div>`;
}
/* curved arrow from "You're here" to "Aim here next" */
function drawLadderArrow() {
  const L = $('#ladder'); if (!L) return; const svg = $('.ladder-arrow', L); svg.innerHTML = '';
  const a = $('.rung.here .flag', L), b = $('.rung.target:not(.here) .flag', L);
  if (!a || !b || getComputedStyle(L).gridTemplateColumns.split(' ').length < 3) return;
  const o = L.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const x1 = ra.right - o.left + 8, y1 = ra.top - o.top + ra.height / 2, x2 = rb.left - o.left - 10, y2 = rb.top - o.top + rb.height / 2;
  const mx = (x1 + x2) / 2, lift = Math.min(16, (x2 - x1) * .06);
  svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
  svg.innerHTML = `<path class="draw" style="--len:600" d="M${x1} ${y1} C ${x1 + 40} ${y1 - lift}, ${mx} ${y1 - lift - 6}, ${x2} ${y2}"/><path class="draw" style="--len:40;--d:.5s" d="M${x2 - 9} ${y2 - 7} L${x2} ${y2} L${x2 - 10} ${y2 + 4}"/>`;
  if (RM() || L.dataset.seen) return;   // draw it when the chart comes into view, not off-screen
  svg.classList.add('wait');
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { svg.classList.remove('wait'); L.dataset.seen = 1; io.disconnect(); } }, { threshold: .4 });
  io.observe(L);
}
addEventListener('resize', () => { if (current === 'cv') drawLadderArrow(); });

function renderRoles(M, tab = 'target') {
  const tabs = [['target', `${TIERS[M.target].short}`, M.roles.target], M.roles.stretch.length ? ['stretch', `Stretch: ${TIERS[M.target + 1].short}`, M.roles.stretch] : null, ['all', 'All Banking Roles', M.roles.all], M.roles.aim ? ['aim', PATHS[M.aim].name, M.roles.aim] : null].filter(Boolean);
  if (!tabs.some(t => t[0] === tab)) tab = 'target';
  const cur = tabs.find(t => t[0] === tab)[2], show = cur.slice(0, 8);
  const empty = tab === 'target' && M.target === 1
    ? 'No boutique roles are in the tracker today. See Who to Email below.'
    : 'No open roles here in the tracker today.';
  return `<header class="sech rl-head"><div><p class="lab">In the Job Tracker</p><h2>Roles Open Now</h2></div><a class="sech-a" href="#tracker">${cur.length > show.length ? `All ${cur.length} in the Job Tracker` : 'Open the Job Tracker'} <i class="ic ic-go" aria-hidden="true"></i></a></header>
<div class="ptabs rl-tabs" role="tablist" aria-label="Which roles">${tabs.map(([k, l, a]) => `<button type="button" role="tab" data-rt="${k}" aria-selected="${k === tab}">${esc(l)} <small>${a.length}</small></button>`).join('')}</div>
${show.length ? `<ul class="jlist">${show.map(roleRow).join('')}</ul>` : `<p class="empty">${esc(empty)}</p>`}`;
}

/* ---- cold emails ---- */
const GROUPS = { adv: 'M&A Boutiques', spon: 'Catalist Sponsors', acct: 'Accounting Firm Deals Teams', fund: 'Investors', other: 'Adjacent' };
const EK = { careers: 'Careers or HR inbox', general: 'General inbox', named: 'A partner’s own address' };
const SCHOOL_FULL = { NUS: 'the National University of Singapore', NTU: 'Nanyang Technological University', SMU: 'Singapore Management University', SUTD: 'the Singapore University of Technology and Design', SUSS: 'the Singapore University of Social Sciences', SIT: 'the Singapore Institute of Technology', LSE: 'the London School of Economics', Imperial: 'Imperial College London', Oxford: 'the University of Oxford', Cambridge: 'the University of Cambridge', Warwick: 'the University of Warwick', UCL: 'University College London', Melbourne: 'the University of Melbourne', HKU: 'the University of Hong Kong' };
const titleName = s => s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase()) : s;

function draftFor(b, M, R) {
  const P = M.P, name = P.name ? titleName(P.name) : '[Your name]', first = name.split(' ')[0];
  const yr = TODAY.getMonth() >= 6 ? TODAY.getFullYear() + 1 : TODAY.getFullYear(), left = P.grad ? P.grad - yr : null;
  const year = { 0: 'final-year', 1: 'penultimate-year', 2: 'second-year', 3: 'first-year' }[left] || '';
  const deg = (P.degree || '').replace(/^Bachelor of (Science|Arts)( in)?\s*/i, '').replace(/^Bachelor of\s*/i, '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const school = SCHOOL_FULL[P.school] || '[your university]';
  const who = P.stage === 'grad' ? `a recent ${deg ? deg + ' ' : ''}graduate of ${school}` : `a ${year ? year + ' ' : ''}${deg ? deg + ' ' : ''}student at ${school}${P.grad ? `, graduating in ${P.grad}` : ''}`;
  const latest = M.found.find(f => f.type === 'deal' || f.type === 'buy' || f.type === 'unlisted' || f.type === 'front') || M.found.find(f => f.type === 'acct' || f.type === 'support');
  const good = latest && R.marks.find(m => m.kind === 'good' && m.b && m.b.entry === latest.e);
  const did = good ? good.b.text.replace(/[.;]\s*$/, '').replace(/^\w/, c => c.toLowerCase()) : '[one thing you did there, with a number]';
  const expLine = latest
    ? `${latest.past ? 'Most recently I was' : latest.incoming ? 'I’ve accepted a place as' : 'I’m currently'} ${an(latest.role || 'intern')} ${roleWords(lc(latest.role || 'intern'))} at ${latest.firm}${latest.incoming ? '.' : `, where I ${did}.`}`
    : 'I’ve been learning valuation and modelling through [a course, a case competition or a society role].';
  const hello = b.ek === 'named' ? 'Dear [Name],' : b.ek === 'careers' ? 'Dear Hiring Team,' : `Dear ${b.disp} team,`;
  const ny = TODAY.getMonth() >= 6 ? TODAY.getFullYear() + 1 : TODAY.getFullYear();
  const subj = `Internship enquiry: ${name}${P.school ? ', ' + P.school : ''}${P.grad ? ` (graduating ${P.grad})` : ''}`;
  const sign = [name, [P.phone, P.email].filter(Boolean).join(' | '), P.linkedin].filter(Boolean).join('\n');
  const body = `${hello}

I’m ${name}, ${who}. I’m writing to ask whether ${b.disp} might have room for an intern [from May to August ${ny}].

${expLine}

I’m interested in ${b.disp}’s work in [a sector or a recent deal of theirs]. I can help with [research, comps and first drafts of pitch materials].

I’ve attached my CV. Would you have 15 minutes for a short call in the next two weeks?

Thank you for your time.

Best regards,
${sign}`;
  return { subj, body, first, fileName: `${name.replace(/\[|\]/g, '').trim().split(/\s+/).slice(0, 2).join('-') || 'Your-Name'}-CV.pdf` };
}

function renderMail(M, filter = 'all', onlyEmail = false, showAll = false) {
  const head = M.pos <= 1
    ? ['Firms to Email', 'Most boutiques don’t advertise internships and hire students who email them. Each address below was published by the firm on its website or in its own documents.']
    : ['Boutiques to Email', 'You’re past the boutique tier, but a boutique off-cycle is a useful backup while you apply to larger banks. Each address below was published by the firm on its website or in its own documents.'];
  const counts = {}; BOUTIQUES.forEach(b => { counts[b.g] = (counts[b.g] || 0) + 1; });
  const list = BOUTIQUES.filter(b => (filter === 'all' || b.g === filter) && (!onlyEmail || b.email));
  const n = BOUTIQUES.filter(b => b.email).length;
  const big4 = (filter === 'all' || filter === 'acct') ? DIRECTORY.filter(d => /Big 4/.test(d[1])) : [];
  const FOLD = 8, rows = showAll ? list : list.slice(0, FOLD);
  return `<header class="shead ml-head"><p class="lab">Who to Email</p><h2>${esc(head[0])}</h2><p class="body">${esc(head[1])} ${n} of the ${BOUTIQUES.length} firms here publish one.</p></header>
<div class="mtools"><div class="ptabs" role="group" aria-label="Filter firms">${[['all', 'All', BOUTIQUES.length], ...Object.keys(GROUPS).filter(g => counts[g]).map(g => [g, GROUPS[g], counts[g]])].map(([k, l, c]) => `<button type="button" data-mf="${k}" aria-pressed="${k === filter}">${esc(l)} <small>${c}</small></button>`).join('')}</div>
<div class="checks"><label><input type="checkbox" data-me ${onlyEmail ? 'checked' : ''}><span>Only firms with an email address</span></label></div></div>
<div class="mails">${rows.map(b => mailRow(b)).join('')}
${list.length > rows.length ? `<div class="ml-more"><button type="button" class="btn ghost" data-mall>Show All ${list.length} Firms <i class="ic ic-down" aria-hidden="true"></i></button></div>` : ''}
${big4.length && rows.length === list.length ? `<div class="erow big4"><span class="logo-row">${big4.map(d => logo(d[0])).join('')}</span><div><b>Big 4 Deals Teams</b><p class="mw">PwC, Deloitte, EY and KPMG hire interns through their student portals, not by email. Choose the deals or corporate finance team when you apply.</p></div><div class="addr">${big4.map(d => `<a class="linkbtn" href="${esc(d[2])}" target="_blank" rel="noopener">${esc(d[0])}</a>`).join('')}</div><div></div></div>` : ''}
</div>`;
}
/* a link shown as its address: "oakwoodgrp.com/careers" */
const shortUrl = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/(index\.html?)?$/, '');
const portalKind = b => b.form ? (/contact/i.test(b.form) ? 'Contact form' : 'Application form') : b.careers ? 'Careers page' : 'Website';
function mailRow(b) {
  const portal = b.form || b.careers || b.web;
  const formLink = b.form && b.form !== b.src ? ` · <a href="${esc(b.form)}" target="_blank" rel="noopener">${/contact/i.test(b.form) ? 'contact form' : 'application form'}</a>` : '';
  const addr = b.email
    ? `<div class="addr"><div><code title="${esc(b.email)}">${esc(b.email)}</code><small>${esc(EK[b.ek] || 'Published address')}${b.src ? ` · <a href="${esc(b.src)}" target="_blank" rel="noopener">source</a>` : ''}${formLink}</small></div></div>`
    : `<div class="addr"><div>${portal ? `<a class="purl" href="${esc(portal)}" target="_blank" rel="noopener" title="${esc(portal)}">${esc(shortUrl(portal))}</a>` : '<span class="none">No email or form published</span>'}<small>${portal ? esc(portalKind(b)) + ' · no email published' : ''}</small></div></div>`;
  const acts = b.email
    ? `<div class="acts"><button type="button" class="cpy" data-mcopy="${esc(b.email)}" aria-label="Copy ${esc(b.email)}" title="Copy address"><i class="ic ic-copy" aria-hidden="true"></i></button><button type="button" class="btn ghost sm" data-mw="${esc(b.n)}" aria-expanded="false">Write Email</button></div>`
    : `<div class="acts">${portal ? `<a class="btn ghost sm" href="${esc(portal)}" target="_blank" rel="noopener">${b.form && /contact/i.test(b.form) ? 'Contact' : b.form || b.careers ? 'Apply' : 'Website'} <i class="ic ic-ext" aria-hidden="true"></i></a>` : ''}</div>`;
  return `<div class="erow" data-row="${esc(b.n)}">${logo(b.n)}<div><b>${b.web ? `<a href="${esc(b.web)}" target="_blank" rel="noopener">${esc(b.disp)}</a>` : esc(b.disp)}</b><p class="mw">${esc(b.what)}</p>${b.warn ? `<p class="warn">${esc(b.warn)}</p>` : ''}</div>${addr}${acts}</div>`;
}
function composeHTML(b, d) {
  return `<div class="compose" data-for="${esc(b.n)}"><div class="form"><div class="field"><label for="cs">Subject</label><input id="cs" value="${esc(d.subj)}"></div><div class="field"><label for="cb">Email to ${esc(b.disp)}</label><textarea id="cb" rows="16" spellcheck="true">${esc(d.body)}</textarea></div></div>
<div class="tips"><div><b>Before you send</b><p>Fill in the [brackets], and mention a real deal or client of theirs.</p></div>
<div><b>What they do</b><p>${esc(b.what)}</p></div>
<div><b>Attach</b><p>Your CV as a PDF named <code>${esc(d.fileName)}</code>.</p></div>
<div><b>Follow up</b><p>Once, after a week.</p></div>
<button type="button" class="btn" data-msend="${esc(b.n)}">Open in Your Email <i class="ic ic-mail" aria-hidden="true"></i></button>
<button type="button" class="btn ghost" data-mcopyall="${esc(b.n)}">Copy Email</button></div></div>`;
}

/* ---------------- Personal Guidance ----------------
   Upload a CV -> it comes back marked up the way a reviewer would with a red pen: the weak lines circled and numbered,
   the exact words underlined, a short note in the margin, and a green tick on the lines that already work.
   The side panel explains each mark and gives a rewrite. Below: where the CV sits on the tier chart, what's open
   at the next rung, and the firms that publish an email address. */

const G = { doc: null, R: null, M: null, aim: null, sel: null, filter: 'all', rtab: 'target', mf: 'all', me: false, busy: false, err: '', drafts: {} };
const AIMS = Object.keys(PATHS);
const pickAim = () => { const s = store.get(); if (s.aim && PATHS[s.aim]) return s.aim; const r = quizResult(); return r ? r.top : 'IB'; };

VIEWS.cv = (rest, changed) => {
  if (changed || !G.aim) G.aim = pickAim();
  if (G.doc && G.R && !G.busy) return renderReview(changed);
  renderUpload();
};

/* ---- upload: laid out like the site's pages. The photo hero, the upload card over its lower edge, then what comes back ---- */
function renderUpload() {
  HOST().innerHTML = view('cv', evhero('Your CV, Marked Up', 'Upload your CV and get it back marked up line by line, with a rewrite for each weak bullet.',
    `<p class="hnote"><i class="ic ic-lock" aria-hidden="true"></i>Free, and read in your browser. Your CV isn’t uploaded or stored anywhere.</p>`, 'tall')
    + `<div class="band upband"><div class="wrap"><div class="upcard">
<div class="upbox">
<div id="dropBox">${dropHTML()}</div>
${G.err ? `<div class="err" role="alert"><b>We couldn’t read that file.</b> ${esc(G.err)}</div>` : ''}
</div>
<div class="aim"><p class="aim-l" id="aimL">Aiming For</p><p class="aim-n">Changes the roles we show you and a few of the marks. Most marks apply to any finance CV.</p><div class="seg" role="group" aria-labelledby="aimL">${AIMS.map(k => `<button type="button" data-aimc="${k}" aria-pressed="${k === G.aim}">${esc(PATHS[k].name)}</button>`).join('')}</div></div>
</div></div></div>
<div class="band soft gets-band"><div class="wrap"><div class="shead center" data-up><p class="lab">What You Get Back</p><h2>Marks, a Tier Chart and Firms to Email</h2></div>${getsHTML()}</div></div>
<div class="band bl-band"><div class="wrap"><div class="shead bl-h" data-up><p class="lab">Check One Bullet</p><h2>Test a Bullet Before You Upload</h2><p class="body">Paste one line from your CV. It’s checked as you type, against the same rules as the full review.</p></div><div data-up>${blHTML('blMain', BL_EX[0][1], { seed: true })}</div></div></div>`);
  blRun($('[data-bl="blMain"]'));
  reveal();
}
/* what comes back, as the site's home page shows its tools: a photo, and over it a small card of the thing itself */
function getsHTML() {
  const mails = BOUTIQUES.filter(b => b.email), pref = ['Ivory Capital', 'Seabridge Partners', 'Vibranium Holdings', 'PrimePartners', 'TC Capital'];
  const generic = b => /^(hr|careers?|info|contact|enquir|admin|recruit|intern|jobs|talent|hello|general|office)/i.test(b.email);
  const withLogo = [...pref.map(n => mails.find(b => b.n === n)), ...mails].filter((b, i, a) => b && OFFR.hasLogo(b.n) && generic(b) && a.indexOf(b) === i);
  const lad = [[3, 'Bulge Bracket &amp; Elite Boutique', ['Goldman Sachs', 'J.P. Morgan', 'Morgan Stanley'], ''], [2, 'Middle Market', ['HSBC', 'Jefferies', 'Macquarie Capital'], 'target'], [1, 'Boutique &amp; Entry', ['KPMG', 'PrimePartners', 'Titan Capital'], 'here']];
  return `<div class="feats" data-up>
${featRow({ photo: 'p-student', h: 'A Marked-Up CV', p: 'Weak lines are circled, red first, then amber, with a note in the margin on what a screener sees. Strong bullets get a tick.', art: miniCV() })}
${featRow({ photo: 'p-intern', flip: true, h: 'Where You Stand', p: 'The firms on your CV placed on the tier chart, from boutiques up to the bulge bracket, with the tier to apply to next and the roles open there now.',
    art: `<div class="mini mlad">${lad.map(([t, name, firms, cls]) => `<div class="ml ${cls}" data-t="${t}"><div><span>${cls === 'here' ? 'You’re here' : cls === 'target' ? 'Aim here next' : `Tier ${t}`}</span><b>${name}</b></div><i>${firms.map(f => logo(f, '', false)).join('')}</i></div>`).join('')}</div>` })}
${featRow({ photo: 'p-hiring', h: 'Firms to Email', p: `${mails.length} Singapore firms that publish an email address, each checked at the source, with a draft email written from your CV.`,
    art: `<div class="mini mml">${withLogo.slice(0, 3).map(b => `<div class="mm">${logo(b.n, '', false)}<div><b>${esc(b.disp || b.n)}</b><small>${esc(b.email)}</small></div></div>`).join('')}<p class="mm-d"><span>Subject</span>Internship enquiry: [Name], SMU (graduating 2028)</p></div>` })}
</div>`;
}
function dropHTML() {
  if (G.busy) return `<div class="drop busy"><p class="sr" aria-live="polite" id="busyT">${esc(G.busyT)}</p><ol class="cv-steps" aria-hidden="true">${BUSY.map((t, i) => `<li class="${i < G.step ? 'done' : i === G.step ? 'now' : ''}"><i></i>${t}</li>`).join('')}</ol></div>`;
  return `<label class="drop" id="drop" tabindex="0"><input type="file" id="cvIn" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
<span class="drop-t"><i class="ic ic-upload" aria-hidden="true"></i><b><span class="dz-d">Drop Your CV Here</span><span class="dz-t">Choose Your CV</span></b><span class="dz-s">PDF or Word (.docx). One page is best.</span><span class="btn">Choose a File <i class="ic ic-go" aria-hidden="true"></i></span></span>
<span class="drop-art" aria-hidden="true">${miniCV()}</span></label>`;
}
const BUSY = ['Reading your CV', 'Marking it line by line', 'Matching it to open roles'];
const say = n => { G.step = n; G.busyT = (BUSY[n] || 'Done') + '…'; const e = $('#busyT'); if (e) e.textContent = G.busyT; document.querySelectorAll('.cv-steps li').forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'now' : ''; }); };
async function runCV(file) {
  if (G.busy) return;
  G.busy = true; G.err = ''; G.step = 0; G.busyT = BUSY[0] + '…';
  if (!$('#dropBox')) renderUpload(); $('#dropBox').innerHTML = dropHTML(); $('.err')?.remove();
  try {
    const doc = await readCV(file, document.body);
    say(1); await new Promise(r => setTimeout(r, RM() ? 0 : 450));
    const R = review(doc, G.aim);
    say(2); await new Promise(r => setTimeout(r, RM() ? 0 : 400));
    say(3); await new Promise(r => setTimeout(r, RM() ? 0 : 250));
    // only the score and the date stay in this browser, so the next upload can show what changed. The CV itself is never kept
    const hist = (store.get().cvHist || []).filter(h => h && h.a === G.aim).slice(-6);
    G.prev = hist[hist.length - 1] || null; G.hist = [...hist, { t: Date.now(), s: R.score.total, a: G.aim }];
    store.set({ cvHist: [...(store.get().cvHist || []).filter(h => h && h.a !== G.aim), ...G.hist].slice(-24) });
    Object.assign(G, { doc, R, M: marketOf(doc, G.aim), sel: null, filter: 'all', rtab: G.aim && G.aim !== 'IB' ? 'aim' : 'target', mf: 'all', me: false, mall: false, drafts: {}, busy: false });
    if (current === 'cv') swap(() => { renderReview(true); toTop(); });
  } catch (e) {
    console.warn(e);
    G.busy = false;
    G.err = e && /Password/i.test(e.name) ? 'That PDF has a password on it. Save a copy without one and try again.'
      : e && /InvalidPDF|FormatError/i.test(e.name) ? 'That file looks damaged. Export your CV as a PDF again and retry.'
      : (e && e.message) || 'Something went wrong reading that file.';
    if (current === 'cv') renderUpload();
  }
}

/* ---- the marked-up CV ---- */
const KIND_LABEL = { fix: 'Must Fix', soft: 'Worth Fixing', good: 'Strong', doc: 'Whole CV' };
const CAT_LABEL = { impact: 'Impact', clarity: 'Clarity', finance: 'Finance', format: 'Format' };
const inTab = (m, t) => t === 'all' || (t === 'fix' ? m.kind === 'fix' || m.kind === 'doc' : m.kind === t);

function renderReview(fresh) {
  const { doc, R, M } = G, P = R.profile;
  let no = 0; R.marks.forEach(m => { m.no = m.kind === 'good' ? 0 : ++no; });
  const c = k => R.marks.filter(m => inTab(m, k)).length;
  const pages = doc.kind === 'pdf' ? plural(doc.numPages, 'page') : `about ${plural(Math.max(1, Math.round(doc.estPages * 10) / 10), 'page')}`;
  const red = c('fix'), amber = c('soft'), green = c('good');
  const sum = [red && `${plural(red, 'mark')} to fix before you apply`, amber && `${amber} worth tightening`, green && `${green} that already ${green === 1 ? 'works' : 'work'}`].filter(Boolean);
  const said = sum.length > 1 ? sum.slice(0, -1).join(', ') + ' and ' + sum[sum.length - 1] : sum[0];
  const lede = R.marks.length ? `${esc(cap(said))}. Select a mark for the reason and a rewrite.` : 'We couldn’t find much to mark. Check that your bullets are real text, not an image.';
  HOST().innerHTML = view('cv', evhero('Your CV, Marked Up', lede, '', 'slim') + `
<div class="abar"><div class="wrap abar-in">
<span class="fname"><i class="ic ic-file" aria-hidden="true"></i><span>${esc(doc.name)}</span><small>${esc(pages)}${doc.kind === 'docx' ? ' · layout simplified; upload a PDF for an exact copy' : ''}</small></span>
<nav class="ptabs stabs" aria-label="Sections"><button type="button" data-jump="cvsec" aria-pressed="true">Marked-Up CV</button><button type="button" data-jump="stand" aria-pressed="false">Where You Stand</button><button type="button" data-jump="mailsec" aria-pressed="false">Who to Email</button></nav>
<label class="aimsel"><span>Aiming for</span><select id="aimSel">${AIMS.map(k => `<option value="${k}"${k === G.aim ? ' selected' : ''}>${esc(PATHS[k].name)}</option>`).join('')}</select></label>
<button type="button" class="btn ghost sm" data-g="print" title="Print the marked-up CV with every note and rewrite"><i class="ic ic-print" aria-hidden="true"></i><span class="pl"> Save as PDF</span></button>
<button type="button" class="btn ghost sm" data-g="new"><i class="ic ic-upload" aria-hidden="true"></i> New CV</button></div></div>
<div class="band rvband" id="cvsec"><div class="wrap"><div class="review"><div class="pgw"><button type="button" class="btn ghost sm pz" data-g="zoom" aria-pressed="false">Zoom In</button><div class="pages" id="pages"></div></div>
<aside class="side" aria-label="What to fix">
<div class="score"><p class="big"><span id="scoreN">${fresh && !RM() ? 0 : R.score.total}</span><small>/100</small></p><p class="verdict"><b>${esc(R.score.verdict[0])}</b><span>${esc(R.score.verdict[1])}</span></p>
${deltaHTML(R.score.total)}
<div class="subs">${R.score.parts.map(([l, v, mx]) => `<div><span>${l}</span><b>${v}<small>/${mx}</small></b><i style="--w:${Math.round(v / mx * 100)}%"></i></div>`).join('')}</div></div>
<div class="seg mtabs" role="tablist" aria-label="Filter marks">${[['all', 'All'], ['fix', 'Must Fix'], ['soft', 'Worth Fixing'], ['good', 'Strong']].filter(([k]) => k === 'all' || c(k)).map(([k, l]) => `<button type="button" role="tab" data-mt="${k}" aria-selected="${k === G.filter}">${l} <span class="badge">${c(k)}</span></button>`).join('')}</div>
<p class="mkey">The numbers match the marks on your CV, top to bottom.<span class="kks"><span class="kk"><span class="k fix"></span>Red: fix before you apply</span><span class="kk"><span class="k soft"></span>Amber: worth fixing</span></span></p>
<ol class="mlist" id="mlist">${listHTML()}</ol>
<p class="sfoot"><i class="ic ic-lock" aria-hidden="true"></i>Read in your browser. Nothing was uploaded.</p>
</aside></div></div></div>
<div class="band soft" id="stand"><div class="wrap" data-up><div id="standBox">${renderStand(M)}</div><div class="rv-roles" id="rolesBox">${renderRoles(M, G.rtab)}</div></div></div>
<div class="band" id="mailsec"><div class="wrap" data-up><div id="mailBox">${renderMail(M, G.mf, G.me, G.mall)}</div>
<div class="human"><div><h3>One-to-One CV Review</h3><p>An Offr mentor goes through your CV and your application plan with you on a call.</p></div><a class="btn ghost" href="#guidance">Book a Session <i class="ic ic-go" aria-hidden="true"></i></a></div>
</div></div>`);
  drawPages(fresh && !RM());
  if (fresh && !RM()) countUp($('#scoreN'), R.score.total);
  requestAnimationFrame(drawLadderArrow);
  spy(); reveal();
}

/* the change since the last CV marked for the same aim, with a small line of the last few scores */
function deltaHTML(now) {
  const p = G.prev; if (!p) return '';
  const d = now - p.s, when = new Date(p.t), day = `${when.getDate()} ${MONTHS[when.getMonth()]}`;
  const pts = (G.hist || []).map(h => h.s), W = 84, H = 26, n = pts.length;
  const xy = pts.map((v, i) => [n > 1 ? i / (n - 1) * (W - 6) + 3 : W / 2, H - 3 - v / 100 * (H - 6)]);
  const line = n > 1 ? `<svg class="sd-sp" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${xy.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}"/><circle cx="${xy[n - 1][0].toFixed(1)}" cy="${xy[n - 1][1].toFixed(1)}" r="3"/></svg>` : '';
  const txt = d > 0 ? `<b>Up ${plural(d, 'point')}</b> on your last CV (${day})` : d < 0 ? `<b>Down ${plural(-d, 'point')}</b> on your last CV (${day})` : `<b>Same score</b> as your last CV (${day})`;
  return `<p class="sdelta ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${line}<span>${txt}</span></p>`;
}
function quoteHTML(m) {
  let t = m.quote.length > 170 ? m.quote.slice(0, 165).replace(/\s+\S*$/, '') + '…' : m.quote;
  t = esc(t);
  if (m.kind === 'fix' || m.kind === 'soft') {
    const hits = [WEAK, /\b(I|me|my|we|our)\b/, ...FLUFF.map(f => f[0])];
    for (const rx of hits) { const r = new RegExp(rx.source, rx.flags.replace('g', '')); const x = t.match(r); if (x && (rx !== WEAK || x.index === 0)) { t = t.slice(0, x.index) + `<mark>${x[0]}</mark>` + t.slice(x.index + x[0].length); } }
  }
  return `<p class="quote">${t}</p>`;
}
const tryHTML = s => esc(s).replace(/\[[^\]]*\]/g, x => `<em>${x}</em>`);
function itemHTML(m) {
  return `<li class="mi ${m.kind}" data-m="${m.id}" tabindex="0" aria-expanded="${G.sel === m.id}">
<span class="n" aria-hidden="true">${m.kind === 'good' ? '<i class="ic ic-check"></i>' : m.no}</span><div>
<span class="sev">${KIND_LABEL[m.kind]} · ${CAT_LABEL[m.cat] || 'Format'}</span><h4>${esc(m.title)}</h4>${m.quote ? quoteHTML(m) : ''}
<div class="mx"><ul class="why">${m.why.map((w, i) => `<li>${i && m.labels && m.labels[i] ? `<b>Also: ${esc(m.labels[i])}</b>` : ''}${esc(w)}</li>`).join('')}</ul>
${m.rewrite ? `<div class="try"><button type="button" class="cpy" data-copy="${m.id}" aria-label="Copy the rewrite" title="Copy"><i class="ic ic-copy" aria-hidden="true"></i></button><b>Try this</b>${tryHTML(m.rewrite)}</div><button type="button" class="linkbtn bl-open" data-blopen="${m.id}" aria-expanded="false">Check your version <i class="ic ic-go" aria-hidden="true"></i></button>` : ''}</div></div>
<i class="ic ic-down chev" aria-hidden="true"></i></li>`;
}
function listHTML() {
  // numbered marks first, in the order they run down the page, then the strong bullets
  const ms = G.R.marks.filter(m => inTab(m, G.filter)), fix = ms.filter(m => m.kind !== 'good'), good = ms.filter(m => m.kind === 'good');
  if (!ms.length) return '<li class="empty">Nothing here.</li>';
  return fix.map(itemHTML).join('') + (fix.length && good.length ? '<li class="mgrp" aria-hidden="true">Strong bullets</li>' : '') + good.map(itemHTML).join('');
}

/* ---- Save as PDF: the marked-up pages, then every mark written out in full, so the copy works without the site ---- */
function printReview() {
  const { R, doc } = G, d = new Date(), ms = R.marks.filter(m => m.kind !== 'good'), good = R.marks.filter(m => m.kind === 'good');
  const why = m => m.why.map((w, i) => `<li>${i && m.labels && m.labels[i] ? `<b>Also: ${esc(m.labels[i])}. </b>` : ''}${esc(w)}</li>`).join('');
  $('#prt')?.remove();
  const box = document.createElement('section'); box.id = 'prt'; box.className = 'prt'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<div class="prt-hd"><div><p class="prt-k">Offr CV Review</p><h2>${esc(doc.name)}</h2><p class="prt-d">Marked ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} · aiming for ${esc(PATHS[G.aim].name)}</p></div>
<div class="prt-sc"><p><b>${R.score.total}</b>/100</p><span>${esc(R.score.verdict[0])}</span></div></div>
<div class="prt-parts">${R.score.parts.map(([l, v, mx]) => `<div><span>${l}</span><b>${v}/${mx}</b><i style="--w:${Math.round(v / mx * 100)}%"></i></div>`).join('')}</div>
${ms.length ? `<h3>${plural(ms.length, 'Mark')}, Top to Bottom</h3><ol class="prt-ms">${ms.map(m => `<li class="${m.kind}"><span class="n">${m.no}</span><div><p class="sev">${KIND_LABEL[m.kind]} · ${CAT_LABEL[m.cat] || 'Format'}</p><h4>${esc(m.title)}</h4>${m.quote ? quoteHTML(m) : ''}<ul>${why(m)}</ul>${m.rewrite ? `<p class="prt-try"><b>Try this</b>${tryHTML(m.rewrite)}</p>` : ''}</div></li>`).join('')}</ol>` : ''}
${good.length ? `<h3>Already Strong</h3><ul class="prt-good">${good.map(m => `<li>${esc(m.quote || m.title)}</li>`).join('')}</ul>` : ''}
<p class="prt-ft">Read in your browser at offr-sg.com. Nothing was uploaded. Square brackets in a rewrite are for you to fill in.</p>`;
  $('#cvsec .wrap').append(box);
  const was = G.sel; if (was != null) select(null);
  const title = document.title; document.title = `${doc.name.replace(/\.(pdf|docx)$/i, '')} - Offr CV review`;
  addEventListener('afterprint', () => { document.title = title; if (was != null) select(was); }, { once: true });
  print();
}

/* ---- drawing the pen marks ---- */
function rng(seed) { let a = seed * 9301 + 49297; return () => { a = (a * 233280 + 1) % 2147483647; return (a % 10000) / 10000; }; }
const f1 = v => Math.round(v * 10) / 10;
function smooth(p) {
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d;
}
/* a loop drawn round a line of text the way a pen does it: straight along the top and bottom, round at the ends,
   starting near the top left and running a little past where it began. It stays inside rx, ry (plus about 4%). */
function capsule(cx, cy, rx, ry, seed, maxDy = 99) {
  const r = rng(seed), L = Math.max(0, rx - ry), per = 4 * L + 2 * Math.PI * ry;
  const at = s => {
    s = ((s % per) + per) % per;
    if (s < 2 * L) return [cx - L + s, cy - ry];
    s -= 2 * L;
    if (s < Math.PI * ry) { const a = -Math.PI / 2 + s / ry; return [cx + L + ry * Math.cos(a), cy + ry * Math.sin(a)]; }
    s -= Math.PI * ry;
    if (s < 2 * L) return [cx + L - s, cy + ry];
    s -= 2 * L;
    const a = Math.PI / 2 + s / ry; return [cx - L + ry * Math.cos(a), cy + ry * Math.sin(a)];
  };
  const s0 = per * (.03 + r() * .05), over = per * (.06 + r() * .04), N = 96, ph = r() * 6.3, tilt = (r() - .5) * 2 * Math.min(.003, maxDy / Math.max(rx, 1));   // tilted less where a loop has a neighbour close above or below
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const s = s0 + (per + over) * i / N, [x, y] = at(s), k = i / N;
    const out = .012 * Math.sin(s / per * Math.PI * 4 + ph) + .03 * k;   // a slight wave, drifting outward as the pen comes round
    pts.push([x + (x - cx) * out * ry / Math.max(rx, 1), y + (y - cy) * out + (x - cx) * tilt]);
  }
  return smooth(pts);
}
function bbox(rs) { const x = Math.min(...rs.map(r => r.x)), y = Math.min(...rs.map(r => r.y)); return { x, y, w: Math.max(...rs.map(r => r.x + r.w)) - x, h: Math.max(...rs.map(r => r.y + r.h)) - y, lh: Math.min(...rs.map(r => r.h)) }; }
function noteFor(m) {
  if (m.note) return m.note;
  return m.kind === 'good' ? '' : m.pen || '';
}
function overlay(p, pg, anim) {
  const W = pg.w, sw = W / 360, fs = W / 38;
  const ms = G.R.marks.filter(m => m.rects && m.rects.some(r => r && r.p === p));
  const used = {}, out = [], noteBoxes = [], pl = G.doc.lines.filter(l => l.p === p), textLeft = pl.length ? Math.min(...pl.map(l => l.x)) : 0;
  const tr = Math.min(W / 72, median(pl.map(l => l.h)) * .5);   // number tags: small enough that marks on back-to-back lines each get their own
  const col = Math.max(tr + 1.5, textLeft - tr - 6);   // the margin column for numbers and ticks
  const loops = ms.filter(m => m.kind !== 'good' && !m.fill), bbOf = new Map(loops.map(m => [m, bbox(m.rects.filter(r => r && r.p === p))]));
  // a mark on words that sit inside another mark's loop is highlighted instead, so a loop never sits inside a loop
  const within = (a, b) => b.w * b.h > a.w * a.h * 1.05 && a.x >= b.x - 2 && a.x + a.w <= b.x + b.w + 2 && a.y >= b.y - 2 && a.y + a.h <= b.y + b.h + 2;
  const nested = new Set(loops.filter(m => loops.some(o => o !== m && within(bbOf.get(m), bbOf.get(o)))));
  // lines that get a loop: a loop next to another loop hugs its own line tighter and keeps clear of the other
  const ringed = new Set();
  for (const m of loops) if (!nested.has(m)) for (const r of m.rects.filter(r => r && r.p === p)) pl.forEach(l => { const c = l.y + l.h / 2; if (c >= r.y && c <= r.y + r.h && l.x < r.x + r.w && l.x + l.w > r.x) ringed.add(l); });
  // the numbers: one column down the left margin, level with each mark's first line; two marks on one line sit side by side, lower number first
  const step = tr * 2.25, tagAt = new Map(), rows = [];
  for (const m of loops) {
    const bb = bbOf.get(m), y = bb.y + Math.min(bb.lh, bb.h) / 2;
    let row = rows.find(o => Math.abs(o.y - y) < tr * 2.05 && col - o.ms.length * step > tr);
    if (!row) { let yy = y; while (rows.some(o => Math.abs(o.y - yy) < tr * 2.05)) yy += tr * 2.1; rows.push(row = { y: yy, ms: [] }); }
    row.ms.push(m);
  }
  for (const o of rows) o.ms.sort((a, b) => a.no - b.no).forEach((m, j) => tagAt.set(m, { x: col - (o.ms.length - 1 - j) * step, y: o.y }));
  let k = 0, notes = 0;
  for (const m of ms) {
    const rs = m.rects.filter(r => r && r.p === p), bb = bbox(rs), d = anim ? Math.min(2.6, .3 + k++ * .11) : 0;
    const da = d ? ` style="--d:${d.toFixed(2)}s"` : '';
    const cls = anim ? ' draw' : '';
    const vis = inTab(m, G.filter) ? '' : ' off';
    if (m.kind === 'good') {   // a tick in the same margin column as the numbers
      const s = Math.min(11, Math.max(7, bb.lh * .9)), tx = col - s * .58, ty = bb.y + Math.min(bb.lh, bb.h) * .55;
      out.push(`<g class="mk good${vis}" data-m="${m.id}"><rect class="hit" x="${f1(bb.x - 4)}" y="${f1(bb.y - 2)}" width="${f1(bb.w + 8)}" height="${f1(bb.h + 4)}"/><path class="tick${cls}"${da} d="M${f1(tx)} ${f1(ty)} l${f1(s * .38)} ${f1(s * .42)} l${f1(s * .8)} ${f1(-s * .95)}"/></g>`);
      continue;
    }
    if (m.fill) { // a stretch of the page: a bracket down the right margin, a note beside it
      if (m.fill.p !== p) continue;
      const x = W - Math.max(18, W * .05), y0 = m.fill.y0, y1 = Math.max(y0 + 40, m.fill.y1), ym = m.fill.top ? y0 + 10 : (y0 + y1) / 2, ny = m.fill.top ? y0 - fs * .5 : ym + fs * .3;
      const tone = m.kind === 'soft' ? ' soft' : '';
      out.push(`<g class="mk ${m.kind}${vis}" data-m="${m.id}"><rect class="hit" x="${f1(W * .12)}" y="${f1(y0)}" width="${f1(W * .8)}" height="${f1(y1 - y0)}"/><path class="ring${tone}${cls}"${da} d="M${f1(x - 6)} ${f1(y0)} q8 2 7 14 L${f1(x + 1)} ${f1(ym - 10)} q1 9 7 10 q-6 1 -7 10 L${f1(x + 1)} ${f1(y1 - 14)} q1 12 -7 14"/>`
        + `<g class="tag${tone}${anim ? ' fade' : ''}"${d ? ` style="--d:${(d + .2).toFixed(2)}s"` : ''}><circle cx="${f1(x + tr + 4)}" cy="${f1(ym)}" r="${f1(tr)}"/><text x="${f1(x + tr + 4)}" y="${f1(ym)}" style="font-size:${f1(tr * 1.25)}px">${m.no}</text></g>`
        + `<text class="pnote${tone}${anim ? ' fade' : ''}" x="${f1(x - fs * .6)}" y="${f1(ny)}" text-anchor="end" style="font-size:${f1(fs * 1.15)}px${d ? `;--d:${(d + .45).toFixed(2)}s` : ''}">${esc(noteFor(m))}</text></g>`);
      continue;
    }
    // the loop: snug round the text, taking no more than its share of the space to the line above and the line below,
    // so loops on neighbouring lines never touch. Line boxes run from ascender to descender; the ink sits inside them.
    const soft = m.kind === 'soft' ? ' soft' : '', { x: tx, y: ty } = tagAt.get(m);
    const tag = `<g class="tag${soft}${anim ? ' fade' : ''}"${d ? ` style="--d:${(d + .2).toFixed(2)}s"` : ''}><circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(tr)}"/><text x="${f1(tx)}" y="${f1(ty)}" style="font-size:${f1(tr * 1.25)}px">${m.no}</text></g>`;
    if (nested.has(m)) {   // inside another loop: the words are highlighted, the number stays in the margin
      const hs = (m.span || []).filter(r => r && r.p === p), rs2 = hs.length ? hs : rs;
      out.push(`<g class="mk ${m.kind}${vis}" data-m="${m.id}">${rs2.map(r => `<rect class="hl nest" x="${f1(r.x - 1.5)}" y="${f1(r.y + r.h * .12)}" width="${f1(r.w + 3)}" height="${f1(r.h * .8)}" rx="${f1(r.h * .12)}"/>`).join('')}${rs2.map(r => `<rect class="hit" x="${f1(r.x - 2)}" y="${f1(r.y)}" width="${f1(r.w + 4)}" height="${f1(r.h)}"/>`).join('')}${tag}</g>`);
      continue;
    }
    // Line boxes run from ascender to descender. Next to another loop, a loop hugs the cap height and the baseline
    // and leaves a clear gap between its stroke and the other's.
    const vt = l => l.y + l.h * (ringed.has(l) ? .2 : .14), vb = l => l.y + l.h * (ringed.has(l) ? .86 : .94);
    const near = pl.filter(l => l.x < bb.x + bb.w + 8 && l.x + l.w > bb.x - 8), mid = l => l.y + l.h / 2;
    const up = near.filter(l => mid(l) < bb.y).sort((x, y) => vb(y) - vb(x))[0], dn = near.filter(l => mid(l) > bb.y + bb.h).sort((x, y) => vt(x) - vt(y))[0];
    const upR = up && ringed.has(up), dnR = dn && ringed.has(dn);
    const top = bb.y + bb.lh * (upR ? .2 : .14), bot = bb.y + bb.h - bb.lh * (dnR ? .14 : .06), b = (bot - top) / 2;
    const clear = sw * 1.9;   // stroke to stroke, centre to centre, between two loops: about one stroke of white between them
    const room = (l, R, gap) => !l ? bb.lh * .36 : R ? Math.max(.2, Math.min(bb.lh * .4, (gap - clear) / 2)) : Math.max(.8, Math.min(bb.lh * .4, gap * .66));
    const y0 = top - room(up, upR, up && top - vb(up)), y1 = bot + room(dn, dnR, dn && vt(dn) - bot);
    const cy = (y0 + y1) / 2, ry = (y1 - y0) / 2 / 1.045;
    const rx = Math.min(bb.w / 2 + ry - Math.sqrt(Math.max(0, ry * ry - b * b)) + Math.max(3, bb.lh * .3), W / 2 - 2);
    const cx = Math.min(Math.max(bb.x + bb.w / 2, rx + 2), W - rx - 2);
    const rk = [bb.x, bb.y, bb.w, bb.h].map(Math.round).join(':'), shared = used[rk];
    used[rk] = 1;
    let g = `<g class="mk ${m.kind}${vis}" data-m="${m.id}"><rect class="glow" x="${f1(cx - rx)}" y="${f1(cy - ry)}" width="${f1(rx * 2)}" height="${f1(ry * 2)}" rx="${f1(ry)}"/><rect class="hit" x="${f1(cx - rx)}" y="${f1(cy - ry)}" width="${f1(rx * 2)}" height="${f1(ry * 2)}"/>`;
    if (!shared) g += `<path class="ring${soft}${cls}"${da} d="${capsule(cx, cy, rx, ry, m.id * 7 + p, upR || dnR ? sw * .05 : 99)}"/>`;   // two marks on the same words share one loop
    for (const r of (m.span || []).filter(r => r && r.p === p)) g += `<rect class="hl" x="${f1(r.x - 1)}" y="${f1(r.y + r.h * .1)}" width="${f1(r.w + 2)}" height="${f1(r.h * .86)}"/>`;
    g += tag;
    const note = noteFor(m);
    if (note && notes < 9) {
      const nw = note.length * fs * .4, right = cx + rx + fs * .35;
      let nx = null, ny = cy + fs * .32;
      // a bracket down the right margin (a fill mark) on this stretch of the page: the note ends before it
      const fm = ms.find(o => o.fill && o.fill.p === p && ny > o.fill.y0 - fs && ny < Math.max(o.fill.y0 + 40, o.fill.y1) + fs);
      if (right + nw < (fm ? W - Math.max(18, W * .05) - 9 : W - 3)) nx = right;
      else if (m.kind === 'doc') { nx = Math.min(W - nw - 4, cx + rx - nw); ny = cy - ry - fs * .25; }
      if (nx != null && !noteBoxes.some(o => Math.abs(o.y - ny) < fs * .9 && nx < o.x + o.w && nx + nw > o.x)) {
        noteBoxes.push({ x: nx, y: ny, w: nw }); notes++;
        g += `<text class="pnote${anim ? ' fade' : ''}" x="${f1(nx)}" y="${f1(ny)}" style="font-size:${f1(fs)}px${d ? `;--d:${(d + .45).toFixed(2)}s` : ''}" transform="rotate(-3 ${f1(nx)} ${f1(ny)})">${esc(note)}</text>`;
      }
    }
    out.push(g + '</g>');
  }
  const brk = G.doc.kind === 'docx' && pg.h > 1150 ? `<line class="pbreak" x1="0" x2="${W}" y1="1123" y2="1123"/><text class="pbreak-t" x="${W - 10}" y="1117" style="font-size:${f1(fs * .62)}px">Page 2 starts here</text>` : '';
  return `<svg class="ov" viewBox="0 0 ${f1(pg.w)} ${f1(pg.h)}" style="--sw:${f1(sw)}" aria-hidden="true">${brk}${out.join('')}</svg>`;
}
async function drawPages(anim) {
  const host = $('#pages'), doc = G.doc, tok = G.tok = {};
  host.innerHTML = '';
  for (let i = 0; i < doc.pages.length; i++) {
    const pg = doc.pages[i], box = document.createElement('div');
    box.className = 'page ' + doc.kind; box.dataset.p = i; box.style.aspectRatio = `${pg.w} / ${pg.h}`;
    if (doc.pages.length > 1) box.innerHTML = `<span class="pno">Page ${i + 1} of ${doc.numPages}</span>`;
    host.append(box);
    if (doc.kind === 'pdf') {
      const S = Math.min(3, Math.max(1.75, (devicePixelRatio || 1) * 1.5)), vp = pg.page.getViewport({ scale: S }), cv = document.createElement('canvas');
      cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height); box.append(cv);
      try { await pg.page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; } catch (e) { console.warn(e); }
      if (tok !== G.tok || !G.R) return;
    } else {
      const sc = document.createElement('div'); sc.className = 'dscale'; sc.style.width = pg.w + 'px'; sc.append(pg.el); box.append(sc);
      const fit = () => { sc.style.transform = `scale(${box.clientWidth / pg.w})`; };
      fit(); new ResizeObserver(fit).observe(box);
    }
    box.insertAdjacentHTML('beforeend', overlay(i, pg, anim));
    if (anim) $$('.draw', box).forEach(el => { try { el.style.setProperty('--len', Math.ceil(el.getTotalLength() + 2)); } catch {} });
  }
  if (G.sel) select(G.sel, null);
}

/* ---- selecting a mark: the circle and the list item light up together ---- */
function select(id, from) {
  G.sel = id;
  $$('.mi').forEach(li => { const on = +li.dataset.m === id; li.classList.toggle('on', on); li.setAttribute('aria-expanded', String(on)); });
  $$('.ov .mk').forEach(g => { g.classList.toggle('on', +g.dataset.m === id); g.classList.toggle('dim', id != null && +g.dataset.m !== id); });
  if (id == null || !from) return;
  if (from === 'page') {
    const li = $(`.mi[data-m="${id}"]`), list = $('#mlist');
    if (!li) { G.filter = 'all'; $$('[data-mt]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.mt === 'all'))); list.innerHTML = listHTML(); return select(id, from); }
    if (list.scrollHeight > list.clientHeight + 4) list.scrollTo({ top: li.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 8, behavior: RM() ? 'auto' : 'smooth' });
    else li.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' });
  } else {
    const g = $(`.ov .mk[data-m="${id}"]`); if (!g) return;
    const r = g.getBoundingClientRect(), top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) + 70;
    if (r.top < top || r.bottom > innerHeight - 20) scrollBy({ top: r.top - (innerHeight + top) / 2 + r.height / 2, behavior: RM() ? 'auto' : 'smooth' });
  }
}
function setFilter(k) {
  G.filter = k;
  $$('[data-mt]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.mt === k)));
  $('#mlist').innerHTML = listHTML(); $('#mlist').scrollTop = 0;
  $$('.ov .mk').forEach(g => { const m = G.R.marks.find(x => x.id === +g.dataset.m); g.classList.toggle('off', !inTab(m, k)); });
  if (G.sel && !inTab(G.R.marks.find(x => x.id === G.sel), k)) select(null);
  else if (G.sel) select(G.sel, null);
}

/* section tabs follow the scroll */
let spyObs;
function spy() {
  spyObs?.disconnect();
  spyObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('[data-jump]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.jump === e.target.id))); }), { rootMargin: '-45% 0px -50% 0px' });
  ['cvsec', 'stand', 'mailsec'].forEach(id => { const el = $('#' + id); if (el) spyObs.observe(el); });
}

/* ---- the cold-email composer ---- */
function toggleCompose(btn) {
  const n = btn.dataset.mw, row = btn.closest('.erow'), open = $('.compose');
  if (open) { saveDraft(); const was = open.dataset.for; open.closest('.erow').classList.remove('on'); $('[aria-expanded=true][data-mw]')?.setAttribute('aria-expanded', 'false'); open.remove(); if (was === n) return; }
  const b = BOUTIQUES.find(x => x.n === n), d = G.drafts[n] || draftFor(b, G.M, G.R);
  row.classList.add('on'); btn.setAttribute('aria-expanded', 'true');
  row.insertAdjacentHTML('beforeend', composeHTML(b, d));
  $('#cb').focus({ preventScroll: true });
}
function saveDraft() { const c = $('.compose'); if (c) G.drafts[c.dataset.for] = { ...(G.drafts[c.dataset.for] || draftFor(BOUTIQUES.find(x => x.n === c.dataset.for), G.M, G.R)), subj: $('#cs').value, body: $('#cb').value }; }
function openMail(n) {
  saveDraft(); const b = BOUTIQUES.find(x => x.n === n), d = G.drafts[n];
  const enc = s => encodeURIComponent(s.replace(/\r?\n/g, '\r\n'));
  const a = document.createElement('a'); a.href = `mailto:${b.email}?subject=${enc(d.subj)}&body=${enc(d.body)}`; a.click();
  toast(/\[[^\]]+\]/.test(d.body) ? 'Opening your email app. Fill in the [brackets] before you send.' : 'Opening your email app');
}

/* ---- events ---- */
document.addEventListener('click', e => {
  if (e.target.closest('#protoX')) { $('#proto').remove(); store.set({ protoHidden: 1 }); return; }
  if (current !== 'cv') return;
  const t = e.target; let x;
  if ((x = t.closest('[data-aimc]'))) { G.aim = x.dataset.aimc; store.set({ aim: G.aim }); $$('[data-aimc]').forEach(c => c.setAttribute('aria-pressed', String(c === x))); return; }
  if ((x = t.closest('[data-g="print"]'))) return printReview();
  if ((x = t.closest('[data-g="zoom"]'))) { const on = x.closest('.pgw').classList.toggle('zoom'); x.setAttribute('aria-pressed', String(on)); x.textContent = on ? 'Zoom Out' : 'Zoom In'; return; }
  if ((x = t.closest('[data-g="new"]'))) { Object.assign(G, { doc: null, R: null, M: null, err: '', sel: null, tok: {} }); swap(() => { renderUpload(); toTop(); }); return; }
  if ((x = t.closest('[data-jump]'))) { goTo($('#' + x.dataset.jump), ($('.abar')?.offsetHeight || 0) - 24); return; }
  if ((x = t.closest('[data-mt]'))) return setFilter(x.dataset.mt);
  if ((x = t.closest('[data-copy]'))) { const m = G.R.marks.find(m => m.id === +x.dataset.copy); return copyText(m.rewrite, x); }
  if ((x = t.closest('.mi[data-m]'))) { if (t.closest('.mx') && x.classList.contains('on')) return; const id = +x.dataset.m; return select(G.sel === id ? null : id, 'list'); }
  if ((x = t.closest('.ov .mk'))) return select(+x.dataset.m, 'page');
  if ((x = t.closest('[data-rt]'))) { G.rtab = x.dataset.rt; $('#rolesBox').innerHTML = renderRoles(G.M, G.rtab); return; }
  if ((x = t.closest('[data-mf]'))) { saveDraft(); G.mf = x.dataset.mf; $('#mailBox').innerHTML = renderMail(G.M, G.mf, G.me, G.mall); return; }
  if ((x = t.closest('[data-mall]'))) { saveDraft(); G.mall = true; $('#mailBox').innerHTML = renderMail(G.M, G.mf, G.me, G.mall); $$('#mailBox .erow').slice(8).forEach((r, i) => { r.style.setProperty('--i', i % 8); r.classList.add('ml-in'); }); return; }
  if ((x = t.closest('[data-mcopy]'))) return copyText(x.dataset.mcopy, x);
  if ((x = t.closest('[data-mw]'))) return toggleCompose(x);
  if ((x = t.closest('[data-msend]'))) return openMail(x.dataset.msend);
  if ((x = t.closest('[data-mcopyall]'))) { saveDraft(); const d = G.drafts[x.dataset.mcopyall]; return copyText(`Subject: ${d.subj}\n\n${d.body}`, x); }
  if (G.sel && t.closest('.page') && !t.closest('.mk')) select(null);
});
document.addEventListener('change', e => {
  if (current !== 'cv') return;
  if (e.target.id === 'cvIn' && e.target.files[0]) runCV(e.target.files[0]);
  if (e.target.matches('[data-me]')) { saveDraft(); G.me = e.target.checked; $('#mailBox').innerHTML = renderMail(G.M, G.mf, G.me, G.mall); }
  if (e.target.id === 'aimSel') {
    G.aim = e.target.value; store.set({ aim: G.aim }); G.M = marketOf(G.doc, G.aim); G.rtab = G.aim !== 'IB' ? 'aim' : 'target';
    $('#standBox').innerHTML = renderStand(G.M); $('#rolesBox').innerHTML = renderRoles(G.M, G.rtab); requestAnimationFrame(drawLadderArrow);
  }
});
document.addEventListener('keydown', e => {
  if (current !== 'cv') return;
  const t = e.target;
  if (t.id === 'drop' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('#cvIn').click(); }
  if (t.matches?.('.mi[data-m]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = +t.dataset.m; select(G.sel === id ? null : id, 'list'); }
  if (e.key === 'Escape' && G.sel) select(null);
});
/* drop a file anywhere on the page: on the drop zone, or on the marked-up CV to start again with a new one */
for (const ev of ['dragenter', 'dragover']) document.addEventListener(ev, e => { if (current !== 'cv' || ![...(e.dataTransfer?.types || [])].includes('Files')) return; e.preventDefault(); $('#drop')?.classList.add('over'); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget || e.relatedTarget === document.documentElement) $('#drop')?.classList.remove('over'); });
document.addEventListener('drop', e => {
  if (current !== 'cv') return;
  e.preventDefault(); $('#drop')?.classList.remove('over');
  const f = e.dataTransfer?.files[0]; if (f) runCV(f);
});
document.addEventListener('mouseover', e => {
  if (current !== 'cv') return;
  const g = e.target.closest?.('.ov .mk, .mi[data-m]'); const id = g ? +g.dataset.m : null;
  if (id === G.hot) return; G.hot = id;
  $$('.prep .hot').forEach(x => x.classList.remove('hot'));
  if (id) $$(`.ov .mk[data-m="${id}"], .mi[data-m="${id}"]`).forEach(x => x.classList.add('hot'));
});
if (store.get().protoHidden) $('#proto')?.remove();

/* ---- the bullet checker: one bullet, checked as it's typed with the rules the full review uses (checkOne in cvreview.js).
   On the upload page it stands alone; in the side panel it opens under a mark's rewrite, so you can check your own version. ---- */
const BL_ROWS = [
  ['verb', 'Starts with what you did', ['opener', 'passive']],
  ['num', 'Has a number', ['num', 'buried']],
  ['res', 'Says what it led to', ['result']],
  ['own', 'Shows which part was yours', ['fp', 'claim']],
  ['plain', 'Plain, specific words', ['vague', 'acro', 'sector']],
  ['tense', 'Right tense', ['tense']],
  ['len', 'One point, under two lines', ['long', 'thin', 'split', 'again']],
];
const BL_EX = [['A weak one', 'Assisted in preparing pitch books for clients'], ['A vague one', 'Was responsible for managing the club’s social media and various events'],
  ['A strong one', 'Built a DCF for the S$45m sale of a logistics firm, used by the MD to set the asking price']];
function blHTML(id, text = '', o = {}) {
  return `<div class="bl${o.compact ? ' bl-sm' : ''}" data-bl="${id}"${o.fin != null ? ` data-fin="${o.fin ? 1 : 0}"` : ''}>
<div class="bl-l"><label class="bl-lab" for="${id}">${o.compact ? 'Your version' : 'Your bullet'}</label>
<textarea id="${id}" class="bl-in" rows="2" spellcheck="true"${o.seed ? ' data-seed="1"' : ''} placeholder="${o.compact ? 'Fill in the brackets, then check it' : 'Paste one bullet from your CV'}">${esc(text)}</textarea>
<div class="bl-row"><label class="bl-tg"><input type="checkbox" data-blnow${o.now ? ' checked' : ''}><span>I’m still in this role</span></label>${o.compact ? '' : `<span class="bl-ex"><span>Or try</span>${BL_EX.map(([l], i) => `<button type="button" class="linkbtn" data-blex="${i}">${l}</button>`).join('')}</span>`}</div>
<div class="bl-cv" aria-hidden="true"></div><div class="bl-tryw"></div></div>
<div class="bl-out" aria-live="polite"></div></div>`;
}
function blRings(t, r) {
  const rxs = [r.m ? WEAK : null, /\b(I|me|my|we|our)\b/, ...FLUFF.map(f => f[0]), SKILL_CLAIM].filter(Boolean), hits = [];
  for (const rx of rxs) { const x = new RegExp(rx.source, rx.flags.replace('g', '')).exec(t); if (x && x[0].trim() && !hits.some(h => x.index < h[1] && x.index + x[0].length > h[0])) hits.push([x.index, x.index + x[0].trimEnd().length]); }
  hits.sort((a, b) => a[0] - b[0]); let o = '', at = 0;
  for (const [a, b] of hits) { o += esc(t.slice(at, a)) + `<mark>${esc(t.slice(a, b))}</mark>`; at = b; }
  return [o + esc(t.slice(at)), hits.length];
}
function blRun(root, typing = false) {
  const t = $('.bl-in', root).value, fin = root.dataset.fin ? root.dataset.fin === '1' : DEALISH.test(t) || FIN.test(t);
  const r = checkOne(t, { past: !$('[data-blnow]', root).checked, fin }), out = $('.bl-out', root), cv = $('.bl-cv', root);
  root._r = r;
  if (r.kind === 'none') { out.innerHTML = `<p class="bl-empty">The checks fill in as you type.</p><ul class="bl-list">${BL_ROWS.map(([, l]) => `<li class="wait"><i aria-hidden="true"></i><div><b>${l}</b></div></li>`).join('')}</ul>`; cv.innerHTML = ''; cv.dataset.sig = ''; return; }
  const rows = BL_ROWS.map(([k, label, ks]) => {
    const hit = r.iss.find(i => ks.includes(i.k)), wait = !hit && k === 'res' && !r.hasNum;
    return { st: hit ? (hit.fix ? 'bad' : 'meh') : wait ? 'wait' : 'ok', h: hit ? hit.title : label, p: hit ? hit.why : wait ? 'Add a number first, then say who used the work or what it changed.' : '' };
  });
  const pass = rows.filter(x => x.st === 'ok').length, top = r.iss[0];
  const V = { fix: ['Must Fix', 'Fix the red lines before this goes on your CV.'], soft: ['Worth Fixing', 'Fine to send. The amber lines would make it stronger.'],
    good: ['Strong', r.hasNum ? goodNote(r.t, true)[1] : 'Clear and specific.'] }[r.kind];
  // drawn once, then updated in place as you type, so only the icons and the counts move
  if (!$('.bl-v', out)) out.innerHTML = `<div class="bl-v"><span class="bl-chip"></span><span class="bl-n"></span></div><span class="bl-segs" aria-hidden="true">${rows.map(() => '<i></i>').join('')}</span><p class="bl-vt"></p>
<ul class="bl-list">${rows.map((x, j) => `<li style="--j:${j}"><i aria-hidden="true"></i><div><b></b><p></p></div></li>`).join('')}</ul>`;
  $('.bl-v', out).className = 'bl-v ' + r.kind; $('.bl-chip', out).textContent = V[0]; $('.bl-n', out).innerHTML = `<b>${pass}</b> of ${rows.length} checks pass`; $('.bl-vt', out).textContent = V[1];
  $$('.bl-segs i', out).forEach((i, j) => { i.className = rows[j].st; });
  $$('.bl-list li', out).forEach((li, j) => { const x = rows[j], q = $('p', li); li.className = x.st; $('b', li).textContent = x.h; q.textContent = x.st === 'ok' ? '' : x.p; q.hidden = !q.textContent; });
  const tw = $('.bl-tryw', root), rw = r.rewrite && r.rewrite !== r.t ? r.rewrite : '';
  if (tw.dataset.rw !== rw) { tw.dataset.rw = rw; tw.innerHTML = rw ? `<div class="bl-try"><b>Try this</b><p>${tryHTML(rw)}</p><div class="bl-ta"><button type="button" class="btn sm ghost" data-bluse>Use This</button><button type="button" class="btn sm ghost" data-blcopy><i class="ic ic-copy" aria-hidden="true"></i> Copy</button></div></div>` : ''; }
  // the bullet as it reads on the page, with the pen marks the full review would draw; while you type they wait for a pause
  clearTimeout(root._cvT);
  const draw = () => {
    const [html, n] = blRings(r.t, r), cls = r.kind === 'good' ? 'ok' : r.kind === 'fix' ? 'bad' : 'meh', note = top && cls !== 'ok' ? `<em>${esc(top.pen)}</em>` : '';
    const sig = cls + html + note; if (cv.dataset.sig === sig) return; cv.dataset.sig = sig;
    cv.innerHTML = `<p class="bl-cvh">How it reads on your CV</p><p class="bl-cvl ${cls}${n ? ' rings' : ''}"><span>${n ? html.replace('</mark>', note + '</mark>') : html}</span>${n ? '' : note}</p>`;
  };
  if (typing && cv.dataset.sig) root._cvT = setTimeout(draw, 450); else draw();
}
const blGrow = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
document.addEventListener('focusin', e => { const ta = e.target.closest?.('.bl-in[data-seed]'); if (ta) { delete ta.dataset.seed; requestAnimationFrame(() => ta.select()); } });
document.addEventListener('input', e => { const ta = e.target.closest?.('.bl-in'); if (ta) { blGrow(ta); blRun(ta.closest('.bl'), true); } });
document.addEventListener('change', e => { if (e.target.matches?.('[data-blnow]')) blRun(e.target.closest('.bl')); });
document.addEventListener('click', e => {
  const t = e.target, root = t.closest?.('.bl'); let x;
  if ((x = t.closest?.('[data-blopen]'))) {
    e.stopPropagation(); const m = G.R.marks.find(m => m.id === +x.dataset.blopen), li = x.closest('.mi'), old = $('.bl', li);
    if (old) { old.remove(); x.setAttribute('aria-expanded', 'false'); return; }
    x.insertAdjacentHTML('afterend', blHTML('bl' + m.id, m.rewrite, { compact: true, fin: !!m.fin, now: !(m.b && m.b.entry && m.b.entry.past) }));
    x.setAttribute('aria-expanded', 'true'); const nb = $('.bl', li), ta = $('.bl-in', nb); blGrow(ta); blRun(nb); ta.focus(); const k = ta.value.indexOf('['); if (k >= 0) ta.setSelectionRange(k, ta.value.indexOf(']', k) + 1);
    return;
  }
  if (!root) return;
  e.stopPropagation();
  const ta = $('.bl-in', root);
  if ((x = t.closest('[data-blex]'))) { ta.value = BL_EX[+x.dataset.blex][1]; blGrow(ta); blRun(root); ta.focus(); return; }
  if (t.closest('[data-bluse]') && root._r) { ta.value = root._r.rewrite; blGrow(ta); blRun(root); ta.focus(); const k = ta.value.indexOf('['); if (k >= 0) ta.setSelectionRange(k, ta.value.indexOf(']', k) + 1); return; }
  if ((x = t.closest('[data-blcopy]')) && root._r) copyText(root._r.rewrite, x);
}, true);

/* the library and the tools: their own block, since they reuse a few names from the quiz and CV code */
{
/* ============ Resource Library ============
   #library                 learning path (the course, from applying to the final round)
   #library/questions[/t]   question bank, filtered by topic, path and level
   #library/q/<id>          one question, opened
   #library/practice[/mock] flashcards from the current filters (or a mock interview of up to 12 cards)
   #library/guides          guides
   #library/guide/<slug>    one guide
   #tools[/x] Technicals Practice, its own page built from this file: three-statement walk, DCF sandbox,
                            accretion and dilution, paper LBO, mental maths drill (#library/tools redirects there)
   #library/templates[/x]   models, CV, emails
   Progress (ticks, card ratings, chosen track) stays in this browser under store().lib.
   Laid out as offr-sg.com's Job Tracker: section tabs with counts, a column on the left, a ruled list of rows on the right. */

const LBP = { IB: 'Investment Banking', PE: 'Private Equity', VC: 'Venture Capital', ER: 'Equity Research', ST: 'Sales & Trading', AM: 'Hedge Funds & Asset Management', PB: 'Private Banking & Wealth' };
const LBT = [...new Set(QUESTIONS.map(q => q.topic))];
const LVL = ['', 'Core', 'Standard', 'Stretch'];
const QBY = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
const GBY = Object.fromEntries(GUIDES.map(g => [g.slug, g]));
const tslug = t => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const TBY = Object.fromEntries(LBT.map(t => [tslug(t), t]));
const lib = () => ({ done: {}, rate: {}, ...(store.get().lib || {}) });
const libSet = p => store.set({ lib: { ...lib(), ...p } });
const aim0 = () => { const a = store.get().aim; return LBP[a] ? a : 'all'; };
const LF = { topic: '', path: aim0(), level: 0, s: '', r: '', all: {} };
const kb = n => n < 1024 ? n + ' B' : Math.round(n / 1024) + ' KB';
const go = (sel, root = document) => { void document.body.offsetHeight; $$(sel, root).forEach(e => e.classList.add('go')); };   // flush styles first, so the bars grow from zero
const fitsPath = (q, p) => p === 'all' || q.paths.includes('all') || q.paths.includes(p);

/* ---------- the course ---------- */
const COURSE = [
  { n: '01', t: 'Get Ready to Apply', d: 'When firms hire, how to find the ones that never come to campus, and the CV and emails you’ll send them.', items: [
    { k: 'guide', ref: 'recruiting-timeline' }, { k: 'guide', ref: 'firms-off-career-fairs' },
    { k: 'tpl', ref: 'cv', t: 'Rewrite your CV on the template', m: 40 }, { k: 'tpl', ref: 'emails', t: 'Adapt two cold emails and a LinkedIn note', m: 20 },
    { k: 'topic', ref: 'Fit and Story' }] },
  { n: '02', t: 'Accounting', d: 'Most technical rounds start here. Move any change through all three statements without notes.', items: [
    { k: 'topic', ref: 'Accounting' }, { k: 'tool', ref: 'walk', t: 'Walk six changes through the three statements', m: 15 }, { k: 'topic', ref: 'Enterprise and Equity Value' }] },
  { n: '03', t: 'Valuation', d: 'Multiples, then the DCF. Work through the worked model before you try the blank one.', items: [
    { k: 'topic', ref: 'Valuation and Multiples' }, { k: 'topic', ref: 'DCF and WACC' }, { k: 'tool', ref: 'dcf', t: 'Move the DCF inputs and explain each change', m: 15 },
    { k: 'tpl', ref: 'dcf', t: 'Trace the worked DCF, then fill in the blank one', m: 60 }] },
  { n: '04', t: 'Deals', d: 'How M&A and buyouts work, and the paper LBO most PE interviews include.', items: [
    { k: 'topic', ref: 'M&A' }, { k: 'topic', ref: 'LBO and Private Equity' },
    { k: 'tool', ref: 'accrete', t: 'Answer the three accretion questions out loud', m: 10 }, { k: 'tool', ref: 'paper-lbo', t: 'Run three paper LBOs on the worksheet', m: 20 }, { k: 'tpl', ref: 'lbo', t: 'Rebuild the LBO from the blank template', m: 90 }] },
  { n: '05', t: 'Your Track', d: 'Pick the area you’re applying to. You can change it at any time.', track: true },
  { n: '06', t: 'Final Round', d: 'Cases, numbers under pressure, and a timed mock interview drawn from your track.', items: [
    { k: 'topic', ref: 'Mini Cases' }, { k: 'topic', ref: 'Mental Maths and Probability' }, { k: 'tool', ref: 'maths', t: 'Beat your mental maths score twice', m: 10 },
    { k: 'mock', ref: 'mock', t: 'Mock interview, out loud', m: 25 }] },
];
const TRACKS = {
  IB: [{ k: 'guide', ref: 'boutique-ib-week-one' }, { k: 'topic', ref: 'Deal Experience' }, { k: 'topic', ref: 'Credit and Leveraged Finance' }],
  PE: [{ k: 'guide', ref: 'pe-vs-vc' }, { k: 'topic', ref: 'Deal Experience' }, { k: 'topic', ref: 'Credit and Leveraged Finance' }],
  VC: [{ k: 'guide', ref: 'pe-vs-vc' }, { k: 'topic', ref: 'Venture Capital' }],
  ER: [{ k: 'guide', ref: 'first-stock-pitch' }, { k: 'topic', ref: 'Stock Pitch and Research' }],
  ST: [{ k: 'guide', ref: 'sales-trading-basics' }, { k: 'topic', ref: 'Markets and Fixed Income' }, { k: 'tool', ref: 'maths', t: 'Run the mental maths drill until you clear 20', m: 15 }],
  AM: [{ k: 'guide', ref: 'hedge-fund-pitch' }, { k: 'topic', ref: 'Stock Pitch and Research' }, { k: 'topic', ref: 'Markets and Fixed Income' }],
  PB: [{ k: 'guide', ref: 'private-banking-analyst' }, { k: 'topic', ref: 'Private Banking' }, { k: 'topic', ref: 'Markets and Fixed Income' }],
};
const track = () => { const t = lib().track; return TRACKS[t] ? t : (TRACKS[aim0()] ? aim0() : 'IB'); };
const itemId = it => it.k + ':' + it.ref;
const topicQs = t => QUESTIONS.filter(q => q.topic === t);
function itemInfo(it) {
  if (it.k === 'guide') { const g = GBY[it.ref]; return { t: g.title, m: +g.mins, href: '#library/guide/' + it.ref, meta: ['Guide', `${g.mins} min read`] }; }
  if (it.k === 'topic') { const qs = topicQs(it.ref), r = lib().rate, n = qs.filter(q => r[q.id]).length;
    return { t: it.ref + ' Questions', m: qs.length * 3, href: '#library/questions/' + tslug(it.ref), meta: [plural(qs.length, 'question'), `${n} practised`, `${qs.length * 3} min`], auto: qs.length && n === qs.length }; }
  if (it.k === 'mock') return { t: tc(it.t), m: it.m, href: '#library/practice/mock', meta: ['Practice', `${it.m} min`] };
  if (it.k === 'tool') return { t: tc(it.t), m: it.m, href: '#tools/' + it.ref, meta: ['Tool', `${it.m} min`] };
  return { t: tc(it.t), m: it.m, href: '#library/templates/' + it.ref, meta: ['Template', `${it.m} min`] };
}
const isDone = it => !!lib().done[itemId(it)] || !!itemInfo(it).auto;
/* the interactive tools (tool-*.js, each in its own script tag, registers itself here); a course item for a tool that didn't load is left out */
const TOOLS = [];
const live = it => it.k !== 'tool' || TOOL_IDS.includes(it.ref);
const its = c => (c.track ? TRACKS[track()] : c.items).filter(live);
const allItems = () => COURSE.flatMap(its);

/* ---------- templates ---------- */
const TPL = {
  dcf: { t: 'DCF Model', files: ['Offr-DCF-Template-Worked.xlsx', 'Offr-DCF-Template-Blank.xlsx'],
    d: 'A five-year DCF for a made-up Singapore company, with Bear, Base and Bull cases run from one switch, a WACC build from peer betas, both terminal value methods and two sensitivity tables.',
    tabs: ['Control Sheet: case switch, key outputs and checks', 'Operating Build: drivers by case', 'WACC: peer betas, unlevered and relevered', 'DCF: free cash flow to value per share', 'Sensitivity: WACC against g and exit multiple', 'Sources: where each input comes from'] },
  lbo: { t: 'LBO Model', files: ['Offr-LBO-Template-Worked.xlsx', 'Offr-LBO-Template-Blank.xlsx'],
    d: 'A five-year buyout with sources and uses, a term loan with a cash sweep, senior notes, returns at exit and three sensitivity grids.',
    tabs: ['Control Sheet: case switch, key outputs and checks', 'Operating Build: drivers by case', 'LBO: sources and uses, debt schedule, returns', 'Returns: value bridge and IRR and MOIC grids', 'Sources: where each input comes from'] },
  cv: { t: 'One-Page CV', files: ['Offr-CV-Template.docx'],
    d: 'A one-column, one-page A4 format: Garamond, dates on the right, rules under each heading. Every bracket shows what goes there.' },
};
const EMAILS = [
  { id: 'cold', t: 'Cold email to a boutique', when: 'When the firm publishes an address but no open role.', sub: 'Internship enquiry: [Name], [University] (graduating [2028])',
    b: `Dear [Firm] team,

I’m a [second-year] [Accountancy] student at [SMU], and I’d like to ask whether [Firm] could take an intern from [10 May] to [13 August 2027].

I read that [Firm] advised [Company] on its [S$__m] sale to [Buyer] in [October], and I’d like to work on deals like it. Last summer I interned in [team] at [firm], where I [updated the comps for two sell-side mandates].

My CV is attached. I’d be glad to take a short call or a test.

Best regards,
[Name]
[Phone] | [Email]` },
  { id: 'follow', t: 'Follow-up, one week later', when: 'Reply on the same thread. Send it once, then stop.', sub: 'Re: Internship enquiry: [Name], [University]',
    b: `Dear [Firm] team,

I’m following up on my email below. I’m still keen to intern at [Firm] from [10 May] to [13 August 2027], and I’ve attached my CV again.

Best regards,
[Name]` },
  { id: 'li-alum', t: 'LinkedIn note to an alum', when: 'A connection request. LinkedIn keeps connection notes short, so ask one thing.', note: true,
    b: `Hi [Name], I’m a [Year 2] [Finance] student at [SMU]. I saw you moved from [Big 4 deals] to [Firm]. Could I ask you two questions about that move on a 15-minute call? [Your name]` },
  { id: 'li-analyst', t: 'LinkedIn note to an analyst', when: 'Before you apply, to someone in the team you want to join.', note: true,
    b: `Hi [Name], I’m applying to [Firm]’s [summer] programme and read about the [Company] deal your team advised on. Would you have 15 minutes to tell me what the analyst work is like? [Your name]` },
  { id: 'coffee-thanks', t: 'Thank-you after a coffee chat', when: 'Within a day. Mention one thing you’ll act on.', sub: 'Thank you, [Name]',
    b: `Hi [Name],

Thank you for your time today. Your point about [reading the last three deal announcements before an interview] was useful, and I’ll do that for [Firm] this week.

If it’s all right, I’ll let you know how my application goes.

Best regards,
[Name]` },
  { id: 'int-thanks', t: 'Thank-you after an interview', when: 'Same day, short, to the person who arranged the interview.', sub: 'Thank you: [Role] interview, [Date]',
    b: `Dear [Name],

Thank you for arranging my interview today with [Interviewer names]. I enjoyed the discussion on [the logistics sell-side case], and it confirmed that I’d like to join [Team].

Please let me know if you need anything further from me.

Best regards,
[Name]` },
  { id: 'extend', t: 'Asking for more time on an offer', when: 'Ask early, give a reason and a date, and keep it short.', sub: '[Role] offer: [Name]',
    b: `Dear [Name],

Thank you for the offer to join [Firm] as a [Role]. I’m very pleased to receive it.

I’m finishing another process and expect an outcome by [date]. Would it be possible to give you my answer by [date]? I want to make the decision properly.

Best regards,
[Name]` },
  { id: 'decline', t: 'Declining an offer', when: 'Decline as soon as you’ve decided. Firms remember how you leave.', sub: '[Role] offer: [Name]',
    b: `Dear [Name],

Thank you for the offer to join [Firm] and for the time your team spent with me. After careful thought, I’ve decided to accept another offer, so I must decline.

I enjoyed meeting the team and hope our paths cross again.

Best regards,
[Name]` },
];
/* ---------- small renderers ---------- */
const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
function fmt(t) {
  return t.split(/\n\s*\n/).map(b => {
    const L = b.split('\n');
    if (L[0].startsWith('|')) {
      const rows = L.filter(l => !/^\|[\s|:-]+\|$/.test(l)).map(l => l.replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      return `<div class="lb-tbl" tabindex="0"><table><thead><tr>${rows[0].map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    const k = L.findIndex(l => l.startsWith('- '));
    if (k >= 0 && L.slice(k).every(l => l.startsWith('- '))) return (k ? `<p>${L.slice(0, k).map(inl).join('<br>')}</p>` : '') + `<ul>${L.slice(k).map(l => `<li>${inl(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p>${L.map(inl).join('<br>')}</p>`;
  }).join('');
}
const marks = s => esc(s).replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>');
const RATE = { got: 'Got it', shaky: 'Shaky', miss: 'Missed' };
const LVLD = ['Every question', 'Know these cold', 'Expected in technical rounds', 'Final rounds and the buy side'];
const tt = q => `<dl class="lb-tt"><div><dt>What they’re testing</dt><dd>${esc(q.test)}</dd></div><div><dt>Common mistake</dt><dd>${esc(q.trap)}</dd></div></dl>`;
const tplName = t => t === 'paper-lbo' ? 'Paper LBO worksheet' : t === 'cv' ? 'CV template' : t.toUpperCase() + ' template';
const practised = () => Object.keys(lib().rate).filter(id => QBY[id]).length;

/* ---------- page shell, laid out as offr-sg.com's Job Tracker: the photo hero, a bar of section tabs that stays under
   the header (16px, counts beside them, one ink line that slides to the open tab), then each section as a column on the
   left (filters, progress or contents) and the ruled list on the right. Every row starts with a 48px tile, as the job
   rows start with a logo. ---------- */
const TABS = [['path', 'Learning Path'], ['questions', 'Questions'], ['practice', 'Practice'], ['guides', 'Guides'], ['templates', 'Templates']];
const tabHref = k => '#library' + (k === 'path' ? '' : '/' + k);
const NTPL = Object.keys(TPL).length + EMAILS.length;   // the three files and the emails
function badge(k) {
  if (k === 'path') { const its = allItems(); return `${its.filter(isDone).length}/${its.length}`; }
  if (k === 'questions') return QUESTIONS.length;
  if (k === 'practice') return practised() || '';
  if (k === 'guides') return GUIDES.length;
  return NTPL;
}
const badges = () => $$('[data-badge]').forEach(b => { b.textContent = badge(b.dataset.badge); });
const libHero = t => evhero('Resource Library', 'Interview questions with model answers, guides for recruiting in Singapore, and the models, CV and emails we’d use ourselves.', '', 'lb-hero' + (t && t !== 'path' ? ' slim' : ''));
function shell(tab) {
  if (!$('#lbBody')) {
    HOST().innerHTML = `<div id="lbHero"></div>
<div class="lb-tabbar"><div class="wrap"><nav class="lb-tabs" aria-label="Library sections">${TABS.map(([k, l]) => `<a href="${tabHref(k)}" data-tab="${k}">${l}<span class="badge" data-badge="${k}"></span></a>`).join('')}<i class="lb-tabind" aria-hidden="true"></i></nav></div></div>
<div class="band lb-band"><div class="wrap" id="lbBody"></div></div>`;
    $('.lb-tabs').addEventListener('scroll', navFade, { passive: true });
  }
  $$('.lb-tabs [data-tab]').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  // on a phone the tabs scroll: move only as far as it takes to show the open one whole
  const nav = $('.lb-tabs'), cur = $('[aria-current]', nav);
  if (cur) { const over = cur.offsetLeft + cur.offsetWidth - nav.clientWidth + 24; nav.scrollLeft = over > 0 ? over : 0; }
  badges(); navFade(); tabInd();
}
function tabInd() {
  const nav = $('.lb-tabs'), ind = nav && $('.lb-tabind', nav), cur = nav && $('[aria-current]', nav);
  if (!ind) return;
  if (!cur) { ind.style.opacity = 0; return; }
  const first = !ind.dataset.on;
  if (first) { ind.dataset.on = 1; ind.style.transition = 'none'; }
  ind.style.opacity = 1; ind.style.transform = `translateX(${cur.offsetLeft}px) scaleX(${cur.offsetWidth})`;
  if (first) { void ind.offsetWidth; ind.style.transition = ''; }
}
addEventListener('resize', () => { if ($('.lb-tabind')) { $('.lb-tabind').dataset.on = ''; tabInd(); spy(); } });
function navFade() {
  const n = $('.lb-tabs'); if (!n) return;
  n.classList.toggle('fl', n.scrollLeft > 2);
  n.classList.toggle('fr', n.scrollLeft + n.clientWidth < n.scrollWidth - 2);
}
function setHero(html) {
  const h = $('#lbHero');
  if (h.dataset.k === html.length + '') return;
  h.dataset.k = html.length + ''; h.innerHTML = html; reveal(h);
}
const barH = () => ($('.lb-tabbar') || {}).offsetHeight || 0;
// goTo adds the header and the page's scroll-padding; this lands a target just under the tab bar, with room above it
const under = (room = 24) => barH() + room - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
const tabTop = () => { const b = $('.lb-tabbar'); if (b && b.getBoundingClientRect().top <= topH() + 1) goTo($('.lb-band'), under(0)); };

/* small parts every section uses */
const lvTile = (q, r) => `<span class="lb-tile lv l${q.level}"${r ? ` data-r="${r}"` : ''} aria-hidden="true"><i></i><i></i><i></i></span>`;
const icTile = (ic, cls = '') => `<span class="lb-tile${cls ? ' ' + cls : ''}" aria-hidden="true"><i class="ic ${ic}"></i></span>`;
const phTile = ph => `<span class="lb-tile ph" style="--ph:var(--${ph})" aria-hidden="true"></span>`;
const meta = a => `<span class="jmeta">${a.filter(Boolean).map(m => typeof m === 'string' ? `<span>${esc(m)}</span>` : m.html).join('')}</span>`;
const opt = (name, val, label, n, on, pre = '') => `<label${n || on ? '' : ' class="off"'}><input type="radio" name="${name}" value="${esc(val)}"${on ? ' checked' : ''}${n || on ? '' : ' disabled'}>${pre}<span>${esc(label)}</span><small>${n}</small></label>`;
const head = (h, p) => `<div class="lb-mh"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div>`;
const ftoggle = `<button type="button" class="btn ghost ftoggle" data-ftoggle aria-expanded="false" aria-controls="lbF"><i class="ic ic-filter" aria-hidden="true"></i> Filters</button>`;
/* contents on the left that follow the reader: the section in view is marked, with a line that slides to it */
function spy() {
  const nav = $('.lb-mnav'); if (!nav) return;
  const all = $$('[data-spy]'); let cur = all[0] || null; for (const s of all) if (s.getBoundingClientRect().top < innerHeight * .4) cur = s;
  if (all.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = all[all.length - 1];   // at the foot of the page the last section counts as read
  let on = null; $$('a[data-jump]', nav).forEach(a => { const y = !!cur && a.dataset.jump === cur.id; a.classList.toggle('on', y); if (y) on = a; });
  const bar = $('.lb-mbar', nav);
  if (bar) { bar.style.opacity = on ? 1 : 0; if (on) bar.style.transform = `translateY(${on.offsetTop}px) scaleY(${on.offsetHeight})`; }
}

/* ---------- router ---------- */
VIEWS.library = (rest, changed) => {
  const [tab = 'path', arg] = rest;
  // the tools moved to their own page, Technicals Practice; old links still land on the right tool
  if (tab === 'tools' || (tab === 'templates' && arg === 'paper-lbo')) { location.replace('#tools' + (tab === 'tools' ? (arg ? '/' + arg : '') : '/paper-lbo')); return; }
  const draw = () => {
    const t = tab === 'q' ? 'questions' : tab === 'guide' ? 'guides' : TABS.some(x => x[0] === tab) ? tab : 'path';
    shell(t);
    if (tab === 'guide' && GBY[arg]) { renderGuide(GBY[arg]); return; }
    setHero(libHero(t));
    ({ path: renderPath, questions: renderQuestions, practice: renderPractice, tools: renderTools, guides: renderGuides, templates: renderTemplates })[t](tab === 'q' ? '#' + arg : arg);
    reveal($('#lbBody')); spy();
    document.title = (t === 'path' ? 'Resource Library' : TABS.find(x => x[0] === t)[1] + ' | Resource Library') + ' | Offr';
  };
  if (changed) { draw(); reveal(); }
  else { swap(draw); if (tab !== 'guide') tabTop(); }
};

/* ---------- learning path: progress and the six modules on the left, the next step and each module's list on the right ---------- */
let lineF = null;
const itTile = it => it.k === 'guide' ? phTile(GBY[it.ref].photo || 'p-nights') : it.k === 'topic' ? icTile('ic-q') : it.k === 'mock' || it.ref === 'maths' ? icTile('ic-clock') : it.k === 'tool' ? icTile('ic-tool') : icTile(it.ref === 'cv' || it.ref === 'emails' ? 'ic-doc' : 'ic-sheet');
function renderPath(keep) {
  const items = allItems(), N = items.length, done = items.filter(isDone).length, left = items.filter(it => !isDone(it));
  const nx = left[0], next = nx && itemInfo(nx), hrs = Math.max(1, Math.round(left.reduce((a, it) => a + itemInfo(it).m, 0) / 60));
  const f = (done / N).toFixed(3), from = keep && lineF != null ? lineF : null;
  const row = it => { const i = itemInfo(it), d = isDone(it), id = itemId(it);
    return `<li class="lb-it${d ? ' done' : ''}"><button type="button" class="lb-tick" data-tick="${esc(id)}" aria-pressed="${d}" aria-label="${d ? 'Done' : 'Mark done'}: ${esc(i.t)}"${i.auto ? ' disabled title="Ticks itself once you’ve rated every question"' : ''}></button>
<a href="${i.href}">${itTile(it)}<span class="lb-it-x"><b>${esc(i.t)}</b>${meta(i.meta)}</span><i class="ic ic-go" aria-hidden="true"></i></a></li>`; };
  const aside = `<aside class="lb-aside lb-prog" aria-label="Your progress" data-up><div><p class="lab">Your Progress</p><p class="lb-pnum"><b>${done}</b><span>of ${N} done</span></p>
<div class="lb-line${from != null ? ' go' : ''}" style="--f:${from != null ? from : f}"><i></i></div><p class="note">${left.length ? `About ${plural(hrs, 'hour')} of work left.` : 'All done.'}</p></div>
<nav class="lb-mnav" aria-label="Modules"><i class="lb-mbar" aria-hidden="true"></i>${COURSE.map(c => { const a = its(c), n = a.filter(isDone).length;
    return `<a href="#library" data-jump="mod-${c.n}"${n === a.length ? ' class="done"' : ''}><span>${c.n}</span>${c.t}<small>${n}/${a.length}</small></a>`; }).join('')}</nav></aside>`;
  const nextHTML = next ? `<div class="lb-next"><div class="lb-next-i">${itTile(nx)}<div><p class="lb-next-l">${done ? 'Up Next' : 'Start Here'}</p><a class="lb-next-t" href="${next.href}">${esc(next.t)}</a>${meta(next.meta)}</div></div>
<div class="lb-next-a"><a class="btn" href="${next.href}">${done ? 'Continue' : 'Start the Course'} <i class="ic ic-go" aria-hidden="true"></i></a></div></div>`
    : `<div class="lb-next"><div class="lb-next-i">${icTile('ic-check')}<div><p class="lb-next-l">Course Finished</p><p class="lb-next-t">Run the mock interview again the week before each interview.</p></div></div><div class="lb-next-a"><a class="btn" href="#library/practice/mock">Mock Interview <i class="ic ic-go" aria-hidden="true"></i></a></div></div>`;
  const mods = COURSE.map(c => { const a = its(c), n = a.filter(isDone).length;
    return `<section class="lb-mod${n === a.length ? ' done' : ''}" id="mod-${c.n}" data-spy>
<div class="lb-modh"><div><p class="lab">Module ${c.n}<span>${n} of ${a.length} done</span></p><h3>${c.t}</h3><p>${c.d}</p></div><span class="lb-msegs" aria-hidden="true">${a.map((it, j) => `<i${isDone(it) ? ' class="on"' : ''} style="--j:${j}"></i>`).join('')}</span></div>
${c.track ? `<fieldset class="lb-trk"><legend>Your track</legend><div class="fchecks">${Object.keys(TRACKS).map(k => `<label><input type="radio" name="lbTrack" value="${k}"${k === track() ? ' checked' : ''}><span>${LBP[k]}</span></label>`).join('')}</div></fieldset>` : ''}
<ul class="lb-its" data-up>${a.map(row).join('')}</ul></section>`; }).join('');
  $('#lbBody').innerHTML = `<div class="lb-app lb-lp">${aside}<div class="lb-main">
<div class="lb-mhw" data-up>${head('Six Modules, From Applying to the Final Round', 'Tick items off as you go. A question topic ticks itself once you’ve rated every card in it.')}</div><div class="lb-nextw" style="--ph:var(--${done ? 'p-nights' : 'p-student'})" data-up>${nextHTML}</div>
<div id="lbPlan" data-up>${planHTML()}</div>
${mods}</div></div>`;
  go('#lbPlan .lb-day');
  const line = $('.lb-line');
  if (from != null) requestAnimationFrame(() => line.style.setProperty('--f', f)); else go('.lb-line');
  if (!keep && done) countUp($('.lb-pnum b'), done, 900);
  lineF = f; badges(); spy();
}

/* ---------- questions: the Job Tracker's filter column (search, then radio lists with counts), and the ruled list ---------- */
function qMatch(q, skip, R) {
  const s = LF.s.trim().toLowerCase(), r = R[q.id];
  return (skip === 'topic' || !LF.topic || q.topic === LF.topic) && (skip === 'path' || fitsPath(q, LF.path)) && (skip === 'level' || !LF.level || q.level === LF.level)
    && (skip === 'rate' || !LF.r || (LF.r === 'none' ? !r : r === LF.r)) && (!s || (q.q + ' ' + q.a + ' ' + q.topic).toLowerCase().includes(s));
}
const filtered = skip => { const R = lib().rate; return QUESTIONS.filter(q => qMatch(q, skip, R)); };
function renderQuestions(arg) {
  if (arg && arg[0] !== '#') LF.topic = TBY[arg] || '';
  const open = arg && arg[0] === '#' ? arg.slice(1) : null;
  if (open && QBY[open]) { LF.topic = QBY[open].topic; if (!fitsPath(QBY[open], LF.path)) LF.path = 'all'; LF.level = 0; LF.s = ''; LF.r = ''; }
  $('#lbBody').innerHTML = `<div class="lb-app lb-fl">
<aside class="filters lb-aside" id="lbF" aria-label="Filter questions">
<div class="field"><label for="lbS">Search</label><input type="search" id="lbS" placeholder="WACC, goodwill, covenant" value="${esc(LF.s)}" autocomplete="off"></div>
<fieldset><legend>Path</legend><div class="fchecks" id="fPath"></div></fieldset>
<fieldset><legend>Level</legend><div class="fchecks" id="fLevel"></div></fieldset>
<fieldset><legend>Your Rating</legend><div class="fchecks" id="fRate"></div></fieldset>
<fieldset><legend>Topic</legend><div class="fchecks" id="fTopic"></div></fieldset>
<button type="button" class="linkbtn" data-freset id="lbReset">Clear filters</button></aside>
<div class="lb-main"><div data-up>${head('Interview Questions', 'Each answer is written the way you’d say it in the room, with what the interviewer is testing and the mistake most people make. Answer out loud before you open one. For what a firm asked in each round, <a href="#forum">search the Forum</a>.')}
<div class="listbar">${ftoggle}<p class="count" id="lbCount"></p><a class="btn sm" href="#library/practice" id="lbPrac">Practise These <i class="ic ic-go" aria-hidden="true"></i></a></div></div>
<div id="lbQs"></div></div></div>`;
  drawQs(open);
}
function drawFacets() {
  const R = lib().rate, P = filtered('path'), L = filtered('level'), T = filtered('topic'), Q = filtered('rate');
  $('#fPath').innerHTML = [['all', 'All Paths'], ...Object.entries(LBP)].map(([k, l]) => opt('lbPath', k, l, k === 'all' ? P.length : P.filter(q => fitsPath(q, k)).length, LF.path === k)).join('');
  $('#fLevel').innerHTML = ['All Levels', ...LVL.slice(1)].map((l, i) => opt('lbLevel', i, l, i ? L.filter(q => q.level === i).length : L.length, LF.level === i)).join('');
  $('#fRate').innerHTML = [['', 'Any'], ['none', 'Not Rated Yet'], ['miss', 'Missed'], ['shaky', 'Shaky'], ['got', 'Got It']].map(([k, l]) =>
    opt('lbRate', k, l, k ? Q.filter(q => k === 'none' ? !R[q.id] : R[q.id] === k).length : Q.length, LF.r === k, k && k !== 'none' ? `<i class="lb-dot r-${k}" aria-hidden="true"></i>` : '')).join('');
  $('#fTopic').innerHTML = [['', 'All Topics'], ...LBT.map(t => [t, t])].map(([k, l]) => opt('lbTopic', k, l, k ? T.filter(q => q.topic === k).length : T.length, LF.topic === k)).join('');
  $('#lbReset').hidden = !(LF.topic || LF.level || LF.s || LF.r || LF.path !== 'all');
}
function drawQs(open) {
  PR.stale = true;
  if (LF.topic && !filtered('topic').some(q => q.topic === LF.topic)) LF.topic = '';   // a path or level with nothing in this topic: show every topic
  const list = filtered();
  drawFacets(); qCount(list);
  $('#lbPrac').hidden = !list.length;
  const groups = []; list.forEach(q => { let g = groups.find(x => x.t === q.topic); if (!g) groups.push(g = { t: q.topic, qs: [] }); g.qs.push(q); });
  const one = LF.topic || LF.s.trim() || groups.length === 1;   // a single topic or a search shows everything it finds
  $('#lbQs').innerHTML = list.length ? groups.map(g => {
    const all = one || LF.all[g.t] || g.qs.length <= 6 || g.qs.some(q => q.id === open), shown = all ? g.qs : g.qs.slice(0, 5);
    return `<section class="lb-qg" data-up><div class="lb-qgh"><h3>${esc(g.t)}</h3><span>${plural(g.qs.length, 'question')}</span></div><div class="lb-qs">${shown.map(q => qRow(q, q.id === open)).join('')}</div>${all ? '' : `<button type="button" class="linkbtn lb-qmore" data-qmore="${esc(g.t)}">Show All ${g.qs.length} <i class="ic ic-down" aria-hidden="true"></i></button>`}</section>`;
  }).join('')
    : `<p class="empty">No questions match. <button type="button" class="linkbtn" data-freset>Clear filters</button></p>`;
  reveal($('#lbQs'));
  if (open && $('#q-' + open)) setTimeout(() => goTo($('#q-' + open), under(16)), 60);
}
function qCount(list = filtered()) {
  const r = lib().rate, n = list.filter(q => r[q.id]).length;
  $('#lbCount').innerHTML = `${list.length < QUESTIONS.length ? `${list.length} of ` : ''}${plural(QUESTIONS.length, 'question')}<span> · ${n} practised</span>`;
}
function qRow(q, open) {
  const r = lib().rate[q.id], g = q.guide && GBY[q.guide], tp = q.tpl;
  return `<article class="lb-q${open ? ' open' : ''}" id="q-${q.id}">
<button type="button" class="lb-qr" aria-expanded="${!!open}" aria-controls="qa-${q.id}" data-qtoggle="${q.id}">${lvTile(q, r)}<span class="lb-qt"><b>${esc(q.q)}</b>${meta([LVL[q.level], { html: `<span class="lb-rt${r ? ' r-' + r : ''}">${r ? RATE[r] : ''}</span>` }])}</span><i class="ic ic-plus" aria-hidden="true"></i></button>
<div class="lb-qa" id="qa-${q.id}" role="region" aria-label="Answer"><div><div class="lb-qa-in">
<div class="lb-ans">${fmt(q.a)}</div>${tt(q)}
<div class="lb-qf"><div class="lb-rate"><span>How did you do?</span><div class="seg small" role="group" aria-label="How did you do?">${['miss', 'shaky', 'got'].map(k => `<button type="button" data-rate="${k}" data-qid="${q.id}" aria-pressed="${r === k}">${RATE[k]}</button>`).join('')}</div></div>
<div class="lb-rel">${g ? `<a href="#library/guide/${g.slug}">${esc(g.title)} <i class="ic ic-go" aria-hidden="true"></i></a>` : ''}${tp ? `<a href="#library/templates/${tp}">${tplName(tp)} <i class="ic ic-go" aria-hidden="true"></i></a>` : ''}</div></div>
</div></div></div></article>`;
}
function rate(id, v) {
  const r = { ...lib().rate }; if (r[id] === v) delete r[id]; else r[id] = v; libSet({ rate: r });
  const art = $('#q-' + id); if (!art) return;
  const now = r[id], rt = $('.lb-rt', art), tile = $('.lb-tile', art);
  $$('[data-rate]', art).forEach(b => b.setAttribute('aria-pressed', b.dataset.rate === now));
  rt.className = 'lb-rt' + (now ? ' r-' + now : ''); rt.textContent = now ? RATE[now] : '';
  if (now) tile.dataset.r = now; else delete tile.dataset.r;
  drawFacets(); qCount(); badges();
}

/* ---------- practice: the deck's tally on the left, one card at a time on the right ---------- */
const PR = { deck: [], i: 0, shown: false, tally: {}, t0: 0, el: 0, mock: false };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function newDeck(kind) {
  PR.mock = kind === 'mock';
  if (PR.mock) {
    const p = track(), pool = QUESTIONS.filter(q => fitsPath(q, p));
    const pick = (f, n) => shuffle(pool.filter(f)).slice(0, n);
    PR.deck = [...pick(q => q.topic === 'Fit and Story' || q.topic === 'Deal Experience', 3), ...pick(q => q.level === 1 && !/Fit|Deal Exp/.test(q.topic), 4), ...pick(q => q.level === 2 && !/Fit|Deal Exp/.test(q.topic), 4), ...pick(q => q.level === 3, 1)].map(q => q.id);   // in interview order: fit, then rising difficulty
  } else {
    const r = lib().rate, list = filtered(), weak = list.filter(q => r[q.id] !== 'got');
    PR.deck = shuffle(kind === 'weak' ? list.filter(q => r[q.id] === 'shaky' || r[q.id] === 'miss') : (weak.length ? weak : list)).map(q => q.id);
  }
  PR.i = 0; PR.shown = false; PR.tally = {};
}
const fsum = () => { const a = [LF.path !== 'all' && LBP[LF.path], LF.level && LVL[LF.level], LF.topic, LF.s.trim() && `“${LF.s.trim()}”`].filter(Boolean); return a.length ? a.join(', ') : 'every topic and level'; };
function renderPractice(arg) {
  if (arg === 'mock' || !PR.deck.length || PR.stale || PR.i >= PR.deck.length) { newDeck(arg); PR.stale = false; }
  const N = PR.deck.length;
  const top = `<div data-up>${head(PR.mock ? `Mock Interview: ${LBP[track()]}` : 'Answer Out Loud, Then Check', PR.mock ? `${plural(N, 'question')} in interview order: fit first, then technicals of rising difficulty. Answer each one aloud before you turn the card.` : (fsum() === 'every topic and level' ? '' : `From your filters: ${esc(fsum())}. `) + 'Cards you haven’t got right yet come first.')}
<div class="listbar"><p class="count" id="lbDeckN"></p><div class="lb-la">${PR.mock ? '<a class="btn sm ghost" href="#library/practice">Practice Cards</a>' : '<a class="btn sm ghost" href="#library/questions">Change Filters</a>'}<button type="button" class="btn sm ghost" data-newdeck="${PR.mock ? 'mock' : ''}">New Deck</button>${PR.mock ? '' : '<a class="btn sm" href="#library/practice/mock">Mock Interview <i class="ic ic-go" aria-hidden="true"></i></a>'}</div></div></div>`;
  if (!N) { $('#lbBody').innerHTML = `<div class="lb-app lb-pr"><aside class="lb-aside"></aside><div class="lb-main">${top}<p class="empty">No cards match your filters. <a class="linkbtn" href="#library/questions">Change the filters</a></p></div></div>`; return; }
  $('#lbBody').innerHTML = `<div class="lb-app lb-pr"><aside class="lb-aside" id="lbSide" aria-label="This deck"></aside><div class="lb-main">${top}<div id="lbCard"></div></div></div>`;
  drawCard('first');
}
let cardTimer = 0;
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function drawSide() {
  const s = $('#lbSide'); if (!s) return;
  const c = k => PR.tally[k] || 0, N = PR.deck.length, n = Math.min(PR.i, N);
  s.innerHTML = `<div><p class="lab">This Deck</p><p class="lb-pnum"><b>${n}</b><span>of ${N} answered</span></p><div class="lb-line go" style="--f:${(n / N).toFixed(3)}"><i></i></div></div>
<ul class="sess lb-tally"><li class="t-got"><b>Got it</b><span>${c('got')}</span></li><li class="t-shaky"><b>Shaky</b><span>${c('shaky')}</span></li><li class="t-miss"><b>Missed</b><span>${c('miss')}</span></li><li><b>Still to go</b><span>${Math.max(0, N - PR.i)}</span></li></ul>
<p class="lb-keys"><span><kbd>Space</kbd> Turn the card</span><span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> Missed, Shaky, Got it</span></p>`;
  const d = $('#lbDeckN'); if (d) d.textContent = PR.mock ? `${N} questions, about 25 minutes` : plural(N, 'card');
}
function drawCard(mode) {
  clearInterval(cardTimer);
  const N = PR.deck.length, box = $('#lbCard');
  if (!box) return;
  drawSide();
  if (PR.i >= N) {
    const c = k => PR.tally[k] || 0, weak = c('shaky') + c('miss'), R = lib().rate || {};
    const again = PR.deck.filter(id => QBY[id] && (R[id] === 'shaky' || R[id] === 'miss'));
    const bar = [['got', 'Got it'], ['shaky', 'Shaky'], ['miss', 'Missed']];
    box.innerHTML = `<div class="lb-card lb-end slide"><p class="lab">Deck Finished</p><h3><b>${c('got')}</b> of ${N} Got Right</h3>
<div class="lb-endbar" aria-hidden="true">${bar.filter(([k]) => c(k)).map(([k], j) => `<i class="r-${k}" style="flex-grow:${c(k)};--j:${j}"></i>`).join('')}</div>
<p class="lb-endkey">${bar.map(([k, l]) => `<span class="r-${k}"><b>${c(k)}</b> ${l}</span>`).join('')}</p>
<p class="body">${weak ? `Go through the ${plural(weak, 'card')} you were shaky on or missed while the answers are fresh.` : 'Every card right. Try the next level up, or run a mock interview.'}</p>
<div class="soon-cta">${weak ? '<button type="button" class="btn" data-newdeck="weak">Go Again With Shaky and Missed <i class="ic ic-go" aria-hidden="true"></i></button>' : ''}<button type="button" class="btn ghost" data-newdeck="${PR.mock ? 'mock' : ''}">New Deck</button></div>
${again.length ? `<div class="lb-endlist"><p class="lab">Worth Another Go</p><ul>${again.map(id => `<li class="r-${R[id]}"><a href="#library/q/${id}"><span>${esc(QBY[id].q)}</span><small>${esc(QBY[id].topic)}</small><i class="ic ic-go" aria-hidden="true"></i></a></li>`).join('')}</ul></div>` : ''}</div>`;
    countUp($('.lb-end h3 b'), c('got'), 700);
    return;
  }
  const q = QBY[PR.deck[PR.i]];
  box.innerHTML = `<div class="lb-card${mode === 'next' ? ' slide' : ''}${PR.shown ? ' shown' : ''}">
${N > 24 ? `<div class="lb-segs bar" aria-hidden="true" style="--f:${(PR.i / N).toFixed(4)}"><i></i></div>` : `<div class="lb-segs" aria-hidden="true">${PR.deck.map((id, j) => `<i class="${j < PR.i ? 'd' : j === PR.i ? 'now' : ''}"></i>`).join('')}</div>`}
<div class="lb-card-top"><span>Card ${PR.i + 1} of ${N}<span class="lb-ck">${esc(q.topic)} · ${LVL[q.level]}</span></span><span class="lb-clock" id="lbClock">${PR.shown ? clock(Math.round(PR.el / 1000)) : '0:00'}</span></div>
<h3 class="lb-card-q" tabindex="-1">${esc(q.q)}</h3>
${PR.shown ? `<div class="lb-card-a"><div class="lb-ans">${fmt(q.a)}</div>${tt(q)}
<p class="lb-rq" id="lbRq">How did that go?</p><div class="lb-card-rate" role="group" aria-labelledby="lbRq">${[['miss', 1, 'Couldn’t answer it'], ['shaky', 2, 'Got there, with gaps'], ['got', 3, 'Clear and complete']].map(([k, n, d]) => `<button type="button" class="r-${k}" data-crate="${k}"><span><b>${RATE[k]}</b><small>${d}</small></span><kbd>${n}</kbd></button>`).join('')}</div></div>`
    : `<div class="lb-turn-r"><button type="button" class="btn" data-turn>Show the Answer <kbd>Space</kbd></button><p class="note">Aim to finish your answer within 90 seconds.</p></div>`}</div>`;
  if (!PR.shown) {
    PR.t0 = Date.now(); const b = $('#lbClock');
    cardTimer = setInterval(() => { if (!b.isConnected) return clearInterval(cardTimer); const s = Math.round((Date.now() - PR.t0) / 1000); b.textContent = clock(s); b.classList.toggle('over', s > 90); }, 250);
  } else $('#lbClock').classList.toggle('over', PR.el > 90500);
  if (mode !== 'first') $('.lb-card-q').focus({ preventScroll: true });
}
let turning = false;
function turnCard() {   // the card turns over: half a flip away, the answer side, half a flip back
  if (turning || PR.shown) return;
  PR.el = Date.now() - PR.t0; PR.shown = true;
  const c = $('.lb-card');
  if (RM() || !c) return drawCard('turn');
  turning = true; c.classList.add('flip-out');
  setTimeout(() => { drawCard('turn'); $('.lb-card').classList.add('flip-in'); turning = false; }, 200);
}
function cardRate(k) {
  const id = PR.deck[PR.i]; PR.tally[k] = (PR.tally[k] || 0) + 1;
  libSet({ rate: { ...lib().rate, [id]: k } });
  PR.i++; PR.shown = false; drawCard('next'); badges();
}

/* ---------- guides: search and path on the left, the list on the right, each row with its photo ---------- */
const GF = { s: '', tag: 'all' };
const tagLabel = t => t.split(/,\s*/).map(k => ({ AM: 'HF/AM', ST: 'S&T' })[k] || k).join(', ');
const GTAGS = [['all', 'All Paths'], ['IB', 'Investment Banking'], ['PE', 'Private Equity'], ['VC', 'Venture Capital'], ['ER', 'Equity Research'], ['AM', 'Hedge Funds & Asset Management'], ['S&T', 'Sales & Trading'], ['PB', 'Private Banking & Wealth']];
function renderGuides() {
  $('#lbBody').innerHTML = `<div class="lb-app lb-fl">
<aside class="filters lb-aside" id="lbF" aria-label="Filter guides"><div class="field"><label for="lbGS">Search</label><input type="search" id="lbGS" placeholder="Timeline, stock pitch" value="${esc(GF.s)}" autocomplete="off"></div>
<fieldset><legend>Path</legend><div class="fchecks" id="fGTag"></div></fieldset>
<button type="button" class="linkbtn" data-greset id="lbGReset">Clear filters</button></aside>
<div class="lb-main"><div data-up>${head('Guides for Recruiting in Singapore', 'Each guide answers one question with Singapore dates, firms and numbers. Worked examples are labelled where the figures are made up. For first-hand accounts, read <a href="#reviews">Internship Reviews</a>.')}
<div class="listbar">${ftoggle}<p class="count" id="lbGCount"></p></div></div>
<ul class="lb-glist" id="lbGrid"></ul>
<div data-up><div class="contrib lb-contrib"><div><h2>Read the Guides, Then Fix Your CV</h2><p>Upload your CV and get it back with the weak lines circled and the reason for each mark. It never leaves your browser.</p></div><a class="btn" href="${LINK.guidance}">Check My CV <i class="ic ic-go" aria-hidden="true"></i></a></div></div></div></div>`;
  drawGuides();
}
function drawGuides() {
  const s = GF.s.trim().toLowerCase();
  const m = (g, tag) => (tag === 'all' || g.tag === 'All Sectors' || g.tag.split(/,\s*/).includes(tag)) && (!s || (g.title + ' ' + g.dek + ' ' + g.tag).toLowerCase().includes(s));
  const list = GUIDES.filter(g => m(g, GF.tag));
  $('#fGTag').innerHTML = GTAGS.map(([k, l]) => opt('lbGTag', k, l, GUIDES.filter(g => m(g, k)).length, GF.tag === k)).join('');
  $('#lbGReset').hidden = GF.tag === 'all' && !s;
  $('#lbGCount').textContent = `${list.length < GUIDES.length ? `${list.length} of ` : ''}${plural(GUIDES.length, 'guide')}`;
  const g = $('#lbGrid'); g.setAttribute('data-up', '');
  g.innerHTML = list.length ? list.map(g => { const nq = QUESTIONS.filter(q => q.guide === g.slug).length;
    return `<li><a class="lb-g" href="#library/guide/${g.slug}"><span class="lb-thumb" style="--ph:var(--${g.photo || 'p-nights'})" aria-hidden="true"></span><span class="lb-gx"><h3>${esc(g.title)}</h3><p>${esc(g.dek)}</p>${meta([{ html: `<span class="firmname">${esc(tagLabel(g.tag))}</span>` }, `${g.mins} min read`, nq && plural(nq, 'practice question')])}</span><i class="ic ic-go" aria-hidden="true"></i></a></li>`; }).join('')
    : '<li class="empty">No guides match. <button type="button" class="linkbtn" data-greset>Clear filters</button></li>';
  reveal(g);
}
/* the firms a guide names that Offr has a logo for, each with its open roles in the tracker */
const FIRM_NAMES = [...new Set([...LADDER.map(x => x[0]), ...BUYSIDE.map(x => x[0]), ...BOUTIQUES.map(b => b.n)])].filter(OFFR.hasLogo).sort((a, b) => b.length - a.length);
function guideFirms(g) {
  const t = g.html.replace(/<[^>]+>/g, ' '), seen = [];
  for (const n of FIRM_NAMES) if (new RegExp('(^|[^A-Za-z])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])').test(t) && !seen.some(x => x.includes(n))) seen.push(n);
  return seen.sort((a, b) => t.indexOf(a) - t.indexOf(b));
}
function firmsHTML(g) {
  const fs = guideFirms(g); if (!fs.length) return '';
  return `<section class="lb-gfirms"><h3>Firms in This Guide</h3><ul>${fs.map((n, i) => { const k = ROLES.filter(r => r.firm === n).length;
    return `<li style="--k:${i}">${logo(n, '', false)}<span><b>${esc(n)}</b>${k ? `<small class="on">${plural(k, 'open role')} in the tracker</small>` : ''}</span></li>`; }).join('')}</ul>
<a class="linkbtn" href="#tracker">Open the Job Tracker <i class="ic ic-go" aria-hidden="true"></i></a></section>`;
}
function renderGuide(g) {
  const i = GUIDES.indexOf(g), prev = GUIDES[i - 1], next = GUIDES[i + 1], qs = QUESTIONS.filter(q => q.guide === g.slug);
  $('#lbHero').dataset.k = '';
  $('#lbHero').innerHTML = `<div class="evhero dr slim lb-hero lb-ghero" style="--gph:var(--${g.photo || 'p-nights'})"><div class="wrap" data-up><p class="lab"><a href="#library/guides">Guides</a> · ${esc(tagLabel(g.tag))} · ${g.mins} min read</p><h1 tabindex="-1">${esc(g.title)}</h1><p class="lede">${esc(g.dek)}</p></div></div>`;
  $('#lbBody').innerHTML = `<div class="lb-read" aria-hidden="true"><i></i></div><div class="lb-reader">
<aside class="lb-toc" aria-label="On this page"><p class="lab">On This Page</p><i class="lb-tocbar" aria-hidden="true"></i>${g.toc.map(t => `<a href="#library/guide/${g.slug}" data-toc="${t.id}">${esc(t.t)}</a>`).join('')}</aside>
<article class="lb-article" id="lbArt">${g.html}
${qs.length ? `<section class="lb-gqs"><h3>Practise This Guide</h3><ul class="links">${qs.map(q => `<li><a href="#library/q/${q.id}">${esc(q.q)} <i class="ic ic-go" aria-hidden="true"></i></a></li>`).join('')}</ul></section>` : ''}
${firmsHTML(g)}
<nav class="lb-pn" aria-label="More guides">${prev ? `<a href="#library/guide/${prev.slug}"><span>Previous</span>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="nx" href="#library/guide/${next.slug}"><span>Next</span>${esc(next.title)}</a>` : ''}</nav></article></div>`;
  document.title = g.title + ' | Offr';
  // the hiring calendar: mark this month's row
  $$('#lbArt .lb-cal tr[data-m="' + new Date().getMonth() + '"]').forEach(tr => { tr.classList.add('now'); tr.cells[0].insertAdjacentHTML('beforeend', '<span class="lb-now">Now</span>'); });
  toTop(); reveal($('#lbHero')); reveal($('#lbBody'));
  readBar();
}
function readBar() {
  const a = $('#lbArt'), bar = $('.lb-read i');
  if (!a || !bar) return;
  const r = a.getBoundingClientRect(), f = Math.min(1, Math.max(0, (innerHeight * .4 - r.top) / (r.height - innerHeight * .4)));
  bar.style.transform = `scaleX(${f})`;
  let cur = null;
  for (const h of $$('h2', a)) if (h.getBoundingClientRect().top < innerHeight * .35) cur = h;
  let on = null;
  $$('.lb-toc a').forEach(x => { const y = !!cur && x.dataset.toc === cur.id; x.classList.toggle('on', y); if (y) on = x; });
  const tb = $('.lb-tocbar');
  if (tb) { tb.style.opacity = on ? 1 : 0; if (on) tb.style.transform = `translateY(${on.offsetTop}px) scaleY(${on.offsetHeight})`; }
}
addEventListener('scroll', () => requestAnimationFrame(() => { readBar(); spy(); }), { passive: true });

/* ---------- templates: contents on the left; on the right the files (each a white card with a small picture of it),
   the paper LBO worksheet, then the emails ---------- */
/* the template previews: the worked files' own figures (FY26E to FY30E) in the house colours, and the CV template's own text */
const SHEETS = {
  dcf: { foot: ['Enterprise value', 'S$398.3m', 'Value per share', 'S$3.73'], rows: [
    ['Revenue', 'k', [211.7, 226.5, 240.1, 252.1, 262.2]], ['Growth', 'y', ['8.0%', '7.0%', '6.0%', '5.0%', '4.0%']],
    ['EBITDA', 'k', [36.0, 39.6, 43.2, 46.0, 48.5]], ['Unlevered FCF', 't', [20.8, 23.4, 26.1, 28.2, 30.1]], ['PV of FCF', 'k', [19.9, 20.6, 21.0, 20.8, 20.4]]] },
  lbo: { foot: ['Equity gain', 'S$214.2m', 'IRR', '20.0%'], rows: [
    ['EBITDA', 'g', [36.0, 39.6, 43.2, 46.0, 48.5]], ['Free cash flow', 'k', [12.9, 16.2, 19.8, 22.9, 26.1]], ['Cash sweep', 'k', [-7.9, -11.2, -14.8, -17.9, -21.1]],
    ['Term loan B', 't', [87.0, 70.8, 51.0, 28.1, 2.0]], ['Net debt/EBITDA', 'k', ['3.2x', '2.5x', '1.8x', '1.2x', '0.6x']]] },
};
const shN = v => typeof v === 'string' ? v : v < 0 ? `(${(-v).toFixed(1)})` : v.toFixed(1);
const sheet = kind => { const S = SHEETS[kind];
  return `<div class="lb-sheet" aria-hidden="true"><div class="lb-sh-h"><span>S$m</span>${['FY26E', 'FY27E', 'FY28E', 'FY29E', 'FY30E'].map(y => `<span>${y}</span>`).join('')}</div>${S.rows.map(([l, c, v], i) => `<div class="lb-sh-r c-${c}" style="--i:${i}"><span>${l}</span>${v.map(x => `<span><i>${shN(x)}</i></span>`).join('')}</div>`).join('')}
<div class="lb-sh-f"><span>${S.foot[0]}<b>${S.foot[1]}</b></span><span>${S.foot[2]}<b>${S.foot[3]}</b></span></div></div>
<p class="lb-sh-k"><span class="k-b">Blue: inputs</span><span class="k-k">Black: formulas</span><span class="k-g">Green: links</span></p>`; };
const cvPic = () => `<div class="lb-cvpic" aria-hidden="true"><p class="n">[YOUR NAME]</p><p class="c">[+65 9123 4567] | [name@u.nus.edu] | [linkedin.com/in/yourname]</p>
<p class="h">Education</p><p class="r"><b>[National University of Singapore]</b><span>[Singapore]</span></p><p class="r"><i>[BBA (Honours), Finance]</i><span>[Aug 2023 – May 2027]</span></p>
<p class="h">Experience</p><p class="r"><b>[Firm Name]</b><span>[Singapore]</span></p><p class="r"><i>[Team], [Investment Banking Intern]</i><span>[May – Aug 2026]</span></p>
<p class="b">[Built the trading comps and football field] for [a S$40m sell-side mandate]; [used in the IM sent to 20 buyers].</p><p class="b">[Researched and profiled 70 potential buyers] across [Singapore, Malaysia and Japan]; [12 signed NDAs].</p><p class="b">[Checked every figure in a 60-page IM] against the model, [fixing 15 inconsistencies].</p>
<p class="h">Leadership and Activities</p><p class="r"><b>[Society or Project Name]</b><span>[Aug 2024 – Present]</span></p><p class="b">[Wrote a buy recommendation on a Catalist company with a 20% upside target].</p>
<p class="h">Skills and Interests</p><p class="b s">Technical: [Excel (INDEX/MATCH, data tables), PowerPoint, Capital IQ]</p></div>`;
const TNAV = [['tpl-dcf', 'DCF Model', 'XLSX'], ['tpl-lbo', 'LBO Model', 'XLSX'], ['tpl-cv', 'One-Page CV', 'DOCX'], ['tpl-emails', 'Emails and Notes', EMAILS.length]];
function renderTemplates(arg) {
  const dl = (f, ghost) => { const x = TEMPLATE_FILES[f]; return x ? `<button type="button" class="btn sm${ghost ? ' ghost' : ''}" data-dl="${f}"><i class="ic ic-down" aria-hidden="true"></i>${/Worked/.test(f) ? 'Worked File' : /Blank/.test(f) ? 'Blank File' : 'Download'} <span class="lb-size">${kb(x.size)}</span></button>` : ''; };
  const file = (id, ic, h, ext, d, tabs, btns, art) => `<article class="lb-file" id="tpl-${id}" data-spy><div class="lb-file-x">
<div class="lb-file-h">${icTile(ic, 'ft')}<div><h3>${h}</h3>${meta([{ html: `<span class="firmname">${ext}</span>` }, tabs && `${tabs.length} tabs`])}</div></div>
<p>${d}</p>${tabs ? `<ul class="lb-tabsl">${tabs.map(t => { const [a, b] = t.split(': '); return `<li><b>${esc(a)}</b>${esc(b || '')}</li>`; }).join('')}</ul>` : ''}<div class="lb-dl">${btns}</div></div>
<div class="lb-file-art" aria-hidden="true">${art}</div></article>`;
  const model = k => file(k, 'ic-sheet', TPL[k].t, 'Excel', TPL[k].d, TPL[k].tabs, TPL[k].files.map(f => dl(f, /Blank/.test(f))).join(''),
    `<div class="lb-msheet"><p class="mh"><b>${k === 'dcf' ? 'Operating Build to DCF' : 'Debt Schedule and Returns'}</b><span>Excel</span></p>${sheet(k)}</div>`);
  $('#lbBody').innerHTML = `<div class="lb-app">
<aside class="lb-aside lb-tcon" aria-label="On this page" data-up><div><p class="lab">On This Page</p>
<nav class="lb-mnav"><i class="lb-mbar" aria-hidden="true"></i>${TNAV.map(([id, l, x]) => `<a href="#library/templates" data-jump="${id}">${l}<small>${x}</small></a>`).join('')}</nav></div></aside>
<div class="lb-main"><div data-up>${head('Models, a CV and Emails You Can Use Today', 'The models follow the conventions banks and funds use: blue inputs, black formulas, green links, every input sourced, and a Checks block that flags when the outputs don’t tie.')}</div>
<section class="lb-sec"><div class="listbar"><h3>Excel Models</h3><p class="count">2 models, each worked and blank</p></div>
<p class="lb-secp">Open the worked file first and trace one output back to its inputs. Then fill in the blank one and compare.</p>
<div class="lb-files" data-up>${model('dcf')}${model('lbo')}</div></section>
<section class="lb-sec"><div class="listbar"><h3>CV</h3><p class="count">Word, one page</p></div>
<p class="lb-secp">Each bullet: an action verb, what you did, how big it was and what happened.</p>
<div class="lb-files" data-up>${file('cv', 'ic-doc', TPL.cv.t, 'Word', TPL.cv.d, null, dl('Offr-CV-Template.docx') + `<a class="btn sm ghost" href="${LINK.guidance}">Check My CV</a>`, `<div class="lb-mcv"><p class="mh"><b>Offr CV Template</b><span>A4</span></p>${cvPic()}</div>`)}</div></section>
<section class="lb-sec" id="tpl-emails" data-spy><div class="listbar"><h3>Cold Emails and LinkedIn Notes</h3><p class="count">${EMAILS.length} to copy and adapt</p></div>
<p class="lb-secp">Replace everything in brackets. Write only to addresses a firm publishes, and send each email to one firm at a time.</p>
<div class="lb-faq" data-up>${EMAILS.map((e, i) => `<details${i === 0 ? ' open' : ''}><summary>${icTile(e.note ? 'ic-link' : 'ic-mail')}<span>${esc(tc(e.t))}</span><small>${e.note ? 'LinkedIn' : 'Email'}</small><i class="ic ic-plus" aria-hidden="true"></i></summary><div class="lb-mail"><p class="lb-when">${esc(e.when)}</p>
<div class="lb-mail-t">${e.sub ? `<p class="lb-subj"><span>Subject</span> ${marks(e.sub)}</p>` : ''}${e.b.split('\n\n').map(p => `<p>${marks(p).replace(/\n/g, '<br>')}</p>`).join('')}</div>
<div class="lb-mail-f">${e.note ? `<span class="lb-cc${e.b.length > 200 ? ' over' : ''}">${e.b.length} characters before you fill in the brackets</span>` : '<span></span>'}<button type="button" class="btn sm ghost" data-copymail="${e.id}"><i class="ic ic-copy" aria-hidden="true"></i> Copy</button></div></div></details>`).join('')}</div></section></div></div>`;
  if (arg && $('#tpl-' + arg)) setTimeout(() => goTo($('#tpl-' + arg), under()), 80);
}

/* ---------- paper LBO worksheet ---------- */
const PL = [['e', 'EBITDA at entry', 'S$m', 10, 200, 5, 50], ['m', 'Entry multiple', 'x', 4, 14, .5, 8], ['d', 'Debt at entry', 'x EBITDA', 0, 7, .25, 4],
  ['g', 'EBITDA growth a year', '%', 0, 20, .2, 5.4], ['c', 'Cash left to repay debt', '% of EBITDA', 0, 80, 1, 34], ['n', 'Years held', 'years', 3, 7, 1, 5], ['x', 'Exit multiple', 'x', 4, 14, .5, 8]];
function paperLBO() {
  return `<div class="lb-pin"><p class="body">Move the inputs and watch where the returns come from. “Cash left to repay debt” is what remains of EBITDA after interest, tax, capex and working capital. Then try the same deal on paper, without the sliders.</p>
<div class="lb-sls" id="lbPaper">${PL.map(([k, l, u, a, b, s, v]) => `<label class="lb-sl"><span class="lb-sl-l">${l}</span><span class="lb-sl-v"><output id="po-${k}">${v}</output> <small>${u}</small></span><input type="range" min="${a}" max="${b}" step="${s}" value="${v}" data-pl="${k}" aria-label="${l}"></label>`).join('')}</div>
<div class="lb-pacts"><button type="button" class="linkbtn" data-plreset>Reset to the example</button><button type="button" class="linkbtn" data-plprint>Print the worksheet</button></div></div>
<div class="lb-panel lb-pout" aria-live="polite"><div class="lb-big"><div><span>MOIC</span><b id="pMoic">0x</b></div><div><span>IRR</span><b id="pIrr">0%</b></div></div>
<div class="lb-bridge" id="pBridge"></div><div class="lb-tbl"><table class="lb-ptab" id="pTab"></table></div>
<div class="lb-rules"><p class="lb-rk">MOIC to IRR, to Learn by Heart</p><table><thead><tr><th></th><th>3 years</th><th>5 years</th><th>7 years</th></tr></thead><tbody>${[2, 2.5, 3].map(m => `<tr><th>${m.toFixed(1)}x</th>${[3, 5, 7].map(n => `<td>${Math.round((Math.pow(m, 1 / n) - 1) * 100)}%</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
function paperCalc() {
  if (!$('#lbPaper')) return;
  const v = {}; $$('[data-pl]').forEach(i => { v[i.dataset.pl] = +i.value; i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'); $('#po-' + i.dataset.pl).textContent = (i.dataset.pl === 'g' ? (+i.value).toFixed(1) : i.value); });
  const ev0 = v.e * v.m, d0 = v.e * v.d, eq0 = ev0 - d0;
  let debt = d0, cash = 0; const rows = [];
  for (let t = 1; t <= v.n; t++) { const e = v.e * Math.pow(1 + v.g / 100, t), cf = e * v.c / 100, rep = Math.min(debt, cf); debt -= rep; cash += cf - rep; rows.push([t, e, cf, debt]); }
  const en = rows[rows.length - 1][1], evx = en * v.x, eqx = evx - debt + cash, moic = eq0 > 0 ? eqx / eq0 : 0, irr = moic > 0 ? Math.pow(moic, 1 / v.n) - 1 : -1;
  const f1 = n => n.toFixed(1);
  $('#pMoic').textContent = eq0 > 0 ? moic.toFixed(2) + 'x' : 'n/a'; $('#pIrr').textContent = eq0 > 0 ? (irr * 100).toFixed(1) + '%' : 'n/a';
  const parts = [['EBITDA growth', (en - v.e) * v.m], ['Multiple change', (v.x - v.m) * en], ['Debt paydown and cash', d0 - debt + cash]], gain = eqx - eq0;
  const mx = Math.max(1, ...parts.map(p => Math.abs(p[1])));
  const B = $('#pBridge');
  if (eq0 > 0) {
    if (!$('.lb-br', B)) B.innerHTML = '<p class="lb-rk"></p>' + parts.map(() => '<div class="lb-br"><span></span><i></i><b></b></div>').join('');
    $('.lb-rk', B).textContent = gain >= 0 ? `Where the S$${f1(gain)}m Gain Comes From` : `Where the S$${f1(-gain)}m Loss Comes From`;
    $$('.lb-br', B).forEach((row, j) => { const [l, x] = parts[j], [a, i, b] = row.children;
      row.classList.toggle('neg', x < 0); a.textContent = l; i.style.setProperty('--f', (Math.abs(x) / mx).toFixed(3)); b.textContent = (x < 0 ? '−' : '') + 'S$' + f1(Math.abs(x)) + 'm'; });
    go('#pBridge i');
  } else B.innerHTML = '<p class="lb-warn">Debt is larger than the purchase price, so there’s no equity. Lower the debt.</p>';
  $('#pTab').innerHTML = `<thead><tr><th>S$m</th><th>Entry</th>${rows.map(r => `<th>Year ${r[0]}</th>`).join('')}</tr></thead><tbody>
<tr><th>EBITDA</th><td>${f1(v.e)}</td>${rows.map(r => `<td>${f1(r[1])}</td>`).join('')}</tr>
<tr><th>Cash to repay debt</th><td></td>${rows.map(r => `<td>${f1(r[2])}</td>`).join('')}</tr>
<tr><th>Debt, end of year</th><td>${f1(d0)}</td>${rows.map(r => `<td>${f1(r[3])}</td>`).join('')}</tr>
<tr class="tot"><th>Equity</th><td>${f1(eq0)}</td>${rows.map((r, j) => `<td>${j === rows.length - 1 ? f1(eqx) : ''}</td>`).join('')}</tr></tbody>`;
}
/* ---------- prep planner: the course items still to do, spread over the days before an interview ---------- */
const DAY = 864e5;
const dayOf = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const isoDay = d => { const x = dayOf(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
let planSel = 0;
function planOf(dateStr) {
  const today = dayOf(new Date()), iv = dayOf(dateStr + 'T00:00:00'), days = Math.round((iv - today) / DAY);
  const left = allItems().filter(it => !isDone(it)), mock = left.find(it => it.k === 'mock'), rest = left.filter(it => it !== mock);
  const work = days > 1 ? days - 1 : Math.max(days, 0);   // the day before the interview is for the mock interview, if there's room
  const total = rest.reduce((a, it) => a + itemInfo(it).m, 0), per = work ? Math.max(30, Math.ceil(total / work / 5) * 5) : 0;
  const plan = Array.from({ length: Math.max(days, 0) }, (_, i) => ({ d: new Date(+today + i * DAY), items: [], m: 0 }));
  let i = 0;
  for (const it of rest) {
    if (!work) break;
    const m = itemInfo(it).m;
    while (i < work - 1 && plan[i].m && plan[i].m + m > per) i++;
    plan[i].items.push(it); plan[i].m += m;
  }
  if (mock && plan.length) { const last = plan[plan.length - 1]; last.items.push(mock); last.m += itemInfo(mock).m; }
  return { days, iv, per, total: total + (mock ? itemInfo(mock).m : 0), plan, left: left.length };
}
function planHTML() {
  const d = lib().plan;
  if (!d) return `<div class="lb-plan lb-plan0"><div><p class="lb-next-l">Got an Interview Date</p><p class="lb-plan-t">Set the date and we’ll spread what’s left of the course over the days before it.</p></div>
<label class="lb-plan-in"><span class="sr">Interview date</span><input type="date" id="lbPlanD" min="${isoDay(new Date(Date.now() + DAY))}"></label></div>`;
  const P = planOf(d), fmtD = x => `${x.getDate()} ${MONTHS[x.getMonth()]}`, WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (P.days < 1) return `<div class="lb-plan"><div class="lb-plan-h"><div class="lb-plan-n"><b>${P.days === 0 ? 'Today' : 'Done'}</b><span>${P.days === 0 ? 'Your interview is today. Read your CV through once, then stop.' : 'That interview date has passed.'}</span></div><button type="button" class="linkbtn" data-planclear>Set a new date</button></div></div>`;
  if (!P.left) return `<div class="lb-plan"><div class="lb-plan-h"><div class="lb-plan-n"><b>${P.days}</b><span>${P.days === 1 ? 'day' : 'days'} to your interview on ${fmtD(P.iv)}. You’ve finished the course: run the mock interview again the day before.</span></div><button type="button" class="linkbtn" data-planclear>Change the date</button></div></div>`;
  const sel = Math.min(planSel, P.plan.length - 1), mx = Math.max(...P.plan.map(x => x.m), 1), day = P.plan[sel];
  const hrs = m => m >= 60 ? `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
  return `<div class="lb-plan"><div class="lb-plan-h"><div class="lb-plan-n"><b>${P.days}</b><span>${P.days === 1 ? 'day' : 'days'} to your interview on ${fmtD(P.iv)}. About ${hrs(P.per)} a day covers the ${plural(P.left, 'item')} left${P.per > 120 ? ', which is a lot: start with the modules for your track' : ''}.</span></div>
<button type="button" class="linkbtn" data-planclear>Change the date</button></div>
<div class="lb-days" role="tablist" aria-label="Days before your interview">${P.plan.map((x, i) => `<button type="button" role="tab" class="lb-day${i === sel ? ' on' : ''}${x.m ? '' : ' rest'}" data-planday="${i}" aria-selected="${i === sel}" style="--h:${(x.m / mx).toFixed(3)};--k:${i}">
<span class="lb-dw">${i === 0 ? 'Today' : WD[x.d.getDay()]}</span><span class="lb-dbar" aria-hidden="true"><i></i></span><span class="lb-dd">${x.d.getDate()}</span></button>`).join('')}</div>
<div class="lb-dayl" role="tabpanel"><p class="lb-dayh"><b>${sel === 0 ? 'Today' : WD[day.d.getDay()] + ' ' + fmtD(day.d)}</b><span>${day.m ? hrs(day.m) : 'A day off'}</span></p>
${day.items.length ? `<ul>${day.items.map(it => { const f = itemInfo(it); return `<li><a href="${f.href}">${itTile(it)}<span><b>${esc(f.t)}</b><small>${esc(f.meta.join(' · '))}</small></span><i class="ic ic-go" aria-hidden="true"></i></a></li>`; }).join('')}</ul>` : '<p class="lb-dayr">Nothing planned. Rest, or redo a topic you rated Shaky.</p>'}</div></div>`;
}
function drawPlan() { const w = $('#lbPlan'); if (w) { w.innerHTML = planHTML(); go('#lbPlan .lb-day'); } }
document.addEventListener('change', e => { if (e.target.id === 'lbPlanD' && e.target.value) { planSel = 0; libSet({ plan: e.target.value }); drawPlan(); } });
document.addEventListener('click', e => {
  const t = e.target; let x;
  if ((x = t.closest('[data-planday]'))) { planSel = +x.dataset.planday; const sx = $('.lb-days').scrollLeft; drawPlan(); $('.lb-days').scrollLeft = sx; return; }
  if (t.closest('[data-planclear]')) { const l = lib(); delete l.plan; store.set({ lib: l }); planSel = 0; drawPlan(); }
});

/* ---------- tools: each tool is a section with its own contents link, as the templates are; the tool files add themselves to TOOLS ---------- */
TOOLS.push({ id: 'paper-lbo', ord: 3, t: 'Paper LBO', for: 'LBO and Private Equity', count: 'Updates as you drag',
  intro: 'The returns sum most PE interviews include. Change the deal and see where the money comes from, then do the same sum on paper.',
  html: () => `<div class="lb-paper">${paperLBO()}</div>`, init: () => paperCalc() });
/* ---------- Technicals Practice (offr-tools.html): the same tools, on a page of their own ---------- */
const TOOL_LEDE = 'The sums interviewers ask you to work out loud. Each tool shows the working, so you can see why a number moves before you try it without help.';
VIEWS.tools = (rest, changed) => {
  const arg = rest[0];
  if (changed || !$('#lbBody')) {
    HOST().innerHTML = `<div id="lbHero"></div><div class="band lb-band lb-tband"><div class="wrap" id="lbBody"></div></div>`;
    setHero(evhero('Technicals Practice', TOOL_LEDE, '', 'lb-hero lb-thero'));
    renderTools(arg); reveal(); spy();
  } else if (arg && $('#tool-' + arg)) goTo($('#tool-' + arg), under());
};
function renderTools(arg) {
  const list = TOOLS.slice().sort((a, b) => a.ord - b.ord);
  $('#lbBody').innerHTML = `<div class="lb-app">
<aside class="lb-aside lb-tcon" aria-label="Tools on this page" data-up><div><p class="lab">On This Page</p>
<nav class="lb-mnav"><i class="lb-mbar" aria-hidden="true"></i>${list.map(x => `<a href="#tools/${x.id}" data-jump="tool-${x.id}">${esc(x.t)}<small>${esc(x.for)}</small></a>`).join('')}</nav></div></aside>
<div class="lb-main">
${list.map(x => `<section class="lb-sec lb-toolsec" id="tool-${x.id}" data-spy><div class="listbar"><h3>${esc(x.t)}</h3><p class="count">${esc(x.count)}</p></div>${x.intro ? `<p class="lb-secp">${x.intro}</p>` : ''}<div class="lb-tool" data-tool="${x.id}" data-up>${x.html()}</div></section>`).join('')}
</div></div>`;
  list.forEach(x => { try { if (x.init) x.init($(`[data-tool="${x.id}"]`)); } catch (err) { console.error('tool ' + x.id, err); } });
  if (arg && $('#tool-' + arg)) setTimeout(() => goTo($('#tool-' + arg), under()), 80);
}
function download(name) {
  const f = TEMPLATE_FILES[name]; if (!f) return;
  const a = document.createElement('a'); a.href = f.url; a.download = name; document.body.append(a); a.click(); a.remove();
  toast('Downloading ' + name);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target; let x;
  if ((x = t.closest('[data-tick]'))) { const d = { ...lib().done }; d[x.dataset.tick] ? delete d[x.dataset.tick] : (d[x.dataset.tick] = Date.now()); libSet({ done: d }); renderPath(true); reveal($('#lbBody')); return; }
  if ((x = t.closest('[data-jump]'))) { e.preventDefault(); goTo(document.getElementById(x.dataset.jump), under()); return; }
  if ((x = t.closest('[data-ftoggle]'))) { const f = $('#lbF'), o = !f.classList.contains('show'); f.classList.toggle('show', o); x.setAttribute('aria-expanded', o); return; }
  if ((x = t.closest('[data-qtoggle]'))) { const art = x.closest('.lb-q'), o = !art.classList.contains('open'); art.classList.toggle('open', o); x.setAttribute('aria-expanded', o); if (o) history.replaceState(null, '', '#library/q/' + x.dataset.qtoggle); return; }
  if ((x = t.closest('[data-rate]'))) { rate(x.dataset.qid, x.dataset.rate); return; }
  if ((x = t.closest('[data-qmore]'))) { LF.all[x.dataset.qmore] = 1; drawQs(); return; }
  if (t.closest('[data-freset]')) { Object.assign(LF, { topic: '', path: 'all', level: 0, s: '', r: '' }); history.replaceState(null, '', '#library/questions'); $('#lbS').value = ''; drawQs(); return; }
  if (t.closest('[data-greset]')) { GF.tag = 'all'; GF.s = ''; $('#lbGS').value = ''; drawGuides(); return; }
  if (t.closest('[data-turn]')) { turnCard(); return; }
  if ((x = t.closest('[data-crate]'))) { cardRate(x.dataset.crate); return; }
  if ((x = t.closest('[data-newdeck]'))) { newDeck(x.dataset.newdeck); renderPractice(); reveal($('#lbBody')); return; }
  if ((x = t.closest('[data-toc]'))) { e.preventDefault(); goTo(document.getElementById(x.dataset.toc), under()); return; }
  if ((x = t.closest('[data-copyq]'))) { copyText(x.closest('.lb-letter').querySelector('.lb-letter-b').innerText, x); return; }
  if ((x = t.closest('[data-copymail]'))) { const m = EMAILS.find(m => m.id === x.dataset.copymail); copyText((m.sub ? 'Subject: ' + m.sub + '\n\n' : '') + m.b, x); return; }
  if ((x = t.closest('[data-dl]'))) { download(x.dataset.dl); return; }
  if (t.closest('[data-plreset]')) { $$('[data-pl]').forEach(i => { i.value = PL.find(p => p[0] === i.dataset.pl)[6]; }); paperCalc(); return; }
  if (t.closest('[data-plprint]')) { document.body.classList.add('lb-printing'); print(); setTimeout(() => document.body.classList.remove('lb-printing'), 500); return; }
});
/* the filter lists are drawn again on each change, so keyboard focus goes back to the option just chosen */
document.addEventListener('change', e => {
  const t = e.target, n = t.name, had = document.activeElement === t;
  if (!/^lb(Path|Level|Topic|Rate|GTag|Track)$/.test(n || '')) return;
  if (n === 'lbTrack') { libSet({ track: t.value }); store.set({ aim: t.value }); renderPath(true); reveal($('#lbBody')); }
  else if (n === 'lbGTag') { GF.tag = t.value; drawGuides(); }
  else {
    if (n === 'lbPath') LF.path = t.value;
    if (n === 'lbLevel') LF.level = +t.value;
    if (n === 'lbRate') LF.r = t.value;
    if (n === 'lbTopic') { LF.topic = t.value; history.replaceState(null, '', '#library/questions' + (LF.topic ? '/' + tslug(LF.topic) : '')); }
    drawQs();
  }
  const back = $(`input[name="${n}"]:checked`); if (back && had) back.focus({ preventScroll: true });
});
document.addEventListener('input', e => {
  if (e.target.id === 'lbS') { LF.s = e.target.value; drawQs(); return; }
  if (e.target.id === 'lbGS') { GF.s = e.target.value; drawGuides(); return; }
  if (e.target.matches('[data-pl]')) paperCalc();
});
document.addEventListener('keydown', e => {
  const t = e.target.closest ? e.target : document.body;
  if (!$('#lbCard') || t.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ' && $('[data-turn]') && !(t.closest('button, a') && !t.closest('[data-turn]'))) { e.preventDefault(); turnCard(); }
  else if (PR.shown && ['1', '2', '3'].includes(e.key)) cardRate(['miss', 'shaky', 'got'][+e.key - 1]);
});

{

/* tool-accrete.js */
/* ============ Accretion and Dilution (#tools/accrete)
   A made-up buyer pays for a made-up target with new shares, new debt or its own cash. The tool works out the buyer's
   earnings per share (EPS) with and without the deal, and shows the shortcut interviewers expect: the deal adds to EPS
   when the target's earnings yield on the price paid beats the after-tax cost of the funding. That test is exact for
   this model, not a rule of thumb (see taCalc). Kept to the interview version on purpose: a full year of the target's
   earnings, no deal fees, no amortisation of new intangibles, and the target's own cash and debt left out.
   Classes start ta- so nothing clashes with the other tool files. ============ */

/* key, label, unit, min, max, step, example value, group */
const TAIN = [
  ['bp', 'Share price', 'S$', 5, 100, 1, 40, 'b'],
  ['bni', 'Net income', 'S$m', 20, 400, 5, 120, 'b'],
  ['bsh', 'Shares in issue', 'm', 10, 200, 5, 60, 'b'],
  ['tni', 'Net income', 'S$m', 5, 100, 1, 25, 't'],
  ['pp', 'Price paid for its shares', 'S$m', 50, 1000, 10, 300, 't'],
  ['s', 'Paid in new buyer shares', '%', 0, 100, 5, 50, 'f'],
  ['r', 'Interest on the new debt', '%', 0, 12, .25, 6, 'f'],
  ['t', 'Tax rate', '%', 0, 30, 1, 17, 'f'],
  ['syn', 'Synergies a year, before tax', 'S$m', 0, 50, 1, 0, 't'],
];
const TAG = { b: 'The Buyer', t: 'The Target', f: 'How It’s Paid' };
const taEx = () => Object.fromEntries(TAIN.map(r => [r[0], r[6]]));
/* three questions in the form interviewers usually ask them; the numbers are made up */
const TAQ = [
  { q: 'A buyer on 20x earnings pays 12x, all in shares', v: { bp: 40, bni: 120, bsh: 60, tni: 25, pp: 300, s: 100, r: 6, t: 17, syn: 0 }, src: 'debt' },
  { q: 'A buyer on 10x earnings pays 15x, all in shares', v: { bp: 20, bni: 120, bsh: 60, tni: 20, pp: 300, s: 100, r: 6, t: 17, syn: 0 }, src: 'debt' },
  { q: 'The same 15x target, paid with 6% debt', v: { bp: 20, bni: 120, bsh: 60, tni: 20, pp: 300, s: 0, r: 6, t: 17, syn: 0 }, src: 'debt' },
];
/* kept between visits to the tab */
const TAS = { v: taEx(), src: 'debt', shown: null };

/* ---------- the model: pure, so it can be tested on its own ----------
   EPS rises exactly when (target net income + synergies after tax) / price > k, where
   k = share of price paid in stock / buyer P/E + share paid otherwise x after-tax interest rate.
   Proof: EPS' > EPS  <=>  (NIb + NIt + S - i*D) / (Nb + E/P) > NIb / Nb  <=>  NIt + S > E / PE + i*D. */
function taCalc(v, src) {
  const eps0 = v.bni / v.bsh, pe = v.bp / eps0, tpe = v.pp / v.tni, t = v.t / 100, s = v.s / 100;
  const rAT = v.r / 100 * (1 - t), stock = v.pp * s, other = v.pp - stock, newSh = stock / v.bp;
  const intAT = other * rAT, synAT = v.syn * (1 - t);
  const ni = v.bni + v.tni + synAT - intAT, sh = v.bsh + newSh, eps = ni / sh, chg = eps / eps0 - 1;
  const cS = 1 / pe, k = s * cS + (1 - s) * rAT, yld = v.tni / v.pp, yS = (v.tni + synAT) / v.pp;
  const beSyn = Math.max(0, (k * v.pp - v.tni) / (1 - t)), maxP = k > 0 ? (v.tni + synAT) / k : Infinity;
  return { eps0, pe, tpe, t, s, rAT, stock, other, newSh, intAT, synAT, ni, sh, eps, chg, cS, k, yld, yS, beSyn, maxP, src };
}

/* ---------- formatting ---------- */
const taPc = x => (x * 100).toFixed(2).replace(/\.?0+$/, '') + '%';
const taM = x => 'S$' + (Math.abs(x) >= 100 ? Math.round(x) : x.toFixed(1).replace(/\.0$/, '')) + 'm';
const taF1 = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(1);
const taChg = x => (Math.abs(x) < .0005 ? '0.0' : (x > 0 ? '+' : '−') + Math.abs(x * 100).toFixed(1)) + '%';
const taOut = (k, x) => k === 'r' ? String(+(+x).toFixed(2)) : String(x);

function taHTML() {
  const sl = r => { const [k, l, u, a, b, st, v] = r; return `<label class="lb-sl"><span class="lb-sl-l" id="tal-${k}">${l}</span><span class="lb-sl-v"><output id="tao-${k}">${taOut(k, TAS.v[k] ?? v)}</output> <small>${u}</small></span><input type="range" min="${a}" max="${b}" step="${st}" value="${TAS.v[k] ?? v}" data-ta="${k}" aria-labelledby="tag-${r[7]} tal-${k}"></label>`; };
  const src = `<div class="ta-src"><span class="ta-src-l" id="taSrcL">The rest is paid from</span><span class="ta-seg" role="radiogroup" aria-labelledby="taSrcL">${[['debt', 'New debt'], ['cash', 'Cash on hand']].map(([k, l]) => `<button type="button" role="radio" data-tasrc="${k}" aria-checked="${TAS.src === k}" tabindex="${TAS.src === k ? 0 : -1}">${l}</button>`).join('')}</span></div>`;
  const grp = g => `<div class="ta-col"><p class="ta-gh" id="tag-${g}">${TAG[g]}</p><div class="lb-sls ta-sls">${TAIN.filter(r => r[7] === g).map(r => sl(r) + (r[0] === 's' ? src : '')).join('')}</div></div>`;
  return `<div class="ta-app">
<div class="ta-qrow"><div class="ta-qh"><p class="ta-ql" id="taQl">Start From a Question</p><button type="button" class="linkbtn" data-tareset>Reset to the example</button></div>
<div class="ta-qs" role="group" aria-labelledby="taQl">${TAQ.map((x, i) => `<button type="button" class="ta-q" data-taq="${i}" aria-pressed="false"><span class="ta-qn">${i + 1}</span><span class="ta-qt">${esc(x.q)}</span><i class="ic ic-go" aria-hidden="true"></i></button>`).join('')}</div></div>
<div class="ta-in"><div class="ta-cols">${grp('b')}${grp('t')}${grp('f')}</div>
<div class="ta-dockw" aria-hidden="true"><div class="ta-dock"><div><span>EPS with the deal</span><b data-tad="eps"></b></div><p><b data-tad="chg"></b><span data-tad="l"></span></p></div></div></div>
<div class="lb-panel ta-out" aria-live="polite">
<div class="ta-o1">
<div class="lb-big ta-big"><div><span>EPS with the deal</span><b id="taEps">S$0.00</b><small id="taEps0"></small></div><div><span id="taChgL">Accretion</span><b id="taChg">0.0%</b><small id="taChgS"></small></div></div>
<div class="ta-say" id="taSay"><p class="ta-say-l">Say It Like This</p><p id="taSayT"></p></div>
<div class="ta-bars" id="taBars"><p class="lb-rk">Earnings Yield Against the Cost of Funding</p>
${[['y', 'Target earnings yield', 'yield'], ['cs', 'New shares', 'cost'], ['cd', 'New debt', 'cost'], ['k', 'Funding cost, weighted', 'tot']].map(([k, l, c]) => `<div class="ta-bar ta-${c}" data-tab="${k}"><span class="ta-bl"><b>${l}</b><small></small></span><span class="ta-trk"><i></i></span><b class="ta-bv"></b></div>`).join('')}
</div></div>
<div class="ta-o2">
<div class="ta-tabw"><p class="lb-rk">From Net Income to EPS</p><div class="lb-tbl"><table class="lb-ptab ta-tab" id="taTab"></table></div></div>
<div class="ta-rules"><p class="lb-rk">The Shortcut, to Learn by Heart</p>
<dl><div><dt>All in shares</dt><dd>Accretive when the buyer’s P/E is higher than the P/E it pays.</dd></div>
<div><dt>All in debt or cash</dt><dd>Accretive when the target’s earnings yield (1 ÷ the P/E paid) is above the after-tax interest rate.</dd></div>
<div><dt>A mix</dt><dd>Weight each cost by its share of the price, then compare the total with the yield.</dd></div></dl>
<p class="ta-note">Like most interview versions, this leaves out deal fees, amortisation of new intangibles and the target’s own cash and debt.</p></div>
</div></div></div>`;
}

/* numbers ease to their new value; bars slide; nothing runs once the tab is gone */
function taTween(el, from, to, fmt) {
  if (RM() || from == null || !isFinite(from) || Math.abs(to - from) < 1e-9) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), D = 420, step = now => {
    if (!el.isConnected) return;
    const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(from + (to - from) * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function taDraw(root) {
  const v = TAS.v;
  $$('[data-ta]', root).forEach(i => { const k = i.dataset.ta; i.value = v[k]; i.style.setProperty('--v', (v[k] - i.min) / (i.max - i.min) * 100 + '%'); $('#tao-' + k, root).textContent = taOut(k, v[k]); });
  $('#tal-r', root).textContent = TAS.src === 'cash' ? 'Interest the cash earns now' : 'Interest on the new debt';
  $$('[data-tasrc]', root).forEach(b => { const on = b.dataset.tasrc === TAS.src; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  const allStock = v.s >= 100;
  $('.ta-src', root).classList.toggle('off', allStock);
  $('[data-ta="r"]', root).closest('.lb-sl').classList.toggle('off', allStock);
  $$('[data-taq]', root).forEach(b => { const q = TAQ[+b.dataset.taq]; b.setAttribute('aria-pressed', String(q.src === TAS.src && Object.keys(q.v).every(k => q.v[k] === v[k]))); });

  const R = taCalc(v, TAS.src), was = TAS.shown, up = R.chg > .0005, dn = R.chg < -.0005;
  taTween($('#taEps', root), was && was.eps, R.eps, x => 'S$' + x.toFixed(2));
  taTween($('#taChg', root), was && was.chg, R.chg, taChg);
  $('#taEps0', root).textContent = `S$${R.eps0.toFixed(2)} without it`;
  $('#taChgL', root).textContent = dn ? 'Dilution' : up ? 'Accretion' : 'Change in EPS';
  $('#taChgS', root).textContent = `Buyer P/E ${R.pe.toFixed(1)}x, paying ${R.tpe.toFixed(1)}x`;
  const big = $('.ta-big', root); big.classList.toggle('ta-up', up); big.classList.toggle('ta-dn', dn);
  TAS.shown = { eps: R.eps, chg: R.chg };
  const dk = $('.ta-dock', root); dk.classList.toggle('ta-up', up); dk.classList.toggle('ta-dn', dn);
  $('[data-tad="eps"]', root).textContent = 'S$' + R.eps.toFixed(2);
  $('[data-tad="chg"]', root).textContent = taChg(R.chg);
  $('[data-tad="l"]', root).textContent = dn ? ' dilutive' : up ? ' accretive' : ' no change';

  /* the sentence to say out loud */
  const srcW = TAS.src === 'cash' ? 'cash' : 'debt', synW = v.syn ? `, with S$${taF1(R.synAT).replace('−', '')}m of synergies after tax` : '';
  let say = `The target’s S$${v.tni}m of net income${synW} is ${taPc(R.yS)} of the ${taM(v.pp)} price. ${R.s >= 1 ? `Paying in shares costs ${taPc(R.k)}, which is 1 ÷ the buyer’s ${R.pe.toFixed(1)}x P/E.` : R.s <= 0 ? `Paying with ${srcW} costs ${taPc(R.k)} after tax.` : `The mix of shares and ${srcW} costs ${taPc(R.k)} after tax.`} `;
  if (up) say += `So the deal adds ${taChg(R.chg).slice(1)} to EPS. ` + (isFinite(R.maxP) ? `It stays accretive up to a price of about ${taM(R.maxP)}, or ${(R.maxP / v.tni).toFixed(1)}x the target’s earnings.` : 'Funding that costs nothing keeps it accretive at any price.');
  else if (dn) say += `So the deal takes ${taChg(R.chg).slice(1)} off EPS. It would need about ${taM(R.beSyn)} a year of synergies, before tax, to break even.`;
  else say += 'So EPS is about the same either way.';
  $('#taSayT', root).textContent = (up ? 'Accretive. ' : dn ? 'Dilutive. ' : 'Neutral. ') + say;
  $('#taSay', root).className = 'ta-say' + (up ? ' ta-up' : dn ? ' ta-dn' : '');

  /* yield against cost: one dashed line at the yield, a bar for each way of paying, then the weighted cost */
  const rows = { y: [R.yS, v.syn ? 'With synergies, on the price paid' : 'Net income ÷ price paid'], cs: [R.cS, `1 ÷ buyer P/E of ${R.pe.toFixed(1)}x`],
    cd: [R.rAT, `${+(+v.r).toFixed(2)}% ${TAS.src === 'cash' ? 'the cash earns' : 'interest'}, less ${v.t}% tax`], k: [R.k, `${v.s}% shares, ${100 - v.s}% ${srcW}`] };
  const mx = Math.max(.01, ...Object.values(rows).map(r => r[0])) * 1.12, B = $('#taBars', root);
  B.style.setProperty('--y', (R.yS / mx).toFixed(4));
  $$('.ta-bar', B).forEach(row => {
    const k = row.dataset.tab, [x, sub] = rows[k];
    row.hidden = (k === 'cs' && R.s <= 0) || (k === 'cd' && R.s >= 1) || (k === 'k' && (R.s <= 0 || R.s >= 1));
    if (k === 'cd') $('.ta-bl b', row).textContent = TAS.src === 'cash' ? 'Cash on hand' : 'New debt';
    $('.ta-bl small', row).textContent = sub;
    $('i', row).style.setProperty('--f', (x / mx).toFixed(4));
    $('.ta-bv', row).textContent = taPc(x);
    if (k !== 'y') { row.classList.toggle('over', x > R.yS + 1e-9); row.classList.toggle('under', x < R.yS - 1e-9); }
  });
  go('#taBars i');

  /* net income to EPS, line by line */
  const intL = TAS.src === 'cash' ? `Interest lost on ${taM(R.other)} of cash, after tax` : `Interest on ${taM(R.other)} of debt, after tax`;
  $('#taTab', root).innerHTML = `<thead><tr><th>S$m unless shown</th><th>Buyer alone</th><th>With the deal</th></tr></thead><tbody>
<tr><th>Buyer net income</th><td>${taF1(v.bni)}</td><td>${taF1(v.bni)}</td></tr>
<tr><th>Target net income</th><td></td><td>${taF1(v.tni)}</td></tr>
${v.syn ? `<tr><th>Synergies after tax</th><td></td><td>${taF1(R.synAT)}</td></tr>` : ''}
${R.other > 0 ? `<tr><th>${intL}</th><td></td><td>${taF1(-R.intAT)}</td></tr>` : ''}
<tr class="tot"><th>Net income</th><td>${taF1(v.bni)}</td><td>${taF1(R.ni)}</td></tr>
<tr><th>Shares in issue (m)</th><td>${v.bsh.toFixed(2)}</td><td>${v.bsh.toFixed(2)}</td></tr>
${R.stock > 0 ? `<tr><th>New shares: ${taM(R.stock)} ÷ S$${v.bp} (m)</th><td></td><td>${R.newSh.toFixed(2)}</td></tr>` : ''}
<tr class="tot"><th>Shares after the deal (m)</th><td>${v.bsh.toFixed(2)}</td><td>${R.sh.toFixed(2)}</td></tr>
<tr class="tot ta-eps"><th>EPS (S$)</th><td>${R.eps0.toFixed(2)}</td><td>${R.eps.toFixed(2)}</td></tr></tbody>`;
}

TOOLS.push({
  id: 'accrete', ord: 2.5, t: 'Accretion and Dilution', for: 'M&A', count: 'Shares, debt or cash',
  intro: 'A common M&A question gives you two P/E ratios and a way of paying, then asks whether the buyer’s earnings per share (EPS) go up or down. Start from one of the three questions, then move the inputs. The buyer and target are made up.',
  html: taHTML,
  init: root => {
    root.addEventListener('input', e => { const i = e.target.closest('[data-ta]'); if (!i) return; TAS.v[i.dataset.ta] = +i.value; taDraw(root); });
    root.addEventListener('click', e => {
      let x;
      if ((x = e.target.closest('[data-tasrc]'))) { if (TAS.src !== x.dataset.tasrc) { TAS.src = x.dataset.tasrc; if (TAS.src === 'cash' && TAS.v.r === 6) TAS.v.r = 3; else if (TAS.src === 'debt' && TAS.v.r === 3) TAS.v.r = 6; taDraw(root); } return; }
      if ((x = e.target.closest('[data-taq]'))) { const q = TAQ[+x.dataset.taq]; TAS.v = { ...q.v }; TAS.src = q.src; taDraw(root); return; }
      if (e.target.closest('[data-tareset]')) { TAS.v = taEx(); TAS.src = 'debt'; taDraw(root); }
    });
    /* arrow keys move between the two funding choices, as a radio group should */
    root.addEventListener('keydown', e => {
      const b = e.target.closest('[data-tasrc]'); if (!b || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
      e.preventDefault(); TAS.src = TAS.src === 'debt' ? 'cash' : 'debt'; taDraw(root); $(`[data-tasrc="${TAS.src}"]`, root).focus();
    });
    TAS.shown = null;
    taDraw(root);
    if ('IntersectionObserver' in window) { const dock = $('.ta-dock', root), io = new IntersectionObserver(es => { if (!root.isConnected) return io.disconnect(); dock.classList.toggle('ta-off', es[0].isIntersecting); }, { rootMargin: '0px 0px -60px 0px' }); io.observe($('.ta-big', root)); }
  },
});


}
{

/* tool-dcf.js */
/* ============ DCF Sandbox (#tools/dcf)
   A five-year unlevered DCF of Tidewell Cold Chain, a made-up Singapore company. You move the inputs and watch the value per
   share move; the line under the value says what your last change did to it. Everything is computed unrounded and rounded
   only when shown. Conventions: cash flows at the end of each year; net working capital held at a share of revenue, so only
   growth uses cash; the terminal value is set at the end of year 5, from year 5's cash flow grown at g, or from year 5
   EBITDA times the exit multiple. Names are prefixed td so nothing clashes with the other tool files. ============ */

const TDCO = { rev0: 120, nd: 50, sh: 40 };   // made up: last year's revenue (S$m), net debt (S$m), shares (m)
/* key, label, unit, min, max, step, example value, name in the "what changed" line, why that input moves the value */
const TDIN = [
  ['gr', 'Revenue growth a year', '%', 0, 15, .5, 6, 'Revenue growth', 'Growth lifts each later year’s revenue and cash flow, but some of the extra revenue is tied up in working capital.'],
  ['m', 'EBITDA margin', '% of revenue', 8, 35, .5, 18, 'EBITDA margin', 'Margin flows straight into EBITDA, so into every year’s cash flow and the terminal value.'],
  ['da', 'D&A', '% of revenue', 1, 8, .5, 4, 'D&A', 'D&A isn’t cash. It changes only the tax on EBIT, so cash flow moves by the change times the tax rate.'],
  ['cx', 'Capex', '% of revenue', 1, 12, .5, 5, 'Capex', 'Capex is cash out, so it comes off each year’s cash flow in full.'],
  ['nwc', 'Net working capital', '% of revenue', 0, 25, 1, 10, 'Working capital', 'Working capital grows with revenue, and each increase is cash tied up. With no revenue growth it changes nothing.'],
  ['t', 'Tax rate', '%', 0, 30, 1, 17, 'Tax rate', 'Tax is charged on EBIT, so the rate moves every year’s cash flow, though not a terminal value set by an exit multiple.'],
  ['w', 'WACC', '%', 5, 15, .5, 9, 'WACC', 'WACC sets the discount on every cash flow, and with perpetuity growth it also sets the size of the terminal value.'],
  ['g', 'Terminal growth (g)', '% a year', 0, 5, .25, 2.5, 'g', 'g only touches the terminal value, but that’s usually most of the value, and each step counts for more as g nears WACC.'],
  ['x', 'Exit multiple', 'x EBITDA', 4, 16, .5, 9, 'Exit multiple', 'Each 1.0x adds one year of year 5 EBITDA to the terminal value, discounted back five years.'],
];
const TDK = Object.fromEntries(TDIN.map(r => [r[0], r]));
const tdEx = () => Object.fromEntries(TDIN.map(r => [r[0], r[6]]));
/* kept between visits to the tab: the inputs, the terminal method, and the start of the change being described */
const TDS = { v: tdEx(), tvm: 'g', key: null, from: 0, r0: null, line: '', why: '' };

/* ---------- the model: pure, so the test can run it ---------- */
function tdCalc(v, tvm) {
  const p = k => v[k] / 100, w = p('w'), g = p('g'), yrs = [];
  let prev = TDCO.rev0, sum = 0;
  for (let y = 1; y <= 5; y++) {
    const rev = TDCO.rev0 * Math.pow(1 + p('gr'), y), e = rev * p('m'), d = rev * p('da'), ebit = e - d, tax = ebit * p('t'),
      c = rev * p('cx'), dn = (rev - prev) * p('nwc'), f = ebit - tax + d - c - dn, df = 1 / Math.pow(1 + w, y);
    yrs.push({ rev, e, d, ebit, tax, c, dn, f, df, pv: f * df });
    sum += f * df; prev = rev;
  }
  const L = yrs[4], ok = tvm === 'x' || v.g < v.w;
  const tv = !ok ? NaN : tvm === 'g' ? L.f * (1 + g) / (w - g) : L.e * v.x;
  const pvtv = tv * L.df, ev = sum + pvtv, eq = ev - TDCO.nd;
  return { yrs, sum, tv, pvtv, ev, eq, ps: eq / TDCO.sh, ok,
    impX: tv / L.e,                          // with perpetuity growth: the exit multiple it implies
    impG: (tv * w - L.f) / (tv + L.f) };     // with an exit multiple: the g that gives the same terminal value
}
/* WACC down the side (2 points either way, in 1-point steps) against g (1 point either way, in half points) or the exit multiple (2.0x either way) */
function tdGrid(v, tvm) {
  const rows = [-2, -1, 0, 1, 2].map(d => v.w + d), cols = (tvm === 'g' ? [-1, -.5, 0, .5, 1] : [-2, -1, 0, 1, 2]).map(d => v[tvm] + d);
  return { rows, cols, cells: rows.map(w => cols.map(c => tdCalc({ ...v, w, [tvm]: c }, tvm))) };
}

/* ---------- formats ---------- */
const tdVal = (k, x) => { const s = TDK[k][5]; return x.toFixed(s >= 1 ? 0 : s >= .5 ? 1 : Math.abs(x * 10 - Math.round(x * 10)) > 1e-9 ? 2 : 1); };
const tdU = k => k === 'x' ? 'x' : '%';
function tdMoney(x) { const a = Math.abs(x); return (x < 0 && a >= .05 ? '−' : '') + 'S$' + (a >= 1000 ? (a / 1000).toFixed(2) + 'bn' : a.toFixed(1) + 'm'); }
function tdPs(x) { const a = Math.abs(x); return (x < 0 && a >= .005 ? '−' : '') + 'S$' + a.toFixed(2); }
function tdN(x, d = 1) { const a = Math.abs(x).toFixed(d); return x < 0 && +a ? '(' + a + ')' : a; }   // tables: brackets for cash out
const tdPc = x => (x * 100).toFixed(1) + '%';

/* ---------- the line under the value: what the last change did ---------- */
function tdStep(k, a) { return tdVal(k, a) + (k === 'x' ? 'x' : a === 1 ? ' point' : ' points'); }
function tdHead(k, from, to) {
  const n = TDK[k][7], d = to - from;
  return d === 0 ? `${n} back at ${tdVal(k, to)}${tdU(k)}` : `${n} ${d > 0 ? 'up' : 'down'} ${tdStep(k, Math.abs(d))}`;
}
function tdLine(head, r0, r1) {
  const h = `<b>${esc(head)}</b>: `;
  if (!r1.ok) return `<span class="td-dn">${h}g is at or above WACC, so there’s no value. Lower g or raise WACC.</span>`;
  if (!r0.ok) return `${h}value per share now ${tdPs(r1.ps)}`;
  const d = r1.ps - r0.ps;
  if (Math.abs(d) < .005) return `${h}value per share unchanged`;
  const pc = r0.ps > 0 ? ` (${d > 0 ? '+' : '−'}${Math.abs(d / r0.ps * 100).toFixed(1)}%)` : '';
  return `${h}value per share <span class="td-${d > 0 ? 'up' : 'dn'}">${d > 0 ? 'up' : 'down'} S$${Math.abs(d).toFixed(2)}${pc}</span><span class="sr"> to ${tdPs(r1.ps)}</span>`;
}

/* ---------- markup ---------- */
function tdSlider(k) {
  const [, l, u, a, b, s] = TDK[k], v = TDS.v[k];
  return `<label class="lb-sl" data-tdsl="${k}"><span class="lb-sl-l">${esc(l)}</span><span class="lb-sl-v"><output>${tdVal(k, v)}</output> <small>${esc(u)}</small></span><input type="range" min="${a}" max="${b}" step="${s}" value="${v}" data-td="${k}" aria-label="${esc(l)}"></label>`;
}
function tdHTML() {
  const yr = [1, 2, 3, 4, 5];
  return `<div class="td-app">
<div class="td-intro"><p>Tidewell Cold Chain is a made-up Singapore cold-storage and delivery business, and every number here is invented. Tax starts at 17%, Singapore’s headline corporate rate.</p>
<dl class="td-facts"><div><dt>Revenue last year</dt><dd>S$${TDCO.rev0}m</dd></div><div><dt>Net debt</dt><dd>S$${TDCO.nd}m</dd></div><div><dt>Shares</dt><dd>${TDCO.sh}m</dd></div></dl></div>
<div class="td-in"><div class="td-grp"><p>The Business</p><button type="button" class="linkbtn" data-tdreset>Reset to the example</button></div>
<div class="lb-sls td-sls">${['gr', 'm', 'da', 'cx', 'nwc', 't'].map(tdSlider).join('')}</div>
<div class="td-grp"><p>The Valuation</p></div><div class="lb-sls td-sls">
<div class="td-tv"><span class="lb-sl-l" id="tdTvL">Terminal value</span><div class="td-seg" role="radiogroup" aria-labelledby="tdTvL">
<label><input type="radio" name="tdTv" value="g"><span>Perpetuity growth</span></label><label><input type="radio" name="tdTv" value="x"><span>Exit multiple</span></label></div></div>
${['w', 'g', 'x'].map(tdSlider).join('')}</div>
<div class="td-dockw" aria-hidden="true"><div class="td-dock"><div><span>Value per share</span><b data-tdo="dps"></b></div><p class="td-dchg"></p></div></div></div>
<div class="lb-panel td-out">
<div class="td-head"><div class="td-big"><div class="td-ps"><span>Value per share</span><b data-tdo="ps"></b></div>
<dl class="td-evq"><div><dt>Enterprise value</dt><dd data-tdo="ev"></dd></div><div><dt>Equity value</dt><dd data-tdo="eq"></dd></div></dl></div>
<p class="td-chg" aria-live="polite"></p><p class="td-why"></p></div>
<div class="td-fcf"><p class="lb-rk">Unlevered Free Cash Flow, S$m</p>
<div class="td-bars" role="img"><i class="td-zero"></i>${yr.map(y => `<div class="td-col" style="--i:${y - 1}"><i class="td-bar"></i><b class="td-bv"></b></div>`).join('')}</div>
<div class="td-yrs" aria-hidden="true">${yr.map(y => `<span>Year ${y}</span>`).join('')}</div></div>
<div class="td-split"><p class="lb-rk">What the Value Is Made Of</p>
<div class="td-sbar" role="img"><i class="td-s td-s1"></i><i class="td-s td-s2"></i></div>
<div class="td-skey"><p><i aria-hidden="true"></i>Years 1 to 5<b data-tdo="s1"></b></p><p><i aria-hidden="true"></i>Terminal value<b data-tdo="s2"></b></p></div>
<p class="td-ssent"></p></div>
<div class="td-xc"><p class="lb-rk">Cross-Check</p><b data-tdo="xv"></b><span data-tdo="xt"></span></div></div>
<div class="td-low">
<div class="td-sens"><p class="lb-rk" data-tdo="gh"></p><div class="lb-tbl"><table class="td-grid"></table></div></div>
<div class="td-walkw"><p class="lb-rk">From Cash Flow to Value per Share</p><div class="lb-tbl"><table class="td-walk"></table></div></div>
<div class="td-buildw"><p class="lb-rk">The Build, S$m</p><div class="lb-tbl"><table class="lb-ptab td-build"></table></div></div>
<p class="td-note">All figures are made up. Cash flows are discounted from the end of each year, working capital is held at a share of revenue, and the terminal value is set at the end of year 5.</p>
</div></div>`;
}

/* ---------- drawing: the bars and the split stay in the page, so a change slides them rather than redrawing ---------- */
const TDTOP = Math.max(...tdCalc(tdEx(), 'g').yrs.map(y => y.f)) * 1.4;   // the chart keeps one scale until a bar outgrows it
function tdDraw(root) {
  const S = TDS, v = S.v, r = S.r = tdCalc(v, S.tvm), L = r.yrs[4], o = k => $(`[data-tdo="${k}"]`, root);
  $$('[data-td]', root).forEach(i => {
    const k = i.dataset.td; i.value = v[k];
    i.style.setProperty('--v', (v[k] - i.min) / (i.max - i.min) * 100 + '%');
    i.previousElementSibling.firstElementChild.textContent = tdVal(k, v[k]);
    i.setAttribute('aria-valuetext', tdVal(k, v[k]) + ' ' + TDK[k][2]);
  });
  $(`[data-tdsl="g"]`, root).hidden = S.tvm !== 'g'; $(`[data-tdsl="x"]`, root).hidden = S.tvm !== 'x';
  $$('[name="tdTv"]', root).forEach(i => { i.checked = i.value === S.tvm; });

  /* the value */
  [['ps', tdPs(r.ps)], ['ev', tdMoney(r.ev)], ['eq', tdMoney(r.eq)]].forEach(([k, t]) => { const el = o(k); el.textContent = r.ok ? t : 'n/a'; el.classList.toggle('td-na', !r.ok); el.classList.toggle('td-neg', r.ok && k !== 'ev' && r[k] < 0); });
  const chg = $('.td-chg', root);
  chg.innerHTML = S.line || (r.ok ? '<span class="td-hint">Move any input to see what it does to the value per share.</span>'
    : '<span class="td-dn">g is at or above WACC, so there’s no value. Lower g or raise WACC.</span>');
  $('.td-why', root).textContent = S.why;
  /* on a phone the panel sits under the inputs, so a slim copy of the value and the line stays docked at the bottom while you drag */
  const dps = o('dps'); dps.textContent = r.ok ? tdPs(r.ps) : 'n/a'; dps.classList.toggle('td-neg', r.ok && r.ps < 0); $('.td-dchg', root).innerHTML = chg.innerHTML;

  /* free cash flow, years 1 to 5 */
  const fs = r.yrs.map(y => y.f), hi = Math.max(TDTOP, ...fs), lo = Math.min(0, ...fs), span = hi - lo, z = hi / span;
  const B = $('.td-bars', root);
  B.style.setProperty('--z', z.toFixed(4));
  B.setAttribute('aria-label', 'Unlevered free cash flow, years 1 to 5, S$m: ' + fs.map(f => tdN(f)).join(', '));
  $$('.td-col', root).forEach((c, j) => {
    const f = fs[j], bar = c.firstElementChild, lab = c.lastElementChild;
    bar.style.setProperty('--y', (f >= 0 ? (hi - f) / span : z).toFixed(4)); bar.style.setProperty('--h', (Math.abs(f) / span).toFixed(4));
    bar.classList.toggle('neg', f < 0);
    lab.style.setProperty('--ly', (f >= 0 ? (hi - f) / span : z).toFixed(4)); lab.textContent = tdN(f);
  });

  /* what the value is made of */
  const okS = r.ok && r.sum > 0 && r.pvtv > 0, a = okS ? r.sum / r.ev : 0, b = okS ? r.pvtv / r.ev : 0, pc = Math.round(b * 100);
  $('.td-s1', root).style.setProperty('--f', a.toFixed(4)); $('.td-s2', root).style.setProperty('--f', b.toFixed(4));
  $('.td-sbar', root).setAttribute('aria-label', okS ? `Years 1 to 5 are ${Math.round(a * 100)}% of the enterprise value and the terminal value ${pc}%` : 'No split to show');
  o('s1').textContent = okS ? `${tdMoney(r.sum)} · ${Math.round(a * 100)}%` : r.ok ? tdMoney(r.sum) : 'n/a';
  o('s2').textContent = okS ? `${tdMoney(r.pvtv)} · ${pc}%` : r.ok ? tdMoney(r.pvtv) : 'n/a';
  $('.td-ssent', root).textContent = !r.ok ? 'There’s no terminal value while g is at or above WACC.'
    : !okS ? 'With a negative cash flow or terminal value the split means little. Raise the margin or cut capex.'
    : b >= .8 ? `${pc}% of the value comes after year 5, so ${S.tvm === 'g' ? 'g' : 'the exit multiple'} and WACC decide most of the answer.`
    : b >= .6 ? `${pc}% of the value comes after year 5, which is usual for a growing business. Check the terminal assumptions first.`
    : `Only ${pc}% of the value comes after year 5, so the five forecast years carry more of the answer than usual.`;

  /* one terminal method checked against the other */
  const xv = o('xv'), xt = o('xt');
  if (!r.ok) { xv.textContent = 'n/a'; xt.textContent = 'There’s no terminal value to check while g is at or above WACC.'; }
  else if (S.tvm === 'g') { xv.textContent = r.impX.toFixed(1) + 'x'; xt.textContent = `The exit multiple of year 5 EBITDA that your g of ${tdVal('g', v.g)}% implies. If similar companies trade far from it, look again at g and WACC.`; }
  else if (L.f > 0) { xv.textContent = tdPc(r.impG); xt.textContent = `The growth rate, forever, that your ${tdVal('x', v.x)}x exit implies. If it’s above long-run GDP growth, the multiple is probably too high.`; }
  else { xv.textContent = 'n/a'; xt.textContent = 'Year 5 cash flow is negative, so there’s no growth rate to imply.'; }
  xv.classList.toggle('td-na', xv.textContent === 'n/a');

  /* the sensitivity grid: the current case outlined, cells washed green above it and red below */
  const G = tdGrid(v, S.tvm), c0 = G.cells[2][2], dev = G.cells.flat().filter(x => x.ok && c0.ok).map(x => x.ps - c0.ps);
  const mu = Math.max(1e-9, ...dev), mdn = Math.max(1e-9, ...dev.map(d => -d));   // each side washed on its own scale
  const cl = x => S.tvm === 'g' ? tdVal('g', x) + '%' : tdVal('x', x) + 'x';
  o('gh').textContent = `Value per Share (S$), WACC Down the Side, ${S.tvm === 'g' ? 'g' : 'Exit Multiple'} Across`;
  $('.td-grid', root).innerHTML = `<thead><tr><th scope="col">WACC</th>${G.cols.map((c, j) => `<th scope="col"${j === 2 ? ' class="td-c"' : ''}>${cl(c)}</th>`).join('')}</tr></thead><tbody>${G.rows.map((w, i) => `<tr><th scope="row"${i === 2 ? ' class="td-c"' : ''}>${tdVal('w', w)}%</th>${G.cells[i].map((x, j) => {
    if (!x.ok) return '<td class="td-nv">n/a</td>';
    const d = c0.ok ? x.ps - c0.ps : 0, k = Math.round(Math.abs(d) / (d > 0 ? mu : mdn) * 15);
    const bg = d && k ? ` style="background:color-mix(in oklch,var(${d > 0 ? '--hi' : '--pen'}) ${k}%,transparent)"` : '';
    return `<td${i === 2 && j === 2 ? ' class="td-cur"' : ''}${bg}>${x.ps < 0 ? '−' : ''}${Math.abs(x.ps).toFixed(2)}</td>`;
  }).join('')}</tr>`).join('')}</tbody>`;

  /* the walk from cash flow to a share price */
  const na = x => r.ok ? tdN(x) : 'n/a';
  const tvf = S.tvm === 'g' ? `${tdN(L.f)} × (1 + ${tdVal('g', v.g)}%) ÷ (${tdVal('w', v.w)}% − ${tdVal('g', v.g)}%)` : `${tdN(L.e)} year 5 EBITDA × ${tdVal('x', v.x)}x`;
  $('.td-walk', root).innerHTML = `<tbody>
<tr><th>PV of years 1 to 5</th><td>${tdN(r.sum)}</td></tr>
<tr><th>Terminal value<small>${tvf}</small></th><td>${na(r.tv)}</td></tr>
<tr><th>PV of terminal value<small>× ${L.df.toFixed(3)}, the year 5 discount factor</small></th><td>${na(r.pvtv)}</td></tr>
<tr class="tot"><th>Enterprise value</th><td>${na(r.ev)}</td></tr>
<tr><th>Net debt</th><td>${tdN(-TDCO.nd)}</td></tr>
<tr class="tot"><th>Equity value</th><td>${na(r.eq)}</td></tr>
<tr class="td-pst"><th>Value per share (S$)<small>÷ ${TDCO.sh}m shares</small></th><td>${r.ok ? (r.ps < 0 ? '−' : '') + Math.abs(r.ps).toFixed(2) : 'n/a'}</td></tr></tbody>`;

  /* the build */
  const rows = [['Revenue', y => y.rev], ['EBITDA', y => y.e], ['D&A', y => -y.d, 'td-sub'], ['EBIT', y => y.ebit, 'td-mid'], ['Tax on EBIT', y => -y.tax, 'td-sub'],
    ['D&A added back', y => y.d, 'td-sub'], ['Capex', y => -y.c, 'td-sub'], ['Change in NWC', y => -y.dn, 'td-sub'], ['Unlevered FCF', y => y.f, 'tot'],
    ['Discount factor', y => y.df.toFixed(3), 'td-df'], ['Present value', y => y.pv, 'td-pv']];
  $('.td-build', root).innerHTML = `<thead><tr><th scope="col">S$m</th>${r.yrs.map((_, j) => `<th scope="col">Year ${j + 1}</th>`).join('')}</tr></thead><tbody>${rows.map(([l, f, c]) => `<tr${c ? ` class="${c}"` : ''}><th scope="row">${esc(l)}</th>${r.yrs.map(y => { const x = f(y); return `<td>${typeof x === 'string' ? x : tdN(x)}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
}

/* ---------- a change: remember where this input started, so the line describes the whole move ---------- */
function tdMove(root, k, val) {
  const S = TDS;
  if (k !== S.key) { S.key = k; S.from = k === 'tvm' ? S.tvm : S.v[k]; S.r0 = S.r; tdNew(root); }
  if (k === 'tvm') { S.tvm = val; S.r = tdCalc(S.v, S.tvm);
    S.line = tdLine(S.tvm === 'g' ? `Switched to perpetuity growth at ${tdVal('g', S.v.g)}%` : `Switched to an exit multiple of ${tdVal('x', S.v.x)}x`, S.r0, S.r);
    S.why = 'The two methods rarely agree exactly. The cross-check shows what each one implies about the other.'; S.key = null; }
  else { S.v[k] = val; S.r = tdCalc(S.v, S.tvm); S.line = tdLine(tdHead(k, S.from, val), S.r0, S.r); S.why = TDK[k][8]; }
  tdDraw(root);
}
function tdNew(root) {   // the line fades in again for each new input, not on every step of a drag
  const p = $('.td-head', root); if (!p || RM()) return;
  p.classList.remove('td-fresh'); void p.offsetWidth; p.classList.add('td-fresh');
}

TOOLS.push({ id: 'dcf', ord: 2, t: 'DCF Sandbox', for: 'DCF and WACC', count: 'Both terminal value methods',
  intro: 'The valuation most technical rounds ask about. Move one input at a time, and the line under the value tells you which way it went and how far.',
  html: tdHTML,
  init: root => {
    if (!TDS.r) TDS.r = tdCalc(TDS.v, TDS.tvm);
    tdDraw(root);
    /* the bars and the split grow in when the chart first scrolls into view, in year order */
    const show = () => { if (!root.isConnected) return; const B = $('.td-bars', root); B.classList.add('td-stag'); go('.td-bar, .td-bv, .td-s', root);
      setTimeout(() => B.classList.remove('td-stag'), 1100); };
    if (RM() || !('IntersectionObserver' in window)) show();
    else { const io = new IntersectionObserver(es => { if (!root.isConnected) return io.disconnect(); if (es.some(e => e.isIntersecting)) { io.disconnect(); show(); } }, { rootMargin: '0px 0px -10% 0px' }); io.observe($('.td-fcf', root)); }
    /* the docked copy steps aside once the panel itself is in view */
    if ('IntersectionObserver' in window) { const dock = $('.td-dock', root), io2 = new IntersectionObserver(es => { if (!root.isConnected) return io2.disconnect(); dock.classList.toggle('td-off', es[0].isIntersecting); }, { rootMargin: '0px 0px -60px 0px' }); io2.observe($('.td-head', root)); }
    root.addEventListener('input', e => { const i = e.target.closest('[data-td]'); if (i) tdMove(root, i.dataset.td, +i.value); });
    root.addEventListener('change', e => { if (e.target.name === 'tdTv' && e.target.value !== TDS.tvm) tdMove(root, 'tvm', e.target.value); });
    root.addEventListener('click', e => {
      if (!e.target.closest('[data-tdreset]')) return;
      Object.assign(TDS, { v: tdEx(), tvm: 'g', key: null, r0: null, why: '' }); TDS.r = tdCalc(TDS.v, TDS.tvm);
      TDS.line = `Back to the example, at ${tdPs(TDS.r.ps)} a share.`; tdNew(root); tdDraw(root);
    });
  } });


}
{

/* tool-maths.js */
/* ============ Mental Maths Drill (#tools/maths) ============
   Timed rounds of sums, the kind many trading interviews and some banking ones set. Pick a set and a length, answer one
   question at a time against the clock, then see your score, your time on each question and the ones you missed.
   Rounds are kept in this browser under lib().maths: { set, len, rounds (the last 50), best, played }.
   The question makers and the answer check are plain functions; under node they are exported for the test instead of
   registering the tool. Every answer is exact, or exact to the precision the question states. */
(() => {
'use strict';

/* ---------- numbers ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nr = (a, b) => { let x; do x = ri(a, b); while (x % 10 === 0); return x; };   // no round numbers: 47, not 40
const pick = a => a[Math.floor(Math.random() * a.length)];
const wpick = list => { let t = Math.random() * list.reduce((s, x) => s + x[0], 0); for (const x of list) if ((t -= x[0]) < 0) return x[1]; return list[0][1]; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const r6 = x => Math.round(x * 1e6) / 1e6;   // clears float noise; every answer has at most 4 decimals
const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const nf = (x, dp) => { const [i, f] = (dp == null ? String(r6(x)) : x.toFixed(dp)).split('.'); return grp(i) + (f ? '.' + f : ''); };
const money = x => 'S$' + (Number.isInteger(r6(x)) ? nf(x) : nf(x, 2));
const t10 = x => Math.round(x * 10), t100 = x => Math.round(x * 100);
const until = (f, ok, fb) => { for (let i = 0; i < 400; i++) { const v = f(); if (ok(v)) return v; } return fb; };
const fr = (n, d) => `<span class="tm-fr" role="img" aria-label="${n === '?' ? 'what number' : n} over ${d}"><span${n === '?' ? ' class="tm-blank"' : ''}>${n}</span><span>${d}</span></span>`;
const coprime = ds => { const d = pick(ds); let n; do n = ri(1, d - 1); while (gcd(n, d) !== 1); return [n, d]; };
/* a question: q is the large line (HTML), t the same as plain text, ask what to give and to what precision, a the answer,
   dp the decimals asked for (unset when the answer is exact), u the unit the answer is shown in */
const Q = (k, q, ask, a, o = {}) => ({ k, q, t: o.t || q, ask, a: r6(a), dp: o.dp, fall: !!o.fall, u: o.u || '' });

/* ---------- the four sets ---------- */
const ARITH = [
  [1, () => { const t = ri(0, 2), A = t ? nr(101, 999) : nr(12, 98), B = t === 2 ? nr(101, 999) : nr(12, 98); return Q('add', `${A} + ${B}`, '', A + B); }],
  [1, () => { const A = nr(102, 999), B = Math.random() < .5 || A < 125 ? nr(12, 98) : nr(101, A - 12); return Q('sub', `${A} − ${B}`, '', A - B); }],
  [1.3, () => { const t = ri(0, 2), A = t === 2 ? nr(102, 999) : t ? nr(12, 49) : nr(13, 99), B = t === 1 ? nr(11, 25) : ri(3, 9); return Q('mul', `${A} × ${B}`, '', A * B); }],
  [1, () => { const d = pick([3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19]), q = nr(12, 99); return Q('div', `${nf(d * q)} ÷ ${d}`, '', q); }],
];
const PCT = [
  [1.4, () => { const x = pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 75, 80, 85, 90, 2.5, 7.5, 12.5, 17.5, 37.5, 62.5, 87.5]);
    const y = until(() => ri(12, 960), y => t10(x) * y % 100 === 0, 400); return Q('of', `${nf(x)}% of ${nf(y)}`, '', t10(x) * y / 1000); }],
  [1, () => { const p = pick([5, 10, 12.5, 15, 20, 25, 30, 35, 40, 50, 60, 75]), up = Math.random() < .5;
    const a = until(() => ri(16, 480), a => a * t10(p) % 1000 === 0, 80), d = a * t10(p) / 1000;
    return Q('chg', `${nf(a)} to ${nf(up ? a + d : a - d)}`, up ? 'Percentage rise' : 'Percentage fall', p, { fall: !up, u: '%' }); }],
  [.8, () => { const p = pick([2, 4, 5, 10, 12.5, 15, 20, 25, 30, 40, 45, 60, 75, 80, 2.5, 37.5, 62.5]);
    const b = until(() => ri(20, 800), b => b * t10(p) % 1000 === 0, 400); return Q('share', `${nf(b * t10(p) / 1000)} out of ${nf(b)}`, 'As a percentage', p, { u: '%' }); }],
  [.8, () => { const p = pick([10, 12.5, 15, 20, 25, 30, 40, 50, 60]), c = until(() => ri(12, 480), c => c * (1000 + t10(p)) % 10 === 0, 80);
    return Q('markup', `S$${nf(c)} plus a ${nf(p)}% mark-up`, 'Price, in S$', c * (1000 + t10(p)) / 1000, { u: 'S$' }); }],
  [.5, () => { const s = ri(4, 160) * 5; return Q('gst', `S$${nf(s)} plus 9% GST`, 'Total, in S$', s * 109 / 100, { u: 'S$' }); }],
  [.4, () => { const s = ri(1, 30) * 100; return Q('gstx', `S$${nf(s * 109 / 100)} including 9% GST`, 'Price before GST, in S$', s, { u: 'S$' }); }],
];
const EXACT = [2, 4, 5, 8, 10, 16, 20, 25, 40], RECUR = [3, 6, 7, 9, 11, 12];
const FRAC = [
  [1.4, () => {
    if (Math.random() < .35) { const [n, d] = coprime(RECUR); return Q('f2d', fr(n, d), 'As a decimal, to 3 decimal places', Math.round(n * 1000 / d) / 1000, { t: `${n}/${d}`, dp: 3 }); }
    const [n, d] = Math.random() < .12 ? pick([[3, 2], [5, 2], [5, 4], [7, 4], [9, 8], [11, 8], [13, 8], [15, 8]]) : coprime(EXACT);
    return Q('f2d', fr(n, d), 'As a decimal', n / d, { t: `${n}/${d}` }); }],
  [1, () => {
    if (Math.random() < .35) { const [n, d] = coprime(RECUR); return Q('f2p', fr(n, d), 'As a percentage, to 1 decimal place', Math.round(n * 1000 / d) / 10, { t: `${n}/${d}`, dp: 1, u: '%' }); }
    const [n, d] = coprime([...EXACT, 50]); return Q('f2p', fr(n, d), 'As a percentage', n * 100 / d, { t: `${n}/${d}`, u: '%' }); }],
  [.8, () => { const [n, d] = coprime([4, 5, 8, 16, 20, 25, 40]), v = nf(n / d); return Q('d2f', `${v} = ${fr('?', d)}`, 'Find the missing number', n, { t: `${v} = ?/${d}` }); }],
  [.6, () => { const [n, d] = coprime([4, 5, 8, 16, 20, 25, 40]), v = nf(n * 100 / d); return Q('p2f', `${v}% = ${fr('?', d)}`, 'Find the missing number', n, { t: `${v}% = ?/${d}` }); }],
  [1, () => { const [n, d] = coprime([3, 4, 5, 6, 8, 9, 12, 16, 20, 25]), k = ri(Math.max(2, Math.ceil(24 / d)), Math.floor(960 / d));
    return Q('fof', `${fr(n, d)} of ${nf(d * k)}`, '', n * k, { t: `${n}/${d} of ${nf(d * k)}` }); }],
];
const FIN = [
  [1.2, () => { const e = ri(4, 45) * 2, m = ri(8, 24) / 2; return Q('ev', `EBITDA S$${e}m at ${nf(m)}x`, 'Enterprise value, in S$m', e * m, { u: 'S$m' }); }],
  [.8, () => { const e = ri(4, 45) * 2, m = ri(8, 24) / 2; return Q('mult', `EV S$${nf(e * m)}m, EBITDA S$${e}m`, 'EV/EBITDA multiple', m, { u: 'x' }); }],
  [.8, () => { const ev = ri(12, 120) * 5, nd = ri(1, ev / 5 - 4) * 5; return Q('eqv', `EV S$${ev}m, net debt S$${nd}m`, 'Equity value, in S$m', ev - nd, { u: 'S$m' }); }],
  [1, () => { const [P, r, n] = until(() => [ri(2, 40) * 500, pick([2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8]), ri(2, 5)], ([P, r, n]) => P * t10(r) * n % 1000 === 0, [2000, 5, 3]);
    return Q('si', `S$${nf(P)} at ${nf(r)}% simple interest for ${n} years`, 'Interest, in S$', P * t10(r) * n / 1000, { u: 'S$' }); }],
  [1, () => { const semi = Math.random() < .4, [F, c] = until(() => [pick([100, 1000, 1000, 5000, 10000]), pick([2, 2.5, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8])], ([F, c]) => F * t100(c) % (semi ? 200 : 100) === 0, [1000, 4]);
    return semi ? Q('cpn', `${nf(c)}% coupon, paid twice a year, on S$${nf(F)} face`, 'Each payment, in S$', F * t100(c) / 20000, { u: 'S$' })
      : Q('cpn', `${nf(c)}% coupon on S$${nf(F)} face`, 'Annual coupon, in S$', F * t100(c) / 10000, { u: 'S$' }); }],
  [.8, () => { const [y, p] = until(() => [pick([2, 2.5, 3, 4, 5, 6, 7.5, 8, 10]), ri(10, 30) * 5], ([y, p]) => p !== 100 && t10(y) * p % 250 === 0 && y * p >= 100 && y * p <= 1200, [5, 80]);
    return Q('cy', `${nf(t10(y) * p / 1000)}% coupon bond priced at ${p}`, 'Current yield, in %', y, { u: '%' }); }],
  [.7, () => { const [P, r] = until(() => [pick([100, 200, 400, 500, 1000, 2000, 5000]), pick([2, 4, 5, 8, 10, 15, 20, 25, 50])], ([P, r]) => P * (100 + r) ** 2 % 100 === 0, [100, 10]);
    return Q('cg', `S$${nf(P)} growing ${r}% a year for 2 years`, 'Value after 2 years, in S$', P * (100 + r) ** 2 / 10000, { u: 'S$' }); }],
  [.8, () => { const [v, m] = until(() => [ri(2, 40) * 5, pick([1.5, 1.8, 2, 2.2, 2.4, 2.5, 3, 3.5, 4])], ([v, m]) => v * t10(m) % 10 === 0, [50, 2.5]);
    return Q('moic', `Invest S$${v}m, sell for S$${nf(v * t10(m) / 10)}m`, 'Money multiple (MOIC)', m, { u: 'x' }); }],
  [.7, () => { const [p2, y] = until(() => [ri(4, 80), pick([2, 2.5, 3, 4, 5, 6, 8])], ([p2, y]) => p2 * t10(y) % 20 === 0, [16, 5]);
    return Q('dy', `Share price ${money(p2 / 2)}, dividend ${p2 * t10(y) / 20} cents`, 'Dividend yield, in %', y, { u: '%' }); }],
  [.7, () => { const [e, m] = until(() => [ri(5, 80), pick([8, 10, 12, 12.5, 14, 15, 16, 18, 20, 24, 25])], ([e, m]) => e * t10(m) % 10 === 0, [80, 15]);
    return Q('pe', `Share price ${money(e * t10(m) / 1000)}, earnings ${e} cents a share`, 'P/E multiple', m, { u: 'x' }); }],
  [.7, () => { const s = ri(2, 80) * 5, p4 = ri(4, 80); return Q('mcap', `${s}m shares at ${money(p4 / 4)}`, 'Market value, in S$m', s * p4 / 4, { u: 'S$m' }); }],
  [.8, () => { const [r, g] = until(() => [ri(4, 100) * 5, pick([5, 8, 10, 12, 12.5, 15, 18, 20, 22.5, 25, 30, 35, 40])], ([r, g]) => r * t10(g) % 100 === 0, [80, 15]);
    return Q('margin', `Revenue S$${r}m, EBITDA S$${nf(r * t10(g) / 1000)}m`, 'EBITDA margin, in %', g, { u: '%' }); }],
  [.6, () => { const [D, f] = until(() => [ri(4, 100) * 10, pick([.5, .75, 1, 1.25, 1.5, 2, 2.5, 3])], ([D, f]) => D * t100(f) % 100 === 0, [200, 1.5]);
    return Q('fee', `${nf(f)}% fee on a S$${nf(D)}m sale`, 'Fee, in S$m', D * t100(f) / 10000, { u: 'S$m' }); }],
  [.6, () => { const x = pick([1.25, 1.28, 1.3, 1.32, 1.34, 1.35, 1.36, 1.4]), u = ri(1, 40) * 50; return Q('fx', `US$${nf(u)} at S$${nf(x, 2)} per US$`, 'Value, in S$', u * t100(x) / 100, { u: 'S$' }); }],
  [.8, () => { const up = Math.random() < .5, y = ri(30, 160) * 5, b = ri(1, 30) * 5, z = up || y - b >= 25 ? y : y + b;
    return Q('bps', `A ${nf(z / 100)}% yield ${up ? 'rises' : 'falls'} ${b} basis points`, 'New yield, in %', (up ? z + b : z - b) / 100, { u: '%' }); }],
  [.7, () => { const d = ri(4, 60) * 10, r = pick([4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 9, 10]); return Q('int', `S$${d}m of debt at ${nf(r)}% interest`, 'Annual interest, in S$m', d * t10(r) / 1000, { u: 'S$m' }); }],
  [.6, () => { const e = ri(5, 60) * 2, x = ri(3, 14) / 2; return Q('lev', `Net debt S$${nf(e * x)}m, EBITDA S$${e}m`, 'Net debt/EBITDA multiple', x, { u: 'x' }); }],
];
const GEN = { arith: ARITH, pct: PCT, frac: FRAC, fin: FIN };
const make = set => wpick(GEN[set === 'mix' ? pick(['arith', 'pct', 'frac', 'fin']) : set] || ARITH)();

/* ---------- the answer check: commas, spaces, S$, %, a trailing m or x and a leading zero don't matter ---------- */
function parse(s) {
  const x = String(s ?? '').toLowerCase().replace(/[\s, ]/g, '').replace(/[−–]/g, '-').replace(/(us|s)?\$/g, '').replace(/%/g, '').replace(/(m|x)$/, '');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(x) ? Number(x) : null;
}
function check(q, s) {
  let x = parse(s);
  if (x === null) return false;
  if (q.fall && x < 0) x = -x;   // a fall of 15% may be written as -15
  if (q.dp != null) { const f = 10 ** q.dp; return Math.round(x * f + 1e-7) === Math.round(q.a * f); }   // right once rounded to the decimals asked for
  return Math.abs(x - q.a) < 1e-9 * Math.max(1, Math.abs(q.a));
}
const show = q => { const v = q.dp != null ? nf(q.a, q.dp) : nf(q.a);
  return q.u === 'S$m' ? `S$${v}m` : q.u === 'S$' ? money(q.a) : q.u === '%' ? v + '%' : q.u === 'x' ? v + 'x' : v; };

const SETS = [['arith', 'Arithmetic'], ['pct', 'Percentages'], ['frac', 'Fractions'], ['fin', 'Finance'], ['mix', 'Mixed']];
const LENS = [[60, '60 seconds'], [120, '2 minutes'], [300, '5 minutes']];
if (typeof module === 'object' && module && module.exports) { module.exports = { make, parse, check, show, nf, GEN, SETS }; return; }

/* ---------- the tool ---------- */
const ABOUT = {
  arith: ['Add, subtract, multiply and divide two- and three-digit numbers. Every division comes out exact.', 'For example, 936 ÷ 12.'],
  pct: ['Percentages of a number, rises and falls, shares of a total, mark-ups and GST at 9%.', 'For example, 15% of 240, or the rise from 80 to 92.'],
  frac: ['Common fractions to decimals and percentages, and back. Recurring ones to the decimal places the question gives.', 'For example, 3/8 as a decimal.'],
  fin: ['Quick deal and markets sums: multiples, equity value, interest, coupons, yields and basis points. Every figure is made up.', 'For example, the enterprise value of S$40m of EBITDA at 8.5x.'],
  mix: ['Questions from all four sets, shuffled together.', ''],
};
const label = k => (SETS.find(s => s[0] === k) || SETS[0])[1];
const lenLabel = l => (LENS.find(x => x[0] === l) || LENS[1])[1];
const S = { set: '', len: 0, phase: 'pick', run: null, last: null, root: null, iv: 0, fbT: 0, okT: 0, bound: false };
const saved = () => { const m = lib().maths || {}; return { rounds: [], best: {}, played: {}, ...m }; };
const keep = p => libSet({ maths: { ...saved(), ...p } });
const clk = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const el = id => S.root && $('#' + id, S.root);
const keys = `<p class="tm-keys"><span><kbd>Enter</kbd> Answer</span><span><kbd>Shift</kbd>+<kbd>Enter</kbd> Skip</span><span><kbd>Esc</kbd> End the round</span></p>`;
const say = t => { const l = el('tmLive'); if (l) l.textContent = t; };
const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

function spark(list) {
  const v = list.map(x => x.r), lo = Math.min(...v), hi = Math.max(...v), span = Math.max(hi - lo, 4), base = lo - (span - (hi - lo)) / 2;
  const P = v.map((s, i) => [v.length === 1 ? 50 : i / (v.length - 1) * 100, 90 - (s - base) / span * 80]);
  return `<div class="tm-spark" role="img" aria-label="Scores, oldest first: ${v.join(', ')}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${P.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ')}" vector-effect="non-scaling-stroke"/></svg>${P.map((p, i) => `<i style="left:${p[0].toFixed(2)}%;top:${p[1].toFixed(2)}%"${i === P.length - 1 ? ' class="now"' : ''} title="${v[i]}"></i>`).join('')}</div>`;
}
const pastRounds = (m, set, len) => m.rounds.filter(x => x.s === set && x.l === len);

/* before a round: the set, the length, your best for that pair */
function drawPick() {
  el('tmStage').innerHTML = `<div class="tm-pick tm-rise">
<div class="tm-opts"><div class="tm-opt"><span class="tm-k" id="tmK1">Set</span><div class="seg" role="group" aria-labelledby="tmK1">${SETS.map(([k, l]) => `<button type="button" data-tmset="${k}" aria-pressed="${k === S.set}">${l}</button>`).join('')}</div></div>
<div class="tm-opt"><span class="tm-k" id="tmK2">Length</span><div class="seg" role="group" aria-labelledby="tmK2">${LENS.map(([k, l]) => `<button type="button" data-tmlen="${k}" aria-pressed="${k === S.len}">${l}</button>`).join('')}</div></div></div>
<p class="tm-about" id="tmAbout"></p>
<div class="lb-panel tm-ready"><div class="tm-stats" id="tmStats"></div>
<div class="tm-go"><button type="button" class="btn" data-tmgo>Start the Round <i class="ic ic-go" aria-hidden="true"></i></button>${keys}</div></div></div>`;
  drawStats(false);
}
function drawStats(anim) {
  const [d, eg] = ABOUT[S.set], m = saved(), key = S.set + ':' + S.len, best = m.best[key], list = pastRounds(m, S.set, S.len), n = m.played[key] || list.length;
  el('tmAbout').innerHTML = `<b>${label(S.set)}.</b> ${d}${eg ? ` <span>${eg}</span>` : ''}`;
  const st = el('tmStats');
  st.innerHTML = `<div class="tm-stat"><span>Your Best</span>${best != null ? `<b>${best}</b>` : '<b class="tm-none">None yet</b>'}<small>${label(S.set)}, ${lenLabel(S.len)}</small></div>
<div class="tm-stat"><span>Rounds Played</span><b>${n}</b><small>${list.length ? `Last score ${list[list.length - 1].r}` : 'At this length'}</small></div>
<div class="tm-stat tm-sp"><span>${list.length > 1 ? `Your Last ${Math.min(10, list.length)} Rounds` : 'Your Rounds'}</span>${list.length > 1 ? spark(list.slice(-10)) : '<p class="tm-empty">After two rounds, your scores show here as a line.</p>'}</div>`;
  if (anim) restart(st, 'tm-swap');
}

/* the round: one question at a time on a lifted card, a bar along its top that runs down with the time */
function drawRun() {
  const r = S.run;
  el('tmStage').innerHTML = `<div class="tm-card tm-rise${r.paused ? ' paused' : ''}" id="tmCard">
<div class="tm-bar" aria-hidden="true"><i id="tmBar"></i></div>
<div class="tm-head"><span>${label(r.set)} <span class="tm-dim">· ${lenLabel(r.len)}</span></span><span class="tm-sc">Score <b id="tmSc">${r.right}</b></span><span class="tm-clock" id="tmClock" role="timer" aria-label="Time left">${clk(r.left)}</span></div>
<div class="tm-qw" id="tmQw" aria-live="polite" aria-atomic="true"></div>
<form class="tm-form" id="tmForm" autocomplete="off" novalidate><label class="sr" for="tmIn">Your answer</label>
<div class="tm-inw"><input id="tmIn" class="tm-input" type="text" inputmode="decimal" enterkeyhint="go" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" autofocus><i class="tm-tick" aria-hidden="true"></i></div>
<button type="submit" class="btn">Answer</button><button type="button" class="btn ghost" data-tmskip>Skip</button></form>
<p class="tm-fb" id="tmFb" aria-live="polite"></p>
<div class="tm-foot" id="tmFoot">${keys}<button type="button" class="linkbtn" data-tmend>End the Round</button></div>
<div class="tm-pause" id="tmPause"${r.paused ? '' : ' hidden'}><p class="tm-ph">Paused</p><p class="tm-pp" id="tmPp">${clk(r.left)} left. The question stays hidden until you carry on.</p>
<div class="tm-acts"><button type="button" class="btn" data-tmresume>Resume</button><button type="button" class="btn ghost" data-tmend>End the Round</button></div></div></div>`;
  setBar(r.left / r.total);
  if (r.cur) paintQ(false);
  lock(r.paused);
}
function lock(on) { ['tmForm', 'tmFoot'].forEach(id => { const n = el(id); if (n) n.inert = on; }); }   // paused: only Resume and End the Round can take focus
function setBar(f) { const b = el('tmBar'); if (!b) return; b.style.transition = 'none'; b.style.transform = `scaleX(${Math.max(0, f).toFixed(4)})`; }
function runBar() {   // one linear transition from now to the end, so the bar moves smoothly whatever the frame rate
  const r = S.run, b = el('tmBar'); if (!b) return;
  setBar(r.left / r.total);
  if (RM()) return;
  void b.offsetWidth; b.style.transition = `transform ${Math.round(r.left)}ms linear`; b.style.transform = 'scaleX(0)';
}
function paintQ(anim) {
  const r = S.run, q = r.cur, w = el('tmQw'); if (!w) return;
  w.innerHTML = `<p class="tm-q${q.t.length > 16 ? ' long' : ''}">${q.q}</p>${q.ask ? `<p class="tm-ask">${q.ask}</p>` : ''}`;
  if (anim) restart(w, 'go');
}
function nextQ() {
  const r = S.run; let q, i = 0;
  do q = make(r.set); while (r.seen.has(q.t + q.ask) && ++i < 40);
  r.seen.add(q.t + q.ask); r.cur = q; r.qStart = performance.now(); r.qEl = 0;
  paintQ(true);
}
function tick() {
  const r = S.run; if (!r || r.paused) return;
  if (!S.root || !S.root.isConnected || document.hidden) return pause();
  const left = r.end - performance.now();
  if (left <= 0) return finish(false);
  const c = el('tmClock'); if (c) c.textContent = clk(left);
  const card = el('tmCard'); if (card) card.classList.toggle('low', left <= 10000);
  if (RM()) setBar(left / r.total);
}
function start() {
  clearAll();
  S.run = { set: S.set, len: S.len, total: S.len * 1000, left: S.len * 1000, end: 0, right: 0, wrong: 0, skip: 0, log: [], seen: new Set(), cur: null, qStart: 0, qEl: 0, wait: false, paused: true };
  S.phase = 'run'; drawRun(); resume(); toView();
  say(`Round started. ${lenLabel(S.len)} on the clock.`);
}
function resume() {
  const r = S.run; if (!r || !r.paused) return;
  const now = performance.now();
  r.paused = false; r.end = now + r.left;
  const card = el('tmCard'); if (card) card.classList.remove('paused');
  const p = el('tmPause'); if (p) p.hidden = true;
  lock(false);
  if (!r.cur) nextQ(); else r.qStart = now - r.qEl;
  runBar(); clearInterval(S.iv); S.iv = setInterval(tick, 200); tick();
  const i = el('tmIn'); if (i) { i.readOnly = false; i.value = ''; i.focus({ preventScroll: true }); }
}
function pause() {
  const r = S.run; if (!r || r.paused) return;
  clearAll();
  const now = performance.now();
  r.left = Math.max(0, r.end - now); r.paused = true;
  if (r.wait) { r.wait = false; r.cur = null; } else r.qEl = now - r.qStart;   // paused on an answer: a new question when you carry on
  if (!S.root || !S.root.isConnected) return;
  setBar(r.left / r.total);
  const card = el('tmCard'); if (card) card.classList.add('paused');
  const p = el('tmPause'); if (p) { el('tmPp').textContent = `${clk(r.left)} left. The question stays hidden until you carry on.`; p.hidden = false; }
  lock(true); const b = $('[data-tmresume]', S.root); if (b) b.focus({ preventScroll: true });
  say('Paused.');
}
function clearAll() { clearInterval(S.iv); clearTimeout(S.fbT); clearTimeout(S.okT); }
function submit() {
  const r = S.run; if (!r || r.paused) return;
  if (r.wait) return advance();
  const i = el('tmIn'), v = i.value.trim(); if (!v) { i.focus(); return; }
  const q = r.cur, ok = check(q, v), sec = (performance.now() - r.qStart) / 1000, card = el('tmCard'), fb = el('tmFb');
  r.log.push({ q, you: v, ok, sec });
  if (ok) {
    r.right++;
    const sc = el('tmSc'); sc.textContent = r.right; restart(sc, 'bump');
    restart(card, 'ok'); clearTimeout(S.okT); S.okT = setTimeout(() => card.classList.remove('ok'), 650);
    fb.className = 'tm-fb'; fb.textContent = 'Right.'; restart(fb, 'ok');
    i.value = ''; nextQ(); i.focus({ preventScroll: true });
  } else { r.wrong++; reveal(false); }
}
function skip() {
  const r = S.run; if (!r || r.paused) return;
  if (r.wait) return advance();
  r.skip++; r.log.push({ q: r.cur, you: '', skip: true, sec: (performance.now() - r.qStart) / 1000 });
  reveal(true);
}
function reveal(skipped) {   // a wrong answer or a skip: the right answer for a moment, then the next question (Enter moves on sooner)
  const r = S.run, i = el('tmIn'), card = el('tmCard'), fb = el('tmFb');
  r.wait = true; i.readOnly = true;
  card.classList.remove('ok');
  if (skipped) { i.value = ''; card.classList.add('skipped'); } else restart(card, 'bad');
  fb.className = 'tm-fb ' + (skipped ? 'sk' : 'bad');
  fb.innerHTML = `${skipped ? 'Skipped. ' : ''}The answer is <b>${show(r.cur)}</b>.<span class="tm-fbk" aria-hidden="true"><kbd>Enter</kbd> Next</span>`;
  i.focus({ preventScroll: true });
  S.fbT = setTimeout(advance, skipped ? 1300 : 1700);
}
function advance() {
  const r = S.run; if (!r || !r.wait || r.paused) return;
  clearTimeout(S.fbT); r.wait = false;
  const i = el('tmIn'), card = el('tmCard'), fb = el('tmFb');
  card.classList.remove('bad', 'skipped'); fb.className = 'tm-fb'; fb.textContent = '';
  i.readOnly = false; i.value = ''; nextQ(); i.focus({ preventScroll: true });
}
function finish(early) {
  const r = S.run; if (!r) return;
  clearAll(); S.run = null;
  if (!r.log.length) { S.phase = 'pick'; drawPick(); say('Round ended.'); focusPick(); return; }
  const done = r.log.filter(x => !x.skip), avg = done.length ? done.reduce((a, x) => a + x.sec, 0) / done.length : null;
  const res = { set: r.set, len: r.len, early, right: r.right, wrong: r.wrong, skip: r.skip, log: r.log, avg, prev: null, pb: false };
  if (!early) {
    const m = saved(), key = r.set + ':' + r.len; res.prev = m.best[key] ?? null; res.pb = res.prev != null && r.right > res.prev;
    keep({ rounds: [...m.rounds, { s: r.set, l: r.len, r: r.right, w: r.wrong, k: r.skip, t: avg == null ? null : +avg.toFixed(2), d: Date.now() }].slice(-50),
      best: { ...m.best, [key]: Math.max(r.right, res.prev ?? 0) }, played: { ...m.played, [key]: (m.played[key] || pastRounds(m, r.set, r.len).length) + 1 } });
  }
  S.last = res; S.phase = 'done'; drawDone(true);
}

/* after a round: the score, a bar for each question, your last ten rounds, and what you missed */
function drawDone(fresh) {
  const L = S.last, n = L.log.length, att = L.right + L.wrong, acc = att ? Math.round(L.right / att * 100) + '%' : 'n/a';
  const m = saved(), list = pastRounds(m, L.set, L.len).slice(-10), best = m.best[L.set + ':' + L.len];
  const mx = Math.max(1, ...L.log.map(x => x.sec)), step = Math.min(16, 640 / n);
  const what = x => x.skip ? 'skipped' : x.ok ? 'right' : 'wrong';
  const missed = L.log.filter(x => !x.ok);
  const bars = `<div class="tm-chart"><div class="tm-ch-h"><p class="lb-rk">Seconds per Question</p><p class="tm-leg"><span class="ok">Right</span><span class="bad">Wrong</span>${L.skip ? '<span class="sk">Skipped</span>' : ''}${L.avg != null ? `<span class="avg">Average ${L.avg.toFixed(1)}s</span>` : ''}</p></div>
<div class="tm-plot" style="--n:${n}"><div class="tm-bars${n > 48 ? ' dense' : ''}" role="img" aria-label="Seconds per question, in order: ${L.log.map(x => x.sec.toFixed(1) + ' ' + what(x)).join(', ')}">
${L.log.map((x, j) => `<i class="${x.skip ? 'sk' : x.ok ? 'ok' : 'bad'}" style="--h:${(x.sec / mx).toFixed(3)};--j:${Math.round(j * step)}ms" title="Question ${j + 1}: ${x.sec.toFixed(1)}s, ${what(x)}"></i>`).join('')}
${L.avg != null ? `<span class="tm-avg" style="--y:${(L.avg / mx).toFixed(3)}" aria-hidden="true"></span>` : ''}</div>
<div class="tm-axis" aria-hidden="true"><span>Question 1</span><span>${n > 1 ? 'Question ' + n : ''}</span></div></div></div>`;
  const hist = L.early ? '' : `<div class="tm-hist"><div class="tm-ch-h"><p class="lb-rk">${list.length > 1 ? `Your Last ${list.length} Rounds` : 'Your Rounds'}</p><p class="tm-leg tm-plain">${label(L.set)}, ${lenLabel(L.len)}${best != null ? ` · Best ${best}` : ''}</p></div>
${list.length > 1 ? spark(list) : '<p class="tm-empty">Your first round at this set and length. Play another and your scores show here as a line.</p>'}</div>`;
  const miss = missed.length ? `<div class="tm-miss"><p class="lb-rk">Questions You Missed</p><div class="lb-tbl" tabindex="0"><table><thead><tr><th>Question</th><th class="num">You Said</th><th class="num">Answer</th></tr></thead><tbody>
${missed.map(x => `<tr><td>${esc(x.q.t)}${x.q.ask ? `<small>${esc(x.q.ask)}</small>` : ''}</td><td class="num tm-you">${x.skip ? '<span>Skipped</span>' : esc(x.you)}</td><td class="num"><b>${esc(show(x.q))}</b></td></tr>`).join('')}</tbody></table></div></div>`
    : att ? '<p class="tm-clean">You got every question right.</p>' : '';
  el('tmStage').innerHTML = `<div class="lb-panel tm-res tm-rise">
<div class="tm-res-h"><p class="tm-res-k">${label(L.set)} · ${lenLabel(L.len)} · ${L.early ? 'Ended early' : 'Time up'}</p>${L.pb ? `<p class="tm-pb">New personal best, up from ${L.prev}</p>` : ''}</div>
<div class="lb-big tm-big"><div><span>Score</span><b id="tmRS">${L.right}</b><small>${att} answered${L.skip ? `, ${L.skip} skipped` : ''}</small></div><div><span>Accuracy</span><b>${acc}</b><small>${L.wrong ? plural(L.wrong, 'wrong answer') : 'No wrong answers'}</small></div><div><span>Per Answer</span><b>${L.avg != null ? L.avg.toFixed(1) + 's' : 'n/a'}</b><small>On average</small></div></div>
${L.early ? '<p class="tm-note">You ended this round early, so it doesn’t count towards your best or your history.</p>' : ''}
${bars}${hist}${miss}
<div class="tm-acts"><button type="button" class="btn" data-tmagain>Go Again <i class="ic ic-go" aria-hidden="true"></i></button><button type="button" class="btn ghost" data-tmchange>Change Set</button></div></div>`;
  if (fresh) {
    countUp(el('tmRS'), L.right, 700);
    say(`${L.early ? 'Round ended' : 'Time up'}. ${L.right} right, ${L.wrong} wrong${L.skip ? `, ${L.skip} skipped` : ''}.${L.pb ? ' New personal best.' : ''}`);
    toView();
    const g = $('[data-tmagain]', S.root); if (g) g.focus({ preventScroll: true });
  }
}
function toView() {   // bring the card or the results up under the tab bar if the start or the end of the round left them out of view
  const s = el('tmStage'); if (!s) return;
  const t = s.getBoundingClientRect().top, lim = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 0) + (($('.lb-tabbar') || {}).offsetHeight || 0);
  if (t < lim || t > innerHeight * .45) goTo(s, under(16));
}
function focusPick() { const b = $('[data-tmset][aria-pressed="true"]', S.root); if (b) b.focus({ preventScroll: true }); }
function draw() {
  if (S.run) { pause(); drawRun(); return; }
  if (S.phase === 'done' && S.last) drawDone(false); else { S.phase = 'pick'; drawPick(); }
}

TOOLS.push({
  id: 'maths', ord: 5, t: 'Mental Maths Drill', for: 'Mental Maths', count: '5 sets, 1 to 5 minutes',
  intro: 'Many trading interviews, and some banking ones, include a timed test of sums like these. Answer as many as you can before the time runs out. Your scores stay in this browser.',
  html: () => '<div class="tm"><div class="tm-stage" id="tmStage"></div><p class="sr" id="tmLive" aria-live="polite"></p></div>',
  init: root => {
    if (S.run && !S.run.paused) pause();   // the tab was drawn again mid-round: hold the clock until you carry on
    S.root = root;
    const m = saved();
    if (!S.set) S.set = SETS.some(s => s[0] === m.set) ? m.set : 'arith';
    if (!S.len) S.len = LENS.some(l => l[0] === m.len) ? m.len : 120;
    draw();
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      const d = b.dataset;
      if (d.tmset) { S.set = d.tmset; keep({ set: S.set }); $$('[data-tmset]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); drawStats(true); }
      else if (d.tmlen) { S.len = +d.tmlen; keep({ len: S.len }); $$('[data-tmlen]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); drawStats(true); }
      else if ('tmgo' in d || 'tmagain' in d) start();
      else if ('tmskip' in d) skip();
      else if ('tmend' in d) finish(true);
      else if ('tmresume' in d) resume();
      else if ('tmchange' in d) { S.phase = 'pick'; drawPick(); focusPick(); }
    });
    root.addEventListener('submit', e => { e.preventDefault(); submit(); });
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey && e.target.id === 'tmIn') { e.preventDefault(); skip(); } });
    root.addEventListener('mousedown', e => { if (e.target.closest('.tm-form button')) e.preventDefault(); });   // keep the cursor, and a phone's keyboard, in the answer box
    if (!S.bound) {
      S.bound = true;
      document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
      document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || !S.run || !S.root || !S.root.isConnected) return;
        const a = document.activeElement; if (a && a !== document.body && !S.root.contains(a)) return;
        e.preventDefault(); finish(true);
      });
    }
  },
});
})();


}
{

/* tool-walk.js */
/* ---------- Three-Statement Walk: pick a change, set the amount and tax rate, and see it move through the income
   statement, the cash flow statement and the balance sheet, in the order you'd say it, with the checks that prove it ties.
   The numbers come from double entry, not from a table of answers: each change is a journal entry, tax is posted on the
   change in taxable income, the income statement and balance sheet are read off the accounts, and the cash flow statement
   is rebuilt by the indirect method from net income and the non-cash balance sheet lines alone. So the two checks are
   real: the balance sheet balances only if the income statement is right, and the cash flow statement's change in cash
   meets the cash account only if the indirect method is right. Figures are computed unrounded and shown to 0.1. ---------- */
(() => {
  const GROUPS = ['Non-Cash Charges', 'Working Capital', 'Investing and Financing'];
  const NAMES = ['Income Statement', 'Cash Flow Statement', 'Balance Sheet'];
  const ST = ['is', 'cf', 'bs'];

  /* number formats: tables show signed changes to 0.1 (a dash for none), prose shows S$ amounts */
  const nil = v => Math.abs(v) < 1e-9;
  const num = v => { const a = Math.abs(v); return a < .05 ? a.toFixed(2) : (Math.round(a * 10 + 1e-7) / 10).toFixed(1); };
  const fv = v => nil(v) ? '–' : (v > 0 ? '+' : '−') + num(v);
  const fz = v => nil(v) ? '0.0' : fv(v);
  const m = v => 'S$' + num(v).replace(/\.0$/, '') + 'm';
  const rf = v => v > 0 ? 'rises' : 'falls';
  const ud = v => v > 0 ? 'up' : 'down';

  /* the changes. je: the journal entry for an amount x, as [account, debit (+) or credit (−)].
     Rows: the lines a candidate would mention on each statement; no "is" rows means the income statement doesn't move. */
  const CASES = [
    { id: 'dep', g: 0, l: 'Depreciation rises', je: x => [['dep', x], ['ppe', -x]],
      q: x => `Depreciation rises by ${m(x)}.`,
      is: ['dep', 'op', 'pti', 'tax', 'ni'], cf: ['ni', 'dep', 'cfo', 'net'], bs: ['cash', 'ppe', 'ta', 're', 'tle'],
      nc: { lead: x => `Depreciation rises by ${m(x)}`, why: 'Depreciation isn’t a cash cost', asset: 'PP&E' } },
    { id: 'wd', g: 0, l: 'Inventory written down', je: x => [['wd', x], ['inv', -x]],
      q: x => `The company writes down ${m(x)} of inventory.`,
      is: ['wd', 'op', 'pti', 'tax', 'ni'], cf: ['ni', 'wd', 'cfo', 'net'], bs: ['cash', 'inv', 'ta', 're', 'tle'],
      nc: { lead: x => `The ${m(x)} write-down is an expense`, why: 'The write-down used no cash', asset: 'inventory' } },
    { id: 'imp', g: 0, l: 'Goodwill impaired', je: x => [['imp', x], ['gw', -x]],
      q: (x, ded) => `The company impairs ${m(x)} of goodwill. The charge ${ded ? 'is' : 'isn’t'} tax-deductible.`,
      is: ['imp', 'op', 'pti', 'tax', 'ni'], cf: ['ni', 'imp', 'cfo', 'net'], bs: ['cash', 'gw', 'ta', 're', 'tle'],
      nc: { lead: x => `The ${m(x)} impairment is an expense`, why: 'The impairment used no cash', asset: 'goodwill' } },
    { id: 'sbc', g: 0, l: 'Share-based pay', je: x => [['sbc', x], ['sc', -x]],
      q: x => `The company pays ${m(x)} of staff costs in shares.`,
      is: ['sbc', 'op', 'pti', 'tax', 'ni'], cf: ['ni', 'sbc', 'cfo', 'net'], bs: ['cash', 'ta', 'sc', 're', 'tle'],
      nc: { lead: x => `Share-based pay of ${m(x)} is an expense`, why: 'Staff were paid in shares, not cash' } },
    { id: 'inv', g: 1, l: 'Inventory bought', je: x => [['inv', x], ['cash', -x]],
      q: x => `The company buys ${m(x)} of inventory with cash.`,
      none: 'Nothing changes. Inventory stays on the balance sheet until it’s sold.',
      cf: ['inv', 'cfo', 'net'], bs: ['cash', 'inv', 'ta', 'tle'],
      say: (r, x) => [
        'Nothing changes on the income statement. The inventory is an asset until it’s sold, and only then does it become cost of sales.',
        `On the cash flow statement, the ${m(x)} increase in inventory comes out of cash from operations, so cash falls by ${m(x)}.`,
        `On the balance sheet, cash is down ${m(x)} and inventory is up ${m(x)}. Total assets don’t change, and nothing moves on the other side.`] },
    { id: 'credit', g: 1, l: 'Sale on credit', je: x => [['ar', x], ['rev', -x]],
      q: x => `The company earns ${m(x)} of revenue on credit, with no cost of sales.`,
      is: ['rev', 'op', 'pti', 'tax', 'ni'], cf: ['ni', 'ar', 'cfo', 'net'], bs: ['cash', 'ar', 'ta', 're', 'tle'],
      say: (r, x, tp) => {
        const T = r.is.tax, N = r.is.ni, C = r.bs.cash;
        return [
          `Revenue rises by ${m(x)}. With no cost of sales, operating income rises by ${m(x)} too. ` + (nil(T) ? `With no tax, net income rises by the full ${m(N)}.` : `At a ${tp}% tax rate, tax rises by ${m(T)}, so net income rises by ${m(N)}.`),
          `On the cash flow statement, net income is up ${m(N)}, but the customer hasn’t paid yet. You take off the ${m(x)} increase in receivables, so ` + (nil(C) ? 'cash doesn’t change.' : `cash from operations falls by ${m(C)}. That’s the tax paid on income you haven’t collected.`),
          `On the balance sheet, receivables are up ${m(x)} and ${nil(C) ? 'cash doesn’t change' : `cash is down ${m(C)}`}, so total assets rise by ${m(r.bs.ta)}. Retained earnings rise by ${m(r.bs.re)} on the other side, so it balances.`];
      } },
    { id: 'collect', g: 1, l: 'Receivable collected', je: x => [['cash', x], ['ar', -x]],
      q: x => `A customer pays the company ${m(x)} it owed.`,
      none: 'Nothing changes. The revenue was booked when the sale was made.',
      cf: ['ar', 'cfo', 'net'], bs: ['cash', 'ar', 'ta', 'tle'],
      say: (r, x) => [
        'Nothing changes on the income statement. The revenue was booked when the sale was made.',
        `On the cash flow statement, the ${m(x)} decrease in receivables adds to cash from operations, so cash rises by ${m(x)}.`,
        `On the balance sheet, cash is up ${m(x)} and receivables are down ${m(x)}. Total assets don’t change, and nothing moves on the other side.`] },
    { id: 'capex', g: 2, l: 'PP&E bought', je: x => [['ppe', x], ['cash', -x]],
      q: x => `The company buys ${m(x)} of PP&E with cash.`,
      none: 'Nothing changes yet. The cost comes through later, as depreciation.',
      cf: ['capex', 'cfi', 'net'], bs: ['cash', 'ppe', 'ta', 'tle'],
      say: (r, x) => [
        'Nothing changes on the income statement yet. The cost reaches it over the asset’s life, as depreciation.',
        `On the cash flow statement, the ${m(x)} of capital expenditure is an investing outflow, so cash falls by ${m(x)}.`,
        `On the balance sheet, cash is down ${m(x)} and PP&E is up ${m(x)}. Total assets don’t change, and nothing moves on the other side.`] },
    { id: 'debt', g: 2, l: 'Debt raised', je: x => [['cash', x], ['debt', -x]],
      q: x => `The company borrows ${m(x)}.`,
      none: 'Nothing changes. Borrowing isn’t income, and interest comes later.',
      cf: ['debt', 'cff', 'net'], bs: ['cash', 'ta', 'debt', 'tle'],
      say: (r, x) => [
        'Nothing changes on the income statement. Borrowing isn’t income, and the interest comes later.',
        `On the cash flow statement, the ${m(x)} of new debt is a financing inflow, so cash rises by ${m(x)}.`,
        `On the balance sheet, cash is up ${m(x)} and debt is up ${m(x)}, so both sides rise by ${m(x)}.`] },
    { id: 'int', g: 2, l: 'Interest paid', je: x => [['int', x], ['cash', -x]],
      q: x => `The company pays ${m(x)} of interest in cash.`,
      is: ['int', 'op', 'pti', 'tax', 'ni'], cf: ['ni', 'cfo', 'net'], bs: ['cash', 'ta', 're', 'tle'],
      say: (r, x, tp) => {
        const T = r.is.tax, N = r.is.ni;
        return [
          `Interest expense rises by ${m(x)}. Operating income doesn’t change, because interest sits below it, but pre-tax income falls by ${m(x)}. ` + (nil(T) ? `With no tax, net income falls by the full ${m(N)}.` : `At a ${tp}% tax rate, tax falls by ${m(T)}, so net income falls by ${m(N)}.`),
          `On the cash flow statement, net income is down ${m(N)}. The interest was paid in cash, so there’s nothing to add back, and cash from operations falls by ${m(r.cf.cfo)}.`,
          `On the balance sheet, cash is down ${m(r.bs.cash)}, so total assets fall by ${m(r.bs.ta)}. Retained earnings fall by ${m(r.bs.re)}, so both sides fall by the same amount.`];
      } },
    { id: 'div', g: 2, l: 'Dividend paid', je: x => [['div', x], ['cash', -x]],
      q: x => `The company pays a ${m(x)} dividend.`,
      none: 'Nothing changes. A dividend isn’t an expense.',
      cf: ['div', 'cff', 'net'], bs: ['cash', 'ta', 're', 'tle'],
      say: (r, x) => [
        'Nothing changes on the income statement. A dividend is a payout of profit, not an expense, so net income and tax don’t move.',
        `On the cash flow statement, the ${m(x)} dividend is a financing outflow, so cash falls by ${m(x)}.`,
        `On the balance sheet, cash is down ${m(x)} and retained earnings are down ${m(x)}, so both sides fall by ${m(x)}.`] },
  ];
  const BY = Object.fromEntries(CASES.map(c => [c.id, c]));

  /* the model. tp is the tax rate in per cent; ded: whether a goodwill impairment is tax-deductible */
  const ACC = ['cash', 'ar', 'inv', 'ppe', 'gw', 'debt', 'sc', 'div', 'rev', 'dep', 'wd', 'imp', 'sbc', 'int'];
  function calc(id, x, tp, ded) {
    const b = Object.fromEntries(ACC.map(k => [k, 0]));
    BY[id].je(x).forEach(([k, v]) => { b[k] += v; });
    // income statement, from the income and expense accounts
    const rev = -b.rev, op = rev - b.dep - b.wd - b.imp - b.sbc, pti = op - b.int;
    const tax = tp / 100 * (pti + (ded ? 0 : b.imp));   // tax at the statutory rate on the change in taxable income
    b.cash -= tax;                                       // paid in cash in the same period: Dr tax, Cr cash
    const ni = pti - tax;
    // balance sheet: assets carry debit balances; debt and equity credit balances; retained earnings take net income less dividends
    const bs = { cash: b.cash, ar: b.ar, inv: b.inv, ppe: b.ppe, gw: b.gw, debt: -b.debt, sc: -b.sc, re: ni - b.div };
    bs.ta = bs.cash + bs.ar + bs.inv + bs.ppe + bs.gw;
    bs.tl = bs.debt; bs.te = bs.sc + bs.re; bs.tle = bs.tl + bs.te;
    // cash flow statement, indirect method: net income, the non-cash charges, then the other balance sheet lines (never the cash account)
    const cf = { ni, dep: b.dep, wd: b.wd, imp: b.imp, sbc: b.sbc, ar: -bs.ar, inv: -(bs.inv + b.wd) };
    cf.cfo = cf.ni + cf.dep + cf.wd + cf.imp + cf.sbc + cf.ar + cf.inv;
    cf.capex = -(bs.ppe + b.dep);                        // PP&E bought: the change in PP&E before this period's depreciation
    cf.cfi = cf.capex - (bs.gw + b.imp);                 // no acquisitions, so goodwill moves only by impairment
    cf.debt = bs.debt; cf.div = -b.div;
    cf.cff = cf.debt + (bs.sc - b.sbc) + cf.div;        // shares issued for cash: share capital less the share-based pay
    cf.net = cf.cfo + cf.cfi + cf.cff;
    return { is: { rev, dep: b.dep, wd: b.wd, imp: b.imp, sbc: b.sbc, int: b.int, op, pti, tax, ni }, cf, bs,
      chk: { bal: bs.ta - bs.tle, cash: cf.net - bs.cash } };
  }

  /* what you'd say, one paragraph per statement, from the numbers */
  function speech(id, r, x, tp, ded) {
    const c = BY[id];
    if (c.say) return c.say(r, x, tp, ded);
    const o = c.nc, T = r.is.tax, N = r.is.ni, C = r.bs.cash;   // a non-cash charge
    const p1 = `${o.lead(x)}, so operating income falls by ${m(x)}. ` + (id === 'imp' && !ded ? `It isn’t tax-deductible, so tax doesn’t change and net income falls by the full ${m(N)}.`
      : nil(T) ? `With no tax, net income falls by the full ${m(N)}.` : `At a ${tp}% tax rate, tax falls by ${m(T)}, so net income falls by ${m(N)}.`);
    const p2 = `On the cash flow statement, net income is down ${m(N)}. ${o.why}, so you add back ${m(x)}. ` + (nil(C) ? 'Cash doesn’t change.' : `Cash from operations rises by ${m(C)}, which is the tax saved.`);
    const p3 = id === 'sbc'
      ? `On the balance sheet, ${nil(C) ? 'cash and total assets don’t change' : `cash is up ${m(C)}, so total assets rise by ${m(r.bs.ta)}`}. On the other side, share capital and reserves rise by ${m(x)} for the shares, and retained earnings fall by ${m(-r.bs.re)}. ` + (nil(r.bs.te) ? 'Equity doesn’t change overall, so it still balances.' : `Equity rises by ${m(r.bs.te)} overall, the same as assets.`)
      : `On the balance sheet, ${nil(C) ? 'cash doesn’t change' : `cash is up ${m(C)}`} and ${o.asset} is down ${m(x)}, so total assets fall by ${m(r.bs.ta)}. Retained earnings fall by ${m(r.bs.re)}, so both sides fall by the same amount.`;
    return [p1, p2, p3];
  }

  /* the lines: label, and a style for subtotals and totals */
  const ROW = {
    is: { rev: 'Revenue', dep: 'Depreciation', wd: 'Inventory write-down', imp: 'Goodwill impairment', sbc: 'Share-based pay', int: 'Interest expense',
      op: ['Operating income', 'sub'], pti: ['Pre-tax income', 'sub'], tax: 'Tax', ni: ['Net income', 'tot'] },
    cf: { ni: 'Net income', dep: 'Add back depreciation', wd: 'Add back write-down', imp: 'Add back impairment', sbc: 'Add back share-based pay',
      ar: 'Receivables', inv: 'Increase in inventory', cfo: ['Cash from operations', 'sub'], capex: 'Capital expenditure', cfi: ['Cash from investing', 'sub'],
      debt: 'Debt raised', div: 'Dividend paid', cff: ['Cash from financing', 'sub'], net: ['Net change in cash', 'tot'] },
    bs: { cash: 'Cash', ar: 'Receivables', inv: 'Inventory', ppe: 'PP&E', gw: 'Goodwill', ta: ['Total assets', 'tot'],
      debt: 'Debt', sc: 'Share capital and reserves', re: 'Retained earnings', tle: ['Liabilities and equity', 'tot'] },
  };
  const label = (st, k, v) => st === 'is' && k === 'tax' ? `Tax at ${TW.t}%` : st === 'cf' && k === 'ar' ? (v < 0 ? 'Increase in receivables' : 'Decrease in receivables') : [].concat(ROW[st][k])[0];

  /* state: kept for the session; the change, amount and tax rate are also saved in this browser */
  const S0 = (typeof lib === 'function' && lib().walk) || {};
  const within = (v, lo, hi, d) => Number.isFinite(+v) && +v >= lo && +v <= hi ? Math.round(+v) : d;
  const TW = { c: BY[S0.c] ? S0.c : 'dep', a: within(S0.a, 1, 100, 10), t: within(S0.t, 0, 40, 17), ded: !!S0.d, practise: false, step: 3, io: null };
  const save = () => { if (typeof libSet === 'function') libSet({ walk: { c: TW.c, a: TW.a, t: TW.t, d: TW.ded } }); };
  const SL = [['a', 'Amount', 'S$m', 1, 100], ['t', 'Tax rate', '%', 0, 40]];
  const WALK = [0, 320, 640], WALK_CHK = 1150;   // the stagger: income statement, then cash flow, then balance sheet, then the checks

  const html = () => `<div class="tw-in">
<fieldset class="tw-cases"><legend>The Change</legend><div class="tw-grps">${GROUPS.map((g, i) => `<div class="tw-grp" role="group" aria-labelledby="tw-g${i}"><p class="tw-gh" id="tw-g${i}">${g}</p>${CASES.filter(c => c.g === i).map(c => `<label class="tw-opt"><input type="radio" name="twCase" value="${c.id}"${c.id === TW.c ? ' checked' : ''}><span>${esc(c.l)}</span></label>`).join('')}</div>`).join('')}</div></fieldset>
<div class="lb-sls tw-sls">${SL.map(([k, l, u, lo, hi]) => `<label class="lb-sl"><span class="lb-sl-l">${l}</span><span class="lb-sl-v"><output data-two="${k}">${TW[k]}</output> <small>${u}</small></span><input type="range" min="${lo}" max="${hi}" step="1" value="${TW[k]}" data-tws="${k}" aria-label="${l}, ${u}"></label>`).join('')}</div></div>
<div class="lb-panel tw-out${RM() ? '' : ' tw-wait'}">
<div class="tw-hd"><div class="tw-qw"><p class="tw-k">The Question</p><p class="tw-q"></p><label class="toggle tw-ded" hidden><input type="checkbox" data-twded> Treat the impairment as tax-deductible</label></div>
<div class="tw-ctl"><div class="seg small" role="group" aria-label="How to show the answer"><button type="button" data-twm="all">Show All</button><button type="button" data-twm="step">Step Through</button></div><button type="button" class="linkbtn tw-again" data-twm="again" hidden>Start again</button></div></div>
<div class="tw-fs">${ST.map((s, i) => `<section class="tw-st" data-st="${s}" aria-labelledby="tw-h-${s}"><h4 class="tw-sh" id="tw-h-${s}"><span class="tw-n" aria-hidden="true">${i + 1}</span><span>${NAMES[i]}</span><small>S$m</small></h4><div class="tw-b"></div></section>`).join('')}</div>
<div class="tw-chk"></div>
<div class="tw-say"><p class="lb-rk">What You’d Say</p><div class="tw-sayb" aria-live="polite"></div></div></div>
<p class="tw-note">Interview conventions: tax at the statutory rate on any pre-tax change, paid in cash; no deferred tax; working capital and interest in cash from operations. Goodwill impairment is treated as not tax-deductible, as it usually isn’t, but some interviewers assume it is, so you can switch it. S$m, rounded to 0.1.</p>`;

  /* draw everything from the state. go: delays (ms) for the statements that should play in, by index; chk: delay for the checks */
  function draw(root, go = {}, chk = null) {
    const c = BY[TW.c], x = TW.a, tp = TW.t, r = calc(TW.c, x, tp, TW.ded), say = speech(TW.c, r, x, tp, TW.ded), s = TW.step;
    $('.tw-q', root).textContent = c.q(x, TW.ded) + (c.is && !(c.id === 'imp' && !TW.ded) ? ` Tax is ${tp}%.` : '');
    const dd = $('.tw-ded', root); dd.hidden = c.id !== 'imp'; $('input', dd).checked = TW.ded;
    $$('[data-twm="all"],[data-twm="step"]', root).forEach(b => b.setAttribute('aria-pressed', (b.dataset.twm === 'step') === TW.practise));
    $('.tw-again', root).hidden = !(TW.practise && s > 0);
    $$('.tw-st', root).forEach((el, i) => {
      const st = ST[i], keys = c[st], vals = r[st], off = i >= s, d = go[i];
      el.classList.toggle('tw-off', off);
      el.classList.remove('tw-go'); el.style.setProperty('--d', (d || 0) + 'ms');
      const body = keys ? `<table class="tw-t" aria-labelledby="tw-h-${st}"><tbody>${keys.map((k, j) => {
        const v = vals[k], cls = ['tw-' + (nil(v) ? 'nil' : v > 0 ? 'up' : 'dn')], kind = [].concat(ROW[st][k])[1];
        if (kind) cls.push('tw-' + kind);
        if (st === 'bs' && keys[j - 1] === 'ta' && k !== 'tle') cls.push('tw-gap');
        return `<tr class="${cls.join(' ')}" style="--r:${j}"><th scope="row">${esc(label(st, k, v))}</th><td><span class="tw-v">${fv(v)}</span></td></tr>`; }).join('')}</tbody></table>`
        : `<p class="tw-none" style="--r:0">${esc(c.none)}</p>`;
      const hide = !off ? '' : i === s ? `<button type="button" class="tw-hide" data-twnext>Show the ${NAMES[i]} <i class="ic ic-go" aria-hidden="true"></i></button>`
        : `<p class="tw-hide">Then the ${NAMES[i]}</p>`;
      $('.tw-b', el).innerHTML = body + hide;
      if (d != null && !off) { void el.offsetWidth; el.classList.add('tw-go'); }
    });
    const ok = (lab, d, eq) => `<p class="${nil(d) ? 'tw-ok' : 'tw-bad'}"><i class="ic ${nil(d) ? 'ic-check' : 'ic-plus'}" aria-hidden="true"></i><b>${lab}</b><span>${eq}${nil(d) ? '' : `, out by ${num(d)}`}</span></p>`;
    const k = $('.tw-chk', root);
    k.innerHTML = ok(nil(r.chk.bal) ? 'Balance sheet balances' : 'Balance sheet doesn’t balance', r.chk.bal, `Assets ${fz(r.bs.ta)} = liabilities ${fz(r.bs.tl)} + equity ${fz(r.bs.te)}`)
      + ok(nil(r.chk.cash) ? 'Cash ties' : 'Cash doesn’t tie', r.chk.cash, `Cash flow statement ${fz(r.cf.net)} = balance sheet cash ${fz(r.bs.cash)}`);
    k.classList.toggle('tw-off', s < 3); k.setAttribute('aria-hidden', s < 3);
    k.classList.remove('tw-go'); k.style.setProperty('--d', (chk || 0) + 'ms');
    if (chk != null && s === 3) { void k.offsetWidth; k.classList.add('tw-go'); }
    $('.tw-sayb', root).innerHTML = s ? say.slice(0, s).map((p, i) => `<p${go[i] != null ? ` class="tw-go" style="--d:${go[i]}ms"` : ''}>${esc(p)}</p>`).join('')
      : '<p class="tw-ph">Say your answer out loud, then show each statement in turn.</p>';
  }

  /* the slider's filled track and its number */
  const slide = (root, i) => { i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'); $(`[data-two="${i.dataset.tws}"]`, root).textContent = i.value; };

  function init(root) {
    if (TW.io) { TW.io.disconnect(); TW.io = null; }
    $$('[data-tws]', root).forEach(i => slide(root, i));
    const out = $('.tw-out', root);
    TW.step = TW.practise ? 0 : 3;
    draw(root);
    // the first time the answer comes into view, it plays in the order you'd say it
    if (out.classList.contains('tw-wait')) {
      const play = () => { out.classList.remove('tw-wait'); if (!TW.practise) draw(root, WALK, WALK_CHK); };
      if ('IntersectionObserver' in window) {
        TW.io = new IntersectionObserver(es => { if (!root.isConnected) { TW.io.disconnect(); return; } if (es.some(e => e.isIntersecting)) { TW.io.disconnect(); TW.io = null; play(); } }, { threshold: .2 });
        TW.io.observe(out);
      } else play();
    }
    root.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'twCase') { TW.c = t.value; TW.step = TW.practise ? 0 : 3; out.classList.remove('tw-wait'); draw(root, TW.practise ? {} : WALK, WALK_CHK); save(); }
      else if (t.matches('[data-twded]')) { TW.ded = t.checked; draw(root); save(); }
      else if (t.matches('[data-tws]')) save();
    });
    root.addEventListener('input', e => {
      const t = e.target; if (!t.matches('[data-tws]')) return;
      TW[t.dataset.tws] = +t.value; slide(root, t); out.classList.remove('tw-wait'); draw(root);
    });
    root.addEventListener('click', e => {
      const t = e.target, mb = t.closest('[data-twm]');
      if (t.closest('[data-twnext]')) {
        const had = root.contains(document.activeElement) && document.activeElement.closest('[data-twnext]');
        TW.step = Math.min(3, TW.step + 1); draw(root, { [TW.step - 1]: 0 }, 650);
        if (had) ($('[data-twnext]', root) || [$('.tw-again', root), $('[data-twm="step"]', root)].find(b => b.offsetParent)).focus({ preventScroll: true });
        return;
      }
      if (!mb) return;
      out.classList.remove('tw-wait');
      const k = mb.dataset.twm;
      if (k === 'all') {
        const from = TW.step; TW.practise = false; TW.step = 3;
        draw(root, Object.fromEntries([0, 1, 2].filter(i => i >= from).map((i, j) => [i, j * 160])), from < 3 ? 160 * (2 - from) + 500 : null);
      } else { TW.practise = true; TW.step = 0; draw(root); if (k === 'again') $('[data-twnext]', root).focus({ preventScroll: true }); }
    });
  }

  TOOLS.push({ id: 'walk', ord: 1, t: 'Three-Statement Walk', for: 'Accounting', count: `${CASES.length} changes, any tax rate`,
    intro: 'Most technical rounds ask you to walk a change through the three statements. Pick one, set the amount and tax rate, and say your answer before you read ours.',
    html, init, model: { CASES, calc, speech, fv, m } });
})();


}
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
document.getElementById('quizBox')?.remove();   // app.js's old seven-question quiz drew its .opt buttons here; this quiz replaces it
{ const v = document.querySelector('.view:not([hidden])')?.dataset.view; if (v) window.prepRender(v); }   // app.js routed before this file loaded

}
