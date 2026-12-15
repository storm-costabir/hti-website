/* ============================================================================
   add-footer-cities.js  —  a "Where We Train" column in every page's footer
   ----------------------------------------------------------------------------
   WHY THIS EXISTS
   Until 2026-12-15 the ten city pages were linked from every page by the
   Locations panel in the menu. The menu became plain buttons that day, so
   the cities moved here: one footer column, next to "Programs", on every
   page that has one. Search engines treat a footer link much like a menu
   link, so the city pages keep a link from the whole site.

   It also puts "All Programmes" at the top of the Programs column.

   HOW TO RUN
     node tools/add-footer-cities.js           # add to every page missing it
     node tools/add-footer-cities.js --check   # list pages without it

   Safe to run twice: a page that already has the column is left alone. The
   city list comes from tools/city-data.js, like everything else city-shaped.
   Line endings are kept as each file has them.
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const { CITIES } = require('./city-data.js');
const CHECK = process.argv.includes('--check');
const MARK = 'data-footer-cities';

/* the Programs column: <div class="footer-col"> <h4>Programs</h4> links </div> */
const COL = /(<div class="footer-col">\s*<h4>Programs<\/h4>)(\s*)([\s\S]*?)(\s*<\/div>)/;

let changed = 0, current = 0, skipped = [];
fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).forEach(f => {
  const file = path.join(ROOT, f);
  const html = fs.readFileSync(file, 'utf8');
  if (!COL.test(html)) { skipped.push(f); return; }
  if (html.includes(MARK)) { current++; return; }
  if (CHECK) { console.log('missing: ' + f); changed++; return; }

  const nl = html.includes('\r\n') ? '\r\n' : '\n';
  const out = html.replace(COL, (m, open, gap, links, close) => {
    const abs = /href="\//.test(links);              // 404.html is served at any depth
    const p = u => (abs ? '/' : '') + u;
    const indent = gap.replace(/^[\r\n]+/, '');
    const colIndent = indent.replace(/  $/, '');
    const cities = CITIES.map(c => `${indent}<a href="${p(`hospitality-training-${c.slug}.html`)}">${c.city}</a>`).join(nl);
    return `${open}${gap}<a href="${p('programmes.html')}">All Programmes</a>${gap}${links}${close}${nl}` +
      `${colIndent}<div class="footer-col" ${MARK}>${nl}${indent}<h4>Where We Train</h4>${nl}${cities}${nl}${colIndent}</div>`;
  });
  fs.writeFileSync(file, out);
  changed++;
});

console.log(`${CHECK ? 'missing' : 'updated'}: ${changed}, already current: ${current}, no footer: ${skipped.length}${skipped.length ? ' (' + skipped.join(', ') + ')' : ''}`);
if (CHECK && changed) process.exit(1);
