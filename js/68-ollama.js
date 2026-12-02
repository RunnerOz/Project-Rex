/* Project Rex Center V14.5.0 · Ask Ollama (free, local). Chat with a model that runs on YOUR computer through Ollama, and let it draft
   Discord messages for the Webhook Builder. Rex only talks to the address you set (default http://localhost:11434). Nothing is sent anywhere else.
   Settings key rex1405_ollama {host, model, save}; chat is kept only when "Save chats on this device" is on (key rex1405_ollama_chat). */
(function () {
  'use strict';
  const KS = 'rex1405_ollama', KC = 'rex1405_ollama_chat', MAXMSG = 40;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (m, t) => { try { toast(m, t || 'success'); } catch (e) { /* ignore */ } };
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  let cfg = Object.assign({ host: 'http://localhost:11434', model: '', save: false }, jget(KS, {}));
  let msgs = cfg.save ? (jget(KC, []) || []).filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(-MAXMSG) : [];
  let models = [], online = null, ctrl = null, busy = false, tab = 'chat', lastDraft = null, err = '';
  const host = () => String(cfg.host || '').trim().replace(/\/+$/, '') || 'http://localhost:11434';
  const hostOk = () => /^https?:\/\/[^\s/]+(:\d+)?$/i.test(host());
  const box = () => document.getElementById('view-ollama');
  const saveCfg = () => jset(KS, cfg);
  const saveChat = () => { if (cfg.save) jset(KC, msgs.slice(-MAXMSG)); else try { localStorage.removeItem(KC); } catch (e) { /* ignore */ } };

  async function ping() {
    online = null; err = ''; paint();
    if (!hostOk()) { online = false; err = 'That address does not look right. Use something like http://localhost:11434'; paint(); return; }
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 5000);
      const r = await fetch(host() + '/api/tags', { signal: c.signal }); clearTimeout(t);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json(); models = (j.models || []).map(m => m.name).filter(Boolean).sort();
      online = true;
      if (!models.includes(cfg.model)) { cfg.model = models[0] || ''; saveCfg(); }
    } catch (e) { online = false; models = []; err = ''; }
    paint();
  }

  /* tiny safe formatter: escape first, then ```code```, `code`, **bold**, line breaks */
  function fmt(t) {
    let h = E(t);
    h = h.replace(/```(?:[a-zA-Z0-9]*)\n?([\s\S]*?)```/g, (m, c) => '<pre class="ol-code">' + c.replace(/\n$/, '') + '</pre>');
    h = h.replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
    return h.replace(/\n/g, '<br>').replace(/(<pre[^>]*>[\s\S]*?<\/pre>)/g, m => m.replace(/<br>/g, '\n'));
  }

  function setupHTML() {
    const o = location.origin && location.origin !== 'null' ? location.origin : 'https://YOUR-NAME.github.io';
    return '<div class="ol-help"><b>Ollama was not found at ' + E(host()) + '</b><p>Rex can\'t reach it yet. Check these in order:</p><ol>' +
      '<li><b>Is Ollama running?</b> Open the Ollama app, or run <code>ollama serve</code> in a terminal.</li>' +
      '<li><b>Do you have a model?</b> Run <code>ollama pull llama3.2</code> (about 2 GB, free).</li>' +
      '<li><b>Let Rex talk to it.</b> Ollama only accepts websites you allow. Allow this one, then restart Ollama:' +
      '<div class="ol-cmds"><small>Mac</small><code>launchctl setenv OLLAMA_ORIGINS "' + E(o) + '"</code><small>Windows (PowerShell)</small><code>setx OLLAMA_ORIGINS "' + E(o) + '"</code><small>Linux</small><code>OLLAMA_ORIGINS="' + E(o) + '" ollama serve</code></div></li></ol>' +
      '<p class="ol-sm">Safari and phones often block pages from talking to localhost. Chrome, Edge and Firefox on the same computer work best.</p>' + (err ? '<p class="ol-err">' + E(err) + '</p>' : '') + '</div>';
  }

  function paint() {
    const el = box(); if (!el) return;
    const keep = el.querySelector('#olIn'), draft = keep ? keep.value : '', wq = el.querySelector('#olWq'), wdraft = wq ? wq.value : '';
    const st = online === null ? '<span class="ol-dot wait"></span>Checking…' : online ? '<span class="ol-dot on"></span>Connected · ' + models.length + ' model' + (models.length === 1 ? '' : 's') : '<span class="ol-dot off"></span>Not connected';
    const opts = models.map(m => '<option' + (m === cfg.model ? ' selected' : '') + '>' + E(m) + '</option>').join('');
    let body;
    if (online === false) body = setupHTML();
    else if (online && !models.length) body = '<div class="ol-help"><b>Connected, but no models yet.</b><p>Run <code>ollama pull llama3.2</code> in a terminal, then press Refresh.</p></div>';
    else if (tab === 'write') body = writerHTML();
    else body = chatHTML();
    el.innerHTML = '<div class="card ol"><div class="ol-top"><div><h2>🦙 Ask Ollama</h2><small>Runs on your own computer. Free. Nothing leaves it.</small></div><div class="ol-st">' + st + '</div></div>' +
      '<div class="ol-bar"><select id="olModel" aria-label="Model"' + (models.length ? '' : ' disabled') + '>' + (opts || '<option>No models</option>') + '</select><button type="button" class="sbtn" data-ol="refresh">🔄 Refresh</button><button type="button" class="sbtn" data-ol="cfg" aria-expanded="false">⚙️ Settings</button></div>' +
      '<div class="ol-cfg" id="olCfg" hidden><label>Ollama address<input id="olHost" value="' + E(cfg.host) + '" spellcheck="false" autocomplete="off"></label><label class="ol-chk"><input type="checkbox" id="olSave"' + (cfg.save ? ' checked' : '') + '> Save chats on this device</label><button type="button" class="sbtn" data-ol="apply">Save &amp; reconnect</button></div>' +
      (online ? '<div class="ol-tabs" role="tablist"><button type="button" role="tab" aria-selected="' + (tab === 'chat') + '" data-ol="tab-chat" class="' + (tab === 'chat' ? 'on' : '') + '">💬 Chat</button><button type="button" role="tab" aria-selected="' + (tab === 'write') + '" data-ol="tab-write" class="' + (tab === 'write' ? 'on' : '') + '">✍️ Message writer</button></div>' : '') + body + '</div>';
    const n = el.querySelector('#olIn'); if (n && draft) n.value = draft; const w = el.querySelector('#olWq'); if (w && wdraft) w.value = wdraft;
    const log = el.querySelector('#olLog'); if (log) log.scrollTop = log.scrollHeight;
  }

  function chatHTML() {
    const chips = ['Write a friendly Discord welcome message', 'Explain what a Discord webhook is', 'Give me 5 ideas for a server event', 'Help me fix a webhook error'];
    const log = msgs.length ? msgs.map((m, i) => '<div class="ol-m ' + m.role + '"><b>' + (m.role === 'user' ? 'You' : 'Ollama') + '</b><div>' + fmt(m.content) + '</div>' + (m.role === 'assistant' ? '<span class="ol-mb"><button type="button" class="sbtn" data-ol="copy" data-i="' + i + '">Copy</button><button type="button" class="sbtn" data-ol="tobuilder" data-i="' + i + '">Use in builder</button></span>' : '') + '</div>').join('') : '<div class="ol-empty"><p>Ask anything. Try one of these:</p>' + chips.map(c => '<button type="button" class="ol-chip" data-ol="chip" data-t="' + E(c) + '">' + E(c) + '</button>').join('') + '</div>';
    return '<div class="ol-log" id="olLog" aria-live="polite">' + log + '</div><div class="ol-in"><textarea id="olIn" rows="2" maxlength="4000" placeholder="Ask a question…  (Enter to send, Shift+Enter for a new line)" aria-label="Your question"></textarea>' +
      (busy ? '<button type="button" class="btn" data-ol="stop">⏹ Stop</button>' : '<button type="button" class="btn btn-primary" data-ol="send">Send</button>') + '</div>' +
      '<div class="ol-foot"><button type="button" class="sbtn" data-ol="new">🗑 New chat</button><small>Small local models can make mistakes. Check anything important.</small></div>';
  }

  function writerHTML() {
    const d = lastDraft;
    return '<div class="ol-w"><p class="ol-sm">Describe the message you want. Rex asks your model for a title, a description and a message, then puts them in the Webhook Builder. You review it before anything is sent.</p>' +
      '<textarea id="olWq" rows="3" maxlength="600" placeholder="Example: A friendly announcement for our Friday movie night, 8 PM, bring snacks"></textarea>' +
      '<div class="ol-row"><label>Tone <select id="olTone"><option>Friendly</option><option>Excited</option><option>Professional</option><option>Funny</option><option>Short and simple</option></select></label>' + (busy ? '<button type="button" class="btn" data-ol="stop">⏹ Stop</button>' : '<button type="button" class="btn btn-primary" data-ol="write">✨ Write it</button>') + '</div>' +
      (d ? '<div class="ol-draft"><h4>Draft</h4><label>Title<input id="odT" value="' + E(d.title) + '" maxlength="256"></label><label>Description<textarea id="odD" rows="5" maxlength="4096">' + E(d.description) + '</textarea></label><label>Message above the embed<textarea id="odC" rows="2" maxlength="2000">' + E(d.content) + '</textarea></label><div class="ol-row"><button type="button" class="btn btn-primary" data-ol="send-builder">Open in Webhook Builder</button><button type="button" class="sbtn" data-ol="write">🔁 Try again</button></div></div>' : '') + '</div>';
  }

  async function stream(messages, onTok, opts) {
    ctrl = new AbortController();
    const body = Object.assign({ model: cfg.model, messages, stream: !(opts && opts.json) }, opts && opts.json ? { format: 'json' } : {});
    const r = await fetch(host() + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal });
    if (!r.ok) { let t = ''; try { t = (await r.json()).error || ''; } catch (e) { /* ignore */ } throw new Error(t || 'Ollama answered with HTTP ' + r.status); }
    if (opts && opts.json) { const j = await r.json(); return (j.message && j.message.content) || ''; }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', all = '';
    for (;;) {
      const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue; try { const j = JSON.parse(line); if (j.error) throw new Error(j.error); const t = j.message && j.message.content; if (t) { all += t; onTok(all); } } catch (e) { if (e.message && !/JSON/.test(e.message)) throw e; } }
    }
    return all;
  }

  async function send(text) {
    text = String(text || '').trim(); if (!text || busy || !cfg.model) return;
    msgs.push({ role: 'user', content: text }); msgs.push({ role: 'assistant', content: '' }); busy = true; saveChat(); paint();
    const idx = msgs.length - 1;
    const hist = [{ role: 'system', content: 'You are a helpful assistant inside Project Rex Center, a free Discord webhook dashboard. Be clear and concise.' }].concat(msgs.slice(0, idx).slice(-20));
    try {
      await stream(hist, all => { msgs[idx].content = all; const log = box() && box().querySelector('#olLog'); if (log) { const last = log.lastElementChild; if (last) last.querySelector('div').innerHTML = fmt(all); log.scrollTop = log.scrollHeight; } });
      if (!msgs[idx].content) msgs[idx].content = '(No answer came back. Try again or pick another model.)';
    } catch (e) {
      if (e.name === 'AbortError') { if (!msgs[idx].content) msgs[idx].content = '(Stopped.)'; }
      else { msgs[idx].content = (msgs[idx].content ? msgs[idx].content + '\n\n' : '') + '⚠️ ' + (/Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Lost the connection to Ollama. Is it still running?' : e.message); }
    }
    busy = false; ctrl = null; saveChat(); paint();
  }

  function parseDraft(t) {
    let j = null; try { j = JSON.parse(t); } catch (e) { const m = String(t).match(/\{[\s\S]*\}/); if (m) try { j = JSON.parse(m[0]); } catch (e2) { /* ignore */ } }
    if (!j || typeof j !== 'object') return null;
    const s = (v, n) => String(v == null ? '' : v).slice(0, n);
    return { title: s(j.title, 256), description: s(j.description, 4096), content: s(j.content || j.message, 2000) };
  }
  async function write() {
    const q = box().querySelector('#olWq'), tone = box().querySelector('#olTone'); const ask = q ? q.value.trim() : '';
    if (!ask) { say('Describe the message first.', 'info'); return; } if (busy || !cfg.model) return;
    busy = true; paint(); const q2 = box().querySelector('#olWq'); if (q2) q2.value = ask;
    const sys = 'You write Discord announcements. Reply with ONLY a JSON object with exactly these keys: "title" (short, under 80 characters), "description" (the main text, can use Discord markdown like **bold** and line breaks as \\n, under 1500 characters), "content" (one short line to show above the embed, may be empty). Do not add any other text.';
    try {
      const out = await stream([{ role: 'system', content: sys }, { role: 'user', content: 'Tone: ' + (tone ? tone.value : 'Friendly') + '. Request: ' + ask }], null, { json: true });
      const d = parseDraft(out); if (!d || (!d.title && !d.description)) throw new Error('The model did not return a usable draft. Try again, or pick a bigger model.');
      lastDraft = d;
    } catch (e) { if (e.name !== 'AbortError') say(/Failed to fetch|Load failed/i.test(e.message) ? 'Lost the connection to Ollama.' : e.message, 'error'); }
    busy = false; ctrl = null; paint();
  }
  function toBuilder(d) {
    try { if (typeof loadBuilder !== 'function') throw new Error('x'); loadBuilder({ content: d.content || '', embedOn: !!(d.title || d.description), embed: { title: d.title || '', description: d.description || '', color: '#43a9ff' } }); showView('builder'); say('Draft loaded. Review it, then send.'); } catch (e) { say('Could not open the builder.', 'error'); }
  }

  function onClick(e) {
    const b = e.target.closest('[data-ol]'); if (!b || !box() || !box().contains(b)) return; const k = b.dataset.ol;
    if (k === 'refresh') ping();
    else if (k === 'cfg') { const c = box().querySelector('#olCfg'); c.hidden = !c.hidden; b.setAttribute('aria-expanded', String(!c.hidden)); }
    else if (k === 'apply') { cfg.host = box().querySelector('#olHost').value.trim() || 'http://localhost:11434'; cfg.save = box().querySelector('#olSave').checked; saveCfg(); saveChat(); ping(); }
    else if (k === 'tab-chat' || k === 'tab-write') { tab = k === 'tab-chat' ? 'chat' : 'write'; paint(); }
    else if (k === 'send') { const n = box().querySelector('#olIn'); const v = n.value; n.value = ''; send(v); }
    else if (k === 'chip') send(b.dataset.t);
    else if (k === 'stop') { if (ctrl) ctrl.abort(); }
    else if (k === 'new') { if (ctrl) ctrl.abort(); msgs = []; busy = false; saveChat(); paint(); }
    else if (k === 'copy') { const m = msgs[+b.dataset.i]; if (m) { try { navigator.clipboard.writeText(m.content).then(() => say('Copied.')); } catch (er) { say('Could not copy.', 'error'); } } }
    else if (k === 'tobuilder') { const m = msgs[+b.dataset.i]; if (m) { try { loadBuilder({ content: m.content.slice(0, 2000), embedOn: false, embed: {} }); showView('builder'); say('Loaded into the builder.'); } catch (er) { say('Could not open the builder.', 'error'); } } }
    else if (k === 'write') write();
    else if (k === 'send-builder') { const g = id => (box().querySelector(id) || {}).value || ''; toBuilder({ title: g('#odT'), description: g('#odD'), content: g('#odC') }); }
  }
  function onKey(e) { if (e.target && e.target.id === 'olIn' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); const v = e.target.value; e.target.value = ''; send(v); } }
  function onChange(e) { if (e.target && e.target.id === 'olModel') { cfg.model = e.target.value; saveCfg(); } }

  let wired = false;
  function open() {
    const el = box(); if (!el) return;
    if (!wired) { wired = true; el.addEventListener('click', onClick); el.addEventListener('keydown', onKey); el.addEventListener('change', onChange); }
    paint(); ping();
  }
  try { if (typeof views === 'object') views.ollama = ['Ask Ollama', 'Chat and write messages with a model on your computer']; } catch (e) { /* ignore */ }
  const prev = window.showView;
  if (typeof prev === 'function') window.showView = function (n) { const r = prev.apply(this, arguments); try { if (n === 'ollama') open(); } catch (e) { console.error('Ollama view', e); } return r; };
  try { if (typeof COMMANDS !== 'undefined' && !COMMANDS.some(c => c.name === 'Ask Ollama')) COMMANDS.push({ name: 'Ask Ollama', run: () => showView('ollama') }, { name: 'Write a message with Ollama', run: () => { tab = 'write'; showView('ollama'); } }); } catch (e) { /* ignore */ }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ollama-write]'); if (b) { e.preventDefault(); tab = 'write'; showView('ollama'); } });
  window.RexOllama = { open, ping, state: () => ({ cfg, online, models, tab }), parseDraft };
})();
