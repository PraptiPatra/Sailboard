# Sailboard Banker OS — v2 prototype

A working, clickable prototype of Sailboard as a **proactive banking copilot** rather than a static research dashboard. It runs on a **fictional, anonymised** sample mandate: Waypoint, an embedded-travel company raising ₹50–80 Cr. All client names, people and figures are made up.

There is no build step and there are no dependencies: plain HTML, CSS and JavaScript.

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
