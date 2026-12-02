/* v7 data: the afternoon session happens today, and rules the demo transcript parser uses to
 * (a) answer open gaps and (b) spot numbers that contradict earlier sources. Fictional data. */
(function (D) {
  D.meetings.forEach(function (m) { if (m.id === 'm3') m.date = 'Today · 2:00 pm'; });
  D.calendar.forEach(function (m) { if (m.id === 'm3') { m.date = 'Today · Fri 27 Nov · 2:00 pm'; m.when = 'today'; } });

  /* Answers: a transcript line that closes an open information gap. */
  D.answerRules = [
    { gap: 'g3', re: /top\s*(?:three|3)\s*partners?[^\n]*?(\d+(?:\.\d+)?)\s*%/i, val: function (m) { return m[1] + '% of GMV from the top 3 partners'; } },
    { gap: 'g10', re: /bank[^\n]*?(\d+)\s*months?/i, val: function (m) { return 'Bank ~' + m[1] + ' months to go live'; } },
    { gap: 'g4', re: /(\d+(?:\.\d+)?)\s*%\s*of\s*a\s*partner'?s\s*MAU/i, val: function (m) { return m[1] + '% of partner MAU book in 90 days'; } }
  ];

  /* Conflicts: a transcript number that disagrees with an earlier source. */
  D.conflictRules = [
    { id: 'partners', metric: 'Live partners', team: 'sales', re: /(\d+)\s+live\s+partners/i, unit: '',
      prev: { value: '18', doc: 'd1', loc: 'Deck p.8', match: /^p\.8/, also: 'Metrics table · row G (Live partners) · Oct 26 = 18 · Data room' },
      differs: function (v) { return +v !== 18; },
      question: function (v) { return 'Today\'s call said ' + v + ' live partners; the deck and data room say 18 (October). Is ' + v + ' the end-November count? Please share month-end partner counts for October and November.'; } },
    { id: 'rewards', metric: 'Reward-funded share of fintech GMV', team: 'growth', re: /rewards?[^\n]*?(\d+(?:\.\d+)?)\s*%\s*of\s*fintech/i, unit: '%',
      prev: { value: '~25%', doc: 'r8', loc: 'Data room · take-rate workbook', match: /reward/i, also: 'Metrics table · row F · Oct 26 = 23%' },
      differs: function (v) { return Math.abs(+v - 23) > 5; },
      question: function (v) { return 'Today\'s call said rewards are about ' + v + '% of fintech GMV; the data room shows ~23–27% (Jul–Oct). Did the share drop in November, or is it measured differently? Please share the monthly split.'; } }
  ];
})(window.SB_DATA);
