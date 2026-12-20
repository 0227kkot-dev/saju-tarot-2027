/* 정미년 사주 타로 — 메이저 아르카나 22장 (한국 민화 결의 모던 라인아트)
   한지 바탕, 먹 실루엣, 금박 테두리, 주홍 인장. 소나무·매화·학·나비·달·기와집·
   석탑·태극으로 아르카나의 뜻을 한국의 시각 언어로 옮긴다. */
(function (global) {
  'use strict';

  var INK = '#26221d', INK2 = '#6a6155', GOLD = '#a8813f', GOLD2 = '#c9a96c',
      RED = '#b5462f', CEL = '#5f7f77', PAPER = '#faf5e9';

  function L(x1, y1, x2, y2, o) {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (o.c || INK) +
      '" stroke-width="' + (o.w || 1.1) + '" stroke-linecap="round" opacity="' + (o.op == null ? 1 : o.op) + '"/>';
  }
  function P(d, o) {
    o = o || {};
    return '<path d="' + d + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke === null ? 'none' : (o.c || INK)) +
      '" stroke-width="' + (o.w || 1.2) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (o.op == null ? 1 : o.op) + '"/>';
  }
  function C(cx, cy, r, o) {
    o = o || {};
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.c || INK) +
      '" stroke-width="' + (o.w || 1.1) + '" opacity="' + (o.op == null ? 1 : o.op) + '"/>';
  }
  function DOT(x, y, r, c, op) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 1.1) + '" fill="' + (c || GOLD) + '" opacity="' + (op == null ? .8 : op) + '"/>';
  }
  function WASH(d, c, op) { return '<path d="' + d + '" fill="' + c + '" opacity="' + (op || .1) + '"/>'; }

  /* ------------------------------------------------------------- 배경 요소 */
  function moonDisc(x, y, r) {
    var s = WASH('M' + x + ' ' + (y - r) + 'a' + r + ' ' + r + ' 0 1 0 .1 0Z', GOLD, .09);
    s += C(x, y, r, { c: GOLD, w: 1.2 });
    s += '<path d="M' + (x - r) + ' ' + y + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + '" fill="' + GOLD + '" opacity=".07"/>';
    s += C(x, y, r * .82, { c: GOLD, w: .4, op: .35 });
    s += '<path d="M' + (x - r * .55) + ' ' + (y - r * .2) + ' q' + (r * .3) + ' ' + (-r * .22) + ' ' + (r * .6) + ' 0" stroke="' + GOLD + '" stroke-width=".6" fill="none" opacity=".35"/>';
    return s;
  }
  function sunDisc(x, y, r) {
    var s = WASH('M' + x + ' ' + (y - r) + 'a' + r + ' ' + r + ' 0 1 0 .1 0Z', RED, .1);
    s += C(x, y, r, { c: RED, w: 1.3 });
    for (var i = 0; i < 16; i++) {
      var a = Math.PI * 2 * i / 16;
      s += L(x + Math.cos(a) * (r + 2.5), y + Math.sin(a) * (r + 2.5),
        x + Math.cos(a) * (r + (i % 2 ? 5 : 8.5)), y + Math.sin(a) * (r + (i % 2 ? 5 : 8.5)), { c: RED, w: .7, op: .4 });
    }
    return s;
  }
  function cloud(x, y, s, op) {
    s = s || 1;
    var o = op == null ? .5 : op;
    return P('M' + (x - 13 * s) + ' ' + y + ' c-2 -5 2 -8 6 -7 c1 -6 8 -7 10 -2 c4 -5 10 -2 9 3 c6 0 7 6 3 8 c-2 2 -5 2 -7 1',
      { c: INK2, w: .9, op: o }) +
      P('M' + (x - 4 * s) + ' ' + (y + 5) + ' c5 3 12 3 17 0', { c: INK2, w: .7, op: o * .7 }) +
      P('M' + (x + 6 * s) + ' ' + y + ' c4 -1 7 1 8 3', { c: INK2, w: .7, op: o * .7 });
  }
  function mountainRange(y, op) {
    op = op == null ? 1 : op;
    var s = WASH('M22 ' + y + ' L48 ' + (y - 34) + ' L62 ' + (y - 16) + ' L80 ' + (y - 44) + ' L100 ' + (y - 12) +
      ' L118 ' + (y - 32) + ' L136 ' + (y - 8) + ' L158 ' + y + ' Z', CEL, .1 * op);
    s += P('M22 ' + y + ' L48 ' + (y - 34) + ' L62 ' + (y - 16) + ' L80 ' + (y - 44) + ' L100 ' + (y - 12) +
      ' L118 ' + (y - 32) + ' L136 ' + (y - 8) + ' L158 ' + y, { c: CEL, w: .9, op: .5 * op });
    s += P('M74 ' + (y - 4) + ' L80 ' + (y - 44) + ' L86 ' + (y - 30), { c: PAPER, w: .9, op: .6 });
    s += P('M44 ' + (y - 2) + ' L48 ' + (y - 34) + ' L53 ' + (y - 24), { c: PAPER, w: .8, op: .45 });
    // 안개 띠
    s += WASH('M22 ' + (y - 12) + ' q68 6 136 0 L158 ' + (y - 5) + ' q-68 6 -136 0 Z', PAPER, .55);
    return s;
  }
  function ground(y, op) {
    return WASH('M24 ' + (y - 4) + ' q66 7 132 0 L156 ' + (y + 14) + ' L24 ' + (y + 14) + ' Z', CEL, op == null ? .08 : op);
  }

  /* ------------------------------------------------------------- 나무·꽃 */
  function pineTree(x, y, h, s) {
    s = s || 1;
    var top = y - h, out = '';
    out += WASH('M' + (x - 8 * s) + ' ' + y + ' Q' + (x - 12 * s) + ' ' + (y - h * .55) + ' ' + (x - 2 * s) + ' ' + top + ' L' + (x + 3 * s) + ' ' + top + ' Q' + (x + 4 * s) + ' ' + (y - h * .55) + ' ' + (x + 8 * s) + ' ' + y + ' Z', INK, .9);
    out += P('M' + (x - 6 * s) + ' ' + y + ' C' + (x - 11 * s) + ' ' + (y - h * .45) + ' ' + (x + 3 * s) + ' ' + (y - h * .68) + ' ' + (x + .5 * s) + ' ' + top, { c: PAPER, w: .7, op: .25 });
    for (var d = 0; d < 7; d++) {
      var dy = y - h * (.1 + d * .12);
      out += L(x - 3 * s, dy, x + 3 * s, dy - 1.5 * s, { c: PAPER, w: .5, op: .28 });
    }
    var branches = [[.3, -1, 30], [.42, 1, 34], [.54, -1, 27], [.66, 1, 24], [.78, -1, 19], [.88, 1, 15]];
    branches.forEach(function (b) {
      var by = y - h * b[0], dir = b[1], len = b[2] * s;
      var ex = x + dir * len, ey = by - 8 * s;
      out += P('M' + (x + dir * 1 * s) + ' ' + by + ' Q' + (x + dir * len * .55) + ' ' + (by - 4 * s) + ' ' + ex + ' ' + ey,
        { c: INK, w: (1.6 - b[0]) * s, op: .9 });
      // 솔잎 부채: 가지 끝에서 여러 갈래
      for (var k = 0; k < 7; k++) {
        var t = k / 6;
        var px = x + dir * len * (.62 + t * .38), py = by - 4 * s - t * 4 * s;
        out += L(px, py, px + dir * (8 + t * 4) * s, py - (9 - t * 4) * s, { c: INK, w: .55, op: .5 });
        out += L(px, py, px + dir * (4 + t * 3) * s, py - (12 - t * 3) * s, { c: INK, w: .5, op: .4 });
      }
      out += DOT(ex, ey, 1.6 * s, INK, .55);
    });
    out += L(x + .5 * s, top, x + .5 * s, top - 9 * s, { c: INK, w: 1.1, op: .8 });
    return out;
  }
  function blossom(x, y, r, c, op) {
    c = c || RED;
    op = op == null ? .92 : op;
    var s = '';
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      var px = x + Math.cos(a) * r * .78, py = y + Math.sin(a) * r * .78;
      s += C(px, py, r * .48, { c: c, w: .8, fill: PAPER, op: op });
      s += L(px + Math.cos(a) * r * .2, py + Math.sin(a) * r * .2, px + Math.cos(a) * r * .42, py + Math.sin(a) * r * .42, { c: c, w: .6, op: op * .6 });
    }
    s += DOT(x, y, r * .16, GOLD, .85);
    for (var k = 0; k < 5; k++) {
      var ka = -Math.PI / 2 + k * Math.PI * 2 / 5 + .5;
      s += L(x + Math.cos(ka) * r * .2, y + Math.sin(ka) * r * .2, x + Math.cos(ka) * r * .34, y + Math.sin(ka) * r * .34, { c: GOLD, w: .5, op: .5 });
    }
    return s;
  }
  function plumSpray(x1, y1, x2, y2, s) {
    s = s || 1;
    var mx = (x1 + x2) / 2 - 6, my = (y1 + y2) / 2 - 14;
    var out = '<path d="M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2 +
      ' Q' + (mx + 2) + ' ' + (my + 3) + ' ' + x1 + ' ' + y1 + ' Z" fill="' + INK + '" opacity=".88"/>';
    // 굵은 가지에서 뻗는 잔가지
    out += P('M' + (x1 + (x2 - x1) * .42) + ' ' + (y1 + (y2 - y1) * .42) + ' q6 -14 16 -18', { c: INK, w: .9, op: .75 });
    out += P('M' + (x1 + (x2 - x1) * .68) + ' ' + (y1 + (y2 - y1) * .68) + ' q-8 10 -14 13', { c: INK, w: .8, op: .65 });
    out += P('M' + (x1 + (x2 - x1) * .22) + ' ' + (y1 + (y2 - y1) * .22) + ' q4 -10 12 -12', { c: INK, w: .8, op: .6 });
    return out;
  }
  function lotus(x, y, s, c) {
    s = s || 1; c = c || RED;
    var out = '';
    out += WASH('M' + x + ' ' + (y - 20 * s) + ' q-7 12 -2 18 q6 -2 2 -18 Z', c, .18);
    [[-1, 0.55], [1, 0.55], [-0.55, 0.85], [0.55, 0.85], [0, 1]].forEach(function (a) {
      out += P('M' + x + ' ' + (y - 18 * s) + ' q' + (a[0] * 13 * s) + ' ' + (10 * s) + ' ' + (a[0] * 3 * s) + ' ' + (18 * s) +
        ' q' + (-a[0] * 8 * s) + ' ' + (-6 * s) + ' ' + (-a[0] * 3 * s) + ' ' + (-18 * s) + ' Z', { c: c, w: .9, op: .75 });
    });
    out += L(x, y - 4 * s, x, y + 8 * s, { c: CEL, w: .8, op: .5 });
    return out;
  }
  function waveBand(y, x1, x2, rows) {
    var out = '';
    for (var r = 0; r < (rows || 2); r++) {
      var yy = y + r * 6;
      for (var x = x1; x < x2; x += 22) {
        out += P('M' + x + ' ' + yy + ' q5 -5 11 0 q5 5 11 0', { c: CEL, w: .8, op: .45 - r * .08 });
      }
    }
    return out;
  }

  /* ------------------------------------------------------------- 새·짐승 */
  function crane(x, y, s, flip) {
    s = s || 1;
    var f = flip ? -1 : 1;
    var out = '';
    // 몸통
    out += P('M' + x + ' ' + y + ' q' + (10 * s * f) + ' ' + (-8 * s) + ' ' + (22 * s * f) + ' ' + (-3 * s) +
      ' q' + (-2 * s * f) + ' ' + (7 * s) + ' ' + (-9 * s * f) + ' ' + (7 * s) + ' q' + (-8 * s * f) + ' 0 ' + (-13 * s * f) + ' ' + (-4 * s) + ' Z',
      { c: INK, w: 1.1, fill: INK, op: .9 });
    // 목과 머리
    out += P('M' + (x + 20 * s * f) + ' ' + (y - 6 * s) + ' q' + (4 * s * f) + ' ' + (-12 * s) + ' ' + (14 * s * f) + ' ' + (-17 * s), { c: INK, w: 2.6 * s, op: .95 });
    out += C(x + 34 * s * f, y - 23 * s, 3.2 * s, { c: INK, w: 1, fill: INK, op: .95 });
    out += L(x + 36 * s * f, y - 24 * s, x + 42 * s * f, y - 23 * s, { c: RED, w: 1.2, op: .85 });
    out += L(x + 31 * s * f, y - 26 * s, x + 34 * s * f, y - 30 * s, { c: RED, w: .8, op: .55 });
    // 날개 깃
    out += P('M' + (x + 4 * s * f) + ' ' + (y - 2 * s) + ' q' + (8 * s * f) + ' ' + (-2 * s) + ' ' + (14 * s * f) + ' ' + (2 * s), { c: PAPER, w: .7, op: .5 });
    out += P('M' + (x + 8 * s * f) + ' ' + (y + 1 * s) + ' q' + (6 * s * f) + ' ' + (-1 * s) + ' ' + (10 * s * f) + ' ' + (2 * s), { c: PAPER, w: .6, op: .35 });
    // 다리
    out += L(x + 1 * s * f, y + 3 * s, x + 1 * s * f, y + 14 * s, { c: INK2, w: .9, op: .8 }) +
      L(x + 5 * s * f, y + 3 * s, x + 5 * s * f, y + 14 * s, { c: INK2, w: .9, op: .8 });
    return out;
  }
  function butterfly(x, y, s) {
    s = s || 1;
    var out = '';
    out += P('M' + x + ' ' + y + ' C' + (x - 11 * s) + ' ' + (y - 11 * s) + ' ' + (x - 14 * s) + ' ' + (y + 6 * s) + ' ' + x + ' ' + (y + 3 * s) + ' Z',
      { c: RED, w: .9, fill: RED, op: .55 });
    out += P('M' + x + ' ' + y + ' C' + (x + 11 * s) + ' ' + (y - 11 * s) + ' ' + (x + 14 * s) + ' ' + (y + 6 * s) + ' ' + x + ' ' + (y + 3 * s) + ' Z',
      { c: RED, w: .9, fill: RED, op: .55 });
    out += P('M' + x + ' ' + y + ' C' + (x - 8 * s) + ' ' + (y - 6 * s) + ' ' + (x - 10 * s) + ' ' + (y + 2 * s) + ' ' + x + ' ' + (y + 2 * s) + ' Z',
      { c: RED, w: .8, fill: PAPER, op: .6 });
    out += P('M' + x + ' ' + y + ' C' + (x + 8 * s) + ' ' + (y - 6 * s) + ' ' + (x + 10 * s) + ' ' + (y + 2 * s) + ' ' + x + ' ' + (y + 2 * s) + ' Z',
      { c: RED, w: .8, fill: PAPER, op: .6 });
    out += L(x, y - 6 * s, x, y + 95 * s, { c: INK, w: .9, op: .75 }).replace('y="' + (y + 95 * s) + '"', 'y2="' + (y + 7 * s) + '"');
    out += L(x, y - 5 * s, x, y + 7 * s, { c: INK, w: 1, op: .8 });
    out += P('M' + x + ' ' + (y - 5 * s) + ' q-3 -5 -1 -7 M' + x + ' ' + (y - 5 * s) + ' q3 -5 1 -7', { c: INK, w: .7, op: .6 });
    out += DOT(x - 6 * s, y - 3 * s, 1.3 * s, GOLD, .7) + DOT(x + 6 * s, y - 3 * s, 1.3 * s, GOLD, .7);
    return out;
  }
  function tiger(x, y, s) {
    s = s || 1;
    var out = '';
    // 몸통 (민화 호랑이: 둥근 등, 짧은 다리)
    out += P('M' + (x + 4 * s) + ' ' + (y - 4 * s) + ' Q' + (x + 20 * s) + ' ' + (y - 16 * s) + ' ' + (x + 36 * s) + ' ' + (y - 6 * s) +
      ' Q' + (x + 44 * s) + ' ' + (y + 2 * s) + ' ' + (x + 36 * s) + ' ' + (y + 8 * s) +
      ' L' + (x + 8 * s) + ' ' + (y + 8 * s) + ' Q' + (x + 2 * s) + ' ' + (y + 4 * s) + ' ' + (x + 4 * s) + ' ' + (y - 4 * s) + ' Z',
      { c: INK, w: 1.2, fill: INK, op: .12 });
    // 머리
    var hx = x - 6 * s, hy = y - 8 * s;
    out += P('M' + (hx - 10 * s) + ' ' + (hy - 2 * s) + ' Q' + (hx - 12 * s) + ' ' + (hy - 16 * s) + ' ' + (hx + 1 * s) + ' ' + (hy - 15 * s) +
      ' Q' + (hx + 14 * s) + ' ' + (hy - 16 * s) + ' ' + (hx + 13 * s) + ' ' + (hy - 2 * s) +
      ' Q' + (hx + 13 * s) + ' ' + (hy + 10 * s) + ' ' + (hx + 1 * s) + ' ' + (hy + 10 * s) +
      ' Q' + (hx - 11 * s) + ' ' + (hy + 10 * s) + ' ' + (hx - 10 * s) + ' ' + (hy - 2 * s) + ' Z',
      { c: INK, w: 1.3, fill: PAPER, op: .95 });
    out += P('M' + (hx - 9 * s) + ' ' + (hy - 13 * s) + ' l-2 -8 l8 4 Z M' + (hx + 11 * s) + ' ' + (hy - 13 * s) + ' l2 -8 l-8 4 Z', { c: INK, w: 1, fill: INK, op: .9 });
    // 눈·코·입·수염
    out += '<ellipse cx="' + (hx - 4 * s) + '" cy="' + (hy - 3 * s) + '" rx="' + (2.6 * s) + '" ry="' + (1.8 * s) + '" fill="' + INK + '"/>';
    out += '<ellipse cx="' + (hx + 7 * s) + '" cy="' + (hy - 3 * s) + '" rx="' + (2.6 * s) + '" ry="' + (1.8 * s) + '" fill="' + INK + '"/>';
    out += DOT(hx - 4 * s, hy - 4 * s, .6 * s, PAPER, .9) + DOT(hx + 7 * s, hy - 4 * s, .6 * s, PAPER, .9);
    out += P('M' + (hx + 1 * s) + ' ' + (hy + 3 * s) + ' q2 2 4 0', { c: INK, w: .9, op: .85 });
    out += L(hx - 1 * s, hy + 4 * s, hx - 13 * s, hy + 7 * s, { c: INK, w: .6, op: .55 });
    out += L(hx + 5 * s, hy + 4 * s, hx + 17 * s, hy + 7 * s, { c: INK, w: .6, op: .55 });
    out += P('M' + (hx + 1 * s) + ' ' + (hy - 12 * s) + ' q1 -3 3 0 M' + (hx - 4 * s) + ' ' + (hy - 10 * s) + ' q1 -2 2 0 M' + (hx + 6 * s) + ' ' + (hy - 10 * s) + ' q1 -2 2 0',
      { c: INK, w: .9, op: .8 });
    // 등 줄무늬
    for (var i = 0; i < 5; i++) {
      out += P('M' + (x + (8 + i * 6) * s) + ' ' + (y - (10 - i * 1.2) * s) + ' q' + (2 * s) + ' ' + (5 * s) + ' ' + (1 * s) + ' ' + (9 * s),
        { c: INK, w: 1.2, op: .7 });
    }
    // 꼬리
    out += P('M' + (x + 40 * s) + ' ' + (y - 4 * s) + ' q' + (12 * s) + ' ' + (-2 * s) + ' ' + (8 * s) + ' ' + (-18 * s) + ' q-2 -4 -5 -2',
      { c: INK, w: 1.4, op: .85 });
    // 다리
    out += L(x + 12 * s, y + 8 * s, x + 12 * s, y + 18 * s, { c: INK, w: 1.3, op: .85 });
    out += L(x + 32 * s, y + 8 * s, x + 32 * s, y + 18 * s, { c: INK, w: 1.3, op: .85 });
    out += L(x + 10 * s, y + 18 * s, x + 15 * s, y + 18 * s, { c: INK, w: 1.2, op: .8 });
    out += L(x + 30 * s, y + 18 * s, x + 35 * s, y + 18 * s, { c: INK, w: 1.2, op: .8 });
    return out;
  }
  function deer(x, y, s) {
    s = s || 1;
    return P('M' + x + ' ' + y + ' q' + (6 * s) + ' ' + (-8 * s) + ' ' + (16 * s) + ' ' + (-6 * s) + ' q' + (4 * s) + ' ' + (4 * s) + ' ' + (-2 * s) + ' ' + (8 * s) +
      ' l-10 0 Z', { c: INK, w: 1, fill: INK, op: .85 }) +
      L(x + 2 * s, y, x + 2 * s, y + 8 * s, { c: INK, w: 1, op: .8 }) + L(x + 12 * s, y, x + 12 * s, y + 8 * s, { c: INK, w: 1, op: .8 }) +
      P('M' + (x + 14 * s) + ' ' + (y - 7 * s) + ' l1 -8 M' + (x + 15 * s) + ' ' + (y - 12 * s) + ' l-3 -3 M' + (x + 15 * s) + ' ' + (y - 12 * s) + ' l4 -2', { c: INK, w: .8, op: .7 });
  }

  /* ------------------------------------------------------- 한복 실루엣 인물 */
  function figure(x, y, h, o) {
    o = o || {};
    var head = h * .12, halfW = h * .19;
    var neckY = y - h + head * 2.05, waist = y - h * .5;
    var body = 'M' + x + ' ' + neckY + ' C' + (x - halfW * .8) + ' ' + (neckY + h * .05) + ' ' + (x - halfW * 1.3) + ' ' + (neckY + h * .14) + ' ' + (x - halfW * 1.15) + ' ' + (waist - h * .1) +
      ' L' + (x - halfW * .52) + ' ' + waist + ' L' + (x + halfW * .52) + ' ' + waist +
      ' L' + (x + halfW * 1.15) + ' ' + (waist - h * .1) + ' C' + (x + halfW * 1.3) + ' ' + (neckY + h * .14) + ' ' + (x + halfW * .8) + ' ' + (neckY + h * .05) + ' ' + x + ' ' + neckY + ' Z';
    var skirt = 'M' + (x - halfW * .52) + ' ' + waist + ' L' + (x - halfW * .8) + ' ' + y + ' Q' + x + ' ' + (y + h * .04) + ' ' + (x + halfW * .8) + ' ' + y + ' L' + (x + halfW * .52) + ' ' + waist + ' Z';
    var s = '<path d="' + body + '" fill="' + INK + '" opacity=".92"/>';
    s += '<path d="' + skirt + '" fill="' + INK + '" opacity=".88"/>';
    s += C(x, y - h + head, head, { c: INK, w: .8, fill: INK });
    s += C(x - head * .9, y - h + head * .9, head * .46, { c: INK, w: .6, fill: INK });
    if (o.hat) s += '<path d="M' + (x - head * 2) + ' ' + (y - h + head * .92) + ' Q' + x + ' ' + (y - h - head * .75) + ' ' + (x + head * 2) + ' ' + (y - h + head * .92) + ' Z" fill="' + INK + '"/>';
    else s += '<path d="M' + (x - head * 1.1) + ' ' + (y - h + head * .5) + ' q' + (head * 1.1) + ' ' + (-head * .9) + ' ' + (head * 2.2) + ' 0" stroke="' + INK + '" stroke-width="1.2" fill="none"/>';
    // 옷 주름 (한지색 선)
    s += P('M' + (x - halfW * .85) + ' ' + (neckY + h * .12) + ' Q' + x + ' ' + (neckY + h * .2) + ' ' + (x + halfW * .85) + ' ' + (neckY + h * .12), { c: PAPER, w: .8, op: .55 });
    s += L(x, waist, x, waist + h * .12, { c: PAPER, w: .7, op: .5 });
    s += P('M' + (x - halfW * .45) + ' ' + (y - h * .06) + ' Q' + x + ' ' + (y - h * .1) + ' ' + (x + halfW * .45) + ' ' + (y - h * .06), { c: PAPER, w: .6, op: .3 });
    // 고름
    s += P('M' + (x + halfW * .2) + ' ' + waist + ' q4 6 2 12', { c: RED, w: 1.2, op: .8 });
    return s;
  }
  function seated(x, y, h, o) {
    o = o || {};
    var head = h * .13, halfW = h * .24;
    var s = '<path d="M' + (x - halfW * .5) + ' ' + (y - h * .52) + ' q' + (halfW * .9) + ' ' + (-h * .06) + ' ' + (halfW * .55) + ' ' + (h * .1) +
      ' l' + (halfW * .35) + ' ' + (h * .42) + ' l' + (-halfW * 1.5) + ' 0 Z" fill="' + INK + '" opacity=".9"/>';
    s += '<path d="M' + (x - halfW * .62) + ' ' + (y - h * .46) + ' q' + (halfW * .7) + ' ' + (-h * .34) + ' ' + (halfW * 1.3) + ' 0' +
      ' q' + (halfW * .2) + ' ' + (h * .1) + ' ' + (halfW * .35) + ' ' + (h * .14) + ' l' + (-halfW * 1.9) + ' 0 Z" fill="' + INK + '" opacity=".92"/>';
    s += C(x, y - h * .82, head, { c: INK, w: .8, fill: INK });
    s += C(x - head * .9, y - h * .82 + head * .2, head * .45, { c: INK, w: .6, fill: INK });
    s += P('M' + (x - halfW * .5) + ' ' + (y - h * .4) + ' Q' + x + ' ' + (y - h * .32) + ' ' + (x + halfW * .5) + ' ' + (y - h * .4), { c: PAPER, w: .8, op: .5 });
    s += P('M' + (x + halfW * .1) + ' ' + (y - h * .38) + ' q6 6 4 14', { c: RED, w: 1.2, op: .8 });
    return s;
  }

  /* ------------------------------------------------------------- 건축·기물 */
  function hanok(x, y, w, h) {
    var out = '';
    // 지붕 기와
    out += P('M' + (x - w / 2 - 8) + ' ' + y + ' Q' + (x - w / 4) + ' ' + (y - 13) + ' ' + x + ' ' + (y - 14) + ' Q' + (x + w / 4) + ' ' + (y - 13) + ' ' + (x + w / 2 + 8) + ' ' + y,
      { c: INK, w: 1.3, op: .95 });
    out += L(x - w / 2, y + 1, x + w / 2, y + 1, { c: INK, w: 1.8, op: .9 });
    for (var i = 0; i < 7; i++) {
      var tx = x - w / 2 + w * i / 6;
      out += P('M' + tx + ' ' + (y - 2) + ' q2 3 0 4', { c: INK, w: .6, op: .35 });
    }
    out += P('M' + (x - w / 2 - 8) + ' ' + y + ' q-3 -2 -4 -6 M' + (x + w / 2 + 8) + ' ' + y + ' q3 -2 4 -6', { c: INK, w: .8, op: .6 });
    // 기둥과 벽
    out += L(x - w / 2 + 6, y + 2, x - w / 2 + 6, y + h, { c: INK, w: 1.2, op: .85 });
    out += L(x + w / 2 - 6, y + 2, x + w / 2 - 6, y + h, { c: INK, w: 1.2, op: .85 });
    out += L(x - w / 2 + 4, y + h, x + w / 2 - 4, y + h, { c: INK, w: 1, op: .55 });
    out += L(x - w / 2 + 6, y + 8, x + w / 2 - 6, y + 8, { c: INK, w: .7, op: .4 });
    // 문
    out += P('M' + (x - 8) + ' ' + (y + h) + ' v-17 h16 v17', { c: INK, w: .9, op: .6 });
    // 창호
    out += P('M' + (x - w / 2 + 12) + ' ' + (y + 14) + ' h12 v12 h-12 Z', { c: INK, w: .7, op: .45 });
    out += P('M' + (x + w / 2 - 24) + ' ' + (y + 14) + ' h12 v12 h-12 Z', { c: INK, w: .7, op: .45 });
    return out;
  }
  function pagoda(x, y, w, tiers) {
    var out = '', step = (w / 2) / tiers * 1.15;
    for (var i = 0; i < tiers; i++) {
      var ty = y - i * 16, ww = w - i * step * 1.5;
      out += P('M' + (x - ww / 2 - 5) + ' ' + ty + ' Q' + (x - ww / 4) + ' ' + (ty - 7) + ' ' + x + ' ' + (ty - 7) + ' Q' + (x + ww / 4) + ' ' + (ty - 7) + ' ' + (x + ww / 2 + 5) + ' ' + ty,
        { c: INK, w: 1.1, op: .9 });
      out += L(x - ww / 2 + 3, ty + 1, x - ww / 2 + 3, ty + 11, { c: INK, w: .8, op: .6 });
      out += L(x + ww / 2 - 3, ty + 1, x + ww / 2 - 3, ty + 11, { c: INK, w: .8, op: .6 });
      out += L(x - ww / 2 + 5, ty + 11, x + ww / 2 - 5, ty + 11, { c: INK, w: .5, op: .3 });
      out += L(x - 5, ty + 6, x + 5, ty + 6, { c: INK, w: .5, op: .3 });
    }
    var topY = y - (tiers - 1) * 16 - 7;
    out += L(x, topY, x, topY - 14, { c: INK, w: 1.1, op: .9 }) + C(x, topY - 17, 2, { c: GOLD, w: 1, op: .9 }) +
      L(x - 4, topY - 8, x + 4, topY - 8, { c: GOLD, w: .8, op: .6 }) + L(x - 3, topY - 4, x + 3, topY - 4, { c: GOLD, w: .8, op: .6 });
    return out;
  }
  function jar(x, y, s) {
    s = s || 1;
    return P('M' + (x - 4 * s) + ' ' + (y - 15 * s) + ' q-11 4 -11 15 q0 10 11 14 l8 0 q11 -4 11 -14 q0 -11 -11 -15 Z',
      { c: CEL, w: 1.1, fill: CEL, op: .38 }) +
      P('M' + (x - 5 * s) + ' ' + (y - 15 * s) + ' q5 -4 10 0', { c: CEL, w: 1, op: .85 }) +
      P('M' + (x - 9 * s) + ' ' + (y - 2 * s) + ' q9 4 18 0', { c: CEL, w: .6, op: .45 }) +
      P('M' + (x - 7 * s) + ' ' + (y + 8 * s) + ' q7 3 14 0', { c: CEL, w: .6, op: .35 });
  }
  function drum(x, y, s) {
    s = s || 1;
    return P('M' + (x - 14 * s) + ' ' + (y - 10 * s) + ' q14 -6 28 0 l0 20 q-14 6 -28 0 Z', { c: RED, w: 1.2, fill: RED, op: .18 }) +
      P('M' + (x - 14 * s) + ' ' + (y - 10 * s) + ' q14 6 28 0', { c: INK, w: 1, op: .6 }) +
      L(x - 14 * s, y - 10 * s, x - 14 * s, y + 10 * s, { c: INK, w: 1.1, op: .8 }) + L(x + 14 * s, y - 10 * s, x + 14 * s, y + 10 * s, { c: INK, w: 1.1, op: .8 }) +
      DOT(x, y, 2.2 * s, GOLD, .8) +
      L(x - 18 * s, y + 10 * s, x + 18 * s, y + 10 * s, { c: INK, w: 1, op: .5 });
  }
  function taeguk(cx, cy, r) {
    return P('M' + cx + ' ' + (cy - r) + ' a' + r + ' ' + r + ' 0 0 1 0 ' + (2 * r) + ' a' + (r / 2) + ' ' + (r / 2) + ' 0 0 1 0 ' + (-r) + ' a' + (r / 2) + ' ' + (r / 2) + ' 0 0 0 0 ' + (-r) + ' Z',
      { c: INK, w: .8, fill: INK, op: .9 }) +
      C(cx, cy - r / 2, r / 6, { c: INK, w: .6, fill: PAPER }) +
      C(cx, cy + r / 2, r / 6, { c: INK, w: .6, fill: INK });
  }
  function trigrams(cx, cy, r) {
    var out = '';
    var patterns = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]];
    for (var i = 0; i < 8; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 4;
      var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      out += '<g transform="rotate(' + (i * 45) + ' ' + x + ' ' + y + ')">';
      for (var k = 0; k < 3; k++) {
        var yy = y - 5 + k * 4;
        if (patterns[i][k]) out += L(x - 6, yy, x + 6, yy, { c: GOLD, w: 1.1, op: .8 });
        else out += L(x - 6, yy, x - 1.6, yy, { c: GOLD, w: 1.1, op: .8 }) + L(x + 1.6, yy, x + 6, yy, { c: GOLD, w: 1.1, op: .8 });
      }
      out += '</g>';
    }
    return out;
  }
  function screen(x, y, w, h) {
    var out = P('M' + x + ' ' + y + ' h' + w + ' v' + h + ' h' + (-w) + ' Z', { c: INK, w: 1.1, op: .6 });
    out += L(x + w / 2, y, x + w / 2, y + h, { c: INK, w: .8, op: .45 });
    for (var i = 1; i < 6; i++) out += L(x, y + h * i / 6, x + w, y + h * i / 6, { c: INK, w: .5, op: .22 });
    out += L(x + 4, y + 4, x + w - 4, y + 4, { c: GOLD, w: .5, op: .4 });
    return out;
  }
  function ship(x, y, s) {
    s = s || 1;
    return P('M' + (x - 20 * s) + ' ' + y + ' q20 12 40 0 l-4 6 q-16 8 -32 0 Z', { c: INK, w: 1.1, fill: INK, op: .8 }) +
      L(x, y, x, y - 20 * s, { c: INK, w: 1, op: .7 }) +
      P('M' + x + ' ' + (y - 20 * s) + ' q10 6 0 12', { c: INK, w: .8, op: .5 });
  }

  var ART = {};

  /* 0 바보 — 산길을 떠나는 나그네와 매화 */
  ART[0] = sunDisc(130, 82, 9) + mountainRange(206) + ground(236) +
    P('M20 236 L88 236 L104 236 L104 250', { c: INK, w: 1.1, op: .6 }) +
    P('M20 236 L20 246 L88 246 L88 250', { c: INK, w: .8, op: .3 }) +
    figure(66, 234, 68, { hat: true }) +
    L(80, 176, 98, 158, { c: INK, w: 1.1, op: .85 }) +
    C(102, 155, 7.5, { c: INK, w: 1 }) + P('M95 153 q7 6 14 0', { c: INK, w: .7, op: .55 }) +
    L(98, 162, 98, 172, { c: INK, w: .8, op: .45 }) +
    plumSpray(18, 148, 46, 120, 1) + blossom(46, 120, 3.8) + blossom(30, 136, 3.2) + blossom(56, 108, 2.4) + blossom(22, 160, 2.6) +
    waveBand(250, 30, 150, 2) + DOT(140, 196, 1.2, GOLD, .5);

  /* 1 마법사 — 붓을 든 선비와 문방사우 */
  ART[1] = C(90, 130, 38, { c: GOLD, w: .7, op: .25 }) + ground(236) +
    screen(46, 96, 40, 62) +
    figure(96, 216, 78, { hat: true }) +
    L(120, 190, 136, 150, { c: INK, w: 1.5, op: .95 }) + P('M136 150 q3 -8 0 -12 q-5 4 0 12 Z', { c: INK, w: .8, fill: INK, op: .85 }) +
    P('M58 216 h54', { c: INK, w: 1.6, op: .9 }) + L(62, 216, 62, 230, { c: INK, w: 1, op: .55 }) + L(108, 216, 108, 230, { c: INK, w: 1, op: .55 }) +
    P('M70 208 q8 -4 16 0 q8 4 16 0', { c: INK, w: .9, op: .45 }) +
    P('M76 200 q9 -7 18 -2 q-5 9 -18 2 Z', { c: CEL, w: .9, fill: CEL, op: .3 }) +
    C(90, 190, 2.4, { c: GOLD, w: .9, op: .8 }) +
    cloud(124, 116, 1, .4) + cloud(50, 100, .85, .3) +
    L(100, 216, 100, 228, { c: INK, w: .8, op: .35 });

  /* 2 여사제 — 소나무 사이 병풍 앞에 앉은 여인 */
  ART[2] = moonDisc(90, 86, 12) +
    pineTree(38, 240, 132, .95) + pineTree(144, 236, 112, .8) +
    screen(62, 118, 58, 104) +
    seated(91, 226, 54, {}) +
    C(91, 148, 4, { c: GOLD, w: 1, op: .8 }) + DOT(91, 148, 1.4, GOLD, .6) +
    jar(128, 232, .9) + ground(240) + waveBand(252, 34, 146, 2);

  /* 3 여황제 — 매화 아래 앉은 여인과 곡식 그릇 */
  ART[3] = plumSpray(18, 92, 152, 54, 1.35) + blossom(152, 54, 4.4) + blossom(126, 66, 3.8) + blossom(88, 76, 3.4) + blossom(50, 88, 3) + blossom(110, 90, 2.6) + blossom(66, 100, 2.4) +
    mountainRange(212) + ground(236) +
    seated(78, 230, 60, {}) +
    P('M62 230 h44 l-5 12 h-34 Z', { c: INK, w: 1.1, op: .85 }) +
    DOT(72, 226, 1.2, GOLD, .75) + DOT(82, 224, 1.2, GOLD, .75) + DOT(92, 226, 1.2, GOLD, .75) +
    P('M108 198 q15 -7 26 4 q-11 15 -26 4 Z', { c: RED, w: 1, fill: RED, op: .16 }) +
    L(108, 206, 132, 202, { c: RED, w: .7, op: .45 }) +
    jar(134, 238, .8) + waveBand(252, 34, 146, 2);

  /* 4 황제 — 기와집과 호랑이, 인장 */
  ART[4] = mountainRange(192) + ground(232) +
    hanok(92, 146, 80, 52) +
    tiger(40, 216, 1.35) +
    P('M128 204 h22 v22 h-22 Z', { c: RED, w: 1.3, fill: RED, op: .9 }) +
    P('M133 211 h12 M133 217 h12 M133 223 h12', { c: PAPER, w: 1, op: .9 }) +
    cloud(130, 106, .9, .38) + cloud(52, 116, .8, .28);

  /* 5 교황 — 서당의 스승과 두 아이 */
  ART[5] = pineTree(32, 236, 108, .72) + ground(238) +
    figure(92, 220, 68, { hat: true }) +
    P('M74 202 q18 9 36 0 v8 q-18 9 -36 0 Z', { c: INK, w: 1, fill: PAPER, op: .85 }) +
    L(82, 186, 100, 186, { c: INK, w: .8, op: .45 }) + L(82, 190, 100, 190, { c: INK, w: .8, op: .45 }) +
    figure(50, 242, 40, {}) + figure(130, 242, 40, {}) +
    plumSpray(102, 126, 146, 98, .9) + blossom(146, 98, 3.2) + blossom(126, 112, 2.6) +
    waveBand(254, 34, 146, 2);

  /* 6 연인 — 마주 선 두 사람과 학 한 쌍 */
  ART[6] = sunDisc(90, 74, 9) + cloud(48, 98, .8, .32) + cloud(132, 102, .8, .28) + ground(238) +
    crane(60, 130, .95, false) + crane(120, 130, .95, true) +
    L(90, 144, 90, 152, { c: GOLD, w: .8, op: .35 }) +
    figure(70, 238, 70, {}) + figure(110, 238, 70, {}) +
    P('M84 198 q6 5 12 0', { c: RED, w: 1, op: .5 }) +
    mountainRange(216) + waveBand(254, 36, 144, 2);

  /* 7 전차 — 깃발을 든 기수와 말 */
  ART[7] = mountainRange(188) + ground(230) +
    P('M40 228 q13 -22 32 -22 q22 0 30 22', { c: INK, w: 1.3, op: .8, fill: INK }) +
    P('M42 228 q-4 9 2 14 M100 228 q4 9 -2 14', { c: INK, w: 1.1, op: .7 }) +
    P('M52 206 q8 -7 18 0', { c: PAPER, w: .7, op: .35 }) +
    C(74, 194, 6, { c: INK, w: .8, fill: INK }) +
    figure(74, 196, 48, {}) +
    L(108, 214, 108, 122, { c: INK, w: 1.4, op: .95 }) +
    P('M108 124 q24 4 28 14 q-26 3 -28 -3 Z', { c: RED, w: 1, fill: RED, op: .7 }) +
    L(108, 122, 108, 114, { c: GOLD, w: 1.1, op: .8 }) +
    cloud(56, 112, .8, .38) + cloud(134, 92, .9, .32) +
    waveBand(254, 32, 148, 2);

  /* 8 힘 — 호랑이를 다스리는 여인 */
  ART[8] = moonDisc(90, 76, 10) + ground(232) +
    figure(58, 232, 66, {}) +
    P('M72 178 q24 -7 36 7', { c: INK, w: 1.2, op: .8 }) +
    tiger(78, 200, 1.3) +
    plumSpray(18, 206, 42, 182, .75) + blossom(42, 182, 3) + blossom(28, 196, 2.4) +
    waveBand(254, 30, 150, 2);

  /* 9 은둔자 — 산길의 등불 */
  ART[9] = mountainRange(224) + moonDisc(132, 78, 9) + ground(240) +
    pineTree(40, 234, 122, .85) +
    figure(94, 228, 66, { hat: true }) +
    L(110, 200, 112, 228, { c: INK, w: 1.2, op: .9 }) +
    P('M100 180 h16 l-3 -15 h-10 Z', { c: INK, w: 1, fill: PAPER, op: .95 }) +
    DOT(108, 172, 2.6, GOLD, .9) +
    P('M92 172 q-7 -8 2 -11 M100 164 q7 -8 13 -4', { c: GOLD, w: .7, op: .4 }) +
    P('M58 244 q32 -14 58 -16', { c: INK2, w: .8, op: .28 });

  /* 10 운명의 수레바퀴 — 팔괘와 태극 */
  ART[10] = cloud(46, 72, .9, .32) + cloud(134, 72, .9, .32) +
    C(90, 152, 46, { c: INK, w: 1.4 }) + C(90, 152, 36, { c: INK, w: .5, op: .35 }) +
    taeguk(90, 152, 15) + trigrams(90, 152, 64) +
    L(90, 96, 90, 104, { c: GOLD, w: 1, op: .55 }) + L(90, 200, 90, 208, { c: GOLD, w: 1, op: .55 }) +
    L(34, 152, 42, 152, { c: GOLD, w: 1, op: .55 }) + L(138, 152, 146, 152, { c: GOLD, w: 1, op: .55 });

  /* 11 정의 — 저울과 먹칼 */
  ART[11] = ground(238) +
    L(90, 70, 90, 96, { c: INK, w: 1.2, op: .8 }) + C(90, 68, 3, { c: GOLD, w: 1 }) +
    L(64, 104, 116, 104, { c: INK, w: 1.5 }) +
    L(64, 104, 64, 92, { c: INK, w: .9, op: .7 }) + L(116, 104, 116, 92, { c: INK, w: .9, op: .7 }) +
    P('M46 92 h36 M98 92 h36', { c: INK, w: 1.1 }) +
    P('M46 92 q0 18 18 18 q18 0 18 -18 M98 92 q0 18 18 18 q18 0 18 -18', { c: INK, w: 1.1 }) +
    P('M55 96 q9 8 18 0 M107 96 q9 8 18 0', { c: GOLD, w: .6, op: .4 }) +
    L(90, 104, 90, 150, { c: INK, w: 1.1, op: .8 }) +
    L(76, 150, 104, 150, { c: INK, w: 1.5 }) + P('M90 150 l0 22 M86 172 h8', { c: INK, w: 1.4 }) +
    plumSpray(34, 220, 146, 210, 1) + blossom(58, 218, 3.2) + blossom(120, 214, 3) + blossom(88, 220, 2.4) +
    L(46, 234, 134, 234, { c: GOLD, w: .7, op: .4 });

  /* 12 매달린 사람 — 소나무 가지에 매달린 사람과 물에 비친 달 */
  ART[12] = moonDisc(132, 84, 9) + cloud(50, 108, .85, .3) +
    pineTree(36, 240, 128, .8) +
    P('M60 80 q34 -8 62 2 q12 3 24 1', { c: INK, w: 1.6, op: .9, fill: INK }) +
    L(104, 82, 104, 98, { c: INK, w: 1 }) +
    C(104, 110, 6.5, { c: INK, w: .8, fill: INK }) +
    P('M104 116 v28 M104 126 l-12 15 M104 126 l12 15', { c: INK, w: 1.4, op: .9 }) +
    P('M104 118 q10 -4 17 2', { c: INK, w: 1, op: .75 }) +
    moonDisc(90, 218, 8) + waveBand(236, 38, 142, 2) + waveBand(243, 44, 136, 1) +
    DOT(104, 96, 1.2, RED, .55) +
    P('M30 152 q10 -6 20 -2', { c: INK2, w: .7, op: .25 });

  /* 13 죽음 — 국화와 나비, 빈 배 */
  ART[13] = moonDisc(136, 76, 8) + waveBand(216, 26, 152, 2) +
    ship(64, 208, 1) +
    lotus(94, 158, 1.15, RED) +
    C(94, 152, 10, { c: INK, w: .9, op: .55 }) +
    butterfly(116, 128, 1.25) +
    P('M82 178 q10 12 20 0', { c: GOLD, w: .7, op: .4 }) +
    waveBand(240, 30, 150, 2) + waveBand(248, 40, 140, 1) +
    P('M96 246 h40', { c: INK2, w: .6, op: .2 });

  /* 14 절제 — 청자 항아리에서 잔으로 물을 따르는 여인 */
  ART[14] = C(90, 118, 32, { c: GOLD, w: .6, op: .2 }) + ground(238) +
    seated(84, 226, 58, {}) +
    P('M98 172 q16 6 14 20', { c: INK, w: 1, op: .55 }) +
    P('M108 176 q10 -2 12 6 q-10 5 -12 -6 Z', { c: CEL, w: 1, fill: CEL, op: .45 }) +
    P('M118 186 q2 10 -2 16', { c: CEL, w: 1, op: .5 }) +
    C(118, 206, 4.4, { c: CEL, w: .9, fill: CEL, op: .3 }) +
    jar(52, 206, .8) + jar(134, 214, .65) +
    lotus(96, 234, 1, RED) + waveBand(254, 36, 144, 2) +
    cloud(120, 88, .8, .25);

  /* 15 악마 — 나무에 감긴 구렁이와 붉은 실로 이어진 두 사람 */
  ART[15] = moonDisc(90, 74, 9) + ground(238) +
    '<path d="M88 240 C82 200 96 182 92 152 C88 126 96 108 88 90" stroke="' + INK + '" stroke-width="5.5" fill="none" opacity=".92"/>' +
    P('M78 150 q-14 -6 -18 -18 M100 168 q16 -4 20 -14 M76 194 q-12 4 -16 12', { c: INK, w: 1.1, op: .7 }) +
    P('M96 136 q22 6 16 25 q-6 17 -24 13', { c: RED, w: 1.8, op: .9 }) +
    C(113, 175, 3.4, { c: RED, w: 1, fill: RED, op: .85 }) +
    DOT(108, 160, .9, INK, .6) +
    figure(46, 236, 30, {}) + figure(132, 236, 30, {}) +
    P('M46 222 q22 16 86 0', { c: RED, w: 1.2, op: .7 }) +
    waveBand(254, 38, 142, 2);

  /* 16 탑 — 벼락 맞은 석탑 */
  ART[16] = P('M100 54 l-12 24 h10 l-10 22 22 -28 h-10 l12 -18 Z', { c: GOLD, w: 1, fill: GOLD, op: .4 }) +
    cloud(52, 98, .85, .32) + ground(238) +
    pagoda(84, 236, 58, 5) +
    P('M54 230 q30 9 60 0', { c: INK2, w: .8, op: .3 }) +
    L(56, 148, 64, 139, { c: INK, w: 1, op: .65 }) + L(104, 148, 112, 139, { c: INK, w: 1, op: .65 }) +
    P('M54 170 l10 -8 M108 170 l10 -8', { c: INK, w: 1, op: .5 }) +
    P('M112 204 q9 8 5 17', { c: RED, w: .9, op: .4 });

  /* 17 별 — 물동이를 기울이는 여인과 별 */
  ART[17] = moonDisc(90, 70, 9) +
    [[52, 100], [128, 96], [42, 126], [138, 128], [70, 92], [110, 88], [90, 106], [118, 108], [64, 112]].map(function (p, i) {
      return DOT(p[0], p[1], i % 2 ? 1.1 : 1.6, GOLD, .7);
    }).join('') +
    ground(238) +
    figure(70, 220, 62, {}) +
    P('M84 180 q16 4 14 18', { c: INK, w: 1.1, op: .75 }) +
    jar(100, 200, .95) +
    P('M108 208 q5 15 3 25', { c: CEL, w: 1, op: .5 }) +
    waveBand(238, 36, 146, 2) + waveBand(246, 44, 138, 1) +
    plumSpray(30, 206, 50, 186, .75) + blossom(50, 186, 2.8) + blossom(36, 198, 2.2);

  /* 18 달 — 까치와 호랑이, 보름달 */
  ART[18] = moonDisc(98, 80, 21) + cloud(52, 102, .8, .28) + ground(240) +
    pineTree(34, 242, 118, .9) +
    tiger(70, 210, 1.45) +
    C(128, 112, 2.6, { c: INK, w: .8, fill: INK }) +
    P('M124 114 q4 -5 8 0 M130 116 q4 -4 8 -1', { c: INK, w: .9, op: .6 }) +
    P('M132 118 q3 6 1 8', { c: INK, w: .8, op: .55 }) +
    P('M40 250 q24 -8 50 -6', { c: INK2, w: .8, op: .25 }) +
    waveBand(254, 96, 150, 1);

  /* 19 태양 — 해와 학, 들판 */
  ART[19] = sunDisc(90, 92, 22) + cloud(44, 114, .9, .32) + cloud(132, 116, .9, .28) +
    crane(54, 144, 1.05, false) + crane(126, 140, 1.05, true) +
    mountainRange(214) + ground(240) +
    P('M30 238 q22 -8 44 0 q22 8 44 0 q22 -8 40 0', { c: GOLD, w: .9, op: .45 }) +
    L(84, 238, 84, 220, { c: INK, w: .9, op: .5 }) + L(96, 238, 96, 220, { c: INK, w: .9, op: .5 }) +
    DOT(90, 216, 1.2, RED, .5) + waveBand(254, 40, 140, 2);

  /* 20 심판 — 산 위의 북소리 */
  ART[20] = cloud(90, 70, 1.15, .42) + ground(238) +
    mountainRange(204) +
    P('M60 232 q30 -44 60 0', { c: INK, w: 1.2, op: .8, fill: INK }) + P('M58 232 h64', { c: INK, w: 1.5, op: .9 }) +
    drum(90, 168, 1.1) +
    L(90, 158, 90, 140, { c: INK, w: 1, op: .7 }) +
    figure(46, 242, 34, {}) + figure(134, 242, 34, {}) +
    P('M42 218 q6 -9 12 0 M128 218 q6 -9 12 0', { c: GOLD, w: .8, op: .4 }) +
    waveBand(254, 44, 136, 2);

  /* 21 세계 — 사군자와 나비 */
  ART[21] = C(90, 152, 50, { c: GOLD, w: 1.1 }) + C(90, 152, 44, { c: GOLD, w: .5, op: .3 }) +
    plumSpray(30, 100, 48, 86, .75) + blossom(48, 86, 2.8) + blossom(36, 96, 2.2) +
    P('M124 88 q9 9 2 15 q-9 -4 -2 -15 M131 106 q9 -2 11 5 q-9 4 -11 -5', { c: CEL, w: .9, op: .7 }) +
    P('M126 92 q6 4 8 10', { c: CEL, w: .7, op: .45 }) +
    [[62, 214], [118, 214]].map(function (p, i) {
      return blossom(p[0], p[1], i ? 3.4 : 4, INK, .4) + P('M' + (p[0] - 6) + ' ' + (p[1] + 8) + ' q6 8 12 0', { c: INK, w: .7, op: .35 });
    }).join('') +
    P('M36 62 h108 M42 56 h96', { c: INK2, w: .7, op: .25 }) +
    butterfly(90, 148, 1.5) +
    waveBand(232, 58, 122, 2) +
    DOT(30, 152, 1.4, GOLD, .6) + DOT(150, 152, 1.4, GOLD, .6) +
    DOT(62, 214, 1.2, GOLD, .6) + DOT(118, 214, 1.2, GOLD, .6);

  /* 카드 뒷면 — 한지 위 금박 연화문과 주홍 인장 */
  var BACK = (function () {
    var s = '<defs><linearGradient id="backPaper" x1="0" y1="0" x2="0.4" y2="1">' +
      '<stop offset="0" stop-color="#f9f3e5"/><stop offset="1" stop-color="#eee3cb"/></linearGradient></defs>' +
      '<rect width="180" height="300" fill="url(#backPaper)"/>' +
      // 창호지 격자
      '';
    for (var i = 0; i < 10; i++) s += '<line x1="' + (24 + i * 15) + '" y1="16" x2="' + (24 + i * 15) + '" y2="284" stroke="' + GOLD + '" stroke-width=".5" opacity=".26"/>';
    for (var j = 0; j < 16; j++) s += '<line x1="16" y1="' + (24 + j * 16.4) + '" x2="164" y2="' + (24 + j * 16.4) + '" stroke="' + GOLD + '" stroke-width=".5" opacity=".26"/>';
    s += '<rect x="6.5" y="6.5" width="167" height="287" rx="1.5" fill="none" stroke="' + GOLD + '" stroke-width="1.3" opacity=".85"/>' +
      '<rect x="11" y="11" width="158" height="278" rx=".8" fill="none" stroke="' + INK + '" stroke-width=".5" opacity=".3"/>' +
      '<rect x="15" y="15" width="150" height="270" rx=".6" fill="none" stroke="' + GOLD + '" stroke-width=".5" opacity=".45"/>';
    // 네 모서리 금박 매화
    s += blossom(28, 28, 3.6, RED, .85) + blossom(152, 28, 3.6, RED, .85) +
      blossom(28, 272, 3.6, RED, .85) + blossom(152, 272, 3.6, RED, .85);
    // 가운데 연화문 창
    s += C(90, 150, 54, { c: GOLD, w: 1.4, op: .95 }) + C(90, 150, 48, { c: GOLD, w: .6, op: .65 });
    for (var k = 0; k < 12; k++) {
      var a = k * Math.PI / 6;
      var cx = 90 + Math.cos(a) * 30, cy = 150 + Math.sin(a) * 30;
      s += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="9" ry="14" fill="none" stroke="' +
        (k % 3 === 0 ? RED : GOLD) + '" stroke-width=".9" opacity="' + (k % 3 === 0 ? .7 : .8) +
        '" transform="rotate(' + (k * 30) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')"/>';
      s += DOT(90 + Math.cos(a + Math.PI / 12) * 42, 150 + Math.sin(a + Math.PI / 12) * 42, 1.2, GOLD, .55);
    }
    s += C(90, 150, 17, { c: GOLD, w: .9, op: .8 });
    // 가운데 인장
    s += '<rect x="79" y="139" width="22" height="22" rx="1" fill="' + RED + '" opacity=".92"/>' +
      '<text x="90" y="155" text-anchor="middle" font-family="\'Nanum Myeongjo\',\'Noto Serif KR\',serif" font-size="12" fill="#f7f1e3">未</text>';
    // 위아래 장식
    s += '<path d="M74 52 q16 -6 32 0 M74 248 q16 6 32 0" stroke="' + GOLD + '" stroke-width=".6" fill="none" opacity=".5"/>' +
      DOT(90, 44, 1.4, GOLD, .6) + DOT(90, 256, 1.4, GOLD, .6);
    return s;
  })();

  function cardSVG(idx, roman, name) {
    var inner = ART[idx] || '';
    return '<svg viewBox="0 0 180 300" xmlns="http://www.w3.org/2000/svg" class="tarot-svg" aria-hidden="true">' +
      '<rect width="180" height="300" fill="#faf5e9"/>' +
      '<rect x="5.5" y="5.5" width="169" height="289" rx="1.5" fill="none" stroke="' + GOLD + '" stroke-width="1" opacity=".5"/>' +
      '<rect x="9.5" y="9.5" width="161" height="281" rx=".8" fill="none" stroke="' + INK + '" stroke-width=".5" opacity=".26"/>' +
      '<line x1="68" y1="40" x2="80" y2="40" stroke="' + GOLD + '" stroke-width=".7" opacity=".65"/>' +
      '<line x1="100" y1="40" x2="112" y2="40" stroke="' + GOLD + '" stroke-width=".7" opacity=".65"/>' +
      '<circle cx="90" cy="40" r="1.5" fill="' + RED + '" opacity=".65"/>' +
      '<text x="90" y="30" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" letter-spacing="2.5" fill="' + GOLD + '">' + roman + '</text>' +
      inner +
      '<line x1="70" y1="262" x2="82" y2="262" stroke="' + GOLD + '" stroke-width=".6" opacity=".45"/>' +
      '<line x1="98" y1="262" x2="110" y2="262" stroke="' + GOLD + '" stroke-width=".6" opacity=".45"/>' +
      '<text x="90" y="282" text-anchor="middle" font-family="\'Nanum Myeongjo\',\'Noto Serif KR\',serif" font-size="12" letter-spacing="3.5" fill="' + INK + '">' + name + '</text>' +
      '</svg>';
  }

  function backSVG() {
    return '<svg viewBox="0 0 180 300" xmlns="http://www.w3.org/2000/svg" class="tarot-svg" aria-hidden="true">' + BACK + '</svg>';
  }

  global.TAROT_ART = { ART: ART, cardSVG: cardSVG, backSVG: backSVG };
})(typeof window !== 'undefined' ? window : this);
