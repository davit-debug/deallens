# DealLens — prototype

**A private B2B deal room that turns every shared proposal into live buyer intelligence.**

Instead of emailing a proposal as a PDF (a black box), a seller uploads their offer to a
private, branded deal room and shares a single link. Every visitor's behavior is tracked, the
session is recorded (Microsoft Clarity), and an engine resolves the visitor's company from IP,
stitches their journey, scores buyer intent 0–100, and tells the rep the exact next move to
raise close rate.

DealLens fuses three things into one tool for SMBs and agencies:
- a digital sales / deal room,
- visitor de-anonymization (company resolution from IP),
- intent scoring.

## Pages

This is a static, multi-file front-end prototype. Open any page directly in a browser.

| File | What it is |
| --- | --- |
| `index.html` | Marketing landing page (the main entry point). |
| `DealLens-Flagship.html` | Richer flagship landing — live signal ticker, intent sparkline, AI close move. |
| `app.html` | The cockpit: 3-pane deal-rooms list + private deal room + intelligence panel, with Loaded / Loading / Empty / Error states. |
| `buyer.html` | The buyer's view of a deal room, with a GDPR consent banner. Shows **no** intelligence — a clean offer only. |

Supporting assets live in `js/` and `styles/`. The lens/aperture brand mark is in `favicon.svg`.

## Run it

Open `index.html` in a browser. No build step, no server required (any static host works).

It is also deploy-ready for **GitHub Pages** served from a subpath: all links and asset paths
are relative, and an empty `.nojekyll` file is included so Pages serves every file as-is.

## Theming

Five accent themes (Aperture / Iceline / Aurora / Ultraviolet / Royal) plus a Dark / Cream
mode toggle. The selection persists in `localStorage`.

## Note

This is a **prototype** with **fictional sample data**. Sample companies (Northwind Pharma,
Meridian Bank, Caspian Telecom, "Unidentified visitor") and demo prices ($4,800 / $11,500) are
all invented for demonstration. No real client data is used. Unknown metrics are marked
`[confirm]`.
