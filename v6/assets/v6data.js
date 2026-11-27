/* v6 data: client deck, "what the client says" facts per dimension, plain-language
 * tailwinds/headwinds, calendar meetings, first-cut narrative and a reading list.
 * Everything here is fictional demo data for the sample client "Waypoint". */
(function (D) {
  /* Client's own pitch deck (fictional), so extracted facts have a source to point at. */
  D.docs.unshift({ id: 'd1', title: 'Waypoint — investor deck (Nov 2026)', type: 'Pitch deck', format: 'PDF', source: 'Upload', added: '14 Nov 2026', by: 'Meera', status: 'Read · parsed',
    content: [
      'p.3 — Market: "Indian travel is a $50B+ market; most of it is still booked offline or through online travel agencies."',
      'p.4 — Distribution: "Banks and fintechs reach 300M+ users who already trust them with payments."',
      'p.6 — Product: "One integration for flights, hotels and add-ons, with instant refunds."',
      'p.7 — Integration: embedded app, API / MCP, or self-serve.',
      'p.8 — Traction: "₹23.8 Cr GMV in October, ~10% month-on-month, 18 live partners."',
      'p.9 — Positioning: "The only neutral rail — we never compete with our partners for the customer. Servicing is our moat: instant refunds, merchant of record, 24×7 desk."',
      'p.10 — Business model: "Revenue is margin on each booking, shared with the partner. Net take rate 1.05% today; FY27 target 4–5%."',
      'p.11 — Team: "Meera, Founder & CEO — 8 years in travel distribution. Rohan, CTO — built booking systems at scale. Team of 42, 60% engineering."',
      'p.12 — The ask: "Raising ₹50–80 Cr to reach $80M GMV."'
    ] });

  D.connectors.splice(3, 0, { id: 'calendar', name: 'Google Calendar', detail: 'Upcoming and past meetings with the client' });

  /* What the client's own materials say, per scorecard dimension (parsed, not our analysis). */
  D.clientFacts = {
    team: [{ t: 'Meera, Founder & CEO — 8 years in travel distribution. Rohan, CTO — built booking systems at scale.', doc: 'd1', loc: 'Deck p.11' }, { t: 'Team of 42, of which 60% are engineers.', doc: 'd1', loc: 'Deck p.11' }],
    market: [{ t: 'Indian travel is a $50B+ market; most of it is still booked offline or through online travel agencies.', doc: 'd1', loc: 'Deck p.3' }, { t: 'Banks and fintechs reach 300M+ users who already trust them with payments.', doc: 'd1', loc: 'Deck p.4' }, { t: 'Travel distribution splits into supply and customer acquisition; the customer owner shouldn\'t have to become a travel company.', doc: 'r1', loc: 'Founder essay' }],
    product: [{ t: 'One integration for flights, hotels and add-ons, with instant refunds.', doc: 'd1', loc: 'Deck p.6' }, { t: 'Partners can integrate three ways: embedded app, API / MCP, or self-serve.', doc: 'd1', loc: 'Deck p.7' }, { t: 'An MCP server is live; AI agents can search, book, pay and request changes.', doc: 'r3', loc: 'Call, 17 Nov' }],
    traction: [{ t: '₹23.8 Cr GMV in October, ~10% month-on-month.', doc: 'd1', loc: 'Deck p.8' }, { t: '18 live partners.', doc: 'd1', loc: 'Deck p.8' }, { t: 'Monthly bookings and ticket size for Jul–Oct.', doc: 'r8', loc: 'Data room' }],
    competition: [{ t: '"The only neutral rail — we never compete with our partners for the customer."', doc: 'd1', loc: 'Deck p.9' }, { t: '85–90% of flights are fulfilled via SkyConsol and TripBank.', doc: 'r3', loc: 'Call, 17 Nov' }],
    model: [{ t: 'Revenue is margin on each booking, shared with the partner.', doc: 'd1', loc: 'Deck p.10' }, { t: 'About a quarter of fintech-partner GMV is paid with reward points.', doc: 'r8', loc: 'Data room' }],
    moat: [{ t: '"Servicing is our moat: instant refunds, merchant of record, 24×7 desk."', doc: 'd1', loc: 'Deck p.9' }, { t: 'Hotel mapping across suppliers is built in-house.', doc: 'r3', loc: 'Call, 17 Nov' }],
    financials: [{ t: 'Net take rate 1.05% today; FY27 target 4–5%.', doc: 'd1', loc: 'Deck p.10' }, { t: 'Net revenue of ₹0.26 Cr in October.', doc: 'r8', loc: 'Data room' }, { t: 'Raising ₹50–80 Cr to reach $80M GMV.', doc: 'd1', loc: 'Deck p.12' }]
  };

  /* Tailwinds / headwinds rewritten from first principles, in plain words. */
  var plain = {
    team: { tail: [{ t: 'Meera wrote the company\'s core idea herself and has worked on both sides of selling travel.', so: 'She knows where the money sits in a booking, so her pitch will hold up under questions.' }, { t: 'Rohan built the hard parts himself: refunds, changes and fixing broken bookings.', so: 'The part that is hardest to copy is owned by the team, not a vendor.' }],
      head: [{ t: 'The company changed direction a few times before landing here.', mit: 'Show each change as a step towards today\'s model, with what it taught them.' }, { t: 'There is no finance lead.', mit: 'Put a finance hire in the use of funds; the banker team keeps the numbers until then.' }] },
    market: { tail: [{ t: 'A travel app spends about ₹5–6 of every ₹100 booked just to win the customer (MakeMyTrip spends ~5.6%).', so: 'Banks and fintechs already have the customer, so selling travel through them skips that cost. That saving is Waypoint\'s edge.' }, { t: 'More people now book travel inside bank and card apps.', so: 'Demand is moving to exactly the places Waypoint plugs into.' }],
      head: [{ t: 'Nobody agrees how big the market is: estimates run from $23B to $56B.', mit: 'Size it from the bottom up: partner users × share who book × average booking value.' }] },
    product: { tail: [{ t: 'Waypoint predicts fare rules and refunds money instantly when a trip changes.', so: 'These are features a bank can advertise to its own customers.' }, { t: 'AI assistants can already book through Waypoint (via its MCP server).', so: 'If AI booking takes off, Waypoint is plugged in at no extra cost.' }],
      head: [{ t: 'Very few trips are booked by AI assistants today (under 1% at Booking.com).', mit: 'Pitch AI as an extra option, not the reason to invest.' }] },
    traction: { tail: [{ t: 'Monthly bookings value went from ₹17.8 Cr in July to ₹23.8 Cr in October.', so: 'That is about 10% growth a month. If it holds, the $80M ambition is reachable.' }, { t: 'Partners grew from 14 to 18 over the same months.', so: 'Growth comes from adding partners, not from one big account.' }],
      head: [{ t: 'We don\'t know how much depends on the top few partners.', mit: 'Ask for the top-3 partners\' share of bookings; if it is high, show signed partners in the pipeline.' }, { t: 'We don\'t know how many of a partner\'s users actually book.', mit: 'Ask for partner users × booking rate; it is the closest thing to customer acquisition cost.' }] },
    competition: { tail: [{ t: 'Waypoint never sells travel under its own name.', so: 'Banks don\'t have to worry that it will steal their customers.' }],
      head: [{ t: '85–90% of flights come from two suppliers, and those suppliers can also sell to banks directly.', mit: 'Show that Waypoint routes across many suppliers and handles the after-booking work they don\'t.' }, { t: 'Expedia already sells ready-made travel stores to banks.', mit: 'Win on Indian supply, refunds and a better revenue share for the partner.' }] },
    model: { tail: [{ t: 'A partner can plug in three ways: inside its app, through an API, or self-serve.', so: 'Small and large partners can both join without custom work.' }],
      head: [{ t: 'About a quarter of fintech bookings are paid with reward points, not cash.', mit: 'Report cash bookings separately and show each partner\'s reward budget.' }, { t: 'Hotels limit how cheaply their rooms can be sold in public.', mit: 'Confirm with hotel suppliers that a bank app counts as a closed group.' }] },
    moat: { tail: [{ t: 'After a trip is booked, someone has to handle refunds, changes and complaints, and partners don\'t want to.', so: 'The more trips a partner runs through Waypoint, the harder it is to switch away.' }],
      head: [{ t: 'Duffel already offers one API for flights and stays.', mit: 'Answer with after-booking service, Indian supply and acting as merchant of record.' }] },
    financials: { tail: [{ t: 'Out of every ₹100 booked, Waypoint keeps about ₹1.05 today, up from ₹1.02 in July.', so: 'It is moving the right way; more hotels in the mix would raise it.' }],
      head: [{ t: 'Keeping ~₹1 per ₹100 booked means $80M of bookings is only about $0.8M of revenue.', mit: 'Banker-only: agree with Meera how the plan gets to ₹4–5 per ₹100.' }, { t: 'We don\'t know what each booking costs to service.', mit: 'Ask for support and refund cost per booking.' }] }
  };
  var plainSummary = {
    team: 'Founders who have sold travel from both sides; the CTO built the hardest part himself.',
    market: 'Travel apps spend heavily to win customers; banks already have them. That gap is the opportunity.',
    product: 'The hard part is handling refunds and changes after booking, and Waypoint does that.',
    traction: 'Bookings are growing about 10% a month; we don\'t yet know how concentrated they are.',
    competition: 'Its biggest suppliers could sell to banks directly, and Expedia already does.',
    model: 'Waypoint earns a small cut of every booking and shares part of it with the partner.',
    moat: 'The more trips a partner runs through Waypoint, the harder it is to leave.',
    financials: 'Keeps about ₹1 per ₹100 booked today; how it gets to ₹4–5 is not yet explained.'
  };
  D.dimensions.forEach(function (d) { if (plain[d.id]) { d.tail = plain[d.id].tail; d.head = plain[d.id].head; } if (plainSummary[d.id]) d.summary = plainSummary[d.id]; });

  /* Calendar view (demo dates relative to late Nov 2026). */
  D.meetings.forEach(function (m) { if (m.id === 'm3') m.date = 'Mon 30 Nov · 2:00 pm'; if (m.id === 'm4') m.date = 'Wed 2 Dec · 11:00 am'; });
  D.calendar = [
    { id: 'm3', title: 'Afternoon sessions · sales, growth & market', date: 'Mon 30 Nov · 2:00 pm', when: 'upcoming', with: ['dev', 'isha'] },
    { id: 'm4', title: 'Take-rate conversation (banker only)', date: 'Wed 2 Dec · 11:00 am', when: 'upcoming', with: ['meera'] },
    { id: 'm5', title: 'Partner pipeline walkthrough', date: 'Thu 26 Nov · 4:00 pm', when: 'past', with: ['dev'], transcript: null },
    { id: 'm2', title: 'Platform walkthrough', date: 'Tue 17 Nov · 11:00 am', when: 'past', with: ['rohan'], transcript: 'r3' },
    { id: 'm1', title: 'Fundraising strategy overview', date: 'Mon 16 Nov · 3:00 pm', when: 'past', with: ['meera'], transcript: 'r2' }
  ];
  D.emailThreads = 3;

  /* First-cut narrative: each section follows a banker-written instruction. */
  D.narrative = [
    { id: 'problem', title: 'Problem', how: 'In two sentences, name who has the pain and what it costs them today. Use the founder\'s words where possible.', draft: 'Banks and fintechs want to offer travel to customers they already have, but doing it in-house means becoming a travel company: supplier contracts, refunds and support. Most give up, or bolt on a white-label store that earns them little.', sources: ['d1', 'r1'], status: 'Drafted' },
    { id: 'insight', title: 'Insight', how: 'State the non-obvious belief behind the company in one line.', draft: 'Whoever owns the customer shouldn\'t have to own travel. Supply and customer acquisition can be split, with a neutral rail in the middle.', sources: ['r1'], status: 'Drafted' },
    { id: 'solution', title: 'Solution', how: 'Describe what the product does for the partner, not the technology.', draft: 'Waypoint plugs into a partner\'s app and runs everything after the "Book" button — inventory, payment, refunds and support — under the partner\'s brand.', sources: ['d1', 'r3'], status: 'Drafted' },
    { id: 'whynow', title: 'Why now', how: 'Why can this work now and not five years ago? Cite one external shift.', draft: 'Travel demand is moving into bank and card apps, and AI assistants are starting to book for users. Both need a neutral rail underneath.', sources: ['r9', 'd1'], status: 'Drafted' },
    { id: 'traction', title: 'Traction', how: 'Lead with the single strongest number, then the trend. Use verified numbers only.', draft: 'Monthly GMV grew from ₹17.8 Cr to ₹23.8 Cr between July and October (about 10% a month) across 18 live partners.', sources: ['r8', 'd1'], status: 'Needs input', need: 'Top-3 partner share of GMV' },
    { id: 'model', title: 'Business model', how: 'Explain how a ₹100 booking becomes revenue, step by step.', draft: 'On every ₹100 booked, Waypoint keeps about ₹1.05 after sharing margin with the partner and paying fees. The plan raises this to ₹4–5 through hotels and direct supply.', sources: ['r8', 'd1'], status: 'Needs input', need: 'Take rate by vertical (the bridge)' },
    { id: 'moat', title: 'Moat', how: 'What gets stronger with every partner added?', draft: 'Each partner routes its refunds, changes and complaints through Waypoint. The servicing layer and supplier mapping compound and are costly to rebuild.', sources: ['r3', 'd1'], status: 'Drafted' },
    { id: 'team', title: 'Team', how: 'Why are these founders the ones to win? One line each.', draft: 'Meera has worked on both the supply and the partner side of travel. Rohan built the servicing engine that is the moat.', sources: ['d1'], status: 'Drafted' },
    { id: 'ask', title: 'The ask', how: 'Amount, what it buys, and the milestone it reaches.', draft: 'Raising ₹50–80 Cr to add direct hotel supply, more partner integrations and a finance lead, reaching a credible path to $80M GMV.', sources: ['d1', 'r2'], status: 'Needs input', need: 'Valuation expectation and use-of-funds split' }
  ];

  /* Reading list (Saurabh's four categories). "To fetch" items are filled by the Public web connector. */
  D.reading = [
    { id: 'earnings', title: 'Latest sector earnings', why: 'How listed peers make money and what investors reward right now.', items: [
      { t: 'MakeMyTrip — take rate, marketing and margins', doc: 'r4' },
      { t: 'Booking Holdings — commentary on AI-agent bookings', doc: 'r9' },
      { t: 'TripBank — latest quarterly results', fetch: true },
      { t: 'Listed card issuers — travel and rewards spend disclosures', fetch: true }] },
    { id: 'raised', title: 'Similar startups that raised recently', why: 'Comparable rounds, valuations and how they told their story.', items: [
      { t: 'Embedded-travel and travel-API startups funded in the last 3 years (India and global)', fetch: true },
      { t: 'B2B2C fintech-distribution startups that raised a Series A', fetch: true }] },
    { id: 'news', title: 'Key competitor announcements', why: 'What investors will have read before the meeting.', items: [
      { t: 'Expedia Partner Solutions — white-label for banks', doc: 'r7' },
      { t: 'Duffel — product positioning', doc: 'r6' },
      { t: 'TripBank — enterprise API and direct-to-bank deals', doc: 'r5' },
      { t: 'New bank / card travel-store launches in India', fetch: true }] },
    { id: 'reports', title: 'Sector reports', why: 'Market size and trends to anchor the narrative.', items: [
      { t: 'India online travel market report (latest)', fetch: true },
      { t: 'AI agents in travel booking — industry outlook', fetch: true }] }
  ];
})(window.SB_DATA);
