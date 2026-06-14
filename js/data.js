/* ============================================================
   DealLens — sample data (fictional only)
   The front end NEVER computes the score; it receives it and
   maps score -> state/color. Scores & breakdowns are server-truth.
   ============================================================ */

/* shared private offer page (rendered per-account in the deal room) */
const OFFER = {
  title: 'SEO Growth Partnership',
  summary:
    'A senior, retained search partnership built to compound organic demand over two ' +
    'quarters — technical foundation, editorial authority, and conversion lift, run by a ' +
    'dedicated pod. This room is private to your account and updates in real time.',
  roi: [
    { k: '+247%', label: 'Projected organic traffic', sub: 'over 6 months', accent: 'teal' },
    { k: '8.0×',  label: 'Projected return on spend', sub: 'blended, 12 months', accent: 'sky' },
    { k: '30d',   label: 'To first ranked wins',      sub: 'priority keyword set', accent: 'teal' },
  ],
  pricing: [
    {
      id: 'growth', name: 'Growth', price: '$4,800', cadence: '/ 6 mo',
      blurb: 'Foundation + momentum for a focused keyword set.',
      points: ['Technical SEO foundation', 'Editorial: 4 pieces / mo', 'Monthly reporting room', 'Quarterly strategy review'],
      featured: false,
    },
    {
      id: 'leadership', name: 'Leadership', price: '$11,500', cadence: '/ 12 mo',
      blurb: 'Category leadership with a guaranteed performance floor.',
      points: ['Everything in Growth', 'Editorial: 10 pieces / mo', 'Digital PR + link authority', 'Guaranteed traffic floor', 'Dedicated strategist + Slack'],
      featured: true, ribbon: 'Most viewed',
    },
  ],
  cases: [
    { name: 'B2B SaaS — payments', stat: '+312% MQLs', sub: '9 months, organic-led' },
    { name: 'Regional fintech', stat: '#1 for 18 terms', sub: 'from page 3 in 2 quarters' },
    { name: 'Healthcare network', stat: '6.4× pipeline', sub: 'attributed to organic' },
  ],
  scope: [
    { phase: 'Weeks 1–2', title: 'Audit & architecture', detail: 'Crawl, log-file review, IA & priority keyword map.' },
    { phase: 'Weeks 3–8', title: 'Foundation build', detail: 'Technical fixes, core landing pages, first editorial wave.' },
    { phase: 'Month 3+',  title: 'Authority & compounding', detail: 'Digital PR, link velocity, conversion experiments.' },
  ],
};

/* the four deals */
const DEALS = [
  {
    id: 'northwind',
    company: 'Northwind Pharma',
    short: 'Northwind',
    industry: 'Pharmacy retail',
    score: 92, state: 'HOT', live: true, identified: true, anonymous: false,
    identity: {
      label: 'IDENTIFIED',
      source: [
        'resolved via IP · corporate ISP',
        'Tbilisi, GE · 3rd visit today',
        'matched account: Northwind Pharma',
      ],
    },
    note: 'Engagement scored from visits, dwell time, pricing focus, recency & source quality.',
    breakdown: [
      { f: 'Viewed offer page', v: 30 },
      { f: 'Viewed pricing', v: 20 },
      { f: '≥ 3 sessions', v: 15 },
      { f: '≥ 8 pageviews', v: 10 },
      { f: 'Returning (multi-day)', v: 10 },
      { f: 'Organic + UTM source', v: 7 },
    ],
    journey: [
      { t: '2 days ago · 09:14', title: 'Opened the deal room', sub: 'Organic search · desktop' },
      { t: '2 days ago · 09:16', title: 'Read Projected ROI', dwell: '3m 12s', sub: 'Scrolled all 3 KPI cards' },
      { t: '2 days ago · 09:21', title: 'Opened Pricing — Leadership tier', dwell: '2m 04s', peak: true },
      { t: 'Yesterday · 18:42', title: 'Returned, re-read Pricing', dwell: '1m 47s', peak: true },
      { t: 'Today · 11:08', title: 'Returned again — 4th pricing view', sub: 'Viewing now · live', live: true, peak: true },
      { t: '—', title: 'Approved the offer', skip: true },
    ],
    close: {
      headline: 'Call within the hour, lead with Leadership.',
      body: 'Northwind viewed Pricing 4× and returned today — intent is peaking now. Call within the hour, lead with the Leadership tier, and reference the guaranteed traffic floor to close the value gap.',
      chips: [{ label: 'Call now', primary: true }, { label: 'Send Leadership one-pager' }],
    },
    replay: { scrollDepth: 96, time: '7m 03s', device: 'Desktop · Chrome', rage: true,
      events: ['Reading ROI projections', 'Reached Pricing', 'Hovering the Leadership tier', 'Rage click ×3 on Leadership', 'Re-read guaranteed floor'] },
  },
  {
    id: 'meridian',
    company: 'Meridian Bank',
    short: 'Meridian',
    industry: 'Banking',
    score: 64, state: 'WARM', live: false, identified: true, anonymous: false,
    identity: {
      label: 'IDENTIFIED',
      source: [
        'resolved via IP · corporate ISP',
        'Tbilisi, GE · 2nd visit this week',
        'matched account: Meridian Bank',
      ],
    },
    note: 'Engagement scored from visits, dwell time, content focus, recency & source quality.',
    breakdown: [
      { f: 'Viewed offer page', v: 30 },
      { f: 'Deep case-study read', v: 14 },
      { f: '≥ 3 sessions', v: 10 },
      { f: 'Returning (multi-day)', v: 10 },
      { f: 'Pricing not reached', v: 0 },
    ],
    journey: [
      { t: '4 days ago · 14:02', title: 'Opened the deal room', sub: 'Direct link · desktop' },
      { t: '4 days ago · 14:05', title: 'Read Executive summary', dwell: '1m 22s' },
      { t: '4 days ago · 14:09', title: 'Read Case studies closely', dwell: '4m 38s', peak: true },
      { t: '2 days ago · 10:30', title: 'Returned, re-read Case studies', dwell: '2m 11s' },
      { t: '—', title: 'Reached Pricing', skip: true },
      { t: '—', title: 'Approved the offer', skip: true },
    ],
    close: {
      headline: "Don't quote yet — build the case.",
      body: 'Meridian read case studies closely but never reached Pricing. Don\u2019t quote yet — send the case-study one-pager plus a 90-second Loom walking the closest analog, then re-share the room to pull them to Pricing.',
      chips: [{ label: 'Send case-study one-pager', primary: true }, { label: 'Record a Loom' }],
    },
    replay: { scrollDepth: 58, time: '8m 11s', device: 'Desktop · Safari', rage: false,
      events: ['Reading Executive summary', 'Reached Case studies', 'Re-reading fintech result', 'Scrolled back up', 'Closed without Pricing'] },
  },
  {
    id: 'caspian',
    company: 'Caspian Telecom',
    short: 'Caspian',
    industry: 'Telecom',
    score: 38, state: 'COLD', live: false, identified: true, anonymous: false,
    identity: {
      label: 'IDENTIFIED',
      source: [
        'resolved via IP · mobile carrier',
        'Tbilisi, GE · 1st visit',
        'matched account: Caspian Telecom',
      ],
    },
    note: 'Engagement scored from visits, dwell time, depth, recency & source quality.',
    breakdown: [
      { f: 'Viewed offer page', v: 30 },
      { f: 'Single short session', v: 8 },
      { f: 'Bounced before Pricing', v: 0 },
      { f: 'Mobile, low dwell', v: 0 },
    ],
    journey: [
      { t: '6 days ago · 21:47', title: 'Opened the deal room', sub: 'Mobile · 40s session' },
      { t: '6 days ago · 21:47', title: 'Skimmed Executive summary', dwell: '0m 28s' },
      { t: '6 days ago · 21:48', title: 'Bounced at Scope & timeline', sub: 'Left without Pricing', peak: false },
      { t: '—', title: 'Reached Pricing', skip: true },
      { t: '—', title: 'Returned', skip: true },
    ],
    close: {
      headline: 'Re-engage in ~1 week, keep nurturing.',
      body: 'Caspian gave a 40-second mobile session and bounced at Scope. Don\u2019t push now — re-engage in about a week with a tight 90-second video tailored to telecom, and keep them in a light nurture.',
      chips: [{ label: 'Snooze 7 days', primary: true }, { label: 'Send 90-sec video' }],
    },
    replay: { scrollDepth: 31, time: '0m 40s', device: 'Mobile · Chrome', rage: false,
      events: ['Opened on mobile', 'Skimmed summary', 'Quick scroll', 'Reached Scope', 'Bounced'] },
  },
  {
    id: 'anon',
    company: 'Unidentified visitor',
    short: 'Anonymous',
    industry: 'Anonymous · warm',
    score: 71, state: 'WARM', live: false, identified: false, anonymous: true,
    identity: {
      label: 'ANONYMOUS',
      source: [
        'public link · no form yet',
        'resolved via IP · corporate network',
        'Tbilisi, GE · viewing pricing repeatedly',
      ],
    },
    note: 'Engagement scored from visits, dwell time, pricing focus & source quality. Identity pending.',
    breakdown: [
      { f: 'Viewed offer page', v: 30 },
      { f: 'Viewed pricing (repeat)', v: 20 },
      { f: '≥ 3 sessions', v: 15 },
      { f: 'Corporate network', v: 6 },
      { f: 'No identity captured', v: 0 },
    ],
    journey: [
      { t: '3 days ago · 16:20', title: 'Opened via public link', sub: 'No form · corporate IP' },
      { t: '3 days ago · 16:24', title: 'Viewed Pricing', dwell: '1m 58s', peak: true },
      { t: 'Yesterday · 09:11', title: 'Returned, viewed Pricing again', dwell: '2m 22s', peak: true },
      { t: 'Today · 08:50', title: 'Viewed Pricing — 3rd time', dwell: '1m 30s', peak: true },
      { t: '—', title: 'Submitted identity form', skip: true },
    ],
    close: {
      headline: 'Trigger an identity nudge to capture the contact.',
      body: 'A corporate network in Tbilisi is viewing pricing repeatedly with no form yet — high intent, no name. Trigger an in-room identity nudge to capture the contact before they go cold, then watch the live session.',
      chips: [{ label: 'Trigger identity nudge', primary: true }, { label: 'Watch live' }],
    },
    replay: { scrollDepth: 74, time: '6m 10s', device: 'Desktop · Edge', rage: false,
      events: ['Landed on offer', 'Jumped to Pricing', 'Compared both tiers', 'Lingered on Leadership', 'Left without form'] },
  },
];

/* score -> state mapping (UI maps color/state only) */
function stateOf(score) {
  if (score >= 60) return 'HOT';
  if (score >= 40) return 'WARM';
  return 'COLD';
}
function stateClass(state) {
  return state === 'HOT' ? 'hot' : state === 'WARM' ? 'warm' : 'cold';
}
function stateColor(state) {
  return state === 'HOT' ? 'var(--hot)' : state === 'WARM' ? 'var(--amber)' : 'var(--cold)';
}

if (typeof window !== 'undefined') { window.DEALS = DEALS; window.OFFER = OFFER;
  window.stateOf = stateOf; window.stateClass = stateClass; window.stateColor = stateColor; }
