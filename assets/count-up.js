/* Stats band: each figure counts from 0 to the number in the markup once,
   when it scrolls into view, then stops.
   The real figure stays in the served HTML, so crawlers, visitors without
   JavaScript and visitors who prefer reduced motion see it unchanged.
   lead.html is not included: assets/lead.js already does this there. */
(function () {
  'use strict';

  var DURATION = 2000;

  function init() {
    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var items = new Map();
    document.querySelectorAll('.stats-grid .stat h3, .stats-band .stat-num').forEach(function (el) {
      var raw = el.textContent.trim();
      var m = raw.match(/^(\d+)(\D*)$/); // "300K+" -> 300 and "K+"
      if (!m) return;
      items.set(el, { raw: raw, target: Number(m[1]), suffix: m[2] });
      el.style.fontVariantNumeric = 'tabular-nums';
      el.textContent = '0' + m[2];
    });

    function run(el) {
      var item = items.get(el);
      var start = null;
      function frame(now) {
        if (start === null) start = now;
        var p = Math.min((now - start) / DURATION, 1);
        if (p === 1) {
          el.textContent = item.raw;
          return;
        }
        var eased = 1 - Math.pow(1 - p, 3); // slows down towards the final figure
        el.textContent = Math.round(item.target * eased) + item.suffix;
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        run(e.target);
      });
    }, { threshold: 0.4 });

    items.forEach(function (item, el) { io.observe(el); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
