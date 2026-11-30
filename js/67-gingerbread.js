/* Project Rex Center V14.3.0 · Gingerbread House Builder (free, local, nothing to download).
   Pick a candy, tap the house to place it, drag to move it. Undo, clear, change the house, turn the snow on or off, and save a picture (PNG).
   Your house is kept on this device (key rex1403_ginger). Open it from the Christmas card on Home or search "Gingerbread" in Ctrl+K. */
(function () {
  'use strict';
  const K = 'rex1403_ginger', NS = 'http://www.w3.org/2000/svg', W = 360, H = 300, MAX = 90;
  const BASES = { ginger: ['Gingerbread', '#b5733a', '#8a4f22', '#f6d9a8'], choc: ['Chocolate', '#5a3320', '#3d2214', '#e7c9a3'], vanilla: ['Vanilla', '#f3e2c2', '#cfae7a', '#b5733a'] };
  const KINDS = {
    gumR: ['Red gumdrop', '<circle r="10" fill="#e0393e"/><ellipse cx="-3" cy="-4" rx="3.5" ry="2.2" fill="#fff" opacity=".55"/>'],
    gumG: ['Green gumdrop', '<circle r="10" fill="#2fb36a"/><ellipse cx="-3" cy="-4" rx="3.5" ry="2.2" fill="#fff" opacity=".55"/>'],
    gumY: ['Yellow gumdrop', '<circle r="10" fill="#f2c14e"/><ellipse cx="-3" cy="-4" rx="3.5" ry="2.2" fill="#fff" opacity=".6"/>'],
    gumB: ['Blue gumdrop', '<circle r="10" fill="#3b82f6"/><ellipse cx="-3" cy="-4" rx="3.5" ry="2.2" fill="#fff" opacity=".55"/>'],
    mint: ['Peppermint', '<circle r="11" fill="#fff"/><circle r="5.5" fill="none" stroke="#e0393e" stroke-width="11" stroke-dasharray="4.3 4.3"/><circle r="11" fill="none" stroke="#e8e8e8" stroke-width="1"/>'],
    cane: ['Candy cane', '<path d="M-2 14 V-6 a7 7 0 1 1 14 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-2 14 V-6 a7 7 0 1 1 14 0" fill="none" stroke="#e0393e" stroke-width="6" stroke-dasharray="4 5" stroke-linecap="butt"/>'],
    star: ['Star', '<polygon points="0,-12 3.5,-4 12,-3.5 5.5,2.5 7.5,11 0,6.5 -7.5,11 -5.5,2.5 -12,-3.5 -3.5,-4" fill="#ffd45e" stroke="#e0a82a" stroke-width="1"/>'],
    cookie: ['Cookie button', '<circle r="9" fill="#c98b4a"/><circle cx="-2.5" cy="-2" r="1.4" fill="#3d2214"/><circle cx="2.5" cy="-2" r="1.4" fill="#3d2214"/><circle cx="-2.5" cy="3" r="1.4" fill="#3d2214"/><circle cx="2.5" cy="3" r="1.4" fill="#3d2214"/>'],
    icing: ['Icing line', '<path d="M-16 0 q4 -6 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>'],
    tree: ['Tiny tree', '<polygon points="0,-13 9,0 4,0 11,10 -11,10 -4,0 -9,0" fill="#2fb36a"/><rect x="-2" y="10" width="4" height="4" fill="#7a4a22"/>'],
    flake: ['Snowflake', '<g stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M0 -11 V11 M-9.5 -5.5 L9.5 5.5 M-9.5 5.5 L9.5 -5.5"/></g><g fill="#fff"><circle r="2.2"/></g>']
  };
  const order = Object.keys(KINDS);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (m, t) => { try { toast(m, t || 'success'); } catch (e) { /* ignore */ } };
  const calm = () => document.body.classList.contains('anim-off') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let S = load(), tool = 'gumR', ov = null, drag = null, lastFocus = null;

  function load() { try { const o = JSON.parse(localStorage.getItem(K)); return { base: BASES[o && o.base] ? o.base : 'ginger', snow: !(o && o.snow === false), items: Array.isArray(o && o.items) ? o.items.filter(i => i && KINDS[i.k] && isFinite(i.x) && isFinite(i.y)).slice(0, MAX) : [] }; } catch (e) { return { base: 'ginger', snow: true, items: [] }; } }
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  function houseSVG(withSnow) {
    const b = BASES[S.base], snow = withSnow && S.snow && !calm() ? Array.from({ length: 22 }, (_, i) => '<circle class="gb-snow" cx="' + ((i * 53) % W) + '" cy="-6" r="' + (1.4 + (i % 3) * .6) + '" style="--d:' + (4 + (i * 7) % 5) + 's;--l:-' + ((i * 3) % 7) + 's"/>').join('') : '';
    return '<defs><linearGradient id="gbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a5a"/><stop offset="1" stop-color="#3a5aa0"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#gbSky)" rx="14"/>' +
      '<g fill="#fff" opacity=".8"><circle cx="40" cy="30" r="1.4"/><circle cx="120" cy="18" r="1.2"/><circle cx="260" cy="26" r="1.5"/><circle cx="318" cy="52" r="1.2"/><circle cx="76" cy="62" r="1"/></g>' +
      '<rect x="0" y="262" width="' + W + '" height="38" fill="#f4f8ff"/><path d="M0 262 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 v6 H0z" fill="#fff"/>' +
      '<rect x="236" y="62" width="26" height="52" fill="' + b[2] + '"/><rect x="232" y="56" width="34" height="9" rx="3" fill="#fff"/>' +
      '<rect x="64" y="146" width="232" height="120" fill="' + b[1] + '"/><path d="M64 146 H296" stroke="' + b[2] + '" stroke-width="3"/>' +
      '<polygon points="46,150 180,52 314,150" fill="' + b[2] + '"/><path d="M46 150 L180 52 L314 150" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 0"/>' +
      '<path d="M60 150 q15 12 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>' +
      '<rect x="156" y="190" width="48" height="76" fill="' + b[3] + '" opacity=".92"/><path d="M156 266 V214 a24 24 0 0 1 48 0 V266" fill="' + (S.base === 'vanilla' ? '#b5733a' : '#6b3a1a') + '"/><circle cx="196" cy="240" r="3" fill="#ffd45e"/>' +
      '<g fill="#ffe9a8"><rect x="86" y="178" width="46" height="40" rx="5"/><rect x="228" y="178" width="46" height="40" rx="5"/></g><g stroke="#fff" stroke-width="3.5"><path d="M86 198 H132 M109 178 V218 M228 198 H274 M251 178 V218" fill="none"/></g>' +
      '<g id="gbItems">' + S.items.map((it, i) => '<g class="gb-it" data-i="' + i + '" transform="translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ') rotate(' + (it.r || 0) + ')">' + KINDS[it.k][1] + '</g>').join('') + '</g>' + snow;
  }

  function open() {
    if (ov) return; lastFocus = document.activeElement;
    ov = document.createElement('div'); ov.className = 'gb-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Gingerbread house builder');
    ov.innerHTML = '<div class="gb-box"><div class="gb-hd"><div><h2>🏠 Gingerbread House</h2><small>Pick a candy, tap the house to place it, drag to move it.</small></div><button type="button" class="gb-close" aria-label="Close">✕</button></div>' +
      '<svg id="gbSvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Your gingerbread house" tabindex="0"></svg>' +
      '<div class="gb-tray" role="radiogroup" aria-label="Candy">' + order.map(k => '<button type="button" role="radio" class="gb-t" data-k="' + k + '" aria-label="' + KINDS[k][0] + '"><svg viewBox="-16 -16 32 32" aria-hidden="true">' + KINDS[k][1] + '</svg></button>').join('') + '</div>' +
      '<div class="gb-act"><button type="button" class="sbtn" data-g="undo">↩ Undo</button><button type="button" class="sbtn" data-g="clear">🗑 Clear</button><button type="button" class="sbtn" data-g="base">🍪 <span id="gbBase"></span></button><button type="button" class="sbtn" data-g="snow">❄️ Snow: <span id="gbSn"></span></button><button type="button" class="btn btn-primary" data-g="save">💾 Save picture</button></div><p class="gb-sm" id="gbCount"></p></div>';
    document.body.appendChild(ov); document.body.classList.add('gb-open'); redraw(); ov.querySelector('.gb-close').focus();
    ov.addEventListener('click', onClick); ov.addEventListener('pointerdown', onDown); ov.addEventListener('keydown', onKey);
  }
  function close() { if (!ov) return; ov.remove(); ov = null; document.body.classList.remove('gb-open'); document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { /* ignore */ } }
  function redraw() {
    if (!ov) return; ov.querySelector('#gbSvg').innerHTML = houseSVG(true);
    ov.querySelectorAll('.gb-t').forEach(b => { b.setAttribute('aria-checked', b.dataset.k === tool); b.classList.toggle('on', b.dataset.k === tool); });
    ov.querySelector('#gbBase').textContent = BASES[S.base][0]; ov.querySelector('#gbSn').textContent = S.snow ? 'on' : 'off';
    ov.querySelector('#gbCount').textContent = S.items.length ? S.items.length + ' decoration' + (S.items.length > 1 ? 's' : '') + ' on your house. Saved on this device.' : 'Your house is bare. Add some candy!';
  }
  const pt = (svg, e) => { const r = svg.getBoundingClientRect(); return { x: Math.max(8, Math.min(W - 8, (e.clientX - r.left) / r.width * W)), y: Math.max(8, Math.min(H - 8, (e.clientY - r.top) / r.height * H)) }; };
  function place(x, y) { if (S.items.length >= MAX) { say('That is a full house of ' + MAX + ' decorations!', 'info'); return; } S.items.push({ k: tool, x, y, r: Math.round(Math.random() * 24 - 12) }); save(); redraw(); const g = ov.querySelector('.gb-it:last-child'); if (g && !calm()) { g.classList.add('pop'); } }
  function onDown(e) {
    const svg = ov && ov.querySelector('#gbSvg'); if (!svg || !svg.contains(e.target)) return;
    const g = e.target.closest('.gb-it'); const p = pt(svg, e);
    if (g) { const i = +g.dataset.i; drag = { i, ox: S.items[i].x - p.x, oy: S.items[i].y - p.y, moved: false, sx: e.clientX, sy: e.clientY, el: g }; document.addEventListener('pointermove', onMove); document.addEventListener('pointerup', onUp); e.preventDefault(); }
    else { place(p.x, p.y); e.preventDefault(); }
  }
  function onMove(e) {
    if (!drag || !ov) return; const svg = ov.querySelector('#gbSvg'), p = pt(svg, e), it = S.items[drag.i]; if (!it) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return; drag.moved = true;
    it.x = Math.max(8, Math.min(W - 8, p.x + drag.ox)); it.y = Math.max(8, Math.min(H - 8, p.y + drag.oy)); drag.el.setAttribute('transform', 'translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ') rotate(' + (it.r || 0) + ')');
  }
  function onUp() {
    document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp); if (!drag) return; const d = drag; drag = null;
    if (d.moved) { save(); redraw(); }
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'gbSvg') { e.preventDefault(); place(60 + Math.random() * 240, 80 + Math.random() * 170); }
  }
  function onClick(e) {
    if (e.target === ov) { close(); return; }
    if (e.target.closest('.gb-close')) { close(); return; }
    const t = e.target.closest('.gb-t'); if (t) { tool = t.dataset.k; redraw(); return; }
    const a = e.target.closest('[data-g]'); if (!a) return; const k = a.dataset.g;
    if (k === 'undo') { if (S.items.pop()) { save(); redraw(); } }
    else if (k === 'clear') { if (S.items.length && confirm('Remove all ' + S.items.length + ' decorations?')) { S.items = []; save(); redraw(); } }
    else if (k === 'base') { const ks = Object.keys(BASES); S.base = ks[(ks.indexOf(S.base) + 1) % ks.length]; save(); redraw(); }
    else if (k === 'snow') { S.snow = !S.snow; save(); redraw(); }
    else if (k === 'save') savePng();
  }
  function savePng() {
    const svgTxt = '<svg xmlns="' + NS + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 3 + '" height="' + H * 3 + '">' + houseSVG(false) + '<text x="' + (W - 10) + '" y="' + (H - 8) + '" text-anchor="end" font-family="sans-serif" font-size="9" fill="#5a6f94">Made in Project Rex</text></svg>';
    const img = new Image(), url = URL.createObjectURL(new Blob([svgTxt], { type: 'image/svg+xml;charset=utf-8' }));
    img.onload = () => { const c = document.createElement('canvas'); c.width = W * 3; c.height = H * 3; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(b => { if (!b) { say('Could not save the picture.', 'error'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'rex-gingerbread-house.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('🏠 Picture saved. Share it in Discord!'); }, 'image/png'); };
    img.onerror = () => { URL.revokeObjectURL(url); say('Could not save the picture.', 'error'); };
    img.src = url;
  }
  try { if (typeof COMMANDS !== 'undefined' && !COMMANDS.some(c => c.name === 'Build a Gingerbread House')) COMMANDS.push({ name: 'Build a Gingerbread House', run: open }); } catch (e) { /* ignore */ }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gingerbread]'); if (b) { e.preventDefault(); open(); } });
  window.RexGingerbread = { open, close, state: () => S };
})();
