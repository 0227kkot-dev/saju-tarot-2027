/* 정미년 사주 타로 — 2027 세운 판독
   engine.js의 만세력 결과를 받아 총운, 12달, 4대 분석, 개운, 대운을 만든다.
   모든 문장은 SJC(문장 모듈)에서 가져오고, 여기서는 계산과 조립만 한다. */
(function (global) {
  'use strict';

  var KS = global.KS, SJC = global.SJC;
  var C = KS.constants;
  var YEAR = 2027;

  /* ------------------------------------------------------------- 작은 도구 */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pick(arr, n) { return arr[((n % arr.length) + arr.length) % arr.length]; }

  function hiddenGods(chart, branch) {
    return C.HIDDEN[branch].map(function (s) { return chart.tenGod(s); });
  }

  function groupOf(god) {
    return SJC.GODS[god] ? SJC.GODS[god].group : 'peer';
  }

  var REL_DELTA = { yukhap: 12, samhap: 9, same: 3, none: 2, pa: -3, hae: -4, wonjin: -5, hyeong: -7, chung: -9 };
  var PA_PAIRS = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
  function isPa(a, b) {
    return PA_PAIRS.some(function (p) { return (p[0] === a && p[1] === b) || (p[1] === a && p[0] === b); });
  }
  var GROUP_BASE = { peer: 2, output: 6, wealth: 6, officer: 0, resource: 6 };

  /* ------------------------------------------------------------ 월별 12달 */
  function monthPillars(chart) {
    var out = [];
    for (var m = 1; m <= 12; m++) {
      var sub = KS.computeChart({ calendar: 'solar', y: YEAR, m: m, d: 15, timeKnown: true, hh: 12, mm: 0, gender: 'male' });
      var mp = sub.pillars.month;
      var god = chart.tenGod(mp.stem);
      var group = groupOf(god);
      var rel = KS.branchRelation(mp.branch, chart.pillars.day.branch);
      if (rel === 'none' && isPa(mp.branch, chart.pillars.day.branch)) rel = 'pa';
      var elBonus = (chart.missing.indexOf(C.BRANCH_EL[mp.branch]) >= 0 ? 4 : 0) +
                    (chart.weakest === C.BRANCH_EL[mp.branch] ? 2 : 0);
      var score = clamp(58 + GROUP_BASE[group] + REL_DELTA[rel] + elBonus, 32, 96);
      out.push({
        m: m, name: SJC.MONTH_NAME[m - 1],
        pillar: mp, god: god, group: group, rel: rel,
        relKo: SJC.RELS[rel].ko,
        score: score,
        move: score >= 64
      });
    }
    return out;
  }

  /* ------------------------------------------------------------- 연간 관계 */
  function yearRelations(chart) {
    var yb = 7; // 未
    var list = [];
    var slots = [['년지', chart.pillars.year.branch], ['월지', chart.pillars.month.branch],
                 ['일지', chart.pillars.day.branch]];
    if (chart.pillars.hour) slots.push(['시지', chart.pillars.hour.branch]);
    slots.forEach(function (s) {
      var r = KS.branchRelation(yb, s[1]);
      if (r === 'none' && isPa(yb, s[1])) r = 'pa';
      if (r !== 'none') list.push({ slot: s[0], branch: s[1], rel: r, text: SJC.RELS[r].text });
    });
    // 천간합: 丁(3)과 壬(8)
    var hap = chart.pillars.day.stem === 8;
    return { list: list, stemHap: hap, dayRel: KS.branchRelation(yb, chart.pillars.day.branch) };
  }

  /* ---------------------------------------------------------------- 총운 */
  var WEIGHTS = {
    wealth: { wealth: 13, output: 8, peer: 2, officer: 5, resource: 3 },
    career: { officer: 13, resource: 9, output: 7, wealth: 6, peer: 3 },
    love:   { officer: 12, wealth: 11, output: 6, resource: 5, peer: 2 },
    health: { resource: 9, peer: 8, output: 4, wealth: 2, officer: -5 }
  };

  var SCORE_NOTE = {
    wealth: {
      hi: ['들어오는 돈이 손에 잡히는 해예요. 벌어서 남기는 힘이 평소보다 좋습니다.',
           '돈의 흐름이 앞으로 당겨져요. 미뤄둔 정산과 청구를 이 해에 끝내면 좋습니다.',
           '재물운이 바닥을 딛고 올라서는 해예요. 크게 걸지 않아도 남는 구조가 만들어집니다.'],
      mid: ['돈이 들어오는 만큼 나가는 해예요. 남기는 힘은 씀씀이에서 갈립니다.',
            '큰 횡재보다 꾸준한 수입이 붙는 해예요. 지출만 잡으면 나쁘지 않습니다.',
            '재물은 무난하게 흐릅니다. 새는 구멍 하나만 막아도 체감이 달라져요.'],
      lo: ['돈이 묶이는 해예요. 크게 걸기보다 지키는 쪽이 이깁니다.',
           '들어오는 돈보다 나갈 자리가 먼저 보이는 해예요. 보증과 동업은 미루세요.',
           '재물은 서두르지 마세요. 이 해에 지킨 돈이 내년의 종잣돈이 됩니다.']
    },
    career: {
      hi: ['일이 자리를 잡는 해예요. 맡은 일이 이름이 되고, 이름이 다음 자리를 부릅니다.',
           '판이 넓어지는 해예요. 이직과 승진 중 하나는 반드시 걸립니다.',
           '하는 일에서 인정받는 해예요. 티 안 나게 쌓은 게 드러납니다.'],
      mid: ['일은 무난하게 굴러갑니다. 새로 벌이기보다 하나를 깊게 파면 좋습니다.',
            '자리는 그대로지만 실속은 챙길 수 있는 해예요. 내 일을 정리하기 좋습니다.',
            '변화보다 유지가 어울리는 해예요. 대신 실력은 확실히 늘어납니다.'],
      lo: ['일이 답답하게 느껴지는 해예요. 성과보다 체력이 먼저입니다.',
           '위에서 압박이 오는 해예요. 버티는 것 자체가 성과가 됩니다.',
           '큰 결정은 내년으로 미루세요. 지금은 준비가 이기는 해입니다.']
    },
    love: {
      hi: ['사람 사이가 따뜻하게 풀리는 해예요. 소개와 인연이 실제로 이어집니다.',
           '마음이 통하는 사람이 생기는 해예요. 오래 볼 인연일 가능성이 큽니다.',
           '관계가 한 단계 올라가는 해예요. 말보다 행동이 마음을 증명합니다.'],
      mid: ['인연은 무난하게 흐릅니다. 다가오는 사람을 한 번쯤 더 봐주세요.',
            '새로 시작하기보다 지금 있는 사이를 다지는 게 나은 해예요.',
            '마음은 있지만 타이밍이 엇갈리는 해예요. 조급해하지 마세요.'],
      lo: ['관계에서 서운함이 쌓이기 쉬운 해예요. 말을 아끼면 더 멀어집니다.',
           '인연보다 나를 먼저 돌보는 게 나은 해예요. 그게 다음 인연을 부릅니다.',
           '오해가 생기기 쉬운 해예요. 확인하지 않은 말은 믿지 마세요.']
    },
    health: {
      hi: ['몸과 마음이 함께 올라오는 해예요. 지금 만든 습관이 3년을 갑니다.',
           '기운이 도는 해예요. 미뤄둔 검진을 받기 좋은 시기입니다.',
           '회복이 빠른 해예요. 무리한 일정도 잘 견딥니다.'],
      mid: ['큰 탈은 없지만 피로가 쌓이는 해예요. 잠을 먼저 챙기세요.',
            '몸은 무난합니다. 대신 마음이 지치는 날이 있어요.',
            '체력은 평소 같습니다. 환절기만 조심하면 됩니다.'],
      lo: ['몸이 신호를 보내는 해예요. 참지 말고 검진을 받으세요.',
           '기운이 빠지는 해예요. 일정을 줄이는 게 곧 건강법입니다.',
           '잠과 소화가 먼저 무너지는 해예요. 밤 일은 줄이세요.']
    }
  };

  function band(s) { return s >= 78 ? 'hi' : (s >= 63 ? 'mid' : 'lo'); }

  function yearSummary(chart) {
    var yp = KS.yearPillarOf(YEAR);
    var god = chart.tenGod(yp.stem);
    var branchGod = chart.tenGod(5); // 未의 정기 己
    var rels = yearRelations(chart);
    var dm = chart.dayMaster.element;
    var relStem = KS.elementRelation(dm, 'fire');
    var relBranch = KS.elementRelation(dm, 'earth');

    var relEffect = 0;
    rels.list.forEach(function (r) { relEffect += { yukhap: 5, samhap: 3, same: 1, pa: -3, hae: -4, wonjin: -4, hyeong: -6, chung: -8 }[r.rel] || 0; });
    relEffect = clamp(relEffect, -12, 12);

    var scores = {};
    ['wealth', 'career', 'love', 'health'].forEach(function (k) {
      var w = WEIGHTS[k];
      var v = 60 + w[relStem] + w[relBranch] + (k === 'health' ? relEffect * 0.6 : relEffect);
      if (k === 'love') {
        if (chart.input.gender === 'female' && relBranch === 'officer') v += 3;
        if (chart.input.gender === 'male' && relBranch === 'wealth') v += 3;
        if (rels.stemHap) v += 4;
      }
      if (k === 'health' && chart.missing.length) v += 3;
      scores[k] = Math.round(clamp(v, 46, 94));
    });

    var scoreNotes = {};
    Object.keys(scores).forEach(function (k, i) {
      scoreNotes[k] = pick(SCORE_NOTE[k][band(scores[k])], chart.pillars.day.branch + i + YEAR);
    });

    var godKo = SJC.GODS[god].ko, branchGodKo = SJC.GODS[branchGod].ko;
    var relSentence;
    if (rels.dayRel === 'none') relSentence = '일지와는 크게 부딪히지 않아 내 페이스대로 가는 해입니다.';
    else relSentence = '일지 ' + C.BRANCH_HANJA[chart.pillars.day.branch] + '와 ' + SJC.RELS[rels.dayRel].ko + '이 걸려 있어, 사람과 몸의 반응이 평소보다 또렷하게 나타납니다.';

    var paras = [];
    paras.push('당신의 일간은 ' + chart.dayMaster.hanja + ' ' + chart.dayMaster.ko + ', ' + SJC.STEMS[chart.dayMaster.hanja].alias + '입니다. 그 위로 2027년 ' +
      yp.hanja + '(' + yp.ko + ')이 올라오는데, 천간은 ' + godKo + ', 지지는 ' + branchGodKo + '의 기운을 품은 해예요. ' + relSentence);
    paras.push(SJC.GODS[god].year);
    if (rels.stemHap) paras.push('특히 丁火와 당신의 일간이 천간합을 이뤄요. 이 해에 끌리는 사람과 일은 이유를 설명하기 어려울 만큼 세게 당깁니다. 그 끌림을 함부로 밀어내지도, 다 맡기지도 마세요.');
    if (rels.list.length) {
      var big = rels.list.filter(function (r) { return r.rel === 'chung' || r.rel === 'hyeong' || r.rel === 'hae' || r.rel === 'wonjin'; });
      if (big.length) paras.push(big[0].slot + '에 걸린 ' + SJC.RELS[big[0].rel].ko + '이 이 해의 변수예요. ' + SJC.RELS[big[0].rel].text);
      var good = rels.list.filter(function (r) { return r.rel === 'yukhap' || r.rel === 'samhap'; });
      if (good.length && !big.length) {
        paras.push(good.map(function (r) { return r.slot; }).join('과 ') + '에 ' + SJC.RELS[good[0].rel].ko +
          '이 걸려 있어요. 사람과 일이 막히지 않고 이어지는 해라, 미뤄둔 연락과 제안을 이때 꺼내면 잘 붙습니다.');
      }
    }

    var headline = {
      bigyeon: '내 자리를 지키면 이기는 해', geopjae: '사람과 돈을 가려내는 해',
      siksin: '좋아하는 일이 밥이 되는 해', sanggwan: '재주가 밖으로 나오는 해',
      pyeonjae: '바깥에서 기회가 들어오는 해', jeongjae: '벌어서 남기는 해',
      pyeongwan: '판이 바뀌는 해', jeonggwan: '이름이 올라가는 해',
      pyeonin: '혼자 깊어지는 해', jeongin: '도움과 문서가 붙는 해'
    }[god];

    return {
      pillar: yp, god: god, branchGod: branchGod, godKo: godKo, branchGodKo: branchGodKo,
      rels: rels, headline: headline, paras: paras, scores: scores, scoreNotes: scoreNotes,
      relEffect: relEffect
    };
  }

  /* ------------------------------------------------------------- 12달 문장 */
  var GOD_MONTH = {
    bigyeon: '비견이 겹치는 달이라 내 힘이 세지고 내 몫이 걸립니다',
    geopjae: '겁재가 들어오는 달이라 돈이 오가는데 남는 게 적습니다',
    siksin: '식신이 자리한 달이라 먹고 즐기는 쪽으로 복이 붙습니다',
    sanggwan: '상관이 올라오는 달이라 말과 재주가 밖으로 나옵니다',
    pyeonjae: '편재가 들어오는 달이라 바깥에서 돈과 인연이 옵니다',
    jeongjae: '정재가 들어오는 달이라 벌어서 쌓는 일이 잘 됩니다',
    pyeongwan: '편관이 들어오는 달이라 판이 바뀌고 압박이 옵니다',
    jeonggwan: '정관이 들어오는 달이라 이름과 자리가 걸립니다',
    pyeonin: '편인이 들어오는 달이라 혼자 파고드는 힘이 강해집니다',
    jeongin: '정인이 들어오는 달이라 도움과 문서가 붙습니다'
  };

  var MOON_CLAUSE = {
    yukhap: ['사람 사이가 부드럽게 풀리니 미뤄둔 연락을 이 달에 하세요',
             '끌어당기는 힘이 걸려 있어 인연이 자연스럽게 이어집니다. 먼저 손 내밀어도 좋아요'],
    samhap: ['같은 편이 모여 힘이 실리니 혼자 하지 말고 손을 잡으세요',
             '여럿이 힘을 합치면 혼자일 때보다 멀리 갑니다. 사람을 부르세요'],
    same: ['같은 기운이 겹쳐 내 색이 진해지니 고집이 나올 자리를 조심하세요',
           '내 방식이 세게 나오는 달이에요. 한 번만 상대 말을 끝까지 들어보세요'],
    none: ['크게 부딪히지 않으니 내 페이스대로 밀고 나가면 됩니다',
           '무난하게 흐르는 달이에요. 새로 벌이기보다 하던 일을 정리하기 좋습니다',
           '파도가 잔잔한 달이라 결정을 서두를 이유가 없어요. 하루 묵혀도 됩니다',
           '막히는 자리가 없으니 미뤄둔 일을 하나씩 꺼내기 좋습니다'],
    hae: ['오해가 생기기 쉬우니 말을 아끼고 확인하는 쪽이 이깁니다',
          '괜한 말이 크게 번지는 달이에요. 단톡방에서 한 번 더 생각하고 보내세요'],
    wonjin: ['사소한 일이 서운하게 쌓이니 그날그날 말해두세요',
             '가까운 사람일수록 서운함이 쌓이기 쉬워요. 짧게라도 짚고 넘어가세요'],
    hyeong: ['서운함이 말로 튀어나오기 쉬우니 감정이 올라올 때 결정하지 마세요',
             '관계에 긴장이 걸리는 달이에요. 잘못은 잘못이라 말하되 사람은 미워하지 마세요'],
    chung: ['부딪히는 자리라 밀어붙이면 관계가 상하니 한 걸음 물러서세요',
            '급하게 바꾸면 일이 꼬입니다. 이 달은 속도보다 방향을 보세요'],
    pa: ['약속이 흔들리기 쉬운 달이라 중요한 일정은 하루 전에 확인하세요',
         '작은 균열이 생기는 달이에요. 말보다 확인이 이깁니다']
  };

  var MOVE_WORD = ['밀어붙일 달', '숨 고를 달'];

  function months(chart) {
    var list = monthPillars(chart);
    var best = list.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var worst = list.slice().sort(function (a, b) { return a.score - b.score; })[0];
    list.forEach(function (mo) {
      var g = SJC.GODS[mo.god];
      var vi = (mo.m + mo.pillar.branch + (mo.move ? 0 : 1)) % 2;
      mo.godKo = g.ko;
      mo.headline = mo.move ? '밀어붙여도 되는 달' : '숨을 고르는 달';
      var clause = MOON_CLAUSE[mo.rel];
      var pickClause = clause[(mo.m + mo.pillar.branch) % clause.length];
      mo.body = SJC.MONTH_LINE[mo.m - 1] + '. ' + GOD_MONTH[mo.god] + '. ' + pickClause;
      mo.money = g.money[vi];
      mo.love = g.love[vi];
      mo.work = g.work[vi];
      mo.best = mo === best;
      mo.worst = mo === worst;
      mo.tag = mo.rel === 'none' ? '' : SJC.RELS[mo.rel].short;
    });
    return { list: list, best: best, worst: worst };
  }

  /* ------------------------------------------------------------ 심층 분석 */
  var CAREER_TEXT = {
    business: '돈이 오가는 자리에서 감각이 살아나는 사람이에요. 물건이든 사람이든 중간에서 이어주는 일에 재주가 있습니다. 조직에 몸을 묶어두면 답답해지고, 성과를 숫자로 확인할 수 있는 자리에서 오래 갑니다.',
    creative: '머리에서 나온 걸 밖으로 꺼내는 일에 강해요. 글, 그림, 기획, 콘텐츠처럼 내 이름이 붙는 일에서 성과가 납니다. 대신 평가가 늦게 오는 자리에서는 쉽게 지칩니다.',
    organization: '조직 안에서 인정받는 길이 잘 맞아요. 규칙을 지키고 자리를 지키는 힘이 있어서, 한 번 자리를 잡으면 오래 갑니다. 대신 위가 바뀌는 자리에서는 힘이 빠집니다.',
    specialist: '하나를 깊게 파는 쪽이 맞아요. 자격과 경력이 쌓일수록 값이 오르는 일, 남이 쉽게 대신할 수 없는 일에서 강합니다. 사람을 상대하는 일만 하면 금방 지칩니다.',
    independent: '내 방식대로 하는 일에서 힘이 나요. 혼자 시작해도 굴러가는 힘이 있고, 남 밑에서 지시받는 걸 유난히 답답해합니다. 다만 혼자 다 하려는 습관이 발목을 잡습니다.'
  };
  var MONEY_STYLE = {
    deal: '거래와 중간에서 돈을 만드는 쪽',
    royalty: '만든 것과 이름으로 돈을 만드는 쪽',
    salary: '자리와 성실함으로 돈을 만드는 쪽',
    expertise: '전문성과 자격으로 돈을 만드는 쪽',
    own: '내 손으로 직접 벌어야 남는 쪽'
  };

  function deepAnalysis(chart, monthData, year) {
    var w = KS.careerStyle(chart);
    var order = w.order;
    var leakKey = order[0];
    var LEAK = {
      peer: {
        title: '사람에게 새는 돈',
        text: '당신 사주에서 돈이 새는 자리는 사람이에요. 지인이 부탁하면 끊지 못하고, 같이 하자는 말에 내가 먼저 돈을 댑니다. 그리고 그 돈은 대개 돌아오지 않아요. 나쁜 사람이라서가 아니라, 당신이 빌려준 걸 잊고 상대는 빌린 걸 잊지 않기 때문입니다.',
        fix: '올해는 돈이 오가는 이야기가 나오면 그 자리에서 정하지 말고 하루 미루세요. 그리고 빌려줄 돈은 잃어도 되는 금액까지만 정해두세요.'
      },
      output: {
        title: '기분에 새는 돈',
        text: '돈이 새는 자리는 기분이에요. 궁할 때보다 기분이 좋을 때, 뭔가 새로 시작할 때 더 씁니다. 취미, 장비, 배움, 선물처럼 기분을 올려주는 지출이 통장을 비웁니다. 나쁜 씀씀이는 아니지만 한도를 정하지 않으면 남는 게 없어요.',
        fix: '큰 지출은 결제 전날 밤에 한 번 더 보고, 취미와 배움에는 달마다 쓸 금액을 미리 떼어두세요.'
      },
      officer: {
        title: '의무로 나가는 돈',
        text: '돈이 새는 자리는 피할 수 없는 의무예요. 세금, 보험, 병원, 가족 일처럼 미룰 수 없는 지출이 생깁니다. 이건 운이 나빠서가 아니라 당신이 책임을 회피하지 않는 사람이라서 생기는 지출이에요.',
        fix: '올해는 고정 지출을 한 번 전부 적어보세요. 의무로 나가는 돈이 눈에 보이면 남길 돈이 어디서 나오는지도 보입니다.'
      },
      resource: {
        title: '준비에 새는 돈',
        text: '돈이 새는 자리는 준비예요. 배우고 갖추는 데 돈이 먼저 나가고 수입은 나중에 옵니다. 자격증, 강의, 장비, 책이 대표적이에요. 문제는 준비만 하다 시작을 안 하는 패턴이 반복되면 돈만 나가고 남는 게 없다는 거예요.',
        fix: '배움에 돈을 쓸 때는 "이걸로 무엇을 언제 시작할지"를 먼저 적으세요. 시작일이 없으면 결제도 미루는 게 낫습니다.'
      },
      wealth: {
        title: '속도에 새는 돈',
        text: '돈이 새는 자리는 오가는 속도예요. 벌 줄 아는 만큼 빨리 쓰고, 들어오면 바로 다음에 걸어버립니다. 그래서 통장은 바쁜데 남은 건 없어요. 이 사주는 돈을 못 버는 게 아니라 붙잡는 장치가 없는 거예요.',
        fix: '들어오는 돈의 일정 비율을 자동으로 다른 통장에 옮기세요. 손이 닿지 않게 만드는 게 유일한 방법입니다.'
      }
    };
    var leak = LEAK[leakKey] || LEAK.peer;

    var inflow = monthData.list.filter(function (m) { return m.group === 'wealth' || m.group === 'output'; })
      .sort(function (a, b) { return b.score - a.score; }).slice(0, 3).map(function (m) { return m.name; });
    var inflowText = inflow.length ? inflow.join(', ') + '이에요' : '눈에 띄게 몰리는 달은 없어요';

    var bestMonth = monthData.best, worstMonth = monthData.worst;

    var money = {
      key: 'money', title: '돈', eyebrow: '새는 구멍과 들어오는 시기',
      paras: [
        leak.text,
        '2027년 들어오는 돈은 ' + inflowText + '. 이 달들에 큰 결정을 몰아두면 훨씬 편합니다. 반대로 ' + (worstMonth ? worstMonth.name : '연말') + '은 ' + (worstMonth ? worstMonth.godKo : '정리') + '의 기운이 세게 걸리는 달이라, 새 지출을 시작하기엔 가장 안 좋아요.',
        '올해 당신에게 맞는 돈의 방식은 ' + (MONEY_STYLE[w.moneyStyle] || MONEY_STYLE.salary) + '입니다. 남이 벌어준 걸 받는 구조보다 내가 만든 결과가 값이 되는 구조에서 돈이 남아요.'
      ],
      fix: leak.fix
    };

    var careerStyleText = CAREER_TEXT[w.primary] || CAREER_TEXT.organization;
    var moveMonths = monthData.list.filter(function (m) { return m.move; }).slice(0, 3).map(function (m) { return m.name; });
    var career = {
      key: 'career', title: '일', eyebrow: '이직과 판 바꾸기',
      paras: [
        careerStyleText,
        '2027년에는 ' + year.godKo + '의 기운이 들어와 ' + (SJC.GODS[year.god].group === 'officer' ? '자리와 이름이 걸리는 일이 실제로 생깁니다. 이직, 승진, 시험 중 하나는 진짜로 움직여요' : SJC.GODS[year.god].group === 'wealth' ? '일이 돈과 직접 연결됩니다. 하는 일에서 수입이 늘어나는 쪽으로 판을 짜보세요' : SJC.GODS[year.god].group === 'output' ? '내 재주를 밖으로 꺼내는 일이 성과가 됩니다. 시작해보고 싶던 것이 있다면 이 해가 맞아요' : SJC.GODS[year.god].group === 'resource' ? '공부와 준비가 다음 자리를 만듭니다. 당장 옮기기보다 실력을 쌓는 쪽이 이득이에요' : '사람 사이에서 일이 갈립니다. 누구와 같이 하느냐가 성과를 결정해요') + '.',
        '움직이기 좋은 달은 ' + (moveMonths.length ? moveMonths.join(', ') : '없어요') + '. 지원서와 제안서는 이 달들에 내세요. ' + (worstMonth ? worstMonth.name : '연말') + '에는 결정을 미루는 게 좋습니다.'
      ],
      fix: '올해는 "지금 하는 일을 3년 더 해도 되는가"를 한 번 종이에 적어보세요. 답이 바로 안 나오면 아직 옮길 때가 아닙니다.'
    };

    // 연애
    var isFemale = chart.input.gender !== 'male';
    var loveGod = isFemale ? 'officer' : 'wealth';
    var relMain = year.rels.list.filter(function (r) {
      return ['yukhap', 'samhap', 'chung', 'hyeong', 'hae', 'wonjin'].indexOf(r.rel) >= 0;
    })[0];
    var guiinEl = chart.missing.length ? chart.missing[0] : chart.weakest;
    var cautionEl = chart.strongest.el;
    var love = {
      key: 'love', title: '사람', eyebrow: '인연과 조심할 사람',
      paras: [
        '이 사주에서 인연은 ' + (isFemale ? '관성' : '재성') + ' 쪽에서 옵니다. 다시 말해 ' + (isFemale ? '나를 책임지려는 사람, 자리가 있는 사람' : '내가 아껴야 할 사람, 생활을 함께 꾸리는 사람') + '에게 마음이 갑니다. 그런데 정작 끌리는 상대는 그 반대인 경우가 많아서 늘 엇갈려요.',
        '2027년은 ' + year.godKo + '의 해라 ' + (relMain ? '일지에 ' + SJC.RELS[relMain.rel].ko + '이 걸려 관계의 온도가 확 올라갑니다. ' + SJC.RELS[relMain.rel].text : '관계에 큰 파도는 없지만, 잔잔한 만큼 결정도 천천히 옵니다.') + (isFemale ? ' 관성의 해라 진지한 인연이 들어오기 좋아요.' : ' 재성의 해라 현실적인 만남이 오래갑니다.'),
        '당신에게 귀인은 ' + SJC.EL[guiinEl].name + '(' + SJC.EL[guiinEl].ko + ') 기운을 가진 사람이에요. ' + SJC.EL[guiinEl].season + '에 태어났거나 ' + SJC.EL[guiinEl].colors[0] + ' 계열을 좋아하는 사람이 그렇습니다. 반대로 조심할 사람은 ' + SJC.EL[cautionEl].name + ' 기운이 지나치게 강한 사람이에요. 처음엔 끌리지만 오래 지내면 당신이 지칩니다.'
      ],
      fix: '마음이 흔들릴 때는 상대의 말이 아니라 상대가 실제로 한 행동을 세어보세요. 세 번 중 두 번이 말뿐이면 그건 인연이 아니라 기대입니다.'
    };

    // 건강
    var weakEl = chart.weakest;
    var health = {
      key: 'health', title: '몸과 마음', eyebrow: '멘탈 관리와 컨디션',
      paras: [
        '사주에서 ' + SJC.EL[weakEl].name + '(' + SJC.EL[weakEl].ko + ')이 약한 편이에요. 그래서 몸에서는 ' + SJC.EL[weakEl].organ + ' 쪽이 먼저 신호를 보냅니다. 큰 병이 아니라 잔병으로 오래 괴롭히는 쪽으로 나타나요.',
        '2027년은 ' + year.godKo + '의 기운이 세게 들어오는 해라 ' + (year.scores.health >= 70 ? '몸은 대체로 버텨줍니다. 대신 마음이 먼저 지치는 날이 있어요' : '체력이 평소보다 빨리 빠집니다. 무리한 일정은 미리 줄이세요') + '. ' + (worstMonth ? worstMonth.name + '과 ' + monthData.list.slice().sort(function (a, b) { return a.score - b.score; })[1].name + '이 특히 조심할 달이에요.' : '') ,
        '멘탈은 ' + (SJC.GODS[year.god].group === 'officer' ? '압박을 견디는 쪽으로 쓰입니다. 버티는 게 능력이지만, 버티는 것과 참는 것은 달라요' : SJC.GODS[year.god].group === 'peer' ? '사람 사이에서 소모됩니다. 내 편과 아닌 편을 가리는 게 오히려 마음을 편하게 해요' : SJC.GODS[year.god].group === 'output' ? '하고 싶은 말을 못 하면 몸이 대신 아파옵니다. 말로 꺼내는 게 치료예요' : SJC.GODS[year.god].group === 'resource' ? '생각이 많아져 잠이 얕아집니다. 머리를 비우는 시간을 꼭 만드세요' : '돈 걱정이 마음을 무겁게 합니다. 숫자를 적어두면 생각보다 덜 무서워요') + '.'
      ],
      fix: '잠들기 전 10분은 화면을 내려놓으세요. 이 사주의 피로는 몸보다 잠에서 먼저 풀립니다.'
    };

    return [money, career, love, health];
  }

  /* --------------------------------------------------------------- 개운법 */
  var REMEDY = {
    wood: {
      color: '연두와 청록', number: '3과 8', dir: '동쪽', place: '나무가 보이는 창가, 공원 산책',
      habit: '아침에 15분 걷기. 몸을 펴는 스트레칭이 특히 좋아요.',
      food: '새콤한 것, 푸른 채소, 나물',
      line: '나무 기운을 채우면 결정이 빨라지고 기가 살아납니다.'
    },
    fire: {
      color: '버건디와 산호', number: '2와 7', dir: '남쪽', place: '햇빛 잘 드는 자리, 따뜻한 카페',
      habit: '낮에 햇빛을 10분 쬐기. 좋아하는 사람과 웃으며 말하는 시간.',
      food: '따뜻한 차, 쓴맛 나는 채소, 구운 음식',
      line: '불 기운을 채우면 표현이 살아나고 사람이 모입니다.'
    },
    earth: {
      color: '모래색과 아이보리', number: '5와 10', dir: '중앙, 집', place: '정리된 방, 흙을 만지는 자리',
      habit: '하루 한 번 식사 천천히 하기. 방 한 칸씩 정리하기.',
      food: '단맛 나는 곡물, 고구마, 따뜻한 죽',
      line: '흙 기운을 채우면 마음이 가라앉고 돈이 모입니다.'
    },
    metal: {
      color: '은회색과 흰색', number: '4와 9', dir: '서쪽', place: '조용하고 정돈된 공간, 서쪽 자리',
      habit: '숨을 길게 내쉬는 호흡 3분. 안 쓰는 물건 버리기.',
      food: '매콤한 것, 무와 배, 흰 음식',
      line: '쇠 기운을 채우면 결단이 서고 불필요한 게 정리됩니다.'
    },
    water: {
      color: '짙은 남색과 검정', number: '1과 6', dir: '북쪽', place: '물가, 조용한 밤길, 욕실에서의 반신욕',
      habit: '물 자주 마시기. 밤 11시 전에 불 끄기.',
      food: '짠맛 나는 것, 검은콩, 해조류',
      line: '물 기운을 채우면 생각이 깊어지고 회복이 빨라집니다.'
    }
  };

  function remedyPlan(chart) {
    var targets = chart.missing.slice();
    if (targets.indexOf(chart.weakest) < 0) targets.push(chart.weakest);
    targets = targets.slice(0, 2);
    return targets.map(function (el) { return Object.assign({ el: el, ko: SJC.EL[el].ko, name: SJC.EL[el].name }, REMEDY[el]); });
  }

  /* ------------------------------------------------------------------ 대운 */
  function daewoon(chart) {
    var dw = chart.daewoon;
    var birthYear = chart.solarDate.y;
    var nowAge = YEAR - birthYear;
    var list = dw.list.map(function (d) {
      var god = SJC.GODS[d.god];
      var rel = KS.branchRelation(d.pillar.branch, chart.pillars.day.branch);
      var msg = {
        peer: '내 힘으로 버는 10년', output: '재주를 펼치는 10년', wealth: '돈이 몸에 붙는 10년',
        officer: '자리와 책임이 오는 10년', resource: '배움과 보호가 따르는 10년'
      }[god.group];
      return {
        ageFrom: d.ageFrom, ageTo: d.ageTo, yearFrom: d.yearFrom, yearTo: d.yearTo,
        pillar: d.pillar, god: d.god, godKo: god.ko, msg: msg,
        note: god.group === 'officer' ? '몸을 쓰는 일이 늘어납니다. 잠을 아끼지 마세요.'
          : god.group === 'peer' ? '사람과 돈이 갈립니다. 내 몫을 먼저 챙기세요.'
          : god.group === 'wealth' ? '돈이 들어오는 만큼 나갑니다. 남기는 장치를 만드세요.'
          : god.group === 'output' ? '내 이름으로 하는 일이 힘을 받습니다.' : '배우고 갖춘 것이 값이 됩니다.',
        current: nowAge >= d.ageFrom && nowAge < d.ageTo,
        rel: rel
      };
    });
    return { startAge: dw.age, forward: dw.forward, list: list };
  }

  /* ---------------------------------------------------------------- 오늘 */
  var TODAY_EL = {
    wood: '자라나는 기운이 도는 날', fire: '열기가 오르는 날', earth: '가라앉아 정리되는 날',
    metal: '정리하고 끊는 날', water: '생각이 깊어지는 날'
  };

  function today(date, chart) {
    var ch = KS.computeChart({ calendar: 'solar', y: date.y, m: date.m, d: date.d, timeKnown: true, hh: 12, mm: 0, gender: 'male' });
    var dayP = ch.pillars.day;
    var out = {
      date: date, pillar: dayP, el: C.STEM_EL[dayP.stem],
      elText: TODAY_EL[C.STEM_EL[dayP.stem]],
      hanja: dayP.hanja, ko: dayP.ko
    };
    if (chart) {
      var dl = KS.dailyLuck(chart, date);
      out.score = dl.score;
      out.god = chart.tenGod(dayP.stem);
      out.godKo = SJC.GODS[out.god].ko;
      out.rel = dl.relation;
      out.relKo = SJC.RELS[dl.relation] ? SJC.RELS[dl.relation].ko : '무난';
    } else {
      // 생년 없이도 쓸 수 있는 일반 운세
      out.score = 62 + (dayP.branch % 5) * 4;
      out.god = null;
    }
    var luckyEl = chart ? (chart.missing.length ? chart.missing[0] : chart.weakest) : C.BRANCH_EL[dayP.branch];
    out.lucky = { el: luckyEl, color: SJC.EL[luckyEl].colors[0], number: SJC.EL[luckyEl].num, dir: SJC.EL[luckyEl].dir };
    return out;
  }

  global.READ = {
    YEAR: YEAR,
    months: months,
    yearSummary: yearSummary,
    deepAnalysis: deepAnalysis,
    remedyPlan: remedyPlan,
    daewoon: daewoon,
    today: today,
    groupOf: groupOf,
    hiddenGods: hiddenGods
  };
})(typeof window !== 'undefined' ? window : this);
