/* "Listen to this article" player for blog pages.
   Plays a pre-made recording of the article (made with Google Cloud's natural
   voices by tools/build-article-audio.js, or read by a person). The device's
   own robotic speech engine is never used: an article without a recording has
   no player.

   tools/build-article-audio.js does both steps below for every article. By hand:
     1. Put the recording at audio/articles/<page-name>.mp3
        (e.g. audio/articles/restaurant-menu-engineering-cricket-team.mp3).
     2. Under the meta cards the page carries
          <div class="listen-slot" data-listen-slot></div>
        Add the recording's path to it:
          <div class="listen-slot" data-listen-slot data-listen-audio="audio/articles/<page-name>.mp3"></div>
   The .listen-slot rule in <head> reserves the player's height only when
   data-listen-audio is set, so pages without a recording show no gap and
   nothing moves when the player appears.

   The previous text-to-speech version is in git history (commit 3bb7754). */
(function () {
  'use strict';

  var SKIP_SECONDS = 15;
  var RATES = [1, 1.25, 1.5, 0.75];

  var src = document.querySelector('[data-listen-audio]');
  if (!src) return;
  var slot = src.hasAttribute('data-listen-slot') ? src : document.querySelector('[data-listen-slot]');
  var url = src.getAttribute('data-listen-audio');
  if (!url) return;

  var base = (document.documentElement.lang || 'en').toLowerCase().split('-')[0];
  var L = base === 'hi'
    ? { title: 'यह लेख सुनें', play: 'लेख सुनें', pause: 'रोकें', back: '15 सेकंड पीछे', fwd: '15 सेकंड आगे', rate: 'गति', seek: 'लेख में आगे-पीछे जाएँ' }
    : { title: 'Listen to this article', play: 'Listen to this article', pause: 'Pause', back: 'Back 15 seconds', fwd: 'Forward 15 seconds', rate: 'Playback speed', seek: 'Seek through the article' };

  var CSS = '' +
    '.listen{display:flex;align-items:center;gap:14px;margin-top:16px;padding:10px 16px 10px 10px;' +
    'background:#111;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:16px;max-width:560px;' +
    'font-family:inherit;box-sizing:border-box}' +
    '.listen *{box-sizing:border-box}.listen-slot .listen{margin-top:0}' +
    '.listen button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;' +
    'display:inline-flex;align-items:center;justify-content:center}' +
    '.listen button:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:999px}' +
    '.listen-play{width:48px;height:48px;border-radius:50%;background:var(--hti-red,#e31e24)!important;flex-shrink:0}' +
    '.listen-play svg{width:20px;height:20px}' +
    '.listen-skip{width:34px;height:34px;flex-shrink:0;opacity:.85}.listen-skip:hover{opacity:1}' +
    '.listen-skip svg{width:28px;height:28px}' +
    '.listen-mid{flex:1;min-width:0}' +
    '.listen-title{font-size:14px;font-weight:700;line-height:1.3;margin:0 0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.listen-row{display:flex;align-items:center;gap:10px}' +
    '.listen-bar{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.22);position:relative;cursor:pointer}' +
    '.listen-bar::before{content:"";position:absolute;inset:-9px 0}' +
    '.listen-fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:3px;background:var(--hti-red,#e31e24)}' +
    '.listen-time{font-size:12px;font-weight:500;font-variant-numeric:tabular-nums;opacity:.8;white-space:nowrap}' +
    '.listen-rate{font-size:12px;font-weight:700;min-width:44px;height:28px;border:1px solid rgba(255,255,255,.35)!important;' +
    'border-radius:999px!important;flex-shrink:0}' +
    '@media (max-width:520px){.listen{gap:8px;padding-right:12px}.listen-play{width:42px;height:42px}' +
    '.listen-skip{width:28px;height:28px}.listen-skip svg{width:24px;height:24px}.listen-time{display:none}}';

  var ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    back: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 16a9 9 0 1 0 3-6.7" stroke-linecap="round"/><path d="M10 4v5.5H4.5" stroke-linecap="round" stroke-linejoin="round"/><text x="16" y="20" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" stroke="none" font-family="sans-serif">15</text></svg>',
    fwd: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M25 16a9 9 0 1 1-3-6.7" stroke-linecap="round"/><path d="M22 4v5.5h5.5" stroke-linecap="round" stroke-linejoin="round"/><text x="16" y="20" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" stroke="none" font-family="sans-serif">15</text></svg>'
  };

  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  var style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  var audio = new Audio();
  audio.preload = 'metadata'; // fetches only the header, so the length shows before play
  audio.src = url;

  var box = document.createElement('div');
  box.className = 'listen';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', L.title);
  box.innerHTML =
    '<button type="button" class="listen-skip" data-act="back" aria-label="' + L.back + '">' + ICON.back + '</button>' +
    '<button type="button" class="listen-play" data-act="play" aria-label="' + L.play + '">' + ICON.play + '</button>' +
    '<button type="button" class="listen-skip" data-act="fwd" aria-label="' + L.fwd + '">' + ICON.fwd + '</button>' +
    '<div class="listen-mid"><p class="listen-title">' + L.title + '</p>' +
    '<div class="listen-row"><div class="listen-bar" role="slider" tabindex="0" aria-label="' + L.seek + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
    '<div class="listen-fill"></div></div><span class="listen-time">00:00 / --:--</span></div></div>' +
    '<button type="button" class="listen-rate" data-act="rate" aria-label="' + L.rate + '">1x</button>';

  if (slot) slot.appendChild(box);
  else {
    var anchor = document.querySelector('.hero-meta, .hero-meta-row, .article-meta, main h1, h1');
    if (!anchor) return;
    anchor.insertAdjacentElement('afterend', box);
  }

  var play = box.querySelector('.listen-play');
  var bar = box.querySelector('.listen-bar');
  var fill = box.querySelector('.listen-fill');
  var time = box.querySelector('.listen-time');
  var rateBtn = box.querySelector('.listen-rate');

  function render() {
    var d = isFinite(audio.duration) ? audio.duration : 0;
    var pct = d ? audio.currentTime / d * 100 : 0;
    fill.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', Math.round(pct));
    time.textContent = fmt(audio.currentTime) + ' / ' + (d ? fmt(d) : '--:--');
  }
  function setIcon() {
    var on = !audio.paused;
    play.innerHTML = on ? ICON.pause : ICON.play;
    play.setAttribute('aria-label', on ? L.pause : L.play);
  }
  function seek(t) {
    var d = isFinite(audio.duration) ? audio.duration : 0;
    audio.currentTime = Math.max(0, d ? Math.min(d, t) : t);
    render();
  }

  audio.addEventListener('loadedmetadata', render);
  audio.addEventListener('timeupdate', render);
  audio.addEventListener('play', setIcon);
  audio.addEventListener('pause', setIcon);
  audio.addEventListener('ended', function () { audio.currentTime = 0; setIcon(); render(); });
  // Recording missing or unplayable: take the player (and its reserved space) away.
  audio.addEventListener('error', function () { (slot || box).remove(); });

  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'play') { if (audio.paused) audio.play(); else audio.pause(); }
    else if (act === 'back') seek(audio.currentTime - SKIP_SECONDS);
    else if (act === 'fwd') seek(audio.currentTime + SKIP_SECONDS);
    else if (act === 'rate') {
      var rate = RATES[(RATES.indexOf(audio.playbackRate) + 1) % RATES.length];
      audio.playbackRate = rate;
      rateBtn.textContent = rate + 'x';
    }
  });

  bar.addEventListener('click', function (e) {
    var r = bar.getBoundingClientRect();
    var d = isFinite(audio.duration) ? audio.duration : 0;
    if (d) seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * d);
  });
  bar.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { seek(audio.currentTime + SKIP_SECONDS); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { seek(audio.currentTime - SKIP_SECONDS); e.preventDefault(); }
  });
})();
