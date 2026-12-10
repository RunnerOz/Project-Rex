/* Project Rex Center V14.1.0 · Update Center extras (free, local).
   Added under the status banner in Settings → App & Updates:
   1. "Ready to update?" safety check: backup, saved-data check, free space and connection, with a one-tap backup. Rex also saves a restore point by itself right before any install.
   2. A live countdown to the next release when one has been announced (the same announcement Home shows).
   3. "Search every update": type a word and see which releases mentioned it.
   It only reads what Rex already keeps and never installs or downloads anything. */
(function () {
  'use strict';
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kb = n => n >= 1073741824 ? (n / 1073741824).toFixed(1) + ' GB' : n >= 1048576 ? Math.round(n / 1048576) + ' MB' : Math.round(n / 1024) + ' KB';
  let busy = false, free = null, q = '', tick = null;
  const OPEN = { ready: null, search: false, hist: true, v: {} };
  const ago = t => { if (!t) return 'never'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  const card = () => document.getElementById('rexUpdateCard');
  const st = () => { try { return RexUpd.state(); } catch (e) { return {}; } };

  function checks() {
    const out = [], bk = (() => { try { return RexV110.backupStatus(); } catch (e) { return null; } })();
    if (bk) {
      const ok = bk.state === 'ok';
      out.push({ ok, t: ok ? 'Backup is fresh' : bk.state === 'overdue' ? 'Backup is getting old' : bk.state === 'failed' ? 'Last backup failed' : 'No backup yet', d: bk.lastOk ? 'Last good backup: ' + new Date(bk.lastOk).toLocaleString() : 'Back up before you update.', fix: ok ? '' : 'backup' });
    }
    let bad = 0;
    try { const s = RexHealth.scan(); bad = (s.issues || []).filter(i => i.sev === 'bad' || i.sev === 'warn').length; } catch (e) { /* ignore */ }
    out.push({ ok: !bad, t: bad ? bad + ' saved item' + (bad > 1 ? 's' : '') + ' need a look' : 'Saved data is readable', d: bad ? 'Open Data Health and press Repair first.' : 'Every saved item passed the scan.', fix: bad ? 'health' : '' });
    if (free != null) out.push({ ok: free > 30 * 1048576, t: free > 30 * 1048576 ? 'Enough free space' : 'Free space is low', d: kb(free) + ' available in this browser.', fix: '' });
    out.push({ ok: navigator.onLine !== false, t: navigator.onLine !== false ? 'Connected' : 'You are offline', d: navigator.onLine !== false ? 'Rex can reach the website.' : 'Connect to the internet to download an update.', fix: '' });
    return out;
  }
  const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return (d ? d + 'd ' : '') + h + 'h ' + String(m).padStart(2, '0') + 'm ' + String(s % 60).padStart(2, '0') + 's'; };

  function readyHTML() {
    const c = checks(), good = c.every(x => x.ok), s = st(), avail = !!s.available;
    const okN = c.filter(x => x.ok).length, isOpen = OPEN.ready == null ? !good : OPEN.ready;
    return '<details class="up-card up-fold" data-k="ready"' + (isOpen ? ' open' : '') + '><summary><span aria-hidden="true">' + (good ? '🛡️' : '⚠️') + '</span><div><b>' + (good ? (avail ? 'Ready to update' : 'Everything looks healthy') : 'Take a minute before updating') + '</b><small>' + okN + ' of ' + c.length + ' checks passed · Rex saves a restore point before any install</small></div><i class="up-chev" aria-hidden="true">▾</i></summary>' +
      '<div class="up-list">' + c.map(x => '<div class="up-r ' + (x.ok ? 'ok' : 'no') + '"><span aria-hidden="true">' + (x.ok ? '✅' : '⚠️') + '</span><div><b>' + E(x.t) + '</b><small>' + E(x.d) + '</small></div>' + (x.fix ? '<button type="button" class="sbtn" data-up="' + x.fix + '">' + (x.fix === 'backup' ? (busy ? 'Saving…' : 'Back up now') : 'Open') + '</button>' : '') + '</div>').join('') + '</div></details>';
  }
  function nextHTML() {
    let n = null; try { n = window.RexNextUpdate && RexNextUpdate.current(); } catch (e) { /* ignore */ }
    const d = n && (n.data || n); if (!d || !d.at || !d.version) return '';
    const left = d.at - Date.now();
    return '<div class="up-card up-next"><div class="up-h"><span aria-hidden="true">⏳</span><div><b>' + (left > 0 ? 'Next update: v' + E(d.version) : 'v' + E(d.version) + ' should be out now') + '</b><small>' + E(d.title || d.teaser || '') + '</small></div></div>' +
      (left > 0 ? '<div class="up-cd" data-at="' + d.at + '" aria-live="off">' + clock(left) + '</div><small class="up-when">Arrives ' + E(new Date(d.at).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) + '. Rex never installs by itself.</small>' : '<small class="up-when">Press Check for Updates, then Update Now.</small>') + '</div>';
  }
  function searchHTML() {
    const P = window.RexLogParts; if (!P) return '';
    let res = '';
    if (q.length >= 2) {
      const t = q.toLowerCase(), hits = [];
      P.CHANGELOG.forEach(r => (r.items || []).forEach(i => { if (i && i.text && (i.text.toLowerCase().includes(t) || (r.summary || '').toLowerCase().includes(t) && false)) hits.push([r, i]); }));
      const ICO = { feature: '✨', improve: '⚡', fix: '🔧', removed: '🧹' };
      res = hits.length ? '<ol class="up-hits">' + hits.slice(0, 12).map(([r, i]) => '<li><span aria-hidden="true">' + (ICO[i.type] || '✨') + '</span><div><small>v' + E(r.version) + (r.date ? ' · ' + E(r.date) : '') + '</small><p>' + E(i.text.length > 200 ? i.text.slice(0, 199) + '…' : i.text) + '</p></div></li>').join('') + '</ol>' + (hits.length > 12 ? '<small class="up-more">Showing 12 of ' + hits.length + '. Try a more specific word.</small>' : '') : '<p class="up-none">Nothing mentions “' + E(q) + '”. Try another word.</p>';
    }
    return '<details class="up-card up-fold" data-k="search"' + (OPEN.search || q ? ' open' : '') + '><summary><span aria-hidden="true">🔎</span><div><b>Search every update</b><small>Find when something was added or fixed.</small></div><i class="up-chev" aria-hidden="true">▾</i></summary><input type="search" id="upQ" class="up-q" placeholder="Try “backup”, “season” or “phone”" value="' + E(q) + '" autocomplete="off" aria-label="Search all updates">' + res + '</details>';
  }
  function histHTML() {
    const P = window.RexLogParts; if (!P || !P.CHANGELOG) return '';
    const L = P.CHANGELOG, cur = Math.max(0, L.findIndex(r => r.version === (window.APP_VERSION || ''))), ICO = { feature: '✨', improve: '⚡', fix: '🔧', removed: '🧹' };
    const rows = L.slice(0, 8).map((r, i) => {
      const tag = i === cur ? '<em class="up-tag here">You are here</em>' : i < cur ? '<em class="up-tag new">Newer</em>' : '';
      const items = (r.items || []).filter(x => x && x.text).slice(0, 6);
      return '<li class="up-tl' + (i === cur ? ' cur' : '') + '"><details data-k="v' + E(r.version) + '"' + (OPEN.v[r.version] ? ' open' : '') + '><summary><b>v' + E(r.version) + '</b>' + tag + '<small>' + E(r.date || '') + '</small><p>' + E(r.summary || (items[0] ? items[0].text.slice(0, 80) : '')) + '</p></summary><ul>' + items.map(x => '<li><span aria-hidden="true">' + (ICO[x.type] || '✨') + '</span>' + E(x.text.length > 220 ? x.text.slice(0, 219) + '…' : x.text) + '</li>').join('') + '</ul></details></li>';
    }).join('');
    return '<details class="up-card up-fold" data-k="hist"' + (OPEN.hist ? ' open' : '') + '><summary><span aria-hidden="true">🕘</span><div><b>Release history</b><small>Tap a version to see what changed.</small></div><i class="up-chev" aria-hidden="true">▾</i></summary><ol class="up-line">' + rows + '</ol></details>';
  }
  const SK = 'rex1403_updstyle';
  const style = () => { try { const v = localStorage.getItem(SK); return v === 'classic' || v === 'apple' ? v : 'rex'; } catch (e) { return 'rex'; } };
  const setStyle = v => { try { localStorage.setItem(SK, v); } catch (e) { /* ignore */ } draw(); };
  function appleHTML() {
    const host = card(), s = st(), k = s.status, av = !!s.available, ver = window.APP_VERSION || s.running || '';
    const chk = id => { const e = host && host.querySelector('#' + id); return !!(e && e.checked); };
    let nm = ''; try { nm = window.RexOS && RexOS.shownNum ? 'RexOS ' + RexOS.shownNum() : ''; } catch (e) { /* ignore */ }
    const msg = av ? 'Project Rex v' + E(s.latest) + ' is available.' : k === 'checking' ? 'Checking for update…' : k === 'failed' ? 'Unable to check for update. Try again.' : k === 'ok' ? 'Project Rex is up to date.' : 'Tap Check for Update to look for a new version.';
    const sw = (id, on, t, d) => '<label class="apl-row apl-sw"><span><b>' + t + '</b><small>' + d + '</small></span><input type="checkbox" role="switch" data-apl="' + id + '"' + (on ? ' checked' : '') + '><i aria-hidden="true"></i></label>';
    let rel = null; try { rel = window.RexLogParts.CHANGELOG.find(r => r.version === (av ? s.latest : ver)); } catch (e) { /* ignore */ }
    const notes = rel && rel.items ? rel.items.filter(i => i && i.text).slice(0, 4).map(i => '<li>' + E(i.text.length > 150 ? i.text.slice(0, 149).replace(/\s+\S*$/, '') + '…' : i.text) + '</li>').join('') : '';
    return '<div class="apl"><h2 class="apl-t">Software Update</h2>' +
      '<div class="apl-group"><div class="apl-big"><img src="icons/rex-mascot.svg" alt="" onerror="this.onerror=null;this.src=\'icons/icon-192.png\'"><div><b>Project Rex Center</b><small>Version ' + E(ver) + (nm ? ' · ' + E(nm) : '') + '</small></div></div>' +
      '<div class="apl-row apl-msg"><span>' + (k === 'checking' ? '<i class="apl-spin" aria-hidden="true"></i>' : '') + msg + '</span></div>' +
      (av ? '<button type="button" class="apl-row apl-btn blue" data-apl="install"' + (s.busy ? ' disabled' : '') + '>Download and Install</button>' : '') +
      '<button type="button" class="apl-row apl-btn" data-apl="check"' + (k === 'checking' ? ' disabled' : '') + '>' + (k === 'checking' ? 'Checking…' : 'Check for Update') + '<small>' + E(ago(s.okAt)) + '</small></button></div>' +
      '<div class="apl-group">' + sw('auto', chk('s_auto'), 'Automatic Updates', 'Check in the background. Rex only checks and never installs by itself.') + sw('rp', chk('s_rp'), 'Restore Point', 'Save a copy of your data right before an install.') + '</div>' +
      '<p class="apl-foot">Automatic Updates only look for new versions. You always choose when to install, and you can go back.</p>' +
      (notes ? '<h3 class="apl-h">' + (av ? 'What’s New in v' + E(s.latest) : 'Latest Changes · v' + E(ver)) + '</h3><div class="apl-group"><ul class="apl-notes">' + notes + '</ul></div>' : '') + '</div>';
  }
  function rexHTML() {
    const host = card(), s = st(), k = s.status, av = !!s.available, ver = window.APP_VERSION || s.running || '';
    const chk = id => { const e = host && host.querySelector('#' + id); return !!(e && e.checked); };
    let nm = ''; try { nm = window.RexOS && RexOS.shownNum ? 'RexOS ' + RexOS.shownNum() : ''; } catch (e) { /* ignore */ }
    const tone = av ? 'warn' : k === 'checking' ? 'wait' : k === 'failed' ? 'bad' : k === 'ok' ? 'good' : 'idle';
    const head = av ? 'Update available' : k === 'checking' ? 'Checking…' : k === 'failed' ? 'Could not check' : k === 'ok' ? 'You are up to date' : 'Ready to check';
    const sub = av ? 'Version ' + E(s.latest) + ' is ready to install.' : k === 'failed' ? 'Check your internet and try again.' : k === 'ok' ? 'Project Rex Center is the newest version.' : k === 'checking' ? 'Looking for a new version.' : 'Press the button to look for a new version.';
    let rel = null; try { rel = window.RexLogParts.CHANGELOG.find(r => r.version === (av ? s.latest : ver)); } catch (e) { /* ignore */ }
    const notes = rel && rel.items ? rel.items.filter(i => i && i.text).slice(0, 3).map(i => '<li>' + E(i.text.length > 120 ? i.text.slice(0, 119).replace(/\s+\S*$/, '') + '…' : i.text) + '</li>').join('') : '';
    const sw = (id, on, t, d) => '<label class="rxu-sw"><span><b>' + t + '</b><small>' + d + '</small></span><input type="checkbox" role="switch" data-apl="' + id + '"' + (on ? ' checked' : '') + '><i aria-hidden="true"></i></label>';
    return '<div class="rxu"><div class="rxu-hero ' + tone + '"><div class="rxu-top"><img src="icons/rex-mascot.svg" alt="" onerror="this.onerror=null;this.src=\'icons/icon-192.png\'"><div><b>Project Rex Center</b><span class="rxu-chip">v' + E(ver) + (nm ? ' · ' + E(nm) : '') + '</span></div></div>' +
      '<div class="rxu-state"><i class="rxu-dot" aria-hidden="true"></i><div><h3>' + head + '</h3><p>' + sub + '</p></div></div>' +
      (k === 'checking' ? '<div class="rxu-prog" aria-hidden="true"></div>' : '') +
      '<div class="rxu-act">' + (av ? '<button type="button" class="rxu-btn" data-apl="install"' + (s.busy ? ' disabled' : '') + '>⬇ Install v' + E(s.latest) + '</button><button type="button" class="rxu-ghost" data-apl="check"' + (k === 'checking' ? ' disabled' : '') + '>Check again</button>' : '<button type="button" class="rxu-btn" data-apl="check"' + (k === 'checking' ? ' disabled' : '') + '>' + (k === 'checking' ? '⏳ Checking…' : '🔄 Check for updates') + '</button>') + '<small>Last checked: ' + E(ago(s.okAt)) + '</small></div>' +
      (notes ? '<div class="rxu-notes"><b>' + (av ? 'What is new' : 'Latest changes') + '</b><ul>' + notes + '</ul></div>' : '') + '</div>' +
      '<div class="rxu-sws">' + sw('auto', chk('s_auto'), 'Automatic checks', 'Look for updates in the background. Never installs by itself.') + sw('rp', chk('s_rp'), 'Restore point', 'Save a copy of your data before installing.') + '</div></div>';
  }
  function styleSwitch() {
    const v = style();
    return '<div class="rxu-style" role="radiogroup" aria-label="Update page layout"><small>Layout</small>' + [['rex', 'Rex'], ['apple', 'Apple'], ['classic', 'Classic']].map(x => '<button type="button" role="radio" aria-checked="' + (v === x[0]) + '" class="' + (v === x[0] ? 'on' : '') + '" data-apl="style" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  }
  function barHTML() {
    const s = st(), chk = s.status === 'checking';
    return '<div class="upx-bar' + (chk ? ' busy' : '') + '"><button type="button" class="btn btn-primary" data-upx="check"' + (chk ? ' disabled' : '') + '>' + (chk ? '⏳ Checking…' : '🔄 Check for updates') + '</button><small>Last checked: ' + E(ago(s.okAt)) + '</small>' + (chk ? '<span class="upx-prog" aria-hidden="true"></span>' : '') + '</div>';
  }

  let drawing = false;
  function draw() {
    const host = card(); if (!host || drawing) return; drawing = true;
    try {
      let box = document.getElementById('upPlus');
      const focused = document.activeElement && document.activeElement.id === 'upQ', pos = focused ? document.activeElement.selectionStart : 0;
      if (!box || !box.isConnected) { box = document.createElement('div'); box.id = 'upPlus'; const hero = host.querySelector('.ucs-hero'); if (hero) hero.insertAdjacentElement('afterend', box); else host.appendChild(box); }
      const sv = style(); host.classList.toggle('ucs-apple', sv === 'apple'); host.classList.toggle('ucs-rex', sv === 'rex');
      box.innerHTML = (sv === 'apple' ? appleHTML() : sv === 'rex' ? rexHTML() : '') + nextHTML() + readyHTML() + histHTML() + searchHTML() + (window.RexAnnounce ? RexAnnounce.html() : '') + styleSwitch();
      const tx = style() === 'classic' && host.querySelector('.ucs-hero .ucs-tx'); if (tx) { const old = tx.querySelector('.upx-bar'); if (old) old.remove(); tx.insertAdjacentHTML('beforeend', barHTML()); }
      if (!box.dataset.w) { box.dataset.w = 1; box.addEventListener('toggle', e => { const d = e.target, k = d.dataset && d.dataset.k; if (!k) return; if (/^v\d/.test(k)) OPEN.v[k.slice(1)] = d.open; else OPEN[k] = d.open; }, true); }
      const inp = box.querySelector('#upQ'); if (inp) { inp.oninput = () => { q = inp.value.trim(); draw(); }; if (focused) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } } }
    } catch (e) { console.error('Update plus', e); }
    drawing = false;
  }
  async function getFree() { try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e.quota) free = Math.max(0, e.quota - (e.usage || 0)); } } catch (e) { /* ignore */ } }

  document.addEventListener('click', e => {
    const A = e.target.closest && e.target.closest('#upPlus [data-apl]');
    if (A && A.type !== 'checkbox') { const k = A.dataset.apl, h = card(); if (k === 'check') { try { RexUpd.check(true); } catch (er) { /* ignore */ } } else if (k === 'install') { const b = h && h.querySelector('#ucInstall'); if (b) b.click(); } else if (k === 'style') setStyle(A.dataset.v || 'rex'); return; }
    const c = e.target.closest && e.target.closest('[data-upx=check]'); if (c) { try { RexUpd.check(true); } catch (er) { /* ignore */ } return; }
    const b = e.target.closest && e.target.closest('#upPlus [data-up]'); if (!b) return;
    if (b.dataset.up === 'backup') { if (busy) return; busy = true; draw(); setTimeout(() => { try { RexV110.silentBackup('Before update · ' + new Date().toLocaleString()); toast('Backup saved in this browser.', 'success'); } catch (er) { toast('Backup failed. Storage may be full.', 'error'); } busy = false; draw(); }, 50); }
    else if (b.dataset.up === 'health') { try { showView('datahealth'); } catch (er) { /* ignore */ } }
  });
  document.addEventListener('change', e => { const t = e.target; if (!t.dataset || !t.dataset.apl || t.type !== 'checkbox') return; const h = card(), o = h && h.querySelector(t.dataset.apl === 'auto' ? '#s_auto' : '#s_rp'); if (o && o.checked !== t.checked) { o.checked = t.checked; o.dispatchEvent(new Event('change', { bubbles: true })); } });
  /* redraw whenever the Update Center redraws itself, and keep the countdown ticking */
  const watch = () => {
    const host = card(); if (!host) return;
    new MutationObserver(() => { if (!document.getElementById('upPlus')) draw(); }).observe(host, { childList: true });
    getFree().then(draw); draw();
  };
  setInterval(() => { const el = document.querySelector('#upPlus .up-cd'); if (!el || document.hidden) return; const left = (+el.dataset.at) - Date.now(); if (left <= 0) draw(); else el.textContent = clock(left); }, 1000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(watch, 200)); else setTimeout(watch, 200);
  const prev = window.showView;
  if (typeof prev === 'function') window.showView = function (n) { const r = prev.apply(this, arguments); if (n === 'settings') setTimeout(() => { getFree().then(draw); draw(); }, 80); return r; };
  window.RexUpdatePlus = { draw, checks };
})();
