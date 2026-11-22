/* Sailboard Banker OS — v2 prototype (no build step, no dependencies). */
(function () {
  'use strict';
  var D = window.SB_DATA;
  var app = document.getElementById('app');

  /* ---------------- utilities ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function idx(list) { var m = {}; list.forEach(function (x) { m[x.id] = x; }); return m; }
  var P = idx(D.people), G = idx(D.gaps), R = idx(D.research), B = idx(D.blocks), M = idx(D.meetings), Q = idx(D.questions), MET = idx(D.metrics);
  var CID = D.client.id;
  function link(section, extra) { return '#/c/' + CID + '/' + section + (extra ? '/' + extra : ''); }

  var ICON = {
    sail: '<svg class="icon" style="width:22px;height:22px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v15M12 3l7 13H12M12 6L6 16h6"/><path d="M4 20h16"/></svg>',
    send: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    chev: '<svg class="icon chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg>',
    arrow: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    upload: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" stroke-width="1.6"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
    doc: '<svg class="icon" style="width:13px;height:13px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>',
    spark: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>'
  };

  /* ---------------- persisted state ---------------- */
  var KEY = 'sailboard-v2-state';
  var S = { gaps: {}, follow: {}, checks: {}, qoff: {}, qowner: {}, read: {}, open: { b1: true }, mopen: {}, sent: false, approved: false };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) for (var k in saved) S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var UI = { vc: 'all', vcHl: null, prepTab: 'prep', mf: { category: [], status: [], relevance: [], industry: [], model: [], geography: [] }, mq: '', mgroup: 'category', qOwner: 'all', gapFilter: 'all', files: [] };

  function gapStatus(id) { return S.gaps[id] || G[id].status; }
  function followStatus(f) { return S.follow[f.id] || f.status; }
  function qOwner(q) { return S.qowner[q.id] || q.owner; }
  function isRead(r) { return S.read[r.id] != null ? S.read[r.id] : /^Read/.test(r.status); }
  function openGaps() { return D.gaps.filter(function (g) { return gapStatus(g.id) !== 'received'; }); }
  function nextMeeting() { return D.meetings.filter(function (m) { return m.when === 'next'; })[0]; }

  var TONE = { 'Founder-ready': 't-green', 'Derived': 't-blue', 'Projection': 't-purple', 'Unverified': 't-yellow', 'Missing': 't-amber', 'Drafted': 't-blue', 'Mostly gaps': 't-amber', 'open': 't-amber', 'requested': 't-yellow', 'received': 't-green', 'done': 't-green', 'Risk': 't-amber', 'Push-back': 't-blue', 'Check': 't-yellow', 'Must-have': 't-amber', 'Will ask': 't-blue', 'Nice to have': 't-grey' };
  function chip(text, tone) { return '<span class="chip ' + (tone || TONE[text] || 't-grey') + '">' + esc(text) + '</span>'; }
  function personPill(id) { var p = P[id]; if (!p) return ''; return '<a class="pill" href="' + link('people', p.id) + '"><span class="avatar sm">' + esc(p.initial) + '</span>' + esc(p.name) + '</a>'; }
  function docPill(id) { var r = R[id]; if (!r) return ''; return '<a class="pill doc" href="' + link('research', r.id) + '">' + ICON.doc + esc(r.title) + '</a>'; }
  function gapPill(id) { var g = G[id]; return '<a class="pill doc" href="' + link('prep', 'gaps') + '">' + chip(gapStatus(id)) + ' ' + esc(g.title) + '</a>'; }
  function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200); }

  /* ---------------- chrome ---------------- */
  function topbar() {
    return '<header class="topbar"><a class="brand" href="#/">' + ICON.sail + 'Sailboard <span>Banker OS</span></a>' +
      '<div class="right"><a class="btn sm" href="#/new">' + ICON.plus + 'New mandate</a><span class="who">' + esc(D.banker.name) + '</span><span class="avatar">' + esc(D.banker.initial) + '</span></div></header>';
  }

  /* ---------------- HOME (minimal, one clear starting point) ---------------- */
  function viewHome() {
    var nm = nextMeeting(), og = openGaps().length, mand = D.mandates[0];
    var hour = new Date().getHours(), greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    return topbar() + '<main class="home">' +
      '<h1>' + greet + ', ' + esc(D.banker.name) + '</h1>' +
      '<div class="sub">What are we working on?</div>' +
      '<form class="prompt" data-form="ask"><label class="sr" for="homeq">Ask Sailboard</label>' +
      '<textarea id="homeq" name="q" rows="2" placeholder="Ask about a client, prep a meeting, or drop in files to start a mandate…"></textarea>' +
      '<div class="row"><a class="btn ghost sm" href="#/new">' + ICON.plus + 'Add files</a><button class="send" type="submit" aria-label="Ask">' + ICON.send + '</button></div></form>' +
      '<div class="suggest">' +
      ['Prep me for tomorrow\'s meeting', 'What don\'t we know about Waypoint yet?', 'Why is the take rate disputed?', 'Who should I ask about partner concentration?'].map(function (s) { return '<button data-act="suggest" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') +
      '</div>' +
      '<div class="start-grid">' +
      '<a class="card start" href="' + link('prep') + '"><span class="k">Next up · ' + esc(nm.date.split('·')[0]) + '</span><span class="t">Prep: ' + esc(nm.title.split('·')[0]) + '</span><span class="d">Checklist, questions and who covers what — generated from open gaps.</span></a>' +
      '<a class="card start" href="' + link('overview') + '"><span class="k">Continue</span><span class="t">' + esc(mand.name) + ' profile</span><span class="d">3 of 5 blocks drafted · ' + og + ' open gaps.</span></a>' +
      '<a class="card start" href="#/new"><span class="k">Start</span><span class="t">New mandate</span><span class="d">Drop decks, data room or call notes; Sailboard builds the profile.</span></a>' +
      '</div>' +
      '<section><div class="small muted" style="font-weight:600;letter-spacing:.05em;text-transform:uppercase;margin-bottom:4px">Your mandates</div><div class="recent">' +
      D.mandates.map(function (m) { return '<a class="recent-row" href="' + link('overview') + '"><span class="logo">' + esc(m.initials) + '</span><div style="flex:1;min-width:0"><div style="font-weight:600">' + esc(m.name) + ' · ' + esc(m.deal) + '</div><div class="small muted">' + esc(m.tagline) + ' · updated ' + esc(m.updated) + '</div></div>' + chip(m.stage, 't-blue') + '</a>'; }).join('') +
      '</div></section></main>';
  }

  /* ---------------- WORKSPACE SHELL ---------------- */
  var NAV = [
    { group: 'Understand' },
    { id: 'overview', label: 'Overview' },
    { id: 'value-chain', label: 'Value chains', count: function () { return D.valueChains.length; } },
    { id: 'metrics', label: 'Metrics', count: function () { return D.metrics.length; } },
    { group: 'Prepare' },
    { id: 'prep', label: 'Prep & gaps', count: function () { return openGaps().length; }, warn: true },
    { id: 'people', label: 'People', count: function () { return D.people.length; } },
    { id: 'research', label: 'Research & reading', count: function () { return D.research.filter(function (r) { return !isRead(r); }).length || ''; } },
    { group: 'Decide' },
    { id: 'diligence', label: 'Diligence & questions', count: function () { return D.flags.length; }, warn: true }
  ];
  function shell(section, inner) {
    var c = D.client;
    return topbar() + '<div class="ws"><nav class="side" aria-label="Client sections">' +
      '<div class="client"><span class="logo">WP</span><div><div style="font-weight:600">' + esc(c.name) + '</div><div class="small muted">Fundraise ₹50–80 Cr</div></div></div>' +
      NAV.map(function (n) {
        if (n.group) return '<div class="group">' + n.group + '</div>';
        var cnt = n.count ? n.count() : '';
        return '<a class="nav-item' + (n.id === section ? ' active' : '') + '" href="' + link(n.id) + '"><span>' + n.label + '</span>' + (cnt !== '' ? '<span class="count' + (n.warn ? ' warn' : '') + '">' + cnt + '</span>' : '') + '</a>';
      }).join('') +
      '<div style="flex:1"></div><a class="nav-item" href="#/">← All mandates</a>' +
      '</nav><div class="main">' + inner + '</div></div>';
  }
  function head(title, desc, right) {
    return '<div class="page-head"><div><div class="crumbs"><a href="#/">Mandates</a> / ' + esc(D.client.name) + '</div><h1>' + esc(title) + '</h1>' + (desc ? '<p>' + desc + '</p>' : '') + '</div>' +
      (right != null ? right : '<form class="askbar" data-form="ask">' + ICON.search + '<input name="q" placeholder="Ask about ' + esc(D.client.name) + '…" aria-label="Ask about the client"></form>') + '</div>';
  }

  /* ---------------- OVERVIEW (hierarchy + expandable blocks) ---------------- */
  function viewOverview() {
    var c = D.client, og = openGaps(), nm = nextMeeting();
    var drafted = D.blocks.filter(function (b) { return b.status === 'Drafted'; }).length;
    var selected = D.questions.filter(function (q) { return !S.qoff[q.id]; }).length;
    var kpis = '<div class="kpis">' +
      '<a class="card kpi" href="' + link('overview') + '" data-act="scroll-blocks"><div class="l">Understanding</div><div class="v">' + drafted + ' of 5 blocks drafted</div></a>' +
      '<a class="card kpi" href="' + link('metrics') + '"><div class="l">Metrics</div><div class="v">' + D.metrics.filter(function (m) { return m.status !== 'Missing'; }).length + ' sourced · ' + D.metrics.filter(function (m) { return m.status === 'Missing'; }).length + ' missing</div></a>' +
      '<a class="card kpi" href="' + link('prep', 'gaps') + '"><div class="l">What we don\'t know</div><div class="v" style="color:var(--amber)">' + og.length + ' open gaps</div></a>' +
      '<a class="card kpi" href="' + link('diligence') + '"><div class="l">Founder questions</div><div class="v">' + (S.sent ? 'Sent to Meera' : selected + ' awaiting approval') + '</div></a></div>';

    var blocks = D.blocks.map(function (b) {
      var open = !!S.open[b.id];
      var bg = b.gaps.map(function (g) { return G[g]; }).filter(function (g) { return gapStatus(g.id) !== 'received'; });
      return '<article class="card acc' + (open ? ' open' : '') + '" id="blk-' + b.id + '">' +
        '<button class="acc-head" data-act="toggle-block" data-id="' + b.id + '" aria-expanded="' + open + '">' +
        '<span class="acc-n">' + b.n + '</span><span><div class="acc-title">' + esc(b.title) + '</div><div class="acc-sum">' + esc(b.summary) + '</div></span>' +
        '<span class="hide-sm"><div class="bar"><i style="width:' + b.progress + '%"></i></div><div class="small muted" style="margin-top:4px">' + bg.length + ' open gap' + (bg.length === 1 ? '' : 's') + '</div></span>' +
        '<span class="hide-sm">' + chip(b.status) + '</span>' + ICON.chev + '</button>' +
        '<div class="acc-body"><div class="facets">' +
        '<div class="facet"><h4>What\'s true</h4><ul>' + b.truth.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="facet"><h4>So what</h4><div>' + esc(b.soWhat) + '</div></div>' +
        '<div class="facet ask"><h4>Investor will ask</h4><div>' + esc(b.ask) + '</div></div>' +
        '<div class="facet gap"><h4 style="color:var(--amber)">Gaps to close</h4><div class="linkrow">' + (b.gaps.length ? b.gaps.map(gapPill).join('') : '<span class="muted">None</span>') + '</div></div>' +
        '</div><div class="facets">' +
        '<div class="facet"><h4>Read to go deeper</h4><div class="linkrow">' + b.sources.map(docPill).join('') + '</div></div>' +
        '<div class="facet"><h4>Who to ask</h4><div class="linkrow">' + b.people.map(personPill).join('') + '</div></div>' +
        '</div></div></article>';
    }).join('');

    var main = '<section class="card pad" style="margin-bottom:20px"><div class="section-title" style="margin:0"><h2>One-liner, in the founder\'s words</h2><span class="srcref">From: ' + c.oneLinerSource.map(function (r) { return esc(R[r].title); }).join(' · ') + '</span></div>' +
      '<p class="oneliner">' + esc(c.oneLiner) + '</p><div class="linkrow">' + c.tags.map(function (t) { return chip(t, 't-blue'); }).join('') + '</div></section>' +
      kpis +
      '<div class="section-title" id="blocks"><h2>Understanding the business</h2><div style="display:flex;gap:6px"><button class="btn sm" data-act="blocks-all" data-v="1">Expand all</button><button class="btn sm" data-act="blocks-all" data-v="0">Collapse all</button></div></div>' +
      '<div class="small muted" style="margin:-4px 0 12px">Each block opens into what\'s true · so what · investor push-back · gaps, with sources and the person who can close them.</div>' +
      blocks +
      '<details class="card pad" style="margin-top:20px"><summary style="cursor:pointer;font-weight:600">Business snapshot</summary><dl style="margin:12px 0 0;display:grid;grid-template-columns:120px 1fr;gap:8px 12px;font-size:13px">' +
      c.snapshot.map(function (s) { return '<dt class="muted">' + esc(s[0]) + '</dt><dd style="margin:0">' + esc(s[1]) + '</dd>'; }).join('') + '</dl></details>';

    var rail = '<aside class="stack">' + copilotCard() +
      '<section class="card pad"><div class="section-title"><h2 style="font-size:15px">People</h2><a class="small" href="' + link('people') + '">All →</a></div>' +
      D.people.map(function (p) { var n = openGaps().filter(function (g) { return g.owner === p.id; }).length; return '<a class="list-row" style="color:var(--ink)" href="' + link('people', p.id) + '"><span class="avatar lg" style="width:32px;height:32px;font-size:13px">' + p.initial + '</span><div style="flex:1;font-size:13px"><div style="font-weight:600">' + esc(p.name) + '</div><div class="muted">' + esc(p.role) + '</div></div>' + (n ? chip(n + ' gaps', 't-amber') : '') + '</a>'; }).join('') + '</section>' +
      '<section class="card pad"><h2 style="font-size:15px;margin-bottom:4px">Context, kept separate</h2><div class="small muted" style="margin-bottom:8px">Confidential never reaches a draft.</div>' +
      c.context.map(function (x) { return '<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:8px"><div style="display:flex;justify-content:space-between;font-weight:600;font-size:13px">' + esc(x.name) + chip(x.scope, 't-' + x.tone) + '</div><div class="small ink2" style="margin-top:4px">' + esc(x.text) + '</div></div>'; }).join('') + '</section></aside>';

    var right = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' + (S.approved ? chip('Banker-approved', 't-green') : chip(c.status || 'Draft · not banker-approved', 't-amber')) +
      '<form class="askbar" data-form="ask">' + ICON.search + '<input name="q" placeholder="Ask about Waypoint…" aria-label="Ask about the client"></form>' +
      (S.approved ? '' : '<button class="btn primary" data-act="approve">Approve profile</button>') + '</div>';
    return shell('overview', head('Overview', esc(c.name) + ' · Embedded travel infrastructure · Founder: ' + esc(c.founder), right) + '<div class="grid-2"><div>' + main + '</div>' + rail + '</div>');
  }

  function copilotCard() {
    var nm = nextMeeting(), og = openGaps();
    var mustHave = og.filter(function (g) { return g.priority === 'Must-have'; });
    var attendeeGaps = og.filter(function (g) { return nm.with.indexOf(g.owner) >= 0; });
    return '<section class="card pad dark"><div style="display:flex;gap:8px;align-items:center;font-weight:600">' + ICON.spark + 'Copilot · next best step</div>' +
      '<div style="font-size:13px;line-height:1.55;margin:10px 0" class="muted"><strong style="color:#fff">' + esc(nm.date) + '</strong> — ' + esc(nm.title) + ' with ' + nm.with.map(function (p) { return esc(P[p].name); }).join(' & ') + '.<br>' + attendeeGaps.length + ' open gaps can be closed in that room; ' + mustHave.length + ' must-haves still block the data pack.</div>' +
      '<a class="btn" href="' + link('prep') + '" style="width:100%;justify-content:center">Open meeting prep</a></section>';
  }

  /* ---------------- PREP & GAPS (proactive source grid) ---------------- */
  function prepChecklist(m) {
    var items = [];
    var attendeeBlocks = {};
    D.blocks.forEach(function (b) { if (b.people.some(function (p) { return m.with.indexOf(p) >= 0; })) attendeeBlocks[b.id] = true; });
    D.research.filter(function (r) { return r.blocks.some(function (b) { return attendeeBlocks[b]; }); }).slice(0, 3).forEach(function (r) {
      items.push({ key: 'read-' + r.id, kind: 'Read', text: r.title + ' (' + r.mins + ' min)', href: link('research', r.id), auto: isRead(r) });
    });
    D.followUps.filter(function (f) { return m.with.indexOf(f.owner) >= 0 && followStatus(f) !== 'done'; }).forEach(function (f) {
      items.push({ key: 'fu-' + f.id, kind: 'Chase', text: f.text + ' — ' + P[f.owner].name });
    });
    openGaps().filter(function (g) { return m.with.indexOf(g.owner) >= 0; }).forEach(function (g) {
      items.push({ key: 'gap-' + g.id, kind: 'Close gap', text: g.title + ' — ask ' + P[g.owner].name });
    });
    D.metrics.filter(function (x) { return x.status === 'Unverified'; }).forEach(function (x) {
      items.push({ key: 'ver-' + x.id, kind: 'Verify', text: x.name + ' (' + x.value + ') — ' + x.note });
    });
    items.push({ key: 'granola-' + m.id, kind: 'After', text: 'Make sure the session is recorded in Granola so Sailboard can read it' });
    return items;
  }
  function viewPrep(sub) {
    var tab = sub || UI.prepTab; UI.prepTab = tab;
    var nm = nextMeeting(), og = openGaps();
    var tabs = '<div class="tabs" role="tablist">' + [['prep', 'Meeting prep'], ['gaps', 'Gaps tracker (' + og.length + ')'], ['followups', 'Follow-ups'], ['materials', 'Materials (' + D.materials.length + ')']].map(function (t) {
      return '<a class="tab' + (t[0] === tab ? ' active' : '') + '" href="' + link('prep', t[0]) + '">' + t[1] + '</a>'; }).join('') + '</div>';
    var body = '';
    if (tab === 'prep') {
      var items = prepChecklist(nm), done = items.filter(function (i) { return S.checks[i.key] || i.auto; }).length;
      var qs = D.questions.filter(function (q) { return nm.with.indexOf(qOwner(q)) >= 0; });
      body = '<div class="grid-2"><div class="stack">' +
        '<section class="card pad"><div class="section-title"><div><div class="small muted">' + esc(nm.date) + '</div><h2>' + esc(nm.title) + '</h2></div><div class="linkrow">' + nm.with.map(personPill).join('') + '</div></div>' +
        '<div class="small ink2" style="margin-bottom:12px"><strong>Goal:</strong> ' + esc(nm.goal) + '</div>' +
        '<div class="section-title" style="margin:0"><h3 style="font-size:14px">Prep checklist</h3><span class="small muted">' + done + ' of ' + items.length + ' done · generated from gaps, follow-ups and unverified numbers</span></div>' +
        '<div class="bar" style="margin:6px 0 8px"><i style="width:' + Math.round(100 * done / items.length) + '%"></i></div>' +
        items.map(function (i) { var on = S.checks[i.key] || i.auto; return '<label class="check' + (on ? ' done' : '') + '"><input type="checkbox" data-act="check" data-key="' + i.key + '"' + (on ? ' checked' : '') + '><span>' + chip(i.kind, 't-grey') + ' <span class="txt">' + (i.href ? '<a href="' + i.href + '">' + esc(i.text) + '</a>' : esc(i.text)) + '</span></span></label>'; }).join('') +
        '</section>' +
        '<section class="card pad"><div class="section-title"><h2>Suggested questions for this room</h2><a class="small" href="' + link('diligence') + '">All questions →</a></div>' +
        qs.map(function (q) { return '<div class="list-row"><span class="avatar sm">' + P[qOwner(q)].initial + '</span><div style="flex:1;font-size:13px"><div class="small muted" style="font-weight:600;text-transform:uppercase;letter-spacing:.05em">' + esc(q.topic) + (q.gap ? ' · closes: ' + esc(G[q.gap].title) : '') + '</div>' + esc(q.text) + '</div></div>'; }).join('') +
        '</section></div>' +
        '<aside class="stack"><section class="card pad"><h2 style="font-size:15px;margin-bottom:8px">Who to speak to</h2><div class="small muted" style="margin-bottom:6px">Open gaps mapped to the person who can close them.</div>' +
        D.people.map(function (p) { var gs = og.filter(function (g) { return g.owner === p.id; }); if (!gs.length) return ''; return '<div class="list-row"><span class="avatar sm">' + p.initial + '</span><div style="flex:1;font-size:13px"><a href="' + link('people', p.id) + '" style="font-weight:600">' + esc(p.name) + '</a> <span class="muted">· ' + esc(p.role) + '</span><ul style="margin:4px 0 0;padding-left:16px">' + gs.map(function (g) { return '<li>' + esc(g.title) + '</li>'; }).join('') + '</ul></div></div>'; }).join('') +
        '</section><section class="card pad"><h2 style="font-size:15px;margin-bottom:6px">Later this week</h2>' +
        D.meetings.filter(function (m) { return m.when === 'upcoming'; }).map(function (m) { return '<div class="list-row"><div style="font-size:13px"><div style="font-weight:600">' + esc(m.title) + '</div><div class="muted">' + esc(m.date) + ' · ' + m.with.map(function (p) { return esc(P[p].name); }).join(', ') + '</div><div class="ink2" style="margin-top:4px">' + esc(m.goal) + '</div></div></div>'; }).join('') +
        '</section></aside></div>';
    } else if (tab === 'gaps') {
      var counts = { open: 0, requested: 0, received: 0 };
      D.gaps.forEach(function (g) { counts[gapStatus(g.id)]++; });
      var shown = D.gaps.filter(function (g) { return UI.gapFilter === 'all' || gapStatus(g.id) === UI.gapFilter; });
      body = '<section class="card"><div class="pad" style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;border-bottom:1px solid var(--line)"><div><h2 style="font-size:17px">Information gaps</h2><div class="small muted">' + counts.received + ' of ' + D.gaps.length + ' received · change status as answers come in</div></div>' +
        '<div style="display:flex;gap:6px">' + ['all', 'open', 'requested', 'received'].map(function (f) { return '<button class="btn sm' + (UI.gapFilter === f ? ' primary' : '') + '" data-act="gap-filter" data-v="' + f + '">' + f[0].toUpperCase() + f.slice(1) + (f === 'all' ? '' : ' (' + counts[f] + ')') + '</button>'; }).join('') + '</div></div>' +
        '<div style="overflow-x:auto"><table class="table"><thead><tr><th>Gap</th><th>Block</th><th>Who closes it</th><th>Expected from</th><th>Priority</th><th>Status</th></tr></thead><tbody>' +
        shown.map(function (g) { var st = gapStatus(g.id); return '<tr><td style="font-weight:600">' + esc(g.title) + '</td><td><a href="' + link('overview') + '" data-act="open-block" data-id="' + g.block + '">' + B[g.block].n + ' · ' + esc(B[g.block].title) + '</a></td><td>' + personPill(g.owner) + '</td><td class="ink2">' + esc(g.expected) + '</td><td>' + chip(g.priority) + '</td><td><select class="status" data-kind="gap" data-id="' + g.id + '">' + ['open', 'requested', 'received'].map(function (s) { return '<option' + (s === st ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td></tr>'; }).join('') +
        (shown.length ? '' : '<tr><td colspan="6" class="empty">Nothing here.</td></tr>') + '</tbody></table></div></section>';
    } else if (tab === 'followups') {
      body = '<div class="stack">' + D.meetings.map(function (m) {
        var fs = D.followUps.filter(function (f) { return f.from === m.id; });
        return '<section class="card pad"><div class="section-title"><div><div class="small muted">' + esc(m.date) + ' · ' + (m.when === 'past' ? 'Held' : 'Upcoming') + '</div><h2 style="font-size:15px">' + esc(m.title) + '</h2></div><div class="linkrow">' + m.with.map(personPill).join('') + (m.source ? docPill(m.source) : '') + '</div></div>' +
          (fs.length ? fs.map(function (f) { var st = followStatus(f); return '<div class="mini"><span>' + esc(f.text) + ' <span class="muted">· ' + esc(P[f.owner].name) + ' · due ' + esc(f.due) + '</span></span><select class="status" data-kind="follow" data-id="' + f.id + '">' + ['open', 'requested', 'done'].map(function (s) { return '<option' + (s === st ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>'; }).join('') : '<div class="small muted">No follow-ups logged yet.</div>') + '</section>';
      }).join('') + '</div>';
    } else {
      body = '<section class="card"><div class="pad" style="border-bottom:1px solid var(--line)"><h2 style="font-size:17px">Materials</h2><div class="small muted">Each source is read, classified and its numbers extracted with page and date.</div></div><div style="overflow-x:auto"><table class="table"><thead><tr><th>Source</th><th>Detected as</th><th>Feeds</th><th>Status</th></tr></thead><tbody>' +
        D.materials.map(function (f) { return '<tr><td><div style="font-weight:600">' + esc(f.name) + '</div><div class="small muted">' + esc(f.meta) + '</div></td><td class="ink2">' + esc(f.kind) + '</td><td class="ink2">' + esc(f.feeds) + '</td><td>' + chip(f.status, 't-' + f.tone) + '</td></tr>'; }).join('') +
        '</tbody></table></div></section>';
    }
    return shell('prep', head('Prep & gaps', 'Sailboard turns the sources into a plan: what to read, whom to ask, what is still missing and what was promised.') + tabs + body);
  }

  /* ---------------- VALUE CHAINS (multi-segment, connected) ---------------- */
  function chainRow(vc, compact, align) {
    var steps = vc.steps.map(function (s, i) {
      var hl = UI.vcHl && s.shared === UI.vcHl;
      return (i ? '<span class="vc-arrow">›</span>' : '') + '<div class="vc-step' + (s.self ? ' self' : '') + (hl ? ' hl' : '') + '">' + (s.shared && !s.self ? '<span class="vc-shared">' + (s.shared === 'supplier' ? 'Shared supplier' : s.shared === 'partner' ? 'Shared demand' : 'Reused') + '</span>' : '') + '<span class="n">' + esc(s.name) + '</span>' + (compact ? '' : '<span class="d">' + esc(s.detail) + '</span>') + '</div>';
    }).join('');
    if (align) { var pad = ''; for (var k = vc.steps.length; k < align; k++) pad += '<div class="vc-step" style="visibility:hidden" aria-hidden="true"></div><span class="vc-arrow"></span>'; steps = pad + steps; }
    return '<div class="vc-row"><div class="vc-label"><a href="#" data-act="vc" data-v="' + vc.id + '" style="font-weight:600;font-size:15px;color:var(--ink)">' + esc(vc.name) + '</a><span class="small muted">' + esc(vc.share) + '</span><span class="small ink2">Take: ' + esc(vc.take) + '</span></div><div class="vc-steps">' + steps + '</div></div>';
  }
  function viewValueChain() {
    var tabs = '<div class="tabs">' + [['all', 'All segments · connected']].concat(D.valueChains.map(function (v) { return [v.id, v.name]; })).map(function (t) { return '<button class="tab' + (UI.vc === t[0] ? ' active' : '') + '" data-act="vc" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
    var body;
    if (UI.vc === 'all') {
      body = '<section class="card pad" style="margin-bottom:16px"><div class="section-title"><h2>How the segments connect</h2><span class="small muted">Click a link to highlight it across chains</span></div><div class="links">' +
        D.chainLinks.map(function (l) { return '<button class="linkcard' + (UI.vcHl === l.id ? ' on' : '') + '" data-act="vc-hl" data-v="' + l.id + '"><div style="font-weight:600;margin-bottom:4px">' + esc(l.label) + '</div><div class="small ink2">' + esc(l.text) + '</div></button>'; }).join('') + '</div></section>' +
        '<section class="card pad"><div class="section-title"><h2>One rail, four chains</h2><span class="small muted">Waypoint (navy) is the common layer · open a segment for detail</span></div>' + D.valueChains.map(function (v) { return chainRow(v, false, 6); }).join('') + '</section>';
    } else {
      var v = D.valueChains.filter(function (x) { return x.id === UI.vc; })[0];
      body = '<section class="card pad"><div class="section-title"><h2>' + esc(v.name) + ' value chain</h2><div class="linkrow">' + chip(v.share, 't-blue') + chip('Take: ' + v.take, 't-grey') + '</div></div>' +
        '<div class="small muted" style="margin-bottom:6px">' + esc(v.note) + '</div>' + chainRow(v, false) +
        '<div class="swot" style="margin-top:12px"><div><strong>Advantage.</strong> ' + esc(v.adv) + '</div><div><strong>Weakness.</strong> ' + esc(v.weak) + '</div><div><strong>Threat.</strong> ' + esc(v.threat) + '</div></div></section>' +
        '<section class="card pad" style="margin-top:16px"><h2 style="font-size:15px;margin-bottom:8px">Connections to other segments</h2>' +
        D.chainLinks.filter(function (l) { return v.steps.some(function (s) { return s.shared === l.id; }); }).map(function (l) { return '<div class="list-row"><span class="chip t-amber">' + esc(l.label) + '</span><span class="small ink2">' + esc(l.text) + '</span></div>'; }).join('') + '</section>';
    }
    return shell('value-chain', head('Value chains', 'Waypoint runs across verticals with different supply chains. Each segment gets its own map; shared suppliers and partners show where they connect.') + tabs + body);
  }

  /* ---------------- METRICS (benchmarks, filters, explainers) ---------------- */
  var INDUSTRY_OF = { 'OTA': 'Travel tech', 'Bed bank / consolidator': 'Travel tech', 'Travel API': 'Travel tech', 'B2B2C rail': 'Travel tech', 'Embedded fintech': 'Embedded fintech' };
  function benchVisible(b) {
    var f = UI.mf;
    return (!f.model.length || f.model.indexOf(b.model) >= 0) && (!f.geography.length || f.geography.indexOf(b.geo) >= 0) && (!f.industry.length || f.industry.indexOf(INDUSTRY_OF[b.model]) >= 0);
  }
  function metricVisible(m) {
    var f = UI.mf, q = UI.mq.toLowerCase();
    if (f.category.length && f.category.indexOf(m.category) < 0) return false;
    if (f.status.length && f.status.indexOf(m.status) < 0) return false;
    if (f.relevance.length && f.relevance.indexOf(m.relevance) < 0) return false;
    if ((f.model.length || f.geography.length || f.industry.length) && !m.benchmarks.some(benchVisible)) return false;
    if (q && (m.name + ' ' + m.measures + ' ' + m.why).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }
  function metricCard(m) {
    var open = !!S.mopen[m.id];
    var bs = m.benchmarks.filter(benchVisible);
    var hasSelf = m.num != null && m.status !== 'Missing';
    var max = Math.max.apply(null, bs.map(function (b) { return b.value; }).concat(hasSelf ? [m.num] : [1])) * 1.1;
    var bench = (hasSelf || bs.length) ? '<div class="bench">' +
      (hasSelf ? '<div class="bench-row self"><span style="font-weight:600">Waypoint</span><span class="bench-track"><i style="width:' + (100 * m.num / max) + '%"></i></span><span style="font-weight:600;text-align:right">' + esc(m.value) + '</span></div>' : '') +
      bs.map(function (b) { return '<div class="bench-row' + (b.indicative ? ' ind' : '') + '"><span>' + esc(b.peer) + ' <span class="small muted">· ' + esc(b.model) + ' · ' + esc(b.geo) + '</span>' + (b.indicative ? ' <span class="chip t-yellow" style="padding:1px 6px;font-size:10px">Indicative · verify</span>' : '') + '</span><span class="bench-track"><i style="width:' + (100 * b.value / max) + '%"></i></span><span style="text-align:right">' + esc(b.label) + '</span></div>'; }).join('') +
      '</div><div class="small muted" style="margin-top:6px">Benchmark sources: ' + (bs.map(function (b) { return esc(b.source); }).join('; ') || '—') + '</div>' : '<div class="small muted">No peer benchmark sourced yet for this metric.</div>';
    return '<article class="card metric' + (open ? ' open' : '') + '"><button class="metric-head" data-act="toggle-metric" data-id="' + m.id + '" aria-expanded="' + open + '">' +
      '<span><div style="font-weight:600">' + esc(m.name) + '</div><div class="small muted">' + esc(m.measures) + '</div>' + (m.note ? '<div class="small" style="color:var(--amber);margin-top:2px">' + esc(m.note) + '</div>' : '') + '</span>' +
      '<span class="val">' + esc(m.value) + '</span><span class="hide-sm">' + chip(m.status) + '</span><span class="hide-sm">' + chip(m.relevance) + '</span>' + ICON.chev + '</button>' +
      '<div class="metric-body"><div class="explain"><div><h5>What it measures</h5>' + esc(m.measures) + '</div><div><h5>Why it matters</h5>' + esc(m.why) + '</div><div><h5>How it\'s calculated</h5>' + esc(m.method) + '</div></div>' +
      '<div class="small muted" style="margin-bottom:8px">Value source: <strong class="ink2">' + esc(m.source) + '</strong> · period: ' + esc(m.period) + (m.gap ? ' · <a href="' + link('prep', 'gaps') + '">Gap: ' + esc(G[m.gap].title) + ' (' + gapStatus(m.gap) + ', ' + esc(P[G[m.gap].owner].name) + ')</a>' : '') + '</div>' +
      '<h5 style="margin:12px 0 8px;font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)">Peer comparison</h5>' + bench + '</div></article>';
  }
  function viewMetrics() {
    var F = D.metricFilters;
    function group(name, key, opts) { return '<div class="fgroup"><h4>' + name + '</h4>' + opts.map(function (o) { return '<label><input type="checkbox" data-filter="' + key + '" value="' + esc(o) + '"' + (UI.mf[key].indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') + '</div>'; }
    var filters = '<aside class="card filters"><div class="msearch">' + ICON.search + '<input data-act="msearch" value="' + esc(UI.mq) + '" placeholder="Search metrics" aria-label="Search metrics"></div>' +
      group('Category', 'category', F.category) + group('Status', 'status', F.status) + group('Relevance', 'relevance', F.relevance) +
      '<div style="border-top:1px solid var(--line);padding-top:10px" class="small muted">Benchmark peers</div>' +
      group('Industry', 'industry', F.industry) + group('Business model', 'model', F.model) + group('Geography', 'geography', F.geography) +
      '<button class="btn sm" data-act="mclear">Clear filters</button></aside>';
    var list = D.metrics.filter(metricVisible);
    var keys = UI.mgroup === 'category' ? F.category : F.relevance;
    var groups = keys.map(function (k) { var ms = list.filter(function (m) { return m[UI.mgroup] === k; }); if (!ms.length) return ''; return '<div class="mgroup"><h3>' + esc(k) + ' <span class="muted" style="font-weight:500">· ' + ms.length + '</span></h3>' + ms.map(metricCard).join('') + '</div>'; }).join('');
    var right = '<div style="display:flex;gap:6px;align-items:center"><span class="small muted">Group by</span>' + [['category', 'Category'], ['relevance', 'Relevance']].map(function (g) { return '<button class="btn sm' + (UI.mgroup === g[0] ? ' primary' : '') + '" data-act="mgroup" data-v="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div>';
    return shell('metrics', head('Metrics & benchmarks', 'Every metric explains what it measures, why investors care and how it is calculated, with peer benchmarks you can filter by industry, model and geography.', right) +
      '<div class="metrics">' + filters + '<div>' + (groups || '<div class="card empty">No metrics match these filters.</div>') + '<div class="small muted">Striped bars are indicative placeholders awaiting a licensed benchmark feed — verify before using in a deck.</div></div></div>');
  }

  /* ---------------- RESEARCH & READING ---------------- */
  function readScore(r) {
    var s = 0; r.blocks.forEach(function (b) { s += B[b].gaps.filter(function (g) { return gapStatus(g) !== 'received'; }).length; });
    var nm = nextMeeting(); if (r.blocks.some(function (b) { return B[b].people.some(function (p) { return nm.with.indexOf(p) >= 0; }); })) s += 3;
    return s;
  }
  function viewResearch(focus) {
    var unread = D.research.filter(function (r) { return !isRead(r); });
    var ordered = D.research.slice().sort(function (a, b) { return (isRead(a) - isRead(b)) || (readScore(b) - readScore(a)); });
    var reading = ordered.map(function (r, i) {
      return '<div class="read-item' + (isRead(r) ? ' isread' : '') + '" id="res-' + r.id + '"' + (focus === r.id ? ' style="background:var(--navy-soft);border-radius:10px;padding-left:8px"' : '') + '><span class="rank">' + (i + 1) + '</span><div><div class="title" style="font-weight:600">' + esc(r.title) + '</div><div class="small muted">' + esc(r.author) + ' · ' + esc(r.type) + ' · ' + r.mins + ' min</div><div class="small ink2" style="margin-top:4px"><strong>Why read it:</strong> ' + esc(r.why) + '</div><div class="linkrow">' + r.blocks.map(function (b) { return '<a class="pill doc" href="' + link('overview') + '" data-act="open-block" data-id="' + b + '">Supports: ' + esc(B[b].title) + '</a>'; }).join('') + '</div></div>' +
        '<button class="btn sm" data-act="read" data-id="' + r.id + '">' + (isRead(r) ? 'Mark unread' : 'Mark read') + '</button></div>';
    }).join('');
    var map = D.blocks.map(function (b) { return '<div class="list-row"><span class="acc-n">' + b.n + '</span><div style="flex:1;font-size:13px"><div style="font-weight:600">' + esc(b.title) + '</div><div class="ink2">' + esc(b.summary) + '</div><div class="linkrow">' + b.sources.map(function (s) { return '<a class="pill doc" href="' + link('research', s) + '">' + (isRead(R[s]) ? '✓ ' : '') + esc(R[s].title) + '</a>'; }).join('') + '</div></div></div>'; }).join('');
    var mins = unread.reduce(function (a, r) { return a + r.mins; }, 0);
    return shell('research', head('Research & reading', 'Sources ranked by what you should read next — weighted toward blocks with open gaps and people you are about to meet.') +
      '<div class="grid-2"><section class="card pad"><div class="section-title"><h2>Read next</h2><span class="small muted">' + unread.length + ' unread · ~' + mins + ' min</span></div>' + reading + '</section>' +
      '<aside class="stack"><section class="card pad"><h2 style="font-size:15px;margin-bottom:4px">Insight → evidence</h2><div class="small muted">Each insight and the sources that support it.</div>' + map + '</section></aside></div>');
  }

  /* ---------------- PEOPLE ---------------- */
  function viewPeople(focus) {
    var cards = D.people.map(function (p) {
      var gs = D.gaps.filter(function (g) { return g.owner === p.id; });
      var qs = D.questions.filter(function (q) { return qOwner(q) === p.id; });
      var fs = D.followUps.filter(function (f) { return f.owner === p.id; });
      var last = p.lastMet && M[p.lastMet], next = p.next && M[p.next];
      return '<article class="card pad" id="person-' + p.id + '"' + (focus === p.id ? ' style="border-color:var(--navy);box-shadow:0 0 0 3px var(--navy-soft)"' : '') + '><div class="person-head"><span class="avatar lg">' + p.initial + '</span><div style="flex:1"><div style="font-weight:600;font-size:15px">' + esc(p.name) + '</div><div class="small muted">' + esc(p.role) + ' · ' + esc(p.org) + '</div></div>' +
        (next ? chip('Next: ' + next.date.split('·')[0], 't-blue') : '') + '</div>' +
        '<div class="subhead">Responsible for</div><div class="linkrow">' + p.responsibilities.map(function (r) { return chip(r, 't-grey'); }).join('') + '</div>' +
        '<div class="subhead">Gaps they can close (' + gs.filter(function (g) { return gapStatus(g.id) !== 'received'; }).length + ' open)</div>' + (gs.length ? gs.map(function (g) { return '<div class="mini"><span>' + esc(g.title) + '</span>' + chip(gapStatus(g.id)) + '</div>'; }).join('') : '<div class="small muted">None</div>') +
        '<div class="subhead">Questions tagged to ' + esc(p.name) + ' (' + qs.length + ')</div>' + (qs.length ? qs.map(function (q) { return '<div class="mini"><span><strong>' + esc(q.topic) + '.</strong> ' + esc(q.text) + '</span></div>'; }).join('') : '<div class="small muted">None yet — tag one from Diligence & questions.</div>') +
        '<div class="subhead">Meeting follow-ups</div>' + (fs.length ? fs.map(function (f) { return '<div class="mini"><span>' + esc(f.text) + ' <span class="muted">· due ' + esc(f.due) + '</span></span>' + chip(followStatus(f)) + '</div>'; }).join('') : '<div class="small muted">None</div>') +
        '<div class="small muted" style="margin-top:12px">' + (last ? 'Last met: ' + esc(last.title) + ' (' + esc(last.date) + ')' : 'Not met yet') + (next ? ' · Next: ' + esc(next.title) : '') + '</div>' +
        '</article>';
    }).join('');
    return shell('people', head('People', 'Each point of contact with what they own, the gaps only they can close, questions tagged to them and what they promised in meetings.') + '<div class="people-grid">' + cards + '</div>');
  }

  /* ---------------- DILIGENCE & QUESTIONS ---------------- */
  function viewDiligence() {
    var shownQ = D.questions.filter(function (q) { return UI.qOwner === 'all' || qOwner(q) === UI.qOwner; });
    var sel = D.questions.filter(function (q) { return !S.qoff[q.id]; }).length;
    var tone = { green: 't-green', grey: 't-grey', purple: 't-purple' };
    return shell('diligence', head('Diligence & questions', 'Reconcile conflicting numbers, review flags raised by the agent and approve the questions that go to the founders.') +
      '<div class="grid-2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
      '<section class="card pad"><div class="section-title"><h2>Reconciliation · take rate</h2>' + chip('3 sources disagree', 't-amber') + '</div><div class="small ink2" style="margin-bottom:10px">The same metric, as each source states it. The data pack uses one; others stay linked as context.</div>' +
      D.recon.map(function (x) { return '<div style="display:grid;grid-template-columns:90px 1fr auto;gap:12px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:8px"><div style="font-family:var(--display);font-size:20px;font-weight:600">' + esc(x.value) + '</div><div class="small"><div style="font-weight:600">' + esc(x.source) + '</div><div class="muted">' + esc(x.basis) + '</div></div>' + chip(x.tag, tone[x.tone]) + '</div>'; }).join('') +
      '<div style="background:#FFF8F2;border:1px solid #E3C9B4;border-radius:10px;padding:12px;font-size:13px;margin-top:12px"><div style="font-weight:600;color:var(--amber)">So what · Confidential, banker only</div><div style="margin-top:4px">At a 0.5–1.5% rail take, $80M GMV is ~$0.4–1.2M net revenue, which doesn\'t carry a ₹50–80 Cr raise on its own. Settle privately with Meera which path the $80M GMV doc argues.</div></div></section>' +
      '<section class="card pad"><div class="section-title"><h2>Diligence flags</h2><span class="small muted">Raised by the agent · checked by the checker model</span></div>' +
      D.flags.map(function (g) { return '<div class="list-row">' + chip(g.kind) + '<div style="font-size:13px"><div style="font-weight:600">' + esc(g.title) + '</div><div class="ink2">' + esc(g.detail) + '</div></div></div>'; }).join('') + '</section></div>' +
      '<section class="card pad" style="margin-top:20px"><div class="section-title"><div><h2>Questions</h2><div class="small muted">Generated from gaps and flags. Tag each to the person who should answer it. Nothing is sent until you approve.</div></div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><select class="status" data-act="qowner-filter" aria-label="Filter by person"><option value="all">Everyone</option>' + D.people.map(function (p) { return '<option value="' + p.id + '"' + (UI.qOwner === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<span class="small muted">' + sel + ' of ' + D.questions.length + ' selected</span>' + (S.sent ? chip('Sent · gaps marked requested', 't-green') : '<button class="btn primary" data-act="send-q">Approve & send</button>') + '</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">' +
      shownQ.map(function (q) { var on = !S.qoff[q.id]; return '<div style="display:flex;gap:10px;align-items:flex-start;border:1px solid ' + (on ? '#B9C7DB' : 'var(--line)') + ';background:' + (on ? '#F7F9FC' : '#fff') + ';border-radius:10px;padding:12px"><input type="checkbox" data-act="q-toggle" data-id="' + q.id + '"' + (on ? ' checked' : '') + ' aria-label="Select question" style="width:17px;height:17px;margin-top:2px;accent-color:var(--navy)"><div style="flex:1;font-size:13px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:4px"><span class="small muted" style="font-weight:600;text-transform:uppercase;letter-spacing:.05em">' + esc(q.topic) + '</span>' +
        '<label class="small muted">@ <select class="status" data-kind="qowner" data-id="' + q.id + '">' + D.people.map(function (p) { return '<option value="' + p.id + '"' + (qOwner(q) === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label></div>' + esc(q.text) + (q.gap ? '<div class="small" style="color:var(--amber);margin-top:4px">Closes: ' + esc(G[q.gap].title) + '</div>' : '') + '</div></div>'; }).join('') +
      '</div></section>');
  }

  /* ---------------- NEW MANDATE ---------------- */
  function classify(name) {
    var n = name.toLowerCase();
    if (/\.(xlsx|xls|csv)$/.test(n)) return ['Financial workbook', 'Databook, Unit economics'];
    if (/\.(pptx|key)$/.test(n) || /deck/.test(n)) return ['Pitch deck', 'Storyline, One-liner'];
    if (/call|notes|granola|transcript/.test(n)) return ['Call notes', 'Deal context, People'];
    if (/cap.?table/.test(n)) return ['Cap table', 'Deal context'];
    if (/\.pdf$/.test(n)) return ['Document', 'Market, Research'];
    return ['Document', 'Research'];
  }
  function viewNew() {
    var files = UI.files;
    return topbar() + '<main class="main" style="margin:0 auto">' +
      '<div class="page-head"><div><div class="crumbs"><a href="#/">Mandates</a> / New</div><h1>Start a mandate</h1><p>Drop in everything you have. Sailboard reads it, reconciles the numbers, finds the gaps and builds the client profile for you to review.</p></div></div>' +
      '<div class="grid-2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="stack">' +
      '<label class="drop" id="drop" for="fileinput">' + ICON.upload + '<div style="font-weight:600;font-size:15px">Drop files or click to browse</div><div class="small muted">Decks, financial workbooks, data room, MIS, cap table, essays, call notes. Files stay in your browser in this demo.</div><input id="fileinput" type="file" multiple class="sr"></label>' +
      '<section class="card pad"><label for="brief" style="font-weight:600">Banker brief</label><div class="small muted" style="margin-bottom:6px">The agent reads this before every draft.</div><textarea id="brief" rows="4" style="width:100%;border:1px solid var(--line);border-radius:8px;padding:10px;font:inherit">' + esc(D.client.brief) + '</textarea></section>' +
      '<section class="card pad"><div style="font-weight:600;margin-bottom:6px">Connected sources</div>' +
      [['Google Drive · data room', 'Linked', 't-green'], ['Granola · tagged calls', '2 calls', 't-green'], ['Gmail · client threads', 'Read-only', 't-grey'], ['Public web · market, peers, news', 'On', 't-green']].map(function (s) { return '<div class="mini"><span>' + s[0] + '</span>' + chip(s[1], s[2]) + '</div>'; }).join('') + '</section></div>' +
      '<section class="card"><div class="pad" style="border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center"><div style="font-weight:600">Materials · ' + (files.length + D.materials.length) + '</div><span class="small muted">Classified on arrival</span></div><div style="overflow-x:auto"><table class="table"><thead><tr><th>Source</th><th>Detected as</th><th>Feeds</th><th>Status</th></tr></thead><tbody>' +
      files.map(function (f) { var c = classify(f.name); return '<tr><td><div style="font-weight:600">' + esc(f.name) + '</div><div class="small muted">' + Math.max(1, Math.round(f.size / 1024)) + ' KB · just added</div></td><td class="ink2">' + c[0] + '</td><td class="ink2">' + c[1] + '</td><td>' + chip('Queued', 't-blue') + '</td></tr>'; }).join('') +
      D.materials.map(function (f) { return '<tr><td><div style="font-weight:600">' + esc(f.name) + '</div><div class="small muted">' + esc(f.meta) + '</div></td><td class="ink2">' + esc(f.kind) + '</td><td class="ink2">' + esc(f.feeds) + '</td><td>' + chip(f.status, 't-' + f.tone) + '</td></tr>'; }).join('') +
      '</tbody></table></div><div class="pad" style="display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--line)"><a class="btn" href="' + link('prep', 'gaps') + '">See what\'s missing</a><a class="btn primary" href="' + link('overview') + '">Open client profile ' + ICON.arrow + '</a></div></section></div></main>';
  }

  /* ---------------- COPILOT ANSWERS ---------------- */
  function searchAll(q) {
    var terms = q.toLowerCase().replace(/[^a-z0-9%₹$ ]/g, ' ').split(/\s+/).filter(function (t) { return t.length > 2 && ['what', 'the', 'who', 'should', 'about', 'why', 'how', 'yet', 'and', 'for', 'does', 'know', 'don', 'waypoint', 'ask', 'tell'].indexOf(t) < 0; });
    var pool = [];
    D.blocks.forEach(function (b) { pool.push({ type: 'Insight', title: b.title, text: b.summary + ' ' + b.truth.join(' ') + ' ' + b.ask, href: link('overview'), act: b.id }); });
    D.metrics.forEach(function (m) { pool.push({ type: 'Metric', title: m.name + ' · ' + m.value, text: m.measures + ' ' + m.why + ' ' + m.note, href: link('metrics') }); });
    D.gaps.forEach(function (g) { pool.push({ type: 'Gap', title: g.title, text: g.expected + ' ' + P[g.owner].name, href: link('prep', 'gaps') }); });
    D.questions.forEach(function (x) { pool.push({ type: 'Question · ' + P[qOwner(x)].name, title: x.topic, text: x.text, href: link('diligence') }); });
    D.research.forEach(function (r) { pool.push({ type: 'Source', title: r.title, text: r.why + ' ' + r.type, href: link('research', r.id) }); });
    D.flags.forEach(function (f) { pool.push({ type: 'Flag · ' + f.kind, title: f.title, text: f.detail, href: link('diligence') }); });
    D.people.forEach(function (p) { pool.push({ type: 'Person', title: p.name + ' · ' + p.role, text: p.responsibilities.join(' ') + ' ' + p.topics.join(' '), href: link('people', p.id) }); });
    D.valueChains.forEach(function (v) { pool.push({ type: 'Value chain', title: v.name, text: v.note + ' ' + v.adv + ' ' + v.weak + ' ' + v.threat + ' ' + v.steps.map(function (s) { return s.name + ' ' + s.detail; }).join(' '), href: link('value-chain') }); });
    return pool.map(function (x) { var hay = (x.title + ' ' + x.text).toLowerCase(), s = 0; terms.forEach(function (t) { if (hay.indexOf(t) >= 0) s += x.title.toLowerCase().indexOf(t) >= 0 ? 3 : 1; }); x.score = s; return x; })
      .filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
  }
  function compose(q) {
    var l = q.toLowerCase(), nm = nextMeeting(), og = openGaps();
    if (/prep|meeting|tomorrow|session/.test(l)) return { h: 'Prep for ' + nm.title, body: '<p>' + esc(nm.date) + ' with ' + nm.with.map(function (p) { return esc(P[p].name); }).join(' & ') + '. Goal: ' + esc(nm.goal) + '</p><ul>' + prepChecklist(nm).slice(0, 6).map(function (i) { return '<li><strong>' + i.kind + ':</strong> ' + esc(i.text) + '</li>'; }).join('') + '</ul>', cta: [link('prep'), 'Open full prep'] };
    if (/take.?rate|margin|1\.05|bridge/.test(l)) return { h: 'Why the take rate is disputed', body: '<p>Three sources state it differently:</p><ul>' + D.recon.map(function (r) { return '<li><strong>' + esc(r.value) + '</strong> — ' + esc(r.source) + ': ' + esc(r.basis) + ' (' + esc(r.tag) + ')</li>'; }).join('') + '</ul><p>Use 1.05% in the data pack. The bridge to 4–5% needs take rate by vertical, which is still <strong>' + gapStatus('g2') + '</strong> from Meera.</p>', cta: [link('diligence'), 'Open reconciliation'] };
    if (/who|talk|speak|poc|contact/.test(l)) {
      var hits = D.gaps.filter(function (g) { return l.split(/\s+/).some(function (w) { return w.length > 4 && g.title.toLowerCase().indexOf(w) >= 0; }); });
      var list = (hits.length ? hits : og).slice(0, 5);
      return { h: 'Who to speak to', body: '<ul>' + list.map(function (g) { return '<li><strong>' + esc(P[g.owner].name) + '</strong> (' + esc(P[g.owner].role) + ') — ' + esc(g.title) + '</li>'; }).join('') + '</ul>', cta: [link('people'), 'Open people'] };
    }
    if (/don.?t know|gap|missing|unknown|blind/.test(l)) return { h: og.length + ' things we don\'t know yet', body: '<ul>' + og.map(function (g) { return '<li>' + chip(g.priority) + ' ' + esc(g.title) + ' — ' + esc(P[g.owner].name) + ' (' + gapStatus(g.id) + ')</li>'; }).join('') + '</ul>', cta: [link('prep', 'gaps'), 'Open gaps tracker'] };
    if (/value chain|segment|supply|vertical/.test(l)) return { h: 'Value chains', body: '<p>Waypoint runs four chains — ' + D.valueChains.map(function (v) { return esc(v.name); }).join(', ') + ' — joined by a shared partner layer and shared suppliers (TripBank appears in both flights and hotels).</p>', cta: [link('value-chain'), 'Open value chains'] };
    if (/read|source|research/.test(l)) { var r = D.research.filter(function (x) { return !isRead(x); }); return { h: 'What to read next', body: '<ul>' + (r.length ? r : D.research.slice(0, 3)).map(function (x) { return '<li><strong>' + esc(x.title) + '</strong> (' + x.mins + ' min) — ' + esc(x.why) + '</li>'; }).join('') + '</ul>', cta: [link('research'), 'Open reading list'] }; }
    return null;
  }
  function viewAsk(q) {
    var a = compose(q), hits = searchAll(q);
    return topbar() + '<main class="main" style="margin:0 auto;max-width:820px">' +
      '<form class="prompt" data-form="ask" style="margin-bottom:20px"><textarea name="q" rows="1" aria-label="Ask Sailboard">' + esc(q) + '</textarea><div class="row"><span class="small muted">Answers are composed from the Waypoint workspace (demo · no data leaves the browser)</span><button class="send" type="submit" aria-label="Ask">' + ICON.send + '</button></div></form>' +
      (a ? '<section class="card answer" style="margin-bottom:16px"><h2>' + esc(a.h) + '</h2><div style="font-size:14px;line-height:1.6">' + a.body + '</div><a class="btn primary" href="' + a.cta[0] + '" style="margin-top:8px">' + esc(a.cta[1]) + ' ' + ICON.arrow + '</a></section>' : '') +
      '<section class="card answer"><h2 style="font-size:15px">' + (a ? 'Related in this mandate' : 'Found in this mandate') + '</h2>' +
      (hits.length ? hits.map(function (h) { return '<a class="hit" href="' + h.href + '"' + (h.act ? ' data-act="open-block" data-id="' + h.act + '"' : '') + '>' + chip(h.type, 't-grey') + '<div style="font-size:13px"><div style="font-weight:600">' + esc(h.title) + '</div><div class="muted">' + esc(h.text.slice(0, 160)) + (h.text.length > 160 ? '…' : '') + '</div></div></a>'; }).join('') : '<div class="empty">Nothing matched. Try "take rate", "partners", "TripBank" or "prep".</div>') +
      '</section></main>';
  }

  /* ---------------- router ---------------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var qs = '';
    var qi = h.indexOf('?'); if (qi >= 0) { qs = h.slice(qi + 1); h = h.slice(0, qi); }
    var parts = h.split('/').filter(Boolean);
    var html;
    if (!parts.length) html = viewHome();
    else if (parts[0] === 'new') html = viewNew();
    else if (parts[0] === 'ask') html = viewAsk(decodeURIComponent((qs.match(/q=([^&]*)/) || [])[1] || '').replace(/\+/g, ' '));
    else if (parts[0] === 'c') {
      var sec = parts[2] || 'overview', sub = parts[3];
      html = sec === 'prep' ? viewPrep(sub) : sec === 'value-chain' ? viewValueChain() : sec === 'metrics' ? viewMetrics() : sec === 'research' ? viewResearch(sub) : sec === 'people' ? viewPeople(sub) : sec === 'diligence' ? viewDiligence() : viewOverview();
    } else html = viewHome();
    app.innerHTML = html;
    document.title = 'Sailboard Banker OS' + (parts[0] === 'c' ? ' · ' + D.client.name : '');
    bindDrop();
    var focus = parts[3] && document.getElementById((parts[2] === 'people' ? 'person-' : 'res-') + parts[3]);
    if (focus) focus.scrollIntoView({ block: 'center' }); else if (!rerendering) window.scrollTo(0, 0);
  }
  var rerendering = false;
  function rerender() { var y = window.scrollY; rerendering = true; route(); rerendering = false; window.scrollTo(0, y); }

  function bindDrop() {
    var drop = document.getElementById('drop'), input = document.getElementById('fileinput');
    if (!drop) return;
    function add(list) { for (var i = 0; i < list.length; i++) UI.files.push({ name: list[i].name, size: list[i].size }); rerender(); toast(list.length + ' file' + (list.length === 1 ? '' : 's') + ' added and classified'); }
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('over'); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); add(e.dataTransfer.files); });
    input.addEventListener('change', function () { add(input.files); });
  }

  /* ---------------- events ---------------- */
  document.addEventListener('submit', function (e) {
    var f = e.target; if (f.getAttribute('data-form') !== 'ask') return;
    e.preventDefault(); var q = (f.q.value || '').trim(); if (!q) return;
    location.hash = '#/ask?q=' + encodeURIComponent(q);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'TEXTAREA' && e.target.form && e.target.form.getAttribute('data-form') === 'ask') { e.preventDefault(); e.target.form.requestSubmit(); }
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
    if (act === 'suggest') { location.hash = '#/ask?q=' + encodeURIComponent(el.getAttribute('data-q')); }
    else if (act === 'toggle-block') { S.open[id] = !S.open[id]; save(); rerender(); }
    else if (act === 'blocks-all') { D.blocks.forEach(function (b) { S.open[b.id] = v === '1'; }); save(); rerender(); }
    else if (act === 'open-block') { S.open[id] = true; save(); if (/\/overview$/.test(location.hash)) { e.preventDefault(); rerender(); } setTimeout(function () { var n = document.getElementById('blk-' + id); if (n) n.scrollIntoView({ block: 'start' }); }, 80); }
    else if (act === 'scroll-blocks') { e.preventDefault(); var b = document.getElementById('blocks'); if (b) b.scrollIntoView({ block: 'start' }); }
    else if (act === 'toggle-metric') { S.mopen[id] = !S.mopen[id]; save(); rerender(); }
    else if (act === 'vc') { e.preventDefault(); UI.vc = v; rerender(); }
    else if (act === 'vc-hl') { UI.vcHl = UI.vcHl === v ? null : v; rerender(); }
    else if (act === 'gap-filter') { UI.gapFilter = v; rerender(); }
    else if (act === 'mgroup') { UI.mgroup = v; rerender(); }
    else if (act === 'mclear') { for (var k in UI.mf) UI.mf[k] = []; UI.mq = ''; rerender(); }
    else if (act === 'read') { var r = R[id]; S.read[id] = !isRead(r); save(); rerender(); }
    else if (act === 'approve') { S.approved = true; save(); rerender(); toast('Profile approved'); }
    else if (act === 'send-q') {
      var n = 0; D.questions.forEach(function (q) { if (!S.qoff[q.id]) { n++; if (q.gap && gapStatus(q.gap) === 'open') S.gaps[q.gap] = 'requested'; } });
      S.sent = true; save(); rerender(); toast(n + ' questions approved · linked gaps marked requested');
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, act = el.getAttribute('data-act'), kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id');
    if (act === 'check') { S.checks[el.getAttribute('data-key')] = el.checked; save(); rerender(); }
    else if (act === 'q-toggle') { S.qoff[id] = !el.checked; save(); rerender(); }
    else if (act === 'qowner-filter') { UI.qOwner = el.value; rerender(); }
    else if (kind === 'gap') { S.gaps[id] = el.value; save(); rerender(); toast('Gap marked ' + el.value); }
    else if (kind === 'follow') { S.follow[id] = el.value; save(); rerender(); }
    else if (kind === 'qowner') { S.qowner[id] = el.value; save(); rerender(); toast('Question tagged to ' + P[el.value].name); }
    else if (el.hasAttribute('data-filter')) {
      var key = el.getAttribute('data-filter'), arr = UI.mf[key], i = arr.indexOf(el.value);
      if (el.checked && i < 0) arr.push(el.value); if (!el.checked && i >= 0) arr.splice(i, 1); rerender();
    }
  });
  document.addEventListener('input', function (e) {
    if (e.target.getAttribute('data-act') !== 'msearch') return;
    UI.mq = e.target.value; var pos = e.target.selectionStart; rerender();
    var n = document.querySelector('[data-act="msearch"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  });

  window.addEventListener('hashchange', route);
  route();
})();
