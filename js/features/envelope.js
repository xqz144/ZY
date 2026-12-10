/* =========================================
   信封动画系统 · 薄巧锁版（龙藏手写）
   来自 letter-preview.html v4 独立预览
========================================= */
(function initLetterTheme() {
    if (window.__letterInited) return;
    window.__letterInited = true;
    // 字体
    const p1 = document.createElement('link'); p1.rel = 'preconnect'; p1.href = 'https://fonts.googleapis.com';
    const p2 = document.createElement('link'); p2.rel = 'preconnect'; p2.href = 'https://fonts.gstatic.com'; p2.crossOrigin = 'anonymous';
    const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Long+Cang&display=swap';
    document.head.appendChild(p1); document.head.appendChild(p2); document.head.appendChild(f);
    // CSS
    const css = document.createElement('style'); css.id = '__letter_theme';
    css.textContent = `
      /* === 薄巧信封 === */
      .env-scene{display:flex;flex-direction:column;align-items:center;padding:16px 16px 32px;min-height:540px}
      .env-mask-close{position:absolute;inset:0;background:transparent;z-index:0}
      .env-wrap2{position:relative;width:320px;height:220px;margin-top:20px;perspective:1200px;cursor:pointer;transition:transform .4s;animation:envInit2 .6s cubic-bezier(.2,.04,.15,1);z-index:2}
      .env-wrap2:hover{transform:translateY(-3px) rotateX(1.5deg) rotateY(-2deg)}
      @keyframes envInit2{from{opacity:0;transform:translateY(24px) rotateX(6deg) rotateY(-4deg) scale(.94)}to{opacity:1;transform:none}}
      .env2-back{position:absolute;inset:0;border-radius:5px;overflow:hidden;background:radial-gradient(ellipse at 8% 8%,rgba(255,255,255,.55) 0%,transparent 35%),radial-gradient(ellipse at 95% 92%,rgba(50,70,55,.35) 0%,transparent 50%),linear-gradient(135deg,#E4EFE6 0%,#C5D6CA 45%,#A4B9AB 100%);box-shadow:0 22px 48px rgba(40,55,45,.42),0 4px 12px rgba(40,55,45,.25),0 1px 0 rgba(255,255,255,.55) inset,0 -1px 0 rgba(0,0,0,.06) inset}
      .env2-front{position:absolute;left:0;right:0;bottom:0;height:142px;border-radius:0 0 5px 5px;overflow:hidden;background:radial-gradient(ellipse at 10% 5%,rgba(255,255,255,.5) 0%,transparent 40%),linear-gradient(160deg,#EAF2EC 0%,#D0DFD4 50%,#B0C2B5 100%);box-shadow:0 -4px 14px rgba(40,55,45,.28),0 -1px 0 rgba(255,255,255,.65) inset,inset -24px -10px 30px rgba(50,70,55,.25)}
      .env2-front::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(160deg,transparent 49.5%,rgba(0,0,0,.18) 49.8%,rgba(0,0,0,.22) 50.2%,rgba(0,0,0,.12) 50.6%,transparent 51%);clip-path:polygon(0 0,100% 0,50% 100%)}
      .env2-flap{position:absolute;left:0;right:0;top:0;height:118px;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top center;transition:transform .9s cubic-bezier(.3,.04,.2,1);z-index:4;background:radial-gradient(ellipse at 8% 5%,rgba(255,255,255,.75) 0%,transparent 35%),radial-gradient(ellipse at 95% 95%,rgba(20,15,12,.45) 0%,transparent 45%),linear-gradient(155deg,#5D4037 0%,#3E2723 60%,#2A1812 100%);box-shadow:inset 14px 10px 24px rgba(255,220,180,.12),inset -14px -10px 28px rgba(0,0,0,.45)}
      .env-wrap2.open1 .env2-flap{transform:rotateX(180deg)}
      .env2-lace{position:absolute;left:0;right:0;top:102px;height:18px;z-index:5;pointer-events:none}
      .env2-seal{position:absolute;left:50%;top:82px;transform:translateX(-50%);z-index:6;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 32% 25%,#CFE0D4 0%,#7DA98E 30%,#3E5C48 60%,#1F3A2D 100%);box-shadow:0 6px 16px rgba(30,50,40,.55),inset 3px 3px 6px rgba(255,255,255,.5),inset -3px -3px 8px rgba(0,0,0,.45),inset 0 0 0 2px rgba(0,0,0,.18);display:grid;place-items:center;transition:opacity .4s .3s,transform .5s .3s}
      .env-wrap2.open1 .env2-seal{opacity:0;transform:translateX(-50%) scale(.45) rotate(35deg);filter:blur(1px)}
      .env2-seal-inner{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#E4EFE6 0%,#9CB7A6 55%,#5D7A6A 100%);box-shadow:inset 0 2px 5px rgba(0,0,0,.4),inset 0 -1px 3px rgba(255,255,255,.55),0 0 0 1px rgba(0,0,0,.15);display:grid;place-items:center;font-size:14px;font-weight:700;color:#1F3A2D;font-family:serif}
      .env2-stamp{position:absolute;right:12px;top:12px;z-index:5;width:54px;height:54px;border-radius:50%;background:#F8F5EE;transform:rotate(-9deg);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1.5px rgba(46,79,57,.9),inset 0 0 0 4.5px rgba(248,245,238,.6),inset 0 0 0 5.5px rgba(46,79,57,.4),0 1px 4px rgba(40,55,45,.18);font-weight:900}
      .env2-stamp .st-t{font-size:5.5px;color:rgba(46,79,57,.85);letter-spacing:.04em}
      .env2-stamp .st-b{font-size:11px;color:rgba(46,79,57,.95);letter-spacing:.16em;margin:1px 0 0}
      .env2-stamp .st-d{font-size:5.5px;color:rgba(46,79,57,.75);letter-spacing:.06em}

      /* 折好的信纸 */
      .env-fold-wrap{position:absolute;left:50%;top:20px;transform:translateX(-50%);width:320px;height:220px;z-index:1;opacity:0;pointer-events:none;transition:transform .85s cubic-bezier(.6,.04,.3,1) .05s,opacity .3s .05s}
      .env-wrap2.open1 ~ .env-fold-wrap{opacity:1;transform:translateX(-50%) translateY(-180px);pointer-events:auto;z-index:9}
      .env-fold-wrap.full{transform:translateX(-50%) translateY(-180px) scale(1.02);width:360px;height:auto;transition:transform .6s cubic-bezier(.3,.04,.2,1),width .5s,height .5s}
      .env-fold-wrap.full .env-folded-sheet{height:auto;min-height:580px}
      .env-fold-wrap.full .env-fold-mark{opacity:0;transition:opacity .4s .05s}
      .env-fold-wrap.full .env-bands{opacity:1;transition:opacity .4s .1s}
      .env-fold-wrap.full .env-paper{opacity:1;transform:translateY(0);transition:opacity .5s .3s,transform .6s .35s}
      .env-folded-sheet{position:relative;width:100%;height:220px;overflow:hidden;border-radius:4px;box-shadow:0 28px 60px rgba(40,55,45,.35),0 12px 24px rgba(40,55,45,.22),0 2px 0 rgba(255,255,255,.5) inset,0 -1px 0 rgba(0,0,0,.04) inset;cursor:pointer;transition:height .55s cubic-bezier(.3,.04,.2,1)}
      .env-fold-wrap.full .env-folded-sheet{cursor:default;border-radius:6px}
      .env-fold-mark{position:absolute;left:0;right:0;z-index:20;height:3px;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.12) 0,rgba(0,0,0,.04) 1px,rgba(255,255,255,.18) 2px,rgba(0,0,0,.14) 3px);border-top:1px solid rgba(0,0,0,.08);border-bottom:1px solid rgba(0,0,0,.1)}
      .env-fold-m1{top:72px}.env-fold-m2{top:144px}
      .env-fseg{position:absolute;left:0;right:0;pointer-events:none}
      .env-fseg-t{top:0;height:72px;overflow:hidden}
      .env-fseg-m{top:72px;height:72px;overflow:hidden}.env-fseg-m::before{content:"";position:absolute;left:0;right:0;top:-1px;height:8px;background:linear-gradient(180deg,rgba(0,0,0,.16),transparent)}
      .env-fseg-b{top:144px;height:76px;overflow:hidden}.env-fseg-b::before{content:"";position:absolute;left:0;right:0;top:-1px;height:10px;background:linear-gradient(180deg,rgba(0,0,0,.22),transparent)}
      .env-bands{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .1s}
      .env-band-top{position:absolute;left:10px;right:10px;top:8px;height:54px;border-radius:4px;z-index:2;background:linear-gradient(180deg,#5D4037 0%,#3E2723 100%);box-shadow:0 3px 10px rgba(40,30,20,.25),inset 0 2px 4px rgba(255,220,180,.15);overflow:hidden}
      .env-band-bot{position:absolute;left:10px;right:10px;bottom:8px;height:22px;border-radius:4px;z-index:2;background:linear-gradient(180deg,#9CB7A6,#7DA98E);box-shadow:0 -2px 8px rgba(40,55,45,.2),inset 0 1px 0 rgba(255,255,255,.35)}

      /* 稿纸（无横线，撕纸锯齿 + 纤维 + 左上亮右下旧） */
      .env-paper{position:relative;z-index:10;margin:14px 22px;padding:32px 26px 36px;min-height:440px;background:radial-gradient(ellipse at 5% 5%,rgba(255,255,255,.55) 0%,transparent 45%),radial-gradient(ellipse at 95% 95%,rgba(160,140,100,.15) 0%,transparent 55%),linear-gradient(170deg,#FCF9F0 0%,#F4ECD5 100%);box-shadow:0 8px 20px rgba(60,50,30,.12),0 1px 0 rgba(255,255,255,.6) inset,0 -1px 0 rgba(0,0,0,.04) inset;opacity:0;transform:translateY(12px);clip-path:url(#sawtooth2)}
      .env-paper::before{content:"";position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence baseFrequency='1.3' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .22  0 0 0 .14 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");opacity:.65}

      /* 正文 —— 龙藏字体 */
      .env-body{font-family:"Long Cang","STKaiti",cursive;color:#2B3A30;line-height:36px;font-size:18px;position:relative;z-index:20}
      .env-body .ln{opacity:0;transform:translateY(10px);transition:opacity .55s ease,transform .55s ease}
      .env-body .ln.show{opacity:1;transform:none}
      .env-body .sl{font-size:24px;margin-bottom:8px;color:#3E5C48;font-weight:400;letter-spacing:.02em;white-space:pre-wrap}
      .env-body .cn{white-space:pre-wrap;text-indent:2em;font-size:19px;color:#2B3A30}
      .env-body .sg{margin-top:14px;text-align:right;font-size:22px;color:#3E5C48;font-weight:400}
      .env-body .dt{margin-top:2px;text-align:right;font-size:11px;color:#5D7A6A;letter-spacing:.06em;font-family:"Noto Serif SC",serif}

      .env-ctrl{display:flex;gap:10px;margin-top:16px;justify-content:center}
      .env-ctrl button{padding:9px 20px;border-radius:99px;border:1.5px solid rgba(60,100,80,.3);background:rgba(255,255,255,.85);color:#3E5C48;font-size:12px;cursor:pointer;font-weight:500;backdrop-filter:blur(8px)}
      .env-ctrl button:active{transform:scale(.96)}
      .env-tip{margin-top:14px;font-size:10.5px;color:#3E5C48;opacity:.7;letter-spacing:.08em;text-align:center;animation:tipPulse 2.2s infinite}
      @keyframes tipPulse{0%,100%{opacity:.4}50%{opacity:.9}}
      .env-tip.hidden{display:none}
      .env-ctrl.hidden{display:none}

      /* 信封装饰层（薄巧 SVG） */
      .env-dec-top,.env-dec-flap{position:absolute;pointer-events:none;z-index:5}
    `;
    document.head.appendChild(css);

    // 全局锯齿 clipPath SVG（所有信纸共用）
    const saw = document.createElementNS('http://www.w3.org/2000/svg','svg');
    saw.setAttribute('width','0'); saw.setAttribute('height','0');
    saw.style.position = 'absolute'; saw.setAttribute('aria-hidden','true');
    const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
    const cp = document.createElementNS('http://www.w3.org/2000/svg','clipPath');
    cp.id = 'sawtooth2'; cp.setAttribute('clipPathUnits','objectBoundingBox');
    cp.innerHTML = `<path d="M0.00,0.01 L0.02,0.00 L0.04,0.01 L0.06,0.00 L0.08,0.01 L0.10,0.00 L0.12,0.01 L0.14,0.00 L0.16,0.01 L0.18,0.00 L0.20,0.01 L0.22,0.00 L0.24,0.01 L0.26,0.00 L0.28,0.01 L0.30,0.00 L0.32,0.01 L0.34,0.00 L0.36,0.01 L0.38,0.00 L0.40,0.01 L0.42,0.00 L0.44,0.01 L0.46,0.00 L0.48,0.01 L0.50,0.00 L0.52,0.01 L0.54,0.00 L0.56,0.01 L0.58,0.00 L0.60,0.01 L0.62,0.00 L0.64,0.01 L0.66,0.00 L0.68,0.01 L0.70,0.00 L0.72,0.01 L0.74,0.00 L0.76,0.01 L0.78,0.00 L0.80,0.01 L0.82,0.00 L0.84,0.01 L0.86,0.00 L0.88,0.01 L0.90,0.00 L0.92,0.01 L0.94,0.00 L0.96,0.01 L0.98,0.00 L1.00,0.01 L0.99,0.03 L1.00,0.06 L0.99,0.08 L1.00,0.11 L0.99,0.14 L1.00,0.17 L0.99,0.20 L1.00,0.23 L0.99,0.26 L1.00,0.29 L0.99,0.32 L1.00,0.35 L0.99,0.38 L1.00,0.41 L0.99,0.44 L1.00,0.47 L0.99,0.50 L1.00,0.53 L0.99,0.56 L1.00,0.59 L0.99,0.62 L1.00,0.65 L0.99,0.68 L1.00,0.71 L0.99,0.74 L1.00,0.77 L0.99,0.80 L1.00,0.83 L0.99,0.86 L1.00,0.89 L0.99,0.92 L1.00,0.95 L0.99,0.97 L1.00,0.99 L0.98,1.00 L0.96,0.99 L0.94,1.00 L0.92,0.99 L0.90,1.00 L0.88,0.99 L0.86,1.00 L0.84,0.99 L0.82,1.00 L0.80,0.99 L0.78,1.00 L0.76,0.99 L0.74,1.00 L0.72,0.99 L0.70,1.00 L0.68,0.99 L0.66,1.00 L0.64,0.99 L0.62,1.00 L0.60,0.99 L0.58,1.00 L0.56,0.99 L0.54,1.00 L0.52,0.99 L0.50,1.00 L0.48,0.99 L0.46,1.00 L0.44,0.99 L0.42,1.00 L0.40,0.99 L0.38,1.00 L0.36,0.99 L0.34,1.00 L0.32,0.99 L0.30,1.00 L0.28,0.99 L0.26,1.00 L0.24,0.99 L0.22,1.00 L0.20,0.99 L0.18,1.00 L0.16,0.99 L0.14,1.00 L0.12,0.99 L0.10,1.00 L0.08,0.99 L0.06,1.00 L0.04,0.99 L0.02,1.00 L0.00,0.99 L0.01,0.97 L0.00,0.95 L0.01,0.92 L0.00,0.89 L0.01,0.86 L0.00,0.83 L0.01,0.80 L0.00,0.77 L0.01,0.74 L0.00,0.71 L0.01,0.68 L0.00,0.65 L0.01,0.62 L0.00,0.59 L0.01,0.56 L0.00,0.53 L0.01,0.50 L0.00,0.47 L0.01,0.44 L0.00,0.41 L0.01,0.38 L0.00,0.35 L0.01,0.32 L0.00,0.29 L0.01,0.26 L0.00,0.23 L0.01,0.20 L0.00,0.17 L0.01,0.14 L0.00,0.11 L0.01,0.08 L0.00,0.06 L0.01,0.03 L0.00,0.01 Z"/>`;
    defs.appendChild(cp); saw.appendChild(defs); document.body.appendChild(saw);

    // 状态机（window 全局）
    window.__letterState = { st:0, t:null };
    window.__openLetter = function(){
      if (window.__letterState.st !== 0) return;
      window.__letterState.st = 1;
      const wrap = document.querySelector('#envelope-view-modal .env-wrap2');
      if (wrap) wrap.classList.add('open1');
      const tip = document.getElementById('env-tip-letter');
      if (tip) { tip.textContent = '② 点折好的信纸让它展开'; tip.classList.remove('hidden'); }
      const ctrl = document.getElementById('env-ctrl-letter');
      if (ctrl) ctrl.classList.remove('hidden');
    };
    window.__letterTapEnv = function(e){
      e && e.stopPropagation && e.stopPropagation();
      window.__openLetter();
    };
    window.__letterTapSheet = function(e){
      e && e.stopPropagation && e.stopPropagation();
      if (window.__letterState.st !== 1) return;
      window.__letterState.st = 2;
      const f = document.querySelector('#envelope-view-modal .env-fold-wrap');
      if (f) f.classList.add('full');
      const tip = document.getElementById('env-tip-letter');
      if (tip) tip.classList.add('hidden');
      setTimeout(window.__letterStartAnim, 520);
    };
    window.__letterStartAnim = function(){
      const b = document.getElementById('env-body-letter');
      if (!b) return;
      b.innerHTML = '';
      const data = window.__letterLines || [];
      data.forEach(o => { const d = document.createElement('div'); d.className = 'ln ' + o.cls; d.textContent = o.text; b.appendChild(d); });
      let i = 0;
      window.__letterState.t = setInterval(() => {
        const ls = b.querySelectorAll('.ln');
        if (i < ls.length) { ls[i].classList.add('show'); i++; }
        else { clearInterval(window.__letterState.t); window.__letterState.t = null; }
      }, 520);
    };
    window.__letterSkip = function(){
      if (window.__letterState.t) { clearInterval(window.__letterState.t); window.__letterState.t = null; }
      document.querySelectorAll('#envelope-view-modal .env-body .ln').forEach(l => l.classList.add('show'));
    };
    window.__letterReset = function(){
      if (window.__letterState.t) { clearInterval(window.__letterState.t); window.__letterState.t = null; }
      window.__letterState.st = 0;
      const w = document.querySelector('#envelope-view-modal .env-wrap2'); if (w) w.classList.remove('open1');
      const f = document.querySelector('#envelope-view-modal .env-fold-wrap'); if (f) f.classList.remove('full');
      const b = document.getElementById('env-body-letter'); if (b) b.innerHTML = '';
      const tip = document.getElementById('env-tip-letter'); if (tip) { tip.textContent = '① 点信封让它打开'; tip.classList.remove('hidden'); }
      const ctrl = document.getElementById('env-ctrl-letter'); if (ctrl) ctrl.classList.add('hidden');
    };
    window.__letterSkipToEnd = function(){
      // 直接进到展开状态（首次打开信件时用）
      const st = window.__letterState;
      if (st.st === 2) return;
      const w = document.querySelector('#envelope-view-modal .env-wrap2'); if (w) w.classList.add('open1');
      const f = document.querySelector('#envelope-view-modal .env-fold-wrap'); if (f) f.classList.add('full');
      const tip = document.getElementById('env-tip-letter'); if (tip) tip.classList.add('hidden');
      const ctrl = document.getElementById('env-ctrl-letter'); if (ctrl) ctrl.classList.remove('hidden');
      st.st = 2;
      setTimeout(window.__letterStartAnim, 520);
    };
})();

let envelopeData = { outbox: [], inbox: [], spacetime: [] };
let currentEnvTab = 'outbox';
let editingEnvId = null;
let editingEnvSection = null;

// 获取原信内容
function getOriginalContent(section, id) {
    if (!section || !id) return '';
    const letters = section === 'spacetime' ? envelopeData.spacetime : section === 'inbox' ? envelopeData.inbox : envelopeData.outbox;
    const letter = letters.find(l => l.id === id);
    return letter ? letter.content : '';
} 

async function loadEnvelopeData() {
    const saved = await localforage.getItem(getStorageKey('envelopeData'));
    if (saved) {
        envelopeData = saved;
        // 兼容旧数据：确保所有字段都存在
        if (!envelopeData.outbox) envelopeData.outbox = [];
        if (!envelopeData.inbox) envelopeData.inbox = [];
        if (!envelopeData.spacetime) envelopeData.spacetime = [];
    }
    const oldPending = await localforage.getItem(getStorageKey('pending_envelope'));
    if (oldPending && envelopeData.outbox.length === 0) {
        envelopeData.outbox.push({
            id: 'legacy_' + Date.now(),
            content: '（历史寄出的信件）',
            sentTime: oldPending.sentTime,
            replyTime: oldPending.replyTime,
            status: 'pending'
        });
        await localforage.removeItem(getStorageKey('pending_envelope'));
        saveEnvelopeData();
    }
}

function saveEnvelopeData() {
    localforage.setItem(getStorageKey('envelopeData'), envelopeData);
}

async function checkEnvelopeStatus() {
    await loadEnvelopeData();
    const now = Date.now();
    let changed = false;
    let newReplyLetter = null;

    // 旧版默认回信间隔是 10~24 小时，迁移：把还在 pending 但 replyTime 距今超过 2 小时的旧信
    // 重设为 30 分钟~2 小时内回信，避免用户为旧信等太久
    const maxWait = 2 * 60 * 60 * 1000;
    envelopeData.outbox.forEach(letter => {
        if (letter.status === 'pending' && letter.replyTime - now > maxWait) {
            letter.replyTime = now + Math.random() * maxWait + 30 * 60 * 1000;
            changed = true;
        }
    });

    // 先处理定时发送的信件
    envelopeData.outbox.forEach(letter => {
        if (letter.status === 'scheduled' && now >= letter.scheduleTime) {
            // 时间到了，执行发送
            letter.status = 'pending';
            letter.sentTime = now; // 更新实际发送时间
            changed = true;

            // 如果需要发送到聊天记录
            if (letter.sendToChat) {
                addMessage({ id: Date.now(), sender: 'user', text: `【寄出的信】\n${letter.content}`, timestamp: new Date(), status: 'sent', type: 'normal' });
            }

            // 显示通知
            const pName = (typeof settings !== 'undefined' && settings.partnerName) ? settings.partnerName : '梦角';
            showNotification(`定时信件已寄出，正在加急寄给 ${pName} ✉️`, 'success');
            playSound('message');
        }
    });

    // 再处理等待回信的信件
    envelopeData.outbox.forEach(letter => {
        if (letter.status === 'pending' && now >= letter.replyTime) {
            // 如果是回复时空来信，只有30%概率回信
            if (letter.replyToSection === 'spacetime' && letter.replyToId) {
                if (Math.random() >= 0.3) {
                    // 70%概率不回信，直接标记为replied
                    letter.status = 'replied';
                    changed = true;
                    return;
                }
            }

            letter.status = 'replied';
            const replyContent = generateEnvelopeReplyText();
            const replyId = 'reply_' + Date.now() + '_' + Math.random().toString(36).substr(2,4);
            const inboxLetter = {
                id: replyId,
                refId: letter.id,
                originalContent: letter.content,
                content: replyContent,
                receivedTime: Date.now(),
                isNew: true
            };
            envelopeData.inbox.push(inboxLetter);
            newReplyLetter = inboxLetter;
            changed = true;
            playSound('message');
        }
    });

    if (changed) {
        saveEnvelopeData();
        if (newReplyLetter) showEnvelopeReplyPopup(newReplyLetter);
    }
}

function showEnvelopeReplyPopup(letter) {
    const existing = document.getElementById('envelope-reply-popup');
    if (existing) existing.remove();

    // 原生系统通知（App 在后台时弹出）
    if (document.hidden && window.AndroidNotify && typeof window.AndroidNotify.notify === 'function') {
        const pName = (window.settings && window.settings.partnerName) || '对方';
        const preview = (letter.content || '').substring(0, 40);
        try { window.AndroidNotify.notify('💌 ' + pName + ' 的回信', preview, 'letter'); } catch (e) {}
    }
    const popup = document.createElement('div');
    popup.id = 'envelope-reply-popup';
    popup.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--secondary-bg);border:1px solid var(--border-color);border-radius:20px;padding:18px 20px;z-index:8000;max-width:320px;width:88%;box-shadow:0 8px 32px rgba(0,0,0,0.18);display:flex;flex-direction:column;gap:12px;animation:slideUpNotif 0.4s cubic-bezier(0.22,1,0.36,1);';
    popup.innerHTML = `
        <style>@keyframes slideUpNotif{from{opacity:0;transform:translateX(-50%) translateY(24px) scale(0.9)}60%{transform:translateX(-50%) translateY(-4px) scale(1.02)}to{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}</style>
        <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:26px;">💌</span>
            <div>
                <div style="font-size:14px;font-weight:700;color:var(--text-primary);">收到了一封回信</div>
                <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;opacity:0.8;">Ta 给你写了回信，快去看看吧~</div>
            </div>
        </div>
        <div style="display:flex;gap:8px;">
            <button onclick="document.getElementById('envelope-reply-popup').remove();" style="flex:1;padding:8px 0;border-radius:12px;border:1px solid var(--border-color);background:var(--primary-bg);color:var(--text-secondary);font-size:13px;cursor:pointer;">稍后查看</button>
            <button onclick="openEnvelopeAndViewReply('${letter.id}');" style="flex:2;padding:8px 0;border-radius:12px;border:none;background:var(--accent-color);color:#fff;font-size:13px;font-weight:600;cursor:pointer;">立即阅读 ✉</button>
        </div>`;
    document.body.appendChild(popup);
    setTimeout(() => { if (popup.parentNode) popup.remove(); }, 8000);
}

const APPEARANCE_PANEL_TITLES = {
    'theme': '主题配色', 'font': '字体设置', 'background': '聊天背景',
    'bubble': '气泡样式', 'avatar': '聊天头像', 'css': '自定义CSS',
    'font-bg': '背景 & 字体', 'bubble-css': '气泡 & CSS'
};
window.showAppearancePanel = function(panel) {
    const panelMap = {
        'font-bg': ['font', 'background'],
        'bubble-css': ['bubble', 'css']
    };
    document.getElementById('appearance-nav-grid').style.display = 'none';
    var unBtn = document.getElementById('update-notice-btn');
    if (unBtn) unBtn.style.display = 'none';
    var galleryBanner = document.getElementById('gallery-banner-entry');
    if (galleryBanner) galleryBanner.style.display = 'none';
    document.getElementById('appearance-panel-container').style.display = 'block';
    document.getElementById('appearance-panel-title').textContent = APPEARANCE_PANEL_TITLES[panel] || panel;
    document.querySelectorAll('.appearance-sub-panel').forEach(p => p.style.display = 'none');
    if (panelMap[panel]) {
        panelMap[panel].forEach(sub => {
            const target = document.getElementById('appearance-panel-' + sub);
            if (target) target.style.display = 'block';
        });
    } else {
        const target = document.getElementById('appearance-panel-' + panel);
        if (target) target.style.display = 'block';
    }
    if (panel === 'bubble' || panel === 'bubble-css') { setTimeout(() => { if (typeof window.updateBubblePreviewFn === 'function') window.updateBubblePreviewFn(); }, 50); }
};
window.hideAppearancePanel = function() {
    document.getElementById('appearance-nav-grid').style.display = 'grid';
    document.getElementById('appearance-panel-container').style.display = 'none';
    document.querySelectorAll('.appearance-sub-panel').forEach(p => p.style.display = 'none');
    var unBtn = document.getElementById('update-notice-btn');
    if (unBtn) unBtn.style.display = 'flex';
    var galleryBanner = document.getElementById('gallery-banner-entry');
    if (galleryBanner) galleryBanner.style.display = 'flex';
};

window.openEnvelopeAndViewReply = function(replyId) {
    const popup = document.getElementById('envelope-reply-popup');
    if (popup) popup.remove();
    const envelopeModal = document.getElementById('envelope-modal');
    showModal(envelopeModal);
    setTimeout(() => {
        switchEnvTab('inbox');
        viewEnvLetter('inbox', replyId);
    }, 200);
};

// 回信内容的兜底句库：字卡库为空时也不会生成出 "undefined" 的信
const ENVELOPE_FALLBACK_SENTENCES = [
    '今天也在想你', '看到你的信，心里一下子暖了起来', '最近过得还好吗',
    '要好好吃饭，好好休息', '我一直在', '想你的时候就看看天空',
    '谢谢你写信给我', '每一天都很期待你的消息', '照顾好自己',
    '有你在，日子就变得不一样了', '晚安，做个好梦', '记得多喝水'
];

function getEnvelopeSourcePool() {
    let pool = [];
    if (typeof customReplies !== 'undefined' && Array.isArray(customReplies)) pool = pool.concat(customReplies);
    if (typeof sparkReplies !== 'undefined' && Array.isArray(sparkReplies)) pool = pool.concat(sparkReplies);
    pool = pool.filter(s => typeof s === 'string' && s.trim());
    return pool.length ? pool : ENVELOPE_FALLBACK_SENTENCES;
}

function generateEnvelopeReplyText() {
    const sourcePool = getEnvelopeSourcePool();
    // 使用自定义设置或默认值
    let minSentences = 8, maxSentences = 12;
    if (typeof settings !== 'undefined' && settings.envelopeCustomRuleEnabled) {
        minSentences = settings.envelopeReplyMinSentences || 8;
        maxSentences = settings.envelopeReplyMaxSentences || 12;
    }
    const sentenceCount = Math.floor(Math.random() * (maxSentences - minSentences + 1)) + minSentences;
    let replyContent = "";
    for (let i = 0; i < sentenceCount; i++) {
        const randomSentence = sourcePool[Math.floor(Math.random() * sourcePool.length)];
        const punctuation = Math.random() < 0.2 ? "！" : (Math.random() < 0.2 ? "..." : "。");
        replyContent += randomSentence + punctuation;
    }
    return replyContent;
}


window.switchEnvTab = function(tab) {
    currentEnvTab = tab;
    document.getElementById('env-tab-outbox').classList.toggle('active', tab === 'outbox');
    document.getElementById('env-tab-inbox').classList.toggle('active', tab === 'inbox');
    document.getElementById('env-tab-spacetime').classList.toggle('active', tab === 'spacetime');
    document.getElementById('env-outbox-section').style.display = tab === 'outbox' ? 'block' : 'none';
    document.getElementById('env-inbox-section').style.display = tab === 'inbox' ? 'block' : 'none';
    document.getElementById('env-spacetime-section').style.display = tab === 'spacetime' ? 'block' : 'none';
    document.getElementById('env-compose-form').style.display = 'none';
    document.getElementById('env-main-close-btn').style.display = 'flex';
    renderEnvelopeLists();
};

function renderEnvelopeLists() {
    renderOutboxList();
    renderInboxList();
    renderSpacetimeList();
    const pendingCount = envelopeData.outbox.filter(l => l.status === 'pending').length;
    const newInboxCount = envelopeData.inbox.filter(l => l.isNew).length;
    const newSpacetimeCount = envelopeData.spacetime.filter(l => l.isNew).length;
    const outboxBadge = document.getElementById('env-outbox-badge');
    const inboxBadge = document.getElementById('env-inbox-badge');
    const spacetimeBadge = document.getElementById('env-spacetime-badge');
    if (outboxBadge) { outboxBadge.textContent = pendingCount; outboxBadge.style.display = pendingCount > 0 ? 'inline-block' : 'none'; }
    if (inboxBadge) { inboxBadge.textContent = newInboxCount; inboxBadge.style.display = newInboxCount > 0 ? 'inline-block' : 'none'; }
    if (spacetimeBadge) { spacetimeBadge.textContent = newSpacetimeCount; spacetimeBadge.style.display = newSpacetimeCount > 0 ? 'inline-block' : 'none'; }
    const envelopeEntryBadge = document.getElementById('env-entry-badge');
    if (envelopeEntryBadge) { envelopeEntryBadge.style.display = (newInboxCount + newSpacetimeCount) > 0 ? 'inline-block' : 'none'; }
}

function renderOutboxList() {
    const list = document.getElementById('env-outbox-list');
    if (!list) return;
    if (envelopeData.outbox.length === 0) {
        list.innerHTML = `<div class="env-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>
            <div style="font-size:14px;font-weight:500;margin-top:4px;">还没有寄出任何信件</div>
            <div style="font-size:12px;margin-top:6px;opacity:0.6;">提笔写下心意，寄送给Ta吧~</div>
        </div>`;
        return;
    }
    list.innerHTML = envelopeData.outbox.slice().reverse().map(letter => {
        const date = new Date(letter.sentTime).toLocaleDateString('zh-CN', {month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'});
        const isScheduled = letter.status === 'scheduled';
        const isPending = letter.status === 'pending';
        let statusIcon, statusText;
        if (isScheduled) {
            const scheduleDate = new Date(letter.scheduleTime).toLocaleString('zh-CN', {month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'});
            statusIcon = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
            statusText = `${statusIcon} 定时发送 · ${scheduleDate}`;
        } else {
            statusIcon = isPending
                ? `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
                : `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
            if (isPending) {
                // 显示具体预计回信时间
                const eta = new Date(letter.replyTime);
                const now = new Date();
                const sameDay = eta.toDateString() === now.toDateString();
                const nextDay = new Date(now.getTime() + 86400000).toDateString() === eta.toDateString();
                let etaStr;
                if (sameDay) etaStr = `预计今天 ${String(eta.getHours()).padStart(2,'0')}:${String(eta.getMinutes()).padStart(2,'0')} 回信`;
                else if (nextDay) etaStr = `预计明天 ${String(eta.getHours()).padStart(2,'0')}:${String(eta.getMinutes()).padStart(2,'0')} 回信`;
                else etaStr = `预计 ${eta.getMonth()+1}/${eta.getDate()} ${String(eta.getHours()).padStart(2,'0')}:${String(eta.getMinutes()).padStart(2,'0')} 回信`;
                statusText = `${statusIcon} ${etaStr}`;
            } else {
                statusText = `${statusIcon} 已收到回信`;
            }
        }
        const preview = letter.content.length > 38 ? letter.content.substring(0, 38) + '…' : letter.content;
        // 检查是否是回复某封信
        const isReply = letter.replyToId && letter.replyToSection;
        const originalContent = isReply ? getOriginalContent(letter.replyToSection, letter.replyToId) : '';
        const origPreview = originalContent ? (originalContent.length > 32 ? originalContent.substring(0, 32) + '…' : originalContent) : '';
        return `
        <div class="env-letter-item" onclick="viewEnvLetter('outbox','${letter.id}')">
            <div class="env-letter-header">
                <div class="env-letter-header-from">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:3px;"><path d="M22 2L11 13"/><path d="M22 2L15 22 11 13 2 9l20-7z"/></svg>
                    ${isScheduled ? '定时' : '寄出'} · ${date}
                </div>
                <div class="env-stamp">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                </div>
            </div>
            ${origPreview ? `<div style="padding:6px 12px 0;display:flex;align-items:flex-start;gap:6px;"><div style="width:2px;border-radius:2px;background:rgba(var(--accent-color-rgb),0.4);flex-shrink:0;align-self:stretch;min-height:14px;margin-top:1px;"></div><div style="font-size:11px;color:var(--text-secondary);font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:calc(100% - 14px);opacity:0.75;">回复: ${origPreview}</div></div>` : ''}
            <div class="env-letter-body">
                <div class="env-letter-preview">${preview}</div>
                <div class="env-letter-status">${statusText}</div>
            </div>
            <button class="env-letter-delete-btn" onclick="deleteEnvLetter(event,'outbox','${letter.id}')">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        </div>`;
    }).join('');
}

function renderInboxList() {
    const list = document.getElementById('env-inbox-list');
    if (!list) return;
    if (envelopeData.inbox.length === 0) {
        list.innerHTML = `<div class="env-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/><polyline points="22 13 12 13"/><path d="M19 16l-5-3-5 3"/></svg>
            <div style="font-size:14px;font-weight:500;margin-top:4px;">还没有收到回信</div>
            <div style="font-size:12px;margin-top:6px;opacity:0.6;">对方正在认真回复中，请稍候~</div>
        </div>`;
        return;
    }
    list.innerHTML = envelopeData.inbox.slice().reverse().map(letter => {
        const date = new Date(letter.receivedTime).toLocaleDateString('zh-CN', {month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'});
        const preview = letter.content.length > 50 ? letter.content.substring(0, 50) + '…' : letter.content;
        const isNew = letter.isNew;
        const origPreview = letter.originalContent ? (letter.originalContent.length > 32 ? letter.originalContent.substring(0, 32) + '…' : letter.originalContent) : '';
        return `
        <div class="env-letter-item reply ${isNew ? 'env-letter-new' : ''}" onclick="viewEnvLetter('inbox','${letter.id}')">
            <div class="env-letter-header">
                <div class="env-letter-header-from">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:3px;"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>
                    收到 · ${date}
                    ${isNew ? '<span style="background:rgba(255,255,255,0.3);color:#fff;font-size:9px;padding:1px 5px;border-radius:6px;margin-left:6px;">新</span>' : ''}
                </div>
                <div class="env-stamp">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                </div>
            </div>
            ${origPreview ? `<div style="padding:6px 12px 0;display:flex;align-items:flex-start;gap:6px;"><div style="width:2px;border-radius:2px;background:rgba(var(--accent-color-rgb),0.4);flex-shrink:0;align-self:stretch;min-height:14px;margin-top:1px;"></div><div style="font-size:11px;color:var(--text-secondary);font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:calc(100% - 14px);opacity:0.75;">原信: ${origPreview}</div></div>` : ''}
            <div class="env-letter-body">
                <div class="env-letter-preview">${preview}</div>
            </div>
            <button class="env-letter-delete-btn" onclick="deleteEnvLetter(event,'inbox','${letter.id}')">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        </div>`;
    }).join('');
}

function renderSpacetimeList() {
    const list = document.getElementById('env-spacetime-list');
    if (!list) return;
    if (envelopeData.spacetime.length === 0) {
        list.innerHTML = `<div class="env-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>
            <div style="font-size:14px;font-weight:500;margin-top:4px;">还没有收到时空来信</div>
            <div style="font-size:12px;margin-top:6px;opacity:0.6;">开启"主动给我写信"后，系统会随机给你写信~</div>
        </div>`;
        return;
    }
    list.innerHTML = envelopeData.spacetime.slice().reverse().map(letter => {
        const date = new Date(letter.receivedTime).toLocaleDateString('zh-CN', {month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'});
        const preview = letter.content.length > 50 ? letter.content.substring(0, 50) + '…' : letter.content;
        const isNew = letter.isNew;
        // 检查是否已回复，用于添加 reply 类
        const hasReplied = envelopeData.outbox.some(l => l.replyToId === letter.id);
        return `
        <div class="env-letter-item ${hasReplied ? 'reply' : ''} ${isNew ? 'env-letter-new' : ''}" onclick="viewEnvLetter('spacetime','${letter.id}')">
            <div class="env-letter-header">
                <div class="env-letter-header-from">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:3px;"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>
                    时空 · ${date}
                    ${isNew ? '<span style="background:rgba(255,255,255,0.3);color:#fff;font-size:9px;padding:1px 5px;border-radius:6px;margin-left:6px;">新</span>' : ''}
                </div>
                <div class="env-stamp">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>
                </div>
            </div>
            <div class="env-letter-body">
                <div class="env-letter-preview">${preview}</div>
                ${hasReplied ? '<div class="env-letter-status"></div>' : ''}
            </div>
            <button class="env-letter-delete-btn" onclick="deleteEnvLetter(event,'spacetime','${letter.id}')">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        </div>`;
    }).join('');
}

window.viewEnvLetter = function(section, id) {
    const letters = section === 'outbox' ? envelopeData.outbox : section === 'spacetime' ? envelopeData.spacetime : envelopeData.inbox;
    const letter = letters.find(l => l.id === id);
    if (!letter) return;
    if ((section === 'inbox' || section === 'spacetime') && letter.isNew) {
        letter.isNew = false;
        saveEnvelopeData();
        renderEnvelopeLists();
    }
    editingEnvId = id;
    editingEnvSection = section;

    let viewTitle = '收到的回信';
    if (section === 'outbox') viewTitle = '寄出的信';
    else if (section === 'spacetime') viewTitle = '时空来信';
    document.getElementById('env-view-title').textContent = viewTitle;

    const dateObj = letter.timestamp ? new Date(letter.timestamp) : (letter.receivedTime ? new Date(letter.receivedTime) : new Date());
    const mo = String(dateObj.getMonth()+1).padStart(2,'0');
    const d = String(dateObj.getDate()).padStart(2,'0');
    const weekdays = ['日','一','二','三','四','五','六'];
    const fullDateStr = `${dateObj.getFullYear()}/${mo}/${d} 星期${weekdays[dateObj.getDay()]}`;

    // 邮戳日期（信封上）
    const stampEl = document.getElementById('env-view-stamp-date');
    if (stampEl) stampEl.textContent = `${mo}/${d}`;

    // 印章文字（信封中央）
    const sealInner = document.querySelector('#envelope-view-modal .env2-seal-inner');
    let sealName = '梦';
    if (section === 'outbox') {
        const mn = (typeof settings !== 'undefined' && settings.myName) || '你';
        sealName = mn.length ? mn.charAt(0) : '你';
    } else if (section === 'spacetime') {
        sealName = '时';
    } else {
        const pn = (typeof settings !== 'undefined' && settings.partnerName) || '梦角';
        sealName = pn.length ? pn.charAt(0) : '梦';
    }
    if (sealInner) sealInner.textContent = sealName;

    // ==== 构建信封正文行（薄巧龙藏手写） ====
    let partnerName = (typeof settings !== 'undefined' && settings.partnerName) || '亲爱的';
    let myName = (typeof settings !== 'undefined' && settings.myName) || '你';
    let saluteLine, signName;
    if (section === 'outbox') {
        saluteLine = `致 ${partnerName}：`;
        signName = myName;
    } else if (section === 'spacetime') {
        saluteLine = `致 ${myName}：`;
        signName = '时空';
    } else {
        saluteLine = myName;
        signName = partnerName;
    }
    window.__letterLines = [
        { cls:'sl', text: saluteLine },
        { cls:'cn', text: letter.content },
        { cls:'sg', text: signName },
        { cls:'dt', text: fullDateStr }
    ];

    // ==== 信封上方提示区：原信 & eta ====
    const origCtx = document.getElementById('env-view-original-ctx');
    const origText = document.getElementById('env-view-original-text');
    const origExpand = document.getElementById('env-view-original-expand');
    let originalContent = '';
    if (section === 'inbox' && letter.originalContent) originalContent = letter.originalContent;
    else if (section === 'outbox' && letter.replyToSection && letter.replyToId) originalContent = getOriginalContent(letter.replyToSection, letter.replyToId);
    if (origCtx && origText) {
        if (originalContent) {
            origText.textContent = originalContent;
            origText.style.maxHeight = '60px';
            origCtx.style.display = 'block';
            if (origExpand) {
                origExpand.style.display = originalContent.length > 120 ? 'block' : 'none';
                origExpand.textContent = '展开查看全文';
            }
        } else {
            origCtx.style.display = 'none';
        }
    }

    const etaEl = document.getElementById('env-view-reply-eta');
    if (etaEl) {
        if (section === 'outbox' && letter.status === 'pending' && letter.replyTime) {
            const eta = new Date(letter.replyTime);
            const hh = String(eta.getHours()).padStart(2,'0');
            const mm = String(eta.getMinutes()).padStart(2,'0');
            const sameDay = eta.toDateString() === new Date().toDateString();
            const etaStr = sameDay ? `今天 ${hh}:${mm}` : `${eta.getMonth()+1}/${eta.getDate()} ${hh}:${mm}`;
            etaEl.textContent = `⏳ 预计 ${etaStr} 回信`;
            etaEl.style.display = 'block';
        } else {
            etaEl.style.display = 'none';
        }
    }

    // 编辑/回复按钮保留原逻辑
    document.getElementById('env-edit-input').value = letter.content;
    document.getElementById('env-view-content').style.display = 'block';
    document.getElementById('env-view-edit').style.display = 'none';
    document.getElementById('env-view-edit-btn').style.display = (section === 'outbox' || section === 'spacetime') ? 'inline-flex' : 'none';
    document.getElementById('env-view-save-btn').style.display = 'none';
    const replyBtn = document.getElementById('env-view-reply-btn');
    if (replyBtn) {
        replyBtn.style.display = (section === 'inbox' || section === 'spacetime') ? 'inline-flex' : 'none';
        replyBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:4px;"><path d="M22 2L11 13"/><path d="M22 2L15 22 11 13 2 9l20-7z"/></svg>回复';
        replyBtn.dataset.mode = '';
        replyBtn.className = 'modal-btn modal-btn-secondary';
    }

    // ==== 打开 modal，自动播放信封动画 ====
    const viewModal = document.getElementById('envelope-view-modal');
    if (typeof homeShowModal === 'function') homeShowModal(viewModal); else showModal(viewModal);
    setTimeout(function(){
        window.__letterSkipToEnd();
    }, 180);
};

window.toggleEnvEdit = function() {
    const contentEl = document.getElementById('env-view-content');
    const editEl = document.getElementById('env-view-edit');
    const editBtn = document.getElementById('env-view-edit-btn');
    const saveBtn = document.getElementById('env-view-save-btn');
    const isEditing = editEl.style.display !== 'none';
    if (isEditing) {
        contentEl.style.display = 'block';
        editEl.style.display = 'none';
        editBtn.textContent = '编辑';
        saveBtn.style.display = 'none';
    } else {
        contentEl.style.display = 'none';
        editEl.style.display = 'block';
        editBtn.textContent = '取消';
        saveBtn.style.display = 'inline-flex';
    }
};

window.saveEnvEdit = function() {
    const newContent = document.getElementById('env-edit-input').value.trim();
    if (!newContent) { showNotification('内容不能为空', 'warning'); return; }
    const letters = editingEnvSection === 'outbox' ? envelopeData.outbox : editingEnvSection === 'spacetime' ? envelopeData.spacetime : envelopeData.inbox;
    const letter = letters.find(l => l.id === editingEnvId);
    if (letter) {
        letter.content = newContent;
        saveEnvelopeData();
        // 同步到信封正文并重新播放动画
        if (window.__letterLines && window.__letterLines.length > 1) {
            window.__letterLines[1].text = newContent;
        }
        showNotification('已保存修改', 'success');
        toggleEnvEdit();
        setTimeout(function(){ window.__letterSkipToEnd(); }, 80);
    }
};

window.closeEnvViewModal = function() {
    // 重置信封动画状态，下次打开是干净的
    if (typeof window.__letterReset === 'function') window.__letterReset();
    hideModal(document.getElementById('envelope-view-modal'));
};

// 回复时空来信（或收到的回信）
window.replyToEnvLetter = function() {
    const replyBtn = document.getElementById('env-view-reply-btn');
    if (!replyBtn) return;

    // 切换到回复输入模式
    const contentEl = document.getElementById('env-view-content');
    const editEl = document.getElementById('env-view-edit');
    const editBtn = document.getElementById('env-view-edit-btn');
    const saveBtn = document.getElementById('env-view-save-btn');
    const editInput = document.getElementById('env-edit-input');

    if (!contentEl || !editEl || !editInput) return;

    // 如果已经在回复模式，执行发送
    if (replyBtn.dataset.mode === 'sending') {
        const text = editInput.value.trim();
        if (!text) { showNotification('回复内容不能为空', 'warning'); return; }

        // 使用自定义设置或默认值（默认 30 分钟 ~ 2 小时，不长不短）
        let minMs = 30 * 60 * 1000, maxMs = 2 * 60 * 60 * 1000;
        if (typeof settings !== 'undefined' && settings.envelopeCustomRuleEnabled) {
            const unitToMs = { minutes: 60 * 1000, hours: 60 * 60 * 1000, days: 24 * 60 * 60 * 1000 };
            const minVal = settings.envelopeReplyMinVal || 10;
            const maxVal = settings.envelopeReplyMaxVal || 24;
            const minUnit = unitToMs[settings.envelopeReplyMinUnit] || unitToMs.hours;
            const maxUnit = unitToMs[settings.envelopeReplyMaxUnit] || unitToMs.hours;
            minMs = minVal * minUnit;
            maxMs = maxVal * maxUnit;
        }
        const randomMs = Math.random() * (maxMs - minMs) + minMs;
        const replyTime = Date.now() + randomMs;

        const newId = 'env_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
        const replyLetter = {
            id: newId,
            content: text,
            sentTime: Date.now(),
            replyTime: replyTime,
            status: 'pending',
            replyToId: editingEnvId,       // 关联到哪封信
            replyToSection: editingEnvSection  // 关联到哪个板块
        };
        envelopeData.outbox.push(replyLetter);
        saveEnvelopeData();

        // 退出回复模式
        contentEl.style.display = 'block';
        editEl.style.display = 'none';
        replyBtn.textContent = '回复';
        replyBtn.dataset.mode = '';
        replyBtn.className = 'modal-btn modal-btn-secondary';
        if (editBtn) editBtn.style.display = 'inline-flex';
        if (saveBtn) saveBtn.style.display = 'none';

        // 获取梦角昵称
        const pName = (typeof settings !== 'undefined' && settings.partnerName) ? settings.partnerName : '梦角';

        showNotification(`回信已寄出，正在加急寄给 ${pName} ✉️`, 'success');
        hideModal(document.getElementById('envelope-view-modal'));
        renderEnvelopeLists();
        return;
    }

    // 进入回复模式
    contentEl.style.display = 'none';
    editEl.style.display = 'block';
    editInput.value = '';
    editInput.placeholder = '写下你的回复...';
    editInput.focus();
    if (editBtn) editBtn.style.display = 'none';
    if (saveBtn) saveBtn.style.display = 'none';

    replyBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:4px;"><path d="M22 2L11 13"/><path d="M22 2L15 22 11 13 2 9l20-7z"/></svg>发送';
    replyBtn.dataset.mode = 'sending';
    replyBtn.className = 'modal-btn modal-btn-primary';
};

window.deleteEnvLetter = function(event, section, id) {
    event.stopPropagation();
    if (!confirm('确定要删除这封信吗？')) return;
    if (section === 'outbox') {
        envelopeData.outbox = envelopeData.outbox.filter(l => l.id !== id);
    } else if (section === 'spacetime') {
        envelopeData.spacetime = envelopeData.spacetime.filter(l => l.id !== id);
    } else {
        envelopeData.inbox = envelopeData.inbox.filter(l => l.id !== id);
    }
    saveEnvelopeData();
    renderEnvelopeLists();
    showNotification('已删除', 'success');
};

window.openNewEnvelopeForm = function() {
    document.getElementById('env-outbox-section').style.display = 'none';
    document.getElementById('env-inbox-section').style.display = 'none';
    document.getElementById('env-spacetime-section').style.display = 'none';
    document.getElementById('env-main-close-btn').style.display = 'none';
    document.getElementById('env-compose-title').textContent = '写一封信';
    document.getElementById('envelope-input').value = '';
    document.getElementById('env-send-to-chat').checked = false;
    document.getElementById('env-compose-form').style.display = 'block';
};

window.cancelEnvelopeCompose = function() {
    document.getElementById('env-compose-form').style.display = 'none';
    document.getElementById('env-main-close-btn').style.display = 'flex';
    document.getElementById('env-outbox-section').style.display = currentEnvTab === 'outbox' ? 'block' : 'none';
    document.getElementById('env-inbox-section').style.display = currentEnvTab === 'inbox' ? 'block' : 'none';
    document.getElementById('env-spacetime-section').style.display = currentEnvTab === 'spacetime' ? 'block' : 'none';
};

function handleSendEnvelope() {
    const text = document.getElementById('envelope-input').value.trim();
    if (!text) { showNotification('信件内容不能为空', 'warning'); return; }

    const sendToChat = document.getElementById('env-send-to-chat').checked;
    const scheduleSend = document.getElementById('env-schedule-send').checked;
    const scheduleTimeInput = document.getElementById('env-schedule-time').value;

    // 检查是否定时发送
    let scheduleTime = null;
    if (scheduleSend && scheduleTimeInput) {
        scheduleTime = new Date(scheduleTimeInput).getTime();
        if (scheduleTime <= Date.now()) {
            showNotification('定时时间必须在未来', 'warning');
            return;
        }
    }

    if (sendToChat && !scheduleSend) {
        addMessage({ id: Date.now(), sender: 'user', text: `【寄出的信】\n${text}`, timestamp: new Date(), status: 'sent', type: 'normal' });
    }

    // 使用自定义设置或默认值（默认 30 分钟 ~ 2 小时，不长不短）
    let minMs = 30 * 60 * 1000, maxMs = 2 * 60 * 60 * 1000;
    if (typeof settings !== 'undefined' && settings.envelopeCustomRuleEnabled) {
        const unitToMs = { minutes: 60 * 1000, hours: 60 * 60 * 1000, days: 24 * 60 * 60 * 1000 };
        const minVal = settings.envelopeReplyMinVal || 10;
        const maxVal = settings.envelopeReplyMaxVal || 24;
        const minUnit = unitToMs[settings.envelopeReplyMinUnit] || unitToMs.hours;
        const maxUnit = unitToMs[settings.envelopeReplyMaxUnit] || unitToMs.hours;
        minMs = minVal * minUnit;
        maxMs = maxVal * maxUnit;
    }
    const randomMs = Math.random() * (maxMs - minMs) + minMs;
    const replyTime = Date.now() + randomMs;
    const newId = 'env_' + Date.now() + '_' + Math.random().toString(36).substr(2,4);

    // 创建信件对象
    const letterObj = {
        id: newId, content: text,
        sentTime: Date.now(), replyTime,
        status: 'pending'
    };

    // 如果是定时发送，添加 schedule 相关字段
    if (scheduleSend && scheduleTime) {
        letterObj.scheduleTime = scheduleTime;
        letterObj.status = 'scheduled';  // scheduled 状态表示等待定时发送
        letterObj.sendToChat = sendToChat;  // 记录是否需要发送到聊天记录
    }

    envelopeData.outbox.push(letterObj);
    saveEnvelopeData();

    cancelEnvelopeCompose();
    switchEnvTab('outbox');

    // 获取梦角昵称
    const pName = (typeof settings !== 'undefined' && settings.partnerName) ? settings.partnerName : '梦角';

    if (scheduleSend && scheduleTime) {
        const scheduleDateStr = new Date(scheduleTime).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        showNotification(`信件已设定，将在 ${scheduleDateStr} 寄给 ${pName} ✉️`, 'success');
    } else {
        // 显示具体预计回信时间点
        const eta = new Date(replyTime);
        const now = new Date();
        const sameDay = eta.toDateString() === now.toDateString();
        const nextDay = new Date(now.getTime() + 86400000).toDateString() === eta.toDateString();
        const hh = String(eta.getHours()).padStart(2,'0');
        const mm = String(eta.getMinutes()).padStart(2,'0');
        let etaStr;
        if (sameDay) etaStr = `今天 ${hh}:${mm}`;
        else if (nextDay) etaStr = `明天 ${hh}:${mm}`;
        else etaStr = `${eta.getMonth()+1}/${eta.getDate()} ${hh}:${mm}`;
        showNotification(`信件已寄出，预计 ${etaStr} 收到 ${pName} 的回信 ✉️`, 'success');
    }
}

// 时空来信：系统随机写信给用户（使用回复库）
function generateRandomEnvelopeLetter() {
    // 使用回复库生成信件内容（含兜底）
    const sourcePool = getEnvelopeSourcePool();
    
    // 随机选择 5-12 句话合成一段信件，统一使用句号
    const sentenceCount = Math.floor(Math.random() * 8) + 5;
    let sentences = [];
    for (let i = 0; i < sentenceCount; i++) {
        const randomSentence = sourcePool[Math.floor(Math.random() * sourcePool.length)];
        sentences.push(randomSentence + '。');
    }
    // 合成一段，在句号后随机插入换行（确保不拆分句子）
    let content = sentences.join('');
    // 找到所有句号的位置
    const periodPositions = [];
    for (let i = 0; i < content.length; i++) {
        if (content[i] === '。') periodPositions.push(i);
    }
    // 随机选择 1-3 个句号位置插入换行
    const breakCount = Math.min(Math.floor(Math.random() * 3) + 1, periodPositions.length);
    const shuffledPositions = periodPositions.sort(() => Math.random() - 0.5);
    for (let b = 0; b < breakCount; b++) {
        const pos = shuffledPositions[b] + 1; // 在句号后面插入
        content = content.substring(0, pos) + '\n' + content.substring(pos);
        // 更新后续位置（因为插入了字符）
        for (let j = b + 1; j < shuffledPositions.length; j++) {
            if (shuffledPositions[j] > pos - 1) shuffledPositions[j]++;
        }
    }
    
    // 创建信件放入时空来信
    const newLetter = {
        id: 'auto_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        content: content.trim(),
        receivedTime: Date.now(),
        isNew: true
    };
    
    envelopeData.spacetime.push(newLetter);
    saveEnvelopeData();
    
    // 显示通知
    if (typeof showNotification === 'function') {
        showNotification('📬 收到一封来自时空的信件！', 'success');
    }
    
    // 如果信封模态框打开，刷新列表
    if (currentEnvTab === 'spacetime') {
        renderEnvelopeLists();
    }
}

// 暴露到全局
window.generateRandomEnvelopeLetter = generateRandomEnvelopeLetter;

