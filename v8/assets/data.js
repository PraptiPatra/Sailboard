/* Sailboard Banker OS — demo data for the Waypoint mandate.
 * Everything the UI renders comes from here. Values marked `indicative: true`
 * are placeholders for a licensed benchmark feed and must be verified before use. */
window.SB_DATA = {
  banker: { name: 'Alex', initial: 'S', team: ['Alex', 'Sam'] },

  mandates: [
    {
      id: 'waypoint',
      name: 'Waypoint',
      initials: 'WP',
      tagline: 'Embedded travel infrastructure · India',
      deal: 'Fundraise ₹50–80 Cr',
      stage: 'Understand the business',
      updated: '2 hours ago',
      nextMeeting: 'm3',
      status: 'Draft · not banker-approved'
    }
  ],

  client: {
    id: 'waypoint',
    name: 'Waypoint',
    founder: 'Meera',
    oneLiner:
      'A neutral travel rail: Waypoint separates travel supply from customer acquisition, so banks, fintechs and AI agents can sell travel without becoming travel companies.',
    oneLinerSource: ["r1", "r2"],
    tags: ['Today: fintech & bank partners = revenue', 'Expansion: AI agents (MCP server live)', 'Never sells a trip under its own name'],
    brief:
      "Goal: ₹50–80 Cr raise. Meera also wants a path to $80M GMV. Founder knows best: edit their storyline, don't reinvent it. Keep it simple enough for a layman; communicate nuance tastefully.",
    snapshot: [
      ['Model', 'B2B2C travel rail. Margin shared with the distribution partner.'],
      ['Plugs in via', 'Embedded app · API / MCP · self-serve'],
      ['Products', 'Flights (majority of mix), hotels, add-ons'],
      ['Engines', 'Fare-rule prediction, instant refunds, orchestration, hotel mapping'],
      ['Servicing', 'servicing desk; merchant of record on some partners'],
      ['Partners', 'Fintechs and banks, incl. NeoPay (to confirm)'],
      ['History', 'Several pivots. Frame as convergence on the rail layer.']
    ],
    context: [
      { name: 'Industry', scope: 'Shared', tone: 'blue', text: 'OTA economics, bed banks, card portals, agent bookings <1% at Booking' },
      { name: 'Deal', scope: 'Mandate team', tone: 'green', text: '₹50–80 Cr raise, $80M GMV path, storyline principles' },
      { name: 'Confidential', scope: 'Banker only', tone: 'amber', text: 'Take-rate maths to raise privately with Meera; partner commercials' }
    ]
  },

  /* ---------- Understanding the business (expandable) ---------- */
  blocks: [
    {
      id: 'b1', n: 1, title: 'Travel market today', status: 'Drafted', progress: 75,
      summary: 'Every layer of travel distribution is paid out of one margin pool; OTAs spend most of theirs on being chosen.',
      truth: [
        'Hotels pay for distribution; every layer between hotel and traveller is paid from the same gap.',
        'MMT keeps ~1.8% of bookings after spending most of its hotel take on being chosen (~5.6% of bookings on marketing).',
        'Card portals and bank travel stores are a growing, partner-owned demand channel.'
      ],
      soWhat: 'A rail that rides on partners who already own the customer can skip the "cost of being chosen" — that is the wedge.',
      ask: 'Which TAM number? Public estimates range ~$23B–56B.',
      gaps: ['g8'], sources: ['r4', 'r9', 'r1'], people: ['isha']
    },
    {
      id: 'b2', n: 2, title: 'Tech stack & moat', status: 'Drafted', progress: 70,
      summary: 'The moat is servicing (MoR, invoicing, payment token, fixes) and the engines — not the integrations.',
      truth: [
        'Engines: fare-rule prediction, instant refunds, orchestration across suppliers, hotel mapping.',
        'Servicing via the servicing desk; merchant of record on some partners.',
        'MCP server is live, so AI agents can book through the same rail.'
      ],
      soWhat: 'Integrations are commoditising (Duffel sells "one API for travel"); the defensible part is the post-booking work partners do not want to own.',
      ask: 'Why not Duffel? It already sells "one API for travel".',
      gaps: ['g7', 'g6'], sources: ['r3', 'r6'], people: ['rohan']
    },
    {
      id: 'b3', n: 3, title: 'Where the market is going', status: 'Drafted', progress: 65,
      summary: 'AI agents shrink search, not the seat, the payment or the fix — value moves to whoever holds those.',
      truth: [
        'Agent bookings are <1% of volume at Booking today.',
        'Agents still need inventory, payment and servicing behind them.',
        'Waypoint already exposes its rail to agents through an MCP server.'
      ],
      soWhat: 'Position the AI story as an option on top of a working partner business, not the core of the raise.',
      ask: 'Agent bookings are tiny today; why now?',
      gaps: ['g6'], sources: ['r9', 'r1', 'r3'], people: ['rohan', 'meera']
    },
    {
      id: 'b4', n: 4, title: 'Strategy, execution & numbers', status: 'Mostly gaps', progress: 25,
      summary: 'Partner-led distribution with three integration routes and in-house servicing — numbers not yet in.',
      truth: [
        'Partner-led distribution; three integration routes (embedded, API/MCP, self-serve).',
        'in-house servicing desk handles post-booking issues.'
      ],
      soWhat: 'Until GMV by partner arrives we cannot answer concentration or sales-cycle push-back — this block blocks the data pack.',
      ask: 'GMV concentration across a few partners? Bank sales cycles?',
      gaps: ['g1', 'g3', 'g4', 'g10'], sources: ['r2', 'r8'], people: ['dev', 'isha', 'meera']
    },
    {
      id: 'b5', n: 5, title: 'Margins & market size at scale', status: 'Mostly gaps', progress: 20,
      summary: 'Net take 1.05% today; the bridge to the FY27 4–5% case is unexplained.',
      truth: [
        'Net take 1.05% today (after partner share and payment fees, before servicing, tech, people).',
        'FY27 plan shows a 4–5% upside case relying on growth options at ~7% take.'
      ],
      soWhat: 'At 0.5–1.5% take, $80M GMV is ~$0.4–1.2M net revenue — not enough to carry the raise alone. Settle the path privately with Meera.',
      ask: 'How does $80M GMV support a ₹50–80 Cr raise?',
      gaps: ['g2', 'g5'], sources: ['r8', 'r1', 'r4'], people: ['meera']
    }
  ],

  /* ---------- People / POCs ---------- */
  people: [
    {
      id: 'meera', name: 'Meera', initial: 'A', role: 'Founder & CEO', org: 'Waypoint',
      responsibilities: ['Owns the storyline (essay author)', 'Partner commercials', 'Fundraise strategy', 'Master doc owner'],
      topics: ['Take rate', 'Partners', 'Hotels', 'Bridge to FY27'],
      lastMet: 'm1', next: 'm4'
    },
    {
      id: 'rohan', name: 'Rohan', initial: 'J', role: 'Tech lead', org: 'Waypoint',
      responsibilities: ['Platform & engines', 'MCP server / agent channel', 'Supplier integrations', 'Hotel mapping'],
      topics: ['Moat', 'AI agents', 'Cache hit rate'],
      lastMet: 'm2', next: null
    },
    {
      id: 'dev', name: 'Dev', initial: 'K', role: 'Sales', org: 'Waypoint',
      responsibilities: ['Bank & fintech partnerships', 'Sales cycle', 'Partner pipeline'],
      topics: ['Partner concentration', 'Sales cycles', 'Competition in deals'],
      lastMet: null, next: 'm3'
    },
    {
      id: 'isha', name: 'Isha', initial: 'S', role: 'Growth', org: 'Waypoint',
      responsibilities: ['Activation inside partner apps', 'Partner MAU & booking rate', 'Market sizing inputs'],
      topics: ['Activation', 'TAM', 'Rewards-funded GMV'],
      lastMet: null, next: 'm3'
    }
  ],

  /* ---------- Meetings & follow-ups ---------- */
  meetings: [
    { id: 'm1', title: 'Fundraising strategy overview', date: '16 Nov', when: 'past', with: ['meera'], source: 'r2' },
    { id: 'm2', title: 'Platform walkthrough', date: '17 Nov', when: 'past', with: ['rohan'], source: 'r3' },
    { id: 'm3', title: 'Afternoon sessions · sales, growth & market', date: 'Tue 24 Nov · 2:00 pm', when: 'next', with: ['dev', 'isha'], goal: 'Close the execution gaps in block 4 before the data pack draft.' },
    { id: 'm4', title: 'Take-rate conversation (banker only)', date: 'Thu 26 Nov · 11:00 am', when: 'upcoming', with: ['meera'], goal: 'Agree privately which path the $80M GMV doc argues.' }
  ],

  followUps: [
    { id: 'f1', text: 'Send master-doc request (GMV & take rate by vertical, partner concentration)', owner: 'meera', from: 'm1', due: '20 Nov', status: 'requested' },
    { id: 'f2', text: 'Confirm garbled names from call notes ("NeoGlobal" → NeoPay?, hotel-mapping vendor)', owner: 'meera', from: 'm1', due: '24 Nov', status: 'open' },
    { id: 'f3', text: 'Share MCP server usage numbers', owner: 'rohan', from: 'm2', due: '22 Nov', status: 'open' },
    { id: 'f4', text: 'Pooled-cache hit rate across suppliers', owner: 'rohan', from: 'm2', due: '25 Nov', status: 'open' },
    { id: 'f5', text: 'Get afternoon sessions into Granola after the meeting', owner: 'dev', from: 'm3', due: '24 Nov', status: 'open' }
  ],

  /* ---------- Information gaps ---------- */
  gaps: [
    { id: 'g1', title: 'GMV by vertical, monthly', block: 'b4', owner: 'meera', expected: 'Master doc', priority: 'Must-have', status: 'requested' },
    { id: 'g2', title: 'Take rate by vertical', block: 'b5', owner: 'meera', expected: 'Master doc', priority: 'Must-have', status: 'requested' },
    { id: 'g3', title: 'Partner count & GMV concentration', block: 'b4', owner: 'dev', expected: 'Master doc / sales CRM', priority: 'Must-have', status: 'open' },
    { id: 'g4', title: 'Activation among partner users (CAC proxy)', block: 'b4', owner: 'isha', expected: 'Growth dashboard', priority: 'Will ask', status: 'open' },
    { id: 'g5', title: 'Contribution margin after servicing', block: 'b5', owner: 'meera', expected: 'servicing cost per booking', priority: 'Must-have', status: 'open' },
    { id: 'g6', title: 'MCP server / agent bookings', block: 'b3', owner: 'rohan', expected: 'Platform analytics', priority: 'Will ask', status: 'open' },
    { id: 'g7', title: 'Pooled-cache hit rate', block: 'b2', owner: 'rohan', expected: 'Platform analytics', priority: 'Nice to have', status: 'open' },
    { id: 'g8', title: 'Bottom-up TAM from partner data', block: 'b1', owner: 'isha', expected: 'Partner MAU × booking rate', priority: 'Will ask', status: 'open' },
    { id: 'g9', title: 'Confirm NeoPay and other partner names', block: 'b4', owner: 'meera', expected: 'Email confirmation', priority: 'Will ask', status: 'open' },
    { id: 'g10', title: 'Bank sales-cycle length & win rate', block: 'b4', owner: 'dev', expected: 'Afternoon session', priority: 'Will ask', status: 'open' }
  ],

  /* ---------- Questions (founder & POC) ---------- */
  questions: [
    { id: 'q1', topic: 'Hotels', owner: 'meera', gap: 'g2', text: 'Hotel gross margin as % of hotel GMV, split by bed bank vs direct supply? At what discount to public rate do you buy?' },
    { id: 'q2', topic: 'Pricing', owner: 'meera', gap: null, text: 'Who sets the selling price, you or the partner? Do you ever sell below public rate, and under which fence terms?' },
    { id: 'q3', topic: 'Partners', owner: 'dev', gap: 'g3', text: 'Is partner share a % of margin or of GMV? Does it step down with volume? Who funds the rewards?' },
    { id: 'q4', topic: 'Servicing', owner: 'meera', gap: 'g5', text: 'Where are you merchant of record? What do refunds, no-shows and mapping errors cost as % of GMV?' },
    { id: 'q5', topic: 'Working capital', owner: 'meera', gap: null, text: 'Do you prepay bed banks or run on credit? Does the business generate float or consume it?' },
    { id: 'q6', topic: 'Bridge', owner: 'meera', gap: 'g2', text: 'How much of 1.05% → 4–5% comes from hotel mix, direct supply, growth options and partner renegotiation?' },
    { id: 'q7', topic: 'Competition', owner: 'dev', gap: null, text: 'Have you lost a deal to Expedia Partner Solutions, TripBank or a bed-bank white-label? If NeoPay used TripBank directly, what would break?' },
    { id: 'q8', topic: 'Data', owner: 'meera', gap: 'g1', text: 'Please share the master doc: GMV and take rate by vertical, partner count and concentration.' },
    { id: 'q9', topic: 'Sales cycle', owner: 'dev', gap: 'g10', text: 'How long from first meeting to live for a bank vs a fintech? How many are in pipeline at each stage?' },
    { id: 'q10', topic: 'Activation', owner: 'isha', gap: 'g4', text: 'What share of a partner\'s MAU books travel in the first 90 days? How does it vary with rewards?' },
    { id: 'q11', topic: 'Market size', owner: 'isha', gap: 'g8', text: 'Can we size the market bottom-up: partner MAU × booking rate × average ticket?' },
    { id: 'q12', topic: 'AI agents', owner: 'rohan', gap: 'g6', text: 'How many bookings or searches came through the MCP server last month, and from which agents?' }
  ],

  /* ---------- Value chains by segment ---------- */
  valueChains: [
    {
      id: 'flights', name: 'Flights', share: 'Majority of mix', take: 'Thin; fare + service fee',
      note: 'Flights run SkyConsol / TripBank → Waypoint (85–90% of flight bookings, per call on 17 Nov — unverified).',
      steps: [
        { name: 'Airline', detail: 'Sets fares and fare rules' },
        { name: 'GDS / NDC', detail: 'Distribution plumbing for fares' },
        { name: 'Consolidator', detail: 'SkyConsol, TripBank · 85–90% of WP flights', shared: 'supplier' },
        { name: 'Waypoint', detail: 'Fare-rule prediction, instant refunds', self: true },
        { name: 'Partner', detail: 'Bank / fintech app owns the customer', shared: 'partner' },
        { name: 'Traveller', detail: 'Books inside the partner app' }
      ],
      adv: 'Instant refunds and fare-rule prediction are visible features partners can sell.',
      weak: 'Dependent on two consolidators; little pricing power.',
      threat: 'Consolidators can sell to banks directly (TripBank enterprise API).'
    },
    {
      id: 'hotels', name: 'Hotels', share: 'Second vertical', take: 'Cut of bed-bank markup',
      note: 'Max share of any hotel aggregator <10% (data room).',
      steps: [
        { name: 'Hotel', detail: 'Sets rates, rate fences, allotments' },
        { name: 'Channel manager', detail: 'SaaS plumbing; no booking cut' },
        { name: 'Bed bank', detail: 'TripBank, Hotelbeds, WebBeds · net rate + markup', shared: 'supplier' },
        { name: 'Waypoint', detail: 'Maps & routes across suppliers, MoR on some', self: true },
        { name: 'Partner', detail: 'Bank / fintech app owns the customer', shared: 'partner' },
        { name: 'Traveller', detail: 'Books inside the partner app' }
      ],
      adv: 'Partners already own the customer, so Waypoint skips the OTA "cost of being chosen" (MMT ~5.6% of bookings).',
      weak: 'Takes a cut from a pool a bed bank has already marked up, sometimes twice.',
      threat: 'Expedia Partner Solutions sells white-label to banks.'
    },
    {
      id: 'addons', name: 'Add-ons', share: 'Small', take: 'To confirm',
      note: 'Listed as a product line in the snapshot; supply chain inferred — confirm with Meera.',
      steps: [
        { name: 'Provider', detail: 'Insurance, seats, baggage, activities' },
        { name: 'Waypoint', detail: 'Bundles add-ons at checkout', self: true },
        { name: 'Partner', detail: 'Bank / fintech app', shared: 'partner' },
        { name: 'Traveller', detail: 'Adds to the trip' }
      ],
      adv: 'Higher-margin attach on existing bookings.',
      weak: 'No data on attach rate yet.',
      threat: 'Partners may contract add-on providers directly.'
    },
    {
      id: 'agents', name: 'AI-agent channel', share: 'Expansion', take: 'Same rail economics',
      note: 'A distribution vertical, not a supply one: same supply, new front door via the MCP server.',
      steps: [
        { name: 'Supply', detail: 'Flights + hotels via the chains above', shared: 'supply' },
        { name: 'Waypoint MCP', detail: 'Search, book, pay, service via MCP', self: true },
        { name: 'AI agent', detail: 'Assistant acting for the traveller' },
        { name: 'Traveller', detail: 'Books by asking' }
      ],
      adv: 'Agents shrink search but still need the seat, the payment and the fix.',
      weak: 'Agent bookings <1% at Booking today.',
      threat: 'Large OTAs and Duffel expose their own agent APIs.'
    }
  ],
  chainLinks: [
    { id: 'supplier', label: 'TripBank sits in two chains', text: 'TripBank is a flight consolidator and a hotel bed bank — supplier concentration and competitive threat span both segments.' },
    { id: 'partner', label: 'Same partners, every segment', text: 'One partner integration sells flights, hotels and add-ons — cross-sell is the leverage, and partner concentration is the shared risk.' },
    { id: 'supply', label: 'Agents reuse existing supply', text: 'The agent channel adds no new supplier contracts; it monetises the same rail through a new front door.' }
  ],

  /* ---------- Metrics with definitions & benchmarks ---------- */
  metricFilters: {
    category: ['Unit economics', 'Growth', 'Concentration & risk', 'Market'],
    status: ['Founder-ready', 'Derived', 'Projection', 'Unverified', 'Missing'],
    relevance: ['Must-have', 'Will ask', 'Nice to have'],
    industry: ['Travel tech', 'Embedded fintech'],
    model: ['B2B2C rail', 'OTA', 'Bed bank / consolidator', 'Travel API'],
    geography: ['India', 'Global']
  },
  metrics: [
    {
      id: 'take', name: 'Net take rate', value: '1.05%', num: 1.05, unit: '%', period: '[confirm]', source: 'Data room', status: 'Founder-ready', relevance: 'Must-have', category: 'Unit economics',
      note: 'Conflicts with 2 other sources — see reconciliation.',
      measures: 'Revenue Waypoint keeps per unit of GMV after paying the partner share and payment fees.',
      why: 'The single number that converts GMV into revenue. Investors anchor the whole valuation on it.',
      method: '(Gross margin − partner share − payment fees) ÷ GMV, same period. Before servicing, tech and people costs.',
      gap: 'g2',
      benchmarks: [
        { peer: 'MakeMyTrip — revenue retained', model: 'OTA', geo: 'India', value: 1.8, label: '~1.8%', source: 'MMT filings (r4)', indicative: false },
        { peer: 'MakeMyTrip — revenue minus marketing', model: 'OTA', geo: 'India', value: 4, label: '~4%+', source: 'MMT filings (r4)', indicative: false },
        { peer: 'Rail economics at scale (essay)', model: 'B2B2C rail', geo: 'Global', value: 0.8, label: '0.5–1.5%', source: "Meera's essay (r1)", indicative: false },
        { peer: 'Travel API aggregators', model: 'Travel API', geo: 'Global', value: 1.5, label: '1–2%', source: 'Indicative — verify', indicative: true }
      ]
    },
    {
      id: 'fy27', name: 'Take rate, FY27 upside case', value: '4–5%', num: 4.5, unit: '%', period: 'FY27 plan', source: 'Data room', status: 'Projection', relevance: 'Must-have', category: 'Unit economics',
      note: 'Relies on growth options at ~7% take.',
      measures: 'Planned blended take rate in the FY27 upside scenario.',
      why: 'Shows whether the business can grow into the valuation; investors will ask for the bridge.',
      method: 'Blended take = Σ (vertical GMV share × vertical take). Needs take by vertical (missing).',
      gap: 'g2',
      benchmarks: [
        { peer: 'MakeMyTrip — revenue minus marketing', model: 'OTA', geo: 'India', value: 4, label: '~4%+', source: 'MMT filings (r4)', indicative: false },
        { peer: 'Bed-bank markup (hotels)', model: 'Bed bank / consolidator', geo: 'Global', value: 8, label: '~8%', source: 'Indicative — verify', indicative: true }
      ]
    },
    {
      id: 'rewards', name: 'Reward-funded share of fintech GMV', value: '~1/4', num: 20, unit: '%', period: 'Recent months', source: 'Data room', status: 'Derived', relevance: 'Will ask', category: 'Concentration & risk',
      note: '',
      measures: 'Portion of GMV from fintech partners that was paid with reward points rather than cash.',
      why: 'Partner-subsidised volume can disappear when reward budgets are cut.',
      method: 'GMV paid in points ÷ total fintech-partner GMV, same months.',
      gap: null,
      benchmarks: [ { peer: 'Card travel portals', model: 'Embedded fintech', geo: 'Global', value: 40, label: '30–50%', source: 'Indicative — verify', indicative: true } ]
    },
    {
      id: 'agg', name: 'Max share of any hotel aggregator', value: '<10%', num: 10, unit: '%', period: 'Current', source: 'Data room', status: 'Founder-ready', relevance: 'Nice to have', category: 'Concentration & risk',
      note: '',
      measures: 'Largest single hotel supplier as a share of hotel bookings.',
      why: 'Low supplier concentration reduces the risk of one bed bank cutting supply.',
      method: 'Bookings from top hotel supplier ÷ total hotel bookings.',
      gap: null, benchmarks: []
    },
    {
      id: 'flightconc', name: 'Flight bookings via SkyConsol + TripBank', value: '85–90%', num: 88, unit: '%', period: 'Current', source: 'Granola 17 Nov', status: 'Unverified', relevance: 'Will ask', category: 'Concentration & risk',
      note: 'Said on a call; needs a document.',
      measures: 'Share of flight bookings fulfilled through the two main consolidators.',
      why: 'Both are also potential competitors — high dependency is a diligence flag.',
      method: 'Flight bookings via SkyConsol + TripBank ÷ all flight bookings.',
      gap: null, benchmarks: []
    },
    {
      id: 'gmv', name: 'GMV by vertical, monthly', value: '—', unit: '', period: '—', source: 'Master doc', status: 'Missing', relevance: 'Must-have', category: 'Growth',
      note: '',
      measures: 'Gross booking value processed each month, split by flights, hotels and add-ons.',
      why: 'The base for every growth and revenue claim, and the $80M GMV path.',
      method: 'Sum of booking value (incl. taxes, before refunds) by vertical and month; disclose cancellation treatment.',
      gap: 'g1', benchmarks: []
    },
    {
      id: 'takevert', name: 'Take rate by vertical', value: '—', unit: '', period: '—', source: 'Master doc', status: 'Missing', relevance: 'Must-have', category: 'Unit economics',
      note: '',
      measures: 'Net take rate computed separately for each vertical.',
      why: 'Mix shift toward hotels is the main lever in the FY27 bridge.',
      method: 'Net take rate formula applied per vertical.',
      gap: 'g2', benchmarks: []
    },
    {
      id: 'partners', name: 'Partner count & GMV concentration', value: '—', unit: '', period: '—', source: 'Master doc', status: 'Missing', relevance: 'Must-have', category: 'Concentration & risk',
      note: '',
      measures: 'Number of live partners and share of GMV from the top 1 / top 3.',
      why: 'Investors discount revenue that depends on one or two partners.',
      method: 'Top-N partner GMV ÷ total GMV; count partners with ≥1 booking in period.',
      gap: 'g3', benchmarks: []
    },
    {
      id: 'activation', name: 'Activation among partner users', value: '—', unit: '', period: '—', source: 'Not captured', status: 'Missing', relevance: 'Will ask', category: 'Growth',
      note: 'Proxy: partner MAU × booking rate.',
      measures: 'Share of a partner\'s active users who make a first booking.',
      why: 'Acts as the CAC proxy for a partner-led model.',
      method: 'Users with ≥1 booking in 90 days ÷ partner MAU exposed to travel.',
      gap: 'g4', benchmarks: []
    },
    {
      id: 'cm', name: 'Contribution margin after servicing', value: '—', unit: '', period: '—', source: 'Not captured', status: 'Missing', relevance: 'Must-have', category: 'Unit economics',
      note: 'Needs servicing cost per booking.',
      measures: 'Profit per booking after servicing costs (support, refunds, errors).',
      why: 'Tells investors whether growth makes or burns money per booking.',
      method: '(Net revenue − servicing − refund/no-show losses − mapping errors) ÷ GMV.',
      gap: 'g5', benchmarks: []
    },
    {
      id: 'mcp', name: 'MCP server / agent bookings', value: '—', unit: '', period: '—', source: 'Ask Rohan', status: 'Missing', relevance: 'Will ask', category: 'Market',
      note: '',
      measures: 'Bookings and searches originating from AI agents via the MCP server.',
      why: 'Evidence for the AI story; otherwise it reads as narrative only.',
      method: 'Count of MCP-originated sessions, bookings and GMV per month.',
      gap: 'g6',
      benchmarks: [ { peer: 'Booking.com — agent bookings', model: 'OTA', geo: 'Global', value: 1, label: '<1%', source: 'Booking commentary (r9)', indicative: false } ]
    },
    {
      id: 'mmtmkt', name: 'Cost of being chosen (marketing ÷ bookings)', value: 'n/a', unit: '', period: '—', source: 'Structural', status: 'Derived', relevance: 'Will ask', category: 'Market',
      note: 'Waypoint relies on partners for acquisition.',
      measures: 'Marketing spend as a share of gross bookings.',
      why: 'The cost Waypoint structurally avoids — core of the positioning.',
      method: 'Marketing & sales promotion ÷ gross bookings.',
      gap: null,
      benchmarks: [ { peer: 'MakeMyTrip', model: 'OTA', geo: 'India', value: 5.6, label: '~5.6%', source: 'MMT filings (r4)', indicative: false } ]
    }
  ],

  recon: [
    { value: '1.05%', source: 'Data room', basis: 'Net, after partner share and payment fees; before servicing, tech, people', tag: 'Use in data pack', tone: 'green' },
    { value: '0.5–1.5%', source: "Meera's essay", basis: 'Illustrative rail economics at scale (~80¢ per $100)', tag: 'Narrative only', tone: 'grey' },
    { value: '4–5%', source: 'FY27 plan (data room)', basis: 'Upside case; leans on growth options at ~7%', tag: 'Projection', tone: 'purple' }
  ],

  flags: [
    { kind: 'Risk', title: 'Suppliers are also competitors', detail: '85–90% of flights go through SkyConsol and TripBank; TripBank and Expedia Partner Solutions can sell to banks directly.' },
    { kind: 'Risk', title: 'Reward-funded GMV', detail: 'About a quarter of fintech-partner GMV was paid in points. Partner-subsidised volume may not survive budget cuts.' },
    { kind: 'Push-back', title: 'Rate fences', detail: 'Does a bank app count as a closed user group? Undercutting public rates can get bed-bank supply cut.' },
    { kind: 'Push-back', title: 'Comparing with MMT', detail: 'Compare 1.05% with MMT revenue minus marketing (~4%+), not its 1.82% operating margin. Mix is flight-heavy.' },
    { kind: 'Check', title: 'Unclear names in call notes', detail: '"NeoGlobal" read as NeoPay; hotel-mapping vendor and a $1M-raise startup name garbled. Left out until confirmed.' },
    { kind: 'Check', title: 'Claim from memory', detail: 'Hopper B2B powering Capital One Travel is unverified. Indian white-label competitors not yet named.' }
  ],

  /* ---------- Sources / research ---------- */
  research: [
    { id: 'r1', title: 'Notes from the Middle Layer', author: 'Meera (founder essay)', type: 'Founder narrative', mins: 15, status: 'Read · endnotes skipped', why: "Source of the one-liner and the rail thesis. Read before editing any storyline.", blocks: ['b1', 'b3', 'b5'] },
    { id: 'r2', title: 'Granola — Fundraising strategy overview', author: 'Call · 16 Nov', type: 'Call notes', mins: 10, status: '2 names unclear', why: 'Deal goals, $80M GMV ambition, storyline principles.', blocks: ['b4'] },
    { id: 'r3', title: 'Granola — Platform walkthrough', author: 'Call · 17 Nov', type: 'Call notes', mins: 12, status: 'Read', why: 'Engines, servicing and MCP — evidence for the moat block.', blocks: ['b2', 'b3'] },
    { id: 'r4', title: 'MakeMyTrip filings — take, marketing, margins', author: 'Public filings', type: 'Industry context', mins: 25, status: 'Read', why: 'The benchmark investors will compare against. Know the 1.8% / 5.6% / 4% numbers cold.', blocks: ['b1', 'b5'] },
    { id: 'r5', title: 'TripBank — enterprise API & business mix', author: 'Public filings', type: 'Industry context', mins: 20, status: 'Read', why: 'Supplier-as-competitor risk across flights and hotels.', blocks: ['b2'] },
    { id: 'r6', title: 'Duffel — "one API for travel"', author: 'Product pages', type: 'Competitor', mins: 8, status: 'Read', why: 'The first "why not X?" an investor will ask.', blocks: ['b2'] },
    { id: 'r7', title: 'Expedia Partner Solutions — white-label for banks', author: 'Product pages', type: 'Competitor', mins: 8, status: 'Not yet read', why: 'Direct threat to the bank channel.', blocks: ['b1', 'b2'] },
    { id: 'r8', title: 'Data room — take-rate workbook & FY27 plan', author: 'Google Drive', type: 'Data room', mins: 30, status: 'Read · numbers extracted', why: 'Only sourced numbers for block 5; check period labels.', blocks: ['b4', 'b5'] },
    { id: 'r9', title: 'Booking Holdings — commentary on AI-agent bookings', author: 'Earnings commentary', type: 'Industry context', mins: 10, status: 'Read', why: 'Anchors the "why now?" answer for the AI story.', blocks: ['b1', 'b3'] }
  ],

  materials: [
    { name: 'Data room (Drive folder)', meta: 'Linked folder · numbers by period', kind: 'Data room', feeds: 'Databook, Unit economics', status: 'Read · numbers extracted', tone: 'green' },
    { name: 'Granola – Fundraising strategy overview', meta: 'Call · 16 Nov', kind: 'Call notes', feeds: 'Storyline, Deal context', status: '2 names unclear', tone: 'amber' },
    { name: 'Granola – Platform walkthrough', meta: 'Call · 17 Nov', kind: 'Call notes', feeds: 'Tech & moat, Supply', status: 'Read', tone: 'green' },
    { name: 'Notes from the Middle Layer (Meera)', meta: 'Founder essay · web link', kind: 'Founder narrative', feeds: 'One-liner, Thesis', status: 'Read · endnotes skipped', tone: 'amber' },
    { name: 'Public web: MMT, TripBank, Duffel, card portals', meta: 'Filings and news', kind: 'Industry context', feeds: 'Market, Value chain', status: 'Read', tone: 'green' },
    { name: 'Master doc', meta: 'Requested from founders', kind: 'Expected', feeds: 'GMV, take rate by vertical', status: 'Not received', tone: 'grey' },
    { name: 'Afternoon sessions (sales, growth, market)', meta: 'Not yet in Granola', kind: 'Expected', feeds: 'Execution, GTM', status: 'Waiting', tone: 'grey' }
  ]
};
