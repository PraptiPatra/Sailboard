/* v4 data: teams, company & founders, scorecard dimensions, flags, typed questions,
 * competitors and the time-based databook. All figures are fictional demo data. */
(function (D) {
  D.teams = [
    { id: 'founders', name: 'Founders', members: ['meera'] },
    { id: 'finance', name: 'Finance', members: [] },
    { id: 'tech', name: 'Tech', members: ['rohan'] },
    { id: 'sales', name: 'Sales & partnerships', members: ['dev'] },
    { id: 'growth', name: 'Growth', members: ['isha'] },
    { id: 'banker', name: 'Banker team', members: [] }
  ];
  D.personTeam = { meera: 'founders', rohan: 'tech', dev: 'sales', isha: 'growth' };

  D.company = {
    description: 'Waypoint is an embedded travel platform that lets banks, fintechs and AI agents sell flights and hotels inside their own apps — without becoming travel companies.',
    sector: 'Travel infrastructure · B2B2C', hq: 'India', founded: '2021 (demo)'
  };
  D.founders = [
    { id: 'meera', name: 'Meera', role: 'Founder & CEO', linkedin: '', fmf: 8,
      background: ['Previously ran product at a travel distribution company (demo profile)', 'Wrote the company\'s thesis essay on neutral travel rails', 'Owns partner commercials and the fundraise storyline'],
      fmfWhy: 'Has worked on both the supply and the partner side of travel distribution, so she understands where margin sits in the chain.' },
    { id: 'rohan', name: 'Rohan', role: 'Co-founder & CTO', linkedin: '', fmf: 7,
      background: ['Built the booking engine, fare-rule prediction and instant refunds (demo profile)', 'Runs supplier integrations and the MCP server'],
      fmfWhy: 'Deep on the hardest technical layer (servicing and orchestration); less exposure to bank sales cycles.' }
  ];

  D.competitorsDefault = [
    { name: 'MakeMyTrip', kind: 'OTA', geo: 'India' },
    { name: 'TripBank', kind: 'Bed bank / consolidator', geo: 'India' },
    { name: 'Duffel', kind: 'Travel API', geo: 'Global' },
    { name: 'Expedia Partner Solutions', kind: 'White-label', geo: 'Global' }
  ];

  /* Scorecard — replaces "Understanding the business" blocks. Scores are agent drafts; banker can adjust. */
  D.dimensions = [
    { id: 'team', name: 'Team & founder-market fit', score: 8, summary: 'Founders have lived both sides of travel distribution; CTO owns the hardest layer.',
      tail: [{ t: 'Founder authored the category thesis and owns the storyline', so: 'The narrative is credible and consistent across materials — edit it, don\'t reinvent it.' }, { t: 'CTO built servicing and refunds in-house', so: 'The defensible layer is owned by the team, not outsourced.' }],
      head: [{ t: 'Several pivots before the rail model', mit: 'Frame as convergence: each pivot moved closer to the partner-led rail.' }, { t: 'No dedicated finance lead', mit: 'Raise usage of funds should include a finance hire; banker team can own the databook meanwhile.' }],
      qs: ['q16', 'q13'], sources: ['r1', 'r2'], teams: ['founders'] },
    { id: 'market', name: 'Market', score: 7, summary: 'Distribution is paid from one margin pool; partner-owned channels avoid the cost of being chosen.',
      tail: [{ t: 'MMT spends ~5.6% of bookings on marketing', so: 'A rail that rides on partners who already own the customer skips that cost — the core wedge.' }, { t: 'Bank and card travel stores are growing', so: 'Demand is moving to partner-owned channels Waypoint can serve.' }],
      head: [{ t: 'Public TAM estimates range ~$23B–56B', mit: 'Build a bottom-up TAM from partner MAU × booking rate × ticket size.' }],
      qs: ['q11'], sources: ['r4', 'r9', 'r1'], teams: ['growth'] },
    { id: 'product', name: 'Product & technology', score: 7, summary: 'Engines plus servicing (MoR, refunds, fixes) are the hard part, not the integrations.',
      tail: [{ t: 'Fare-rule prediction and instant refunds', so: 'Visible features partners can market to their users.' }, { t: 'MCP server is live', so: 'Early optionality on AI-agent distribution at no extra supply cost.' }],
      head: [{ t: 'Agent bookings <1% of volume at Booking today', mit: 'Position AI as an option on a working partner business, not the core of the raise.' }],
      qs: ['q12'], sources: ['r3', 'r9'], teams: ['tech'] },
    { id: 'traction', name: 'Traction', score: 5, summary: 'Monthly GMV growing ~10% m/m in the demo databook; partner concentration and activation unknown.',
      tail: [{ t: 'GMV up from ₹17.8 Cr (Jul) to ₹23.8 Cr (Oct)', so: '~10% month-on-month growth supports the $80M GMV ambition if it holds.' }, { t: 'Live partners grew 14 → 18', so: 'Growth is coming from new partners, not only one account.' }],
      head: [{ t: 'Partner concentration not disclosed', mit: 'Ask for top-3 partner share; if high, show contracted pipeline.' }, { t: 'Activation inside partner apps unknown', mit: 'Use partner MAU × booking rate as a CAC proxy.' }],
      qs: ['q1', 'q9', 'q10'], sources: ['r8', 'r2'], teams: ['sales', 'growth', 'finance'] },
    { id: 'competition', name: 'Competition', score: 6, summary: 'Suppliers can go direct; Duffel and white-label players sell to the same banks.',
      tail: [{ t: 'Neutral — never sells under its own brand', so: 'Banks prefer a partner that doesn\'t compete for their customer.' }],
      head: [{ t: '85–90% of flights via SkyConsol and TripBank, who also sell to banks', mit: 'Show multi-supplier routing and the servicing layer suppliers don\'t offer.' }, { t: 'Expedia Partner Solutions sells white-label to banks', mit: 'Compete on India supply, refunds and partner economics.' }],
      qs: ['q8', 'q15'], sources: ['r5', 'r6', 'r7'], teams: ['sales', 'tech'] },
    { id: 'model', name: 'Business model', score: 6, summary: 'B2B2C rail: margin shared with the partner; ~25% of fintech GMV is reward-funded.',
      tail: [{ t: 'Three integration routes (embedded, API/MCP, self-serve)', so: 'Low cost to add partners of different sizes.' }],
      head: [{ t: '~25% of fintech-partner GMV paid in reward points', mit: 'Show cash GMV separately and partner reward budgets by contract.' }, { t: 'Rate fences may limit discounting in bank apps', mit: 'Confirm closed-user-group treatment with bed banks.' }],
      qs: ['q4', 'q5'], sources: ['r8'], teams: ['founders', 'sales'] },
    { id: 'moat', name: 'Moat & defensibility', score: 6, summary: 'Servicing, hotel mapping and partner integrations compound; integrations alone don\'t.',
      tail: [{ t: 'Post-booking servicing is work partners don\'t want to own', so: 'Switching costs rise with every partner\'s support volume.' }],
      head: [{ t: '"Why not Duffel?" — one API for travel already exists', mit: 'Answer with servicing, India supply mix and MoR capability.' }],
      qs: ['q14'], sources: ['r3', 'r6'], teams: ['tech'] },
    { id: 'financials', name: 'Financials & unit economics', score: 4, summary: 'Net take ~1.05%; bridge to the FY27 4–5% case and contribution margin are unexplained.',
      tail: [{ t: 'Net take rate rising 1.02% → 1.08% (Jul–Oct)', so: 'Direction is right; mix shift to hotels is the lever.' }],
      head: [{ t: 'At 0.5–1.5% take, $80M GMV ≈ $0.4–1.2M net revenue', mit: 'Banker-only: agree privately with Meera which path the GMV plan argues.' }, { t: 'Contribution margin after servicing not captured', mit: 'Request servicing cost per booking.' }],
      qs: ['q2', 'q3', 'q6', 'q7'], sources: ['r8', 'r1'], teams: ['finance', 'founders'] }
  ];

  D.greenFlags = [
    { t: 'Founder authored the category thesis; clear neutral-rail positioning', doc: 'r1' },
    { t: 'Partners own the customer — no "cost of being chosen" (MMT spends ~5.6% of bookings)', doc: 'r4' },
    { t: 'GMV growing ~10% month-on-month (Jul–Oct, demo databook)', doc: 'r8' },
    { t: 'Low hotel-supplier concentration: no aggregator above 10%', doc: 'r8' },
    { t: 'Live MCP server — early optionality on AI-agent distribution', doc: 'r3' }
  ];
  D.redFlags = [
    { t: 'Flights depend 85–90% on two consolidators who are also competitors', doc: 'r3' },
    { t: '~25% of fintech-partner GMV is reward-funded', doc: 'r8' },
    { t: 'Net take 1.05% vs FY27 plan of 4–5% — bridge unexplained', doc: 'r8' },
    { t: 'Master doc not received: concentration and contribution margin unverified', doc: 'r2' },
    { t: 'Partner names garbled in call notes; NeoPay unconfirmed', doc: 'r2' }
  ];

  D.qtypes = ['Data request', 'Information gap', 'Diligence', 'Push-back', 'Clarifying'];
  D.questions4 = [
    { id: 'q1', type: 'Data request', team: 'finance', dim: 'traction', text: 'Please share the master doc: GMV and take rate by vertical, partner count and concentration.', about: 'Most traction and unit-economics numbers cannot be verified without it.', evidence: [{ t: 'Requested on the 16 Nov call; not received', doc: 'r2' }], gap: 'g1' },
    { id: 'q2', type: 'Information gap', team: 'finance', dim: 'financials', text: 'Hotel gross margin as % of hotel GMV, split by bed bank vs direct supply? At what discount to public rate do you buy?', about: 'Hotel mix is the main lever in the FY27 take-rate bridge.', evidence: [{ t: 'Data room has no vertical split', doc: 'r8' }], gap: 'g2' },
    { id: 'q3', type: 'Information gap', team: 'finance', dim: 'financials', text: 'How much of 1.05% → 4–5% comes from hotel mix, direct supply, growth options and partner renegotiation?', about: 'Investors will ask for the bridge before believing the FY27 case.', evidence: [{ t: 'FY27 plan shows 4–5% upside case', doc: 'r8' }, { t: 'Essay frames rail economics at 0.5–1.5%', doc: 'r1' }], gap: 'g2' },
    { id: 'q4', type: 'Diligence', team: 'founders', dim: 'model', text: 'Who sets the selling price, you or the partner? Do you ever sell below public rate, and under which fence terms?', about: 'Undercutting public rates outside a closed user group can get bed-bank supply cut.', evidence: [{ t: 'Rate-fence push-back raised by the agent', doc: 'r5' }] },
    { id: 'q5', type: 'Diligence', team: 'sales', dim: 'model', text: 'Is partner share a % of margin or of GMV? Does it step down with volume? Who funds the rewards?', about: 'Partner share and reward funding decide how much of GMV becomes revenue.', evidence: [{ t: '~25% of fintech GMV paid in points', doc: 'r8' }], gap: 'g3' },
    { id: 'q6', type: 'Diligence', team: 'founders', dim: 'financials', text: 'Where are you merchant of record? What do refunds, no-shows and mapping errors cost as % of GMV?', about: 'Servicing cost is the missing input for contribution margin.', evidence: [{ t: 'Walkthrough: MoR on some partners', doc: 'r3' }], gap: 'g5' },
    { id: 'q7', type: 'Diligence', team: 'finance', dim: 'financials', text: 'Do you prepay bed banks or run on credit? Does the business generate float or consume it?', about: 'Working capital changes how much of the raise funds growth.', evidence: [] },
    { id: 'q8', type: 'Push-back', team: 'sales', dim: 'competition', text: 'Have you lost a deal to Expedia Partner Solutions, TripBank or a bed-bank white-label? If NeoPay used TripBank directly, what would break?', about: 'Suppliers selling direct to banks is the main competitive risk.', evidence: [{ t: 'TripBank offers an enterprise API', doc: 'r5' }, { t: 'EPS sells white-label to banks', doc: 'r7' }] },
    { id: 'q9', type: 'Information gap', team: 'sales', dim: 'traction', text: 'How long from first meeting to live for a bank vs a fintech? How many are in pipeline at each stage?', about: 'Bank sales cycles decide how fast partner count can grow.', evidence: [], gap: 'g10' },
    { id: 'q10', type: 'Information gap', team: 'growth', dim: 'traction', text: 'What share of a partner\'s MAU books travel in the first 90 days? How does it vary with rewards?', about: 'Activation is the CAC proxy for a partner-led model.', evidence: [], gap: 'g4' },
    { id: 'q11', type: 'Information gap', team: 'growth', dim: 'market', text: 'Can we size the market bottom-up: partner MAU × booking rate × average ticket?', about: 'Replaces the wide public TAM range with Waypoint\'s own data.', evidence: [{ t: 'Public TAM estimates range ~$23B–56B', doc: 'r4' }], gap: 'g8' },
    { id: 'q12', type: 'Information gap', team: 'tech', dim: 'product', text: 'How many bookings or searches came through the MCP server last month, and from which agents?', about: 'Evidence for the AI story; otherwise it reads as narrative only.', evidence: [{ t: 'MCP server live; usage to follow', doc: 'r3' }, { t: 'Agent bookings <1% at Booking', doc: 'r9' }], gap: 'g6' },
    { id: 'q13', type: 'Clarifying', team: 'founders', dim: 'team', text: 'Can you confirm partner names from the 16 Nov call — was "NeoGlobal" NeoPay?', about: 'Names were garbled in the transcript and are left out until confirmed.', evidence: [{ t: '"NeoGlobal" (likely NeoPay) in call notes', doc: 'r2' }], gap: 'g9' },
    { id: 'q14', type: 'Push-back', team: 'tech', dim: 'moat', text: 'Why would a bank choose you over Duffel\'s "one API for travel"?', about: 'The first "why not X?" question investors will ask.', evidence: [{ t: 'Duffel positioning', doc: 'r6' }] },
    { id: 'q15', type: 'Clarifying', team: 'tech', dim: 'competition', text: 'Can you share a document showing the 85–90% flight share via SkyConsol and TripBank?', about: 'Stated verbally on a call; needs a document before it goes in the pack.', evidence: [{ t: 'Stated in the platform walkthrough', doc: 'r3' }] },
    { id: 'q16', type: 'Diligence', team: 'founders', dim: 'team', text: 'Walk us through the earlier pivots — what did each teach you, and why is the rail model the convergence point?', about: 'Investors will probe pivots; the answer should support the convergence story.', evidence: [{ t: 'Snapshot notes several pivots', doc: 'r1' }] }
  ];

  /* Time-based databook. Inputs are fictional; formulas are computed in the app. */
  D.periods = ['Jul 26', 'Aug 26', 'Sep 26', 'Oct 26'];
  D.databook = [
    { k: 'A', name: '# of bookings', unit: '#', vals: [18200, 19900, 21400, 23600], total: 'sum', status: 'Founder-ready', source: 'Data room', relevance: 'Must-have',
      measures: 'Confirmed bookings across all partners and verticals.', why: 'Volume base for GMV and per-partner productivity.', method: 'Count of ticketed / confirmed bookings, net of same-month cancellations.' },
    { k: 'B', name: 'Average ticket size', unit: '₹', vals: [9800, 9650, 9900, 10100], total: 'avg', status: 'Founder-ready', source: 'Data room', relevance: 'Will ask',
      measures: 'Average booking value.', why: 'Mix shift to hotels raises ticket size and take.', method: 'GMV ÷ bookings for the period.' },
    { k: 'C', name: 'GMV', unit: '₹ Cr', formula: 'A × B', calc: function (r, i) { return r.A[i] * r.B[i] / 1e7; }, total: 'sum', status: 'Derived', source: 'Computed', relevance: 'Must-have',
      measures: 'Gross booking value processed.', why: 'Base for every growth and revenue claim, and the $80M GMV path.', method: '(A) bookings × (B) average ticket size, shown in ₹ crore.' },
    { k: 'D', name: 'Net revenue', unit: '₹ Cr', vals: [0.182, 0.200, 0.222, 0.257], total: 'sum', status: 'Founder-ready', source: 'Data room', relevance: 'Must-have',
      measures: 'Revenue kept after partner share and payment fees.', why: 'What actually funds the business.', method: 'Gross margin − partner share − payment fees.' },
    { k: 'E', name: 'Net take rate', unit: '%', formula: 'D ÷ C', calc: function (r, i) { return 100 * r.D[i] / r.C[i]; }, total: 'ratio', ratio: ['D', 'C'], status: 'Derived', source: 'Computed', relevance: 'Must-have',
      measures: 'Share of GMV Waypoint keeps as revenue.', why: 'Investors anchor valuation on it; conflicts with the essay and FY27 plan.', method: '(D) net revenue ÷ (C) GMV.',
      recon: [['1.05%', 'Data room', 'Use in data pack'], ['0.5–1.5%', 'Founder essay', 'Narrative only'], ['4–5%', 'FY27 plan', 'Projection']],
      bench: [{ comp: 'MakeMyTrip', value: '~1.8%', note: 'Revenue retained after marketing', source: 'MMT filings', doc: 'r4' }, { comp: 'MakeMyTrip', value: '~4%+', note: 'Revenue minus marketing — the fair comparison', source: 'MMT filings', doc: 'r4' }, { comp: 'Duffel', value: '1–2%', note: 'Travel API aggregators', source: 'Indicative — verify', indicative: true }] },
    { k: 'F', name: 'Reward-funded share of fintech GMV', unit: '%', vals: [27, 26, 24, 23], total: 'avg', status: 'Derived', source: 'Data room', relevance: 'Will ask',
      measures: 'Fintech-partner GMV paid with reward points instead of cash.', why: 'Partner-subsidised volume can disappear when reward budgets are cut.', method: 'GMV paid in points ÷ fintech-partner GMV.',
      bench: [{ comp: 'Expedia Partner Solutions', value: '30–50%', note: 'Card travel portals', source: 'Indicative — verify', indicative: true }] },
    { k: 'G', name: 'Live partners', unit: '#', vals: [14, 15, 17, 18], total: 'last', status: 'Founder-ready', source: 'Data room', relevance: 'Must-have',
      measures: 'Partners with at least one booking in the month.', why: 'Breadth of distribution; reduces concentration risk.', method: 'Count of partners with ≥1 booking.' },
    { k: 'H', name: 'GMV per partner', unit: '₹ Cr', formula: 'C ÷ G', calc: function (r, i) { return r.C[i] / r.G[i]; }, total: 'ratio', ratio: ['C', 'G'], status: 'Derived', source: 'Computed', relevance: 'Will ask',
      measures: 'Average monthly GMV per live partner.', why: 'Shows whether partners ramp after going live.', method: '(C) GMV ÷ (G) live partners.' },
    { k: 'I', name: 'Top-3 partner share of GMV', unit: '%', vals: null, status: 'Missing', source: 'Master doc', relevance: 'Must-have', gap: 'g3',
      measures: 'GMV from the three largest partners.', why: 'Investors discount revenue that depends on one or two partners.', method: 'Top-3 partner GMV ÷ total GMV.' },
    { k: 'J', name: 'Contribution margin after servicing', unit: '%', vals: null, status: 'Missing', source: 'Not captured', relevance: 'Must-have', gap: 'g5',
      measures: 'Profit per booking after servicing, refunds and errors.', why: 'Tells investors whether growth makes or burns money.', method: '(Net revenue − servicing − refund losses) ÷ GMV.' }
  ];
})(window.SB_DATA);
