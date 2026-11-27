# Sailboard Banker OS — v2 prototype

A working, clickable prototype of Sailboard as a **proactive banking copilot** rather than a static research dashboard. It runs on a **fictional, anonymised** sample mandate: Waypoint, an embedded-travel company raising ₹50–80 Cr. All client names, people and figures are made up.

There is no build step and there are no dependencies: plain HTML, CSS and JavaScript.

## Versions

| Version | Where | What |
|---|---|---|
| **v7 (latest, light + dark)** | [`v7/index.html`](v7/index.html) · [live](https://praptipatra.github.io/Sailboard/v7/) | One final action per actionable. Uploading a transcript closes the gaps it answers, and numbers that contradict earlier sources open a **Reconciliation** actionable with both sources side by side. Includes a [sample transcript](v7/samples/waypoint-afternoon-sessions-transcript.txt). The Data Hub no longer has a Status column |
| v6 | [`v6/index.html`](v6/index.html) · [live](https://praptipatra.github.io/Sailboard/v6/) | Fourth feedback round. Adds a light/dark toggle and groups the Overview into *Understand the business* vs *Ask the team*. Each scorecard dimension gets a "what the client says" view, and tailwinds/headwinds are rewritten in plain language. Also adds calendar meetings with notes capture, a first-cut narrative built from section instructions, and a reading list |
| v5 | [`v5/index.html`](v5/index.html) | A self-review of v4 against all feedback so far. Adds an *At a glance* summary, a Deal snapshot, Monthly/Quarterly metrics with a growth row, a competitor comparison, banker-adjusted scores and a team breakdown before questions are sent |
| v4 | [`v4/index.html`](v4/index.html) | Third feedback round: Overview is one page of collapsible sections, plus a scorecard, green and red flags, typed and editable questions tagged to teams, competitors and time-based metrics |
| v3 | [`v3/index.html`](v3/index.html) | Login → client list → new-client onboarding → client page with a left taskbar (Overview · Actionables · Data Hub) and a toggleable copilot panel on the right |
| v2 | [`index.html`](index.html) (root) | Light-mode copilot prototype, described below |

### v7: what changed

**One thing to do per actionable.** The Status and "Verify against…" dropdowns and the "Mark answered" button are gone. Each actionable has a single primary action:

| Actionable | The one action |
|---|---|
| Information gap, clarifying question | **Upload transcript** |
| Meeting prep | **Upload meeting transcript** |
| Meeting with no transcript | **Add notes** |
| Founder questions pending | **Review & send questions** |
| Profile not approved | **Approve profile** |
| Other process gaps | **Mark done** |
| Reconciliation | **Pick the number** for the data pack: transcript, previous source, or both (different dates) |

**Transcripts are parsed on upload, wherever they come in** (an actionable or the top-bar "Append to Data Hub"):
- The actionable you uploaded from closes.
- Any open gap the transcript answers closes too, showing the value found and the exact line.
- Any number that contradicts an earlier source creates a new **Reconciliation** actionable. It shows:
  - the new value and quote from the transcript, side by side with the previous value and quote from its source (deck page or data room);
  - both documents, scrolled to the highlighted line;
  - a clarifying question, added automatically to Overview → Questions and tagged to the right team.
- A summary banner lists what was closed, answered and flagged.

**Try it.** Open **Actionables → Prep: Afternoon sessions → Upload meeting transcript** and upload [`v7/samples/waypoint-afternoon-sessions-transcript.txt`](v7/samples/waypoint-afternoon-sessions-transcript.txt) (there's also a download link in the panel). It closes the prep and answers three gaps: top-3 partner share 58%, bank sales cycle ~5 months, and activation 2.1% of MAU. It also flags two conflicts:
- **Live partners:** 22 in the call vs 18 on deck p.8.
- **Reward-funded share:** ~10% in the call vs ~23–27% in the data room.

The parser is a rule-based demo of what a reasoning model would do.

**Data Hub:** the Status column is removed.

### v6: what changed (fourth round of feedback)

| Feedback | v6 change |
|---|---|
| Light and dark mode | A **theme toggle** in the left taskbar and on the sign-in page. The choice is remembered. |
| Group sections: what needs the team vs what the banker reads; put Understanding and Competition together | The Overview is split into two groups. **Understand the business** holds mandate, company, team, scorecard, then **Competitors right after it**, then metrics, value chains, flags, narrative and reading. **Ask the team** holds deal items to confirm, questions and meetings. A header toggle jumps between them and shows how many items need input. |
| Parse the deck and other materials into sections; keep "information as given by the client" in one place | Each scorecard dimension opens on **What the client says**: facts parsed from the deck, data room and call transcripts, each with its exact source (for example *Deck p.3*). **Our analysis** is a separate tab. A fictional client deck is added to the Data Hub so the sources resolve. |
| Tailwinds and headwinds should be first principles; hard to follow | Every tailwind, headwind and dimension summary is **rewritten in plain words**, explaining how the money or the risk actually works. |
| With email and calendar connected, list upcoming and past meetings; ask for notes when Granola has no transcript | New **Meetings** section (Google Calendar added as a connector). Upcoming meetings link to their prep. Past meetings show the Granola transcript or *No transcript found → Add notes*. Notes are saved to the Data Hub, and a matching actionable closes automatically. |
| Codify a first-cut narrative, section by section | New **Narrative (first cut)** section covering Problem, Insight, Solution, Why now, Traction, Business model, Moat, Team and The ask. Each part is drafted from a **banker-written instruction**, cites its sources and flags what input it still needs. Both the draft and the instruction are editable, and there's a **Copy narrative** button. |
| Reading section: sector earnings, recent comparable raises, competitor news, sector reports | New **Reading** section with those four categories. Items already in the Data Hub link straight to the document. The rest are marked *To fetch* for the Public web connector; they are placeholders, not invented sources. |

Saurabh's whiteboard visualisation could not be read from here, because its contents live in the whiteboard's shared data rather than the page, so it isn't reflected yet. Everything is still fictional demo data.

### v5: what changed (gaps in v4, checked against all feedback so far)

| Feedback it builds on | v5 change |
|---|---|
| Vineet: "see a summary on top and get into details if I'd like" | **At a glance** card at the top of the Overview: a one-line thesis plus tiles for latest GMV with month-on-month growth, net take rate, scorecard average, flags and questions to send. Clicking a tile opens its section in place, and must-have gaps are listed under the tiles. |
| Mohit: "focus on the information we need in the overview" | New **Deal snapshot** section covering raise, instrument, use of funds, timeline, valuation expectation, existing investors and cap table, and founder ambition. Each item is marked *Confirmed*, *To confirm* or *Missing*. Onboarding now asks for deal size. |
| Prapti's notes: "Metrics: time based, Excel version" | **Monthly / Quarterly** toggle (Indian financial year). Flows are summed, levels use the average or latest value, and ratios are recomputed from the quarter's totals. A partial quarter is labelled as such. Adds a **GMV growth** row (C ÷ prior C − 1). The CSV export follows the selected view. |
| Vineet: competitors feed benchmarks; banker can add/modify | **Competitors** is now a comparison table: overlap with the client, an editable **threat** level, and how many metrics each competitor feeds benchmarks to. |
| Scorecard is agent-drafted; banker adjusts | An adjusted score shows a ✎ marker and *Agent drafted X/10*, with **Reset**. |
| Questions tagged to teams | The approve-and-send bar shows **who it goes to** before sending, e.g. "Founders 4 · Finance 4 · Tech 3". |
| Copilot | New prompts: *Summarise the deal* and *How fast is GMV growing?* |

The scorecard dimensions are still the assumed list from v4, and Saurabh's sample overview is still pending. The deal terms are fictional.

### v4: what changed (third round of feedback)

**Onboarding**
- The client and mandate questions (type, stage, target date, main contact) now come first, with founder name and LinkedIn.
- The free-text box moved to the last step and is renamed **Additional details / notes**.
- You can **suggest a custom connector**. It appears as "Requested" and becomes an actionable.
- You can add **competitors** (optional). They can be edited later and drive the benchmarks.

**Overview: one page, every section collapsible.** Each section shows a one-line summary when closed and expands in place, with no redirects or pop-ups.
1. **Mandate goal**, with the additional notes.
2. **Company overview**: a 1–2 line description (editable), the website link and the founders' LinkedIn (editable).
3. **Team & founders**: founder profiles, founder-market fit scores, and the teams that questions get tagged to.
4. **Understanding the business** is now a vertical **scorecard** (x/10 per dimension, adjustable by the banker). Each dimension opens into:
   - **Tailwinds**, each with a *So what*;
   - **Headwinds**, each with *Mitigants*;
   - **Open questions**, which replace "Investor will ask" and "Gaps to close".
5. **Green flags & red flags.**
6. **Questions**: Type comes first and the question second, with filters by type and team. Each question expands to show what it's about and its supporting evidence. Questions are **editable** and **tagged to teams**, not individual people.
7. **Competitors**: add, remove or modify them. Benchmarks are pulled for the competitors listed here.
8. **Metrics & benchmarks**: a **monthly, spreadsheet-style table** with references and formulas (A × B = C) instead of bars. Each row expands to show its definition, a worked calculation, any source conflicts and industry benchmarks. There's a **Download for Excel (.csv)** button.
9. **Value chains**: unchanged.

**Actionables & Data Hub**
- Docs on the right-hand panel link straight to the file. The doc page shows **"Mark reviewed & return"** and **Back**, so you land back on the actionable, and it tracks how many of its docs you've reviewed.
- **Append document to Data Hub** is one static button in the top bar on every client page.

**Assumptions and open items**
- The scorecard dimensions are inferred from a cropped screenshot (only *Competition* and *Business model* were visible). They are Team & founder-market fit, Market, Product & technology, Traction, Competition, Business model, Moat & defensibility, and Financials & unit economics, minus *Narrative*. Swap them once Vineet shares the banker grid.
- Waiting on Saurabh's sample overview (ApniBus / OnArrival) to validate what information the Overview must surface.
- All numbers, founder backgrounds and LinkedIn details are fictional demo data.

### v3: what changed (second round of feedback)

- **Journey.** Login, then the client list (with a *Created on* column), then **New client** on the right. The new-client drawer runs the onboarding loop in three steps:
  1. Name, website, mandate goal (banker brief) and files to upload.
  2. Connectors.
  3. Pop-up questions.

  Submitting creates the client and redirects to its page.
- **Left taskbar.** Overview, Actionables and Data Hub. **Right:** the agent copilot, which you can open or close at any time. It has a greeting, suggested asks and a chat box.
- **Overview.** The current profile, kept as-is. People moved into Overview, along with the company profile **questions to ask** (tag to a person, then approve and send). Gaps are split into **Information gaps** and **Process gaps**. Value chains, Metrics and Diligence are sub-tabs.
- **Actionables.** A simplified, filterable table (Information gaps / Process gaps / Clarifying questions / Meeting prep). Each item opens to show its owner, docs to read, questions to ask, a meeting prep checklist, clarifying questions and **Append document to Data Hub**.
- **Verification loop.** An answer only counts once a **meeting transcript** confirms it. *Mark answered* sets the item to *Awaiting transcript*. Picking an existing transcript or uploading one appends the transcript to the Data Hub and marks the item *Verified*.
- **Data Hub.** Every document uploaded to date, with filters for type and source, search, and an *Added on* column. Click any document to see its content. Uploaded `.txt`, `.md` and `.csv` files show their text; other formats are registered but have no preview in this demo.

Sign-in is demo-only: any email works, no password is needed, and all state stays in the browser's `localStorage` under its own key (`sailboard-v3-state`).

## Run it

- **Locally:** open `index.html` in a browser, or serve the folder:
  ```
  python -m http.server 8000
  ```
  Then visit http://localhost:8000.
- **GitHub Pages:** go to Settings → Pages, set Source to `main` / root, and the app is served at `https://<user>.github.io/Sailboard/`.

State (checklists, gap statuses, question tags, read markers) is saved in your browser's `localStorage`. To reset it, clear site data.

## What changed from v1 (feedback → implementation)

| Feedback | v2 |
|---|---|
| **Homepage:** cluttered; should be minimal like Claude/Rogo, with a clear starting point and progressive navigation | Home is now one prompt box with suggested asks and three starting cards (next meeting prep, continue profile, new mandate), plus a quiet mandate list. Detailed workflows sit one level down, in the client workspace's left nav (Understand → Prepare → Decide). |
| **Client Overview:** better hierarchy and expandable sections | The one-liner comes first, then a KPI strip, then the five "Understanding the business" blocks as an accordion. Each block shows a one-line summary and progress. When expanded, it shows What's true · So what · Investor will ask · Gaps to close · Read to go deeper · Who to ask. Expand/collapse all is available. The snapshot is collapsed by default. |
| **Source Grid:** proactive, not a repository | **Prep & gaps** has four parts. *Meeting prep* auto-generates a checklist for the next meeting from open gaps, follow-ups, unverified numbers and relevant reading, and suggests questions for the people in the room. *Who to speak to* maps every open gap to the POC who can close it. *Gaps tracker* tracks each gap as open/requested/received. *Follow-ups* are grouped by meeting. The original materials table lives in a tab. |
| **Value Chain:** one linear map can't capture multiple verticals | There are now separate chains for Flights, Hotels, Add-ons and the AI-agent channel. A connected view aligns Waypoint as the common layer and shows the cross-segment links (a supplier in two chains, shared partners, agents reusing supply), which are clickable to highlight. Each segment view has its own advantage, weakness and threat. |
| **Metrics Grid:** Statista-like, with benchmarks, peer comparisons, filters, grouping and methodology | Filters cover category, status and relevance, plus benchmark filters for industry, business model and geography. There's search, and metrics can be grouped by category or relevance. Each metric expands to *What it measures / Why it matters / How it's calculated* and a peer comparison bar chart against MMT, Booking, rail economics and others. |
| **Research & Sources:** organisation and "what to read next" | A ranked *Read next* list is weighted toward blocks with open gaps and people you're about to meet. Each item shows time-to-read, why to read it and which insight it supports. An *Insight → evidence* map shows the sources behind each block. Items can be marked read or unread. |
| **People Tagging:** link POCs to responsibilities, questions and follow-ups | Each person card shows what they're responsible for, the gaps they can close, questions tagged to them and their meeting follow-ups. Questions can be re-tagged with `@person` from Diligence, and the change shows up on the person's card. |
| **Overall:** proactive copilot | The ask box (home and every page) answers from the workspace: meeting prep, what we don't know, take-rate dispute, who to speak to, what to read. It also lists related insights, metrics, gaps, people and sources. A *Copilot · next best step* card on Overview points at the next meeting. Approving founder questions automatically marks linked gaps as *requested*. |

## Important caveats

- **Demo data.** Everything is in `assets/data.js`. The copilot is rule-based and searches that data; it doesn't call an LLM.
- **Benchmarks.** Peer values taken from the v1 research (MMT ~1.8% retained, ~5.6% marketing, ~4%+ revenue minus marketing; Booking agent bookings <1%) are labelled with their source. Any value marked **"Indicative · verify"** (striped bar) is a placeholder for a licensed benchmark feed. Don't use those values in client material.
- **Inferred chain.** The Add-ons value chain is inferred and flagged "confirm with Meera".

## Structure

```
index.html          entry point
assets/data.js      mandate data (blocks, gaps, people, metrics, chains, sources)
assets/app.js       router, views, copilot, interactions
assets/styles.css   design system
```
