// Kneaded Therapy kitten companion.
// An orange kitten that sits on the right edge, slides up/down as the visitor scrolls
// (mouse wheel or finger), and, when things go quiet, licks its paws or plays with a ball of yarn.
// Self-contained: injects its own CSS + SVG. Never blocks clicks (pointer-events: none).

(function () {
  if (window.__ktKitten) return;
  window.__ktKitten = true;

  var SIZE = 76;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CSS = '' +
    '.kt-kitten{position:fixed;left:0;top:0;width:' + SIZE + 'px;height:' + SIZE + 'px;z-index:40;pointer-events:none;will-change:transform}' +
    '.kt-kitten svg{width:100%;height:100%;overflow:visible;display:block}' +
    '.kt-kitten.kt-state-walk.dir-down svg{transform:rotate(90deg)}' +
    '.kt-kitten.kt-state-walk.dir-up svg{transform:rotate(-90deg)}' +
    '.kt-kitten .k-walk,.kt-kitten .k-sit,.kt-kitten .k-lickpaw,.kt-kitten .k-yarn{display:none}' +
    '.kt-state-walk .k-walk{display:block}' +
    '.kt-state-sit .k-sit,.kt-state-lick .k-sit,.kt-state-yarn .k-sit{display:block}' +
    '.kt-state-lick .k-lickpaw{display:block}' +
    '.kt-state-yarn .k-yarn{display:block}' +
    '.kt-kitten [class*="k-"]{transform-box:fill-box}' +
    '.k-walk{animation:ktBob .3s ease-in-out infinite alternate}' +
    '.k-leg{transform-origin:50% 0;animation:ktLeg .3s ease-in-out infinite alternate}' +
    '.k-leg.b{animation-direction:alternate-reverse}' +
    '.k-tail-w{transform-origin:90% 90%;animation:ktTail .5s ease-in-out infinite alternate}' +
    '.k-tail-s{transform-origin:10% 90%;animation:ktTail 1.6s ease-in-out infinite alternate}' +
    '.k-eyes{transform-origin:50% 50%;animation:ktBlink 4s infinite}' +
    '.k-lickpaw{transform-origin:50% 100%;animation:ktLick .5s ease-in-out infinite alternate}' +
    '.k-tongue{transform-origin:50% 0;animation:ktTongue .5s ease-in-out infinite alternate}' +
    '.k-batpaw{transform-origin:50% 0;animation:ktBat .7s ease-in-out infinite alternate}' +
    '.k-ball{transform-origin:50% 50%;animation:ktRoll 1.4s ease-in-out infinite alternate}' +
    '.kt-state-sit .k-sit{animation:ktBreathe 2.6s ease-in-out infinite}' +
    '@keyframes ktBob{from{transform:translateY(0)}to{transform:translateY(-3px)}}' +
    '@keyframes ktLeg{from{transform:rotate(-28deg)}to{transform:rotate(28deg)}}' +
    '@keyframes ktTail{from{transform:rotate(-10deg)}to{transform:rotate(14deg)}}' +
    '@keyframes ktBlink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}' +
    '@keyframes ktLick{from{transform:rotate(-8deg) translateY(2px)}to{transform:rotate(8deg) translateY(-3px)}}' +
    '@keyframes ktTongue{from{transform:scaleY(0.4)}to{transform:scaleY(1.1)}}' +
    '@keyframes ktBat{from{transform:rotate(-22deg)}to{transform:rotate(18deg)}}' +
    '@keyframes ktRoll{from{transform:rotate(-40deg) translateX(-2px)}to{transform:rotate(40deg) translateX(2px)}}' +
    '@keyframes ktBreathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.02)}}' +
    '@media print{.kt-kitten{display:none!important}}' +
    '@media (prefers-reduced-motion:reduce){.kt-kitten *{animation:none!important}}';

  var O = '#F29B3C', OD = '#D97A1E', CR = '#FCE3BE', PK = '#F4A7A0', DK = '#4A3226', RED = '#D6382E';

  var SVG = '' +
    '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      // ---- walking (side view, faces right) ----
      '<g class="k-walk">' +
        '<path class="k-tail-w" d="M22 60 C4 58 4 34 16 34" fill="none" stroke="' + O + '" stroke-width="8" stroke-linecap="round"/>' +
        '<rect class="k-leg b" x="27" y="68" width="8" height="20" rx="4" fill="' + OD + '"/>' +
        '<rect class="k-leg" x="58" y="68" width="8" height="20" rx="4" fill="' + OD + '"/>' +
        '<ellipse cx="46" cy="62" rx="27" ry="15" fill="' + O + '"/>' +
        '<path d="M34 49 q3 7 0 13 M46 48 q3 7 0 14 M58 49 q3 7 0 13" stroke="' + OD + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="46" cy="72" rx="16" ry="6" fill="' + CR + '"/>' +
        '<rect class="k-leg" x="34" y="68" width="8" height="20" rx="4" fill="' + O + '"/>' +
        '<rect class="k-leg b" x="65" y="68" width="8" height="20" rx="4" fill="' + O + '"/>' +
        '<circle cx="76" cy="44" r="16" fill="' + O + '"/>' +
        '<polygon points="63,36 64,16 77,30" fill="' + O + '"/><polygon points="66,32 66,22 73,29" fill="' + PK + '"/>' +
        '<polygon points="76,30 88,16 91,38" fill="' + O + '"/><polygon points="80,30 87,22 88,33" fill="' + PK + '"/>' +
        '<path d="M72 30 v6 M78 29 v6" stroke="' + OD + '" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="82" cy="42" r="2.6" fill="' + DK + '"/><circle cx="82.8" cy="41.2" r=".9" fill="#fff"/>' +
        '<ellipse cx="89" cy="48" rx="3.4" ry="2.6" fill="' + CR + '"/><circle cx="91" cy="47" r="1.8" fill="' + PK + '"/>' +
        '<path d="M86 52 q3 3 6 0" stroke="' + DK + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      // ---- sitting (front view) ----
      '<g class="k-sit">' +
        '<path class="k-tail-s" d="M70 88 C94 90 96 62 82 60" fill="none" stroke="' + O + '" stroke-width="9" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="73" rx="25" ry="22" fill="' + O + '"/>' +
        '<ellipse cx="50" cy="78" rx="14" ry="15" fill="' + CR + '"/>' +
        '<ellipse cx="38" cy="91" rx="9" ry="6" fill="' + CR + '"/><ellipse cx="62" cy="91" rx="9" ry="6" fill="' + CR + '"/>' +
        '<circle cx="50" cy="40" r="23" fill="' + O + '"/>' +
        '<polygon points="29,28 31,6 47,19" fill="' + O + '"/><polygon points="33,25 34,13 43,20" fill="' + PK + '"/>' +
        '<polygon points="53,19 69,6 71,28" fill="' + O + '"/><polygon points="57,20 66,13 67,25" fill="' + PK + '"/>' +
        '<path d="M44 20 v8 M50 18 v9 M56 20 v8" stroke="' + OD + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M28 42 h7 M28 48 h8 M72 42 h-7 M72 48 h-8" stroke="' + OD + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<g class="k-eyes"><circle cx="41" cy="38" r="3.4" fill="' + DK + '"/><circle cx="59" cy="38" r="3.4" fill="' + DK + '"/>' +
        '<circle cx="42.2" cy="36.8" r="1.2" fill="#fff"/><circle cx="60.2" cy="36.8" r="1.2" fill="#fff"/></g>' +
        '<ellipse cx="50" cy="48" rx="8" ry="5.5" fill="' + CR + '"/>' +
        '<polygon points="46.5,45 53.5,45 50,49" fill="' + PK + '"/>' +
        '<path d="M50 49 v2 M50 51 q-3 3 -6 1 M50 51 q3 3 6 1" stroke="' + DK + '" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      // ---- lick: raised paw at the mouth ----
      '<g class="k-lickpaw">' +
        '<ellipse cx="38" cy="54" rx="8" ry="11" fill="' + O + '"/>' +
        '<ellipse cx="38" cy="47" rx="6.5" ry="5.5" fill="' + CR + '"/>' +
        '<g class="k-tongue"><ellipse cx="46" cy="53" rx="2.8" ry="3.6" fill="' + PK + '"/></g>' +
      '</g>' +
      // ---- yarn: ball + thread + batting paw ----
      '<g class="k-yarn">' +
        '<path d="M80 92 C96 100 62 100 56 96" fill="none" stroke="' + RED + '" stroke-width="2" stroke-linecap="round"/>' +
        '<g class="k-ball"><circle cx="82" cy="86" r="10" fill="' + RED + '"/>' +
        '<path d="M74 84 q8 -6 16 0 M73 89 q9 -6 18 1 M78 78 q8 8 2 16" stroke="#F4A7A0" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>' +
        '<g class="k-batpaw"><rect x="60" y="72" width="9" height="19" rx="4.5" fill="' + O + '"/>' +
        '<ellipse cx="64.5" cy="90" rx="6" ry="4" fill="' + CR + '"/></g>' +
      '</g>' +
    '</svg>';

  function init() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var el = document.createElement('div');
    el.className = 'kt-kitten kt-state-sit';
    el.innerHTML = SVG;
    document.body.appendChild(el);

    var vw = function () { return window.innerWidth; };
    var vh = function () { return window.innerHeight; };
    var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

    var home = function () { return { x: vw() - SIZE - 6, y: 80 }; };
    var pos = home();
    var target = home();
    var state = 'sit';
    var raf = 0;
    var idleTimer = 0;
    var idleCount = 0;

    function setState(s) {
      state = s;
      el.className = 'kt-kitten kt-state-' + s + (el.classList.contains('dir-down') ? ' dir-down' : '') + (el.classList.contains('dir-up') ? ' dir-up' : '');
    }
    function draw() {
      el.style.transform = 'translate(' + Math.round(pos.x) + 'px,' + Math.round(pos.y) + 'px)';
    }
    draw();

    // Static, bottom-right companion for people who prefer reduced motion.
    if (reduceMotion) return;

    function scheduleIdle() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function () {
        if (raf) return;
        idleCount++;
        setState(idleCount % 2 ? 'lick' : 'yarn');
        idleTimer = setTimeout(function () {
          if (raf) return;
          setState('sit');
          scheduleIdle();
        }, 5500);
      }, 2800);
    }

    // The kitten lives on the right edge and slides up/down with the page scroll.
    function scrollTargetY() {
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - vh());
      var progress = clamp((window.pageYOffset || doc.scrollTop || 0) / max, 0, 1);
      var top = 80, bottom = vh() - SIZE - 12;
      return top + progress * Math.max(0, bottom - top);
    }

    function step() {
      var dy = target.y - pos.y;
      if (Math.abs(dy) < 2) {
        pos.y = target.y;
        draw();
        raf = 0;
        el.classList.remove('dir-up', 'dir-down');
        setState('sit');
        scheduleIdle();
        return;
      }
      var speed = Math.min(7, 1.4 + Math.abs(dy) * 0.06);
      pos.y += dy > 0 ? speed : -speed;
      el.classList.toggle('dir-down', dy > 0);
      el.classList.toggle('dir-up', dy < 0);
      draw();
      raf = requestAnimationFrame(step);
    }

    function onScroll() {
      target = { x: pos.x, y: scrollTargetY() };
      clearTimeout(idleTimer);
      if (!raf) {
        setState('walk');
        raf = requestAnimationFrame(step);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchmove', onScroll, { passive: true });

    // Keep the kitten on screen after resizes.
    window.addEventListener('resize', function () {
      pos.x = vw() - SIZE - 6;
      pos.y = scrollTargetY();
      target = { x: pos.x, y: pos.y };
      draw();
    });

    scheduleIdle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
