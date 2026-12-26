/* Nothing from Google loads before the visitor clicks "Zustimmen". */
{
const C = window.PHI || {}, KEY = 'phi-consent', $ = i => document.getElementById(i);
const active = !!(C.ga4 || C.ads || C.preview);
const get = () => { try { return localStorage.getItem(KEY) } catch { return null } };
const set = v => { try { localStorage.setItem(KEY, v) } catch {} };
let loaded = false;
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments) }
function load() {
  if (loaded || !(C.ga4 || C.ads)) return;
  loaded = true;
  gtag('consent', 'default', { ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied' });
  gtag('js', new Date());
  if (C.ga4) gtag('config', C.ga4);
  if (C.ads) gtag('config', C.ads);
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + (C.ga4 || C.ads);
  document.head.append(s);
  // GEO: visits that arrive from AI assistants
  const ai = document.referrer.match(/(chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai)/);
  if (ai) track('ai_referral', { ai_source: ai[1] });
}
function track(name, p) { if (loaded) gtag('event', name, p || {}) }
window.phiTrack = track;
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ev]'); if (!a) return;
  track(a.dataset.ev, { position: a.dataset.pos });
  if (a.dataset.ev === 'click_call' && C.ads && C.callLabel) track('conversion', { send_to: C.ads + '/' + C.callLabel });
});
const m = $('mittagsmenue');
if (m && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(x => { if (loaded && x.some(i => i.isIntersecting)) { track('view_menu'); io.disconnect() } }, { rootMargin: '0px 0px -40% 0px' });
  io.observe(m);
}
if (active) {
  $('cookies').hidden = false;
  const v = get();
  if (v === 'yes') load(); else if (v !== 'no') $('consent').hidden = false;
  $('yes').onclick = () => { set('yes'); $('consent').hidden = true; load() };
  $('no').onclick = () => {
    set('no'); $('consent').hidden = true;
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^(_ga|_gcl|_gid)/.test(n)).forEach(n => {
      const h = location.hostname.split('.');
      for (const d of ['', ';domain=.' + h.join('.'), ';domain=.' + h.slice(-2).join('.')]) document.cookie = n + '=;Max-Age=0;path=/' + d;
    });
    if (loaded) location.reload();
  };
  $('cookies').onclick = () => { $('consent').hidden = false; $('no').focus() };
}
// Open / closed, always in German time
const o = $('open');
if (o) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const t = +p.hour * 60 + +p.minute, mon = p.weekday === 'Mon', lunch = t >= 660 && t < 900, eve = t >= 1020 && t < 1290;
  o.textContent = mon ? 'Montag ist Ruhetag. Dienstag ab 11:00 Uhr wieder da.'
    : lunch ? 'Laut Öffnungszeiten geöffnet bis 15:00 Uhr' : eve ? 'Laut Öffnungszeiten geöffnet bis 21:30 Uhr'
    : t < 660 ? 'Heute ab 11:00 Uhr geöffnet' : t < 1020 ? 'Pause bis 17:00 Uhr'
    : p.weekday === 'Sun' ? 'Geschlossen. Dienstag ab 11:00 Uhr wieder da.' : 'Geschlossen. Morgen ab 11:00 Uhr wieder da.';
}
}
