{
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)], ev = (n, p) => window.phiTrack && window.phiTrack(n, p);
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
const copy = async (b, t) => { const o = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Kopiert' } catch { b.textContent = 'Nicht möglich' } setTimeout(() => b.textContent = o, 1800) };
if ($('mittagsmenue')) {
  const rows = all('.list li');
  all('.chips button').forEach(b => b.onclick = () => {
    all('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
    rows.forEach(r => r.hidden = b.dataset.f !== 'alle' && !r.dataset.tags.split(' ').includes(b.dataset.f));
    ev('filter_menu', { filter: b.dataset.f });
  });
  const D = Object.fromEntries(rows.map(r => [r.dataset.code, r.dataset])), K = 'phi-merkzettel';
  let z = {};
  try { const s = JSON.parse(localStorage.getItem(K)) || {}; for (const c in s) if (D[c] && s[c] > 0) z[c] = Math.min(99, Math.floor(s[c])) } catch {}
  const sum = () => Object.keys(z).reduce((a, c) => a + z[c] * D[c].price, 0);
  const draw = () => {
    const k = Object.keys(z), n = k.reduce((a, c) => a + z[c], 0);
    $('posten').innerHTML = k.map(c => `<li><span>${c} ${D[c].name}</span><span class="q"><button type="button" data-c="${c}" data-n="-1" aria-label="${c} weniger">−</button>${z[c]}<button type="button" data-c="${c}" data-n="1" aria-label="${c} mehr">+</button></span></li>`).join('');
    $('leer').hidden = n > 0; $('summe').hidden = $('zacts').hidden = $('zahl').hidden = !n;
    $('summe').textContent = 'Summe: ' + euro(sum()); $('zahl').textContent = n;
    rows.forEach(r => { const q = z[r.dataset.code]; r.querySelector('.add').textContent = q ? 'Gemerkt: ' + q : 'Merken' });
    try { localStorage.setItem(K, JSON.stringify(z)) } catch {}
  };
  const add = (c, n) => { z[c] = Math.min(99, (z[c] || 0) + n); if (z[c] < 1) delete z[c]; draw() };
  rows.forEach(r => r.querySelector('.add').onclick = () => { add(r.dataset.code, 1); ev('add_to_list', { item: r.dataset.code }) });
  $('posten').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { c, n } = b.dataset; add(c, +n); const f = document.querySelector(`#posten [data-c="${c}"][data-n="${n}"]`); if (f) f.focus() };
  $('leeren').onclick = () => { z = {}; draw() };
  $('kopieren').onclick = e => copy(e.currentTarget, Object.keys(z).map(c => `${z[c]}x ${c} ${D[c].name}`).join('\n') + '\nSumme: ' + euro(sum()));
  $('adresse').onclick = e => copy(e.currentTarget, e.currentTarget.dataset.copy);
  draw();
  const g = $('gross'), { d: G, n: NAME } = window.GERICHTE, codes = rows.map(r => r.dataset.code), photos = all('.gal [data-z]').map(b => b.dataset.z);
  let set = codes, at = 0;
  const show = i => {
    at = (i + set.length) % set.length;
    const x = G[set[at]], m = g.querySelector('img');
    g.classList.toggle('nopic', !x.img);
    m.src = x.img ? 'img/' + x.img + '.jpg' : 'img/logo.png'; m.alt = x.img ? x.t : '';
    $('gt').textContent = x.t; $('gd').textContent = [x.d, x.p].filter(Boolean).join(' · '); $('gd').hidden = !x.d;
    $('gz').innerHTML = x.z.map(k => `<li><svg aria-hidden="true"><use href="#z-${k}"/></svg>${NAME[k]}</li>`).join('');
    $('gm').hidden = !x.c; $('gm').textContent = x.c && z[x.c] ? 'Gemerkt: ' + z[x.c] : 'Merken';
    g.scrollTop = 0; tune(x);
  };
  all('[data-z]').forEach(b => b.onclick = () => {
    set = codes.includes(b.dataset.z) && !b.closest('.gal') ? codes : photos; show(set.indexOf(b.dataset.z)); g.showModal(); ev('view_ingredients', { item: b.dataset.z });
  });
  $('gm').onclick = () => { const c = G[set[at]].c; add(c, 1); $('gm').textContent = 'Gemerkt: ' + z[c]; ev('add_to_list', { item: c }) };
  $('vor').onclick = () => show(at - 1); $('nach').onclick = () => show(at + 1); $('zu').onclick = () => g.close();
  g.onclick = e => { if (e.target === g) g.close() };
  g.onkeydown = e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1) };
  const M = 'phi-effekte', root = document.documentElement, eb = $('beweg');
  let calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  try { const s = localStorage.getItem(M); if (s) calm = s === 'aus' } catch {}
  const mood = () => { root.classList.toggle('still', calm); eb.setAttribute('aria-pressed', !calm); eb.textContent = calm ? 'Effekte an' : 'Effekte aus' };
  mood();
  const fx = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { threshold: .2 });
  all('i.fx').forEach(e => fx.observe(e));
  // Bamboo and lotus bend softly as one piece (WebGL); without WebGL the still picture stays
  const FS = `precision highp float;varying vec2 v;uniform sampler2D s;uniform float t,k;
  void main(){vec2 p=v,d=vec2(0.);
  if(k<.5){float m=pow(1.-p.x,1.3);
    d.y=.030*m*sin(t*.9)+.007*m*sin(t*1.9+p.x*6.);
    d.x=.016*p.y*m*sin(t*.7+1.)+.006*p.y*sin(t*1.7+p.x*9.);
    d.x*=smoothstep(1.,.85,p.x);}
  else{float w=smoothstep(.46,.60,p.x),h=clamp((.90-p.y)/.80,0.,1.);
    d.x=.024*w*pow(h,1.4)*sin(t*.8);
    d+=(p-vec2(.77,.40))*.016*sin(t*1.1)*w*smoothstep(.42,.05,distance(p,vec2(.77,.36)));
    float q=smoothstep(.18,.26,p.x)*smoothstep(.56,.46,p.x)*smoothstep(.60,.66,p.y)*smoothstep(.96,.84,p.y);
    d.y+=.009*q*sin(t*1.2+p.x*7.);
    float r=smoothstep(.44,.30,p.x)*smoothstep(.80,.90,p.y);
    d.x+=.007*r*sin(p.y*70.-t*2.2);d.y+=.005*r*sin(p.x*24.-t*1.8);
    d.x*=smoothstep(1.,.86,p.x);}
  p+=d;vec2 e=step(vec2(0.),p)*step(p,vec2(1.,1.));gl_FragColor=texture2D(s,clamp(p,0.,1.))*(k<.5?e.x*e.y:1.);}`;
  all('.deko').forEach(box => {
    const img = box.querySelector('img'), cv = box.querySelector('canvas');
    let gl, raf = 0, seen = false, T = 0, last = 0, ut;
    const frame = now => { raf = 0; if (!gl || !seen || calm) { last = 0; return } T += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; gl.uniform1f(ut, T); gl.drawArrays(5, 0, 4); raf = requestAnimationFrame(frame) };
    const wake = () => { if (gl && seen && !calm && !raf) raf = requestAnimationFrame(frame) };
    const size = () => { const r = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(box.clientWidth * r); cv.height = Math.round(box.clientHeight * r); gl.viewport(0, 0, cv.width, cv.height); gl.drawArrays(5, 0, 4) };
    const init = () => {
      gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return;
      const pr = gl.createProgram(), add = (ty, src) => { const x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(pr, x) };
      add(35633, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'); add(35632, FS); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, 35714)) { gl = null; return }
      gl.useProgram(pr); gl.bindBuffer(34962, gl.createBuffer()); gl.bufferData(34962, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 35044);
      const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, 5126, false, 0, 0);
      gl.pixelStorei(37441, true); gl.bindTexture(3553, gl.createTexture());
      for (const [k, x] of [[10242, 33071], [10243, 33071], [10241, 9729], [10240, 9729]]) gl.texParameteri(3553, k, x);
      gl.texImage2D(3553, 0, 6408, 6408, 5121, img);
      ut = gl.getUniformLocation(pr, 't'); gl.uniform1f(gl.getUniformLocation(pr, 'k'), +box.dataset.w); gl.uniform1f(ut, T);
      cv.hidden = false; size(); img.style.visibility = 'hidden';
      const ro = new ResizeObserver(() => gl && size()); ro.observe(box);
      cv.addEventListener('webglcontextlost', () => { gl = null; cv.hidden = true; img.style.visibility = '' });
      wake();
    };
    const vis = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake() }); vis.observe(box);
    eb.addEventListener('click', () => setTimeout(wake));
    img.decode().then(init).catch(() => {});
  });
  // Bamboo leaves drift down over the whole page; "Effekte aus" stops and hides them
  {
    const cv = document.createElement('canvas'), x = cv.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a);
    cv.className = 'laub'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
    const greens = ['#5f9a45', '#7fae4e', '#4c8a4a', '#a3b455'];
    let W = 0, H = 0, raf = 0, last = 0, leaves = [];
    const leaf = top => ({ x: rnd(-.05, 1), y: top ? rnd(-.2, -.06) : rnd(-.1, 1), l: rnd(24, 42), v: rnd(26, 48), sway: rnd(18, 46), f: rnd(.5, 1), a: rnd(0, 6.3), r: rnd(0, 6.3), s: rnd(-.5, .5), o: rnd(.55, .85), c: greens[Math.floor(rnd(0, greens.length))] });
    const size = () => {
      const r = Math.min(1.5, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * r); cv.height = Math.round(H * r); x.setTransform(r, 0, 0, r, 0, 0);
      const n = Math.max(8, Math.min(18, Math.round(W / 70)));
      while (leaves.length < n) leaves.push(leaf(false));
      leaves.length = n;
    };
    const frame = now => {
      raf = 0; if (calm) { last = 0; return }
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      x.clearRect(0, 0, W, H);
      leaves.forEach((p, i) => {
        p.a += p.f * dt; p.r += p.s * dt; p.y += p.v * (1 + .3 * Math.sin(p.a * 2)) * dt / H; p.x += 7 * dt / W;
        if (p.y * H > H + 50) p = leaves[i] = leaf(true);
        x.save();
        x.translate(p.x * W + Math.sin(p.a) * p.sway, p.y * H); x.rotate(p.r + Math.sin(p.a) * .6); x.scale(1, .35 + .65 * Math.abs(Math.cos(p.a * 1.3)));
        const h = p.l / 2, w = p.l * .13;
        x.globalAlpha = p.o; x.fillStyle = p.c;
        x.beginPath(); x.moveTo(-h, 0); x.bezierCurveTo(-h * .6, -w * 1.5, h * .2, -w, h, 0); x.bezierCurveTo(h * .2, w, -h * .6, w * 1.5, -h, 0); x.fill();
        x.strokeStyle = '#2f6b35'; x.lineWidth = .8; x.beginPath(); x.moveTo(-h - 4, 0); x.lineTo(h * .8, 0); x.stroke();
        x.restore();
      });
      raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!calm && !raf) raf = requestAnimationFrame(frame) };
    size(); addEventListener('resize', size); eb.addEventListener('click', () => setTimeout(wake)); wake();
  }
  eb.onclick = () => {
    calm = !calm; mood(); try { localStorage.setItem(M, calm ? 'aus' : 'an') } catch {}
    all('.vid video').forEach(v => { const r = v.getBoundingClientRect(); if (calm) v.pause(); else if (!v.dataset.off && r.top < innerHeight && r.bottom > 0) v.play().catch(() => {}) });
  };
  // Music: flute theme on the page, one piece per dish in the ingredient view.
  // It tries to start at once; browsers that refuse get it at the first tap, click or key. "Musik aus" is remembered.
  const btns = [$('musik'), $('dmusik')], K2 = 'phi-musik', iOS = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let want = false, off = false, scene = null, armed = false;
  try { off = localStorage.getItem(K2) === 'aus' } catch {}
  const label = t => btns.forEach(b => { b.setAttribute('aria-pressed', want); b.querySelector('span').textContent = t || (want ? 'Musik aus' : 'Musik an') });
  const player = () => {
    const a = new Audio(); a.loop = true; a.preload = 'none'; a.volume = 0;
    let fade, name = '', blob = '', on = false;
    const to = (goal, done) => { clearInterval(fade); fade = setInterval(() => { a.volume = Math.max(0, Math.min(1, a.volume + (goal > a.volume ? .08 : -.12))); if (a.volume === goal) { clearInterval(fade); done && done() } }, 50) };
    const play = () => a.play().then(() => { if (on) to(1); return true }, async e => {
      if (!on || e.name === 'AbortError') return true;
      if (e.name === 'NotAllowedError' || blob === name) return false;
      blob = name;
      try { const r = await fetch('ton/' + name + '.mp3'); if (!r.ok) return false; a.src = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' })); return on ? play() : true } catch { return false }
    });
    return {
      start(n) { on = true; if (n !== name) { clearInterval(fade); name = n; a.volume = .15; a.src = 'ton/' + n + '.mp3' } return play() },
      stop(now) { on = false; if (a.paused) { clearInterval(fade); return } if (iOS || now) { clearInterval(fade); a.pause() } else to(0, () => a.pause()) }
    };
  };
  const theme = player(), dish = player();
  const sync = now => {
    if (!want || document.hidden) { theme.stop(now); dish.stop(now); return Promise.resolve(true) }
    if (scene) { theme.stop(); return dish.start(scene) }
    dish.stop(); return theme.start('sao');
  };
  const disarm = () => { armed = false; ['click', 'touchend', 'keydown'].forEach(k => document.removeEventListener(k, first, true)) };
  const quiet = () => { want = false; theme.stop(true); dish.stop(true); label() };
  function first(e) {
    if (e.target.closest && e.target.closest('a[href^="tel:"],#musik,#dmusik')) return;
    if (off) return disarm();
    want = true; label(); sync().then(ok => { if (ok) { disarm(); ev('play_music') } else if (armed) quiet() });
  }
  btns.forEach(b => b.onclick = () => {
    disarm(); want = !want; off = !want; try { localStorage.setItem(K2, off ? 'aus' : 'an') } catch {}
    label(); sync().then(ok => { if (!ok) { quiet(); label('Ton blockiert') } else if (want) ev('play_music') });
  });
  const tune = x => { scene = x.m; $('gmus').textContent = 'Musik zu diesem Gericht: ' + x.mn; if (want) sync() };
  g.addEventListener('close', () => { scene = null; if (want) sync() });
  document.addEventListener('visibilitychange', () => { if (want) sync(true) });
  if (!off) {
    armed = true; ['click', 'touchend', 'keydown'].forEach(k => document.addEventListener(k, first, true));
    want = true; sync().then(ok => { if (!armed) return; if (ok) { disarm(); label() } else quiet() });
  }
  const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (!on) v.pause(); else if (!calm && !v.dataset.off) v.play().catch(() => {}) }), { threshold: .4 });
  all('.vid').forEach(w => {
    const v = w.querySelector('video'), b = w.querySelector('button'), name = v.getAttribute('aria-label').slice(7);
    const sync = () => { w.classList.toggle('on', !v.paused); b.setAttribute('aria-label', `Video ${name} ${v.paused ? 'abspielen' : 'anhalten'}`) };
    v.muted = true; v.onplay = v.onpause = sync;
    b.onclick = () => { if (v.paused) { delete v.dataset.off; v.play().catch(() => {}); ev('play_video', { video: name }) } else { v.dataset.off = 1; v.pause() } };
    io.observe(v);
  });
  const d = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short' }).format(new Date()), t = document.querySelector(`[data-d="${d}"]`);
  if (t) t.className = 'today';
}
}
