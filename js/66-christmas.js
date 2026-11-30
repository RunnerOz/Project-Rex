/* Project Rex Center V14.3.0 · Christmas update (free, local).
   Christmas card on Home: a countdown to December 25 and a Gift List planner (who, gift, price, bought, budget). Everything stays on this device (keys rex1403_gifts and rex1403_santa; Secret Santa results are never saved). Also shows today's advent door and can load the countdown into the message builder.
   Shows from November 25 to December 26, or any time from the command palette ("Open Christmas Gift List"). */
(function () {
  'use strict';
  const K = 'rex1403_gifts', MAX = 60;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = () => { try { const o = JSON.parse(localStorage.getItem(K)); return { budget: +(o && o.budget) || 0, items: Array.isArray(o && o.items) ? o.items.filter(x => x && typeof x.who === 'string') : [] }; } catch (e) { return { budget: 0, items: [] }; } };
  const save = d => { try { localStorage.setItem(K, JSON.stringify({ budget: d.budget, items: d.items.slice(0, MAX) })); return true; } catch (e) { return false; } };
  const say = (m, t) => { try { toast(m, t || 'success'); } catch (e) { /* ignore */ } };
  const money = n => '$' + (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const xmas = () => { const n = new Date(); let t = new Date(n.getFullYear(), 11, 25); const same = n.getMonth() === 11 && n.getDate() === 25; if (!same && n > t) t = new Date(n.getFullYear() + 1, 11, 25); return { t, same, days: same ? 0 : Math.ceil((t - n) / 864e5) }; };
  const inSeason = () => { const n = new Date(), m = n.getMonth(), d = n.getDate(); return (m === 10 && d >= 25) || (m === 11 && d <= 26); };
  let force = false, tick = null, ss = { pairs: null, open: {} };

  function host() {
    const home = document.getElementById('view-home'); if (!home) return null;
    let c = document.getElementById('xmasCard');
    if (!c) { c = document.createElement('section'); c.id = 'xmasCard'; c.className = 'xm'; c.setAttribute('aria-label', 'Christmas'); const a = document.getElementById('quickAccess') || document.getElementById('rexEvCard') || home.querySelector('.home-welcome'); if (a) a.insertAdjacentElement('afterend', c); else home.insertBefore(c, home.firstChild); }
    return c;
  }

  /* ---- today's advent door ---- */
  function advRow() {
    let a = null; try { a = window.RexEvents && RexEvents.adventToday && RexEvents.adventToday(); } catch (e) { /* ignore */ }
    if (!a) return '';
    return '<div class="xm-adv ' + (a.opened ? 'done' : '') + '"><span aria-hidden="true">' + (a.opened ? '✅' : '🎁') + '</span><div><b>' + (a.opened ? 'Door ' + a.day + ' is open' : 'Door ' + a.day + ' is ready') + '</b><small>' + a.count + ' of 25 doors opened so far</small></div><button type="button" class="sbtn" id="xmAdv">' + (a.opened ? 'See calendar' : 'Open it') + '</button></div>';
  }
  /* ---- Secret Santa drawer: names are kept, results are not (so nothing spoils) ---- */
  const SS = 'rex1403_santa';
  const ssLoad = () => { try { const o = JSON.parse(localStorage.getItem(SS)); return { names: String(o && o.names || ''), couples: String(o && o.couples || ''), budget: String(o && o.budget || '') }; } catch (e) { return { names: '', couples: '', budget: '' }; } };
  const ssSave = o => { try { localStorage.setItem(SS, JSON.stringify(o)); } catch (e) { /* ignore */ } };
  const parseNames = t => { const seen = {}, out = []; String(t).split(/[\n,]+/).map(x => x.trim().slice(0, 30)).filter(Boolean).forEach(n => { const k = n.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(n); } }); return out.slice(0, 30); };
  const parseCouples = (t, names) => { const idx = {}; names.forEach((n, i) => { idx[n.toLowerCase()] = i; }); const bad = new Set(); String(t).split(/[\n,;]+/).forEach(p => { const m = p.split(/[+&]/).map(x => x.trim().toLowerCase()); if (m.length === 2 && idx[m[0]] != null && idx[m[1]] != null) { bad.add(idx[m[0]] + '-' + idx[m[1]]); bad.add(idx[m[1]] + '-' + idx[m[0]]); } }); return bad; };
  function draw(names, bad) {
    const n = names.length;
    for (let t = 0; t < 2000; t++) {
      const a = names.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      if (a.every((v, i) => v !== i && !bad.has(i + '-' + v))) return a;
    }
    return null;
  }
  function santaHTML() {
    const o = ssLoad(), names = parseNames(o.names);
    let res = '';
    if (ss.pairs && ss.names) res = '<div class="ss-res"><p class="xm-sm">Hand the phone to each person and tap their name. Nobody else should see.</p>' + ss.names.map((n, i) => '<div class="ss-card"><button type="button" class="sbtn" data-ss="rev" data-i="' + i + '">' + E(n) + '</button>' + (ss.open[i] ? '<div class="ss-sec"><b>🎅 You are Santa for ' + E(names_of(ss.pairs[i])) + '!</b><small>' + (o.budget ? 'Budget about $' + E(o.budget) + '. ' : '') + 'Keep it a secret.</small><div><button type="button" class="sbtn" data-ss="copy" data-i="' + i + '">Copy as a message</button> <button type="button" class="sbtn" data-ss="hide" data-i="' + i + '">Hide</button></div></div>' : '') + '</div>').join('') + '<button type="button" class="sbtn" data-ss="clear">Clear results</button></div>';
    return '<details class="xm-ss"' + (ss.pairs ? ' open' : '') + '><summary>🎅 Secret Santa drawer</summary><p class="xm-sm">Add everyone playing. Rex pairs them so nobody gets themselves, and couples you list never get each other. Results are never saved.</p>' +
      '<textarea id="ssNames" rows="3" placeholder="Names, one per line or separated by commas" aria-label="Names">' + E(o.names) + '</textarea>' +
      '<div class="ss-row"><input id="ssCouples" value="' + E(o.couples) + '" placeholder="Couples who can\'t draw each other: Ann+Ben, Cy+Di" aria-label="Couples"><input id="ssBud" type="number" min="0" inputmode="decimal" value="' + E(o.budget) + '" placeholder="Budget $" aria-label="Budget per gift"></div>' +
      '<button type="button" class="btn btn-primary" id="ssGo">🎲 Draw names' + (names.length ? ' (' + names.length + ')' : '') + '</button>' + res + '</details>';
  }
  const names_of = i => (ss.names || [])[i] || '';
  function bind(c) {
    const adv = c.querySelector('#xmAdv'); if (adv) adv.onclick = () => { try { const a = RexEvents.adventToday(); RexEvents.open(a && a.id); } catch (e) { /* ignore */ } };
    const post = c.querySelector('#xmPost'); if (post) post.onclick = () => { const x = xmas(); const t = x.same ? 'Merry Christmas!' : x.days + ' day' + (x.days === 1 ? '' : 's') + ' until Christmas';
      try { loadBuilder({ content: '🎄 **' + t + '**', username: 'Project Rex', embedOn: true, embed: { title: '🎄 ' + t, description: x.same ? 'Wishing everyone a warm and happy day.' : 'Who is ready? Tell us the one gift you are most excited to give.', color: '#dc2626', fields: [] }, buttons: [] }); showView('builder'); say('Countdown loaded in the builder. Choose a webhook and send.', 'success'); } catch (e) { say('Could not open the builder.', 'error'); } };
    const sd = c.querySelector('.xm-ss'); if (!sd) return;
    const keep = () => ssSave({ names: sd.querySelector('#ssNames').value, couples: sd.querySelector('#ssCouples').value, budget: sd.querySelector('#ssBud').value });
    ['#ssNames', '#ssCouples', '#ssBud'].forEach(q => { sd.querySelector(q).onchange = keep; });
    sd.querySelector('#ssGo').onclick = () => {
      keep(); const o = ssLoad(), names = parseNames(o.names);
      if (names.length < 3) { say('Add at least 3 names.', 'info'); return; }
      const p = draw(names, parseCouples(o.couples, names)); if (!p) { say('Those couples make a pairing impossible. Remove one and try again.', 'error'); return; }
      ss = { pairs: p, names, open: {} }; paint(); const d = document.querySelector('#xmasCard .xm-ss'); if (d) d.open = true; say('🎅 Names drawn. Results are hidden until each person taps.');
    };
    sd.onclick = e => {
      const b = e.target.closest('[data-ss]'); if (!b) return; const k = b.dataset.ss, i = +b.dataset.i, o = ssLoad();
      if (k === 'rev') { ss.open = {}; ss.open[i] = true; }
      else if (k === 'hide') { ss.open = {}; }
      else if (k === 'clear') { ss = { pairs: null, names: null, open: {} }; }
      else if (k === 'copy') { const txt = '🎅 Secret Santa! Hi ' + ss.names[i] + ', you are Santa for ' + ss.names[ss.pairs[i]] + '.' + (o.budget ? ' Budget about $' + o.budget + '.' : '') + ' Keep it a secret!'; (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => say('Copied. Paste it privately to ' + ss.names[i] + '.'), () => say('Could not copy. Tap and hold to select instead.', 'info')); return; }
      paint(); const d = document.querySelector('#xmasCard .xm-ss'); if (d) d.open = true;
    };
  }
  function paint() {
    const c = host(); if (!c) return;
    if (!inSeason() && !force) { c.hidden = true; return; }
    c.hidden = false;
    const x = xmas(), d = load(), got = d.items.filter(i => i.got), spent = got.reduce((n, i) => n + (+i.price || 0), 0), plan = d.items.reduce((n, i) => n + (+i.price || 0), 0), left = d.budget ? d.budget - plan : null;
    const pct = d.items.length ? Math.round(got.length / d.items.length * 100) : 0;
    c.innerHTML = '<div class="xm-top"><div class="xm-tree" aria-hidden="true">🎄</div><div class="xm-head"><h3>' + (x.same ? 'Merry Christmas!' : x.days + ' day' + (x.days === 1 ? '' : 's') + ' until Christmas') + '</h3><p>' + (x.same ? 'Rex hopes your day is warm and cozy.' : x.t.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }) + ' · Gift List below') + '</p></div></div>' +
      advRow() + '<form class="xm-form" id="xmForm"><input id="xmWho" maxlength="40" placeholder="For who?" aria-label="Who is the gift for" autocomplete="off"><input id="xmGift" maxlength="60" placeholder="Gift idea" aria-label="Gift idea" autocomplete="off"><input id="xmPrice" type="number" min="0" step="0.01" inputmode="decimal" placeholder="$" aria-label="Price"><button class="btn btn-primary" type="submit">Add</button></form>' +
      (d.items.length ? '<div class="xm-bar" role="img" aria-label="' + got.length + ' of ' + d.items.length + ' gifts bought"><i style="width:' + pct + '%"></i></div><ul class="xm-list">' + d.items.map((i, n) => '<li class="' + (i.got ? 'got' : '') + '"><label><input type="checkbox" data-xg="' + n + '"' + (i.got ? ' checked' : '') + '><span><b>' + E(i.who) + '</b> ' + E(i.gift || '') + '</span></label><em>' + (i.price ? money(+i.price) : '') + '</em><button type="button" class="xm-x" data-xd="' + n + '" aria-label="Remove ' + E(i.who) + '">✕</button></li>').join('') + '</ul>' : '<p class="xm-empty">Add your first gift above. Boxes you tick turn green.</p>') +
      '<div class="xm-sum"><span>🎁 ' + got.length + ' of ' + d.items.length + ' bought</span><span>Spent ' + money(spent) + '</span><span>Planned ' + money(plan) + '</span><label>Budget <input id="xmBud" type="number" min="0" step="1" inputmode="decimal" value="' + (d.budget || '') + '" placeholder="optional" aria-label="Budget"></label>' + (left != null ? '<span class="' + (left < 0 ? 'over' : 'ok') + '">' + (left < 0 ? money(-left) + ' over' : money(left) + ' left') + '</span>' : '') + '</div>';
    c.insertAdjacentHTML('beforeend', '<div class="xm-act"><button type="button" class="sbtn" id="xmPost">📣 Post the countdown to Discord</button> <button type="button" class="sbtn" data-gingerbread>🏠 Build a gingerbread house</button></div>' + santaHTML());
    bind(c);
    c.querySelector('#xmForm').onsubmit = e => { e.preventDefault(); add(); };
    c.querySelectorAll('[data-xg]').forEach(b => { b.onchange = () => { const s = load(); if (s.items[+b.dataset.xg]) { s.items[+b.dataset.xg].got = b.checked; save(s); paint(); if (b.checked && window.RexTrailFx) { const r = b.getBoundingClientRect(); RexTrailFx.burst(r.left + 10, r.top + 10, ['🎁', '✨', '🎄'], 8); } } }; });
    c.querySelectorAll('[data-xd]').forEach(b => { b.onclick = () => { const s = load(); s.items.splice(+b.dataset.xd, 1); save(s); paint(); }; });
    const bud = c.querySelector('#xmBud'); bud.onchange = () => { const s = load(); s.budget = Math.max(0, +bud.value || 0); save(s); paint(); };
  }
  function add() {
    const who = document.getElementById('xmWho').value.trim().slice(0, 40), gift = document.getElementById('xmGift').value.trim().slice(0, 60), price = Math.max(0, +document.getElementById('xmPrice').value || 0);
    if (!who) { say('Who is it for?', 'info'); document.getElementById('xmWho').focus(); return; }
    const d = load(); if (d.items.length >= MAX) { say('That is a full list of ' + MAX + '.', 'info'); return; }
    d.items.push({ who, gift, price, got: false }); if (!save(d)) { say('Could not save. Storage may be full.', 'error'); return; }
    paint(); say('🎁 Added to your Gift List.'); const w = document.getElementById('xmWho'); if (w) w.focus();
  }
  try { if (typeof COMMANDS !== 'undefined' && !COMMANDS.some(c => c.name === 'Open Christmas Gift List')) COMMANDS.push({ name: 'Open Christmas Gift List', run: () => { force = true; try { showView('home'); } catch (e) { /* ignore */ } setTimeout(() => { paint(); const c = document.getElementById('xmasCard'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); const i = c.querySelector('#xmWho'); if (i) i.focus(); } }, 120); } }); } catch (e) { /* ignore */ }
  const prev = window.showView; if (typeof prev === 'function') window.showView = function (n) { const r = prev.apply(this, arguments); if (n === 'home') setTimeout(paint, 60); return r; };
  setTimeout(paint, 700); window.addEventListener('load', () => setTimeout(paint, 1100));
  window.RexXmas = { paint, load, days: () => xmas().days };
})();
