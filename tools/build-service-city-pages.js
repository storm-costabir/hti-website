/* ============================================================================
   build-service-city-pages.js  —  "<role> training in <city>" landing pages
   ----------------------------------------------------------------------------
   WHY THIS EXISTS

   The city pages (build-city-pages.js) answer "hospitality training in
   Mumbai". The searches that actually come from someone about to hire a
   trainer name the job: "restaurant staff training in Mumbai", "housekeeping
   training Mumbai", "FSSAI training Mumbai". Nothing on the site answered
   those with a page about that job in that city, so this builds one page per
   search. The copy, and the rules about what it may claim, are in
   tools/service-city-data.js.

   SAME SITE, NOT A BOLT-ON

   Everything that is not the page's own content comes from
   build-city-pages.js: the stylesheet and footer it lifts out of hotels.html,
   its ct-* page CSS, its helpers, and the navbar from tools/partials/nav.html.
   So these pages share the city pages' buttons, cards, FAQ and dark
   how-it-works band, and pick up any change to the shared chrome when
   re-run. Only the sections the city pages do not have (the problem, the
   areas, the client logos, the FoSTaC band) are styled here, under svc-*.

   IT REFUSES TO BUILD A BAD PAGE

   Each of these throws, naming the page:
   * meta description outside 140-155 characters (decoded), or <title> over
     70 characters
   * fewer than 600 words of copy written for that page - the text that
     comes from service-city-data.js, not the chrome shared with other pages
   * a logo, photo or programme page that does not exist
   * a contact slug that contact.html's PROGRAMMES table does not know, which
     would hand the lead over with nothing saying where it came from

   WHAT IT WRITES

   <slug>.html at the repo root. Nothing else: the links in from other pages
   are tools/wire-service-links.js, the strip on the Mumbai city page is
   build-city-pages.js, and sitemap.xml, llms.txt and the OG cards are edited
   by hand like the city pages'.

   HOW TO RUN

     node tools/build-service-city-pages.js                  # all of them
     node tools/build-service-city-pages.js fssai-training-mumbai

   Needs the bundled Node:
     C:\Users\ATUL\AppData\Local\ms-playwright-go\1.57.0\node.exe
   ========================================================================== */

'use strict';

const fs = require('fs');
const path = require('path');
const {
  chrome, plain, joinAnd, json, jpegSize, CITY_CSS, SITE, TEL, PHONE, PHOTOS
} = require('./build-city-pages.js');
const { renderNav } = require('./sync-nav.js');
const { PAGES, LOGO_NAMES, QUOTES } = require('./service-city-data.js');

const ROOT = path.resolve(__dirname, '..');
const LOGOS = 'images/clients/';

/* Pages that sell a programme, as opposed to a tool or a guide. Only these go
   into the Service's offer catalogue as a Course. */
const COURSES = new Set(['super', 'ramp', 'support', 'icedt', 'hotel-shot', 'fort',
  'hotcar', 'mdp', 'kmt', 'fssai-training']);

/* The WhatsApp and phone icons, lifted from the city builder's own source
   so the two page types can never draw them differently. */
const CITY_SRC = fs.readFileSync(path.join(__dirname, 'build-city-pages.js'), 'utf8');
function icon(startsWith) {
  const i = CITY_SRC.indexOf(startsWith);
  if (i === -1) throw new Error('icon not found in build-city-pages.js: ' + startsWith);
  return CITY_SRC.slice(i, CITY_SRC.indexOf('</svg>', i) + 6);
}
const WA_SVG = icon('<svg viewBox="0 0 24 24" fill="currentColor"');
const TEL_SVG = icon('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ');
const ARROW_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

/* --------------------------------------------------------------------------
   Checks
   -------------------------------------------------------------------------*/
const words = (s) => plain(String(s).replace(/<[^>]+>/g, ' ')).split(/\s+/).filter(Boolean).length;

/* The H1 as it reads inside a sentence: "restaurant staff training in
   Mumbai". Title-case words drop to lower case; the city and acronyms like
   FSSAI keep their capitals. wire-service-links.js does the same. */
const midSentence = (p) => plain(p.h1).replace(/\b([A-Z])([a-z]+)\b/g, (w, a, b) => (w === p.city ? w : a.toLowerCase() + b));

/* The words that belong to this page alone. */
function ownWords(p) {
  const parts = [p.h1, p.eyebrow, p.lead, p.problemHead, ...p.problem, p.cardsHead, p.cardsSub,
    ...p.cards.flatMap(c => [c[2], c[3]]), p.howHead, ...p.how.flat(), p.areasHead,
    p.areasIntro, ...p.areas.flat(), ...p.faqs.flat()];
  if (p.fostac) parts.push(p.fostac.head, ...p.fostac.body);
  return words(parts.join(' '));
}

function contactSlugs() {
  const html = fs.readFileSync(path.join(ROOT, 'contact.html'), 'utf8');
  return new Set([...html.matchAll(/^\s*'([a-z0-9-]+)': \[/gm)].map(m => m[1]));
}

function check(p, known) {
  const fail = (m) => { throw new Error(`${p.slug}: ${m}`); };
  const d = plain(p.desc).length;
  if (d < 140 || d > 155) fail(`meta description is ${d} characters; it must be 140-155`);
  if (plain(p.title).length > 70) fail(`title is ${plain(p.title).length} characters; keep it to 70`);
  const n = ownWords(p);
  if (n < 600) fail(`only ${n} words of its own copy; it needs at least 600`);
  if (!known.has(p.contact)) fail(`contact.html has no '${p.contact}' in its PROGRAMMES table`);
  [p.hero, ...p.cards.map(c => c[4])].forEach(f => {
    if (!fs.existsSync(path.join(ROOT, PHOTOS + f))) fail(`no photo ${PHOTOS}${f}`);
  });
  p.cards.forEach(c => { if (!fs.existsSync(path.join(ROOT, c[0]))) fail(`card links to missing ${c[0]}`); });
  p.logos.forEach(f => {
    if (!LOGO_NAMES[f]) fail(`no name for logo ${f} in LOGO_NAMES`);
    if (!fs.existsSync(path.join(ROOT, LOGOS + f))) fail(`no logo file ${LOGOS}${f}`);
  });
  p.quotes.forEach(q => { if (!QUOTES[q]) fail(`no quote called ${q}`); });
  return n;
}

/* --------------------------------------------------------------------------
   The page
   -------------------------------------------------------------------------*/
function build(p, all, ch) {
  const url = `${SITE}/${p.slug}.html`;
  const og = `${SITE}/images/og/${p.slug}.jpg`;
  const hero = Object.assign({ file: p.hero }, jpegSize(path.join(ROOT, PHOTOS + p.hero)));
  const langs = joinAnd(p.langs);
  const wa = `https://wa.me/${TEL.replace('+', '')}?text=${encodeURIComponent(p.waText)}`;
  const enquire = `contact.html?programme=${p.contact}#efForm`;
  const hubName = `Hospitality Training in ${p.city}`;

  const cards = p.cards.map(([href, name, who, what, photo]) => `        <a href="${href}" class="course-card svc-card">
          <img loading="lazy" decoding="async" src="${PHOTOS}${photo}" alt="" style="width:100%; height:150px; object-fit:cover; border-radius:16px 16px 0 0;">
          <div class="course-name">${name}</div>
          <p class="svc-who">${who}</p>
          <p class="course-desc">${what}</p>
        </a>`).join('\n');

  const problem = p.problem.map(t => `      <p>${t}</p>`).join('\n');
  const how = p.how.map(([b, t]) => `        <li><b>${b}</b> ${t}</li>`).join('\n');
  const areas = p.areas.map(([place, where]) => `        <div class="svc-area"><h3>${place}</h3><p>${where}</p></div>`).join('\n');

  /* Logos carry the 136x64 artboard every file in images/clients/ shares,
     so the box is reserved before they load. Plain <img> in the HTML, not
     a script-built marquee, so a crawler sees the brand names. */
  const logos = p.logos.map(f =>
    `        <li><img src="${LOGOS}${f}" alt="${LOGO_NAMES[f].replace(/&/g, '&amp;')}" width="136" height="64" loading="lazy" decoding="async"></li>`
  ).join('\n');

  const quotes = p.quotes.map(k => {
    const q = QUOTES[k];
    return `        <figure class="svc-quote">
          <blockquote><p>&ldquo;${q.text}&rdquo;</p></blockquote>
          <figcaption><b>${q.name}</b><span>${q.role}</span></figcaption>
        </figure>`;
  }).join('\n');

  const fostac = p.fostac ? `
  <!-- ============ FoSTaC ============
       Answers the FoSTaC searches without implying HTI certifies anyone. -->
  <section class="svc-fostac">
    <div class="wrap svc-narrow">
      <h2 class="ct-h2">${p.fostac.head}</h2>
${p.fostac.body.map(t => `      <p>${t}</p>`).join('\n')}
    </div>
  </section>
` : '';

  const faqHtml = p.faqs.map(([q, a]) => `        <details class="ct-faq-item">
          <summary>${q}</summary>
          <p>${a}</p>
        </details>`).join('\n');

  const siblings = all.filter(o => o.slug !== p.slug && o.city === p.city).map(o =>
    `        <a href="${o.slug}.html">${plain(o.h1)}</a>`).join('\n');

  /* ---- structured data ----
     Service, not LocalBusiness: the one LocalBusiness with the Vashi address
     lives on the city page this one sits under. */
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: plain(p.title),
      description: plain(p.desc),
      url,
      inLanguage: 'en-IN',
      isPartOf: { '@type': 'WebSite', name: 'HTI India', url: SITE + '/' },
      publisher: { '@type': 'Organization', name: 'HTI India', url: SITE + '/' }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: hubName, item: `${SITE}/${p.hub}` },
        { '@type': 'ListItem', position: 3, name: plain(p.h1), item: url }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: plain(p.h1),
      description: plain(p.desc),
      serviceType: plain(p.h1).replace(/ in .*$/, ''),
      url,
      provider: { '@type': 'Organization', name: 'HTI India', url: SITE + '/', '@id': SITE + '/#organisation' },
      areaServed: p.served.map(name => ({
        '@type': 'City', name, containedInPlace: { '@type': 'AdministrativeArea', name: p.region }
      })),
      availableChannel: { '@type': 'ServiceChannel', name: "On site, at the client's property", availableLanguage: p.langs.map(l => ({ '@type': 'Language', name: l })) },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `${plain(p.h1)}: programmes`,
        itemListElement: p.cards.filter(c => COURSES.has(c[0].replace('.html', ''))).map(c => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Course', name: plain(c[1]), description: plain(c[3]), url: `${SITE}/${c[0]}`,
            provider: { '@type': 'Organization', name: 'HTI India', url: SITE + '/' }
          }
        }))
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: p.faqs.map(([q, a]) => ({
        '@type': 'Question', name: plain(q),
        acceptedAnswer: { '@type': 'Answer', text: plain(a.replace(/<[^>]+>/g, '')) }
      }))
    }
  ];
  const ldHtml = ld.map(o => `  <script type="application/ld+json">${json(o)}</script>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${p.title}</title>
  <meta name="description" content="${p.desc}" />
  <link rel="canonical" href="${url}" />
  <script>(function(l){var p=l.pathname;if(p!=="/"&&!/\\.html$/.test(p)&&!/\\/$/.test(p))l.replace(p+".html"+l.search+l.hash)})(location)</script>
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${p.title}" />
  <meta property="og:description" content="${p.desc}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${og}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${plain(p.h1)} by HTI India, on site at your property" />
  <meta property="og:site_name" content="HTI India" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${p.title}" />
  <meta name="twitter:description" content="${p.desc}" />
  <meta name="twitter:image" content="${og}" />
  <meta name="geo.region" content="IN-MH" />
  <link rel="icon" href="images/brand/hti-favicon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
${ch.style.replace(/  <\/style>$/, CITY_CSS + SVC_CSS + '\n  </style>')}
  <!-- Google tag (gtag.js) -->
  <script async fetchpriority="low" src="https://www.googletagmanager.com/gtag/js?id=G-SBKJQQRP0N"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-SBKJQQRP0N');
  </script>
  <!-- shared motion layer: progressive enhancement, see assets/motion.css -->
  <script>document.documentElement.className += ' mo';</script>
  <link rel="stylesheet" href="assets/motion.css" />
  <link rel="stylesheet" href="assets/polish.css?v=20261225b" />
  <link rel="stylesheet" href="assets/enquiry.css" />
  <script src="assets/motion.js" defer></script>
  <script src="assets/count-up.js" defer></script>
${ldHtml}
</head>

<body>

  <!-- ============ NAVBAR ============ -->
${renderNav(`${p.slug}.html`)}

  <!-- ============ HERO ============ -->
  <section class="ct-hero">
    <div class="wrap">
      <nav class="ct-crumb" aria-label="Breadcrumb">
        <a href="index.html">Home</a> <span aria-hidden="true">&rsaquo;</span>
        <a href="${p.hub}">${hubName}</a> <span aria-hidden="true">&rsaquo;</span>
        <span aria-current="page">${p.short} training</span>
      </nav>
      <div class="ct-hero-grid">
        <div class="ct-hero-text">
          <p class="ct-eyebrow"><span class="ct-dot"></span>${p.eyebrow}</p>
          <h1>${p.h1.replace(` in ${p.city}`, ` in <span class="ct-city-word">${p.city}</span>`)}</h1>
          <p class="ct-lead">${p.lead}</p>
          <div class="ct-actions">
            <a class="ct-btn ct-btn-quote" href="${enquire}">Get a quote ${ARROW_SVG}</a>
            <a class="ct-btn ct-btn-wa" href="${wa}" target="_blank" rel="noopener">${WA_SVG} WhatsApp us</a>
            <a class="ct-btn ct-btn-tel" href="tel:${TEL}">${TEL_SVG} ${PHONE}</a>
          </div>
          <p class="ct-hero-note">On site across ${joinAnd(p.served)}, in ${langs} or the language your team works in.</p>
        </div>

        <div class="ct-hero-media">
          <img src="${PHOTOS}${hero.file}" width="${hero.w}" height="${hero.h}" fetchpriority="high" decoding="async"
            alt="${p.heroAlt}" />
          <div class="ct-hero-tag"><b>Since 2002</b><span>Based in Vashi, Navi Mumbai</span></div>
        </div>
      </div>

      <!-- the numbers HTI already publishes sitewide; nothing invented -->
      <div class="ct-stats">
        <div class="ct-stat"><b>2002</b><span>Training since</span></div>
        <div class="ct-stat"><b>300,000+</b><span>People trained</span></div>
        <div class="ct-stat"><b>60+</b><span>Brands trained</span></div>
        <div class="ct-stat"><b>13+</b><span>Languages taught in</span></div>
      </div>
    </div>
  </section>

  <!-- ============ THE PROBLEM ============ -->
  <section class="ct-market">
    <div class="wrap ct-market-inner">
      <h2 class="ct-h2">${p.problemHead}</h2>
${problem}
    </div>
  </section>

  <!-- ============ PROGRAMMES ============ -->
  <section class="ct-progs" id="programmes">
    <div class="wrap">
      <h2 class="ct-h2">${p.cardsHead}</h2>
      <p class="ct-sub">${p.cardsSub}</p>
      <div class="ct-grid">
${cards}
      </div>
      <p class="ct-all"><a href="hospitality-training-programs.html">See all programmes</a> &middot; <a href="training-by-role.html">Find training by role</a></p>
    </div>
  </section>
${fostac}
  <!-- ============ HOW ============ -->
  <section class="ct-how">
    <div class="wrap">
      <h2 class="ct-h2">${p.howHead}</h2>
      <ol class="ct-steps">
${how}
      </ol>
    </div>
  </section>

  <!-- ============ AREAS ============ -->
  <section class="svc-areas">
    <div class="wrap">
      <h2 class="ct-h2">${p.areasHead}</h2>
      <p class="ct-sub">${p.areasIntro}</p>
      <div class="svc-area-grid">
${areas}
      </div>
    </div>
  </section>

  <!-- ============ BRANDS ============ -->
  <section class="svc-brands">
    <div class="wrap">
      <h2 class="ct-h2">Brands we have trained</h2>
      <p class="ct-sub">A few of the 60+ brands HTI has trained, across all of its programmes.</p>
      <ul class="svc-logos">
${logos}
      </ul>
${quotes}
    </div>
  </section>

  <!-- ============ FAQ ============ -->
  <section class="ct-faq">
    <div class="wrap ct-faq-inner">
      <h2 class="ct-h2">Questions about ${midSentence(p)}</h2>
${faqHtml}
    </div>
  </section>

  <!-- ============ ENQUIRE ============
       One form, on contact.html, because that is the one the office watches.
       ?programme=${p.contact} tells it which page the lead came from. -->
  <section class="pe" id="enquire">
    <div class="pe-inner">
      <div class="pe-lead">
        <h2>Train <em>your ${p.short.toLowerCase()} team</em> in ${p.city}</h2>
        <p>Tell us about your team and a training consultant will come back within one working day with dates, group sizes and what it would cost.</p>
        <ul class="pe-points">
          <li>Sessions run on site across ${joinAnd(p.served)}</li>
          <li>Built around the situations your staff actually face, not a slide deck</li>
          <li>No obligation &mdash; most conversations start with what is going wrong</li>
        </ul>
        <div class="pe-direct">
          <a class="pe-wa" href="${wa}" target="_blank" rel="noopener">${WA_SVG} WhatsApp us</a>
          <a class="pe-tel" href="tel:${TEL}">${TEL_SVG} ${PHONE}</a>
        </div>
      </div>
      <div class="pe-cta-wrap">
        <h3>Ask about ${midSentence(p)}</h3>
        <p class="pe-cta-note">One short form, about a minute. It reaches the same desk as every other enquiry, so nothing gets lost on the way.</p>
        <a class="pe-cta-btn" href="${enquire}">Enquire now ${ARROW_SVG}</a>
        <ul class="pe-cta-steps">
          <li>The form opens already marked ${p.short.toLowerCase()} training in ${p.city}</li>
          <li>A training consultant calls you back within one working day, Mon&ndash;Sat</li>
          <li>You get dates, group sizes and what it costs for a team your size</li>
        </ul>
        <p class="pe-privacy">We use your details only to answer your enquiry. See our <a href="privacy-policy.html">privacy policy</a>.</p>
      </div>
    </div>
  </section>

  <!-- ============ OTHER TEAMS ============ -->
  <section class="ct-cities">
    <div class="wrap">
      <h2 class="ct-h2">Training for other teams in ${p.city}</h2>
      <div class="ct-city-links">
${siblings}
        <a href="${p.hub}">All hospitality training in ${p.city}</a>
      </div>
    </div>
  </section>

  <!-- ============ BOTTOM BANNER ============ -->
  <section class="courses-cta">
    <h2>Not sure which programme your team needs?</h2>
    <a href="training-needs-survey.html" class="btn-red">Take A QUICK Survey</a>
  </section>

  <!-- ============ FOOTER ============ -->
${ch.footer}

${ch.tail}
  <script src="assets/subscribe.js" defer></script>
  <script src="assets/track.js" defer></script>
</body>

</html>
`;
}

/* --------------------------------------------------------------------------
   CSS for the sections the city pages do not have. Appended after CITY_CSS.
   Same variables, same radius and shadow language; body copy at 16px+ and
   paragraphs held to about 70 characters.
   -------------------------------------------------------------------------*/
const SVC_CSS = `

    /* ============ ROLE-IN-A-CITY PAGE ============ */
    .ct-market p + p { margin-top: 16px; }
    .ct-market-inner { max-width: 70ch; }

    /* five cards sit in one row on a laptop instead of four and an orphan */
    .ct-progs .ct-grid { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
    .svc-card .course-name { padding-bottom: 2px; }
    .svc-who { padding: 0 16px 8px; font-size: 13px; font-weight: 700; letter-spacing: .02em; color: #b3141a; }

    .svc-fostac { padding: 52px 0; background: #fbf3ee; border-top: 1px solid #efe2d8; border-bottom: 1px solid #efe2d8; }
    .svc-narrow { max-width: 70ch; }
    .svc-fostac p { font-size: 16.5px; line-height: 1.7; color: #2b2723; }
    .svc-fostac p + p { margin-top: 14px; }
    .svc-fostac a { color: var(--hti-red); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }

    .svc-areas { padding: 56px 0; }
    .svc-area-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .svc-area { background: #fff; border-radius: 16px; padding: 22px 22px 20px; box-shadow: 0 2px 14px rgba(0,0,0,.06); border-top: 3px solid var(--hti-red); }
    .svc-area h3 { font-size: 19px; margin-bottom: 8px; }
    .svc-area p { font-size: 16px; line-height: 1.6; color: #4a4540; }

    .svc-brands { background: #fff; padding: 56px 0; }
    .svc-logos { list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(136px, 1fr)); gap: 18px 22px; align-items: center; margin: 6px 0 34px; }
    .svc-logos li { display: flex; justify-content: center; }
    .svc-logos img { width: 136px; height: 64px; object-fit: contain; }
    .svc-quote { max-width: 70ch; margin: 0 0 22px; padding: 22px 24px; background: #f7f4ef; border-radius: 16px; border-left: 4px solid var(--hti-red); }
    .svc-quote p { font-size: 17px; line-height: 1.65; color: #2b2723; }
    .svc-quote figcaption { margin-top: 12px; font-size: 14px; color: #6b655e; }
    .svc-quote figcaption b { display: block; color: #17140f; font-size: 15px; }

    @media (max-width: 860px) {
      .svc-area-grid { grid-template-columns: 1fr; }
      .svc-logos { grid-template-columns: repeat(2, 1fr); }
    }`;

/* --------------------------------------------------------------------------
   Run
   -------------------------------------------------------------------------*/
function main() {
  const want = process.argv.slice(2);
  const list = want.length ? PAGES.filter(p => want.includes(p.slug)) : PAGES;
  if (want.length && list.length !== want.length) {
    throw new Error(`unknown page. Known: ${PAGES.map(p => p.slug).join(', ')}`);
  }

  const known = contactSlugs();
  const counts = list.map(p => check(p, known));
  const ch = chrome();

  list.forEach((p, i) => {
    /* CRLF, like the rest of the repo */
    const html = build(p, PAGES, ch).replace(/\r?\n/g, '\r\n');
    fs.writeFileSync(path.join(ROOT, `${p.slug}.html`), html, 'utf8');
    console.log(`  ${p.slug}.html  ${(html.length / 1024).toFixed(1)} KB, ${counts[i]} words of its own, description ${plain(p.desc).length} chars`);
  });
  console.log(`\n${list.length} page${list.length === 1 ? '' : 's'} written.`);
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}

module.exports = { PAGES };
