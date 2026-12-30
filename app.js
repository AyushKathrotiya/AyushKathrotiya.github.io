/* Ayush Kathrotiya — portfolio behaviour */
(function(){
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const hasGsap = !!window.gsap;
  const dropPreboot = () => { const p = document.getElementById('preboot'); if (p) p.remove(); };
  if (!hasGsap || reduce) dropPreboot();

  /* ================= preferences ================= */
  const SKINS = [['aurora','Aurora','#7cf5d6'],['nebula','Nebula','#ff5fd2'],['sunset','Sunset','#ff8a5b'],['glacier','Glacier','#a5d8ff'],['daylight','Daylight','#6c5cff']];
  const INTROS = [['assemble','Assemble'],['split','Split'],['glitch','Glitch'],['rain','Code rain'],['warp','Warp'],['resolve','Resolve'],['boot','Boot'],['off','Off']];
  const FONTS = [['theme','Theme default'],['sora','Sora'],['syne','Syne'],['unbounded','Unbounded'],['grotesk','Space Grotesk'],['bricolage','Bricolage'],['playfair','Playfair'],['instrument','Instrument'],['chakra','Chakra Petch'],['orbitron','Orbitron'],['majormono','Major Mono'],['jetbrains','JetBrains Mono']];
  const FONT_FAMILY = { sora:'Sora', syne:'Syne', unbounded:'Unbounded', grotesk:'Space Grotesk', bricolage:'Bricolage Grotesque', playfair:'Playfair Display', instrument:'Instrument Serif', chakra:'Chakra Petch', orbitron:'Orbitron', majormono:'Major Mono Display', jetbrains:'JetBrains Mono' };
  const CURSORS = [['ring','Ring'],['blob','Blob'],['brackets','Brackets'],['crosshair','Crosshair'],['arrow','Arrow'],['glow','Glow'],['native','Default']];
  const TRAILS = [['none','None'],['comet','Comet'],['sparkle','Sparkles'],['pixels','Pixels']];
  // Final look, chosen by Ayush. The Customize panel is gone; these are fixed for every visitor.
  const prefs = { skin: 'aurora', intro: 'boot', cursor: 'arrow', trail: 'none', font: 'instrument' };
  const save = () => { try { localStorage.setItem('ak-prefs-v2', JSON.stringify(prefs)); } catch(e){} };
  const valid = (list, v, d) => list.some(x => x[0] === v) ? v : d;
  prefs.skin = valid(SKINS, prefs.skin, 'aurora'); prefs.intro = valid(INTROS, prefs.intro, 'boot');
  prefs.cursor = valid(CURSORS, prefs.cursor, 'arrow'); prefs.trail = valid(TRAILS, prefs.trail, 'none'); prefs.font = 'instrument'; // name font is final
  document.documentElement.setAttribute('data-skin', prefs.skin);
  const applyFont = () => { if (prefs.font === 'theme') document.documentElement.removeAttribute('data-namefont'); else document.documentElement.setAttribute('data-namefont', prefs.font); };
  applyFont();

  /* ================= small things that work without GSAP ================= */
  // clock
  const tick = () => { try { $('#clock').textContent = 'Mumbai · ' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date()) + ' IST'; } catch(e){} };
  tick(); setInterval(tick, 20000);

  // copy buttons
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const lab = $('span', b), txt = b.dataset.copy, old = lab.textContent;
    const done = m => { lab.textContent = m; setTimeout(() => lab.textContent = old, 1600); };
    try { navigator.clipboard.writeText(txt).then(() => done('Copied'), () => done('Select & copy')); } catch(e){ done('Select & copy'); }
  }));

  // campus timetable
  (function(){
    const tt = $('#tt'); if (!tt) return;
    const days = ['', 'Mon','Tue','Wed','Thu','Fri'], slots = ['9:00','10:00','11:00','12:00','2:00'];
    const fill = {'0-1':'on:DBMS','0-3':'on2:SQL','1-2':'on3:Lab','1-5':'on:Py','2-1':'on2:Net','2-4':'on:DBMS','3-3':'on3:Lab','3-2':'on:Py','4-5':'on2:SE','4-1':'on3:Club'};
    days.forEach(d => { const el = document.createElement('div'); el.className = 'h'; el.textContent = d; tt.appendChild(el); });
    slots.forEach((s, r) => {
      const h = document.createElement('div'); h.className = 'h'; h.textContent = s; tt.appendChild(h);
      for (let c = 1; c <= 5; c++){ const el = document.createElement('div'); const f = fill[r + '-' + c]; if (f){ const [cls, label] = f.split(':'); el.className = cls + ' cell'; el.textContent = label; } else el.className = 'cell'; tt.appendChild(el); }
    });
  })();
  // wakeface landmarks
  (function(){
    const face = $('#face'); if (!face) return;
    const pts = [];
    for (let i = 0; i < 36; i++){ const a = i / 36 * Math.PI * 2; pts.push([50 + 46 * Math.cos(a), 50 + 48 * Math.sin(a)]); }
    [[32,40],[36,38],[40,38],[44,40],[56,40],[60,38],[64,38],[68,40],[50,50],[48,58],[52,58],[50,62],[40,72],[45,75],[50,76],[55,75],[60,72]].forEach(p => pts.push(p));
    pts.forEach((p, i) => { const d = document.createElement('i'); d.style.left = p[0] + '%'; d.style.top = p[1] + '%'; d.style.animationDelay = (i * .04) + 's'; face.appendChild(d); });
  })();
  const sizeReels = () => $$('.reel').forEach(r => r.style.setProperty('--rh', r.clientHeight + 'px'));
  sizeReels(); addEventListener('resize', sizeReels);

  // midnight highway canvas
  (function(){
    const cv = $('#road'); if (!cv) return;
    const ctx = cv.getContext('2d'); let W, H, off = 0, cars = [], running = false, last = 0, player = .5, target = .5, t0 = 0;
    const lanes = [.35, .5, .65];
    function size(){ const dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function draw(t){
      const dt = Math.min((t - last) / 1000, .05); last = t; off = (off + dt * 1.4) % 1; t0 += dt;
      if (Math.random() < dt * 1.2) cars.push({ lane: lanes[Math.floor(Math.random() * 3)], y: -.2, v: .12 + Math.random() * .08 });
      const a1 = css('--a1') || '#7cf5d6';
      ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
      const rl = W * .27, rr = W * .73;
      ctx.fillStyle = '#10131c'; ctx.fillRect(rl, 0, rr - rl, H);
      ctx.fillStyle = a1; ctx.globalAlpha = .7;
      for (let y = -1; y < 10; y++){ const yy = (y + off) / 9 * H * 1.2 - H * .1; ctx.fillRect(rl - 6, yy, 3, H * .05); ctx.fillRect(rr + 3, yy + H * .05, 3, H * .05); }
      ctx.globalAlpha = .5; ctx.fillStyle = '#eceef2';
      for (let y = -1; y < 8; y++){ const yy = (y + off) / 7 * H * 1.2 - H * .1; ctx.fillRect(W * .425 - 1, yy, 2, H * .07); ctx.fillRect(W * .575 - 1, yy, 2, H * .07); }
      ctx.globalAlpha = 1;
      cars = cars.filter(c => c.y < 1.3);
      cars.forEach(c => { c.y += c.v * dt * 3; const x = c.lane * W, y = c.y * H, cw = W * .07, ch = cw * 1.8;
        ctx.fillStyle = '#2a3042'; ctx.fillRect(x - cw / 2, y - ch / 2, cw, ch);
        ctx.fillStyle = '#ff3b30'; ctx.shadowColor = '#ff3b30'; ctx.shadowBlur = 14; ctx.fillRect(x - cw / 2 + 2, y + ch / 2 - 5, cw * .28, 3); ctx.fillRect(x + cw / 2 - 2 - cw * .28, y + ch / 2 - 5, cw * .28, 3); ctx.shadowBlur = 0; });
      if (Math.random() < dt * .6) target = lanes[Math.floor(Math.random() * 3)];
      player += (target - player) * Math.min(1, dt * 3);
      const px = player * W, py = H * .82, pw = W * .07, ph = pw * 1.8;
      const g = ctx.createRadialGradient(px, py - ph * .6, 4, px, py - ph * 2.2, H * .55);
      g.addColorStop(0, 'rgba(255,230,170,.5)'); g.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px - pw * .4, py - ph / 2); ctx.lineTo(px - W * .18, py - H * .75); ctx.lineTo(px + W * .18, py - H * .75); ctx.lineTo(px + pw * .4, py - ph / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = a1; ctx.fillRect(px - pw / 2, py - ph / 2, pw, ph);
      ctx.fillStyle = '#0b0d12'; ctx.fillRect(px - pw / 2 + 3, py - ph / 2 + ph * .25, pw - 6, ph * .2);
      ctx.fillStyle = '#8a93a6'; ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText('SCORE ' + String(Math.floor(t0 * 137)).padStart(6, '0'), 12, 20);
      if (running) requestAnimationFrame(draw);
    }
    size(); addEventListener('resize', size);
    if (reduce){ last = performance.now(); draw(last); return; }
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !running){ running = true; last = performance.now(); requestAnimationFrame(draw); } else if (!e.isIntersecting) running = false; })).observe(cv);
  })();

  // hover: tilt + glare on cards, spotlight on soft-skill cards (work with or without GSAP)
  if (fine && !reduce){
    $$('[data-tilt-off]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
        card.style.transform = `perspective(1000px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
      card.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1), border-color .35s, background .35s';
    });
    $$('[data-spot]').forEach(el => el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect(); el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
  }

  // nav: text scramble on hover
  const glyphs = '!<>-_\\/[]{}—=+*^?#01';
  $$('[data-scramble]').forEach(a => {
    const prefix = a.querySelector('i'), textNode = [...a.childNodes].find(n => n.nodeType === 3);
    if (!textNode) return;
    const final = textNode.textContent; let raf = 0;
    a.addEventListener('mouseenter', () => {
      cancelAnimationFrame(raf); let f = 0;
      const step = () => { f++; textNode.textContent = [...final].map((c, i) => i < f / 2 ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join(''); if (f / 2 < final.length) raf = requestAnimationFrame(step); else textNode.textContent = final; };
      step();
    });
  });

  // typed role line
  (function(){
    const el = $('#typed'); if (!el || reduce) return;
    const words = ['full-stack developer', 'B.Sc. IT student · 2027', 'Python + SQL', 'team lead & organiser', 'based in Mumbai'];
    let w = 0, i = words[0].length, del = true;
    setInterval(() => {
      const cur = words[w];
      if (del){ i--; if (i <= 0){ del = false; w = (w + 1) % words.length; } }
      else { i++; if (i >= words[w].length + 8){ del = true; } }
      el.textContent = words[w].slice(0, Math.max(0, Math.min(i, words[w].length)));
    }, 70);
  })();

  // split section titles into letters (keeps doodle svgs)
  function splitTitles(){ $$('[data-chars]').forEach(h => {
    [...h.childNodes].forEach(n => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(' ')); return; }
        const word = document.createElement('span'); word.style.display = 'inline-block'; word.style.whiteSpace = 'nowrap';
        [...part].forEach((c, i) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.transitionDelay = (i * 18) + 'ms'; word.appendChild(s); });
        frag.appendChild(word);
      });
      h.replaceChild(frag, n);
    });
  }); }

  /* ================= section navigation ================= */
  let lenisRef = null;
  function goTo(id){
    const tgt = id === '#top' ? document.body : $(id); if (!tgt) return;
    const y = id === '#top' ? 0 : tgt.getBoundingClientRect().top + scrollY - 70;
    if (lenisRef) lenisRef.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    try { history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id); } catch(e){}
  }
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    const a = e.target.closest('a[href^="#"]');
    const id = go ? go.dataset.go : a ? a.getAttribute('href') : null;
    if (!id || id.length < 2 && id !== '#') return;
    if (id !== '#top' && !$(id)) return;
    e.preventDefault(); goTo(id);
  });
  $$('[data-go]').forEach(el => { el.setAttribute('role', 'link'); el.tabIndex = 0; el.addEventListener('keydown', e => { if (e.key === 'Enter') goTo(el.dataset.go); }); });

  /* ================= customize panel ================= */
  const fab = $('#fab'), panel = $('#panel');
  if (fab && panel){
  const renderOpts = (box, list, key, onPick, swatch) => {
    box.innerHTML = list.map(([k, n, c]) => `<button class="opt" type="button" data-v="${k}" aria-pressed="${prefs[key] === k}">${swatch ? `<i style="background:${c}"></i>` : ''}${n}</button>`).join('');
    $$('.opt', box).forEach(b => b.addEventListener('click', () => { prefs[key] = b.dataset.v; save(); $$('.opt', box).forEach(x => x.setAttribute('aria-pressed', x === b)); onPick(b.dataset.v); }));
  };
  renderOpts($('#optSkin'), SKINS, 'skin', v => { document.documentElement.setAttribute('data-skin', v); setTimeout(() => { setCursor(); setTrail(); }, 60); }, true);
  renderOpts($('#optIntro'), INTROS, 'intro', () => runIntro());
  if ($('#optFont')) renderOpts($('#optFont'), FONTS, 'font', () => { applyFont(); if (hasGsap) gsap.fromTo('.hero-name .ln span', { yPercent: 105 }, { yPercent: 0, stagger: .08, duration: .8, ease: 'expo.out' }); });
  $$('#optFont .opt').forEach(b => { const f = FONT_FAMILY[b.dataset.v]; if (f){ b.classList.add('font'); b.style.fontFamily = `"${f}", sans-serif`; if (b.dataset.v === 'playfair' || b.dataset.v === 'instrument') b.style.fontStyle = 'italic'; b.textContent = 'Ayush'; b.title = b.dataset.v; b.setAttribute('aria-label', 'Name font: ' + FONTS.find(x => x[0] === b.dataset.v)[1]); } });
  renderOpts($('#optCursor'), CURSORS, 'cursor', () => setCursor());
  renderOpts($('#optTrail'), TRAILS, 'trail', () => setTrail());
  $('#replay').addEventListener('click', () => runIntro());
  fab.addEventListener('click', () => { const open = panel.hidden; panel.hidden = !open; fab.setAttribute('aria-expanded', open); if (open && hasGsap) gsap.fromTo(panel, { opacity: 0, y: 16, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .35, ease: 'power3.out' }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden){ panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target) && !fab.contains(e.target)){ panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); } });
  }

  if (!hasGsap) return;

  /* ================= smooth scroll + scroll animations ================= */
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (window.Lenis && !reduce){
    lenis = new Lenis({ duration: 1.15 }); lenisRef = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  // nav hides on scroll down
  let lastY = 0;
  ScrollTrigger.create({ onUpdate(self){ const y = self.scroll(), down = y > 300 && y > lastY; $('#nav').classList.toggle('hide', down); if (fab && panel && panel.hidden) fab.classList.toggle('away', down && innerWidth < 760); lastY = y; } });

  const idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 150));
  function scrollFx(){ splitTitles();
  if (!reduce){
    $$('.reveal').forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    $$('.sec-title').forEach(h => gsap.from($$('.ch', h), { yPercent: 100, opacity: 0, duration: .8, ease: 'expo.out', stagger: .02, scrollTrigger: { trigger: h, start: 'top 88%' } }));
    $$('.kicker').forEach(k => gsap.from(k, { x: -20, opacity: 0, duration: .7, scrollTrigger: { trigger: k, start: 'top 92%' } }));
    gsap.from('.cta .ln span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.cta', start: 'top 85%' } });
    gsap.from('.bar .fill', { scaleY: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.bars', start: 'top 85%' } });
    // doodles draw themselves
    $$('.doodle').forEach(d => {
      const paths = $$('path', d);
      gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.to(paths, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', stagger: .25, scrollTrigger: { trigger: d.closest('section, .hero') || d, start: 'top 70%' }, delay: d.closest('.hero') ? 0.4 : 0 });
    });
    // counters
    $$('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter(){ gsap.to(o, { v: end, duration: 1.6, ease: 'power3.out', onUpdate(){ el.textContent = o.v.toFixed(dec); } }); } });
    });
    // hero parallax on scroll
    gsap.to('#portrait', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { yPercent: -8, opacity: .3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });
    // badges float
    $$('.badge').forEach((b, i) => gsap.to(b, { y: i % 2 ? 10 : -10, duration: 2.4 + i * .4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  }
  ScrollTrigger.refresh(); }
  idle(scrollFx);
  // projects: a sideways strip. No scroll hijacking: move with the arrows, swipe, trackpad or drag.
  (function(){
    const track = $('#hTrack'), view = $('.rail-scroll'); if (!track) return;
    const cards = $$('.hcard', track), real = cards.filter(c => !c.classList.contains('h-end'));
    const fill = $('#railFill'), count = $('#railCount'), n = real.length;
    const prev = $('.rail-btn.prev'), next = $('.rail-btn.next');
    const max = () => Math.max(0, view.scrollWidth - view.clientWidth);
    const lefts = () => { const base = cards[0].offsetLeft; return cards.map(c => Math.min(max(), c.offsetLeft - base)); };
    const update = () => {
      const x = view.scrollLeft, m = max() || 1, p = Math.min(1, x / m);
      fill.style.transform = `scaleX(${p})`;
      const L = lefts(); let idx = 0; L.forEach((v, i) => { if (v <= x + 8) idx = i; });
      count.textContent = String(Math.min(n, idx + 1)).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      prev.disabled = x < 4; next.disabled = x > max() - 4;
    };
    function go(dir){
      const x = view.scrollLeft, L = lefts(); let target;
      if (dir > 0){ target = L.find(v => v > x + 8); if (target === undefined) target = max(); }
      else { const before = L.filter(v => v < x - 8); target = before.length ? before[before.length - 1] : 0; }
      view.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    view.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    view.addEventListener('keydown', e => { if (e.key === 'ArrowRight'){ e.preventDefault(); go(1); } if (e.key === 'ArrowLeft'){ e.preventDefault(); go(-1); } });
    // drag to scroll with a mouse
    if (fine){
      let down = false, sx = 0, sl = 0, moved = false;
      view.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('a, button')) return; down = true; moved = false; sx = e.clientX; sl = view.scrollLeft; view.classList.add('dragging'); });
      addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; view.scrollLeft = sl - dx; });
      addEventListener('pointerup', () => { if (!down) return; down = false; view.classList.remove('dragging'); });
      view.addEventListener('click', e => { if (moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    }
    update();
    if (hasGsap && !reduce) gsap.from(cards, { x: 120, opacity: 0, duration: 1, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '#work', start: 'top 75%' } });
  })();
  // marquee, speeds up with scroll velocity
  const mq = $('[data-marquee]');
  if (mq && !reduce) idle(() => {
    const items = mq.innerHTML;
    const width = mq.offsetWidth;
    const copies = width ? Math.ceil(Math.max(screen.width, innerWidth) / width) : 1;
    mq.innerHTML = items.repeat(2 * copies);
    const tw = gsap.to(mq, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
    let v = 0; ScrollTrigger.create({ onUpdate(s){ v = s.getVelocity(); } });
    gsap.ticker.add(() => { tw.timeScale(gsap.utils.interpolate(tw.timeScale(), 1 + Math.min(Math.abs(v) / 300, 6), .1)); v *= .9; });
    mq.addEventListener('mouseenter', () => gsap.to(tw, { timeScale: .2, duration: .4 }));
  });
  // magnetic buttons + portrait tilt
  if (fine && !reduce){
    $$('.btn, .fab, .status').forEach(el => {
      const xt = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' }), yt = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * .3); yt((e.clientY - r.top - r.height / 2) * .35); });
      el.addEventListener('mouseleave', () => { xt(0); yt(0); });
    });
    const pr = $('#portrait'), img = $('img', pr), shape = $('.shape', pr);
    const rx = gsap.quickTo(img, 'x', { duration: .8 }), ry = gsap.quickTo(img, 'y', { duration: .8 });
    const sx = gsap.quickTo(shape, 'x', { duration: 1 }), sy = gsap.quickTo(shape, 'y', { duration: 1 });
    $('.hero').addEventListener('mousemove', e => { const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5; rx(dx * 18); ry(dy * 12); sx(-dx * 26); sy(-dy * 18); });
  }

  /* ================= cursors ================= */
  const HOVER = 'a, button, [data-cursor], [data-go], .chip, .hcard, .lcard, .roles li, .soft-card, .hob, .stat, .badge, .bar, .c-card';
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, vy: 0 };
  addEventListener('mousemove', e => { mouse.vx = e.clientX - mouse.x; mouse.vy = e.clientY - mouse.y; mouse.x = e.clientX; mouse.y = e.clientY; });
  let curOff = null;
  function labelFor(el){ return el.getAttribute('data-cursor') || (el.matches('[data-go]') ? 'Go to' : el.matches('a') ? 'Open' : el.matches('button') ? 'Click' : ''); }
  function setCursor(){
    if (curOff){ curOff(); curOff = null; }
    if (!fine || reduce) return;
    const mode = prefs.cursor, nodes = [], offs = [];
    const add = html => { const t = document.createElement('div'); t.innerHTML = html; const el = t.firstElementChild; document.body.appendChild(el); nodes.push(el); return el; };
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); offs.push(() => el.removeEventListener(ev, fn, opt)); };
    let hovered = null;
    const hoverCb = { enter: () => {}, leave: () => {} };
    on(document, 'mouseover', e => { const t = e.target.closest(HOVER); if (t && t !== hovered){ hovered = t; hoverCb.enter(t); } });
    on(document, 'mouseout', e => { if (!hovered) return; const to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(HOVER) : null; if (to === hovered) return; const prev = hovered; hovered = to; hoverCb.leave(prev); if (to) hoverCb.enter(to); });
    if (mode !== 'native' && mode !== 'glow') document.body.classList.add('hide-cursor');

    if (mode === 'ring' || mode === 'blob'){
      const dot = add('<div class="c-el c-dot"></div>');
      const big = add(mode === 'ring' ? '<div class="c-el c-ring"><span></span></div>' : '<div class="c-el c-blob"><span></span></div>');
      const lbl = $('span', big);
      const xd = gsap.quickTo(dot, 'x', { duration: .06 }), yd = gsap.quickTo(dot, 'y', { duration: .06 });
      const xb = gsap.quickTo(big, 'x', { duration: mode === 'ring' ? .45 : .3, ease: 'power3' }), yb = gsap.quickTo(big, 'y', { duration: mode === 'ring' ? .45 : .3, ease: 'power3' });
      on(window, 'mousemove', e => { xd(e.clientX); yd(e.clientY); xb(e.clientX); yb(e.clientY); });
      if (mode === 'blob'){
        dot.style.display = 'none';
        const t = () => { const sp = Math.min(Math.hypot(mouse.vx, mouse.vy), 40); if (!big.classList.contains('hov')) gsap.set(big, { rotation: Math.atan2(mouse.vy, mouse.vx) * 180 / Math.PI, scaleX: 1 + sp / 50, scaleY: 1 - sp / 120 }); mouse.vx *= .85; mouse.vy *= .85; };
        gsap.ticker.add(t); offs.push(() => gsap.ticker.remove(t));
      }
      hoverCb.enter = el => { lbl.textContent = labelFor(el); big.classList.add('hov'); if (mode === 'blob') gsap.set(big, { rotation: 0, scaleX: 1, scaleY: 1 }); gsap.to(dot, { scale: 0, duration: .2 }); };
      hoverCb.leave = () => { big.classList.remove('hov'); gsap.to(dot, { scale: 1, duration: .2 }); };
    }
    if (mode === 'crosshair'){
      const c = add('<div class="c-el c-cross"><div class="h"></div><div class="v"></div><div class="sq"></div><div class="lab"></div></div>');
      const h = $('.h', c), v = $('.v', c), sq = $('.sq', c), lab = $('.lab', c);
      let hl = '';
      on(window, 'mousemove', e => {
        h.style.transform = `translateY(${e.clientY}px)`; v.style.transform = `translateX(${e.clientX}px)`;
        sq.style.transform = lab.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        lab.style.transform += ' translate(14px,14px)';
        lab.textContent = hl ? '[ ' + hl + ' ]' : `x:${String(e.clientX).padStart(4, '0')} y:${String(e.clientY).padStart(4, '0')}`;
      });
      hoverCb.enter = el => { hl = labelFor(el) || 'select'; c.classList.add('hov'); };
      hoverCb.leave = () => { hl = ''; c.classList.remove('hov'); };
    }
    if (mode === 'brackets'){
      const b = add('<div class="c-el c-brk"><i></i><i></i><i></i><i></i></div>');
      const dot = add('<div class="c-el c-dot"></div>');
      const xd = gsap.quickTo(dot, 'x', { duration: .06 }), yd = gsap.quickTo(dot, 'y', { duration: .06 });
      let target = null;
      const place = () => {
        if (target){ const r = target.getBoundingClientRect(), p = 8; gsap.to(b, { x: r.left - p, y: r.top - p, width: r.width + p * 2, height: r.height + p * 2, duration: .35, ease: 'power3.out', overwrite: 'auto' }); }
        else gsap.to(b, { x: mouse.x - 14, y: mouse.y - 14, width: 28, height: 28, duration: .25, ease: 'power3.out', overwrite: 'auto' });
      };
      on(window, 'mousemove', e => { xd(e.clientX); yd(e.clientY); place(); });
      on(window, 'scroll', place, { passive: true });
      hoverCb.enter = el => { target = el; b.classList.add('hov'); place(); };
      hoverCb.leave = () => { target = null; b.classList.remove('hov'); place(); };
    }
    if (mode === 'arrow'){
      const a = add(`<div class="c-el c-arrow"><svg viewBox="0 0 30 30"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${css('--a1')}"/><stop offset="1" stop-color="${css('--a2')}"/></linearGradient></defs><path d="M3 3 L26 12 L15 15 L12 26 Z" fill="url(#cg)" stroke="${css('--bg')}" stroke-width="1.5" stroke-linejoin="round"/></svg><span></span></div>`);
      const lbl = $('span', a);
      const xa = gsap.quickTo(a, 'x', { duration: .02, ease: 'none' }), ya = gsap.quickTo(a, 'y', { duration: .02, ease: 'none' });
      on(window, 'mousemove', e => { xa(e.clientX - 3); ya(e.clientY - 3); });
      hoverCb.enter = () => { a.classList.add('hov'); gsap.to($('svg', a), { rotation: -18, scale: 1.25, duration: .3, ease: 'back.out(3)' }); };
      hoverCb.leave = () => { a.classList.remove('hov'); gsap.to($('svg', a), { rotation: 0, scale: 1, duration: .3 }); };
    }
    if (mode === 'glow'){
      const g = add('<div class="c-el c-glow"></div>');
      g.style.zIndex = 0; g.style.position = 'fixed';
      document.body.insertBefore(g, document.body.firstChild);
      const xg = gsap.quickTo(g, 'x', { duration: .9, ease: 'power3' }), yg = gsap.quickTo(g, 'y', { duration: .9, ease: 'power3' });
      on(window, 'mousemove', e => { xg(e.clientX); yg(e.clientY); });
      hoverCb.enter = () => g.classList.add('hov'); hoverCb.leave = () => g.classList.remove('hov');
    }
    // hide custom cursor when leaving the window
    on(document, 'mouseleave', () => nodes.forEach(n => n.style.opacity = 0));
    on(document, 'mouseenter', () => nodes.forEach(n => n.style.opacity = ''));
    curOff = () => { offs.forEach(f => f()); nodes.forEach(n => n.remove()); document.body.classList.remove('hide-cursor'); };
  }

  /* ================= trails ================= */
  let trailOff = null;
  function setTrail(){
    if (trailOff){ trailOff(); trailOff = null; }
    if (!fine || reduce || prefs.trail === 'none') return;
    const cv = document.createElement('canvas'); cv.className = 'c-canvas'; document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const cols = [css('--a1'), css('--a2'), css('--a3')];
    const pts = []; let last = { x: mouse.x, y: mouse.y }, n = 0;
    const t = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const dx = mouse.x - last.x, dy = mouse.y - last.y, sp = Math.hypot(dx, dy);
      if (prefs.trail === 'comet'){
        pts.push({ x: mouse.x, y: mouse.y }); if (pts.length > 26) pts.shift(); if (sp < .5 && pts.length > 2) pts.splice(0, 2);
        for (let i = 1; i < pts.length; i++){ const k = i / pts.length; ctx.strokeStyle = cols[i % 2]; ctx.globalAlpha = k * .85; ctx.lineWidth = 2 + k * 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pts[i-1].x, pts[i-1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke(); }
      } else if (prefs.trail === 'sparkle'){
        const k = Math.min(5, Math.floor(sp / 7));
        for (let i = 0; i < k; i++) pts.push({ x: mouse.x, y: mouse.y, vx: (Math.random() - .5) * 2.4 + dx * .04, vy: (Math.random() - .5) * 2.4 + dy * .04 - .5, life: 1, s: 3 + Math.random() * 5, c: cols[n++ % 3], r: Math.random() * 3 });
        for (let i = pts.length - 1; i >= 0; i--){
          const p = pts[i]; p.x += p.vx; p.y += p.vy; p.vy += .05; p.life -= .022; p.r += .1;
          if (p.life <= 0){ pts.splice(i, 1); continue; }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.life; ctx.fillStyle = p.c; const s = p.s * p.life; ctx.beginPath();
          for (let j = 0; j < 8; j++){ const rr = j % 2 ? s * .35 : s, a = j * Math.PI / 4; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          ctx.closePath(); ctx.fill(); ctx.restore();
        }
      } else if (prefs.trail === 'pixels'){
        if (sp > 2) pts.push({ x: Math.round(mouse.x / 12) * 12, y: Math.round(mouse.y / 12) * 12, life: 1, c: cols[n++ % 3] });
        for (let i = pts.length - 1; i >= 0; i--){ const p = pts[i]; p.life -= .03; if (p.life <= 0){ pts.splice(i, 1); continue; } ctx.globalAlpha = p.life; ctx.fillStyle = p.c; ctx.fillRect(p.x - 5, p.y - 5, 10, 10); }
      }
      ctx.globalAlpha = 1; last = { x: mouse.x, y: mouse.y };
    };
    gsap.ticker.add(t);
    trailOff = () => { gsap.ticker.remove(t); removeEventListener('resize', size); cv.remove(); };
  }

  /* ================= intros ================= */
  const cover = $('#cover');
  let introTl = null, introTicks = [], introToken = 0;
  const nameHTML = '<span class="ln">Ayush</span><span class="ln">Kathrotiya</span>';
  const onTick = fn => { gsap.ticker.add(fn); introTicks.push(fn); };
  function makeCanvas(parent, w = innerWidth, h = innerHeight, cls = 'cv'){
    const c = document.createElement('canvas'); c.className = cls;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px';
    parent.appendChild(c); const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { c, ctx };
  }
  const imgReady = () => { const im = $('#portrait img'); return im.complete && im.naturalWidth ? Promise.resolve(im) : new Promise(r => { im.addEventListener('load', () => r(im), { once: true }); im.addEventListener('error', () => r(im), { once: true }); }); };
  const heroBits = ['.hero-name .ln span', '.hx', '#portrait', '.badge', '.note-me'];
  function heroHide(keepPortrait){ gsap.set('.hero-name .ln span', { yPercent: 105 }); gsap.set('.hx', { opacity: 0 }); gsap.set('#open', { '--sweep': 0 }); gsap.set('.badge, .note-me', { opacity: 0 }); if (!keepPortrait) gsap.set('#portrait', { opacity: 0 }); }
  function heroIn(tl, at, keepPortrait){
    tl.fromTo('.hero-name .ln span', { yPercent: 105 }, { yPercent: 0, stagger: .08, duration: .9, ease: 'expo.out' }, at + .1)
      .fromTo('.hx', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .7, ease: 'power3.out' }, at + .25)
      .fromTo('#open', { '--sweep': 0 }, { '--sweep': 1, duration: .6, ease: 'power3.inOut' }, at + .55)
      .fromTo('.badge', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, stagger: .1, duration: .6, ease: 'back.out(2)' }, at + .6)
      .fromTo('.note-me', { opacity: 0 }, { opacity: 1, duration: .4 }, at + .9);
    if (!keepPortrait) tl.fromTo('#portrait', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out' }, at + .15);
  }

  const INTRO_FX = {
    async split(tl){
      const face = `<div class="sp-face"><div class="mono sp-top"><span>ayush.dev</span><span class="sp-n">000</span><span>2026</span></div><div class="disp cn">${nameHTML}</div><div class="mono sp-bot">full-stack developer · open to work</div></div>`;
      cover.innerHTML = `<div class="sp-half sp-a">${face}</div><div class="sp-half sp-b">${face}</div><div class="sp-seam"></div>`;
      heroHide();
      const o = { v: 0 }, nums = $$('.sp-n', cover);
      tl.from('#cover .cn .ln', { yPercent: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1 }, .1)
        .from('#cover .sp-top, #cover .sp-bot', { opacity: 0, duration: .5 }, .2)
        .to(o, { v: 100, duration: 1.4, ease: 'power3.inOut', onUpdate(){ nums.forEach(n => n.textContent = String(Math.round(o.v)).padStart(3, '0')); } }, 0)
        .to('.sp-seam', { scaleX: 1, duration: .5, ease: 'power3.inOut' }, 1.5)
        .to('.sp-a', { yPercent: -101, duration: 1.1, ease: 'power4.inOut' }, 2.05)
        .to('.sp-b', { yPercent: 101, duration: 1.1, ease: 'power4.inOut' }, 2.05)
        .to('.sp-seam', { opacity: 0, duration: .2 }, 2.05);
      heroIn(tl, 2.4);
    },
    async glitch(tl){
      const n = innerWidth < 700 ? 8 : 12;
      let h = '';
      for (let i = 0; i < n; i++) h += `<div class="gl-slice" style="clip-path:inset(${i * 100 / n}% 0 ${100 - (i + 1) * 100 / n}% 0)"><div class="disp cn">${nameHTML}</div><span class="mono gl-tag">frame_${String(i).padStart(2, '0')}</span></div>`;
      cover.innerHTML = h;
      heroHide();
      const slices = $$('.gl-slice', cover), a1 = css('--a1'), a2 = css('--a2');
      tl.from('#cover .cn', { opacity: 0, scale: 1.1, duration: .5, ease: 'power2.out' }, 0);
      for (let k = 0; k < 9; k++){
        tl.to(slices, { x: () => (Math.random() - .5) * (k < 6 ? 60 : 140), duration: .06, ease: 'none' }, .5 + k * .11)
          .to('#cover .cn', { textShadow: () => `${(Math.random() - .5) * 14}px 0 ${a1}, ${(Math.random() - .5) * 14}px 0 ${a2}`, duration: .06 }, .5 + k * .11);
      }
      tl.to(slices, { x: 0, duration: .1 }, 1.5).to('#cover .cn', { textShadow: 'none', duration: .1 }, 1.5);
      slices.forEach((s2, i) => { const d = Math.abs(i - (n - 1) / 2); tl.to(s2, { xPercent: i % 2 ? 102 : -102, duration: .8, ease: 'power3.inOut' }, 1.8 + d * .07); });
      heroIn(tl, 2.0);
    },
    async rain(tl){
      cover.innerHTML = '<div class="cbg" style="background:var(--stage)"></div><div class="wt rain-name"><div class="disp cn" id="rn">' + nameHTML + '</div><div class="mono rain-sub">access granted · welcome</div></div>';
      heroHide();
      const { c, ctx } = makeCanvas(cover);
      const W = innerWidth, H = innerHeight, fs = innerWidth < 700 ? 14 : 16, cols = Math.ceil(W / fs);
      const chars = '01{}[]<>/=+*;:#$%&ABCDEFabcdef', a1 = css('--a1'), a2 = css('--a2'), stage = css('--stage');
      const drops = Array.from({ length: cols }, () => -Math.random() * H / fs);
      const st = { speed: 1, fade: .12, stop: 0 };
      let last = performance.now();
      onTick(() => {
        const now = performance.now(), dt = Math.min((now - last) / 16.7, 3); last = now;
        ctx.globalAlpha = st.fade; ctx.fillStyle = stage; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
        ctx.font = `600 ${fs}px "JetBrains Mono", monospace`;
        for (let i = 0; i < cols; i++){
          const y = drops[i] * fs;
          ctx.fillStyle = i % 3 === 0 ? a2 : a1; ctx.globalAlpha = .9;
          ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fs, y);
          ctx.fillStyle = '#fff'; ctx.globalAlpha = .9; ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fs, y + fs);
          drops[i] += st.speed * dt * (.6 + (i % 5) * .12);
          if (y > H + 40){ drops[i] = st.stop ? drops[i] : -Math.random() * 20; }
        }
        ctx.globalAlpha = 1;
      });
      const rn = $('#rn', cover), finals = ['Ayush', 'Kathrotiya'], lns = $$('.ln', rn), dec = { p: 0 }, gl = '01{}<>#$%&*';
      tl.from(c, { opacity: 0, duration: .4 }, 0)
        .set('.rain-name', { opacity: 1 }, 1.1)
        .to(dec, { p: 1, duration: 1, ease: 'none', onUpdate(){ lns.forEach((ln, li) => { const f = finals[li]; ln.textContent = [...f].map((ch, i) => dec.p > (i + li * 3) / (f.length + 4) ? ch : gl[Math.floor(Math.random() * gl.length)]).join(''); }); } }, 1.1)
        .from('.rain-sub', { opacity: 0, y: 10, duration: .4 }, 2.0)
        .to(st, { speed: 4, stop: 1, duration: .6, ease: 'power2.in' }, 2.3)
        .to(c, { opacity: 0, duration: .6 }, 2.6)
        .to('.cbg', { opacity: 0, duration: .6 }, 2.9)
        .to('.rain-name', { opacity: 0, scale: .94, duration: .5 }, 2.9);
      heroIn(tl, 2.95);
    },
    async assemble(tl){
      const img = await imgReady();
      cover.innerHTML = '<div class="cbg" style="background:var(--bg)"></div><div class="mono-lbl" id="lbl">assembling · 000%</div>';
      heroHide();
      const { c, ctx } = makeCanvas(cover);
      const r = img.getBoundingClientRect(), step = innerWidth < 700 ? 4 : 5;
      const off = document.createElement('canvas'); off.width = Math.max(1, Math.round(r.width / step)); off.height = Math.max(1, Math.round(r.height / step));
      const o = off.getContext('2d'); o.drawImage(img, 0, 0, off.width, off.height);
      let data = null; try { data = o.getImageData(0, 0, off.width, off.height).data; } catch(e){}
      const P = [], W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, maxR = Math.min(W, H) * .42;
      if (data) for (let y = 0; y < off.height; y++) for (let x = 0; x < off.width; x++){ const i = (y * off.width + x) * 4; if (data[i + 3] < 140) continue; P.push({ tx: r.left + x * step, ty: r.top + y * step, c: `rgb(${data[i]},${data[i+1]},${data[i+2]})` }); }
      const N = P.length, g = [css('--a1'), css('--a2'), css('--a3')];
      P.forEach((q, i) => { q.g = g[i % 3]; q.a = i * 2.39996; q.k = Math.sqrt(i / N); q.rad = q.k * maxR; q.d = Math.random() * .35; });
      const st = { p: 0, t: 0 };
      onTick(() => {
        ctx.clearRect(0, 0, W, H);
        for (const q of P){
          const a = q.a + st.t * (1.1 - q.k * .6), sx = cx + Math.cos(a) * q.rad, sy = cy + Math.sin(a) * q.rad * .8;
          let e = (st.p - q.d) / .65; e = e < 0 ? 0 : e > 1 ? 1 : e; e = e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
          const s = 1.6 + (step - 1.8) * e; ctx.fillStyle = e > .55 ? q.c : q.g; ctx.fillRect(sx + (q.tx - sx) * e, sy + (q.ty - sy) * e, s, s);
        }
      });
      const lbl = $('#lbl', cover);
      tl.from(c, { opacity: 0, duration: .6 }, 0)
        .to(st, { t: 5, duration: 4.4, ease: 'none' }, 0)
        .to(st, { p: 1, duration: 2.1, ease: 'none', onUpdate(){ lbl.textContent = 'assembling · ' + String(Math.round(st.p * 100)).padStart(3, '0') + '%'; } }, 1.1)
        .to(lbl, { opacity: 0, duration: .3 }, 3.1)
        .to('.cbg', { opacity: 0, duration: .5 }, 3.1)
        .set('#portrait', { opacity: 1 }, 3.3)
        .to(c, { opacity: 0, duration: .5 }, 3.35);
      heroIn(tl, 3.1, true);
    },
    async warp(tl){
      cover.innerHTML = '<div class="cbg" style="background:var(--stage)"></div><div class="wt"><div class="disp cn">' + nameHTML + '</div></div>';
      heroHide();
      const { c, ctx } = makeCanvas(cover);
      const words = ['PYTHON','SQL','MYSQL','TYPESCRIPT','JIRA','LEADERSHIP','TEAMWORK','DATA','APIs','FULL-STACK','NEXORA','CAMPUS CONNECT','ATELIER','WAKEFACE','8.55','MUMBAI','OPEN TO WORK','<code/>','{ }','git push'];
      const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, fam = css('--mono') || 'monospace', stage = css('--stage'), a1 = css('--a1'), a2 = css('--a2'), paper = css('--paper');
      const S = Array.from({ length: innerWidth < 700 ? 90 : 150 }, () => ({ w: words[Math.floor(Math.random() * words.length)], x: (Math.random() - .5) * W * 2.4, y: (Math.random() - .5) * H * 2.4, z: Math.random(), hot: Math.random() < .2 ? 1 : Math.random() < .25 ? 2 : 0 }));
      const st = { v: .12, trail: .4, spawn: 1 }; let last = performance.now();
      onTick(() => {
        const now = performance.now(), dt = Math.min((now - last) / 1000, .05); last = now;
        ctx.globalAlpha = st.trail; ctx.fillStyle = stage; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (const s of S){
          s.z -= st.v * dt;
          if (s.z <= .03){ if (!st.spawn){ s.dead = true; continue; } s.z = 1; s.x = (Math.random() - .5) * W * 2.4; s.y = (Math.random() - .5) * H * 2.4; }
          if (s.dead) continue;
          const f = .32 / s.z, x = cx + s.x * f, y = cy + s.y * f, size = 12 * f;
          if (x < -400 || x > W + 400 || y < -200 || y > H + 200) continue;
          ctx.globalAlpha = Math.min(1, (1 - s.z) * 1.8); ctx.fillStyle = s.hot === 1 ? a1 : s.hot === 2 ? a2 : paper; ctx.font = `700 ${size.toFixed(1)}px ${fam}`; ctx.fillText(s.w, x, y);
        }
        ctx.globalAlpha = 1;
      });
      tl.from(c, { opacity: 0, duration: .5 }, 0)
        .to(st, { v: 2.2, trail: .14, duration: 1.8, ease: 'power3.in' }, .3)
        .set(st, { spawn: 0 }, 2.1)
        .fromTo('.wt', { opacity: 0, scale: 2.4, filter: 'blur(24px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .9, ease: 'expo.out' }, 2.3)
        .to(st, { v: .4, duration: .6 }, 2.3)
        .to(c, { opacity: 0, duration: .5 }, 2.6)
        .to('.wt', { opacity: 0, scale: .9, duration: .5, ease: 'power2.in' }, 3.5)
        .to('.cbg', { opacity: 0, duration: .6 }, 3.6);
      heroIn(tl, 3.6);
    },
    async resolve(tl){
      const img = await imgReady();
      const cols = innerWidth < 700 ? 6 : 12, rows = Math.max(4, Math.round(cols * innerHeight / innerWidth));
      cover.innerHTML = `<div class="px-grid" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${'<div class="px-cell"></div>'.repeat(cols * rows)}</div><div class="px-label"><div class="big">AK.</div><div class="sub" id="pct">loading · 000%</div></div>`;
      heroHide();
      $$('.px-cell', cover).forEach((el, i) => { const x = (i % cols) / (cols - 1), y = Math.floor(i / cols) / (rows - 1); el.style.background = `color-mix(in srgb, var(--a1) ${Math.round((1 - (x + y) / 2) * 100)}%, var(--a2))`; el.style.boxShadow = '0 0 0 1px ' + el.style.background; });
      const r = img.getBoundingClientRect();
      const { c, ctx } = makeCanvas(cover, r.width, r.height, 'px-cv');
      c.style.left = r.left + 'px'; c.style.top = r.top + 'px'; c.style.opacity = 0;
      const small = document.createElement('canvas'), sctx = small.getContext('2d');
      const draw = k => { small.width = Math.max(1, Math.ceil(r.width / k)); small.height = Math.max(1, Math.ceil(r.height / k)); sctx.clearRect(0, 0, small.width, small.height); sctx.drawImage(img, 0, 0, small.width, small.height); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, r.width, r.height); ctx.drawImage(small, 0, 0, r.width, r.height); };
      draw(56);
      const o = { v: 0 }, pct = $('#pct', cover);
      tl.from('.px-label .big', { scale: .6, opacity: 0, duration: .8, ease: 'expo.out' }, 0)
        .to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate(){ pct.textContent = 'loading · ' + String(Math.round(o.v)).padStart(3, '0') + '%'; } }, 0)
        .to('.px-label', { opacity: 0, scale: .9, duration: .3 }, 1.4)
        .to('.px-cell', { scale: 0, rotate: 90, borderRadius: '40%', duration: .7, ease: 'power3.in', stagger: { grid: [rows, cols], from: 'center', amount: .7 } }, 1.45)
        .set(c, { opacity: 1 }, 1.9);
      [56, 36, 22, 14, 8, 5, 3, 1].forEach((k, i) => tl.call(() => draw(k), null, 1.95 + i * .13));
      tl.set('#portrait', { opacity: 1 }, 3.05).to(c, { opacity: 0, duration: .3 }, 3.05);
      heroIn(tl, 2.1, true);
    },
    async boot(tl){
      cover.innerHTML = '<div class="term"><div class="term-lines" id="tlines"></div><div class="term-name"><div class="disp cn" id="tn">' + nameHTML + '</div></div></div>';
      heroHide();
      const lines = [['$ ','ssh guest@ayush.dev'],['> ','connecting to mumbai.in ... ','ok'],['> ','loading projects: nexora, campus-connect, atelier, wakeface ... ','6 found'],['> ','cgpa 8.55 · role full-stack · status ','OPEN_TO_WORK'],['$ ','npm run portfolio'],['','','✓ ready in 0.86s']];
      const box = $('#tlines', cover); let t = .2;
      lines.forEach(([pre, txt, ok]) => {
        const row = document.createElement('div'); box.appendChild(row); row.style.display = 'none';
        const st = { n: 0 }, dur = Math.max(.1, txt.length * .009);
        tl.set(row, { display: 'block' }, t);
        tl.to(st, { n: txt.length, duration: dur, ease: 'none', onUpdate(){ row.innerHTML = `<span class="p">${pre}</span>${txt.slice(0, Math.round(st.n))}<span class="cur"></span>`; }, onComplete(){ row.innerHTML = `<span class="p">${pre}</span>${txt}${ok ? `<span class="ok">${ok}</span>` : ''}`; } }, t);
        t += dur + .08;
      });
      const tn = $('#tn', cover), finals = ['Ayush', 'Kathrotiya'], gl = '01<>/{}[]#$%&*+=?', lns = $$('.ln', tn), dec = { p: 0 };
      tl.to('#tlines', { opacity: 0, duration: .25 }, t + .15)
        .set('.term-name', { opacity: 1 }, t + .3)
        .to(dec, { p: 1, duration: .9, ease: 'none', onUpdate(){ lns.forEach((ln, li) => { const f = finals[li]; ln.textContent = [...f].map((ch, i) => (dec.p > (i + li * 3) / (f.length + 4)) ? ch : gl[Math.floor(Math.random() * gl.length)]).join(''); }); } }, t + .3)
        .to(tn, { x: -6, duration: .05, repeat: 7, yoyo: true }, '>-.1')
        .set(tn, { x: 0 })
        .to('.term', { scaleY: .004, filter: 'brightness(4)', duration: .32, ease: 'power4.in' }, '+=.35')
        .to('.term', { scaleX: 0, duration: .22, ease: 'power4.in' });
      heroIn(tl, tl.duration() - .4);
    }
  };

  function introCleanup(){
    if (introTl){ introTl.kill(); introTl = null; }
    introTicks.forEach(f => gsap.ticker.remove(f)); introTicks = [];
    gsap.set(heroBits.concat(['#open']), { clearProps: 'opacity,transform,--sweep' });
    cover.innerHTML = ''; document.body.classList.remove('locked'); if (lenis) lenis.start();
  }
  async function runIntro(){
    const my = ++introToken;
    introCleanup();
    if (reduce || prefs.intro === 'off' || prefsIntroSkip){
      if (prefsIntroSkip){ prefsIntroSkip = false; setTimeout(() => { ScrollTrigger.refresh(); if (pendingHash){ goTo(pendingHash); pendingHash = null; } }, 300); }
      dropPreboot();
      if (!reduce){ const tl = gsap.timeline(); heroIn(tl, 0); }
      return;
    }
    if (lenis){ lenis.scrollTo(0, { immediate: true }); lenis.stop(); } scrollTo(0, 0);
    document.body.classList.add('locked');
    const tl = gsap.timeline({ paused: true, onComplete(){ introTicks.forEach(f => gsap.ticker.remove(f)); introTicks = []; cover.innerHTML = ''; document.body.classList.remove('locked'); if (lenis) lenis.start(); ScrollTrigger.refresh(); if (pendingHash){ goTo(pendingHash); pendingHash = null; } } });
    await INTRO_FX[prefs.intro](tl);
    if (my !== introToken){ tl.kill(); return; }
    introTl = tl; dropPreboot(); tl.play();
    // tap, click or any key skips the intro
    const skip = e => { if (introTl === tl && tl.progress() < 1){ tl.progress(1); } off(); };
    const off = () => { removeEventListener('pointerdown', skip); removeEventListener('keydown', skip); removeEventListener('wheel', skip); };
    setTimeout(() => { addEventListener('pointerdown', skip); addEventListener('keydown', skip); addEventListener('wheel', skip, { passive: true }); }, 300);
    tl.eventCallback('onComplete', (prev => function(){ off(); prev && prev.call(this); })(tl.eventCallback('onComplete')));
  }

  let pendingHash = null; try { if (location.hash.length > 1 && $(location.hash)) pendingHash = location.hash; } catch(e){}
  const start = () => { if (pendingHash){ prefsIntroSkip = true; } runIntro(); setCursor(); setTrail(); ScrollTrigger.refresh(); };
  var prefsIntroSkip = false;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
