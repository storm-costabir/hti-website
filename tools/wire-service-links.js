/* ============================================================================
   wire-service-links.js  —  link the role-in-a-city pages in from the site
   ----------------------------------------------------------------------------
   WHY THIS EXISTS

   A new page nothing links to is a page Google crawls late and ranks badly.
   The pages from build-service-city-pages.js already link to each other and
   are linked from their city page, which is a closed loop. This adds the
   doors from the pages that actually carry the topic: SUPER points at
   restaurant staff training in Mumbai, HOTCAR at hotel staff training in
   Mumbai, and so on. The link sits on the page whose subject it is, so it
   reads as a genuine "nearer you" pointer and not as footer filler.

   One line, not a block. Someone reading about SUPER who is not in Mumbai
   should be able to skip it without noticing; someone who is in Mumbai
   should not miss it. It goes just above the subscribe block, the one spot
   every one of these pages has in common (wire-city-links.js uses it too),
   and above the FOOTER banner comment where a page has one.

   SAFE TO RE-RUN, AND IT UPDATES

   The line is wrapped in a marker. A page that already has one gets it
   replaced, so rewording LINKS below and running this again changes every
   page. Line endings follow each page, LF or CRLF.

     node tools/wire-service-links.js           # write
     node tools/wire-service-links.js --check   # report, change nothing
   ========================================================================== */

'use strict';

const fs = require('fs');
const path = require('path');
const { PAGES } = require('./service-city-data.js');

const ROOT = path.resolve(__dirname, '..');
const START = '<!-- @wire:service-links -->';
const END = '<!-- @end:service-links -->';
const ANCHOR = '<div data-subscribe';
const BANNER = '<!-- ============ FOOTER ============ -->';

/* page -> which role pages it points to, most relevant first */
const LINKS = {
  'super.html': ['restaurant-staff-training-mumbai'],
  'ramp.html': ['restaurant-staff-training-mumbai'],
  'support.html': ['restaurant-staff-training-mumbai'],
  'icedt.html': ['restaurant-staff-training-mumbai'],
  'a-la-class.html': ['restaurant-staff-training-mumbai'],
  'hotel-shot.html': ['hotel-staff-training-mumbai'],
  'fort.html': ['hotel-staff-training-mumbai'],
  'hotcar.html': ['hotel-staff-training-mumbai'],
  'mdp.html': ['hotel-staff-training-mumbai'],
  'kmt.html': ['kitchen-staff-training-mumbai', 'fssai-training-mumbai'],
  'fssai-training.html': ['fssai-training-mumbai', 'kitchen-staff-training-mumbai'],
  'fostac.html': ['fssai-training-mumbai'],
  'food-cost-calculator.html': ['kitchen-staff-training-mumbai'],
  'restaurants.html': ['restaurant-staff-training-mumbai', 'kitchen-staff-training-mumbai', 'fssai-training-mumbai'],
  'hotels.html': ['hotel-staff-training-mumbai', 'kitchen-staff-training-mumbai']
};

function line(slugs) {
  const bySlug = Object.fromEntries(PAGES.map(p => [p.slug, p]));
  const anchors = slugs.map(s => {
    const p = bySlug[s];
    if (!p) throw new Error(`no role page called ${s} in service-city-data.js`);
    /* mid-sentence, so "restaurant staff training in Mumbai" - but an
       acronym like FSSAI keeps its capitals */
    const text = p.h1.replace(/\b([A-Z])([a-z]+)\b/g, (w, a, b) => (w === p.city ? w : a.toLowerCase() + b));
    return `<a href="${s}.html" style="color:#b3141a;font-weight:700;text-decoration:underline;text-underline-offset:3px;">${text}</a>`;
  });
  const list = anchors.length === 1 ? anchors[0]
    : anchors.slice(0, -1).join(', ') + ' or ' + anchors[anchors.length - 1];
  return `${START}
  <p style="max-width:1160px;margin:0 auto;padding:26px 24px;font-size:16px;line-height:1.6;color:#3a332e;text-align:center;">Training in Mumbai? See ${list}.</p>
  ${END}
`;
}

function main() {
  const check = process.argv.includes('--check');
  let changed = 0;

  Object.entries(LINKS).forEach(([name, slugs]) => {
    const file = path.join(ROOT, name);
    const html = fs.readFileSync(file, 'utf8');
    const eol = html.includes('\r\n') ? '\r\n' : '\n';
    const block = line(slugs).replace(/\r?\n/g, eol);
    let next;

    const a = html.indexOf(START);
    if (a !== -1) {
      const b = html.indexOf(END, a);
      if (b === -1) throw new Error(`${name}: ${START} without ${END}`);
      /* replace from the marker to the end of the END line */
      const lineEnd = html.indexOf('\n', b) + 1;
      next = html.slice(0, a) + block + html.slice(lineEnd);
    } else {
      let at = html.indexOf(ANCHOR);
      if (at === -1) throw new Error(`${name}: no subscribe block to sit above`);
      const banner = html.lastIndexOf(BANNER, at);
      if (banner !== -1 && html.slice(banner + BANNER.length, at).trim() === '') at = banner;
      /* go in at the start of the anchor's line, indented like it */
      const lineStart = html.lastIndexOf('\n', at - 1) + 1;
      const indent = html.slice(lineStart, at);
      next = html.slice(0, lineStart) + indent + block + html.slice(lineStart);
    }

    if (next === html) return;
    changed++;
    if (check) { console.log(`  out of date: ${name}`); return; }
    fs.writeFileSync(file, next, 'utf8');
    console.log(`  ${name.padEnd(28)} -> ${slugs.join(', ')}`);
  });

  console.log(`\n${changed} page${changed === 1 ? '' : 's'} ${check ? 'out of date' : 'updated'}.`);
  if (check && changed) process.exit(1);
}

main();
