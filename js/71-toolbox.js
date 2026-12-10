/* Rex Toolbox (V14.10.0): Webhook tester, Send queue, Variables, Emoji + Discord time, Island settings. All local and free. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const box = () => $('view-toolbox');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  const KQ = 'rex1410_queue', KT = 'rex1410_toolbox';
  let tab = jget(KT, {}).tab || 'tester', wired = false, queue = jget(KQ, { items: [], delay: 5 }), run = { on: false, paused: false, timer: 0, left: 0, cd: 0 };
  let tst = { res: null, busy: false }, emo = { cat: 'smile', q: '' }, ts = { when: '', fmt: 'f' }, target = '#message';
  const sq = () => jset(KQ, queue);
  const say = (m, t) => { try { toast(m, t || 'info'); } catch (e) { /* ignore */ } };
  const whs = () => { try { return ws().webhooks || []; } catch (e) { return []; } };
  const TABS = [['tester', '🔌', 'Tester'], ['queue', '📤', 'Queue'], ['vars', '🧩', 'Variables'], ['discord', '😀', 'Emoji & time'], ['island', '🏝️', 'Island']];

  /* ---------- Tester ---------- */
  function maskUrl(u) { return String(u).replace(/(\/webhooks\/\d+\/)([\w-]{4})[\w-]*/, '$1$2••••••••'); }
  async function testHook(wh, sendMsg) {
    const out = { id: wh.id, name: wh.name, url: maskUrl(wh.url), steps: [] };
    const bad = window.RexWH ? RexWH.urlProblem(wh.url) : '';
    out.steps.push(bad ? ['bad', 'Link check', bad] : ['ok', 'Link check', 'Looks like a real Discord webhook link.']);
    if (bad) return out;
    try {
      const r = await fetch(wh.url, { method: 'GET' });
      if (r.ok) { const j = await r.json(); out.steps.push(['ok', 'Webhook is alive', 'Name: ' + (j.name || '?') + ' · Channel ID: ' + (j.channel_id || '?') + ' · Server ID: ' + (j.guild_id || '?')]); }
      else if (r.status === 404 || r.status === 401) out.steps.push(['bad', 'Webhook is gone', 'Discord says this webhook was deleted or the token is wrong (' + r.status + '). Make a new one in Discord.']);
      else if (r.status === 429) out.steps.push(['warn', 'Rate limited', 'Discord asked to slow down. Try again in a few seconds.']);
      else out.steps.push(['warn', 'Odd answer', 'Discord replied ' + r.status + '.']);
    } catch (e) { out.steps.push(['warn', 'Could not read it', 'Your browser would not let this page read the webhook (this can happen with Discord). That does not mean it is broken. Use the test message button to be sure.']); }
    if (sendMsg) {
      try { const r = await fetch(wh.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: '✅ Test message from Project Rex Center — you can delete this.' }) });
        out.steps.push(r.ok ? ['ok', 'Test message', 'Delivered. Look in the channel.'] : ['bad', 'Test message', window.RexWH ? RexWH.explain(r.status, '', wh) : 'Discord replied ' + r.status]); }
      catch (e) { out.steps.push(['bad', 'Test message', window.RexWH ? RexWH.errText(e) : 'Network error']); }
    }
    return out;
  }
  async function runTest(sendMsg) {
    const sel = $('tbWh'); const wh = whs().find(w => w.id === (sel && sel.value)); if (!wh) { say('Pick a webhook first', 'error'); return; }
    tst.busy = true; tst.res = null; paint();
    try { if (window.RexIsland) RexIsland.show({ id: 'tb', icon: '🔌', title: 'Testing webhook', spin: true }); tst.res = await testHook(wh, sendMsg); }
    finally { tst.busy = false; if (window.RexIsland) { const bad = tst.res && tst.res.steps.some(s => s[0] === 'bad'); RexIsland.done('tb', { icon: bad ? '⚠️' : '✓', title: bad ? 'Webhook problem' : 'Webhook looks good', sub: bad ? 'See the details on this page' : '', tone: bad ? 'bad' : 'good', ttl: bad ? 6000 : 3200 }); } paint(); }
  }
  function testerHTML() {
    const list = whs(), cur = tst.sel || (list[0] && list[0].id);
    if (!list.length) return '<div class="tb-card"><h3>No webhooks yet</h3><p>Add a webhook on the Webhooks page, then come back to test it.</p></div>';
    let r = '';
    if (tst.busy) r = '<div class="tb-card tb-pulse"><p>Testing…</p></div>';
    else if (tst.res) r = '<div class="tb-card"><h3>' + esc(tst.res.name) + '</h3><p class="tb-mono">' + esc(tst.res.url) + '</p><ul class="tb-steps">' + tst.res.steps.map(s => '<li class="s-' + s[0] + '"><i>' + (s[0] === 'ok' ? '✓' : s[0] === 'bad' ? '✕' : '!') + '</i><span><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></span></li>').join('') + '</ul></div>';
    return '<div class="tb-card"><h3>Check a webhook</h3><p>Looks at the link, asks Discord if it still exists, and can post a labelled test message. The secret part of the link stays hidden here.</p><select id="tbWh" class="tb-sel">' + list.map(w => '<option value="' + esc(w.id) + '"' + (w.id === cur ? ' selected' : '') + '>' + esc(w.name) + '</option>').join('') + '</select><div class="tb-row"><button class="tb-btn" data-tb="test">Check it</button><button class="tb-btn ghost" data-tb="testmsg">Check + send test message</button><button class="tb-btn ghost" data-tb="testall">Test all webhooks</button></div></div>' + r;
  }

  /* ---------- Queue ---------- */
  function addToQueue() {
    let built; try { built = buildPayload(); } catch (e) { say('Open the message builder first', 'error'); return; }
    if (built.error) { say(built.error, 'error'); return; }
    const wh = (typeof getWH === 'function' && getWH()) || whs()[0]; if (!wh) { say('Add a webhook first', 'error'); return; }
    if (queue.items.length >= 25) { say('The queue holds 25 messages. Send some first.', 'error'); return; }
    const p = built.payload, label = String(p.content || (p.embeds && p.embeds[0] && p.embeds[0].title) || 'Message').slice(0, 70);
    queue.items.push({ id: 'q' + Date.now() + Math.floor(Math.random() * 99), payload: p, whId: wh.id, whName: wh.name, label, status: 'wait' }); sq(); say('Added to the queue ✓', 'success'); paint();
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function sendOne(it) {
    const wh = whs().find(w => w.id === it.whId); if (!wh) { it.status = 'fail'; it.err = 'That webhook was removed.'; return; }
    if (window.RexWH && RexWH.urlProblem(wh.url)) { it.status = 'fail'; it.err = RexWH.urlProblem(wh.url); return; }
    it.status = 'sending'; paint();
    for (let tries = 0; tries < 3; tries++) {
      try {
        const body = window.RexVars ? RexVars.applyPayload(JSON.parse(JSON.stringify(it.payload))) : it.payload;
        const res = await fetch(wh.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (res.status === 429) { let ra = 2; try { const j = await res.json(); ra = Math.min(30, Math.max(1, +j.retry_after || 2)); } catch (e) { /* ignore */ } it.err = 'Waiting ' + Math.ceil(ra) + 's (Discord rate limit)'; paint(); await sleep(ra * 1000 + 200); continue; }
        if (!res.ok) { let t = ''; try { t = await res.text(); } catch (e) { /* ignore */ } it.status = 'fail'; it.err = window.RexWH ? RexWH.explain(res.status, t, wh) : 'Discord replied ' + res.status; break; }
        it.status = 'ok'; it.err = ''; break;
      } catch (e) { it.status = 'fail'; it.err = window.RexWH ? RexWH.errText(e) : 'Network error'; break; }
    }
    if (it.status === 'sending') { it.status = 'fail'; it.err = 'Discord kept saying slow down. Try again later.'; }
    try {
      const W = ws(), pl = it.payload;
      if (it.status === 'ok') { W.sent++; trackDay(); } else W.failed++;
      W.history.unshift({ id: String(Date.now()) + 'q', message: it.label.slice(0, 120), webhookName: wh.name, time: new Date().toLocaleString(), ok: it.status === 'ok', whId: wh.id, payload: (function () { try { const t = JSON.stringify(pl); return t.length <= 8000 ? t : undefined; } catch (e) { return undefined; } })() });
      W.history = W.history.slice(0, 200); save(); updateAll(); addTL(it.status === 'ok' ? 'sent' : 'fail', (it.status === 'ok' ? 'Queue sent to ' : 'Queue failed for ') + wh.name);
    } catch (e) { /* ignore */ }
  }
  function isel() { return queue.items.filter(i => i.status === 'wait'); }
  function qActs() { return [{ label: run.paused ? 'Resume' : 'Pause', close: false, run: () => { run.paused = !run.paused; if (window.RexIsland) RexIsland.update('queue', { actions: qActs(), sub: run.paused ? 'Paused' : 'Going on' }); paint(); } }, { label: 'Skip next', close: false, run: () => { const n = isel()[1]; if (n) { queue.items.splice(queue.items.indexOf(n), 1); sq(); paint(); say('Skipped one', 'info'); } else say('Nothing else to skip', 'info'); } }, { label: 'Stop', end: true, run: () => { run.on = false; run.paused = false; } }]; }
  function retryFailed() { queue.items.forEach(i => { if (i.status === 'fail') { i.status = 'wait'; i.err = ''; } }); sq(); paint(); start(); }
  async function start() {
    if (run.on) return; if (!isel().length) { say('Nothing waiting in the queue', 'info'); return; }
    if (state.settings.confirmBeforeSend && !confirm('Send ' + isel().length + ' queued message(s)?')) return;
    run.on = true; run.paused = false; const total = isel().length; let n = 0;
    while (run.on) {
      if (run.paused) { await sleep(300); continue; }
      const it = isel()[0]; if (!it) break;
      n++; if (window.RexIsland) RexIsland.show({ id: 'queue', icon: '📤', title: 'Queue ' + n + '/' + total, sub: it.label, progress: (n - 1) / total, short: false, prio: 2, actions: qActs() });
      await sendOne(it); sq(); paint();
      if (!run.on) break;
      if (isel().length) { for (let s = queue.delay; s > 0 && run.on; s--) { run.cd = s; paint(); if (window.RexIsland) RexIsland.update('queue', { sub: 'Next in ' + s + 's', progress: n / total }); while (run.paused && run.on) await sleep(300); await sleep(1000); } run.cd = 0; }
    }
    const ok = queue.items.filter(i => i.status === 'ok').length, bad = queue.items.filter(i => i.status === 'fail').length;
    const wasOn = run.on; run.on = false; run.paused = false; run.cd = 0;
    if (window.RexIsland) RexIsland.done('queue', { icon: bad ? '⚠️' : '✓', title: wasOn ? 'Queue finished' : 'Queue stopped', sub: ok + ' sent' + (bad ? ', ' + bad + ' failed' : ''), tone: bad ? 'warn' : 'good', ttl: bad ? 12000 : 4000, actions: bad ? [{ label: 'Retry failed', end: true, run: retryFailed }, { label: 'Dismiss', end: true }] : [] });
    say(wasOn ? 'Queue finished: ' + ok + ' sent' + (bad ? ', ' + bad + ' failed' : '') : 'Queue stopped', bad ? 'error' : 'success'); paint();
  }
  function queueHTML() {
    const it = queue.items, wait = it.filter(i => i.status === 'wait').length;
    const rows = it.length ? it.map((q, i) => '<li class="q-' + q.status + '"><i>' + (q.status === 'ok' ? '✓' : q.status === 'fail' ? '✕' : q.status === 'sending' ? '⟳' : (i + 1)) + '</i><span><b>' + esc(q.label) + '</b><small>' + esc(q.whName) + (q.err ? ' · ' + esc(q.err) : '') + '</small></span>' + (q.status === 'sending' ? '' : '<button class="tb-x" data-tb="qdel" data-i="' + i + '" aria-label="Remove">✕</button>') + '</li>').join('') : '<li class="q-empty">Nothing here yet. Write a message in the builder and press <b>Add current message</b>.</li>';
    return '<div class="tb-card"><h3>Send queue</h3><p>Line up messages and send them one by one with a pause between, so you never hit Discord\'s speed limit. The queue is saved on this device. Attachments are not supported.</p>' +
      '<div class="tb-row"><button class="tb-btn" data-tb="qadd">＋ Add current message</button><label class="tb-lab">Pause <select id="tbDelay" class="tb-sel sm">' + [3, 5, 10, 30, 60].map(s => '<option value="' + s + '"' + (queue.delay === s ? ' selected' : '') + '>' + s + ' s</option>').join('') + '</select></label></div></div>' +
      '<div class="tb-card"><ul class="tb-q">' + rows + '</ul>' + (run.cd ? '<div class="tb-cd">Next in ' + run.cd + ' s</div>' : '') +
      '<div class="tb-row">' + (run.on ? '<button class="tb-btn" data-tb="qpause">' + (run.paused ? '▶ Resume' : '⏸ Pause') + '</button><button class="tb-btn ghost" data-tb="qstop">■ Stop</button>' : '<button class="tb-btn"' + (wait ? '' : ' disabled') + ' data-tb="qstart">▶ Start (' + wait + ')</button>') + (it.some(i => i.status === 'fail') && !run.on ? '<button class="tb-btn ghost" data-tb="qretry">↻ Retry failed</button>' : '') + (it.length && !run.on ? '<button class="tb-btn ghost" data-tb="qclear">Clear</button>' : '') + '</div></div>';
  }

  /* ---------- Variables ---------- */
  function varsHTML() {
    const names = (window.RexVars && RexVars.list()) || [], custom = (window.RexVars && RexVars.custom && (function () { try { const c = RexVars.custom(); return Array.isArray(c) ? c.map(x => x.name || x[0]) : Object.keys(c || {}); } catch (e) { return []; } })()) || [];
    const val = n => { try { return RexVars.apply('{' + n + '}'); } catch (e) { return ''; } };
    const chip = n => '<button class="tb-chip" data-tb="copyvar" data-v="{' + esc(n) + '}"><b>{' + esc(n) + '}</b><small>' + esc(val(n)) + '</small></button>';
    return '<div class="tb-card"><h3>Variables</h3><p>Type these into any message and Rex swaps in the real value at send time. Tap one to copy it.</p><div class="tb-chips">' + names.map(chip).join('') + custom.map(chip).join('') + '</div></div>' +
      '<div class="tb-card"><h3>Count the days</h3><p>Make a variable for any date. Great for "days until our event".</p><div class="tb-row"><select id="tbVk" class="tb-sel sm"><option value="days_until">days until</option><option value="days_since">days since</option></select><input id="tbVd" class="tb-in" type="date"><button class="tb-btn" data-tb="mkvar">Make it</button></div><div id="tbVo" class="tb-out"></div></div>';
  }

  /* ---------- Emoji + Discord time ---------- */
  const EMO = {
    smile: ['😀 grin happy', '😂 laugh lol', '🤣 rofl', '😊 blush smile', '😍 love eyes', '🥰 hearts', '😎 cool', '🤩 star struck', '😭 cry', '😅 sweat', '🥳 party', '😴 sleep', '🤔 think', '😡 angry', '🙃 upside', '😇 angel', '🤯 mind blown', '😬 grimace', '😏 smirk', '🫡 salute', '🥹 touched', '😱 scream'],
    hands: ['👍 thumbs up yes', '👎 thumbs down no', '👏 clap', '🙌 raise hands', '🙏 pray thanks', '💪 strong', '👋 wave hi', '🤝 handshake', '✌️ peace', '🤞 fingers crossed', '👌 ok', '🫶 heart hands', '👀 eyes', '🫡 salute'],
    hearts: ['❤️ red heart love', '🧡 orange', '💛 yellow', '💚 green', '💙 blue', '💜 purple', '🖤 black', '🤍 white', '💖 sparkle heart', '💔 broken', '💯 hundred', '🔥 fire hot', '✨ sparkles', '⭐ star', '🌟 glow star', '💥 boom'],
    fun: ['🎉 party tada', '🎊 confetti', '🎁 gift present', '🎂 cake birthday', '🎮 game', '🎵 music', '🏆 trophy win', '🎯 target', '🚀 rocket launch', '🎄 christmas tree', '🎃 halloween pumpkin', '🦖 rex dinosaur', '🍕 pizza', '☕ coffee', '🍿 popcorn', '🎲 dice'],
    alert: ['📢 announcement', '🔔 bell', '⚠️ warning', '❗ important', '✅ check done', '❌ cross no', '📌 pin', '🔒 lock', '🔓 unlock', '🆕 new', '🔴 red circle live', '🟢 green circle online', '📅 calendar date', '⏰ alarm time', '📝 note memo', '🔗 link']
  };
  const CATN = { smile: '😀', hands: '👍', hearts: '❤️', fun: '🎉', alert: '📢' };
  function fieldTarget() { return document.querySelector(target) || $('message'); }
  function insertText(txt) {
    const f = fieldTarget(); let ok = false;
    if (f && !f.disabled) { const s = f.selectionStart == null ? f.value.length : f.selectionStart, e = f.selectionEnd == null ? s : f.selectionEnd; let v = f.value.slice(0, s) + txt + f.value.slice(e);
      if (f.maxLength > 0 && v.length > f.maxLength) { say('That would go over the ' + f.maxLength + ' character limit', 'error'); return; }
      f.value = v; const p = s + txt.length; try { f.setSelectionRange(p, p); } catch (er) { /* ignore */ } f.dispatchEvent(new Event('input', { bubbles: true })); ok = true; }
    try { navigator.clipboard && navigator.clipboard.writeText(txt).catch(() => {}); } catch (e) { /* ignore */ }
    say(ok ? 'Added ' + txt + ' to your message' : 'Copied ' + txt, 'success');
  }
  const unix = () => { const d = ts.when ? new Date(ts.when) : new Date(Date.now() + 3600e3); return isNaN(d) ? Math.floor(Date.now() / 1000) : Math.floor(d.getTime() / 1000); };
  function relFmt(sec) { const d = sec - Date.now() / 1000, a = Math.abs(d), u = a < 60 ? [1, 'second'] : a < 3600 ? [60, 'minute'] : a < 86400 ? [3600, 'hour'] : a < 2592000 ? [86400, 'day'] : [2592000, 'month']; const n = Math.round(a / u[0]); return d > 0 ? 'in ' + n + ' ' + u[1] + (n === 1 ? '' : 's') : n + ' ' + u[1] + (n === 1 ? '' : 's') + ' ago'; }
  function tsPrev(f, sec) { const d = new Date(sec * 1000), o = (a, b) => d.toLocaleString(undefined, a || b); const m = { t: () => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), T: () => d.toLocaleTimeString(), d: () => d.toLocaleDateString(), D: () => d.toLocaleDateString(undefined, { dateStyle: 'long' }), f: () => d.toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' }), F: () => d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' }), R: () => relFmt(sec) }; return (m[f] || m.f)(); }
  function discordHTML() {
    const all = emo.q ? Object.values(EMO).flat() : EMO[emo.cat], q = emo.q.toLowerCase();
    const list = all.filter((v, i, a) => a.indexOf(v) === i).filter(x => !q || x.toLowerCase().includes(q));
    const sec = unix(), tn = { t: 'Short time', T: 'Long time', d: 'Short date', D: 'Long date', f: 'Date and time', F: 'Full date and time', R: 'Relative' };
    const tsel = [['#message', 'Message'], ['#eTitle', 'Embed title'], ['#eDesc', 'Embed text']].map(a => '<button class="tb-pill' + (target === a[0] ? ' on' : '') + '" data-tb="tgt" data-v="' + a[0] + '">' + a[1] + '</button>').join('');
    return '<div class="tb-card"><h3>Emoji</h3><p>Tap to put it in your builder (it is copied too). Insert goes into:</p><div class="tb-pills">' + tsel + '</div><input id="tbEq" class="tb-in" placeholder="Search emoji (fire, party, heart…)" value="' + esc(emo.q) + '"><div class="tb-pills">' + Object.keys(EMO).map(c => '<button class="tb-pill' + (!emo.q && emo.cat === c ? ' on' : '') + '" data-tb="cat" data-v="' + c + '">' + CATN[c] + '</button>').join('') + '</div><div class="tb-emo">' + (list.length ? list.map(x => { const e = x.split(' ')[0]; return '<button data-tb="emo" data-v="' + e + '" title="' + esc(x.slice(e.length + 1)) + '" aria-label="' + esc(x) + '">' + e + '</button>'; }).join('') : '<small>No emoji match.</small>') + '</div></div>' +
      '<div class="tb-card"><h3>Discord time</h3><p>Everyone sees it in their own time zone. Pick a time, then tap a style.</p><input id="tbTs" class="tb-in" type="datetime-local" value="' + esc(ts.when) + '"><div class="tb-ts">' + Object.keys(tn).map(f => '<button data-tb="ts" data-v="' + f + '"><b>' + esc(tsPrev(f, sec)) + '</b><small>' + tn[f] + ' · &lt;t:' + sec + ':' + f + '&gt;</small></button>').join('') + '</div></div>' +
      '<div class="tb-card"><h3>Formatting cheats</h3><div class="tb-chips">' + [['**bold**', 'bold'], ['*italic*', 'italic'], ['__underline__', 'underline'], ['~~strike~~', 'strike'], ['||spoiler||', 'spoiler'], ['`code`', 'code'], ['> quote', 'quote'], ['# Big title', 'heading'], ['@everyone', 'ping all'], ['@here', 'ping online'], ['[text](https://)', 'link']].map(a => '<button class="tb-chip" data-tb="ins" data-v="' + esc(a[0]) + '"><b>' + esc(a[0]) + '</b><small>' + a[1] + '</small></button>').join('') + '</div></div>';
  }

  /* ---------- Island tab ---------- */
  function islandHTML() {
    const I = window.RexIsland; if (!I) return '<div class="tb-card"><p>The Island is not loaded.</p></div>'; const c = I.cfg();
    const rng = (k, t, mn, mx, st, v, u) => '<label class="tb-rng"><span>' + t + ' <em data-rv="' + k + '">' + (v == null ? '' : v) + u + '</em></span><input type="range" data-isl="' + k + '" min="' + mn + '" max="' + mx + '" step="' + st + '" value="' + (v == null ? mn : v) + '" data-u="' + u + '"></label>';
    const sw = (k, t, d) => '<label class="tb-sw"><span><b>' + t + '</b><small>' + d + '</small></span><input type="checkbox" data-tb="isw" data-k="' + k + '"' + (c[k] ? ' checked' : '') + '><i></i></label>';
    return '<div class="tb-card"><h3>Rex Island</h3><p>A little pill at the top of your phone that shows what Rex is doing. It is made inside the app: websites cannot use the real iPhone Dynamic Island. Tap the pill to open it, swipe it sideways to switch.</p>' +
      sw('on', 'Show the Island', 'Master switch') + sw('desktop', 'Also on computer', 'Off = phone only') + sw('send', 'Sending', 'Shows while a message goes out') + sw('upd', 'Updates', 'Checking and update available') + sw('ai', 'AI', 'Shows when the AI is thinking') + sw('xmas', 'Christmas countdown', 'Only in December') + sw('sched', 'Scheduled message countdown', 'Shows the last 30 minutes before a scheduled send') + sw('warn', 'Problem alerts', 'Warns when a send fails and offers the Tester') + sw('toasts', 'Pop-up messages in the Island', 'Things like "Copied" and "Saved" show here instead of a pop-up. Errors open up so you can read them') + sw('savepill', 'Hide the "All changes saved" tag', 'The Island warns you only if saving ever fails') + sw('rest', 'Quick actions pill', 'Keep a small Rex pill on screen with shortcut buttons') + '</div>' +
      '<div class="tb-card"><h3>On a computer</h3><p>Pick what shows on a big screen. The panel keeps one card per running job in a corner (drag it where you want).</p><div class="tb-pills">' + [['both', 'Pill + panel'], ['pill', 'Pill only'], ['panel', 'Panel only']].map(a => '<button class="tb-pill' + ((c.desk || 'both') === a[0] ? ' on' : '') + '" data-tb="desk" data-v="' + a[0] + '">' + a[1] + '</button>').join('') + '</div></div>' +
      '<div class="tb-card"><h3>Look</h3><p>Pick a theme for the pill and the panel. "Match my app" follows your accent color, and "Seasonal" changes with the time of year.</p><div class="tb-looks">' + I.looks.map(l => '<button type="button" class="tb-look' + ((c.look || 'black') === l.id ? ' on' : '') + '" data-tb="look" data-v="' + l.id + '" style="--g:' + l.g + '" aria-label="' + l.label + '"><i></i><span>' + l.label + '</span></button>').join('') + '</div>' + sw('morph', 'Smooth grow and shrink', 'The pill stretches like the real one') + sw('auto', 'Auto close', 'Closes itself 9 seconds after you open it') + '</div>' +
      '<div class="tb-card"><h3>Make it yours</h3><p>Pick your own colors and shape. Changes show right away.</p>' +
      '<div class="tb-cols"><label class="tb-col">Color 1<input type="color" data-isl="c1" value="' + (c.c1 || '#7c5cff') + '"></label><label class="tb-col">Color 2<input type="color" data-isl="c2" value="' + (c.c2 || '#e0409a') + '"></label><button class="tb-btn sm" data-tb="usecustom">Use my colors</button></div>' +
      rng('ang', 'Color angle', 0, 360, 5, c.ang, '°') + rng('scale', 'Size', 0.8, 1.4, 0.05, c.scale, '×') + rng('rad', 'Roundness', 10, 34, 1, c.rad, ' px') + rng('off', 'Distance from the edge', 0, 60, 2, c.off, ' px') +
      '<div class="tb-pills"><button class="tb-pill' + ((c.at || 'top') === 'top' ? ' on' : '') + '" data-tb="at" data-v="top">⬆ Top</button><button class="tb-pill' + (c.at === 'bottom' ? ' on' : '') + '" data-tb="at" data-v="bottom">⬇ Bottom</button></div>' +
      '<label class="tb-lab" style="margin-top:8px">Auto close <select class="tb-sel sm" data-isl="autoSec">' + [[0, 'Never'], [5, '5 s'], [9, '9 s'], [15, '15 s'], [30, '30 s']].map(a => '<option value="' + a[0] + '"' + ((c.autoSec == null ? 9 : c.autoSec) === a[0] ? ' selected' : '') + '>' + a[1] + '</option>').join('') + '</select></label>' +
      sw('sound', 'Soft sounds', 'A quiet tick when something finishes or fails') + sw('vib', 'Vibrate', 'Short buzz on finish or fail (Android phones; iPhone does not allow it)') + sw('quiet', 'Quiet mode', 'Only show problems, updates, schedules, queue and timers') +
      '<div class="tb-row"><input id="tbMyN" class="tb-in" style="flex:1;min-width:120px" maxlength="20" placeholder="Name this look"><button class="tb-btn" data-tb="savemy">Save my look</button></div>' +
      ((c.mine || []).length ? '<div class="tb-looks" style="margin-top:10px">' + c.mine.map((m, i) => '<button type="button" class="tb-look' + (c.look === 'my:' + i ? ' on' : '') + '" data-tb="look" data-v="my:' + i + '" style="--g:linear-gradient(' + m.a + 'deg,' + m.c1 + ',' + m.c2 + ')"><i></i><span>' + esc(m.n) + '</span><u data-tb="delmy" data-i="' + i + '" title="Delete">✕</u></button>').join('') + '</div>' : '') +
      '<div class="tb-row"><button class="tb-btn ghost" data-tb="isreset">Reset to default</button></div></div>' + '<div class="tb-card"><h3>Try it</h3><div class="tb-chips">' + I.demos.map(d => '<button class="tb-chip" data-tb="demo" data-v="' + d + '"><b>' + d + '</b></button>').join('') + '</div></div>' +
      '<div class="tb-card"><h3>Focus timer</h3><div class="tb-row"><select id="tbTm" class="tb-sel sm">' + [1, 5, 10, 25, 45].map(m => '<option value="' + m + '"' + (m === 5 ? ' selected' : '') + '>' + m + ' min</option>').join('') + '</select><button class="tb-btn" data-tb="timer">Start timer</button><button class="tb-btn ghost" data-tb="timerstop">Stop</button></div></div>';
  }

  /* ---------- shell ---------- */
  function paint() {
    const el = box(); if (!el) return; const keepQ = (document.activeElement && document.activeElement.id === 'tbEq') ? document.activeElement.selectionStart : -1;
    const body = tab === 'tester' ? testerHTML() : tab === 'queue' ? queueHTML() : tab === 'vars' ? varsHTML() : tab === 'discord' ? discordHTML() : islandHTML();
    el.innerHTML = '<div class="tb-wrap"><div class="tb-hero"><h2>🧰 Toolbox</h2><p>Handy extras for your webhooks. Free, on your device.</p></div><div class="tb-tabs" role="tablist">' + TABS.map(t => '<button role="tab" aria-selected="' + (tab === t[0]) + '" class="tb-tab' + (tab === t[0] ? ' on' : '') + '" data-tb="tab" data-v="' + t[0] + '"><span>' + t[1] + '</span>' + t[2] + '</button>').join('') + '</div><div class="tb-body" key="' + tab + '">' + body + '</div></div>';
    if (keepQ >= 0) { const i = $('tbEq'); if (i) { i.focus(); try { i.setSelectionRange(keepQ, keepQ); } catch (e) { /* ignore */ } } }
  }
  function onClick(e) {
    const b = e.target.closest('[data-tb]'); if (!b || b.tagName === 'INPUT') return; const a = b.dataset.tb, v = b.dataset.v;
    if (a === 'tab') { tab = v; jset(KT, { tab }); paint(); }
    else if (a === 'test') runTest(false); else if (a === 'testmsg') runTest(true);
    else if (a === 'testall') { try { RexWH.openTestAll(); } catch (er) { say('Test All is on the Webhooks page', 'info'); } }
    else if (a === 'qadd') addToQueue(); else if (a === 'qstart') start();
    else if (a === 'qpause') { run.paused = !run.paused; paint(); } else if (a === 'qstop') { run.on = false; run.paused = false; }
    else if (a === 'qdel') { queue.items.splice(+b.dataset.i, 1); sq(); paint(); }
    else if (a === 'qclear') { queue.items = []; sq(); paint(); }
    else if (a === 'qretry') { queue.items.forEach(i => { if (i.status === 'fail') { i.status = 'wait'; i.err = ''; } }); sq(); paint(); start(); }
    else if (a === 'copyvar' || a === 'ins') { if (a === 'ins') insertText(v); else { try { navigator.clipboard.writeText(v).catch(() => {}); } catch (er) { /* ignore */ } say('Copied ' + v, 'success'); } }
    else if (a === 'mkvar') { const d = $('tbVd').value, k = $('tbVk').value; if (!d) { say('Pick a date first', 'error'); return; } const t = '{' + k + ':' + d.slice(5) + '}'; $('tbVo').innerHTML = '<b>' + esc(t) + '</b> → ' + esc(RexVars.apply(t)) + ' <button class="tb-btn sm" data-tb="copyvar" data-v="' + esc(t) + '">Copy</button><br><small>Uses month-day only, so it repeats every year.</small>'; }
    else if (a === 'tgt') { target = v; paint(); } else if (a === 'cat') { emo.cat = v; emo.q = ''; paint(); }
    else if (a === 'emo') insertText(v);
    else if (a === 'ts') insertText('<t:' + unix() + ':' + v + '>');
    else if (a === 'demo') RexIsland.demo(v);
    else if (a === 'desk') { RexIsland.setCfg({ desk: v }); paint(); RexIsland.demo('queue'); }
    else if (a === 'at') { RexIsland.setCfg({ at: v }); paint(); RexIsland.preview(); }
    else if (a === 'usecustom') { RexIsland.setCfg({ look: 'custom' }); paint(); RexIsland.preview(); }
    else if (a === 'savemy') { const n = ($('tbMyN').value || '').trim() || 'My look'; const cf = RexIsland.cfg(), mine = (cf.mine || []).slice(0, 7); const sp = cf.look && /^my:/.test(cf.look) ? mine[+cf.look.slice(3)] : null; mine.push({ n: n.slice(0, 20), c1: sp ? sp.c1 : cf.c1, c2: sp ? sp.c2 : cf.c2, a: sp ? sp.a : cf.ang }); RexIsland.setCfg({ mine, look: 'my:' + (mine.length - 1) }); say('Saved "' + n + '"', 'success'); paint(); RexIsland.preview(); }
    else if (a === 'delmy') { e.stopPropagation(); const cf = RexIsland.cfg(), mine = (cf.mine || []).slice(); mine.splice(+b.dataset.i, 1); RexIsland.setCfg({ mine, look: 'black' }); paint(); }
    else if (a === 'isreset') { RexIsland.setCfg({ look: 'black', c1: '#7c5cff', c2: '#e0409a', ang: 135, scale: 1, rad: 22, off: 0, at: 'top', autoSec: 9, sound: false, vib: false, quiet: false }); paint(); RexIsland.preview(); say('Island reset', 'success'); }
    else if (a === 'look') { RexIsland.setCfg({ look: v }); paint(); RexIsland.demo('send'); }
    else if (a === 'timer') RexIsland.timer.start(+$('tbTm').value, 'Focus timer'); else if (a === 'timerstop') RexIsland.timer.stop();
  }
  function onChange(e) {
    const t = e.target;
    if (t.id === 'tbDelay') { queue.delay = +t.value; sq(); } else if (t.id === 'tbWh') { tst.sel = t.value; tst.res = null; }
    else if (t.id === 'tbTs') { ts.when = t.value; paint(); }
    else if (t.dataset && t.dataset.isl && t.type === 'select-one') { RexIsland.setCfg({ [t.dataset.isl]: +t.value }); RexIsland.preview(); }
    else if (t.dataset && t.dataset.tb === 'isw') { RexIsland.setCfg({ [t.dataset.k]: t.checked }); }
  }
  function onInput(e) {
    const t = e.target; if (t.id === 'tbEq') { emo.q = t.value; paint(); return; }
    if (t.dataset && t.dataset.isl && t.type !== 'select-one') { const k = t.dataset.isl; let v = t.type === 'range' ? +t.value : t.value; const patch = { [k]: v }; if ((k === 'c1' || k === 'c2') && !/^my:/.test(RexIsland.cfg().look)) patch.look = 'custom'; RexIsland.setCfg(patch); const r = box().querySelector('[data-rv="' + k + '"]'); if (r) r.textContent = v + (t.dataset.u || ''); RexIsland.preview(); }
  }
  function open(opts) {
    const el = box(); if (!el) return; if (!wired) { wired = true; el.addEventListener('click', onClick); el.addEventListener('change', onChange); el.addEventListener('input', onInput); }
    if (opts && opts.tab) tab = opts.tab; if (opts && opts.whId) { tst.sel = opts.whId; tst.res = null; } if (opts && opts.target) target = opts.target; queue.items.forEach(i => { if (i.status === 'sending') i.status = 'wait'; }); paint();
  }
  try { if (typeof views === 'object') views.toolbox = ['Toolbox', 'Tester, queue, variables, emoji and the phone Island']; } catch (e) { /* ignore */ }
  const prev = window.showView;
  if (typeof prev === 'function') window.showView = function (n) { const r = prev.apply(this, arguments); try { if (n === 'toolbox') open(); } catch (e) { console.error('Toolbox', e); } return r; };
  try { if (typeof COMMANDS !== 'undefined') COMMANDS.push({ name: 'Open Toolbox', run: () => showView('toolbox') }, { name: 'Send queue', run: () => { tab = 'queue'; showView('toolbox'); } }, { name: 'Test a webhook', run: () => { tab = 'tester'; showView('toolbox'); } }, { name: 'Emoji and Discord time', run: () => { tab = 'discord'; showView('toolbox'); } }); } catch (e) { /* ignore */ }
  document.addEventListener('focusin', e => { const t = e.target; if (t && (t.id === 'message' || t.id === 'eTitle' || t.id === 'eDesc')) target = '#' + t.id; });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rex-emoji]'); if (b) { e.preventDefault(); tab = 'discord'; showView('toolbox'); } });
  window.RexToolbox = { retryFailed, open, addToQueue, testHook, state: () => ({ tab, queue, run }), start };
})();
