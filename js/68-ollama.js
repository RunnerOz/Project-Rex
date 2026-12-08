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
  const PERSONAS = { default: ['Rex helper', 'You are a helpful assistant inside Project Rex Center, a free Discord webhook dashboard. Be clear and concise.'], discord: ['Discord writer', 'You are a Discord community helper. Write in a friendly tone for Discord. Use Discord markdown and keep it short.'], teacher: ['Simple teacher', 'Explain things simply, step by step, like to a beginner. Use short sentences and small examples.'], short: ['Short answers', 'Answer in at most three sentences.'], custom: ['My own instructions', ''] };
  const SUGGEST = [['llama3.2', 'about 2 GB · good all-rounder'], ['qwen2.5:3b', 'about 2 GB · good at following instructions'], ['llama3.2:1b', 'about 1.3 GB · fast on older computers'], ['gemma3:1b', 'under 1 GB · tiny and quick']];
  let cfg = Object.assign({ host: 'http://localhost:11434', model: '', save: false, persona: 'default', temp: 0.7, custom: '' }, jget(KS, {}));
  if (!PERSONAS[cfg.persona]) cfg.persona = 'default'; cfg.temp = Math.min(1.5, Math.max(0, +cfg.temp || 0.7));
  let sizes = {}, speed = '', wopt = { tone: 'Friendly', len: 'Medium', emoji: false };
  const gb = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB';
  const sysText = () => (cfg.persona === 'custom' ? (cfg.custom || '').trim().slice(0, 600) || PERSONAS.default[1] : PERSONAS[cfg.persona][1]);
  const sugHTML = () => '<div class="ol-sug"><b>Models to try (free)</b>' + SUGGEST.map(m => '<div><span><code>ollama pull ' + m[0] + '</code><small>' + m[1] + '</small></span><button type="button" class="sbtn" data-ol="copycmd" data-t="ollama pull ' + m[0] + '">Copy</button></div>').join('') + '<small>Run the command in a terminal, then press Refresh. Skip any name ending in cloud.</small></div>';
  let msgs = cfg.save ? (jget(KC, []) || []).filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(-MAXMSG) : [];
  const BMODELS = [['Llama-3.2-1B-Instruct-q4f16_1-MLC', 'Llama 3.2 · 1B (small, recommended)', 'about 0.9 GB'], ['Qwen2.5-0.5B-Instruct-q4f16_1-MLC', 'Qwen 2.5 · 0.5B (tiny and fastest, weakest answers)', 'about 1 GB'], ['Qwen2.5-1.5B-Instruct-q4f16_1-MLC', 'Qwen 2.5 · 1.5B (better answers)', 'about 1.6 GB'], ['Llama-3.2-3B-Instruct-q4f16_1-MLC', 'Llama 3.2 · 3B (best, needs a strong graphics chip)', 'about 2.3 GB']];
  const bi = { status: 'idle', pct: 0, text: '', engine: null, msg: '' };
  const gpuOk = () => { try { return !!(navigator && navigator.gpu); } catch (e) { return false; } };
  if (cfg.engine !== 'builtin' && cfg.engine !== 'ollama') cfg.engine = gpuOk() ? 'builtin' : 'ollama';
  if (!BMODELS.some(m => m[0] === cfg.bmodel)) cfg.bmodel = BMODELS[0][0];
  const isB = () => cfg.engine === 'builtin';
  /* Crash guard (V14.6.1): a phone can run out of memory while loading the AI and the browser kills the tab. We leave a note before loading
     and remove it when the AI works or the page closes normally. If the note is still there next time, we do NOT start the AI by ourselves. */
  const TRY = 'rex1406_bi_try';
  const phone = (() => { try { return (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820) || (navigator.deviceMemory && navigator.deviceMemory <= 4); } catch (e) { return false; } })();
  if (phone && cfg.auto === undefined) cfg.auto = false;
  if (phone && !cfg.bready) cfg.bmodel = BMODELS[1][0];
  let crashed = null;
  try { const t = localStorage.getItem(TRY); if (t) { crashed = t.split('|')[1] || ''; localStorage.removeItem(TRY); } } catch (e) { /* ignore */ }
  if (crashed) { cfg.auto = false; if (cfg.bmodel !== BMODELS[1][0]) cfg.bmodel = BMODELS[1][0]; cfg.bready = ''; jset(KS, cfg); }
  const tryOn = () => { try { localStorage.setItem(TRY, Date.now() + '|' + cfg.bmodel); } catch (e) { /* ignore */ } };
  const tryOff = () => { try { localStorage.removeItem(TRY); } catch (e) { /* ignore */ } };
  window.addEventListener('pagehide', tryOff);
  const canRun = () => isB() ? bi.status === 'ready' : !!cfg.model;
  let libP = null;
  const loadLib = () => libP || (libP = import('../lib/web-llm.js').catch(e => { libP = null; throw e; }));
  const friendly = e => { const m = String((e && e.message) || e || ''); return /out of memory|device was lost|DeviceLost|OOM/i.test(m) ? 'Your graphics memory ran out. Pick a smaller model and try again.' : /quota|storage|space/i.test(m) ? 'There is not enough free disk space in this browser to save the model. Free some space or pick a smaller model.' : /Failed to fetch|NetworkError|Load failed|network/i.test(m) ? 'Could not download the model. Check your internet connection and try again.' : /WebGPU|adapter/i.test(m) ? 'This browser or computer could not start WebGPU. Try Chrome or Edge on a computer, or use Ollama instead.' : (m || 'Something went wrong.'); };
  async function biStart() {
    if (bi.status === 'loading') return;
    if (!gpuOk()) { bi.status = 'error'; bi.msg = friendly('WebGPU'); paint(); return; }
    bi.status = 'loading'; bi.pct = 0; bi.text = 'Starting…'; bi.msg = ''; tryOn(); paint();
    try {
      let ad = null; try { ad = await navigator.gpu.requestAdapter(); } catch (e) { ad = null; }
      if (!ad) throw new Error('WebGPU adapter not available');
      const lib = await loadLib();
      if (bi.engine) { try { await bi.engine.unload(); } catch (e) { /* ignore */ } bi.engine = null; }
      bi.engine = await lib.CreateMLCEngine(cfg.bmodel, { initProgressCallback: p => { bi.pct = Math.round((p.progress || 0) * 100); bi.text = String(p.text || ''); const b = box(), bar = b && b.querySelector('#biBar'), tx = b && b.querySelector('#biTxt'); if (bar) bar.style.width = bi.pct + '%'; if (tx) tx.textContent = bi.pct + '% · ' + bi.text.slice(0, 110); const pb = b && b.querySelector('.ol-pb'); if (pb) pb.setAttribute('aria-valuenow', bi.pct); } }, phone ? { context_window_size: 1536 } : undefined);
      bi.status = 'ready'; cfg.bready = cfg.bmodel; saveCfg(); setTimeout(() => { if (bi.status === 'ready') tryOff(); }, 20000);
    } catch (e) { bi.status = 'error'; bi.msg = friendly(e); bi.engine = null; tryOff(); }
    paint();
  }
  async function biRemove() {
    try { const lib = await loadLib(); if (bi.engine) { try { await bi.engine.unload(); } catch (e) { /* ignore */ } bi.engine = null; } await lib.deleteModelAllInfoInCache(cfg.bmodel); bi.status = 'idle'; if (cfg.bready === cfg.bmodel) cfg.bready = ''; saveCfg(); say('Downloaded model removed. Disk space freed.'); } catch (e) { say('Could not remove it: ' + friendly(e), 'error'); }
    paint();
  }
  function biPanel() {
    const m = BMODELS.find(x => x[0] === cfg.bmodel) || BMODELS[0], cached = cfg.bready === m[0];
    if (!gpuOk()) return '<div class="ol-help"><b>This browser can\'t run the built-in AI.</b><p>It needs WebGPU. Try Chrome or Edge on a computer with a normal graphics chip, or switch to Ollama above.</p></div>';
    if (bi.status === 'loading') return '<div class="ol-help"><b>' + (cached ? 'Starting the AI…' : 'Downloading the AI (one time)…') + '</b><div class="ol-pb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + bi.pct + '"><i id="biBar" style="width:' + bi.pct + '%"></i></div><p class="ol-sm" id="biTxt">' + bi.pct + '% · ' + E(bi.text.slice(0, 110)) + '</p><p class="ol-sm">Keep this tab open. After this it is saved in your browser and starts fast.</p></div>';
    return '<div class="ol-help">' + (bi.status === 'error' ? '<p class="ol-err">⚠️ ' + E(bi.msg) + '</p>' : '') + (crashed ? '<p class="ol-err">⚠️ The AI did not finish last time. Your phone or browser probably ran out of memory, so Rex switched to the tiniest model and turned off auto-start. Tap the button to try again.</p>' : '') + (phone && !crashed ? '<p class="ol-sm">📱 Phones have little graphics memory, so the built-in AI can crash the page. Rex picked the tiniest model. A computer works much better.</p>' : '') + '<b>Built-in AI · no setup</b><p>Runs inside this page on your own graphics chip. Free, no account, and your questions never leave your device.</p>' +
      '<p><button type="button" class="btn btn-primary" data-ol="bstart">' + (cached ? '▶ Start' : '⬇ Download &amp; start (' + m[2] + ', one time)') + '</button></p>' +
      (cached ? '' : '<p class="ol-sm">The download uses your internet data once. Use Wi-Fi if your plan is limited. Answers from small models can be wrong, so check anything important.</p>') + '</div>';
  }
  const EXT = [];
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
      const j = await r.json(); sizes = {}; (j.models || []).forEach(m => { if (m && m.name) sizes[m.name] = +m.size || 0; }); models = (j.models || []).map(m => m.name).filter(Boolean).sort();
      online = true;
      if (!models.includes(cfg.model)) { cfg.model = models[0] || ''; saveCfg(); }
    } catch (e) { online = false; models = []; err = ''; }
    paint();
  }

  /* tiny safe formatter: escape first, then ```code```, `code`, **bold**, line breaks */
  function fmt(t) {
    let h = E(t).replace(/```(?:[a-zA-Z0-9]*)\n?([\s\S]*?)```/g, (m, c) => '<pre class="ol-code">' + c.replace(/\n$/, '') + '</pre>');
    return h.split(/(<pre[\s\S]*?<\/pre>)/).map(part => {
      if (part.indexOf('<pre') === 0) return part;
      return part.replace(/^#{1,4} +(.+)$/gm, '<b>$1</b>').replace(/^\s*[-*] +(.+)$/gm, '• $1').replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    }).join('');
  }

  function setupHTML() {
    const o = location.origin && location.origin !== 'null' ? location.origin : 'https://YOUR-NAME.github.io';
    return '<div class="ol-help"><b>Ollama was not found at ' + E(host()) + '</b><p>Rex can\'t reach it yet. Check these in order:</p><ol>' +
      '<li><b>Is Ollama running?</b> Open the Ollama app, or run <code>ollama serve</code> in a terminal.</li>' +
      '<li><b>Do you have a model?</b> Run <code>ollama pull llama3.2</code> (about 2 GB, free). More choices are in Settings once you connect.</li>' +
      '<li><b>Let Rex talk to it.</b> Ollama only accepts websites you allow. Allow this one, then restart Ollama:' +
      '<div class="ol-cmds"><small>Mac</small><code>launchctl setenv OLLAMA_ORIGINS "' + E(o) + '"</code><small>Windows (PowerShell)</small><code>setx OLLAMA_ORIGINS "' + E(o) + '"</code><small>Linux</small><code>OLLAMA_ORIGINS="' + E(o) + '" ollama serve</code></div></li></ol>' +
      '<p class="ol-sm">Safari and phones often block pages from talking to localhost. Chrome, Edge and Firefox on the same computer work best.</p>' + (err ? '<p class="ol-err">' + E(err) + '</p>' : '') + '</div>';
  }

  function paint() {
    const el = box(); if (!el) return;
    const keep = el.querySelector('#olIn'), draft = keep ? keep.value : '', wq = el.querySelector('#olWq'), wdraft = wq ? wq.value : '';
    const ready = isB() ? bi.status === 'ready' : online;
    const bm = BMODELS.find(x => x[0] === cfg.bmodel) || BMODELS[0];
    const st = isB() ? (bi.status === 'ready' ? '<span class="ol-dot on"></span>Ready · ' + E(bm[1].split(' (')[0]) : bi.status === 'loading' ? '<span class="ol-dot wait"></span>Starting…' : bi.status === 'error' ? '<span class="ol-dot off"></span>Problem' : '<span class="ol-dot wait"></span>Not started') : online === null ? '<span class="ol-dot wait"></span>Checking…' : online ? '<span class="ol-dot on"></span>Connected · ' + models.length + ' model' + (models.length === 1 ? '' : 's') : '<span class="ol-dot off"></span>Not connected';
    const opts = models.map(m => '<option value="' + E(m) + '"' + (m === cfg.model ? ' selected' : '') + '>' + E(m) + (sizes[m] ? ' (' + gb(sizes[m]) + ')' : '') + '</option>').join('');
    let body;
    const bodyFor = () => { const x = EXT.find(t => t.id === tab); return tab === 'write' ? writerHTML() : x ? x.render() : chatHTML(); };
    if (isB()) body = bi.status === 'ready' ? bodyFor() : biPanel();
    else if (online === false) body = setupHTML();
    else if (online && !models.length) body = '<div class="ol-help"><b>Connected, but no models yet.</b><p>Download one (free), then press Refresh.</p>' + sugHTML() + '</div>';
    else body = bodyFor();
    el.innerHTML = '<div class="card ol"><div class="ol-top"><div><small>Runs on your own computer · free · nothing leaves it</small></div><div class="ol-st">' + st + '</div></div>' +
      '<div class="ol-ctl"><div class="ol-eng" role="radiogroup" aria-label="AI engine"><button type="button" role="radio" aria-checked="' + isB() + '" class="' + (isB() ? 'on' : '') + '" data-ol="eng-builtin">⚡ Built-in</button><button type="button" role="radio" aria-checked="' + !isB() + '" class="' + (!isB() ? 'on' : '') + '" data-ol="eng-ollama">🦙 Ollama</button></div>' +
      (isB() ? '<div class="ol-bar"><select id="biModel" aria-label="Built-in model"' + (bi.status === 'loading' ? ' disabled' : '') + '>' + BMODELS.map(m => '<option value="' + m[0] + '"' + (m[0] === cfg.bmodel ? ' selected' : '') + '>' + E(m[1]) + '</option>').join('') + '</select><button type="button" class="sbtn" data-ol="cfg" aria-label="Settings" title="Settings" aria-expanded="false">⚙️</button></div>' : '<div class="ol-bar"><select id="olModel" aria-label="Model"' + (models.length ? '' : ' disabled') + '>' + (opts || '<option>No models</option>') + '</select><button type="button" class="sbtn" data-ol="refresh">🔄 Refresh</button><button type="button" class="sbtn" data-ol="cfg" aria-label="Settings" title="Settings" aria-expanded="false">⚙️</button></div>') + '</div>' +
      '<div class="ol-cfg" id="olCfg" hidden>' + (isB() ? '' : '<label>Ollama address<input id="olHost" value="' + E(cfg.host) + '" spellcheck="false" autocomplete="off"></label>') + '<label>Style of answers<select id="olPersona">' + Object.keys(PERSONAS).map(k => '<option value="' + k + '"' + (k === cfg.persona ? ' selected' : '') + '>' + PERSONAS[k][0] + '</option>').join('') + '</select></label><label id="olCustWrap"' + (cfg.persona === 'custom' ? '' : ' hidden') + '>Your instructions<textarea id="olCust" rows="3" maxlength="600" placeholder="Example: You are a pirate. Answer like a pirate.">' + E(cfg.custom) + '</textarea></label><label>Creativity: <span id="olTv">' + cfg.temp.toFixed(1) + '</span><input type="range" id="olTemp" min="0" max="1.5" step="0.1" value="' + cfg.temp + '"><small>Low is careful and steady. High is more creative and more random.</small></label>' + (isB() ? '<label class="ol-chk"><input type="checkbox" id="olAuto"' + (cfg.auto !== false ? ' checked' : '') + '> Start the AI by itself when I open this page (after the first download)</label>' : '') + '<label class="ol-chk"><input type="checkbox" id="olSave"' + (cfg.save ? ' checked' : '') + '> Save chats on this device</label><button type="button" class="sbtn" data-ol="apply">' + (isB() ? 'Save' : 'Save &amp; reconnect') + '</button>' + (isB() ? '<button type="button" class="sbtn" data-ol="bremove">🗑 Remove downloaded model (free up disk space)</button>' : sugHTML()) + '</div>' +
      (ready ? '<div class="ol-tabs" role="tablist"><button type="button" role="tab" aria-selected="' + (tab === 'chat') + '" data-ol="tab-chat" class="' + (tab === 'chat' ? 'on' : '') + '">💬 Chat</button><button type="button" role="tab" aria-selected="' + (tab === 'write') + '" data-ol="tab-write" class="' + (tab === 'write' ? 'on' : '') + '">✍️ Message writer</button>' + EXT.map(x => '<button type="button" role="tab" aria-selected="' + (tab === x.id) + '" data-ol="tab-' + x.id + '" class="' + (tab === x.id ? 'on' : '') + '">' + x.label + '</button>').join('') + '</div>' : '') + body + '</div>';
    const n = el.querySelector('#olIn'); if (n && draft) n.value = draft; const w = el.querySelector('#olWq'); if (w && wdraft) w.value = wdraft;
    const log = el.querySelector('#olLog'); if (log && msgs.length) log.scrollTop = log.scrollHeight;
  }

  function chatHTML() {
    const chips = ['Write a friendly Discord welcome message', 'Explain what a Discord webhook is', 'Give me 5 ideas for a server event', 'Help me fix a webhook error'];
    const log = msgs.length ? msgs.map((m, i) => '<div class="ol-m ' + m.role + '"><span class="ol-av" aria-hidden="true">' + (m.role === 'user' ? '🙂' : '🤖') + '</span><div class="ol-bd"><b>' + (m.role === 'user' ? 'You' : 'AI') + '</b><div class="ol-tx">' + (busy && !m.content && i === msgs.length - 1 ? '<span class="ol-typing" aria-label="Thinking"><i></i><i></i><i></i></span><small class="ol-sm"> The first answer can take a while while the model loads.</small>' : fmt(m.content)) + '</div>' + (m.role === 'assistant' && m.content && !(busy && i === msgs.length - 1) ? '<span class="ol-mb"><button type="button" class="sbtn" data-ol="copy" data-i="' + i + '">Copy</button><button type="button" class="sbtn" data-ol="tobuilder" data-i="' + i + '">Use in builder</button>' + (i === msgs.length - 1 ? '<button type="button" class="sbtn" data-ol="regen">🔁 Regenerate</button>' + (speed ? '<small class="ol-sp">' + E(speed) + '</small>' : '') : '') + '</span>' : '') + '</div></div>').join('') : '<div class="ol-empty"><div class="ol-hero" aria-hidden="true">🤖</div><h3>How can I help?</h3><p>Ask a question, or start with one of these.</p><button type="button" class="ol-chip pri" data-ol="chipb">✨ Improve the message in my builder</button><div class="ol-chips">' + chips.map(c => '<button type="button" class="ol-chip" data-ol="chip" data-t="' + E(c) + '">' + E(c) + '</button>').join('') + '</div></div>';
    return '<div class="ol-log" id="olLog" aria-live="polite">' + log + '</div><div class="ol-in"><textarea id="olIn" rows="2" maxlength="4000" placeholder="Ask a question…  (Enter to send, Shift+Enter for a new line)" aria-label="Your question"></textarea>' +
      (busy ? '<button type="button" class="ol-send stop" data-ol="stop" aria-label="Stop">■</button>' : '<button type="button" class="ol-send" data-ol="send" aria-label="Send">↑</button>') + '</div>' +
      '<div class="ol-foot"><span><button type="button" class="sbtn" data-ol="new">🗑 New chat</button> <button type="button" class="sbtn" data-ol="export"' + (msgs.length ? '' : ' disabled') + '>⬇ Save chat as text</button></span><small>Small local models can make mistakes. Check anything important.</small></div>';
  }

  function writerHTML() {
    const d = lastDraft;
    return '<div class="ol-w"><p class="ol-sm">Describe the message you want. Rex asks your model for a title, a description and a message, then puts them in the Webhook Builder. You review it before anything is sent.</p>' +
      '<textarea id="olWq" rows="3" maxlength="600" placeholder="Example: A friendly announcement for our Friday movie night, 8 PM, bring snacks"></textarea>' +
      '<div class="ol-row"><label>Tone <select id="olTone">' + ['Friendly', 'Excited', 'Professional', 'Funny', 'Short and simple'].map(t => '<option' + (t === wopt.tone ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label><label>Length <select id="olLen">' + ['Short', 'Medium', 'Long'].map(t => '<option' + (t === wopt.len ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label><label class="ol-chk"><input type="checkbox" id="olEmo"' + (wopt.emoji ? ' checked' : '') + '> Emojis</label>' + (busy ? '<button type="button" class="btn" data-ol="stop">⏹ Stop</button>' : '<button type="button" class="btn btn-primary" data-ol="write">✨ Write it</button>') + '</div>' +
      (d ? '<div class="ol-draft"><h4>Draft</h4><label>Title <small class="ol-cnt" data-for="odT" data-max="256">' + d.title.length + ' / 256</small><input id="odT" value="' + E(d.title) + '" maxlength="256"></label><label>Description <small class="ol-cnt" data-for="odD" data-max="4096">' + d.description.length + ' / 4096</small><textarea id="odD" rows="5" maxlength="4096">' + E(d.description) + '</textarea></label><label>Message above the embed <small class="ol-cnt" data-for="odC" data-max="2000">' + d.content.length + ' / 2000</small><textarea id="odC" rows="2" maxlength="2000">' + E(d.content) + '</textarea></label><div class="ol-row ol-ref"><small>Tweak it:</small><button type="button" class="sbtn" data-ol="refine" data-t="Make it shorter.">Shorter</button><button type="button" class="sbtn" data-ol="refine" data-t="Make it longer with a bit more detail.">Longer</button><button type="button" class="sbtn" data-ol="refine" data-t="Add fitting emojis.">More emojis</button><button type="button" class="sbtn" data-ol="refine" data-t="Make it more formal and professional.">More formal</button><button type="button" class="sbtn" data-ol="refine" data-t="Make it more fun and playful.">More fun</button></div><div class="ol-row"><button type="button" class="btn btn-primary" data-ol="send-builder">Open in Webhook Builder</button><button type="button" class="sbtn" data-ol="write">🔁 Try again</button></div></div>' : '') + '</div>';
  }

  async function stream(messages, onTok, opts) {
    const I = window.RexIsland; try { if (I) I.show({ id: 'ai', icon: '✨', title: 'AI is thinking', sub: 'Writing an answer', spin: true, prio: 1 }); } catch (e) { /* ignore */ }
    try { return await stream0(messages, onTok, opts); } finally { try { if (I) I.end('ai'); } catch (e) { /* ignore */ } if (isB()) await sleepAI(); }
  }
  async function stream0(messages, onTok, opts) {
    if (isB()) {
      if (bi.status !== 'ready') throw new Error('The built-in AI is not started yet.'); const eng = bi.engine || await wake();
      ctrl = { abort() { try { eng.interruptGenerate(); } catch (e) { /* ignore */ } } }; speed = '';
      const it = await eng.chat.completions.create(Object.assign({ messages, stream: true, temperature: (opts && opts.temp != null) ? opts.temp : cfg.temp, stream_options: { include_usage: true } }, phone ? { max_tokens: 350 } : {}));
      tryOn(); let all = ''; for await (const ch of it) { const t = ch.choices && ch.choices[0] && ch.choices[0].delta && ch.choices[0].delta.content; if (t) { all += t; if (onTok) onTok(all); } const x = ch.usage && ch.usage.extra; if (x && x.decode_tokens_per_s) speed = x.decode_tokens_per_s.toFixed(1) + ' tokens per second'; }
      tryOff(); return all;
    }
    ctrl = new AbortController();
    const body = Object.assign({ model: cfg.model, messages, stream: !(opts && opts.json), options: { temperature: (opts && opts.temp != null) ? opts.temp : cfg.temp } }, opts && opts.json ? { format: 'json' } : {});
    speed = '';
    const r = await fetch(host() + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal });
    if (!r.ok) { let t = ''; try { t = (await r.json()).error || ''; } catch (e) { /* ignore */ } throw new Error(t || 'Ollama answered with HTTP ' + r.status); }
    if (opts && opts.json) { const j = await r.json(); return (j.message && j.message.content) || ''; }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', all = '';
    for (;;) {
      const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue; try { const j = JSON.parse(line); if (j.error) throw new Error(j.error); const t = j.message && j.message.content; if (t) { all += t; if (onTok) onTok(all); } if (j.done && j.eval_count && j.eval_duration) speed = (j.eval_count / (j.eval_duration / 1e9)).toFixed(1) + ' tokens per second'; } catch (e) { if (e.message && !/JSON/.test(e.message)) throw e; } }
    }
    return all;
  }

  async function send(text) {
    text = String(text || '').trim(); if (!text || busy || !canRun()) return;
    msgs.push({ role: 'user', content: text }); msgs.push({ role: 'assistant', content: '' }); busy = true; saveChat(); paint();
    const idx = msgs.length - 1;
    const hist = [{ role: 'system', content: sysText() }].concat(msgs.slice(0, idx).slice(phone ? -4 : -20));
    try {
      let lastP = 0; await stream(hist, all => { msgs[idx].content = all; if (phone && Date.now() - lastP < 160) return; lastP = Date.now(); const log = box() && box().querySelector('#olLog'); if (log) { const last = log.lastElementChild; if (last) { const tx = last.querySelector('.ol-tx'); if (tx) tx.innerHTML = fmt(all); } log.scrollTop = log.scrollHeight; } });
      if (!msgs[idx].content) msgs[idx].content = '(No answer came back. Try again or pick another model.)'; if (phone) await new Promise(r => setTimeout(r, 200));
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
  async function write(refine) {
    const q = box().querySelector('#olWq'), tone = box().querySelector('#olTone'), len = box().querySelector('#olLen'), emo = box().querySelector('#olEmo'); const ask = q ? q.value.trim() : '';
    if (tone) wopt.tone = tone.value; if (len) wopt.len = len.value; if (emo) wopt.emoji = emo.checked;
    const edT = box().querySelector('#odT'); if (refine && edT) lastDraft = { title: edT.value, description: (box().querySelector('#odD') || {}).value || '', content: (box().querySelector('#odC') || {}).value || '' };
    if (!ask) { say('Describe the message first.', 'info'); return; } if (busy || !canRun()) return;
    busy = true; paint(); const q2 = box().querySelector('#olWq'); if (q2) q2.value = ask;
    const sys = 'You write Discord announcements. Reply with ONLY a JSON object with exactly these keys: "title" (short, under 80 characters), "description" (the main text, can use Discord markdown like **bold** and line breaks as \\n, under 1500 characters), "content" (one short line to show above the embed, may be empty). Do not add any other text.';
    try {
      const out = await stream([{ role: 'system', content: sys }, { role: 'user', content: 'Tone: ' + wopt.tone + '. Length: ' + wopt.len + (wopt.len === 'Short' ? ' (about 2 sentences)' : wopt.len === 'Long' ? ' (a few short paragraphs)' : ' (one short paragraph)') + '. ' + (wopt.emoji ? 'Use a few fitting emojis.' : 'Do not use emojis.') + ' Request: ' + ask + (refine && lastDraft ? '\nCurrent draft: ' + JSON.stringify(lastDraft) + '\nChange it like this and keep the same JSON keys: ' + refine : '') }], null, { json: true, temp: Math.max(cfg.temp, 0.5) });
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
    else if (k === 'apply') { const hh = box().querySelector('#olHost'); if (hh) cfg.host = hh.value.trim() || 'http://localhost:11434'; cfg.save = box().querySelector('#olSave').checked; const au = box().querySelector('#olAuto'); if (au) cfg.auto = au.checked; cfg.persona = box().querySelector('#olPersona').value; cfg.custom = box().querySelector('#olCust').value.slice(0, 600); cfg.temp = +box().querySelector('#olTemp').value; saveCfg(); saveChat(); if (isB()) paint(); else ping(); }
    else if (k.indexOf('tab-') === 0) { tab = k.slice(4); paint(); }
    else if (k === 'send') { const n = box().querySelector('#olIn'); const v = n.value; n.value = ''; send(v); }
    else if (k === 'chip') send(b.dataset.t);
    else if (k === 'chipb') { const g = id => ((document.querySelector(id) || {}).value || '').trim(); const t = g('#eTitle'), d = g('#eDesc'), m = g('#message'); if (!t && !d && !m) { say('Your builder is empty. Write something there first.', 'info'); return; } send('Improve this Discord message. Keep the meaning, make it clearer and friendlier, and keep Discord formatting. Reply with the improved text only.\n\n' + (m ? 'Message: ' + m.slice(0, 1500) + '\n' : '') + (t ? 'Title: ' + t.slice(0, 250) + '\n' : '') + (d ? 'Description: ' + d.slice(0, 2500) : '')); }
    else if (k === 'stop') { if (ctrl) ctrl.abort(); }
    else if (k === 'new') { if (ctrl) ctrl.abort(); msgs = []; busy = false; saveChat(); paint(); }
    else if (k === 'copy') { const m = msgs[+b.dataset.i]; if (m) { try { navigator.clipboard.writeText(m.content).then(() => say('Copied.')); } catch (er) { say('Could not copy.', 'error'); } } }
    else if (k === 'tobuilder') { const m = msgs[+b.dataset.i]; if (m) { try { loadBuilder({ content: m.content.slice(0, 2000), embedOn: false, embed: {} }); showView('builder'); say('Loaded into the builder.'); } catch (er) { say('Could not open the builder.', 'error'); } } }
    else if (k === 'write') write();
    else if (k === 'eng-builtin' || k === 'eng-ollama') { if (busy) return; cfg.engine = k === 'eng-builtin' ? 'builtin' : 'ollama'; saveCfg(); paint(); if (!isB()) ping(); }
    else if (k === 'bstart') biStart();
    else if (k === 'bremove') biRemove();
    else if (k === 'refine') write(b.dataset.t);
    else if (k === 'regen') { if (busy) return; msgs.pop(); const u = msgs.pop(); if (u) send(u.content); }
    else if (k === 'copycmd') { try { navigator.clipboard.writeText(b.dataset.t).then(() => say('Copied. Paste it into a terminal.')); } catch (er) { say('Could not copy.', 'error'); } }
    else if (k === 'export') { const t = msgs.map(m => (m.role === 'user' ? 'You: ' : 'AI: ') + m.content).join('\n\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' })); a.download = 'rex-ollama-chat.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('Chat saved as text.'); }
    else if (k === 'send-builder') { const g = id => (box().querySelector(id) || {}).value || ''; toBuilder({ title: g('#odT'), description: g('#odD'), content: g('#odC') }); }
  }
  function onKey(e) { if (e.target && e.target.id === 'olIn' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); const v = e.target.value; e.target.value = ''; send(v); } }
  function onChange(e) { const t = e.target; if (t && t.id === 'olModel') { cfg.model = t.value; saveCfg(); } else if (t && t.id === 'biModel') { cfg.bmodel = t.value; saveCfg(); if (bi.engine) { try { bi.engine.unload(); } catch (er) { /* ignore */ } bi.engine = null; } bi.status = 'idle'; paint(); } else if (t && t.id === 'olPersona') { const w = box().querySelector('#olCustWrap'); if (w) w.hidden = t.value !== 'custom'; } }
  function onInput(e) { const t = e.target; if (t && t.id === 'olIn') { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 170) + 'px'; } if (t && t.dataset === undefined) return; if (t && /^od[TDC]$/.test(t.id)) { const c = box().querySelector('.ol-cnt[data-for=' + t.id + ']'); if (c) c.textContent = t.value.length + ' / ' + c.dataset.max; } if (e.target && e.target.id === 'olTemp') { const v = box().querySelector('#olTv'); if (v) v.textContent = (+e.target.value).toFixed(1); } }

  let wired = false;
  function open() {
    const el = box(); if (!el) return;
    if (!wired) { wired = true; el.addEventListener('click', onClick); el.addEventListener('keydown', onKey); el.addEventListener('change', onChange); el.addEventListener('input', onInput); }
    paint(); if (!isB()) ping(); else if (bi.status === 'idle' && cfg.auto !== false && cfg.bready === cfg.bmodel) biStart();
  }
  try { if (typeof views === 'object') views.ollama = ['Ask AI', 'Chat and write messages with an AI on your own computer']; } catch (e) { /* ignore */ }
  const prev = window.showView;
  if (typeof prev === 'function') window.showView = function (n) { const r = prev.apply(this, arguments); try { if (n === 'ollama') open(); } catch (e) { console.error('Ollama view', e); } return r; };
  try { if (typeof COMMANDS !== 'undefined' && !COMMANDS.some(c => c.name === 'Ask Ollama')) COMMANDS.push({ name: 'Ask AI', run: () => showView('ollama') }, { name: 'Ask Ollama', run: () => showView('ollama') }, { name: 'Write a message with Ollama', run: () => { tab = 'write'; showView('ollama'); } }); } catch (e) { /* ignore */ }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ollama-write]'); if (b) { e.preventDefault(); tab = 'write'; showView('ollama'); } });
  /* V14.11.1 phones: the AI is put to sleep (graphics memory freed) after every answer and woken from the saved copy for the next question.
     This stops memory from piling up, which is what made the phone crash after one or two answers. */
  let waking = null;
  async function wake() {
    if (bi.engine) return bi.engine; if (waking) return waking;
    waking = (async () => {
      const I = window.RexIsland; try { if (I) I.show({ id: 'wake', icon: '😴', title: 'Waking the AI', sub: 'A few seconds', spin: true, prio: 2 }); } catch (e) { /* ignore */ }
      try { tryOn(); const lib = await loadLib(); bi.engine = await lib.CreateMLCEngine(cfg.bmodel, {}, { context_window_size: 1536 }); return bi.engine; }
      finally { waking = null; try { if (I) I.end('wake'); } catch (e) { /* ignore */ } }
    })();
    return waking;
  }
  async function sleepAI() { if (!phone || !bi.engine) return; const e = bi.engine; bi.engine = null; try { await e.unload(); } catch (er) { /* ignore */ } tryOff(); }
  /* small API for other Rex modules (V14.8.0): ensure() makes sure an engine is ready, ask() runs one prompt and returns the text */
  async function ensure() {
    if (isB()) { if (bi.status === 'ready') return true; if (bi.status === 'idle' && cfg.bready === cfg.bmodel && gpuOk()) { say('Starting the AI…', 'info'); await biStart(); if (bi.status === 'ready') return true; } }
    else { if (online !== true) await ping(); if (online && cfg.model) return true; }
    say('Start the AI first on the Ask AI page.', 'info'); try { showView('ollama'); } catch (e) { /* ignore */ } return false;
  }
  async function ask(messages, opts) {
    if (busy) throw new Error('The AI is busy with another answer. Wait a moment and try again.');
    busy = true;
    try { return String(await stream(messages, null, opts || {}) || ''); }
    catch (e) { throw new Error(/Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Lost the connection to Ollama. Is it still running?' : e.message); }
    finally { busy = false; ctrl = null; }
  }
  window.RexOllama = { ensure, ask, fmt, addTab: t => { if (t && t.id && !EXT.some(x => x.id === t.id)) EXT.push(t); }, repaint: paint, setTab: id => { tab = id; paint(); }, biStart, open, ping, state: () => ({ cfg, online, models, tab, bi }), parseDraft };
})();
