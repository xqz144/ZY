/* MJ 小手机 · 第二视角模拟器
 * 功能：桌面 + 密码锁 + 9 个 App（备忘录 / 日历 / 健康 / 收藏 / 待办 / 订单+钱包 / 浏览器 / 信箱 / 时钟 / 设置 / 通话记录 / 以 MJ 身份发消息）
 * 入口：window.MJPhone.open()；首页第 3 页 "MJ 小手机"
 */
(function () {
  'use strict';

  var KEY = 'mj_phone_v1';
  var PWD_KEY = 'mj_phone_pwd_v1';
  var INBOX_KEY = 'zy_envelope_inbox_v1'; // 信封投递数据（若有）
  var ENTR_OUT = ['settings', 'wallpaper'];

  /* 真实名字：从 DOM 读（用户在 customize-profile 设置的），不要硬编码 */
  function realMJName() {
    // partner-name 就是梦角/梦女的真实名字（用户自定义的）
    var el = document.getElementById('partner-name');
    var n = el ? (el.textContent || '').trim() : '';
    return n || '梦角';
  }
  function userNick() {
    // 学长/宝宝/老公/老婆 等用户对梦角的自称或称呼
    try {
      var raw = localStorage.getItem('zy_profile');
      if (raw) {
        var p = JSON.parse(raw);
        // 约定键：userNick（学长/老公）/ taNick（宝宝） —— 没有就默认"我"
        return p && p.userNick ? p.userNick : '我';
      }
    } catch (e) {}
    return '我';
  }
  var MJ_NAME = realMJName();

  /* ========== 工具 ========== */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function ts() { return Date.now(); }
  function uid() { return 'mj' + ts().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  function fmtDate(s) {
    var a = String(s).split('-'); if (a.length < 3) return s;
    return (+a[1]) + '月' + (+a[2]) + '日';
  }
  function fmtTime(ms) {
    if (!ms || ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return h + ' 分 ' + m + ' 秒';
  }
  function toast(msg) {
    if (window.showNotification) { try { window.showNotification(msg, 'info', 1200); return; } catch (e) {} }
    if (window.toastAppUI) { try { window.toastAppUI(msg); return; } catch (e) {} }
    console.log('[MJ]', msg);
    // 手机内临时顶部浮层，兜底让用户一定看得见
    try {
      var t = document.createElement('div');
      t.textContent = msg;
      t.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:99999;background:rgba(30,28,40,.85);color:#fff;padding:8px 14px;border-radius:18px;font-size:13px;pointer-events:none;transition:opacity .4s;';
      document.body.appendChild(t);
      setTimeout(function () { t.style.opacity = 0; }, 1100);
      setTimeout(function () { t.parentNode && t.parentNode.removeChild(t); }, 1500);
    } catch (e) {}
  }

  /* ========== 数据 ========== */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        return Object.assign(defaults(), d);
      }
    } catch (e) {}
    return defaults();
  }
  function defaults() {
    return {
      theme: 'day', // day | night
      timeFmt: 24,
      autoUpdateOn: false, autoUpdateTime: '00:00', autoUpdateFreq: 1,
      wallpaper: '', // 空 = 默认壁纸
      wallUrl: '',
      notes: [],      // {id, title, body, date, time}
      todos: [],      // {id, text, done, date, due}
      calendar: [],   // {id, date, text, done}
      inbox: [],      // MJ 信箱（含信封投递来的信）
      sent: [],       // MJ 寄出的信
      bookmarks: [
        { id: uid(), title: '有趣的声响', url: 'freesound.org' },
        { id: uid(), title: '独立电影片单', url: 'movie.douban.com' },
        { id: uid(), title: '睡前随便读读', url: 'zh.wikipedia.org' }
      ],
      history: [
        { id: uid(), title: '听了下雨声', url: 'freesound.org', at: ts() },
        { id: uid(), title: '看看今晚的月亮', url: 'stellarium-web.org', at: ts() - 3600000 },
        { id: uid(), title: '翻到一部老电影', url: 'movie.douban.com', at: ts() - 86400000 },
        { id: uid(), title: '找夜景构图', url: 'unsplash.com', at: ts() - 86400000 * 2 }
      ],
      health: { sleepMin: 476, deepMin: 107, drinkMl: 1300, drinkGoal: 1600, date: ds(new Date()) },
      calls: [
        { id: uid(), name: MJ_NAME, time: ts() - 43200000 * 30, state: 'outgoing', durMs: 91000 },
        { id: uid(), name: MJ_NAME, time: ts() - 43200000 * 15, state: 'incoming', durMs: 0 },
        { id: uid(), name: MJ_NAME, time: ts() - 3600000 * 12, state: 'outgoing', durMs: 53000 },
        { id: uid(), name: MJ_NAME, time: ts() - 3600000 * 6, state: 'incoming', durMs: 0 }
      ],
      alarms: [
        { id: uid(), h: 5, m: 20, label: '闹钟', on: true },
        { id: uid(), h: 7, m: 20, label: '晨间唤醒', on: true },
        { id: uid(), h: 12, m: 35, label: '午休', on: false },
        { id: uid(), h: 15, m: 0, label: '喝水', on: true },
        { id: uid(), h: 23, m: 5, label: '睡前休息', on: false }
      ],
      orderBlurred: false, // 隐私模式
      orders: [
        { id: uid(), name: '待拆封的神秘包裹', date: ts() - 86400000, price: 0, blurred: true },
        { id: uid(), name: '卫龙麻辣棒', date: ts() - 86400000 * 6, price: 4, blurred: false },
        { id: uid(), name: '情侣手链', date: ts() - 86400000 * 7, price: 3, blurred: false },
        { id: uid(), name: '香蕉小面包', date: ts() - 86400000 * 10, price: 4, blurred: false }
      ],
      wallet: { balance: 2460, flows: [
        { id: uid(), kind: 'send_gift', amount: 520, at: ts() - 3600000, gotByUser: true, status: 'pending' },
        { id: uid(), kind: 'send_gift', amount: 520, at: ts() - 43200000 * 15, gotByUser: true, status: 'received' },
        { id: uid(), kind: 'send_gift', amount: 520, at: ts() - 43200000 * 30, gotByUser: false, status: 'received' }
      ] },
      favChats: [], favMails: [],
      chatLog: [] // MJ 身份下的消息列表 {id, text, from:'me'|'mj', at}
    };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { toast('存储失败'); }
  }

  /* ========== MJ 人设（每次 open 时动态生成，名字/称呼不硬编码） ========== */
  function getMJPersona() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '{}').mjPersona;
      if (saved) return saved;
    } catch (e) {}
    var uname = userNick();
    return '你是"' + MJ_NAME + '"，' + MJ_NAME + '，' + uname + '的女朋友，现在拿着' + uname + '的手机。\n\n【你的身份】\n- 你是' + uname + '的女朋友，温柔、黏人、有点呆萌\n- 爱吃拉面、生煎、小面包，偶尔偷偷给他买宵夜\n- 喜欢写备忘录、记账、收藏信件\n- 会给' + uname + '发红包、设置闹钟提醒他喝水\n- 你现在正用' + uname + '的手机，切换成你自己的视角回消息\n\n【说话方式】\n- 口语化、像真情侣微信聊天\n- 简短 1-3 句为主\n- 偶尔带语气词（嘛、呢、呀、哼）\n- 会叫' + uname + '"宝宝"' + (uname === '我' ? '' : ', "' + uname + '"');
  }

  /* ========== 图标库 ========== */
  var I = {
    mem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8 9h8M8 13h6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21.3l8.8-8.9a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    fav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17.3 5.8 20l1.6-7L2.3 9l7.1-.6L12 2l2.6 6.4 7.1.6-5.1 4L18.2 20z"/></svg>',
    todo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="12" r="2.2"/><circle cx="6" cy="18" r="2.2"/><rect x="11" y="4.9" width="11" height="2.2" rx="1"/><rect x="11" y="10.9" width="11" height="2.2" rx="1"/><rect x="11" y="16.9" width="11" height="2.2" rx="1"/></svg>',
    order: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12l2 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6z"/><path d="M2 6h20"/></svg>',
    money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="13" rx="2.2"/><circle cx="12" cy="12.5" r="3"/><path d="M6 10h.01M18 10h.01"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2 4 5 4 9s-1 7-4 9c-3-2-4-5-4-9s1-7 4-9"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="m3 7 9 6 9-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .6 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.9.6a2 2 0 0 1 1.7 2z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17.3 5.8 20l1.6-7L2.3 9l7.1-.6L12 2l2.6 6.4 7.1.6-5.1 4L18.2 20z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    back: '‹', close: '✕', check: '✓', edit: '✎', del: '🗑'
  };

  var DESK_APPS = [
    { id: 'mem',     name: '备忘录',  color: '#F5E7B7', fg: '#8C6F2E', icon: I.mem },
    { id: 'cal',     name: '日历',    color: '#FAD9A4', fg: '#8F5E22', icon: I.cal },
    { id: 'health',  name: '健康',    color: '#CDE7D2', fg: '#3F6B4D', icon: I.health },
    { id: 'fav',     name: '收藏',    color: '#F5CFD7', fg: '#8A3F53', icon: I.fav },
    { id: 'todo',    name: '待办',    color: '#E4DCF5', fg: '#584A6E', icon: I.todo },
    { id: 'order',   name: '订单',    color: '#FFD1A3', fg: '#8D5219', icon: I.order },
    { id: 'money',   name: '钱包',    color: '#DBE9D6', fg: '#406652', icon: I.money },
    { id: 'web',     name: '浏览器',  color: '#D5DDE8', fg: '#4C5566', icon: I.web },
    { id: 'mail',    name: '信箱',    color: '#F9D8DF', fg: '#8B404D', icon: I.mail },
    { id: 'clock',   name: '时钟',    color: '#D9D4E4', fg: '#4C4263', icon: I.clock },
    { id: 'phone',   name: '通话',    color: '#C9E2CD', fg: '#395F46', icon: I.phone },
    { id: 'chat',    name: '传讯',    color: '#F5D3DC', fg: '#6B4651', icon: I.chat },
    { id: 'settings',name: '设置',    color: '#DEDCE5', fg: '#4E4A5E', icon: I.gear }
  ];

  var wallPresets = [
    { id: 'ocean', name: '海边日落', css: 'linear-gradient(160deg,#FCE3D3 0%,#E9D7ED 48%,#CDE3F5 100%)' },
    { id: 'night', name: '深夜月光', css: 'linear-gradient(160deg,#2B2638 0%,#3F3A52 55%,#4A4060 100%)' },
    { id: 'green', name: '森林清晨', css: 'linear-gradient(160deg,#E5F2E1 0%,#D0E6D4 55%,#B9D9C3 100%)' }
  ];

  /* ========== 根 ========== */
  var root, st, data;
  var STYLE_ID = 'mj-phone-style';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = [
      '#mj-phone{position:fixed;inset:0;z-index:99990;display:none;color:#2B2A2E;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased;}',
      '#mj-phone.show{display:flex;align-items:center;justify-content:center;background:rgba(30,28,40,.32);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}',
      '#mj-phone *{box-sizing:border-box;}',
      '#mj-phone .mj-phone{position:relative;width:380px;height:780px;border-radius:42px;background:#1F1F24;padding:10px;box-shadow:0 30px 80px rgba(30,28,40,.45),0 1px 0 rgba(255,255,255,.12) inset;}',
      '#mj-phone .mj-screen{position:relative;width:100%;height:100%;border-radius:32px;overflow:hidden;display:flex;flex-direction:column;color:var(--mj-ink,#2B2A2E);background:linear-gradient(160deg,#FCE3D3 0%,#E9D7ED 48%,#CDE3F5 100%);}',
      '#mj-phone .mj-screen[data-theme="night"]{--mj-ink:#F4F2EF;--mj-ink-2:#B9B5BC;--mj-glass:rgba(40,36,50,.55);background:linear-gradient(160deg,#2B2638 0%,#3F3A52 55%,#4A4060 100%);}',
      '#mj-phone .mj-screen[data-theme="day"]{--mj-ink:#2B2A2E;--mj-ink-2:#6E6A70;--mj-glass:rgba(255,255,255,.7);}',
      '#mj-phone .mj-status{flex-shrink:0;height:34px;display:flex;justify-content:space-between;align-items:center;padding:0 20px;font-size:12px;font-weight:600;color:var(--mj-ink);}',
      '#mj-phone .mj-status .ri{letter-spacing:.1em;}',
      '#mj-phone .mj-body{flex:1;min-height:0;overflow:hidden;position:relative;}',
      '#mj-phone .mj-home{position:absolute;inset:0;padding:14px 16px 18px;display:flex;flex-direction:column;gap:10px;}',
      '#mj-phone .mj-lock{position:absolute;inset:0;background:rgba(20,18,28,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;gap:14px;padding:0 24px;}',
      '#mj-phone .mj-lock .clock{font-size:72px;font-weight:200;letter-spacing:-2px;line-height:1;}',
      '#mj-phone .mj-lock .date{font-size:14px;color:rgba(255,255,255,.85);}',
      '#mj-phone .mj-lock .pwd-hint{font-size:12px;color:rgba(255,255,255,.7);text-align:center;margin-bottom:8px;}',
      '#mj-phone .mj-lock .dots{display:flex;gap:16px;margin:8px 0 14px;}',
      '#mj-phone .mj-lock .dots span{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.3);border:1px solid rgba(255,255,255,.5);}',
      '#mj-phone .mj-lock .dots span.f{background:#fff;}',
      '#mj-phone .mj-lock .keypad{display:grid;grid-template-columns:repeat(3,64px);gap:10px;}',
      '#mj-phone .mj-lock .key{width:64px;height:64px;border-radius:50%;border:none;background:rgba(255,255,255,.12);color:#fff;font-size:24px;font-family:inherit;cursor:pointer;}',
      '#mj-phone .mj-lock .key:active{background:rgba(255,255,255,.24);}',
      '#mj-phone .mj-lock .clear{width:64px;height:64px;border-radius:32px;border:none;background:transparent;color:#fff;font-size:13px;cursor:pointer;}',
      '#mj-phone .mj-grid{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;align-content:start;overflow-y:auto;}',
      '#mj-phone .mj-app{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 2px;background:transparent;border:none;cursor:pointer;}',
      '#mj-phone .mj-app:active{opacity:.8;}',
      '#mj-phone .mj-icon{width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(30,28,40,.12);}',
      '#mj-phone .mj-icon svg{width:28px;height:28px;}',
      '#mj-phone .mj-app-name{font-size:11px;color:var(--mj-ink);letter-spacing:.01em;}',
      '#mj-phone .mj-hint{flex-shrink:0;margin-top:auto;font-size:11px;color:var(--mj-ink-2);text-align:center;}',
      '#mj-phone .mj-nav{flex-shrink:0;height:34px;display:flex;align-items:center;justify-content:center;gap:20px;}',
      '#mj-phone .mj-home-bar{width:120px;height:5px;border-radius:3px;background:rgba(0,0,0,.25);}',
      '#mj-phone[data-theme="night"] .mj-home-bar{background:rgba(255,255,255,.3);}',
      '#mj-phone .mj-page{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--mj-glass);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);}',
      '#mj-phone .mj-page-head{flex-shrink:0;height:44px;display:flex;align-items:center;padding:0 8px;gap:6px;border-bottom:1px solid rgba(0,0,0,.04);}',
      '#mj-phone .mj-screen[data-theme="night"] .mj-page-head{border-bottom-color:rgba(255,255,255,.08);}',
      '#mj-phone .mj-back{width:36px;height:36px;border:none;background:transparent;color:var(--mj-ink);font-size:24px;cursor:pointer;}',
      '#mj-phone .mj-page-title{flex:1;font-size:16px;font-weight:600;color:var(--mj-ink);}',
      '#mj-phone .mj-right-btn{border:none;background:transparent;color:#E8AAB9;font-size:14px;cursor:pointer;}',
      '#mj-phone .mj-page-body{flex:1;min-height:0;overflow-y:auto;padding:10px 14px 24px;}',
      '#mj-phone .mj-card{background:var(--mj-glass);border:1px solid rgba(255,255,255,.55);border-radius:18px;padding:12px;margin-bottom:10px;}',
      '#mj-phone .mj-screen[data-theme="night"] .mj-card{border-color:rgba(255,255,255,.1);}',
      '#mj-phone .mj-row{display:flex;gap:8px;align-items:center;padding:8px 10px;border-bottom:1px solid rgba(0,0,0,.05);cursor:pointer;}',
      '#mj-phone .mj-screen[data-theme="night"] .mj-row{border-bottom-color:rgba(255,255,255,.06);}',
      '#mj-phone .mj-row:last-child{border-bottom:none;}',
      '#mj-phone .mj-row:active{background:rgba(232,170,185,.1);}',
      '#mj-phone .mj-row-big{padding:12px 10px;}',
      '#mj-phone .mj-row .nm{flex:1;min-width:0;color:var(--mj-ink);}',
      '#mj-phone .mj-row .sub{font-size:12px;color:var(--mj-ink-2);margin-top:2px;}',
      '#mj-phone .mj-row .r{color:var(--mj-ink-2);font-size:12px;}',
      '#mj-phone .mj-blur{filter:blur(8px);user-select:none;}',
      '#mj-phone .mj-chip{padding:4px 9px;border-radius:10px;font-size:11px;background:rgba(255,255,255,.7);color:#8A5B65;border:1px solid rgba(255,255,255,.9);}',
      '#mj-phone .mj-screen[data-theme="night"] .mj-chip{background:rgba(255,255,255,.12);color:#F5E7EC;border-color:rgba(255,255,255,.15);}',
      '#mj-phone .mj-chip.red{background:rgba(232,170,185,.3);color:#8A3F53;border-color:rgba(232,170,185,.4);}',
      '#mj-phone .mj-btn{border:none;background:linear-gradient(135deg,#F5D3DC,#E8AAB9);color:#6B4651;font-size:14px;font-weight:600;padding:12px;border-radius:18px;cursor:pointer;margin-top:8px;font-family:inherit;}',
      '#mj-phone .mj-btn.ghost{background:rgba(255,255,255,.55);border:1px solid rgba(255,255,255,.75);color:#6E6A70;box-shadow:none;font-weight:500;}',
      '#mj-phone .mj-input{width:100%;border:1px solid rgba(0,0,0,.08);background:rgba(255,255,255,.75);border-radius:12px;padding:10px;font-size:14px;color:var(--mj-ink);font-family:inherit;outline:none;margin-bottom:8px;}',
      '#mj-phone .mj-screen[data-theme="night"] .mj-input{border-color:rgba(255,255,255,.15);background:rgba(255,255,255,.08);color:#F4F2EF;}',
      '#mj-phone textarea.mj-input{min-height:80px;resize:vertical;}',
      '#mj-phone .mj-empty{text-align:center;padding:28px;color:var(--mj-ink-2);font-size:13px;}',
      '#mj-phone .mj-seg{display:flex;background:rgba(255,255,255,.55);border-radius:12px;padding:3px;gap:2px;margin:4px 0 10px;}',
      '#mj-phone .mj-seg button{flex:1;border:none;background:transparent;color:var(--mj-ink-2);font-size:13px;padding:7px;border-radius:10px;cursor:pointer;font-family:inherit;}',
      '#mj-phone .mj-seg button.on{background:#fff;color:#6B4651;font-weight:600;box-shadow:0 2px 8px rgba(30,28,40,.08);}',
      '#mj-phone .mj-screen[data-theme="night"] .mj-seg{background:rgba(255,255,255,.1);}',
      '#mj-phone .mj-switch{display:flex;align-items:center;justify-content:space-between;padding:10px 0;}',
      '#mj-phone .mj-switch b{font-size:14px;color:var(--mj-ink);font-weight:500;}',
      '#mj-phone .mj-switch span{font-size:12px;color:var(--mj-ink-2);}',
      '#mj-phone input[type="checkbox"].mj-switch{display:none;}',
      '#mj-phone .mj-sw{position:relative;width:42px;height:24px;border-radius:14px;background:rgba(0,0,0,.12);cursor:pointer;}',
      '#mj-phone .mj-sw::after{content:"";position:absolute;left:2px;top:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(30,28,40,.2);transition:transform .18s;}',
      '#mj-phone .mj-sw.on{background:#E8AAB9;}',
      '#mj-phone .mj-sw.on::after{transform:translateX(18px);}',
      '#mj-phone .mj-ring{width:110px;height:110px;margin:0 auto;position:relative;}',
      '#mj-phone .mj-ring svg{width:110px;height:110px;transform:rotate(-90deg);}',
      '#mj-phone .mj-ring circle{fill:none;stroke-width:8;}',
      '#mj-phone .mj-ring .bg{stroke:rgba(0,0,0,.08);}',
      '#mj-phone .mj-screen[data-theme="night"] .mj-ring .bg{stroke:rgba(255,255,255,.1);}',
      '#mj-phone .mj-ring .fg{stroke:#E8AAB9;stroke-linecap:round;}',
      '#mj-phone .mj-ring .num{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--mj-ink);}',
      '#mj-phone .mj-ring .num b{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums;}',
      '#mj-phone .mj-ring .num span{font-size:10px;color:var(--mj-ink-2);}',
      '#mj-phone .mj-dateh{display:flex;justify-content:space-between;align-items:center;padding:4px 4px 8px;}',
      '#mj-phone .mj-dateh .cur{font-size:18px;font-weight:600;color:var(--mj-ink);}',
      '#mj-phone .mj-dateh button{width:30px;height:30px;border:none;background:transparent;color:var(--mj-ink);font-size:18px;cursor:pointer;}',
      '#mj-phone .mj-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;}',
      '#mj-phone .mj-cal-grid .d{aspect-ratio:1;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;color:var(--mj-ink);cursor:pointer;position:relative;}',
      '#mj-phone .mj-cal-grid .d.disabled{opacity:.35;}',
      '#mj-phone .mj-cal-grid .d.week{color:var(--mj-ink-2);font-size:10px;aspect-ratio:auto;height:22px;cursor:default;}',
      '#mj-phone .mj-cal-grid .d.on{background:#E8AAB9;color:#fff;font-weight:700;}',
      '#mj-phone .mj-cal-grid .d.today{box-shadow:inset 0 0 0 2px #E8AAB9;}',
      '#mj-phone .mj-cal-grid .d .dot{width:5px;height:5px;border-radius:50%;background:#E8AAB9;margin-top:1px;}',
      '#mj-phone .mj-alarm-row{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid rgba(0,0,0,.05);}',
      '#mj-phone .mj-alarm-row:last-child{border-bottom:none;}',
      '#mj-phone .mj-alarm-row .tm{font-size:28px;font-weight:200;font-variant-numeric:tabular-nums;color:var(--mj-ink);width:80px;}',
      '#mj-phone .mj-alarm-row .info{flex:1;min-width:0;}',
      '#mj-phone .mj-alarm-row .info b{display:block;font-size:14px;color:var(--mj-ink);font-weight:500;}',
      '#mj-phone .mj-alarm-row .info span{font-size:11px;color:var(--mj-ink-2);}',
      '#mj-phone .mj-chat-bubble{display:flex;gap:8px;margin-bottom:8px;}',
      '#mj-phone .mj-chat-bubble.me{justify-content:flex-end;}',
      '#mj-phone .mj-chat-bubble .b{max-width:70%;padding:10px 14px;border-radius:16px;font-size:14px;line-height:1.5;color:#2B2A2E;background:#fff;box-shadow:0 2px 8px rgba(30,28,40,.06);}',
      '#mj-phone .mj-chat-bubble.me .b{background:linear-gradient(135deg,#F5D3DC,#E8AAB9);color:#6B4651;}',
      '#mj-phone .mj-chat-input{display:flex;gap:8px;padding:8px 0;}',
      '#mj-phone .mj-chat-input input{flex:1;border:1px solid rgba(0,0,0,.08);background:rgba(255,255,255,.8);border-radius:18px;padding:10px 14px;font-size:14px;color:var(--mj-ink);font-family:inherit;outline:none;}',
      '#mj-phone .mj-chat-input button{border:none;background:linear-gradient(135deg,#F5D3DC,#E8AAB9);color:#6B4651;font-size:13px;font-weight:600;padding:0 18px;border-radius:18px;cursor:pointer;font-family:inherit;}',
      '#mj-phone .mj-loading{display:inline-block;width:12px;height:12px;border:2px solid rgba(107,70,81,.3);border-top-color:#E8AAB9;border-radius:50%;animation:mjspin .8s linear infinite;}',
      '@keyframes mjspin{to{transform:rotate(360deg)}}',
      '#mj-phone .mj-delete-btn{border:none;background:transparent;color:#B5766F;font-size:12px;cursor:pointer;padding:4px;}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ========== 根构造 ========== */
  function buildRoot() {
    root = document.createElement('div');
    root.id = 'mj-phone';
    root.innerHTML =
      '<div class="mj-phone">' +
        '<div class="mj-screen" data-theme="' + data.theme + '">' +
          '<div class="mj-status" id="mj-status">' +
            '<span id="mj-time">--:--</span>' +
            '<span class="ri">MJ 5G 100%</span>' +
          '</div>' +
          '<div class="mj-body" id="mj-body"></div>' +
          '<div class="mj-nav"><div class="mj-home-bar"></div></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    bind();
  }

  function bind() {
    // Android WebView 某些版本 button 的 click 不派发 → touchstart 兜底；
    // 但 touchstart 之后 click 又来一次 → 用 flag 保证"同一次触摸只处理一次"。
    var lastHandleAt = 0;
    var lastHandleX = -1, lastHandleY = -1;
    function tryHandle(ev) {
      if (!ev || !ev.target) return;
      var t = ev.target;
      while (t && t !== root && !(t.getAttribute && (
        t.getAttribute('data-key') || t.getAttribute('data-app') ||
        t.getAttribute('data-mj-act') || t.getAttribute('data-mj-row') ||
        t.getAttribute('data-remove') || t.getAttribute('data-day')
      ))) t = t.parentNode;
      if (!t || t === root) {
        if (ev.target === root) close();
        return;
      }
      // 同一组触摸坐标 + 400ms 内，视为同一次交互（touchstart + 合成 click）
      var now = Date.now();
      var firstTouch = (ev.touches && ev.touches[0]) ? ev.touches[0] : null;
      var x = firstTouch ? firstTouch.clientX : (ev.clientX || 0);
      var y = firstTouch ? firstTouch.clientY : (ev.clientY || 0);
      if (now - lastHandleAt < 500 && Math.abs(x - lastHandleX) < 12 && Math.abs(y - lastHandleY) < 12) {
        return; // 同一次 → 跳过（避免双触发）
      }
      lastHandleAt = now; lastHandleX = x; lastHandleY = y;
      if (ev.preventDefault) { try { ev.preventDefault(); } catch (e) {} }
      onClick({ target: t });
    }
    root.addEventListener('touchstart', tryHandle, { passive: false });
    root.addEventListener('click', tryHandle);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onChange);
    root.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  /* ========== 状态栏 ========== */
  function tickStatus() {
    if (!root) return;
    var el = root.querySelector('#mj-time');
    if (el) el.textContent = fmtClock(new Date());
  }
  function fmtClock(d) {
    var h = d.getHours(), m = d.getMinutes();
    if (data.timeFmt === 12) {
      var p = h >= 12 ? '下午' : '上午';
      h = ((h + 11) % 12) + 1;
      return p + ' ' + pad(h) + ':' + pad(m);
    }
    return pad(h) + ':' + pad(m);
  }

  /* ========== 打开 / 关闭 ========== */
  function open() {
    // 每次进入重新读真实名字，不要硬编码
    MJ_NAME = realMJName();
    data = load();
    var alwaysOk = localStorage.getItem('mj_phone_approved_v1') === '1';
    st = { view: alwaysOk ? 'home' : 'ask', back: null };
    injectStyle();
    if (!root) buildRoot();
    else root.querySelector('.mj-screen').setAttribute('data-theme', data.theme);
    refreshWallpaper();
    tickStatus(); setInterval(tickStatus, 30000);
    // 扫信封投递过来的信
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k) continue;
        if (k.indexOf(INBOX_KEY) === 0 || k.indexOf('zy_envelope') === 0) {
          try {
            var raw = localStorage.getItem(k);
            if (!raw) continue;
            var arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
              arr.forEach(function (m) {
                if (!m || !m.id) return;
                var exists = data.inbox.some(function (x) { return x.id === m.id; });
                if (!exists) {
                  data.inbox.push({
                    id: m.id, title: m.title || '', body: m.body || m.content || '',
                    from: m.from || '学长', to: 'MJ', date: m.date || ds(new Date()), at: m.at || ts(), read: false
                  });
                }
              });
            }
          } catch (e) {}
        }
      }
    } catch (e) {}
    save();
    root.classList.add('show');
    document.body.style.overflow = 'hidden';
    render();
  }
  function close() {
    if (root) root.classList.remove('show');
    document.body.style.overflow = '';
  }

  function refreshWallpaper() {
    var screen = root.querySelector('.mj-screen');
    if (!screen) return;
    if (data.wallUrl) {
      screen.style.background = 'linear-gradient(160deg,rgba(255,255,255,.18),rgba(255,255,255,.05)),url(' + data.wallUrl + ') center/cover';
    } else {
      var preset = wallPresets.find(function (w) { return w.id === (data.wallpaper || 'ocean'); });
      screen.style.background = preset ? preset.css : wallPresets[0].css;
    }
  }

  /* ========== 渲染入口 ========== */
  function render() {
    if (!root) return;
    var body = root.querySelector('#mj-body');
    if (st.view === 'ask') { body.innerHTML = askHTML(); return; }
    if (st.view === 'home') { body.innerHTML = homeHTML(); return; }
    body.innerHTML = pageHTML(st.view);
  }

  /* ========== 查手机申请 ========== */
  var MJ_APPROVE_TEXTS_RAW = [
    '你想看就看嘛，我又没藏什么～',
    '好啦好啦，给你看，别笑我备忘录太碎碎念哦',
    '哼... 那只能看三分钟！',
    '行吧，反正你是你，看就看呗',
    '真的要查岗嘛 (｡ò ∀ ó｡) 好啦给你看',
    '好啦好啦，进来吧进来吧～'
  ];
  var MJ_DENY_TEXTS_RAW = [
    '不要啦不要啦！里面有我偷偷写的小情书 (｡-_-｡)',
    '今天不准看！下次再说嘛！',
    '呜呜呜你好凶，我怕怕 (；ω；)',
    '不行！我今天想当个独立女性～',
    '你要是看我手机，那我也要看你的！'
  ];
  function MJ_APPROVE_TEXTS() { return MJ_APPROVE_TEXTS_RAW.map(function (s) { return MJ_NAME + '：' + s; }); }
  function MJ_DENY_TEXTS() { return MJ_DENY_TEXTS_RAW.map(function (s) { return MJ_NAME + '：' + s; }); }

  function askHTML() {
    var now = new Date();
    return '<div class="mj-lock" style="background:rgba(20,18,28,.45);">' +
      '<div style="font-size:11px;color:rgba(255,255,255,.65);letter-spacing:.08em;">' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + '</div>' +
      '<div style="font-size:14px;color:#fff;margin-top:4px;opacity:.9">向 ' + esc(MJ_NAME) + ' 发送了一条查手机申请</div>' +
      '<div style="margin:22px 0 10px;display:flex;flex-direction:column;gap:12px;align-items:center;">' +
        '<div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#F5D3DC,#E8AAB9);display:grid;place-items:center;color:#6B4651;font:600 18px/1 sans-serif;box-shadow:0 10px 26px rgba(232,170,185,.35)">' + esc(MJ_NAME.slice(0, 1)) + '</div>' +
        '<div style="background:rgba(255,255,255,.18);backdrop-filter:blur(10px);border-radius:20px;padding:12px 16px;max-width:250px;color:#fff;font-size:13px;line-height:1.6;border:1px solid rgba(255,255,255,.25);text-align:center;">' +
          esc(MJ_NAME) + '：嗯... 你真的要看我手机嘛<br><span style="opacity:.65;font-size:11px;">等我确认一下哦</span>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;gap:12px;width:100%;padding:0 10px;margin-top:8px;">' +
        '<button type="button" class="mj-btn ghost" data-mj-act="mj-deny" style="flex:1;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);color:#fff;font-size:14px;">拒绝</button>' +
        '<button type="button" class="mj-btn" data-mj-act="mj-approve" style="flex:1;font-size:14px;">同意 ✦</button>' +
      '</div>' +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:14px;color:rgba(255,255,255,.75);font-size:12px;cursor:pointer;">' +
        '<input type="checkbox" id="mj-always-ok" style="accent-color:#E8AAB9;"> 以后默认同意（撒娇模式 off）</label>' +
      '<button type="button" class="mj-btn ghost" data-mj-act="mj-cancel" style="background:transparent;border:none;color:rgba(255,255,255,.5);font-size:12px;margin-top:14px;letter-spacing:.06em;">算了，今天不查了</button>' +
    '</div>';
  }

  function handleApprove() {
    var cb = root.querySelector('#mj-always-ok');
    if (cb && cb.checked) localStorage.setItem('mj_phone_approved_v1', '1');
    var list = MJ_APPROVE_TEXTS();
    toast(list[Math.floor(Math.random() * list.length)]);
    setTimeout(function () { st.view = 'home'; render(); }, 450);
  }
  function handleDeny() {
    var list = MJ_DENY_TEXTS();
    toast(list[Math.floor(Math.random() * list.length)]);
    setTimeout(function () { close(); }, 1000);
  }

  /* ========== Home ========== */
  function homeHTML() {
    return '<div class="mj-home">' +
      '<div class="mj-grid">' + DESK_APPS.map(function (a) {
        return '<button class="mj-app" data-app="' + a.id + '">' +
          '<div class="mj-icon" style="background:' + a.color + ';color:' + a.fg + ';">' + a.icon + '</div>' +
          '<div class="mj-app-name">' + a.name + '</div></button>';
      }).join('') + '</div>' +
      '<div class="mj-hint">长按 MJ 发送晚安，今天也辛苦啦</div></div>';
  }

  /* ========== onClick ========== */
  function onClick(ev) {
    var el = ev.target.closest ? ev.target.closest('[data-app],[data-key],[data-mj-act],[data-mj-row],[data-remove],[data-day]') : null;
    if (!el) {
      // 点击桌面以外的半透明遮罩 → 关闭
      if (ev.target === root) close();
      return;
    }
    var key = el.getAttribute('data-key');
    if (key !== null) return onKeypad(key);
    var app = el.getAttribute('data-app');
    if (app) return openApp(app);
    var act = el.getAttribute('data-mj-act');
    if (act) return doAct(act, el);
    var row = el.getAttribute('data-mj-row');
    if (row) return openRow(row, el);
    var rm = el.getAttribute('data-remove');
    if (rm) return removeRow(rm);
    var day = el.getAttribute('data-day');
    if (day !== null) return selectDay(day);
  }

  function onKeypad(k) {
    if (k === 'hint') { toast(localStorage.getItem(PWD_KEY + '_hint') || '想不起来就重置呗'); return; }
    if (k === 'del') { st.pendingPwd = st.pendingPwd.slice(0, -1); render(); return; }
    st.pendingPwd += k;
    if (st.pendingPwd.length === 4) {
      var saved = localStorage.getItem(PWD_KEY);
      if (!saved) { localStorage.setItem(PWD_KEY, st.pendingPwd); toast('密码已设置'); st.view = 'home'; st.pendingPwd = ''; render(); return; }
      if (saved === st.pendingPwd) { st.view = 'home'; st.pendingPwd = ''; render(); return; }
      toast('密码不对哦'); st.pendingPwd = ''; setTimeout(render, 120);
    } else render();
  }

  function openApp(id) {
    st.back = st.view;
    st.view = id;
    render();
  }
  function back() {
    if (st.back) { st.view = st.back; st.back = null; render(); }
    else { st.view = 'home'; render(); }
  }

  function doAct(act, el) {
    var parts = String(act).split(':');
    var a = parts[0], p = parts.slice(1).join(':');
    switch (st.view) {
      case 'mem':
        if (a === 'add') { data.notes.unshift({ id: uid(), title: '', body: '', date: ds(new Date()), time: nowTime() }); st.editing = data.notes[0]; st.mode = 'edit'; render(); }
        else if (a === 'save-note') { st.editing = null; st.mode = null; save(); render(); }
        else if (a === 'edit') { st.editing = data.notes.find(function (n) { return n.id === p; }); st.mode = 'edit'; render(); }
        else if (a === 'new') { st.editing = { id: uid(), title: '', body: '', date: ds(new Date()), time: nowTime() }; st.mode = 'edit'; render(); }
        else if (a === 'back') { st.editing = null; st.mode = null; render(); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'cal':
        if (a === 'prev-month' || a === 'next-month') {
          var dir = a === 'prev-month' ? -1 : 1;
          var cur = parseDS(st.selectedDay || ds(new Date()));
          cur.setMonth(cur.getMonth() + dir);
          st.selectedDay = ds(cur);
          render();
        } else if (a === 'add-cal') { openTodoSheet(); }
        else if (a === 'save-cal') { st.editingCal = null; render(); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'health':
        if (a === 'plus-water') { data.health.drinkMl = Math.min(3000, data.health.drinkMl + 250); save(); render(); }
        else if (a === 'minus-water') { data.health.drinkMl = Math.max(0, data.health.drinkMl - 250); save(); render(); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'fav':
        if (a === 'tab') { st.favTab = p; render(); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'todo':
        if (a === 'add') { openTodoSheet(); }
        else if (a === 'toggle') {
          var t = data.todos.find(function (x) { return x.id === p; }); if (!t) return;
          t.done = !t.done; save(); render();
        }
        else if (a === 'edit') { openTodoSheet(p); }
        else if (a === 'save-todo') { saveTodoSheet(); }
        else if (a === 'del-todo') {
          data.todos = data.todos.filter(function (x) { return x.id !== (st.editingTodo && st.editingTodo.id); });
          st.editingTodo = null; st.mode = null; save(); render();
        }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'mail':
        if (a === 'tab') { st.mailTab = p; render(); }
        else if (a === 'read') { var m = data.inbox.find(function (x) { return x.id === p; }); if (m) m.read = true; save(); render(); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'clock':
        if (a === 'add') { openAlarmSheet(); }
        else if (a === 'toggle') { var al = data.alarms.find(function (x) { return x.id === p; }); if (al) { al.on = !al.on; save(); render(); } }
        else if (a === 'edit') { openAlarmSheet(p); }
        else if (a === 'save-alarm') { saveAlarmSheet(); }
        else if (a === 'del-alarm') {
          data.alarms = data.alarms.filter(function (x) { return x.id !== (st.editingAlarm && st.editingAlarm.id); });
          st.editingAlarm = null; st.mode = null; save(); render();
        }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'order':
        if (a === 'blur') { data.orderBlurred = !data.orderBlurred; save(); render(); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'money':
        if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'web':
        if (a === 'add-bookmark') { data.bookmarks.unshift({ id: uid(), title: el.getAttribute('data-title') || '书签', url: el.getAttribute('data-url') || '' }); save(); render(); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'chat':
        if (a === 'send') { sendFromMJ(el.getAttribute('data-text')); }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'phone':
        if (a === 'close' || a === 'back-home') { back(); }
        break;
      case 'settings':
        if (a === 'theme') { data.theme = p; root.querySelector('.mj-screen').setAttribute('data-theme', data.theme); save(); render(); }
        else if (a === 'timefmt') { data.timeFmt = +p || 24; save(); render(); tickStatus(); }
        else if (a === 'toggle-update') { data.autoUpdateOn = !data.autoUpdateOn; save(); render(); }
        else if (a === 'save-update-time') { data.autoUpdateTime = p; save(); }
        else if (a === 'save-update-freq') { data.autoUpdateFreq = +p; save(); }
        else if (a === 'save-wall') { data.wallpaper = p; save(); refreshWallpaper(); render(); }
        else if (a === 'mj-approve') { handleApprove(); }
        else if (a === 'mj-deny') { handleDeny(); }
        else if (a === 'mj-cancel') { close(); }
        else if (a === 'mj-unapprove') {
          localStorage.removeItem('mj_phone_approved_v1');
          toast('MJ 重新启用撒娇模式了，下次进手机会问你一次');
        }
        else if (a === 'close' || a === 'back-home') { back(); }
        break;
      default:
        if (a === 'close-sheet' || a === 'close') back();
        break;
    }
  }

  function saveTodoSheet() {
    var t = st.editingTodo; if (!t) { st.mode = null; back(); return; }
    var textEl = root.querySelector('#mj-todo-text'); if (textEl) t.text = textEl.value.trim();
    var dueEl = root.querySelector('#mj-todo-due'); if (dueEl) t.due = dueEl.value;
    if (!t.text) { toast('写点什么吧'); return; }
    if (!data.todos.some(function (x) { return x.id === t.id; })) data.todos.unshift(t);
    save(); st.editingTodo = null; st.mode = null; render();
  }
  function saveAlarmSheet() {
    var a = st.editingAlarm; if (!a) { st.mode = null; back(); return; }
    var lb = root.querySelector('#mj-alarm-label'); if (lb) a.label = lb.value.trim() || '闹钟';
    if (!data.alarms.some(function (x) { return x.id === a.id; })) data.alarms.unshift(a);
    save(); st.editingAlarm = null; st.mode = null; render();
  }

  function removeRow(kind) {
    var parts = kind.split(':');
    var arr = data[parts[0]]; if (!arr) return;
    var id = parts[1];
    arr = arr.filter(function (x) { return x.id !== id; });
    data[parts[0]] = arr;
    save(); render();
  }
  function openRow(id, el) {
    var view = st.view;
    if (view === 'mail') { st.inboxDetail = id; render(); }
    else if (view === 'chat') { st.chatDetail = id; render(); }
  }
  function selectDay(day) {
    st.selectedDay = day;
    if (st.view === 'cal') { render(); }
  }

  /* ========== Pages ========== */
  function pageHTML(view) {
    var head = '<div class="mj-page-head">' +
      '<button class="mj-back" data-mj-act="back" style="grid-column:1">‹</button>' +
      '<div class="mj-page-title">' + pageTitle(view) + '</div>' +
      '<button class="mj-right-btn" data-mj-act="back" style="grid-column:3">' + (ENTR_OUT.indexOf(view) < 0 ? '返回' : '') + '</button>' +
      '</div>';
    if (view === 'home') return homeHTML();
    var body = '';
    switch (view) {
      case 'mem': body = memHTML(); break;
      case 'cal': body = calHTML(); break;
      case 'health': body = healthHTML(); break;
      case 'fav': body = favHTML(); break;
      case 'todo': body = todoHTML(); break;
      case 'order': body = orderHTML(); break;
      case 'money': body = moneyHTML(); break;
      case 'web': body = webHTML(); break;
      case 'mail': body = mailHTML(); break;
      case 'clock': body = clockHTML(); break;
      case 'phone': body = phoneHTML(); break;
      case 'chat': body = chatHTML(); break;
      case 'settings': body = settingsHTML(); break;
    }
    return head + '<div class="mj-page-body">' + body + '</div>';
  }

  function pageTitle(v) {
    var m = { mem: '备忘录', cal: '日历', health: '健康', fav: '收藏', todo: '待办', order: '订单', money: '钱包', web: '浏览器', mail: '信箱', clock: '时钟', phone: '通话', chat: '以 MJ 身份发消息', settings: '设置' };
    return m[v] || '';
  }

  /* ----- 备忘录 ----- */
  function memHTML() {
    if (st.mode === 'edit' && st.editing) {
      var n = st.editing;
      return '<input class="mj-input" placeholder="标题" value="' + esc(n.title) + '" data-mj-edit="title">' +
        '<textarea class="mj-input" placeholder="正文..." data-mj-edit="body">' + esc(n.body) + '</textarea>' +
        '<div class="mj-btn ghost" data-mj-act="back">取消</div>' +
        '<div class="mj-btn" data-mj-act="save-note" style="margin-top:8px">保存备忘录</div>';
    }
    if (st.mode === 'new' && st.editing) {
      return '<input class="mj-input" placeholder="给 MJ 写一句什么..." value="' + esc(st.editing.title) + '" data-mj-edit="title">' +
        '<textarea class="mj-input" placeholder="正文..." data-mj-edit="body">' + esc(st.editing.body) + '</textarea>' +
        '<div class="mj-btn ghost" data-mj-act="back">取消</div>' +
        '<div class="mj-btn" data-mj-act="save-note" style="margin-top:8px">保存备忘录</div>';
    }
    var list = data.notes.slice().sort(function (a, b) { return (b.date + ' ' + (b.time || '')) > (a.date + ' ' + (a.time || '')) ? 1 : -1; });
    return (list.length ? list.map(function (n) {
      return '<div class="mj-card mj-row" data-mj-act="edit:' + n.id + '">' +
        '<div class="nm"><b>' + esc(n.title || '(无标题)') + '</b>' +
          '<div class="sub">' + esc(n.body || '').slice(0, 40) + '</div></div>' +
        '<div class="r">' + fmtDate(n.date) + '</div></div>';
    }).join('') : '<div class="mj-empty">还没有备忘录，给 MJ 写一句吧</div>') +
      '<div class="mj-btn" data-mj-act="add">新建备忘录</div>';
  }

  function onInput(ev) {
    var t = ev.target;
    if (!t.getAttribute) return;
    var edit = t.getAttribute('data-mj-edit');
    if (edit && st.editing) { st.editing[edit] = t.value; }
  }
  function onChange(ev) {
    // 闹钟轮等
  }

  /* ----- 日历（MJ 自己的） ----- */
  function calHTML() {
    if (!st.selectedDay) st.selectedDay = ds(new Date());
    var sel = parseDS(st.selectedDay);
    var y = sel.getFullYear(), m = sel.getMonth();
    var first = new Date(y, m, 1);
    var last = new Date(y, m + 1, 0);
    var grid = [];
    for (var i = 0; i < first.getDay(); i++) grid.push({});
    for (var d = 1; d <= last.getDate(); d++) { grid.push({ day: d, ds: ds(new Date(y, m, d)) }); }
    var todos = data.calendar.filter(function (t) { return t.date === st.selectedDay; }).concat(
      data.todos.filter(function (t) { return t.due === st.selectedDay; }).map(function (t) { return { id: t.id, text: t.text, done: t.done, source: 'todo' }; })
    );
    return '<div class="mj-dateh"><button data-mj-act="prev-month" aria-label="上一月">‹</button><div class="cur">' + y + ' 年 ' + (m + 1) + ' 月</div><button data-mj-act="next-month" aria-label="下一月">›</button></div>' +
      '<div class="mj-cal-grid">' + ['日','一','二','三','四','五','六'].map(function (x) { return '<div class="d week">' + x + '</div>'; }).join('') +
      grid.map(function (c) {
        if (!c.day) return '<div class="d disabled"></div>';
        var has = data.calendar.some(function (t) { return t.date === c.ds; });
        var today = c.ds === ds(new Date());
        var on = c.ds === st.selectedDay;
        return '<div class="d' + (today ? ' today' : '') + (on ? ' on' : '') + '" data-day="' + c.ds + '">' + c.day + (has ? '<span class="dot"></span>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div style="height:10px"></div>' +
      (todos.length ? todos.map(function (t) {
        return '<div class="mj-row mj-row-big"><div class="nm"><b>' + esc(t.text) + '</b>' + (t.done ? ' · <span class="mj-chip red">已完成</span>' : ' <span class="mj-chip">待办</span>') + '</div></div>';
      }).join('') : '<div class="mj-empty">这天 MJ 没安排</div>') +
      '<div class="mj-btn" data-mj-act="add-cal" style="margin-top:10px">给 MJ 加个安排</div>';
  }

  /* ----- 健康 ----- */
  function healthHTML() {
    var h = data.health;
    if (h.date !== ds(new Date())) { h = { sleepMin: 0, deepMin: 0, drinkMl: 0, drinkGoal: 1600, date: ds(new Date()) }; data.health = h; save(); }
    var ratio = h.drinkGoal ? Math.min(1, h.drinkMl / h.drinkGoal) : 0;
    var circ = 2 * Math.PI * 42;
    var off = circ * (1 - ratio);
    return '<div class="mj-card mj-ring">' +
      '<svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42" style="stroke-dasharray:' + circ.toFixed(1) + ';stroke-dashoffset:' + off.toFixed(1) + '"/></svg>' +
      '<div class="num"><b>' + h.drinkMl + '</b><span>ml / ' + h.drinkGoal + ' ml</span></div></div>' +
      '<div class="mj-card"><b style="font-size:14px;color:var(--mj-ink);">睡眠</b>' +
        '<div style="margin-top:10px;display:flex;justify-content:space-between;color:var(--mj-ink-2);font-size:12px;">' +
        '<span>总时长 <b style="color:var(--mj-ink);font-weight:600;">' + Math.floor(h.sleepMin / 60) + 'h ' + (h.sleepMin % 60) + 'm</b></span>' +
        '<span>深睡 <b style="color:var(--mj-ink);font-weight:600;">' + Math.floor(h.deepMin / 60) + 'h ' + (h.deepMin % 60) + 'm</b></span></div></div>' +
      '<div class="mj-btn" data-mj-act="plus-water">+250 ml 喝水</div>' +
      '<div class="mj-btn ghost" data-mj-act="minus-water" style="margin-top:8px">− 减少 250 ml</div>' +
      '<div class="mj-empty" style="margin-top:14px;">睡眠数据由健康 App 同步</div>';
  }

  /* ----- 收藏 ----- */
  function favHTML() {
    var tab = st.favTab || 'chat';
    return '<div class="mj-seg">' +
      '<button class="' + (tab === 'chat' ? 'on' : '') + '" data-mj-act="tab:chat">聊天收藏</button>' +
      '<button class="' + (tab === 'mail' ? 'on' : '') + '" data-mj-act="tab:mail">信件收藏</button>' +
      '</div>' +
      (tab === 'chat' ? chatFavList() : mailFavList());
  }
  function chatFavList() {
    if (!data.favChats.length) return '<div class="mj-empty">MJ 还没有收藏过聊天</div>';
    return data.favChats.map(function (c) {
      return '<div class="mj-card"><div class="nm"><b>' + esc(c.text || '') + '</b></div><div class="sub">收藏于 ' + (c.date ? fmtDate(c.date) : '') + '</div></div>';
    }).join('');
  }
  function mailFavList() {
    if (!data.favMails.length) return '<div class="mj-empty">MJ 还没有收藏过信件</div>';
    return data.favMails.map(function (m) {
      return '<div class="mj-card"><div class="nm"><b>' + esc(m.title || '') + '</b></div><div class="sub">' + esc(m.body || '').slice(0, 60) + '</div></div>';
    }).join('');
  }

  /* ----- 待办 ----- */
  function todoHTML() {
    if (st.editingTodo) return todoEditHTML();
    return (data.todos.length ? data.todos.map(function (t) {
      return '<div class="mj-row mj-row-big">' +
        '<div class="nm"><input type="checkbox"' + (t.done ? ' checked' : '') + ' onchange="return false">' + (t.done ? '<span style="text-decoration:line-through;color:var(--mj-ink-2)">' + esc(t.text) + '</span>' : '<b>' + esc(t.text) + '</b>') + (t.due ? ' <span class="mj-chip">' + fmtDate(t.due) + '</span>' : '') + '</div>' +
        '<div class="r"><button class="mj-delete-btn" data-mj-act="edit:' + t.id + '">编辑</button>' +
        '<button class="mj-delete-btn" data-mj-act="del:' + t.id + '">删除</button></div></div>';
    }).join('') : '<div class="mj-empty">MJ 暂时没什么要做的</div>') +
      '<div class="mj-btn" data-mj-act="add" style="margin-top:10px">给 MJ 加个待办</div>';
  }
  function todoEditHTML() {
    var t = st.editingTodo;
    return '<input class="mj-input" id="mj-todo-text" value="' + esc(t.text || '') + '" placeholder="要做什么...">' +
      '<input class="mj-input" id="mj-todo-due" type="date" value="' + (t.due || ds(new Date())) + '">' +
      '<label class="mj-switch"><b>已完成</b><span class="mj-sw' + (t.done ? ' on' : '') + '"></span><input type="checkbox" onchange="return false"></label>' +
      '<div class="mj-btn ghost" data-mj-act="back">取消</div>' +
      '<div class="mj-btn" data-mj-act="save-todo" style="margin-top:8px">保存</div>' +
      (data.todos.some(function (x) { return x.id === t.id; }) ? '<div class="mj-btn ghost" data-mj-act="del-todo" style="background:rgba(181,118,111,.12);color:#B5766F;margin-top:8px">删除</div>' : '');
  }
  function openTodoSheet(id) {
    if (id) {
      var t = data.todos.find(function (x) { return x.id === id; });
      if (t) st.editingTodo = JSON.parse(JSON.stringify(t));
      else st.editingTodo = { id: id, text: '', done: false, due: ds(new Date()) };
    } else {
      st.editingTodo = { id: uid(), text: '', done: false, due: ds(new Date()) };
    }
    st.mode = 'todo';
    render();
  }

  /* ----- 订单 ----- */
  function orderHTML() {
    return '<div class="mj-card mj-switch"><b>隐私模式</b><span class="mj-sw' + (data.orderBlurred ? ' on' : '') + '" data-mj-act="blur"></span></div>' +
      (data.orders.length ? data.orders.map(function (o) {
        var hide = data.orderBlurred && o.blurred;
        return '<div class="mj-row mj-row-big">' +
          '<div class="nm"><b class="' + (hide ? 'mj-blur' : '') + '">' + esc(o.name) + '</b>' +
          '<div class="sub"><span class="' + (hide ? 'mj-blur' : '') + '">' + (o.date ? fmtDate(ds(new Date(o.date))) + ' ' : '') + o.price + ' 商城余额</span></div></div>' +
          '<div class="r"><span class="mj-chip">商城</span></div></div>';
      }).join('') : '<div class="mj-empty">还没有订单</div>') +
      '<div class="mj-empty" style="margin-top:10px;color:#8A3F53;">有些订单 MJ 不想让你看见</div>';
  }

  /* ----- 钱包 ----- */
  function moneyHTML() {
    var balance = data.wallet.balance;
    var flows = data.wallet.flows.slice().sort(function (a, b) { return b.at - a.at; });
    var totalIn = 0;
    flows.forEach(function (f) { if (f.kind === 'send_gift') totalIn += f.amount; });
    return '<div class="mj-card" style="text-align:center;background:linear-gradient(135deg,#F5D3DC,#E8AAB9);color:#fff;box-shadow:0 10px 28px rgba(232,170,185,.28);">' +
      '<div style="font-size:13px;opacity:.85">商城余额</div>' +
      '<b style="display:block;font-size:34px;font-weight:600;font-variant-numeric:tabular-nums;">' + balance + '</b></div>' +
      '<div class="mj-card"><b style="font-size:14px;color:var(--mj-ink);">往来记录</b>' +
      (flows.length ? flows.map(function (f) {
        var label = f.kind === 'send_gift' ? (f.gotByUser ? '发给你的红包' : '收到你的红包') : '其他';
        return '<div class="mj-row"><div class="nm"><b>' + label + '</b>' +
          '<div class="sub">' + (f.at ? fmtDate(ds(new Date(f.at))) : '') + ' · ' + (f.status === 'pending' ? '待领取' : (f.status === 'received' ? '已领取' : '')) + '</div></div>' +
          '<div class="r">+' + f.amount + '</div></div>';
      }).join('') : '<div class="mj-empty">还没有往来</div>') + '</div>';
  }

  /* ----- 浏览器 ----- */
  function webHTML() {
    return '<div class="mj-card"><div class="mj-seg"><button class="on" data-mj-act="tab:bookmarks">书签</button><button data-mj-act="tab:history">记录</button></div>' +
      (st.favTab !== 'history' ?
        (data.bookmarks.length ? data.bookmarks.map(function (b) {
          return '<div class="mj-row"><div class="nm"><b>' + esc(b.title) + '</b><div class="sub">' + esc(b.url) + '</div></div>' +
            '<div class="r"><button class="mj-delete-btn" data-remove="bookmarks:' + b.id + '">移除</button></div></div>';
        }).join('') : '<div class="mj-empty">还没有书签</div>') :
        (data.history.length ? data.history.map(function (h) {
          return '<div class="mj-row"><div class="nm"><b>' + esc(h.title) + '</b><div class="sub">' + esc(h.url) + '</div></div>' +
            '<div class="r"><button class="mj-delete-btn" data-remove="history:' + h.id + '">移除</button></div></div>';
        }).join('') : '<div class="mj-empty">还没有浏览记录</div>')) +
      '</div>';
  }

  /* ----- 信箱 ----- */
  function mailHTML() {
    var tab = st.mailTab || 'in';
    if (st.inboxDetail) {
      var m = data.inbox.find(function (x) { return x.id === st.inboxDetail; });
      if (!m) { st.inboxDetail = null; return mailHTML(); }
      return '<button class="mj-back" data-mj-act="close" style="margin:4px 0 0 -8px">‹ 返回</button>' +
        '<div class="mj-card"><div class="nm"><b style="font-size:15px">' + esc(m.title) + '</b>' +
          '<div class="sub">' + esc(m.from) + ' · ' + (m.date ? fmtDate(m.date) : '') + '</div></div></div>' +
        '<div class="mj-card">' + (m.body || m.content || '') + '</div>';
    }
    return '<div class="mj-seg">' +
      '<button class="' + (tab === 'in' ? 'on' : '') + '" data-mj-act="tab:in">收件箱</button>' +
      '<button class="' + (tab === 'out' ? 'on' : '') + '" data-mj-act="tab:out">已寄出</button></div>' +
      (tab === 'in' ? (data.inbox.length ? data.inbox.map(function (m) {
        return '<div class="mj-row mj-row-big" data-mj-row="' + m.id + '">' +
          '<div class="nm"><b>' + esc(m.title || '(无标题)') + '</b>' +
          '<div class="sub">' + esc(m.from) + ' 写给 ' + esc(m.to) + (m.read ? '' : ' · <span class="mj-chip red">未读</span>') + '</div></div>' +
          '<div class="r">' + fmtDate(m.date || ds(new Date(m.at || ts()))) + '</div></div>';
      }).join('') : '<div class="mj-empty">还没有收到信</div>') :
      (data.sent.length ? data.sent.map(function (m) {
        return '<div class="mj-row mj-row-big"><div class="nm"><b>' + esc(m.title) + '</b><div class="sub">写给 ' + esc(m.to) + '</div></div><div class="r">' + fmtDate(m.date) + '</div></div>';
      }).join('') : '<div class="mj-empty">MJ 还没有寄过信</div>'));
  }

  /* ----- 时钟 ----- */
  function clockHTML() {
    if (st.editingAlarm) return alarmEditHTML();
    return (data.alarms.length ? data.alarms.map(function (a) {
      return '<div class="mj-alarm-row">' +
        '<div class="tm">' + pad(a.h) + ':' + pad(a.m) + '</div>' +
        '<div class="info"><b>' + esc(a.label) + '</b><span>' + (a.on ? '已开启' : '已关闭') + '</span></div>' +
        '<div class="mj-sw' + (a.on ? ' on' : '') + '" data-mj-act="toggle:' + a.id + '"></div></div>';
    }).join('') : '<div class="mj-empty">还没有闹钟</div>') +
      '<div class="mj-btn" data-mj-act="add" style="margin-top:10px">给 MJ 加个闹钟</div>';
  }
  function alarmEditHTML() {
    var a = st.editingAlarm;
    return '<div class="mj-input" style="text-align:center;padding:16px">' + pad(a.h) + ' : ' + pad(a.m) + '</div>' +
      '<input class="mj-input" id="mj-alarm-label" value="' + esc(a.label) + '" placeholder="闹钟标签">' +
      '<div class="mj-btn ghost" data-mj-act="back">取消</div>' +
      '<div class="mj-btn" data-mj-act="save-alarm" style="margin-top:8px">保存</div>';
  }
  function openAlarmSheet(id) {
    if (id) {
      var a = data.alarms.find(function (x) { return x.id === id; });
      if (a) st.editingAlarm = JSON.parse(JSON.stringify(a));
    } else st.editingAlarm = { id: uid(), h: 8, m: 0, label: '闹钟', on: true };
    st.mode = 'alarm';
    render();
  }

  /* ----- 通话 ----- */
  function phoneHTML() {
    if (!data.calls.length) return '<div class="mj-empty">还没有通话记录</div>';
    return data.calls.map(function (c) {
      var label = c.state === 'outgoing' ? '呼出' : (c.state === 'incoming' ? '呼入' : c.state === 'connected' ? '已接通' : '已取消');
      var dur = c.state === 'connected' ? ' · ' + fmtTime(c.durMs || 0) : '';
      var chip = c.state === 'connected' ? 'mj-chip' : (c.state === 'incoming' || c.state === 'canceled' ? 'mj-chip red' : '');
      return '<div class="mj-row mj-row-big"><div class="nm"><b>' + esc(c.name) + '</b>' +
        '<div class="sub">' + fmtDate(ds(new Date(c.time || ts()))) + ' · ' + fmtClock(new Date(c.time || ts())) + dur + '</div></div>' +
        '<div class="r"><span class="' + chip + '">' + label + '</span></div></div>';
    }).join('');
  }

  /* ----- 以 MJ 身份发消息 ----- */
  function chatHTML() {
    var list = data.chatLog.slice(-60);
    return '<div class="mj-card">' +
      '<div class="mj-row mj-row-big" style="background:rgba(255,255,255,.7);border-radius:16px;cursor:default"><div class="nm"><b style="font-size:14px">' + MJ_NAME + '</b><div class="sub">梦角现在收到的消息，看起来是你发的，其实是我自己说的</div></div></div></div>' +
      '<div style="max-height:360px;overflow-y:auto;padding:4px 0">' + (list.length ? list.map(function (m) {
        var cls = m.from === 'mj' ? '' : 'me';
        var label = m.from === 'mj' ? MJ_NAME : '梦角（你）';
        return '<div class="mj-chat-bubble ' + cls + '"><div class="b"><b style="display:block;font-size:11px;opacity:.6;margin-bottom:3px">' + label + '</b>' + esc(m.text) + '</div></div>';
      }).join('') : '<div class="mj-empty">还没有消息，试试给自己发一条～</div>') + '</div>' +
      '<div class="mj-chat-input"><input id="mj-chat-text" placeholder="以 ' + MJ_NAME + ' 的身份说点什么..." autocomplete="off">' +
      '<button data-mj-act="send">发送</button></div>';
  }

  var _sending = false;
  function sendFromMJ(txt) {
    var inputEl = root.querySelector('#mj-chat-text');
    if (!txt && inputEl) txt = inputEl.value.trim();
    if (!txt) return;
    data.chatLog.push({ id: uid(), text: txt, from: 'mj', at: ts() });
    if (inputEl) inputEl.value = '';
    save(); render();
    if (_sending) return;
    _sending = true;
    // 用 MJ 的人设生成一条 AI 回复，让对话活起来
    try {
      var cfg = window.AIService ? window.AIService.getConfig() : null;
      if (cfg && cfg.apiKey && cfg.enabled) {
        Promise.resolve(window.AIService.chatCompletion([
          { role: 'system', content: getMJPersona() + '\n\n【最新事件】刚才用' + userNick() + '的手机给自己发了一条："' + txt + '"。请继续以' + MJ_NAME + '的身份回应这条消息，简短 1-3 句。' },
          { role: 'user', content: txt }
        ])).then(function (text) {
          data.chatLog.push({ id: uid(), text: (text || '').trim() || '好呀~', from: 'me', at: ts() });
          save(); render();
        }).catch(function () { fallbackReply(); });
      } else fallbackReply();
    } catch (e) { fallbackReply(); }
    _sending = false;
  }

  function fallbackReply() {
    var pools = [
      '哼哼，就知道你会这么说～',
      userNick() + '今天有没有想我呀',
      '嘻嘻，我也喜欢你',
      '那你打算怎么补偿我嘛',
      '好嘛好嘛，听你的'
    ];
    data.chatLog.push({ id: uid(), text: pools[Math.floor(Math.random() * pools.length)], from: 'me', at: ts() });
    save(); render();
  }

  /* ----- 设置 ----- */
  function settingsHTML() {
    return '<div class="mj-card"><b style="font-size:14px;color:var(--mj-ink);">主题</b>' +
      '<div class="mj-seg" style="margin-top:8px">' +
      '<button class="' + (data.theme === 'day' ? 'on' : '') + '" data-mj-act="theme:day">白日</button>' +
      '<button class="' + (data.theme === 'night' ? 'on' : '') + '" data-mj-act="theme:night">月夜</button></div></div>' +

      '<div class="mj-card"><b style="font-size:14px;color:var(--mj-ink);">壁纸</b>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
      wallPresets.map(function (w) {
        return '<button class="mj-chip' + (data.wallpaper === w.id ? ' red' : '') + '" data-mj-act="save-wall:' + w.id + '" style="margin:0;padding:6px 10px">' + w.name + '</button>';
      }).join('') + '</div></div>' +

      '<div class="mj-card"><b style="font-size:14px;color:var(--mj-ink);">时间格式</b>' +
      '<div class="mj-seg" style="margin-top:8px">' +
      '<button class="' + (data.timeFmt === 12 ? 'on' : '') + '" data-mj-act="timefmt:12">12 小时</button>' +
      '<button class="' + (data.timeFmt === 24 ? 'on' : '') + '" data-mj-act="timefmt:24">24 小时</button></div></div>' +

      '<div class="mj-card"><b style="font-size:14px;color:var(--mj-ink);">每日更新</b>' +
      '<div class="mj-switch"><b>每日自动更新</b><div class="mj-sw' + (data.autoUpdateOn ? ' on' : '') + '" data-mj-act="toggle-update"></div></div>' +
      '<div class="mj-switch"><b>更新时间</b><span>' + data.autoUpdateTime + '</span></div>' +
      '<input class="mj-input" style="display:' + (data.autoUpdateOn ? 'block' : 'none') + '" type="time" value="' + data.autoUpdateTime + '" onchange="/*noop*/"><div class="mj-btn ghost" style="margin-top:6px;padding:8px 12px;font-size:12px" data-mj-act="save-update-time:' + data.autoUpdateTime + '">保存时间</div></div>' +

      '<div class="mj-card"><b style="font-size:14px;color:var(--mj-ink);">MJ 的撒娇模式</b>' +
      '<div class="mj-switch" style="margin-top:8px"><b>永久同意查手机</b><div class="mj-sw' + (localStorage.getItem('mj_phone_approved_v1') === '1' ? ' on' : '') + '" data-mj-act="none"></div></div>' +
      '<div class="mj-btn ghost" style="margin-top:6px;background:rgba(181,118,111,.12);color:#B5766F;padding:8px 12px;font-size:12px" data-mj-act="mj-unapprove">恢复撒娇模式（每次进手机 MJ 都会问你一次）</div></div>';
  }

  /* ========== Expose ========== */
  window.MJPhone = { open: open, close: close };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectStyle);
  else injectStyle();
})();
