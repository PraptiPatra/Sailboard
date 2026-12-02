/* v8 data: 12 months of figures (for monthly / quarterly / LTM views), highlights on the key
 * figures, which gaps are numbers vs information, the company summary written from the
 * Sailboard company-intro prompt, and the sources behind each Overview section. Fictional data. */
(function (D) {
  /* ---- 12 months: Nov 25 – Oct 26. Jul–Oct values are unchanged from earlier versions. ---- */
  D.periods = ['Nov 25', 'Dec 25', 'Jan 26', 'Feb 26', 'Mar 26', 'Apr 26', 'May 26', 'Jun 26', 'Jul 26', 'Aug 26', 'Sep 26', 'Oct 26'];
  var V = {
    A: [9800, 10600, 11300, 11900, 13100, 14000, 15200, 16600, 18200, 19900, 21400, 23600],
    B: [9400, 9700, 9500, 9300, 9600, 9450, 9700, 9750, 9800, 9650, 9900, 10100],
    D: [0.088, 0.098, 0.103, 0.107, 0.123, 0.131, 0.148, 0.165, 0.182, 0.200, 0.222, 0.257],
    F: [31, 31, 30, 30, 29, 29, 28, 28, 27, 26, 24, 23],
    G: [8, 9, 9, 10, 11, 11, 12, 13, 14, 15, 17, 18]
  };
  /* Excel formulas, written with the row refs; the app swaps refs for real cell addresses. */
  var XL = { C: 'A*B/10000000', E: '100*D/C', H: 'C/G' };
  D.databook.forEach(function (r) { if (V[r.k]) r.vals = V[r.k]; if (XL[r.k]) r.xl = XL[r.k]; });

  /* Indian financial year. Nov–Dec 25 is a partial Q3 FY26; Oct 26 is a partial Q3 FY27. */
  D.quarters = [
    { label: 'Q3 FY26 · Nov–Dec', idx: [0, 1], partial: true },
    { label: 'Q4 FY26 · Jan–Mar', idx: [2, 3, 4] },
    { label: 'Q1 FY27 · Apr–Jun', idx: [5, 6, 7] },
    { label: 'Q2 FY27 · Jul–Sep', idx: [8, 9, 10] },
    { label: 'Q3 FY27 · Oct only', idx: [11], partial: true }
  ];
  /* LTM view: the last twelve months, and the last three months annualised for comparison. */
  D.ltm = [
    { label: 'LTM · Nov 25–Oct 26', idx: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
    { label: 'Last 3 months × 4 · Aug–Oct', idx: [9, 10, 11], annualise: 4 }
  ];

  /* ---- Highlights: what stands out, what could be better, what to stress-test ---- */
  D.highlightTypes = [
    { id: 'strong', name: 'Stands out', desc: 'Numbers an investor will like. Lead with these.' },
    { id: 'improve', name: 'Could be better', desc: 'Weak against plan or peers. Have the explanation ready.' },
    { id: 'stress', name: 'Stress-test', desc: 'Could break under diligence. Check before they go in the pack.' }
  ];
  D.highlights = {
    A: { tone: 'strong', why: 'Bookings grew every month for twelve months.' },
    C: { tone: 'strong', why: 'GMV is up about 2.6× in a year, roughly 8–10% a month.' },
    H: { tone: 'strong', why: 'Partners book more as they mature: GMV per partner keeps rising.' },
    E: { tone: 'improve', why: 'About ₹1 kept per ₹100 booked, against 4–5% in the FY27 plan and ~4% for MakeMyTrip after marketing.' },
    F: { tone: 'improve', why: 'Falling, but almost a quarter of fintech GMV is still paid in reward points.' },
    G: { tone: 'stress', why: 'The deck says 18. Today\'s call may say 22. Agree the month-end count before it is quoted.' },
    I: { tone: 'stress', why: 'Not disclosed. If three partners drive most GMV, the growth story weakens.' },
    J: { tone: 'stress', why: 'Not captured. Without it nobody can say whether growth makes or burns money.' }
  };

  /* ---- Gaps that are numbers (data points) vs everything else (information) ---- */
  D.dataPointGaps = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g10'];
  D.gapFeeds = { g1: 'Key figures · GMV by vertical', g2: 'Key figures · row E (Net take rate)', g3: 'Key figures · row I (Top-3 partner share)', g4: 'Activation (CAC proxy)', g5: 'Key figures · row J (Contribution margin)', g6: 'AI-agent channel', g7: 'Platform efficiency', g8: 'Market size', g10: 'Partner growth forecast' };

  /* Deal items that are still missing become "pending information" actionables. */
  D.infoFromDeal = [
    { id: 'i-val', k: 'Valuation expectation', detail: 'Not shared yet. Ask privately with Meera before the take-rate conversation.', team: 'founders' },
    { id: 'i-cap', k: 'Existing investors & cap table', detail: 'The cap table is not in the Data Hub, so the round structure cannot be described.', team: 'finance' },
    { id: 'i-ins', k: 'Instrument', detail: 'Assumed equity Series A. Confirm, and whether any debt or notes convert in this round.', team: 'founders' },
    { id: 'i-use', k: 'Use of funds split', detail: 'The deck lists hotel supply, partner integrations and a finance hire, with no split.', team: 'founders' }
  ];

  /* ---- Company summary, written with the Sailboard company-intro prompt ---- */
  D.summaryPrompt = 'Write a single-paragraph company summary for [COMPANY].\n\nSources: use the uploaded material as the primary source. Use the internet to fill gaps or add context, preferring the company\'s own website, filings, and credible news coverage. Where the two conflict, go with the uploaded material and note the discrepancy after the paragraph.\n\nThis paragraph is the first thing a reader sees about the company. A numbers snapshot sits directly below it, so do not include figures here; focus on explaining the business.\n\nCover these four points, in this order, as one connected paragraph:\n1. What they do and for whom: one clear sentence a non-specialist would understand.\n2. How they do it, and who they depend on: the operating model, plus any critical dependency.\n3. How they make money.\n4. How they differ from the obvious alternatives.';
  D.summary = {
    text: 'Waypoint is neutral travel infrastructure that lets banks, fintechs and, increasingly, AI assistants sell flights and hotels to their own customers. Through one integration (an embedded journey, an API or an MCP server) it supplies the booking flow, fare rules, payments and post-booking servicing such as refunds and changes, while the partner keeps the customer relationship. It relies on supply it does not own: most flights come through two consolidators, SkyConsol and TripBank, which can also sell to banks directly, while hotels are spread across bed banks and a growing set of direct contracts. It earns a margin on every booking made through its partners and shares part of it with them; some fintech bookings are paid for with the partner\'s reward points. Unlike MakeMyTrip or Expedia Partner Solutions, it runs no consumer travel brand, so it never competes with the platforms it powers.',
    discrepancy: 'The website says Waypoint is merchant of record for every partner. The platform walkthrough (uploaded) says it is merchant of record for only some, so the paragraph does not claim it.',
    sources: ['d1', 'r1', 'r3', 'r2', 'r5'],
    assumed: 'Points 3 and 4 were cut off in the shared prompt. They are inferred from the OnArrival example: how they make money, and how they differ from the obvious alternatives.'
  };

  /* ---- One sources list per Overview section, shown at the end of the section ---- */
  D.sectionSources = {
    mandate: ['r2'], deal: ['r2', 'd1'], company: ['d1', 'r1'], team: ['r1', 'r2', 'r3'],
    competitors: ['r4', 'r5', 'r6', 'r7'], metrics: ['r8', 'd1', 'r4'], valuechain: ['r3', 'r5', 'r8'],
    flags: ['r1', 'r2', 'r3', 'r4', 'r8'], narrative: ['r1', 'r2', 'r3', 'r8', 'd1'], meetings: ['r2', 'r3']
  };
})(window.SB_DATA);
