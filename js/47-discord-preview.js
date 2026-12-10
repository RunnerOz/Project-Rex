/* Project Rex Center V13.6.0 · Discord-style live preview: dark and light themes, phone width, APP tag, real embed look, variables filled in.
   Display only. It never changes what is sent. Free and local. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const K = 'rex2101_preview';
  const rd = () => { try { const v = JSON.parse(localStorage.getItem(K) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
  const wr = v => { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  const cfg = Object.assign({ theme: 'dark', phone: false, vars: true }, rd());
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const nowText = () => { const d = new Date(); let h = d.getHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return 'Today at ' + h + ':' + p2(d.getMinutes()) + ' ' + ap; };
  const fill = t => (cfg.vars && window.RexVars && typeof t === 'string') ? RexVars.apply(t) : t;

  // Discord-style text: bold, italic, underline, strike, `code`, ```blocks```, > quotes, # headings, links
  function rich(text) {
    if (/^```ansi\n/.test(String(text).trim())) return renderMsgPreview(text);
    const keep = []; const hold = h => '\u0001' + (keep.push(h) - 1) + '\u0001';
    let t = esc(text);
    t = t.replace(/```(?:[a-z]+\n)?([\s\S]*?)```/g, (m, c) => hold('<pre class="dpv-pre">' + c.replace(/^\n|\n$/g, '') + '</pre>'));
    t = t.replace(/`([^`\n]+)`/g, (m, c) => hold('<code>' + c + '</code>'));
    t = t.split('\n').map(l => {
      let m;
      if ((m = /^(#{1,3}) (.+)$/.exec(l))) return '<div class="dpv-h dpv-h' + m[1].length + '">' + m[2] + '</div>';
      if ((m = /^&gt; ?(.*)$/.exec(l))) return '<div class="dpv-q">' + m[1] + '</div>';
      if ((m = /^-# (.+)$/.exec(l))) return '<div class="dpv-sub">' + m[1] + '</div>';
      return l + '<br>';
    }).join('').replace(/<br>$/, '');
    t = t.replace(/(https?:\/\/[^\s<]+)/g, '<a class="dpv-a">$1</a>');
    t = mdToHtml(t);
    /* V14.14.0: Discord extras: timestamps, mentions, channels, custom emoji, spoilers */
    t = t.replace(/&lt;t:(-?\d{1,12})(?::([tTdDfFR]))?&gt;/g, (m, n, f) => '<span class="dpv-ts" title="Discord time">' + tsText(+n, f || 'f') + '</span>');
    t = t.replace(/&lt;@&amp;(\d+)&gt;/g, '<span class="dpv-men">@role</span>').replace(/&lt;@!?(\d+)&gt;/g, '<span class="dpv-men">@user</span>').replace(/&lt;#(\d+)&gt;/g, '<span class="dpv-men">#channel</span>');
    t = t.replace(/@(everyone|here)\b/g, '<span class="dpv-men">@$1</span>');
    t = t.replace(/&lt;a?:([A-Za-z0-9_]{2,32}):(\d+)&gt;/g, '<span class="dpv-cem">:$1:</span>');
    t = t.replace(/\|\|([\s\S]+?)\|\|/g, '<span class="dpv-sp" tabindex="0" role="button" aria-label="Spoiler, tap to reveal">$1</span>');
    return t.replace(/\u0001(\d+)\u0001/g, (m, i) => keep[+i]);
  }

  function tsText(sec, f) {
    const d = new Date(sec * 1000); if (isNaN(d)) return 'invalid time';
    if (f === 'R') { const df = sec - Date.now() / 1000, a = Math.abs(df), u = a < 60 ? [1, 'second'] : a < 3600 ? [60, 'minute'] : a < 86400 ? [3600, 'hour'] : a < 2592000 ? [86400, 'day'] : [2592000, 'month'], n = Math.round(a / u[0]); return df > 0 ? 'in ' + n + ' ' + u[1] + (n === 1 ? '' : 's') : n + ' ' + u[1] + (n === 1 ? '' : 's') + ' ago'; }
    const o = { t: () => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), T: () => d.toLocaleTimeString(), d: () => d.toLocaleDateString(), D: () => d.toLocaleDateString(undefined, { dateStyle: 'long' }), f: () => d.toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' }), F: () => d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' }) };
    return (o[f] || o.f)();
  }
  function frame() { return document.querySelector('.preview-wrap .discord'); }
  function toolbar() {
    const wrap = document.querySelector('.preview-wrap'); if (!wrap || $('dpvBar')) return;
    const bar = document.createElement('div'); bar.id = 'dpvBar'; bar.className = 'dpv-bar';
    bar.innerHTML = '<div class="dpv-seg" role="group" aria-label="Theme"><button type="button" data-t="dark">🌙 Dark</button><button type="button" data-t="light">☀️ Light</button></div>' +
      '<div class="dpv-seg" role="group" aria-label="Screen"><button type="button" data-p="0">🖥️ Desktop</button><button type="button" data-p="1">📱 Phone</button></div>' +
      '<label class="dpv-chk"><input type="checkbox" id="dpvVars"> Fill in {variables}</label>';
    const title = wrap.querySelector('.card-title'); title.insertAdjacentElement('afterend', bar);
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) cfg.theme = b.dataset.t; if (b.dataset.p != null) cfg.phone = b.dataset.p === '1'; wr(cfg); apply(); });
    $('dpvVars').addEventListener('change', e => { cfg.vars = e.target.checked; wr(cfg); try { updatePreview(); } catch (x) { /* ignore */ } });
    $('dpvVars').checked = cfg.vars;
  }
  function apply() {
    const f = frame(); if (!f) return;
    f.classList.add('dpv'); f.classList.toggle('dpv-light', cfg.theme === 'light'); f.classList.toggle('dpv-dark', cfg.theme !== 'light'); f.classList.toggle('dpv-phone', !!cfg.phone);
    document.querySelectorAll('#dpvBar [data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === cfg.theme)));
    document.querySelectorAll('#dpvBar [data-p]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.p === '1') === !!cfg.phone)));
  }
  function enhance() {
    const f = frame(); if (!f) return; toolbar(); apply();
    let d; try { d = collectBuilder(); } catch (e) { return; }
    const name = $('pName'); if (name && !f.querySelector('.dpv-app')) { const t = document.createElement('span'); t.className = 'dpv-app'; t.textContent = 'APP'; name.insertAdjacentElement('afterend', t); }
    const av = $('pAv'); if (av && !av.dataset.dpv) { av.dataset.dpv = 1; av.addEventListener('error', () => { av.style.visibility = 'hidden'; }); av.addEventListener('load', () => { av.style.visibility = ''; }); }
    const mt = f.querySelector('.mt'); if (mt) mt.textContent = nowText();
    const msg = $('pMsg'); if (msg) { try { const ct = String(d.content || '').trim(); msg.classList.toggle('dpv-jumbo', !!ct && ct.length <= 40 && /^(?:\p{Extended_Pictographic}\uFE0F?\u200D?|\s)+$/u.test(ct)); } catch (e) { /* ignore */ } const has = !!d.content; msg.innerHTML = has ? rich(fill(d.content)) : (d.embedOn ? '' : '<span class="dpv-ph">Your message will look like this…</span>'); msg.style.display = (has || !d.embedOn) ? '' : 'none'; }
    if (d.embedOn) {
      const e = d.embed, emb = $('pEmbed');
      if (!emb.querySelector('.dpv-auth')) { const a = document.createElement('div'); a.className = 'dpv-auth'; emb.insertBefore(a, emb.firstChild); }
      emb.querySelector('.dpv-auth').textContent = fill(e.author || ''); emb.querySelector('.dpv-auth').style.display = e.author ? '' : 'none';
      const t = $('pETitle'); t.textContent = fill(e.title) || (e.description || e.fields.length ? '' : 'Embed title'); t.classList.toggle('dpv-link', !!e.url); t.style.display = t.textContent ? '' : 'none';
      $('pEDesc').innerHTML = e.description ? rich(fill(e.description)) : '';
      $('pEUrl').style.display = 'none';
      const ff = $('pFields'), items = e.fields || [];
      Array.from(ff.children).forEach((c, i) => { const it = items[i]; c.classList.toggle('inl', !!(it && it.inline)); const s = c.querySelector('strong'), sp = c.querySelector('span'); if (it && s && sp) { s.textContent = fill(it.name); sp.textContent = fill(it.value); } });
      const foot = $('pEFoot'); const bits = [fill(e.footer || '')].filter(Boolean); if (e.timestamp) bits.push(nowText()); foot.textContent = bits.join(' • '); foot.style.display = bits.length ? '' : 'none';
    }
    const pb = $('pBtns'); if (pb) pb.classList.add('dpv-btns');
    const over = (d.content || '').length > 2000; const cc = $('charCount'); if (cc) cc.classList.toggle('dpv-over', over);
  }
  if (typeof window.updatePreview === 'function') { const orig = window.updatePreview; window.updatePreview = function () { const r = orig.apply(this, arguments); try { enhance(); } catch (e) { console.warn('preview', e); } return r; }; }
  document.addEventListener('click', e => { const sp = e.target.closest && e.target.closest('.dpv-sp'); if (sp) sp.classList.toggle('on'); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('dpv-sp')) { e.preventDefault(); e.target.classList.toggle('on'); } });
  /* resizable split (computer screens): drag the bar between the editor and the preview */
  const KS = 'rex1414_split';
  function splitInit() {
    const b = document.querySelector('#view-builder .builder'); if (!b || $('dpvSplit')) return;
    const h = document.createElement('div'); h.id = 'dpvSplit'; h.className = 'dpv-split'; h.title = 'Drag to resize. Double-click to reset.'; h.setAttribute('role', 'separator'); h.setAttribute('aria-orientation', 'vertical'); b.insertBefore(h, b.children[1] || null);
    let v = null; try { v = JSON.parse(localStorage.getItem(KS)); } catch (e) { /* ignore */ }
    const set = f => { f = Math.max(0.3, Math.min(0.7, f)); b.style.setProperty('--bld-l', f + 'fr'); b.style.setProperty('--bld-r', (1 - f) + 'fr'); b.classList.add('dpv-sized'); return f; };
    if (typeof v === 'number') set(v);
    h.addEventListener('pointerdown', e => { e.preventDefault(); h.setPointerCapture(e.pointerId); const r = b.getBoundingClientRect(); const mv = ev => { const f = set((ev.clientX - r.left) / r.width); try { localStorage.setItem(KS, JSON.stringify(f)); } catch (x) { /* ignore */ } }; const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); }; h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); });
    h.addEventListener('dblclick', () => { b.classList.remove('dpv-sized'); b.style.removeProperty('--bld-l'); b.style.removeProperty('--bld-r'); try { localStorage.removeItem(KS); } catch (x) { /* ignore */ } });
  }
  const go = () => { try { toolbar(); apply(); splitInit(); } catch (e) { /* ignore */ } };
  /* repaint the preview only when the builder is actually opened, so nothing loads (like the default avatar) before that */
  const prevShow = window.showView;
  if (typeof prevShow === 'function') window.showView = function (n) { const r = prevShow.apply(this, arguments); if (n === 'builder') { try { toolbar(); apply(); splitInit(); window.updatePreview(); } catch (e) { /* ignore */ } } return r; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(go, 500)); else setTimeout(go, 500);
  window.RexPreview = { cfg: () => Object.assign({}, cfg), set: o => { Object.assign(cfg, o); wr(cfg); apply(); try { updatePreview(); } catch (e) { /* ignore */ } } };
})();
