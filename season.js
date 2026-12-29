/* Seasonal theme for Williston Family Recipes.
   Picks a theme from the visitor's own date, so nothing needs a yearly update.
   One hillside, redrawn through the year, plus a matching page background and accent color.
   Preview any theme by adding ?season=<name> to an address, for example ?season=halloween
   Names: newyear winter valentines stpatricks spring easter summer july4 fall halloween thanksgiving christmas memorial veterans
   If this file fails to load, the pages fall back to their plain look. */
(function () {
  'use strict';
  var W = 1600, H = 200;

  /* ---------- which theme on which day ---------- */
  function easter(y) { // Gregorian (Western) Easter Sunday
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  }
  function thanksgiving(y) { // fourth Thursday of November
    var first = new Date(y, 10, 1).getDay();
    return new Date(y, 10, 1 + ((4 - first + 7) % 7) + 21);
  }
  function memorial(y) { // last Monday of May
    var last = new Date(y, 4, 31).getDay();
    return new Date(y, 4, 31 - ((last + 6) % 7));
  }
  function pick(now) {
    var y = now.getFullYear(), t = new Date(y, now.getMonth(), now.getDate()).getTime();
    function between(a, b) { return t >= a.getTime() && t <= b.getTime(); }
    function on(m, d) { return new Date(y, m - 1, d); }
    function shift(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
    var e = easter(y), g = thanksgiving(y), v = memorial(y);
    // Holidays first; the first match wins.
    if (between(on(12, 27), on(12, 31)) || between(on(1, 1), on(1, 5))) return 'newyear';
    if (between(on(2, 7), on(2, 14))) return 'valentines';
    if (between(on(3, 11), on(3, 17))) return 'stpatricks';
    if (between(shift(e, -9), e)) return 'easter';
    if (between(shift(v, -3), v)) return 'memorial';
    if (between(on(11, 9), on(11, 11))) return 'veterans';
    if (between(on(6, 28), on(7, 5))) return 'july4';
    if (between(on(10, 15), on(10, 31))) return 'halloween';
    if (between(shift(g, -13), shift(g, 3))) return 'thanksgiving';
    if (between(shift(g, 4), on(12, 26))) return 'christmas';
    // Then plain seasons.
    var m = now.getMonth() + 1;
    return m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'fall';
  }

  /* ---------- drawing helpers ---------- */
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, p) {
    var x = rgb(a), y = rgb(b);
    return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * p).toString(16)).slice(-2); }).join('');
  }
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function wave(y, amp, k, ph) { // repeats exactly every W units, so the strip tiles on wide screens
    return function (x) {
      var u = 2 * Math.PI * x / W;
      return y + amp * Math.sin(k * u + ph) + amp * 0.45 * Math.sin((k + 2) * u + ph * 2);
    };
  }
  function hill(f, c) {
    var d = 'M0 ' + H, x;
    for (x = 0; x <= W; x += 20) d += 'L' + x + ' ' + f(x).toFixed(1);
    return '<path d="' + d + 'L' + W + ' ' + H + 'z" fill="' + c + '"/>';
  }
  function at(x, y, s, inner, rot) {
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')">' + inner + '</g>';
  }
  function each(xs, fn) { return xs.map(fn).join(''); }
  function dots(n, seed, y0, y1, r0, r1, colors, op) {
    var r = rnd(seed), s = '', i;
    for (i = 0; i < n; i++) s += '<circle cx="' + (r() * W).toFixed(0) + '" cy="' + (y0 + r() * (y1 - y0)).toFixed(0) + '" r="' + (r0 + r() * (r1 - r0)).toFixed(1) + '" fill="' + colors[i % colors.length] + '" opacity="' + op + '"/>';
    return s;
  }

  /* motifs are drawn around 0,0; things that stand on a hill have their foot at 0,0 */
  var HEART = 'M0 7C-13 -2 -8 -11 -3.500 -10.500C-1.500 -10.300 0 -8.500 0 -7C0 -8.500 1.500 -10.300 3.500 -10.500C8 -11 13 -2 0 7z';
  function heart(c) { return '<path d="' + HEART + '" fill="' + c + '"/>'; }
  function pine(c, snow) {
    return '<path d="M-2 0h4v-6h-4z" fill="#5b4031"/><path d="M0 -44L-9 -28H-5L-13 -15H-7L-16 -4H16L7 -15H13L5 -28H9z" fill="' + c + '"/>' +
      (snow ? '<path d="M0 -44L-6 -33Q-2 -36 0 -33Q3 -36 6 -33z" fill="' + snow + '"/>' : '');
  }
  function round(c, c2, trunk) {
    return '<path d="M-1.800 0L-1.200 -16H1.200L1.800 0z" fill="' + (trunk || '#6b4a33') + '"/><circle cy="-23" r="12" fill="' + c + '"/><circle cx="-4" cy="-26" r="6.500" fill="' + c2 + '"/>';
  }
  function oak(c, c2) {
    return '<path d="M-2.500 0L-1.500 -12H1.500L2.500 0z" fill="#5a4430"/><ellipse cy="-17" rx="20" ry="9" fill="' + c + '"/><ellipse cx="-8" cy="-21" rx="11" ry="7" fill="' + c2 + '"/><ellipse cx="8" cy="-22" rx="10" ry="6" fill="' + c + '"/>';
  }
  function pumpkin(face) {
    return '<path d="M-1.500 -15Q-1 -20 3 -21L4 -19Q2 -18 1.800 -15z" fill="#55702f"/><ellipse cx="-6" cy="-8" rx="7" ry="8" fill="#d9691c"/><ellipse cx="6" cy="-8" rx="7" ry="8" fill="#d9691c"/><ellipse cy="-8" rx="6.500" ry="8.500" fill="#f08a2c"/>' +
      (face ? '<path d="M-7 -9L-4 -13L-1.500 -9zM7 -9L4 -13L1.500 -9zM-8 -6.500Q0 -4 8 -6.500Q5 -1 0 -1Q-5 -1 -8 -6.500z" fill="#ffe27a"/>' : '');
  }
  function burst(r, c, n, seed) { // firework: tapering spokes with a bright bead at each tip
    var s = '', i, q = rnd(seed), a, l, x, y;
    for (i = 0; i < n; i++) {
      a = 2 * Math.PI * i / n; l = r * (i % 2 ? 0.66 : 0.92 + q() * 0.12); x = Math.cos(a); y = Math.sin(a);
      s += '<path d="M' + (x * r * 0.2).toFixed(1) + ' ' + (y * r * 0.2).toFixed(1) + 'L' + (x * l).toFixed(1) + ' ' + (y * l + l * 0.06).toFixed(1) + '"/>' ;
    }
    var beads = '';
    for (i = 0; i < n; i++) {
      a = 2 * Math.PI * i / n; l = r * (i % 2 ? 0.76 : 1.08);
      beads += '<circle cx="' + (Math.cos(a) * l).toFixed(1) + '" cy="' + (Math.sin(a) * l + l * 0.08).toFixed(1) + '" r="1.500"/>';
    }
    return '<g stroke="' + c + '" stroke-width="1.500" stroke-linecap="round">' + s + '</g><g fill="' + mix(c, '#ffffff', 0.45) + '">' + beads + '</g>';
  }
  function flake(c, w) {
    var s = '', i;
    for (i = 0; i < 6; i++) s += '<path d="M0 0V-10M0 -6L-3 -9M0 -6L3 -9" transform="rotate(' + i * 60 + ')"/>';
    return '<g stroke="' + c + '" stroke-width="' + (w || 1.3) + '" stroke-linecap="round" fill="none">' + s + '</g>';
  }
  function flower(c, mid) {
    var s = '', i;
    for (i = 0; i < 5; i++) s += '<ellipse cy="-5.500" rx="3.600" ry="4.800" transform="rotate(' + i * 72 + ')"/>';
    return '<g fill="' + c + '">' + s + '</g><circle r="2.800" fill="' + mid + '"/>';
  }
  function shamrock(c) {
    return '<path d="M0 0Q1 8 5 12" stroke="' + c + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      each([0, 120, 240], function (a) { return '<path d="M0 0C-10 -5 -7 -13 -3 -12Q-.8 -11.600 0 -9.500Q.8 -11.600 3 -12C7 -13 10 -5 0 0z" fill="' + c + '" transform="rotate(' + a + ')"/>'; });
  }
  function leaf(c) { return '<path d="M0 11Q-10 3 -6 -5Q-3 -9 0 -12Q3 -9 6 -5Q10 3 0 11z" fill="' + c + '"/><path d="M0 15V-6M0 5L-4 1M0 5L4 1M0 0L-3 -4M0 0L3 -4" stroke="#ffffff" stroke-opacity=".5" stroke-width="1" fill="none"/>'; }
  function star(c) { return '<path d="M0 -9L2.100 -2.900L8.600 -2.800L3.400 1.100L5.300 7.300L0 3.600L-5.300 7.300L-3.400 1.100L-8.600 -2.800L-2.100 -2.900z" fill="' + c + '"/>'; }
  function bat(c) { return '<path d="M0 -2L1.500 -5L3 -2Q8 -9 18 -6Q13 -3 13 2Q9 -1 6.500 3Q3 1 0 6Q-3 1 -6.500 3Q-9 -1 -13 2Q-13 -3 -18 -6Q-8 -9 -3 -2L-1.500 -5z" fill="' + c + '"/>'; }
  function egg(c, c2, id) {
    return '<path d="M0 -20C6 -20 9 -11 9 -7A9 7.500 0 0 1 -9 -7C-9 -11 -6 -20 0 -20z" fill="' + c + '"/><path d="M-8.300 -10L-5.500 -7.500L-2.800 -10L0 -7.500L2.800 -10L5.500 -7.500L8.300 -10" stroke="' + c2 + '" stroke-width="1.800" fill="none" stroke-linejoin="round"/><g fill="' + c2 + '"><circle cx="-2.500" cy="-14.500" r="1.200"/><circle cx="2.500" cy="-14.500" r="1.200"/><circle cy="-3.500" r="1.200"/><circle cx="-4.500" cy="-3.800" r="1.200"/><circle cx="4.500" cy="-3.800" r="1.200"/></g>';
  }
  function poppy(c) {
    return '<g fill="' + c + '"><ellipse cx="-5" cy="-1" rx="6" ry="6.500"/><ellipse cx="5" cy="-1" rx="6" ry="6.500"/></g><g fill="' + mix(c, '#ffffff', 0.14) + '"><ellipse cy="-5.500" rx="6.500" ry="5.500"/><ellipse cy="4" rx="6.500" ry="5.500"/></g><circle r="2.900" fill="#2a2426"/>';
  }
  // U.S. flag, hoist at 0,0 (top left), 100 tall, official 1:1.9 shape, 13 stripes and 50 stars. t moves the ripple along.
  function flagPaths(t) {
    var w = 190, b = 100 / 13, i, j, n, red = '', stars = '';
    function rip(x) { return 9 * Math.pow(x / w, 0.75) * Math.sin(2 * Math.PI * 1.3 * x / w - t); } // held still at the pole
    function f(v) { return v.toFixed(1); }
    function band(x1, y0, y1) {
      var a = '', z = '', k, q, n = x1 > 100 ? 18 : 8;
      for (k = 0; k <= n; k++) { q = x1 * k / n; a += (k ? 'L' : 'M') + f(q) + ' ' + f(y0 + rip(q)); z = 'L' + f(q) + ' ' + f(y1 + rip(q)) + z; }
      return a + z + 'z';
    }
    for (i = 0; i < 13; i += 2) red += band(w, i * b, (i + 1) * b);
    for (i = 0; i < 9; i++) { n = i % 2 ? 5 : 6; for (j = 0; j < n; j++) { var x = 76 * (2 * j + 1 + (i % 2)) / 12; stars += 'M' + f(x) + ' ' + f(7 * b * (i + 1) / 10 + rip(x)) + 'h.01'; } }
    return [band(w, 0, 100), red, band(76, 0, 7 * b), stars, band(w, 0, 100)];
  }
  function flag(t, id) {
    var p = flagPaths(t), a = ['fill="#ffffff"', 'fill="#b22234"', 'fill="#3c3b6e"', 'stroke="#ffffff" stroke-width="3.600" stroke-linecap="round"', 'fill="url(#' + id + ')"'];
    return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="146" y2="0" spreadMethod="repeat"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
      p.map(function (d, i) { return '<path d="' + d + '" ' + a[i] + '/>'; }).join('');
  }
  function pole(tall) { return '<path d="M0 0V-' + tall + '" stroke="#e9e6df" stroke-width="' + (tall / 48).toFixed(1) + '"/><circle cy="-' + (tall + 1.5) + '" r="' + (tall / 38).toFixed(1) + '" fill="#d9ab3c"/>'; }
  function fly(x, y, tall, h, half, k, dom) { // half-staff puts the middle of the flag midway up the pole
    return at(x + tall / 96, y + (half ? -(tall + h) / 2 : -tall + 2), h / 100, dom ? '<use href="#flag' + k + '"/>' : flag(k * 2, 'g' + Math.round(x)));
  }
  var avenue = [30, 130, 230, 330, 430, 530, 630, 930, 1030, 1130, 1230, 1330, 1430, 1530];

  /* moving parts. In the still picture the class names do nothing. */
  function move(cls, secs, lag, inner) { return '<g class="' + cls + '" style="animation-duration:' + secs.toFixed(2) + 's;animation-delay:-' + lag.toFixed(2) + 's">' + inner + '</g>'; }
  function still(inner) { return '<g class="still">' + inner + '</g>'; } // hidden while the real thing is falling
  function clouds(ps) { return each(ps, function (p, i) { return move('drift', 38 + (i % 3) * 9, 7 + i * 13, cloud(p[0], p[1])); }); }
  function booms(fs) { return each(fs, function (f, i) { return '<g transform="translate(' + f[0] + ' ' + f[1] + ')">' + move('boom', 4.6 + (i * 7 % 5) * 0.5, i * 2.35, burst(f[2], f[3], 20, i + 3)) + '</g>'; }); }
  function bunny() { // facing right, feet at 0,0
    return '<circle cx="-10" cy="-7" r="3.400" fill="#ffffff"/><ellipse cx="-1" cy="-7.500" rx="9.500" ry="7" fill="#a98467"/><ellipse cx="-4" cy="-1.500" rx="5" ry="2" fill="#94714f"/><ellipse cx="6" cy="-1.300" rx="3" ry="1.600" fill="#94714f"/><ellipse cx="6" cy="-23" rx="1.900" ry="6.500" fill="#94714f" transform="rotate(-16 6 -18)"/><ellipse cx="9" cy="-23" rx="1.900" ry="6.500" fill="#a98467" transform="rotate(-4 9 -18)"/><circle cx="9" cy="-14.500" r="5.200" fill="#a98467"/><circle cx="10.800" cy="-15.500" r=".9" fill="#2a2426"/>';
  }
  function sleigh() { // 220 x 56, travelling right
    function deer(x, y) {
      return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-7 6L-12 15M-5 7L-7 16M6 6L12 13M4 7L8 16" stroke="#8a5a35" stroke-width="1.800" stroke-linecap="round"/><path d="M-9 1Q-9 -3 -4 -3H4L9 -11L13 -8L9 3Q8 7 3 7H-5Q-9 7 -9 1z" fill="#b07a4b"/><ellipse cx="13" cy="-10" rx="4.500" ry="2.800" fill="#b07a4b" transform="rotate(14 13 -10)"/><path d="M-9 0L-12 -2" stroke="#f4e6d4" stroke-width="2.200" stroke-linecap="round"/><path d="M9 -12Q5 -17 7 -22M7 -17L3 -19M10 -12Q10 -17 13 -21M10.500 -17L15 -17" stroke="#e8cfa4" stroke-width="1.300" fill="none" stroke-linecap="round"/><path d="M1 -3V7" stroke="#c9283a" stroke-width="1.800"/></g>';
    }
    return '<svg viewBox="0 0 220 56"><path d="M52 30Q90 24 118 27T206 18" stroke="#e8c15a" stroke-width="1" fill="none"/>' + deer(98, 28) + deer(130, 25) + deer(162, 22) + deer(194, 19) +
      '<path d="M4 20Q-2 26 8 30L14 26z" fill="#8f1a2a"/><ellipse cx="17" cy="19" rx="11" ry="12" fill="#8a5a35"/><path d="M12 8L17 3L21 8" stroke="#e8c15a" stroke-width="1.800" fill="none"/><path d="M29 30V17Q30 9 37 9Q44 9 45 18V30z" fill="#d42c3e"/><path d="M36 20L49 25L50 29" stroke="#d42c3e" stroke-width="4.500" stroke-linecap="round" fill="none"/><circle cx="51" cy="29" r="2.400" fill="#2b2b33"/><circle cx="38" cy="7" r="4.600" fill="#f2c4a0"/><path d="M34 8Q34 17 40 17Q45 16 43 8Q39 11 34 8z" fill="#ffffff"/><path d="M33 4Q36 -3 40 -1Q33 0 28 3" fill="#d42c3e"/><path d="M33 5Q38 1 43 5" stroke="#ffffff" stroke-width="2.600" stroke-linecap="round" fill="none"/><circle cx="28" cy="4" r="2" fill="#ffffff"/><path d="M4 21Q14 28 28 25H48Q56 24 58 15Q64 18 60 28Q56 40 44 40H18Q6 38 4 21z" fill="#b51f33"/><path d="M5 23Q15 30 29 27.500H49Q57 26 59 18" stroke="#ffd873" stroke-width="1.700" fill="none"/><path d="M18 40V46M44 40V46M6 46H56Q67 46 66 38" stroke="#ffd873" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  }
  function batFlock() { return '<svg viewBox="-24 -14 120 60">' + each([[0, 10, 1], [36, 0, 0.75], [62, 24, 0.9]], function (b, i) { return at(b[0], b[1], b[2], move('flap', 0.42 + i * 0.06, i * 0.2, bat('#160b26'))); }) + '</svg>'; }

  function sheaf() {
    var s = '', i;
    for (i = -3; i <= 3; i++) s += '<path d="M' + i * 1.2 + ' 0Q' + i * 0.6 + ' -12 ' + i * 4 + ' -26" stroke="#c98f2b" stroke-width="1.600" fill="none"/><ellipse cx="' + i * 4.2 + '" cy="-28" rx="2" ry="5" fill="#eebf55" transform="rotate(' + i * 9 + ' ' + i * 4.2 + ' -28)"/>';
    return s + '<path d="M-5 -10H5" stroke="#9c3d1c" stroke-width="3"/>';
  }
  function strand(y, sag, step, draw) { // garland hung across the top; repeats every 400 units
    var s = '', w = 400, i, x, n = w / step;
    for (i = 0; i < W / w; i++) {
      s += '<path d="M' + i * w + ' ' + y + 'Q' + (i * w + w / 2) + ' ' + (y + sag * 2) + ' ' + (i + 1) * w + ' ' + y + '" stroke="#2b2b33" stroke-width="1.500" fill="none"/>';
      for (x = 0; x < n; x++) { var u = (x + 0.5) / n; s += at(i * w + u * w, y + 4 * sag * u * (1 - u), 1, draw(i * n + x)); }
    }
    return s;
  }
  /* digits for the sparkler-written year, each in a 24 x 40 box */
  var DIG = ['M12 1C2 1 1 12 1 20S2 39 12 39S23 28 23 20S22 1 12 1z', 'M5 8L13 1V39', 'M2 10C2 -2 22 -2 22 11C22 21 8 27 2 39H23', 'M2 5C8 -2 21 0 21 10C21 17 15 19 9 19C16 19 23 22 23 29C23 40 7 42 1 33', 'M18 39V1L1 27H23', 'M21 1H5L3 18C9 13 23 14 23 26C23 40 7 42 1 34', 'M19 1C8 5 1 16 1 27C1 43 23 43 23 27C23 14 6 13 2 24', 'M1 1H23L9 39', 'M12 19C0 17 1 1 12 1S24 17 12 19C-2 21 -2 39 12 39S26 21 12 19z', 'M5 39C16 35 23 24 23 13C23 -3 1 -3 1 13C1 26 18 27 22 16'];
  function year(n, cx, y) {
    var ds = String(n).split(''), x0 = cx - (ds.length * 36 - 12) / 2;
    return each(ds, function (d, i) {
      var p = '<path d="' + DIG[+d] + '" fill="none" stroke-linecap="round" stroke-linejoin="round" ';
      return '<g transform="translate(' + (x0 + i * 36) + ' ' + y + ')">' + p + 'stroke="#ffb938" stroke-opacity=".28" stroke-width="10"/>' + p + 'stroke="#ffcf5e" stroke-width="3.500"/>' + p + 'stroke="#fffbe6" stroke-width="2.200" stroke-dasharray="0 5"/></g>';
    });
  }

  /* ---------- the hillside, by season ---------- */
  var far = wave(118, 13, 2, 0.6), near = wave(146, 11, 3, 2.1), edge = wave(182, 6, 2, 4.2);
  var trees = [40, 150, 262, 395, 540, 655, 742, 905, 985, 1090, 1230, 1342, 1465, 1560];
  var warm = ['#c8452b', '#e0782a', '#efae3a', '#b5352c', '#d99a2b'];

  var T = {
    newyear: {
      bg: '#f3f2fb', dark: '#12132b', accent: '#45409a', accentD: '#f0c766', sky: ['#0a1236', '#5b3f86'],
      fall: 'confetti', back: function () {
        return dots(90, 7, 4, 120, 0.5, 1.3, ['#ffffff', '#ffe9b0'], 0.7);
      },
      fx: function (now, dom) {
        return booms([[655, 62, 44, '#ff7f9e'], [958, 54, 40, '#6fd6e8'], [590, 40, 22, '#c79bff'], [1012, 88, 26, '#ffd166'], [722, 92, 18, '#ffd166'], [90, 60, 38, '#ffd166'], [250, 44, 28, '#6fd6e8'], [400, 74, 46, '#c79bff'], [545, 34, 22, '#ffd166'], [1075, 82, 28, '#ffd166'], [1200, 48, 42, '#ff7f9e'], [1370, 70, 34, '#c79bff'], [1510, 40, 28, '#ffd166']]);
      },
      front: function (now) {
        var y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
        return year(y, 806, 46) + hill(far, '#251f55') + hill(near, '#17163f') +
          each(trees, function (x, i) { return each([0, 13, 27], function (o) { return '<rect x="' + (x + o) + '" y="' + (near(x + o) + 7 + (i * 5 + o) % 11).toFixed(1) + '" width="3" height="4" fill="#ffd98a"/>'; }); });
      },
      tile: function (d) {
        var r = rnd(41), c = ['#d6a02c', '#7a72d6', '#e0708f', '#3aa9bd'], s = '', i;
        for (i = 0; i < 30; i++) s += '<rect x="-4" y="-1.500" width="8" height="3" rx="1" fill="' + c[i % 4] + '" transform="translate(' + (8 + (i % 6) * 40 + r() * 24).toFixed(0) + ' ' + (10 + Math.floor(i / 6) * 48 + r() * 28).toFixed(0) + ') rotate(' + (r() * 180).toFixed(0) + ')"/>';
        return s;
      }
    },
    winter: {
      bg: '#f1f7fb', dark: '#111a22', accent: '#1f6286', accentD: '#8ccbe8', sky: ['#9fc6e0', '#e6f1f7'],
      fall: 'snow', back: function () {
        return hill(far, '#c3d9e7') + each(trees, function (x) { return at(x + 30, far(x + 30) + 3, 0.55, pine('#7fa3b3')); });
      },
      fx: function (now, dom) {
        return still(dots(110, 5, 0, 150, 1, 2.6, ['#ffffff'], 0.95));
      },
      front: function (now) {
        return hill(near, '#dbe9f2') + each(trees, function (x, i) { return at(x, near(x) + 6, 0.85 + (i % 3) * 0.2, pine('#2f6470', '#ffffff')); });
      },
      tile: function () { return at(50, 48, 1.3, flake('#5fa3c6')) + at(170, 96, 0.9, flake('#5fa3c6')) + at(86, 170, 1, flake('#5fa3c6')) + at(206, 210, 1.4, flake('#5fa3c6')); }
    },
    valentines: {
      bg: '#fdf3f4', dark: '#24121a', accent: '#b3264a', accentD: '#ff9db1', sky: ['#f5a9b8', '#fde3df'],
      back: function () {
        return '';
      },
      fx: function (now, dom) {
        return each([[80, 60], [230, 36], [420, 66], [610, 40], [700, 74], [850, 34], [965, 62], [1130, 40], [1300, 68], [1480, 38]], function (p, i) {
          return '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' + move('bob', 6 + (i % 4) * 1.3, i * 1.7, '<path d="M0 8q6 16 -2 34" stroke="#ffffff" stroke-width="1.200" fill="none"/>' + at(0, 0, 1.5 + (i % 3) * 0.35, heart(['#d63558', '#ffffff', '#ee6f88'][i % 3]))) + '</g>';
        });
      },
      front: function (now) {
        return hill(far, '#e58a9c') + hill(near, '#cd5a75') + each(trees, function (x, i) { return '<path d="M' + (x - 1.5) + ' ' + (near(x) + 5).toFixed(1) + 'h3v-20h-3z" fill="#7b2f42"/>' + at(x, near(x) - 21, 1.3 + (i % 2) * 0.35, heart(['#a81f42', '#f7c3cb'][i % 2])); });
      },
      tile: function () { return at(46, 50, 1.2, heart('#e0657f'), -12) + at(168, 88, 0.8, heart('#e0657f'), 14) + at(92, 168, 0.9, heart('#e0657f'), 8) + at(208, 206, 1.3, heart('#e0657f'), -8); }
    },
    stpatricks: {
      bg: '#f2f8f0', dark: '#101c14', accent: '#1c6b38', accentD: '#86d79b', sky: ['#a9d5e6', '#eff7e2'],
      back: function () {
        return each([330, 806, 1290], function (cx) { return each([0, 1, 2, 3, 4, 5], function (i) { return '<circle cx="' + cx + '" cy="150" r="' + (124 - i * 8) + '" fill="none" stroke="' + ['#e2544f', '#f0913c', '#f6d04a', '#5fb562', '#4a90cf', '#8a65b8'][i] + '" stroke-width="8" opacity=".8"/>'; }); });
      },
      fx: function (now, dom) {
        return clouds([[150, 40], [560, 48], [690, 92], [935, 66], [1060, 36], [1500, 44]]);
      },
      front: function (now) {
        return hill(far, '#6db36a') + hill(near, '#3b8f4b') + each(trees, function (x, i) { return at(x, near(x) + 16, 0.8 + (i % 3) * 0.2, shamrock(['#1f6e35', '#a5dc9a'][i % 2])); });
      },
      tile: function () { return at(48, 50, 1.2, shamrock('#4da365'), -10) + at(170, 92, 0.8, shamrock('#4da365'), 14) + at(90, 170, 0.9, shamrock('#4da365'), 6) + at(208, 208, 1.2, shamrock('#4da365'), -14); }
    },
    spring: {
      bg: '#fbf7fa', dark: '#1a1720', accent: '#8a3c86', accentD: '#eaa6e2', sky: ['#8fc9ea', '#fdf1dd'],
      fall: 'petal', back: function () {
        return '';
      },
      fx: function (now, dom) {
        return clouds([[180, 40], [700, 34], [960, 56], [1330, 42]]);
      },
      front: function (now) {
        // rows of a flower field rolling over the hill
        var rows = ['#8a6cc4', '#ee7fa6', '#f8d05a', '#f2934a', '#d65c90', '#7c9be0'];
        return hill(far, '#8fc07a') + each(rows, function (c, i) { function row(o) { return function (x) { return near(x) - 8 + i * 9 + o; }; } return hill(row(0), '#4f8f4a') + hill(row(1.8), c); });
      },
      tile: function () { return at(48, 50, 1.2, flower('#d884c0', '#f0b93a')) + at(168, 92, 0.9, flower('#8f86d8', '#f0b93a'), 20) + at(92, 168, 0.9, flower('#ee9a62', '#fff3c4'), 40) + at(208, 208, 1.2, flower('#d884c0', '#f0b93a'), 10); }
    },
    easter: {
      bg: '#f7f5fc', dark: '#1a1826', accent: '#6b4aa8', accentD: '#cdb4f5', sky: ['#c3b8ec', '#fde8dc'],
      back: function () {
        return hill(far, '#a9d694');
      },
      fx: function (now, dom) {
        return clouds([[240, 44], [690, 48], [930, 34], [1400, 50]]) + '<g transform="translate(700 ' + (near(700) + 3).toFixed(1) + ')"><g class="bunny">' + bunny() + '</g></g>';
      },
      front: function (now) {
        var c = [['#f48fb1', '#fff3f7'], ['#7cc7e8', '#fffdf0'], ['#f9d35c', '#a06cc9'], ['#a58be0', '#fdf0b8'], ['#ff9f7a', '#fffaf0']];
        return hill(near, '#78bd6c') +
          each(trees, function (x, i) { var p = c[i % 5]; return at(x, near(x) + 17, 1.1 + (i % 3) * 0.2, egg(p[0], p[1]), (i % 3 - 1) * 9) + '<path d="M' + (x - 15) + ' ' + (near(x) + 20).toFixed(1) + 'l4 -11l3 9l4 -13l4 12l4 -11l4 12l4 -9l3 11z" fill="#5da556"/>'; });
      },
      tile: function () { return at(48, 58, 1.1, egg('#e39ab8', '#ffffff'), -12) + at(170, 98, 0.8, egg('#8dbfe0', '#ffffff'), 14) + at(92, 178, 0.9, egg('#b19be6', '#ffffff'), 8) + at(208, 216, 1.1, egg('#ecc757', '#ffffff'), -8); }
    },
    summer: {
      bg: '#fdf9ee', dark: '#1d1a12', accent: '#0f6a78', accentD: '#79d0dc', sky: ['#5cb9dc', '#ffeec2'],
      back: function () {
        return '';
      },
      fx: function (now, dom) {
        return at(806, 66, 1, move('spin', 90, 0, each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], function (i) { return '<path d="M0 -40V-52" stroke="#ffd24a" stroke-width="5" stroke-linecap="round" transform="rotate(' + i * 30 + ')"/>'; })) + '<circle r="31" fill="#ffd24a"/>') +
          clouds([[150, 44], [470, 34], [690, 60], [1130, 40], [1420, 56]]);
      },
      front: function (now) {
        return hill(far, '#e3bd66') + hill(near, '#d19f3f') + each(trees, function (x, i) { return at(x, near(x) + 6, 0.85 + (i % 3) * 0.22, oak('#4c7140', '#638a50')); });
      },
      tile: function () { // citrus slices
        function slice(c) { return '<circle r="11" fill="none" stroke="' + c + '" stroke-width="2"/>' + each([0, 60, 120, 180, 240, 300], function (a) { return '<path d="M0 -1.500L-3.600 -7.500Q0 -9.500 3.600 -7.500z" fill="' + c + '" transform="rotate(' + a + ')"/>'; }); }
        return at(48, 50, 1.2, slice('#e8b22e')) + at(170, 94, 0.85, slice('#7fb84a'), 20) + at(92, 170, 0.95, slice('#ee8f3c'), 10) + at(208, 208, 1.2, slice('#e8b22e'), 30);
      }
    },
    july4: {
      bg: '#f4f6fb', dark: '#10162a', accent: '#b01f33', accentD: '#ff9a9f', sky: ['#081a44', '#3c4f8c'],
      back: function () {
        return dots(70, 9, 30, 120, 0.5, 1.2, ['#ffffff'], 0.7);
      },
      fx: function (now, dom) {
        return booms([[100, 76, 40, '#ff5a63'], [270, 62, 30, '#ffffff'], [420, 82, 42, '#7fb2ff'], [560, 60, 26, '#ff5a63'], [690, 82, 42, '#ff5a63'], [806, 66, 34, '#ffffff'], [925, 84, 42, '#7fb2ff'], [1060, 62, 28, '#ffffff'], [1200, 80, 42, '#ff5a63'], [1370, 66, 34, '#7fb2ff'], [1510, 80, 34, '#ffffff']]);
      },
      front: function (now) {
        return hill(far, '#1b2a5c') + hill(near, '#111d45') + each(trees, function (x, i) { return at(x, near(x) + 6, 0.8 + (i % 3) * 0.2, oak('#0b1433', '#0b1433')); }) +
          strand(0, 9, 25, function (i) { return '<path d="M-10 0H10L0 18z" fill="' + ['#d8283c', '#ffffff', '#3d6fc4'][i % 3] + '"/>'; });
      },
      tile: function () { return at(48, 50, 1.3, star('#d65a68'), -10) + at(170, 92, 0.9, star('#5f82c9'), 14) + at(92, 170, 1, star('#5f82c9'), 8) + at(208, 208, 1.3, star('#d65a68'), -14); }
    },
    memorial: { // early light, one flag, a field of poppies
      bg: '#faf6f3', dark: '#1a1616', accent: '#9a2630', accentD: '#f3a3a0', sky: ['#7f9dbb', '#f6dcc6'],
      back: function () {
        return hill(far, '#93a88a') + at(780, near(780) + 6, 1, pole(124));
      },
      fx: function (now, dom) {
        // Flag Code, 4 U.S.C. 7(m): on Memorial Day the flag flies at half-staff until noon, then is raised.
        var v = memorial(now.getFullYear()), half = preview || (now.toDateString() === v.toDateString() && now.getHours() < 12);
        return fly(780, near(780) + 6, 124, 36, half, 0, dom);
      },
      front: function (now) {
        var r = rnd(29), s = '', i, x;
        for (i = 0; i < 150; i++) { x = (i * 10.67 + r() * 8) % W; s += at(x, near(x) + 9 + r() * 32, 0.3 + r() * 0.22, poppy(['#c22f35', '#d5453f', '#ad2530'][i % 3])); }
        return hill(near, '#64805f') + s;
      },
      tile: function () { return at(48, 50, 1.1, poppy('#cf4a4a')) + at(170, 94, 0.8, poppy('#cf4a4a'), 20) + at(92, 170, 0.85, poppy('#cf4a4a'), 40) + at(208, 208, 1.1, poppy('#cf4a4a'), 10); }
    },
    veterans: { // clear day, an avenue of flags at full staff
      bg: '#f4f6fa', dark: '#121826', accent: '#2c4a82', accentD: '#a5c0f0', sky: ['#5f9fd0', '#e3eef5'],
      back: function () {
        return hill(far, '#a9a76a') + at(780, near(780) + 6, 1, pole(124)) + each(avenue, function (x) { return at(x, near(x) + 6, 1, pole(62)); });
      },
      fx: function (now, dom) {
        return clouds([[180, 36], [640, 30], [1010, 40], [1380, 34]]) + fly(780, near(780) + 6, 124, 36, false, 0, dom) + each(avenue, function (x, i) { return fly(x, near(x) + 6, 62, 20, false, i % 2, dom); });
      },
      front: function (now) {
        return hill(near, '#7f8a4c');
      },
      tile: function () { return at(48, 50, 1.2, star('#5f7fb8')) + at(170, 92, 0.8, star('#c0606a')) + at(92, 170, 0.9, star('#c0606a')) + at(208, 208, 1.2, star('#5f7fb8')); }
    },
    fall: {
      bg: '#fcf6ec', dark: '#1f1711', accent: '#a03c17', accentD: '#f2a06b', sky: ['#efb978', '#fdf0d5'],
      fall: 'leaf', back: function () {
        return hill(far, '#d79a4b') + each(trees, function (x, i) { return at(x + 40, far(x + 40) + 3, 0.6, round(warm[(i + 2) % 5], warm[(i + 2) % 5])); });
      },
      fx: function (now, dom) {
        var r = rnd(17);
        return still(each(new Array(26).join('x').split(''), function (_, i) { return at(i * 63 + r() * 40, 12 + r() * 90, 0.45 + r() * 0.2, leaf(warm[i % 5]), Math.round(r() * 360)); }));
      },
      front: function (now) {
        return hill(near, '#b9702f') + each(trees, function (x, i) { return at(x, near(x) + 7, 1.05 + (i % 3) * 0.25, round(warm[i % 5], mix(warm[i % 5], '#ffffff', 0.18))); });
      },
      tile: function () { return at(48, 50, 1.2, leaf('#dc8a45'), -28) + at(170, 92, 0.9, leaf('#cf6248'), 34) + at(92, 170, 0.9, leaf('#e0ab45'), 70) + at(208, 208, 1.2, leaf('#dc8a45'), 150); }
    },
    halloween: {
      bg: '#fbf5ef', dark: '#1a1222', accent: '#a84a08', accentD: '#ffab5c', sky: ['#24123f', '#d86a26'],
      cross: 'bats', back: function () {
        return dots(50, 13, 4, 60, 0.5, 1.2, ['#ffe9c4'], 0.7) + '<circle cx="806" cy="70" r="46" fill="#ffe9ae"/><circle cx="792" cy="58" r="7" fill="#f3d48c"/><circle cx="824" cy="84" r="9" fill="#f3d48c"/><circle cx="820" cy="50" r="4" fill="#f3d48c"/>';
      },
      fx: function (now, dom) {
        return each([[120, 50, 1], [300, 34, 0.7], [455, 66, 1.1], [640, 42, 0.9], [712, 74, 0.65], [842, 60, 0.8], [935, 34, 1], [1000, 78, 0.6], [1180, 44, 1.1], [1390, 62, 0.8], [1530, 36, 1]], function (b, i) {
          return at(b[0], b[1], b[2], move('swoop', 9 + (i % 4) * 2, i * 2.3, move('flap', 0.5 + (i % 3) * 0.08, i * 0.13, bat('#160b26'))), (i % 3 - 1) * 10); });
      },
      front: function (now) {
        return hill(far, '#43204a') + hill(near, '#24122f') + each(trees, function (x, i) { return at(x, near(x) + 17, 1.1 + (i % 3) * 0.25, pumpkin(true)); });
      },
      tile: function () { return at(50, 48, 1, bat('#7c5a93'), -8) + at(172, 98, 0.95, pumpkin(true)) + at(92, 176, 1.05, pumpkin(true)) + at(206, 206, 1, bat('#7c5a93'), 10); }
    },
    thanksgiving: {
      bg: '#fbf5ea', dark: '#1f1610', accent: '#8c3a1e', accentD: '#f0ab74', sky: ['#d9774a', '#fbdc9a'],
      fall: 'leaf', back: function () {
        return '<circle cx="806" cy="96" r="40" fill="#fff0bd"/>' + hill(far, '#b8763a') + each(trees, function (x, i) { return at(x + 45, far(x + 45) + 3, 0.6, round(warm[i % 5], warm[i % 5])); });
      },
      fx: function (now, dom) {
        return '';
      },
      front: function (now) {
        return hill(near, '#8b5226') +
          each(trees, function (x, i) { return i % 2 ? at(x, near(x) + 16, 1.05, sheaf()) : at(x - 11, near(x) + 17, 1.3, pumpkin(false)) + at(x + 13, near(x) + 19, 0.9, pumpkin(false)); });
      },
      tile: function () { return at(48, 62, 1.1, pumpkin(false)) + at(170, 92, 0.9, leaf('#cf7045'), 34) + at(92, 184, 0.9, sheaf()) + at(208, 208, 1.1, leaf('#dba046'), 150); }
    },
    christmas: {
      bg: '#f5f8f6', dark: '#101b17', accent: '#a81c2b', accentD: '#ff9a94', sky: ['#0c2338', '#3f6d7a'],
      fall: 'snow', cross: 'sleigh', back: function () {
        return dots(40, 33, 24, 80, 0.5, 1, ['#ffffff'], 0.6) + hill(far, '#9fbfcb') + each(trees, function (x) { return at(x + 34, far(x + 34) + 3, 0.6, pine('#2c5a58')); });
      },
      fx: function (now, dom) {
        return still(dots(80, 21, 24, 150, 0.6, 1.8, ['#ffffff'], 0.85));
      },
      front: function (now) {
        var c = ['#e8384a', '#ffd257', '#4cc37a', '#4fa3ea'];
        return hill(near, '#dce9ee') +
          each(trees, function (x, i) {
            return at(x, near(x) + 9, x === 742 || x === 905 ? 1.35 : 0.95 + (i % 3) * 0.2, pine('#17573a') + each([[-6, -29], [4, -24], [-7, -16], [6, -13], [-10, -6], [0, -8], [10, -5]], function (p, j) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.700" fill="' + c[(i + j) % 4] + '"/>'; }) + '<g transform="translate(0 -46) scale(.6)">' + star('#ffd257') + '</g>');
          }) + strand(0, 10, 25, function (i) { return '<path d="M-2.500 0h5v4h-5z" fill="#2b2b33"/><ellipse cy="10" rx="4.500" ry="7" fill="' + c[i % 4] + '"/>'; });
      },
      tile: function () {
        function holly() { return '<path d="M0 0Q-5 -9 -14 -8Q-13 1 0 0zM0 0Q5 -9 14 -8Q13 1 0 0z" fill="#4d9a72"/><circle cx="-2.500" cy="3" r="3" fill="#d4515e"/><circle cx="3" cy="3" r="3" fill="#d4515e"/>'; }
        return at(48, 50, 1.1, holly(), -10) + at(170, 92, 0.9, flake('#7ab0a6')) + at(92, 170, 1, flake('#7ab0a6')) + at(208, 208, 1.1, holly(), 12);
      }
    }
  };
  function cloud(x, y) { return '<g fill="#ffffff" opacity=".8"><ellipse cx="' + x + '" cy="' + y + '" rx="34" ry="8"/><circle cx="' + (x - 9) + '" cy="' + (y - 6) + '" r="10"/><circle cx="' + (x + 8) + '" cy="' + (y - 4) + '" r="8"/></g>'; }

  /* ---------- put it on the page ---------- */
  function url(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  // part: 'all' is the complete still picture; 'back' and 'front' are the layers the moving parts sit between
  function scene(t, now, bg, night, part) {
    var a = '', z = '';
    if (part !== 'front') a = '<rect width="' + W + '" height="' + H + '" fill="url(#s)"/>' + t.back(now);
    if (part === 'all') a += t.fx(now, false);
    if (part !== 'back') { a += t.front(now); z = hill(edge, bg); }
    return url('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.sky[0] + '"/><stop offset=".75" stop-color="' + t.sky[1] + '"/></linearGradient>' +
      '<filter id="n" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values=".68 0 0 0 .009 0 .68 0 0 .012 0 0 .68 0 .028 0 0 0 1 0"/></filter></defs><g' + (night ? ' filter="url(#n)"' : '') + '>' + a + '</g>' + z + '</svg>');
  }
  function tile(t, op) { return url('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><g opacity="' + op + '">' + t.tile() + '</g></svg>'); }

  var list = /(\/|\/index\.html|\/meal-prep\.html)$/.test(location.pathname);
  var night = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  var shown = '', current = '', preview = false, el = document.createElement('style');
  document.head.appendChild(el);

  /* ---------- motion ----------
     Lives in the picture at the top, plus a few flakes, leaves or petals down the first screen of the two list pages.
     Recipe pages keep all motion in the picture, away from the ingredients and steps.
     Off for anyone whose device asks for reduced motion; the footer button turns it on or off and is remembered. */
  function hops() { // the rabbit follows the ridge from one side to the other
    var s = '', n = 40, i, x, y0 = near(700);
    for (i = 0; i <= n; i++) {
      x = W * i / n;
      s += (100 * i / n).toFixed(2) + '%{transform:translate(' + (x - 700) + 'px,' + (near(x) - y0).toFixed(1) + 'px)}';
      if (i < n) s += (100 * (i + 0.5) / n).toFixed(2) + '%{transform:translate(' + (x + W / n / 2 - 700) + 'px,' + (near(x + W / n / 2) - y0 - 9).toFixed(1) + 'px)}';
    }
    return s;
  }
  var on = 'html[data-motion=on] ';
  var MOVES = '#season,#drift{position:absolute;z-index:-1;left:0;right:0;overflow:hidden;pointer-events:none}#season{top:0;height:var(--tall)}#drift{top:var(--tall);height:100vh}' +
    '#season>.lay{position:absolute;top:0;left:0;right:0;bottom:0;background:center top/auto 100% repeat-x}' +
    '#season>.fx{position:absolute;top:0;left:50%;height:var(--tall);display:flex}#season>.fx svg{flex:none;height:var(--tall);width:calc(var(--tall)*8)}' +
    '.bit{position:absolute;top:-24px;display:none}.bit svg{display:block;width:100%;height:100%;overflow:visible}' + on + '.bit{display:block;animation:fall linear infinite}' + on + '.still{display:none}' +
    '.cross{position:absolute;top:calc(var(--tall)*.2);left:0;height:calc(var(--tall)*.27);transform:translateX(-400px)}.cross svg{display:block;height:100%;overflow:visible}.cross.bats{height:calc(var(--tall)*.24)}' +
    on + '.cross{animation:cross 34s linear 1.5s infinite}' + on + '.cross.bats{animation-duration:26s}' +
    on + '.boom{animation:boom ease-out infinite}' + on + '.bob{animation:bob ease-in-out infinite alternate}' + on + '.drift{animation:drift ease-in-out infinite alternate}' + on + '.spin{animation:spin linear infinite}' +
    on + '.flap{animation:flap ease-in-out infinite alternate}' + on + '.swoop{animation:swoop ease-in-out infinite alternate}' + on + '.bunny{animation:hop 44s ease-in-out -15s infinite}' +
    '#motion{font:inherit;color:inherit;background:none;border:0;padding:8px 0;margin-left:14px;text-decoration:underline;cursor:pointer}' +
    '@keyframes fall{0%{transform:translate3d(0,0,0) rotate(0)}85%{opacity:var(--o)}100%{transform:translate3d(var(--dx),var(--dy),0) rotate(var(--r));opacity:0}}' +
    '@keyframes cross{0%{transform:translate3d(-400px,14px,0)}42%,100%{transform:translate3d(calc(100vw + 20px),-8px,0)}}' +
    '@keyframes boom{0%{transform:scale(.04);opacity:0}5%{opacity:1}26%{transform:scale(1);opacity:1}52%{transform:translateY(5px) scale(1.05);opacity:0}100%{transform:scale(1.05);opacity:0}}' +
    '@keyframes bob{from{transform:translate(-3px,5px)}to{transform:translate(4px,-6px)}}@keyframes drift{from{transform:translateX(-45px)}to{transform:translateX(45px)}}@keyframes spin{to{transform:rotate(360deg)}}' +
    '@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(.35)}}@keyframes swoop{0%{transform:translate(-26px,6px)}50%{transform:translate(4px,-10px)}100%{transform:translate(28px,4px)}}' +
    '@keyframes hop{' + hops() + '}';

  function bits(kind, n, seed, dy, page) { // dy: how far they fall
    var r = rnd(seed), s = '', i, size, art, secs, op;
    for (i = 0; i < n; i++) {
      if (kind === 'snow') { size = page ? 12 + r() * 10 : 3 + r() * 4; art = page ? at(0, 0, 1, flake('#5fa3c6')) : '<circle r="10" fill="#ffffff"/>'; secs = page ? 16 + r() * 10 : 7 + r() * 6; op = page ? 0.45 : 0.95; }
      else if (kind === 'leaf') { size = page ? 18 + r() * 8 : 9 + r() * 6; art = leaf(warm[i % 5]); secs = page ? 15 + r() * 9 : 8 + r() * 6; op = page ? 0.4 : 1; }
      else if (kind === 'petal') { size = page ? 11 + r() * 6 : 6 + r() * 4; art = '<path d="M0 -9Q9 -2 0 9Q-9 -2 0 -9z" fill="' + ['#ee7fa6', '#d884c0', '#f2934a'][i % 3] + '"/>'; secs = page ? 16 + r() * 9 : 9 + r() * 6; op = page ? 0.4 : 0.9; }
      else { size = 14; art = '<rect x="-7" y="-2.500" width="14" height="5" rx="1.500" fill="' + ['#d6a02c', '#7a72d6', '#e0708f', '#3aa9bd'][i % 4] + '"/>'; secs = 13 + r() * 9; op = 0.5; }
      s += '<span class="bit" style="left:' + ((i + r()) / n * 100).toFixed(1) + '%;width:' + size.toFixed(0) + 'px;height:' + size.toFixed(0) + 'px;opacity:' + op + ';--o:' + op + ';--dx:' + (r() * 90 - 30).toFixed(0) + 'px;--dy:' + dy + ';--r:' + (kind === 'snow' ? 90 : 200 + r() * 500).toFixed(0) + 'deg;animation-duration:' + secs.toFixed(1) + 's;animation-delay:-' + (r() * secs).toFixed(1) + 's"><svg viewBox="-12 -12 24 24">' + art + '</svg></span>';
    }
    return s;
  }
  var layer, below, raf = 0, wide = 1;
  function copies() { return window.innerWidth > (list ? 1360 : 896) ? 3 : 1; }
  function build() { // the moving picture goes over the still one, which stays as the fallback
    if (!document.body || !current) return;
    var t = T[current], now = new Date(), dark = night.matches, bg = dark ? t.dark : t.bg, i, one, all = '';
    if (!layer) {
      layer = document.createElement('div'); layer.id = 'season'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer);
      below = document.createElement('div'); below.id = 'drift'; below.setAttribute('aria-hidden', 'true'); document.body.appendChild(below);
    }
    wide = copies();
    one = '<svg viewBox="0 0 ' + W + ' ' + H + '">' + t.fx(now, true) + '</svg>';
    for (i = 0; i < wide; i++) all += one;
    var flags = one.indexOf('#flag') > 0 ? '<svg width="0" height="0" style="position:absolute"><defs><g id="flag0">' + flag(0, 'gf0') + '</g><g id="flag1">' + flag(2, 'gf1') + '</g></defs></svg>' : '';
    layer.innerHTML = flags + '<div class="lay"></div><div class="fx" style="transform:translateX(-50%)' + (dark ? ';filter:brightness(.8)' : '') + '">' + all + '</div>' +
      (t.fall && t.fall !== 'confetti' ? bits(t.fall, Math.min(44, Math.round(window.innerWidth / (t.fall === 'snow' ? 18 : 48))), 77, 'calc(var(--tall) + 24px)', false) : '') +
      (t.cross ? '<div class="cross ' + t.cross + '">' + (t.cross === 'sleigh' ? sleigh() : batFlock()) + '</div>' : '') + '<div class="lay"></div>';
    var lays = layer.querySelectorAll('.lay');
    lays[0].style.backgroundImage = scene(t, now, bg, dark, 'back');
    lays[1].style.backgroundImage = scene(t, now, bg, dark, 'front');
    below.innerHTML = list && t.fall ? bits(t.fall, Math.min(22, Math.max(9, Math.round(window.innerWidth / 60))), 31, 'calc(100vh + 24px)', true) : '';
    wave2();
  }
  function wave2() { // flags only: redraw the ripple about 30 times a second while the picture is on screen
    cancelAnimationFrame(raf);
    var gs = ['flag0', 'flag1'].map(function (id) { return document.getElementById(id); }), last = 0;
    if (!gs[0] || !moving()) return;
    var ps = gs.map(function (g) { return g.querySelectorAll('path'); }), gr = gs.map(function (g) { return g.querySelector('linearGradient'); });
    (function tick(ms) {
      raf = requestAnimationFrame(tick);
      if (!ms || ms - last < 32 || window.pageYOffset > 170) return;
      last = ms;
      for (var k = 0; k < 2; k++) {
        var t = ms / 1000 * 3.4 + k * 2, d = flagPaths(t);
        for (var i = 0; i < 5; i++) ps[k][i].setAttribute('d', d[i]);
        gr[k].setAttribute('gradientTransform', 'translate(' + (t / (2 * Math.PI) * 146.150 % 146).toFixed(1) + ' 0)');
      }
    })(0);
  }
  var calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function moving() { var v = null; try { v = localStorage.getItem('season-motion'); } catch (e) {} return v ? v === 'on' : !calm.matches; }
  function setMotion() {
    document.documentElement.setAttribute('data-motion', moving() ? 'on' : 'off');
    var b = document.getElementById('motion');
    if (b) b.textContent = moving() ? 'Stop the animations' : 'Play the animations';
    wave2();
  }
  function button() {
    var f = document.querySelector('footer');
    if (!f || document.getElementById('motion')) return;
    var b = document.createElement('button'); b.id = 'motion'; b.type = 'button';
    b.addEventListener('click', function () { var v = moving() ? 'off' : 'on'; try { localStorage.setItem('season-motion', v); } catch (e) {} setMotion(); });
    f.appendChild(b); setMotion();
  }

  function css(t, now) {
    var tall = list ? 170 : 112;
    function vars(bg, accent, dark) {
      var up = dark ? '#ffffff' : '#2a2440';
      return '--bg:' + bg + ';--accent:' + accent + ';--accent-bg:' + mix(bg, accent, dark ? 0.2 : 0.13) + ';--line:' + mix(bg, up, dark ? 0.13 : 0.11) + ';--chip:' + mix(bg, up, dark ? 0.1 : 0.06) + ';' + (dark ? '--card:' + mix(bg, up, 0.05) + ';' : '');
    }
    return '@media screen{:root{' + vars(t.bg, t.accent, false) + '--tall:' + tall + 'px}' +
      'body{background:var(--bg) ' + tile(t, 0.3) + ' center var(--tall)/240px}' +
      'body::before{content:"";position:absolute;z-index:-1;top:0;left:0;right:0;height:var(--tall);background:' + scene(t, now, t.bg, false, 'all') + ' center top/auto 100% repeat-x;pointer-events:none}' +
      '.wrap{padding-top:calc(var(--tall) + 10px)}' + MOVES + '}@media print{#season,#drift,#motion{display:none}}' +
      '@media screen and (max-height:620px){:root{--tall:' + (list ? 104 : 72) + 'px}}' +
      '@media screen and (prefers-color-scheme:dark){:root{' + vars(t.dark, t.accentD, true) + '}body{background-image:' + tile(t, 0.2) + '}body::before{background-image:' + scene(t, now, t.dark, true, 'all') + '}' +
      '.btn.on,.chip.on,ol.steps li.cur::before{color:' + t.dark + '}}';
  }
  function apply() {
    var now = new Date(), ask = /[?&]season=([a-z0-9]+)/.exec(location.search);
    var name = ask && T.hasOwnProperty(ask[1]) ? ask[1] : pick(now), key = [name, now.getFullYear(), night.matches, now.getHours() < 12].join();
    preview = !!ask;
    if (key === shown) return;
    shown = key;
    current = name;
    el.textContent = css(T[name], now);
    document.documentElement.setAttribute('data-season', name);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', night.matches ? mix(T[name].sky[0], '#070a16', 0.32) : T[name].sky[0]);
  }
  // A theme problem must never get in the way of a recipe.
  function clear() { if (layer) { layer.innerHTML = ''; below.innerHTML = ''; } }
  function safe() { var was = shown; try { apply(); if (was && shown !== was) build(); } catch (e) { el.textContent = ''; clear(); } }
  safe();
  function start() { try { build(); button(); } catch (e) { clear(); } }
  try { setMotion(); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('resize', function () { if (copies() !== wide) { try { build(); } catch (e) { clear(); } } });
  if (calm.addEventListener) calm.addEventListener('change', setMotion);
  // Screens that stay open for days (HomeView, iPad) pick up the change on their own.
  document.addEventListener('visibilitychange', safe);
  window.addEventListener('pageshow', safe);
  if (night.addEventListener) night.addEventListener('change', safe);
  setInterval(safe, 30 * 60 * 1000);
  window.recipeSeason = pick;
})();
