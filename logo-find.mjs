// Finds a firm's logo from its website: logo.dev first, then the site's own large icon / header logo, then Google's favicon cache.
// Used by dir-logos.mjs (Firm Directory) and fetch-jobs.mjs (daily roles). Returns [bytes, ext] or null.
const UA = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };
const get = (u, ms = 15000) => fetch(u, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(ms) }).catch(() => null);
const isImg = async res => res?.ok && /^image\//.test(res.headers.get('content-type') || '') ? Buffer.from(await res.arrayBuffer()) : null;

const ext = res => ({ 'image/svg+xml': 'svg', 'image/jpeg': 'jpg', 'image/webp': 'webp' })[(res.headers.get('content-type') || '').split(';')[0]] || 'png';
export async function find(url, key) {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (key) { const b = await isImg(await get(`https://img.logo.dev/${host}?token=${key}&size=128&format=png&retina=true&fallback=404`)); if (b) return [b, 'png']; }
  const page = await get(url); if (!page?.ok) return null;
  const html = await page.text();
  // largest declared touch icon / icon; tiny favicons look blurry in the 44px tile
  const icons = [...html.matchAll(/<link[^>]+>/gi)].map(m => m[0]).filter(t => /rel=["'][^"']*(apple-touch-icon|icon)[^"']*["']/i.test(t))
    .map(t => ({ href: (t.match(/href=["']([^"']+)/i) || [])[1], size: +((t.match(/sizes=["'](\d+)/i) || [])[1] || (/apple-touch/i.test(t) ? 180 : 16)) }))
    .filter(i => i.href && i.size >= 96).sort((a, b) => b.size - a.size);
  // the site's own header logo: an <img> whose src, alt or class says "logo"
  const logos = [...html.matchAll(/<img[^>]+>/gi)].map(m => m[0]).filter(t => /logo/i.test(t))
    .map(t => ({ href: (t.match(/\s(?:data-)?src=["']([^"']+)/i) || [])[1] })).filter(i => i.href && !i.href.startsWith('data:')).slice(0, 2);
  for (const i of [...icons, ...logos, { href: '/apple-touch-icon.png' }]) {
    const u = new URL(i.href, page.url).href, res = await get(u), b = await isImg(res);
    if (b && b.length > 1500) return [b, ext(res)];
  }
  // last try: Google's favicon cache, only if it holds a real icon of 64px or more (its default globe is 16px)
  const res = await get(`https://www.google.com/s2/favicons?domain=${host}&sz=128`), b = await isImg(res);
  if (b && b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(16) >= 64) return [b, 'png'];
  return null;
}

