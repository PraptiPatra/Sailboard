/* Data Hub documents, process gaps and onboarding config for the demo client.
 * All content is fictional. Document text is a short demo summary, not a real filing. */
(function (D) {
  D.banker.initial = 'A';

  D.docs = [
    { id: 'r8', title: 'Data room — take-rate workbook & FY27 plan', type: 'Financials', format: 'XLSX', source: 'Google Drive', added: '14 Nov 2026', by: 'Meera', status: 'Read',
      content: [
        'Monthly net take rate, Jan–Oct: averages 1.05% after partner share and payment fees. Servicing, tech and people costs are not allocated.',
        'FY27 plan, upside case: blended take of 4–5%. The plan assumes growth options (hotels direct, add-ons) at ~7% take.',
        'Hotel supply: no single aggregator above 10% of hotel bookings.',
        'Rewards: about a quarter of fintech-partner GMV in recent months was paid with reward points.',
        'Not in the workbook: GMV by vertical, partner count, contribution margin after servicing.'
      ] },
    { id: 'r2', title: 'Fundraising strategy overview', type: 'Call transcript', format: 'Transcript', source: 'Granola', added: '16 Nov 2026', by: 'Alex', status: '2 names unclear',
      content: [
        'Meera: target is ₹50–80 Cr. Longer-term ambition is a credible path to $80M GMV.',
        'Storyline principle: Waypoint is a neutral rail, never a travel brand. Keep the pitch simple for a layman.',
        'Partners mentioned: "NeoGlobal" (likely NeoPay — to confirm) and two other fintechs; names unclear in the recording.',
        'Action: Meera to share the master doc with GMV and take rate by vertical.'
      ] },
    { id: 'r3', title: 'Platform walkthrough', type: 'Call transcript', format: 'Transcript', source: 'Granola', added: '17 Nov 2026', by: 'Alex', status: 'Read',
      content: [
        'Rohan walked through the engines: fare-rule prediction, instant refunds, orchestration across suppliers and hotel mapping.',
        'Flights: 85–90% of bookings are fulfilled via SkyConsol and TripBank (stated verbally; needs a document).',
        'MCP server is live; agents can search, book, pay and request changes through it. Usage numbers to follow.',
        'Action: Rohan to share MCP usage and pooled-cache hit rate.'
      ] },
    { id: 'r1', title: 'Notes from the Middle Layer', type: 'Founder narrative', format: 'Link', source: 'Web', added: '15 Nov 2026', by: 'Alex', status: 'Read · endnotes skipped',
      content: [
        'Thesis: travel distribution splits into supply and customer acquisition. Whoever owns the customer should not have to become a travel company.',
        'Rail economics at scale: roughly 0.5–1.5% of GMV — "about 80¢ per $100 booked".',
        'AI agents shrink search but still need the seat, the payment and the fix; value moves to whoever holds those.'
      ] },
    { id: 'r4', title: 'MakeMyTrip filings — take, marketing, margins', type: 'Industry research', format: 'PDF', source: 'Web', added: '18 Nov 2026', by: 'Sailboard', status: 'Read',
      content: [
        'Revenue retained after marketing is roughly 1.8% of gross bookings; marketing and promotion run at ~5.6% of bookings.',
        'Revenue minus marketing is ~4%+ of bookings — the fair comparison for a partner-led rail.',
        'Operating margin ~1.82%; do not compare a rail take rate against this figure.'
      ] },
    { id: 'r5', title: 'TripBank — enterprise API & business mix', type: 'Industry research', format: 'PDF', source: 'Web', added: '18 Nov 2026', by: 'Sailboard', status: 'Read',
      content: [
        'TripBank operates as both a flight consolidator and a hotel bed bank.',
        'It offers an enterprise API, so it can sell directly to banks — supplier and competitor at once.'
      ] },
    { id: 'r6', title: 'Duffel — "one API for travel"', type: 'Competitor', format: 'Link', source: 'Web', added: '18 Nov 2026', by: 'Sailboard', status: 'Read',
      content: ['Positions itself as a single API for flights and stays. The first "why not X?" question investors will ask about Waypoint.'] },
    { id: 'r7', title: 'Expedia Partner Solutions — white-label for banks', type: 'Competitor', format: 'Link', source: 'Web', added: '19 Nov 2026', by: 'Sailboard', status: 'Not yet read',
      content: ['Sells white-label travel stores to banks and card issuers. Direct threat to the bank channel.'] },
    { id: 'r9', title: 'Booking Holdings — commentary on AI-agent bookings', type: 'Industry research', format: 'PDF', source: 'Web', added: '19 Nov 2026', by: 'Sailboard', status: 'Read',
      content: ['Agent-originated bookings are below 1% of volume today. Management frames agents as a long-term channel, not a near-term driver.'] }
  ];

  D.processGaps = [
    { id: 'p1', title: 'Master doc not received', detail: 'Requested on 16 Nov. Blocks GMV, take rate by vertical and partner concentration.', owner: 'meera', due: '20 Nov', status: 'Open',
      prep: ['Send a reminder with the exact fields needed', 'Offer a template if the founders do not have one'] },
    { id: 'p2', title: 'Afternoon sessions not recorded', detail: 'Sales, growth and market sessions are not in Granola yet, so nothing from them can be verified.', owner: 'dev', due: '24 Nov', status: 'Open',
      prep: ['Ask Dev to enable Granola for the session', 'Upload the transcript to the Data Hub afterwards'] },
    { id: 'p3', title: 'Founder questions not approved', detail: '12 drafted questions are waiting for banker approval before they go to Meera.', owner: null, due: '23 Nov', status: 'Open',
      prep: ['Review the questions in Overview → Questions to ask', 'Approve & send'] },
    { id: 'p4', title: 'Client profile not banker-approved', detail: 'The overview is a draft. Approve it once blocks 4 and 5 have data.', owner: null, due: '27 Nov', status: 'Open',
      prep: ['Check block 4 and 5 gaps are closed', 'Approve profile on the Overview page'] }
  ];

  D.connectors = [
    { id: 'drive', name: 'Google Drive', detail: 'Data room folders' },
    { id: 'granola', name: 'Granola', detail: 'Call transcripts tagged to the client' },
    { id: 'gmail', name: 'Gmail', detail: 'Threads with the client domain (read-only)' },
    { id: 'web', name: 'Public web', detail: 'Market, peers and news' }
  ];

  D.onboardingQuestions = [
    { id: 'side', q: 'What kind of mandate is this?', options: ['Fundraise', 'Sell-side M&A', 'Buy-side M&A', 'Debt'] },
    { id: 'stage', q: 'Where are you in the process?', options: ['Pitching', 'Mandate signed', 'Diligence', 'Marketing to investors'] },
    { id: 'contact', q: 'Who is your main contact at the client?', free: true, placeholder: 'Name and role' },
    { id: 'close', q: 'Target close or launch date?', free: true, placeholder: 'e.g. Q1 2027' }
  ];

  D.mandates[0].created = '14 Nov 2026';
  D.mandates[0].website = 'waypoint.example';
})(window.SB_DATA);
