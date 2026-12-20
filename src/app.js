/* 정미년 사주 타로 — 화면 조립과 손맛 */
(function () {
  'use strict';

  var KS = window.KS, SJC = window.SJC, READ = window.READ, TAROT = window.TAROT, ART = window.TAROT_ART;
  var C = KS.constants;
  var PASS_KEY = 'zim2027.pass';
  var PASS_CODE = 'TOMATO-2027-PRO';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  var state = {
    calendar: 'solar', gender: 'female',
    chart: null, year: null, monthData: null,
    context: null, deck: [], picks: [], flipped: []
  };

  function unlocked() {
    try { return localStorage.getItem(PASS_KEY) === '1'; } catch (e) { return false; }
  }
  function setPass() {
    try { localStorage.setItem(PASS_KEY, '1'); } catch (e) {}
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  /* ------------------------------------------------------------------ tabs */
  function showTab(name) {
    $$('.tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['saju', 'tarot', 'today'].forEach(function (n) {
      var p = $('#panel-' + n);
      p.hidden = n !== name;
      p.classList.toggle('is-on', n === name);
    });
    if (name === 'today') renderToday();
    if (name === 'saju' && state.chart && unlocked() && document.querySelector('.month-preview')) renderSaju();
    if (name === 'tarot' && state.picks.length) renderTarotReadings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* -------------------------------------------------------------- form init */
  function fillSelects() {
    var h = $('#in-h'), mi = $('#in-mi');
    for (var i = 0; i < 24; i++) {
      var o = document.createElement('option');
      o.value = i; o.textContent = (i < 10 ? '0' + i : i);
      h.appendChild(o);
    }
    for (var m = 0; m < 60; m += 5) {
      var o2 = document.createElement('option');
      o2.value = m; o2.textContent = (m < 10 ? '0' + m : m);
      mi.appendChild(o2);
    }
    h.value = 12; mi.value = 0;
  }

  function initForm() {
    fillSelects();
    $$('.seg-btn[data-cal]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.calendar = b.getAttribute('data-cal');
        $$('.seg-btn[data-cal]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        $('#leap-wrap').hidden = state.calendar !== 'lunar';
      });
    });
    $$('.seg-btn[data-gender]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.gender = b.getAttribute('data-gender');
        $$('.seg-btn[data-gender]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      });
    });
    $('#time-yes').addEventListener('change', function () {
      $('#time-row').hidden = !this.checked;
    });
    $('#birth-form').addEventListener('submit', onSubmit);
  }

  function onSubmit(e) {
    e.preventDefault();
    var err = $('#form-error');
    err.hidden = true;
    var y = parseInt($('#in-y').value, 10), m = parseInt($('#in-m').value, 10), d = parseInt($('#in-d').value, 10);
    if (!y || !m || !d) { fail('생년월일을 모두 적어주세요.'); return; }
    if (y < 1900 || y > 2100) { fail('1900년부터 2100년 사이로 적어주세요.'); return; }
    var timeKnown = $('#time-yes').checked;
    var input = {
      calendar: state.calendar, y: y, m: m, d: d,
      leap: state.calendar === 'lunar' ? $('#in-leap').checked : false,
      timeKnown: timeKnown,
      hh: timeKnown ? +$('#in-h').value : 0,
      mm: timeKnown ? +$('#in-mi').value : 0,
      gender: state.gender
    };
    var chart;
    try { chart = KS.computeChart(input); } catch (ex) { fail('계산 중 문제가 생겼어요. 날짜를 확인해 주세요.'); return; }
    if (chart.error) {
      fail(chart.error === 'bad_lunar' ? '음력 날짜가 맞지 않아요. 윤달 여부와 날짜를 확인해 주세요.' : '날짜가 맞지 않아요. 다시 확인해 주세요.');
      return;
    }
    state.chart = chart;
    state.year = READ.yearSummary(chart);
    state.monthData = READ.months(chart);
    renderSaju();
    renderToday(true);
    var top = $('#saju-result');
    top.hidden = false;
    setTimeout(function () { top.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);

    function fail(msg) { err.textContent = msg; err.hidden = false; err.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }

  /* ------------------------------------------------------------------ 사주 */
  function elClass(el) { return 'el-' + el; }

  function ringSVG(score, size) {
    var s = size || 74, r = s / 2 - 6, c = 2 * Math.PI * r;
    var off = c * (1 - score / 100);
    return '<div class="ring" style="width:' + s + 'px;height:' + s + 'px">' +
      '<svg width="' + s + '" height="' + s + '">' +
      '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="#e6dcc6" stroke-width="4"/>' +
      '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="#a8813f" stroke-width="4" stroke-linecap="round" ' +
      'stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg><span class="num">' + score + '</span></div>';
  }

  function pillarCol(p, slot, god) {
    if (!p) {
      return '<div class="pcol"><div class="pcell head"><span class="slot">' + slot + '</span></div>' +
        '<div class="pcell empty"><div class="god">모름</div><div class="hanja">?</div><div class="ko">시주 없음</div></div>' +
        '<div class="pcell empty"><div class="god"></div><div class="hanja">-</div><div class="ko"></div></div></div>';
    }
    var h = C.BRANCH_HANJA[p.branch], hk = C.BRANCH_KO[p.branch];
    var hidden = C.HIDDEN[p.branch].map(function (s) { return C.STEM_HANJA[s]; }).join('');
    return '<div class="pcol"><div class="pcell head"><span class="slot">' + slot + '</span></div>' +
      '<div class="pcell"><div class="god">' + (god || '') + '</div>' +
      '<div class="hanja ' + elClass(p.stemEl) + '">' + C.STEM_HANJA[p.stem] + '</div>' +
      '<div class="ko">' + C.STEM_KO[p.stem] + '</div></div>' +
      '<div class="pcell"><div class="god"></div>' +
      '<div class="hanja ' + elClass(p.branchEl) + '">' + h + '</div>' +
      '<div class="ko">' + hk + '</div><div class="hidden-stems">' + hidden + '</div></div></div>';
  }

  function fmtDate(d) { return d.y + '.' + d.m + '.' + d.d; }

  function renderSaju() {
    var ch = state.chart, yr = state.year, md = state.monthData;
    var p = ch.pillars;
    var gods = ch.gods;
    var names = ['시', '일', '월', '년'];
    var cols = [p.hour, p.day, p.month, p.year];
    var godLabels = [godName(gods[3]), '일간', godName(gods[1]), godName(gods[0])];
    var html = '';

    html += '<div class="result-head"><p class="eyebrow">2027 정미년 세운</p><h2>한 해의 문을 열었습니다</h2>' +
      '<p class="sub">' + fmtDate(ch.solarDate) + ' 양력, 음력 ' + (ch.lunarDate ? ch.lunarDate.year + '.' + ch.lunarDate.month + '.' + ch.lunarDate.day + (ch.lunarDate.leap ? ' 윤달' : '') : '-') +
      ', ' + (ch.input.gender === 'male' ? '남성' : '여성') + ', ' + (ch.input.timeKnown ? '태어난 시간 ' + pad(ch.input.hh) + ':' + pad(ch.input.mm) : '시간 모름') + '</p></div>';

    /* 명식 */
    html += '<div class="card chart-card"><div class="chart-top"><h2>사주 명식</h2>' +
      '<div class="chart-date">일간 <b>' + ch.dayMaster.hanja + ' ' + ch.dayMaster.ko + '</b><br>' + (ch.dayMaster.yin ? '음' : '양') + ' ' + SJC.EL[ch.dayMaster.element].name + '</div></div>';
    html += '<div class="pillars">';
    for (var i = 0; i < 4; i++) html += pillarCol(cols[i], names[i], godLabels[i]);
    html += '</div>';
    html += '<p class="chart-note">' + SJC.STEMS[ch.dayMaster.hanja].alias + ', ' + (C.BRANCH_HANJA[ch.season] || '') + '월생, ' +
      (ch.input.timeKnown ? '여덟 글자' : '여섯 글자') + '로 읽었습니다. 지장간은 각 지지에 숨은 기운이에요.</p></div>';

    /* 오행 */
    var counts = ch.elementCounts, total = ch.totalChars;
    var order = ['wood', 'fire', 'earth', 'metal', 'water'];
    var sumTxt = '가장 강한 기운은 <b>' + SJC.EL[ch.strongest.el].hanja + ' ' + SJC.EL[ch.strongest.el].ko + ' ' + counts[ch.strongest.el] + '개</b>, ';
    if (ch.missing.length) sumTxt += '아예 없는 기운은 <b>' + ch.missing.map(function (e) { return SJC.EL[e].hanja + ' ' + SJC.EL[e].ko; }).join(', ') + '</b>예요.';
    else sumTxt += '가장 약한 기운은 <b>' + SJC.EL[ch.weakest].hanja + ' ' + SJC.EL[ch.weakest].ko + '</b>예요.';
    html += '<div class="card"><h2>오행의 균형</h2><p class="sub">' + (ch.input.timeKnown ? '여덟 글자' : '여섯 글자') + '에 담긴 기운의 수예요. 많다고 좋은 것도, 없다고 나쁜 것도 아니고 어디가 비었는지가 중요합니다.</p>';
    html += '<div class="el-badges">' + order.map(function (el) {
      return '<span class="el-badge"><i style="background:' + SJC.EL[el].color + '"></i>' + SJC.EL[el].hanja + ' ' + SJC.EL[el].ko + ' <b>' + counts[el] + '</b></span>';
    }).join('') + '</div>';
    html += '<div class="el-bars">';
    order.forEach(function (el) {
      var w = Math.round((counts[el] / total) * 100);
      html += '<div class="el-row"><span class="el-name ' + elClass(el) + '">' + SJC.EL[el].hanja + ' ' + SJC.EL[el].ko + '</span>' +
        '<span class="el-track"><span class="el-fill" data-w="' + w + '" style="background:' + SJC.EL[el].color + '"></span></span>' +
        '<span class="el-count">' + counts[el] + '</span></div>';
    });
    html += '</div><p class="el-sum">' + sumTxt + '</p></div>';

    /* 세운 */
    html += '<div class="card year-hero"><div class="yh-top"><div class="year-seal">' + yr.pillar.hanja + '</div>' +
      '<div><h2>' + esc(yr.headline) + '</h2><div class="yh-meta">2027년, 일간과 만나는 십성 ' + yr.godKo + ', 지지 ' + yr.branchGodKo + '</div></div></div>';
    html += '<div class="paras">' + yr.paras.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>';
    html += '<div class="scores">';
    var scoreNames = { wealth: '재물', career: '일과 직장', love: '연애', health: '건강' };
    ['wealth', 'career', 'love', 'health'].forEach(function (k) {
      html += '<div class="score">' + ringSVG(yr.scores[k]) + '<div class="sname">' + scoreNames[k] + '</div>' +
        '<div class="snote">' + esc(yr.scoreNotes[k]) + '</div></div>';
    });
    html += '</div></div>';

    /* 일주 성향 */
    var dp = p.day.hanja;
    var dpersona = SJC.DAYS[dp] || { t: '아직 이름 붙지 않은 하루', k: [], b: '이 일주는 아직 해설을 준비하고 있어요.' };
    html += '<div class="card persona"><div class="p-top"><div class="p-hanja">' + dp + '</div><div>' +
      '<h2>' + esc(dpersona.t) + '</h2><div class="p-sub">' + dp + ' 일주, ' + SJC.STEMS[ch.dayMaster.hanja].alias + '의 사람</div></div></div>' +
      '<p class="body">' + esc(dpersona.b) + '</p><div class="chips">' +
      dpersona.k.map(function (k) { return '<span class="chip">' + esc(k) + '</span>'; }).join('') + '</div></div>';

    /* 달 하이라이트 */
    var best = md.best, worst = md.worst;
    html += '<div class="card"><h2>2027년, 이 두 달만 기억하세요</h2><p class="sub">열두 달을 다 계산한 뒤 남은 두 달이에요. 나머지 열 달은 풀 리포트에서 열립니다.</p>' +
      '<div class="month-pick">' +
      '<div class="mp best"><div class="mp-tag">가장 빛나는 달</div><div class="mp-m">' + best.name + ' <span style="font-size:13px;color:var(--muted-2)">' + best.pillar.hanja + '</span></div>' +
      '<div class="mp-body">' + esc(best.godKo) + '의 기운이 내 자리에 잘 붙는 달이에요. ' + esc(best.body.split('. ').slice(1).join('. ')) + '</div></div>' +
      '<div class="mp worst"><div class="mp-tag">가장 조심할 달</div><div class="mp-m">' + worst.name + ' <span style="font-size:13px;color:var(--muted-2)">' + worst.pillar.hanja + '</span></div>' +
      '<div class="mp-body">' + esc(worst.godKo) + '의 기운이 세게 걸리는 달이에요. 큰 결정과 큰 지출은 이 달만 피하세요.</div></div>' +
      '</div></div>';

    /* actions */
    html += '<div class="actions"><button type="button" class="btn ghost" id="save-saju">요약 카드 저장</button>' +
      '<button type="button" class="btn ghost" id="print-saju">인쇄/PDF</button></div>';

    /* pro */
    if (unlocked()) {
      html += proSajuHTML();
    } else {
      html += lockedSajuPreview();
    }

    var root = $('#saju-result');
    root.hidden = false;
    root.innerHTML = html;

    // bar animation
    requestAnimationFrame(function () {
      $$('.el-fill', root).forEach(function (f) { f.style.width = f.getAttribute('data-w') + '%'; });
    });
    $('#save-saju').addEventListener('click', function () { saveSajuPNG(); });
    $('#print-saju').addEventListener('click', function () { window.print(); });
    if (!unlocked()) {
      bindLock('saju-a', renderSaju);
    } else {
      bindPro();
    }
    requestAnimationFrame(function () {
      var dw = $('.dw');
      if (!dw) return;
      var cur = $('.dw-item.current');
      if (cur) dw.scrollLeft = Math.max(0, cur.offsetLeft - dw.clientWidth / 2 + cur.offsetWidth / 2);
    });
  }

  function godName(g) { return g ? SJC.GODS[g].ko : ''; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function tryUnlock(code, msgEl, after) {
    var ok = String(code || '').toUpperCase().replace(/\s/g, '') === PASS_CODE;
    msgEl.hidden = false;
    if (ok) {
      setPass();
      msgEl.className = 'code-msg ok';
      msgEl.textContent = '열렸어요. 이제 12달과 심층 리포트를 볼 수 있습니다.';
      toast('풀 리포트가 열렸어요');
      setTimeout(function () { after(); }, 420);
    } else {
      msgEl.className = 'code-msg';
      msgEl.textContent = '코드가 맞지 않아요. 결제 후 받은 코드를 그대로 넣어주세요.';
    }
  }

  function splitLead(text) {
    var i = text.indexOf('. ');
    if (i < 0) i = text.indexOf('다. ');
    if (i < 0) return { lead: text, rest: '' };
    return { lead: text.slice(0, i + 1), rest: text.slice(i + 2) };
  }

  function lockForm(prefix, label, guide) {
    return '<div class="lock-card-in">' +
      '<p class="lk">' + label + '</p>' +
      lockRow(prefix) +
      '<p class="code-msg" id="' + prefix + '-msg" hidden></p>' +
      '<p class="lk-sub">' + (guide
        ? '아직 코드가 없다면 아래 풀 리포트 안내를 봐주세요.'
        : '<button type="button" class="link-btn" data-goto="saju">풀 리포트와 해제 코드 안내 보기</button>') + '</p>' +
      '</div>';
  }

  function lockRow(prefix) {
    return '<div class="code-row"><input class="inp code-inp" id="' + prefix + '-code" type="text" placeholder="해제 코드" autocomplete="off" aria-label="해제 코드">' +
      '<button type="button" class="btn gold" id="' + prefix + '-btn">열기</button></div>';
  }

  function bindLock(prefix, after) {
    var inp = $('#' + prefix + '-code'), btn = $('#' + prefix + '-btn'), msg = $('#' + prefix + '-msg');
    if (!inp || !btn) return;
    btn.addEventListener('click', function () { tryUnlock(inp.value, msg, after); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tryUnlock(this.value, msg, after); } });
  }

  function lockedSajuPreview() {
    var md = state.monthData;
    var m1 = md.list[0];
    var sp = splitLead(m1.body);
    var m2 = md.list[1];
    var html = '';
    html += '<div class="section-title"><h2>2027년 열두 달</h2><span>1월 미리보기</span></div>';
    html += '<div class="reading reading-locked month-preview">' +
      '<div class="mpv-top"><span class="mpv-n">1월</span><span class="mpv-p">' + m1.pillar.hanja + '</span>' +
      '<span class="badge ' + (m1.move ? 'move' : 'hold') + '">' + (m1.move ? 'MOVE' : 'HOLD') + '</span>' +
      '<span class="mpv-g">' + m1.godKo + '</span></div>' +
      '<p class="mpv-lead">' + esc(sp.lead) + '</p>' +
      '<div class="blur-body">' +
      '<p>' + esc(sp.rest) + '</p>' +
      '<div class="mlines">' +
      '<div class="ml"><b>재물</b><span>' + esc(m1.money) + '</span></div>' +
      '<div class="ml"><b>연애</b><span>' + esc(m1.love) + '</span></div>' +
      '<div class="ml"><b>일</b><span>' + esc(m1.work) + '</span></div>' +
      '</div>' +
      '<div class="mpv-next"><span class="mpv-n">2월</span><span class="mpv-p">' + m2.pillar.hanja + '</span> ' + esc(splitLead(m2.body).lead) + '</div>' +
      '<div class="mpv-next"><span class="mpv-n">3월</span><span class="mpv-p">' + md.list[2].pillar.hanja + '</span> ' + esc(splitLead(md.list[2].body).lead) + '</div>' +
      '</div>' +
      '<div class="lock-over in-card">' + lockForm('saju-a', '여기서부터 열두 달 전체와 심층 분석이 이어집니다', true) + '</div>' +
      '</div>';
    html += '<div class="card pro-gate" id="saju-gate">' +
      '<p class="eyebrow">2027 풀 리포트</p>' +
      '<h2>열두 달을 다 펼쳐<br>한 해를 통째로 봅니다</h2>' +
      '<p class="price">$3.99<small>약 5,500원, 1회 결제, 이 기기에 영구 보관</small></p>' +
      '<ul class="pro-list">' +
      '<li>1월부터 12월까지, 달마다 기운과 Move/Hold 판단</li>' +
      '<li>달마다 재물, 연애, 일에 뭘 해야 하는지</li>' +
      '<li>새는 구멍과 들어오는 시기, 심층 4대 분석</li>' +
      '<li>부족한 오행으로 보는 개운 처방</li>' +
      '<li>10년 대운 흐름과 지금 서 있는 자리</li>' +
      '<li>연애타로 2번, 3번 카드 전체 해석과 인쇄, PDF 저장</li>' +
      '</ul>' +
      '<a class="btn gold wide" href="https://kkotthreads.gumroad.com/l/saju-tarot-2027" target="_blank" rel="noopener">풀 리포트 코드 받기 ($3.99)</a>' +
      '<p class="hint" style="margin-top:16px;color:rgba(243,236,220,.5)">결제 후 받은 코드를 위 잠금 카드에 넣으면 바로 열려요.</p>' +
      '</div>';
    return html;
  }

  function proSajuHTML() {
    var md = state.monthData, yr = state.year, ch = state.chart;
    var deep = READ.deepAnalysis(ch, md, yr);
    var rem = READ.remedyPlan(ch);
    var dw = READ.daewoon(ch);
    var html = '';

    html += '<div class="section-title"><h2>2027년 열두 달</h2><span>MONTH BY MONTH</span></div>';
    html += '<div class="months">';
    md.list.forEach(function (m) {
      html += '<details class="month"' + (m.best ? ' open' : '') + '><summary class="month-btn">' +
        '<span class="mon-n">' + m.m + '월</span>' +
        '<span><span class="mon-p">' + m.pillar.hanja + '</span><span class="mon-t">' + m.godKo + ', ' + esc(m.headline) + '</span></span>' +
        '<span class="badge ' + (m.move ? 'move' : 'hold') + '">' + (m.move ? 'MOVE' : 'HOLD') + '</span></summary>' +
        '<div class="month-body"><p>' + esc(m.body) + '</p>' +
        '<div class="mlines">' +
        '<div class="ml"><b>재물</b><span>' + esc(m.money) + '</span></div>' +
        '<div class="ml"><b>연애</b><span>' + esc(m.love) + '</span></div>' +
        '<div class="ml"><b>일</b><span>' + esc(m.work) + '</span></div>' +
        '</div></div></details>';
    });
    html += '</div>';

    html += '<div class="section-title"><h2>심층 4대 분석</h2><span>DEEP READING</span></div>';
    html += '<div class="card deep">';
    deep.forEach(function (d) {
      html += '<div class="d-sec"><div class="d-top"><span class="d-title">' + d.title + '</span><span class="d-eye">' + esc(d.eyebrow) + '</span></div>' +
        d.paras.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
        '<div class="fix">' + esc(d.fix) + '</div></div>';
    });
    html += '</div>';

    html += '<div class="section-title"><h2>개운 처방</h2><span>REMEDY</span></div>';
    html += '<div class="card"><p class="sub">부족한 기운을 생활에서 채우는 방법이에요. 거창하게 할 필요 없고, 색과 방향만 바꿔도 체감이 달라집니다.</p><div class="remedy-grid">';
    rem.forEach(function (r) {
      html += '<div class="rem"><div class="r-el">' + r.ko + ' ' + r.name + ' 기운</div><div class="r-line">' + esc(r.line) + '</div>' +
        '<dl><dt>색</dt><dd>' + r.color + '</dd><dt>숫자</dt><dd>' + r.number + '</dd><dt>방위</dt><dd>' + r.dir + '</dd>' +
        '<dt>자리</dt><dd>' + r.place + '</dd><dt>습관</dt><dd>' + r.habit + '</dd><dt>음식</dt><dd>' + r.food + '</dd></dl></div>';
    });
    html += '</div></div>';

    html += '<div class="section-title"><h2>10년 대운</h2><span>LUCK CYCLES</span></div>';
    html += '<div class="card"><p class="sub">' + (dw.forward ? '순행' : '역행') + '으로 ' + dw.startAge + '세부터 10년마다 큰 기운이 바뀝니다. 지금 서 있는 자리를 먼저 보세요.</p><div class="dw">';
    dw.list.forEach(function (d) {
      html += '<div class="dw-item' + (d.current ? ' current' : '') + '">' +
        '<div class="dw-h">' + d.pillar.hanja + '</div>' +
        '<div class="dw-a">' + Math.round(d.ageFrom) + '~' + Math.round(d.ageTo) + '세, ' + d.yearFrom + '</div>' +
        '<div class="dw-g">' + d.godKo + '</div><div class="dw-m">' + esc(d.msg) + '</div></div>';
    });
    html += '</div><p class="dw-note">' + dw.list.filter(function (d) { return d.current; }).map(function (d) { return '지금은 ' + d.pillar.hanja + ' 대운, ' + d.note; }).join(' ') + '</p></div>';

    html += '<div class="actions"><button type="button" class="btn ghost" id="save-saju2">요약 카드 저장</button>' +
      '<button type="button" class="btn ghost" id="print-saju2">인쇄/PDF</button></div>';
    return html;
  }

  function bindPro() {
    var a = $('#save-saju2'), b = $('#print-saju2');
    if (a) a.addEventListener('click', function () { saveSajuPNG(); });
    if (b) b.addEventListener('click', function () { window.print(); });
  }

  /* ---------------------------------------------------------------- canvas */
  function wrapText(ctx, text, maxW) {
    var lines = [], line = '';
    for (var i = 0; i < text.length; i++) {
      var t = line + text[i];
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = text[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  var EL_HEX = { wood: '#5d7f4f', fire: '#b5563c', earth: '#a8804a', metal: '#7d7973', water: '#3f6472' };
  var INKC = '#211d18', MUTED = '#7a6f5f', MUTED2 = '#9c9080', GOLDC = '#a8813f', REDC = '#b5462f';

  function paperBG(x, W, H) {
    x.fillStyle = '#faf5e9'; x.fillRect(0, 0, W, H);
    var g = x.createRadialGradient(W / 2, H * 0.1, 80, W / 2, H * 0.6, W * 1.15);
    g.addColorStop(0, 'rgba(255,252,245,.95)');
    g.addColorStop(1, 'rgba(232,220,195,.45)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (var i = 0; i < 60; i++) {
      x.fillStyle = 'rgba(150,120,70,' + (0.03 + Math.random() * 0.05) + ')';
      x.beginPath(); x.arc(Math.random() * W, Math.random() * H, Math.random() * 1.6 + .3, 0, 7); x.fill();
    }
    x.strokeStyle = 'rgba(168,129,63,.55)'; x.lineWidth = 2.4;
    x.strokeRect(34, 34, W - 68, H - 68);
    x.strokeStyle = 'rgba(45,36,24,.16)'; x.lineWidth = 1;
    x.strokeRect(46, 46, W - 92, H - 92);
  }

  function sealBox(x, cx, cy, size, text) {
    x.fillStyle = REDC;
    x.fillRect(cx - size / 2, cy - size / 2, size, size);
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5;
    x.strokeRect(cx - size / 2 + 3, cy - size / 2 + 3, size - 6, size - 6);
    x.fillStyle = '#fbf3e2';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '500 ' + Math.round(size * 0.42) + 'px ' + FONT_SERIF;
    x.fillText(text, cx, cy + 2);
    x.textBaseline = 'alphabetic';
  }

  var FONT_SERIF = '"Nanum Myeongjo","Noto Serif KR","Noto Serif CJK KR","Batang",serif';
  var FONT_SANS = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif';

  function svgImage(svg) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  function saveSajuPNG() {
    var ch = state.chart, yr = state.year, md = state.monthData;
    if (!ch) return;
    var W = 1080, H = 1300;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var x = cv.getContext('2d');
    paperBG(x, W, H);

    x.textAlign = 'center';
    x.fillStyle = GOLDC; x.font = '600 23px ' + FONT_SANS;
    x.fillText('정 미 년   사 주   타로', W / 2, 112);
    x.fillStyle = MUTED2; x.font = '400 16px ' + FONT_SANS;
    x.fillText('2027 丁未, 신년사주', W / 2, 142);

    sealBox(x, W / 2, 224, 108, '丁未');

    // headline
    x.fillStyle = INKC; x.font = '600 46px ' + FONT_SERIF;
    var hl = wrapText(x, yr.headline, W - 190);
    var hy = 336;
    hl.forEach(function (ln) { x.fillText(ln, W / 2, hy); hy += 58; });

    x.fillStyle = MUTED; x.font = '400 20px ' + FONT_SANS;
    x.fillText(fmtDate(ch.solarDate) + ' 양력, ' + (ch.input.gender === 'male' ? '남성' : '여성') + ', ' + ch.dayMaster.hanja + ' ' + ch.dayMaster.ko + ' 일간', W / 2, hy + 8);

    // pillars
    var cols = [
      { k: '시', p: ch.pillars.hour }, { k: '일', p: ch.pillars.day },
      { k: '월', p: ch.pillars.month }, { k: '년', p: ch.pillars.year }
    ];
    var bx = 92, bw = (W - 184 - 3 * 12) / 4, by = hy + 52, bh = 246;
    cols.forEach(function (c, i) {
      var cx = bx + i * (bw + 12);
      x.fillStyle = '#fffdf6';
      x.fillRect(cx, by, bw, bh);
      x.fillStyle = '#efe5d1';
      x.fillRect(cx, by, bw, 40);
      x.strokeStyle = 'rgba(45,36,24,.18)'; x.lineWidth = 1;
      x.strokeRect(cx, by, bw, bh);
      x.fillStyle = MUTED; x.font = '400 19px ' + FONT_SERIF;
      x.fillText(c.k, cx + bw / 2, by + 27);
      if (!c.p) {
        x.fillStyle = MUTED2; x.font = '400 28px ' + FONT_SERIF;
        x.fillText('모름', cx + bw / 2, by + 120);
        return;
      }
      x.fillStyle = EL_HEX[c.p.stemEl]; x.font = '500 70px ' + FONT_SERIF;
      x.fillText(C.STEM_HANJA[c.p.stem], cx + bw / 2, by + 128);
      x.fillStyle = EL_HEX[c.p.branchEl]; x.font = '500 70px ' + FONT_SERIF;
      x.fillText(C.BRANCH_HANJA[c.p.branch], cx + bw / 2, by + 208);
      x.fillStyle = MUTED; x.font = '400 17px ' + FONT_SANS;
      x.fillText(C.STEM_KO[c.p.stem] + C.BRANCH_KO[c.p.branch], cx + bw / 2, by + 236);
    });

    // scores
    var sy = by + bh + 62;
    var keys = ['wealth', 'career', 'love', 'health'], kname = ['재물', '일과 직장', '연애', '건강'];
    keys.forEach(function (k, i) {
      var cx = bx + i * ((W - 184) / 4) + (W - 184) / 8;
      x.strokeStyle = '#e6dcc6'; x.lineWidth = 4;
      x.beginPath(); x.arc(cx, sy + 44, 40, 0, 7); x.stroke();
      x.strokeStyle = GOLDC; x.lineWidth = 4;
      x.beginPath(); x.arc(cx, sy + 44, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * yr.scores[k] / 100); x.stroke();
      x.fillStyle = INKC; x.font = '600 32px ' + FONT_SERIF;
      x.fillText(yr.scores[k], cx, sy + 56);
      x.fillStyle = INKC; x.font = '400 18px ' + FONT_SERIF;
      x.fillText(kname[i], cx, sy + 112);
    });

    // persona
    var perf = SJC.DAYS[ch.pillars.day.hanja];
    x.strokeStyle = 'rgba(45,36,24,.14)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(92, sy + 148); x.lineTo(W - 92, sy + 148); x.stroke();
    x.fillStyle = GOLDC; x.font = '400 18px ' + FONT_SANS;
    x.fillText(ch.pillars.day.hanja + ' 일주, ' + perf.t, W / 2, sy + 186);
    x.fillStyle = '#3b342b'; x.font = '400 21px ' + FONT_SANS;
    var pl = wrapText(x, perf.b, W - 230).slice(0, 3);
    var py = sy + 226;
    pl.forEach(function (ln) { x.fillText(ln, W / 2, py); py += 34; });

    // best / worst
    var by2 = H - 188, halfW = (W - 184 - 14) / 2;
    x.fillStyle = 'rgba(201,169,108,.16)'; x.fillRect(92, by2 - 48, halfW, 104);
    x.strokeStyle = 'rgba(168,129,63,.5)'; x.strokeRect(92, by2 - 48, halfW, 104);
    x.fillStyle = 'rgba(181,70,47,.07)'; x.fillRect(92 + halfW + 14, by2 - 48, halfW, 104);
    x.strokeStyle = 'rgba(181,70,47,.35)'; x.strokeRect(92 + halfW + 14, by2 - 48, halfW, 104);
    x.fillStyle = MUTED; x.font = '400 17px ' + FONT_SANS;
    x.fillText('가장 빛나는 달', 92 + halfW / 2, by2 - 16);
    x.fillText('가장 조심할 달', 92 + halfW + 14 + halfW / 2, by2 - 16);
    x.fillStyle = INKC; x.font = '600 32px ' + FONT_SERIF;
    x.fillText(md.best.m + '월 ' + md.best.pillar.hanja, 92 + halfW / 2, by2 + 30);
    x.fillStyle = REDC;
    x.fillText(md.worst.m + '월 ' + md.worst.pillar.hanja, 92 + halfW + 14 + halfW / 2, by2 + 30);

    x.fillStyle = MUTED2; x.font = '400 15px ' + FONT_SANS;
    x.fillText('정미년 사주 타로, 2027 丁未', W / 2, H - 66);

    cv.toBlob(function (blob) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = '정미년-신년사주-' + fmtDate(ch.solarDate) + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast('요약 카드를 저장했어요');
    }, 'image/png');
  }

  /* ----------------------------------------------------------------- 타로 */
  function initTarot() {
    var grid = $('#context-grid');
    TAROT.CONTEXTS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ctx'; b.setAttribute('data-ctx', c.id);
      b.innerHTML = '<div class="c-l">' + esc(c.label) + '</div><div class="c-s">' + esc(c.sub) + '</div>';
      b.addEventListener('click', function () { pickContext(c.id); });
      grid.appendChild(b);
    });
    $('#shuffle-btn').addEventListener('click', shuffleDeck);
  }

  function pickContext(id) {
    state.context = id;
    $$('.ctx').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-ctx') === id); });
    resetTarot();
    $('#shuffle-btn').disabled = false;
    $('#stage-title').textContent = '카드를 섞어주세요';
    $('#stage-sub').textContent = '마음이 가는 쪽으로 한 번 섞으면 22장이 펼쳐집니다.';
  }

  function resetTarot() {
    state.deck = []; state.picks = []; state.flipped = [];
    $('#spread').hidden = true; $('#slots').hidden = true;
    $('#spread').innerHTML = ''; $('#slots').innerHTML = '';
    $('#tarot-result').hidden = true; $('#tarot-result').innerHTML = '';
    $('#deck-wrap').hidden = false;
    $('#shuffle-btn').disabled = false;
  }

  function shuffleDeck() {
    if (!state.context) { toast('먼저 무엇이 궁금한지 골라주세요'); return; }
    resetTarot();
    var stack = $('#deck-stack');
    stack.classList.remove('shuffling');
    void stack.offsetWidth;
    stack.classList.add('shuffling');
    $('#shuffle-btn').disabled = true;
    $('#stage-title').textContent = '카드를 섞는 중';
    $('#stage-sub').textContent = '왼손으로 카드를 쥐고 질문을 한 번 마음속으로 되뇌어 보세요.';

    var deck = TAROT.CARDS.map(function (c) { return c.n; });
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    state.deck = deck;

    setTimeout(function () {
      $('#deck-wrap').hidden = true;
      var sp = $('#spread');
      sp.innerHTML = '';
      sp.hidden = false;
      deck.forEach(function (n, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'sp-card';
        b.style.animationDelay = (i * 22) + 'ms';
        b.style.transform = 'rotate(' + ((i * 37 % 7) - 3) + 'deg)';
        b.setAttribute('data-n', n);
        b.setAttribute('aria-label', '카드 ' + (i + 1));
        b.innerHTML = '<span class="face-back">' + ART.backSVG() + '</span>';
        b.addEventListener('click', function () { pickCard(b, n); });
        sp.appendChild(b);
      });
      $('#stage-title').textContent = '세 장을 골라주세요';
      $('#stage-sub').textContent = '마음이 가는 카드부터 순서대로 세 장. 첫 장이 지금, 둘째가 상대, 셋째가 결과예요.';
      renderSlots();
    }, 900);
  }

  function pickCard(el, n) {
    if (state.picks.length >= 3) return;
    el.classList.add('picked');
    var order = state.picks.length + 1;
    var badge = document.createElement('span');
    badge.className = 'pick-n'; badge.textContent = order;
    el.appendChild(badge);
    var rev = Math.random() < 0.42;
    state.picks.push({ n: n, reversed: rev, order: order });
    renderSlots();
    if (state.picks.length === 3) {
      setTimeout(function () { $('#spread').classList.add('done'); }, 420);
      $('#stage-title').textContent = '카드를 한 장씩 뒤집어 주세요';
      $('#stage-sub').textContent = '아래 카드를 누르면 카드가 뒤집힙니다. 첫 장부터 천천히.';
      $('#tarot-result').hidden = false;
      $('#tarot-result').innerHTML = '<div class="card" style="text-align:center;color:var(--muted);font-size:12.5px" id="tarot-hint">세 장이 놓였어요. 카드를 눌러 뒤집으면 해석이 열립니다.</div>' +
        '<div style="text-align:center;margin:6px 0 18px"><button type="button" class="link-btn" id="reset-tarot">카드 다시 뽑기</button></div>';
      $('#reset-tarot').addEventListener('click', function () {
        var c = state.context;
        resetTarot();
        pickContext(c);
        document.querySelector('.tarot-stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      setTimeout(function () {
        var s = $('#slots');
        if (s) s.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    }
  }

  function renderSlots() {
    var slots = $('#slots');
    slots.hidden = state.picks.length === 0;
    slots.innerHTML = '';
    for (var i = 0; i < 3; i++) {
      var pos = TAROT.POS[i];
      var pick = state.picks[i];
      var div = document.createElement('div');
      div.className = 'slot';
      var label = document.createElement('div');
      label.className = 'slot-label';
      label.innerHTML = pos.label + '<b>' + pos.sub + '</b>';
      div.appendChild(label);

      if (!pick) {
        var empty = document.createElement('div');
        empty.className = 'flip empty-slot';
        div.appendChild(empty);
        div.appendChild(document.createElement('div')).className = 'ori';
        slots.appendChild(div);
        continue;
      }
      var card = TAROT.CARDS[pick.n];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'flip ' + (state.flipped[i] ? 'flipped' : 'pending');
      btn.setAttribute('aria-label', pos.label + ' 카드 ' + (state.flipped[i] ? '보기' : '뒤집기'));
      btn.innerHTML = '<div class="flip-inner"><div class="flip-face flip-back">' + ART.backSVG() + '</div>' +
        '<div class="flip-face flip-front">' + ART.cardSVG(pick.n, card.roman, card.ko) + '</div></div>';
      (function (idx, btnEl) {
        btnEl.addEventListener('click', function () { flipCard(idx, btnEl); });
      })(i, btn);
      div.appendChild(btn);
      var ori = document.createElement('div');
      ori.className = 'ori' + (state.flipped[i] && pick.reversed ? ' rev' : '');
      ori.textContent = state.flipped[i] ? (pick.reversed ? '역방향' : '정방향') : '눌러서 뒤집기';
      div.appendChild(ori);
      slots.appendChild(div);
    }
  }

  function flipCard(idx, btn) {
    if (state.flipped[idx]) return;
    var pick = state.picks[idx];
    state.flipped[idx] = true;
    btn.classList.remove('pending');
    btn.classList.add('flipped');
    var ori = btn.parentNode.querySelector('.ori');
    if (ori) {
      ori.className = 'ori' + (pick.reversed ? ' rev' : '');
      ori.textContent = pick.reversed ? '역방향' : '정방향';
    }
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    setTimeout(function () {
      renderTarotReadings();
      var r = $('#reading-' + idx);
      if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 700);
  }

  function tarotText(card, reversed, posIdx) {
    var ctx = TAROT.CONTEXTS.filter(function (c) { return c.id === state.context; })[0];
    var lens = ctx ? ctx.lens[posIdx] : '';
    var body = reversed ? card.rvText : card.upText;
    return { lens: lens, body: body };
  }

  function readingHTML(idx, full) {
    var pick = state.picks[idx];
    if (!pick) return '';
    var card = TAROT.CARDS[pick.n];
    var pos = TAROT.POS[idx];
    var t = tarotText(card, pick.reversed, idx);
    var kws = pick.reversed ? card.rv : card.up;
    var html = '<div class="reading' + (full ? '' : ' reading-locked') + '" id="reading-' + idx + '">' +
      '<div class="r-head"><span class="r-pos">' + pos.label + ', ' + pos.sub + '</span>' +
      '<span class="r-name">' + card.ko + '</span>' +
      '<span class="r-ori' + (pick.reversed ? ' rev' : '') + '">' + (pick.reversed ? '역방향' : '정방향') + '</span></div>' +
      '<div class="r-kw">' + kws.map(function (k) { return '<span class="chip">' + esc(k) + '</span>'; }).join('') + '</div>';
    if (!full) {
      var sp = splitLead(t.body);
      html += '<p class="lead-line"><span class="lens">' + esc(t.lens) + '</span> ' + esc(sp.lead) + '</p>' +
        '<div class="blur-body"><p>' + esc(sp.rest) + '</p>' +
        '<div class="r-adv">' + esc(card.adv) + '</div>' +
        '<p class="r-time">시기 <b>' + esc(card.time) + '</b></p>' +
        (idx === 2 ? '<p class="r-q">스스로에게, ' + esc(card.q) + '</p>' : '') +
        '</div>' +
        '<div class="lock-over in-card">' + lockForm('tarot-' + idx, (idx === 1 ? '상대의 속마음 전체가' : '결과와 시기, 행동 조언이') + ' 여기서부터 이어집니다', false) + '</div>' +
        '</div>';
      return html;
    }
    html += '<p><span style="color:var(--gold)">' + esc(t.lens) + '</span> ' + esc(t.body) + '</p>';
    if (idx >= 1) {
      html += '<div class="r-adv">' + esc(card.adv) + '</div>';
      html += '<p class="r-time">시기 <b>' + esc(card.time) + '</b></p>';
    }
    if (idx === 2) html += '<p class="r-q">스스로에게, ' + esc(card.q) + '</p>';
    html += '</div>';
    return html;
  }

  function renderTarotReadings() {
    var root = $('#tarot-result');
    root.hidden = false;
    var html = '';
    if (state.flipped[0]) html += readingHTML(0, true);
    if (state.flipped[1]) html += readingHTML(1, unlocked());
    if (state.flipped[2]) html += readingHTML(2, unlocked());
    if (state.flipped[0] && state.flipped[1] && state.flipped[2] && unlocked()) {
      html += '<div class="actions"><button type="button" class="btn ghost" id="save-tarot">타로 카드 저장</button>' +
        '<button type="button" class="btn ghost" id="print-tarot">인쇄/PDF</button></div>';
    }
    root.innerHTML = html;

    if (!unlocked()) {
      bindLock('tarot-1', renderTarotReadings);
      bindLock('tarot-2', renderTarotReadings);
    }
    var st = $('#save-tarot');
    if (st) st.addEventListener('click', function () { saveTarotPNG(); });
    var pt = $('#print-tarot');
    if (pt) pt.addEventListener('click', function () { window.print(); });
  }

  function saveTarotPNG() {
    if (!unlocked() || !(state.flipped[0] && state.flipped[1] && state.flipped[2])) {
      toast('풀 리포트를 열고 세 장을 모두 뒤집어야 저장할 수 있어요');
      return;
    }
    toast('카드를 만드는 중이에요');
    var picks = state.picks.slice(0, 3);
    var svgs = picks.map(function (pk) {
      var c = TAROT.CARDS[pk.n];
      return ART.cardSVG(pk.n, c.roman, c.ko);
    });
    Promise.all(svgs.map(svgImage)).then(function (imgs) { draw(imgs); });

    function draw(imgs) {
      var W = 1080, H = 1180;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var x = cv.getContext('2d');
      paperBG(x, W, H);

      x.textAlign = 'center';
      x.fillStyle = GOLDC; x.font = '600 22px ' + FONT_SANS;
      x.fillText('정 미 년   사 주   타로', W / 2, 104);
      var ctxObj = TAROT.CONTEXTS.filter(function (c) { return c.id === state.context; })[0];
      x.fillStyle = INKC; x.font = '600 40px ' + FONT_SERIF;
      x.fillText(ctxObj ? ctxObj.label : '연애타로', W / 2, 168);
      x.fillStyle = MUTED; x.font = '400 17px ' + FONT_SANS;
      var d = new Date();
      x.fillText(d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + ', 메이저 아르카나 세 장', W / 2, 202);

      var y = 244;
      for (var i = 0; i < 3; i++) {
        var pick = picks[i], card = TAROT.CARDS[pick.n], pos = TAROT.POS[i];
        var bx = 76, bw = W - 152, bh = 252;
        x.fillStyle = '#fffdf6';
        x.fillRect(bx, y, bw, bh);
        x.strokeStyle = 'rgba(45,36,24,.18)'; x.lineWidth = 1;
        x.strokeRect(bx, y, bw, bh);
        x.fillStyle = GOLDC; x.fillRect(bx, y, 3, bh);

        // 카드 그림
        var tw = 96, th = tw * 300 / 180;
        var tx = bx + 26, ty = y + (bh - th) / 2;
        x.fillStyle = '#faf5e9'; x.fillRect(tx, ty, tw, th);
        if (imgs[i]) x.drawImage(imgs[i], tx, ty, tw, th);

        var cx = tx + tw + 28;
        x.textAlign = 'left';
        x.fillStyle = MUTED2; x.font = '400 15px ' + FONT_SANS;
        x.fillText(pos.label + ', ' + pos.sub, cx, y + 40);
        x.fillStyle = INKC; x.font = '600 32px ' + FONT_SERIF;
        x.fillText(card.ko, cx, y + 82);
        var nw = x.measureText(card.ko).width;
        x.fillStyle = pick.reversed ? REDC : GOLDC; x.font = '400 15px ' + FONT_SANS;
        x.fillText(pick.reversed ? '역방향' : '정방향', cx + nw + 14, y + 82);
        x.fillStyle = MUTED; x.font = '400 15px ' + FONT_SANS;
        x.fillText((pick.reversed ? card.rv : card.up).join('  /  '), cx, y + 110);

        x.fillStyle = '#3b342b'; x.font = '400 19.5px ' + FONT_SANS;
        var body = (pick.reversed ? card.rvText : card.upText);
        var lines = wrapText(x, body, bw - tw - 84).slice(0, 4);
        var ly = y + 146;
        lines.forEach(function (ln) { x.fillText(ln, cx, ly); ly += 30; });
        y += bh + 16;
      }

      x.textAlign = 'center';
      x.fillStyle = MUTED2; x.font = '400 15px ' + FONT_SANS;
      x.fillText('정미년 사주 타로, 2027 丁未', W / 2, H - 58);
      sealBox(x, W - 92, H - 88, 42, '未');

      cv.toBlob(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = '정미년-연애타로.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('타로 카드를 저장했어요');
      }, 'image/png');
    }
  }

  /* ---------------------------------------------------------------- 오늘 */
  function daySeed(d) { return d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate(); }

  function todayInfo() {
    var now = new Date();
    var date = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    var info = READ.today(date, state.chart || null);
    var seed = daySeed(now);
    var card = TAROT.CARDS[seed % 22];
    var rev = (seed % 7) < 3;
    info.card = card; info.cardRev = rev;
    info.now = now;
    var d2027 = new Date(2027, 0, 1);
    info.daysTo2027 = Math.max(0, Math.ceil((d2027 - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000));
    return info;
  }

  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var EL_TIP = {
    wood: '새로 시작하기 좋은 날이에요. 미뤄둔 연락 하나를 보내보세요.',
    fire: '말과 표정이 힘이 되는 날이에요. 좋은 건 크게 표현하세요.',
    earth: '정리하고 확인하기 좋은 날이에요. 돈 나가는 곳을 한 번 보세요.',
    metal: '끊고 버리기 좋은 날이에요. 안 쓰는 것 하나를 정리하세요.',
    water: '혼자 생각하기 좋은 날이에요. 결정은 하루 묵혀도 됩니다.'
  };

  function todayLine(info) {
    if (info.god) {
      var g = SJC.GODS[info.god];
      var relLine = info.rel && SJC.RELS[info.rel] ? ' ' + SJC.RELS[info.rel].text : '';
      return '오늘은 ' + g.ko + '의 기운이 도는 날이에요. ' + g.tip + relLine;
    }
    return EL_TIP[info.el];
  }

  function renderToday(force) {
    var info = todayInfo();
    var root = $('#today-content');
    var line = todayLine(info);
    var d = info.date;
    var html = '<div class="hero small"><p class="eyebrow">오늘의 일진</p><h1>' + d.m + '월 ' + d.d + '일<br>' + info.elText + '</h1></div>';

    html += '<div class="card today-card">' +
      '<div class="today-date">' + d.y + '년 ' + d.m + '월 ' + d.d + '일 ' + WEEK[info.now.getDay()] + '요일</div>' +
      '<div class="today-pillar">' + info.hanja + '</div>' +
      '<div class="today-el">일진 ' + info.ko + ', ' + SJC.EL[info.el].hanja + ' ' + SJC.EL[info.el].ko + '의 날' + (info.god ? ', ' + info.godKo + ' 자리' : '') + '</div>' +
      '<div class="today-ring">' +
      '<svg width="96" height="96"><circle cx="48" cy="48" r="41" fill="none" stroke="#e6dcc6" stroke-width="5"/>' +
      '<circle cx="48" cy="48" r="41" fill="none" stroke="#a8813f" stroke-width="5" stroke-linecap="round" stroke-dasharray="257.6" stroke-dashoffset="' + (257.6 * (1 - info.score / 100)).toFixed(1) + '"/></svg>' +
      '<span class="num">' + info.score + '</span></div>' +
      '<p class="today-line">' + esc(line) + '</p>' +
      '<div class="lucky"><div><span>행운의 색</span><b>' + info.lucky.color + '</b></div>' +
      '<div><span>행운의 숫자</span><b>' + info.lucky.number + '</b></div>' +
      '<div><span>좋은 방향</span><b>' + info.lucky.dir + '</b></div></div>' +
      '<div class="count"><span>정미년까지</span><b>' + info.daysTo2027 + '일</b><span>' + (info.daysTo2027 === 0 ? '오늘입니다' : '남았습니다') + '</span></div>' +
      '</div>';

    html += '<div class="card"><h2 style="font-size:16px;margin-bottom:12px">오늘의 한 장</h2><div class="daycard">' +
      '<div class="dc-art">' + ART.cardSVG(info.card.n, info.card.roman, info.card.ko) + '</div>' +
      '<div><h3>' + info.card.ko + '</h3><div class="dc-ori">' + (info.cardRev ? '역방향' : '정방향') + '</div>' +
      '<p>' + esc((info.cardRev ? info.card.rvText : info.card.upText).split('. ')[0]) + '.</p>' +
      '<div class="chips">' + (info.cardRev ? info.card.rv : info.card.up).map(function (k) { return '<span class="chip">' + esc(k) + '</span>'; }).join('') + '</div></div>' +
      '</div><div class="actions" style="margin:16px 0 0"><button type="button" class="btn ghost" id="go-tarot">타로로 더 보기</button></div></div>';

    if (!state.chart) {
      html += '<div class="card" style="text-align:center"><p class="sub">생일을 넣으면 오늘의 일진을 내 사주에 맞춰 읽어드려요.</p>' +
        '<div class="actions" style="margin:14px 0 0"><button type="button" class="btn primary" id="go-saju">내 사주 넣기</button></div></div>';
    }

    root.innerHTML = html;
    $('#go-tarot').addEventListener('click', function () { showTab('tarot'); });
    var gs = $('#go-saju'); if (gs) gs.addEventListener('click', function () { showTab('saju'); });

    // strip
    $('#ts-date').textContent = d.m + '월 ' + d.d + '일 ' + WEEK[info.now.getDay()] + '요일';
    $('#ts-pillar').textContent = info.hanja;
    $('#ts-line').textContent = '한 장, ' + info.card.ko + ' (' + (info.cardRev ? '역' : '정') + ') ' + (info.cardRev ? info.card.rv[0] : info.card.up[0]);
  }

  /* 인쇄할 때는 접힌 달을 모두 펼친다 (PDF에 12달 전체가 들어가도록) */
  window.addEventListener('beforeprint', function () {
    $$('details').forEach(function (d) { d.setAttribute('data-was-open', d.open ? '1' : '0'); d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    $$('details').forEach(function (d) { d.open = d.getAttribute('data-was-open') === '1'; });
  });

  /* ------------------------------------------------------------------ boot */
  document.addEventListener('click', function (e) {
    var g = e.target.closest ? e.target.closest('[data-goto]') : null;
    if (!g) return;
    showTab(g.getAttribute('data-goto'));
    setTimeout(function () {
      var t = document.querySelector('.pro-gate') || document.querySelector('#birth-form');
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 320);
  });

  function boot() {
    initForm();
    initTarot();
    $$('.tab').forEach(function (b) { b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); }); });
    $('#today-strip').addEventListener('click', function () { showTab('today'); });
    renderToday();

    // hash 지원 (#tarot, #today)
    var h = (location.hash || '').replace('#', '');
    if (h === 'tarot' || h === 'today') showTab(h);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__APP = { state: state, saveSajuPNG: saveSajuPNG, saveTarotPNG: saveTarotPNG, renderSaju: renderSaju };
})();
