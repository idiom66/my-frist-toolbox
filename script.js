/* =========================================================
   idiom 的工具箱 · 交互脚本
   所有内容都在浏览器本地生成，不会向外发送数据。
   ========================================================= */

(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const padTwo = (number) => String(number).padStart(2, '0');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const dateKey = `${year}-${padTwo(month)}-${padTwo(day)}`;
  const weekNames = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const monthDay = `${month}月${day}日`;
  const weekday = weekNames[now.getDay()];

  /* ---------- 本地存储小工具 ---------- */

  function loadStored(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function saveStored(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  /* ---------- 给文字算一个当天的“种子” ---------- */

  function hashText(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 2246822507);
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 3266489909);
    hash ^= hash >>> 16;
    return hash >>> 0;
  }

  // 同一个种子会得到同一串数字；不同的日期和星座会得到不同的结果。
  function makeRandom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 日期与今日签语 ---------- */

  const dailyQuotes = [
    { text: '把普通的一天，过成喜欢的样子。', advice: '宜 · 从一件小事开始' },
    { text: '慢一点，也是在向前走。', advice: '宜 · 给自己留一点空白' },
    { text: '先完成，再慢慢变好。', advice: '宜 · 先迈出最小的一步' },
    { text: '别急着赶路，先看看今天的云。', advice: '宜 · 抬头看看天空' },
    { text: '小小的行动，是送给未来自己的礼物。', advice: '宜 · 做一件五分钟的小事' },
    { text: '允许一切发生，也允许自己慢慢来。', advice: '宜 · 对自己温柔一点' },
    { text: '把想做的事写下来，它就有了出发的方向。', advice: '宜 · 写下一个小心愿' },
    { text: '今天也辛苦了，记得把开心留给自己一份。', advice: '宜 · 奖励自己一个微笑' },
    { text: '认真生活的人，总能在细节里遇见小确幸。', advice: '宜 · 认真吃一顿饭' },
    { text: '不用一下子很厉害，今天比昨天多懂一点就很好。', advice: '宜 · 为自己鼓一次掌' },
    { text: '把注意力放在哪里，哪里就会慢慢长出新风景。', advice: '宜 · 专心做好手边的小事' },
    { text: '愿你的好心情，像今天的阳光一样不请自来。', advice: '宜 · 和喜欢的事物待一会儿' }
  ];

  function setupToday() {
    const quote = dailyQuotes[hashText(`${dateKey}|daily-quote`) % dailyQuotes.length];
    const quoteNumber = (hashText(`${dateKey}|quote-number`) % 98) + 1;

    $('headerDate').textContent = `${monthDay} · ${weekday.replace('星期', '周')}`;
    $('quoteCardDate').textContent = `${padTwo(month)} · ${padTwo(day)}`;
    $('dailyQuote').textContent = quote.text;
    $('dailyAdvice').textContent = quote.advice;
    $('dailyQuoteNumber').textContent = `NO. ${padTwo(quoteNumber)}`;
    $('horoscopeDate').textContent = `今天 · ${monthDay}`;
    $('fortuneDate').textContent = `${padTwo(month)}.${padTwo(day)}`;
    $('noteDate').textContent = `${monthDay} · ${weekday}`;
    $('footerYear').textContent = String(year);
  }

  /* ---------- 01 十二星座的趣味星语 ---------- */

  const SIGNS = [
    { id: 'aries', name: '白羊座', glyph: '♈', range: '03.21 — 04.19', deep: '#71342b', bright: '#ffad85', soft: '#ffe2d4' },
    { id: 'taurus', name: '金牛座', glyph: '♉', range: '04.20 — 05.20', deep: '#314e36', bright: '#a7d18c', soft: '#e2f0d8' },
    { id: 'gemini', name: '双子座', glyph: '♊', range: '05.21 — 06.21', deep: '#433875', bright: '#cdb8ff', soft: '#eae2fb' },
    { id: 'cancer', name: '巨蟹座', glyph: '♋', range: '06.22 — 07.22', deep: '#24515d', bright: '#94dce5', soft: '#def3f5' },
    { id: 'leo', name: '狮子座', glyph: '♌', range: '07.23 — 08.22', deep: '#713e25', bright: '#ffc36d', soft: '#ffe9cf' },
    { id: 'virgo', name: '处女座', glyph: '♍', range: '08.23 — 09.22', deep: '#3d533d', bright: '#bfdc9d', soft: '#e9f2df' },
    { id: 'libra', name: '天秤座', glyph: '♎', range: '09.23 — 10.23', deep: '#59425e', bright: '#f0bcd7', soft: '#f9e3ed' },
    { id: 'scorpio', name: '天蝎座', glyph: '♏', range: '10.24 — 11.22', deep: '#402f58', bright: '#d3a0ff', soft: '#eee0fb' },
    { id: 'sagittarius', name: '射手座', glyph: '♐', range: '11.23 — 12.21', deep: '#62461e', bright: '#ffd265', soft: '#fff0c4' },
    { id: 'capricorn', name: '摩羯座', glyph: '♑', range: '12.22 — 01.19', deep: '#2d4642', bright: '#a6e0ce', soft: '#dcf2ea' },
    { id: 'aquarius', name: '水瓶座', glyph: '♒', range: '01.20 — 02.18', deep: '#263e6c', bright: '#99c9ff', soft: '#e1edff' },
    { id: 'pisces', name: '双鱼座', glyph: '♓', range: '02.19 — 03.20', deep: '#48436b', bright: '#c9b9ff', soft: '#ece8ff' }
  ];

  const signById = Object.fromEntries(SIGNS.map((sign) => [sign.id, sign]));

  const FORTUNE_TEXTS = {
    overall: [
      '不必事事赶在前面，今天按自己的节奏走，反而更容易看见小惊喜。',
      '适合把注意力收回来，先完成手边最小的一件事，成就感会慢慢跟上。',
      '今天的好运藏在细节里：一杯热饮、一句问候，或一次认真的呼吸。',
      '想法很多的一天，先挑最喜欢的那一个试一试，不必等计划十全十美。',
      '你会比平时更容易发现身边的小美好，也更容易把想法说清楚。',
      '适合给生活做一点减法，把空间留给真正让你眼睛发亮的事情。',
      '有人会在不经意间给你启发，保持好奇，别急着否定新点子。',
      '稳稳的一天。把该做的事做好，再奖励自己一段不被打扰的休息。',
      '今天的你自带一点小光芒，适合主动一点，把想说的话温柔地说出来。',
      '节奏可能有一点小变化，别慌，转个弯也许刚好遇见新风景。'
    ],
    love: [
      '别让对方猜心思，把在意和需要直接说出来，会更轻松。',
      '一个真诚的问候，比精心准备的客套更能拉近距离。',
      '给彼此留一点空间，也记得让对方知道：我在。',
      '今天适合听听对方的碎碎念，耐心就是最温柔的回应。',
      '先把自己照顾好，好心情会吸引舒服的缘分。',
      '小小的仪式感很加分，一杯热饮、一张便签都能传达心意。',
      '慢一点没关系，舒服的关系不需要急着证明什么。',
      '大方表达欣赏吧，你的一句肯定可能会点亮对方的一天。'
    ],
    work: [
      '先做最重要的一小步，之后的节奏会顺很多。',
      '遇到卡住的地方，不妨换个顺序，或向有经验的人请教。',
      '把大任务拆成三个小步骤，你会发现它没有想象中可怕。',
      '适合整理思路和资料，边界清楚了，效率自然会上来。',
      '灵感值得马上记下来，哪怕现在还用不上。',
      '别急着和别人比较，今天只需要比昨天的自己多懂一点。',
      '表达观点时直接一点，你的认真准备会被人看见。',
      '分心的时候先专注十五分钟，小小的开始也很了不起。'
    ],
    money: [
      '翻翻最近的账单，可能会有“原来花在这里”的小发现。',
      '先分清想要和需要，再决定要不要把它带回家。',
      '适合给零花钱做个小计划，记下来就会更有数。',
      '遇到促销先放一放，过一会儿再决定，会更清楚自己是否真的需要。',
      '适合盘点已经拥有的东西，也许会发现被忽略的小宝藏。',
      '把省下来的小钱放进“愿望罐”，积少成多也很有成就感。',
      '不要冲动买单，给决定留一点时间，心里会更踏实。',
      '读一本想读很久的书，照顾自己的好奇心也很值得。'
    ],
    keywords: ['从容', '出发', '专注', '松弛', '好奇', '勇敢', '留白', '轻盈', '温柔', '坚定', '倾听', '整理', '微光', '慢一点', '刚刚好', '试一试'],
    colors: [
      { name: '珊瑚橙', hex: '#ff8a66' },
      { name: '松石绿', hex: '#2a9d8f' },
      { name: '奶油白', hex: '#f5deb3' },
      { name: '雾霾蓝', hex: '#7c9bd1' },
      { name: '樱花粉', hex: '#f2a6bd' },
      { name: '向日葵黄', hex: '#f3c94b' },
      { name: '薰衣草紫', hex: '#a390e4' },
      { name: '薄荷绿', hex: '#7adbb4' },
      { name: '焦糖棕', hex: '#b98258' },
      { name: '月光银', hex: '#cbd5df' },
      { name: '天空蓝', hex: '#69b7ef' },
      { name: '莓果红', hex: '#d95d77' }
    ],
    times: ['清晨 · 6–8 点', '上午 · 9–11 点', '午后 · 13–15 点', '黄昏 · 17–19 点', '夜晚 · 20–22 点'],
    tags: ['整理房间', '主动打招呼', '散步十五分钟', '写下灵感', '认真吃早餐', '给绿植浇水', '早睡半小时', '尝试新事物', '读几页书', '表达感谢', '独处充电', '听一首老歌', '做一次拉伸', '对镜子笑一笑']
  };

  function getSunSign(date) {
    const marker = (date.getMonth() + 1) * 100 + date.getDate();
    if (marker >= 1222 || marker <= 119) return 'capricorn';
    if (marker <= 218) return 'aquarius';
    if (marker <= 320) return 'pisces';
    if (marker <= 419) return 'aries';
    if (marker <= 520) return 'taurus';
    if (marker <= 621) return 'gemini';
    if (marker <= 722) return 'cancer';
    if (marker <= 822) return 'leo';
    if (marker <= 922) return 'virgo';
    if (marker <= 1023) return 'libra';
    if (marker <= 1122) return 'scorpio';
    return 'sagittarius';
  }

  function buildFortune(sign, forDate) {
    const random = makeRandom(hashText(`${forDate}|${sign.id}`));
    const pick = (list) => list[Math.floor(random() * list.length)];

    const overallRating = 3 + Math.floor(random() * 3);
    const loveRating = 2 + Math.floor(random() * 4);
    const workRating = 2 + Math.floor(random() * 4);
    const moneyRating = 2 + Math.floor(random() * 4);
    const firstTagIndex = Math.floor(random() * FORTUNE_TEXTS.tags.length);
    const secondTagIndex = (firstTagIndex + 1 + Math.floor(random() * (FORTUNE_TEXTS.tags.length - 1))) % FORTUNE_TEXTS.tags.length;

    return {
      keyword: pick(FORTUNE_TEXTS.keywords),
      overall: pick(FORTUNE_TEXTS.overall),
      love: pick(FORTUNE_TEXTS.love),
      work: pick(FORTUNE_TEXTS.work),
      money: pick(FORTUNE_TEXTS.money),
      overallRating,
      loveRating,
      workRating,
      moneyRating,
      color: pick(FORTUNE_TEXTS.colors),
      number: 1 + Math.floor(random() * 9),
      time: pick(FORTUNE_TEXTS.times),
      tagOne: FORTUNE_TEXTS.tags[firstTagIndex],
      tagTwo: FORTUNE_TEXTS.tags[secondTagIndex]
    };
  }

  const SIGN_STORAGE_KEY = 'idiom-toolbox:selected-sign';
  const signButtons = new Map();

  function renderMeter(meterId, numberId, label, rating) {
    const meter = $(meterId);
    meter.style.setProperty('--score', `${rating * 20}%`);
    meter.setAttribute('aria-label', `${label}指数 ${rating} / 5`);
    $(numberId).textContent = `${rating} / 5`;
  }

  function selectSign(signId, options = {}) {
    const sign = signById[signId];
    if (!sign) return;
    const { animate = true, remember = true } = options;
    const fortune = buildFortune(sign, dateKey);
    const card = $('fortuneCard');

    card.style.setProperty('--deep', sign.deep);
    card.style.setProperty('--bright', sign.bright);
    card.style.setProperty('--soft', sign.soft);
    card.dataset.sign = sign.id;

    $('fortuneGlyph').textContent = sign.glyph;
    $('fortuneName').textContent = sign.name;
    $('fortuneRange').textContent = sign.range;
    $('fortuneKeyword').textContent = fortune.keyword;
    $('fortuneOverall').textContent = fortune.overall;

    const starText = '★'.repeat(fortune.overallRating) + '☆'.repeat(5 - fortune.overallRating);
    $('overallStars').textContent = starText;
    $('overallStars').setAttribute('aria-label', `综合运势 ${fortune.overallRating} 星，满分 5 星`);

    renderMeter('loveMeter', 'loveScoreText', '感情', fortune.loveRating);
    renderMeter('workMeter', 'workScoreText', '事业学业', fortune.workRating);
    renderMeter('moneyMeter', 'moneyScoreText', '小金库', fortune.moneyRating);
    $('fortuneLove').textContent = fortune.love;
    $('fortuneWork').textContent = fortune.work;
    $('fortuneMoney').textContent = fortune.money;

    $('luckyColor').textContent = fortune.color.name;
    $('luckyColorSwatch').style.backgroundColor = fortune.color.hex;
    $('luckyNumber').textContent = padTwo(fortune.number);
    $('luckyTime').textContent = fortune.time;
    $('fortuneDoOne').textContent = fortune.tagOne;
    $('fortuneDoTwo').textContent = fortune.tagTwo;

    signButtons.forEach((button, id) => {
      button.setAttribute('aria-pressed', id === sign.id ? 'true' : 'false');
    });

    if (remember) saveStored(SIGN_STORAGE_KEY, sign.id);

    if (animate) {
      card.classList.remove('is-refreshing');
      // 读取一次布局，让连续点击时也能重新播放切换动画。
      void card.offsetWidth;
      card.classList.add('is-refreshing');
      $('fortuneAnnouncement').textContent = `已切换到${sign.name}。今日综合运势 ${fortune.overallRating} 星，仅供娱乐。`;
    }
  }

  function setupHoroscope() {
    const grid = $('signGrid');
    const card = $('fortuneCard');

    SIGNS.forEach((sign) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sign-btn';
      button.dataset.sign = sign.id;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', `${sign.name}，${sign.range}`);
      button.title = `${sign.name} · ${sign.range}`;
      button.style.setProperty('--sign-deep', sign.deep);
      button.style.setProperty('--sign-bright', sign.bright);
      button.style.setProperty('--sign-soft', sign.soft);

      const symbol = document.createElement('span');
      symbol.className = 'sign-symbol';
      symbol.setAttribute('aria-hidden', 'true');
      symbol.textContent = sign.glyph;

      const name = document.createElement('span');
      name.textContent = sign.name;

      button.append(symbol, name);
      button.addEventListener('click', () => selectSign(sign.id));
      signButtons.set(sign.id, button);
      grid.append(button);
    });

    card.addEventListener('animationend', (event) => {
      if (event.target.classList.contains('fortune-inner')) card.classList.remove('is-refreshing');
    });

    const storedSign = loadStored(SIGN_STORAGE_KEY, null);
    const initialSign = typeof storedSign === 'string' && signById[storedSign] ? storedSign : getSunSign(now);
    selectSign(initialSign, { animate: false, remember: false });
  }

  /* ---------- 02 灵感罐头 ---------- */

  const IDEA_CATEGORIES = {
    relax: '放松一下',
    action: '马上能做',
    spark: '换个脑洞',
    connect: '轻轻连接'
  };

  const IDEAS = [
    { category: 'relax', text: '把手机放远十分钟，看看窗外的树，或者只是发一会儿呆。' },
    { category: 'relax', text: '给自己泡一杯热饮，这次不边喝边刷手机，慢慢喝完。' },
    { category: 'relax', text: '站起来伸个大懒腰，顺手转转肩膀，听听身体说谢谢。' },
    { category: 'relax', text: '翻出歌单里好久没听的一首歌，认真听完它。' },
    { category: 'relax', text: '整理桌面上的一个小角落，只整理一小块就够了。' },
    { category: 'relax', text: '闭上眼睛，慢慢深呼吸五次，把肩膀放下来。' },
    { category: 'relax', text: '给房间开窗通风三分钟，换一点新鲜空气进来。' },
    { category: 'relax', text: '今晚早十分钟放下手机，把多一点时间留给好梦。' },
    { category: 'action', text: '把最不想做的那件事，拆成一个五分钟就能开始的小步骤。' },
    { category: 'action', text: '给明天写一张便签，只写三件真正重要的小事。' },
    { category: 'action', text: '删掉三条不再需要的旧消息或照片，给手机也减减负。' },
    { category: 'action', text: '现在就倒一杯水喝掉，顺便活动一下肩膀。' },
    { category: 'action', text: '挑一件拖了很久的十分钟小事，现在就把它解决掉。' },
    { category: 'action', text: '把明天要穿的衣服或要带的东西提前准备好，早上会轻松很多。' },
    { category: 'action', text: '给待办清单划掉一件已经完成却忘记打勾的事。' },
    { category: 'action', text: '花五分钟整理一个抽屉或一个包，给找东西省点时间。' },
    { category: 'spark', text: '用三个词形容今天，再把它们连成一句奇怪又可爱的话。' },
    { category: 'spark', text: '给未来的自己写一句只有你俩才懂的暗号。' },
    { category: 'spark', text: '随手画下此刻最想喝的一杯饮料，不追求画得像。' },
    { category: 'spark', text: '想一个能让星期一变好一点的小发明，名字越离谱越好。' },
    { category: 'spark', text: '从身边随便挑一件东西，为它编一句广告词。' },
    { category: 'spark', text: '如果今天是一种天气，你觉得它是什么？为什么？' },
    { category: 'spark', text: '给窗外的第一只小鸟或第一朵云取个名字。' },
    { category: 'spark', text: '把今天的日期写成一行小诗，不押韵也没关系。' },
    { category: 'connect', text: '给一个忽然想到的人发一句真诚的问候，不需要理由。' },
    { category: 'connect', text: '谢谢今天帮助过你的人，具体说出他帮了你什么。' },
    { category: 'connect', text: '问问身边的人：今天有什么让你开心的小事？' },
    { category: 'connect', text: '给家人发一张随手拍的照片，再配上一句话。' },
    { category: 'connect', text: '夸一夸一个你欣赏的人，夸得具体一点会更真诚。' },
    { category: 'connect', text: '给一个很久没联系的朋友分享一首你喜欢的歌。' },
    { category: 'connect', text: '对为你服务的人多说一声谢谢，让善意被听见。' },
    { category: 'connect', text: '把今天听到的一个好笑话，分享给另一个朋友。' }
  ];

  let currentIdeaIndex = hashText(`${dateKey}|first-idea`) % IDEAS.length;
  let ideaDrawCount = 0;

  function renderIdea(index) {
    const idea = IDEAS[index];
    const ticket = $('ideaTicket');
    ticket.dataset.category = idea.category;
    $('ideaCategory').textContent = IDEA_CATEGORIES[idea.category];
    $('ideaText').textContent = idea.text;
    $('ideaNumber').textContent = `NO. ${String(index + 1).padStart(3, '0')}`;
  }

  function drawIdea() {
    let nextIndex = currentIdeaIndex;
    if (IDEAS.length > 1) {
      while (nextIndex === currentIdeaIndex) {
        nextIndex = Math.floor(Math.random() * IDEAS.length);
      }
    }
    currentIdeaIndex = nextIndex;
    renderIdea(nextIndex);

    ideaDrawCount += 1;
    $('ideaCount').textContent = String(ideaDrawCount);

    const ticket = $('ideaTicket');
    ticket.classList.remove('is-drawing');
    void ticket.offsetWidth;
    ticket.classList.add('is-drawing');

    const button = $('drawIdea');
    button.classList.remove('is-spinning');
    void button.offsetWidth;
    button.classList.add('is-spinning');
    window.setTimeout(() => button.classList.remove('is-spinning'), 650);
  }

  function setupIdeas() {
    renderIdea(currentIdeaIndex);

    $('drawIdea').addEventListener('click', drawIdea);
    $('ideaTicket').addEventListener('animationend', (event) => {
      if (event.animationName === 'ticketShake') event.currentTarget.classList.remove('is-drawing');
    });

    $('drawFromHero').addEventListener('click', () => {
      drawIdea();
      $('inspiration').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  /* ---------- 03 专注计时器 ---------- */

  function setupTimer() {
    const consoleBox = document.querySelector('#focus .focus-console');
    const progressRing = document.querySelector('#focus .timer-progress');
    const durationButtons = Array.from(document.querySelectorAll('#focus [data-minutes]'));
    const clock = $('timerClock');
    const label = $('timerLabel');
    const hint = $('timerHint');
    const toggle = $('timerToggle');
    const reset = $('timerReset');
    const announcement = $('timerAnnouncement');
    const radius = 112;
    const circumference = 2 * Math.PI * radius;

    progressRing.style.strokeDasharray = String(circumference);

    const state = {
      duration: 25 * 60,
      remaining: 25 * 60,
      running: false,
      endAt: 0,
      intervalId: null,
      lastAnnouncedSecond: null
    };

    function formatTime(seconds) {
      const safeSeconds = Math.max(0, seconds);
      return `${padTwo(Math.floor(safeSeconds / 60))}:${padTwo(safeSeconds % 60)}`;
    }

    function stopTicking() {
      if (state.intervalId !== null) {
        window.clearInterval(state.intervalId);
        state.intervalId = null;
      }
    }

    function renderTimer() {
      clock.textContent = formatTime(state.remaining);
      const fraction = state.duration > 0 ? Math.max(0, Math.min(1, state.remaining / state.duration)) : 0;
      progressRing.style.strokeDashoffset = String(circumference * (1 - fraction));

      consoleBox.classList.toggle('is-running', state.running);
      consoleBox.classList.toggle('is-complete', !state.running && state.remaining === 0);

      if (state.running) {
        label.textContent = '正在专注';
        hint.textContent = '把这一刻留给眼前的事';
        toggle.textContent = '暂停一下';
      } else if (state.remaining === 0) {
        label.textContent = '本轮完成';
        hint.textContent = '太棒啦，起来伸个懒腰吧';
        toggle.textContent = '再来一轮';
      } else if (state.remaining < state.duration) {
        label.textContent = '暂停一下';
        hint.textContent = '休息好了，随时继续';
        toggle.textContent = '继续专注';
      } else {
        label.textContent = '专注时间';
        hint.textContent = '准备好，就开始吧';
        toggle.textContent = '开始专注';
      }

      reset.disabled = !state.running && state.remaining === state.duration;
      clock.setAttribute('aria-label', `剩余时间 ${formatTime(state.remaining)}`);
    }

    function finishSession() {
      stopTicking();
      state.running = false;
      state.remaining = 0;
      state.lastAnnouncedSecond = null;
      renderTimer();
      announcement.textContent = '专注完成！做得很棒，起来活动一下吧。';
    }

    function tick() {
      if (!state.running) return;
      const secondsLeft = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000));
      if (secondsLeft <= 0) {
        finishSession();
        return;
      }
      if (secondsLeft !== state.remaining) {
        state.remaining = secondsLeft;
        renderTimer();
      }
      // 安静地更新读屏提示，只播报几个关键时间点。
      if (secondsLeft !== state.lastAnnouncedSecond && (secondsLeft === 300 || secondsLeft === 60)) {
        state.lastAnnouncedSecond = secondsLeft;
        announcement.textContent = `专注时间还剩 ${formatTime(secondsLeft)}。`;
      }
    }

    function startSession() {
      if (state.running) return;
      if (state.remaining <= 0) state.remaining = state.duration;
      state.running = true;
      state.endAt = Date.now() + state.remaining * 1000;
      state.lastAnnouncedSecond = null;
      stopTicking();
      state.intervalId = window.setInterval(tick, 200);
      renderTimer();
      announcement.textContent = `开始 ${state.duration / 60} 分钟专注，加油。`;
      tick();
    }

    function pauseSession() {
      if (!state.running) return;
      const secondsLeft = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000));
      stopTicking();
      state.running = false;
      state.remaining = secondsLeft;
      if (state.remaining <= 0) {
        finishSession();
        return;
      }
      renderTimer();
      announcement.textContent = `已暂停，还剩 ${formatTime(state.remaining)}。`;
    }

    toggle.addEventListener('click', () => {
      if (state.running) pauseSession();
      else startSession();
    });

    reset.addEventListener('click', () => {
      stopTicking();
      state.running = false;
      state.remaining = state.duration;
      state.lastAnnouncedSecond = null;
      renderTimer();
      announcement.textContent = '计时已重置。';
    });

    durationButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const minutes = Number(button.dataset.minutes);
        if (!Number.isFinite(minutes) || minutes * 60 === state.duration) return;
        stopTicking();
        state.running = false;
        state.duration = minutes * 60;
        state.remaining = state.duration;
        state.lastAnnouncedSecond = null;
        durationButtons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
        renderTimer();
        announcement.textContent = `已选择 ${minutes} 分钟专注时间。`;
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.running) tick();
    });
    window.addEventListener('pagehide', stopTicking);

    renderTimer();
  }

  /* ---------- 04 心情便签 ---------- */

  function setupNotes() {
    const STORAGE_KEY = 'idiom-toolbox:note';
    const input = $('noteInput');
    const counter = $('noteCount');
    const saveButton = $('noteSave');
    const clearButton = $('noteClear');
    const feedback = $('noteFeedback');
    const savedBox = $('savedNote');
    const savedText = $('savedNoteText');
    const savedTime = $('savedNoteTime');
    let savedNote = null;

    function updateCounter() {
      counter.textContent = `${input.value.length} / 160`;
    }

    function setFeedback(message, type) {
      feedback.textContent = message;
      feedback.className = type ? `note-feedback is-${type}` : 'note-feedback';
    }

    function formatSavedTime(timestamp) {
      const date = new Date(timestamp);
      return `写于 ${date.getMonth() + 1}月${date.getDate()}日 ${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
    }

    function renderSavedNote() {
      if (!savedNote) {
        savedBox.hidden = true;
        savedText.textContent = '';
        savedTime.textContent = '';
        return;
      }
      savedBox.hidden = false;
      savedText.textContent = savedNote.text;
      savedTime.dateTime = new Date(savedNote.savedAt).toISOString();
      savedTime.textContent = formatSavedTime(savedNote.savedAt);
    }

    const stored = loadStored(STORAGE_KEY, null);
    if (stored && typeof stored.text === 'string' && stored.text.trim()) {
      const savedAt = Number(stored.savedAt);
      savedNote = {
        text: stored.text.trim(),
        savedAt: Number.isFinite(savedAt) ? savedAt : Date.now()
      };
      input.value = savedNote.text;
    }
    renderSavedNote();
    updateCounter();

    input.addEventListener('input', () => {
      updateCounter();
      if (feedback.textContent) setFeedback('', '');
    });

    saveButton.addEventListener('click', () => {
      const text = input.value.trim();
      if (!text) {
        setFeedback('先写点什么，再把它收进来吧。', 'error');
        input.focus();
        return;
      }

      const note = { text, savedAt: Date.now() };
      const didSave = saveStored(STORAGE_KEY, note);
      savedNote = note;
      input.value = text;
      updateCounter();
      renderSavedNote();
      if (didSave) {
        setFeedback('已经轻轻收好了，只保存在这个浏览器里。', 'success');
      } else {
        setFeedback('浏览器暂时不允许本地保存，这张便签在刷新后可能会消失。', 'error');
      }
    });

    clearButton.addEventListener('click', () => {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        // 即使浏览器禁止存储，也照常清空当前页面里显示的内容。
      }
      savedNote = null;
      input.value = '';
      updateCounter();
      renderSavedNote();
      setFeedback('便签已清空。', '');
      input.focus();
    });
  }

  /* ---------- 顶上导航：滚动时轻轻点亮当前板块 ---------- */

  function setupNavHighlight() {
    const links = Array.from(document.querySelectorAll('.main-nav a[data-nav]'));
    if (!links.length) return;
    let scheduled = false;

    function updateActive() {
      scheduled = false;
      const marker = window.scrollY + window.innerHeight * 0.42;
      let activeId = null;
      links.forEach((link) => {
        const section = document.getElementById(link.dataset.nav);
        if (section && section.getBoundingClientRect().top + window.scrollY <= marker) {
          activeId = link.dataset.nav;
        }
      });
      links.forEach((link) => {
        const isActive = link.dataset.nav === activeId;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    function requestUpdate() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(updateActive);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    updateActive();
  }

  /* ---------- 启动 ---------- */

  setupToday();
  setupHoroscope();
  setupIdeas();
  setupTimer();
  setupNotes();
  setupNavHighlight();
})();
