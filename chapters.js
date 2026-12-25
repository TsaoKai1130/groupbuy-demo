/* 其他功能：每段自成一格，順序和規則照真實系統。人名、店名、電話、帳號全是虛構的。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./mini.js'), require('./engine.js'))
  else root.Chapters = factory(root.Mini, root.Engine)
})(typeof self !== 'undefined' ? self : this, function (Mini, Engine) {
  const { I, big, alt, row, rows, note, sec, photo, tick, warn, list, todo, hero, num, fakepay, $, m, SHOP } = Mini.ui
  const G = Engine.P
  const sum = (l, f) => l.reduce((a, x) => a + f(x), 0)
  /* ---------- 小零件 ---------- */
  const filled = note('試玩已經幫你填好，不用打字。')
  const fld = (label, val, o = {}) => `<div class="fld${val ? '' : ' none'}"><span>${label}${o.opt ? '<i>不填也可以</i>' : ''}</span><b>${val || '（還沒填）'}</b>${o.s ? `<small>${o.s}</small>` : ''}</div>`
  const flds = (...l) => `<div class="flds">${l.filter(Boolean).join('')}</div>`
  const pick = (legend, key, now, l) => `<fieldset class="opts"><legend>${legend}</legend>${l.map(([k, t, d]) => `<button role="radio" aria-checked="${now === k}" data-act="set" data-v="${key}=${k}"><i></i><span>${t}${d ? `<small>${d}</small>` : ''}</span></button>`).join('')}</fieldset>`
  const step = (key, val, u, lo, hi, name) => `<div class="mstep"><button data-act="num" data-v="${key}-" aria-label="${name}少一點"${val <= lo ? ' disabled' : ''}>${I.minus}</button><output><b>${m(val)}</b>${u}</output><button data-act="num" data-v="${key}+" aria-label="${name}多一點"${val >= hi ? ' disabled' : ''}>${I.plus}</button></div>`
  const item = (pic, t, d, right) => `<li>${pic ? photo(pic, 'xs') : ''}<div><b>${t}</b>${d ? `<small>${d}</small>` : ''}</div>${right || ''}</li>`
  const items = (...l) => `<ul class="lns">${l.flat().filter(Boolean).join('')}</ul>`
  const ppl = (l) => `<ul class="ppl">${l.map(([a, b, c, k]) => `<li><b>${a}</b><span>${b}</span><em class="${k || ''}">${c}</em></li>`).join('')}</ul>`
  const link = (t, s, done) => `<div class="acct"><div><small>${t}</small><b>${s}</b></div><button class="mini" data-act="copy" data-v="link">${done ? '已複製' : '複製'}</button></div>`
  const stop = (t) => `<p class="warn">${t}</p>`
  const C = []

  /* ================= 1. 邀請新團主，到可以開團 ================= */
  const DOC = (s) => (s.kind === 'p' ? [['id', '身分證正面'], ['bank', '收分潤的存摺封面']] : [['id', '公司登記資料'], ['auth', '授權書（誰能代表公司簽）'], ['bank', '公司的存摺封面']])
  const docs = (l) => `<div class="docs">${l.map(([t, n, bad]) => `<div class="${bad ? 'bad' : ''}"><small>示範照片</small><b>${n}</b><span>${t}</span></div>`).join('')}</div>`
  const DEAL = () => rows(row('你賺的', '每份固定金額', '開團前就看得到，隔月總部匯給你'), row('你收的現金', '全部匯回總部', '收到的隔天晚上 6:00 前，過期會先不能開新團'), row('沒人拿的貨', '不用你賠', '準時帶回總部就好'), row('領走後弄丟、放壞', '要賠', '賣價扣掉你賺的，從分潤扣'), row('打開才發現壞的', '不直接算你的', '總部先查原因'), row('客人退款', '退掉的那份不算你賺的'), row('不想做了', '隨時可以說', '手上的做完、錢算清楚就結束'))
  /* 邀請過期才重寄的話，後面整串晚 4 天 */
  const dayA = (s, n, t) => `第 ${n + (s.ev.e_open === 'late' ? 4 : 0)} 天 ${t}`
  const nm = (s) => (s.kind === 'p' ? '林阿娟' : '阿娟小舖')
  C.push({
    id: 'joinhost', name: '加入當團主', line: '收到邀請、填資料、簽合作', roles: ['host', 'hq'], from: { host: 'accept' },
    names: { host: '新團主阿娟', hq: '總部' }, title: { host: '阿娟的團', hq: SHOP },
    intro: { host: `你是阿娟，想在自己社區揪團。${SHOP}剛傳了一個邀請給你。`, hq: `你是${SHOP}的老闆，想請阿娟來當團主。` },
    wait: (s, b) => (s.role === 'hq' && b.id === 'e_doc' ? ['阿娟送資料來了', '打開看看，名字和照片對不對。'] : s.role === 'host' && b.id === 'approve2' ? ['總部明天會再打', '資料都還在，不用重填。記得接沒看過的電話。'] : null),
    init: () => ({ kind: 'p', got: {}, call: 'tel', slot: 'pm' }),
    beats: [
      { id: 'invite', role: 'hq', t: '邀請新團主', at: '第 1 天 10:00', w: '總部發邀請', subs: 2,
        now: () => ['多一位團主', '阿娟想在自己社區揪團，發個邀請給阿娟。', '邀請阿娟'],
        task: (s) => s.sub === 0
          ? ['邀請新團主', `${filled}${flds(fld('團主名稱', '阿娟的好物團', { s: '顧客會看到' }), fld('賣場網址', 'ajuan', { s: '英文或數字，不能跟別人一樣' }), fld('負責人信箱', 'ajuan@example.com', { s: '邀請信會寄到這裡' }), fld('負責人姓名', '林阿娟', { opt: 1 }), fld('手機', '0900-000-123', { opt: 1, s: '先填好，阿娟就不用再填' }))}`, big('建立，產生邀請', 'next')]
          : ['把邀請傳給阿娟', `${link('邀請連結', '示範網址／邀請／ajuan', s.copied === 'link')}${list(tick('邀請信已經寄到阿娟的信箱'), warn('連結只會出現這一次', '想用 LINE 傳，先複製，再自己貼給阿娟'))}${rows(row('可以用多久', '3 天'), row('可以用幾次', '1 次'))}${note('只傳給阿娟本人，不要貼在群組。')}`, big('傳給阿娟了', 'do')],
        res: () => ['邀請送出了', '阿娟打開連結，就能開始填資料。'] },
      { id: 'e_open', role: 'fate', for: ['hq'], t: '等阿娟打開', at: '第 1 天 12:00', w: '阿娟打開邀請', ask: '阿娟有打開邀請嗎？', opts: [['ok', '當天就打開了'], ['late', '太忙，3 天都沒打開']], def: 'ok' },
      { id: 'resend', role: 'hq', t: '重寄過期的邀請', at: '第 5 天 09:00', w: '總部重寄邀請', when: (s) => s.ev.e_open === 'late',
        now: () => ['阿娟的邀請過期了', '阿娟這幾天太忙，沒打開。3 天到了，舊連結不能用。', '看看怎麼辦'],
        task: (s) => ['換一個新連結', `${link('新的邀請連結', '示範網址／邀請／ajuan-2', s.copied === 'link')}${rows(row('新連結可以用到', '第 8 天 09:00'), row('舊連結', '不能用了'))}${note('阿娟的資料都還在，不用重填。')}`, big('重寄給阿娟', 'do')],
        res: () => ['重寄好了', '從現在開始，再算 3 天。'], news: { host: () => '總部重寄了邀請給你' } },
      { id: 'accept', role: 'host', t: '打開邀請', at: (s) => dayA(s, 1, '12:30'), w: '阿娟打開邀請',
        now: () => [`${SHOP}邀請你當團主`, '你負責揪鄰居、發貨，進貨和收匯款由總部處理。', '看看怎麼加入'],
        task: () => ['加入要做這三件', `${todo(['用 LINE 登入', '以後都用這個 LINE 進來，不用記密碼'], ['填資料、看合作內容', '個人：準備身分證、存摺的照片。公司：登記資料、授權書、存摺'], ['等總部打電話跟你確認', '通過之後就能開團'])}${note('現在不用付錢，也不用先囤貨。')}`, `<p class="fakepay">這是試玩，不會真的登入 LINE。</p>` + big('用 LINE 登入', 'do') + alt('不用 LINE，改設密碼（試玩省略）', 'pw')], acts: { pw: (s) => { s.pw = 1; return 'done' } },
        res: (s) => ['登入好了', `${s.pw ? '試玩跳過了設密碼，正式的會請你設。' : ''}還不算開始合作。填好資料、總部通過了才算。`], news: { hq: () => '阿娟打開邀請了' } },
      { id: 'info', role: 'host', t: '填合作資料', at: (s) => dayA(s, 1, '12:35'), w: '阿娟填合作資料', subs: 3,
        now: () => ['填合作資料', '填完送給總部審核，通過才能開團。', '開始填'],
        set: { kind: ['p', 'c'] },
        acts: { snap: (s) => { const d = DOC(s).find(([k]) => !s.got[k]); if (d) s.got[d[0]] = 1 } }, enter: (s) => { s.got = {} },
        task: (s) => { const d = DOC(s), left = d.filter(([k]) => !s.got[k])
          return s.sub === 0 ? ['第 1 步：你是誰', `${pick('用什麼身分合作？', 'kind', s.kind, [['p', '我自己', '要放 2 張照片'], ['c', '公司或行號', '要放 3 張照片']])}${flds(fld(s.kind === 'p' ? '本人姓名' : '公司全名', nm(s)), fld(s.kind === 'p' ? '身分證末四碼' : '統一編號末四碼', '0000', { s: '只要最後四個數字' }), fld('手機', '0900-000-123', { s: '總部會打這支電話確認是你' }))}${filled}`, big('下一步', 'next')]
            : s.sub === 1 ? ['第 2 步：看內容、放照片', `${sec('合作內容')}${DEAL()}${sec('放照片')}${note('照片只有你和總部審核的人看得到。')}${list(d.map(([k, t]) => (s.got[k] ? tick(t, '放好了') : `<li><i class="e"></i><span>${t}<small>還沒放</small></span></li>`)))}`, left.length ? `<p class="fakepay">試玩會放假照片，不會打開相機。</p>` + big(`放「${left[0][1]}」`, 'snap') : big('照片都好了，下一步', 'next')]
              : ['第 3 步：看一次，送出', `${rows(row('合作的人', nm(s)), row(s.kind === 'p' ? '身分證末四碼' : '統一編號末四碼', '0000'), row('手機', '0900-000-123'), row('照片', `${d.length} 張`, d.map((x) => x[1]).join('<br>')))}${sec('你同意這樣合作')}${DEAL()}${note('有錯的話，按左上角回去改。送出後，等總部看完才能再改。')}`, big('我同意，送給總部', 'do')] },
        auto: (s) => { DOC(s).forEach(([k]) => { s.got[k] = 1 }) },
        res: () => ['送出了', '總部看過資料，會打電話跟你確認。'], news: { hq: () => '阿娟送來合作資料' } },
      { id: 'e_doc', role: 'fate', for: ['hq', 'host'], t: '總部看照片', at: (s) => dayA(s, 1, '14:00'), w: '總部看資料', ask: '阿娟放的照片，名字都對嗎？', opts: [['ok', '都對'], ['bad', '存摺是別人的名字']], def: 'bad' },
      { id: 'review', role: 'hq', t: '看合作資料', at: (s) => dayA(s, 1, '15:00'), w: '總部看資料',
        now: () => ['阿娟的資料來了', '看一下名字和照片對不對。', '去看資料'],
        task: (s) => s.ev.e_doc === 'ok' ? ['看資料', `${rows(row('合作的人', nm(s)), row('手機', '0900-000-123'))}${sec('照片上的名字，要一樣')}${docs(DOC(s).map(([, t]) => [t, nm(s)]))}${note('名字都一樣。接著打電話，確認是阿娟本人。')}`, big('資料都對，下一步', 'do')]
          : ['看資料', `${rows(row('合作的人', nm(s)), row('手機', '0900-000-123'))}${sec('照片上的名字，要一樣')}${docs(DOC(s).map(([k, t]) => [t, k === 'bank' ? '林大明' : nm(s), k === 'bank']))}${note('存摺是別人的名字。分潤要匯給簽合作的人，先請阿娟換一張。')}`, big('退回，請阿娟補', 'do')],
        res: (s) => s.ev.e_doc === 'ok' ? ['資料都對', '最後確認是本人，就能通過。'] : ['退回去了', '也打個電話跟阿娟說一聲，請阿娟換存摺照片。'], news: { host: (s) => (s.ev.e_doc === 'ok' ? '總部看過資料，都對' : '總部看過資料，有一張要換') } },
      { id: 'fix', role: 'host', t: '補資料', at: (s) => dayA(s, 1, '18:20'), w: '阿娟補資料', when: (s) => s.ev.e_doc === 'bad',
        now: () => ['有一張照片要換', '存摺上的名字跟你填的不一樣。', '去換照片'],
        acts: { snap: (s) => { s.got.bank = 1 } }, enter: (s) => { s.got.bank = 0 }, auto: (s) => { s.got.bank = 1 },
        task: (s) => { const t = DOC(s).find(([k]) => k === 'bank')[1]; return ['換一張照片', `${sec('總部說')}${note(`存摺的名字是「林大明」，要換成${nm(s)}的。`)}${sec('照片')}${list(DOC(s).filter(([k]) => k !== 'bank').map(([, x]) => tick(x, '沒問題，不用換')), s.got.bank ? tick(t, `換好了，名字是${nm(s)}`) : warn(t, '要換'))}`, s.got.bank ? big('重新送出', 'do') : '<p class="fakepay">試玩會放假照片，不會打開相機。</p>' + big(`換「${t}」`, 'snap')] },
        res: () => ['重新送出了', '總部看過就會打電話給你。'], news: { hq: () => '阿娟換好照片了' } },
      { id: 'e_tel', role: 'fate', for: ['host'], t: '總部打電話', at: (s) => dayA(s, 2, '09:50'), w: '總部打電話來', ask: '總部打電話來確認，你有接到嗎？', opts: [['tel', '有，說好了'], ['miss', '沒接到']], def: 'tel', pick: (s, v) => { s.call = v } },
      { id: 'approve', role: 'hq', t: '確認本人、通過', at: (s) => dayA(s, 2, '10:00'), w: '總部確認',
        now: (s) => [s.ev.e_doc === 'ok' ? '確認是阿娟本人' : '阿娟換好照片了', '資料都對了。最後要確認電話那頭真的是阿娟。', '去確認'],
        set: { call: ['tel', 'meet', 'miss'] },
        task: (s) => ['確認是本人', `${docs(DOC(s).map(([, t]) => [t, nm(s)]))}${pick('怎麼確認的？', 'call', s.call, [['tel', '打 0900-000-123 確認過了', '總部自己打，系統不會幫你打'], ['meet', '當面確認過了'], ['miss', '打了，沒人接', '沒確認到就不能通過']])}${note(s.call === 'miss' ? '資料先留著，不用重填。明天再打一次。' : '通過後，阿娟就能開團、代收現金、來總部領貨。通過了不能收回，要看清楚。')}`, big(s.call === 'miss' ? '先不通過，明天再打' : '資料正確，通過', 'do')],
        res: (s) => s.call === 'miss' ? ['先留著', '明天早上會再放到你的首頁。'] : ['通過了', '阿娟重新打開，就能開團。'], news: { host: (s) => (s.call === 'miss' ? '總部打給你，你沒接到' : '總部通過了你的資料') } },
      { id: 'approve2', role: 'hq', t: '再打一次電話', at: (s) => dayA(s, 3, '10:00'), w: '總部再打一次', when: (s) => s.call === 'miss',
        now: () => ['再打給阿娟', '昨天沒人接，資料都還在。', '去確認'],
        task: (s) => ['再打一次', `${rows(row('合作的人', nm(s)), row('手機', '0900-000-123', '這次接了，確認是本人'))}${note('通過後，阿娟就能開團、代收現金、來總部領貨。通過了不能收回。')}`, big('是本人，通過', 'do')],
        res: () => ['通過了', '阿娟重新打開，就能開團。'], news: { host: () => '總部又打來，確認好了，通過了' } },
      { id: 'point', role: 'host', t: '設定取貨地點', at: (s) => dayA(s, s.done.approve2 ? 3 : 2, '12:00'), w: '阿娟設定取貨地點',
        now: () => ['通過了，還差取貨地點', '填好鄰居要去哪裡拿，就能開第一團。', '設定取貨地點'],
        set: { slot: ['pm', 'night'] },
        task: (s) => ['取貨地點', `${flds(fld('地點名稱', '福安里活動中心'), fld('地址', '福安路 20 號'))}${pick('有貨要拿的那幾天，幾點可以來？', 'slot', s.slot, [['pm', '14:00～20:00'], ['night', '18:00～21:00']])}${note('平常不用顧。這是你自己決定的，不用等總部同意。開團之後，那一團的地點就固定。')}`, big('存好', 'do')],
        res: () => ['都準備好了', '可以開第一團了。'], news: { hq: () => '阿娟設好取貨地點' } },
    ],
    thing: { host: (s) => track([['打開邀請', 'accept'], ['填資料', 'info'], ['總部確認', s.call === 'miss' ? 'approve2' : 'approve'], ['取貨地點', 'point']], s), hq: (s) => (s.done.invite ? `<section class="thing"><h3 class="tt">阿娟的好物團</h3>${track([['打開邀請', 'accept'], ['填資料', 'info'], ['確認', s.call === 'miss' ? 'approve2' : 'approve'], ['能開團', 'point']], s, 1)}</section>` : '') },
    sheets: [
      { id: 'deal', role: 'hq', t: '合作內容寫了什麼', b: () => rows(row('團主賺的', '每份固定金額'), row('代收的現金', '隔天晚上 6:00 前匯回'), row('沒人拿的貨', '團主不用賠', '準時帶回總部'), row('領走後弄丟、放壞', '團主賠', '賣價扣掉團主會賺的，從分潤扣'), row('弄丟現金', '團主補'), row('打開才發現壞的', '先查原因', '不直接算團主的'), row('客人退款', '那份不算分潤'), row('不想做了', '隨時可以說', '手上的清完才結束')) + note('正式使用前，最好請律師看過。這份由總部自己寫，每位團主都看同一份。之後改了內容，已經簽好的照舊，團主想換新版再重新送一次。') },
      { id: 'see', role: 'hq', t: '團主看得到什麼', b: () => list(tick('自己這團的訂單、要收的現金'), tick('每賣一份自己賺多少')) + sec('看不到的') + rows(row('你的進價', '看不到'), row('你賺多少', '看不到'), row('別的團主的客人', '看不到')) },
      { id: 'ask', role: 'host', t: '會不會賠錢、怎麼領貨', b: () => rows(row('沒人拿的貨', '不用你賠', '準時帶回總部就好'), row('領貨時就少、就壞', '不用你賠', '當場就要說'), row('打開才發現壞的', '不直接算你的', '總部先查原因'), row('領走後弄丟、放壞', '要賠', '賣價扣掉你賺的，從分潤扣'), row('弄丟現金', '要自己補'), row('不想做了', '隨時可以說', '手上的做完、錢算清楚就結束'), row('要先付錢嗎', '不用'), row('要囤貨嗎', '不用', '成團後總部才叫貨'), row('貨怎麼拿', '到總部領', '到貨會通知你'), row('太晚匯現金', '先不能開新團', '匯回去就恢復'), row('換手機怎麼辦', '要請總部重新確認', '確認前先不能開新團')) + note('這是示範的寫法，實際照你簽的合作內容。') },
    ],
    end: { host: () => ['你是團主了', '總部選好菜，你決定要不要開。', '<button class="btn" data-jump="main:host">換成小慧，看怎麼開團</button><p class="note">這是另一段，從第 1 天重新開始。</p>'], hq: () => ['阿娟可以開團了', '以後你開新的團，阿娟的首頁也會看到。', '<button class="btn" data-jump="main:hq">換一段，看總部怎麼開團</button><p class="note">這是另一段，從第 1 天重新開始，裡面沒有阿娟。</p>'] },
  })
  function track(l, s, inner) { const now = l.findIndex(([, x]) => !s.done[x]); const h = `<ol class="ph" aria-label="進度">${l.map(([n], i) => `<li class="${now < 0 || i < now ? 'on' : i === now ? 'now' : ''}">${n}</li>`).join('')}</ol>`; return inner ? h : `<section class="thing">${h}</section>` }

  /* ================= 2. 上架新商品 ================= */
  const TAGS = [['產地', '台灣'], ['淨重', '12 顆，共 420 克'], ['成分', '豬肉、麵粉、洋蔥、醬油'], ['保存', '冷凍，零下 18 度，12 個月'], ['負責廠商', '阿春手作（示範）']]
  const least = (s) => Math.ceil((G.c.cost + s.share + 30) / 10) * 10
  const left = (s) => s.price - G.c.cost - s.share
  C.push({
    id: 'listing', name: '上架一樣新商品', line: '加供應商、定價格、標示，到能開團', roles: ['hq'],
    names: { hq: '總部' }, title: { hq: SHOP }, intro: { hq: `你是${SHOP}的老闆，阿春手作想請你賣手工燒賣。` },
    init: () => ({ acc: 0, hold: 0, price: 180, share: 15, moq: 10, unit: '盒', tag: '', milk: 'wheat', q: 'early' }),
    beats: [
      { id: 'supplier', role: 'hq', t: '加一家供應商', at: '第 1 天 10:00', w: '總部加供應商', subs: 2,
        now: () => ['先把阿春手作加進來', '之後叫貨、付貨款都用這筆資料。', '加供應商'],
        task: (s) => s.sub === 0 ? ['新的供應商', `${filled}${flds(fld('供應商名稱', '阿春手作'), fld('聯絡人', '阿春', { opt: 1 }), fld('電話', '0900-000-456', { opt: 1 }), fld('匯款帳號', '示範銀行 0000-7777-7777', { opt: 1, s: '付貨款用' }))}`, big('下一步', 'next')]
          : ['再看一次匯款帳號', `${rows(row('供應商', '阿春手作'), row('匯款帳號', s.acc ? '0000-7777-7778' : '0000-7777-7777', '示範銀行'))}${note('貨款會匯到這裡，填錯很難要回來。最好打電話跟阿春唸一次。')}${s.acc ? stop('阿春說最後一碼唸錯了，已經改成 8。') : note('你們有兩位管理員的話，會請另一位來看。')}`, big('帳號正確，加進來', 'do') + (s.acc ? '' : alt('打去問，有一碼不對', 'wrong'))], acts: { wrong: (s) => { s.acc = 1 } },
        res: () => ['加好了', '阿春手作不用登入，叫貨時會收到一個連結。'] },
      { id: 'basic', role: 'hq', t: '放照片和名稱', at: '第 1 天 10:10', w: '總部填商品',
        now: () => ['放上手工燒賣', '照片、名稱、一份有多少。', '開始填'],
        set: { unit: ['盒', '包'] },
        task: (s) => ['商品資料', `${photo('shumai', '', '手工燒賣的照片')}${flds(fld('商品名稱', '手工燒賣'), fld('一份有多少', '12 顆'), fld('向誰進貨', '阿春手作'))}<p class="lb">用什麼單位賣？<small>上架後不能改</small></p><div class="seg" role="radiogroup" aria-label="單位">${['盒', '包'].map((u) => `<button role="radio" aria-checked="${s.unit === u}" data-act="set" data-v="unit=${u}">${u}</button>`).join('')}</div>${note('第一張照片是封面，最多放 12 張。')}`, big('下一步', 'do')],
        res: () => ['存成草稿了', '沒做完也可以先離開，回來再接著填。'] },
      { id: 'price', role: 'hq', t: '決定價格', at: '第 1 天 10:20', w: '總部定價格',
        now: () => ['要賣多少錢？', '加加減減，馬上看到你一份留多少。', '去定價格'],
        num: { price: () => [130, 260, 10], share: () => [0, 60, 5], moq: () => [5, 30, 1] },
        acts: { fix: (s) => { s.price = least(s) } }, auto: (s) => { if (left(s) < 30) { s.price = 180; s.share = 15 } },
        task: (s) => { const l = left(s); return ['決定價格', `${items(item('', '一份進價', `一箱 12 份，共 ${m(12 * G.c.cost)} 元。報價到第 7 天`, num(G.c.cost, '元')), item('', '賣給顧客', '', step('price', s.price, '元', 130, 260, '售價')), item('', '團主賺', '每賣一份', step('share', s.share, '元', 0, 60, '團主賺的')), item('', '幾份才成團', '每位團主分開算', step('moq', s.moq, s.unit, 5, 30, '成團份數')))}${hero(m(l), `元，一${s.unit}你留下的`)}${l < 30 ? stop(`規矩是一份至少留 30 元，現在${l < 0 ? '還賠錢' : '太少'}，不能拿去開團。最低要賣 ${least(s)} 元。`) : note(`賣完一箱 12 ${s.unit}，你留 ${$(l * 12)}。沒湊滿一箱的，會剩在你倉庫。`)}`, l < 30 ? big(`改成賣 ${least(s)} 元`, 'fix') : big('就這個價格', 'do')] },
        res: (s) => ['價格定好了', `一${s.unit}賣 ${s.price} 元，團主賺 ${s.share} 元，你留 ${left(s)} 元。`] },
      { id: 'label', role: 'hq', t: '填食品標示', at: '第 1 天 10:30', w: '總部填標示',
        now: () => ['還差食品標示', '賣吃的一定要寫，顧客也會看。', '去填標示'],
        acts: { paste: (s) => { s.tag = '1' } }, set: { milk: ['wheat', 'none'] }, auto: (s) => { s.tag = '1'; s.milk = 'wheat' }, enter: (s) => { s.tag = '' },
        task: (s) => s.tag ? ['看一下對不對', `${rows(...TAGS.map(([a, b]) => row(a, b)))}${pick('會讓人過敏的，再看一次', 'milk', s.milk, [['wheat', '有，小麥和大豆', '麵粉是小麥，醬油是大豆做的'], ['none', '都沒有']])}${s.milk === 'none' ? stop('成分有麵粉和醬油，應該要選「有」。') : ''}`, big(s.milk === 'none' ? '改成有，存好' : '都對，存好', 'do')]
          : ['食品標示', `${note('不用一格一格打。把阿春給的包裝文字整段貼上，會自動放到對的位置。')}<div class="chat"><div class="msg text">手工燒賣　淨重：12 顆 420 克　成分：豬肉、麵粉、洋蔥、醬油　產地：台灣　保存：冷凍 -18℃　保存期限：12 個月　廠商：阿春手作（示範）</div></div>`, big('貼上，自動填', 'paste')],
        fin: (s) => { s.milk = 'wheat' }, res: () => ['標示填好了', '跟包裝一樣，顧客點開商品就看得到。'] },
      { id: 'finish', role: 'hq', t: '完成上架', at: '第 1 天 10:40', w: '總部上架',
        now: () => ['最後看一次', '都對就上架。', '看一次'],
        task: (s) => ['都對嗎？', `${items(item('shumai', '手工燒賣', `12 顆，向阿春手作進貨`, num(s.price, '元')))}${list(tick('供應商', '阿春手作，帳號看過了'), tick('價格', `進價 ${G.c.cost}，團主賺 ${s.share}，你留 ${left(s)}`), tick('食品標示', '含過敏原：小麥、大豆'), tick('照片', '1 張'))}${note('上架之後，顧客還看不到。拿去開團，團主才能賣。')}`, big('完成上架', 'do') + alt('先存著，之後再開團', 'hold')], acts: { hold: (s) => { s.hold = 1; return 'done' } },
        res: (s) => s.hold ? ['存好了', '想賣的時候再拿去開團，資料都還在。'] : ['上架好了', '現在顧客還看不到，接著拿去開團。'] },
      { id: 'open', role: 'hq', t: '拿去開團', at: '第 1 天 10:45', w: '總部開團', when: (s) => !s.hold,
        now: () => ['拿燒賣去開團', '你打算收單 10 天。', '去開團'],
        set: { q: ['early', 'renew'] },
        task: (s) => ['開團前要注意', `${items(item('shumai', '手工燒賣', `滿 ${s.moq} ${s.unit}成團`, num(s.price, '元')))}${stop('阿春的報價只到第 7 天，收單 10 天會超過。')}${pick('怎麼辦？', 'q', s.q, [['early', '收單改成 7 天', '用現在的進價'], ['renew', '請阿春重新報價', '電話問過了，進價一樣，可以到第 30 天']])}${note('開賣之後，這一團的價格就固定，不能再改。')}`, big('開賣', 'do')],
        res: (s) => ['開賣了', `團主的首頁都會看到，收單 ${s.q === 'early' ? 7 : 10} 天。`] },
    ],
    thing: { hq: (s) => (s.done.supplier ? `<section class="thing"><h3 class="tt">手工燒賣</h3>${s.done.basic ? items(item('shumai', '手工燒賣', s.done.open ? '團主可以開團了' : s.done.finish ? '已上架，顧客還看不到' : '草稿', s.done.price ? num(s.price, '元') : '')) : ''}${track([['供應商', 'supplier'], ['照片', 'basic'], ['價格', 'price'], ['標示', 'label'], s.hold ? ['上架', 'finish'] : ['開團', 'open']], s, 1)}</section>` : '') },
    sheets: [{ id: 'who', role: 'hq', t: '誰看得到進價', b: () => list(tick('你（負責人）'), tick('管採購和供應商的人')) + rows(row('團主', '看不到'), row('顧客', '看不到'), row('其他員工', '看不到')) },
      { id: 'chg', role: 'hq', t: '以後想改價怎麼辦', b: () => rows(row('已經開賣的團', '不會變'), row('之後新開的團', '用新的價格')) + note('阿春漲價的話，要加一筆新的報價，舊的那筆不能直接改。') }],
    end: { hq: (s) => [s.hold ? '手工燒賣上架好了' : '手工燒賣開賣了', `一${s.unit}賣 ${s.price} 元，你留 ${left(s)} 元。${s.hold ? '還沒開團，顧客看不到。' : ''}`, photo('shumai', '', '手工燒賣的照片')] },
  })

  /* ================= 3. 平常會遇到的事 ================= */
  const FOUND = [['a', '陳太太', '315', '肋排 3 片', '淑芬的團'], ['b', '陳小姐', '662', '肋排 1 片、燒賣 2 盒', '小慧的團'], ['c', '陳先生', '128', '雞腿 2 包', '上個月，阿德的團']]
  const LOT = [['chicken', '香煎雞腿排', '剩 5 天到期', 12, '包', 1], ['ribs', '香草豬肋排', '剩 62 天', 8, '片'], ['shumai', '手工燒賣', '剩 180 天', 20, '盒']]
  const PERF = { 7: [['小慧', 14250, 18], ['淑芬', 12900, 15], ['阿德', 0, 0]], 30: [['淑芬', 52300, 58], ['小慧', 48600, 62], ['阿德', 21900, 31]] }
  C.push({
    id: 'daily', name: '總部平常的事', line: '找訂單、退款、盤點、看團主業績', roles: ['hq'],
    names: { hq: '總部' }, title: { hq: SHOP }, intro: { hq: `你是${SHOP}的老闆，今天有四件事找上門。` },
    init: () => ({ hit: '', who: 'sup', goods: 'scrap', ok: 'yes', cnt: 11, why: 'broken', p: '30' }),
    beats: [
      { id: 'find', role: 'hq', t: '幫客人查訂單', at: '週一 09:20', w: '總部查訂單', subs: 2,
        now: () => ['有客人打電話來', '「我姓陳，我的菜到了沒？電話末三碼 662。」', '查陳小姐的訂單'],
        acts: { hit: (s, v) => { s.hit = v; if (v === 'b') s.sub = 1 } }, enter: (s) => { s.hit = '' },
        task: (s) => s.sub === 0 ? ['找訂單', `<div class="tail">姓名、電話或訂單編號都可以<div class="fill">陳</div><small>試玩已幫你打好</small></div>${sec('找到 3 位，點電話對的那一位')}<ul class="hits">${FOUND.map(([k, n, t, q, h]) => `<li><button data-act="hit" data-v="${k}"${k === 'b' ? ' data-primary' : ''}><span><b>${n}</b><small>${q}，${h}</small></span><em>0912***${t}</em>${I.go}</button></li>`).join('')}</ul>${s.hit && s.hit !== 'b' ? stop('這位的電話末三碼不是 662，再看一次。') : ''}`, '']
          : ['陳小姐的訂單', `${rows(row('買了什麼', '肋排 1 片<br>燒賣 2 盒'), row('一共', '950 元'), row('付款', '已付款', '匯款，上週五收到'), row('現在', '貨到了，還沒拿'), row('去哪拿', '向陽街口自取點', '小慧的團，今天到晚上 8:00'))}${note('可以跟陳小姐說：貨到了，今天晚上 8:00 前去向陽街口找小慧，給小慧看取貨碼。')}`, big('跟陳小姐說完了', 'do')],
        res: () => ['查好了', '不用翻表格，打一個姓就找得到。'] },
      { id: 'refund', role: 'hq', t: '審核退款', at: '週一 10:05', w: '總部審核退款', subs: 2,
        now: () => ['有一位客人要退款', '阿桂的雞腿有 1 包破掉。', '看看這筆'],
        set: { who: ['sup', 'hq', 'host'], goods: ['scrap', 'keep'], ok: ['yes', 'no'] },
        task: (s) => s.sub === 0 ? ['阿桂要退款', `${rows(row('跟誰的團', '小慧'), row('退哪些', '雞腿 1 包', '訂了 4 包，其他 3 包沒問題'), row('退多少', '320 元', '照數量算好的，不能自己改'), row('阿桂說', '「袋子破了，肉都解凍了」', '沒有附照片'), row('退到哪', '原本匯款的帳戶', '阿桂自己選的'))}${pick('要退嗎？', 'ok', s.ok, [['yes', '同意退款'], ['no', '先不同意', '寫原因給阿桂，可以再申請一次']])}`, big('下一步', 'next')]
          : s.ok === 'no' ? ['跟阿桂說原因', `${flds(fld('原因，阿桂看得到', '請先拍一張袋子的照片，再申請一次。', { s: '試玩已經幫你填好' }))}${note('阿桂的 320 元先不退。阿桂再申請一次，會回到你的首頁。')}`, big('送出，先不退', 'do')]
            : ['同意之前，再看兩件', `${note('先幫你選了常見的，不對就改。')}${pick('是誰的問題？', 'who', s.who, [['sup', '供應商', '會留紀錄，之後好跟供應商談'], ['hq', '總部'], ['host', '團主']])}${pick('那包雞腿怎麼處理？', 'goods', s.goods, [['scrap', '丟掉'], ['keep', '不用還，客人自己處理']])}`, big('同意，退 320 元', 'do')],
        res: (s) => s.ok === 'yes' ? ['同意了', '錢還沒退出去，接著去匯。'] : ['告訴阿桂了', '阿桂會看到原因，補好照片可以再申請。'] },
      { id: 'e_res', role: 'fate', for: ['hq'], t: '等阿桂回覆', at: '週一 10:06', w: '阿桂回覆', ask: '阿桂看到原因之後呢？', opts: [['again', '補了照片，再申請一次'], ['drop', '說算了，不退了']], def: 'drop', when: (s) => s.done.refund && s.ok === 'no' },
      { id: 'refund2', role: 'hq', t: '再看一次退款', at: '週一 10:08', w: '總部再看一次', when: (s) => s.ev.e_res === 'again',
        now: () => ['阿桂補了照片', '袋子真的破了，肉也解凍了。', '再看一次'],
        task: () => ['阿桂再申請一次', `${rows(row('退哪些', '雞腿 1 包'), row('退多少', '320 元'), row('照片', '看得到袋子破一個洞'))}${note('同意之後，還要真的把錢匯出去。')}`, big('同意，退 320 元', 'do')],
        res: () => ['同意了', '錢還沒退出去，接著去匯。'] },
      { id: 'refundpay', role: 'hq', t: '把錢退回去', at: '週一 10:10', w: '總部退錢', when: (s) => !s.done.refund || s.ok === 'yes' || s.ev.e_res === 'again',
        now: () => ['把 320 元退給阿桂', '同意之後，還要真的匯出去。', '去退錢'],
        task: (s) => ['退錢給阿桂', `${rows(row('退給', '阿桂', '示範銀行 0000-5555-5555'), row('金額', '320 元'), row('小慧的分潤', '少 30 元', '退掉的那包不算，下個月初算分潤時扣'), s.who === 'host' ? row('小慧要賠', `${G.b.price - G.b.share} 元`, '賣價扣掉小慧本來會賺的，也從分潤扣') : '')}${note('系統不會自動匯款。平常先用你的網路銀行退回去，再回來按。')}`, fakepay + big('錢退好了', 'do')],
        res: (s) => ['退好了', `阿桂會收到通知，這筆就結案。${s.who === 'sup' ? '紀錄上寫的是供應商的問題，下次可以拿去談。' : s.who === 'host' ? '紀錄上寫的是團主的問題，記得跟小慧說一聲。' : ''}`] },
      { id: 'stock', role: 'hq', t: '盤點庫存', at: '週一 14:00', w: '總部盤點', subs: 2,
        now: () => ['有一批雞腿快到期', '剩 5 天。順便數一下，看跟系統一不一樣。', '去看庫存'],
        num: { cnt: () => [0, 20, 1] }, set: { why: ['broken', 'wrong'] },
        task: (s) => { const d = s.cnt - 12; return s.sub === 0 ? ['庫存', `${items(LOT.map(([p, n, d2, q, u, w]) => item(p, n, w ? `<em>${d2}</em>` : d2, num(q, u))))}${note('快到期的排最前面，可以先拿去門市或批發賣。')}`, big('數一下雞腿', 'next')]
          : ['你數到幾包？', `${items(item('chicken', '香煎雞腿排', '系統寫 12 包', step('cnt', s.cnt, '包', 0, 20, '雞腿')))}${d ? `${hero(`${d > 0 ? '多' : '少'} ${Math.abs(d)}`, '包')}${pick('為什麼不一樣？', 'why', s.why, d < 0 ? [['broken', '壞了，丟掉'], ['wrong', '之前數錯']] : [['wrong', '之前數錯'], ['broken', '其他原因']])}` : note('跟系統一樣，不用改。')}`, big(d ? `改成 ${s.cnt} 包` : '數量一樣，好了', 'do')] },
        res: (s) => s.cnt === 12 ? ['數量正確', '不用改，這批剩 5 天，記得先拿去門市賣。'] : ['改好了', `雞腿改成 ${s.cnt} 包。誰改的、為什麼改，都會留紀錄。`] },
      { id: 'perf', role: 'hq', t: '看團主業績', at: '週一 16:00', w: '總部看業績',
        now: () => ['哪位團主賣得好？', '下一檔要多給誰一些貨，看一眼就知道。', '看業績'],
        set: { p: ['7', '30'] },
        task: (s) => ['團主業績', `<div class="seg" role="radiogroup" aria-label="期間">${[['7', '近 7 天'], ['30', '近 30 天']].map(([k, t]) => `<button role="radio" aria-checked="${s.p === k}" data-act="set" data-v="p=${k}">${t}</button>`).join('')}</div>${items(PERF[s.p].map(([n, a, c], i) => item('', `${i + 1}. ${n}`, c ? `${c} 張訂單` : '<em>這幾天還沒有收到款</em>', num(m(a), '元'))))}${note('只算已經付款的，退掉的已經扣掉。')}`, big('看好了', 'do')],
        res: () => ['四件事都處理了', '有新的事，會再出現在首頁。'] },
    ],
    thing: { hq: (s) => `<section class="thing"><h3 class="tt">今天的事</h3><ol class="legs">${[['find', '客人問訂單'], ['refund', '客人要退款'], ['stock', '雞腿快到期'], ['perf', '看團主業績']].map(([k, t]) => `<li class="${s.done[k] && (k !== 'refund' || s.ev.e_res === 'drop' || s.done.refundpay) ? 'on' : ''}">${t}</li>`).join('')}</ol></section>` },
    end: { hq: (s) => ['今天的事都做完了', '新的事進來，會再出現在首頁。', rows(row('陳小姐的訂單', '回覆了'), row('阿桂的退款', s.done.refundpay ? '退了 320 元' : '沒有退，阿桂說算了'), row('雞腿庫存', s.cnt === 12 ? '12 包，沒有錯' : `12 包改成 ${s.cnt} 包`), row('團主業績', '看過了'))] },
  })

  /* ================= 4. 批發客人 ================= */
  const W = { a: { ...G.a, wp: 450, max: 3 }, b: { ...G.b, wp: 240, max: 4 }, c: { ...G.c, wp: 130, max: 5 } }
  const WK = ['a', 'b', 'c'], LIMIT = 10000
  const wt = (s) => sum(WK, (k) => s.q[k] * W[k].box * W[k].wp)
  const wl = (s) => WK.filter((k) => s.q[k])
  const wq = (s) => wl(s).map((k) => `${W[k].s} ${s.q[k]} 箱`).join('、')
  const bad = (s) => (s.q.c ? 'c' : wl(s)[0])
  const less = (s) => s.rn * W[bad(s)].box * W[bad(s)].wp
  const cut = (s) => (s.done.retok && s.rok === 'yes' ? less(s) : 0)
  const owe = (s) => wt(s) - (s.rok === 'yes' && s.done.ret ? less(s) : 0)
  const rmax = (s) => Math.min(s.q[bad(s)], sum(WK, (k) => s.q[k]) - 1)
  const lastUp = (s) => (s.lk && s.q[s.lk] ? s.lk : wl(s)[0])
  const fitIn = (s) => { let g = 0; while (wt(s) > LIMIT && g++ < 20) s.q[lastUp(s)]-- }
  C.push({
    id: 'wholesale', name: '批發給餐廳', line: '整箱訂、月結、退貨、付款', roles: ['buyer', 'hq'], from: { buyer: 'shop' },
    names: { buyer: '巷口小館', hq: '總部' }, title: { buyer: '批發訂貨', hq: SHOP },
    intro: { buyer: `你是巷口小館的老闆，跟${SHOP}整箱批貨。帳號開好了，最多可以欠 ${$(LIMIT)}。`, hq: `你是${SHOP}的老闆，有一家餐廳想跟你批貨。` },
    init: () => ({ chase: 'call', q: { a: 0, b: 2, c: 2 }, lk: '', rn: 1, back: 0, rok: 'yes' }),
    beats: [
      { id: 'account', role: 'hq', t: '開批發帳號', at: '第 1 天 09:00', w: '總部開帳號',
        now: () => ['巷口小館想批貨', '幫他們開一個批發帳號。', '開帳號'],
        task: () => ['新的批發客人', `${filled}${flds(fld('店名', '巷口小館'), fld('聯絡人', '阿全'), fld('電話', '0900-000-789'), fld('登入信箱', 'xiaoguan@example.com'), fld('收件地址', '好日子路 66 號'), fld('統一編號', '00000000', { opt: 1 }), fld('幾天內付款', '30 天', { s: '填 0 就是不給月結' }), fld('最多可以欠', $(LIMIT), { s: '超過就不能再下單' }))}`, big('開好帳號', 'do')],
        res: () => ['帳號開好了', '系統不會寄信，記得自己把登入資料交給阿全。'] },
      { id: 'shop', role: 'buyer', t: '整箱訂貨', at: '第 1 天 14:00', w: '巷口小館下單', subs: 2,
        now: () => ['要補貨嗎？', '選幾箱，30 天內付款就好。', '去訂貨'],
        acts: { w: (s, v) => { const k = v && v[0]; if (!W[k]) return; const n = lim(s.q[k] + (v[1] === '+' ? 1 : -1), 0, W[k].max); if (sum(WK, (x) => (x === k ? n : s.q[x])) < 2) return; if (n > s.q[k]) s.lk = k; s.q[k] = n }, fit: fitIn },
        auto: (s) => fitIn(s),
        task: (s) => { const t = wt(s), over = t > LIMIT, min = sum(WK, (k) => s.q[k]) <= 2
          return s.sub === 0 ? ['要幾箱？', `${items(WK.map((k) => item(W[k].pic, W[k].n, `一箱 ${m(W[k].box * W[k].wp)} 元<br>${W[k].box} ${W[k].u}，每${W[k].u} ${W[k].wp} 元${s.q[k] >= W[k].max ? `<br><em>現貨只有 ${W[k].max} 箱</em>` : ''}`, `<div class="mstep"><button data-act="w" data-v="${k}-" aria-label="${W[k].s}少一箱"${s.q[k] <= 0 || min ? ' disabled' : ''}>${I.minus}</button><output><b>${s.q[k]}</b>箱</output><button data-act="w" data-v="${k}+" aria-label="${W[k].s}多一箱"${s.q[k] >= W[k].max ? ' disabled' : ''}>${I.plus}</button></div>`)))}${over ? stop(`一共 ${$(t)}，超過可以欠的 ${$(LIMIT)}。真的要這麼多，先打電話請總部調高額度。`) : rows(row('可以欠的額度', $(LIMIT)), row('訂完還剩', $(LIMIT - t))) + note(`試玩先幫你選了 4 箱，可以改。最少訂 2 箱。`)}`, over ? big(`${W[lastUp(s)].s}少一箱`, 'fit') : big(`一共 ${$(t)}，下一步`, 'next')]
            : ['確認訂單', `${rows(...wl(s).map((k) => row(`${W[k].s} ${s.q[k]} 箱`, $(s.q[k] * W[k].box * W[k].wp), `${s.q[k] * W[k].box} ${W[k].u} × ${W[k].wp}`)), row('一共', $(t)), row('什麼時候付', '第 31 天以前'), row('送到', '好日子路 66 號'))}${note('送出後，貨就先幫你留起來。要取消請打給總部。')}`, big('送出訂單', 'do')] },
        res: () => ['訂好了', '總部確認後就會出貨。'], news: { hq: (s) => `巷口小館訂了${wq(s)}` } },
      { id: 'send', role: 'hq', t: '出貨', at: '第 2 天 10:00', w: '總部出貨',
        now: (s) => ['巷口小館訂貨了', `${wq(s)}，一共 ${$(wt(s))}。`, '去出貨'],
        task: (s) => ['準備出貨', `${items(wl(s).map((k) => item(W[k].pic, W[k].n, k === 'b' ? '先出明年 3 月到期的那批' : '先出最快到期的那批', num(s.q[k], '箱'))))}${flds(fld('貨運單號', '示範 0000-123', { opt: 1, s: '巷口小館看得到' }))}${note('拿哪一批，系統挑好了。已經過期的不會被挑到。')}`, big('箱數對，出貨', 'do')],
        res: () => ['出貨了', '巷口小館的訂單會看到單號。'], news: { buyer: () => '總部出貨了' } },
      { id: 'e_box', role: 'fate', for: ['hq', 'buyer'], t: '貨送到', at: '第 3 天 10:50', w: '巷口小館收貨', ask: '貨送到時，還好嗎？', opts: [['ok', '都好好的'], ['bad', '有一箱壓壞']], def: 'bad' },
      { id: 'ret', role: 'buyer', t: '收貨', at: '第 3 天 11:00', w: '巷口小館收貨', when: (s) => s.ev.e_box !== 'ok',
        now: (s) => ['貨到了，有一箱壓壞', `${W[bad(s)].s}的紙箱被壓扁，裡面都破了。`, '申請退貨'],
        num: { rn: (s) => [1, rmax(s), 1] }, enter: (s) => { s.rn = 1 },
        task: (s) => { const k = bad(s); return ['退幾箱？', `${items(item(W[k].pic, W[k].n, `收到 ${s.q[k]} 箱`, step('rn', s.rn, '箱', 1, rmax(s), W[k].s)))}${rows(row('可以少付', $(less(s)), `${s.rn * W[k].box} ${W[k].u} × ${W[k].wp}`))}${flds(fld('原因', '紙箱壓扁，裡面都破了', { s: '試玩已經幫你填好' }))}${note('先拍照留著，總部問的時候可以傳。')}${note('整箱訂的，要整箱退。總部同意後，才會從帳單扣掉。')}`, big('送出退貨申請', 'do')] },
        res: () => ['送出了', '總部看過就會回覆。'], news: { hq: (s) => `巷口小館要退${W[bad(s)].s} ${s.rn} 箱` } },
      { id: 'e_rok', role: 'fate', for: ['buyer'], t: '等總部回覆', at: '第 3 天 14:00', w: '總部回覆退貨', ask: '總部會同意退嗎？', opts: [['yes', '同意，帳單少一點'], ['no', '不同意']], def: 'yes', when: (s) => s.ev.e_box !== 'ok', pick: (s, v) => { s.rok = v } },
      { id: 'retok', role: 'hq', t: '回覆巷口小館', at: '第 3 天 15:00', w: '總部處理退貨', subs: 2, when: (s) => s.ev.e_box !== 'ok',
        now: (s) => ['巷口小館要退貨', `${W[bad(s)].s} ${s.rn} 箱，紙箱壓扁。`, '看看這筆'],
        num: { back: (s) => [0, s.rn * W[bad(s)].box, 1] }, set: { rok: ['yes', 'no'] }, enter: (s) => { s.back = 0 },
        task: (s) => { const k = bad(s), n = s.rn * W[k].box; return s.sub === 0 ? ['巷口小館要退貨', `${rows(row('退的東西', `${W[k].s} ${s.rn} 箱`, `${n} ${W[k].u}`), row('原因', '紙箱壓扁，裡面都破了'), row('帳單會少', $(less(s))))}${pick('要同意嗎？', 'rok', s.rok, [['yes', '同意'], ['no', '不同意', '巷口小館只看得到「已拒絕」，原因要自己打電話說']])}`, s.rok === 'yes' ? big('同意，下一步', 'next') : big('不同意', 'do')]
          : ['有沒有還能賣的？', `${items(item(W[k].pic, W[k].n, `退回來 ${n} ${W[k].u}`, step('back', s.back, W[k].u, 0, n, '放回庫存')))}${note(s.back ? `${s.back} ${W[k].u}放回庫存，${n - s.back ? `另外 ${n - s.back} ${W[k].u}丟掉。` : '沒有要丟的。'}` : '都壞了，不放回庫存。')}${note('按下去之後，數量不能再改。')}`, big(`好了，帳單少 ${$(less(s))}`, 'do')] },
        res: (s) => s.rok === 'yes' ? ['退貨處理好了', `帳單從 ${$(wt(s))}變成 ${$(owe(s))}。`] : ['回覆了', `帳單還是 ${$(wt(s))}。記得打電話跟巷口小館說原因。`], news: { buyer: (s) => (s.rok === 'yes' ? `總部同意退貨，少付 ${$(less(s))}` : `總部沒有同意退貨，還是要付 ${$(wt(s))}`) } },
      { id: 'e_due', role: 'fate', for: ['hq', 'buyer'], t: '等付款日', at: '第 27 天 09:00', w: '付款日到', ask: (s) => (s.role === 'buyer' ? '快到付款日了，你想怎樣？' : '付款日到了，巷口小館有付嗎？'), opts: [['ok', '準時付'], ['late', '拖到過期']], def: 'ok' },
      { id: 'chase', role: 'hq', t: '處理過期帳款', at: '第 34 天 10:00', w: '總部處理過期帳款', when: (s) => s.ev.e_due === 'late',
        now: (s) => ['巷口小館過期 3 天沒付', `還欠 ${$(owe(s))}。`, '看看怎麼辦'],
        set: { chase: ['call', 'stop'] },
        task: (s) => ['過期沒付', `${rows(row('欠多少', $(owe(s))), row('應該付的日子', '第 31 天', '過期 3 天'), row('電話', '0900-000-789', '阿全'))}${pick('怎麼做？', 'chase', s.chase, [['call', '先打電話問', '帳號照常，還可以訂'], ['stop', '先不讓他們再訂', '付清之後，要自己打開']])}${note('系統只會標成過期，不會自己停。')}`, big(s.chase === 'call' ? '打過了，說這兩天付' : '先停，也打電話說', 'do')],
        res: (s) => s.chase === 'call' ? ['打過了', '阿全說這兩天就會匯。'] : ['先停了', '巷口小館暫時不能再訂貨。阿全說這兩天就會匯。'], news: { buyer: (s) => (s.chase === 'call' ? '總部打電話來催款' : '總部先不讓你再訂，付清才恢復') } },
      { id: 'topay', role: 'buyer', t: '付貨款', at: (s) => (s.ev.e_due === 'late' ? '第 35 天 16:00' : '第 27 天 16:00'), w: '巷口小館付款',
        now: (s) => [s.ev.e_due === 'late' ? '貨款過期了' : '快到付款的日子了', `要付 ${$(owe(s))}，${s.ev.e_due === 'late' ? '第 31 天就到期了，今天先付清' : '第 31 天以前'}。${s.done.retok && s.rok === 'no' ? '總部打電話說明過，這次不能退，所以沒有少。' : ''}`, '去付款'],
        task: (s) => ['付貨款', `${rows(row('訂單', $(wt(s))), cut(s) ? row('退貨', `少 ${$(cut(s))}`) : s.done.retok ? row('退貨', '總部沒有同意', '不服氣就先打電話談，談好再付') : '', row('要付', $(owe(s))), row('匯到', '0000-8888-8888', `示範銀行，${SHOP}`))}${note('要一次付清。匯完跟總部說一聲，總部對到才算付清。')}`, fakepay + big('匯好了', 'do')],
        res: () => ['匯過去了', '總部核對後，這筆就結清。'], news: { hq: () => '巷口小館說匯好了' } },
      { id: 'pay', role: 'hq', t: '收帳、結案', at: (s) => (s.ev.e_due === 'late' ? '第 36 天 10:00' : '第 28 天 10:00'), w: '總部核對',
        now: (s) => ['巷口小館匯款了', `${$(owe(s))}，${s.ev.e_due === 'late' ? '晚了 4 天。' : '沒有超過期限。'}`, '去核對'],
        task: (s) => ['核對這筆', `${rows(row('訂單', $(wt(s))), cut(s) ? row('退貨', `少 ${$(cut(s))}`) : s.done.retok ? row('退貨', '沒有同意') : '', row('應該收', $(owe(s))), row('銀行收到', $(owe(s)), `第 ${s.ev.e_due === 'late' ? 35 : 27} 天，期限是第 31 天`))}${note(`確認之後，他們的額度就會回到滿的。${s.ev.e_due === 'late' && s.chase === 'stop' ? '訂貨也一起幫他們打開。' : ''}`)}`, big('收到了，結案', 'do')],
        res: () => ['這筆結清了', '巷口小館可以再訂貨。'], news: { buyer: () => '總部收到你的貨款' } },
    ],
    wait: (s, b) => (s.role === 'buyer' ? (!s.done.account ? ['還沒有批發帳號', '總部開好之後，就能進來訂貨。'] : b.id === 'send' ? ['等總部出貨', '貨已經幫你留起來了。'] : b.id === 'retok' || b.id === 'e_rok' ? ['等總部回覆退貨', `退${W[bad(s)].s} ${s.rn} 箱，同意後少付 ${$(less(s))}。`] : b.id === 'pay' ? ['等總部核對貨款', '對到了，這筆就結清。'] : b.id === 'chase' ? ['貨款過期了', '總部那邊會看到，可能會打電話來。'] : b.id === 'e_box' ? ['貨送到了', '打開看看，東西好不好。'] : b.id === 'e_due' ? ['貨款還沒付', `${$(owe(s))}，第 31 天以前要付。`] : null) : null),
    thing: { buyer: (s) => (s.done.shop ? `<section class="thing"><h3 class="tt">這張訂單</h3>${items(wl(s).map((k) => item(W[k].pic, W[k].n, s.done.ret && s.ev.e_box !== 'ok' && k === bad(s) ? (!s.done.retok ? `退 ${s.rn} 箱，等總部回覆` : s.rok === 'yes' ? `退了 ${s.rn} 箱` : `要退 ${s.rn} 箱，總部拒絕了`) : '', num(s.q[k], '箱'))))}${rows(row(s.done.topay ? '已付' : '要付', $(wt(s) - cut(s))))}</section>` : ''), hq: (s) => (s.done.shop ? `<section class="thing"><h3 class="tt">巷口小館</h3>${rows(row('還沒付', s.done.pay ? '0 元' : $(wt(s) - cut(s)), s.done.pay ? '' : '第 31 天到期'), row('還可以再訂', $(LIMIT - (s.done.pay ? 0 : wt(s) - cut(s))), `最多欠 ${$(LIMIT)}`))}</section>` : '') },
    sheets: [{ id: 'late', role: 'hq', t: '過期沒付怎麼辦', b: () => note('到「應收帳款」看誰過期、過期幾天。要不要先停止出貨，由你決定，系統不會自己擋。') },
      { id: 'cx', role: 'buyer', t: '想取消怎麼辦', when: (s) => s.done.shop && !s.done.send, b: () => note('還沒出貨，請打電話給總部，由總部取消。') },
      { id: 'over', role: 'buyer', t: '晚幾天付會怎樣', when: (s) => s.done.send && !s.done.topay, b: () => note('系統會標成過期。要不要先停止出貨，由總部決定，所以會晚的話先打電話說。') },
      { id: 'nope', role: 'buyer', t: '退貨被拒絕怎麼辦', when: (s) => s.done.retok && s.rok === 'no' && !s.done.topay, b: () => note('先打電話問總部原因。談好了，再重新申請一次退貨。') }],
    end: { buyer: (s) => ['這筆結清了', `一共付了 ${$(owe(s))}，下次可以再訂 ${$(LIMIT)}。`], hq: (s) => ['這筆收齊了', `收到 ${$(owe(s))}。`, rows(row('訂單', $(wt(s))), cut(s) ? row('退貨', `少 ${$(cut(s))}`) : row('退貨', s.done.retok ? '沒有同意' : '沒有'))] },
  })
  const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

  /* ================= 5. 門市收銀 ================= */
  const RK = ['a', 'b', 'c'], st = (q) => sum(RK, (k) => q[k] * G[k].price)
  const rq = (q) => RK.filter((k) => q[k]).map((k) => `${G[k].s} ${q[k]} ${G[k].u}`).join('、')
  const cash = (t) => [...new Set([t, Math.ceil(t / 100) * 100, Math.ceil(t / 500) * 500, Math.ceil(t / 1000) * 1000])]
  const shouldBe = (s) => 3000 + st(s.q1)
  const cart = (key) => ({ add: (s, v) => { const k = v && v[0]; if (!G[k]) return; const q = s[key]; const n = lim(q[k] + (v[1] === '+' ? 1 : -1), 0, 5); if (sum(RK, (x) => (x === k ? n : q[x])) > 0) q[k] = n; s.gave = '' } })
  const shelf = (q) => items(RK.map((k) => item(G[k].pic, G[k].n, `${G[k].price} 元`, `<div class="mstep"><button data-act="add" data-v="${k}-" aria-label="${G[k].s}少一份"${q[k] <= 0 || sum(RK, (x) => q[x]) === q[k] && q[k] === 1 ? ' disabled' : ''}>${I.minus}</button><output><b>${q[k]}</b>${G[k].u}</output><button data-act="add" data-v="${k}+" aria-label="${G[k].s}多一份"${q[k] >= 5 ? ' disabled' : ''}>${I.plus}</button></div>`)))
  C.push({
    id: 'pos', name: '門市收銀', line: '結帳找零、統編、作廢、交班', roles: ['clerk'],
    names: { clerk: '店員小玲' }, title: { clerk: `${SHOP}門市` }, intro: { clerk: `你是門市店員小玲，今天早班。` },
    init: () => ({ q1: { a: 0, b: 1, c: 1 }, q2: { a: 1, b: 0, c: 2 }, gave: '', inv: 'tax', cnt: 0 }),
    beats: [
      { id: 'open', role: 'clerk', t: '開班', at: '09:55', w: '小玲開班',
        now: () => ['早安，先開班', '數一下抽屜裡有多少零錢。', '開班'],
        task: () => ['開班', `${flds(fld('姓名', '小玲'), fld('密碼', '••••', { s: '4 到 6 個數字，總部幫你設的' }))}${rows(row('抽屜裡的錢', '3,000 元', '數過再按'))}${note('沒有開班就不能結帳。')}`, big('3,000 元沒錯，開班', 'do')],
        res: () => ['開始營業', '客人來了。'] },
      { id: 'sale1', role: 'clerk', t: '收現金', at: '10:12', w: '小玲結帳', subs: 2,
        now: () => ['第一位客人', '「一包雞腿、一盒燒賣，付現。」', '開始結帳'],
        acts: { ...cart('q1'), give: (s, v) => { const n = Number(v); if (cash(st(s.q1)).includes(n)) s.gave = n } }, auto: (s) => { s.gave = cash(st(s.q1)).slice(-1)[0] }, enter: (s) => { s.gave = '' },
        task: (s) => { const t = st(s.q1), g = s.gave || cash(t).slice(-1)[0]; return s.sub === 0 ? ['客人買什麼？', `${shelf(s.q1)}${note('平常掃條碼或打名字，再點商品。')}`, big(`一共 ${$(t)}，收錢`, 'next')]
          : ['收現金', `${rows(row('要收', $(t)))}<p class="lb">客人給你多少？</p><div class="chips">${cash(t).map((n) => `<button role="radio" aria-checked="${g === n}" data-act="give" data-v="${n}">${m(n)}</button>`).join('')}</div>${hero(m(g - t), g === t ? '元，剛剛好，不用找' : '元，要找給客人')}`, big(g === t ? '收好了' : `找 ${$(g - t)}，收好了`, 'do')] },
        res: (s) => ['結帳完成', `${rq(s.q1)}，收了 ${$(st(s.q1))}。庫存自己扣好了。`] },
      { id: 'sale2', role: 'clerk', t: '刷卡、打統編', at: '11:30', w: '小玲結帳', subs: 2,
        now: () => ['第二位客人', '「一片肋排、兩盒燒賣，刷卡，要打統編。」', '開始結帳'],
        acts: cart('q2'), set: { inv: ['tax', 'phone', 'none'] },
        task: (s) => { const t = st(s.q2); return s.sub === 0 ? ['客人買什麼？', shelf(s.q2), big(`一共 ${$(t)}，收錢`, 'next')]
          : ['刷卡', `${rows(row('要收', $(t)))}${pick('發票', 'inv', s.inv, [['tax', '打統編', '00000000'], ['phone', '存手機條碼'], ['none', '都不用', '開一般發票']])}${note('先在刷卡機刷過，再回來按。系統只記下是刷卡，不會自己扣款。發票資料也會記下來，發票要另外開。')}`, big('刷過了，完成', 'do')] },
        res: (s) => ['結帳完成', `${rq(s.q2)}，刷卡 ${$(st(s.q2))}。`] },
      { id: 'e_und', role: 'fate', for: ['clerk'], t: '客人走了', at: '11:40', w: '客人', ask: '刷完卡，客人後來怎麼了？', opts: [['ok', '沒事，東西拿走了'], ['void', '回來說刷錯卡，要取消']], def: 'void' },
      { id: 'undo', role: 'clerk', t: '作廢剛剛那筆', at: '11:42', w: '小玲作廢', when: (s) => s.ev.e_und !== 'ok',
        now: () => ['客人回來了', '「不好意思，刷錯張卡，這筆可以先取消嗎？」', '看看怎麼辦'],
        task: (s) => ['作廢這筆', `${rows(row('哪一筆', $(st(s.q2)), `${rq(s.q2)}<br>11:30，刷卡`), row('原因', '客人刷錯卡'))}${flds(fld('店長密碼', '••••', { s: '作廢要店長同意，請店長過來按' }))}${list(warn('刷卡的錢要另外退', '到刷卡機上取消，系統不會自己退'), warn('發票開了的話，也要另外作廢'))}${note('只能整筆作廢，而且要在交班之前。')}`, big('店長同意，作廢', 'do')],
        res: (s) => ['作廢了', `${rq(s.q2)}放回庫存，不算進今天的業績。客人說改天再來買，今天就不重刷了。`] },
      { id: 'close', role: 'clerk', t: '交班', at: '15:00', w: '小玲交班',
        now: () => ['下班前，數抽屜', '跟系統算的對一對。', '去交班'],
        num: { cnt: (s) => [shouldBe(s) - 200, shouldBe(s) + 200, 10] }, enter: (s) => { s.cnt = shouldBe(s) - 10 }, auto: (s) => { s.cnt = shouldBe(s) },
        task: (s) => { const d = s.cnt - shouldBe(s); return ['交班', `${rows(row('開班的錢', '3,000 元'), row('今天收的現金', $(st(s.q1)), s.done.undo ? '作廢和刷卡的不算' : '刷卡的不算'), row('應該有', $(shouldBe(s))))}${items(item('', '你數到', '', step('cnt', s.cnt, '元', shouldBe(s) - 200, shouldBe(s) + 200, '抽屜裡的錢')))}${d ? stop(`${d < 0 ? '少' : '多'}了 ${Math.abs(d)} 元。再數一次，還是不對就照實寫，總部會看到。`) + flds(fld('留言', d < 0 ? '可能找錯錢' : '可能少找錢', { opt: 1 })) : list(tick('剛剛好'))}`, big(d ? `照實寫，${d < 0 ? '少' : '多'} ${Math.abs(d)} 元，交班` : '交班', 'do')] },
        res: (s) => { const d = s.cnt - shouldBe(s); return ['交班了', d ? `${d < 0 ? '少' : '多'} ${Math.abs(d)} 元已經記下來。` : '錢剛剛好，辛苦了。'] } },
    ],
    thing: { clerk: (s) => (s.done.open ? `<section class="thing"><h3 class="tt">今天到現在</h3>${rows(row('現金', $(s.done.sale1 ? st(s.q1) : 0)), row('刷卡', $(s.done.sale2 && !s.done.undo ? st(s.q2) : 0)), s.done.undo ? row('作廢', '1 筆', $(st(s.q2))) : '')}</section>` : '') },
    sheets: [{ id: 'ret', role: 'clerk', t: '隔天才來退怎麼辦', b: () => note('交班之後就不能作廢了。先記下客人的收據和電話，請總部處理。') }],
    end: { clerk: (s) => { const d = s.cnt - shouldBe(s); return ['下班囉', '這些總部都看得到。', rows(row('今天收的現金', $(st(s.q1))), s.done.undo ? row('作廢', '1 筆') : row('今天刷卡', $(st(s.q2))), row('抽屜的錢', d ? `${d < 0 ? '少' : '多'} ${Math.abs(d)} 元` : '剛剛好'))] } },
  })

  /* ================= 6. 顧客加入會員 ================= */
  /* 沒成團、沒付款就到此為止；沒破就不用退 */
  const paidUp = (s) => s.ev.e_grp !== 'no' && !s.nopay
  const broke = (s) => paidUp(s) && s.ev.e_bad !== 'ok'
  const back = (s) => broke(s) && (s.rf === 'yes' || s.ag === 'yes')
  /* 整筆都退掉，推薦獎勵才收回 */
  const whole = (s) => back(s) && s.back === s.q
  const gift = (s) => (!s.ref ? '0 元' : whole(s) && (s.done.refok2 || (s.done.refok && s.rf === 'yes')) ? '收回了' : s.done.next && s.use === 'yes' ? '折抵 20 元了' : '20 元')
  const CODE = 'HAPPY234', MYCODE = 'ANNA5678'
  const starRow = (n) => `<div class="stars" role="group" aria-label="給幾顆星">${[1, 2, 3, 4, 5].map((i) => `<button data-act="star" data-v="${i}" aria-label="${i} 顆星" class="${i <= n ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/></svg></button>`).join('')}</div>`
  C.push({
    id: 'member', name: '顧客加入會員', line: '登入、推薦碼、付款、退款、回饋金折抵', roles: ['cust', 'hq'], from: { cust: 'login' },
    names: { cust: '顧客小安', hq: '總部' }, title: { cust: '小慧的好物團', hq: SHOP },
    intro: { cust: '你是小安，朋友阿桂傳了小慧的團給你，這是你第一次來。', hq: `你是${SHOP}的老闆，今天有一位新客人。` },
    pending: (s, r) => r === 'hq' && broke(s) && !!s.done.refok && s.rf === 'no' && !s.done.again,
    endAt: (s) => (s.nopay ? '第 6 天 00:00' : ''),
    init: () => ({ use: 'yes', nopay: 0, rf: 'yes', ag: '', tel: 0, cs: 0, ref: 0, shared: 0, q: 2, back: 1, to: 'bal', star: 5 }),
    beats: [
      { id: 'login', role: 'cust', t: '用 LINE 加入', at: '第 1 天 20:00', w: '小安加入',
        now: () => ['想跟團，先加入會員', '用 LINE 按一下就好，不用設密碼。', '加入會員'],
        task: () => ['用 LINE 加入', `${sec('會用到')}${list(tick('你的 LINE 名字和照片', '拿貨時，小慧才知道是誰'))}${sec('不會問')}${note('生日、信箱、地址都不用填。')}`, '<p class="fakepay">這是試玩，不會真的登入 LINE。</p>' + big('用 LINE 登入', 'do')],
        res: () => ['加入好了', '以後用同一個 LINE 打開，就會認得你。'], news: { hq: () => '小安加入會員了' } },
      { id: 'hello', role: 'cust', t: '留手機、填推薦碼', at: '第 1 天 20:01', w: '小安填資料', subs: 2,
        now: () => ['歡迎，還有兩件小事', '留手機，還有朋友給你的推薦碼。都可以跳過。', '看一下'],
        acts: { tel: (s, v) => { s.tel = v === '1' ? 1 : 0; s.sub = 1 }, tryit: (s) => { s.cs = 1 }, ref: (s) => { s.ref = 1; return 'done' }, noref: (s) => { s.ref = 0; return 'done' } },
        enter: (s) => { s.cs = 0 }, auto: (s) => { s.tel = 1; s.ref = 1 },
        task: (s) => s.sub === 0 ? ['第 1 件：手機', `<div class="tail">你的手機號碼<div class="fill sm">0900-000-222</div><small>試玩已經幫你填好</small></div>${note('取貨對不上，或是要退錢的時候，才會打給你。不會寄驗證碼，之後也可以改。')}`, big('存好，下一件', 'tel', 1) + alt('先不填', 'tel', 0)]
          : ['第 2 件：推薦碼', `<div class="tail">阿桂給你的推薦碼<div class="fill sm">${s.cs ? CODE : 'HAPPY243'}</div><small>${s.cs ? '改成阿桂傳來的那一組' : '試玩先幫你填好了'}</small></div>${s.cs ? stop('HAPPY243 找不到這組推薦碼，請再確認一次。<br>（試玩故意先填錯，看填錯會怎樣）') : ''}${note('只有第一次下單前可以填，填了就不能換人。')}${rows(row('你會拿到', '20 元回饋金', '下次跟團直接折抵'), row('阿桂會拿到', '30 元回饋金'), row('什麼時候給', '你第一次付款確認後'))}`, (s.cs ? big('用 HAPPY234 再送一次', 'ref') : big('送出推薦碼', 'tryit')) + alt('沒有推薦碼，跳過', 'noref')],
        res: (s) => s.ref ? ['推薦碼填好了', `你填的是 ${CODE}，第一次付款確認後，兩個人都有回饋金。`] : ['可以開始跟團了', '第一次下單前，都還可以補填推薦碼。'], news: { hq: (s) => (s.ref ? '小安填了阿桂的推薦碼' : '') } },
      { id: 'order', role: 'cust', t: '跟第一團', at: '第 1 天 20:03', w: '小安跟團',
        now: () => ['跟第一團', '小慧這團有手工燒賣，明天晚上收單。', '看看燒賣'],
        num: { q: () => [1, 5, 1] }, acts: { late: (s) => { s.ref = 1 }, telnow: (s) => { s.tel = 1 } },
        task: (s) => ['跟團前看一次', `${items(item('shumai', '手工燒賣', `12 顆一盒，${G.c.price} 元`, step('q', s.q, '盒', 1, 5, '燒賣')))}${rows(row('一共', $(s.q * G.c.price), '試玩先幫你選 2 盒，可以改'), row('怎麼付', '成團後再匯款', '現在不用付錢'), row('去哪拿', '向陽街口自取點', '到貨會通知你'), row('手機', s.tel ? '0900-000-222' : '<button class="lk" data-act="telnow">現在補填</button>'), row('推薦碼', s.ref ? CODE : '<button class="lk" data-act="late">現在補填</button>'))}${s.ref ? '' : stop('跟團之後，就不能再補填推薦碼了。')}`, big(`確定，我要 +${s.q}`, 'do')],
        res: () => ['跟到了', '現在不用付錢，成團後會通知你匯款。'], news: { hq: (s) => `小安跟了 ${s.q} 盒燒賣` } },
      { id: 'e_grp', role: 'fate', for: ['cust', 'hq'], t: '等收單', at: '第 2 天 20:00', w: '收單', ask: '收單了，人數夠嗎？', opts: [['ok', '夠了，成團'], ['no', '不夠，沒成團']], def: 'ok' },
      { id: 'topay', role: 'cust', t: '成團了，去匯款', at: '第 3 天 21:00', w: '小安匯款', subs: 2, when: (s) => s.ev.e_grp !== 'no', acts: { skip: (s) => { s.nopay = 1; return 'done' } },
        now: (s) => ['成團了，可以付錢了', `${s.q} 盒燒賣，${$(s.q * G.c.price)}。後天晚上 11:59 前匯。`, '去付錢'],
        task: (s) => s.sub === 0 ? ['匯到這個帳號', `${rows(row('匯多少', $(s.q * G.c.price)), row('銀行', '示範銀行 000'), row('帳號', '0000-8888-8888', SHOP), row('最晚', '第 5 天晚上 11:59', '沒付就會取消'))}`, fakepay + big('我匯好了', 'next') + alt('先不付，看看過期會怎樣', 'skip')]
          : ['告訴總部是哪一筆', `<div class="tail">你匯款帳號的末五碼<div class="fill">00222</div><small>試玩已經幫你填好</small></div>${note('總部用這五個數字，找到你匯的那一筆。')}`, big('送出', 'do')],
        res: (s) => s.nopay ? ['好，先不付', '第 5 天晚上 11:59 一過，系統就會自動取消。'] : ['送出了', '總部對到這筆，就會變成「已付款」。'], news: { hq: (s) => (s.nopay ? '小安過期沒付，訂單自動取消了' : `成團了，小安匯了 ${$(s.q * G.c.price)}`) } },
      { id: 'paid', role: 'hq', t: '確認第一筆匯款', at: '第 4 天 10:00', w: '總部確認匯款', when: paidUp,
        now: () => ['小安匯款了', '這是小安的第一筆。', '去核對'],
        task: (s) => ['核對這筆', `${rows(row('小安要付', $(s.q * G.c.price)), row('銀行收到', $(s.q * G.c.price), '末五碼 00222，對得上'))}${s.ref ? sec('按下去會一起發') + rows(row('小安', '20 元回饋金', '新客人'), row('阿桂', '30 元回饋金', '推薦的人')) : note('小安沒有填推薦碼，所以這筆沒有推薦獎勵。')}`, big('收到了', 'do')],
        res: (s) => ['確認好了', s.ref ? '兩個人的回饋金都發了，每位新客人只發一次。' : '小安會看到「已付款」。'], news: { cust: (s) => `總部收到你的匯款${s.ref ? '，你拿到 20 元回饋金' : ''}` } },
      { id: 'share', role: 'cust', t: '推薦給朋友', at: '第 4 天 12:00', w: '小安推薦朋友', when: paidUp,
        now: (s) => [s.ref ? '你拿到 20 元回饋金' : '推薦朋友，兩個人都有', '你也有自己的推薦碼，可以傳給朋友。', '看我的推薦碼'],
        acts: { sent: (s) => { s.shared = 1; return 'done' }, later: (s) => { s.shared = 0; return 'done' } }, auto: (s) => { s.shared = 1 },
        task: (s) => ['推薦朋友', `${link('你的推薦碼', MYCODE, s.copied === 'link')}${todo(['朋友第一次下單前，填你的碼'], ['朋友付款，總部確認'], ['你拿 30 元，朋友拿 20 元'])}${rows(row('我的回饋金', s.ref ? '20 元' : '0 元', '下次跟團直接折抵，不能換現金'))}`, big('用 LINE 傳給朋友', 'sent') + alt('先不用', 'later')],
        res: (s) => s.shared ? ['傳出去了', '朋友付款確認後，你的 30 元就會進來。'] : ['好，之後再傳', `你的推薦碼是 ${MYCODE}，首頁「我的」裡面看得到。`] },
      { id: 'e_bad', role: 'fate', for: ['cust', 'hq'], t: '拿到貨', at: '第 9 天 18:00', w: '小安拿到貨', ask: (s) => (s.role === 'cust' ? '拿回家打開，東西好嗎？' : '小安拿到貨，東西好嗎？'), opts: (s) => [['ok', '都很好'], ['bad', s.q > 1 ? '有一盒破了' : '破了'], ...(s.q > 1 ? [['all', `${s.q} 盒都破了`]] : [])], def: 'bad', when: paidUp, pick: (s, v) => { s.back = v === 'all' ? s.q : 1 } },
      { id: 'refund', role: 'cust', t: '申請退款', at: '第 9 天 18:30', w: '小安申請退款', when: broke,
        now: (s) => ['燒賣破了，可以退款', `今天去向陽街口拿了 ${s.q} 盒，打開發現${s.back === s.q ? '' : `有 ${s.back} 盒`}破了。`, '申請退款'],
        set: { to: ['bal', 'orig'] },
        task: (s) => ['申請退款', `${items(item('shumai', '手工燒賣', `你拿了 ${s.q} 盒`, num(s.back, '盒要退')))}${rows(row('可以退', $(s.back * G.c.price)), s.ref && s.back === s.q ? row('20 元回饋金', '會收回', '整筆都退掉才會') : '')}${flds(fld('怎麼了', '包裝破了，燒賣都散開', { s: '試玩已經幫你填好' }))}${pick('錢要退到哪？', 'to', s.to, [['bal', '匯到我填的銀行帳號', '同意後先放在「我的退款金」，你再填帳號'], ['orig', '退回原本匯款的帳戶', s.tel ? '不用再填，總部會打電話跟你確認' : '你沒留手機，總部會請小慧來問你']])}`, big('送出申請', 'do')],
        res: () => ['送出了', '總部看過會回覆你，結果會通知。'], news: { hq: (s) => `小安拿到貨，要退 ${s.back} 盒燒賣` } },
      { id: 'e_ref', role: 'fate', for: ['cust'], t: '等總部回覆', at: '第 9 天 19:30', w: '總部審核退款', ask: '總部看完，會怎麼回你？', opts: [['yes', '同意退款'], ['no', '先不同意，要你補照片']], def: 'yes', when: broke, pick: (s, v) => { s.rf = v } },
      { id: 'refok', role: 'hq', t: '審核退款', at: '第 9 天 20:00', w: '總部審核退款', when: broke, set: { rf: ['yes', 'no'] },
        now: (s) => ['小安要退款', `燒賣 ${s.back} 盒，包裝破了。`, '看看這筆'],
        task: (s) => ['小安要退款', `${rows(row('退什麼', `燒賣 ${s.back} 盒`), row('小安說', '包裝破了，燒賣都散開'), row('退多少', $(s.back * G.c.price)), row('退到哪', s.to === 'bal' ? '小安的退款金' : '原本匯款的帳戶'), row('小慧的分潤', `少 ${s.back * G.c.share} 元`, '下個月初算分潤時扣'), s.ref && s.back === s.q ? row('推薦獎勵', '收回', '整筆退掉，小安 20 元、阿桂 30 元') : '')}${pick('要退嗎？', 'rf', s.rf, [['yes', '同意退款'], ['no', '先不同意', '小安沒附照片，請小安補了再申請']])}`, big(s.rf === 'yes' ? `同意，退 ${$(s.back * G.c.price)}` : '先不退，請小安補照片', 'do')],
        res: (s) => s.rf === 'no' ? ['回覆小安了', '小安會看到原因，補好照片可以再申請。'] : ['同意了', s.to === 'bal' ? '等小安填好銀行帳號，再匯出去。' : s.tel ? '接著打給小安確認帳戶，再匯回去。' : '小安沒留手機，請小慧幫忙問帳戶，再匯回去。'], news: { cust: (s) => (s.rf === 'yes' ? `總部同意退你 ${$(s.back * G.c.price)}` : '總部先不同意退款，請你補照片') } },
      { id: 'again', role: 'cust', t: '補照片再申請', at: '第 9 天 21:00', w: '小安補照片', when: (s) => broke(s) && s.rf === 'no',
        now: () => ['總部請你補一張照片', '「請先拍一張破掉的盒子，再申請一次。」', '看看怎麼辦'],
        acts: { drop: (s) => { s.ag = 'no'; return 'done' } }, fin: (s) => { s.ag = s.ag || 'yes' },
        task: (s) => ['再申請一次', `${rows(row('退什麼', `燒賣 ${s.back} 盒`), row('退多少', $(s.back * G.c.price)))}${list(tick('破掉的盒子', '試玩已經幫你放好照片'))}`, big('補好了，再送一次', 'do') + alt('算了，不退了', 'drop')],
        res: (s) => s.ag === 'yes' ? ['再送出了', '總部看過照片會回覆你。'] : ['好，不退了', '這筆就到這裡。之後想退，還是可以再申請。'], news: { hq: (s) => (s.ag === 'yes' ? '小安補了照片' : '小安說不退了') } },
      { id: 'refok2', role: 'hq', t: '再看一次退款', at: '第 9 天 21:30', w: '總部再看一次', when: (s) => broke(s) && s.rf === 'no' && s.ag === 'yes',
        now: (s) => ['小安補了照片', `燒賣 ${s.back} 盒，盒子真的破了。`, '再看一次'],
        task: (s) => ['小安再申請一次', `${rows(row('退什麼', `燒賣 ${s.back} 盒`), row('照片', '看得到盒子破了'), row('退多少', $(s.back * G.c.price)))}`, big(`同意，退 ${$(s.back * G.c.price)}`, 'do')],
        res: () => ['同意了', '接著把錢退給小安。'], news: { cust: (s) => `總部看過照片，同意退你 ${$(s.back * G.c.price)}` } },
      { id: 'out', role: 'cust', t: '填退款帳號', at: '第 10 天 09:00', w: '小安填退款帳號', when: (s) => back(s) && (!s.done.refund || s.to === 'bal'),
        now: (s) => [`你有 ${$(s.back * G.c.price)}退款金`, '填好銀行帳號，總部就會匯給你。', '填銀行帳號'],
        task: (s) => ['匯到我的銀行', `${filled}${flds(fld('金額', $(s.back * G.c.price)), fld('銀行代碼', '000', { s: '示範銀行' }), fld('帳號', '0000-5555-6666'), fld('戶名', '陳小安', { s: '要跟存摺上一樣' }))}${note('退款金跟回饋金不一樣：這是你的錢，會匯給你，不會過期。')}`, big('送出申請', 'do')],
        res: () => ['送出了', '總部匯好之後會通知你。帳號有錯會退回來，錢不會不見。'], news: { hq: () => '小安填好退款帳號了' } },
      { id: 'wire', role: 'hq', t: '把退款匯給小安', at: '第 10 天 14:00', w: '總部匯退款', when: back,
        now: (s) => [`匯 ${$(s.back * G.c.price)}給小安`, '同意之後，還要真的匯出去。', '去匯款'],
        task: (s) => ['匯退款', `${rows(row('匯給', '陳小安', s.to === 'bal' ? '示範銀行 0000-5555-6666' : `示範銀行 0000-0000-0222<br>末五碼跟當初匯的一樣，${s.tel ? '電話確認過了' : '小慧幫忙問過了'}`), row('金額', $(s.back * G.c.price)))}${note('系統不會自己匯。平常先用網路銀行匯好，再回來按。')}`, fakepay + big('匯好了', 'do')],
        res: () => ['匯好了', '小安會看到「已退款」，這筆結案。'], news: { cust: (s) => `總部把 ${$(s.back * G.c.price)}匯給你了` } },
      { id: 'review', role: 'cust', t: '給評價', at: '第 11 天 09:00', w: '小安給評價', when: (s) => paidUp(s) && !(broke(s) && s.back === s.q),
        now: (s) => ['燒賣好吃嗎？', `${s.done.wire ? '退款處理好了。' : ''}吃過的話，給個評價。`, '給評價'],
        acts: { star: (s, v) => { const n = Number(v); if (n >= 1 && n <= 5) s.star = n } },
        task: (s) => ['手工燒賣', `${photo('shumai', '', '手工燒賣的照片')}<p class="ask">給幾顆星？</p>${starRow(s.star)}${note('試玩先幫你點了 5 顆，可以改。')}${flds(fld('想說的話', s.star > 3 ? '皮薄餡多，小孩很愛。' : '味道可以，包裝要再加強。', { opt: 1 }))}${note('一張訂單只能評一次，送出後不能改。')}`, big(`送出 ${s.star} 顆星`, 'do')],
        res: () => ['謝謝你', '滿 5 個評價，大家才會看到平均幾顆星。'] },
      { id: 'next', role: 'cust', t: '用回饋金折抵', at: '第 12 天 20:00', w: '小安再跟一團', when: (s) => paidUp(s) && s.ref && !whole(s), set: { use: ['yes', 'no'] },
        now: () => ['小慧又開團了', '這次有雞腿。你有 20 元回饋金可以折抵。', '看看雞腿'],
        task: (s) => ['再跟一團', `${items(item('chicken', '香煎雞腿排', '一包 4 片', num(G.b.price, '元')))}${pick('要用回饋金嗎？', 'use', s.use, [['yes', '折抵 20 元'], ['no', '先留著', '不會過期']])}${rows(row('一共要付', $(G.b.price - (s.use === 'yes' ? 20 : 0)), '成團後再匯款'))}${note('折抵的錢由總部出，小慧賺的不會變少。沒成團或取消，回饋金會還給你。')}`, big('確定，我要 +1', 'do')],
        res: (s) => ['跟到了', s.use === 'yes' ? '成團後匯 300 元就好，20 元已經折掉。' : '成團後匯 320 元。回饋金還在，下次再用。'], news: { hq: (s) => `小安又跟了一包雞腿${s.use === 'yes' ? '，折抵 20 元' : ''}` } },
    ],
    wait: (s, b) => (s.role === 'hq' && b.id === 'again' ? ['在等小安補照片', '補好會再輪到你看一次。'] : s.role === 'cust' && b.id === 'e_bad' ? ['拿到貨了', '今天去向陽街口拿的，回家打開看看。'] : s.role === 'cust' && b.id === 'wire' && s.to === 'orig' ? ['在等總部匯退款', `${s.tel ? '總部會打電話' : '小慧會'}來問你的完整帳號，因為總部只看得到末五碼。問到就匯。`] : null),
    thing: { cust: (s) => (s.done.login ? `<section class="thing"><h3 class="tt">我的</h3>${rows(s.done.order ? row('訂單', `燒賣 ${s.q} 盒`, s.ev.e_grp === 'no' ? '沒成團，不收錢' : s.nopay ? '沒付款，自動取消' : s.done.share ? '拿到了' : s.done.paid ? '已付款，到貨會通知你去拿' : s.done.topay ? '匯款核對中' : s.done.e_grp ? '成團了，等你匯款' : '等成團') : '', s.done.refund ? row('退款', s.done.wire ? '匯給你了' : s.ag === 'no' ? '你說不退了' : s.done.refok2 || (s.done.refok && s.rf === 'yes') ? '總部同意了' : s.done.refok && !s.ag ? '要補照片' : '總部審核中', $(s.back * G.c.price)) : '', s.done.paid ? row('回饋金', gift(s)) : '', row('手機', s.tel ? '0900-000-222' : '沒有填'), s.done.hello ? row('我的推薦碼', MYCODE, '傳給朋友用') : '')}</section>` : '') },
    sheets: [
      { id: 'bell', role: 'cust', t: '通知', when: (s) => s.done.order, b: (s) => list(tick('跟團成功', `手工燒賣 ${s.q} 盒`), s.ev.e_grp === 'no' ? tick('這次沒成團', '不收你的錢') : s.done.e_grp ? tick('成團了，請匯款', $(s.q * G.c.price)) : '', s.done.paid ? tick('收到你的匯款') : '', s.nopay ? tick('過期沒付，訂單取消了') : '', s.done.share ? tick('可以取貨了', '向陽街口自取點') : '', s.done.refok && back(s) && (s.rf === 'yes' || s.done.refok2) ? tick('退款同意了', $(s.back * G.c.price)) : '', s.done.wire ? tick('退款匯出了') : '') },
      { id: 'other', role: 'cust', t: '也跟別的團主買，要怎麼看', when: (s) => s.done.login, b: () => note('每位團主的店是分開的。到別的團主那裡，用同一個 LINE 再按一次登入，訂單在各自的店裡看。') },
      { id: 'bye', role: 'cust', t: '不想用了，刪除帳號', when: (s) => s.done.login, b: () => list(warn('先把貨拿完、退款領完'), warn('申請之後馬上會登出，不能再用')) },
    ],
    end: { cust: (s) => !paidUp(s) ? [s.nopay ? '沒付款，訂單自動取消了' : '這次沒成團', s.nopay ? '不用再付，也不會有人跟你收錢。下次還是可以跟團。' : '人數不夠，不收你的錢。下次再跟就好。'] : ['會員的事都走過了', '下次打開，直接就能跟團。', rows(row('回饋金', gift(s)), row('退款', s.done.wire ? $(s.back * G.c.price) : '沒有退', s.done.wire ? '匯給你了' : ''), s.done.review ? row('評價', `${s.star} 顆星`) : '')], hq: (s) => !paidUp(s) ? ['這位新客人的事結束了', s.nopay ? '小安過期沒付，訂單自動取消。' : '這次沒成團，小安不用付錢。'] : ['新客人的事都處理好了', `小安買 ${$(s.q * G.c.price)}，${s.done.wire ? `退了 ${$(s.back * G.c.price)}，也匯出去了。` : '沒有退款。'}`] },
  })

  /* ================= 7. 團主平常的工具 ================= */
  /* 付現的：肋排 4 片、雞腿 3 包、燒賣 6 盒 */
  const cashAll = (s) => 4 * G.a.price + 3 * (G.b.price - s.give) + 6 * G.c.price
  const cashList = (s) => `肋排 4 片 ${m(4 * G.a.price)}<br>雞腿 3 包 ${m(3 * (G.b.price - s.give))}<br>燒賣 6 盒 ${m(6 * G.c.price)}`
  const EARN = (s) => [['肋排', 6, '片', G.a.share], ['雞腿', 10, '包', G.b.share - s.give], ['燒賣', s.ev.e_paid === 'no' ? 6 : 8, '盒', G.c.share]]
  C.push({
    id: 'hosttools', name: '團主平常的事', line: '便宜給鄰居、催付款、找助手、匯現金', roles: ['host', 'helper', 'hq'], from: { host: 'promo', helper: 'accept', hq: 'askok' },
    names: { host: '團主小慧', helper: '助手小芸', hq: '總部' }, title: { host: '小慧的好物團', helper: '小芸的工作', hq: SHOP },
    intro: { host: '你是小慧，團越開越大，開始有點忙。', helper: '你是小芸，小慧請你幫忙發貨。', hq: `你是${SHOP}的老闆，看看小慧需要什麼。` },
    pending: (s, r) => r === 'helper' && !s.done.askok,
    init: () => ({ help: 'yes', csh: 'yes', give: 10, ok: 'yes', late: 'yes' }),
    beats: [
      { id: 'promo', role: 'host', t: '便宜一點給鄰居', at: '第 1 天 19:00', w: '小慧開團',
        now: () => ['這團要不要便宜一點？', '從你自己賺的讓一點給鄰居，成團比較快。', '看看能讓多少'],
        num: { give: () => [0, 20, 5] },
        task: (s) => ['便宜一點給鄰居', `${items(item('chicken', '香煎雞腿排', '一包便宜多少', step('give', s.give, '元', 0, 20, '便宜的錢')))}${rows(row('鄰居付', $(G.b.price - s.give), s.give ? `原本 ${G.b.price} 元` : '跟原本一樣'), row('你一包賺', `${G.b.share - s.give} 元`, s.give ? `原本 ${G.b.share} 元` : '跟原本一樣'))}${note('總部規定一包最多便宜 20 元。只能便宜，不能賣貴。有人跟團之後，就不能再改。')}`, big(s.give ? `便宜 ${s.give} 元，開團` : '照原價開團', 'do')],
        res: (s) => ['開團了', `鄰居看到的雞腿是 ${G.b.price - s.give} 元。`] },
      { id: 'nudge', role: 'host', t: '提醒還沒付錢的人', at: '第 4 天 10:00', w: '小慧提醒付款',
        now: () => ['還有 2 位沒付錢', '今天晚上 11:59 到期。', '提醒這兩位'],
        task: () => ['提醒付款', `${ppl([['雅婷', '雞腿 1 包', '還沒付', 'late'], ['志明', '燒賣 2 盒', '還沒付', 'late']])}${note('系統會傳通知和 LINE，寫明怎麼付、什麼時候到期。同一張訂單，24 小時內不會重複傳。')}`, big('提醒這 2 位', 'do')],
        res: () => ['提醒了 2 位', '志明那邊，最好再說一聲。', ['<b>雅婷</b>　通知和 LINE 都傳到了', '<b>志明</b>　只傳到通知，LINE 沒傳到']] },
      { id: 'e_paid', role: 'fate', for: ['host'], t: '等付款期限', at: '第 4 天 23:59', w: '兩位付款', ask: '提醒之後，這兩位有付嗎？', opts: [['ok', '都付了'], ['no', '志明還是沒付']], def: 'ok' },
      { id: 'ask', role: 'host', t: '申請找助手', at: '第 5 天 09:00', w: '小慧申請助手',
        now: () => ['一個人忙不過來？', '可以找人幫你發貨，先跟總部說一聲。', '申請找助手'],
        task: () => ['申請找助手', `${flds(fld('為什麼需要', '這團有 9 位，取貨都擠在晚上', { opt: 1 }))}${sec('助手可以做')}${list(tick('看你交代的那批貨'), tick('掃取貨碼、發貨'))}${sec('助手看不到')}${note('你賺多少、別批的訂單、鄰居的匯款資料。')}`, big('送給總部', 'do')],
        res: () => ['送出了', '總部同意後，你就能邀請。'], news: { hq: () => '小慧想找助手' } },
      { id: 'e_ask', role: 'fate', for: ['host'], t: '等總部回覆', at: '第 5 天 10:00', w: '總部回覆', ask: '總部會同意你找助手嗎？', opts: [['yes', '同意'], ['no', '先不同意']], def: 'yes', pick: (s, v) => { s.help = v } },
      { id: 'askok', role: 'hq', t: '同意找助手', at: '第 5 天 11:00', w: '總部回覆',
        now: () => ['小慧想找助手', '「這團有 9 位，取貨都擠在晚上。」', '看看這件'],
        set: { help: ['yes', 'no'] },
        task: (s) => ['小慧想找助手', `${rows(row('最多可以找', '2 位'), row('誰負責', '小慧', '貨和錢出問題，還是找小慧'))}${pick('要同意嗎？', 'help', s.help, [['yes', '同意', '助手一開始不能收現金'], ['no', '先不同意', '這團小慧自己發']])}`, big(s.help === 'yes' ? '同意' : '先不同意，告訴小慧', 'do')],
        res: (s) => s.help === 'yes' ? ['同意了', '小慧可以邀請助手了。'] : ['回覆了', '這團小慧自己發貨，之後還可以再申請。'], news: { host: (s) => (s.help === 'yes' ? '總部同意你找助手，最多 2 位' : '總部這次先不同意找助手，這團自己發貨') } },
      { id: 'invite', role: 'host', t: '邀請小芸', at: '第 8 天 20:00', w: '小慧邀請助手', when: (s) => s.help === 'yes',
        now: () => ['貨到了，找小芸來幫忙', '把明天要發的那批交給小芸。', '邀請小芸'],
        task: () => ['邀請助手', `${filled}${flds(fld('名字', '小芸'), fld('信箱', 'yun@example.com', { s: '邀請信寄到這裡，也可以複製連結，用 LINE 傳給小芸' }))}${sec('交給小芸哪一批')}${list(tick('向陽街口自取點', '明天發，9 位'))}${note('按下去代表你知道：客人、貨和現金，還是你負責。')}`, big('送出邀請', 'do')],
        res: () => ['邀請送出了', '3 天內有效。沒收到的話，可以再寄一次。'], news: { helper: () => '小慧邀請你幫忙發貨' } },
      { id: 'accept', role: 'helper', t: '接受邀請', at: '第 8 天 21:00', w: '小芸接受邀請', when: (s) => s.help === 'yes',
        now: () => ['小慧請你幫忙發貨', '明天在向陽街口自取點，9 位。', '看看要做什麼'],
        task: () => ['幫忙發貨', `${todo(['看客人的取貨碼', '沒帶手機，就問名字'], ['照畫面拿東西給客人'])}${note('收錢的事先不用管，小慧會處理。')}`, '<p class="fakepay">這是試玩，不會真的登入 LINE。</p>' + big('用 LINE 登入，開始幫忙', 'do')],
        res: () => ['加入了', '明天要做的，會放在你的首頁。'], news: { host: () => '小芸接受邀請了' } },
      { id: 'help', role: 'helper', t: '幫忙發貨', at: '第 9 天 18:00', w: '小芸發貨', subs: 2, when: (s) => s.help === 'yes',
        now: () => ['來了 2 位，先發給他們', '掃取貨碼，看要給什麼。', '開始發貨'],
        task: (s) => s.sub === 0 ? ['第 1 位：雅婷', `${items(item('chicken', '香煎雞腿排', '給雅婷', num(1, '包')))}${list(tick('已經付款了', '不用收錢'))}`, big('給雅婷了，下一位', 'next')]
          : ['第 2 位：阿國', `${items(item('ribs', '香草豬肋排', '給阿國', num(1, '片')))}${rows(row('要收現金', $(G.a.price)))}${stop('你還不能收現金。先別把東西給阿國，請小慧過來收。')}`, big('請小慧來收', 'do')],
        res: () => ['雅婷拿走了', '小慧來收阿國的錢，收好才給東西。'], news: { host: () => '小芸發了雅婷的貨' } },
      { id: 'take', role: 'host', t: '收阿國的錢', at: '第 9 天 18:10', w: '小慧收錢', when: (s) => s.help === 'yes',
        now: () => ['阿國在等你收錢', '小芸不能收現金，請你過去。', '去收錢'],
        task: () => ['阿國', `${items(item('ribs', '香草豬肋排', '給阿國', num(1, '片')))}${hero(m(G.a.price), '元，收現金')}${note('錢收好，再把東西給阿國。')}`, big(`收到 ${$(G.a.price)}，東西給阿國了`, 'do')],
        res: () => ['阿國拿走了', `${$(G.a.price)}記在你要匯回的現金裡。`], news: { helper: () => '小慧收好阿國的錢了' } },
      { id: 'cash', role: 'host', t: '申請讓小芸收現金', at: '第 9 天 18:20', w: '小慧申請收現金', when: (s) => s.help === 'yes',
        now: () => ['每次都要跑過來收錢？', '可以申請讓小芸也能收現金。', '去申請'],
        task: () => ['讓小芸收現金', `${rows(row('誰要收', '小芸'), row('收來的錢', '交給你', '還是由你匯回總部'))}${flds(fld('跟總部說', '付現的人多，小芸在現場比較快', { opt: 1 }))}`, big('送給總部', 'do')],
        res: () => ['送出了', '總部同意後，還要你自己打開。'], news: { hq: () => '小慧想讓助手收現金' } },
      { id: 'e_cash', role: 'fate', for: ['host'], t: '等總部回覆', at: '第 9 天 18:30', w: '總部回覆', ask: '總部會讓小芸收現金嗎？', opts: [['yes', '同意'], ['no', '不同意，你自己收']], def: 'yes', when: (s) => s.help === 'yes', pick: (s, v) => { s.csh = v } },
      { id: 'cashok', role: 'hq', t: '同意助手收現金', at: '第 9 天 18:40', w: '總部回覆', when: (s) => s.help === 'yes',
        now: () => ['小慧想讓小芸收現金', '收來的錢，還是小慧要匯回來。', '看看這件'],
        set: { csh: ['yes', 'no'] },
        task: (s) => ['助手收現金', `${rows(row('助手', '小芸'), row('錢少了找誰', '小慧'))}${pick('要同意嗎？', 'csh', s.csh, [['yes', '同意', '之後覺得不妥，可以隨時收回'], ['no', '不同意', '小芸只發貨，現金還是小慧收']])}`, big(s.csh === 'yes' ? '同意' : '不同意，告訴小慧', 'do')],
        res: (s) => s.csh === 'yes' ? ['同意了', '小慧打開之後，小芸才真的能收。'] : ['回覆了', '現金還是小慧自己收。'], news: { host: (s) => (s.csh === 'yes' ? '總部同意小芸收現金' : '總部不同意小芸收現金，還是你自己收') } },
      { id: 'cashon', role: 'host', t: '打開收現金', at: '第 9 天 18:45', w: '小慧打開收現金', when: (s) => s.help === 'yes' && s.csh === 'yes',
        now: () => ['總部同意了，還差你按一下', '你打開，小芸才能收現金。', '去打開'],
        task: () => ['小芸可以做的事', `${list(tick('掃取貨碼、發貨'), '<li class="sw"><button role="switch" aria-checked="false" data-act="do"><span>收現金<small>還沒開，按一下就打開</small></span><i></i></button></li>')}${note('錢是你負責，每天跟小芸對一次。隨時可以關掉。')}`, big('打開，讓小芸收現金', 'do')],
        res: () => ['打開了', '小芸現在可以收現金了。'], news: { helper: () => '小慧讓你可以收現金了' } },
      { id: 'delay', role: 'host', t: '現金今天要匯', at: '第 10 天 09:00', w: '小慧決定哪天匯',
        now: (s) => [`${$(cashAll(s))}現金，今天要匯回`, '9 位都拿完了。晚上 6:00 前要匯，可是家裡臨時有事。', '看看怎麼辦'],
        set: { late: ['yes', 'no'] },
        task: (s) => ['現金什麼時候匯？', `${rows(row('要匯回', $(cashAll(s)), cashList(s)), s.done.cashon ? row('其中小芸收的', '360 元', '已經交給你') : '', row('期限', '今天晚上 6:00'))}${pick('來得及嗎？', 'late', s.late, [['yes', '來不及，申請晚一天', '改成明天晚上 6:00，要總部同意'], ['no', '來得及，今天就匯', '用網路銀行也可以']])}${s.late === 'yes' ? flds(fld('為什麼', '家裡臨時有事，今天去不了銀行')) + note('一筆只能延一次，最多一天。總部還沒回覆前，期限還是今天。') : ''}`, big(s.late === 'yes' ? '送給總部' : '好，今天匯', 'do')],
        res: (s) => s.late === 'yes' ? ['送出了', '總部回覆會放在你的首頁。'] : ['好，今天匯', '晚上 6:00 前匯好就可以。'], news: { hq: (s) => (s.late === 'yes' ? '小慧的現金想晚一天匯' : '') } },
      { id: 'e_late', role: 'fate', for: ['host'], t: '等總部回覆', at: '第 10 天 09:30', w: '總部回覆', ask: '總部會讓你晚一天匯嗎？', opts: [['yes', '同意'], ['no', '不同意，今天要匯']], def: 'yes', when: (s) => s.late === 'yes', pick: (s, v) => { s.ok = v } },
      { id: 'delayok', role: 'hq', t: '回覆晚一天', at: '第 10 天 10:00', w: '總部回覆', when: (s) => !s.done.delay || s.late === 'yes',
        now: (s) => ['小慧的現金想晚一天匯', `${$(cashAll(s))}，「家裡臨時有事，今天去不了銀行。」`, '看看這件'],
        set: { ok: ['yes', 'no'] },
        task: (s) => ['晚一天匯現金', `${rows(row('金額', $(cashAll(s))), row('原本期限', '今天晚上 6:00'))}${pick('要同意嗎？', 'ok', s.ok, [['yes', '同意', '改成明天晚上 6:00'], ['no', '不同意', '還是今天晚上 6:00，小慧會看到原因']])}${s.ok === 'no' ? flds(fld('原因', '明天要對帳，請今天匯', { s: '試玩已經幫你填好' })) : ''}`, big(s.ok === 'yes' ? '同意晚一天' : '不同意，告訴小慧', 'do')],
        res: (s) => s.ok === 'yes' ? ['同意了', '小慧明天晚上 6:00 前匯回。'] : ['回覆了', '小慧會看到原因，今天晚上 6:00 前要匯。'], news: { host: (s) => (s.ok === 'yes' ? '總部同意晚一天' : '總部不同意晚一天') } },
      { id: 'remit', role: 'host', t: '匯回現金', at: '第 10 天 15:00', w: '小慧匯回現金',
        now: (s) => s.late === 'no' ? ['今天把現金匯回去', `${$(cashAll(s))}，今天晚上 6:00 前。`, '去匯現金'] : s.ok === 'yes' ? ['總部同意了，明天匯就好', `${$(cashAll(s))}，明天晚上 6:00 前。`, '去匯現金'] : ['總部不同意，今天要匯', '總部說：「明天要對帳，請今天匯。」晚上 6:00 前。', '去匯現金'],
        task: (s) => ['匯回現金', `${rows(row('匯多少', $(cashAll(s)), cashList(s)), row('匯到', '0000-8888-8888', `示範銀行，${SHOP}`), row('最晚', `${s.late === 'yes' && s.ok === 'yes' ? '明天' : '今天'}晚上 6:00`))}${s.late === 'yes' && s.ok === 'no' ? note('走不開的話，用網路銀行匯，或請家人幫忙。真的來不及，先打電話給總部。') : ''}${note('收到的要全部匯回，你賺的另外給。過期沒匯，會先不能開新團。')}`, fakepay + big('匯好了', 'do')],
        res: () => ['匯回去了', '總部確認後，這筆就結清。'], news: { hq: (s) => `小慧匯回 ${$(cashAll(s))}` } },
      { id: 'earn', role: 'host', t: '看這團賺多少', at: '下個月初', w: '小慧對帳',
        now: () => ['這團賺的錢算好了', '不用自己申請，總部會匯給你。', '看賺多少'],
        task: (s) => ['這團賺多少', `${hero(m(sum(EARN(s), (x) => x[1] * x[3])), '元')}${rows(...EARN(s).map(([n, q, u, p]) => row(`${n} ${q} ${u}`, `${q * p} 元`, `一${u}賺 ${p} 元${n === '雞腿' && s.give ? `，已經扣掉便宜的 ${s.give} 元` : ''}`)))}${sec('現在到哪了')}${list(tick('總部算好、確認了'), '<li><i class="e"></i><span>匯到你的帳戶<small>就是簽合作時的那本存摺</small></span></li>')}${note('客人拿到貨才算。之後有退款，會再扣回來。')}`, big('知道了', 'do')],
        res: () => ['都看好了', '總部匯好了會寫在這裡。'] },
    ],
    wait: (s, b) => (s.role === 'helper' && s.help === 'no' && s.done.askok ? ['這次不用幫忙', '總部先不同意找助手，小慧這團自己發。'] : s.role === 'helper' && !s.done.invite ? ['還沒有人找你幫忙', '小慧邀請你之後，要做的事會放在這裡。'] : null),
    thing: {
      host: (s) => (s.done.invite ? `<section class="thing"><h3 class="tt">我的助手</h3>${rows(row('小芸', !s.done.accept ? '還沒接受' : s.done.cashon ? '發貨、收現金' : '發貨'))}</section>` : ''),
      helper: (s) => (s.done.accept ? `<section class="thing"><h3 class="tt">交給你的</h3>${rows(row('向陽街口自取點', '第 9 天', s.done.cashon || s.done.delay ? '9 位都拿完了' : s.done.take ? '9 位，2 位拿了' : s.done.help ? '9 位，1 位拿了' : '9 位'), row('可以收現金嗎', s.done.cashon ? '可以，收了交給小慧' : '不行，請小慧收'), s.done.cashon ? row('你收到的現金', '360 元', '燒賣 2 盒，交給小慧了') : '')}</section>` : ''),
    },
    sheets: [
      { id: 'where', role: 'host', t: '換取貨地點', b: () => note('改了之後，新開的團才會用新地點。已經開的團不會變，免得鄰居跑錯。') },
      { id: 'phone', role: 'host', t: '換手機號碼', b: () => list(warn('會先暫停開新團和收現金'), tick('總部打電話確認是你，就恢復', '合作不用重簽')) },
      { id: 'fire', role: 'host', t: '助手不做了', when: (s) => s.done.accept, b: () => note('想先停一下：可以先暫停，小芸會馬上登出，手上那批收回來給你。') + note('不再合作：可以移除。以後要找小芸，得重新邀請。') },
      { id: 'quit', role: 'host', t: '不想當團主了', b: () => list(tick('隨時可以跟總部說', '馬上停開新團'), tick('手上的團做完，或請總部找人接'), tick('已經賺到的，下個月初照給')) },
      { id: 'cant', role: 'host', t: '哪些事要找總部', b: () => rows(row('改售價', '找總部', '你只能自己便宜一點'), row('退錢給客人', '找總部'), row('幫客人改數量', '請客人自己改')) },
      { id: 'seen', role: 'helper', t: '你看得到什麼', b: () => list(tick('小慧交給你的那批')) + rows(row('小慧賺多少', '看不到'), row('別批的訂單', '看不到'), row('客人的匯款資料', '看不到')) },
    ],
    end: { host: (s) => ['這團都忙完了', `你賺 ${m(sum(EARN(s), (x) => x[1] * x[3]))} 元${s.help === 'yes' ? '，小芸也會幫忙了' : ''}。${s.ev.e_paid === 'no' ? '志明過期沒付，那 2 盒燒賣不算。' : ''}`], helper: (s) => s.help === 'no' ? ['這次不用幫忙', '總部先不同意找助手，小慧自己發完了。'] : ['都幫完了', '有新的工作，小慧會再交給你。'], hq: (s) => ['小慧的事都處理好了', `${s.help === 'yes' ? '找助手、收現金' : '找助手'}${s.late === 'yes' ? '、晚一天匯，都回覆了。' : '回覆了，現金也準時匯回來。'}`] },
  })

  /* ================= 8. 出狀況怎麼賠、不想做了怎麼結束 ================= */
  /* 阿德：雞腿 20 包（6 位付現，阿明那包沒人拿），另一團燒賣 10 盒都付過錢，第 9 天發 */
  const CASH = 5 * G.b.price, PAYBACK = G.b.price - G.b.share
  const lost = (s) => s.left === 'lost'
  const comp = (s) => (lost(s) && s.who === 'host' ? PAYBACK : 0)
  const gotB = (s) => (s.left === 'ok' ? 19 : 18)
  const fired = (s) => !!s.late && s.end === 'end'
  const leaving = (s) => fired(s) || !s.stay
  const hands = (s) => (fired(s) ? 'other' : s.stay ? 'self' : s.hand)
  const taker = (s) => (hands(s) === 'self' ? '阿德' : s.to === 'sf' ? '淑芬' : '總部')
  const fee = (s) => gotB(s) * G.b.share + (hands(s) === 'self' ? 10 * G.c.share : 0) - comp(s)
  const FEE = (s) => rows(row(`雞腿 ${gotB(s)} 包`, $(gotB(s) * G.b.share), `一包 ${G.b.share} 元`), hands(s) === 'self' ? row('燒賣 10 盒', $(10 * G.c.share), `一盒 ${G.c.share} 元`) : row('燒賣 10 盒', '不算', `${taker(s)}發的`), comp(s) ? row('弄丟的雞腿', `扣 ${$(comp(s))}`, '賣價扣掉本來會賺的') : '')
  const later = (s, a, b) => (s.late ? b : a)
  C.push({
    id: 'leave', name: '出狀況、不想做了', line: '貨弄丟怎麼賠、現金過期、結束合作', roles: ['host', 'hq'], from: { host: 'count', hq: 'e_lost' },
    names: { host: '團主阿德', hq: '總部' }, title: { host: '阿德的團', hq: SHOP },
    intro: { host: '你是阿德，今天剛發完一團雞腿，另一團燒賣第 9 天才到。', hq: `你是${SHOP}的老闆，看看阿德這團有沒有狀況。` },
    init: () => ({ left: 'lost', who: 'host', late: 0, end: 'wait', stay: 0, hand: 'self', to: 'sf' }),
    beats: [
      { id: 'e_lost', role: 'fate', for: ['hq'], t: '阿德發貨', at: '第 1 天 19:30', w: '阿德發貨', ask: '阿德今天發 20 包雞腿，有出狀況嗎？', opts: [['ok', '都對，只有一位沒來拿'], ['lost', '阿德弄丟了一包'], ['inside', '有一包打開是壞的']], def: 'lost', pick: (s, v) => { s.left = v } },
      { id: 'count', role: 'host', t: '點剩下的貨', at: '第 1 天 20:00', w: '阿德點貨', subs: 2,
        now: () => ['收攤了，點一下貨', '早上領了 20 包雞腿。應該只剩阿明那包，阿明沒來拿。', '點貨'],
        set: { left: ['ok', 'lost', 'inside'] }, fin: (s) => { s.who = lost(s) ? 'host' : 'sup' },
        task: (s) => s.sub === 0 || s.left === 'ok' ? ['點剩下的貨', `${items(item('chicken', '香煎雞腿排', '應該剩 1 包，是阿明的', num(1, '包')))}${pick('點起來怎樣？', 'left', s.left, [['ok', '剩 1 包，沒錯'], ['lost', '阿明那包還在，但阿珠那包不見了', '阿珠匯款付過錢，來拿的時候找不到'], ['inside', '數量對，但阿珠說打開有酸味', '外表看不出來']])}${note('阿明那包帶回總部就好，不用你賠。')}`, s.left === 'ok' ? big('都對，記好了', 'do') : big('跟總部說', 'next')]
          : ['跟總部說', `${rows(row('哪一份', '阿珠的雞腿 1 包', '匯款付過錢了'), row('怎麼了', lost(s) ? '找不到了' : '打開有酸味', lost(s) ? '早上領貨時 20 包都對' : '袋子沒破，外表看不出來'), row('阿珠的錢', $(G.b.price), '總部會先退，你不用自己付'))}${note(lost(s) ? '照實說就好，是誰的責任由總部決定。領走之後不見的，通常算你的。' : '外表看不出來的，不會直接算你的。總部會先查原因。')}`, big('送出', 'do')],
        res: (s) => s.left === 'ok' ? ['記好了', '明天把現金匯回去，阿明那包也帶回去。'] : ['告訴總部了', '總部會先把錢退給阿珠，再看算誰的。'], news: { hq: (s) => (s.left === 'ok' ? '阿德發完了，只有阿明沒來拿' : lost(s) ? '阿德說弄丟了一包雞腿' : '阿珠說雞腿打開有酸味') } },
      { id: 'e_judge', role: 'fate', for: ['host'], t: '等總部決定', at: '第 2 天 09:00', w: '總部決定', ask: '弄丟的那包，總部會怎麼算？', opts: [['host', `算我的，賠 ${PAYBACK} 元`], ['hq', '這次總部吸收']], def: 'host', when: lost, pick: (s, v) => { s.who = v } },
      { id: 'judge', role: 'hq', t: '決定算誰的', at: '第 2 天 09:30', w: '總部決定', when: (s) => s.left !== 'ok',
        now: (s) => [lost(s) ? '阿德弄丟一包雞腿' : '有一包雞腿打開是壞的', '先退錢給阿珠，再決定算誰的。', '看看這件'],
        set: { who: ['host', 'sup', 'hq'] },
        task: (s) => ['算誰的？', `${rows(row('退給阿珠', $(G.b.price), '匯款付的，先退'), lost(s) ? row('領貨時', '20 包都對', '阿德簽收了') : row('袋子', '沒有破', '外表看不出來'))}${lost(s) ? pick('這包算誰的？', 'who', s.who, [['host', `阿德，賠 ${PAYBACK} 元`, `賣價 ${G.b.price} 元，扣掉阿德本來會賺的 ${G.b.share} 元`], ['hq', '這次總部吸收', '阿德不用賠']]) : pick('這包算誰的？', 'who', s.who, [['sup', '供應商', '留紀錄，拿去跟山頂牧場談'], ['hq', '總部', '查不出原因，總部吸收']])}${note(comp(s) ? '從阿德之後的分潤扣，不會動阿德的銀行帳戶。不夠扣，下次再扣。' : '阿德不用賠，只是這包不算分潤。')}`, fakepay + big(`退 ${G.b.price} 元給阿珠，記好了`, 'do')],
        res: (s) => ['處理好了', comp(s) ? `阿珠拿到退款。下個月初算分潤時，扣阿德 ${PAYBACK} 元。` : `阿珠拿到退款，${s.who === 'sup' ? '這包記在供應商那邊' : '這包總部吸收'}。`], news: { host: (s) => (comp(s) ? `弄丟的那包要賠 ${PAYBACK} 元，從分潤扣` : '那包不用你賠，只是不算分潤') } },
      { id: 'e_cash', role: 'fate', for: ['hq'], t: '等阿德匯現金', at: '第 2 天 15:00', w: '阿德匯現金', ask: `阿德收的 ${$(CASH)}現金，有準時匯嗎？`, opts: [['ok', '準時匯了'], ['late', '過期好幾天都沒匯']], def: 'ok', pick: (s, v) => { s.late = v === 'late' ? 1 : 0 } },
      { id: 'remit', role: 'host', t: '匯現金、還貨', at: '第 2 天 16:00', w: '阿德匯現金',
        now: () => [`把 ${$(CASH)}匯回總部`, '今天晚上 6:00 前。阿明沒拿的那包也帶回去。', '去處理'],
        acts: { paid: (s) => { s.late = 0; return 'done' }, wait: (s) => { s.late = 1; return 'done' } },
        task: () => ['匯現金、還貨', `${rows(row('匯多少', $(CASH), '5 位付現的，全部匯回'), row('匯到', '0000-8888-8888', `示範銀行，${SHOP}`), row('最晚', '今天晚上 6:00'), row('帶回總部', '雞腿 1 包', '阿明沒來拿的，不用你賠'))}${note('貨要放冷凍帶回去。總部收到，才算還完。')}`, fakepay + big('匯好了，貨也還了', 'paid') + alt('只還貨，現金先不匯', 'wait')],
        res: (s) => s.late ? ['貨還了，現金先不匯', '一直沒匯的話，會一關一關擋下來。', ['<b>過期當天</b>　不能開新團', '<b>過 1 個銀行上班日</b>　分潤先不給', '<b>過 3 個銀行上班日</b>　暫停當團主']] : ['都還清了', '現金和貨都回總部了。'], news: { hq: (s) => (s.late ? '阿德還了貨，但現金過期沒匯' : `阿德匯回 ${$(CASH)}，貨也還了`) } },
      { id: 'e_over', role: 'fate', for: ['host'], t: '等總部決定', at: '第 6 天 09:00', w: '總部決定', ask: '過期這麼久，總部會怎麼做？', opts: [['wait', '匯回去就讓你繼續'], ['end', '要跟你結束合作']], def: 'wait', when: (s) => !!s.late, pick: (s, v) => { s.end = v } },
      { id: 'overdue', role: 'hq', t: '處理過期沒匯', at: '第 6 天 10:00', w: '總部處理過期現金', when: (s) => !!s.late,
        now: () => ['阿德的現金還沒匯', `${$(CASH)}，過期 3 個銀行上班日了。`, '看看怎麼辦'],
        set: { end: ['wait', 'end'] },
        task: (s) => ['過期沒匯', `${sec('系統已經先擋下來')}${list(tick('過期當天', '不能開新團'), tick('過 1 個銀行上班日', '分潤先不給'), tick('過 3 個銀行上班日', '暫停當團主'))}${pick('接下來呢？', 'end', s.end, [['wait', '匯回來就繼續合作'], ['end', '匯回來，然後結束合作', '手上的團找別人接']])}${note('已經付錢的鄰居不受影響，還是拿得到貨。')}`, big('打電話跟阿德說', 'do')],
        res: (s) => ['跟阿德說了', s.end === 'end' ? '阿德說今天就匯，也知道要結束合作了。' : '阿德說今天就匯。'], news: { host: (s) => (s.end === 'end' ? '總部說要結束合作' : '總部打電話來催現金') } },
      { id: 'back', role: 'host', t: '匯回過期的現金', at: '第 6 天 15:00', w: '阿德匯現金', when: (s) => !!s.late,
        now: (s) => [`今天要匯 ${$(CASH)}`, s.end === 'end' ? '總部說，匯回去之後就結束合作。' : '匯回去，就能繼續當團主。', '去匯款'],
        task: (s) => ['匯回現金', `${rows(row('匯多少', $(CASH), '5 位付現的'), row('匯到', '0000-8888-8888', `示範銀行，${SHOP}`))}${note(s.end === 'end' ? '你已經賺到的分潤還是會給，不會因為結束合作就沒有。' : '總部確認之後，暫停就解除，分潤也會照給。')}`, fakepay + big('匯好了', 'do')],
        res: (s) => ['都還清了', s.end === 'end' ? '接下來總部會安排怎麼收尾。' : '你又可以開團了。'], news: { hq: () => `阿德匯回 ${$(CASH)}` } },
      { id: 'e_wish', role: 'fate', for: ['hq'], t: '阿德怎麼說', at: (s) => later(s, '第 4 天 09:00', '第 7 天 09:00'), w: '阿德決定', ask: '過幾天，阿德怎麼說？', opts: [['self', '不想做了，手上的會發完'], ['other', '不想做了，手上的也沒辦法發'], ['stay', '繼續當團主']], def: 'self', when: (s) => !fired(s), pick: (s, v) => { s.stay = v === 'stay' ? 1 : 0; if (v !== 'stay') s.hand = v } },
      { id: 'apply', role: 'host', t: '申請結束合作', at: (s) => later(s, '第 4 天 10:00', '第 7 天 10:00'), w: '阿德決定', subs: 2, when: (s) => !fired(s),
        now: () => ['最近太忙，還要繼續嗎？', '不想做了，隨時可以跟總部說。', '看看怎麼結束'],
        set: { hand: ['self', 'other'] }, acts: { send: (s) => { s.stay = 0; return 'done' }, keep: (s) => { s.stay = 1; return 'done' } },
        task: (s) => s.sub === 0 ? ['結束合作會怎樣', `${todo(['馬上停開新團'], ['手上的團做完，或交給別人', '已經付錢的鄰居都拿得到'], ['現金和貨都還清', '你都還好了'], ['下個月初，給你最後一次分潤'])}${note('你已經賺到的不會被扣住。以後想回來，再請總部審核一次。')}`, big('我要結束，下一步', 'next') + alt('再想想，先繼續做', 'keep')]
          : ['手上還有一團', `${items(item('shumai', '手工燒賣', '第 9 天到貨，鄰居都付過錢了', num(10, '盒')))}${pick('這團誰來發？', 'hand', s.hand, [['self', '我自己發完', `賺 ${$(10 * G.c.share)}`], ['other', '我沒辦法，請總部安排', '誰發的，分潤就算誰的']])}`, big('送出，結束合作', 'send')],
        res: (s) => s.stay ? ['好，繼續做', '什麼都沒有變，隨時可以再來申請。'] : ['送出了', `從現在開始不能開新團。${s.hand === 'self' ? '燒賣發完，就可以結束。' : '燒賣由總部安排。'}`], news: { hq: (s) => (s.stay ? '阿德決定繼續做' : '阿德說不想做了') } },
      { id: 'plan', role: 'hq', t: '安排怎麼收尾', at: (s) => later(s, '第 4 天 14:00', '第 7 天 14:00'), w: '總部安排收尾', when: leaving,
        now: (s) => ['阿德要結束合作', hands(s) === 'self' ? '還有一團燒賣，阿德會自己發完。' : '還有一團燒賣，要找人發。', '安排一下'],
        set: { to: ['sf', 'me'] },
        task: (s) => ['還有什麼沒做完？', `${list(tick('新的團', '已經停了，阿德不能再開'), tick('代收的現金', `${$(CASH)}都匯回來了`), tick('沒人拿的雞腿', '1 包，收回冷凍庫了'), warn('燒賣 10 盒', '第 9 天到貨，鄰居都付過錢了'))}${hands(s) === 'self' ? note('阿德說會自己發完。') : pick('燒賣誰來發？', 'to', s.to, [['sf', '請淑芬接手', '分潤算淑芬的'], ['me', '總部自己發']]) + note('取貨地點會換，要先跟這 10 盒的鄰居說。')}`, big(hands(s) === 'self' ? '好，讓阿德發完' : s.to === 'sf' ? '交給淑芬，也通知鄰居' : '總部來發，也通知鄰居', 'do')],
        res: (s) => ['安排好了', `第 9 天${taker(s)}發完燒賣，就能結束合作。`], news: { host: (s) => (hands(s) === 'self' ? '總部收到了，燒賣發完就結束' : `燒賣交給${taker(s)}發`) } },
      { id: 'deliver', role: 'host', t: '發完燒賣', at: '第 9 天 20:00', w: '阿德發燒賣', when: (s) => hands(s) === 'self',
        now: (s) => [s.stay ? '燒賣到了，發給鄰居' : '發完這團就結束了', '10 盒燒賣，鄰居都付過錢了。', '開始發'],
        task: () => ['發燒賣', `${items(item('shumai', '手工燒賣', '都付過錢，不用收現金', num(10, '盒')))}${note('一位一位掃取貨碼，跟平常一樣。試玩省略，直接當作發完。')}`, big('10 盒都發完了', 'do')],
        res: (s) => ['都發完了', s.stay ? '下個月初，總部會把分潤匯給你。' : '你的部分都做完了，等總部結束合作。'], news: { hq: () => '阿德把燒賣發完了' } },
      { id: 'close', role: 'hq', t: '正式結束合作', at: '第 10 天 10:00', w: '總部結束合作', when: leaving,
        now: () => ['阿德的都清完了', '看一次，就能正式結束。', '看一次'],
        task: (s) => ['正式結束合作', `${list(tick('手上的團', `燒賣${taker(s)}發完了`), tick('代收的現金', `${$(CASH)}，沒有少`), tick('沒人拿的貨', '還回來了'), s.left === 'ok' ? '' : tick('阿珠的退款', `${$(G.b.price)}，退好了`))}${rows(row('還要給阿德', $(fee(s)), `下個月初匯${comp(s) ? `，已經扣掉要賠的 ${$(comp(s))}` : ''}`))}${note('有一項沒清完，這顆就不能按。結束後，阿德只能看以前的帳，阿德找的助手也不能再登入。想回來，要重新審核。')}`, big('正式結束', 'do')],
        res: () => ['合作結束了', '以前的訂單和帳都留著。最後一次分潤，下個月初給。'], news: { host: () => '總部正式結束合作了' } },
      { id: 'lastpay', role: 'hq', t: '匯分潤給阿德', at: '下個月初', w: '總部匯分潤',
        now: (s) => [`匯 ${$(fee(s))}給阿德`, `${leaving(s) ? '結束合作了，賺到的還是要給。' : '這個月的分潤。'}`, '去匯款'],
        task: (s) => ['阿德的分潤', `${hero(m(fee(s)), '元')}${FEE(s)}${note('平常先用你的網路銀行匯，再回來按。')}`, fakepay + big('匯好了', 'do')],
        res: () => ['匯好了', '跟阿德的帳都清了。'], news: { host: (s) => `總部匯了 ${$(fee(s))}分潤給你` } },
    ],
    wait: (s, b) => (s.role === 'host' && b.id === 'lastpay' ? [leaving(s) ? '合作結束了' : '都發完了', `下個月初，總部會匯 ${$(fee(s))}給你。`] : null),
    thing: {
      host: (s) => (s.done.count ? `<section class="thing"><h3 class="tt">還沒清的</h3>${rows(row('代收的現金', s.done.back || (s.done.remit && !s.late) ? '匯回了' : $(CASH)), row('阿明沒拿的雞腿', s.done.remit ? '還回了' : '1 包'), row('燒賣 10 盒', s.done.deliver || s.done.close ? '發完了' : hands(s) === 'other' && s.done.plan ? `交給${taker(s)}` : '第 9 天發'), s.done.judge && comp(s) ? row('弄丟的雞腿', `賠 ${$(comp(s))}`, '從分潤扣') : '')}</section>` : ''),
    },
    sheets: [
      { id: 'mine', role: 'host', t: '哪些要我賠', b: () => rows(row('領走之後弄丟、放壞', '要賠'), row('發錯人，拿不回來', '要賠'), row('收的現金少了', '要補'), row('你找的助手弄丟', '算你的'), row('沒人拿，準時還總部', '不用賠'), row('領貨時就少、就壞', '不用賠', '當場就要說'), row('外表看不出來的', '不直接算你的', '總部先查')) + note(`賠多少：賣價扣掉你本來會賺的。雞腿一包 ${G.b.price} 元，你賺 ${G.b.share} 元，就賠 ${PAYBACK} 元。從分潤扣，不會動你的銀行帳戶。`) },
      { id: 'hqpay', role: 'hq', t: '哪些是總部要吸收的', b: () => rows(row('沒人拿、還回來的貨', '總部', '沒壞的可以放門市賣'), row('整箱叫，多出來的', '總部'), row('查不出原因的壞貨', '總部')) + note('同一位客人兩次沒來拿，之後就只能先匯款，不能再選取貨付現。') },
    ],
    end: {
      host: (s) => [leaving(s) ? '合作結束了' : '繼續當團主', leaving(s) ? '以前的帳還看得到。想回來，請總部再審核一次就好。' : '貨和錢都清楚了，想開新團隨時可以。', rows(row('總部匯給你', $(fee(s)))) + sec('怎麼算的') + FEE(s) + (s.left !== 'ok' && !comp(s) ? note(`${lost(s) ? '弄丟的那包總部吸收' : '打開是壞的那包退錢了'}，不用賠，但不算分潤。`) : '')],
      hq: (s) => [leaving(s) ? '跟阿德的合作結束了' : '阿德繼續當團主', leaving(s) ? '該發的都發了，該退的也退了，錢都清了。' : '貨和錢都清楚了。', rows(row('匯給阿德', $(fee(s))), row('阿德賠的', comp(s) ? $(comp(s)) : '沒有'), row('總部吸收的', `雞腿 ${lost(s) && !comp(s) || s.left === 'inside' && s.who === 'hq' ? 2 : 1} 包`, '有 1 包是阿明沒來拿的'))],
    },
  })

  const made = ['member', 'joinhost', 'hosttools', 'leave', 'listing', 'daily', 'wholesale', 'pos'].map((id) => Mini.make(C.find((c) => c.id === id)))
  return { list: made, get: (id) => made.find((x) => x.C.id === id) }
})
