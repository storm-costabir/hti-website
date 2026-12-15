/* ============================================================================
   restyle-programme-pages.js  —  move a programme page onto the new layout
   ----------------------------------------------------------------------------
   WHY THIS EXISTS

   The fifteen programme pages (SUPER, RAMP, FORT, ...) share one template,
   pasted fifteen times. The redesign changes four parts of it, and doing
   that by hand fifteen times is how the copies drifted apart the first
   time. This rewrites those four parts from what is already on each page,
   so the words stay the page's own and only the layout changes:

   1. HERO. Rebuilt from the page's own pieces - the H1's acronym, the
      spelled-out acronym, the hero photo and the "Designed by" caption -
      plus two things from PAGES below: the plain-English line under the
      name, and one sentence on what the owner gets. Two buttons (Book Now,
      WhatsApp us), and the four fact boxes become one slim row with
      stroke-only icons (two of the old ones drew as white dots).
   2. The hero's long description paragraph is not dropped. It moves to the
      top of "Who is this program for?", where it reads as an introduction.
   3. "What will you learn": each numbered H3 becomes a card - icon, short
      title, one line of detail - split from the page's own text at its
      colon or dash. The list is an <ol>, so the order is still announced.
   4. The phone sticky bar becomes Book Now + WhatsApp + a small call button.

   It also links assets/programme.css and marks <body class="pg">, which is
   what scopes that stylesheet to converted pages only.

   WHAT IT LEAVES ALONE

   Testimonials, client logos, FAQs, the enquiry block, schema, <title> and
   meta description are not touched. The H1 keeps its order - searched
   phrase first, acronym second (see the note at the top of enquiry.css) -
   only the phrase changes, to the line in PAGES.

   Safe to run twice: a converted page is recognised and skipped.

     node tools/restyle-programme-pages.js super       # one page
     node tools/restyle-programme-pages.js             # every page in PAGES
   ========================================================================== */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

/* line   the plain-English line under the programme name; it becomes the
          H1's searched phrase, so it is written as the search would be
   result one sentence on what the owner gets - built only from what the
          programme page itself promises */
const PAGES = {
  super: {
    line: 'Waiter &amp; Restaurant Staff Training',
    result: 'Your waiters, stewards and captains learn to serve, sell and handle complaints to one standard, so walk-in guests come back as regulars.'
  },

  /* The other fourteen (2026-12-15). Each line is the page's H1 phrase as
     it already was, so no page's searched phrase changes; each result
     says in one sentence what that page's own description promises. */
  support: {
    line: 'Pre-Opening Restaurant Team Training',
    result: 'Your new restaurant team is trained in its job and soft skills before opening day, and aligned with your mission, values and culture.'
  },
  icedt: {
    line: 'Counter Executive Training',
    result: 'Your servers and counter executives are trained in counter service and suggestive selling.'
  },
  icare: {
    line: 'Customer Service Training for Restaurants',
    result: 'Your team learns to build strong relationships with customers and turn every interaction into a memorable experience.'
  },
  vow: {
    line: 'Customer Experience Training',
    result: 'Your customer care team learns to impress guests, handle complaints and deliver a WOW experience.'
  },
  ramp: {
    line: 'Restaurant Operations &amp; Management Training',
    result: 'Your restaurant managers learn the technical skills to manage staff, operations, finance and marketing.'
  },
  'hotel-shot': {
    line: 'Hotel Staff Training',
    result: 'Your hotel team upgrades its skills and knowledge in guest service and hotel operations.'
  },
  hotcar: {
    line: 'Hotel Housekeeping Training',
    result: 'Your housekeeping team learns to maintain guestrooms and common areas systematically, efficiently and defect-free.'
  },
  fort: {
    line: 'Hotel Front Office Training',
    result: 'Your receptionists learn to run front office operations smoothly and take the initiative in upselling, branding, sales and marketing.'
  },
  kmt: {
    line: 'Kitchen Management Training',
    result: 'Your kitchen staff are trained in hygiene, cost control, portion control and kitchen management.'
  },
  cup: {
    line: 'Caretaker Training for Villas &amp; Homestays',
    result: 'Your caretakers learn professional service without losing the homely touch they naturally provide.'
  },
  class: {
    line: 'Grooming &amp; Communication Training',
    result: 'Your people refine their image, grooming, communication and social behaviour, personally and professionally.'
  },
  post: {
    line: 'Pantry Operations Training',
    result: 'Your pantry staff learn order taking, refreshment service and guest handling, for efficient, defect-free pantry service.'
  },
  top: {
    line: 'Office Support Staff Training',
    result: 'Your peons and office boys learn better behaviour, manners and F&amp;B service skills.'
  },
  mdp: {
    line: 'Management Development Training',
    result: 'Managers who rose through the ranks learn to move from doing the work to getting it done: using resources well, thinking strategically and leading the team.'
  }
};

/* ------------------------------------------------------------------ icons --
   Stroke-only, 24x24, drawn in currentColor. Feather-style shapes. */
const I = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  people: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  trend: '<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  tray: '<path d="M3 18h18"/><path d="M5 18a7 7 0 0 1 14 0"/><path d="M12 8V6"/><path d="M10 6h4"/>',
  users: '<circle cx="12" cy="7" r="3"/><circle cx="5" cy="10" r="2.2"/><circle cx="19" cy="10" r="2.2"/><path d="M7 21v-2a5 5 0 0 1 10 0v2"/><path d="M1.5 20v-1a3.5 3.5 0 0 1 4.5-3.3"/><path d="M22.5 20v-1a3.5 3.5 0 0 0-4.5-3.3"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  rupee: '<path d="M6 3h12M6 8h12M6 3c6 0 8 2.5 8 5s-2 5-8 5l9 8"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  drop: '<path d="M12 2.7l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M17 6l3 3M15 8l2 2"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'
};
const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[name]}</svg>`;

/* The first rule whose words appear in a learning point picks its icon.
   Ordered from specific to general. */
const ICON_RULES = [
  [/team ?building|fun/, 'spark'],
  [/complain|problem|conflict|resolv/, 'shield'],
  [/upsell|sales|selling|revenue|cross-sell/, 'trend'],
  [/communicat|conversation|telephone|phone/, 'chat'],
  [/types of guests|guest needs|identify/, 'users'],
  [/teamwork|collaboration|staff management|team management|motivat|leadership/, 'flag'],
  [/equipment|servic(e|ing) guests|art of servic/, 'tray'],
  [/sop|systems|process|operations|workflow/, 'list'],
  [/cost|financ|budget|profit/, 'rupee'],
  [/time|resource/, 'clock'],
  [/hygien|clean|food safety|contamina/, 'drop'],
  [/check(ing)? guests in|check-in/, 'key'],
  [/menu|recipe|cuisine|learning/, 'book'],
  [/strateg|decision/, 'target'],
  [/first impression|guest experience|customer service|excellence/, 'star']
];
function iconFor(text) {
  const t = text.toLowerCase();
  const hit = ICON_RULES.find(([re]) => re.test(t));
  return hit ? hit[1] : 'check';
}

/* The four facts. Labels are the page's own; only the icon is chosen. */
function factIcon(label) {
  const l = label.toLowerCase();
  if (/hour|day|week/.test(l)) return 'clock';
  if (/person|session/.test(l)) return 'people';
  if (/job/.test(l)) return 'tool';
  if (/soft/.test(l)) return 'chat';
  return 'check';
}

// ---------------------------------------------------------------------------

function between(html, startRe, endStr, from = 0, what) {
  const m = startRe.exec(html.slice(from));
  if (!m) throw new Error(`could not find ${what}`);
  const a = from + m.index;
  const b = html.indexOf(endStr, a + m[0].length);
  if (b === -1) throw new Error(`could not find the end of ${what}`);
  return { a, b: b + endStr.length, text: html.slice(a, b + endStr.length) };
}

const squash = (s) => s.replace(/\s+/g, ' ').trim();

/* "1. Title: detail"  ->  { title, detail, bonus } */
function splitPoint(raw) {
  let t = squash(raw).replace(/^\d+\.\s*/, '');
  let bonus = false;
  const b = t.match(/^BONUS\b[^:]*:\s*/i);
  if (b) { bonus = true; t = t.slice(b[0].length); }
  /* drop the decorative emoji the bonus line carries */
  t = t.replace(/\s*&#1\d{5};\s*/g, ' ').trim();
  const m = t.match(/^(.+?)(?::\s+|\s+&ndash;\s+|\s+–\s+|\s+—\s+)(.+)$/);
  return m ? { title: m[1], detail: m[2], bonus } : { title: t, detail: '', bonus };
}

function convert(slug, data) {
  const file = path.join(ROOT, `${slug}.html`);
  let html = fs.readFileSync(file, 'utf8');
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  /* work in LF, write back in the page's own ending */
  html = html.replace(/\r\n/g, '\n');
  if (html.includes('<body class="pg">')) return `${slug}.html already converted`;

  /* ---- read the old hero ---- */
  const hero = between(html, /<section class="super-hero">/, '</section>', 0, 'the hero');
  const h = hero.text;
  const acr = (h.match(/<span class="pe-h1-acr">([\s\S]*?)<\/span>/) || [])[1];
  if (!acr) throw new Error(`${slug}: no acronym in the H1`);
  let expansion = squash((h.match(/<p class="(?:super-sub|hero-program-subtitle)">([\s\S]*?)<\/p>/) || [])[1] || '');
  let desc = squash((h.match(/<p class="super-desc">([\s\S]*?)<\/p>/) || [])[1] || '');
  const extra = expansion.match(/^(.+?\.)\s+([A-Z].+)$/);
  if (extra) { expansion = extra[1].replace(/\.$/, ''); desc = (extra[2] + ' ' + desc).trim(); }
  if (!expansion) throw new Error(`${slug}: no spelled-out programme name in the hero`);
  const labels = [...h.matchAll(/<span class="stat-label">([^<]*)<\/span>/g)].map(m => squash(m[1]));
  if (labels.length !== 4) throw new Error(`${slug}: expected 4 fact labels, found ${labels.length}`);
  let img = (h.match(/<img[\s\S]*?\/?>/) || [])[0];
  if (!img) throw new Error(`${slug}: no hero image`);
  /* the photo is the likely LCP element: give it priority, drop the inline
     sizing the new stylesheet now does, and drop decoding="async" and any
     lazy loading, which only delay the paint of an above-the-fold image */
  img = squash(img).replace(/\s(?:style|decoding|loading)="[^"]*"/g, '').replace('<img ', '<img fetchpriority="high" ');
  /* In the new layout the photo is big enough to become the Largest
     Contentful Paint, so it should be no heavier than it needs to be. If a
     <name>-hero.webp exists beside it (760px wide, made with
     tools/resize-image.js <src> 760 <out> --fit --quality 0.72) use that,
     with its real size so the box is still reserved. */
  const src = (img.match(/src="([^"]+)"/) || [])[1];
  const heroFile = src && src.replace(/\.(webp|jpe?g|png|avif)$/, '-hero.webp');
  if (heroFile && fs.existsSync(path.join(ROOT, heroFile))) {
    const { w, h: h2 } = require('./build-city-pages.js').jpegSize(path.join(ROOT, heroFile));
    img = img.replace(`src="${src}"`, `src="${heroFile}"`)
      .replace(/width="\d+"/, `width="${w}"`).replace(/height="\d+"/, `height="${h2}"`);
  }
  const designed = (h.match(/<div class="designed-by">[\s\S]*?<\/div>\s*<\/div>/) || [])[0];
  if (!designed) throw new Error(`${slug}: no "Designed by" block`);

  const wa = (html.match(/https:\/\/wa\.me\/917738060902\?text=[^"]+/) || [])[0];
  if (!wa) throw new Error(`${slug}: no programme WhatsApp link to reuse`);

  /* ---- the new hero ---- */
  const facts = labels.map(l => `          <li><span class="pg-ico">${svg(factIcon(l))}</span>${l}</li>`).join('\n');
  const newHero = `<section class="pg-hero" data-pg-hero>
    <div class="pg-hero-inner">
      <div class="pg-hero-text">
        <p class="pg-expansion">${expansion}</p>
        <h1><span class="pe-h1-lead">${data.line}</span> <span class="pe-h1-acr">${acr}</span></h1>
        <p class="pg-result">${data.result}</p>
        <div class="pg-actions">
          <a href="#enquire" class="pg-btn pg-btn-book">Book Now</a>
          <a href="${wa}" class="pg-btn pg-btn-wa" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.48-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.87 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.28.17-1.41-.07-.13-.27-.2-.57-.35z"/><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.25-8.24a8.19 8.19 0 0 1 5.82 2.42 8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23z"/></svg> WhatsApp us</a>
        </div>
      </div>

      <div class="pg-hero-media">
        ${img}
        ${designed.replace(/\n\s*/g, ' ')}
      </div>

      <!-- full width under both columns: one row of four needs more room
           than the text column has -->
      <ul class="pg-facts" aria-label="Programme at a glance">
${facts}
      </ul>
    </div>
  </section>`;
  html = html.slice(0, hero.a) + newHero + html.slice(hero.b);

  /* ---- the description moves to the top of "Who is this program for?" ---- */
  if (desc) {
    const whoHead = /(<h2 class="section-head">Who is this program for\?<\/h2>)/;
    if (!whoHead.test(html)) throw new Error(`${slug}: no "Who is this program for?" heading to put the description under`);
    html = html.replace(whoHead, `$1\n    <p class="pg-intro">${desc}</p>`);
  }

  /* ---- what you will learn ----
     Hotel SHOT covers every department, so its points sit in a fold-out
     list per department (.learn-section .accordion). That already reads
     well, so a page laid out that way keeps it and skips the cards. */
  let points = [];
  if (!html.includes('<div class="learn-list">') && html.includes('<div class="learn-section">')) {
    /* keep the accordion as it is */
  } else {
  const list = between(html, /<div class="learn-list">/, '\n    </div>\n', 0, 'the learn list');
  points = [...list.text.matchAll(/<h3>([\s\S]*?)<\/h3>/g)].map(m => splitPoint(m[1]));
  if (!points.length) throw new Error(`${slug}: no learning points found`);
  const cards = points.map(p => `      <li>
        <span class="pg-ico">${svg(iconFor(p.title + ' ' + p.detail))}</span>
        <div>
          ${p.bonus ? '<span class="pg-bonus">Bonus</span>\n          ' : ''}<h3>${p.title}</h3>${p.detail ? `\n          <p>${p.detail}</p>` : ''}
        </div>
      </li>`).join('\n');
  html = html.slice(0, list.a) + `<ol class="pg-learn">\n${cards}\n    </ol>\n` + html.slice(list.b);
  }

  /* ---- phone sticky bar ---- */
  const bar = between(html, /<div class="pe-bar">/, '</div>', 0, 'the sticky bar');
  const waSvg = (bar.text.match(/<svg viewBox="0 0 24 24" fill="currentColor"[\s\S]*?<\/svg>/) || [])[0];
  const telSvg = (bar.text.match(/<svg viewBox="0 0 24 24" fill="none"[\s\S]*?<\/svg>/) || [])[0];
  if (!waSvg || !telSvg) throw new Error(`${slug}: sticky bar icons not found`);
  html = html.slice(0, bar.a) + `<div class="pe-bar pg-bar">
    <a class="pg-bar-book" href="#enquire">Book Now</a>
    <a class="pe-bar-wa" href="${wa}" target="_blank" rel="noopener">${waSvg} WhatsApp</a>
    <a class="pe-bar-tel" href="tel:+917738060902" aria-label="Call +91 77380 60902">${telSvg} Call us</a>
  </div>` + html.slice(bar.b);

  /* ---- stylesheet and scope ---- */
  const css = '<link rel="stylesheet" href="assets/enquiry.css" />';
  if (!html.includes(css)) throw new Error(`${slug}: enquiry.css link not found`);
  html = html.replace(css, css + '\n  <link rel="stylesheet" href="assets/programme.css" />');
  if (!html.includes('<body>')) throw new Error(`${slug}: plain <body> tag not found`);
  html = html.replace('<body>', '<body class="pg">');

  html = html.replace(/\r?\n/g, eol);
  fs.writeFileSync(file, html, 'utf8');
  return `${slug}.html converted: ${points.length ? points.length + ' learning points' : 'department accordion kept'}, facts: ${labels.join(' / ')}`;
}

function main() {
  const want = process.argv.slice(2);
  const slugs = want.length ? want : Object.keys(PAGES);
  slugs.forEach(s => {
    if (!PAGES[s]) throw new Error(`no entry for "${s}" in PAGES - add its line and result first`);
    console.log('  ' + convert(s, PAGES[s]));
  });
}

try { main(); } catch (e) { console.error(e.message); process.exit(1); }
