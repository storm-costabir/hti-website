/* ============================================================================
   sync-nav.js  —  one menu, copied onto every page from a single master
   ----------------------------------------------------------------------------
   WHY THIS EXISTS

   The site is flat HTML with no build step, so the navbar is pasted into
   every page - 93 of them as this is written. Changing one menu item used to
   mean 93 hand edits, and the copies drifted: by 2026-12 there were 23
   different versions, most of them differing only in which link was
   highlighted as "you are here", but one (a-la-class.html) still said
   HOT-CAR after every other page had changed to HOTCAR.

   Now there is one master copy, tools/partials/nav.html. On each page the
   copy sits between two markers:

     <!-- @partial:nav -->
     <header class="navbar"> ... </header>
     <!-- @end:nav -->

   and this script rewrites everything between them from the master. A page
   that has not been wrapped yet (a new page pasted from an old one) is
   found by its <header class="navbar"> and wrapped on the way.

   WHAT IT WORKS OUT PER PAGE

   * "You are here". A link whose href is the page's own filename gets
     class="active-nav", so super.html shows Waiters & Captains in red. The
     master never carries it.
   * 404.html is served for a missing URL at any depth (/blog/x/y), where a
     relative "super.html" would resolve to /blog/x/super.html and 404 again.
     Its copy gets root-absolute paths, as it always has.
   * Line endings and indentation follow the page, so a CRLF page stays
     CRLF and an LF page stays LF (see the memory note on mixed endings:
     getting this wrong leaves invisible mixed files).

   WHAT IT REFUSES TO DO

   It checks the master before writing anything. Every relative link in it
   must be a file in the repo, and every city in tools/city-data.js must be
   under Locations. A typo in the master would otherwise be copied onto
   every page at once.

   The CSS for the menu is not in here. It lives in assets/polish.css,
   which every page with a navbar already loads, under "SITE MENU".

   tools/build-city-pages.js calls renderNav() from here, so the city pages
   get the same menu with their own city highlighted.

   HOW TO RUN

     node tools/sync-nav.js               # rewrite every page that differs
     node tools/sync-nav.js a.html b.html # just these
     node tools/sync-nav.js --check       # report, change nothing; exit 1
                                          # if any page is out of date

   Safe to run twice: an up-to-date page is left alone, byte for byte.

   Needs the bundled Node:
     C:\Users\ATUL\AppData\Local\ms-playwright-go\1.57.0\node.exe
   ========================================================================== */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MASTER = path.join(__dirname, 'partials', 'nav.html');

const START = '<!-- @partial:nav -->';
const END = '<!-- @end:nav -->';
const HEADER = '<header class="navbar">';

/* Pages served at a URL that is not their own location. */
const ABSOLUTE = new Set(['404.html']);

/* --------------------------------------------------------------------------
   The master, minus its explanatory comment.
   -------------------------------------------------------------------------*/
function master() {
  const raw = fs.readFileSync(MASTER, 'utf8').replace(/\r\n/g, '\n');
  const at = raw.indexOf(HEADER);
  if (at === -1) throw new Error(`no ${HEADER} in ${path.relative(ROOT, MASTER)}`);
  const body = raw.slice(at).trimEnd();
  if (/active-nav/.test(body)) {
    throw new Error('the master must not carry class="active-nav"; the script adds it per page');
  }
  return body;
}

/* Every relative href/src in the master has to exist, and every city page
   has to be in the menu. Throws with the whole list rather than the first. */
function validate(body) {
  const problems = [];
  const refs = [...body.matchAll(/\b(?:href|src)="([^"#?]+)/g)].map(m => m[1]);
  refs
    .filter(r => !/^(https?:|mailto:|tel:|\/)/.test(r))
    .forEach(r => {
      if (!fs.existsSync(path.join(ROOT, r))) problems.push(`links to ${r}, which does not exist`);
    });

  const { CITIES } = require('./city-data.js');
  /* The menu no longer lists the cities (2026-12-15): its Locations item
     goes to programmes.html#locations, so that section must link them all. */
  const hub = fs.readFileSync(path.join(ROOT, 'programmes.html'), 'utf8');
  const loc = hub.slice(hub.indexOf('id="locations"'));
  CITIES.forEach(c => {
    const href = `hospitality-training-${c.slug}.html`;
    if (!loc.includes(`href="${href}"`)) problems.push(`programmes.html#locations is missing ${c.city} (${href})`);
  });

  if (problems.length) {
    throw new Error('tools/partials/nav.html:\n  ' + problems.join('\n  '));
  }
}

/* --------------------------------------------------------------------------
   Render the block for one page: markers included, LF, no indentation.
   -------------------------------------------------------------------------*/
function renderFor(page, body) {
  let html = body;

  /* "you are here": add active-nav to the class list, or give it one. Not
     on the logo - on index.html it is the only match, and it is not a menu
     item. */
  html = html.replace(/<a href="([^"]+)"([^>]*)>/g, (tag, href, rest) => {
    if (href !== page || /\bnav-logo\b/.test(rest)) return tag;
    if (/\bclass="/.test(rest)) {
      return `<a href="${href}"${rest.replace(/\bclass="([^"]*)"/, 'class="$1 active-nav"')}>`;
    }
    return `<a href="${href}" class="active-nav"${rest}>`;
  });

  if (ABSOLUTE.has(page)) {
    html = html.replace(/\b(href|src)="(?!https?:|mailto:|tel:|\/|#)([^"]+)"/g,
      (m, attr, url) => `${attr}="/${url === 'index.html' ? '' : url}"`);
  }

  return `${START}\n${html}\n${END}`;
}

/* Public: the block for one page, indented and with the given line ending.
   Used by build-city-pages.js. */
function renderNav(page, indent = '  ', eol = '\n') {
  const body = master();
  validate(body);
  return renderFor(page, body)
    .split('\n')
    .map(l => (l ? indent + l : l))
    .join(eol);
}

/* --------------------------------------------------------------------------
   Find the block on a page. Returns { from, to, indent } or null.
   `from` is the start of the line the block begins on, so indentation is
   replaced along with it.
   -------------------------------------------------------------------------*/
function locate(html, page) {
  const count = (s) => html.split(s).length - 1;
  let a, b;

  if (html.includes(START)) {
    if (count(START) !== 1 || count(END) !== 1) {
      throw new Error(`${page}: expected exactly one ${START} and one ${END}`);
    }
    a = html.indexOf(START);
    b = html.indexOf(END, a);
    if (b === -1) throw new Error(`${page}: ${END} comes before ${START}`);
    b += END.length;
  } else if (html.includes(HEADER)) {
    if (count(HEADER) !== 1) throw new Error(`${page}: more than one navbar`);
    a = html.indexOf(HEADER);
    b = html.indexOf('</header>', a);
    if (b === -1) throw new Error(`${page}: navbar has no </header>`);
    b += '</header>'.length;
  } else {
    return null;
  }

  const lineStart = html.lastIndexOf('\n', a - 1) + 1;
  const indent = html.slice(lineStart, a);
  if (/\S/.test(indent)) throw new Error(`${page}: navbar does not start its own line`);
  return { from: lineStart, to: b, indent };
}

// ---------------------------------------------------------------------------

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const named = args.filter(a => !a.startsWith('--')).map(a => path.basename(a));

  const body = master();
  validate(body);

  const pages = named.length
    ? named
    : fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).sort();

  let changed = 0, current = 0, skipped = 0;

  pages.forEach(page => {
    const file = path.join(ROOT, page);
    const html = fs.readFileSync(file, 'utf8');
    const where = locate(html, page);
    if (!where) {
      skipped++;
      if (named.length) console.log(`  ${page}: no navbar, skipped`);
      return;
    }

    const eol = html.includes('\r\n') ? '\r\n' : '\n';
    const block = renderFor(page, body)
      .split('\n')
      .map(l => (l ? where.indent + l : l))
      .join(eol);

    const next = html.slice(0, where.from) + block + html.slice(where.to);
    if (next === html) { current++; return; }

    changed++;
    if (check) {
      console.log(`  out of date: ${page}`);
    } else {
      fs.writeFileSync(file, next, 'utf8');
      console.log(`  updated: ${page}`);
    }
  });

  const verb = check ? 'out of date' : 'updated';
  console.log(`\n${changed} ${verb}, ${current} already current, ${skipped} without a navbar.`);
  if (check && changed) process.exit(1);
}

if (require.main === module) {
  try {
    main();
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

module.exports = { renderNav };
