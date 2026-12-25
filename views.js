/* 四種身份的畫面：輸入狀態，輸出畫面文字。每個畫面只有一個主要按鈕。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'))
  else root.Views = factory(root.Engine)
})(typeof self !== 'undefined' ? self : this, function (E) {
  const { P, money: m } = E
  const $ = (n) => `${m(n)} 元`
  const NAME = { hq: '總部', host: '團主小慧', cust: '顧客小安', sup: '山頂牧場' }
  const SHOP = '好日子團購'

  /* ---------- 小零件 ---------- */
  const I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>',
  }
  const big = (label, a, v) => `<button class="btn" data-primary data-act="${a}"${v != null ? ` data-v="${v}"` : ''}>${label}</button>`
  const alt = (label, a, v) => `<button class="alt" data-act="${a}"${v != null ? ` data-v="${v}"` : ''}>${label}</button>`
  const row = (k, v, sub) => `<div class="row"><span>${k}</span><b>${v}${sub ? `<small>${sub}</small>` : ''}</b></div>`
  const rows = (...r) => `<div class="rows">${r.filter(Boolean).join('')}</div>`
  const note = (t) => `<p class="note">${t}</p>`
  const fakepay = '<p class="fakepay">這是試玩，不用真的匯款，直接按下面就好。</p>'
  const photo = (k, cls) => `<div class="photo ${cls || ''}" style="background-image:var(--${k || 'ribs'})" role="img" aria-label="${P.name}照片"></div>`
  const item = (p) => `<div class="item">${photo('ribs', 'sq')}<div><h3>${P.name}</h3><p>${p}</p></div></div>`
  const step = (val, unit, a, lo, hi) => `<div class="stepper"><button data-act="${a}" data-v="-1" aria-label="少一片"${val <= lo ? ' disabled' : ''}>${I.minus}</button><output><b>${val}</b> ${unit}</output><button data-act="${a}" data-v="1" aria-label="多一片"${val >= hi ? ' disabled' : ''}>${I.plus}</button></div>`
  const page = (title, body, foot) => `<div class="bar"><button class="backbtn" data-act="back" aria-label="回上一步">${I.back}</button><h2 tabindex="-1">${title}</h2></div><div class="body">${body}</div><div class="foot">${foot}</div>`
  const tick = (t, s) => `<li>${I.ok}<span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`
  const warn = (t, s) => `<li><i>!</i><span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`
  const todo = (...l) => `<ol class="todo">${l.map(([t, s], i) => `<li><i>${i + 1}</i><span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`).join('')}</ol>`
  const hero = (n, t) => `<div class="hero"><b>${n}</b><span>${t}</span></div>`
  const goal = (n) => `<div class="goal"><div class="track"><i style="width:${Math.min(100, (n / P.moq) * 100)}%"></i></div><span>${n >= P.moq ? `${n} 片，已達成團數量` : `已經 ${n} 片，還差 <b>${P.moq - n}</b> 片就成團`}</span></div>`
  const tail = '<label class="tail">你自己帳號的最後五個數字<input type="text" inputmode="numeric" maxlength="5" value="12345" readonly aria-label="末五碼，試玩已填好"><small>試玩已幫你填好，不用打字</small></label>'
  const acct = (s, amt) => `<div class="acct"><div><small>匯到總部的帳戶</small><b>示範銀行 <span>000-0000-0000</span></b></div><button class="mini" data-act="copy" data-v="acct">${s.copied === 'acct' ? '已複製' : '複製'}</button></div><div class="amt"><small>要匯的金額</small><b>${m(amt)}</b><span>元</span></div>`
  const sum = (l, f) => l.reduce((a, x) => a + f(x), 0)
  const keep = (s) => E.received(s) - E.delivered(s)
  const cashers = (s) => E.alloc(s).filter((o) => o.pay === 'cash' && o.g > 0)
  const names = (l) => l.map((o) => o.n).join('、')

  /* ---------- 每一棒：首頁卡片、工作畫面、做完的畫面 ---------- */
  const back = {
    now: (s) => ['退款給顧客', `${names(E.refunds(s))}已經匯過款，要退 ${$(sum(E.refunds(s), (o) => o.back))}。`, '看看退給誰'],
    task: (s) => page('要退的錢', `${rows(...E.refunds(s).map((o) => row(o.n, $(o.back), `${E.dead(s) ? `${o.q} 片，整團取消` : `少拿 ${o.q - o.g} 片`}<br>退回末五碼 ${o.t} 的帳戶`)))}${note('平常先用你的網路銀行退回去，再回來按。')}`, fakepay + big('都退好了', 'do')),
    res: (s) => ['都退好了', E.dead(s) ? '這檔團到這裡結束，沒有叫貨。' : '他們的訂單上會看到「已退款」。'],
  }
  const B = {
    open: {
      now: () => ['開一檔新的團', '上次大家搶著要的香草豬肋排，資料都帶好了。', '看看這檔'],
      task: () => page('開這檔團', `${item('整片約 1 公斤，冷凍')}<div class="split"><p>每賣 1 片 ${P.price} 元，這樣分</p><div class="bars"><i style="flex:380">供應商 380</i><i style="flex:120">團主 50</i><i style="flex:190">你留 160</i></div></div>${rows(row('賣多少', `一片 ${$(P.price)}`), row('幾片才成團', `${P.moq} 片`), row('收單到', '週日 晚上 8:00'))}`, big('開這檔團', 'do')),
      res: () => ['開好了', '團主小慧打開首頁，就會看到這檔。'],
    },
    hostopen: {
      now: () => ['有新的團，要開嗎？', `${P.name}，每賣 1 片你賺 ${P.share} 元。`, '看看這檔'],
      task: () => page('你要在哪裡發貨？', `${item(`一片 ${$(P.price)}<br>每賣 1 片你賺 ${P.share} 元`)}${rows(row('取貨地點', '安和街口自取點', '好日子路 8 號騎樓'), row('可以來拿的時間', '每天 14:00～20:00'), row('收單到', '週日 晚上 8:00'), row('幾片才成團', `${P.moq} 片`, '沒滿就不成團，大家都不用付錢'))}${note('先幫你帶入上次的地點，開團後就固定。貨到總部時，這裡會請你去領。')}`, big('就在這裡，開團', 'do')),
      res: () => ['開團成功', '還沒有人知道這檔團，去跟鄰居說一聲。'],
    },
    share: {
      now: () => ['把團傳到 LINE 群組', '鄰居看到卡片，就能跟團。', '去分享'],
      task: () => page('鄰居會看到這張卡', `<div class="chat"><div class="msg">${photo('ribs2')}<h3>${P.name}</h3><p>一片 ${$(P.price)}，滿 ${P.moq} 片成團<br>週日晚上 8:00 截止<br>安和街口自取點</p><span class="fake">我要 +1</span></div></div>${note('這是預覽，傳出去之後鄰居才能按。')}`, big('傳到「安和街鄰居團」', 'do')),
      res: () => ['傳出去了', '鄰居跟團後，片數會自己更新在首頁。'],
    },
    join: {
      now: () => ['', '', '我要 +1'],
      task: (s) => s.sub === 0
        ? page(P.name, `${photo('ribs2', 'tall')}<div class="price"><b>${P.price}</b> 元／片<small>整片約 1 公斤，冷凍</small></div>${goal(E.BASE)}${step(s.q, '片', 'q', 1, 5)}${note('還沒送出，下一頁再確認。沒成團不收錢。')}`, big(`要 ${s.q} 片，${$(s.q * P.price)}`, 'next'))
        : page('確認一下', `${rows(row('買什麼', `${P.name} ${s.q} 片`), row('多少錢', $(s.q * P.price)), row('去哪拿', '安和街口自取點', '貨到了，團主會在群組說'), row('收單到', '週日 晚上 8:00', '沒成團不收錢'))}
          <fieldset class="opts"><legend>成團後怎麼付？</legend>${[['cash', '取貨時付現金', '到現場再付給團主'], ['bank', '匯款', '成團後才匯，期限前匯就好']].map(([k, t, d]) => `<button role="radio" aria-checked="${s.pay === k}" data-act="pay" data-v="${k}"><i></i><span>${t}<small>${d}</small></span></button>`).join('')}</fieldset>`, big('確認送出', 'do')),
      res: (s) => ['跟團成功', '現在不用付錢。', [`加上你，一共 ${E.total(s)} 片，數量夠了`, '週日晚上 8:00 截止，總部確認後就成團', s.pay === 'bank' ? '成團後，這裡會請你匯款' : '不用先付，取貨時帶現金', '貨到了，這裡會出現取貨碼']],
    },
    close: {
      now: (s) => [`${E.total(s)} 片，成團了`, '收單時間到了。結團後，就會請大家付款。', '去結團'],
      task: (s) => { const o = E.orders(s); const b = o.filter((x) => x.pay === 'bank'); const c = o.filter((x) => x.pay === 'cash')
        return page('結團', `${hero(E.total(s), `片，${o.length} 位鄰居`)}${rows(row(`要匯款的 ${b.length} 位`, $(sum(b, (x) => x.q) * P.price), `${E.day(3)}晚上 11:59 前要匯`), row(`取貨付現的 ${c.length} 位`, $(sum(c, (x) => x.q) * P.price), '先不用付'))}${note('按下去之後，片數就固定，不能再改。')}`, big('結團，請大家付款', 'do')) },
      res: () => ['結團了', '要匯款的人，打開訂單就看得到金額和期限。'],
    },
    pay: {
      now: (s) => [`請匯款 ${$(s.q * P.price)}`, `成團了！${E.day(3)}晚上 11:59 前匯就好。`, '去付款'],
      task: (s) => s.sub === 0
        ? page('第 1 步：去匯款', `${acct(s, s.q * P.price)}${note('平常用提款機或銀行 App 匯都可以，匯好再回來按。')}`, fakepay + big('我匯好了', 'next'))
        : page('第 2 步：讓總部認得你', `${tail}${note('總部會用這五個數字，找到你匯的那一筆。')}`, big('送出', 'do')),
      res: () => ['告訴總部了', '總部查到錢之後，這裡會變成「已付款」。'],
    },
    check: {
      now: (s) => [`${E.banks(s).length} 位說匯好了，核對一下`, '大家填的末五碼和銀行明細，已經幫你對好。', '去核對'],
      task: (s) => { const b = E.banks(s); const late = s.scn === 'unpaid'
        return page(late ? `${b.length} 筆對得上，1 筆還沒匯` : `${b.length} 筆都對得上`, `<ul class="list">${b.map((o) => tick(`${o.n}　${$(o.q * P.price)}`, `末五碼 ${o.t}，跟銀行明細一樣`)).join('')}</ul>${rows(row('一共收到', $(E.ledger(s).bank)))}${late ? `<h3 class="sec">還沒收到</h3><ul class="list miss">${warn('志明　590 元', '可以等到週二晚上 11:59，還沒算進上面的錢')}</ul>` : ''}`, big(`${b.length} 筆都對，確認收到`, 'do')) },
      res: (s) => [`收到 ${$(E.ledger(s).bank)}`, s.scn === 'unpaid' ? '志明還沒匯。過了期限，這裡會請你決定怎麼辦。' : '該匯的都匯了，可以叫貨了。'],
    },
    gap: {
      now: () => ['志明過了期限還沒匯', '已經成團了，少 1 片還是可以叫貨。', '看看怎麼做'],
      task: (s) => { const t = E.total(s); const left = (g) => E.ledger({ ...s, gap: g, done: { ...s.done, gap: true } }).hq
        const O = [['paid', `只叫 ${t - 1} 片`, `志明那片取消。你留下 ${$(left('paid'))}`], ['absorb', `照叫 ${t} 片`, `多的 1 片歸你。你留下 ${$(left('absorb'))}`], ['cancel', '整團取消', '匯過款的人要退款。你留下 0 元']]
        return page('少 1 片的錢，怎麼辦？', `<fieldset class="opts"><legend>選一個</legend>${O.map(([k, a, d]) => `<button role="radio" aria-checked="${s.gap === k}" data-act="gap" data-v="${k}"><i></i><span>${a}<small>${d}</small></span></button>`).join('')}</fieldset>${note('決定之後不能改。')}`, big(`就這樣：${O.find((x) => x[0] === s.gap)[1]}`, 'do')) },
      res: (s) => s.gap === 'cancel' ? ['整團取消了', '取貨付現的人不用付錢。匯過款的人，接著退款。'] : ['決定好了', s.gap === 'paid' ? '志明那一片取消，也不會再跟志明收錢。' : `大家的 ${E.demand(s)} 片照常，多的 1 片留給你。`],
    },
    refundc: back,
    order: {
      now: (s) => [`跟供應商叫 ${E.orderQty(s)} 片`, '數量都確定了，叫貨單已經寫好。', '看叫貨單'],
      task: (s) => page('叫貨單', `${hero(E.orderQty(s), `片 ${P.name}`)}${rows(row('跟誰叫', '山頂牧場'), row('一片', $(P.cost)), row('一共', $(E.orderQty(s) * P.cost), '月底結帳時再付'))}`, big('傳給山頂牧場', 'do')),
      res: () => ['叫貨單傳出去了', '山頂牧場從 LINE 打開就能回覆，不用登入。'],
    },
    reply: {
      now: (s) => [`${SHOP}要訂 ${E.orderQty(s)} 片`, `${P.name}，一片 ${$(P.cost)}。`, '打開叫貨單'],
      task: (s) => { const n = E.orderQty(s); return page('你能給幾片？', `${item(`${SHOP}要 ${n} 片<br>一片 ${$(P.cost)}`)}${s.scn === 'short' ? `<p class="warn">這一局：你的冷凍庫只剩 ${n - 2} 片。</p>` : ''}${step(s.sup, '片', 'sup', 1, n)}${s.sup < n ? note(`少 ${n - s.sup} 片，好日子團購會處理。`) : ''}${rows(row('什麼時候要到', `${E.arriveDay(s)} 下午`), row('貨款', $(s.sup * P.cost)))}`, big(s.sup === n ? `${n} 片都有，回覆` : `只能給 ${s.sup} 片，回覆`, 'do')) },
      res: (s) => [`你回覆了 ${s.sup} 片`, s.sup < E.orderQty(s) ? `少 ${E.orderQty(s) - s.sup} 片，好日子團購會處理。` : '好日子團購看到了，數量剛好。'],
    },
    ship: {
      now: (s) => [`把 ${s.sup} 片送去好日子團購`, `${E.arriveDay(s)}下午要到。`, '準備出貨'],
      task: (s) => page('送出前，看一下這三件', `${todo([`裝好 ${s.sup} 片`], ['保持冷凍', '零下 18 度'], ['有效日期標明年 6 月', '試玩先幫你填好了，好日子團購也看得到'])}${rows(row('送到', `${SHOP}倉庫`, '示範路 1 號'), row('什麼時候要到', `${E.arriveDay(s)} 下午`))}`, big('貨送出了', 'do')),
      res: () => ['出貨了', '你的部分完成了。好日子團購點收後，貨款月底一起結。'],
    },
    receive: {
      now: (s) => { const d = E.orderQty(s) - s.sup; return d > 0 ? [`貨到了，少 ${d} 片`, `你叫 ${E.orderQty(s)} 片，山頂牧場只送來 ${s.sup} 片。`, '開始點收'] : ['貨到了，數一數', `你叫的 ${s.sup} 片都送來了。`, '開始點收'] },
      task: (s) => { const d = E.orderQty(s) - s.sup; return page('數一數，看一看', s.adjust
        ? `<p class="ask">好的有幾片？</p>${step(s.got, '片', 'got', 1, s.sup)}${note('壞掉的、少掉的都不要算進來。')}`
        : `${hero(s.got, d > 0 ? `片，你叫 ${E.orderQty(s)} 片，少 ${d} 片` : '片，跟你叫的一樣')}${rows(row('有效日期', '明年 6 月', '供應商填的，看一下對不對'), row('溫度', '零下 18 度', '冷凍正常'))}`, s.adjust ? big(`好的有 ${s.got} 片，收下`, 'do') : big(`這 ${s.got} 片都是好的，收下`, 'do') + alt(`數到的不是 ${s.sup} 片，或有壞的`, 'adjust')) },
      res: (s) => { const less = E.orderQty(s) - E.received(s)
        return [`收下 ${E.received(s)} 片`, E.received(s) < E.demand(s) ? '比大家訂的少，接著看誰拿不到。' : keep(s) > 0 ? `${E.delivered(s)} 片交給團主，${keep(s)} 片留在你這裡。` : less > 0 ? `比叫的少 ${less} 片，還是夠分給大家。` : '數量剛好，可以交給團主了。'] },
    },
    short: {
      now: (s) => [`少 ${sum(E.lost(s), (o) => o.q - o.g)} 片，有人拿不到`, '先跟團的人先拿到，系統已經排好。', '看誰拿不到'],
      task: (s) => page('照跟團先後分', `<ul class="list miss">${E.lost(s).map((o) => warn(`${o.n}（第 ${E.active(s).findIndex((x) => x.n === o.n) + 1} 位跟團）　${o.g ? `拿到 ${o.g} 片，少 ${o.q - o.g} 片` : (o.q > 1 ? `${o.q} 片都沒有` : '沒分到')}`, o.pay === 'bank' ? `要退 ${$((o.q - o.g) * P.price)}` : '取貨付現，沒拿到的不用付')).join('')}</ul>${note(`其他人照常拿到，一共發出 ${E.delivered(s)} 片。先跟團的先拿到，不能插隊。`)}`, big('照這樣分', 'do')),
      res: () => ['分好了', '團主小慧和拿不到的人，打開畫面就會看到。也請小慧在群組講一聲。'],
    },
    refund: back,
    hand: {
      now: (s) => [`把 ${E.delivered(s)} 片交給團主`, `幫小慧裝好，等小慧來領。${keep(s) ? `另外 ${keep(s)} 片留在你的冷凍庫。` : ''}`, '準備交貨'],
      task: (s) => page('交給團主小慧', `${hero(E.delivered(s), `片 ${P.name}`)}${todo(['從冷凍庫拿出來'], ['裝進保冷袋'], ['貼上取貨地點', '安和街口自取點'])}${note('小慧到了會自己點收，你不用代按。')}`, big('裝好了，請小慧來領', 'do')),
      res: () => ['可以領了', '小慧打開首頁，就會看到「去總部領貨」。'],
    },
    fetch: {
      now: (s) => [`去總部領 ${E.delivered(s)} 片`, `貨到了，總部已經幫你裝好。${E.lost(s).length ? '這次貨不夠，有人沒分到。' : ''}`, '我到總部了'],
      task: (s) => page('數一數再帶走', `${hero(E.delivered(s), `片 ${P.name}`)}${E.lost(s).length ? note(`這次沒分到、或少拿的：${names(E.lost(s))}。退款由總部處理。`) : ''}${note('數量對、沒有破，再按下面。不對的話先別按，當場跟總部說。')}`, big('數量對，我領走了', 'do')),
      res: () => ['領好了', '帶回取貨點，放進冷凍櫃。'],
    },
    ready: {
      now: () => ['放好了，就通知大家來拿', '你按了之後，鄰居才看得到取貨碼。', '通知大家'],
      task: (s) => page('傳到群組的話', `<div class="chat"><div class="msg text">貨到囉！安和街口自取點，每天 14:00～20:00。<br>來之前先打開「我的訂單」，給我看取貨碼就好。選付現的，記得帶錢。${E.lost(s).length ? '<br>這次貨不夠，請先看一下訂單有沒有分到。' : ''}</div></div>${note('不寫誰買了什麼，保護鄰居的隱私。')}`, big('放好了，傳到群組', 'do')),
      res: () => ['大家可以來拿了', '有分到貨的人，訂單裡都看得到取貨碼。'],
    },
    show: {
      now: (s) => ['可以去拿了', `安和街口自取點，每天 14:00～20:00。<br>${s.pay === 'cash' ? `帶現金 ${$(E.mine(s) * P.price)}。` : '你已經付過錢了。'}${less(s)}`, '拿出取貨碼'],
      task: (s) => page('給團主小慧看', `<div class="code"><svg viewBox="0 0 21 21" aria-hidden="true">${qr()}</svg><b>482 913</b></div>${rows(row('拿什麼', `${P.name} ${E.mine(s)} 片`), row('現場付', s.pay === 'cash' ? $(E.mine(s) * P.price) : '不用，已付款'))}`, big('小慧看過了，拿到了', 'do')),
      res: (s) => ['已取貨', `${P.name} ${E.mine(s)} 片，${s.pay === 'cash' ? '付了' : '已付'} ${$(E.mine(s) * P.price)}。`],
    },
    redeem: {
      now: (s) => { const c = who(s); return [`${c.n}來拿了`, `要拿 ${c.g} 片。`, '核對取貨碼'] },
      task: (s) => { const c = who(s); const cash = c.pay === 'cash'
        if (s.sub === 0) return page('先找到是誰', '<div class="scan"><i></i><span>對準顧客手機上的方塊圖</span></div>', big('掃取貨碼', 'find', 'qr') + `<div class="two">${alt('輸入 6 位數字', 'find', 'code')}${alt('沒帶手機，用姓名找', 'find', 'name')}</div>`)
        if (s.sub === 1) return s.find === 'code' ? page('輸入 6 位數字', '<div class="tail">鄰居訂單上的取貨碼<div class="fill">482 913</div><small>試玩已幫你填好，不用打字</small></div>', big('找這個人', 'next')) : page('用姓名找', `<div class="tail">鄰居的名字<div class="fill">${c.n}</div><small>試玩已幫你填好，不用打字</small></div>${rows(row(c.n, `${c.g} 片`, '還沒拿'), row('電話末三碼', '678'))}${note('請對方說電話末三碼，跟上面一樣再按。')}`, big(`就是${c.n}`, 'next'))
        return page(`${c.n}，${c.g} 片`, `${hero(cash ? m(c.g * P.price) : '已付款', cash ? '元，現在要收' : '不用再收錢')}${note('錢和東西都交清楚了，再按。')}`, big(cash ? '錢收到、東西也給了' : '東西給了', 'do')) },
      res: (s) => [`${who(s).n}拿到了`, '其他鄰居也陸續來拿完了（這裡幫你快轉）。'],
    },
    remit: {
      now: (s) => [`把 ${$(E.cashDue(s))} 匯回總部`, `你跟 ${cashers(s).length} 位付現的鄰居收的，${E.remitDay(s)}晚上 6:00 前匯。`, '去匯款'],
      task: (s) => s.sub === 0
        ? page('第 1 步：去匯款', `${acct(s, E.cashDue(s))}${note(`${cashers(s).length} 位付現的鄰居，一共 ${sum(cashers(s), (o) => o.g)} 片，每片 ${P.price} 元。要全部匯回去，你賺的 ${$(E.ledger(s).host)}總部另外給你。`)}`, fakepay + big('我匯好了', 'next'))
        : page('第 2 步：讓總部認得你', `${tail}${note('總部會用這五個數字，找到你匯的那一筆。')}`, big('送出', 'do')),
      res: () => ['告訴總部了', '總部查到錢之後，會顯示「已確認」。'],
    },
    remitok: {
      now: (s) => [`小慧匯回 ${$(E.cashDue(s))}`, `小慧幫你跟 ${cashers(s).length} 位付現的鄰居收的錢。`, '去核對'],
      task: (s) => page('這筆對得上', `<ul class="list">${tick(`小慧　${$(E.cashDue(s))}`, '末五碼 12345，跟銀行明細一樣')}</ul>${rows(row('應該收到', $(E.cashDue(s)), `付現的 ${sum(cashers(s), (o) => o.g)} 片，每片 ${P.price} 元`))}`, big('收到了，確認', 'do')),
      res: () => ['現金都回來了', '月底把該付的付掉，這檔就結清。'],
    },
    payout: {
      now: () => ['月底了，把錢付出去', '付給山頂牧場和小慧，付完就結清。', '看看付多少'],
      task: (s) => { const l = E.ledger(s); return page('要匯出去的', `${rows(row('山頂牧場', $(l.sup), `${l.inQty} 片的貨款<br>示範銀行 000-1111-1111`), row('團主小慧', $(l.host), `發出 ${l.outQty} 片，每片 ${P.share} 元<br>示範銀行 000-2222-2222`))}${note('平常先用你的網路銀行匯出去，再回來按。')}`, fakepay + big('兩筆都匯好了', 'do')) },
      res: () => ['結清了', '貨和錢都對得起來。'],
    },
  }
  /* 顧客少拿到貨時要一直說清楚 */
  function less(s) {
    if (!s.done.short || E.mine(s) >= s.q) return ''
    const n = s.q - E.mine(s)
    return s.pay === 'cash' ? `<br>貨不夠，少的 ${n} 片不用付錢。` : `<br>貨不夠，少的 ${n} 片${s.done.refund ? '已經退你' : '會退你'} ${$(n * P.price)}。`
  }
  const who = (s) => { const l = E.alloc(s).filter((o) => o.g > 0); return l.find((o) => o.me) || l[l.length - 1] || { n: '鄰居', g: 0, pay: 'cash' } }
  function qr() { let o = ''; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const z = (a, b) => { const i = x - a, j = y - b; return i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5) }; const f = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7; const on = f(0, 0) ? z(0, 0) : f(14, 0) ? z(14, 0) : f(0, 14) ? z(0, 14) : (x * 7 + y * 13 + x * y) % 5 < 2; if (on) o += `<path d="M${x} ${y}h1v1h-1z"/>` } return o }

  /* ---------- 等待：總部和團主看得到在等誰；顧客、供應商只看跟自己有關的 ---------- */
  const WAIT = {
    open: '總部開新的團', hostopen: '小慧選取貨地點', share: '小慧分享到群組', join: '鄰居跟團', close: '總部結團', pay: '顧客匯款', check: '總部核對匯款', gap: '總部決定沒付款的怎麼辦', refundc: '總部退款', order: '總部叫貨', reply: '山頂牧場回覆數量', ship: '山頂牧場出貨', receive: '總部點收', short: '總部分配不夠的貨', refund: '總部退款', hand: '總部把貨裝好', fetch: '小慧來領貨', ready: '小慧把貨放好', show: '小安來拿', redeem: '小慧發貨', remit: '小慧匯回現金', remitok: '總部確認現金', payout: '總部月底付款',
  }
  /* 快轉過去發生了什麼：每種身份只聽得到跟自己有關的 */
  const NEWS = {
    hq: { share: () => '小慧把團傳到群組', join: (s) => `鄰居訂到 ${E.total(s)} 片`, pay: () => '小安說匯好了', reply: (s) => (s.sup < E.orderQty(s) ? `山頂牧場只能給 ${s.sup} 片` : `山頂牧場說 ${s.sup} 片都有`), ship: () => '貨送出了', fetch: () => '小慧領走貨', redeem: (s) => (E.lost(s).length ? '有分到的鄰居都拿到了' : '鄰居都拿到了'), remit: () => '小慧把現金匯回來' },
    host: { open: () => '總部開了新團', join: () => '小安也跟了', close: (s) => `${E.total(s)} 片成團`, gap: (s) => (E.dead(s) ? '總部取消了這檔' : '志明沒付款，取消了'), order: () => '總部叫了貨', short: () => '這次貨不夠', hand: () => '總部把貨裝好了', show: () => '小安到了', remitok: () => '總部確認收到現金', payout: () => '總部匯了你賺的錢' },
    cust: { share: () => '小慧分享了新團', close: () => '成團了', gap: (s) => (E.dead(s) ? '這團取消了' : ''), check: (s) => (s.pay === 'bank' ? '總部收到你的匯款' : ''), short: (s) => (E.mine(s) < s.q ? '這次貨不夠' : ''), refund: (s) => (s.pay === 'bank' && E.mine(s) < s.q ? '總部退款了' : ''), refundc: (s) => (s.pay === 'bank' ? '總部退款了' : ''), ready: (s) => (E.mine(s) ? '貨到了，小慧說可以來拿' : ''), payout: () => '到月底了，這檔團全部結束' },
    sup: { order: () => `${SHOP}傳來叫貨單`, receive: (s) => `好日子團購點收 ${E.received(s)} 片`, payout: () => '貨款匯給你了' },
  }
  const news = (s, ids) => { const l = ids.map((id) => NEWS[s.role][id] && NEWS[s.role][id](s)).filter(Boolean).slice(-3); return l.length ? `剛剛：${l.join('，')}。` : '' }
  const INTRO = { hq: `你是${SHOP}的老闆：找貨、開團、收錢。`, host: '你是團主小慧。總部負責進貨，你負責揪鄰居、發貨。', cust: '你是鄰居小安，剛在 LINE 群組看到這則訊息。', sup: `你是山頂牧場。${SHOP}（就是總部）跟你叫貨。` }

  /* 進度：每種身份看自己的那幾段 */
  const PH = (s) => s.role === 'cust' ? [['跟團', 'join'], ['成團', 'close'], s.pay === 'bank' && ['付款', 'check'], ['備貨', 'ready'], ['取貨', 'redeem']].filter(Boolean)
    : s.role === 'sup' ? [['叫貨單', 'order'], ['回覆', 'reply'], ['出貨', 'ship'], ['點收', 'receive'], ['貨款', 'payout']]
      : [['跟團', 'join'], ['成團', 'close'], ['進貨', 'hand'], ['取貨', 'redeem'], ['結清', 'payout']]
  const track = (s) => { const l = PH(s); const now = l.findIndex(([, id]) => !s.done[id]); return `<ol class="ph" aria-label="進度">${l.map(([n], i) => `<li class="${now < 0 || i < now ? 'on' : i === now ? 'now' : ''}">${n}</li>`).join('')}</ol>` }

  const MORE = {
    hq: [['who', '誰跟團、誰付錢了'], ['earn', '這檔賺多少'], ['where', '現在到哪一步']],
    host: [['who', '誰跟團、誰付錢了'], ['earn', '我賺多少'], ['where', '現在到哪一步']],
    cust: [['cancel', '想取消怎麼辦']],
    sup: [['earn', '什麼時候拿到貨款']],
  }
  const more = (s) => `<div class="more"><h3>想看別的？</h3>${MORE[s.role].map(([k, t]) => `<button data-act="sheet" data-v="${k}">${k === 'cancel' && s.done.redeem && E.mine(s) ? '東西有問題怎麼辦' : t}${I.go}</button>`).join('')}</div>`

  function home(s) {
    const b = E.cur(s); const r = s.role
    const top = r === 'cust' && !s.done.join ? '<header class="top chatbar"><h1 tabindex="-1">安和街鄰居團（38）</h1></header>' : `<header class="top"><h1 tabindex="-1">${{ hq: SHOP, host: '小慧的團', cust: '我的訂單', sup: '山頂牧場的叫貨單' }[r]}</h1></header>`
    const recap = s.recap ? `<p class="recap">${s.recap}</p>` : ''
    if (r === 'cust' && !s.done.join) return top + recap + chat(s)
    if (b && b.role === r) {
      const [t, d, btn] = B[b.id].now(s)
      return `${top}${recap}<section class="now"><p class="eye">現在先做這件</p><h2>${t}</h2><p>${d}</p>${big(btn, 'go')}</section>${thing(s)}${more(s)}`
    }
    if (!b && !(r === 'sup' && !s.done.order)) return top + recap + end(s) + more(s)
    if (r === 'cust' && s.done.redeem && E.mine(s)) return top + recap + got(s) + more(s)
    const fin = E.finished(s, r)
    const [wt, wd] = waiting(s, b, fin)
    return `${top}${recap}<section class="wait"><p class="eye">${fin && r !== 'cust' && s.done.order ? '你的部分完成了' : '現在沒有要你做的事'}</p><h2>${wt}</h2><p>${wd}</p></section>${thing(s)}${more(s)}`
  }
  function waiting(s, b, fin) {
    const r = s.role
    if (r === 'cust') {
      if (E.dead(s)) return ['這團取消了', s.pay === 'bank' ? `你匯的 ${$(s.q * P.price)}會退給你，等總部匯出。` : '你不用付錢。']
      if (s.done.short && !E.mine(s)) return ['很抱歉，這次沒分到', s.pay === 'bank' ? (s.done.refund ? `貨不夠分。你匯的 ${$(s.q * P.price)}已經退回。` : `貨不夠分。你匯的 ${$(s.q * P.price)}會退給你，等總部匯出。`) : '貨不夠分，你不用付錢。']
      if (s.done.close) return [s.pay === 'bank' ? (s.done.check ? '已付款，等貨到' : '等總部確認你的匯款') : '成團了，等貨到', `${s.pay === 'cash' ? '現在不用付錢。' : ''}${s.pay === 'bank' && !s.done.check ? '總部查到錢，就會開始準備。' : '總部正在準備，'}可以拿的時候，小慧會在群組說。${less(s)}`]
      return [`${E.total(s)} 片，數量夠了`, '週日晚上 8:00 已經截止，等總部確認成團。現在不用付錢。']
    }
    if (r === 'sup') {
      if (!s.done.order) return ['還沒有新的叫貨單', '好日子團購傳來的時候，打開就能回覆。']
      const lessQ = s.done.receive && E.received(s) < s.sup ? `你送 ${s.sup} 片，其中 ${s.sup - E.received(s)} 片壞了或少了，沒有算進來。有問題可以直接問好日子團購。` : ''
      return [s.done.receive ? '等月底結帳' : '等好日子團購點收', `${lessQ}貨款 ${$(E.received(s) * P.cost)}，預計月底匯給你。`]
    }
    const w = `在等${WAIT[b.id]}`
    if (r === 'host' && !s.done.open) return ['還沒有新的團', '總部開新團的時候，會出現在這裡。']
    if (r === 'host' && E.dead(s)) return ['這檔團取消了', '總部會處理退款，你不用做事。']
    if (fin) return [w, `${s.done.remitok ? `你匯回的 ${$(E.cashDue(s))}，總部已確認。` : ''}你賺的 ${$(E.ledger(s).host)}，預計月底匯給你。`]
    if (r === 'hq' && s.done.reply && !s.done.receive && s.sup < E.orderQty(s)) return [`只會到 ${s.sup} 片，少 ${E.orderQty(s) - s.sup} 片`, `山頂牧場的貨不夠。貨到點收後，再一起決定怎麼分。${w}。`]
    return [w, '你可以先去忙，輪到你的時候會放在這裡。']
  }
  const thing = (s) => {
    const r = s.role
    if (!s.done.open || (r === 'sup' && !s.done.order) || (r === 'host' && !s.done.hostopen) || E.dead(s)) return ''
    const n = E.demand(s)
    const t = r === 'cust' ? (s.done.short && !E.mine(s) ? `訂 ${s.q} 片，這次沒分到` : s.done.short && E.mine(s) < s.q ? `訂 ${s.q} 片，拿到 ${E.mine(s)} 片，${$(E.mine(s) * P.price)}` : `${s.q} 片，${$(s.q * P.price)}`)
      : r === 'sup' ? (s.done.reply ? `訂 ${E.orderQty(s)} 片，你給 ${s.sup} 片` : `訂 ${E.orderQty(s)} 片`)
        : !s.done.hostopen ? '等小慧選取貨地點' : !s.done.share ? '剛開團' : !s.done.join ? `${E.BASE} 片，還差 ${P.moq - E.BASE} 片` : s.done.receive ? `大家訂 ${n} 片，${s.done.redeem ? '發出' : '備好'} ${E.delivered(s)} 片` : `大家訂了 ${n} 片`
    return `<section class="thing">${item(t)}${r === 'cust' && s.done.short && !E.mine(s) ? '' : track(s)}</section>`
  }
  const chat = (s) => `<div class="chat full"><p class="msg text l"><small>阿芬</small>上次那個肋排好好吃，還會開嗎？</p>${s.done.share ? `<div class="msg l card"><small>小慧（團主）</small>${photo('ribs2')}<h3>${P.name}</h3><p>一片 ${$(P.price)}<br>已經 ${E.BASE} 片，還差 ${P.moq - E.BASE} 片就成團<br>週日晚上 8:00 截止</p>${big('我要 +1', 'go')}</div>` : `<p class="msg text l"><small>小慧</small>總部說快了，我再跟大家說</p><section class="wait"><p class="eye">現在沒有要你做的事</p><h2>還沒有新的團</h2><p>小慧分享之後，卡片會出現在這裡。</p></section>`}</div>`

  const stars = (s) => `<p class="ask">肋排好吃嗎？</p><div class="stars" role="group" aria-label="給肋排幾顆星">${[1, 2, 3, 4, 5].map((i) => `<button data-act="star" data-v="${i}" aria-label="${i} 顆星" class="${i <= s.stars ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/></svg></button>`).join('')}</div>${s.stars ? '<p class="note mid">謝謝你！小慧會看到。</p>' : ''}`
  const got = (s) => `<section class="fin"><p class="eye">已取貨</p><h2>好好享用</h2><p class="sub">${P.name} ${E.mine(s)} 片，${$(E.mine(s) * P.price)}。${less(s)}</p>${photo('ribs')}${stars(s)}</section>`
  function end(s) {
    const l = E.ledger(s); const r = s.role
    if (r === 'cust' && !E.dead(s)) return E.mine(s) ? got(s) : `<section class="fin"><p class="eye">這檔團結束了</p><h2>這次沒分到</h2>${note(s.pay === 'bank' ? `貨不夠分，你匯的 ${$(s.q * P.price)}已經退回。` : '貨不夠分，你不用付錢。')}</section>`
    if (E.dead(s)) return `<section class="fin"><p class="eye">這檔團取消了</p><h2>${r === 'hq' ? '沒有欠誰錢' : r === 'cust' && s.pay === 'bank' ? '錢退給你了' : r === 'cust' ? '你不用付錢' : '你不用做事'}</h2>${r === 'hq' ? rows(row('收到的匯款', $(l.bank)), row('退給顧客', $(l.refund)), row('叫貨', '沒有叫')) : note(r === 'cust' && s.pay === 'bank' ? `你匯的 ${$(s.q * P.price)}已經退回。` : '有新的團，會再出現在這裡。')}</section>`
    const body = r === 'hq' ? `<div class="split fin"><p>大家一共付了 ${$(l.paid)}</p><div class="bars"><i style="flex:${l.sup}">供應商<br>${m(l.sup)}</i><i style="flex:${Math.max(l.host, l.paid * 0.17)}">團主<br>${m(l.host)}</i><i style="flex:${Math.max(l.hq, l.paid * 0.18)}">你留下<br>${m(l.hq)}</i></div></div>${rows(row('進貨', `${l.inQty} 片`), row('發出去', `${l.outQty} 片`), l.keep ? row('留在你這裡', `${l.keep} 片`) : '', l.refund ? row('退給顧客', $(l.refund), '已經退好了，不算在上面') : '')}`
      : r === 'host' ? `${hero(m(l.host), '元，這檔你賺的')}${rows(row('你賺的', '已匯給你', `發出 ${l.outQty} 片，每片 ${P.share} 元`), l.cash ? row('你匯回的現金', '總部已確認', $(l.cash)) : '')}`
        : `${hero(m(l.sup), '元，已經匯給你')}${rows(row('點收', `${l.inQty} 片`, `每片 ${P.cost} 元`), l.inQty < s.sup ? row('你送出', `${s.sup} 片`, `有 ${s.sup - l.inQty} 片不能用，不算貨款`) : '')}`
    return `<section class="fin"><p class="eye">全部完成</p><h2>${{ hq: '這檔團圓滿結清了', host: '這檔團完成了', sup: '貨款收到了' }[r]}</h2>${body}</section>`
  }

  function result(s) {
    const [t, d, l] = B[s.last].res(s); const b = E.cur(s)
    const same = b && b.role === s.role
    const nx = !b || s.role === 'cust' || (s.role === 'sup' && !same) ? '' : same ? `<p class="nx"><small>接下來</small>${b.t}</p>` : `<p class="nx"><small>接下來換</small>${NAME[b.role]}：${b.t}</p>`
    return `<div class="res"><div class="seal">${I.ok}</div><h2 tabindex="-1">${t}</h2><p>${d}</p>${l ? `<ol class="tl">${l.map((x) => `<li>${x}</li>`).join('')}</ol>` : nx}</div><div class="foot">${big(same ? `接著${b.t}` : !b ? '看結果' : s.role === 'cust' ? '看我的訂單' : '知道了', same ? 'continue' : 'home')}</div>`
  }

  /* 名單上每個人的狀態，跟貨和錢一起變 */
  function person(s, o, al) {
    const c = E.cur(s); const g = al ? al.g : o.q; const miss = s.done.short && g < o.q
    if (E.dead(s)) return o.late ? ['沒付款，已取消', 'off'] : o.pay === 'cash' ? ['已取消，不用付', 'off'] : [`${s.done.refundc ? '已退' : '要退'} ${$(o.q * P.price)}`, s.done.refundc ? 'ok' : '']
    if (o.late && s.done.gap) return ['過期沒付，已取消', 'off']
    if (miss && !g) return o.pay === 'cash' ? ['沒分到，不用付', 'off'] : s.done.refund ? ['沒分到，已退款', 'ok'] : ['沒分到，要退款', '']
    const part = miss ? (o.pay === 'bank' ? `，少的${s.done.refund ? '已退' : '要退'}` : '') : ''
    if (o.pay === 'cash') return s.done.redeem ? [`已收 ${$(g * P.price)}`, 'ok'] : ['取貨付現', '']
    if (!s.done.close) return ['要匯款', '']
    if (!s.done.check) return c && c.id === 'check' ? (o.late ? ['還沒匯', ''] : ['說匯了，等核對', '']) : ['等付款', '']
    return o.late ? ['還沒匯', 'late'] : [`已付款${part}`, 'ok']
  }
  function sheet(s) {
    const l = E.ledger(s); let t = ''; let h = ''
    if (s.sheet === 'who') {
      t = '誰跟團、誰付錢了'
      const al = E.alloc(s); const all = E.orders(s)
      const due = s.done.close && !s.done.redeem && !E.dead(s) ? (s.done.short ? al : E.active(s).map((o) => ({ ...o, g: o.q }))).filter((o) => o.pay === 'cash' && o.g) : []
      const late = s.done.check && !s.done.gap ? all.filter((o) => o.late) : []
      const tip = s.done.redeem ? `一共發出 ${l.outQty} 片，${$(l.paid)}：現金 ${$(l.cash)}，匯款 ${$(l.paid - l.cash)}。` : [late.length ? `還有 ${late.length} 位沒匯，${$(sum(late, (o) => o.q) * P.price)}。` : '', due.length ? `還有 ${due.length} 位要收現金，共 ${$(sum(due, (o) => o.g) * P.price)}。` : '', s.role === 'host' && !E.dead(s) ? '匯款的直接匯給總部，你不用收。' : ''].join('')
      if (s.done.share) t += `（${all.length} 位）`
      h = !s.done.share ? note('還沒有人跟團。') : `${tip ? note(tip) : ''}<ul class="ppl">${all.map((o) => { const a = al.find((x) => x.n === o.n); const [w, k] = person(s, o, a); const q = E.dead(s) || (o.late && s.done.gap) ? 0 : s.done.short && a ? a.g : o.q; return `<li><b>${o.n}</b><span>${q} 片</span><em class="${k}">${w}</em></li>` }).join('')}</ul>`
    } else if (s.sheet === 'earn') {
      if (s.role === 'hq') { t = '這檔賺多少'; h = E.dead(s) ? note('這檔取消了，沒有賺也沒有賠。') : !s.done.join ? note('每賣 1 片，你留 160 元。') : rows(row('大家一共付', $(l.paid)), row('付給供應商', $(l.sup)), row('付給團主', $(l.host)), row(s.done.payout ? '你留下' : '算起來你留下', $(l.hq))) + (s.done.reply && !s.done.short && E.received(s) < E.demand(s) ? note(`山頂牧場只給 ${E.received(s)} 片，先照這個數量算。`) : '') }
      if (s.role === 'host') { t = '我賺多少'; h = E.dead(s) ? note('這檔取消了，沒有分潤。') : rows(row('每賣 1 片', `${P.share} 元`), row(s.done.redeem ? '這檔一共' : '目前算起來', $(s.done.share ? (s.done.short ? E.delivered(s) : E.demand(s)) * P.share : 0))) + note(s.done.payout ? '已經匯給你了。' : '顧客拿到貨才算數，預計月底匯給你。') }
      if (s.role === 'sup') { t = '什麼時候拿到貨款'; h = s.done.reply ? rows(row('這張單', $(E.received(s) * P.cost)), row('什麼時候', s.done.payout ? '已經匯了' : '預計月底')) : note('好日子團購點收後，月底結帳時匯給你。') }
    } else if (s.sheet === 'cancel') {
      t = s.done.redeem && E.mine(s) ? '東西有問題怎麼辦' : '想取消怎麼辦'
      h = note(E.dead(s) ? '這團已經取消了，你不用再做什麼。' : !s.done.join ? '截止前一天都可以自己取消，不用付錢。最後一天要取消，得小慧同意。' : s.done.short && !E.mine(s) ? '這次沒分到，不用取消。' : s.done.redeem ? '東西有問題，請先拍照，再跟小慧說，總部會處理退款。' : !s.done.close ? '已經截止了，要取消請先跟小慧說，小慧同意才能取消。' : s.pay === 'bank' && !s.done.pay ? '已經成團了，要取消請先跟小慧說。你還沒匯款，不會收錢。' : '已經成團了，要取消請先跟小慧說，總部會處理。') + (s.done.redeem ? '' : note('試玩裡不用真的取消。'))
    } else if (s.sheet === 'where') {
      t = '現在到哪一步'
      const c = E.cur(s)
      if (s.role === 'cust' || s.role === 'sup') { const p = PH(s); const now = p.findIndex(([, id]) => !s.done[id]); h = E.dead(s) ? note('這團已經取消了。') : `<ol class="legs">${p.map(([n], i) => `<li class="${now < 0 || i < now ? 'on' : i === now ? 'now' : ''}">${n}${i === now ? '<em>現在</em>' : ''}</li>`).join('')}</ol>` }
      else h = `<ol class="legs">${E.plan(s).map((b) => `<li class="${s.done[b.id] ? 'on' : c && c.id === b.id ? 'now' : ''}"><b>${b.role === s.role ? '你' : NAME[b.role]}</b>${b.t}${c && c.id === b.id ? '<em>現在</em>' : ''}</li>`).join('')}</ol>`
    }
    return `<div class="sheet" role="dialog" aria-modal="true" aria-label="${t}"><button class="veil" data-act="closesheet" aria-label="關閉"></button><div class="panel"><h2 tabindex="-1">${t}</h2><div class="scroll">${h}</div><button class="btn ghost" data-act="closesheet">看完了</button></div></div>`
  }

  function render(s) {
    const b = E.cur(s)
    const h = s.view === 'result' && s.last ? result(s) : s.view === 'task' && b && b.role === s.role ? B[b.id].task(s) : home(s)
    return h + (s.sheet ? sheet(s) : '')
  }
  return { render, B, WAIT, NAME, INTRO, news, qr }
})
