// The same job in two feeds, worded differently: same firm, same title words once filler is gone, one title adding at most one word
// ("Intern, Private Credit (6 Months)" = "Private Credit Intern"); Analyst vs Intern, Singapore vs Hong Kong stay apart.
// Used by fetch-jobs.mjs (one copy per role on the board) and post-telegram.mjs (never post a role twice). Checks: node fetch-jobs.mjs --test-types
const FILLER = new Set('the and of a an for in at with to month months year years jan feb mar apr may jun jul aug sep sept oct nov dec january february march april june july august september october november december'.split(' '));
const roleWords = t => new Set(String(t).toLowerCase().replace(/internship/g, 'intern').replace(/investments/g, 'investment').replace(/[^a-z0-9]+/g, ' ').split(' ').filter(w => w && !FILLER.has(w) && !/^\d+$/.test(w)));
const firmKey = f => String(f).toLowerCase().replace(/[^a-z0-9]/g, '');
export const sameRole = (a, b) => {
  if (firmKey(a.firm) !== firmKey(b.firm)) return false;
  if (String(a.title).toLowerCase() === String(b.title).toLowerCase()) return true;
  let s = roleWords(a.title), l = roleWords(b.title); if (s.size > l.size) [s, l] = [l, s];
  return s.size >= 2 && l.size - s.size <= 1 && [...s].every(w => l.has(w));
};
