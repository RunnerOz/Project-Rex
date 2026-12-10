/* Update announcements (V14.13.0): optionally post "what is new" to YOUR Discord webhook when an update is available
   or after it was installed. Off by default. Only works while Rex is open (a static page has no server). */
(function () {
  'use strict';
  const KEY = 'rex1412_announce';
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  const cfg = Object.assign({ on: false, whId: '', avail: true, inst: true, lastA: '', lastI: '' }, jget(KEY, {}));
  const save = () => jset(KEY, cfg);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = (m, t) => { try { toast(m, t || 'info'); } catch (e) { /* ignore */ } };
  const whs = () => { try { return ws().webhooks || []; } catch (e) { return []; } };
  const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
  let busy = false;

  function release(ver) {
    let r = null; try { r = window.RexUpd && RexUpd.release(ver); } catch (e) { /* ignore */ }
    if (!r) { try { r = RexLogParts.CHANGELOG.find(x => x.version === ver) || null; } catch (e) { /* ignore */ } }
    return r;
  }
  const clip = (t, n) => { t = String(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  function embed(kind, ver) {
    const r = release(ver) || { items: [], summary: '' };
    const G = [['feature', '✨ New'], ['improve', '⚡ Better'], ['fix', '🔧 Fixed'], ['removed', '🧹 Removed']];
    const fields = G.map(g => { const its = (r.items || []).filter(i => i && i.type === g[0] && i.text && !/^Updates still only install/i.test(i.text)); if (!its.length) return null; let v = its.map(i => '• ' + clip(i.text, 180)).join('\n'); return { name: g[1], value: clip(v, 1000) }; }).filter(Boolean).slice(0, 4);
    const T = { avail: '🆕 Update available: Rex v' + ver, inst: '✅ Rex was updated to v' + ver, now: '📰 What\'s new in Rex v' + ver };
    const C = { avail: 0x7c5cff, inst: 0x22c55e, now: 0xe0409a };
    return { title: T[kind], description: clip(r.summary || 'Here is what changed.', 600), color: C[kind], fields, footer: { text: 'Project Rex Center' + (r.date ? ' · ' + r.date : '') }, timestamp: new Date().toISOString() };
  }
  async function post(kind, ver, quiet) {
    const wh = whs().find(w => w.id === cfg.whId);
    if (!wh) { if (!quiet) say('Pick a webhook for update posts first', 'error'); return false; }
    const bad = window.RexWH ? RexWH.urlProblem(wh.url) : ''; if (bad) { if (!quiet) say(bad, 'error'); return false; }
    try {
      const res = await fetch(wh.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'Rex Updates', embeds: [embed(kind, ver)] }) });
      if (!res.ok) { let t = ''; try { t = await res.text(); } catch (e) { /* ignore */ } say(window.RexWH ? RexWH.explain(res.status, t, wh) : 'Discord replied ' + res.status, 'error'); return false; }
      try { addTL('sent', 'Posted what\'s new (v' + ver + ') to ' + wh.name); } catch (e) { /* ignore */ }
      say('Posted what\'s new to ' + wh.name + ' ✓', 'success'); return true;
    } catch (e) { say(window.RexWH ? RexWH.errText(e) : 'Network error', 'error'); return false; }
  }
  async function auto() {
    if (busy || !cfg.on || !cfg.whId) return; const U = window.RexUpd; if (!U) return; busy = true;
    try {
      const st = U.state();
      if (cfg.inst && cfg.lastI && cmp(st.running, cfg.lastI) > 0) { cfg.lastI = st.running; save(); await post('inst', st.running, true); }
      else if (!cfg.lastI) { cfg.lastI = st.running; save(); }
      if (cfg.avail && st.available && st.latest && cfg.lastA !== st.latest) { cfg.lastA = st.latest; save(); await post('avail', st.latest, true); }
    } finally { busy = false; }
  }
  function html() {
    const list = whs(), sw = (k, t, d) => '<label class="tb-sw"><span><b>' + t + '</b><small>' + d + '</small></span><input type="checkbox" data-ann="' + k + '"' + (cfg[k] ? ' checked' : '') + '><i></i></label>';
    return '<div class="tb-card" id="annCard" style="margin:12px 0"><h3>📣 Tell my Discord</h3><p>Post "what is new" to a webhook you choose when an update shows up or after you install it. Off until you turn it on, and it only posts while Rex is open.</p>' +
      (list.length ? '<select class="tb-sel" data-ann="wh"><option value="">Choose a webhook…</option>' + list.map(w => '<option value="' + esc(w.id) + '"' + (w.id === cfg.whId ? ' selected' : '') + '>' + esc(w.name) + '</option>').join('') + '</select>' : '<p>Add a webhook first (Webhooks page).</p>') +
      sw('on', 'Post update news', 'Master switch') + sw('avail', 'When an update is available', 'One post per version') + sw('inst', 'After I install an update', 'One post per version') +
      '<div class="tb-row"><button class="tb-btn" data-ann="now">Post what\'s new now</button></div></div>';
  }
  function redraw() { const c = document.getElementById('annCard'); if (c) { const t = document.createElement('div'); t.innerHTML = html(); c.replaceWith(t.firstChild); } }
  document.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.ann || !t.closest('#annCard')) return; const k = t.dataset.ann;
    if (k === 'wh') cfg.whId = t.value; else cfg[k] = t.checked;
    if (k === 'on' && t.checked) { if (!cfg.whId) { cfg.on = false; say('Choose a webhook first', 'error'); } else { try { cfg.lastI = RexUpd.state().running; } catch (er) { /* ignore */ } say('On. Posts go to your chosen webhook.', 'success'); } }
    save(); redraw(); if (cfg.on) setTimeout(auto, 300);
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('button[data-ann="now"]'); if (!b) return;
    const st = window.RexUpd ? RexUpd.state() : null; const avail = st && st.available && st.latest;
    b.disabled = true; try { await post(avail ? 'avail' : 'now', avail ? st.latest : (st ? st.running : '')); } finally { b.disabled = false; }
  });
  setInterval(auto, 20000); setTimeout(auto, 4000);
  window.RexAnnounce = { html, post, auto, embed, cfg: () => Object.assign({}, cfg) };
})();
