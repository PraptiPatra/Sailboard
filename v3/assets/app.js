/* Sailboard Banker OS — v3 (dark). Journey: Login → Clients → New client onboarding → Client page
 * (Overview · Actionables · Data Hub) with an optional copilot panel on the right. No build step. */
(function () {
  'use strict';
  var D = window.SB_DATA;
  var app = document.getElementById('app');

  /* ---------------- utils ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function idx(list) { var m = {}; list.forEach(function (x) { m[x.id] = x; }); return m; }
  function today() { return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function initials(n) { return (n || '?').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
  function slug(n) { return (n || 'client').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'client'; }
  function uniq(v, i, a) { return a.indexOf(v) === i; }
  var P = idx(D.people), G = idx(D.gaps), B = idx(D.blocks), M = idx(D.meetings);

  var I = {
    plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    chev: '<svg class="icon chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg>',
    send: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    x: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    users: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.2 2.5 3.5 5.2"/></svg>',
    home: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
    db: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></svg>',
    spark: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
    doc: '<svg class="icon" style="width:13px;height:13px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>',
    out: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
    sail: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v15M12 3l7 13H12M12 6L6 16h6"/><path d="M4 20h16"/></svg>'
  };

  /* ---------------- persisted state ---------------- */
  var KEY = 'sailboard-v3-state';
  var S = { user: null, clients: [], gaps: {}, act: {}, owner: {}, checks: {}, verified: {}, uploads: {}, qoff: {}, qowner: {}, open: { b1: true }, mopen: {}, sent: false, approved: false, copilot: true };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) for (var k in saved) S[k] = saved[k]; } catch (e) {}
  if (window.innerWidth <= 1100) S.copilot = false; // overlay on small screens: start closed
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Browser storage is full — large uploads are not kept'); } }
  var UI = { vc: 'all', vcHl: null, mf: { category: [], status: [], relevance: [], industry: [], model: [], geography: [] }, mq: '', mgroup: 'category', kind: 'All', aq: '', dq: '', dtype: 'All', dsource: 'All', cq: '', chats: {}, nc: null };

  function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2400); }
  var TONE = { 'Founder-ready': 't-green', 'Derived': 't-blue', 'Projection': 't-purple', 'Unverified': 't-yellow', 'Missing': 't-amber', 'Drafted': 't-blue', 'Mostly gaps': 't-amber', 'open': 't-amber', 'requested': 't-yellow', 'received': 't-green', 'Risk': 't-amber', 'Push-back': 't-blue', 'Check': 't-yellow', 'Must-have': 't-amber', 'Will ask': 't-blue', 'Nice to have': 't-grey', 'Open': 't-amber', 'Requested': 't-yellow', 'Awaiting transcript': 't-purple', 'Verified': 't-green', 'Done': 't-green', 'Information gap': 't-blue', 'Process gap': 't-accent', 'Clarifying question': 't-yellow', 'Meeting prep': 't-purple', 'Read': 't-green', 'Not yet read': 't-amber', 'Uploaded': 't-blue', 'Transcript': 't-purple' };
  function chip(text, tone) { return '<span class="chip ' + (tone || TONE[text] || 't-grey') + '">' + esc(text) + '</span>'; }

  /* ---------------- clients ---------------- */
  function demoClient() { var m = D.mandates[0]; return { id: m.id, name: m.name, initials: m.initials, website: m.website, brief: D.client.brief, goal: m.deal, created: m.created, demo: true }; }
  function clients() { return [demoClient()].concat(S.clients); }
  function getClient(id) { return clients().filter(function (c) { return c.id === id; })[0]; }
  function cl(c, section, extra) { return '#/c/' + c.id + '/' + section + (extra ? '/' + extra : ''); }

  /* ---------------- docs (Data Hub) ---------------- */
  function docsFor(c) { return (c.demo ? D.docs.slice() : (c.files || []).slice()).concat(S.uploads[c.id] || []); }
  function docById(c, id) { return docsFor(c).filter(function (d) { return d.id === id; })[0]; }
  function fileFormat(name) { var e = (name.split('.').pop() || '').toUpperCase(); return { XLSX: 'XLSX', XLS: 'XLSX', CSV: 'CSV', PDF: 'PDF', DOCX: 'Doc', DOC: 'Doc', PPTX: 'Slides', PPT: 'Slides', TXT: 'Text', MD: 'Text', VTT: 'Transcript', SRT: 'Transcript' }[e] || e || 'File'; }
  function fileType(name) {
    var n = name.toLowerCase();
    if (/transcript|call|granola|meeting|\.vtt$|\.srt$/.test(n)) return 'Call transcript';
    if (/\.(xlsx|xls|csv)$/.test(n) || /financ|mis|model|budget/.test(n)) return 'Financials';
    if (/deck|pitch|\.pptx?$/.test(n)) return 'Pitch deck';
    if (/cap.?table/.test(n)) return 'Cap table';
    return 'Document';
  }
  function readFiles(list, cb) {
    var out = [], left = list.length; if (!left) return cb(out);
    Array.prototype.forEach.call(list, function (f) {
      var d = { id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: f.name, type: fileType(f.name), format: fileFormat(f.name), source: 'Upload', added: today(), by: S.user.name, status: 'Uploaded', size: f.size, content: null };
      out.push(d);
      if (/\.(txt|md|csv|vtt|srt|json)$/i.test(f.name) && f.size < 60000) {
        var r = new FileReader(); r.onload = function () { d.content = String(r.result).split(/\r?\n\s*\r?\n/).slice(0, 60); if (!--left) cb(out); }; r.onerror = function () { if (!--left) cb(out); }; r.readAsText(f);
      } else if (!--left) cb(out);
    });
  }

  /* ---------------- actionables ---------------- */
  var GAP_TO_STATUS = { open: 'Open', requested: 'Requested', received: 'Verified' };
  function gapStatus(id) { return S.gaps[id] || G[id].status; }
  function qOwner(q) { return S.qowner[q.id] || q.owner; }
  function personName(id) { return id && P[id] ? P[id].name : 'Banker team'; }
  function actionables(c) {
    var list = [];
    if (c.demo) {
      var nm = D.meetings.filter(function (m) { return m.when !== 'past'; });
      D.gaps.forEach(function (g) {
        var b = B[g.block], meet = nm.filter(function (m) { return m.with.indexOf(g.owner) >= 0; })[0];
        list.push({ id: 'a-' + g.id, kind: 'Information gap', title: g.title, detail: 'Needed for block ' + b.n + ' · ' + b.title + '. Expected from: ' + g.expected + '.', owner: g.owner, due: meet ? meet.date.split('·')[0].trim() : '—', priority: g.priority,
          docs: b.sources, questions: D.questions.filter(function (q) { return q.gap === g.id; }).map(function (q) { return q.text; }),
          prep: (meet ? ['Raise in: ' + meet.title + ' (' + meet.date + ')'] : []).concat(['Read the linked documents before asking', 'Record the answer in a transcript so it can be verified']),
          clarify: [b.ask], status: GAP_TO_STATUS[gapStatus(g.id)], verify: true, gap: g.id });
      });
      D.processGaps.forEach(function (p) { list.push({ id: 'a-' + p.id, kind: 'Process gap', title: p.title, detail: p.detail, owner: p.owner, due: p.due, docs: [], questions: [], prep: p.prep, clarify: [], status: p.status, verify: false }); });
      D.flags.filter(function (f) { return f.kind !== 'Risk'; }).forEach(function (f, i) {
        list.push({ id: 'a-f' + i, kind: 'Clarifying question', title: f.title, detail: f.detail, owner: 'meera', due: '26 Nov', docs: ['r2', 'r3'], questions: [(f.kind === 'Check' ? 'Can you confirm: ' : 'How would you answer this push-back: ') + f.detail], prep: ['Have the source transcript open'], clarify: [], status: 'Open', verify: true });
      });
      nm.forEach(function (m) {
        list.push({ id: 'a-' + m.id, kind: 'Meeting prep', title: 'Prep: ' + m.title, detail: m.goal, owner: m.with[0], due: m.date.split('·')[0].trim(),
          docs: D.blocks.filter(function (b) { return b.people.some(function (p) { return m.with.indexOf(p) >= 0; }); }).map(function (b) { return b.sources[0]; }).filter(uniq),
          questions: D.questions.filter(function (q) { return m.with.indexOf(qOwner(q)) >= 0; }).map(function (q) { return q.text; }),
          prep: D.gaps.filter(function (g) { return m.with.indexOf(g.owner) >= 0 && gapStatus(g.id) !== 'received'; }).map(function (g) { return 'Close gap: ' + g.title + ' — ' + P[g.owner].name; }).concat(['Turn on transcript recording', 'Append the transcript to the Data Hub after the meeting']),
          clarify: [], status: 'Open', verify: true });
      });
    } else {
      var docs = docsFor(c), a = c.answers || {};
      list.push({ id: 'a-k1', kind: 'Process gap', title: 'Review the auto-built profile', detail: 'Sailboard drafted the overview from ' + docs.length + ' file(s). Check it before anything is shared.', owner: null, due: 'This week', docs: [], questions: [], prep: ['Read the overview', 'Correct anything the agent got wrong'], clarify: [], status: 'Open', verify: false });
      if (!docs.some(function (d) { return d.type === 'Financials'; })) list.push({ id: 'a-k2', kind: 'Information gap', title: 'Financials not uploaded', detail: 'No workbook or MIS found, so unit economics and the databook cannot be built.', owner: null, due: 'This week', docs: [], questions: ['Please share monthly financials (revenue, gross margin, burn) for the last 24 months.'], prep: [], clarify: [], status: 'Open', verify: true });
      list.push({ id: 'a-k3', kind: 'Meeting prep', title: 'Kick-off call with ' + (a.contact || 'the client'), detail: 'Confirm the mandate goal and collect missing materials.', owner: null, due: 'Next week', docs: docs.slice(0, 3).map(function (d) { return d.id; }), questions: ['What does success look like for this ' + (a.side || 'mandate').toLowerCase() + '?', 'Who else on your team should we speak to?', 'What has investor or buyer feedback been so far?'], prep: ['Re-read the banker brief', 'Turn on transcript recording'], clarify: [], status: 'Open', verify: true });
      D.connectors.forEach(function (k) { if ((c.connectors || []).indexOf(k.id) < 0) list.push({ id: 'a-c-' + k.id, kind: 'Process gap', title: 'Connect ' + k.name, detail: k.detail + ' — not connected, so nothing from it is read.', owner: null, due: '—', docs: [], questions: [], prep: [], clarify: [], status: 'Open', verify: false }); });
      if (!a.close) list.push({ id: 'a-k4', kind: 'Clarifying question', title: 'Target date unknown', detail: 'No close or launch date was given during onboarding.', owner: null, due: '—', docs: [], questions: ['What is the target close or launch date?'], prep: [], clarify: [], status: 'Open', verify: false });
    }
    return list.map(function (x) {
      var key = c.id + ':' + x.id;
      if (S.act[key]) x.status = S.act[key];
      if (S.owner[key] !== undefined) x.owner = S.owner[key];
      x.transcript = S.verified[key] || null;
      return x;
    });
  }
  function isOpen(a) { return a.status !== 'Verified' && a.status !== 'Done'; }
  function findAct(c, id) { return actionables(c).filter(function (x) { return x.id === id; })[0]; }
  function setStatus(c, a, st) {
    S.act[c.id + ':' + a.id] = st;
    if (a.gap) S.gaps[a.gap] = st === 'Verified' ? 'received' : st === 'Open' ? 'open' : 'requested';
    save();
  }

  /* ---------------- layout ---------------- */
  function frame(c, section, inner) {
    var withCp = !!(c && S.copilot);
    var acts = c ? actionables(c).filter(isOpen).length : 0;
    var nav = '<nav class="taskbar" aria-label="Main">' +
      '<a class="brand" href="#/"><span class="mark">' + I.sail + '</span>Sailboard</a>' +
      '<a class="tb-item' + (!c ? ' active' : '') + '" href="#/">' + I.users + 'Clients<span class="count">' + clients().length + '</span></a>' +
      (c ? '<div class="tb-group">Client</div><div class="tb-client"><span class="logo">' + esc(c.initials) + '</span><div style="min-width:0"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(c.name) + '</div><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(c.goal || '') + '</div></div></div>' +
        '<a class="tb-item' + (section === 'overview' ? ' active' : '') + '" href="' + cl(c, 'overview') + '">' + I.home + 'Overview</a>' +
        '<a class="tb-item' + (section === 'actionables' ? ' active' : '') + '" href="' + cl(c, 'actionables') + '">' + I.check + 'Actionables<span class="count warn">' + acts + '</span></a>' +
        '<a class="tb-item' + (section === 'datahub' ? ' active' : '') + '" href="' + cl(c, 'datahub') + '">' + I.db + 'Data Hub<span class="count">' + docsFor(c).length + '</span></a>' : '') +
      '<div class="spacer" style="flex:1"></div>' +
      (c ? '<button class="tb-item" style="border:0;background:none;width:100%;text-align:left" data-act="copilot">' + I.spark + (S.copilot ? 'Hide copilot' : 'Open copilot') + '</button>' : '') +
      '<div class="tb-item" style="cursor:default"><span class="avatar sm">' + esc(S.user.initial) + '</span>' + esc(S.user.name) + '<button class="btn ghost sm" style="margin-left:auto" data-act="logout" aria-label="Sign out" title="Sign out">' + I.out + '</button></div>' +
      '</nav>';
    return '<div class="frame' + (withCp ? ' with-copilot' : '') + '">' + nav + '<main class="main" id="main"><div class="page">' + inner + '</div></main>' + (withCp ? copilot(c) : '') + '</div>' + (UI.nc ? newClientDrawer() : '');
  }
  function head(c, title, desc, right) {
    return '<div class="page-head"><div><div class="crumbs"><a href="#/">Clients</a>' + (c ? ' / <a href="' + cl(c, 'overview') + '">' + esc(c.name) + '</a>' : '') + '</div><h1>' + esc(title) + '</h1>' + (desc ? '<p>' + desc + '</p>' : '') + '</div>' +
      '<div class="toolbar">' + (right || '') + (c && !S.copilot ? '<button class="btn" data-act="copilot">' + I.spark + 'Copilot</button>' : '') + '</div></div>';
  }

  /* ---------------- LOGIN ---------------- */
  function viewLogin() {
    return '<div class="center"><form class="card login" data-form="login"><div class="brand" style="padding:0 0 18px"><span class="mark">' + I.sail + '</span>Sailboard <span class="muted" style="font-weight:500">Banker OS</span></div>' +
      '<h1 style="font-size:22px;margin-bottom:6px">Sign in</h1><p class="muted" style="margin:0 0 18px">Your mandates, materials and next steps in one place.</p>' +
      '<label class="lbl" for="em">Work email</label><input class="input" id="em" name="email" type="email" required placeholder="you@bank.com" autocomplete="email">' +
      '<button class="btn primary" style="width:100%;justify-content:center;height:40px;margin-top:14px" type="submit">Continue</button>' +
      '<p class="small muted" style="margin:14px 0 0;text-align:center">Demo build · no password · data stays in this browser</p></form></div>';
  }

  /* ---------------- CLIENTS ---------------- */
  function viewClients() {
    var q = UI.cq.toLowerCase();
    var rows = clients().filter(function (c) { return !q || (c.name + ' ' + (c.goal || '') + ' ' + (c.website || '')).toLowerCase().indexOf(q) >= 0; });
    var right = '<div class="search">' + I.search + '<input data-act="cq" value="' + esc(UI.cq) + '" placeholder="Search clients" aria-label="Search clients"></div><button class="btn primary" data-act="new-client">' + I.plus + 'New client</button>';
    return frame(null, 'clients', head(null, 'Clients', 'Every mandate you are working on. Open one to see its overview, actionables and Data Hub.', right) +
      '<section class="card tablewrap"><table class="table"><thead><tr><th>Client</th><th>Mandate goal</th><th>Website</th><th>Created on</th><th>Open actionables</th><th>Documents</th></tr></thead><tbody>' +
      rows.map(function (c) { var n = actionables(c).filter(isOpen).length; return '<tr class="row" data-href="' + cl(c, 'overview') + '"><td><div style="display:flex;gap:10px;align-items:center"><span class="logo">' + esc(c.initials) + '</span><div><div class="title">' + esc(c.name) + '</div>' + (c.demo ? '<div class="small muted">Sample mandate</div>' : '') + '</div></div></td><td class="ink2">' + esc(c.goal || '—') + '</td><td class="muted">' + esc(c.website || '—') + '</td><td class="muted" style="white-space:nowrap">' + esc(c.created) + '</td><td>' + chip(n + ' open', n ? 't-amber' : 't-green') + '</td><td class="muted">' + docsFor(c).length + '</td></tr>'; }).join('') +
      (rows.length ? '' : '<tr><td colspan="6" class="empty">No clients match.</td></tr>') + '</tbody></table></section>');
  }

  /* ---------------- NEW CLIENT (onboarding loop) ---------------- */
  function newClientDrawer() {
    var n = UI.nc, step = n.step, body;
    if (step === 1) {
      body = '<div><label class="lbl" for="nc-name">Client name *</label><input class="input" id="nc-name" data-nc="name" value="' + esc(n.name) + '" placeholder="e.g. Acme Logistics"></div>' +
        '<div><label class="lbl" for="nc-web">Website</label><input class="input" id="nc-web" data-nc="website" value="' + esc(n.website) + '" placeholder="acme.com"></div>' +
        '<div><label class="lbl" for="nc-goal">Mandate goal (banker brief) *</label><textarea class="input" id="nc-goal" rows="4" data-nc="brief" placeholder="What are we trying to achieve, and what should the agent keep in mind?">' + esc(n.brief) + '</textarea></div>' +
        '<div><span class="lbl">Files</span><label class="drop" id="nc-drop" for="nc-files"><strong>Drop files or click to browse</strong><span class="small muted">Decks, financials, data room exports, call transcripts</span><input id="nc-files" type="file" multiple class="sr"></label>' +
        (n.files.length ? '<div style="margin-top:8px">' + n.files.map(function (f, i) { return '<div class="mini"><span>' + I.doc + ' ' + esc(f.title) + ' <span class="muted">· ' + esc(f.type) + '</span></span><button class="btn ghost sm" data-act="nc-rm" data-i="' + i + '" aria-label="Remove">' + I.x + '</button></div>'; }).join('') + '</div>' : '') + '</div>';
    } else if (step === 2) {
      body = '<p class="muted" style="margin:0">Connect the places this client\'s material lives. Sailboard reads them on a schedule.</p>' +
        D.connectors.map(function (k) { var on = n.connectors.indexOf(k.id) >= 0; return '<div class="conn"><div><div style="font-weight:600">' + esc(k.name) + '</div><div class="small muted">' + esc(k.detail) + '</div></div><button class="switch' + (on ? ' on' : '') + '" data-act="nc-conn" data-id="' + k.id + '" role="switch" aria-checked="' + on + '" aria-label="' + esc(k.name) + '"></button></div>'; }).join('');
    } else {
      body = '<p class="muted" style="margin:0">A few quick questions so the agent frames the profile correctly.</p>' +
        D.onboardingQuestions.map(function (q) {
          return '<div><div class="lbl">' + esc(q.q) + '</div>' + (q.free ? '<input class="input" data-nca="' + q.id + '" value="' + esc(n.answers[q.id] || '') + '" placeholder="' + esc(q.placeholder) + '" aria-label="' + esc(q.q) + '">' :
            q.options.map(function (o) { return '<button class="opt' + (n.answers[q.id] === o ? ' on' : '') + '" data-act="nc-opt" data-q="' + q.id + '" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('')) + '</div>';
        }).join('');
    }
    var titles = ['Client details', 'Connectors', 'Quick questions'];
    return '<div class="modal-back" data-act="nc-close-bg"><aside class="drawer" role="dialog" aria-modal="true" aria-label="New client"><div class="drawer-head"><div><div class="small muted">New client · step ' + step + ' of 3</div><h2 style="font-size:17px">' + titles[step - 1] + '</h2></div><button class="btn ghost sm" data-act="nc-close" aria-label="Close">' + I.x + '</button></div>' +
      '<div style="padding:0 20px"><div class="steps" style="margin-top:12px"><span class="on"></span><span class="' + (step > 1 ? 'on' : '') + '"></span><span class="' + (step > 2 ? 'on' : '') + '"></span></div></div>' +
      '<div class="drawer-body">' + body + '</div><div class="drawer-foot">' + (step > 1 ? '<button class="btn" data-act="nc-back">Back</button>' : '<span></span>') +
      (step < 3 ? '<button class="btn primary" data-act="nc-next">Continue</button>' : '<button class="btn primary" data-act="nc-submit">Submit & build profile</button>') + '</div></aside></div>';
  }

  /* ---------------- OVERVIEW ---------------- */
  function personPill(c, id) { var p = P[id]; if (!p) return ''; return '<a class="pill" href="' + cl(c, 'overview', 'people') + '"><span class="avatar sm">' + esc(p.initial) + '</span>' + esc(p.name) + '</a>'; }
  function docPill(c, id) { var d = docById(c, id); if (!d) return ''; return '<a class="pill doc" href="' + cl(c, 'datahub', d.id) + '">' + I.doc + esc(d.title) + '</a>'; }

  function viewOverview(c, sub) {
    if (!c.demo) return viewOverviewNew(c);
    sub = sub || 'profile';
    var tabs = [['profile', 'Profile'], ['people', 'People'], ['value-chain', 'Value chains'], ['metrics', 'Metrics'], ['diligence', 'Diligence']];
    var tabbar = '<div class="tabs">' + tabs.map(function (t) { return '<a class="tab' + (t[0] === sub ? ' active' : '') + '" href="' + cl(c, 'overview', t[0]) + '">' + t[1] + '</a>'; }).join('') + '</div>';
    var body = sub === 'people' ? ovPeople(c) : sub === 'value-chain' ? ovValueChain() : sub === 'metrics' ? ovMetrics(c) : sub === 'diligence' ? ovDiligence() : ovProfile(c);
    var right = S.approved ? chip('Banker-approved', 't-green') : chip('Draft · not approved', 't-amber') + '<button class="btn" data-act="approve">Approve profile</button>';
    return frame(c, 'overview', head(c, c.name, 'Embedded travel infrastructure · India · ' + esc(c.goal), right) + tabbar + body);
  }

  function gapSummary(c) {
    var acts = actionables(c).filter(isOpen);
    var info = acts.filter(function (a) { return a.kind === 'Information gap'; }), proc = acts.filter(function (a) { return a.kind === 'Process gap'; });
    function list(arr) { return arr.slice(0, 4).map(function (a) { return '<a class="mini" href="' + cl(c, 'actionables', a.id) + '"><span>' + esc(a.title) + '</span>' + chip(a.status) + '</a>'; }).join('') + (arr.length > 4 ? '<a class="small accent" href="' + cl(c, 'actionables') + '">+' + (arr.length - 4) + ' more →</a>' : ''); }
    return '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">Gaps</h2><a class="small accent" href="' + cl(c, 'actionables') + '">Actionables →</a></div>' +
      '<div class="subhead" style="margin-top:0">Information gaps · ' + info.length + '</div>' + (list(info) || '<div class="small muted">None open</div>') +
      '<div class="subhead">Process gaps · ' + proc.length + '</div>' + (list(proc) || '<div class="small muted">None open</div>') + '</section>';
  }

  function questionsSection() {
    var sel = D.questions.filter(function (q) { return !S.qoff[q.id]; }).length;
    return '<section class="card pad" id="questions" style="margin-top:16px"><div class="section-title"><div><h2>Questions to ask</h2><div class="small muted">Generated from gaps and flags. Tag each to the person who should answer. Nothing is sent until you approve.</div></div>' +
      '<div class="toolbar"><span class="small muted">' + sel + ' of ' + D.questions.length + ' selected</span>' + (S.sent ? chip('Sent · gaps marked requested', 't-green') : '<button class="btn primary" data-act="send-q">Approve & send</button>') + '</div></div>' +
      '<div class="qgrid">' + D.questions.map(function (q) { var on = !S.qoff[q.id]; return '<div class="qcard' + (on ? ' on' : '') + '"><input type="checkbox" data-act="q-toggle" data-id="' + q.id + '"' + (on ? ' checked' : '') + ' aria-label="Select question"><div style="flex:1;font-size:13px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:4px"><span class="small muted" style="font-weight:600;text-transform:uppercase;letter-spacing:.06em">' + esc(q.topic) + '</span>' +
        '<label class="small muted">@ <select class="status" data-kind="qowner" data-id="' + q.id + '">' + D.people.map(function (p) { return '<option value="' + p.id + '"' + (qOwner(q) === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label></div><span class="ink2">' + esc(q.text) + '</span>' + (q.gap ? '<div class="small" style="color:var(--amber);margin-top:4px">Closes: ' + esc(G[q.gap].title) + '</div>' : '') + '</div></div>'; }).join('') + '</div></section>';
  }

  function ovProfile(c) {
    var x = D.client, acts = actionables(c).filter(isOpen);
    var kpis = '<div class="kpis">' +
      '<a class="card kpi" href="#" data-act="scroll" data-to="blocks"><div class="l">Understanding</div><div class="v">' + D.blocks.filter(function (b) { return b.status === 'Drafted'; }).length + ' of 5 blocks drafted</div></a>' +
      '<a class="card kpi" href="' + cl(c, 'overview', 'metrics') + '"><div class="l">Metrics</div><div class="v">' + D.metrics.filter(function (m) { return m.status !== 'Missing'; }).length + ' sourced · ' + D.metrics.filter(function (m) { return m.status === 'Missing'; }).length + ' missing</div></a>' +
      '<a class="card kpi" href="' + cl(c, 'actionables') + '"><div class="l">Open actionables</div><div class="v" style="color:var(--amber)">' + acts.length + '</div></a>' +
      '<a class="card kpi" href="#" data-act="scroll" data-to="questions"><div class="l">Questions to ask</div><div class="v">' + (S.sent ? 'Sent' : D.questions.filter(function (q) { return !S.qoff[q.id]; }).length + ' awaiting approval') + '</div></a></div>';
    var blocks = D.blocks.map(function (b) {
      var open = !!S.open[b.id], og = b.gaps.filter(function (g) { return gapStatus(g) !== 'received'; }).length;
      return '<article class="card acc' + (open ? ' open' : '') + '" id="blk-' + b.id + '"><button class="acc-head" data-act="toggle-block" data-id="' + b.id + '" aria-expanded="' + open + '"><span class="acc-n">' + b.n + '</span><span><div class="acc-title">' + esc(b.title) + '</div><div class="acc-sum">' + esc(b.summary) + '</div></span>' +
        '<span class="hide-sm"><div class="bar"><i style="width:' + b.progress + '%"></i></div><div class="small muted" style="margin-top:4px">' + og + ' open gap' + (og === 1 ? '' : 's') + '</div></span><span class="hide-sm">' + chip(b.status) + '</span>' + I.chev + '</button>' +
        '<div class="acc-body"><div class="facets"><div class="facet"><h4>What\'s true</h4><ul>' + b.truth.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div><div class="facet"><h4>So what</h4><div class="ink2">' + esc(b.soWhat) + '</div></div>' +
        '<div class="facet box"><h4>Investor will ask</h4><div>' + esc(b.ask) + '</div></div><div class="facet box warn"><h4 style="color:var(--amber)">Gaps to close</h4><div class="linkrow">' + b.gaps.map(function (g) { return '<a class="pill doc" href="' + cl(c, 'actionables', 'a-' + g) + '">' + chip(gapStatus(g)) + ' ' + esc(G[g].title) + '</a>'; }).join('') + '</div></div></div>' +
        '<div class="facets"><div class="facet"><h4>Sources</h4><div class="linkrow">' + b.sources.map(function (s) { return docPill(c, s); }).join('') + '</div></div><div class="facet"><h4>Who to ask</h4><div class="linkrow">' + b.people.map(function (p) { return personPill(c, p); }).join('') + '</div></div></div></div></article>';
    }).join('');
    var main = '<section class="card pad"><div class="section-title" style="margin:0"><h2 style="font-size:15px">One-liner, in the founder\'s words</h2><a class="small muted" href="' + cl(c, 'datahub', 'r1') + '">Source: ' + esc(docById(c, 'r1').title) + '</a></div><p class="oneliner">' + esc(x.oneLiner) + '</p><div class="linkrow">' + x.tags.map(function (t) { return chip(t, 't-blue'); }).join('') + '</div></section>' + kpis +
      '<div class="section-title" id="blocks"><h2>Understanding the business</h2><div class="toolbar"><button class="btn sm" data-act="blocks-all" data-v="1">Expand all</button><button class="btn sm" data-act="blocks-all" data-v="0">Collapse all</button></div></div>' + blocks + questionsSection();
    var nm = D.meetings.filter(function (m) { return m.when === 'next'; })[0];
    var rail = '<aside class="stack"><section class="card pad" style="border-color:rgba(232,116,59,.35)"><div style="display:flex;gap:8px;align-items:center;font-weight:600" class="accent">' + I.spark + 'Next best step</div><div class="small ink2" style="margin:8px 0 12px;line-height:1.55"><strong style="color:#fff">' + esc(nm.date) + '</strong> — ' + esc(nm.title) + ' with ' + nm.with.map(personName).join(' & ') + '.</div><a class="btn primary" style="width:100%;justify-content:center" href="' + cl(c, 'actionables', 'a-' + nm.id) + '">Open meeting prep</a></section>' +
      gapSummary(c) +
      '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">People</h2><a class="small accent" href="' + cl(c, 'overview', 'people') + '">All →</a></div>' + D.people.map(function (p) { var n = acts.filter(function (a) { return a.owner === p.id; }).length; return '<a class="list-row" href="' + cl(c, 'overview', 'people') + '"><span class="avatar">' + p.initial + '</span><div style="flex:1;font-size:13px"><div style="font-weight:600">' + esc(p.name) + '</div><div class="muted">' + esc(p.role) + '</div></div>' + (n ? chip(n + ' open', 't-amber') : '') + '</a>'; }).join('') + '</section>' +
      '<details class="card pad"><summary style="cursor:pointer;font-weight:600">Business snapshot</summary><dl class="kv">' + x.snapshot.map(function (s) { return '<dt>' + esc(s[0]) + '</dt><dd class="ink2">' + esc(s[1]) + '</dd>'; }).join('') + '</dl></details></aside>';
    return '<div class="grid-2"><div>' + main + '</div>' + rail + '</div>';
  }

  function viewOverviewNew(c) {
    var docs = docsFor(c), a = c.answers || {};
    var qs = actionables(c).filter(function (x) { return x.questions.length; });
    return frame(c, 'overview', head(c, c.name, esc(c.website || 'No website') + ' · created ' + esc(c.created), chip('Draft · building', 't-amber')) +
      '<div class="grid-2"><div class="stack"><section class="card pad"><h2 style="font-size:15px;margin-bottom:6px">Mandate goal</h2><p class="oneliner" style="font-size:17px">' + esc(c.brief) + '</p><div class="linkrow">' + ['side', 'stage', 'close'].filter(function (k) { return a[k]; }).map(function (k) { return chip(a[k], 't-blue'); }).join('') + (a.contact ? chip('Contact: ' + a.contact, 't-grey') : '') + '</div></section>' +
      '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">Understanding the business</h2>' + chip(docs.length ? 'Reading ' + docs.length + ' file(s)' : 'Waiting for files', 't-purple') + '</div>' +
      ['Market today', 'Product & moat', 'Where the market is going', 'Strategy, execution & numbers', 'Margins & scale'].map(function (t, i) { return '<div class="list-row"><span class="acc-n">' + (i + 1) + '</span><div style="flex:1"><div style="font-weight:600">' + t + '</div><div class="small muted">' + (docs.length ? 'Drafting from uploaded material…' : 'Add material in the Data Hub to start this block.') + '</div></div>' + chip('Pending', 't-grey') + '</div>'; }).join('') + '</section>' +
      '<section class="card pad"><h2 style="font-size:15px;margin-bottom:8px">Questions to ask</h2>' + qs.map(function (x) { return x.questions.map(function (q) { return '<div class="mini"><span>' + esc(q) + '</span>' + chip(x.kind) + '</div>'; }).join(''); }).join('') + '</section></div>' +
      '<aside class="stack">' + gapSummary(c) + '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">Files</h2><a class="small accent" href="' + cl(c, 'datahub') + '">Data Hub →</a></div>' + (docs.length ? docs.map(function (d) { return '<a class="mini" href="' + cl(c, 'datahub', d.id) + '"><span>' + I.doc + ' ' + esc(d.title) + '</span>' + chip(d.type, 't-grey') + '</a>'; }).join('') : '<div class="small muted">No files yet.</div>') + '</section></aside></div>');
  }

  function ovPeople(c) {
    var acts = actionables(c);
    return '<div class="people-grid">' + D.people.map(function (p) {
      var mine = acts.filter(function (a) { return a.owner === p.id && isOpen(a); });
      var qs = D.questions.filter(function (q) { return qOwner(q) === p.id; });
      var fs = D.followUps.filter(function (f) { return f.owner === p.id; });
      var next = p.next && M[p.next], last = p.lastMet && M[p.lastMet];
      return '<article class="card pad"><div style="display:flex;gap:12px;align-items:center"><span class="avatar lg">' + p.initial + '</span><div style="flex:1"><div style="font-weight:600;font-size:15px">' + esc(p.name) + '</div><div class="small muted">' + esc(p.role) + '</div></div>' + (next ? chip('Next: ' + next.date.split('·')[0], 't-blue') : '') + '</div>' +
        '<div class="subhead">Responsible for</div><div class="linkrow">' + p.responsibilities.map(function (r) { return chip(r, 't-grey'); }).join('') + '</div>' +
        '<div class="subhead">Open actionables (' + mine.length + ')</div>' + (mine.length ? mine.map(function (a) { return '<a class="mini" href="' + cl(c, 'actionables', a.id) + '"><span>' + esc(a.title) + '</span>' + chip(a.status) + '</a>'; }).join('') : '<div class="small muted">None</div>') +
        '<div class="subhead">Questions tagged (' + qs.length + ')</div>' + (qs.length ? qs.map(function (q) { return '<div class="mini"><span><strong>' + esc(q.topic) + '.</strong> ' + esc(q.text) + '</span></div>'; }).join('') : '<div class="small muted">None</div>') +
        '<div class="subhead">Meeting follow-ups</div>' + (fs.length ? fs.map(function (f) { return '<div class="mini"><span>' + esc(f.text) + ' <span class="muted">· due ' + esc(f.due) + '</span></span>' + chip(f.status === 'requested' ? 'Requested' : 'Open') + '</div>'; }).join('') : '<div class="small muted">None</div>') +
        '<div class="small muted" style="margin-top:12px">' + (last ? 'Last met: ' + esc(last.title) + ' (' + esc(last.date) + ')' : 'Not met yet') + '</div></article>';
    }).join('') + '</div>';
  }

  function chainRow(vc, align) {
    var steps = vc.steps.map(function (s, i) {
      var hl = UI.vcHl && s.shared === UI.vcHl;
      return (i ? '<span class="vc-arrow">›</span>' : '') + '<div class="vc-step' + (s.self ? ' self' : '') + (hl ? ' hl' : '') + '">' + (s.shared && !s.self ? '<span class="vc-shared">' + (s.shared === 'supplier' ? 'Shared supplier' : s.shared === 'partner' ? 'Shared demand' : 'Reused') + '</span>' : '') + '<span class="n">' + esc(s.name) + '</span><span class="d">' + esc(s.detail) + '</span></div>';
    }).join('');
    if (align) { var pad = ''; for (var k = vc.steps.length; k < align; k++) pad += '<div class="vc-step ghost" aria-hidden="true"></div><span class="vc-arrow"></span>'; steps = pad + steps; }
    return '<div class="vc-row"><div class="vc-label"><button data-act="vc" data-v="' + vc.id + '" style="border:0;background:none;padding:0;text-align:left;font-weight:600;font-size:15px">' + esc(vc.name) + '</button><span class="small muted">' + esc(vc.share) + '</span><span class="small ink2">Take: ' + esc(vc.take) + '</span></div><div class="vc-steps">' + steps + '</div></div>';
  }
  function ovValueChain() {
    var seg = '<div class="segmented" style="margin-bottom:14px;flex-wrap:wrap">' + [['all', 'All · connected']].concat(D.valueChains.map(function (v) { return [v.id, v.name]; })).map(function (t) { return '<button class="' + (UI.vc === t[0] ? 'on' : '') + '" data-act="vc" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
    if (UI.vc === 'all') return seg + '<section class="card pad" style="margin-bottom:14px"><div class="section-title"><h2 style="font-size:15px">How the segments connect</h2><span class="small muted">Click to highlight across chains</span></div><div class="links">' + D.chainLinks.map(function (l) { return '<button class="linkcard' + (UI.vcHl === l.id ? ' on' : '') + '" data-act="vc-hl" data-v="' + l.id + '"><div style="font-weight:600;margin-bottom:4px">' + esc(l.label) + '</div><div class="small muted">' + esc(l.text) + '</div></button>'; }).join('') + '</div></section>' +
      '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">One rail, four chains</h2><span class="small muted">Waypoint (orange) is the common layer</span></div>' + D.valueChains.map(function (v) { return chainRow(v, 6); }).join('') + '</section>';
    var v = D.valueChains.filter(function (x) { return x.id === UI.vc; })[0];
    return seg + '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">' + esc(v.name) + ' value chain</h2><div class="linkrow">' + chip(v.share, 't-blue') + chip('Take: ' + v.take) + '</div></div><div class="small muted">' + esc(v.note) + '</div>' + chainRow(v) +
      '<div class="swot"><div><strong style="color:#fff">Advantage.</strong> ' + esc(v.adv) + '</div><div><strong style="color:#fff">Weakness.</strong> ' + esc(v.weak) + '</div><div><strong style="color:#fff">Threat.</strong> ' + esc(v.threat) + '</div></div></section>';
  }

  var INDUSTRY_OF = { 'OTA': 'Travel tech', 'Bed bank / consolidator': 'Travel tech', 'Travel API': 'Travel tech', 'B2B2C rail': 'Travel tech', 'Embedded fintech': 'Embedded fintech' };
  function benchVisible(b) { var f = UI.mf; return (!f.model.length || f.model.indexOf(b.model) >= 0) && (!f.geography.length || f.geography.indexOf(b.geo) >= 0) && (!f.industry.length || f.industry.indexOf(INDUSTRY_OF[b.model]) >= 0); }
  function metricVisible(m) {
    var f = UI.mf, q = UI.mq.toLowerCase();
    if (f.category.length && f.category.indexOf(m.category) < 0) return false;
    if (f.status.length && f.status.indexOf(m.status) < 0) return false;
    if (f.relevance.length && f.relevance.indexOf(m.relevance) < 0) return false;
    if ((f.model.length || f.geography.length || f.industry.length) && !m.benchmarks.some(benchVisible)) return false;
    return !q || (m.name + ' ' + m.measures + ' ' + m.why).toLowerCase().indexOf(q) >= 0;
  }
  function metricCard(c, m) {
    var open = !!S.mopen[m.id], bs = m.benchmarks.filter(benchVisible), self = m.num != null && m.status !== 'Missing';
    var max = Math.max.apply(null, bs.map(function (b) { return b.value; }).concat(self ? [m.num] : [1])) * 1.1;
    var bench = (self || bs.length) ? '<div class="bench">' + (self ? '<div class="bench-row self"><span style="font-weight:600;color:#fff">Waypoint</span><span class="bench-track"><i style="width:' + (100 * m.num / max) + '%"></i></span><span style="text-align:right;font-weight:600;color:#fff">' + esc(m.value) + '</span></div>' : '') +
      bs.map(function (b) { return '<div class="bench-row' + (b.indicative ? ' ind' : '') + '"><span>' + esc(b.peer) + ' <span class="small muted">· ' + esc(b.model) + ' · ' + esc(b.geo) + '</span>' + (b.indicative ? ' ' + chip('Indicative · verify', 't-yellow') : '') + '</span><span class="bench-track"><i style="width:' + (100 * b.value / max) + '%"></i></span><span style="text-align:right">' + esc(b.label) + '</span></div>'; }).join('') + '</div><div class="small muted" style="margin-top:6px">Sources: ' + (bs.map(function (b) { return esc(b.source); }).join('; ') || '—') + '</div>' : '<div class="small muted">No peer benchmark sourced yet.</div>';
    return '<article class="card metric' + (open ? ' open' : '') + '"><button class="metric-head" data-act="toggle-metric" data-id="' + m.id + '" aria-expanded="' + open + '"><span><div style="font-weight:600">' + esc(m.name) + '</div><div class="small muted">' + esc(m.measures) + '</div>' + (m.note ? '<div class="small" style="color:var(--amber)">' + esc(m.note) + '</div>' : '') + '</span><span class="val">' + esc(m.value) + '</span><span class="hide-sm">' + chip(m.status) + '</span><span class="hide-sm">' + chip(m.relevance) + '</span>' + I.chev + '</button>' +
      '<div class="metric-body"><div class="explain"><div><h5>What it measures</h5>' + esc(m.measures) + '</div><div><h5>Why it matters</h5>' + esc(m.why) + '</div><div><h5>How it\'s calculated</h5>' + esc(m.method) + '</div></div>' +
      '<div class="small muted" style="margin-bottom:10px">Value source: <span class="ink2">' + esc(m.source) + '</span> · period ' + esc(m.period) + (m.gap ? ' · <a class="accent" href="' + cl(c, 'actionables', 'a-' + m.gap) + '">Gap: ' + esc(G[m.gap].title) + '</a>' : '') + '</div>' + bench + '</div></article>';
  }
  function ovMetrics(c) {
    var F = D.metricFilters;
    function group(name, key, opts) { return '<div class="fgroup"><h4>' + name + '</h4>' + opts.map(function (o) { return '<label><input type="checkbox" data-filter="' + key + '" value="' + esc(o) + '"' + (UI.mf[key].indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') + '</div>'; }
    var list = D.metrics.filter(metricVisible), keys = UI.mgroup === 'category' ? F.category : F.relevance;
    var groups = keys.map(function (k) { var ms = list.filter(function (m) { return m[UI.mgroup] === k; }); return ms.length ? '<div class="mgroup"><h3>' + esc(k) + ' <span class="muted" style="font-weight:500">· ' + ms.length + '</span></h3>' + ms.map(function (m) { return metricCard(c, m); }).join('') + '</div>' : ''; }).join('');
    return '<div class="metrics"><aside class="card filters"><div class="search" style="min-width:0">' + I.search + '<input data-act="mq" value="' + esc(UI.mq) + '" placeholder="Search metrics" aria-label="Search metrics"></div>' +
      '<div class="segmented">' + [['category', 'Category'], ['relevance', 'Relevance']].map(function (g) { return '<button class="' + (UI.mgroup === g[0] ? 'on' : '') + '" data-act="mgroup" data-v="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div>' +
      group('Category', 'category', F.category) + group('Status', 'status', F.status) + group('Relevance', 'relevance', F.relevance) + '<div class="small muted" style="border-top:1px solid var(--line);padding-top:10px">Benchmark peers</div>' + group('Industry', 'industry', F.industry) + group('Business model', 'model', F.model) + group('Geography', 'geography', F.geography) +
      '<button class="btn sm" data-act="mclear">Clear filters</button></aside><div>' + (groups || '<div class="card empty">No metrics match these filters.</div>') + '<div class="small muted">Striped bars are indicative placeholders — verify before using in a deck.</div></div></div>';
  }
  function ovDiligence() {
    var tone = { green: 't-green', grey: 't-grey', purple: 't-purple' };
    return '<div class="grid-2" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr))"><section class="card pad"><div class="section-title"><h2 style="font-size:15px">Reconciliation · take rate</h2>' + chip('3 sources disagree', 't-amber') + '</div>' +
      D.recon.map(function (x) { return '<div style="display:grid;grid-template-columns:90px 1fr auto;gap:12px;align-items:center;border:1px solid var(--line);border-radius:9px;padding:10px 12px;margin-top:8px"><div style="font-family:var(--display);font-size:19px;font-weight:600;color:#fff">' + esc(x.value) + '</div><div class="small"><div style="font-weight:600">' + esc(x.source) + '</div><div class="muted">' + esc(x.basis) + '</div></div>' + chip(x.tag, tone[x.tone]) + '</div>'; }).join('') +
      '<div class="facet box warn" style="margin-top:12px;font-size:13px"><h4 style="color:var(--amber)">So what · banker only</h4>At a 0.5–1.5% rail take, $80M GMV is ~$0.4–1.2M net revenue — not enough to carry the raise alone. Settle privately with Meera which path the GMV plan argues.</div></section>' +
      '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">Diligence flags</h2><span class="small muted">Raised by the agent</span></div>' + D.flags.map(function (g) { return '<div class="list-row">' + chip(g.kind) + '<div style="font-size:13px"><div style="font-weight:600">' + esc(g.title) + '</div><div class="muted">' + esc(g.detail) + '</div></div></div>'; }).join('') + '</section></div>';
  }

  /* ---------------- ACTIONABLES ---------------- */
  function viewActionables(c, aid) {
    var all = actionables(c), q = UI.aq.toLowerCase();
    var kinds = [['All', 'All'], ['Information gap', 'Information gaps'], ['Process gap', 'Process gaps'], ['Clarifying question', 'Clarifying'], ['Meeting prep', 'Meeting prep']];
    var list = all.filter(function (a) { return (UI.kind === 'All' || a.kind === UI.kind) && (!q || (a.title + ' ' + a.detail).toLowerCase().indexOf(q) >= 0); });
    list.sort(function (a, b) { return isOpen(b) - isOpen(a); });
    var sel = aid && all.filter(function (a) { return a.id === aid; })[0];
    var right = '<div class="search">' + I.search + '<input data-act="aq" value="' + esc(UI.aq) + '" placeholder="Search actionables" aria-label="Search actionables"></div>';
    var seg = '<div class="segmented" style="margin-bottom:14px;flex-wrap:wrap">' + kinds.map(function (k) { var n = all.filter(function (a) { return (k[0] === 'All' || a.kind === k[0]) && isOpen(a); }).length; return '<button class="' + (UI.kind === k[0] ? 'on' : '') + '" data-act="kind" data-v="' + k[0] + '">' + k[1] + ' <span class="muted">' + n + '</span></button>'; }).join('') + '</div>';
    var table = '<section class="card tablewrap"><table class="table"><thead><tr><th>Actionable</th><th>Type</th><th>Owner</th><th>Docs</th><th>Qs</th><th>Status</th><th>Due</th></tr></thead><tbody>' +
      list.map(function (a) { return '<tr class="row" data-href="' + cl(c, 'actionables', a.id) + '"' + (sel && sel.id === a.id ? ' style="background:var(--panel-2)"' : '') + '><td><div class="title"' + (isOpen(a) ? '' : ' style="color:var(--muted);text-decoration:line-through"') + '>' + esc(a.title) + '</div></td><td>' + chip(a.kind) + '</td><td class="ink2" style="white-space:nowrap">' + (a.owner && P[a.owner] ? '<span class="avatar sm" style="margin-right:6px">' + P[a.owner].initial + '</span>' : '') + esc(personName(a.owner)) + '</td><td class="muted">' + a.docs.length + '</td><td class="muted">' + a.questions.length + '</td><td>' + chip(a.status) + '</td><td class="muted" style="white-space:nowrap">' + esc(a.due) + '</td></tr>'; }).join('') +
      (list.length ? '' : '<tr><td colspan="7" class="empty">Nothing here.</td></tr>') + '</tbody></table></section>';
    var inner = head(c, 'Actionables', 'What to do next on ' + esc(c.name) + ': who owns it, what to read, what to ask and how to prepare. Answers are verified against meeting transcripts.', right) + seg;
    return frame(c, 'actionables', inner + (sel ? '<div class="split">' + table + actionDetail(c, sel) + '</div>' : table));
  }
  function actionDetail(c, a) {
    var key = c.id + ':' + a.id;
    var transcripts = docsFor(c).filter(function (d) { return d.type === 'Call transcript'; });
    var td = a.transcript && docById(c, a.transcript);
    var verify = a.verify ? '<div class="verify' + (a.status === 'Verified' ? ' ok' : '') + '"><div style="font-weight:600;font-size:13px;display:flex;gap:8px;align-items:center">Verification loop ' + (a.status === 'Verified' ? chip('Verified', 't-green') : '') + '</div>' +
      (a.status === 'Verified' ? '<div class="small ink2" style="margin-top:4px">Checked against: ' + (td ? '<a class="accent" href="' + cl(c, 'datahub', td.id) + '">' + esc(td.title) + '</a>' : 'source document') + '</div>' :
        '<div class="small muted" style="margin:4px 0 8px">An answer only counts once it appears in a meeting transcript.</div>' +
        '<div class="toolbar">' + (transcripts.length ? '<select class="status" data-kind="verify" data-id="' + a.id + '" aria-label="Verify against a transcript"><option value="">Verify against…</option>' + transcripts.map(function (t) { return '<option value="' + t.id + '">' + esc(t.title) + '</option>'; }).join('') + '</select>' : '') +
        '<label class="btn sm" style="cursor:pointer">Upload transcript<input type="file" class="sr" data-upload="transcript" data-id="' + a.id + '"></label></div>') + '</div>' : '';
    function sec(title, items, render) { return items.length ? '<div class="subhead">' + title + '</div>' + items.map(render).join('') : ''; }
    return '<aside class="card pad detail"><div style="display:flex;justify-content:space-between;align-items:center">' + chip(a.kind) + '<a class="btn ghost sm" href="' + cl(c, 'actionables') + '" aria-label="Close details">' + I.x + '</a></div>' +
      '<h2>' + esc(a.title) + '</h2><div class="small ink2">' + esc(a.detail) + '</div>' +
      '<dl class="kv"><dt>Owner</dt><dd><select class="status" data-kind="owner" data-id="' + a.id + '" aria-label="Owner"><option value="">Banker team</option>' + (c.demo ? D.people.map(function (p) { return '<option value="' + p.id + '"' + (a.owner === p.id ? ' selected' : '') + '>' + esc(p.name) + ' · ' + esc(p.role) + '</option>'; }).join('') : '') + '</select></dd>' +
      '<dt>Status</dt><dd><select class="status" data-kind="astatus" data-id="' + a.id + '" aria-label="Status">' + (a.verify ? ['Open', 'Requested', 'Awaiting transcript', 'Verified'] : ['Open', 'Done']).map(function (s) { return '<option' + (s === a.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></dd>' +
      '<dt>Due</dt><dd class="ink2">' + esc(a.due) + '</dd>' + (a.priority ? '<dt>Priority</dt><dd>' + chip(a.priority) + '</dd>' : '') + '</dl>' +
      sec('Docs to read', a.docs.filter(function (d) { return docById(c, d); }), function (d) { return '<a class="mini" href="' + cl(c, 'datahub', d) + '"><span>' + I.doc + ' ' + esc(docById(c, d).title) + '</span></a>'; }) +
      sec('Questions to be asked', a.questions, function (q) { return '<div class="mini"><span>' + esc(q) + '</span></div>'; }) +
      sec('Meeting prep', a.prep, function (p, i) { var k = key + ':' + i, on = !!S.checks[k]; return '<label class="check' + (on ? ' done' : '') + '"><input type="checkbox" data-act="check" data-key="' + k + '"' + (on ? ' checked' : '') + '><span>' + esc(p) + '</span></label>'; }) +
      sec('Clarifying questions', a.clarify, function (q) { return '<div class="mini"><span>' + esc(q) + '</span></div>'; }) +
      verify +
      '<div class="toolbar" style="margin-top:14px"><label class="btn sm" style="cursor:pointer">' + I.plus + 'Append document to Data Hub<input type="file" multiple class="sr" data-upload="append" data-id="' + a.id + '"></label>' +
      (a.verify && a.status !== 'Verified' && a.status !== 'Awaiting transcript' ? '<button class="btn sm" data-act="answered" data-id="' + a.id + '">Mark answered</button>' : '') +
      (!a.verify && a.status !== 'Done' ? '<button class="btn sm primary" data-act="done" data-id="' + a.id + '">Mark done</button>' : '') + '</div></aside>';
  }

  /* ---------------- DATA HUB ---------------- */
  function viewDataHub(c, did) {
    var docs = docsFor(c);
    if (did) {
      var d = docById(c, did);
      if (!d) return frame(c, 'datahub', head(c, 'Not found') + '<div class="card empty">This document is not in the Data Hub.</div>');
      var content = d.content && d.content.length ? d.content.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') : '<div class="card empty">Preview isn\'t available for ' + esc(d.format) + ' files in this demo. The file is registered in the Data Hub' + (d.size ? ' (' + Math.max(1, Math.round(d.size / 1024)) + ' KB)' : '') + '. Upload .txt, .md or .csv to see the content here.</div>';
      return frame(c, 'datahub', '<div class="crumbs"><a href="#/">Clients</a> / <a href="' + cl(c, 'overview') + '">' + esc(c.name) + '</a> / <a href="' + cl(c, 'datahub') + '">Data Hub</a></div>' +
        '<article class="doc" style="margin-top:8px"><h1>' + esc(d.title) + '</h1><div class="linkrow" style="margin-bottom:22px">' + chip(d.type, 't-blue') + chip(d.format) + chip(d.source) + chip('Added ' + d.added + ' · ' + d.by) + '</div>' + content + '</article>');
    }
    var types = ['All'].concat(docs.map(function (x) { return x.type; }).filter(uniq));
    var sources = ['All'].concat(docs.map(function (x) { return x.source; }).filter(uniq));
    var q = UI.dq.toLowerCase();
    var list = docs.filter(function (x) { return (UI.dtype === 'All' || x.type === UI.dtype) && (UI.dsource === 'All' || x.source === UI.dsource) && (!q || x.title.toLowerCase().indexOf(q) >= 0); });
    var right = '<select class="status" style="height:34px;border-radius:8px" data-kind="dtype" aria-label="Filter by type">' + types.map(function (t) { return '<option' + (t === UI.dtype ? ' selected' : '') + ' value="' + esc(t) + '">' + (t === 'All' ? 'Type: all' : esc(t)) + '</option>'; }).join('') + '</select>' +
      '<select class="status" style="height:34px;border-radius:8px" data-kind="dsource" aria-label="Filter by source">' + sources.map(function (t) { return '<option' + (t === UI.dsource ? ' selected' : '') + ' value="' + esc(t) + '">' + (t === 'All' ? 'Source: all' : esc(t)) + '</option>'; }).join('') + '</select>' +
      '<div class="search">' + I.search + '<input data-act="dq" value="' + esc(UI.dq) + '" placeholder="Search documents" aria-label="Search documents"></div>' +
      '<label class="btn primary" style="cursor:pointer">' + I.plus + 'Add<input type="file" multiple class="sr" data-upload="hub"></label>';
    return frame(c, 'datahub', head(c, 'Data Hub', 'All documents added to ' + esc(c.name) + ' to date. Click any document to read it.', right) +
      '<section class="card tablewrap"><table class="table"><thead><tr><th>Title</th><th>Type</th><th>Format</th><th>Source</th><th>Added on</th><th>Added by</th><th>Status</th></tr></thead><tbody>' +
      list.map(function (x) { return '<tr class="row" data-href="' + cl(c, 'datahub', x.id) + '"><td class="title">' + esc(x.title) + '</td><td>' + chip(x.type, 't-grey') + '</td><td class="muted" style="white-space:nowrap">' + I.doc + ' ' + esc(x.format) + '</td><td class="muted">' + esc(x.source) + '</td><td class="muted" style="white-space:nowrap">' + esc(x.added) + '</td><td class="muted">' + esc(x.by) + '</td><td>' + chip(x.status) + '</td></tr>'; }).join('') +
      (list.length ? '' : '<tr><td colspan="7" class="empty">' + (docs.length ? 'No documents match.' : 'No documents yet — add files to start.') + '</td></tr>') + '</tbody></table></section>');
  }

  /* ---------------- COPILOT ---------------- */
  function chips(c) { return c.demo ? ['Prep me for the next meeting', 'What don\'t we know yet?', 'Why is the take rate disputed?', 'Who should I ask about partner concentration?', 'What should I read next?', 'Summarise the Data Hub'] : ['What\'s missing for this client?', 'Draft kick-off questions', 'Summarise the Data Hub', 'What should I do next?']; }
  function copilot(c) {
    var msgs = UI.chats[c.id] || [];
    var body = msgs.length ? msgs.map(function (m) { return m.role === 'user' ? '<div class="msg user">' + esc(m.text) + '</div>' : '<div class="msg bot"><div class="who">' + I.spark + 'Sailboard</div>' + m.html + '</div>'; }).join('') :
      '<div class="cp-empty"><h3>Hi ' + esc(S.user.name) + ', what can I help you with?</h3><div class="small muted">Answers come from ' + esc(c.name) + '\'s overview, actionables and Data Hub.</div><div class="cp-chips">' + chips(c).map(function (s) { return '<button data-act="cp-ask" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>';
    return '<aside class="copilot" aria-label="Copilot"><div class="cp-head"><span class="small" style="font-weight:600">' + (msgs.length ? 'Chat · ' + esc(c.name) : 'New chat') + '</span><div class="toolbar">' + (msgs.length ? '<button class="btn ghost sm" data-act="cp-new">' + I.plus + 'New</button>' : '') + '<button class="btn ghost sm" data-act="copilot" aria-label="Close copilot">' + I.x + '</button></div></div>' +
      '<div class="cp-body" id="cp-body">' + body + '</div><form class="cp-input" data-form="cp"><div class="cp-box"><textarea name="q" rows="2" placeholder="Ask anything, @ to mention a person" aria-label="Ask the copilot"></textarea><div class="row"><span class="small muted">Demo · answers composed from workspace data</span><button class="send" type="submit" aria-label="Send">' + I.send + '</button></div></div></form></aside>';
  }
  function ul(items) { return '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
  function answer(c, q) {
    var l = q.toLowerCase(), acts = actionables(c), open = acts.filter(isOpen), docs = docsFor(c);
    function lk(href, t) { return '<a class="accent" href="' + href + '">' + esc(t) + ' →</a>'; }
    if (/data hub|summar|documents|files/.test(l)) {
      var byType = {}; docs.forEach(function (d) { byType[d.type] = (byType[d.type] || 0) + 1; });
      var unread = docs.filter(function (d) { return d.status === 'Not yet read'; });
      return '<p>' + docs.length + ' document(s) in the Data Hub:</p>' + ul(Object.keys(byType).map(function (t) { return esc(t) + ': ' + byType[t]; })) + (unread.length ? '<p>Not yet read: ' + unread.map(function (d) { return esc(d.title); }).join(', ') + '.</p>' : '') + lk(cl(c, 'datahub'), 'Open Data Hub');
    }
    if (/prep|meeting|kick.?off/.test(l)) { var mp = acts.filter(function (a) { return a.kind === 'Meeting prep' && isOpen(a); })[0]; if (mp) return '<p><strong>' + esc(mp.title) + '</strong> · ' + esc(mp.due) + '</p><p>' + esc(mp.detail) + '</p>' + ul(mp.prep.slice(0, 5).map(esc)) + (mp.questions.length ? '<p>Top questions:</p>' + ul(mp.questions.slice(0, 3).map(esc)) : '') + lk(cl(c, 'actionables', mp.id), 'Open meeting prep'); }
    if (/don.?t know|missing|gap|unknown/.test(l)) { var info = open.filter(function (a) { return a.kind === 'Information gap'; }), proc = open.filter(function (a) { return a.kind === 'Process gap'; }); return '<p>' + info.length + ' information gap(s) and ' + proc.length + ' process gap(s) are open.</p>' + ul(info.concat(proc).slice(0, 7).map(function (a) { return esc(a.title) + ' <span class="muted">— ' + esc(personName(a.owner)) + ', ' + esc(a.status) + '</span>'; })) + lk(cl(c, 'actionables'), 'Open actionables'); }
    if (c.demo && /take.?rate|margin|bridge/.test(l)) return '<p>Three sources state it differently:</p>' + ul(D.recon.map(function (r) { return '<strong>' + esc(r.value) + '</strong> — ' + esc(r.source) + ' (' + esc(r.tag) + ')'; })) + '<p>Use 1.05% in the data pack. The bridge to 4–5% needs take rate by vertical (' + gapStatus('g2') + ').</p>' + lk(cl(c, 'overview', 'diligence'), 'Open reconciliation');
    if (c.demo && /who|speak|talk|@/.test(l)) {
      var hits = open.filter(function (a) { return a.owner && l.split(/\W+/).some(function (w) { return w.length > 4 && (a.title + ' ' + a.detail).toLowerCase().indexOf(w) >= 0; }); });
      return ul((hits.length ? hits : open.filter(function (a) { return a.owner; })).slice(0, 5).map(function (a) { return '<strong>' + esc(P[a.owner].name) + '</strong> (' + esc(P[a.owner].role) + ') — ' + esc(a.title); })) + lk(cl(c, 'overview', 'people'), 'Open people');
    }
    if (/read/.test(l)) { var ur = docs.filter(function (d) { return d.status === 'Not yet read' || d.status === 'Uploaded'; }); return '<p>Start with:</p>' + ul((ur.length ? ur : docs.slice(0, 3)).slice(0, 4).map(function (d) { return '<a class="accent" href="' + cl(c, 'datahub', d.id) + '">' + esc(d.title) + '</a>'; })); }
    if (/question|draft/.test(l)) return ul(acts.reduce(function (a, x) { return a.concat(x.questions); }, []).slice(0, 6).map(esc)) + lk(cl(c, 'overview'), 'See in Overview');
    if (/next|do now|priorit/.test(l)) return ul(open.slice(0, 4).map(function (a) { return '<a class="accent" href="' + cl(c, 'actionables', a.id) + '">' + esc(a.title) + '</a> <span class="muted">· ' + esc(a.kind) + '</span>'; }));
    var terms = l.split(/\W+/).filter(function (w) { return w.length > 3; });
    var found = acts.map(function (a) { return { t: a.title, h: cl(c, 'actionables', a.id), s: a.title + ' ' + a.detail + ' ' + a.questions.join(' '), k: a.kind }; }).concat(docs.map(function (d) { return { t: d.title, h: cl(c, 'datahub', d.id), s: d.title + ' ' + (d.content || []).join(' '), k: d.type }; }))
      .filter(function (x) { return terms.some(function (t) { return x.s.toLowerCase().indexOf(t) >= 0; }); }).slice(0, 6);
    return found.length ? '<p>Here\'s what I found in ' + esc(c.name) + ':</p>' + ul(found.map(function (x) { return '<a class="accent" href="' + x.h + '">' + esc(x.t) + '</a> <span class="muted">· ' + esc(x.k) + '</span>'; })) : '<p>I couldn\'t find that in this workspace. Try asking about gaps, meeting prep, documents or a person.</p>';
  }
  function ask(c, q) {
    var chat = UI.chats[c.id] = UI.chats[c.id] || [];
    chat.push({ role: 'user', text: q }); chat.push({ role: 'bot', html: answer(c, q) });
    rerender(); var b = document.getElementById('cp-body'); if (b) b.scrollTop = b.scrollHeight;
  }

  /* ---------------- router ---------------- */
  var current = { c: null };
  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), html;
    if (!S.user) { current.c = null; html = viewLogin(); }
    else if (parts[0] === 'c' && getClient(parts[1])) {
      var c = getClient(parts[1]); current.c = c;
      var sec = parts[2] || 'overview';
      html = sec === 'actionables' ? viewActionables(c, parts[3]) : sec === 'datahub' ? viewDataHub(c, parts[3]) : viewOverview(c, parts[3]);
    } else { current.c = null; html = viewClients(); }
    app.innerHTML = html;
    document.title = 'Sailboard' + (current.c ? ' · ' + current.c.name : '');
    bindDrops();
  }
  function rerender() {
    var m = document.getElementById('main'), y = m ? m.scrollTop : 0, wy = window.scrollY;
    var cp = document.getElementById('cp-body'), cy = cp ? cp.scrollTop : 0;
    route();
    m = document.getElementById('main'); if (m) m.scrollTop = y; window.scrollTo(0, wy);
    cp = document.getElementById('cp-body'); if (cp) cp.scrollTop = cy;
  }
  function go(h) { if (location.hash === h) rerender(); else location.hash = h; }
  window.addEventListener('hashchange', function () { route(); var m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); });

  function bindDrops() {
    var drop = document.getElementById('nc-drop'); if (!drop) return;
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('over'); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); captureNc(); readFiles(e.dataTransfer.files, function (fs) { UI.nc.files = UI.nc.files.concat(fs); rerender(); }); });
  }
  function captureNc() { if (!UI.nc) return; document.querySelectorAll('[data-nc]').forEach(function (el) { UI.nc[el.getAttribute('data-nc')] = el.value; }); document.querySelectorAll('[data-nca]').forEach(function (el) { UI.nc.answers[el.getAttribute('data-nca')] = el.value; }); }
  function addUploads(c, docs) { S.uploads[c.id] = (S.uploads[c.id] || []).concat(docs); save(); }

  /* ---------------- events ---------------- */
  document.addEventListener('submit', function (e) {
    var f = e.target, kind = f.getAttribute('data-form'); if (!kind) return; e.preventDefault();
    if (kind === 'login') { var em = f.email.value.trim(), nm = em.split('@')[0].split(/[._\-+]/)[0] || 'Banker'; nm = nm[0].toUpperCase() + nm.slice(1); S.user = { email: em, name: nm, initial: nm[0] }; save(); location.hash = '#/'; route(); }
    else if (kind === 'cp') { var q = (f.q.value || '').trim(); if (q && current.c) ask(current.c, q); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'TEXTAREA' && e.target.form && e.target.form.getAttribute('data-form') === 'cp') { e.preventDefault(); e.target.form.requestSubmit(); }
    if (e.key === 'Escape' && UI.nc) { UI.nc = null; rerender(); }
  });
  document.addEventListener('click', function (e) {
    var row = e.target.closest('tr[data-href]'); if (row && !e.target.closest('a,button,select,input,label')) { go(row.getAttribute('data-href')); return; }
    var el = e.target.closest('[data-act]'); if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v'), c = current.c;
    if (act === 'nc-close-bg' && e.target !== el) return;
    if (['cq', 'aq', 'dq', 'mq', 'check', 'q-toggle'].indexOf(act) >= 0) return;
    e.preventDefault();
    if (act === 'logout') { S.user = null; save(); location.hash = '#/'; route(); }
    else if (act === 'copilot') { S.copilot = !S.copilot; save(); rerender(); }
    else if (act === 'cp-ask') { ask(c, el.getAttribute('data-q')); }
    else if (act === 'cp-new') { UI.chats[c.id] = []; rerender(); }
    else if (act === 'new-client') { UI.nc = { step: 1, name: '', website: '', brief: '', files: [], connectors: ['drive', 'web'], answers: {} }; rerender(); var n0 = document.getElementById('nc-name'); if (n0) n0.focus(); }
    else if (act === 'nc-close' || act === 'nc-close-bg') { UI.nc = null; rerender(); }
    else if (act === 'nc-next') { captureNc(); if (UI.nc.step === 1 && (!UI.nc.name.trim() || !UI.nc.brief.trim())) { toast('Add a client name and mandate goal'); return; } UI.nc.step++; rerender(); }
    else if (act === 'nc-back') { captureNc(); UI.nc.step--; rerender(); }
    else if (act === 'nc-rm') { captureNc(); UI.nc.files.splice(+el.getAttribute('data-i'), 1); rerender(); }
    else if (act === 'nc-conn') { captureNc(); var cs = UI.nc.connectors, i = cs.indexOf(id); if (i >= 0) cs.splice(i, 1); else cs.push(id); rerender(); }
    else if (act === 'nc-opt') { captureNc(); UI.nc.answers[el.getAttribute('data-q')] = v; rerender(); }
    else if (act === 'nc-submit') {
      captureNc(); var n = UI.nc, base = slug(n.name), cid = base, k = 2; while (getClient(cid)) cid = base + '-' + k++;
      S.clients.push({ id: cid, name: n.name.trim(), initials: initials(n.name), website: n.website.trim(), brief: n.brief.trim(), goal: n.answers.side || 'New mandate', created: today(), connectors: n.connectors, answers: n.answers, files: n.files });
      save(); UI.nc = null; location.hash = '#/c/' + cid + '/overview'; toast('Client created · Sailboard is building the profile');
    }
    else if (act === 'toggle-block') { S.open[id] = !S.open[id]; save(); rerender(); }
    else if (act === 'blocks-all') { D.blocks.forEach(function (b) { S.open[b.id] = v === '1'; }); save(); rerender(); }
    else if (act === 'scroll') { var t = document.getElementById(el.getAttribute('data-to')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (act === 'toggle-metric') { S.mopen[id] = !S.mopen[id]; save(); rerender(); }
    else if (act === 'vc') { UI.vc = v; rerender(); }
    else if (act === 'vc-hl') { UI.vcHl = UI.vcHl === v ? null : v; rerender(); }
    else if (act === 'mgroup') { UI.mgroup = v; rerender(); }
    else if (act === 'mclear') { for (var f in UI.mf) UI.mf[f] = []; UI.mq = ''; rerender(); }
    else if (act === 'kind') { UI.kind = v; rerender(); }
    else if (act === 'approve') { S.approved = true; S.act[c.id + ':a-p4'] = 'Done'; save(); rerender(); toast('Profile approved'); }
    else if (act === 'send-q') { var cnt = 0; D.questions.forEach(function (q) { if (!S.qoff[q.id]) { cnt++; if (q.gap && gapStatus(q.gap) === 'open') { S.gaps[q.gap] = 'requested'; S.act[c.id + ':a-' + q.gap] = 'Requested'; } } }); S.act[c.id + ':a-p3'] = 'Done'; S.sent = true; save(); rerender(); toast(cnt + ' questions approved · linked gaps marked requested'); }
    else if (act === 'answered') { setStatus(c, findAct(c, id), 'Awaiting transcript'); rerender(); toast('Waiting for a transcript to verify the answer'); }
    else if (act === 'done') { setStatus(c, findAct(c, id), 'Done'); rerender(); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, act = el.getAttribute('data-act'), kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id'), c = current.c;
    var upload = el.getAttribute('data-upload');
    if (el.id === 'nc-files') { captureNc(); readFiles(el.files, function (fs) { UI.nc.files = UI.nc.files.concat(fs); rerender(); }); return; }
    if (upload && c) {
      readFiles(el.files, function (fs) {
        if (upload === 'transcript') fs.forEach(function (d) { d.type = 'Call transcript'; d.status = 'Transcript'; });
        addUploads(c, fs);
        if (upload === 'transcript' && fs[0]) { S.verified[c.id + ':' + id] = fs[0].id; setStatus(c, findAct(c, id), 'Verified'); toast('Transcript added to the Data Hub · actionable verified'); }
        else toast(fs.length + ' document(s) added to the Data Hub');
        rerender();
      });
      return;
    }
    if (act === 'check') { S.checks[el.getAttribute('data-key')] = el.checked; save(); rerender(); }
    else if (act === 'q-toggle') { S.qoff[id] = !el.checked; save(); rerender(); }
    else if (kind === 'qowner') { S.qowner[id] = el.value; save(); rerender(); toast('Question tagged to ' + P[el.value].name); }
    else if (kind === 'owner') { S.owner[c.id + ':' + id] = el.value || null; save(); rerender(); }
    else if (kind === 'astatus') { setStatus(c, findAct(c, id), el.value); rerender(); }
    else if (kind === 'verify' && el.value) { S.verified[c.id + ':' + id] = el.value; setStatus(c, findAct(c, id), 'Verified'); rerender(); toast('Verified against transcript'); }
    else if (kind === 'dtype') { UI.dtype = el.value; rerender(); }
    else if (kind === 'dsource') { UI.dsource = el.value; rerender(); }
    else if (el.hasAttribute('data-filter')) { var arr = UI.mf[el.getAttribute('data-filter')], i = arr.indexOf(el.value); if (el.checked && i < 0) arr.push(el.value); if (!el.checked && i >= 0) arr.splice(i, 1); rerender(); }
  });
  document.addEventListener('input', function (e) {
    var act = e.target.getAttribute('data-act'); if (['cq', 'aq', 'dq', 'mq'].indexOf(act) < 0) return;
    UI[act] = e.target.value; var pos = e.target.selectionStart; rerender();
    var n = document.querySelector('[data-act="' + act + '"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  });

  route();
})();
