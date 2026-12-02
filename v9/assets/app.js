/* Sailboard Banker OS — v9. v8 plus a server (server.js) that keeps the Gemini key: the copilot,
 * profile building from uploads (summary, scorecard, flags, questions, key figures, gaps), transcript
 * reading and per-section 'Refresh with AI' all run on Gemini. PDFs and images are read by Gemini;
 * Word, Excel and PowerPoint files are read in the browser.
 * v8 notes: v7 plus: one sources link at the end of each section, a company
 * summary written from the company-intro prompt, key figures by month / quarter / LTM with
 * highlights (stands out · could be better · stress-test) and a real .xlsx download, actionables
 * split into pending calls / information / data points, questions split into missing data points
 * vs general, an optional floating copilot, and a lighter, calmer layout.
 * v7 notes: v6 plus: one primary action per actionable, and uploading a
 * transcript parses it: answered gaps close automatically and numbers that contradict earlier
 * sources open a Reconciliation actionable with both sources side by side.
 * v6 notes: (light + dark). v5 plus: theme toggle, Overview grouped into
 * 'Understand the business' and 'Ask the team', client-materials view per scorecard dimension,
 * plain-language tailwinds/headwinds, calendar meetings with notes capture, a first-cut narrative
 * built from section instructions, and a reading list.
 * v5 notes: v4 plus: an 'At a glance' summary, a Deal snapshot,
 * Monthly/Quarterly metrics with a growth row, a competitor comparison (overlap, threat),
 * banker-adjusted scores and a team breakdown before sending questions.
 * v4 notes:
 * reordered onboarding (+custom connectors, competitors, notes), a single collapsible Overview
 * (company, founders, scorecard with tailwinds/headwinds, green/red flags, typed + editable questions
 * tagged to teams, competitors, time-based metrics with formulas), doc links that bring you back,
 * and one static "Append to Data Hub" action. No build step. */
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
  function url(u) { if (!u) return ''; return /^https?:\/\//i.test(u) ? u : 'https://' + u; }
  var P = idx(D.people), G = idx(D.gaps), M = idx(D.meetings), T = idx(D.teams), DIM = idx(D.dimensions);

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
    sail: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v15M12 3l7 13H12M12 6L6 16h6"/><path d="M4 20h16"/></svg>',
    up: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
    back: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
    sun: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    ext: '<svg class="icon" style="width:12px;height:12px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
  };

  /* ---------------- persisted state ---------------- */
  var KEY = 'sailboard-v9-state';
  /* Demo reset: open the page with ?reset to start again from a clean state. */
  if (/[?&]reset(=|&|$)/.test(location.search)) { try { localStorage.removeItem(KEY); } catch (e) {} history.replaceState(null, '', location.pathname + location.hash); }
  var S = { user: null, clients: [], gaps: {}, act: {}, owner: {}, checks: {}, verified: {}, uploads: {}, qoff: {}, qteam: {}, qtext: {}, open: {}, scores: {}, comps: {}, company: {}, docread: {}, sent: {}, approved: {}, copilot: false, theme: 'light', meetnotes: {}, narr: {}, narrHow: {}, recs: {}, ans: {}, summary: {}, ai: {}, ansA: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) for (var k in saved) S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Browser storage is full — large uploads are not kept'); } }
  var UI = { kind: 'All', aq: '', dq: '', dtype: 'All', dsource: 'All', cq: '', chats: {}, nc: null, qtype: 'All', qteamf: 'all', qopen: {}, qedit: {}, mopen: {}, dopen: {}, mmode: 'm', vc: 'all', vcHl: null, back: null, dtab: {}, meetEdit: null, narrEdit: null, lastRun: null, srcOpen: {}, qgroup: 'both', howOpen: false, sumEdit: false, aiBusy: {}, loginErr: '' };
  function applyTheme() { document.documentElement.setAttribute('data-theme', S.theme === 'light' ? 'light' : 'dark'); }
  applyTheme();

  function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2400); }
  var TONE = { 'Founder-ready': 't-green', 'Derived': 't-blue', 'Projection': 't-purple', 'Unverified': 't-yellow', 'Missing': 't-amber', 'Must-have': 't-amber', 'Will ask': 't-blue', 'Open': 't-amber', 'Requested': 't-yellow', 'Awaiting transcript': 't-purple', 'Verified': 't-green', 'Done': 't-green', 'Information gap': 't-blue', 'Reconciliation': 't-amber', 'Process gap': 't-accent', 'Clarifying question': 't-yellow', 'Meeting prep': 't-purple', 'Read': 't-green', 'Not yet read': 't-amber', 'Uploaded': 't-blue', 'Transcript': 't-purple', 'Data request': 't-accent', 'Diligence': 't-purple', 'Push-back': 't-amber', 'Clarifying': 't-yellow', 'open': 't-amber', 'requested': 't-yellow', 'received': 't-green',
    'Pending call': 't-purple', 'Pending information': 't-blue', 'Pending data point': 't-accent', 'Sources disagree': 't-amber', 'To do': 't-grey' };
  function chip(text, tone) { return '<span class="chip ' + (tone || TONE[text] || 't-grey') + '">' + esc(text) + '</span>'; }

  /* ---------------- clients ---------------- */
  function demoClient() { var m = D.mandates[0]; return { id: m.id, name: m.name, initials: m.initials, website: m.website, goal: m.deal, created: m.created, demo: true,
    answers: { side: 'Fundraise', stage: 'Mandate signed', close: 'Q1 2027', contact: 'Meera, Founder & CEO' }, notes: D.client.brief }; }
  function clients() { return [demoClient()].concat(S.clients); }
  function getClient(id) { return clients().filter(function (c) { return c.id === id; })[0]; }
  function cl(c, section, extra) { return '#/c/' + c.id + '/' + section + (extra ? '/' + extra : ''); }
  function teamName(id) { return T[id] ? T[id].name : 'Banker team'; }
  function teamOfPerson(p) { return D.personTeam[p] || 'banker'; }
  function competitors(c) { return (S.comps[c.id] || (aiHas(c, 'competitors') ? AIP(c).competitors : c.demo ? D.competitorsDefault : (c.comps || []))).slice(); }
  function company(c) { var o = S.company[c.id] || {}; return { desc: o.desc != null ? o.desc : (c.demo ? D.company.description : ''), links: o.links || {} }; }
  function founders(c) { return c.demo ? D.founders : (c.founder ? [{ id: 'f1', name: c.founder, role: 'Founder', linkedin: c.linkedin || '', fmf: null, background: [], fmfWhy: '' }] : []); }

  /* ---------------- docs (Data Hub) ---------------- */
  function docsFor(c) { return (c.demo ? D.docs.slice() : (c.files || []).slice()).concat(S.uploads[c.id] || []); }
  function docById(c, id) { return docsFor(c).filter(function (d) { return d.id === id; })[0]; }
  function docHref(c, id, aid) { var h = cl(c, 'datahub', id) + '?back=' + encodeURIComponent(location.hash || cl(c, 'overview')); return aid ? h + '&a=' + aid : h; }
  function docLink(c, id, label, aid) { var d = docById(c, id); if (!d) return ''; return '<a class="pill doc" href="' + docHref(c, id, aid) + '">' + I.doc + esc(label || d.title) + '</a>'; }
  /* One sources link per section, at the end, instead of a link after every line. `items` are
   * doc ids or { doc, loc } pairs; duplicates are merged and each doc lists the places it is cited. */
  function srcFooter(c, key, items) {
    var by = {}, order = [];
    (items || []).forEach(function (x) { var id = typeof x === 'string' ? x : x.doc, loc = typeof x === 'string' ? '' : x.loc; if (!id || !docById(c, id)) return; if (!by[id]) { by[id] = []; order.push(id); } if (loc && by[id].indexOf(loc) < 0) by[id].push(loc); });
    if (!order.length) return '';
    var open = !!UI.srcOpen[key];
    return '<div class="srcs' + (open ? ' open' : '') + '"><button class="srcs-btn" data-act="srcs" data-id="' + esc(key) + '" aria-expanded="' + open + '">' + I.doc + 'Sources · ' + order.length + I.chev + '</button>' +
      (open ? '<div class="srcs-list">' + order.map(function (id) { return '<a class="srcs-item" href="' + docHref(c, id) + '"><span>' + esc(docById(c, id).title) + '</span>' + (by[id].length ? '<span class="muted">' + esc(by[id].join(' · ')) + '</span>' : '') + '</a>'; }).join('') + '</div>' : '') + '</div>';
  }
  function fileFormat(name) { var e = (name.split('.').pop() || '').toUpperCase(); return { XLSX: 'XLSX', XLS: 'XLSX', CSV: 'CSV', PDF: 'PDF', DOCX: 'Doc', DOC: 'Doc', PPTX: 'Slides', PPT: 'Slides', TXT: 'Text', MD: 'Text', VTT: 'Transcript', SRT: 'Transcript' }[e] || e || 'File'; }
  function fileType(name) {
    var n = name.toLowerCase();
    if (/transcript|call|granola|meeting|\.vtt$|\.srt$/.test(n)) return 'Call transcript';
    if (/\.(xlsx|xls|csv)$/.test(n) || /financ|mis|model|budget/.test(n)) return 'Financials';
    if (/deck|pitch|\.pptx?$/.test(n)) return 'Pitch deck';
    if (/cap.?table/.test(n)) return 'Cap table';
    return 'Document';
  }
  /* ---------------- questions ---------------- */
  function questions(c) {
    var list;
    if (aiHas(c, 'questions')) list = AIP(c).questions.map(function (q, i) { return Object.assign({ id: 'aq' + i, evidence: [], ai: true }, q, { team: T[q.team] ? q.team : 'founders' }); });
    else if (c.demo) list = D.questions4.map(function (q) { return Object.assign({}, q); });
    else {
      var a = c.answers || {};
      list = [
        { id: 'n1', type: 'Data request', team: 'finance', dim: 'financials', text: 'Please share monthly financials (revenue, gross margin, burn) for the last 24 months.', about: 'Needed to build the metrics table and unit economics.', evidence: [] },
        { id: 'n2', type: 'Information gap', team: 'founders', dim: 'traction', text: 'What are your key traction metrics today, and how have they moved over the last 6 months?', about: 'Traction is the first block investors read.', evidence: [] },
        { id: 'n3', type: 'Clarifying', team: 'founders', dim: 'team', text: 'What does success look like for this ' + (a.side || 'mandate').toLowerCase() + '?', about: 'Frames the storyline and the investor list.', evidence: [] },
        { id: 'n4', type: 'Diligence', team: 'founders', dim: 'competition', text: 'Who do you lose deals to, and why?', about: 'Feeds the competition block and benchmarks.', evidence: [] },
        { id: 'n5', type: 'Clarifying', team: 'founders', dim: 'team', text: 'Who else on your team should we speak to, and about what?', about: 'Maps questions to the right team.', evidence: [] }
      ];
      if (!a.close) list.push({ id: 'n6', type: 'Clarifying', team: 'founders', dim: 'team', text: 'What is the target close or launch date?', about: 'Not given during onboarding.', evidence: [] });
    }
    (S.recs[c.id] || []).forEach(function (r) { list.push({ id: 'q-' + r.id, type: 'Clarifying', team: r.team, dim: r.id === 'partners' ? 'traction' : 'model', text: r.question, about: 'Raised automatically: two sources disagree on ' + r.metric.toLowerCase() + '.', evidence: [{ t: 'Transcript: ' + r.newQuote, doc: r.newDoc }, { t: r.prevLoc + ': ' + r.prevQuote, doc: r.prevDoc }] }); });
    return list.map(function (q) { var k = c.id + ':' + q.id; q.team = S.qteam[k] || q.team; q.text = S.qtext[k] || q.text; q.edited = !!S.qtext[k]; q.on = !S.qoff[k];
      q.dp = q.ai && q.dp != null ? !!q.dp : q.type === 'Data request' || q.type === 'Information gap' && !q.gap && /metric|financ|number/i.test(q.text + q.about) || !!(q.gap && D.dataPointGaps.indexOf(q.gap) >= 0) || /^q-/.test(q.id); return q; });
  }
  /* Actionable groups (v8): pending calls, pending information, pending data points, sources disagree, to do. */
  var GROUPS = [['open', 'All open'], ['calls', 'Pending calls'], ['info', 'Pending information'], ['data', 'Pending data points'], ['recon', 'Sources disagree'], ['todo', 'To do'], ['done', 'Done']];
  var GROUP_LABEL = { calls: 'Pending call', info: 'Pending information', data: 'Pending data point', recon: 'Sources disagree', todo: 'To do' };
  function groupOf(a) {
    if (a.aiGroup) return a.aiGroup;
    if (a.kind === 'Meeting prep' || /^a-notes-/.test(a.id) || a.id === 'a-p2') return 'calls';
    if (a.kind === 'Reconciliation') return 'recon';
    if (a.kind === 'Information gap') return (a.gap ? D.dataPointGaps.indexOf(a.gap) >= 0 : a.id === 'a-k2') ? 'data' : 'info';
    if (a.kind === 'Clarifying question') return 'info';
    return 'todo';
  }

  /* ---------------- actionables ---------------- */
  var GAP_TO_STATUS = { open: 'Open', requested: 'Requested', received: 'Verified' };
  function gapStatus(id) { return S.gaps[id] || G[id].status; }
  function actionables(c) {
    var list = [], qs = questions(c);
    if (c.demo) {
      var nm = D.meetings.filter(function (m) { return m.when !== 'past'; });
      D.gaps.forEach(function (g) {
        var dim = D.dimensions.filter(function (d) { return qs.some(function (q) { return q.gap === g.id && q.dim === d.id; }); })[0];
        var meet = nm.filter(function (m) { return m.with.indexOf(g.owner) >= 0; })[0];
        list.push({ id: 'a-' + g.id, kind: 'Information gap', title: g.title, detail: (dim ? 'Needed for ' + dim.name + '. ' : '') + 'Expected from: ' + g.expected + '.', owner: teamOfPerson(g.owner), due: meet ? meet.date.split('·')[0].trim() : '—', priority: g.priority,
          docs: dim ? dim.sources : [], questions: qs.filter(function (q) { return q.gap === g.id; }).map(function (q) { return q.text; }),
          prep: (meet ? ['Raise in: ' + meet.title + ' (' + meet.date + ')'] : []).concat(['Read the linked documents before asking', 'Record the answer in a transcript so it can be verified']),
          status: GAP_TO_STATUS[gapStatus(g.id)], verify: true, gap: g.id });
      });
      D.infoFromDeal.forEach(function (x) {
        list.push({ id: 'a-' + x.id, kind: 'Information gap', title: x.k, detail: x.detail + ' Shown as “to confirm” in Ask the team → Deal snapshot.', owner: x.team, due: 'Before data pack', priority: 'Will ask', docs: ['d1', 'r2'], questions: ['Can you share or confirm: ' + x.k.toLowerCase() + '?'], prep: ['Raise it in the next founder call', 'Record the answer in a transcript so it can be verified'], status: 'Open', verify: true });
      });
      D.calendar.filter(function (m) { return m.when === 'past' && !m.transcript; }).forEach(function (m) {
        list.push({ id: 'a-notes-' + m.id, kind: 'Process gap', title: 'Add notes: ' + m.title, detail: 'No Granola transcript was found for the meeting on ' + m.date + '. Add notes so anything said there can be verified.', owner: 'banker', due: 'Today', docs: [], questions: [], prep: ['Open Overview → Ask the team → Meetings and add notes'], status: S.meetnotes[c.id + ':' + m.id] ? 'Done' : 'Open', verify: false });
      });
      D.processGaps.forEach(function (p) { list.push({ id: 'a-' + p.id, kind: 'Process gap', title: p.title, detail: p.detail, owner: p.owner ? teamOfPerson(p.owner) : 'banker', due: p.due, docs: [], questions: [], prep: p.prep, status: p.status, verify: false }); });
      D.flags.filter(function (f) { return f.kind !== 'Risk'; }).forEach(function (f, i) {
        list.push({ id: 'a-f' + i, kind: 'Clarifying question', title: f.title, detail: f.detail, owner: 'founders', due: '26 Nov', docs: ['r2', 'r3'], questions: [(f.kind === 'Check' ? 'Can you confirm: ' : 'How would you answer this push-back: ') + f.detail], prep: ['Have the source transcript open'], status: 'Open', verify: true });
      });
      nm.forEach(function (m) {
        var teams = m.with.map(teamOfPerson);
        list.push({ id: 'a-' + m.id, kind: 'Meeting prep', title: 'Prep: ' + m.title, detail: m.goal, owner: teams[0], due: m.date.split('·')[0].trim(),
          docs: D.dimensions.filter(function (d) { return d.teams.some(function (t) { return teams.indexOf(t) >= 0; }); }).map(function (d) { return d.sources[0]; }).filter(uniq),
          questions: qs.filter(function (q) { return teams.indexOf(q.team) >= 0; }).map(function (q) { return q.text; }),
          prep: D.gaps.filter(function (g) { return m.with.indexOf(g.owner) >= 0 && gapStatus(g.id) !== 'received'; }).map(function (g) { return 'Close gap: ' + g.title + ' — ' + teamName(teamOfPerson(g.owner)); }).concat(['Turn on transcript recording', 'Append the transcript to the Data Hub after the meeting']),
          status: 'Open', verify: true });
      });
      (S.recs[c.id] || []).forEach(function (r) {
        list.push({ id: 'a-' + r.id, kind: 'Reconciliation', title: 'Conflict: ' + r.metric, detail: 'Transcript says ' + r.newVal + '; ' + r.prevLoc + ' says ' + r.prevVal + '. Confirm which is right before it goes in the data pack.', owner: r.team, due: 'Before data pack', docs: [r.newDoc, r.prevDoc], questions: [r.question], prep: [], status: r.resolved ? 'Done' : 'Open', verify: false, rec: r });
      });
    } else {
      var docs = docsFor(c), a = c.answers || {};
      ((AIP(c) || {}).gaps || []).forEach(function (g, i) { list.push({ id: 'a-ai' + i, kind: 'Information gap', aiGroup: g.group === 'data' ? 'data' : 'info', title: g.title, detail: g.detail || '', owner: T[g.team] ? g.team : 'founders', due: 'Before data pack', priority: g.priority || 'Will ask', docs: [], questions: [], prep: ['Ask in the next call', 'Record the answer in a transcript so it can be verified'], status: 'Open', verify: true }); });
      list.push({ id: 'a-k1', kind: 'Process gap', title: 'Review the auto-built profile', detail: 'Sailboard drafted the overview from ' + docs.length + ' file(s). Check it before anything is shared.', owner: 'banker', due: 'This week', docs: [], questions: [], prep: ['Read the overview', 'Correct anything the agent got wrong'], status: 'Open', verify: false });
      if (!hasAIFig(c) && !docs.some(function (d) { return d.type === 'Financials'; })) list.push({ id: 'a-k2', kind: 'Information gap', title: 'Financials not uploaded', detail: 'No workbook or MIS found, so the metrics table and unit economics cannot be built.', owner: 'finance', due: 'This week', docs: [], questions: [qs[0].text], prep: [], status: 'Open', verify: true });
      list.push({ id: 'a-k3', kind: 'Meeting prep', title: 'Kick-off call with ' + (a.contact || 'the client'), detail: 'Confirm the mandate goal and collect missing materials.', owner: 'founders', due: 'Next week', docs: docs.slice(0, 3).map(function (d) { return d.id; }), questions: qs.slice(1, 5).map(function (q) { return q.text; }), prep: ['Re-read the additional notes', 'Turn on transcript recording'], status: 'Open', verify: true });
      D.connectors.forEach(function (k) { if ((c.connectors || []).indexOf(k.id) < 0) list.push({ id: 'a-c-' + k.id, kind: 'Process gap', title: 'Connect ' + k.name, detail: k.detail + ' — not connected, so nothing from it is read.', owner: 'banker', due: '—', docs: [], questions: [], prep: [], status: 'Open', verify: false }); });
      (c.custom || []).forEach(function (n, i) { list.push({ id: 'a-cc' + i, kind: 'Process gap', title: 'Custom connector requested: ' + n, detail: 'Suggested during onboarding. The Sailboard team will confirm whether it can be added.', owner: 'banker', due: '—', docs: [], questions: [], prep: [], status: 'Requested', verify: false }); });
      if (!competitors(c).length) list.push({ id: 'a-k5', kind: 'Process gap', title: 'Add competitors', detail: 'Benchmarks are pulled from the competitor list. Add them in Overview → Competitors.', owner: 'banker', due: '—', docs: [], questions: [], prep: [], status: 'Open', verify: false });
    }
    return list.map(function (x) {
      var key = c.id + ':' + x.id;
      if (S.act[key]) x.status = S.act[key];
      if (S.owner[key]) x.owner = S.owner[key];
      x.transcript = S.verified[key] || null;
      if (x.gap && S.ans[c.id] && S.ans[c.id][x.gap]) x.answer = S.ans[c.id][x.gap];
      if (!x.answer && S.ansA[c.id] && S.ansA[c.id][x.id]) x.answer = S.ansA[c.id][x.id];
      x.group = groupOf(x);
      return x;
    });
  }
  function isOpen(a) { return a.status !== 'Verified' && a.status !== 'Done'; }
  function findAct(c, id) { return actionables(c).filter(function (x) { return x.id === id; })[0]; }
  function setStatus(c, a, st) { S.act[c.id + ':' + a.id] = st; if (a.gap) S.gaps[a.gap] = st === 'Verified' ? 'received' : st === 'Open' ? 'open' : 'requested'; save(); }

  /* ================= v9: server + AI layer =================
   * The Gemini key lives on the server (server.js). The browser talks to /api/*. If the page is
   * opened without the server (e.g. GitHub Pages), AI is off and the demo behaves as in v8. */
  var AI = { on: false, offline: true, model: '', needsCode: false };
  /* Where the API lives: the same site when the server hosts the page, or the server named in
   * assets/config.js (SB_API) when the page is a static copy, e.g. on GitHub Pages. */
  var API_BASE = String(window.SB_API || '').replace(/\/+$/, ''), TOKEN_KEY = 'sailboard-v9-token';
  function apiHeaders(json) { var h = json ? { 'Content-Type': 'application/json' } : {}, t = localStorage.getItem(TOKEN_KEY); if (t) h.Authorization = 'Bearer ' + t; return h; }
  function api(path, body) {
    return fetch(API_BASE + path, { method: body ? 'POST' : 'GET', credentials: API_BASE ? 'omit' : 'same-origin', headers: apiHeaders(!!body), body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        if (!/json/.test(r.headers.get('Content-Type') || '')) throw new Error('No Sailboard server at this address');
        return r.json().catch(function () { return {}; }).then(function (j) { if (r.status === 401 && path !== '/api/login') sessionExpired(); if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status)); if (j.token) localStorage.setItem(TOKEN_KEY, j.token); return j; });
      });
  }
  function sessionExpired() { localStorage.removeItem(TOKEN_KEY); if (!S.user) return; S.user = null; save(); toast('Your session ended. Please sign in again.'); location.hash = '#/'; route(); }

  /* ---- the client profile: AI output, per key, layered over the demo data ---- */
  var DIM_NAMES = { team: 'Team & founder-market fit', market: 'Market', product: 'Product & technology', traction: 'Traction', competition: 'Competition', model: 'Business model', moat: 'Moat & defensibility', financials: 'Financials & unit economics' };
  var AI_KEYS = { summary: ['summary', 'discrepancy', 'sector'], scorecard: ['dimensions'], flags: ['greenFlags', 'redFlags'], questions: ['questions'], metrics: ['figures'], competitors: ['competitors'], deal: ['deal'] };
  function AIP(c) { return S.ai[c.id] || null; }
  function aiHas(c, k) { var p = AIP(c); return !!(p && p[k] && (typeof p[k] === 'string' ? p[k] : p[k].length)); }
  function dims(c) {
    if (aiHas(c, 'dimensions')) return AIP(c).dimensions.filter(function (d) { return DIM_NAMES[d.id]; }).map(function (d) {
      return { id: d.id, name: DIM_NAMES[d.id], score: Math.max(1, Math.min(10, Math.round(+d.score || 5))), summary: d.summary || '', tail: d.tail || [], head: d.head || [], facts: d.facts || [], sources: (d.facts || []).map(function (f) { return f.doc; }).filter(Boolean), qs: null, teams: [], ai: true };
    });
    return c.demo ? D.dimensions : null;
  }
  function dimFacts(d) { return d.facts || (D.clientFacts || {})[d.id] || []; }
  function flagsOf(c) {
    if (aiHas(c, 'greenFlags') || aiHas(c, 'redFlags')) return { green: AIP(c).greenFlags || [], red: AIP(c).redFlags || [] };
    return c.demo ? { green: D.greenFlags, red: D.redFlags } : null;
  }
  function sumDisc(c) { var p = AIP(c); if (p && p.summary != null && S.summary[c.id] == null) return p.discrepancy || ''; return c.demo && S.summary[c.id] == null ? D.summary.discrepancy : ''; }
  function sumSources(c) { return aiHas(c, 'summary') ? docsFor(c).map(function (d) { return d.id; }) : c.demo ? D.summary.sources : []; }
  function aiSources(c, id) {
    var p = AIP(c); if (!p) return null;
    if (id === 'flags' && flagsOf(c) && (aiHas(c, 'greenFlags') || aiHas(c, 'redFlags'))) return flagsOf(c).green.concat(flagsOf(c).red).map(function (f) { return f.doc; }).filter(Boolean);
    if (id === 'metrics' && aiHas(c, 'figures')) return p.figures.map(function (f) { return f.source; }).filter(Boolean);
    if (id === 'deal' && aiHas(c, 'deal')) return p.deal.map(function (x) { return x.doc; }).filter(Boolean);
    return null;
  }
  function aiBusy(c, id) { return !!UI.aiBusy[c.id + ':' + id]; }
  function aiBtn(c, id) {
    if (!AI.on) return '';
    var busy = aiBusy(c, id) || aiBusy(c, 'all'), keys = AI_KEYS[id] || [], has = keys.some(function (k) { return aiHas(c, k); });
    return '<button class="btn sm ai-btn" data-act="ai-refresh" data-id="' + id + '"' + (busy ? ' disabled' : '') + ' title="Redo this section from the latest Data Hub">' + I.spark + (busy ? 'Working…' : 'Refresh with AI') + '</button>' +
      (c.demo && has && !busy ? '<button class="btn sm ghost" data-act="ai-clear" data-id="' + id + '" title="Go back to the original demo content">Restore original</button>' : '');
  }
  function docText(d) { return d.raw || (d.content || []).join('\n\n'); }
  function clientPayload(c) { return { name: c.name, website: c.website, goal: c.goal, answers: c.answers, notes: c.notes, founder: c.founder, comps: competitors(c) }; }
  /* Build the whole profile, or only the keys behind one section. Results merge into S.ai[c.id]. */
  function buildProfile(c, sec) {
    var keys = sec && sec !== 'all' ? AI_KEYS[sec] : null, bk = c.id + ':' + (sec || 'all');
    if (UI.aiBusy[bk]) return;
    UI.aiBusy[bk] = true; rerender();
    var docs = docsFor(c).map(function (d) { return { id: d.id, title: d.title, type: d.type, text: docText(d) }; });
    toast(keys ? 'Gemini is redoing this section…' : 'Gemini is reading ' + docs.length + ' document(s) and building the profile…');
    api('/api/analyze', { task: 'profile', only: keys, client: clientPayload(c), docs: docs }).then(function (j) {
      var p = S.ai[c.id] = S.ai[c.id] || {};
      (keys || Object.keys(j)).forEach(function (k) { if (k.charAt(0) !== '_' && j[k] != null) p[k] = j[k]; });
      if (keys && keys.indexOf('dimensions') >= 0 || !keys) Object.keys(S.scores).forEach(function (k) { if (k.indexOf(c.id + ':') === 0) delete S.scores[k]; });
      if (!keys) { S.summary[c.id] != null && delete S.summary[c.id]; }
      p._at = today(); p._model = j._model; save();
      toast(keys ? 'Section updated by ' + j._model : 'Profile built by ' + j._model);
    }).catch(function (e) { toast(e.message); }).then(function () { delete UI.aiBusy[bk]; rerender(); });
  }
  function aiClear(c, sec) { var p = AIP(c); if (!p) return; (AI_KEYS[sec] || []).forEach(function (k) { delete p[k]; }); save(); rerender(); toast('Original content restored'); }

  /* ---- key figures extracted by the AI (any client) ---- */
  function hasAIFig(c) { return aiHas(c, 'figures'); }
  function aiPeriods(c) { var ps = []; AIP(c).figures.forEach(function (f) { (f.values || []).forEach(function (v) { if (ps.indexOf(v.period) < 0) ps.push(v.period); }); }); return ps.slice(-12); }
  function aiNum(v) { v = +v; if (v == null || isNaN(v)) return '—'; var a = Math.abs(v); return a >= 1000 ? Math.round(v).toLocaleString('en-IN') : a >= 10 ? String(+v.toFixed(1)) : String(+v.toFixed(2)); }
  function aiFigSummary(c) { var f = AIP(c).figures; var hl = f.filter(function (x) { return x.highlight; }); return f.length + ' figures extracted by AI · ' + hl.filter(function (x) { return x.highlight.tone === 'strong'; }).length + ' stand out · ' + hl.filter(function (x) { return x.highlight.tone === 'stress'; }).length + ' to stress-test'; }
  function aiFigures(c) {
    var f = AIP(c).figures, ps = aiPeriods(c);
    var hlCols = D.highlightTypes.map(function (t) {
      var items = f.filter(function (x) { return x.highlight && x.highlight.tone === t.id; });
      return '<div class="hl-col hl-' + t.id + '"><div class="hl-head"><b>' + esc(t.name) + '</b><span class="small muted">' + esc(t.desc) + '</span></div>' + (items.length ? items.map(function (x) { var last = (x.values || [])[x.values.length - 1]; return '<div class="hl-item"><span class="hl-top"><span class="hl-name">' + esc(x.name) + '</span><span class="hl-val">' + (last ? esc(aiNum(last.value) + ' ' + (x.unit || '')) : '—') + '</span></span><span class="small ink2">' + esc(x.highlight.why) + '</span></div>'; }).join('') : '<div class="small muted">None flagged.</div>') + '</div>';
    }).join('');
    var rows = f.map(function (x) {
      var byP = {}; (x.values || []).forEach(function (v) { byP[v.period] = v.value; });
      var h = x.highlight, d = docById(c, x.source);
      return '<tr' + (h ? ' class="hl-row-' + h.tone + '"' : '') + '><td class="ref">·</td><td><div style="font-weight:600">' + esc(x.name) + '</div><div class="small muted">' + esc(x.unit || '') + (d ? ' · ' + esc(d.title) : '') + '</div></td>' + ps.map(function (p) { return '<td class="num">' + (byP[p] != null ? esc(aiNum(byP[p], x.unit)) : '—') + '</td>'; }).join('') + '<td>' + (h ? chip(HL[h.tone][0], HL[h.tone][1]) : '') + '</td></tr>';
    }).join('');
    return '<div class="ai-note">' + I.spark + 'Extracted by ' + esc(AIP(c)._model || 'Gemini') + ' from the Data Hub' + (AIP(c)._at ? ' on ' + esc(AIP(c)._at) : '') + '. Check each number against its source before it goes in the pack.</div>' +
      '<div class="subhead" style="margin-top:6px">Highlights</div><div class="hl-grid">' + hlCols + '</div>' +
      '<div class="subhead">The numbers</div><div class="tablewrap"><table class="sheet"><thead><tr><th>Ref</th><th>Metric</th>' + ps.map(function (p) { return '<th class="num">' + esc(p) + '</th>'; }).join('') + '<th>Highlight</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function aiXlsx(c) {
    var f = AIP(c).figures, ps = aiPeriods(c);
    var rows = [['Metric', 'Unit'].concat(ps).concat(['Highlight', 'Source'])].concat(f.map(function (x) { var byP = {}; (x.values || []).forEach(function (v) { byP[v.period] = v.value; }); var d = docById(c, x.source); return [x.name, x.unit || ''].concat(ps.map(function (p) { return byP[p] != null ? +byP[p] : null; })).concat([x.highlight ? HL[x.highlight.tone][0] + ': ' + x.highlight.why : '', d ? d.title : '']); }));
    var notes = [['Note'], [c.name + ' · key figures extracted by ' + (AIP(c)._model || 'Gemini') + ' · exported ' + today()], ['AI-extracted: check every number against its source document before use.']];
    downloadXlsx(c, [['Key figures', sheetXml(rows, [36, 10].concat(ps.map(function () { return 13; })).concat([70, 40]))], ['Notes', sheetXml(notes, [100])]]);
  }

  /* ---- reading uploads: text, Office files (in the browser), PDFs and images (Gemini) ---- */
  function needsAI(n) { return /\.(pdf|png|jpe?g|webp)$/i.test(n); }
  function mimeOf(n) { n = n.toLowerCase(); return /\.pdf$/.test(n) ? 'application/pdf' : /\.png$/.test(n) ? 'image/png' : /\.webp$/.test(n) ? 'image/webp' : 'image/jpeg'; }
  function b64(buf) { var u = new Uint8Array(buf), s = '', CH = 0x8000; for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH)); return btoa(s); }
  function setText(d, raw) {
    raw = String(raw || '').slice(0, 60000); if (!raw.trim()) { d.status = 'No text found'; return; }
    d.raw = raw; d.content = /\[\d{1,2}:\d{2}/.test(raw) ? raw.split(/\r?\n/).filter(function (x) { return x.trim(); }).slice(0, 800) : raw.split(/\r?\n\s*\r?\n/).filter(function (x) { return x.trim(); }).slice(0, 300); d.status = 'Read';
  }
  function unzip(buf, want) {
    var u = new Uint8Array(buf), dv = new DataView(buf), eocd = -1, dec = new TextDecoder();
    for (var i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) return Promise.reject(new Error('not a zip file'));
    var n = dv.getUint16(eocd + 10, true), p = dv.getUint32(eocd + 16, true), out = {}, jobs = [];
    for (var k = 0; k < n; k++) {
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      var name = dec.decode(u.subarray(p + 46, p + 46 + nl));
      if (want.test(name)) {
        var start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = u.subarray(start, start + csize);
        jobs.push((function (name, method, data) {
          var got = method === 0 ? Promise.resolve(data) : new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
          return got.then(function (b) { out[name] = dec.decode(b); });
        })(name, method, data));
      }
      p += 46 + nl + xl + cl;
    }
    return Promise.all(jobs).then(function () { return out; });
  }
  function xmlDoc(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
  function tagText(el, tag) { return Array.prototype.map.call(el.getElementsByTagName(tag), function (t) { return t.textContent; }).join(''); }
  function officeText(name, buf) {
    if (/\.docx$/.test(name)) return unzip(buf, /^word\/document\.xml$/).then(function (f) {
      var x = xmlDoc(f['word/document.xml'] || ''); return Array.prototype.map.call(x.getElementsByTagName('w:p'), function (p) { return tagText(p, 'w:t'); }).filter(Boolean).join('\n\n');
    });
    if (/\.pptx$/.test(name)) return unzip(buf, /^ppt\/slides\/slide\d+\.xml$/).then(function (f) {
      return Object.keys(f).sort(function (a, b) { return parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10); }).map(function (k) { var x = xmlDoc(f[k]); return '--- slide ' + k.match(/\d+/)[0] + ' ---\n' + Array.prototype.map.call(x.getElementsByTagName('a:p'), function (p) { return tagText(p, 'a:t'); }).filter(Boolean).join('\n'); }).join('\n\n');
    });
    return unzip(buf, /^xl\/(sharedStrings\.xml|workbook\.xml|worksheets\/sheet\d+\.xml)$/).then(function (f) {
      var ss = f['xl/sharedStrings.xml'] ? Array.prototype.map.call(xmlDoc(f['xl/sharedStrings.xml']).getElementsByTagName('si'), function (si) { return tagText(si, 't'); }) : [];
      var names = f['xl/workbook.xml'] ? Array.prototype.map.call(xmlDoc(f['xl/workbook.xml']).getElementsByTagName('sheet'), function (s) { return s.getAttribute('name'); }) : [];
      return Object.keys(f).filter(function (k) { return /worksheets/.test(k); }).sort(function (a, b) { return parseInt(a.match(/sheet(\d+)/)[1], 10) - parseInt(b.match(/sheet(\d+)/)[1], 10); }).map(function (k) {
        var no = parseInt(k.match(/sheet(\d+)/)[1], 10), x = xmlDoc(f[k]);
        var rows = Array.prototype.slice.call(x.getElementsByTagName('row'), 0, 400).map(function (r) {
          return Array.prototype.slice.call(r.getElementsByTagName('c'), 0, 40).map(function (cel) {
            var t = cel.getAttribute('t'), v = cel.getElementsByTagName('v')[0], val = v ? v.textContent : tagText(cel, 't');
            return t === 's' ? (ss[+val] || '') : val;
          }).join(' | ');
        }).filter(function (l) { return l.replace(/[\s|]/g, ''); });
        return '--- sheet: ' + (names[no - 1] || 'Sheet' + no) + ' ---\n' + rows.join('\n');
      }).join('\n\n');
    });
  }
  function readOne(f) {
    var d = { id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: f.name, type: fileType(f.name), format: fileFormat(f.name), source: 'Upload', added: today(), by: S.user.name, status: 'Uploaded', size: f.size, content: null };
    var n = f.name.toLowerCase();
    function fail(e) { d.status = 'Not readable'; toast('Could not read ' + f.name + (e && e.message ? ': ' + e.message : '')); return d; }
    if (/\.(txt|md|csv|tsv|vtt|srt|json)$/.test(n)) return f.text().then(function (t) { setText(d, t); return d; }, fail);
    if (/\.(docx|xlsx|pptx)$/.test(n)) return f.arrayBuffer().then(function (b) { return officeText(n, b); }).then(function (t) { setText(d, t); return d; }, fail);
    if (needsAI(n)) {
      if (!AI.on) { d.status = 'Needs the AI server to read'; return Promise.resolve(d); }
      if (f.size > 15e6) { d.status = 'Too large to read (15 MB max)'; return Promise.resolve(d); }
      return f.arrayBuffer().then(function (b) { return api('/api/extract', { name: f.name, mime: mimeOf(n), data: b64(b) }); }).then(function (j) { setText(d, j.text); d.readBy = j._model; return d; }, fail);
    }
    d.status = 'No preview for this format'; return Promise.resolve(d);
  }
  function readFiles(list, cb) {
    var files = Array.prototype.slice.call(list || []); if (!files.length) return cb([]);
    if (files.some(function (f) { return /\.(pdf|png|jpe?g|webp|docx|xlsx|pptx)$/i.test(f.name); })) toast('Reading ' + files.length + ' file(s)…');
    Promise.all(files.map(readOne)).then(cb);
  }

  /* ---- transcripts read by Gemini: close what they answer, flag numbers that disagree ---- */
  function knownNumbers(c) {
    var out = [];
    if (c.demo && !hasAIFig(c)) { var r = computeBook(), n = D.periods.length - 1; D.databook.forEach(function (row) { if (r[row.k]) out.push({ metric: row.name + ' (' + D.periods[n] + ')', value: fmt(r[row.k][n], row.unit, row) + (row.unit === '₹ Cr' ? ' Cr' : ''), source: row.source === 'Computed' ? 'Key figures (computed from the data room)' : row.source, doc: 'r8' }); }); }
    if (hasAIFig(c)) AIP(c).figures.forEach(function (f) { var last = (f.values || [])[f.values.length - 1]; if (last) out.push({ metric: f.name + ' (' + last.period + ')', value: last.value + ' ' + (f.unit || ''), source: (docById(c, f.source) || {}).title || 'Data Hub', doc: f.source }); });
    (dims(c) || []).forEach(function (d) { dimFacts(d).forEach(function (fct) { if (/\d/.test(fct.t)) out.push({ metric: 'Client statement', value: fct.t, source: fct.loc || 'Data Hub', doc: fct.doc, quote: fct.t }); }); });
    return out.slice(0, 80);
  }
  function aiTranscript(c, doc, fromAid) {
    var run = { doc: doc.id, title: doc.title, closed: [], answered: [], recs: [], pending: true, by: 'Gemini' };
    if (fromAid) { var a0 = findAct(c, fromAid); if (a0) { S.verified[c.id + ':' + fromAid] = doc.id; setStatus(c, a0, a0.kind === 'Meeting prep' ? 'Done' : 'Verified'); run.closed.push(a0.title); if (fromAid === 'a-m3') S.meetnotes[c.id + ':m3'] = doc.id; } }
    doc.type = 'Call transcript'; UI.lastRun = run; save(); rerender();
    var open = actionables(c).filter(function (a) { return isOpen(a) && (a.group === 'data' || a.group === 'info'); }).map(function (a) { return { id: a.id, title: a.title, detail: a.detail }; });
    var lines = docText(doc).split(/\r?\n/);
    function lineOf(q) { var k = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 60).toLowerCase(); if (!k) return -1; for (var i = 0; i < lines.length; i++) if (lines[i].replace(/\s+/g, ' ').toLowerCase().indexOf(k) >= 0) return i; return -1; }
    api('/api/analyze', { task: 'transcript', client: clientPayload(c), open: open, known: knownNumbers(c), transcript: { id: doc.id, title: doc.title, text: docText(doc) } }).then(function (j) {
      S.ansA[c.id] = S.ansA[c.id] || {}; S.recs[c.id] = S.recs[c.id] || [];
      (j.answers || []).forEach(function (x) {
        var a = findAct(c, x.id); if (!a || !isOpen(a)) return;
        var li = lineOf(x.quote), key = c.id + ':' + a.id;
        S.ansA[c.id][a.id] = { val: x.value, line: li >= 0 ? lines[li].trim() : x.quote, doc: doc.id };
        S.act[key] = 'Verified'; S.verified[key] = doc.id; if (a.gap) { S.gaps[a.gap] = 'received'; (S.ans[c.id] = S.ans[c.id] || {})[a.gap] = S.ansA[c.id][a.id]; }
        run.answered.push({ id: a.id, title: a.title, val: x.value });
      });
      (j.conflicts || []).forEach(function (x) {
        var rid = 'rec-ai-' + slug(x.metric), li = lineOf(x.quote), team = T[x.team] ? x.team : 'founders';
        S.recs[c.id] = S.recs[c.id].filter(function (r) { return r.id !== rid; });
        S.recs[c.id].push({ id: rid, metric: x.metric, team: team, newVal: x.newValue, newQuote: li >= 0 ? lines[li].trim() : x.quote, newLine: Math.max(0, li), newDoc: doc.id, newDate: today(),
          prevVal: x.previousValue, prevQuote: '', prevLoc: x.previousSource || 'Earlier source', prevDoc: docById(c, x.previousDoc) ? x.previousDoc : null, prevAlso: 'Found by ' + (j._model || 'Gemini') + ' while reading the transcript', question: x.question, resolved: null });
        run.recs.push({ id: 'a-' + rid, title: 'Conflict: ' + x.metric });
      });
      run.summary = j.summary; run.model = j._model; doc.status = 'Parsed';
      toast('Transcript read by ' + j._model + ' · ' + (run.closed.length + run.answered.length) + ' closed · ' + run.recs.length + ' conflict' + (run.recs.length === 1 ? '' : 's'));
    }).catch(function (e) {
      toast('AI could not read the transcript (' + e.message + '). Used the built-in parser.');
      var keepClosed = run.closed; processTranscript(c, doc, null); if (UI.lastRun) UI.lastRun.closed = keepClosed.concat(UI.lastRun.closed);
      run = UI.lastRun || run;
    }).then(function () { run.pending = false; UI.lastRun = run; save(); rerender(); });
  }
  function handleTranscript(c, doc, fromAid) { if (!AI.on) return processTranscript(c, doc, fromAid); try { aiTranscript(c, doc, fromAid); } catch (e) { console.error(e); UI.lastRun = null; processTranscript(c, doc, fromAid); } }

  /* ---------------- layout ---------------- */
  function frame(c, section, inner) {
    /* Sidebar: every client is listed; the open client expands into its three pages. */
    var nav = '<nav class="taskbar" aria-label="Main">' +
      '<a class="brand" href="#/"><span class="mark">' + I.sail + '</span><span>Sailboard<span class="brand-sub">Banker OS</span></span></a>' +
      '<a class="tb-item' + (!c ? ' active' : '') + '" href="#/">' + I.users + 'All clients<span class="count">' + clients().length + '</span></a>' +
      '<div class="tb-group">Your clients</div>' +
      clients().map(function (x) {
        var on = c && c.id === x.id;
        var sub = on ? '<div class="tb-sub">' +
          '<a class="tb-item' + (section === 'overview' ? ' active' : '') + '" href="' + cl(x, 'overview') + '">' + I.home + 'Overview</a>' +
          '<a class="tb-item' + (section === 'actionables' ? ' active' : '') + '" href="' + cl(x, 'actionables') + '">' + I.check + 'Actionables<span class="count warn">' + actionables(x).filter(isOpen).length + '</span></a>' +
          '<a class="tb-item' + (section === 'datahub' ? ' active' : '') + '" href="' + cl(x, 'datahub') + '">' + I.db + 'Data Hub<span class="count">' + docsFor(x).length + '</span></a></div>' : '';
        return '<a class="tb-item tb-cl' + (on ? ' cur' : '') + '" href="' + cl(x, 'overview') + '"><span class="tb-ini">' + esc(x.initials[0]) + '</span><span class="tb-name">' + esc(x.name) + '</span></a>' + sub;
      }).join('') +
      '<div class="spacer" style="flex:1"></div>' + themeBtn('tb-item themebtn') +
      '<div class="tb-item" style="cursor:default"><span class="avatar sm">' + esc(S.user.initial) + '</span>' + esc(S.user.name) + '<button class="btn ghost sm" style="margin-left:auto" data-act="logout" aria-label="Sign out" title="Sign out">' + I.out + '</button></div>' +
      '</nav>';
    var bar = c ? '<div class="cbar"><div class="crumbs" style="margin:0"><b class="cbar-name">' + esc(c.name) + '</b> <span class="muted">· ' + esc(c.goal || '') + '</span></div><div class="toolbar">' +
      '<label class="btn sm" style="cursor:pointer">' + I.up + 'Append to Data Hub<input type="file" multiple class="sr" data-upload="hub"></label></div></div>' : '';
    /* Copilot is optional: a button in the bottom corner opens it as a floating panel. */
    var cp = c ? (S.copilot ? '<div class="cp-float">' + copilot(c) + '</div>' : '<button class="cp-fab" data-act="copilot" aria-label="Open the Sailboard copilot">' + I.spark + 'Ask Sailboard</button>') : '';
    return '<div class="frame">' + nav + '<main class="main" id="main">' + bar + '<div class="page">' + inner + '</div></main></div>' + cp + (UI.nc ? newClientDrawer() : '');
  }
  function head(title, desc, right) {
    return '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (desc ? '<p>' + desc + '</p>' : '') + '</div><div class="toolbar">' + (right || '') + '</div></div>';
  }

  /* ---------------- LOGIN ---------------- */
  function viewLogin() {
    return '<div class="center">' + themeBtn('btn sm themefloat') + '<form class="card login" data-form="login"><div class="brand" style="padding:0 0 18px"><span class="mark">' + I.sail + '</span>Sailboard <span class="muted" style="font-weight:500">Banker OS</span></div>' +
      '<h1 style="font-size:22px;margin-bottom:6px">Sign in</h1><p class="muted" style="margin:0 0 18px">Your mandates, materials and next steps in one place.</p>' +
      '<label class="lbl" for="em">Work email</label><input class="input" id="em" name="email" type="email" required placeholder="you@bank.com" autocomplete="email">' +
      (AI.needsCode ? '<label class="lbl" for="code" style="margin-top:12px">Access code</label><input class="input" id="code" name="code" type="password" required autocomplete="current-password" placeholder="Given to you by the Sailboard team">' : '') +
      (UI.loginErr ? '<div class="small" style="color:var(--red);margin-top:8px">' + esc(UI.loginErr) + '</div>' : '') +
      '<button class="btn primary" style="width:100%;justify-content:center;height:40px;margin-top:14px" type="submit">Continue</button>' +
      '<p class="small muted" style="margin:14px 0 0;text-align:center">' + (AI.waking ? 'Waking the AI server… you can sign in now; AI switches on when it answers' : AI.offline ? 'Offline demo · no server, AI off · data stays in this browser' : AI.on ? 'AI by Google Gemini · demo data only · your workspace stays in this browser' : 'Server running, AI not configured') + '</p></form></div>';
  }

  /* ---------------- CLIENTS ---------------- */
  function viewClients() {
    var q = UI.cq.toLowerCase();
    var rows = clients().filter(function (c) { return !q || (c.name + ' ' + (c.goal || '') + ' ' + (c.website || '')).toLowerCase().indexOf(q) >= 0; });
    var right = '<div class="search">' + I.search + '<input data-act="cq" value="' + esc(UI.cq) + '" placeholder="Search clients" aria-label="Search clients"></div><button class="btn primary" data-act="new-client">' + I.plus + 'New client</button>';
    return frame(null, 'clients', head('Clients', 'Every mandate you are working on. Open one to see its overview, actionables and Data Hub.', right) +
      '<section class="card tablewrap"><table class="table"><thead><tr><th>Client</th><th>Mandate</th><th>Website</th><th>Created on</th><th>Open actionables</th><th>Documents</th></tr></thead><tbody>' +
      rows.map(function (c) { var n = actionables(c).filter(isOpen).length; return '<tr class="row" data-href="' + cl(c, 'overview') + '"><td><div style="display:flex;gap:10px;align-items:center"><span class="logo">' + esc(c.initials) + '</span><div><div class="title">' + esc(c.name) + '</div>' + (c.demo ? '<div class="small muted">Sample mandate</div>' : '') + '</div></div></td><td class="ink2">' + esc(c.goal || '—') + '</td><td class="muted">' + esc(c.website || '—') + '</td><td class="muted" style="white-space:nowrap">' + esc(c.created) + '</td><td>' + chip(n + ' open', n ? 't-amber' : 't-green') + '</td><td class="muted">' + docsFor(c).length + '</td></tr>'; }).join('') +
      (rows.length ? '' : '<tr><td colspan="6" class="empty">No clients match.</td></tr>') + '</tbody></table></section>');
  }

  /* ---------------- NEW CLIENT (onboarding) ---------------- */
  function newClientDrawer() {
    var n = UI.nc, step = n.step, body;
    function opts(qid) { var q = D.onboardingQuestions.filter(function (x) { return x.id === qid; })[0]; return '<div><div class="lbl">' + esc(q.q) + '</div>' + q.options.map(function (o) { return '<button class="opt' + (n.answers[qid] === o ? ' on' : '') + '" data-act="nc-opt" data-q="' + qid + '" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>'; }
    if (step === 1) {
      body = '<div class="grid2f"><div><label class="lbl" for="nc-name">Client name *</label><input class="input" id="nc-name" data-nc="name" value="' + esc(n.name) + '" placeholder="e.g. Acme Logistics"></div>' +
        '<div><label class="lbl" for="nc-web">Company website</label><input class="input" id="nc-web" data-nc="website" value="' + esc(n.website) + '" placeholder="acme.com"></div>' +
        '<div><label class="lbl" for="nc-f">Founder name</label><input class="input" id="nc-f" data-nc="founder" value="' + esc(n.founder) + '" placeholder="Full name"></div>' +
        '<div><label class="lbl" for="nc-li">Founder LinkedIn</label><input class="input" id="nc-li" data-nc="linkedin" value="' + esc(n.linkedin) + '" placeholder="linkedin.com/in/…"></div></div>' +
        opts('side') + opts('stage') +
        '<div class="grid2f"><div><label class="lbl" for="nc-close">Target close or launch date</label><input class="input" id="nc-close" data-nca="close" value="' + esc(n.answers.close || '') + '" placeholder="e.g. Q1 2027"></div>' +
        '<div><label class="lbl" for="nc-contact">Main contact at the client</label><input class="input" id="nc-contact" data-nca="contact" value="' + esc(n.answers.contact || '') + '" placeholder="Name and role"></div>' +
        '<div><label class="lbl" for="nc-size">Deal size</label><input class="input" id="nc-size" data-nca="size" value="' + esc(n.answers.size || '') + '" placeholder="e.g. $2–3M or ₹50 Cr"></div></div>';
    } else if (step === 2) {
      body = '<div><span class="lbl">Files</span><label class="drop" id="nc-drop" for="nc-files"><strong>Drop files or click to browse</strong><span class="small muted">Decks, financials, data room exports, call transcripts</span><input id="nc-files" type="file" multiple class="sr"></label>' +
        (n.files.length ? '<div style="margin-top:8px">' + n.files.map(function (f, i) { return '<div class="mini"><span>' + I.doc + ' ' + esc(f.title) + ' <span class="muted">· ' + esc(f.type) + '</span></span><button class="btn ghost sm" data-act="nc-rm" data-i="' + i + '" aria-label="Remove ' + esc(f.title) + '">' + I.x + '</button></div>'; }).join('') + '</div>' : '') + '</div>' +
        '<div><span class="lbl">Connectors</span><div class="stack" style="gap:8px">' + D.connectors.map(function (k) { var on = n.connectors.indexOf(k.id) >= 0; return '<div class="conn"><div><div style="font-weight:600">' + esc(k.name) + '</div><div class="small muted">' + esc(k.detail) + '</div></div><button class="switch' + (on ? ' on' : '') + '" data-act="nc-conn" data-id="' + k.id + '" role="switch" aria-checked="' + on + '" aria-label="' + esc(k.name) + '"></button></div>'; }).join('') +
        n.custom.map(function (x, i) { return '<div class="conn"><div><div style="font-weight:600">' + esc(x) + '</div><div class="small muted">Custom connector · suggested</div></div>' + chip('Requested', 't-yellow') + '<button class="btn ghost sm" data-act="nc-rmconn" data-i="' + i + '" aria-label="Remove ' + esc(x) + '">' + I.x + '</button></div>'; }).join('') + '</div>' +
        '<div class="addrow" style="margin-top:8px"><input class="input" id="nc-cc" placeholder="Suggest a custom connector (e.g. Notion, Salesforce, SharePoint)" aria-label="Suggest a custom connector"><button class="btn" data-act="nc-addconn">' + I.plus + 'Suggest</button></div></div>';
    } else {
      body = '<div><span class="lbl">Competitors <span class="muted" style="font-weight:500">(optional — used to pull benchmarks; editable later)</span></span>' +
        '<div class="linkrow" style="margin:0 0 8px">' + (n.comps.length ? n.comps.map(function (x, i) { return '<span class="pill doc">' + esc(x.name) + '<button class="xbtn" data-act="nc-rmcomp" data-i="' + i + '" aria-label="Remove ' + esc(x.name) + '">' + I.x + '</button></span>'; }).join('') : '<span class="small muted">None added yet</span>') + '</div>' +
        '<div class="addrow"><input class="input" id="nc-comp" placeholder="Competitor name" aria-label="Competitor name"><button class="btn" data-act="nc-addcomp">' + I.plus + 'Add</button></div></div>' +
        '<div><label class="lbl" for="nc-notes">Additional details / notes</label><textarea class="input" id="nc-notes" rows="5" data-nc="notes" placeholder="Anything else the agent should keep in mind — storyline, sensitivities, what the founder wants.">' + esc(n.notes) + '</textarea></div>';
    }
    var titles = ['Client & mandate', 'Files & connectors', 'Competitors & notes'];
    return '<div class="modal-back" data-act="nc-close-bg"><aside class="drawer" role="dialog" aria-modal="true" aria-label="New client"><div class="drawer-head"><div><div class="small muted">New client · step ' + step + ' of 3</div><h2 style="font-size:17px">' + titles[step - 1] + '</h2></div><button class="btn ghost sm" data-act="nc-close" aria-label="Close">' + I.x + '</button></div>' +
      '<div style="padding:0 20px"><div class="steps" style="margin-top:12px"><span class="on"></span><span class="' + (step > 1 ? 'on' : '') + '"></span><span class="' + (step > 2 ? 'on' : '') + '"></span></div></div>' +
      '<div class="drawer-body">' + body + '</div><div class="drawer-foot">' + (step > 1 ? '<button class="btn" data-act="nc-back">Back</button>' : '<span></span>') +
      (step < 3 ? '<button class="btn primary" data-act="nc-next">Continue</button>' : '<button class="btn primary" data-act="nc-submit">Submit & build profile</button>') + '</div></aside></div>';
  }

  /* ---------------- OVERVIEW: collapsible sections ---------------- */
  var SEC_DEFAULT = { metrics: true };
  function secOpen(c, id) { var k = c.id + ':' + id; return S.open[k] != null ? S.open[k] : !!SEC_DEFAULT[id]; }
  /* srcs: doc ids (or {doc, loc}) shown as one "Sources" link at the end of the section. Tools on
   * the right only show while the section is open, so closed sections read as a clean list. */
  function section(c, id, title, summary, body, right, srcs) {
    var open = secOpen(c, id);
    if (srcs == null) srcs = aiSources(c, id) || (c.demo ? D.sectionSources[id] : null);
    if (AI_KEYS[id]) right = (right || '') + aiBtn(c, id);
    return '<section class="card osec' + (open ? ' open' : '') + '" id="sec-' + id + '"><div class="osec-head"><button class="osec-btn" data-act="sec" data-id="' + id + '" aria-expanded="' + open + '">' + I.chev + '<span class="osec-txt"><span class="osec-title">' + title + '</span><span class="osec-sum">' + summary + '</span></span></button>' + (right && open ? '<div class="toolbar">' + right + '</div>' : '') + '</div><div class="osec-body">' + (open ? body + srcFooter(c, 'sec:' + id, srcs) : '') + '</div></section>';
  }
  function scoreTone(s) { return s >= 7 ? 'good' : s >= 5 ? 'mid' : 'low'; }
  function dimScore(c, d) { return S.scores[c.id + ':' + d.id] || d.score; }

  function qRow(c, q, selectable) {
    var open = !!UI.qopen[q.id], editing = !!UI.qedit[q.id], dim = DIM[q.dim];
    var bodyHtml = '<div class="qbody"><div class="facets"><div class="facet"><h4>What this is about</h4><div class="ink2">' + esc(q.about || '—') + '</div>' + (dim ? '<div class="small muted" style="margin-top:6px">Scorecard: ' + esc(dim.name) + '</div>' : '') + (q.gap ? '<div class="small" style="color:var(--amber);margin-top:4px">Closes gap: ' + esc(G[q.gap].title) + ' (' + gapStatus(q.gap) + ')</div>' : '') + '</div>' +
      '<div class="facet"><h4>Supporting evidence</h4>' + (q.evidence && q.evidence.length ? q.evidence.map(function (e) { return '<div class="mini"><span>' + esc(e.t) + '</span>' + (e.doc ? docLink(c, e.doc, 'Source') : '') + '</div>'; }).join('') : '<div class="small muted">No supporting document yet.</div>') + '</div></div>' +
      (editing ? '<div style="margin-top:12px"><label class="lbl" for="qe-' + q.id + '">Edit question</label><textarea class="input" id="qe-' + q.id + '" rows="3">' + esc(q.text) + '</textarea><div class="toolbar" style="margin-top:8px"><button class="btn sm primary" data-act="q-save" data-id="' + q.id + '">Save</button><button class="btn sm" data-act="q-cancel" data-id="' + q.id + '">Cancel</button>' + (q.edited ? '<button class="btn sm ghost" data-act="q-reset" data-id="' + q.id + '">Reset to original</button>' : '') + '</div></div>' :
        '<div class="toolbar" style="margin-top:12px"><button class="btn sm" data-act="q-edit" data-id="' + q.id + '">Edit question</button><label class="small muted">Tag team <select class="status" data-kind="qteam" data-id="' + q.id + '">' + D.teams.map(function (t) { return '<option value="' + t.id + '"' + (q.team === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select></label></div>') + '</div>';
    return '<div class="qrow' + (open ? ' open' : '') + (selectable && q.on ? ' on' : '') + '">' +
      '<div class="qhead">' + (selectable ? '<input type="checkbox" data-act="q-toggle" data-id="' + q.id + '"' + (q.on ? ' checked' : '') + ' aria-label="Select question">' : '<span></span>') +
      '<span>' + chip(q.type) + '</span><button class="qtext" data-act="q-open" data-id="' + q.id + '" aria-expanded="' + open + '">' + esc(q.text) + (q.edited ? ' <span class="small muted">(edited)</span>' : '') + '</button>' +
      '<span class="hide-sm">' + chip(teamName(q.team), 't-grey') + '</span><button class="btn ghost sm" data-act="q-open" data-id="' + q.id + '" aria-label="Expand question">' + I.chev + '</button></div>' +
      (open ? bodyHtml : '') + '</div>';
  }

  function viewOverview(c) {
    var a = c.answers || {}, comp = company(c), fs = founders(c), qs = questions(c), comps = competitors(c);
    var approved = S.approved[c.id];
    var right = approved ? chip('Banker-approved', 't-green') : chip(c.demo ? 'Draft · not approved' : 'Draft · building', 't-amber') + (c.demo ? '<button class="btn" data-act="approve">Approve profile</button>' : '');
    right += '<button class="btn sm" data-act="sec-all" data-v="1">Expand all</button><button class="btn sm" data-act="sec-all" data-v="0">Collapse all</button>';

    // 1. Mandate goal
    var goalLine = [a.side, a.stage, a.close].filter(Boolean).join(' · ') || c.goal || 'Mandate';
    var s1 = section(c, 'mandate', 'Mandate goal', esc(c.demo ? 'Fundraise ₹50–80 Cr · path to $80M GMV' : goalLine),
      '<div class="linkrow" style="margin-top:0">' + ['side', 'stage', 'close'].filter(function (k) { return a[k]; }).map(function (k) { return chip(a[k], 't-blue'); }).join('') + (a.contact ? chip('Contact: ' + a.contact) : '') + '</div>' +
      (c.notes ? '<div class="subhead">Additional details / notes</div><div class="ink2">' + esc(c.notes) + '</div>' : ''));

    // 1b. Deal snapshot
    var deal = dealRows(c), dMissing = deal.filter(function (x) { return x.status !== 'Confirmed'; }).length;
    var sDeal = section(c, 'deal', 'Deal snapshot', esc(deal.filter(function (x) { return x.k === 'Raise' || x.k === 'Timeline'; }).map(function (x) { return x.v; }).join(' · ') || 'No deal details yet') + ' · ' + dMissing + ' to confirm',
      '<table class="tw dealt"><thead><tr><th>Item</th><th>Detail</th><th>Status</th></tr></thead><tbody>' + deal.map(function (x) { return '<tr><td>' + esc(x.k) + '</td><td class="ink2">' + esc(x.v) + '</td><td>' + chip(x.status, x.status === 'Confirmed' ? 't-green' : x.status === 'Missing' ? 't-amber' : 't-yellow') + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<div class="small muted" style="margin-top:8px">Anything not confirmed should be raised with the founders.</div>');

    // 2. Company overview
    var editing = UI.editCompany;
    var s2 = section(c, 'company', c.demo ? 'Company & links' : 'Company overview', c.demo ? 'Website, founders\' LinkedIn, sector and HQ' : esc(comp.desc ? comp.desc.split('. ')[0].slice(0, 110) + (comp.desc.length > 110 ? '…' : '') : 'Add a 1–2 line description'),
      (c.demo ? '' : editing ?'<label class="lbl" for="co-desc">Description (1–2 lines)</label><textarea class="input" id="co-desc" rows="2">' + esc(comp.desc) + '</textarea><div class="toolbar" style="margin:8px 0 4px"><button class="btn sm primary" data-act="co-save">Save</button><button class="btn sm" data-act="co-cancel">Cancel</button></div>'
        : '<p class="oneliner" style="font-size:16px;margin-top:0">' + (comp.desc ? esc(comp.desc) : '<span class="muted">No description yet.</span>') + '</p><button class="btn sm" data-act="co-edit">Edit description</button>') +
      '<dl class="kv" style="margin-top:14px"><dt>Website</dt><dd>' + (c.website ? '<a class="accent" href="' + esc(url(c.website)) + '" target="_blank" rel="noopener noreferrer">' + esc(c.website) + ' ' + I.ext + '</a>' + (c.demo ? ' <span class="small muted">(demo domain)</span>' : '') : '<span class="muted">—</span>') + '</dd>' +
      fs.map(function (f) { var li = comp.links[f.id] != null ? comp.links[f.id] : f.linkedin; return '<dt>' + esc(f.name) + ' · LinkedIn</dt><dd>' + (li ? '<a class="accent" href="' + esc(url(li)) + '" target="_blank" rel="noopener noreferrer">' + esc(li) + ' ' + I.ext + '</a> <button class="btn ghost sm" data-act="li-clear" data-id="' + f.id + '">Change</button>' : '<span class="addrow" style="max-width:420px"><input class="input" id="li-' + f.id + '" placeholder="linkedin.com/in/…" aria-label="' + esc(f.name) + ' LinkedIn"><button class="btn sm" data-act="li-save" data-id="' + f.id + '">Save</button></span>') + '</dd>'; }).join('') +
      (c.demo ? '<dt>Sector</dt><dd class="ink2">' + esc(D.company.sector) + '</dd><dt>HQ</dt><dd class="ink2">' + esc(D.company.hq) + '</dd>' : '') + '</dl>');

    // 3. Team & founders
    var fmfAvg = fs.filter(function (f) { return f.fmf; }).map(function (f) { return f.fmf; });
    var s3 = section(c, 'team', 'Team & founders', fs.length ? fs.map(function (f) { return esc(f.name) + ' (' + esc(f.role) + ')'; }).join(' · ') + (fmfAvg.length ? ' · founder-market fit ' + Math.max.apply(null, fmfAvg) + '/10' : '') : 'No founder details yet',
      (fs.length ? '<div class="people-grid">' + fs.map(function (f) {
        return '<article class="card pad" style="background:var(--panel-2)"><div style="display:flex;gap:12px;align-items:center"><span class="avatar lg">' + esc(f.name[0]) + '</span><div style="flex:1"><div style="font-weight:600;font-size:15px">' + esc(f.name) + '</div><div class="small muted">' + esc(f.role) + '</div></div>' + (f.fmf ? '<div class="score ' + scoreTone(f.fmf) + '"><b>' + f.fmf + '</b>/10<div class="small muted">Founder-market fit</div></div>' : '') + '</div>' +
          (f.background.length ? '<div class="subhead">Background</div><ul class="ul">' + f.background.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '<div class="small muted" style="margin-top:10px">Background will be pulled from LinkedIn once added.</div>') +
          (f.fmfWhy ? '<div class="subhead">Why this fit score</div><div class="ink2 small">' + esc(f.fmfWhy) + '</div>' : '') + '</article>';
      }).join('') + '</div>' : '<div class="small muted">Add founder details during onboarding or in Company overview.</div>') +
      '<div class="subhead">Teams to tag</div><div class="linkrow">' + D.teams.map(function (t) { var n = qs.filter(function (q) { return q.team === t.id; }).length; return chip(t.name + (t.members.length && c.demo ? ' · ' + t.members.map(function (m) { return P[m].name; }).join(', ') : '') + ' · ' + n + ' Qs', 't-grey'); }).join('') + '</div>');

    // 4. Understanding the business (scorecard)
    var s4;
    var DM = dims(c);
    if (DM) {
      var scores = DM.map(function (d) { return dimScore(c, d); }), avg = scores.reduce(function (x, y) { return x + y; }, 0) / scores.length;
      var weakest = dims(c).slice().sort(function (x, y) { return dimScore(c, x) - dimScore(c, y); })[0];
      s4 = section(c, 'scorecard', 'Understanding the business', (DM[0] && DM[0].ai ? 'AI draft · ' : '') + 'Average ' + avg.toFixed(1) + '/10 · weakest: ' + esc(weakest.name) + ' (' + dimScore(c, weakest) + ')',
        '<div class="small muted" style="margin-bottom:10px">Scored by the agent from the deck, data room, call transcripts and website. Open a dimension to see what the client\'s materials say, then our analysis. You can adjust any score.</div>' +
        DM.map(function (d) {
          var open = !!UI.dopen[d.id], sc = dimScore(c, d), dq = qs.filter(function (q) { return q.ai || !d.qs ? q.dim === d.id : d.qs.indexOf(q.id) >= 0; });
          return '<div class="dim' + (open ? ' open' : '') + '"><button class="dim-head" data-act="dim" data-id="' + d.id + '" aria-expanded="' + open + '"><span class="dim-name">' + esc(d.name) + '</span><span class="dim-bar ' + scoreTone(sc) + '"><i style="width:' + sc * 10 + '%"></i></span><span class="dim-score">' + sc + '/10' + (S.scores[c.id + ':' + d.id] && S.scores[c.id + ':' + d.id] !== d.score ? '<span class="adj" title="Adjusted by banker; agent drafted ' + d.score + '">✎</span>' : '') + '</span><span class="dim-sum hide-sm">' + esc(d.summary) + '</span>' + I.chev + '</button>' +
            (open ? '<div class="dim-body"><div class="small ink2" style="margin-bottom:10px">' + esc(d.summary) + '</div>' +
              dimTabs(d) + (UI.dtab[d.id] === 'analysis' ? '<table class="tw"><thead><tr><th>Tailwinds</th><th>So what</th></tr></thead><tbody>' + d.tail.map(function (x) { return '<tr><td>' + esc(x.t) + '</td><td class="ink2">' + esc(x.so) + '</td></tr>'; }).join('') + '</tbody></table>' +
              '<table class="tw head"><thead><tr><th>Headwinds</th><th>Mitigants</th></tr></thead><tbody>' + d.head.map(function (x) { return '<tr><td>' + esc(x.t) + '</td><td class="ink2">' + esc(x.mit) + '</td></tr>'; }).join('') + '</tbody></table>' : clientFacts(c, d)) +
              '<div class="subhead">Open questions · ' + dq.length + '</div>' + dq.map(function (q) { return qRow(c, q, false); }).join('') +
              '<div class="toolbar" style="justify-content:space-between;margin-top:12px">' + srcFooter(c, 'dim:' + d.id, (dimFacts(d)).map(function (f) { return { doc: f.doc, loc: f.loc }; }).concat(d.sources || [])) + '<div class="toolbar"><span class="small muted">Agent drafted ' + d.score + '/10</span><label class="small muted">Your score <select class="status" data-kind="score" data-id="' + d.id + '">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<option' + (n === sc ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' + (S.scores[c.id + ':' + d.id] && S.scores[c.id + ':' + d.id] !== d.score ? '<button class="btn ghost sm" data-act="score-reset" data-id="' + d.id + '">Reset</button>' : '') + '</div></div></div>' : '') + '</div>';
        }).join(''));
    } else {
      var nd = docsFor(c).length;
      s4 = section(c, 'scorecard', 'Understanding the business', aiBusy(c, 'all') || aiBusy(c, 'scorecard') ? 'Gemini is drafting the scorecard…' : nd ? nd + ' file(s) ready · use Refresh with AI to score' : 'Waiting for files',
        D.dimensions.map(function (d) { return '<div class="dim"><div class="dim-head" style="cursor:default"><span class="dim-name">' + esc(d.name) + '</span><span class="dim-bar"><i style="width:0"></i></span><span class="dim-score muted">—</span><span class="dim-sum hide-sm muted">' + (nd ? 'Not scored yet.' : 'Append documents to start this dimension.') + '</span><span></span></div></div>'; }).join(''));
    }

    // 5. Green & red flags
    var s5 = section(c, 'flags', 'Green flags & red flags', flagsOf(c) ? flagsOf(c).green.length + ' green · ' + flagsOf(c).red.length + ' red' : 'Appear once files are read',
      flagsOf(c) ? '<div class="flags"><div class="flagcol green"><h4>Green flags an investor will like</h4>' + flagsOf(c).green.map(function (f) { return '<div class="flag"><span>✓</span><div>' + esc(f.t) + '</div></div>'; }).join('') + '</div>' +
        '<div class="flagcol red"><h4>Red flags that will be challenged</h4>' + flagsOf(c).red.map(function (f) { return '<div class="flag"><span>!</span><div>' + esc(f.t) + '</div></div>'; }).join('') + '</div></div>' : '<div class="small muted">Sailboard lists green and red flags after reading the uploaded material.</div>');

    // 6. Questions
    var sel = qs.filter(function (q) { return q.on; }).length, sent = S.sent[c.id];
    var inTeam = qs.filter(function (q) { return UI.qteamf === 'all' || q.team === UI.qteamf; });
    var dpQs = inTeam.filter(function (q) { return q.dp; }), genQs = inTeam.filter(function (q) { return !q.dp; });
    function qGroup(title, desc, list) { return '<div class="qgroup"><div class="qg-head"><b>' + title + '</b> <span class="muted">· ' + list.length + '</span><div class="small muted">' + desc + '</div></div><div class="qtable"><div class="qhead qth"><span></span><span>Type</span><span>Question</span><span class="hide-sm">Team</span><span></span></div>' + list.map(function (q) { return qRow(c, q, true); }).join('') + (list.length ? '' : '<div class="empty">Nothing here.</div>') + '</div></div>'; }
    var g = UI.qgroup;
    var s6 = section(c, 'questions', 'Questions', qs.filter(function (q) { return q.dp; }).length + ' missing data points · ' + qs.filter(function (q) { return !q.dp; }).length + ' general · ' + (sent ? 'sent' : sel + ' selected to send'),
      '<div class="toolbar" style="justify-content:space-between;margin-bottom:10px"><div class="segmented">' + [['both', 'Both', inTeam.length], ['dp', 'Missing data points', dpQs.length], ['gen', 'General questions', genQs.length]].map(function (t) { return '<button class="' + (g === t[0] ? 'on' : '') + '" data-act="qgroup" data-v="' + t[0] + '">' + t[1] + ' <span class="muted">' + t[2] + '</span></button>'; }).join('') + '</div>' +
        '<div class="toolbar"><select class="status" data-kind="qteamf" aria-label="Filter by team"><option value="all">All teams</option>' + D.teams.map(function (t) { return '<option value="' + t.id + '"' + (UI.qteamf === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select>' + (sent ? chip('Sent · gaps marked requested', 't-green') : '<button class="btn primary sm" data-act="send-q">Approve & send ' + sel + '</button>') + '</div></div>' +
        (sent ? '' : '<div class="small muted" style="margin:-2px 0 10px">Goes to: ' + D.teams.map(function (t) { var n = qs.filter(function (q) { return q.on && q.team === t.id; }).length; return n ? esc(t.name) + ' ' + n : ''; }).filter(Boolean).join(' · ') + '</div>') +
        (g !== 'gen' ? qGroup('Missing data points', 'Numbers we still need: they fill rows in Key figures or the data pack.', dpQs) : '') +
        (g !== 'dp' ? qGroup('General questions', 'Everything else: how the business works, push-back to prepare for, things to confirm.', genQs) : ''));

    // 7. Competitors
    var s7 = section(c, 'competitors', 'Competitors', comps.length ? comps.map(function (x) { return esc(x.name) + (x.threat === 'High' ? ' (high threat)' : ''); }).join(' · ') : 'None added — add competitors to pull benchmarks',
      '<div class="tablewrap"><table class="table"><thead><tr><th>Competitor</th><th>Type</th><th>Geography</th><th>Overlap with ' + esc(c.name) + '</th><th>Threat</th><th>Benchmarks</th><th></th></tr></thead><tbody>' + comps.map(function (x, i) { var nb = benchCount(x.name); return '<tr><td class="title">' + esc(x.name) + '</td><td class="ink2">' + esc(x.kind || '—') + '</td><td class="muted">' + esc(x.geo || '—') + '</td><td class="ink2" style="min-width:200px">' + esc(x.overlap || '—') + '</td><td><select class="status threat-' + (x.threat || 'none').toLowerCase() + '" data-kind="threat" data-i="' + i + '" aria-label="Threat from ' + esc(x.name) + '">' + ['—', 'Low', 'Medium', 'High'].map(function (t) { return '<option' + ((x.threat || '—') === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></td><td class="muted">' + (nb ? nb + ' metric' + (nb > 1 ? 's' : '') : 'none yet') + '</td><td style="text-align:right"><button class="btn ghost sm" data-act="comp-rm" data-i="' + i + '" aria-label="Remove ' + esc(x.name) + '">' + I.x + '</button></td></tr>'; }).join('') + (comps.length ? '' : '<tr><td colspan="7" class="empty">No competitors yet.</td></tr>') + '</tbody></table></div>' +
      '<div class="addrow" style="margin-top:12px"><input class="input" id="comp-name" placeholder="Name" aria-label="Competitor name"><input class="input" id="comp-kind" placeholder="Type (e.g. OTA)" aria-label="Competitor type"><input class="input" id="comp-geo" placeholder="Geography" aria-label="Competitor geography"><input class="input" id="comp-overlap" placeholder="Overlap with the client" aria-label="Overlap with the client"><button class="btn" data-act="comp-add">' + I.plus + 'Add</button></div>' +
      '<div class="small muted" style="margin-top:8px">Benchmarks in Metrics are pulled for the competitors listed here.</div>');

    // 8. Metrics
    var s8 = section(c, 'metrics', 'Key figures', hasAIFig(c) ? aiFigSummary(c) : c.demo ? metricsSummary() : 'Append financials to build the key figures', metricsBody(c, comps), hasAIFig(c) ? '<button class="btn sm" data-act="xlsx">Download Excel</button>' : c.demo ? '<div class="segmented">' + [['m', 'Monthly'], ['q', 'Quarterly'], ['l', 'Last 12 months']].map(function (t) { return '<button class="' + (UI.mmode === t[0] ? 'on' : '') + '" data-act="mmode" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><button class="btn sm" data-act="xlsx">' + I.up.replace('M12 16V4M7 9l5-5 5 5', 'M12 4v12M7 11l5 5 5-5') + 'Download Excel</button>' : '');

    // 9. Value chains
    var s9 = c.demo ? section(c, 'valuechain', 'Value chains', D.valueChains.length + ' segments · linked by shared suppliers and partners', valueChain()) : '';

    var sNarr = narrativeSection(c), sRead = readingSection(c), sMeet = meetingsSection(c);
    var askCount = dealRows(c).filter(function (x) { return x.status !== 'Confirmed'; }).length + (S.sent[c.id] ? 0 : qs.filter(function (q) { return q.on; }).length) + meetingsNeedingNotes(c);
    right = '<div class="segmented"><button data-act="jump" data-id="understand">Understand</button><button data-act="jump" data-id="ask">Ask the team <span class="badge">' + askCount + '</span></button></div>' + right;
    return frame(c, 'overview', head(c.name, esc(c.demo ? D.company.sector + ' · ' + D.company.hq : ((AIP(c) && AIP(c).sector ? AIP(c).sector + ' · ' : '') + (c.website || 'No website'))) + ' · created ' + esc(c.created), right) +
      glance(c, qs, comps) +
      groupHead('understand', 'Understand the business', 'For you to read: what the client says, what it means, and a first cut of the story.') +
      '<div class="stack">' + s8 + s4 + s5 + s7 + s9 + s1 + s2 + s3 + sNarr + sRead + '</div>' +
      groupHead('ask', 'Ask the team', 'Everything that needs input from the client: unconfirmed deal terms, questions to send, and meetings to prepare for or capture.', askCount ? chip(askCount + ' need input', 't-amber') : chip('Nothing pending', 't-green')) +
      '<div class="stack">' + sDeal + s6 + sMeet + '</div>');
  }

  /* ---------------- metrics (time-based, formula table) ---------------- */
  function computeBook() {
    var r = {};
    D.databook.forEach(function (row) { r[row.k] = row.vals ? row.vals.slice() : (row.calc ? D.periods.map(function (_, i) { return row.calc(r, i); }) : null); });
    return r;
  }
  function fmt(v, unit, row) {
    if (v == null || isNaN(v)) return '—';
    if (unit === '#') return Math.round(v).toLocaleString('en-IN');
    if (unit === '₹') return '₹' + Math.round(v).toLocaleString('en-IN');
    if (unit === '₹ Cr') return v < 1 ? v.toFixed(3) : v.toFixed(1);
    if (unit === '%') return (row && row.calc ? v.toFixed(2) : Math.round(v)) + '%';
    return String(v);
  }
  function rowTotal(row, r) {
    var v = r[row.k]; if (!v) return null;
    if (row.total === 'sum') return v.reduce(function (a, b) { return a + b; }, 0);
    if (row.total === 'avg') return v.reduce(function (a, b) { return a + b; }, 0) / v.length;
    if (row.total === 'last') return v[v.length - 1];
    if (row.total === 'ratio') { var n = r[row.ratio[0]].reduce(function (a, b) { return a + b; }, 0), d = r[row.ratio[1]].reduce(function (a, b) { return a + b; }, 0); return (row.k === 'E' ? 100 : 1) * n / d; }
    return null;
  }
  /* mode: 'm' monthly · 'q' quarterly (Indian FY) · 'l' last twelve months (+ last 3 months × 4). */
  function columns(mode) { mode = mode || UI.mmode; return mode === 'q' ? D.quarters : mode === 'l' ? D.ltm : D.periods.map(function (p, i) { return { label: p, idx: [i] }; }); }
  function aggregate(m, idxs, mult) {
    var arr = {};
    D.databook.forEach(function (row) {
      var mv = m[row.k]; if (!mv) { arr[row.k] = null; return; }
      var vals = idxs.map(function (i) { return mv[i]; }), v;
      if (row.calc && row.total !== 'sum') v = row.calc(arr, 0);
      else if (row.total === 'sum') v = vals.reduce(function (a, b) { return a + b; }, 0) * (mult || 1);
      else if (row.total === 'avg') v = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
      else v = vals[vals.length - 1];
      arr[row.k] = [v];
    });
    var out = {}; for (var k in arr) out[k] = arr[k] ? arr[k][0] : null; return out;
  }
  function book(mode) {
    mode = mode || UI.mmode;
    var m = computeBook(), cols = columns(mode);
    var colVals = cols.map(function (col) { return aggregate(m, col.idx, col.annualise); });
    var total = aggregate(m, D.periods.map(function (_, i) { return i; }));
    var growth = colVals.map(function (cv, j) { return mode !== 'l' && j && !cols[j].partial && !cols[j - 1].partial ? 100 * (cv.C / colVals[j - 1].C - 1) : null; });
    if (mode === 'l') growth = [null, 100 * (colVals[1].C / colVals[0].C - 1)];
    return { m: m, cols: cols, vals: colVals, total: total, growth: growth, mode: mode };
  }
  function benchCount(name) { return D.databook.filter(function (r) { return (r.bench || []).some(function (b) { return b.comp === name; }); }).length; }
  function dealRows(c) {
    if (aiHas(c, 'deal')) return AIP(c).deal;
    if (c.demo) return D.deal;
    var a = c.answers || {};
    return [
      { k: 'Raise', v: a.size || 'Not given', status: a.size ? 'Confirmed' : 'Missing' },
      { k: 'Mandate type', v: a.side || 'Not given', status: a.side ? 'Confirmed' : 'Missing' },
      { k: 'Stage', v: a.stage || 'Not given', status: a.stage ? 'Confirmed' : 'Missing' },
      { k: 'Timeline', v: a.close || 'Not given', status: a.close ? 'Confirmed' : 'Missing' },
      { k: 'Use of funds', v: 'Not given', status: 'Missing' },
      { k: 'Valuation expectation', v: 'Not given', status: 'Missing' },
      { k: 'Existing investors & cap table', v: 'Not given', status: 'Missing' }
    ];
  }
  function tileHtml(t) { return '<button class="tile" data-act="goto" data-id="' + t[0] + '"><span class="l">' + esc(t[1]) + '</span><span class="v">' + esc(t[2]) + '</span><span class="s">' + esc(t[3]) + '</span></button>'; }
  /* The company summary: one paragraph, no figures, written with the company-intro prompt.
   * The numbers snapshot (tiles) sits directly below it. */
  function summaryText(c) { return S.summary[c.id] != null ? S.summary[c.id] : (aiHas(c, 'summary') ? AIP(c).summary : c.demo ? D.summary.text : ''); }
  function glance(c, qs, comps) {
    var acts = actionables(c).filter(isOpen), tiles, txt = summaryText(c);
    var tools = '<div class="toolbar">' + aiBtn(c, 'summary') + (UI.sumEdit ? '' : '<button class="btn ghost sm" data-act="sum-edit">Edit</button>') + (txt ? '<button class="btn ghost sm" data-act="sum-copy">Copy</button>' : '') + '<button class="btn ghost sm' + (UI.howOpen ? ' on' : '') + '" data-act="how" aria-expanded="' + UI.howOpen + '">How this was written</button></div>';
    var para = UI.sumEdit ? '<textarea class="input" id="sum-text" rows="6">' + esc(txt) + '</textarea><div class="toolbar" style="margin-top:8px"><button class="btn sm primary" data-act="sum-save">Save</button><button class="btn sm" data-act="sum-cancel">Cancel</button>' + (S.summary[c.id] != null && c.demo ? '<button class="btn sm ghost" data-act="sum-reset">Reset to the generated paragraph</button>' : '') + '</div>'
      : '<p class="summary-p">' + (txt ? esc(txt) : '<span class="muted">The summary is written once the first materials are read: what they do and for whom, how they do it and who they depend on, how they make money, and how they differ.</span>') + (S.summary[c.id] != null ? ' <span class="small muted">(edited)</span>' : '') + '</p>';
    var how = UI.howOpen ? '<div class="how"><div class="small muted" style="margin-bottom:6px">Written by the agent with the Sailboard company-intro prompt. Uploaded material comes first; the web only fills gaps.</div><pre class="prompt">' + esc(D.summaryPrompt) + '</pre>' + (c.demo && !aiHas(c, 'summary') ? '<div class="small muted" style="margin-top:6px">' + esc(D.summary.assumed) + '</div>' : '') + '</div>' : '';
    var disc = sumDisc(c) && !UI.sumEdit ? '<div class="disc"><b>Discrepancy.</b> ' + esc(sumDisc(c)) + '</div>' : '';
    var head0 = '<div class="sum-head"><div class="eyebrow">Company summary</div>' + tools + '</div>';
    if (c.demo) {
      var m = computeBook(), n = D.periods.length - 1, mom = 100 * (m.C[n] / m.C[n - 1] - 1), l = aggregate(m, D.ltm[0].idx);
      var avg = dims(c).reduce(function (sum, d) { return sum + dimScore(c, d); }, 0) / dims(c).length;
      var weakest = dims(c).slice().sort(function (x, y) { return dimScore(c, x) - dimScore(c, y); })[0];
      var must = acts.filter(function (a) { return a.priority === 'Must-have'; });
      var openQs = S.sent[c.id] ? 0 : qs.filter(function (q) { return q.on; }).length;
      tiles = [
        ['metrics', 'GMV · ' + D.periods[n], '₹' + m.C[n].toFixed(1) + ' Cr', '+' + mom.toFixed(0) + '% vs ' + D.periods[n - 1]],
        ['metrics', 'GMV · last 12 months', '₹' + l.C.toFixed(0) + ' Cr', D.ltm[0].label.replace('LTM · ', '')],
        ['metrics', 'Net take rate', m.E[n].toFixed(2) + '%', 'FY27 plan says 4–5%'],
        ['scorecard', 'Scorecard', avg.toFixed(1) + '/10', 'Weakest: ' + weakest.name.split(' & ')[0]],
        ['questions', 'Questions to send', String(openQs), must.length + ' must-have gaps open']
      ];
      return '<section class="card glance">' + head0 + para + disc + how + srcFooter(c, 'summary', sumSources(c)) + '<div class="eyebrow" style="margin-top:16px">Snapshot</div><div class="tiles">' + tiles.map(tileHtml).join('') + '</div>' +
        (must.length ? '<div class="glance-need"><span class="small muted">Still needed:</span> ' + must.slice(0, 3).map(function (a) { return '<a class="pill doc" href="' + cl(c, 'actionables', a.id) + '">' + esc(a.title) + '</a>'; }).join('') + '</div>' : '') + '</section>';
    }
    var nd = docsFor(c).length, ap = AIP(c), DMs = dims(c);
    var build = AI.on ? '<div class="build">' + (aiBusy(c, 'all') ? '<span class="spin"></span><b>Gemini is reading ' + nd + ' document(s) and building the profile…</b><span class="small muted">This can take a minute.</span>' : '<button class="btn primary" data-act="ai-build">' + I.spark + (ap ? 'Rebuild the whole profile with AI' : 'Build the profile with AI') + '</button><span class="small muted">' + (ap ? 'Last built ' + esc(ap._at || '') + ' by ' + esc(ap._model || 'Gemini') + '. ' : '') + 'Reads every document in the Data Hub (' + nd + ').</span>') + '</div>' : '<div class="small muted" style="margin-top:10px">AI is off: start the Sailboard server to build this profile automatically.</div>';
    var figT = hasAIFig(c) ? ap.figures.slice(0, 2).map(function (f) { var l = f.values[f.values.length - 1]; return ['metrics', f.name + (l ? ' · ' + l.period : ''), l ? aiNum(l.value) + ' ' + (f.unit || '') : '—', (docById(c, f.source) || {}).title || 'AI-extracted']; }) : [];
    tiles = figT.concat(DMs ? [['scorecard', 'Scorecard', (DMs.reduce(function (a, d) { return a + dimScore(c, d); }, 0) / DMs.length).toFixed(1) + '/10', 'AI draft']] : [['scorecard', 'Files read', String(nd), nd ? 'Ready to analyse' : 'Append documents to start']]).concat([ ['deal', 'Deal details', dealRows(c).filter(function (x) { return x.status === 'Confirmed'; }).length + ' of 7', 'confirmed'], ['questions', 'Questions', String(qs.length), 'ready to send'], ['competitors', 'Competitors', String(comps.length), comps.length ? 'used for benchmarks' : 'add some']]);
    return '<section class="card glance">' + head0 + para + (sumDisc(c) && !UI.sumEdit ? '<div class="disc"><b>Discrepancy.</b> ' + esc(sumDisc(c)) + '</div>' : '') + how + (aiHas(c, 'summary') ? srcFooter(c, 'summary', sumSources(c)) : '') + build + '<div class="eyebrow" style="margin-top:16px">Snapshot</div><div class="tiles">' + tiles.map(tileHtml).join('') + '</div><div class="small muted" style="margin-top:10px">' + acts.length + ' open actionables · <a class="accent" href="' + cl(c, 'actionables') + '">view</a></div></section>';
  }
  function themeBtn(cls) { var light = S.theme === 'light'; return '<button class="' + cls + '" data-act="theme" aria-label="Switch to ' + (light ? 'dark' : 'light') + ' mode">' + (light ? I.moon + 'Dark mode' : I.sun + 'Light mode') + '</button>'; }
  function groupHead(id, title, desc, extra) { return '<div class="ghead" id="grp-' + id + '"><div><h2>' + esc(title) + '</h2><p>' + esc(desc) + '</p></div>' + (extra || '') + '</div>'; }
  function dimTabs(d) { var an = UI.dtab[d.id] === 'analysis'; return '<div class="segmented" style="margin-bottom:10px"><button class="' + (an ? '' : 'on') + '" data-act="dtab" data-id="' + d.id + '" data-v="client">What the client says</button><button class="' + (an ? 'on' : '') + '" data-act="dtab" data-id="' + d.id + '" data-v="analysis">Our analysis</button></div>'; }
  function clientFacts(c, d) {
    var facts = dimFacts(d);
    return '<div class="facts"><div class="small muted" style="margin-bottom:6px">Only what the client\'s own materials say, parsed by the reasoning model from the deck, data room and call transcripts. No analysis here.</div>' +
      (facts.length ? facts.map(function (f) { return '<div class="fact"><span class="qmark">“</span><div class="ft">' + esc(f.t) + '</div></div>'; }).join('') : '<div class="small muted">Nothing found in the materials yet.</div>') + '</div>';
  }
  function meetingsNeedingNotes(c) { return c.demo ? D.calendar.filter(function (m) { return m.when === 'past' && !m.transcript && !S.meetnotes[c.id + ':' + m.id]; }).length : 0; }
  function meetingsSection(c) {
    var connected = c.demo || (c.connectors || []).indexOf('calendar') >= 0;
    if (!connected) return section(c, 'meetings', 'Meetings', 'Connect Google Calendar to see meetings', '<div class="small muted">Once Google Calendar and Gmail are connected, Sailboard lists upcoming and past meetings with the client, links the Granola transcript, and asks you for notes when no transcript is found.</div>');
    if (!c.demo) return section(c, 'meetings', 'Meetings', 'No meetings with the client found yet', '<div class="small muted">Google Calendar is connected. Meetings with ' + esc(c.name) + ' will appear here.</div>');
    var up = D.calendar.filter(function (m) { return m.when === 'upcoming' || m.when === 'today'; }), past = D.calendar.filter(function (m) { return m.when === 'past'; }), need = meetingsNeedingNotes(c);
    var acts = actionables(c);
    function who(m) { return m.with.map(function (p) { return esc(P[p].name) + ' (' + esc(teamName(teamOfPerson(p))) + ')'; }).join(', '); }
    var upHtml = up.map(function (m) { var a = acts.filter(function (x) { return x.id === 'a-' + m.id; })[0]; return '<div class="meet"><div class="mdate">' + esc(m.date) + '</div><div class="mbody"><div style="font-weight:600">' + esc(m.title) + '</div><div class="small muted">' + who(m) + '</div></div>' + (S.meetnotes[c.id + ':' + m.id] ? '<div class="toolbar mstat">' + chip('Transcript uploaded', 't-green') + docLink(c, S.meetnotes[c.id + ':' + m.id], 'Open') + '</div>' : (a ? '<a class="btn sm" href="' + cl(c, 'actionables', a.id) + '">' + (m.when === 'today' ? 'Today · open prep' : 'Open prep') + '</a>' : '')) + '</div>'; }).join('');
    var pastHtml = past.map(function (m) {
      var k = c.id + ':' + m.id, noteDoc = S.meetnotes[k], editing = UI.meetEdit === m.id, status;
      if (m.transcript) status = chip('Granola transcript', 't-green') + docLink(c, m.transcript, 'Open');
      else if (noteDoc) status = chip('Notes added', 't-green') + docLink(c, noteDoc, 'Open');
      else status = chip('No transcript found', 't-amber') + (editing ? '' : '<button class="btn sm primary" data-act="meet-add" data-id="' + m.id + '">Add notes</button>');
      return '<div class="meet' + (!m.transcript && !noteDoc ? ' needs' : '') + '"><div class="mdate">' + esc(m.date) + '</div><div class="mbody"><div style="font-weight:600">' + esc(m.title) + '</div><div class="small muted">' + who(m) + '</div>' +
        (editing ? '<div style="margin-top:8px"><label class="lbl" for="mn-' + m.id + '">What was discussed? Decisions, numbers shared, follow-ups.</label><textarea class="input" id="mn-' + m.id + '" rows="4" placeholder="e.g. Dev shared 3 banks in final stage; top-3 partners ~55% of GMV (to verify)…"></textarea><div class="toolbar" style="margin-top:8px"><button class="btn sm primary" data-act="meet-save" data-id="' + m.id + '">Save to Data Hub</button><button class="btn sm" data-act="meet-cancel">Cancel</button></div></div>' : '') +
        '</div><div class="toolbar mstat">' + status + '</div></div>';
    }).join('');
    return section(c, 'meetings', 'Meetings', up.length + ' upcoming · ' + past.length + ' past' + (need ? ' · ' + need + ' need notes' : ''),
      '<div class="linkrow" style="margin:0 0 12px">' + chip('Google Calendar · synced', 't-green') + chip('Gmail · ' + D.emailThreads + ' new threads', 't-grey') + chip('Granola · transcripts', 't-green') + '</div>' +
      '<div class="subhead" style="margin-top:0">Upcoming</div>' + upHtml + '<div class="subhead">Past</div>' + pastHtml +
      '<div class="small muted" style="margin-top:10px">If a meeting has happened and Granola has no transcript, Sailboard asks for notes. Notes are saved to the Data Hub and can verify answers.</div>');
  }
  function narrativeSection(c) {
    if (!c.demo) return section(c, 'narrative', 'Narrative (first cut)', 'Starts once materials are read',
      '<div class="small muted" style="margin-bottom:8px">Each section is drafted from a banker-written instruction, so every mandate gets a consistent first cut:</div>' + D.narrative.map(function (n) { return '<div class="mini"><span><b>' + esc(n.title) + '.</b> ' + esc(S.narrHow[n.id] || n.how) + '</span>' + chip('Pending') + '</div>'; }).join(''));
    var drafted = D.narrative.filter(function (n) { return n.status === 'Drafted'; }).length;
    var rows = D.narrative.map(function (n) {
      var draft = S.narr[n.id] || n.draft, how = S.narrHow[n.id] || n.how, ed = UI.narrEdit;
      var body = ed === n.id + ':draft' ? '<textarea class="input" id="nd-' + n.id + '" rows="3">' + esc(draft) + '</textarea><div class="toolbar" style="margin-top:6px"><button class="btn sm primary" data-act="narr-save" data-id="' + n.id + '" data-v="draft">Save</button><button class="btn sm" data-act="narr-cancel">Cancel</button></div>' :
        '<div class="ndraft">' + esc(draft) + (S.narr[n.id] ? ' <span class="small muted">(edited)</span>' : '') + '</div>';
      var howHtml = ed === n.id + ':how' ? '<textarea class="input" id="nh-' + n.id + '" rows="2">' + esc(how) + '</textarea><div class="toolbar" style="margin-top:6px"><button class="btn sm primary" data-act="narr-save" data-id="' + n.id + '" data-v="how">Save instruction</button><button class="btn sm" data-act="narr-cancel">Cancel</button></div>' :
        '<div class="nhow"><span class="small muted">Instruction:</span> ' + esc(how) + '</div>';
      return '<div class="narr"><div class="ntitle"><b>' + esc(n.title) + '</b>' + chip(n.status, n.status === 'Drafted' ? 't-blue' : 't-amber') + '</div><div>' + body + (n.need ? '<div class="small" style="color:var(--amber);margin-top:4px">Needs: ' + esc(n.need) + '</div>' : '') + howHtml +
        '<div class="toolbar" style="margin-top:6px;justify-content:flex-end">' + (ed ? '' : '<div class="toolbar"><button class="btn ghost sm" data-act="narr-edit" data-id="' + n.id + '" data-v="draft">Edit draft</button><button class="btn ghost sm" data-act="narr-edit" data-id="' + n.id + '" data-v="how">Edit instruction</button></div>') + '</div></div></div>';
    }).join('');
    return section(c, 'narrative', 'Narrative (first cut)', drafted + ' of ' + D.narrative.length + ' sections drafted · ' + (D.narrative.length - drafted) + ' need input from the team',
      '<div class="small muted" style="margin-bottom:10px">Built section by section from banker-written instructions, using only the client\'s materials and verified numbers. Edit a draft, or change an instruction to change how every first cut is written.</div>' + rows,
      '<button class="btn sm" data-act="narr-copy">Copy narrative</button>', [].concat.apply([], D.narrative.map(function (n) { return n.sources; })));
  }
  function readingSection(c) {
    var cats = c.demo ? D.reading : D.reading.map(function (cat) { return { id: cat.id, title: cat.title, why: cat.why, items: cat.id === 'news' ? competitors(c).map(function (x) { return { t: x.name + ' — recent announcements', fetch: true }; }) : cat.items.filter(function (i) { return i.fetch; }) }; });
    var inHub = 0, toFetch = 0;
    var html = cats.map(function (cat) {
      return '<div class="rcat"><div class="rhead"><b>' + esc(cat.title) + '</b><span class="small muted">' + esc(cat.why) + '</span></div>' + (cat.items.length ? cat.items.map(function (it) {
        if (it.doc && docById(c, it.doc)) { inHub++; return '<div class="mini"><span>' + esc(it.t) + '</span><span class="toolbar">' + chip('In Data Hub', 't-green') + docLink(c, it.doc, 'Read') + '</span></div>'; }
        toFetch++; return '<div class="mini"><span class="muted">' + esc(it.t) + '</span>' + chip('To fetch', 't-grey') + '</div>';
      }).join('') : '<div class="small muted">Add competitors to see their announcements here.</div>') + '</div>';
    }).join('');
    return section(c, 'reading', 'Reading', inHub + ' ready to read · ' + toFetch + ' to fetch from the web',
      '<div class="small muted" style="margin-bottom:10px">Where to start: sector earnings, recent comparable raises, competitor news and sector reports. Items marked “To fetch” are pulled in when the Public web connector runs.</div><div class="rgrid">' + html + '</div>');
  }
  var HL = { strong: ['Stands out', 't-green'], improve: ['Could be better', 't-yellow'], stress: ['Stress-test', 't-amber'] };
  function hlChip(k) { var h = D.highlights[k]; return h ? chip(HL[h.tone][0], HL[h.tone][1]) : ''; }
  function latest(r, row) { var v = r[row.k]; return v ? fmt(v[v.length - 1], row.unit, row) + (row.unit === '₹ Cr' ? ' Cr' : '') : 'Missing'; }
  function metricsSummary() {
    var r = computeBook(), n = D.periods.length - 1, l = aggregate(r, D.ltm[0].idx);
    var cnt = function (t) { return Object.keys(D.highlights).filter(function (k) { return D.highlights[k].tone === t; }).length; };
    return D.periods[n] + ' GMV ₹' + r.C[n].toFixed(1) + ' Cr (+' + (100 * (r.C[n] / r.C[n - 1] - 1)).toFixed(0) + '% m/m) · LTM GMV ₹' + l.C.toFixed(0) + ' Cr · ' + cnt('strong') + ' stand out · ' + cnt('stress') + ' to stress-test';
  }
  function highlightsPanel(r) {
    var B = {}; D.databook.forEach(function (x) { B[x.k] = x; });
    return '<div class="hl-grid">' + D.highlightTypes.map(function (t) {
      var ks = Object.keys(D.highlights).filter(function (k) { return D.highlights[k].tone === t.id; });
      return '<div class="hl-col hl-' + t.id + '"><div class="hl-head"><b>' + esc(t.name) + '</b><span class="small muted">' + esc(t.desc) + '</span></div>' +
        ks.map(function (k) { var row = B[k]; return '<button class="hl-item" data-act="mrow-open" data-id="' + k + '"><span class="hl-top"><span class="hl-name">' + esc(row.name) + '</span><span class="hl-val">' + esc(latest(r, row)) + '</span></span><span class="small ink2">' + esc(D.highlights[k].why) + '</span></button>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }
  function metricsBody(c, comps) {
    if (hasAIFig(c)) return aiFigures(c);
    if (!c.demo) {
      return '<div class="small muted" style="margin-bottom:10px">Once financials are in the Data Hub, Sailboard fills this table month by month, by quarter and for the last twelve months. Template:</div>' +
        '<div class="tablewrap"><table class="sheet"><thead><tr><th>Ref</th><th>Metric</th><th>Formula</th><th>Month 1</th><th>Month 2</th><th>Month 3</th></tr></thead><tbody>' +
        [['A', '# of bookings / orders', ''], ['B', 'Average ticket size', ''], ['C', 'GMV', 'A × B'], ['D', 'Net revenue', ''], ['E', 'Take rate', 'D ÷ C']].map(function (x) { return '<tr><td class="ref">' + x[0] + '</td><td>' + x[1] + '</td><td class="formula">' + x[2] + '</td><td>—</td><td>—</td><td>—</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="small muted" style="margin-top:10px">Benchmarks will be pulled for: ' + (comps.length ? comps.map(function (x) { return esc(x.name); }).join(', ') : 'no competitors yet') + '.</div>';
    }
    var r = computeBook(), names = comps.map(function (x) { return x.name; }), bk = book(), ncol = bk.cols.length, ltm = bk.mode === 'l';
    var rows = D.databook.map(function (row) {
      var v = r[row.k], open = !!UI.mopen[row.k], h = D.highlights[row.k];
      var cells = bk.vals.map(function (cv) { return '<td class="num">' + (v ? fmt(cv[row.k], row.unit, row) : '—') + '</td>'; }).join('');
      var mainRow = '<tr class="mrow' + (open ? ' open' : '') + (row.status === 'Missing' ? ' missing' : '') + (h ? ' hl-row-' + h.tone : '') + '" data-act="mrow" data-id="' + row.k + '"><td class="ref">' + row.k + '</td><td><div style="font-weight:600">' + esc(row.name) + '</div><div class="small muted">' + esc(row.unit) + ' · ' + esc(row.source) + '</div></td><td class="formula">' + esc(row.formula || 'input') + '</td>' + cells + (ltm ? '' : '<td class="num total">' + (v ? fmt(bk.total[row.k], row.unit, row) : '—') + '</td>') + '<td>' + hlChip(row.k) + '</td><td>' + chip(row.status) + '</td></tr>';
      if (row.k === 'C') mainRow += '<tr class="grow"><td class="ref">C%</td><td><div style="font-weight:600">GMV growth</div><div class="small muted">' + (ltm ? 'Run-rate vs LTM' : '% vs prior ' + (bk.mode === 'q' ? 'quarter' : 'month')) + '</div></td><td class="formula">' + (ltm ? 'run-rate ÷ LTM − 1' : 'C ÷ prior C − 1') + '</td>' + bk.growth.map(function (g, j) { return '<td class="num">' + (g == null ? (j && bk.cols[j].partial ? '<span class="small muted">partial qtr</span>' : '—') : (g >= 0 ? '+' : '') + g.toFixed(1) + '%') + '</td>'; }).join('') + (ltm ? '' : '<td class="num total">' + (bk.mode === 'm' ? '+' + (100 * (r.C[D.periods.length - 1] / r.C[0] - 1)).toFixed(0) + '% <span class="small muted">' + D.periods[0] + '→' + D.periods[D.periods.length - 1] + '</span>' : '—') + '</td>') + '<td></td><td>' + chip('Derived') + '</td></tr>';
      if (!open) return mainRow;
      var bench = (row.bench || []);
      var inList = bench.filter(function (b) { return names.indexOf(b.comp) >= 0; });
      var detail = '<tr class="mdetail"><td></td><td colspan="' + (ncol + (ltm ? 4 : 5)) + '">' + (h ? '<div class="hl-note hl-' + h.tone + '"><b>' + esc(HL[h.tone][0]) + '.</b> ' + esc(h.why) + '</div>' : '') + '<div class="explain"><div><h5>What it measures</h5>' + esc(row.measures) + '</div><div><h5>Why it matters</h5>' + esc(row.why) + '</div><div><h5>How it\'s calculated</h5>' + esc(row.method) + '</div></div>' +
        (v && row.calc ? '<div class="calc"><div class="small muted" style="margin-bottom:4px">Worked example · ' + D.periods[D.periods.length - 1] + '</div>' + calcLines(row, r) + '</div>' : '') +
        (row.recon ? '<div class="subhead">Sources disagree</div><table class="tw"><thead><tr><th>Value</th><th>Source</th><th>Use</th></tr></thead><tbody>' + row.recon.map(function (x) { return '<tr><td><b>' + esc(x[0]) + '</b></td><td class="ink2">' + esc(x[1]) + '</td><td>' + chip(x[2], 't-grey') + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
        '<div class="subhead">Industry benchmarks</div>' + (inList.length ? '<table class="tw"><thead><tr><th>Competitor</th><th>Value</th><th>What it is</th><th>Basis</th></tr></thead><tbody>' + inList.map(function (b) { return '<tr><td>' + esc(b.comp) + '</td><td><b>' + esc(b.value) + '</b></td><td class="ink2">' + esc(b.note) + '</td><td>' + (b.indicative ? chip('Indicative · verify', 't-yellow') : esc(b.source)) + '</td></tr>'; }).join('') + '</tbody></table>' : '<div class="small muted">No benchmark yet for the competitors listed. Add competitors in the Competitors section.</div>') +
        (row.gap ? '<div class="small" style="margin-top:8px;color:var(--amber)">Pending data point: ' + esc(G[row.gap].title) + ' · <a class="accent" href="' + cl(c, 'actionables', 'a-' + row.gap) + '">open actionable</a></div>' : '') + '</td></tr>';
      return mainRow + detail;
    }).join('');
    var note = { m: 'Monthly, Nov 25 to Oct 26.', q: 'By quarter (Indian financial year). Flows are summed, levels use the average or latest value, and ratios are recomputed. Nov–Dec 25 and Oct 26 are part-quarters.', l: 'The last twelve months, next to the last three months annualised (× 4), so you can see whether the business is running ahead of its LTM.' }[bk.mode];
    return '<div class="subhead" style="margin-top:0">Highlights</div>' + highlightsPanel(r) +
      '<div class="subhead">The numbers</div><div class="small muted" style="margin-bottom:10px">' + note + ' Click any row for its definition, a worked calculation and benchmarks. Demo figures.</div>' +
      '<div class="tablewrap"><table class="sheet"><thead><tr><th>Ref</th><th>Metric</th><th>Formula</th>' + bk.cols.map(function (p) { return '<th class="num">' + esc(p.label) + '</th>'; }).join('') + (ltm ? '' : '<th class="num">Total / latest</th>') + '<th>Highlight</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function calcLines(row, r) {
    var i = D.periods.length - 1, B = {}; D.databook.forEach(function (x) { B[x.k] = x; });
    var refs = (row.formula.match(/[A-Z]/g) || []);
    var lines = refs.map(function (k) { return '<div>(' + k + ') ' + esc(B[k].name) + ' = <b>' + fmt(r[k][i], B[k].unit, B[k]) + '</b></div>'; });
    lines.push('<div>(' + row.k + ') ' + esc(row.name) + ' = ' + esc(row.formula) + ' = <b class="accent">' + fmt(r[row.k][i], row.unit, row) + '</b></div>');
    return lines.join('');
  }

  /* ---------------- Excel (.xlsx) export ----------------
   * A real workbook, built in the browser with no library: a stored (uncompressed) zip of the
   * SpreadsheetML parts. Sheets: Monthly (derived rows are live Excel formulas), Quarterly, LTM,
   * Highlights, Notes. */
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; } function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
      var common = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x5821), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      var local = new Uint8Array([].concat(u32(0x04034b50), common)); parts.push(local, name, data);
      central.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), common, u16(0), u16(0), u16(0), u32(0), u32(off))), name);
      off += local.length + name.length + data.length;
    });
    var csize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(csize), u32(off), u16(0)));
    return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function colName(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function xesc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* rows: arrays of cells; a cell is a string, a number, null, or { f: formula, v: cached value }. Row 0 is bold. */
  function sheetXml(rows, widths) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      (widths ? '<cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>' : '') + '<sheetData>' +
      rows.map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
          var ref = colName(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : '';
          if (v == null || v === '') return '';
          if (typeof v === 'object') return '<c r="' + ref + '"' + st + '><f>' + xesc(v.f) + '</f>' + (v.v != null && isFinite(v.v) ? '<v>' + v.v + '</v>' : '') + '</c>';
          if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr"' + st + '><is><t xml:space="preserve">' + xesc(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>';
  }
  function round(v) { return v == null || !isFinite(v) ? null : +v.toFixed(4); }
  function bookSheet(mode, formulas) {
    var r = computeBook(), bk = book(mode), first = 4, rows = [], rowOf = {}, rn = 2;
    rows.push(['Ref', 'Metric', 'Unit', 'Formula'].concat(bk.cols.map(function (x) { return x.label; })).concat(['Highlight', 'Status', 'Source']));
    D.databook.forEach(function (row) { rowOf[row.k] = rn++; if (row.k === 'C') rn++; });
    D.databook.forEach(function (row) {
      var v = r[row.k], h = D.highlights[row.k];
      var cells = bk.vals.map(function (cv, j) {
        if (!v) return null;
        if (formulas && row.xl) { var col = colName(first + j); return { f: row.xl.replace(/[A-J]/g, function (k) { return col + rowOf[k]; }), v: round(cv[row.k]) }; }
        return round(cv[row.k]);
      });
      rows.push([row.k, row.name, row.unit, row.formula || 'input'].concat(cells).concat([h ? HL[h.tone][0] + ': ' + h.why : '', row.status, row.source]));
      if (row.k === 'C') rows.push(['C%', mode === 'l' ? 'GMV run-rate vs LTM' : 'GMV growth', '%', mode === 'l' ? 'run-rate / LTM - 1' : 'C / prior C - 1'].concat(bk.growth.map(function (g, j) {
        if (g == null) return null;
        if (formulas) { var a = colName(first + j), b = colName(first + j - 1), rc = rowOf.C; return { f: '100*(' + a + rc + '/' + b + rc + '-1)', v: round(g) }; }
        return round(g);
      })).concat(['', 'Derived', 'Computed']));
    });
    return sheetXml(rows, [6, 34, 8, 14].concat(bk.cols.map(function () { return 14; })).concat([60, 14, 14]));
  }
  function xlsx(c) {
    var B = {}; D.databook.forEach(function (x) { B[x.k] = x; });
    var r = computeBook();
    var hl = [['Highlight', 'Metric', 'Latest (' + D.periods[D.periods.length - 1] + ')', 'Why']];
    D.highlightTypes.forEach(function (t) { Object.keys(D.highlights).forEach(function (k) { if (D.highlights[k].tone === t.id) hl.push([t.name, B[k].name, latest(r, B[k]), D.highlights[k].why]); }); });
    var notes = [['Note'], [c.name + ' · key figures · exported ' + today()], ['Demo build: every figure is fictional.'], ['Monthly sheet: derived rows (GMV, net take rate, GMV per partner, growth) are live Excel formulas.'], ['Quarterly sheet: Indian financial year. Flows are summed, levels use the average or latest value, ratios are recomputed.'], ['LTM sheet: last twelve months, plus the last three months x 4 as a run-rate.'], ['Sources: ' + (D.sectionSources.metrics || []).map(function (id) { var d = docById(c, id); return d ? d.title : id; }).join('; ')]];
    var sheets = [['Monthly', bookSheet('m', true)], ['Quarterly', bookSheet('q')], ['LTM', bookSheet('l')], ['Highlights', sheetXml(hl, [16, 34, 18, 90])], ['Notes', sheetXml(notes, [110])]];
    downloadXlsx(c, sheets);
  }
  function downloadXlsx(c, sheets) {
    var files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (_, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + s[0] + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (_, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ].concat(sheets.map(function (s, i) { return { name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: s[1] }; }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(zip(files)); a.download = slug(c.name) + '-key-figures.xlsx'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  /* ---------------- value chain ---------------- */
  function chainRow(vc, align) {
    var steps = vc.steps.map(function (s, i) {
      var hl = UI.vcHl && s.shared === UI.vcHl;
      return (i ? '<span class="vc-arrow">›</span>' : '') + '<div class="vc-step' + (s.self ? ' self' : '') + (hl ? ' hl' : '') + '">' + (s.shared && !s.self ? '<span class="vc-shared">' + (s.shared === 'supplier' ? 'Shared supplier' : s.shared === 'partner' ? 'Shared demand' : 'Reused') + '</span>' : '') + '<span class="n">' + esc(s.name) + '</span><span class="d">' + esc(s.detail) + '</span></div>';
    }).join('');
    if (align) { var pad = ''; for (var k = vc.steps.length; k < align; k++) pad += '<div class="vc-step ghost" aria-hidden="true"></div><span class="vc-arrow"></span>'; steps = pad + steps; }
    return '<div class="vc-row"><div class="vc-label"><button data-act="vc" data-v="' + vc.id + '" style="border:0;background:none;padding:0;text-align:left;font-weight:600;font-size:15px">' + esc(vc.name) + '</button><span class="small muted">' + esc(vc.share) + '</span><span class="small ink2">Take: ' + esc(vc.take) + '</span></div><div class="vc-steps">' + steps + '</div></div>';
  }
  function valueChain() {
    var seg = '<div class="segmented" style="margin-bottom:14px;flex-wrap:wrap">' + [['all', 'All · connected']].concat(D.valueChains.map(function (v) { return [v.id, v.name]; })).map(function (t) { return '<button class="' + (UI.vc === t[0] ? 'on' : '') + '" data-act="vc" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
    if (UI.vc === 'all') return seg + '<div class="links" style="margin-bottom:14px">' + D.chainLinks.map(function (l) { return '<button class="linkcard' + (UI.vcHl === l.id ? ' on' : '') + '" data-act="vc-hl" data-v="' + l.id + '"><div style="font-weight:600;margin-bottom:4px">' + esc(l.label) + '</div><div class="small muted">' + esc(l.text) + '</div></button>'; }).join('') + '</div>' + D.valueChains.map(function (v) { return chainRow(v, 6); }).join('');
    var v = D.valueChains.filter(function (x) { return x.id === UI.vc; })[0];
    return seg + '<div class="small muted">' + esc(v.note) + '</div>' + chainRow(v) + '<div class="swot"><div><strong style="color:var(--strong)">Advantage.</strong> ' + esc(v.adv) + '</div><div><strong style="color:var(--strong)">Weakness.</strong> ' + esc(v.weak) + '</div><div><strong style="color:var(--strong)">Threat.</strong> ' + esc(v.threat) + '</div></div>';
  }

  /* ---------------- ACTIONABLES ---------------- */
  function viewActionables(c, aid) {
    var all = actionables(c), q = UI.aq.toLowerCase(), tab = UI.kind;
    if (!GROUPS.some(function (g) { return g[0] === tab; })) tab = UI.kind = 'open';
    function inTab(a, t) { return t === 'done' ? !isOpen(a) : isOpen(a) && (t === 'open' || a.group === t); }
    var list = all.filter(function (a) { return inTab(a, tab) && (!q || (a.title + ' ' + a.detail).toLowerCase().indexOf(q) >= 0); });
    var sel = aid && all.filter(function (a) { return a.id === aid; })[0];
    var right = '<div class="search">' + I.search + '<input data-act="aq" value="' + esc(UI.aq) + '" placeholder="Search actionables" aria-label="Search actionables"></div>';
    var desc = { open: 'Everything still open.', calls: 'Calls to prepare for, and calls that happened with no transcript or notes yet.', info: 'Information that is missing: facts, names, terms and answers. Not numbers.', data: 'Numbers we still need. Each one fills a key figure or a line in the data pack.', recon: 'Two sources give different numbers. Pick which one goes in the data pack.', todo: 'Process steps for the banker team.', done: 'Closed by a transcript, notes or by you.' }[tab];
    var tabs = '<div class="utabs" role="tablist">' + GROUPS.map(function (g) { var n = all.filter(function (a) { return inTab(a, g[0]); }).length; return '<button role="tab" aria-selected="' + (tab === g[0]) + '" class="utab' + (tab === g[0] ? ' on' : '') + '" data-act="kind" data-v="' + g[0] + '">' + g[1] + ' <span class="n">' + n + '</span></button>'; }).join('') + '</div><div class="small muted" style="margin:-6px 0 12px">' + desc + '</div>';
    var table = '<section class="card tablewrap"><table class="table"><thead><tr><th>Actionable</th><th>Type</th><th>Team</th><th>Status</th><th>Due</th></tr></thead><tbody>' +
      list.map(function (a) { return '<tr class="row" data-href="' + cl(c, 'actionables', a.id) + '"' + (sel && sel.id === a.id ? ' style="background:var(--panel-2)"' : '') + '><td><div class="title"' + (isOpen(a) ? '' : ' style="color:var(--muted);text-decoration:line-through"') + '>' + esc(a.title) + '</div>' + (a.group === 'data' && a.gap && D.gapFeeds[a.gap] ? '<div class="small muted">Feeds: ' + esc(D.gapFeeds[a.gap]) + '</div>' : '') + '</td><td>' + chip(GROUP_LABEL[a.group]) + '</td><td class="ink2" style="white-space:nowrap">' + esc(teamName(a.owner)) + '</td><td>' + chip(a.status) + '</td><td class="muted" style="white-space:nowrap">' + esc(a.due) + '</td></tr>'; }).join('') +
      (list.length ? '' : '<tr><td colspan="5" class="empty">Nothing here.</td></tr>') + '</tbody></table></section>';
    var body = sel && sel.rec ? reconView(c, sel) + table : sel ? '<div class="split">' + table + actionDetail(c, sel) + '</div>' : table;
    return frame(c, 'actionables', head('Actionables', 'What to do next on ' + esc(c.name) + '. Each item has one final action. Uploading a transcript closes what it answers and flags numbers that disagree with earlier sources.', right) + runBanner(c) + tabs + body);
  }
  function primaryAction(c, a) {
    if (!isOpen(a)) return '';
    if (a.verify) return '<div class="primary-box"><label class="btn primary" style="cursor:pointer">' + I.up + (a.kind === 'Meeting prep' ? 'Upload meeting transcript' : 'Upload transcript') + '<input type="file" accept=".txt,.md,.vtt,.srt" class="sr" data-upload="transcript" data-id="' + a.id + '"></label>' +
      '<div class="small muted">Sailboard reads it, closes this if it is answered, and flags anything that contradicts earlier sources. <a class="accent" href="samples/waypoint-afternoon-sessions-transcript.txt" download>Download a sample transcript</a></div></div>';
    if (/^a-notes-/.test(a.id)) return '<div class="primary-box"><button class="btn primary" data-act="goto-notes" data-id="' + a.id.replace('a-notes-', '') + '">Add notes</button></div>';
    if (a.id === 'a-p3') return '<div class="primary-box"><button class="btn primary" data-act="goto-sec" data-id="questions">Review &amp; send questions</button></div>';
    if (a.id === 'a-p4') return '<div class="primary-box"><button class="btn primary" data-act="approve">Approve profile</button></div>';
    if (a.status === 'Requested') return '<div class="small muted" style="margin-top:14px">Waiting on the Sailboard team. Nothing for you to do.</div>';
    return '<div class="primary-box"><button class="btn primary" data-act="done" data-id="' + a.id + '">Mark done</button></div>';
  }
  function actionDetail(c, a) {
    var key = c.id + ':' + a.id;
    var td = a.transcript && docById(c, a.transcript);
    function sec(title, items, render) { return items.length ? '<div class="subhead">' + title + '</div>' + items.map(render).join('') : ''; }
    var docs = a.docs.filter(function (d) { return docById(c, d); });
    var reviewed = docs.filter(function (d) { return S.docread[key + ':' + d]; }).length;
    var done = !isOpen(a);
    var resolved = done ? '<div class="verify ok"><div style="font-weight:600;font-size:13px">' + chip(a.status, 't-green') + ' ' + (td ? 'Closed by a transcript' : 'Completed') + '</div>' +
      (a.answer ? '<div class="small" style="margin-top:6px"><b>Answer found:</b> ' + esc(a.answer.val) + '</div><div class="quote">' + esc(a.answer.line) + '</div>' : '') +
      (td ? '<div class="small ink2" style="margin-top:6px">Source: <a class="accent" href="' + docHref(c, td.id, a.id) + '">' + esc(td.title) + '</a></div>' : '') + '</div>' : '';
    return '<aside class="card pad detail"><div style="display:flex;justify-content:space-between;align-items:center"><span class="toolbar">' + chip(GROUP_LABEL[a.group]) + chip(a.status) + '</span><a class="btn ghost sm" href="' + cl(c, 'actionables') + '" aria-label="Close details">' + I.x + '</a></div>' +
      '<h2>' + esc(a.title) + '</h2><div class="small ink2">' + esc(a.detail) + '</div>' + (a.group === 'data' && a.gap && D.gapFeeds[a.gap] ? '<div class="feeds">Feeds: <b>' + esc(D.gapFeeds[a.gap]) + '</b></div>' : '') +
      '<dl class="kv"><dt>Team</dt><dd><select class="status" data-kind="owner" data-id="' + a.id + '" aria-label="Team">' + D.teams.map(function (t) { return '<option value="' + t.id + '"' + (a.owner === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select></dd>' +
      '<dt>Due</dt><dd class="ink2">' + esc(a.due) + '</dd>' + (a.priority ? '<dt>Priority</dt><dd>' + chip(a.priority) + '</dd>' : '') + '</dl>' +
      resolved +
      (docs.length ? '<div class="subhead">Docs to read · ' + reviewed + ' of ' + docs.length + ' reviewed</div>' + docs.map(function (d) { var rd = !!S.docread[key + ':' + d]; return '<a class="mini doclink" href="' + docHref(c, d, a.id) + '"><span>' + (rd ? '<span style="color:var(--green)">✓</span> ' : I.doc + ' ') + esc(docById(c, d).title) + '</span><span class="accent small">Open →</span></a>'; }).join('') : '') +
      sec('Questions to be asked', a.questions, function (q) { return '<div class="mini"><span>' + esc(q) + '</span></div>'; }) +
      (done ? '' : sec('Meeting prep', a.prep, function (p, i) { var k = key + ':' + i, on = !!S.checks[k]; return '<label class="check' + (on ? ' done' : '') + '"><input type="checkbox" data-act="check" data-key="' + k + '"' + (on ? ' checked' : '') + '><span>' + esc(p) + '</span></label>'; })) +
      primaryAction(c, a) + '</aside>';
  }

  /* ---------------- transcript processing (demo parser) ---------------- */
  function looksLikeTranscript(d) { return d.type === 'Call transcript' || /transcript/i.test(d.title) || /\[\d{1,2}:\d{2}/.test(d.raw || ''); }
  function processTranscript(c, doc, fromAid) {
    var text = doc.raw || (doc.content || []).join('\n'), lines = text.split(/\r?\n/);
    doc.type = 'Call transcript';
    var run = { doc: doc.id, title: doc.title, closed: [], answered: [], recs: [] };
    function find(re) { for (var i = 0; i < lines.length; i++) { var m = lines[i].match(re); if (m) return { m: m, line: lines[i].trim(), idx: i }; } return null; }
    if (fromAid) {
      var a0 = findAct(c, fromAid);
      if (a0) { S.verified[c.id + ':' + fromAid] = doc.id; setStatus(c, a0, a0.kind === 'Meeting prep' ? 'Done' : 'Verified'); run.closed.push(a0.title); if (fromAid === 'a-m3') S.meetnotes[c.id + ':m3'] = doc.id; }
    }
    if (c.demo) {
      S.ans[c.id] = S.ans[c.id] || {}; S.recs[c.id] = S.recs[c.id] || [];
      D.answerRules.forEach(function (rule) {
        var f = find(rule.re); if (!f) return;
        var aid = 'a-' + rule.gap;
        S.ans[c.id][rule.gap] = { val: rule.val(f.m), line: f.line, doc: doc.id };
        if (gapStatus(rule.gap) !== 'received' || aid === fromAid) { S.gaps[rule.gap] = 'received'; S.act[c.id + ':' + aid] = 'Verified'; S.verified[c.id + ':' + aid] = doc.id; if (aid !== fromAid) run.answered.push({ id: aid, title: G[rule.gap].title, val: rule.val(f.m) }); }
      });
      D.conflictRules.forEach(function (rule) {
        var f = find(rule.re); if (!f) return;
        var v = f.m[1]; if (!rule.differs(v)) return;
        var prevDoc = docById(c, rule.prev.doc), prevLine = prevDoc ? (prevDoc.content || []).filter(function (x) { return rule.prev.match.test(x); })[0] : '';
        var rid = 'rec-' + rule.id, list = S.recs[c.id].filter(function (r) { return r.id !== rid; });
        list.push({ id: rid, metric: rule.metric, team: rule.team, newVal: v + rule.unit, newQuote: f.line, newLine: f.idx, newDoc: doc.id, newDate: today(),
          prevVal: rule.prev.value, prevQuote: prevLine || '', prevLoc: rule.prev.loc, prevDoc: rule.prev.doc, prevAlso: rule.prev.also, question: rule.question(v), resolved: null });
        S.recs[c.id] = list; run.recs.push({ id: 'a-' + rid, title: 'Conflict: ' + rule.metric });
      });
    }
    doc.status = 'Parsed';
    UI.lastRun = run; save();
    toast('Transcript processed · ' + (run.closed.length + run.answered.length) + ' closed · ' + run.recs.length + ' conflict' + (run.recs.length === 1 ? '' : 's') + ' found');
  }
  function runBanner(c) {
    var r = UI.lastRun; if (!r) return '';
    if (r.pending) return '<section class="card run"><div class="run-head"><div><span class="spin"></span> <b>Gemini is reading the transcript:</b> ' + esc(r.title) + '</div></div><div class="small muted" style="margin-top:6px">It closes what the call answers and flags numbers that disagree with earlier sources.</div></section>';
    var items = r.closed.map(function (t) { return '<li>' + chip('Closed', 't-green') + ' ' + esc(t) + '</li>'; })
      .concat(r.answered.map(function (x) { return '<li>' + chip('Answered', 't-green') + ' <a href="' + cl(c, 'actionables', x.id) + '">' + esc(x.title) + '</a> <span class="muted">— ' + esc(x.val) + '</span></li>'; }))
      .concat(r.recs.map(function (x) { return '<li>' + chip('New', 't-amber') + ' <a class="accent" href="' + cl(c, 'actionables', x.id) + '"><b>' + esc(x.title) + '</b></a> <span class="muted">— needs a clarifying question</span></li>'; }));
    return '<section class="card run"><div class="run-head"><div><b>Transcript processed:</b> ' + esc(r.title) + '</div><button class="btn ghost sm" data-act="run-dismiss" aria-label="Dismiss">' + I.x + '</button></div>' +
      (r.summary ? '<div class="small ink2" style="margin-top:6px">' + I.spark + ' ' + esc(r.summary) + (r.model ? ' <span class="muted">(' + esc(r.model) + ')</span>' : '') + '</div>' : '') + (items.length ? '<ul class="run-list">' + items.join('') + '</ul>' : '<div class="small muted">No new data points found in this transcript.</div>') + '</section>';
  }
  function excerpt(lines, hit, tag) {
    return '<div class="tx" data-scroll-hit>' + lines.map(function (l, i) { return '<div class="tline' + (i === hit ? ' hit' : '') + '">' + (i === hit ? '<span class="tag">' + esc(tag) + '</span>' : '') + esc(l) + '</div>'; }).join('') + '</div>';
  }
  function reconView(c, a) {
    var r = a.rec, nd = docById(c, r.newDoc), pd = docById(c, r.prevDoc);
    var nLines = nd ? (nd.content || []) : [], nHit = nLines.indexOf(r.newQuote);
    if (nHit < 0) nHit = nLines.findIndex ? nLines.findIndex(function (x) { return x.trim() === r.newQuote; }) : -1;
    var pLines = pd ? (pd.content || []) : [], pHit = pLines.indexOf(r.prevQuote);
    var decided = r.resolved;
    var decision = decided ? '<div class="verify ok"><b>Resolved:</b> ' + esc(decided) + '</div>' :
      '<div class="decide"><div style="font-weight:600;margin-bottom:6px">Which number goes in the data pack?</div><div class="toolbar">' +
      '<button class="btn primary" data-act="recon-pick" data-id="' + r.id + '" data-v="' + esc('Use ' + r.newVal + ' (today\'s transcript)') + '">Use ' + esc(r.newVal) + ' · transcript</button>' +
      '<button class="btn" data-act="recon-pick" data-id="' + r.id + '" data-v="' + esc('Use ' + r.prevVal + ' (' + r.prevLoc + ')') + '">Use ' + esc(r.prevVal) + ' · ' + esc(r.prevLoc) + '</button>' +
      '<button class="btn" data-act="recon-pick" data-id="' + r.id + '" data-v="Both right for different dates — show both with dates">Both right, different dates</button></div>' +
      '<div class="small muted" style="margin-top:6px">Until you decide, the clarifying question above sits in Overview → Questions, tagged to ' + esc(teamName(r.team)) + '.</div></div>';
    return '<section class="card recon"><div class="recon-head"><div><span class="toolbar">' + chip('Reconciliation') + chip(a.status) + chip(teamName(a.owner), 't-grey') + '</span><h2>' + esc(a.title) + '</h2><div class="small muted">Detected automatically when the transcript was uploaded on ' + esc(r.newDate) + '.</div></div><a class="btn ghost sm" href="' + cl(c, 'actionables') + '" aria-label="Close">' + I.x + '</a></div>' +
      '<div class="vs">' +
      '<div class="side new"><div class="side-k">New · from the transcript</div><div class="side-v">' + esc(r.newVal) + '</div><div class="quote">' + esc(r.newQuote) + '</div><div class="small muted">' + (nd ? esc(nd.title) : '') + ' · line ' + (r.newLine + 1) + '</div>' + (nd ? '<a class="accent small" href="' + docHref(c, nd.id, a.id) + '">Open full transcript →</a>' : '') + '</div>' +
      '<div class="vs-mid">vs</div>' +
      '<div class="side prev"><div class="side-k">Previous · ' + esc(r.prevLoc) + '</div><div class="side-v">' + esc(r.prevVal) + '</div><div class="quote">' + esc(r.prevQuote || '—') + '</div><div class="small muted">' + esc(r.prevAlso) + '</div>' + (pd ? '<a class="accent small" href="' + docHref(c, pd.id, a.id) + '">Open ' + esc(pd.title) + ' →</a>' : '') + '</div></div>' +
      '<div class="subhead">Clarifying question · ' + esc(teamName(r.team)) + '</div><div class="cq">' + esc(r.question) + '</div>' +
      decision +
      '<div class="tx-grid"><div><div class="subhead">Transcript · ' + (nd ? esc(nd.title) : '') + '</div>' + excerpt(nLines, nHit, 'New') + '</div>' +
      '<div><div class="subhead">Previous source · ' + (pd ? esc(pd.title) : '') + '</div>' + excerpt(pLines, pHit, 'Previous') + '</div></div></section>';
  }

  /* ---------------- DATA HUB ---------------- */
  function backLabel(h) { if (/actionables\//.test(h)) return 'actionable'; if (/actionables/.test(h)) return 'Actionables'; if (/overview/.test(h)) return 'Overview'; return 'previous page'; }
  function viewDataHub(c, did, params) {
    var docs = docsFor(c);
    if (did) {
      var d = docById(c, did);
      if (!d) return frame(c, 'datahub', head('Not found') + '<div class="card empty">This document is not in the Data Hub.</div>');
      var back = params.back, aid = params.a, act = aid && findAct(c, aid);
      var banner = back ? '<div class="banner"><div>' + (act ? 'Reviewing for: <b>' + esc(act.title) + '</b>' : 'Opened from ' + esc(backLabel(back))) + '</div><div class="toolbar">' +
        (act ? '<button class="btn sm primary" data-act="doc-done" data-a="' + aid + '" data-d="' + d.id + '" data-back="' + esc(back) + '">Mark reviewed &amp; return</button>' : '') +
        '<a class="btn sm" href="' + esc(back) + '">' + I.back + 'Back to ' + esc(act ? 'actionable' : backLabel(back)) + '</a></div></div>' : '<a class="btn sm ghost" href="' + cl(c, 'datahub') + '" style="margin-bottom:10px">' + I.back + 'Data Hub</a>';
      var content = d.content && d.content.length ? d.content.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') : '<div class="card empty">Preview isn\'t available for ' + esc(d.format) + ' files in this demo. The file is registered in the Data Hub' + (d.size ? ' (' + Math.max(1, Math.round(d.size / 1024)) + ' KB)' : '') + '. Upload .txt, .md or .csv to see the content here.</div>';
      return frame(c, 'datahub', banner + '<article class="doc" style="margin-top:12px"><h1>' + esc(d.title) + '</h1><div class="linkrow" style="margin-bottom:22px">' + chip(d.type, 't-blue') + chip(d.format) + chip(d.source) + chip('Added ' + d.added + ' · ' + d.by) + '</div>' + content + '</article>');
    }
    var types = ['All'].concat(docs.map(function (x) { return x.type; }).filter(uniq));
    var sources = ['All'].concat(docs.map(function (x) { return x.source; }).filter(uniq));
    var q = UI.dq.toLowerCase();
    var list = docs.filter(function (x) { return (UI.dtype === 'All' || x.type === UI.dtype) && (UI.dsource === 'All' || x.source === UI.dsource) && (!q || x.title.toLowerCase().indexOf(q) >= 0); });
    var right = '<select class="status" style="height:34px;border-radius:8px" data-kind="dtype" aria-label="Filter by type">' + types.map(function (t) { return '<option' + (t === UI.dtype ? ' selected' : '') + ' value="' + esc(t) + '">' + (t === 'All' ? 'Type: all' : esc(t)) + '</option>'; }).join('') + '</select>' +
      '<select class="status" style="height:34px;border-radius:8px" data-kind="dsource" aria-label="Filter by source">' + sources.map(function (t) { return '<option' + (t === UI.dsource ? ' selected' : '') + ' value="' + esc(t) + '">' + (t === 'All' ? 'Source: all' : esc(t)) + '</option>'; }).join('') + '</select>' +
      '<div class="search">' + I.search + '<input data-act="dq" value="' + esc(UI.dq) + '" placeholder="Search documents" aria-label="Search documents"></div>';
    return frame(c, 'datahub', head('Data Hub', 'All documents added to ' + esc(c.name) + ' to date. Click any document to read it.', right) +
      '<section class="card tablewrap"><table class="table"><thead><tr><th>Title</th><th>Type</th><th>Format</th><th>Source</th><th>Added on</th><th>Added by</th></tr></thead><tbody>' +
      list.map(function (x) { return '<tr class="row" data-href="' + cl(c, 'datahub', x.id) + '"><td class="title">' + esc(x.title) + '</td><td>' + chip(x.type, 't-grey') + '</td><td class="muted" style="white-space:nowrap">' + I.doc + ' ' + esc(x.format) + '</td><td class="muted">' + esc(x.source) + '</td><td class="muted" style="white-space:nowrap">' + esc(x.added) + '</td><td class="muted">' + esc(x.by) + '</td></tr>'; }).join('') +
      (list.length ? '' : '<tr><td colspan="6" class="empty">' + (docs.length ? 'No documents match.' : 'No documents yet — use “Append document to Data Hub” above.') + '</td></tr>') + '</tbody></table></section>');
  }

  /* ---------------- COPILOT ---------------- */
  function chips(c) { return c.demo ? ['Prep me for the next meeting', 'What don\'t we know yet?', 'What are the red flags?', 'Why is the take rate disputed?', 'Summarise the deal', 'Draft the narrative', 'What happened in the last meeting?'] : ['What\'s missing for this client?', 'Draft kick-off questions', 'Summarise the Data Hub', 'What should I do next?']; }
  function llmOn() { return AI.on; }
  function copilot(c) {
    var msgs = UI.chats[c.id] || [];
    var body = msgs.length ? msgs.map(function (m) { return m.role === 'user' ? '<div class="msg user">' + esc(m.text) + '</div>' : '<div class="msg bot"' + (m.pending ? ' id="cp-live"' : '') + '><div class="who">' + I.spark + (m.model ? 'Sailboard · ' + esc(m.model) : 'Sailboard') + '</div><div class="md">' + (m.pending && !m.text ? '<span class="muted">Thinking…</span>' : m.html) + '</div></div>'; }).join('') :
      '<div class="cp-empty"><h3>Hi ' + esc(S.user.name) + ', what can I help you with?</h3><div class="small muted">Answers come from ' + esc(c.name) + '\'s overview, key figures, actionables and Data Hub' + (AI.on ? ', read by Gemini.' : '.') + '</div>' +
      '<div class="cp-chips">' + chips(c).map(function (s) { return '<button data-act="cp-ask" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>';
    var mode = AI.on ? 'Gemini · answers only from this workspace' : AI.offline ? 'Demo answers · start the Sailboard server for AI' : 'Demo answers · AI is not configured on the server';
    return '<aside class="copilot" aria-label="Copilot"><div class="cp-head"><span class="small" style="font-weight:600">' + (msgs.length ? 'Chat · ' + esc(c.name) : 'New chat') + '</span><div class="toolbar">' + (msgs.length ? '<button class="btn ghost sm" data-act="cp-new">' + I.plus + 'New</button>' : '') + '<button class="btn ghost sm" data-act="copilot" aria-label="Close copilot">' + I.x + '</button></div></div>' +
      '<div class="cp-body" id="cp-body">' + body + '</div><form class="cp-input" data-form="cp"><div class="cp-box"><textarea name="q" rows="2" placeholder="Ask anything about ' + esc(c.name) + '" aria-label="Ask the copilot"></textarea><div class="row"><span class="small muted">' + mode + '</span><button class="send" type="submit" aria-label="Send">' + I.send + '</button></div></div></form></aside>';
  }

  function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n) + ' …[truncated]' : s; }
  /* Everything the copilot may use, as plain text. Only this workspace; nothing else. */
  function workspaceContext(c) {
    var L = [], acts = actionables(c), qs = questions(c), a = c.answers || {};
    function sec(t) { L.push('', '## ' + t); }
    L.push('# Client: ' + c.name + (c.demo ? ' (fictional sample mandate)' : ''), 'Mandate: ' + (c.goal || '—') + (a.side ? ' · ' + a.side : '') + (a.stage ? ' · ' + a.stage : '') + (a.close ? ' · target ' + a.close : ''), 'Website: ' + (c.website || '—'));
    if (c.notes) L.push('Banker notes: ' + c.notes);
    if (summaryText(c)) { sec('Company summary'); L.push(summaryText(c)); if (sumDisc(c)) L.push('Discrepancy: ' + sumDisc(c)); }
    if (!c.demo && dims(c)) { sec('Scorecard (AI draft)'); dims(c).forEach(function (d) { L.push('- ' + d.name + ': ' + dimScore(c, d) + '/10. ' + d.summary + ' Tailwinds: ' + d.tail.map(function (x) { return x.t; }).join('; ') + '. Headwinds: ' + d.head.map(function (x) { return x.t; }).join('; ') + '. Client says: ' + dimFacts(d).map(function (f) { return f.t + ' [' + (f.loc || '') + ']'; }).join(' ')); }); }
    if (!c.demo && flagsOf(c)) { sec('Flags'); flagsOf(c).green.forEach(function (f) { L.push('- green: ' + f.t); }); flagsOf(c).red.forEach(function (f) { L.push('- red: ' + f.t); }); }
    if (hasAIFig(c)) { sec('Key figures extracted by AI'); AIP(c).figures.forEach(function (f) { L.push('- ' + f.name + ' (' + (f.unit || '') + ', source ' + ((docById(c, f.source) || {}).title || f.source) + '): ' + (f.values || []).map(function (v) { return v.period + ' ' + v.value; }).join(', ') + (f.highlight ? ' | ' + f.highlight.tone + ': ' + f.highlight.why : '')); }); }
    sec('Deal snapshot'); dealRows(c).forEach(function (x) { L.push('- ' + x.k + ': ' + x.v + ' [' + x.status + ']'); });
    var fs = founders(c); if (fs.length) { sec('Founders'); fs.forEach(function (f) { L.push('- ' + f.name + ', ' + f.role + (f.background.length ? ': ' + f.background.join('; ') : '')); }); }
    if (c.demo) {
      var r = computeBook(), l = aggregate(r, D.ltm[0].idx), q = book('q');
      sec('Key figures (monthly, ' + D.periods[0] + ' to ' + D.periods[D.periods.length - 1] + '; demo figures)');
      D.databook.forEach(function (row) {
        var v = r[row.k], h = D.highlights[row.k];
        L.push('- ' + row.k + ' ' + row.name + ' (' + row.unit + (row.formula ? ', = ' + row.formula : '') + ', ' + row.status + ', source: ' + row.source + '): ' + (v ? D.periods.map(function (p, i) { return p + ' ' + fmt(v[i], row.unit, row); }).join(', ') + ' | LTM ' + fmt(l[row.k], row.unit, row) + ' | by quarter: ' + q.cols.map(function (col, j) { return col.label + ' ' + fmt(q.vals[j][row.k], row.unit, row); }).join(', ') : 'MISSING') + (h ? ' | Highlight: ' + HL[h.tone][0] + ' — ' + h.why : ''));
        if (row.recon) L.push('  Sources disagree: ' + row.recon.map(function (x) { return x[0] + ' (' + x[1] + ', ' + x[2] + ')'; }).join('; '));
      });
      sec('Scorecard'); D.dimensions.forEach(function (d) { L.push('- ' + d.name + ': ' + dimScore(c, d) + '/10. ' + d.summary + ' Tailwinds: ' + d.tail.map(function (x) { return x.t + ' (so what: ' + x.so + ')'; }).join('; ') + '. Headwinds: ' + d.head.map(function (x) { return x.t + ' (mitigant: ' + x.mit + ')'; }).join('; ') + '. Client says: ' + (dimFacts(d)).map(function (f) { return f.t + ' [' + f.loc + ']'; }).join(' ')); });
      sec('Green flags'); D.greenFlags.forEach(function (f) { L.push('- ' + f.t); });
      sec('Red flags'); D.redFlags.forEach(function (f) { L.push('- ' + f.t); });
      sec('Narrative (first cut)'); D.narrative.forEach(function (n) { L.push('- ' + n.title + ' [' + n.status + ']: ' + (S.narr[n.id] || n.draft) + (n.need ? ' Needs: ' + n.need : '')); });
      sec('Meetings'); D.calendar.forEach(function (m) { L.push('- ' + m.date + ': ' + m.title + ' with ' + m.with.map(function (p) { return P[p].name; }).join(', ') + ' (' + m.when + (m.transcript ? ', transcript in Data Hub' : S.meetnotes[c.id + ':' + m.id] ? ', notes in Data Hub' : m.when === 'past' ? ', no transcript or notes' : '') + ')'); });
      (S.recs[c.id] || []).forEach(function (x, i) { if (!i) sec('Reconciliations'); L.push('- ' + x.metric + ': transcript says ' + x.newVal + ', ' + x.prevLoc + ' says ' + x.prevVal + (x.resolved ? ' → resolved: ' + x.resolved : ' → open')); });
    }
    var comps = competitors(c); if (comps.length) { sec('Competitors'); comps.forEach(function (x) { L.push('- ' + x.name + (x.kind ? ' (' + x.kind + ', ' + (x.geo || '') + ')' : '') + (x.overlap ? ': ' + x.overlap : '') + (x.threat && x.threat !== '—' ? ' · threat ' + x.threat : '')); }); }
    sec('Open actionables'); acts.filter(isOpen).forEach(function (x) { L.push('- [' + GROUP_LABEL[x.group] + '] ' + x.title + ' — ' + x.detail + ' (team: ' + teamName(x.owner) + ', status: ' + x.status + ', due: ' + x.due + ')'); });
    var closed = acts.filter(function (x) { return !isOpen(x); }); if (closed.length) { sec('Closed actionables'); closed.forEach(function (x) { L.push('- ' + x.title + (x.answer ? ': ' + x.answer.val : '')); }); }
    sec('Questions for the client (' + (S.sent[c.id] ? 'sent' : 'not sent yet') + ')'); qs.forEach(function (x) { L.push('- [' + (x.dp ? 'missing data point' : 'general') + ', ' + x.type + ', ' + teamName(x.team) + '] ' + x.text); });
    sec('Data Hub documents'); var budget = 60000;
    docsFor(c).forEach(function (d) { var body = (d.content || []).join('\n'), take = clip(body, Math.min(6000, Math.max(0, budget))); budget -= take.length; L.push('### ' + d.title + ' (' + d.type + ', ' + d.source + ', added ' + d.added + ')', take || '(no text preview)'); });
    return L.join('\n');
  }
  /* Copilot answers come from the server (/api/chat), which holds the key and streams Gemini's reply.
   * Falls back to the built-in answer on any error. */
  function llmAsk(c, chat) {
    var msg = { role: 'bot', text: '', html: '', pending: true, model: 'Gemini' };
    var hist = chat.slice(-12).map(function (m) { return { role: m.role === 'user' ? 'user' : 'model', text: m.role === 'user' ? m.text : (m.text || (m.html || '').replace(/<[^>]+>/g, ' ')) }; });
    var q = chat[chat.length - 1].text; chat.push(msg); rerender(); scrollChat();
    function paint() { var el = document.querySelector('#cp-live .md'); if (el) { el.innerHTML = md(msg.text); scrollChat(); } }
    function finish(err) {
      msg.pending = false;
      if (err && !msg.text) { msg.model = null; msg.html = '<div class="small" style="color:var(--amber);margin-bottom:6px">' + esc(err) + ' Showing the built-in answer instead.</div>' + answer(c, q); }
      else msg.html = md(msg.text) + (err ? '<div class="small" style="color:var(--amber)">' + esc(err) + '</div>' : '');
      rerender(); scrollChat();
    }
    fetch(API_BASE + '/api/chat', { method: 'POST', credentials: API_BASE ? 'omit' : 'same-origin', headers: apiHeaders(true), body: JSON.stringify({ client: c.name, context: workspaceContext(c), messages: hist }) }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { if (r.status === 401) sessionExpired(); throw new Error(j.error || ('HTTP ' + r.status)); });
      msg.model = r.headers.get('X-Model') || 'Gemini';
      var reader = r.body.getReader(), dec = new TextDecoder(), buf = '';
      function pump() {
        return reader.read().then(function (res) {
          if (res.done) { finish(msg.text ? null : 'The model returned no text.'); return; }
          buf += dec.decode(res.value, { stream: true });
          var lines = buf.split(/\r?\n/); buf = lines.pop();
          lines.forEach(function (ln) {
            if (ln.indexOf('data:') !== 0) return;
            try { var j = JSON.parse(ln.slice(5)); var cand = (j.candidates || [])[0]; ((cand && cand.content && cand.content.parts) || []).forEach(function (p) { if (p.text && !p.thought) msg.text += p.text; }); } catch (e) {}
          });
          paint(); return pump();
        });
      }
      return pump();
    }).catch(function (e) { finish(e.message || 'Could not reach the Sailboard server.'); });
  }
  function scrollChat() { var b = document.getElementById('cp-body'); if (b) b.scrollTop = b.scrollHeight; }
  /* Minimal, safe markdown: everything is escaped first. */
  function md(s) {
    var out = [], list = null;
    function inline(t) { return esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>'); }
    function close() { if (list) { out.push('</' + list + '>'); list = null; } }
    String(s || '').split(/\r?\n/).forEach(function (ln) {
      var m;
      if ((m = ln.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1]) + '</li>'); }
      else if ((m = ln.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + inline(m[1]) + '</li>'); }
      else if ((m = ln.match(/^#{1,4}\s+(.*)/))) { close(); out.push('<p><b>' + inline(m[1]) + '</b></p>'); }
      else if (!ln.trim()) close();
      else { close(); out.push('<p>' + inline(ln) + '</p>'); }
    });
    close(); return out.join('');
  }
  function ul(items) { return '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
  function answer(c, q) {
    var l = q.toLowerCase(), acts = actionables(c), open = acts.filter(isOpen), docs = docsFor(c), qs = questions(c);
    function lk(href, t) { return '<a class="accent" href="' + href + '">' + esc(t) + ' →</a>'; }
    if (/deal|raise|valuation|instrument|use of funds/.test(l)) return dealAnswer(c);
    if (/data hub|summar|documents|files/.test(l)) { var byType = {}; docs.forEach(function (d) { byType[d.type] = (byType[d.type] || 0) + 1; }); return '<p>' + docs.length + ' document(s) in the Data Hub:</p>' + ul(Object.keys(byType).map(function (t) { return esc(t) + ': ' + byType[t]; })) + lk(cl(c, 'datahub'), 'Open Data Hub'); }
    if (c.demo && /narrative|story|pitch/.test(l)) return D.narrative.map(function (n) { return '<p><b>' + esc(n.title) + '.</b> ' + esc(S.narr[n.id] || n.draft) + (n.status !== 'Drafted' ? ' ' + chip('Needs input', 't-amber') : '') + '</p>'; }).join('') + lk(cl(c, 'overview'), 'Open Narrative');
    if (c.demo && /last meeting|meeting notes|discussed/.test(l)) return ul(D.calendar.filter(function (m) { return m.when === 'past'; }).map(function (m) { var nd = S.meetnotes[c.id + ':' + m.id]; return '<b>' + esc(m.title) + '</b> · ' + esc(m.date) + ' — ' + (m.transcript ? 'Granola transcript available' : nd ? 'notes added' : '<span style="color:var(--amber)">no transcript yet; add notes</span>'); })) + lk(cl(c, 'overview'), 'Open Meetings');
    if (/prep|meeting|kick.?off/.test(l)) { var mp = acts.filter(function (a) { return a.kind === 'Meeting prep' && isOpen(a); })[0]; if (mp) return '<p><strong>' + esc(mp.title) + '</strong> · ' + esc(mp.due) + '</p><p>' + esc(mp.detail) + '</p>' + ul(mp.prep.slice(0, 5).map(esc)) + lk(cl(c, 'actionables', mp.id), 'Open meeting prep'); }
    if (c.demo && /grow|trend/.test(l)) { var rr = computeBook(), L = D.periods.length - 1; return '<p>GMV by month: ' + D.periods.map(function (p, i) { return p + ' ₹' + rr.C[i].toFixed(1) + ' Cr'; }).join(' → ') + '.</p><p>That is +' + (100 * (rr.C[L] / rr.C[0] - 1)).toFixed(0) + '% over ' + L + ' months (~' + (100 * (Math.pow(rr.C[L] / rr.C[0], 1 / L) - 1)).toFixed(0) + '% a month). Demo figures.</p>'; }
    if (c.demo && /red flag|risk/.test(l)) return ul(D.redFlags.map(function (f) { return esc(f.t); })) + lk(cl(c, 'overview'), 'Open flags in Overview');
    if (c.demo && /green flag|strength/.test(l)) return ul(D.greenFlags.map(function (f) { return esc(f.t); }));
    if (/don.?t know|missing|gap|unknown/.test(l)) { var dp = open.filter(function (a) { return a.group === 'data'; }), info = open.filter(function (a) { return a.group === 'info'; }), calls = open.filter(function (a) { return a.group === 'calls'; }); return '<p>' + dp.length + ' pending data point(s), ' + info.length + ' pending information item(s) and ' + calls.length + ' pending call(s).</p>' + ul(dp.concat(info).slice(0, 7).map(function (a) { return esc(a.title) + ' <span class="muted">— ' + esc(teamName(a.owner)) + ', ' + esc(a.status) + '</span>'; })) + lk(cl(c, 'actionables'), 'Open actionables'); }
    if (c.demo && /take.?rate|margin|bridge/.test(l)) { var r = computeBook(), n = D.periods.length - 1; return '<p>Net take rate (E = D ÷ C) is <b>' + r.E[n].toFixed(2) + '%</b> in ' + D.periods[n] + '. Other sources say 0.5–1.5% (founder essay, narrative) and 4–5% (FY27 plan, projection).</p><p>The bridge needs take rate by vertical (' + gapStatus('g2') + ').</p>'; }
    if (/team|who/.test(l)) { var by = {}; qs.forEach(function (x) { by[x.team] = (by[x.team] || 0) + 1; }); return ul(Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (t) { return '<b>' + esc(teamName(t)) + '</b> — ' + by[t] + ' question(s)'; })) + lk(cl(c, 'overview'), 'Open questions'); }
    if (/question|draft/.test(l)) return ul(qs.slice(0, 6).map(function (x) { return chip(x.type) + ' ' + esc(x.text); }));
    if (/next|do now|priorit/.test(l)) return ul(open.slice(0, 4).map(function (a) { return '<a class="accent" href="' + cl(c, 'actionables', a.id) + '">' + esc(a.title) + '</a> <span class="muted">· ' + esc(a.kind) + '</span>'; }));
    var terms = l.split(/\W+/).filter(function (w) { return w.length > 3; });
    var found = acts.map(function (a) { return { t: a.title, h: cl(c, 'actionables', a.id), s: a.title + ' ' + a.detail, k: a.kind }; }).concat(docs.map(function (d) { return { t: d.title, h: cl(c, 'datahub', d.id), s: d.title + ' ' + (d.content || []).join(' '), k: d.type }; }))
      .filter(function (x) { return terms.some(function (t) { return x.s.toLowerCase().indexOf(t) >= 0; }); }).slice(0, 6);
    return found.length ? '<p>Here\'s what I found in ' + esc(c.name) + ':</p>' + ul(found.map(function (x) { return '<a class="accent" href="' + x.h + '">' + esc(x.t) + '</a> <span class="muted">· ' + esc(x.k) + '</span>'; })) : '<p>I couldn\'t find that in this workspace. Try asking about gaps, flags, meeting prep, documents or a team.</p>';
  }
  function dealAnswer(c) { var dr = dealRows(c); return ul(dr.map(function (x) { return '<b>' + esc(x.k) + ':</b> ' + esc(x.v) + ' ' + chip(x.status, x.status === 'Confirmed' ? 't-green' : x.status === 'Missing' ? 't-amber' : 't-yellow'); })) + '<a class="accent" href="' + cl(c, 'overview') + '">Open Deal snapshot →</a>'; }
  function ask(c, q) { var chat = UI.chats[c.id] = UI.chats[c.id] || []; if (chat.some(function (m) { return m.pending; })) { toast('Wait for the current answer to finish'); return; } chat.push({ role: 'user', text: q }); if (llmOn()) { llmAsk(c, chat); return; } chat.push({ role: 'bot', html: answer(c, q) }); rerender(); scrollChat(); }

  /* ---------------- router ---------------- */
  var current = { c: null };
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, ''), qi = h.indexOf('?'), params = {};
    if (qi >= 0) { h.slice(qi + 1).split('&').forEach(function (p) { var kv = p.split('='); params[kv[0]] = decodeURIComponent(kv[1] || ''); }); h = h.slice(0, qi); }
    return { parts: h.split('/').filter(Boolean), params: params };
  }
  function route() {
    var r = parseHash(), parts = r.parts, html;
    if (!S.user) { current.c = null; html = viewLogin(); }
    else if (parts[0] === 'c' && getClient(parts[1])) {
      var c = getClient(parts[1]); current.c = c;
      var sec = parts[2] || 'overview';
      html = sec === 'actionables' ? viewActionables(c, parts[3]) : sec === 'datahub' ? viewDataHub(c, parts[3], r.params) : viewOverview(c);
    } else { current.c = null; html = viewClients(); }
    app.innerHTML = html;
    document.title = 'Sailboard' + (current.c ? ' · ' + current.c.name : '');
    bindDrops();
    Array.prototype.forEach.call(document.querySelectorAll('[data-scroll-hit]'), function (box) { var h = box.querySelector('.hit'); if (h) box.scrollTop = Math.max(0, h.offsetTop - 50); });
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
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }

  /* ---------------- events ---------------- */
  document.addEventListener('submit', function (e) {
    var f = e.target, kind = f.getAttribute('data-form'); if (!kind) return; e.preventDefault();
    if (kind === 'login') {
      var em = f.email.value.trim(), nm = em.split('@')[0].split(/[._\-+]/)[0] || 'Banker'; nm = nm[0].toUpperCase() + nm.slice(1);
      var done = function () { UI.loginErr = ''; S.user = { email: em, name: nm, initial: nm[0] }; save(); location.hash = '#/'; route(); };
      if (AI.offline) done(); else api('/api/login', { email: em, code: f.code ? f.code.value : '' }).then(done, function (err) { UI.loginErr = err.message; route(); });
    }
    else if (kind === 'cp') { var q = (f.q.value || '').trim(); if (q && current.c) ask(current.c, q); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'TEXTAREA' && e.target.form && e.target.form.getAttribute('data-form') === 'cp') { e.preventDefault(); e.target.form.requestSubmit(); }
    if (e.key === 'Enter' && e.target.id === 'nc-comp') { e.preventDefault(); document.querySelector('[data-act="nc-addcomp"]').click(); }
    if (e.key === 'Enter' && e.target.id === 'nc-cc') { e.preventDefault(); document.querySelector('[data-act="nc-addconn"]').click(); }
    if (e.key === 'Escape' && UI.nc) { UI.nc = null; rerender(); }
  });
  document.addEventListener('click', function (e) {
    var row = e.target.closest('tr[data-href]'); if (row && !e.target.closest('a,button,select,input,label')) { go(row.getAttribute('data-href')); return; }
    var el = e.target.closest('[data-act]'); if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v'), c = current.c;
    if (act === 'nc-close-bg' && e.target !== el) return;
    if (['cq', 'aq', 'dq', 'check', 'q-toggle'].indexOf(act) >= 0) return;
    if (act === 'mrow' && e.target.closest('a,button,select,input')) return;
    e.preventDefault();
    var key = c ? c.id + ':' + id : '';
    if (act === 'theme') { S.theme = S.theme === 'light' ? 'dark' : 'light'; save(); applyTheme(); rerender(); return; }
    if (act === 'logout') { if (!AI.offline) api('/api/logout', {}).catch(function () {}); localStorage.removeItem(TOKEN_KEY); S.user = null; save(); location.hash = '#/'; route(); }
    else if (act === 'copilot') { S.copilot = !S.copilot; save(); rerender(); }
    else if (act === 'cp-ask') { ask(c, el.getAttribute('data-q')); }
    else if (act === 'cp-new') { UI.chats[c.id] = []; rerender(); }
    else if (act === 'ai-build') { buildProfile(c); }
    else if (act === 'ai-refresh') { buildProfile(c, id); }
    else if (act === 'ai-clear') { aiClear(c, id); }
    /* onboarding */
    else if (act === 'new-client') { UI.nc = { step: 1, name: '', website: '', founder: '', linkedin: '', notes: '', files: [], connectors: ['drive', 'web'], custom: [], comps: [], answers: {} }; rerender(); var n0 = document.getElementById('nc-name'); if (n0) n0.focus(); }
    else if (act === 'nc-close' || act === 'nc-close-bg') { UI.nc = null; rerender(); }
    else if (act === 'nc-next') { captureNc(); if (UI.nc.step === 1 && !UI.nc.name.trim()) { toast('Add a client name'); return; } UI.nc.step++; rerender(); }
    else if (act === 'nc-back') { captureNc(); UI.nc.step--; rerender(); }
    else if (act === 'nc-rm') { captureNc(); UI.nc.files.splice(+el.getAttribute('data-i'), 1); rerender(); }
    else if (act === 'nc-conn') { captureNc(); var cs = UI.nc.connectors, i = cs.indexOf(id); if (i >= 0) cs.splice(i, 1); else cs.push(id); rerender(); }
    else if (act === 'nc-addconn') { var cc = val('nc-cc'); if (!cc) return; captureNc(); UI.nc.custom.push(cc); rerender(); toast('Connector suggestion noted'); }
    else if (act === 'nc-rmconn') { captureNc(); UI.nc.custom.splice(+el.getAttribute('data-i'), 1); rerender(); }
    else if (act === 'nc-addcomp') { var cn = val('nc-comp'); if (!cn) return; captureNc(); UI.nc.comps.push({ name: cn }); rerender(); var f0 = document.getElementById('nc-comp'); if (f0) f0.focus(); }
    else if (act === 'nc-rmcomp') { captureNc(); UI.nc.comps.splice(+el.getAttribute('data-i'), 1); rerender(); }
    else if (act === 'nc-opt') { captureNc(); UI.nc.answers[el.getAttribute('data-q')] = v; rerender(); }
    else if (act === 'nc-submit') {
      captureNc(); var n = UI.nc, base = slug(n.name), cid = base, k2 = 2; while (getClient(cid)) cid = base + '-' + k2++;
      S.clients.push({ id: cid, name: n.name.trim(), initials: initials(n.name), website: n.website.trim(), founder: n.founder.trim(), linkedin: n.linkedin.trim(), notes: n.notes.trim(), goal: n.answers.side || 'New mandate', created: today(), connectors: n.connectors, custom: n.custom, comps: n.comps, answers: n.answers, files: n.files });
      save(); UI.nc = null; location.hash = '#/c/' + cid + '/overview'; toast('Client created');
      if (AI.on) setTimeout(function () { buildProfile(getClient(cid)); }, 50);
    }
    /* overview */
    else if (act === 'sec') { S.open[key] = !secOpen(c, id); save(); rerender(); }
    else if (act === 'sec-all') { ['mandate', 'deal', 'company', 'team', 'scorecard', 'flags', 'questions', 'competitors', 'metrics', 'valuechain', 'narrative', 'reading', 'meetings'].forEach(function (s) { S.open[c.id + ':' + s] = v === '1'; }); save(); rerender(); }
    else if (act === 'dim') { UI.dopen[id] = !UI.dopen[id]; rerender(); }
    else if (act === 'co-edit') { UI.editCompany = true; rerender(); }
    else if (act === 'co-cancel') { UI.editCompany = false; rerender(); }
    else if (act === 'co-save') { var o = S.company[c.id] = S.company[c.id] || {}; o.desc = val('co-desc'); UI.editCompany = false; save(); rerender(); toast('Description saved'); }
    else if (act === 'li-save') { var li = val('li-' + id); if (!li) return; var o2 = S.company[c.id] = S.company[c.id] || {}; o2.links = o2.links || {}; o2.links[id] = li; save(); rerender(); }
    else if (act === 'li-clear') { var o3 = S.company[c.id] = S.company[c.id] || {}; o3.links = o3.links || {}; o3.links[id] = ''; save(); rerender(); }
    else if (act === 'q-open') { UI.qopen[id] = !UI.qopen[id]; rerender(); }
    else if (act === 'q-edit') { UI.qedit[id] = true; rerender(); var t = document.getElementById('qe-' + id); if (t) t.focus(); }
    else if (act === 'q-cancel') { UI.qedit[id] = false; rerender(); }
    else if (act === 'q-save') { var tx = val('qe-' + id); if (tx) S.qtext[key] = tx; UI.qedit[id] = false; save(); rerender(); toast('Question updated'); }
    else if (act === 'q-reset') { delete S.qtext[key]; UI.qedit[id] = false; save(); rerender(); }
    else if (act === 'qtype') { UI.qtype = v; rerender(); }
    else if (act === 'comp-add') { var nm2 = val('comp-name'); if (!nm2) return; var list = competitors(c); list.push({ name: nm2, kind: val('comp-kind'), geo: val('comp-geo'), overlap: val('comp-overlap'), threat: '—' }); S.comps[c.id] = list; save(); rerender(); toast(nm2 + ' added · benchmarks will include it'); }
    else if (act === 'comp-rm') { var l2 = competitors(c); l2.splice(+el.getAttribute('data-i'), 1); S.comps[c.id] = l2; save(); rerender(); }
    else if (act === 'mmode') { UI.mmode = v; rerender(); }
    else if (act === 'dtab') { UI.dtab[id] = v; rerender(); }
    else if (act === 'jump') { var g = document.getElementById('grp-' + id); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (act === 'meet-add') { UI.meetEdit = id; rerender(); var mt = document.getElementById('mn-' + id); if (mt) mt.focus(); }
    else if (act === 'meet-cancel') { UI.meetEdit = null; rerender(); }
    else if (act === 'meet-save') {
      var txt = val('mn-' + id); if (!txt) { toast('Write a few notes first'); return; }
      var mtg = D.calendar.filter(function (m) { return m.id === id; })[0];
      var nd = { id: 'n' + Date.now().toString(36), title: 'Notes — ' + mtg.title + ' (' + mtg.date.split('·')[0].trim() + ')', type: 'Meeting notes', format: 'Text', source: 'Banker notes', added: today(), by: S.user.name, status: 'Notes', content: txt.split(/\n+/) };
      addUploads(c, [nd]); S.meetnotes[c.id + ':' + id] = nd.id; UI.meetEdit = null; save(); rerender(); toast('Notes saved to the Data Hub');
    }
    else if (act === 'narr-edit') { UI.narrEdit = id + ':' + v; rerender(); var ne = document.getElementById((v === 'how' ? 'nh-' : 'nd-') + id); if (ne) ne.focus(); }
    else if (act === 'narr-cancel') { UI.narrEdit = null; rerender(); }
    else if (act === 'narr-save') { var nv = val((v === 'how' ? 'nh-' : 'nd-') + id); if (nv) (v === 'how' ? S.narrHow : S.narr)[id] = nv; UI.narrEdit = null; save(); rerender(); toast(v === 'how' ? 'Instruction saved' : 'Draft saved'); }
    else if (act === 'narr-copy') {
      var text = D.narrative.map(function (n) { return n.title.toUpperCase() + '\n' + (S.narr[n.id] || n.draft); }).join('\n\n');
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('Narrative copied'); }, function () { toast('Copy failed — select the text instead'); }); else toast('Clipboard not available');
    }
    else if (act === 'goto') { S.open[c.id + ':' + id] = true; save(); rerender(); var sx = document.getElementById('sec-' + id); if (sx) sx.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (act === 'score-reset') { delete S.scores[key]; save(); rerender(); }
    else if (act === 'mrow') { UI.mopen[id] = !UI.mopen[id]; rerender(); }
    else if (act === 'xlsx') { if (hasAIFig(c)) aiXlsx(c); else xlsx(c); toast('Downloaded the Excel workbook: monthly, quarterly, LTM and highlights'); }
    else if (act === 'mrow-open') { UI.mopen[id] = true; rerender(); var mr = document.querySelector('tr.mrow[data-id="' + id + '"]'); if (mr) mr.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    else if (act === 'srcs') { UI.srcOpen[id] = !UI.srcOpen[id]; rerender(); }
    else if (act === 'qgroup') { UI.qgroup = v; rerender(); }
    else if (act === 'how') { UI.howOpen = !UI.howOpen; rerender(); }
    else if (act === 'sum-edit') { UI.sumEdit = true; rerender(); var st = document.getElementById('sum-text'); if (st) st.focus(); }
    else if (act === 'sum-cancel') { UI.sumEdit = false; rerender(); }
    else if (act === 'sum-save') { S.summary[c.id] = val('sum-text'); UI.sumEdit = false; save(); rerender(); toast('Summary saved'); }
    else if (act === 'sum-reset') { delete S.summary[c.id]; UI.sumEdit = false; save(); rerender(); }
    else if (act === 'sum-copy') { if (navigator.clipboard) navigator.clipboard.writeText(summaryText(c)).then(function () { toast('Summary copied'); }, function () { toast('Copy failed. Select the text instead'); }); }
    else if (act === 'vc') { UI.vc = v; rerender(); }
    else if (act === 'vc-hl') { UI.vcHl = UI.vcHl === v ? null : v; rerender(); }
    else if (act === 'approve') { S.approved[c.id] = true; S.act[c.id + ':a-p4'] = 'Done'; save(); rerender(); toast('Profile approved'); }
    else if (act === 'send-q') { var cnt = 0; questions(c).forEach(function (q) { if (q.on) { cnt++; if (q.gap && gapStatus(q.gap) === 'open') { S.gaps[q.gap] = 'requested'; S.act[c.id + ':a-' + q.gap] = 'Requested'; } } }); S.act[c.id + ':a-p3'] = 'Done'; S.sent[c.id] = true; save(); rerender(); toast(cnt + ' questions approved · linked gaps marked requested'); }
    /* actionables & docs */
    else if (act === 'kind') { UI.kind = v; rerender(); }
    else if (act === 'answered') { setStatus(c, findAct(c, id), 'Awaiting transcript'); rerender(); toast('Waiting for a transcript to verify the answer'); }
    else if (act === 'done') { setStatus(c, findAct(c, id), 'Done'); rerender(); toast('Done'); }
    else if (act === 'run-dismiss') { UI.lastRun = null; rerender(); }
    else if (act === 'recon-pick') { (S.recs[c.id] || []).forEach(function (r) { if (r.id === id) r.resolved = v; }); S.qoff[c.id + ':q-' + id] = true; save(); rerender(); toast('Resolved · clarifying question removed from the send list'); }
    else if (act === 'goto-notes') { S.open[c.id + ':meetings'] = true; UI.meetEdit = id; save(); location.hash = cl(c, 'overview'); setTimeout(function () { var m = document.getElementById('sec-meetings'); if (m) m.scrollIntoView({ block: 'start' }); }, 120); }
    else if (act === 'goto-sec') { S.open[c.id + ':' + id] = true; save(); location.hash = cl(c, 'overview'); setTimeout(function () { var m = document.getElementById('sec-' + id); if (m) m.scrollIntoView({ block: 'start' }); }, 120); }
    else if (act === 'doc-done') { S.docread[c.id + ':' + el.getAttribute('data-a') + ':' + el.getAttribute('data-d')] = true; save(); location.hash = el.getAttribute('data-back'); toast('Marked reviewed'); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, act = el.getAttribute('data-act'), kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id'), c = current.c;
    var upload = el.getAttribute('data-upload');
    if (el.id === 'nc-files') { captureNc(); readFiles(el.files, function (fs) { UI.nc.files = UI.nc.files.concat(fs); rerender(); }); return; }
    if (upload && c) {
      readFiles(el.files, function (fs) {
        if (upload === 'transcript') fs.forEach(function (d) { d.type = 'Call transcript'; });
        addUploads(c, fs);
        var tx = fs.filter(looksLikeTranscript);
        if (upload === 'transcript' && fs[0]) handleTranscript(c, fs[0], id);
        else if (tx.length) { tx.forEach(function (d) { handleTranscript(c, d, null); }); if (!/actionables/.test(location.hash)) { location.hash = cl(c, 'actionables'); return; } }
        else { toast(fs.length + ' document(s) appended to the Data Hub'); if (AI.on && !c.demo && fs.some(function (d) { return d.content; })) buildProfile(c); }
        rerender();
      });
      return;
    }
    var key = c ? c.id + ':' + id : '';
    if (act === 'check') { S.checks[el.getAttribute('data-key')] = el.checked; save(); rerender(); }
    else if (act === 'q-toggle') { S.qoff[key] = !el.checked; save(); rerender(); }
    else if (kind === 'qteam') { S.qteam[key] = el.value; save(); rerender(); toast('Tagged to ' + teamName(el.value)); }
    else if (kind === 'qteamf') { UI.qteamf = el.value; rerender(); }
    else if (kind === 'threat') { var lc = competitors(c); lc[+el.getAttribute('data-i')].threat = el.value; S.comps[c.id] = lc; save(); rerender(); }
    else if (kind === 'score') { S.scores[key] = +el.value; save(); rerender(); }
    else if (kind === 'owner') { S.owner[key] = el.value; save(); rerender(); }
    else if (kind === 'astatus') { setStatus(c, findAct(c, id), el.value); rerender(); }
    else if (kind === 'verify' && el.value) { S.verified[key] = el.value; setStatus(c, findAct(c, id), 'Verified'); rerender(); toast('Verified against transcript'); }
    else if (kind === 'dtype') { UI.dtype = el.value; rerender(); }
    else if (kind === 'dsource') { UI.dsource = el.value; rerender(); }
  });
  document.addEventListener('input', function (e) {
    var act = e.target.getAttribute('data-act'); if (['cq', 'aq', 'dq'].indexOf(act) < 0) return;
    UI[act] = e.target.value; var pos = e.target.selectionStart; rerender();
    var n = document.querySelector('[data-act="' + act + '"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  });

  /* boot: ask the server what it can do. A sleeping free-tier server can take a minute to wake, so after
   * a few seconds the page draws in demo mode and switches to AI when the server answers. */
  var booted = false;
  function boot() { if (!booted) { booted = true; route(); } }
  var bootWait = setTimeout(function () { if (!booted) { AI = { on: false, offline: true, waking: true, model: '', needsCode: false }; boot(); } }, API_BASE ? 5000 : 15000);
  api('/api/health').then(function (h) {
    clearTimeout(bootWait);
    AI = { on: !!h.ai, offline: false, model: h.model || '', needsCode: !!h.needsCode };
    if (S.user && !h.signedIn) { S.user = null; save(); }
    if (booted) { route(); toast(AI.on ? 'AI server connected' : 'Server connected, AI not configured'); } else boot();
  }, function () { clearTimeout(bootWait); if (!booted) { AI = { on: false, offline: true, model: '', needsCode: false }; boot(); } });
})();
