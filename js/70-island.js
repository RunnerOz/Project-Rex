/* Rex Island (V14.10.0): a Dynamic-Island-style pill for live things (sending, queue, updates, AI, timers, countdown).
   It is an in-app imitation: web pages cannot use the real iPhone Dynamic Island. Phones only by default. */
(function () {
  'use strict';
  const KEY = 'rex1410_island';
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  const cfg = Object.assign({ look: 'black', c1: '#7c5cff', c2: '#e0409a', ang: 135, scale: 1, rad: 22, off: 0, at: 'top', autoSec: 9, sound: false, vib: false, quiet: false, mine: [], morph: true, auto: true, desk: 'both', on: true, desktop: true, send: true, upd: true, ai: true, xmas: true, sched: true, warn: true, rest: false, savepill: true, toasts: true }, jget(KEY, {}));
  const save = () => jset(KEY, cfg);
  const isPhone = () => window.matchMedia && matchMedia('(max-width:760px)').matches;
  const pillOK = () => cfg.on && (isPhone() || (cfg.desktop && cfg.desk !== 'panel'));
  const panelOK = () => cfg.on && !isPhone() && cfg.desktop && cfg.desk !== 'pill';
  const allowed = () => cfg.on && (isPhone() || cfg.desktop);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* V14.15.0: Island looks (themes). One list drives the CSS, the picker and the seasonal pick. */
  const LOOKS = [
    ['black', 'Black', '#000'], ['glass', 'Glass', 'rgba(14,14,22,.72)'], ['rex', 'Rex', 'linear-gradient(135deg,#5b3df5,#d6358f 60%,#ff8a3d)'],
    ['ocean', 'Ocean', 'linear-gradient(135deg,#0891b2,#2563eb 70%,#4338ca)'], ['forest', 'Forest', 'linear-gradient(135deg,#065f46,#16a34a 80%,#84cc16)'],
    ['sunset', 'Sunset', 'linear-gradient(135deg,#f43f5e,#fb923c 60%,#facc15)'], ['neon', 'Neon', 'linear-gradient(135deg,#0f0c29,#6d28d9 55%,#06b6d4)'],
    ['candy', 'Candy', 'linear-gradient(135deg,#f472b6,#c084fc 60%,#60a5fa)'], ['mint', 'Mint', 'linear-gradient(135deg,#0d9488,#34d399 70%,#a7f3d0)'],
    ['midnight', 'Midnight', 'linear-gradient(135deg,#0b1020,#1e1b4b 60%,#312e81)'], ['gold', 'Gold', 'linear-gradient(135deg,#78350f,#d97706 55%,#fde68a)'],
    ['lava', 'Lava', 'linear-gradient(135deg,#450a0a,#dc2626 60%,#fb923c)'], ['rainbow', 'Rainbow', 'linear-gradient(120deg,#ef4444,#f59e0b,#22c55e,#06b6d4,#8b5cf6,#ef4444)'],
    ['accent', 'Match my app', 'linear-gradient(135deg,var(--rex-accent-2,#7c8bff),var(--rex-accent,#5b9fff))'], ['seasonal', 'Seasonal', 'linear-gradient(135deg,#b91c1c,#16a34a)'],
    ['xmas', '', 'linear-gradient(135deg,#991b1b,#15803d 70%,#f5f5f4)'], ['halloween', '', 'linear-gradient(135deg,#1c1917,#ea580c 65%,#7c3aed)'], ['love', '', 'linear-gradient(135deg,#be123c,#f472b6 70%,#fecdd3)'], ['autumn', '', 'linear-gradient(135deg,#7c2d12,#c2410c 60%,#d97706)']
  ];
  (function () { const st = document.createElement('style'); st.id = 'rxiLooks'; st.textContent = LOOKS.map(l => '.s-' + l[0] + '{--g:' + l[2] + '}').join('\n'); document.head.appendChild(st); })();
  function lookId() {
    let l = cfg.look || 'black'; if (l === 'custom' || /^my:\d+$/.test(l)) return l; if (!LOOKS.some(x => x[0] === l)) l = 'black';
    if (l === 'seasonal') { const m = new Date().getMonth(); l = m === 11 ? 'xmas' : m === 9 ? 'halloween' : m === 1 ? 'love' : m === 10 ? 'autumn' : 'rex'; }
    return l;
  }
  const plainLook = l => l === 'black' || l === 'glass';
  function customSpec() { const m = /^my:(\d+)$/.exec(cfg.look || ''); const my = m && cfg.mine[+m[1]]; return my ? { c1: my.c1, c2: my.c2, a: my.a } : { c1: cfg.c1, c2: cfg.c2, a: cfg.ang }; }
  function lum(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return 0; const n = parseInt(m[1], 16), f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); }
  function applyLook(node) { /* inline colors for custom looks, size, roundness, position */
    const l = lookId(), cs = /^my:|^custom$/.test(l); node.classList.toggle('lt', false);
    if (cs) { const sp = customSpec(); node.style.setProperty('--g', 'linear-gradient(' + (+sp.a || 135) + 'deg,' + sp.c1 + ',' + sp.c2 + ')'); if ((lum(sp.c1) + lum(sp.c2)) / 2 > 0.45) node.classList.add('lt'); }
    else node.style.removeProperty('--g');
    node.style.setProperty('--rs', String(cfg.scale || 1)); node.style.setProperty('--rr', (cfg.rad == null ? 22 : cfg.rad) + 'px'); node.style.setProperty('--rrx', ((cfg.rad == null ? 22 : cfg.rad) + 8) + 'px');
    node.style.setProperty('--ro', (cfg.off || 0) + 'px'); node.classList.toggle('bot', cfg.at === 'bottom');
  }
  const acts = []; let idx = 0, expanded = false, el = null, timers = {}, hideT = 0;

  function mk() {
    if (el) return el;
    el = document.createElement('div'); el.id = 'rexIsland'; el.className = 'rxi'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<div class="rxi-in"></div>';
    document.body.appendChild(el);
    let sx = 0, sy = 0;
    el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => { const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { cycle(dx < 0 ? 1 : -1); el._sw = Date.now(); } else if (dy > 28 && !expanded) { expanded = true; paint(); el._sw = Date.now(); } else if (dy < -30 && expanded) { expanded = false; paint(); el._sw = Date.now(); } }, { passive: true });
    el.addEventListener('click', e => {
      e._rxiIn = true; if (el._sw && Date.now() - el._sw < 400) return;
      const go = e.target.closest('[data-rxi-go]'); if (go) { e.stopPropagation(); idx = +go.dataset.rxiGo; paint(); return; }
      const a = e.target.closest('[data-rxi-act]');
      if (a) { e.stopPropagation(); const cur = acts[idx]; const f = cur && cur.actions && cur.actions[+a.dataset.rxiAct]; if (f && f.run) { try { f.run(cur); } catch (er) { console.error(er); } } if (!f || f.close !== false) { if (cur && f && f.end) end(cur.id); expanded = false; } paint(); return; }
      const cur = acts[idx]; if (!cur) return;
      if (!expanded && cur.onTap && !(cur.actions && cur.actions.length)) { try { cur.onTap(cur); } catch (er) { console.error(er); } }
      expanded = !expanded; paint();
    });
    return el;
  }
  function cycle(d) { if (acts.length < 2) return; idx = (idx + d + acts.length) % acts.length; paint(); }
  function ring(p) { const r = 9, c = 2 * Math.PI * r; return '<svg class="rxi-ring" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="' + r + '" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="3"/><circle cx="12" cy="12" r="' + r + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - p)).toFixed(1) + '" transform="rotate(-90 12 12)"/></svg>'; }
  let lastKey = '', autoT = 0;
  function armAuto() { clearTimeout(autoT); if (expanded && cfg.auto !== false && cfg.autoSec !== 0) autoT = setTimeout(() => { expanded = false; paint(); }, (cfg.autoSec || 9) * 1000); }
  function paint() {
    try { paintPanel(); } catch (e) { console.error(e); }
    if (!pillOK() || !acts.length) { if (el) { el.classList.remove('on', 'ex'); } lastKey = ''; return; }
    mk(); if (idx >= acts.length) idx = 0;
    const a = acts[idx], inn = el.firstChild, hasP = typeof a.progress === 'number', wasOn = el.classList.contains('on');
    const before = wasOn ? inn.getBoundingClientRect() : null;
    el.className = 'rxi on s-' + (/^my:/.test(lookId()) ? 'custom' : lookId()) + (plainLook(lookId()) ? '' : ' cl') + ' t-' + (a.tone || 'info') + (expanded ? ' ex' : '') + (document.body.classList.contains('standalone') || (navigator.standalone) ? ' sa' : '') + (a.done ? ' dn' : '') + (isPhone() ? '' : ' rxi-d');
    const dots = acts.length > 1 ? '<span class="rxi-dots">' + acts.map((_, i) => '<i' + (i === idx ? ' class="a"' : '') + '></i>').join('') + '</span>' : '';
    const acBtns = expanded && a.actions && a.actions.length ? '<div class="rxi-acts">' + a.actions.map((x, i) => '<button type="button" data-rxi-act="' + i + '">' + esc(x.label) + '</button>').join('') + '</div>' : '';
    const others = expanded && !isPhone() && acts.length > 1 ? '<div class="rxi-list">' + acts.map((x, i) => i === idx ? '' : '<button type="button" data-rxi-go="' + i + '"><span>' + esc(x.icon || '•') + '</span><b>' + esc(x.title) + '</b>' + (typeof x.progress === 'number' ? '<em>' + Math.round(x.progress * 100) + '%</em>' : '') + '</button>').join('') + '</div>' : '';
    const wave = '<span class="rxi-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
    const trail = expanded ? '' : (hasP ? ring(a.progress) : (a.spin ? wave : ''));
    const icon = a.done && !expanded ? '<svg class="rxi-chk" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : esc(a.icon || '•');
    inn.style.width = ''; inn.style.height = '';
    inn.innerHTML = '<span class="rxi-ic ' + (a.spin && !trail.includes('wave') ? 'spin' : '') + '">' + icon + '</span>' +
      '<span class="rxi-tx"><b>' + esc(a.title) + '</b>' + (expanded && a.sub || (!expanded && a.sub && (a.short || !isPhone())) ? '<small>' + esc(a.sub) + '</small>' : '') + '</span>' + (trail ? '<span class="rxi-tr">' + trail + '</span>' : '') + dots +
      (hasP && expanded ? '<span class="rxi-bar"><i style="width:' + Math.round(a.progress * 100) + '%"></i></span>' : '') + acBtns + others;
    applyLook(el);
    el.setAttribute('aria-label', a.title + (a.sub ? ', ' + a.sub : ''));
    /* morph: grow or shrink smoothly from the old size to the new one */
    if (before && cfg.morph !== false && !document.body.classList.contains('anim-off') && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) {
      const aft = inn.getBoundingClientRect();
      if (Math.abs(aft.width - before.width) > 2 || Math.abs(aft.height - before.height) > 2) {
        inn.style.width = before.width + 'px'; inn.style.height = before.height + 'px'; inn.classList.add('mo'); void inn.offsetWidth;
        inn.style.width = aft.width + 'px'; inn.style.height = aft.height + 'px';
        clearTimeout(inn._mt); inn._mt = setTimeout(() => { inn.style.width = ''; inn.style.height = ''; inn.classList.remove('mo'); }, 520);
      }
    }
    armAuto();
  }

  /* V14.14.0: Live activity panel (computers): one card per running job, draggable, can be folded */
  const KP = 'rex1414_panel'; const pos = Object.assign({ x: null, y: null, min: false }, jget(KP, {}));
  let pnl = null;
  function paintPanel() {
    const list = acts.filter(a => a.id !== 'home');
    if (!panelOK() || !list.length) { if (pnl) pnl.classList.remove('on'); return; }
    if (!pnl) {
      pnl = document.createElement('div'); pnl.id = 'rexPanel'; pnl.className = 'rxp'; pnl.setAttribute('role', 'region'); pnl.setAttribute('aria-label', 'Live activity'); document.body.appendChild(pnl);
      pnl.addEventListener('click', e => {
        if (e.target.closest('[data-rxp-min]')) { pos.min = !pos.min; jset(KP, pos); paintPanel(); return; }
        const b = e.target.closest('[data-rxp-act]'); if (!b) return; const [id, n] = b.dataset.rxpAct.split('|'); const a = acts[find(id)]; const f = a && a.actions && a.actions[+n];
        if (f) { try { f.run && f.run(a); } catch (er) { console.error(er); } if (f.end) end(id); else paint(); }
      });
      pnl.addEventListener('pointerdown', e => {
        const h = e.target.closest('[data-rxp-drag]'); if (!h || e.target.closest('button')) return; e.preventDefault(); h.setPointerCapture(e.pointerId);
        const r = pnl.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const mv = ev => { pos.x = Math.max(0, Math.min(innerWidth - 80, ev.clientX - dx)); pos.y = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy)); place(); };
        const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); jset(KP, pos); };
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
      });
      pnl.addEventListener('dblclick', e => { if (e.target.closest('[data-rxp-drag]')) { pos.x = pos.y = null; jset(KP, pos); place(); } });
    }
    pnl.className = 'rxp on s-' + (/^my:/.test(lookId()) ? 'custom' : lookId()) + (plainLook(lookId()) ? '' : ' cl') + (pos.min ? ' mini' : ''); applyLook(pnl);
    const card = a => { const hasP = typeof a.progress === 'number';
      return '<div class="rxp-c t-' + (a.tone || 'info') + '"><span class="rxp-ic' + (a.spin ? ' spin' : '') + '">' + esc(a.icon || '•') + '</span><div class="rxp-tx"><b>' + esc(a.title) + '</b>' + (a.sub ? '<small>' + esc(a.sub) + '</small>' : '') + (hasP ? '<span class="rxp-bar"><i style="width:' + Math.round(a.progress * 100) + '%"></i></span>' : '') +
        (a.actions && a.actions.length ? '<div class="rxp-ac">' + a.actions.map((x, i) => '<button type="button" data-rxp-act="' + esc(a.id) + '|' + i + '">' + esc(x.label) + '</button>').join('') + '</div>' : '') + '</div></div>'; };
    pnl.innerHTML = '<div class="rxp-h" data-rxp-drag title="Drag to move. Double-click to reset."><span>● Live activity <em>' + list.length + '</em></span><button type="button" data-rxp-min aria-label="' + (pos.min ? 'Expand' : 'Fold') + '">' + (pos.min ? '▴' : '▾') + '</button></div>' + (pos.min ? '' : '<div class="rxp-b">' + list.map(card).join('') + '</div>');
    place();
  }
  function place() { if (!pnl) return; if (pos.x == null) { pnl.style.left = 'auto'; pnl.style.top = 'auto'; pnl.style.right = '22px'; pnl.style.bottom = '22px'; } else { pnl.style.right = 'auto'; pnl.style.bottom = 'auto'; pnl.style.left = Math.min(pos.x, innerWidth - 120) + 'px'; pnl.style.top = Math.min(pos.y, innerHeight - 60) + 'px'; } }
  function find(id) { return acts.findIndex(x => x.id === id); }
  let ac = null;
  function chime(kind) {
    try {
      if (cfg.vib && navigator.vibrate) navigator.vibrate(kind === 'bad' ? [80, 50, 80] : 40);
      if (!cfg.sound) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = ac || new AC(); if (ac.state === 'suspended') ac.resume();
      const notes = kind === 'bad' ? [[220, 0, .16]] : kind === 'good' ? [[660, 0, .09], [880, .09, .16]] : [[740, 0, .1]];
      notes.forEach(n => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, ac.currentTime + n[1]); g.gain.exponentialRampToValueAtTime(0.08, ac.currentTime + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + n[1] + n[2] + 0.08); o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + n[1]); o.stop(ac.currentTime + n[1] + n[2] + 0.1); });
    } catch (e) { /* ignore */ }
  }
  const QUIET_OK = ['toast', 'problem', 'upd-new', 'sched', 'demo', 'pv', 'timer', 'queue', 'tb'];
  function show(o) {
    if (!o || !o.id) return null;
    if (cfg.quiet && !QUIET_OK.includes(o.id) && o.tone !== 'bad') return null;
    if ((o.done || o.tone === 'bad' || o.tone === 'good') && o.ttl && find(o.id) < 0 || o.done) chime(o.tone === 'bad' ? 'bad' : o.done ? 'good' : 'info'); o = Object.assign({ tone: 'info', prio: 0 }, o);
    const curId = acts[idx] && acts[idx].id, i = find(o.id); if (i >= 0) acts[i] = Object.assign(acts[i], o); else { acts.push(o); acts.sort((a, b) => (b.prio || 0) - (a.prio || 0)); const cp = curId ? (acts.find(x => x.id === curId).prio || 0) : -999; idx = Math.max(0, acts.findIndex(x => x.id === ((o.prio || 0) >= cp ? o.id : curId))); }
    if (o.open) { expanded = true; }
    clearTimeout(timers[o.id]); if (o.ttl) timers[o.id] = setTimeout(() => end(o.id), o.ttl);
    if (el) el.classList.remove('pop'); paint(); if (el) { void el.offsetWidth; el.classList.add('pop'); } return o.id;
  }
  function update(id, patch) { const i = find(id); if (i < 0) return; Object.assign(acts[i], patch); if (patch.ttl) { clearTimeout(timers[id]); timers[id] = setTimeout(() => end(id), patch.ttl); } paint(); }
  function end(id) { const i = find(id); if (i < 0) return; clearTimeout(timers[id]); acts.splice(i, 1); if (idx >= acts.length) idx = 0; if (!acts.length) expanded = false; paint(); }
  function done(id, o) { show(Object.assign({ id, tone: 'good', icon: '✓', progress: undefined, spin: false, ttl: 2600, done: (o && o.tone && o.tone !== 'good') ? false : true }, o)); }

  /* focus timer */
  const timer = {
    start(min, label) { const ms = Math.max(1, +min || 5) * 60000, t0 = Date.now(), id = 'timer'; clearInterval(timers._tick);
      const tick = () => { const left = ms - (Date.now() - t0); if (left <= 0) { clearInterval(timers._tick); done(id, { icon: '⏰', title: (label || 'Timer') + ' done', sub: '', ttl: 6000, tone: 'warn' }); try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) { /* ignore */ } return; }
        const s = Math.ceil(left / 1000), mm = Math.floor(s / 60), ss = String(s % 60).padStart(2, '0'); show({ id, icon: '⏱', title: mm + ':' + ss, sub: label || 'Focus timer', short: true, progress: 1 - left / ms, prio: 2, actions: [{ label: 'Stop', end: true, run: () => clearInterval(timers._tick) }] }); };
      tick(); timers._tick = setInterval(tick, 1000); },
    stop() { clearInterval(timers._tick); end('timer'); }
  };

  /* Christmas countdown (small, only in December) */
  function xmas() { const n = new Date(); if (n.getMonth() !== 11 || n.getDate() > 25 || !cfg.xmas) return; const d = 25 - n.getDate(); show({ id: 'xmas', icon: '🎄', title: d === 0 ? 'Merry Christmas!' : d + (d === 1 ? ' day' : ' days') + ' to Christmas', sub: 'Tap to dismiss', prio: -5, ttl: 7000, actions: [{ label: 'Dismiss', end: true }] }); }

  /* hooks: sending */
  function hookSend() {
    const orig = window.sendWebhook; if (typeof orig !== 'function' || orig._rxi) return;
    const wrapped = async function () {
      if (!cfg.send) return orig.apply(this, arguments);
      const W = (typeof ws === 'function') ? ws() : null, s0 = W ? W.sent : 0, f0 = W ? W.failed : 0;
      show({ id: 'send', icon: '📨', title: 'Sending…', sub: 'Talking to Discord', spin: true, tone: 'info', prio: 3 });
      let r; try { r = await orig.apply(this, arguments); } finally {
        const W2 = (typeof ws === 'function') ? ws() : null;
        if (W2 && W2.sent > s0) done('send', { icon: '✓', title: 'Sent', sub: 'Message delivered', ttl: 2200 });
        else if (W2 && W2.failed > f0) { end('send'); if (cfg.warn) { let id = ''; try { id = getWH().id; } catch (e) { /* ignore */ } problem('Send failed', 'Is the webhook still good? Test it.', id); } else done('send', { icon: '⚠️', title: 'Send failed', tone: 'bad', ttl: 4200 }); }
        else end('send');
      } return r;
    }; wrapped._rxi = 1; window.sendWebhook = wrapped;
  }
  /* hooks: updates */
  function hookUpd() {
    const U = window.RexUpd; if (!U || U._rxi || typeof U.check !== 'function') return; U._rxi = 1; const oc = U.check;
    U.check = async function () {
      if (!cfg.upd) return oc.apply(this, arguments);
      show({ id: 'upd', icon: '⟳', title: 'Checking for updates', spin: true, prio: 1 });
      let r; try { r = await oc.apply(this, arguments); } finally {
        let st = null; try { st = U.state && U.state(); } catch (e) { /* ignore */ }
        end('upd'); if (st && st.available) { updLater = false; syncUpd(); } else done('upd', { icon: '✓', title: 'Up to date', ttl: 2200 });
      } return r;
    };
  }
  /* update notice: the Island replaces the big banner on the Home page */
  let updLater = false;
  function syncUpd() {
    const U = window.RexUpd; if (!U || typeof U.state !== 'function') return;
    let st = null; try { st = U.state(); } catch (e) { return; }
    const on = allowed() && cfg.upd; document.body.classList.toggle('rxi-upd', !!on);
    if (!on) { end('upd-new'); return; }
    let snoozed = false; try { snoozed = !!JSON.parse(localStorage.getItem('rex130_remind') || 'null') && JSON.parse(localStorage.getItem('rex130_remind')).until > Date.now(); } catch (e) { /* ignore */ }
    if (st && st.available && !snoozed && !updLater) {
      if (find('upd-new') < 0) show({ id: 'upd-new', icon: '⬆️', title: 'Update available', sub: 'Rex v' + st.latest + ' is ready. Nothing installs until you choose.', tone: 'good', prio: 4, actions: [{ label: 'Open', end: true, run: () => { try { U.open(); } catch (e) { /* ignore */ } } }, { label: 'Later', end: true, run: () => { updLater = true; try { U.remindLater(4 * 3600000); } catch (e) { /* ignore */ } } }] });
    } else end('upd-new');
  }

  /* V14.11.0: scheduled countdown, problem alerts, quick actions */
  function schedSync() {
    if (!cfg.sched) { end('sched'); return; }
    let W = null; try { W = ws(); } catch (e) { return; }
    if (!W || (typeof state !== 'undefined' && state.settings && state.settings.schedulingPaused)) { end('sched'); return; }
    const now = Date.now(), nx = (W.scheduled || []).filter(x => x.status === 'pending' && x.when > now).sort((a, b) => a.when - b.when)[0];
    const WIN = 30 * 60000;
    if (!nx || nx.when - now > WIN) { end('sched'); return; }
    const left = Math.max(0, nx.when - now), sec = Math.ceil(left / 1000), mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, '0');
    show({ id: 'sched', icon: '⏰', title: 'Sending in ' + mm + ':' + ss, sub: (nx.note || 'Scheduled message').slice(0, 60), short: false, progress: 1 - left / WIN, prio: 2, tone: 'warn', actions: [
      { label: 'Send now', end: true, run: () => { nx.when = Date.now(); try { save(); if (typeof tickSchedule === 'function') tickSchedule(); } catch (e) { console.error(e); } } },
      { label: 'Cancel', end: true, run: () => { try { cancelSched(nx.id); } catch (e) { console.error(e); } } }] });
  }
  function problem(title, sub, whId) {
    show({ id: 'problem', icon: '⚠️', title, sub, tone: 'bad', prio: 5, ttl: 12000, actions: [{ label: 'Open Tester', end: true, run: () => { try { showView('toolbox'); window.RexToolbox && RexToolbox.open({ tab: 'tester', whId }); } catch (e) { /* ignore */ } } }, { label: 'Dismiss', end: true }] });
  }
  const QA = [['✉️', 'New message', () => showView('builder')], ['📤', 'Queue', () => { showView('toolbox'); window.RexToolbox && RexToolbox.open({ tab: 'queue' }); }], ['✨', 'Ask AI', () => showView('ollama')], ['🧰', 'Toolbox', () => showView('toolbox')]];
  function homeSync() {
    if (!(cfg.rest && pillOK())) { end('home'); return; }
    if (find('home') < 0) show({ id: 'home', icon: '🦖', title: 'Rex', sub: 'Quick actions', prio: -100, actions: QA.map(q => ({ label: q[0] + ' ' + q[1], end: false, run: q[2] })) });
  }
  /* V14.17.0: the top-bar "All changes saved" pill moves into the Island on phones; the Island only speaks up when saving fails */
  function saveSync() {
    const hide = !!(cfg.savepill && cfg.on && pillOK()); document.body.classList.toggle('rxi-nosave', hide);
  }
  (function () {
    const w = () => { const el = document.getElementById('saveStatus'); if (!el) return false; new MutationObserver(() => { if (el.dataset.status === 'error') { if (cfg.on && (isPhone() || cfg.desktop)) show({ id: 'savefail', icon: '⚠️', title: 'Could not save', sub: 'Your browser storage may be full. Export a backup.', tone: 'bad', prio: 6, ttl: 15000, actions: [{ label: 'Backup', end: true, run: () => { try { showView('rollback'); } catch (e) { /* ignore */ } } }, { label: 'Dismiss', end: true }] }); } else end('savefail'); }).observe(el, { attributes: true, attributeFilter: ['data-status'] }); return true; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', w); else w();
  })();
  /* V14.17.1: the little pop-up messages ("Copied", "Saved", errors...) show in the Island instead */
  function routeToast(msg, type) {
    msg = String(msg == null ? '' : msg).trim(); if (!msg) return;
    if (find('send') >= 0 && /sent|deliver|fail/i.test(msg)) return; /* the sending card already says it */
    const t = type === 'error' ? 'bad' : type === 'success' ? 'good' : type === 'warn' || type === 'warning' ? 'warn' : 'info';
    const ic = { bad: '⚠️', good: '✓', warn: '⚠️', info: 'ℹ️' }[t];
    let title = msg, sub = '';
    if (msg.length > 34) { const m = /^(.{8,34}?)(?:[.:!?]\s|\s[-—]\s)/.exec(msg); title = m ? m[1] : msg.slice(0, 33).replace(/\s+\S*$/, '') + '…'; sub = m ? msg.slice(m[0].length) || msg : msg; }
    show({ id: 'toast', icon: ic, title, sub, tone: t, done: t === 'good', prio: t === 'bad' ? 8 : 3, short: false, open: t === 'bad' && msg.length > 34, ttl: t === 'bad' ? Math.min(12000, 4000 + msg.length * 60) : 2600 + Math.min(2500, msg.length * 20), actions: t === 'bad' && sub ? [{ label: 'OK', end: true }] : [] });
  }
  function hookToast() {
    const o = window.toast; if (typeof o !== 'function' || o._rxi) return;
    const w = function (msg, type) { if (!cfg.toasts || !(pillOK() || panelOK())) return o.apply(this, arguments); try { routeToast(msg, type); } catch (e) { return o.apply(this, arguments); } };
    w._rxi = 1; w._t = o._t; window.toast = w;
  }
  function hooks() { try { hookSend(); hookUpd(); hookToast(); } catch (e) { console.error('Island hooks', e); } }

  const demos = {
    send() { show({ id: 'demo', icon: '📨', title: 'Sending…', sub: 'Talking to Discord', spin: true, prio: 3 }); setTimeout(() => done('demo', { title: 'Sent', sub: 'Message delivered', ttl: 2200 }), 1600); },
    queue() { let p = 0; const iv = setInterval(() => { p += 0.2; if (p >= 1) { clearInterval(iv); done('demo', { icon: '✓', title: 'Queue finished', sub: '5 of 5 sent', ttl: 2600 }); return; } show({ id: 'demo', icon: '📤', title: 'Queue ' + Math.round(p * 5) + '/5', sub: 'Next message soon', progress: p, short: true, prio: 2 }); }, 700); },
    update() { show({ id: 'demo', icon: '⟳', title: 'Checking for updates', spin: true }); setTimeout(() => show({ id: 'demo', icon: '⬆️', title: 'Update available', sub: 'Tap for options', tone: 'good', spin: false, ttl: 6000, actions: [{ label: 'Later', end: true }] }), 1500); },
    ai() { show({ id: 'demo', icon: '✨', title: 'AI is thinking', spin: true }); setTimeout(() => done('demo', { icon: '✨', title: 'Answer ready', ttl: 2400 }), 2000); },
    alert() { show({ id: 'demo', icon: '🔔', title: 'Heads up!', sub: 'This is how a warning looks', tone: 'warn', ttl: 5000, actions: [{ label: 'OK', end: true }] }); },
    fail() { show({ id: 'demo', icon: '⚠️', title: 'Send failed', sub: 'Webhook not found', tone: 'bad', ttl: 5000 }); }
  };
  function setCfg(p) { Object.assign(cfg, p); try { save(); } catch (e) { /* ignore */ } if (!allowed()) { acts.length = 0; } paint(); syncUpd(); homeSync(); saveSync(); }
  let pvT = 0;
  function preview() { clearTimeout(pvT); pvT = setTimeout(() => { if (!allowed() && !panelOK()) return; show({ id: 'pv', icon: '✨', title: 'This is your Island', sub: 'Looking good!', progress: 0.6, short: true, prio: 20, ttl: 5000, tone: 'good', actions: [{ label: 'Nice', end: true }] }); }, 120); }
  window.RexIsland = { preview, lookId, looks: LOOKS.filter(l => l[1]).map(l => ({ id: l[0], label: l[1], g: l[2] })), panelOK, pillOK, syncUpd, schedSync, problem, show, update, end, done, timer, demo: n => (demos[n] || demos.send)(), demos: Object.keys(demos), cfg: () => Object.assign({}, cfg), setCfg, active: () => acts.map(a => a.id), allowed, repaint: paint };
  window.addEventListener('resize', () => { paint(); syncUpd(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && expanded) { expanded = false; paint(); } });
  document.addEventListener('click', e => { if (expanded && el && !e._rxiIn && !el.contains(e.target)) { expanded = false; paint(); } });
  const init = () => { hooks(); setInterval(syncUpd, 8000); saveSync(); setInterval(() => { try { schedSync(); } catch (e) { /* ignore */ } }, 1000); setTimeout(homeSync, 800); setTimeout(syncUpd, 2500); setTimeout(syncUpd, 6000); setTimeout(hooks, 1500); setTimeout(hooks, 4000); setTimeout(xmas, 3500); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
