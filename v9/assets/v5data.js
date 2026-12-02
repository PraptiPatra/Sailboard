/* v5 data: deal snapshot, richer competitors, quarter definitions. Fictional demo data. */
(function (D) {
  D.deal = [
    { k: 'Raise', v: '₹50–80 Cr', status: 'Confirmed', doc: 'r2' },
    { k: 'Instrument', v: 'Equity, Series A', status: 'To confirm', doc: null },
    { k: 'Use of funds', v: 'Direct hotel supply, more partner integrations, a finance hire', status: 'To confirm', doc: 'r2' },
    { k: 'Timeline', v: 'Close by Q1 2027', status: 'Confirmed', doc: 'r2' },
    { k: 'Valuation expectation', v: 'Not shared yet. Ask privately with Meera.', status: 'Missing', doc: null },
    { k: 'Existing investors & cap table', v: 'Cap table not in the Data Hub', status: 'Missing', doc: null },
    { k: 'Founder ambition', v: 'Credible path to $80M GMV', status: 'Confirmed', doc: 'r2' }
  ];
  D.competitorsDefault = [
    { name: 'MakeMyTrip', kind: 'OTA', geo: 'India', overlap: 'Consumer travel; benchmark for take rate and marketing spend', threat: 'Low' },
    { name: 'TripBank', kind: 'Bed bank / consolidator', geo: 'India', overlap: 'Key supplier that can also sell direct to banks', threat: 'High' },
    { name: 'Duffel', kind: 'Travel API', geo: 'Global', overlap: 'One API for flights and stays; the "why not X?" question', threat: 'Medium' },
    { name: 'Expedia Partner Solutions', kind: 'White-label', geo: 'Global', overlap: 'White-label travel stores for banks and card issuers', threat: 'High' }
  ];
  /* Indian financial year: Jul–Sep = Q2 FY27, Oct–Dec = Q3 FY27 (only Oct so far). */
  D.quarters = [
    { label: 'Q2 FY27 · Jul–Sep', idx: [0, 1, 2] },
    { label: 'Q3 FY27 · Oct only', idx: [3], partial: true }
  ];
})(window.SB_DATA);
