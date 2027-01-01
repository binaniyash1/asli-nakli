"""Draws the app icons and the share image for the hosted site."""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
WALL, GENDA, RANI, PAPER = (22, 26, 74), (255, 184, 28), (212, 24, 111), (255, 244, 214)
rozha = lambda s: ImageFont.truetype("fonts/RozhaOne.ttf", s, layout_engine=ImageFont.Layout.BASIC)
hind = lambda s: ImageFont.truetype("fonts/Hind-SemiBold.ttf", s)

def toran(d, w, h, tri):
    n = w // tri + 2
    for k in range(n):
        x = k * tri - tri // 2
        d.polygon([(x, 0), (x + tri, 0), (x + tri // 2, h)], fill=GENDA if k % 2 == 0 else RANI)

def icon(size, pad=0.0):
    s = 4 * size
    im = Image.new("RGB", (s, s), WALL); d = ImageDraw.Draw(im)
    toran(d, s, int(s * 0.16), int(s * 0.2))
    f = rozha(int(s * (0.40 - pad)))
    for dy, txt in ((0.44, "Asli"), (0.74, "Nakli")):
        off = int(s * 0.02)
        d.text((s / 2 + off, s * dy + off), txt, font=f, fill=RANI, anchor="mm")
        d.text((s / 2, s * dy), txt, font=f, fill=GENDA, anchor="mm")
    return im.resize((size, size), Image.LANCZOS)

icon(512, 0.06).quantize(64).save(out / "icon-512.png", optimize=True)
icon(192, 0.06).quantize(64).save(out / "icon-192.png", optimize=True)
icon(180, 0.04).quantize(64).save(out / "icon-180.png", optimize=True)

W, H = 1200, 630
im = Image.new("RGB", (W, H), WALL); d = ImageDraw.Draw(im)
for y in range(40, H, 44):
    for x in range(20, W, 44):
        d.ellipse([x, y, x + 3, y + 3], fill=(38, 43, 96))
toran(d, W, 42, 88)
f = rozha(190)
d.text((88, 250), "Asli Nakli", font=f, fill=RANI, anchor="lm")
d.text((80, 242), "Asli Nakli", font=f, fill=GENDA, anchor="lm")
d.text((84, 400), "The desi Undercover game", font=hind(60), fill=PAPER, anchor="lm")
d.text((84, 480), "One phone. Pass it around. Find the imposter.", font=hind(40), fill=(189, 186, 224), anchor="lm")
im.quantize(96).save(out / "og.png", optimize=True)

(out / "manifest.webmanifest").write_text(json.dumps({
    "name": "Asli Nakli", "short_name": "Asli Nakli",
    "description": "The desi Undercover party game",
    "start_url": "/", "scope": "/", "display": "standalone", "orientation": "portrait",
    "background_color": "#161A4A", "theme_color": "#161A4A",
    "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]}, indent=2))

(out / "sw.js").write_text("""/* Keeps the game playable without a connection. The page itself is always fetched fresh when online. */
const CACHE = 'asli-nakli-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = /(^|\\.)fonts\\.(googleapis|gstatic)\\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !font) return;
  if (url.origin === location.origin && (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/'))) return;
  if (font) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { c.put(req, res.clone()); return res; }))));
    return;
  }
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(hit => hit || caches.match('/'))));
});
""")

(out / "vercel.json").write_text(json.dumps({
    "cleanUrls": True,
    "headers": [
        {"source": "/sw.js", "headers": [{"key": "Cache-Control", "value": "no-cache"}]},
        {"source": "/(.*)", "headers": [{"key": "X-Content-Type-Options", "value": "nosniff"}, {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"}]}
    ]}, indent=2))
(out / "api").mkdir(exist_ok=True)
(out / "api" / "geo.js").write_text("""// Returns the rough place of the visitor, worked out by Vercel from the connection. Nothing is stored here.
const IN = {AN:'Andaman and Nicobar Islands',AP:'Andhra Pradesh',AR:'Arunachal Pradesh',AS:'Assam',BR:'Bihar',CH:'Chandigarh',CT:'Chhattisgarh',CG:'Chhattisgarh',DH:'Dadra and Nagar Haveli and Daman and Diu',DN:'Dadra and Nagar Haveli and Daman and Diu',DD:'Dadra and Nagar Haveli and Daman and Diu',DL:'Delhi',GA:'Goa',GJ:'Gujarat',HR:'Haryana',HP:'Himachal Pradesh',JK:'Jammu and Kashmir',JH:'Jharkhand',KA:'Karnataka',KL:'Kerala',LA:'Ladakh',LD:'Lakshadweep',MP:'Madhya Pradesh',MH:'Maharashtra',MN:'Manipur',ML:'Meghalaya',MZ:'Mizoram',NL:'Nagaland',OR:'Odisha',OD:'Odisha',PY:'Puducherry',PB:'Punjab',RJ:'Rajasthan',SK:'Sikkim',TN:'Tamil Nadu',TG:'Telangana',TS:'Telangana',TR:'Tripura',UP:'Uttar Pradesh',UT:'Uttarakhand',UK:'Uttarakhand',WB:'West Bengal'};
export function GET(request) {
  const h = request.headers;
  const country = h.get('x-vercel-ip-country') || '';
  const code = h.get('x-vercel-ip-country-region') || '';
  let city = '';
  try { city = decodeURIComponent(h.get('x-vercel-ip-city') || ''); } catch (e) {}
  const state = country === 'IN' && IN[code] ? IN[code] : code;
  return new Response(JSON.stringify({ city, state, country }), { headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' } });
}
""")
(out / "robots.txt").write_text("User-agent: *\nAllow: /\n")
print(sorted(p.name + ":" + str(p.stat().st_size) for p in out.iterdir()))
