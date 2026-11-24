/* ============================================================================
   build-article-audio.js  —  an MP3 of every blog article, read by Google
   Cloud Text-to-Speech, for the "Listen to this article" player
   ----------------------------------------------------------------------------
   WHY THIS EXISTS

   The player first read articles with the browser's own speech engine. That
   sounds robotic, and differs from phone to phone. This tool records each
   article once with Google's Chirp 3 HD voices, which sound close to a person,
   and saves it as audio/articles/<page>.mp3. assets/listen.js plays it.

   WHAT IT READS

   Exactly what a reader sees: each page is opened in Chrome and the headline,
   headings, paragraphs, list items and quotes are taken in order, stopping at
   the share bar / related reading / "More from HTI" / footer. Hidden blocks,
   CTAs, figure captions and anything marked data-listen-skip are left out.

   HOW TO RUN

     node tools/build-article-audio.js --dry          # show the text + character count, no key needed
     node tools/build-article-audio.js --voices       # list the Chirp 3 HD voices for en-IN and hi-IN
     node tools/build-article-audio.js                # record every article whose text changed
     node tools/build-article-audio.js fostac yazu    # just these pages
     node tools/build-article-audio.js --force        # re-record even if the text is unchanged

   The API key is read from the GOOGLE_TTS_KEY environment variable, or from a
   file named .tts-key in the repo root (git-ignored). Never commit it.

   KEEPING AUDIO IN STEP WITH THE TEXT

   audio/articles/manifest.json stores a hash of the text each MP3 was made
   from. Edit an article, run the tool again, and only that article is
   re-recorded. The page's data-listen-audio URL carries the hash as ?v=, so
   browsers and the service worker fetch the new file instead of a cached one.

   PAGES

   Every root *.html carrying <div class="listen-slot" data-listen-slot>, except
   magazine-blog.html (rendered from the database, one URL for many articles).
   ========================================================================= */
'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PW = 'C:/Users/ATUL/AppData/Local/ms-playwright-go/1.57.0/package';
const OUT = path.join(ROOT, 'audio', 'articles');
const MANIFEST = path.join(OUT, 'manifest.json');
const EXCLUDE = new Set(['magazine-blog']);

// Chirp 3 HD voices. Change here (or with --voice=<name>) and run with --force.
const VOICE = { en: 'en-IN-Chirp3-HD-Kore', hi: 'hi-IN-Chirp3-HD-Kore' };
const MAX_BYTES = 4000; // the API takes 5000 bytes per request; Devanagari is 3 bytes a character

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const voiceArg = (args.find((a) => a.startsWith('--voice=')) || '').slice(8);
const only = args.filter((a) => !a.startsWith('--')).map((a) => a.replace(/\.html$/, ''));

// Two ways in. An API key (GOOGLE_TTS_KEY or .tts-key), or - the way HTI
// actually has access - a Google account signed in with the gcloud CLI
// (`gcloud auth login atul@hti-india.com`) that has been granted Text-to-Speech
// on someone else's project. Usage is billed to that project (PROJECT below).
const PROJECT = process.env.GOOGLE_TTS_PROJECT || 'alaclass';
let auth = null;
function getAuth() {
  if (auth) return auth;
  let k = process.env.GOOGLE_TTS_KEY;
  const f = path.join(ROOT, '.tts-key');
  if (!k && fs.existsSync(f)) k = fs.readFileSync(f, 'utf8');
  if (k && k.trim()) return (auth = { key: k.trim() });
  // A one-hour access token pasted from developers.google.com/oauthplayground
  // (scope https://www.googleapis.com/auth/cloud-platform), for when gcloud
  // can't be installed. Delete the file afterwards.
  const tf = path.join(ROOT, '.tts-token');
  if (fs.existsSync(tf) && fs.readFileSync(tf, 'utf8').trim()) return (auth = { token: fs.readFileSync(tf, 'utf8').trim() });
  try {
    const token = require('child_process')
      .execSync('gcloud auth print-access-token', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], shell: true })
      .trim();
    if (token) return (auth = { token });
  } catch (e) { /* fall through */ }
  console.error('Not signed in. Run `gcloud auth login` with the Google account that has Text-to-Speech access,\n' +
    'or set GOOGLE_TTS_KEY / put an API key in .tts-key at the repo root.');
  process.exit(1);
}

async function api(method, endpoint, body) {
  const a = getAuth();
  const headers = { 'content-type': 'application/json' };
  let url = 'https://texttospeech.googleapis.com/v1/' + endpoint;
  if (a.key) url += (endpoint.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(a.key);
  else { headers.authorization = 'Bearer ' + a.token; headers['x-goog-user-project'] = PROJECT; }
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(res.status + ' ' + ((json.error && json.error.message) || res.statusText));
  return json;
}

function pages() {
  return fs.readdirSync(ROOT)
    .filter((f) => f.endsWith('.html'))
    .map((f) => f.slice(0, -5))
    .filter((s) => !EXCLUDE.has(s) && (!only.length || only.includes(s)))
    .filter((s) => fs.readFileSync(path.join(ROOT, s + '.html'), 'utf8').includes('data-listen-slot'));
}

/* ---------- read the article text out of the rendered page ---------- */
function serve() {
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(ROOT, u === '/' ? 'index.html' : u);
      if (!f.startsWith(ROOT)) { res.statusCode = 403; return res.end(); }
      fs.readFile(f, (e, d) => {
        if (e) { res.statusCode = 404; return res.end(); }
        res.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream');
        res.end(d);
      });
    }).listen(0, () => resolve(srv));
  });
}

// Runs in the page. Same rules the old speech-engine player used.
function collectInPage() {
  const BLOCKS = 'h2,h3,h4,p,li,blockquote';
  const SKIP = 'header,nav,footer,aside,form,button,script,style,noscript,figcaption,' +
    '.sec-cta,.share-section,.listen,.listen-slot,.fcc-close-card,[aria-hidden="true"],[data-listen-skip]';
  const STOP = '.share-section,.share-bar,.related,.mfh-section,footer,[data-listen-stop]';
  const h1 = document.querySelector('main h1, h1');
  if (!h1) return [];
  const after = (a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING;
  const stop = [...document.querySelectorAll(STOP)].find((s) => after(h1, s)) || null;
  const visible = (el) => {
    if (!el.getClientRects().length) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  };
  // innerText, not textContent: a card's label, tag and body sit in separate
  // elements, and textContent would run them together ("earns a lotProtect it").
  // Each displayed line gets an end so the voice pauses between them.
  const read = (el) => el.innerText.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
    .map((l, i, all) => i < all.length - 1 && !/[.!?।:,;]["'”’)]*$/.test(l) ? l + '.' : l).join(' ');
  const out = [read(h1)];
  for (const el of document.querySelectorAll(BLOCKS)) {
    if (!after(h1, el)) continue;
    if (stop && !after(el, stop)) break;
    if (el.closest(SKIP)) continue;
    if (el.parentElement.closest(BLOCKS)) continue;
    if (!visible(el)) continue;
    const t = read(el);
    if (t.length < 2 || /^(english|hindi) blog$/i.test(t)) continue;
    out.push(t);
  }
  return out;
}

async function readArticles(slugs) {
  const srv = await serve();
  const pw = require(PW);
  const browser = await pw.chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const out = {};
  for (const s of slugs) {
    await page.goto('http://localhost:' + srv.address().port + '/' + s + '.html', { waitUntil: 'load' });
    const lang = (await page.evaluate(() => document.documentElement.lang || 'en')).toLowerCase().split('-')[0];
    const blocks = await page.evaluate(collectInPage);
    // A heading or list item without a full stop runs into the next block when
    // spoken; give each block an end so the voice pauses.
    const text = blocks.map((b) => /[.!?।:]["'”’)]*$/.test(b) ? b : b + '.').join('\n\n');
    out[s] = { lang: lang === 'hi' ? 'hi' : 'en', text };
  }
  await browser.close();
  srv.close();
  return out;
}

/* ---------- synthesis ---------- */
// Chirp 3 HD refuses a "sentence" that is too long, and only . ! ? (and ।)
// end one - not a colon or a line break. Break any long run at its colons,
// semicolons or commas, and as a last resort every 25 words.
const LONG = 220; // characters
function tame(text) {
  return text.split('\n\n').map((para) => para.split(/(?<=[.!?।]["'”’)]*)\s+/).map((s) => {
    if (s.length <= LONG) return s;
    let parts = s.split(/(?<=[:;,])\s+/);
    let out = [], cur = '';
    for (const p of parts) {
      if (cur && (cur + ' ' + p).length > LONG) { out.push(cur.replace(/[:;,]$/, '.')); cur = p; }
      else cur = cur ? cur + ' ' + p : p;
    }
    if (cur) out.push(cur);
    return out.map((x) => {
      if (x.length <= LONG) return x;
      const w = x.split(' '), seg = [];
      for (let i = 0; i < w.length; i += 25) seg.push(w.slice(i, i + 25).join(' '));
      return seg.map((g, i) => i < seg.length - 1 && !/[.!?।]$/.test(g) ? g + '.' : g).join(' ');
    }).join(' ');
  }).join(' ')).join('\n\n');
}

function chunks(text) {
  text = tame(text);
  const bytes = (t) => Buffer.byteLength(t, 'utf8');
  const out = [];
  let cur = '';
  const add = (piece, sep) => {
    if (cur && bytes(cur + sep + piece) > MAX_BYTES) { out.push(cur); cur = piece; }
    else cur = cur ? cur + sep + piece : piece;
  };
  for (const para of text.split('\n\n')) {
    if (bytes(para) <= MAX_BYTES) { add(para, '\n\n'); continue; }
    for (const s of para.split(/(?<=[.!?।])\s+/)) add(s, ' '); // an over-long paragraph goes by sentence
  }
  if (cur) out.push(cur);
  return out;
}

async function synth(text, voiceName) {
  const parts = [];
  const one = (t) => api('POST', 'text:synthesize', {
    input: { text: t },
    voice: { languageCode: voiceName.split('-').slice(0, 2).join('-'), name: voiceName },
    audioConfig: { audioEncoding: 'MP3' }
  }).then((r) => Buffer.from(r.audioContent, 'base64'));
  // Chirp sometimes counts a whole run of short lines as one "sentence" and
  // refuses it. If a chunk is refused, send it again paragraph by paragraph.
  for (const c of chunks(text)) {
    try { parts.push(await one(c)); }
    catch (e) {
      if (!/too long/i.test(e.message)) throw e;
      for (const p of c.split('\n\n')) {
        try { parts.push(await one(p)); }
        catch (e2) { throw new Error(e2.message + '\nParagraph: ' + p.slice(0, 300)); }
      }
    }
  }
  return Buffer.concat(parts); // MP3 frames play back-to-back, so the parts join cleanly
}

/* ---------- wiring the page ---------- */
function wire(slug, hash) {
  const f = path.join(ROOT, slug + '.html');
  const html = fs.readFileSync(f, 'utf8');
  const url = 'audio/articles/' + slug + '.mp3?v=' + hash.slice(0, 8);
  const next = html.replace(/<div class="listen-slot" data-listen-slot(?: data-listen-audio="[^"]*")?><\/div>/,
    '<div class="listen-slot" data-listen-slot data-listen-audio="' + url + '"></div>');
  if (next !== html) fs.writeFileSync(f, next);
}

/* ---------- voice samples: one short clip per voice, on a page to compare ---------- */
// node tools/build-article-audio.js --samples [--out=<folder>]
// Writes <folder>/voices.html with a player per voice. WaveNet is the cheap
// tier (about a quarter of Neural2); Chirp 3 HD is the most natural.
async function samples() {
  const outArg = (args.find((a) => a.startsWith('--out=')) || '').slice(6);
  const dir = path.resolve(outArg || path.join(ROOT, '.voice-samples'));
  fs.mkdirSync(dir, { recursive: true });
  const TEXT = {
    'en-IN': 'Two dishes. Last month one sold 185 portions, the other sold 22. Which would you drop? ' +
      'Almost every owner picks the 22. Maybe that’s not the right answer.',
    'hi-IN': 'हॉस्पिटैलिटी का मतलब है कि मेहमान को घर जैसा महसूस हो।'
  };
  const TIERS = [['WaveNet', /-Wavenet-/], ['Neural2', /-Neural2-/], ['Chirp 3 HD', /-Chirp3-HD-/]];
  const rows = [];
  for (const lc of Object.keys(TEXT)) {
    const r = await api('GET', 'voices?languageCode=' + lc);
    for (const [tier, re] of TIERS) {
      const voices = (r.voices || []).filter((v) => re.test(v.name)).sort((a, b) => a.name.localeCompare(b.name));
      for (const v of voices) {
        const file = v.name + '.mp3';
        if (!fs.existsSync(path.join(dir, file))) {
          process.stdout.write('sample  ' + v.name + '... ');
          const res = await api('POST', 'text:synthesize', {
            input: { text: TEXT[lc] }, voice: { languageCode: lc, name: v.name }, audioConfig: { audioEncoding: 'MP3' }
          });
          fs.writeFileSync(path.join(dir, file), Buffer.from(res.audioContent, 'base64'));
          console.log('ok');
        }
        rows.push({ lc, tier, name: v.name, gender: (v.ssmlGender || '').toLowerCase(), file });
      }
    }
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Voice samples</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:860px;margin:24px auto;padding:0 16px;background:#fff;color:#111}' +
    'h2{margin-top:32px}table{border-collapse:collapse;width:100%}td{padding:6px 8px;border-bottom:1px solid #ddd;vertical-align:middle}' +
    'td:first-child{font-family:ui-monospace,monospace;font-size:13px}audio{height:32px;width:260px}</style>' +
    '<h1>Voice samples</h1><p>Each clip reads the same lines. WaveNet costs about a quarter of Neural2; Chirp 3 HD sounds the most natural. Tell Claude the name of the one you like.</p>';
  let last = '';
  for (const r of rows) {
    const head = r.lc + ' · ' + r.tier;
    if (head !== last) { html += (last ? '</table>' : '') + '<h2>' + esc(head) + '</h2><p>' + esc(TEXT[r.lc]) + '</p><table>'; last = head; }
    html += '<tr><td>' + esc(r.name) + '</td><td>' + r.gender + '</td><td><audio controls preload="none" src="' + r.file + '"></audio></td></tr>';
  }
  html += '</table>';
  fs.writeFileSync(path.join(dir, 'voices.html'), html);
  console.log('\n' + rows.length + ' voices. Open ' + path.join(dir, 'voices.html'));
}

/* ---------- main ---------- */
(async () => {
  if (flag('--samples')) return samples();
  if (flag('--voices')) {
    for (const lc of ['en-IN', 'hi-IN']) {
      const r = await api('GET', 'voices?languageCode=' + lc);
      const names = (r.voices || []).filter((v) => /Chirp3-HD/.test(v.name))
        .map((v) => v.name + ' (' + (v.ssmlGender || '').toLowerCase() + ')');
      console.log(lc + ':\n  ' + names.join('\n  '));
    }
    return;
  }

  const slugs = pages();
  if (!slugs.length) { console.log('No matching article pages.'); return; }
  console.log('Reading ' + slugs.length + ' article(s) in Chrome...');
  const articles = await readArticles(slugs);

  if (flag('--dry')) {
    let total = 0;
    for (const s of slugs) {
      const a = articles[s];
      total += a.text.length;
      console.log('\n=== ' + s + ' [' + a.lang + '] ' + a.text.length + ' chars');
      if (only.length) console.log(a.text);
    }
    console.log('\nTotal: ' + total + ' characters across ' + slugs.length + ' articles.');
    return;
  }

  fs.mkdirSync(OUT, { recursive: true });
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  let made = 0, chars = 0;
  for (const s of slugs) {
    const a = articles[s];
    const voice = voiceArg || VOICE[a.lang];
    const hash = crypto.createHash('sha256').update(voice + '\n' + a.text).digest('hex');
    const mp3 = path.join(OUT, s + '.mp3');
    if (!flag('--force') && manifest[s] && manifest[s].hash === hash && fs.existsSync(mp3)) {
      wire(s, hash);
      console.log('unchanged  ' + s);
      continue;
    }
    process.stdout.write('recording  ' + s + ' (' + a.text.length + ' chars, ' + voice + ')... ');
    const buf = await synth(a.text, voice);
    fs.writeFileSync(mp3, buf);
    manifest[s] = { hash, voice, chars: a.text.length, bytes: buf.length, made: new Date().toISOString().slice(0, 10) };
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
    wire(s, hash);
    made++; chars += a.text.length;
    console.log((buf.length / 1024 / 1024).toFixed(1) + ' MB');
  }
  console.log('\nRecorded ' + made + ' article(s), ' + chars + ' characters billed.');
})().catch((e) => { console.error('\n' + e.message); process.exit(1); });
