/* ===========================================================================
   K-Saju — core engine
   Korean Four Pillars of Destiny (사주팔자 / 四柱八字), computed 100% locally.
   Requires data.js (KS_DATA): 24 solar terms (KST, minutes) and KASI lunar table.
   No network, no dependencies.
   =========================================================================== */
(function (global) {
  'use strict';

  var DATA = global.KS_DATA;

  /* ---------------------------------------------------------------- basics */
  var STEM_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEM_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEM_EN = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  var STEM_EL = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  var STEM_YIN = [false, true, false, true, false, true, false, true, false, true]; // true = yin

  var BRANCH_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCH_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BRANCH_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var BRANCH_EL = ['water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water'];

  // 지장간 (hidden stems) in order: 여기(remainder), 중기(middle), 정기(principal)
  var HIDDEN = [
    [9],            // 子 癸
    [5, 9, 7],      // 丑 己 癸 辛
    [0, 2, 4],      // 寅 甲 丙 戊
    [1],            // 卯 乙
    [4, 1, 9],      // 辰 戊 乙 癸
    [2, 4, 6],      // 巳 丙 戊 庚
    [3, 5],         // 午 丁 己
    [5, 3, 1],      // 未 己 丁 乙
    [6, 8, 4],      // 申 庚 壬 戊
    [7],            // 酉 辛
    [4, 7, 3],      // 戌 戊 辛 丁
    [8, 0]          // 亥 壬 甲
  ];

  var ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];
  // 상생 cycle: wood -> fire -> earth -> metal -> water -> wood
  var GENERATES = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  var CONTROLS = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };

  var EL_HANJA = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' };

  /* ------------------------------------------------------------ date math */
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) -
      Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function fromJdn(n) {
    var a = n + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    var d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return {
      day: e - Math.floor((153 * m + 2) / 5) + 1,
      month: m + 3 - 12 * Math.floor(m / 10),
      year: 100 * b + d - 4800 + Math.floor(m / 10)
    };
  }

  function isLeapYear(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function daysInMonth(y, m) {
    return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  }

  function parseDate(y, m, d) {
    y = +y; m = +m; d = +d;
    if (!(y >= 1900 && y <= 2100)) return null;
    if (!(m >= 1 && m <= 12)) return null;
    if (!(d >= 1 && d <= daysInMonth(y, m))) return null;
    return { y: y, m: m, d: d };
  }

  /* ------------------------------------------------------------- data load */
  var TERMS = null;   // {year: [minutes x12]}
  var LUNAR = null;   // {year: {start:{y,m,d}, leap:int, lens:[..]}}

  function b36(s) {
    var n = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i), v;
      if (c >= 48 && c <= 57) v = c - 48;
      else if (c >= 97 && c <= 122) v = c - 87;
      else v = 0;
      n = n * 36 + v;
    }
    return n;
  }

  function initData() {
    if (TERMS) return;
    TERMS = {};
    for (var i = 0; i < DATA.terms.length; i++) {
      var row = DATA.terms[i], vals = [];
      for (var k = 0; k < 12; k++) vals.push(b36(row.substr(k * 4, 4)));
      TERMS[DATA.termsFrom + i] = vals;
    }
    LUNAR = {};
    for (var j = 0; j < DATA.lunar.length; j++) {
      var parts = DATA.lunar[j].split('.');
      var y = DATA.lunarFrom + j;
      var leap = parseInt(parts[0], 10);
      var lens = [], sstr = parts[1];
      for (var t = 0; t < sstr.length; t++) lens.push(29 + (sstr.charAt(t) === '1' ? 1 : 0));
      var sd = parts[2].split(',').map(Number);
      LUNAR[y] = { start: { y: sd[0], m: sd[1], d: sd[2] }, leap: leap, lens: lens };
    }
  }

  /* --------------------------------------------------------- solar terms */
  // Term order in data: 0=소한(Jan) 1=입춘(Feb) 2=경칩 3=청명 4=입하 5=망종
  //                    6=소서 7=입추 8=백로 9=한로 10=입동 11=대설
  // Month branch for each: 소한->丑(1), 입춘->寅(2) ... 대설->子(0)
  var TERM_BRANCH = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];
  var TERM_MONTH_NO = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // lunar-ish month label

  /** Absolute "minutes since 1900-01-01 00:00" style comparable value for a local moment. */
  function momentValue(y, m, d, hh, mm) {
    return jdn(y, m, d) * 1440 + (hh || 0) * 60 + (mm || 0);
  }

  function termMoment(year, idx) {
    var mins = TERMS[year][idx];
    var start = jdn(year, 1, 1) * 1440;
    return start + mins;
  }

  function termParts(year, idx) {
    var mins = TERMS[year][idx];
    var yjd = jdn(year, 1, 1);
    var dayOff = Math.floor(mins / 1440);
    var rest = mins - dayOff * 1440;
    var date = fromJdn(yjd + dayOff);
    return { y: date.year, m: date.month, d: date.day, hh: Math.floor(rest / 60), mm: rest % 60 };
  }

  /* ----------------------------------------------------------------- lunar */
  function lunarYearStart(ly) {
    var row = LUNAR[ly];
    if (!row) return null;
    return jdn(row.start.y, row.start.m, row.start.d);
  }

  function hasLeapMonth(ly) { return LUNAR[ly] ? LUNAR[ly].leap : 0; }

  function lunarToSolar(ly, lm, ld, isLeap) {
    initData();
    var row = LUNAR[ly];
    if (!row) return null;
    if (isLeap && row.leap !== lm) return null;
    var seq = [], i;
    for (i = 1; i <= 12; i++) {
      seq.push({ m: i, leap: false, len: row.lens[seq.length] });
      if (row.leap === i) seq.push({ m: i, leap: true, len: row.lens[seq.length] });
    }
    var target = -1;
    for (i = 0; i < seq.length; i++) {
      if (seq[i].m === lm && seq[i].leap === !!isLeap) { target = i; break; }
    }
    if (target < 0) return null;
    if (!(ld >= 1 && ld <= seq[target].len)) return null;
    var offset = 0;
    for (i = 0; i < target; i++) offset += seq[i].len;
    offset += ld - 1;
    var date = fromJdn(lunarYearStart(ly) + offset);
    return { y: date.year, m: date.month, d: date.day, leapMonth: row.leap };
  }

  function solarToLunar(y, m, d) {
    initData();
    var jd = jdn(y, m, d);
    var ly = y;
    if (jd < lunarYearStart(ly)) ly = y - 1;
    if (ly < DATA.lunarFrom && ly < 1900) return null;
    var row = LUNAR[ly];
    if (!row) return null;
    var offset = jd - lunarYearStart(ly);
    var seq = [], i;
    for (i = 1; i <= 12; i++) {
      seq.push({ m: i, leap: false, len: row.lens[seq.length] });
      if (row.leap === i) seq.push({ m: i, leap: true, len: row.lens[seq.length] });
    }
    for (i = 0; i < seq.length; i++) {
      if (offset < seq[i].len) {
        return { year: ly, month: seq[i].m, day: offset + 1, leap: seq[i].leap };
      }
      offset -= seq[i].len;
    }
    return null;
  }

  /* ------------------------------------------------------------- pillars */
  function sexagenaryIndex(stem, branch) {
    for (var i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
    return -1;
  }

  function pillar(stem, branch) {
    return {
      stem: stem,
      branch: branch,
      index: sexagenaryIndex(stem, branch),
      hanja: STEM_HANJA[stem] + BRANCH_HANJA[branch],
      ko: STEM_KO[stem] + BRANCH_KO[branch],
      en: STEM_EN[stem] + ' ' + BRANCH_EN[branch],
      stemEl: STEM_EL[stem],
      branchEl: BRANCH_EL[branch]
    };
  }

  /** Which solar term (month boundary) is in force for a given moment. */
  function monthTermAt(year, moment) {
    // look at terms from year-1 .. year+1, take the latest one <= moment
    var best = null;
    for (var y = year - 1; y <= year + 1; y++) {
      if (!TERMS[y]) continue;
      for (var k = 0; k < 12; k++) {
        var t = termMoment(y, k);
        if (t <= moment && (!best || t > best.t)) best = { t: t, idx: k, year: y };
      }
    }
    return best;
  }

  /**
   * Compute a full chart.
   * input: { calendar:'solar'|'lunar', y, m, d, leap:bool, timeKnown:bool, hh, mm, gender:'female'|'male' }
   */
  function computeChart(input) {
    initData();
    var calendar = input.calendar === 'lunar' ? 'lunar' : 'solar';
    var solar;
    if (calendar === 'lunar') {
      solar = lunarToSolar(+input.y, +input.m, +input.d, !!input.leap);
      if (!solar) return { error: 'bad_lunar' };
    } else {
      var p = parseDate(input.y, input.m, input.d);
      if (!p) return { error: 'bad_solar' };
      solar = { y: p.y, m: p.m, d: p.d };
    }
    var timeKnown = !!input.timeKnown;
    var hh = timeKnown ? Math.max(0, Math.min(23, +input.hh || 0)) : 12;
    var mm = timeKnown ? Math.max(0, Math.min(59, +input.mm || 0)) : 0;

    var moment = momentValue(solar.y, solar.m, solar.d, hh, mm);

    // --- year pillar (changes at 입춘) ---
    var ipchun = termMoment(solar.y, 1); // index 1 = 입춘
    var sajuYear = moment >= ipchun ? solar.y : solar.y - 1;
    if (solar.m === 1) sajuYear = solar.y - 1; // January is always before 입춘
    var yearStem = ((sajuYear - 4) % 10 + 10) % 10;
    var yearBranch = ((sajuYear - 4) % 12 + 12) % 12;
    var yearPillar = pillar(yearStem, yearBranch);

    // --- month pillar (changes at each 節) ---
    var mt = monthTermAt(solar.y, moment);
    var monthBranch = TERM_BRANCH[mt.idx];
    var monthOrdinal = ((mt.idx - 1) + 12) % 12; // 입춘 => 0 (寅월)
    var monthStem = ((yearStem * 2 + 2 + monthOrdinal) % 10 + 10) % 10;
    var monthPillar = pillar(monthStem, monthBranch);

    // --- day pillar (changes at 23:00, 子時) ---
    var dayJd = jdn(solar.y, solar.m, solar.d);
    if (timeKnown && hh >= 23) dayJd += 1;
    var dayIndex = ((dayJd + 49) % 60 + 60) % 60;
    var dayPillar = pillar(dayIndex % 10, dayIndex % 12);

    // --- hour pillar ---
    var hourPillar = null;
    if (timeKnown) {
      var hourBranch = Math.floor(((hh + 1) % 24) / 2);
      var hourStem = ((dayPillar.stem * 2 + hourBranch) % 10 + 10) % 10;
      hourPillar = pillar(hourStem, hourBranch);
    }

    // --- five elements ---
    var counts = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    var hiddenCounts = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    var chars = [];
    [yearPillar, monthPillar, dayPillar].concat(hourPillar ? [hourPillar] : []).forEach(function (p) {
      counts[p.stemEl]++; counts[p.branchEl]++;
      chars.push({ el: p.stemEl, kind: 'stem' }, { el: p.branchEl, kind: 'branch' });
      var hid = HIDDEN[p.branch];
      hid.forEach(function (s, i) {
        var w = hid.length === 1 ? 1 : (i === hid.length - 1 ? 0.6 : (hid.length === 2 ? 0.4 : 0.2));
        hiddenCounts[STEM_EL[s]] += w;
      });
      hiddenCounts[p.stemEl] += 1;
    });
    var totalChars = hourPillar ? 8 : 6;

    // --- ten gods for every stem (relative to day stem) ---
    function tenGod(otherStem) {
      var dm = STEM_EL[dayPillar.stem], oe = STEM_EL[otherStem];
      var same = STEM_YIN[dayPillar.stem] === STEM_YIN[otherStem];
      if (oe === dm) return same ? 'bigyeon' : 'geopjae';
      if (GENERATES[dm] === oe) return same ? 'siksin' : 'sanggwan';
      if (CONTROLS[dm] === oe) return same ? 'pyeonjae' : 'jeongjae';
      if (CONTROLS[oe] === dm) return same ? 'pyeongwan' : 'jeonggwan';
      if (GENERATES[oe] === dm) return same ? 'pyeonin' : 'jeongin';
      return 'bigyeon';
    }

    var stems = [yearPillar.stem, monthPillar.stem, dayPillar.stem].concat(hourPillar ? [hourPillar.stem] : []);
    var gods = stems.map(function (s, i) { return i === 2 ? 'ilgan' : tenGod(s); });

    var chart = {
      input: {
        calendar: calendar, leap: !!input.leap, timeKnown: timeKnown,
        hh: timeKnown ? hh : null, mm: timeKnown ? mm : null,
        gender: input.gender === 'male' ? 'male' : 'female'
      },
      solarDate: solar,
      lunarDate: solarToLunar(solar.y, solar.m, solar.d),
      pillars: { year: yearPillar, month: monthPillar, day: dayPillar, hour: hourPillar },
      gods: gods,
      elementCounts: counts,
      elementHidden: hiddenCounts,
      totalChars: totalChars,
      dayMaster: {
        stem: dayPillar.stem,
        element: STEM_EL[dayPillar.stem],
        yin: STEM_YIN[dayPillar.stem],
        hanja: STEM_HANJA[dayPillar.stem],
        ko: STEM_KO[dayPillar.stem],
        en: STEM_EN[dayPillar.stem],
        label: (STEM_YIN[dayPillar.stem] ? 'yin' : 'yang') + ' ' + STEM_EL[dayPillar.stem]
      },
      season: monthBranch,          // branch index of birth month
      monthTerm: mt,
      tenGod: tenGod
    };

    // element ranking helpers
    var order = ELEMENTS.slice().sort(function (a, b) { return counts[b] - counts[a] || ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b); });
    chart.strongest = { el: order[0], count: counts[order[0]] };
    chart.missing = ELEMENTS.filter(function (e) { return counts[e] === 0; });
    chart.weakest = order[order.length - 1];
    chart.dominant = order.filter(function (e) { return counts[e] === chart.strongest.count; });

    // --- 10 year luck cycles (대운) ---
    chart.daewoon = computeDaewoon(chart, moment);

    return chart;
  }

  function computeDaewoon(chart, moment) {
    var yangYear = !STEM_YIN[chart.pillars.year.stem];
    var male = chart.input.gender === 'male';
    var forward = (yangYear && male) || (!yangYear && !male);

    // days to the next (forward) or previous (backward) 節
    var birth = moment;
    var target = null;
    var y0 = chart.solarDate.y;
    for (var y = y0 - 1; y <= y0 + 1; y++) {
      if (!TERMS[y]) continue;
      for (var k = 0; k < 12; k++) {
        var t = termMoment(y, k);
        if (forward && t > birth && (!target || t < target)) target = t;
        if (!forward && t <= birth && (!target || t > target)) target = t;
      }
    }
    var days = Math.abs(target - birth) / 1440;
    var years = days / 3;
    var startAge = Math.max(0, Math.round(years * 10) / 10);
    var startMonths = Math.round((startAge % 1) * 12);

    var startIndex = chart.pillars.month.index;
    var list = [];
    for (var i = 0; i < 9; i++) {
      var idx = ((startIndex + (forward ? i + 1 : -(i + 1))) % 60 + 60) % 60;
      var p = pillar(idx % 10, idx % 12);
      var from = Math.round((startAge + i * 10) * 10) / 10;
      list.push({
        ageFrom: from,
        ageTo: Math.round((from + 10) * 10) / 10,
        yearFrom: chart.solarDate.y + Math.floor(from),
        yearTo: chart.solarDate.y + Math.floor(from + 10),
        pillar: p,
        god: chart.tenGod(p.stem)
      });
    }
    return {
      forward: forward,
      age: startAge,
      ageYears: Math.floor(startAge),
      ageMonths: startMonths,
      daysToTerm: Math.round(days * 100) / 100,
      list: list
    };
  }

  /* ---------------------------------------------------------- compatibility */
  var YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var HYEONG = [[2, 5, 8], [1, 10, 7], [0, 3]];
  var HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  var WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
  var SAMHAP = [{ set: [8, 0, 4], el: 'water' }, { set: [11, 3, 7], el: 'wood' },
                { set: [2, 6, 10], el: 'fire' }, { set: [5, 9, 1], el: 'metal' }];
  var STEM_HAP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];

  function inPairs(pairs, a, b) {
    return pairs.some(function (p) { return (p[0] === a && p[1] === b) || (p[1] === a && p[0] === b); });
  }

  function branchRelation(a, b) {
    if (a === b) return 'same';
    if (inPairs(YUKHAP, a, b)) return 'yukhap';
    if (SAMHAP.some(function (s) { return s.set.indexOf(a) >= 0 && s.set.indexOf(b) >= 0; })) return 'samhap';
    if (inPairs(CHUNG, a, b)) return 'chung';
    if (inPairs(HAE, a, b)) return 'hae';
    if (inPairs(WONJIN, a, b)) return 'wonjin';
    if (HYEONG.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; })) return 'hyeong';
    return 'none';
  }

  /* -------------------------------------------------------- daily fortune */
  var GROUP_OF_GOD = {
    bigyeon: 'peer', geopjae: 'peer', siksin: 'output', sanggwan: 'output',
    pyeonjae: 'wealth', jeongjae: 'wealth', pyeongwan: 'officer', jeonggwan: 'officer',
    pyeonin: 'resource', jeongin: 'resource'
  };

  function elementRelation(dmEl, otherEl) {
    if (dmEl === otherEl) return 'peer';
    if (GENERATES[dmEl] === otherEl) return 'output';
    if (CONTROLS[dmEl] === otherEl) return 'wealth';
    if (CONTROLS[otherEl] === dmEl) return 'officer';
    return 'resource';
  }

  function dayPillarOfDate(y, m, d) {
    var idx = ((jdn(y, m, d) + 49) % 60 + 60) % 60;
    return pillar(idx % 10, idx % 12);
  }

  function dailyLuck(chart, date) {
    var dp = dayPillarOfDate(date.y, date.m, date.d);
    var groupRaw = elementRelation(chart.dayMaster.element, dp.stemEl);
    var rel = branchRelation(dp.branch, chart.pillars.day.branch);
    var base = { peer: 3, output: 6, wealth: 5, officer: -1, resource: 6 }[groupRaw];
    var delta = { yukhap: 14, samhap: 10, same: 4, none: 2, hae: -4, wonjin: -5, hyeong: -7, chung: -10 }[rel];
    var score = Math.max(28, Math.min(96, 60 + base + delta));
    var luckyEl = chart.missing.length ? chart.missing[0] : chart.weakest;
    return {
      date: date,
      pillar: dp,
      group: groupRaw,
      relation: rel,
      score: score,
      luckyElement: luckyEl,
      stemGod: chart.tenGod(dp.stem)
    };
  }

  /* --------------------------------------------------------- career style */
  function careerStyle(chart) {
    var w = { peer: 0, output: 0, wealth: 0, officer: 0, resource: 0 };
    var p = chart.pillars;
    var list = [p.year, p.month].concat(p.hour ? [p.hour] : []);
    list.forEach(function (pil) { w[GROUP_OF_GOD[chart.tenGod(pil.stem)]] += 1.1; });
    [p.year, p.month, p.day].concat(p.hour ? [p.hour] : []).forEach(function (pil) {
      var hid = HIDDEN[pil.branch];
      hid.forEach(function (s, i) {
        var wt = hid.length === 1 ? 1 : (i === hid.length - 1 ? 0.6 : (hid.length === 2 ? 0.45 : 0.25));
        w[GROUP_OF_GOD[chart.tenGod(s)]] += wt;
      });
    });
    var order = Object.keys(w).sort(function (x, y) { return w[y] - w[x]; });
    var styleOf = { wealth: 'business', output: 'creative', officer: 'organization', resource: 'specialist', peer: 'independent' };
    var moneyOf = { wealth: 'deal', output: 'royalty', officer: 'salary', resource: 'expertise', peer: 'own' };
    return {
      weights: w,
      primary: styleOf[order[0]],
      secondary: styleOf[order[1]],
      moneyStyle: moneyOf[order[0]],
      order: order
    };
  }

  /* -------------------------------------------------------------- remedy */
  function remedy(chart) {
    var targets = chart.missing.slice();
    if (targets.indexOf(chart.weakest) < 0) targets.push(chart.weakest);
    return { elements: targets.slice(0, 2) };
  }

  function compatibility(a, b, mode) {
    mode = mode || 'romance';
    var score = 50;
    var notes = [];

    var rel = branchRelation(a.pillars.day.branch, b.pillars.day.branch);
    var relScore = {
      romance: { yukhap: 18, samhap: 13, same: 3, none: 2, hae: -5, wonjin: -7, hyeong: -8, chung: -9 },
      marriage: { yukhap: 16, samhap: 12, same: 5, none: 2, hae: -6, wonjin: -8, hyeong: -10, chung: -12 },
      friendship: { yukhap: 14, samhap: 12, same: 6, none: 3, hae: -3, wonjin: -4, hyeong: -6, chung: -7 },
      business: { yukhap: 12, samhap: 14, same: 3, none: 2, hae: -8, wonjin: -8, hyeong: -10, chung: -15 }
    }[mode];
    score += relScore[rel];
    notes.push({ type: 'dayBranch', rel: rel });

    var stemHap = inPairs(STEM_HAP, a.pillars.day.stem, b.pillars.day.stem);
    if (stemHap) { score += 9; notes.push({ type: 'dayStem', rel: 'hap' }); }
    else {
      var sameStem = a.pillars.day.stem === b.pillars.day.stem;
      score += sameStem ? 2 : 0;
      notes.push({ type: 'dayStem', rel: sameStem ? 'same' : 'none' });
    }

    // element complement: what one lacks, the other carries
    var filled = 0, gaps = 0;
    [a, b].forEach(function (x, i) {
      var other = i === 0 ? b : a;
      x.missing.forEach(function (el) {
        gaps++;
        if (other.elementCounts[el] >= 2) filled += 2;
        else if (other.elementCounts[el] === 1) filled += 1;
      });
    });
    var compScore = gaps === 0 ? 8 : Math.round(14 * filled / Math.max(1, gaps * 2));
    score += compScore;
    notes.push({ type: 'elements', rel: 'complement', value: compScore, gaps: gaps, filled: filled });

    // same-day-master / clashing dominant element
    if (a.dayMaster.element === b.dayMaster.element) { score += 3; notes.push({ type: 'sameElement' }); }
    else if (CONTROLS[a.dayMaster.element] === b.dayMaster.element || CONTROLS[b.dayMaster.element] === a.dayMaster.element) {
      score -= 3; notes.push({ type: 'controlElement' });
    }

    // supportive year/month branch harmony
    var extra = 0;
    [[a.pillars.year.branch, b.pillars.year.branch], [a.pillars.month.branch, b.pillars.month.branch]].forEach(function (pair) {
      if (inPairs(YUKHAP, pair[0], pair[1])) extra += 3;
      if (inPairs(CHUNG, pair[0], pair[1])) extra -= 3;
    });
    score += extra;
    if (extra) notes.push({ type: 'extra', value: extra });

    score = Math.max(18, Math.min(97, score));
    return { score: score, notes: notes, dayBranchRel: rel, dayStemHap: stemHap, mode: mode };
  }

  /* ------------------------------------------------------------ year fortune */
  function yearPillarOf(y) {
    return pillar(((y - 4) % 10 + 10) % 10, ((y - 4) % 12 + 12) % 12);
  }

  function yearFortune(chart, y) {
    var yp = yearPillarOf(y);
    var god = chart.tenGod(yp.stem);
    // monthly pillars of that year (寅월 .. 丑월 of next year)
    var months = [];
    var monthStemStart = ((yp.stem * 2 + 2) % 10 + 10) % 10;
    for (var i = 0; i < 12; i++) {
      var st = (monthStemStart + i) % 10;
      var br = (2 + i) % 12; // 寅(2) onwards
      months.push({ label: i + 1, pillar: pillar(st, br), god: chart.tenGod(st) });
    }
    return { year: y, pillar: yp, god: god, months: months };
  }

  if (DATA) initData();

  /* ------------------------------------------------------------- exports */
  global.KS = {
    computeChart: computeChart,
    compatibility: compatibility,
    dailyLuck: dailyLuck,
    careerStyle: careerStyle,
    remedy: remedy,
    elementRelation: elementRelation,
    yearFortune: yearFortune,
    yearPillarOf: yearPillarOf,
    solarToLunar: solarToLunar,
    lunarToSolar: lunarToSolar,
    hasLeapMonth: hasLeapMonth,
    termParts: termParts,
    termMoment: termMoment,
    constants: {
      STEM_HANJA: STEM_HANJA, STEM_KO: STEM_KO, STEM_EN: STEM_EN, STEM_EL: STEM_EL, STEM_YIN: STEM_YIN,
      BRANCH_HANJA: BRANCH_HANJA, BRANCH_KO: BRANCH_KO, BRANCH_EN: BRANCH_EN, BRANCH_EL: BRANCH_EL,
      ELEMENTS: ELEMENTS, EL_HANJA: EL_HANJA, HIDDEN: HIDDEN, GENERATES: GENERATES, CONTROLS: CONTROLS,
      TERM_BRANCH: TERM_BRANCH
    },
    branchRelation: branchRelation
  };
})(typeof window !== 'undefined' ? window : this);
