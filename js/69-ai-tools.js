/* Project Rex Center V14.8.0 · AI tools (free, local). Uses the same Built-in or Ollama engine as the Ask AI page. Nothing leaves your device.
   1) Rex helper tab   2) Fix-it buttons in the Webhook Builder   3) Say-it-in-words in the Schedule box (date words are read by Rex itself, AI only as backup)
   4) Server helpers tab (rules, welcome, FAQ, event, poll, roles, giveaway)   5) Fun tab (gift ideas, Secret Santa notes, story scenes). You always review the result first. */
(function () {
  'use strict';
  const AI = () => window.RexOllama;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (m, t) => { try { toast(m, t || 'success'); } catch (e) { /* ignore */ } };
  const SYS = 'You are a careful, friendly assistant inside Project Rex Center, a free Discord webhook dashboard. Follow the requested format exactly. Never invent links, prices or facts about real people.';
  const clean = t => String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^```[a-z]*\n?|\n?```$/g, '').trim();
  const unquote = t => { t = clean(t); const m = t.match(/^["“](.*)["”]$/s); return m ? m[1].trim() : t; };
  async function run(btn, fn) {
    if (!AI() || btn.disabled) return; const old = btn.innerHTML;
    if (!(await AI().ensure())) return;
    btn.disabled = true; btn.innerHTML = '⏳ Working…';
    try { await fn(); } catch (e) { say(e && e.message ? e.message : 'Something went wrong.', 'error'); }
    btn.disabled = false; btn.innerHTML = old;
  }
  const openPage = id => { try { if (/^act:/.test(id)) { const b = document.querySelector('[data-act="' + id.slice(4) + '"]'); if (b) { b.click(); return; } } showView(id); } catch (e) { /* ignore */ } };
  const toBuilder = text => { try { text = String(text || '').trim(); if (!text) return; const big = text.length > 1900; loadBuilder(big ? { content: '', embedOn: true, embed: { title: '', description: text.slice(0, 4096), color: '#43a9ff' } } : { content: text, embedOn: false, embed: {} }); showView('builder'); say('Loaded into the builder. Review it, then send.'); } catch (e) { say('Could not open the builder.', 'error'); } };
  const copy = t => { try { navigator.clipboard.writeText(t).then(() => say('Copied.')); } catch (e) { say('Could not copy.', 'error'); } };

  /* ---------- 1) Rex helper ---------- */
  function catalog() { try { return RexNav.catalog().filter(x => x && x.id && x.label); } catch (e) { return []; } }
  function pickPages(q) {
    const cat = catalog(), w = String(q).toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 2);
    const sc = cat.map(x => { const h = (x.label + ' ' + x.id + ' ' + (x.group || '')).toLowerCase(); return [w.reduce((n, k) => n + (h.indexOf(k) >= 0 ? 1 : 0), 0), x]; });
    sc.sort((a, b) => b[0] - a[0]); return sc.slice(0, 16).map(x => x[1]);
  }
  async function helper(btn) {
    const q = (document.getElementById('aiHq') || {}).value || ''; if (!q.trim()) { say('Type your question first.', 'info'); return; }
    const pages = pickPages(q), list = pages.map(p => p.id + ' = ' + p.label).join('\n');
    await run(btn, async () => {
      const out = clean(await AI().ask([{ role: 'system', content: 'You help people use Project Rex Center, a free Discord webhook dashboard that runs in the browser. These are real pages:\n' + list + '\n\nAnswer the question in at most 4 short, plain sentences. Only mention pages from the list. On the LAST line write exactly "PAGE: <id>" using the best id from the list, or "PAGE: none".' }, { role: 'user', content: q.slice(0, 400) }], { temp: 0.2 }));
      const m = out.match(/PAGE:\s*([^\s]+)\s*$/i), id = m && pages.some(p => p.id === m[1]) ? m[1] : '';
      const body = out.replace(/\n?PAGE:.*$/i, '').trim(), pg = pages.find(p => p.id === id);
      document.getElementById('aiHout').innerHTML = '<div class="ai-ans">' + AI().fmt(body || 'I am not sure. Try the search box (Ctrl+K).') + '</div>' + (pg ? '<button type="button" class="btn btn-primary" data-ai="go" data-id="' + E(pg.id) + '">Open ' + E(pg.label) + '</button>' : '') + '<p class="ol-sm">Small AIs can be wrong. If this misses, search with Ctrl+K.</p>';
    });
  }
  async function errs(btn) {
    let list = []; try { list = JSON.parse(localStorage.getItem('rex1905_errors') || '[]'); } catch (e) { list = []; }
    list = (Array.isArray(list) ? list : []).slice(-5).map(x => String((x && (x.msg || x.message)) || x).slice(0, 200));
    const o = document.getElementById('aiHout');
    if (!list.length) { o.innerHTML = '<div class="ai-ans">✅ No errors are saved. Rex looks healthy.</div>'; return; }
    await run(btn, async () => {
      const out = await AI().ask([{ role: 'system', content: SYS }, { role: 'user', content: 'Explain these app error messages in plain words for a beginner and give one simple fix for each. Keep it short.\n\n' + list.map((x, i) => (i + 1) + '. ' + x).join('\n') }], { temp: 0.2 });
      o.innerHTML = '<div class="ai-ans">' + AI().fmt(clean(out)) + '</div><p class="ol-sm">Based on your last ' + list.length + ' saved error' + (list.length > 1 ? 's' : '') + '. Data Health can also scan and fix things.</p>';
    });
  }

  /* ---------- 2) Fix-it buttons in the builder ---------- */
  const FIX = [['Fix spelling and grammar', 'Fix spelling and grammar only. Do not change the meaning or style.'], ['Make it shorter', 'Make it shorter but keep the key information.'], ['Make it longer', 'Make it a little longer with a bit more detail.'], ['Make it more fun', 'Make it more fun and playful.'], ['Make it more formal', 'Make it more formal and professional.'], ['Add emojis', 'Add a few fitting emojis.'], ['Translate to Spanish', 'Translate to Spanish.'], ['Translate to French', 'Translate to French.'], ['Translate to German', 'Translate to German.'], ['Translate to Portuguese', 'Translate to Portuguese.'], ['Translate to Italian', 'Translate to Italian.'], ['Translate to English', 'Translate to English.']];
  const FIELDS = [['message', 2000], ['eTitle', 256], ['eDesc', 4096]], prev = {};
  function injectFix() {
    FIELDS.forEach(([id]) => {
      const el = document.getElementById(id); if (!el || document.getElementById('aiFix-' + id)) return;
      const d = document.createElement('div'); d.className = 'ai-fix'; d.id = 'aiFix-' + id;
      d.innerHTML = '<button type="button" class="ai-tg" data-ai="fixtg" aria-expanded="false">✨ AI edit</button><span class="ai-fx" hidden><select aria-label="AI edit for ' + id + '">' + FIX.map((f, i) => '<option value="' + i + '">' + f[0] + '</option>').join('') + '</select><button type="button" class="sbtn" data-ai="fix" data-f="' + id + '">Apply</button></span><button type="button" class="sbtn" data-ai="fixundo" data-f="' + id + '" hidden>↩ Undo</button>';
      el.insertAdjacentElement('afterend', d);
    });
  }
  async function fix(btn) {
    const id = btn.dataset.f, el = document.getElementById(id), box = document.getElementById('aiFix-' + id); if (!el || !box) return;
    const val = el.value; if (!val.trim()) { say('Write something in that box first.', 'info'); return; }
    const f = FIX[+box.querySelector('select').value], max = FIELDS.find(x => x[0] === id)[1];
    await run(btn, async () => {
      const out = unquote(await AI().ask([{ role: 'system', content: 'You edit text for Discord messages. Reply with ONLY the edited text. No quotes, notes or explanations. Keep Discord formatting such as **bold**, line breaks and :emoji: codes. Keep @mentions and links exactly as they are.' }, { role: 'user', content: 'Task: ' + f[1] + '\n\nText:\n' + val }], { temp: 0.3 }));
      if (!out) throw new Error('The AI gave an empty answer. Try again.');
      prev[id] = val; el.value = out.slice(0, max); el.dispatchEvent(new Event('input', { bubbles: true }));
      const u = box.querySelector('[data-ai=fixundo]'); if (u) u.hidden = false; say('Done. Read it before you send. Undo is next to the button.');
    });
  }

  /* ---------- 3) Say it in words: Schedule ---------- */
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], DAY = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  function parseWhen(text, now) {
    const t = String(text).toLowerCase().replace(/\s+/g, ' ').trim(); let d = new Date(now), m, h = null, mi = 0, hasDay = false, usedDefault = false;
    if ((m = t.match(/\bin (\d+|an?|half an?) ?(minute|min|hour|hr|day|week)s?\b/))) { const n = /^an?$/.test(m[1]) ? 1 : /half/.test(m[1]) ? 0.5 : +m[1], u = m[2]; const ms = /^(minute|min)/.test(u) ? 60000 : /^(hour|hr)/.test(u) ? 3600000 : u === 'day' ? 86400000 : 604800000; return new Date(now.getTime() + n * ms); }
    if ((m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)/))) { h = +m[1] % 12 + (/^p/.test(m[3]) ? 12 : 0); mi = +(m[2] || 0); }
    else if ((m = t.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/))) { h = +m[1]; mi = +m[2]; }
    else if (/\bnoon\b/.test(t)) h = 12; else if (/\bmidnight\b/.test(t)) { h = 0; }
    if (/\btomorrow\b/.test(t)) { d.setDate(d.getDate() + 1); hasDay = true; }
    else if (/\b(today|tonight)\b/.test(t)) { hasDay = true; if (h === null && /tonight/.test(t)) h = 20; }
    else if ((m = t.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/)) && DAY.some(x => x.indexOf(m[1]) === 0)) { const want = DAY.findIndex(x => x.indexOf(m[1]) === 0); let add = (want - d.getDay() + 7) % 7; if (add === 0 && (/next/.test(t) || h === null)) add = 7; d.setDate(d.getDate() + add); hasDay = true; }
    else if ((m = t.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})\b/))) { d.setMonth(MON.indexOf(m[1]), +m[2]); if (d < now) d.setFullYear(d.getFullYear() + 1); hasDay = true; }
    else if ((m = t.match(/\b(\d{1,2})\/(\d{1,2})\b/))) { d.setMonth(+m[1] - 1, +m[2]); if (d < now) d.setFullYear(d.getFullYear() + 1); hasDay = true; }
    if (!hasDay && h === null) return null;
    if (h === null) { h = 9; mi = 0; usedDefault = true; }
    d.setHours(h, mi, 0, 0);
    if (!hasDay && d <= now) d.setDate(d.getDate() + 1);
    d._def = usedDefault; return d;
  }
  const local = d => { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  function injectSched() {
    const m = document.getElementById('schedModal'); if (!m || document.getElementById('aiSchQ')) return; const f = document.getElementById('schedWhen'); if (!f) return;
    const d = document.createElement('div'); d.className = 'field ai-sch'; d.innerHTML = '<div class="ai-row"><input id="aiSchQ" placeholder="✨ Or type it: Friday at 8 PM" maxlength="80" aria-label="Say the date and time in words"><button type="button" class="sbtn" data-ai="sched">Fill</button></div><small id="aiSchOut" class="ol-sm"></small>';
    f.closest('.field').insertAdjacentElement('beforebegin', d);
  }
  async function sched(btn) {
    const q = (document.getElementById('aiSchQ') || {}).value || '', out = document.getElementById('aiSchOut'), now = new Date(); if (!q.trim()) { say('Type when, like "Friday at 8 PM".', 'info'); return; }
    const put = (d, why) => { document.getElementById('schedWhen').value = local(d); out.textContent = '→ ' + d.toLocaleString([], { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + (why ? ' · ' + why : '') + (/\b(every|each|daily|weekly|monthly)\b/i.test(q) ? ' · Rex schedules one message at a time, so this is the next one.' : ''); };
    let d = parseWhen(q, now);
    if (d && d > now) { put(d, d._def ? 'no time given, so 9:00 AM' : ''); return; }
    if (!AI()) { out.textContent = 'I could not read that. Try "Friday at 8 PM".'; return; }
    await run(btn, async () => {
      const t = await AI().ask([{ role: 'system', content: 'Convert the phrase into one future date and time. Now is ' + now.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' (local time). Reply with ONLY JSON like {"when":"YYYY-MM-DDTHH:mm"}.' }, { role: 'user', content: q.slice(0, 80) }], { temp: 0.1 });
      let j = null; try { j = JSON.parse((t.match(/\{[\s\S]*\}/) || [''])[0]); } catch (e) { j = null; }
      const w = j && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(j.when || '') ? new Date(j.when) : null;
      if (!w || isNaN(w) || w <= now) { out.textContent = 'I could not work that out. Pick the date and time by hand below.'; return; }
      put(w, 'AI guess, please double-check');
    });
  }

  /* ---------- 4) + 5) generic generator cards ---------- */
  const TONE = '<label>Tone <select data-k="tone"><option>Friendly</option><option>Professional</option><option>Funny</option><option>Short and simple</option></select></label>';
  const DEFS = {
    rules: { t: '📜 Server rules', f: [['d', 'About your server (optional)', 'Gaming community, ages 13+, English']], tone: 1, p: v => 'Write a clear numbered list of 6 to 8 Discord server rules. Use **bold** for each rule name and one short line each. ' + (v.d ? 'Server: ' + v.d + '. ' : '') + 'Tone: ' + v.tone + '.' },
    welcome: { t: '👋 Welcome message', f: [['d', 'Server name and what it is about', 'Rex Crew, a community for webhook fans']], tone: 1, p: v => 'Write a short Discord welcome message for new members (under 120 words). ' + (v.d ? 'About: ' + v.d + '. ' : '') + 'Tone: ' + v.tone + '. Use a few emojis.' },
    faq: { t: '❓ FAQ', f: [['d', 'Topic and 3 to 5 questions', 'How do I get roles? How do I report someone?']], tone: 1, p: v => 'Write a short FAQ for a Discord server with these topics or questions: ' + (v.d || 'joining, roles, rules') + '. Format each as **Q:** and A: on separate lines. Tone: ' + v.tone + '. Do not invent specific names or links.' },
    event: { t: '🎉 Event announcement', f: [['d', 'What, when and where', 'Movie night Friday 8 PM in the voice channel']], tone: 1, p: v => 'Write a Discord event announcement (under 120 words) for: ' + (v.d || 'a community event') + '. Tone: ' + v.tone + '. Use a few emojis and one clear call to action. Only use details given.' },
    poll: { t: '🗳️ Poll', f: [['d', 'What to ask', 'Which game should we play on Saturday?']], tone: 0, p: v => 'Write a Discord poll for: ' + (v.d || 'our next event') + '. Give the question on the first line, then 4 options, each starting with a number emoji (1️⃣ 2️⃣ 3️⃣ 4️⃣). End with a short line asking people to react.' },
    roles: { t: '🎭 Role descriptions', f: [['d', 'Role names, comma separated', 'Member, Moderator, Event Host, VIP']], tone: 0, p: v => 'Write a one-sentence description for each of these Discord roles: ' + (v.d || 'Member, Moderator') + '. Put the role name in **bold** and use one line per role.' },
    giveaway: { t: '🎁 Giveaway', f: [['d', 'Prize and how to enter', 'A $10 gift card, react with 🎉, ends Sunday 6 PM']], tone: 1, p: v => 'Write a short Discord giveaway announcement (under 100 words) for: ' + (v.d || 'a prize') + '. Tone: ' + v.tone + '. Use a few emojis. Only use the details given.' },
    gift: { t: '🎁 Gift ideas', f: [['who', 'Who is it for?', 'Mom'], ['d', 'Interests', 'gardening, tea, mystery novels'], ['b', 'Budget in dollars', '25']], tone: 0, gift: 1, p: v => 'Suggest 6 gift ideas for ' + (v.who || 'a friend') + (v.d ? ' who likes ' + v.d : '') + (v.b ? ', each under $' + String(v.b).replace(/[^0-9.]/g, '') : '') + '. Give ONE idea per line in the form "Gift name | estimated price in dollars as a number". No other text.' },
    santa: { t: '🎅 Secret Santa note', f: [['who', 'Who gets it? (first name)', 'Sam'], ['d', 'A hint about them', 'loves hiking and bad puns']], tone: 0, p: v => 'Write a short, kind, anonymous Secret Santa note (under 60 words) for ' + (v.who || 'my friend') + (v.d ? ', who ' + v.d : '') + '. Do not reveal who the sender is. Style: a playful riddle with a hint, ending with 🎅.' },
    story: { t: '📖 Story scene', f: [['d', 'Characters and setting', 'Rex the fox finds a glowing door in the snow']], tone: 0, p: v => 'Write one short story scene (120 to 160 words) with a cozy Christmas mood about: ' + (v.d || 'a fox in the snow') + '. Keep it kid-friendly. End on a small cliffhanger.' }
  };
  const PICK = [['Server', ['rules', 'welcome', 'faq', 'event', 'poll', 'roles', 'giveaway']], ['Christmas', ['gift', 'santa', 'story']]]; let pickNow = 'rules';
  const gen = id => { const D = DEFS[id]; return '<div class="ai-card" data-g="' + id + '"><h4>' + D.t + '</h4>' + D.f.map(f => '<label>' + f[1] + '<input data-k="' + f[0] + '" placeholder="' + E(f[2]) + '" maxlength="200"></label>').join('') + (D.tone ? TONE : '') + '<button type="button" class="btn btn-primary" data-ai="gen" data-g="' + id + '">✨ Write it</button><div class="ai-out" hidden></div></div>'; };
  async function genRun(btn) {
    const id = btn.dataset.g, D = DEFS[id], card = btn.closest('.ai-card'), v = {};
    card.querySelectorAll('[data-k]').forEach(x => { v[x.dataset.k] = x.value.trim(); });
    await run(btn, async () => {
      const out = clean(await AI().ask([{ role: 'system', content: SYS + ' Use Discord markdown only where it fits.' }, { role: 'user', content: D.p(v) }], { temp: D.gift ? 0.6 : 0.7 }));
      if (!out) throw new Error('The AI gave an empty answer. Try again.');
      const o = card.querySelector('.ai-out'); o.hidden = false;
      let extra = '';
      if (D.gift) { const lines = out.split('\n').map(l => l.replace(/^[\s\d.\-*•)]+/, '').trim()).filter(l => l.length > 2).slice(0, 8); o.dataset.gifts = JSON.stringify(lines.map(l => { let p = l.split('|'); if (p.length < 2) { const m = l.match(/^(.+?)[\s\-–:]+\$?(\d+(?:\.\d+)?)\s*$/); if (m) p = [m[1], m[2]]; } const price = parseFloat(String(p[1] || '').replace(/[^0-9.]/g, '')); return { gift: p[0].replace(/\*\*/g, '').trim().slice(0, 60), price: isFinite(price) ? price : 0 }; })); o.dataset.who = v.who || 'Someone'; extra = '<button type="button" class="sbtn" data-ai="addgifts">➕ Add all to my Gift List</button>'; }
      o.innerHTML = '<textarea rows="' + (D.gift ? 6 : 8) + '" aria-label="Result">' + E(out) + '</textarea><div class="ai-row"><button type="button" class="sbtn" data-ai="copy">Copy</button>' + (D.gift ? '' : '<button type="button" class="sbtn" data-ai="tobuilder">Use in builder</button>') + extra + '<button type="button" class="sbtn" data-ai="gen" data-g="' + id + '">🔁 Try again</button></div><p class="ol-sm">Small AIs can be wrong. Read it before you use it.</p>';
    });
  }
  function addGifts(btn) {
    const o = btn.closest('.ai-out'); let items = []; try { items = JSON.parse(o.dataset.gifts || '[]'); } catch (e) { items = []; }
    let d = { budget: 0, items: [] }; try { const x = JSON.parse(localStorage.getItem('rex1403_gifts')); if (x) d = { budget: +x.budget || 0, items: Array.isArray(x.items) ? x.items : [] }; } catch (e) { /* ignore */ }
    const room = Math.max(0, 60 - d.items.length); items.slice(0, room).forEach(i => d.items.push({ who: o.dataset.who || 'Someone', gift: i.gift, price: i.price, got: false }));
    try { localStorage.setItem('rex1403_gifts', JSON.stringify(d)); } catch (e) { say('Could not save. Storage may be full.', 'error'); return; }
    try { if (window.RexXmas) RexXmas.paint(); } catch (e) { /* ignore */ }
    say(room ? 'Added ' + Math.min(items.length, room) + ' ideas to your Gift List (Home → Christmas card).' : 'Your Gift List is full (60).', room ? 'success' : 'info');
  }

  /* ---------- tabs ---------- */
  function register() {
    if (!AI()) return;
    AI().addTab({ id: 'help', label: '🧭 Rex help', render: () => '<div class="ai-x"><textarea id="aiHq" rows="2" maxlength="300" placeholder="Ask how to do something in Rex, like: How do I schedule a message?"></textarea><div class="ai-row"><button type="button" class="btn btn-primary" data-ai="help">🧭 Show me how</button><button type="button" class="sbtn" data-ai="errs">🩺 Explain my latest errors</button></div><div id="aiHout" class="ai-out2" aria-live="polite"></div></div>' });
    AI().addTab({ id: 'helpers', label: '🛠 Helpers', render: () => '<div class="ai-x"><label class="ai-pick">What do you need? <select id="aiPick" data-ai="pick">' + PICK.map(g => '<optgroup label="' + g[0] + '">' + g[1].map(k => '<option value="' + k + '"' + (k === pickNow ? ' selected' : '') + '>' + DEFS[k].t + '</option>').join('') + '</optgroup>').join('') + '</select></label><div id="aiCardBox">' + gen(pickNow) + '</div></div>' });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ai]'); if (!b) return; const k = b.dataset.ai;
    if (k === 'help') helper(b); else if (k === 'errs') errs(b); else if (k === 'go') openPage(b.dataset.id);
    else if (k === 'fixtg') { const fx = b.parentElement.querySelector('.ai-fx'); fx.hidden = !fx.hidden; b.setAttribute('aria-expanded', String(!fx.hidden)); }
    else if (k === 'fix') fix(b); else if (k === 'fixundo') { const id = b.dataset.f, el = document.getElementById(id); if (el && prev[id] != null) { el.value = prev[id]; el.dispatchEvent(new Event('input', { bubbles: true })); b.hidden = true; say('Undone.', 'info'); } }
    else if (k === 'sched') sched(b);
    else if (k === 'gen') genRun(b);
    else if (k === 'copy') { const t = b.closest('.ai-out').querySelector('textarea'); if (t) copy(t.value); }
    else if (k === 'tobuilder') { const t = b.closest('.ai-out').querySelector('textarea'); if (t) toBuilder(t.value); }
    else if (k === 'addgifts') addGifts(b);
  });
  document.addEventListener('change', e => { const t = e.target; if (t && t.id === 'aiPick') { pickNow = t.value; const bx = document.getElementById('aiCardBox'); if (bx) bx.innerHTML = gen(pickNow); } });
  const prevShow = window.showView;
  if (typeof prevShow === 'function') window.showView = function (n) { const r = prevShow.apply(this, arguments); try { if (n === 'builder') injectFix(); } catch (e) { /* ignore */ } return r; };
  const origOpen = window.openScheduleModal;
  if (typeof origOpen === 'function') window.openScheduleModal = function () { injectSched(); return origOpen.apply(this, arguments); };
  const boot = () => { register(); injectFix(); injectSched(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.RexAITools = { parseWhen, local };
})();
