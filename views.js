/* 四種身份的畫面：輸入狀態，輸出畫面文字。每個畫面只有一個主要按鈕。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'))
  else root.Views = factory(root.Engine)
})(typeof self !== 'undefined' ? self : this, function (E) {
  const { P, KS, HK, HOSTS, money: m, sum, amt, cnt } = E
  const $ = (n) => `${m(n)} 元`
  const NAME = { hq: '總部', host: '團主小慧', cust: '顧客小安', sup: '山頂牧場' }
  const SHOP = '好日子團購', TITLE = '週末好菜團'
  const SUPS = [['sup', '山頂牧場'], ['chun', '阿春手作']]

  /* ---------- 小零件 ---------- */
  const I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>',
  }
  const attr = (a, v) => `data-act="${a}"${v != null ? ` data-v="${v}"` : ''}`
  const big = (label, a, v) => `<button class="btn" data-primary ${attr(a, v)}>${label}</button>`
  const alt = (label, a, v) => `<button class="alt" ${attr(a, v)}>${label}</button>`
  const row = (k, v, sub) => `<div class="row"><span>${k}</span><b>${v}${sub ? `<small>${sub}</small>` : ''}</b></div>`
  const rows = (...r) => `<div class="rows">${r.filter(Boolean).join('')}</div>`
  const note = (t) => `<p class="note">${t}</p>`
  const sec = (t) => `<h3 class="sec">${t}</h3>`
  const fakepay = '<p class="fakepay">這是試玩，不用真的匯款，直接按下面就好。</p>'
  const photo = (v, cls, label) => `<div class="photo ${cls || ''}" style="background-image:var(--${v})"${label ? ` role="img" aria-label="${label}"` : ''}></div>`
  const trio = '<div class="trio" role="img" aria-label="豬肋排、雞腿排、燒賣的照片">' + KS.map((k) => photo(P[k].pic)).join('') + '</div>'
  const page = (title, body, foot) => `<div class="bar"><button class="backbtn" data-act="back" aria-label="回上一步">${I.back}</button><h2 tabindex="-1">${title}</h2></div><div class="body">${body}</div><div class="foot">${foot}</div>`
  const tick = (t, s) => `<li>${I.ok}<span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`
  const warn = (t, s) => `<li class="w"><i>!</i><span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`
  const list = (...l) => `<ul class="list">${l.flat().join('')}</ul>`
  const todo = (...l) => `<ol class="todo">${l.map(([t, s], i) => `<li><i>${i + 1}</i><span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`).join('')}</ol>`
  const hero = (n, t) => `<div class="hero"><b>${n}</b><span>${t}</span></div>`
  /* 一樣商品一列：小照片、名稱、說明、右邊放數字或加減鈕 */
  const ln = (k, sub, right, cls) => `<li class="${cls || ''}">${photo(P[k].pic, 'xs')}<div><b>${P[k].n}</b>${sub ? `<small>${sub}</small>` : ''}</div>${right || ''}</li>`
  const lns = (f, ks) => `<ul class="lns">${(ks || KS).map(f).join('')}</ul>`
  const num = (n, u, sub) => `<strong>${n}<i>${u}</i>${sub ? `<small>${sub}</small>` : ''}</strong>`
  const mstep = (k, a, val, u, lo, hi) => `<div class="mstep"><button data-act="${a}" data-v="${k}-" aria-label="${P[k].s}少一${u}"${val <= lo ? ' disabled' : ''}>${I.minus}</button><output><b>${val}</b>${u}</output><button data-act="${a}" data-v="${k}+" aria-label="${P[k].s}多一${u}"${val >= hi ? ' disabled' : ''}>${I.plus}</button></div>`
  const opts = (legend, a, now, l) => `<fieldset class="opts"><legend>${legend}</legend>${l.map(([k, t, d]) => `<button role="radio" aria-checked="${now === k}" ${attr(a, k)}><i></i><span>${t}<small>${d}</small></span></button>`).join('')}</fieldset>`
  const tail = '<label class="tail">你自己帳號的最後五個數字<input type="text" inputmode="numeric" maxlength="5" value="12345" readonly aria-label="末五碼，試玩已填好"><small>試玩已幫你填好，不用打字</small></label>'
  const acct = (s, n) => `<div class="acct"><div><small>匯到這個帳戶</small><b>示範銀行 000 <span>0000-0000-0000</span></b><small>戶名：好日子團購（示範，不要真的匯）</small></div><button class="mini" data-act="copy" data-v="acct">${s.copied === 'acct' ? '已複製' : '複製'}</button></div><div class="amt"><small>要匯的金額</small><b>${m(n)}</b><span>元</span></div>`
  /* 三位團主、三樣商品的小表格 */
  const grid = (cell, last) => `<table class="grid"><thead><tr><th></th>${KS.map((k) => `<th scope="col">${P[k].s}</th>`).join('')}</tr></thead><tbody>${HK.map((h) => `<tr><th scope="row">${HOSTS[h]}</th>${KS.map((k) => cell(h, k)).join('')}</tr>`).join('')}</tbody>${last ? `<tfoot><tr><th scope="row">一共</th>${KS.map(last).join('')}</tr></tfoot>` : ''}</table>`

  /* ---------- 說法 ---------- */
  const u = (k, n) => `${n} ${P[k].u}`
  const qt = (q) => KS.filter((k) => q[k]).map((k) => `${P[k].s} ${u(k, q[k])}`).join('、')
  const has = (q) => KS.filter((k) => q[k])
  const names = (l) => l.map((x) => x.n).join('、')
  const id = (x) => E.ORD.find((y) => y.id === x)
  const lineOf = (s, x) => E.lineAll(s, id(x))
  /* 核對匯款時要留意的人 */
  const odd = (s) => [s.ev.e_pay === 'mix' && warn(`美玲　少匯 ${E.SHORTPAY} 元`, `要 ${$(mlPay(s))}，只匯了 ${$(mlPay(s) - E.SHORTPAY)}。美玲的訂單會顯示還差多少`), s.ev.e_pay !== 'ok' && warn('志明　還沒匯', `${$(amt(zmQ(s)))}，今天晚上 11:59 才到期，先等等`), s.nopay && warn('小安　還沒匯', `${$(amt(E.myLine(s)))}，今天晚上 11:59 才到期，過了就自動取消`)].filter(Boolean)
  const mlPay = (s) => amt(lineOf(s, 'ml'))
  const zmQ = (s) => E.lineAll({ ...s, done: { ...s.done, gap: false } }, id('zm'))
  const meQ = (s) => E.each((k) => (E.reach(s, 'h', k) ? s.q[k] : 0))
  const less = (s) => { const a = E.myLine(s), b = E.mine(s); return E.each((k) => a[k] - b[k]) }
  /* 顧客少拿到貨時要一直說清楚 */
  const lessText = (s) => { const l = less(s); if (!s.done.short || !cnt(l)) return ''; return `<br>貨不夠分，${qt(l)}這次沒有，${s.pay === 'cash' ? '不用付錢' : s.done.refund ? `${$(amt(l))}已經退回你的帳戶` : `${$(amt(l))}會退回你的帳戶`}。` }
  const lostNames = (s) => (s.done.short ? E.losses(s).filter((x) => x.h === 'h') : [])
  const missK = (s) => { const g = E.hostGoods(s, 'h'); return s.mk || (g.b ? 'b' : has(g)[0]) }
  const lostLine = (l) => l.map((x) => `${x.n}的${qt(x.less)}`).join('、')
  const TEL = { ah: '216', me: '905', lz: '678' }
  const PAYACC = { xy: '0000-3333-3333', d6: '0000-4444-4444' }
  const accOf = (x) => `示範銀行 000 ${PAYACC[x.id] || `0000-${x.code || '55555'}-000`}`
  const late = (s) => (s.ev.e_late === 'no' ? 0 : E.cashOf(s, 'd'))
  const PL = { corner: ['向陽街口自取點', '好日子路 8 號騎樓', '跟上次一樣', '向陽街口'], home: ['小慧家樓下', '向陽街 12 號門口', '這次換到家門口，不用搬', '小慧家樓下'] }
  const pl = (s) => PL[s.pl]
  /* 總部取消了小慧這團的哪幾樣 */
  const vks = (s) => KS.filter((k) => E.voided(s, 'h', k))
  const vname = (s) => vks(s).map((k) => P[k].s).join('、')
  /* 總部取消那幾樣之後，退給已經匯款的人多少 */
  const vpaid = (s) => sum(E.orders(s, 'h').filter((x) => x.pay === 'bank'), (x) => amt(voidOf(s, x)))
  const voidOf = (s, x) => { const f = E.off(s, x); return E.each((k) => (!f && x.h === 'h' && E.voided(s, 'h', k) ? x.q[k] : 0)) }
  const myOrder = (s) => E.orders(s).find((x) => x.me)
  /* 按錯了可以改回來：真實系統也是 5 分鐘內可以撤回 */
  const oops = (x) => (x ? `<button class="alt" data-act="unserve">${x.n}那一份按錯了，改回來</button>` : '')
  const back2 = (s) => E.yaLeft(s)

  /* ---------- 每一棒：首頁卡片、工作畫面、做完的畫面 ---------- */
  const B = {
    open: {
      now: () => ['開一檔新的團', '三樣上次賣得好的菜，資料都帶好了，三位團主會一起賣。', '看看這檔'],
      task: (s) => page('開這檔團', `${lns((k) => ln(k, `${P[k].by === 'sup' ? '山頂牧場' : '阿春手作'} ${P[k].cost}，團主 ${P[k].share}<br><em class="good">你留 ${P[k].price - P[k].cost - P[k].share}</em>`, num(P[k].price, '元')))}${opts('幾份才成團？', 'low', s.low, [['n', '照上次：肋排、雞腿 8，燒賣 10', '每位團主、每樣分開算'], ['y', '低一點：肋排、雞腿 5，燒賣 6', '比較容易成團']])}${rows(row('誰來賣', '小慧、阿德、淑芬'), row('收單到', '週日 晚上 8:00'), row('一箱幾份', KS.map((k) => `${P[k].s} ${P[k].box}`).join('、'), '跟供應商要整箱叫，多的留在你這'))}`, big('開這檔團', 'do')),
      res: () => ['開好了', '三位團主打開首頁，就會看到這檔。'],
    },
    hostopen: {
      now: () => ['有新的團，要開嗎？', '三樣菜：豬肋排、雞腿排、燒賣。', '看看這檔'],
      task: (s) => page('看看這檔', `${opts('這次在哪裡發貨？', 'pl', s.pl, Object.entries(PL).map(([k, x]) => [k, x[0], `${x[1]}，${x[2]}`]))}${rows(row('可以來拿的時間', '每天 14:00～20:00'), row('收單到', '週日 晚上 8:00'))}${sec('每賣一份，你賺')}${lns((k) => ln(k, `賣 ${P[k].price} 元，滿 ${u(k, E.moq(s, k))}才成團`, num(P[k].share, '元')))}${note('沒滿的那一樣不成團，也不收錢，其他照常。開團後地點就固定。')}`, big('就這樣，開團', 'do')),
      res: () => ['開團成功', '還沒有人知道這檔團，去跟鄰居說一聲。'],
    },
    share: {
      now: () => ['把團傳到 LINE 群組', '鄰居看到卡片，就能跟團。', '去分享'],
      task: () => page('鄰居會看到這張卡', `<div class="chat"><div class="msg">${trio}<h3>${TITLE}</h3><p>${KS.map((k) => `${P[k].n}（${P[k].spec}）${P[k].price} 元`).join('<br>')}<br>都是冷凍的，週日晚上 8:00 截止</p><span class="fake">我要 +1</span></div></div>${note('這是預覽，傳出去之後鄰居才能按。')}`, big('傳到「向陽街鄰居團」', 'do') + alt('複製連結，我自己貼', 'link')),
      res: (s) => s.sh === 'link' ? ['連結複製好了', '貼到哪裡都可以，鄰居點開就能跟團。數量會自己更新在首頁。'] : ['傳出去了', '鄰居跟團後，數量會自己更新在首頁。'],
    },
    join: {
      now: () => ['', '', '我要 +1'],
      task: (s) => s.sub === 0
        ? page('你要什麼？', `${note('先幫你放了兩樣，自己加減就好。')}${lns((k) => { const n = E.base(k) + s.q[k]; const d = E.moq(s, k) - n; return ln(k, `${P[k].price} 元／${P[k].u}<br>${d > 0 ? `<em>大家還差 ${u(k, d)}才夠</em>` : s.q[k] && E.base(k) < E.moq(s, k) ? '加上你就夠了' : '大家訂的夠了'}`, mstep(k, 'q', s.q[k], P[k].u, cnt(s.q) === s.q[k] ? 1 : 0, 5)) })}${note(`${cnt(s.q) === 1 ? '至少要留一份。' : ''}還沒送出，下一頁再確認。截止後總部確認才算成團，沒成團的那一樣不收錢。`)}`, big(`一共 ${$(amt(s.q))}，下一步`, 'next'))
        : page('確認一下', `${rows(...has(s.q).map((k) => row(P[k].n, $(s.q[k] * P[k].price), u(k, s.q[k]))), row('一共', $(amt(s.q))), row('去哪拿', pl(s)[0], '貨到了，團主會在群組說'))}${opts('成團後怎麼付？', 'pay', s.pay, [['cash', '取貨時付現金', '到現場再付給團主'], ['bank', '匯款', '成團後才匯，期限前匯就好']])}`, big('確認送出', 'do')),
      res: (s) => ['跟團成功', '現在不用付錢。', ['週日晚上 8:00 截止，總部確認後就成團', s.pay === 'bank' ? '成團後，這裡會請你匯款' : '不用先付，取貨時帶現金', '貨到了，這裡會出現取貨碼']],
    },
    cancelreq: {
      now: () => ['佳佳想取消', '今天就截止了，要你同意才能取消。', '看看怎麼回'],
      task: (s) => { const n = E.joined(s, 'a'); return page('佳佳想取消', `${rows(row('佳佳訂的', '肋排 1 片', '取貨付現，還沒付錢'), row('佳佳說', '「臨時要出遠門」'), row('同意的話', `肋排剩 ${n - 1} 片`, `滿 ${E.moq(s, 'a')} 片就成團，還是夠`), row('不同意的話', '訂單照留', '佳佳要是沒來拿，就帶回總部處理'))}`, big('同意取消', 'cx', 'yes') + alt('先不同意，請佳佳留著', 'cx', 'no')) },
      res: (s) => s.cx === 'yes' ? ['佳佳取消了', `肋排剩 ${E.joined(s, 'a')} 片，還是夠成團。`] : ['佳佳的訂單留著', '佳佳會在訂單上看到，也請你跟佳佳說一聲。'],
    },
    close: {
      now: () => ['收單時間到了', '三位團主的數量都進來了，結團後就會請大家付款。', '去結團'],
      task: (s) => { const z = { ...s, done: { ...s.done, close: true } }; const no = E.unformed(s); const l = E.orders(z).map((x) => ({ ...x, g: E.lineAll(z, x) })).filter((x) => cnt(x.g)); const p = (w) => l.filter((x) => x.pay === w)
        return page('結團', `${grid((h, k) => { const n = E.atClose(s, h, k); return `<td class="${no.some((x) => x.h === h && x.k === k) ? 'no' : ''}">${n}${no.some((x) => x.h === h && x.k === k) ? '<small>不成團</small>' : ''}</td>` })}${no.map((x) => note(`${HOSTS[x.h]}的${P[x.k].s}只有 ${u(x.k, x.n)}，沒滿 ${E.moq(s, x.k)}，那一樣不成團、不收錢。其他照常。`)).join('')}${rows(row(`要匯款的 ${p('bank').length} 位`, $(sum(p('bank'), (x) => amt(x.g))), '週二晚上 11:59 前要匯'), row(`取貨付現的 ${p('cash').length} 位`, $(sum(p('cash'), (x) => amt(x.g))), '先不用付'))}${note('按下去之後，數量就固定，不能再改。')}`, big('結團，請大家付款', 'do')) },
      res: () => ['結團了', '要匯款的人，打開訂單就看得到金額和期限。'],
    },
    pay: {
      now: (s) => [`請匯款 ${$(amt(E.myLine(s)))}`, '成團了！週二晚上 11:59 前匯就好。', '去付款'],
      task: (s) => s.sub === 0
        ? page('第 1 步：去匯款', `${acct(s, amt(E.myLine(s)))}${note('好日子團購就是總部，幫小慧進貨的公司。平常用提款機或銀行 App 匯好，再回來按。')}`, fakepay + big('我匯好了', 'next') + alt('先不付，看看過期會怎樣', 'nopay'))
        : page('第 2 步：讓總部認得你', `${tail}${note('總部會用這五個數字，找到你匯的那一筆。')}`, big('送出', 'do')),
      res: (s) => s.nopay ? ['好，先不付', '週二晚上 11:59 前都還可以付。過了，系統就會自動取消。'] : ['告訴總部了', '總部查到錢之後，這裡會變成「已付款」。'],
    },
    check: {
      now: (s) => { const n = odd(s).length; return [`${E.banks(s).length} 筆匯款要核對`, n ? `已經跟銀行明細對好了，有 ${n} 位要你看一下。` : '已經跟銀行明細對好了，每一筆都對。', '去核對'] },
      task: (s) => { const mix = s.ev.e_pay === 'mix'; const okL = E.banks(s).filter((x) => !(mix && x.id === 'ml')); const w = odd(s)
        return page('核對匯款', `${w.length ? sec(`這 ${w.length} 位要留意`) + list(w) : ''}${sec(`這 ${okL.length} 筆都對得上<small>一共 ${$(sum(okL, (x) => amt(E.lineAll(s, x))))}</small>`)}${list(HK.map((h) => { const l = okL.filter((x) => x.h === h); return l.length ? tick(`${HOSTS[h]}的團　${$(sum(l, (x) => amt(E.lineAll(s, x))))}`, `${names(l)}`) : '' }))}`, big(`${okL.length} 筆都對，確認收到`, 'do')) },
      res: (s) => { const zm = s.ev.e_pay !== 'ok'; const l = [s.ev.e_pay === 'mix' ? '美玲要補 100 元' : '', zm ? '志明還沒匯' : '', s.nopay ? '小安還沒匯' : ''].filter(Boolean); return ['對好了', !l.length ? '大家都付清了，可以叫貨。' : `${l.join('，')}。過了期限，${zm ? '這裡會請你看結果' : '小安那份會自動取消'}。`] },
    },
    gap: {
      now: (s) => ['志明過了期限還沒匯', `${s.ev.e_pay === 'mix' ? '美玲昨晚補了 100 元，沒問題了。' : ''}志明這份要你決定。`, '看看怎麼做'],
      task: (s) => { const q = zmQ(s); const at = (g) => ({ ...s, gap: g, done: { ...s.done, gap: true } }); const cost = (g) => { const z = at(g); return sum(KS, (k) => E.boxes(z, k) * P[k].box * P[k].cost) }; const c = cost('absorb') - cost('drop'); const z = at('void'); const V = E.orders(s, 'h').map((x) => ({ ...x, v: voidOf(z, x) })).filter((x) => cnt(x.v)); const paid = vpaid(z)
        const O = [['drop', '只取消志明這份', `${qt(q)}不算了，也不會再跟志明收錢`], ['absorb', '你留下來自己賣', c ? `貨款多 ${$(c)}，賣掉再賺回來` : '叫的箱數一樣，貨款不會變多'], ['void', `小慧的${vname(z)}都不出了`, `${V.length} 位拿不到，付過的 ${$(paid)}會退`]]
        return page('志明沒付，怎麼辦？', `${s.ev.e_pay === 'mix' ? list(tick('美玲　補了 100 元', '昨天晚上匯的，已經對好')) : ''}${rows(row('志明訂的', $(amt(q)), qt(q)))}${opts('選一個', 'gap', s.gap, O)}${note('決定之後不能改。另外兩位團主不受影響。')}`, big(`就這樣：${O.find((x) => x[0] === s.gap)[1]}`, 'do')) },
      res: (s) => s.gap === 'drop' ? ['志明這份取消了', '其他人照常，可以叫貨了。'] : s.gap === 'void' ? ['取消了', `小慧這團的${vname(s)}不出貨。付過的錢已經放進大家的退款金，小慧和客人都會看到。`] : ['決定好了', '志明那份照樣叫貨，到了留給你自己賣。'],
    },
    order: {
      now: (s) => ['跟 2 家供應商叫貨', `一共 ${sum(KS, (k) => E.boxes(s, k))} 箱，三位團主的數量已經加好、換成箱了。`, '看叫貨單'],
      task: (s) => page('叫貨單，一家一張', `${SUPS.map(([w, n]) => `${sec(n)}${lns((k) => { const b = E.boxes(s, k) * P[k].box; const x = b - E.need(s, k); return ln(k, `要 ${u(k, E.need(s, k))}，一箱 ${P[k].box} ${P[k].u}${s.gap === 'absorb' && E.need(s, k) > E.demand(s, k) ? `<br>其中 ${u(k, E.need(s, k) - E.demand(s, k))}是你要自己賣的` : ''}${x ? `<br>會多 ${u(k, x)}，留在你這` : ''}`, num(E.boxes(s, k), '箱', u(k, b))) }, KS.filter((k) => P[k].by === w))}${rows(row('貨款', $(sum(KS.filter((k) => P[k].by === w), (k) => E.boxes(s, k) * P[k].box * P[k].cost))))}`).join('')}${note('下個月初結帳時再付。')}`, big('兩張都傳出去', 'do')),
      res: () => ['叫貨單傳出去了', '供應商從 LINE 打開就能回覆，不用登入。'],
    },
    reply: {
      now: (s) => [`${SHOP}要訂 ${E.boxes(s, 'a') + E.boxes(s, 'b')} 箱`, `肋排 ${E.boxes(s, 'a')} 箱、雞腿 ${E.boxes(s, 'b')} 箱，週二下午要到。`, '打開叫貨單'],
      task: (s) => { const ks = ['a', 'b']; const miss = ks.filter((k) => s.sup[k] < E.boxes(s, k)); const cold = ks.filter((k) => E.stk(s, k) < E.boxes(s, k))
        return page('你能給幾箱？', `${cold.length ? `<p class="warn">你的冷凍庫：${ks.map((k) => (cold.includes(k) ? (E.stk(s, k) ? `${P[k].s}只剩 ${E.stk(s, k)} 箱` : `${P[k].s}沒有了`) : `${P[k].s}夠`)).join('，')}。</p>` : ''}${lns((k) => ln(k, `要 ${E.boxes(s, k)} 箱，一箱 ${u(k, P[k].box)}<br>一${P[k].u} ${P[k].cost} 元`, mstep(k, 'sup', s.sup[k], '箱', s.sup[k === 'a' ? 'b' : 'a'] ? 0 : 1, E.canGive(s, k))), ks)}${miss.length ? note(`${miss.map((k) => `${P[k].s}少 ${E.boxes(s, k) - s.sup[k]} 箱`).join('、')}。${SHOP}會照你給的數量安排。`) : ''}${rows(row('貨款', $(sum(ks, (k) => s.sup[k] * P[k].box * P[k].cost)), ks.filter((k) => s.sup[k]).map((k) => `${P[k].s} ${u(k, s.sup[k] * P[k].box)}`).join('＋')))}`, big(miss.length ? '只能給這些，回覆' : '都有，回覆', 'do')) },
      res: (s) => ['回覆好了', ['a', 'b'].some((k) => s.sup[k] < E.boxes(s, k)) ? `${['a', 'b'].map((k) => (s.sup[k] ? `${P[k].s}給 ${s.sup[k]} 箱` : `${P[k].s}這次沒有`)).join('、')}。下週一早上出貨，試玩直接跳過去。` : '數量剛好。下週一早上出貨，試玩直接跳過去。'],
    },
    ship: {
      now: (s) => [`把 ${s.sup.a + s.sup.b} 箱送去${SHOP}`, '週二下午要到。', '準備出貨'],
      task: (s) => page('送出前，看一下這三件', `${todo([['a', 'b'].filter((k) => s.sup[k]).map((k) => `${P[k].s} ${s.sup[k]} 箱`).join('、'), '數一下箱數'], ['保持冷凍', '零下 18 度'], ['有效日期標明年 6 月', `試玩先幫你填好了，${SHOP}也看得到`])}${rows(row('怎麼送', '冷凍貨運', '單號試玩已填好'), row('送到', `${SHOP}倉庫`, '週二 下午要到'))}`, big('貨送出了', 'do')),
      res: () => ['出貨了', `你的部分完成了。${SHOP}點收後，貨款下個月初一起結。`],
    },
    receive: {
      now: (s) => { const l = [...KS.filter((k) => P[k].by === 'sup' && s.sup[k] < E.boxes(s, k)).map((k) => (s.sup[k] ? `${P[k].s}少 ${E.boxes(s, k) - s.sup[k]} 箱` : `${P[k].s}這次沒來`)), s.ev.e_dmg === 'crush' && E.arrive(s, 'c') ? '燒賣有一箱壓到' : '', s.ev.e_dmg === 'melt' && E.arrive(s, 'b') ? '雞腿有一箱退冰' : ''].filter(Boolean); return ['兩家的貨都到了', l.length ? `${l.join('，')}，要看一下。` : '箱數都對，看一下就好。', '開始點收'] },
      task: (s) => s.adjust
        ? page('好的有幾份？', `${lns((k) => ln(k, E.arrive(s, k) ? `送來 ${u(k, E.arrive(s, k))}` : '這次沒來', mstep(k, 'good', s.good[k], P[k].u, Math.ceil(E.arrive(s, k) / 2), E.arrive(s, k))))}${note('壞掉的、少掉的都不要算進來，也不用付錢。')}`, big('數好了，收下', 'do'))
        : page('數一數，看一看', `${lns((k) => { const d = E.boxes(s, k) * P[k].box - E.arrive(s, k), bad = E.arrive(s, k) - s.good[k]; return ln(k, d || bad ? [d ? `<em>${E.arrive(s, k) ? `少送 ${d / P[k].box} 箱` : '這次沒來'}</em>` : '', bad ? `<em>壞了 ${u(k, bad)}</em>，不用付錢` : ''].filter(Boolean).join('<br>') : '跟你叫的一樣', num(s.good[k], P[k].u)) })}${rows(row('有效日期', '都到明年 6 月'), row('溫度', s.ev.e_dmg === 'melt' ? '雞腿 1 箱退冰了' : '零下 18 度，正常', s.ev.e_dmg === 'melt' ? '其他的都是零下 18 度' : ''))}`, big('這些是好的，收下', 'do') + alt('我數到的不一樣', 'adjust')),
      res: (s) => { const l = KS.filter((k) => E.lack(s, k)); return ['收下了', l.length ? `${l.map((k) => `${P[k].s}少 ${u(k, E.lack(s, k))}`).join('、')}，不夠分，接著看誰拿不到。` : '夠分給大家。'] },
    },
    short: {
      now: (s) => [`${KS.filter((k) => E.lack(s, k)).map((k) => `${P[k].s}少 ${u(k, E.lack(s, k))}`).join('、')}`, '誰拿得到、誰拿不到，已經照規則排好。', '看誰拿不到'],
      task: (s) => { const l = E.losses(s); return page('這樣分', `${note('先照三位團主訂的多少來分，同一團裡，先跟團的先拿。')}${HK.map((h) => { const x = l.filter((y) => y.h === h); return x.length ? `${sec(`${HOSTS[h]}的團`)}${list(x.map((y) => warn(`${y.n}　少${qt(y.less)}`, y.pay === 'bank' ? `已經匯過款，要退 ${$(amt(y.less))}` : '取貨付現，沒拿到的不用付')))}` : '' }).join('')}${note(`其他人、其他菜都照常。${s.gap === 'absorb' && KS.some((k) => E.lack(s, k) && E.need(s, k) > E.demand(s, k)) ? '你要自己賣的那份，也先讓給大家。' : ''}`)}${s.ask === 'no' ? note('問過供應商了，這幾天補不到。') : ''}`, big('照這樣分', 'do') + (s.ask ? '' : alt('先問供應商，今天補不補得到', 'ask'))) },
      res: () => ['分好了', '團主和拿不到的人，打開畫面就會看到。'],
    },
    refund: {
      now: (s) => ['退款給顧客', `${names(E.refunds(s))}匯過款但貨不夠，要退 ${$(sum(E.refunds(s), (x) => x.back))}。`, '看看退給誰'],
      task: (s) => page('要退的錢', `${rows(...E.refunds(s).map((x) => row(x.n, $(x.back), `少${qt(x.less)}<br>${accOf(x)}`)))}${note('平常先用你的網路銀行退回去，再回來按。')}`, fakepay + big('都退好了', 'do')),
      res: () => ['都退好了', '他們的訂單上會看到「已退款」。'],
    },
    hand: {
      now: () => ['把貨分成三份', '三位團主今天會來領，每份裝多少都算好了。', '看每份裝多少'],
      task: (s) => { const g = E.plus(HK.map((h) => E.hostGoods(s, h))); const more = E.each((k) => E.good(s, k) - g[k]); return page('每份裝多少', `${grid((h, k) => { const n = E.hostGoods(s, h)[k]; return `<td class="${n ? '' : 'no'}">${n || '不用'}</td>` }, (k) => `<td>${g[k]}</td>`)}${cnt(more) ? note(`多的${qt(more)}，放回你的冷凍庫。`) : ''}${note('三份都放冷凍箱、貼上團主名字。他們來了會自己點收，你不用代按。')}`, big('三份都裝好了', 'do')) },
      res: () => ['可以領了', '三位團主打開首頁，就會看到「去總部領貨」。'],
    },
    fetch: {
      now: (s) => ['去總部領貨', lostNames(s).length ? `一共 ${cnt(E.hostGoods(s, 'h'))} 份。這次貨不夠，${lostNames(s).map((x) => x.n).join('、')}會少拿。` : `你的那份裝好了，一共 ${cnt(E.hostGoods(s, 'h'))} 份。`, '我到總部了'],
      task: (s) => { const g = E.hostGoods(s, 'h'); const l = lostNames(s); if (s.sub === 1) return page('少了哪一樣？', `${opts('少 1 份的是', 'mk', missK(s), has(g).map((k) => [k, P[k].n, `應該有 ${u(k, g[k])}`]))}${note('試玩先幫你選好了，也可以換。這裡固定少 1 份。')}`, big('送出，請總部補', 'do')); return page('數一數再帶走', `${lns((k) => ln(k, '', num(g[k], P[k].u)), has(g))}${l.length ? note(`這次貨不夠，上面的數量已經扣掉了，數到一樣就是對的。${l.map((x) => `${x.n}少${qt(x.less)}，${x.pay === 'cash' ? `取貨時少收 ${$(amt(x.less))}` : '總部會退錢'}`).join('；')}。`) : ''}`, big('數量對，我領走了', 'do') + alt('少了，跟總部說', 'miss')) },
      res: (s) => s.miss ? ['跟總部說了', `少了${P[missK(s)].s} 1 ${P[missK(s)].u}。先在總部等一下。`] : ['領好了', '帶回取貨點，放進冷凍櫃。'],
    },
    fixmiss: {
      now: (s) => [`小慧說少了${P[missK(s)].s} 1 ${P[missK(s)].u}`, '小慧還在這裡等。', '去看看'],
      task: (s) => { const k = missK(s); const n = E.hostGoods(s, 'h')[k]; return page('找找看', `${rows(row('應該給小慧', u(k, n)), row('小慧數到', u(k, n - 1)))}${note(`看一下另外兩份，${P[k].s}有沒有多裝。`)}`, big(`找到了，補 1 ${P[k].u}給小慧`, 'do')) },
      res: () => ['補好了', '三份都對了，沒有人多、沒有人少。'],
    },
    ready: {
      now: () => ['放好了，就通知大家來拿', '你按了之後，鄰居才看得到取貨碼。', '通知大家'],
      task: (s) => page('傳到群組的話', `<div class="chat"><div class="msg text">貨到囉！${pl(s)[0]}，今天和明天 14:00～20:00。<br>來之前先打開「我的訂單」，給我看取貨碼就好。選付現的，記得帶錢。${lostNames(s).length ? '<br>這次有的貨不夠，請先看一下訂單有沒有分到。' : ''}</div></div>${note('不寫誰買了什麼，保護鄰居的隱私。')}`, big('放好了，傳到群組', 'do')),
      res: () => ['大家可以來拿了', '有分到貨的人，訂單裡都看得到取貨碼。'],
    },
    show: {
      now: (s) => ['可以去拿了', `${pl(s)[0]}，週二、週三 14:00～20:00。<br>${s.pay === 'cash' ? `帶現金 ${$(amt(E.mine(s)))}。` : '你已經付過錢了。'}${lessText(s)}`, '拿出取貨碼'],
      task: (s) => page('給團主小慧看', `<div class="code"><svg viewBox="0 0 21 21" aria-hidden="true">${qr()}</svg><b>482 913</b></div>${rows(row('拿什麼', qt(E.mine(s)).replace(/、/g, '<br>')), row('現場付', s.pay === 'cash' ? $(amt(E.mine(s))) : '不用，已付款'))}`, '<p class="fakepay">假裝小慧已經看過，東西也拿到了。</p>' + big('小慧看過了，拿到了', 'do')),
      res: (s) => ['已取貨', `${qt(E.mine(s))}，${s.pay === 'cash' ? '付了' : '已付'} ${$(amt(E.mine(s)))}。`],
    },
    redeem: {
      now: (s) => { const q = E.queue(s); return [`${q[s.k].n}來拿了`, s.k ? `前面 ${s.k} 位拿好了，現在是第 ${s.k + 1} 位。` : q.length > 1 ? `後面還有 ${q.length - 1} 位在等。` : '先核對取貨碼，再把東西給對方。', '開始發貨'] },
      task: (s) => { const q = E.queue(s), c = q[s.k], g = E.given(s, c.id), cash = c.pay === 'cash'; const line = q.length > 1 ? `<ol class="q" aria-label="排隊">${q.map((x, i) => `<li class="${i < s.k ? 'on' : i === s.k ? 'now' : ''}">${i < s.k ? I.ok : ''}${x.n}</li>`).join('')}</ol>` : ''
        if (s.sub === 0) return c.id === 'lz'
          ? page('老張沒帶手機', `${line}${note('沒有取貨碼也沒關係，用姓名找得到。')}${oops(q[s.k - 1])}`, big('用姓名找', 'find', 'name'))
          : page(`${c.n}來了`, `${line}<div class="scan"><i></i><span>對準${c.n}手機上的方塊圖</span></div>${oops(q[s.k - 1])}`, big('掃取貨碼', 'find', 'qr') + alt('掃不到，用姓名找', 'find', 'name'))
        if (s.sub === 1) return page('用姓名找', `${line}<div class="tail">鄰居的名字<div class="fill">${c.n}</div><small>試玩已幫你填好，不用打字</small></div>${rows(row('電話末三碼', TEL[c.id], '請對方說一次，一樣再按'))}`, big(`對，是${c.n}`, 'next'))
        return page(`交給${c.n}`, `${line}${lns((k) => ln(k, '', num(g[k], P[k].u)), has(g))}${hero(cash ? m(amt(g)) : '已付款', cash ? '元，現在要收' : '不用收錢')}${lostNames(s).filter((x) => x.id === c.id).map((x) => note(`${qt(x.less)}這次沒分到，${cash ? '不用收錢' : '總部已經退錢'}。`)).join('')}`, big(cash ? '錢收到、東西也給了' : '東西給了', 'served')) },
      res: (s) => ['今天先到這裡', `${names(E.queue(s))}都拿好了。還有 ${E.rest(s).length} 位沒來拿。${oops(E.queue(s).slice(-1)[0])}`],
    },
    remind: {
      now: (s) => [`還有 ${E.rest(s).length} 位沒來拿`, '今天晚上 8:00 收攤，提醒一聲。', '看看有誰'],
      task: (s) => page(`還有 ${E.rest(s).length} 位沒來拿`, `<div class="chat"><div class="msg text">還沒來拿的鄰居，今天晚上 8:00 前都在${pl(s)[3]}，記得來喔！</div></div>${note('群組裡不會寫名字，下面的名單只有你看得到。')}<ul class="ppl">${E.rest(s).map((x) => `<li><b>${x.n}</b><span>${qt(E.given(s, x.id))}</span><em class="${x.pay === 'cash' ? '' : 'ok'}">${x.pay === 'cash' ? `收 ${$(amt(E.given(s, x.id)))}` : '已付款'}</em></li>`).join('')}</ul>`, big('傳到群組提醒', 'do')),
      res: () => ['提醒了', '鄰居下午陸續來拿，跟昨天一樣一位一位發。到晚上 8:00 收攤。'],
    },
    last: {
      now: () => ['收攤了，雅婷沒來', '其他人都拿走了，剩雅婷這一份。', '看看怎麼辦'],
      task: (s) => page('雅婷沒來拿', `${note('收攤了，其他人都拿走了，只剩雅婷這一份。打電話也沒接。')}${lns((k) => ln(k, '', num(back2(s)[k], P[k].u)), has(back2(s)))}${rows(row('雅婷選的', '取貨付現', '錢還沒收'), row('這份貨', '不用你賠', '準時帶回總部就好'))}${note('先不要賣給別人。帶回總部，接下來由總部處理。')}`, big('帶回總部', 'do')),
      res: () => ['記下來了', '雅婷這一份不算進你收的現金。'],
    },
    claim: {
      now: (s) => { const a = E.yaGoods(s), c = E.claimQ(s); return [a && c ? '兩件事要處理' : a ? '小慧帶回一份貨' : '有一位要退款', [a ? '雅婷沒來拿。' : '', c ? '小魚媽的雞腿袋子破了。' : ''].join(''), '去處理'] },
      task: (s) => { const a = E.yaGoods(s), c = E.claimQ(s); return page('處理這些', `${a ? `${sec('雅婷沒來拿')}${rows(row('小慧帶回來的', qt(back2(s)), '數一數，看有沒有退冰，再收進冷凍庫。小慧不用賠'), row('雅婷', '第 1 次沒來拿', '再一次，之後就只能先匯款'))}` : ''}${c ? `${sec('小魚媽要退款')}${rows(row('雞腿 1 包', $(P.b.price), `袋子破了，小慧看過，還沒附照片<br>${accOf(id('xy'))}<br>小魚媽申請退款時填的帳戶`))}${opts('要退嗎？', 'rf', s.rf, [['yes', `退 ${P.b.price} 元`, '平常先用你的網路銀行退回去，再回來按'], ['no', '先不退，請小魚媽補照片', '補好可以再申請一次']])}` : ''}`, (c && s.rf === 'yes' ? fakepay : '') + big(`${a ? '貨收好' : ''}${a && c ? '，' : a ? '了' : ''}${c ? (s.rf === 'yes' ? `${a ? '錢也' : '錢'}退了` : '退款先不同意') : ''}`, 'do')) },
      res: (s) => ['都處理好了', E.claimQ(s) && s.rf === 'no' ? '小魚媽會看到「請補一張袋子的照片」。補好再申請，會放到你的首頁。' : '貨和錢的紀錄也一起改好了。'],
    },
    remit: {
      now: (s) => [`把 ${$(E.cashOf(s, 'h'))}匯回總部`, `你跟 ${E.cashers(s, 'h').length} 位付現的鄰居收的，今天晚上 6:00 前匯。`, '去匯款'],
      task: (s) => s.sub === 0
        ? page('第 1 步：去匯款', `${acct(s, E.cashOf(s, 'h'))}${note(`${names(E.cashers(s, 'h'))}付的現金，要全部匯回去。你賺的 ${$(E.hostPay(s, 'h'))}，總部另外給你。${E.claimed(s) ? '小魚媽退的 320 元是總部出的，你不用先扣。' : ''}`)}`, fakepay + big('我匯好了', 'next'))
        : page('第 2 步：讓總部認得你', `${tail}${note('總部會用這五個數字，找到你匯的那一筆。')}`, big('送出', 'do')),
      res: () => ['告訴總部了', '總部查到錢之後，會顯示「已確認」。'],
    },
    remitok: {
      now: (s) => ['團主把現金匯回來了', late(s) ? '有一位還沒匯，已經超過時間。' : '大家都匯了。', '去核對'],
      task: (s) => { const l = HK.filter((h) => E.cashOf(s, h) && !(h === 'd' && late(s))); return page('核對現金', `${late(s) ? `${sec('這 1 位還沒匯')}${list(warn(`阿德　${$(late(s))}`, '今天晚上 6:00 前要匯，已經過了'))}${note('在匯回來之前，阿德不能開新的團。')}` : ''}${sec(`這 ${l.length} 筆對得上<small>一共 ${$(sum(l, (h) => E.cashOf(s, h)))}</small>`)}${list(l.map((h) => tick(`${HOSTS[h]}　${$(E.cashOf(s, h))}`, `${E.cashers(s, h).length} 位付現的，跟銀行明細一樣`)))}`, big(`${l.length} 筆都對，確認收到`, 'do')) },
      res: (s) => ['對好了', late(s) ? '阿德還沒匯，請先打個電話問問。' : '現金都回來了。'],
    },
    late: {
      now: (s) => [`阿德匯了 ${$(late(s))}`, '晚了一天，金額對得上。', '去核對'],
      task: (s) => page('阿德這一筆', `${list(tick(`阿德　${$(late(s))}`, `${E.cashers(s, 'd').length} 位付現的，跟銀行明細一樣`))}${note('確認之後，阿德就能再開新的團。')}`, big('收到了，確認', 'do')),
      res: () => ['現金都回來了', '下個月初把該付的付掉，這檔就結清。'],
    },
    payout: {
      now: () => ['月初了，把錢付出去', '付給 2 家供應商和 3 位團主，付完就結清。', '看看付多少'],
      task: (s) => page('要匯出去的 5 筆', `${sec('供應商<small>只算點收時好的</small>')}${rows(...SUPS.map(([w, n]) => row(n, $(E.supPay(s, w)), KS.filter((k) => P[k].by === w && E.good(s, k)).map((k) => `${P[k].s} ${E.good(s, k)}×${P[k].cost}`).join('，'))))}${sec('團主<small>只算顧客拿到的</small>')}${rows(...HK.map((h) => row(HOSTS[h], $(E.hostPay(s, h)), KS.filter((k) => E.paidQ(s, h)[k]).map((k) => `${P[k].s} ${E.paidQ(s, h)[k]}×${P[k].share}`).join('，'))))}${rows(row('5 筆一共', $(E.ledger(s).sup + E.ledger(s).chun + E.ledger(s).hosts)))}${note('平常先用你的網路銀行匯出去，再回來按。')}`, fakepay + big('5 筆都匯好了', 'do')),
      res: () => ['結清了', '貨和錢都對得起來。'],
    },
  }
  function qr() { let o = ''; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const z = (a, b) => { const i = x - a, j = y - b; return i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5) }; const f = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7; const on = f(0, 0) ? z(0, 0) : f(14, 0) ? z(14, 0) : f(0, 14) ? z(0, 14) : (x * 7 + y * 13 + x * y) % 5 < 2; if (on) o += `<path d="M${x} ${y}h1v1h-1z"/>` } return o }

  /* ---------- 等待：總部和團主看得到在等誰；顧客、供應商只看跟自己有關的 ---------- */
  const WAIT = {
    open: '總部開新的團', hostopen: '小慧選取貨地點', share: '小慧分享到群組', join: '鄰居跟團', cancelreq: '小慧回覆佳佳', close: '總部結團', pay: '顧客匯款', check: '總部核對匯款', gap: '總部決定沒付款的怎麼辦', order: '總部叫貨', reply: '供應商回覆數量', ship: '供應商出貨', receive: '總部點收', short: '總部分配不夠的貨', refund: '總部退款', hand: '總部把貨裝好', fetch: '小慧來領貨', fixmiss: '總部補貨給小慧', ready: '小慧把貨放好', show: '小安來拿', redeem: '小慧發貨', remind: '小慧提醒大家', last: '小慧收攤', claim: '總部收退貨', remit: '小慧匯回現金', remitok: '總部確認現金', late: '總部確認阿德的錢', payout: '總部下個月初付款',
    e_me: '收單', e_cx: '收單時間到', e_pay: '大家匯款', e_stock: '供應商回覆數量', e_dmg: '貨送到', e_more: '供應商回電話', e_fetch: '小慧來領貨', e_ya: '收攤', e_claim: '大家回家打開', e_late: '團主匯回現金',
  }
  /* 快轉過去發生了什麼：每種身份只聽得到跟自己有關的 */
  const NEWS = {
    hq: { share: () => '三位團主都分享了', join: () => '鄰居陸續跟團', cancelreq: (s) => (s.cx === 'yes' ? '佳佳取消了一份' : ''), e_cx: (s) => (s.ev.e_cx === 'no' ? '沒有人取消' : ''), pay: (s) => (s.nopay ? '' : '小安說匯好了'), e_pay: (s) => (s.ev.e_pay === 'ok' ? '大家都匯了' : ''), e_dmg: (s) => (s.ev.e_dmg === 'ok' ? '貨都好好的' : ''), e_more: (s) => (s.ask === 'yes' ? '補的貨送到了，夠分給大家' : '供應商說補不到'), e_ya: (s) => (s.ev.e_ya === 'yes' ? '雅婷來拿了' : ''), e_claim: (s) => (s.ev.e_claim === 'no' ? '沒有人說東西有問題' : ''), e_late: (s) => (s.ev.e_late === 'no' ? '三位團主都匯了' : ''), reply: (s) => (s.sup.a < E.boxes(s, 'a') || s.sup.b < E.boxes(s, 'b') ? '山頂牧場的貨不夠' : '兩家都說有貨'), ship: () => '貨送出了', fetch: (s) => (s.miss ? '' : '三位團主都領走了'), redeem: () => '鄰居開始來拿貨', last: () => '雅婷沒來拿', remit: () => '小慧匯回現金' },
    host: { open: () => '總部開了新團', join: () => '小安也跟了', close: (s) => { const x = KS.filter((k) => !E.formed(s, 'h', k)); return x.length ? `${x.map((k) => P[k].s).join('、')}沒成團，其他成團了` : '你的三樣都成團了' }, e_cx: (s) => (s.ev.e_cx === 'no' ? '沒有人取消' : ''), e_pay: (s) => (s.ev.e_pay === 'ok' ? '你的客人都匯款了' : ''), e_ya: (s) => (s.ev.e_ya === 'yes' ? '雅婷來拿了，錢也收了' : ''), e_claim: (s) => (s.ev.e_claim === 'no' ? '大家都說好吃' : ''), gap: (s) => (s.gap === 'void' ? `志明沒付款，總部取消了你這團的${vname(s)}` : '志明沒付款，那份取消了'), short: (s) => (lostNames(s).length ? `貨不夠，${lostLine(lostNames(s))}沒有` : ''), hand: (s) => (s.done.short ? '' : '總部把貨裝好了'), fixmiss: () => '總部把少的補給你了', claim: (s) => (E.claimed(s) ? '小魚媽的雞腿破了 1 包，總部退了 320 元' : E.claimQ(s) ? '小魚媽要退雞腿，總部請小魚媽補照片' : ''), remitok: () => '總部確認收到現金', payout: () => '總部匯了你賺的錢' },
    cust: { share: () => '小慧分享了新團', close: () => '成團了', e_me: (s) => (s.ev.e_me === 'less' ? '你改成少一份' : ''), gap: (s) => (cnt(voidOf(s, myOrder(s))) ? `總部取消了${qt(voidOf(s, myOrder(s)))}` : ''), check: (s) => (s.pay === 'bank' && !s.nopay ? '總部收到你的匯款' : ''), short: (s) => (cnt(less(s)) ? '這次貨不夠' : ''), refund: (s) => (s.pay === 'bank' && cnt(less(s)) ? '總部退款了' : ''), ready: (s) => (cnt(E.mine(s)) ? '貨到了，小慧說可以來拿' : ''), payout: () => '到下個月初了，這檔團全部結束' },
    sup: { order: () => `${SHOP}傳來叫貨單`, receive: () => `${SHOP}點收好了`, payout: () => '貨款匯給你了' },
  }
  const news = (s, ids) => { const l = ids.map((x) => NEWS[s.role][x] && NEWS[s.role][x](s)).filter(Boolean).slice(-3); return l.length ? `最近：${l.join('，')}。` : '' }
  const INTRO = { hq: `你是${SHOP}的老闆：找貨、開團、收錢。`, host: '你是團主小慧。總部負責進貨，你負責揪鄰居、發貨。', cust: '你是鄰居小安，剛在 LINE 群組看到這則訊息。', sup: `你是山頂牧場。${SHOP}（就是總部）跟你叫貨。` }

  /* 進度：每種身份看自己的那幾段 */
  const PH = (s) => s.role === 'cust' ? [['跟團', 'join'], ['成團', 'close'], s.pay === 'bank' && ['付款', 'check'], ['備貨', 'ready'], ['取貨', 'redeem']].filter(Boolean)
    : s.role === 'sup' ? [['叫貨單', 'order'], ['回覆', 'reply'], ['出貨', 'ship'], ['點收', 'receive'], ['貨款', 'payout']]
      : [['跟團', 'join'], ['成團', 'close'], ['進貨', 'hand'], ['取貨', 'remind'], ['結清', 'payout']]
  const track = (s) => { if (s.role === 'cust' && (E.gone(s) || (s.done.close && !cnt(E.myLine(s))))) return ''; const l = PH(s); const now = l.findIndex(([, x]) => !s.done[x]); return `<ol class="ph" aria-label="進度">${l.map(([n], i) => `<li class="${now < 0 || i < now ? 'on' : i === now ? 'now' : ''}">${n}</li>`).join('')}</ol>` }

  const MORE = {
    hq: [['who', '誰跟團、誰付錢了'], ['stock', '貨進來多少、發出多少'], ['earn', '這檔賺多少'], ['where', '現在到哪一步']],
    host: [['who', '誰跟團、誰付錢了'], ['earn', '我賺多少'], ['where', '現在到哪一步']],
    cust: [['cancel', '想取消怎麼辦']],
    sup: [['earn', '什麼時候拿到貨款']],
  }
  const more = (s) => `<div class="more"><h3>想看別的？</h3>${MORE[s.role].map(([k, t]) => `<button data-act="sheet" data-v="${k}">${k === 'cancel' && s.done.redeem && cnt(E.mine(s)) ? '東西有問題怎麼辦' : t}${I.go}</button>`).join('')}</div>`

  function home(s) {
    const b = E.cur(s); const r = s.role
    const top = r === 'cust' && !s.done.join ? '<header class="top chatbar"><h1 tabindex="-1">向陽街鄰居團（38）</h1></header>' : `<header class="top"><h1 tabindex="-1">${{ hq: SHOP, host: '小慧的團', cust: '我的訂單', sup: '山頂牧場的叫貨單' }[r]}</h1></header>`
    const recap = s.recap ? `<p class="recap">${s.recap}</p>` : ''
    if (r === 'cust' && !s.done.join) return top + recap + chat(s)
    if (b && b.role === r) {
      const [t, d, btn] = B[b.id].now(s)
      return `${top}${recap}<section class="now"><p class="eye">現在先做這件</p><h2>${t}</h2><p>${d}</p>${big(btn, 'go')}</section>${thing(s)}${more(s)}`
    }
    if (!b) return top + recap + end(s) + more(s)
    if (r === 'cust' && s.done.redeem && cnt(E.mine(s))) return top + recap + got(s) + more(s)
    const fin = E.finished(s, r)
    const [wt, wd] = waiting(s, b, fin); const fk = b.role === 'fate'
    return `${top}${recap}<section class="wait"><p class="eye">${r === 'cust' && nomore(s) ? '這檔團你的部分結束了' : fk ? '接下來會怎樣，下面選一個' : fin && r !== 'cust' && s.done.order ? '你的部分完成了' : '現在沒有要你做的事'}</p><h2>${wt}</h2><p>${wd}</p></section>${thing(s)}${more(s)}`
  }
  const nomore = (s) => !!E.gone(s) || (s.done.close && !cnt(E.myLine(s)))
  const nomoreText = (s) => { const g = E.gone(s); const v = cnt(voidOf(s, myOrder(s))) ? qt(voidOf(s, myOrder(s))) : ''
    return g === 'cx' ? ['你取消了', '還沒付錢，不用退款，也不會有人再跟你收錢。'] : g === 'late' ? ['沒付款，訂單自動取消了', '過了週二晚上 11:59，系統就會取消，不用再付。'] : v ? ['總部取消了你訂的', `人數變少，${v}這次不出了。${s.pay === 'bank' ? '你付的錢在「我的退款金」，填好帳號就能領。' : '不用付錢。'}`] : ['這次沒成團', '人數不夠，不收你的錢。'] }
  function waiting(s, b, fin) {
    const r = s.role
    if (r === 'cust' && nomore(s)) return nomoreText(s)
    if (r === 'sup' && b.id === 'e_stock') return [`${SHOP}傳來叫貨單`, `要肋排 ${E.boxes(s, 'a')} 箱、雞腿 ${E.boxes(s, 'b')} 箱。先看看你的冷凍庫夠不夠。`]
    if (r === 'cust') {
      if (s.done.short && !cnt(E.mine(s))) return ['很抱歉，這次沒分到', s.pay === 'bank' ? `貨不夠分。你匯的 ${$(amt(E.myLine(s)))}${s.done.refund ? '已經退回' : '會退給你，等總部匯出'}。` : '貨不夠分，你不用付錢。']
      if (s.done.close) return [s.pay === 'bank' ? (s.done.check ? '已付款，等貨到' : '等總部確認你的匯款') : '成團了，等貨到', `${s.pay === 'cash' ? '現在不用付錢。' : ''}${s.pay === 'bank' && !s.done.check ? '總部查到錢，就會開始準備。' : '總部正在準備，'}可以拿的時候，小慧會在群組說。${lessText(s)}`]
      return ['跟好了，等成團', `${b.id === 'close' ? '週日晚上 8:00 已經截止，' : '週日晚上 8:00 截止，'}總部確認後就知道。現在不用付錢。`]
    }
    if (r === 'sup') {
      if (!s.done.order) return ['還沒有新的叫貨單', `${SHOP}傳來的時候，打開就能回覆。`]
      const bad = s.done.receive ? E.each((k) => (P[k].by === 'sup' ? E.arrive(s, k) - E.good(s, k) : 0)) : null
      return [s.done.receive ? '等下個月初結帳' : `等${SHOP}點收`, `${bad && cnt(bad) ? `你送的貨裡，${qt(bad)}壞了或少了，沒有算進來。有問題可以直接問${SHOP}。` : ''}貨款 ${$(E.supPay(s, 'sup'))}，預計下個月初匯給你。`]
    }
    const w = `在等${WAIT[b.id]}`
    if (r === 'host' && b.id === 'fixmiss') return ['先在總部等一下', `總部正在找少的那份${P[missK(s)].s}，補好會出現在這裡。`]
    if (r === 'host' && !s.done.open) return ['還沒有新的團', '總部開新團的時候，會出現在這裡。']
    if (fin) return [w, `${s.done.remitok ? `你匯回的 ${$(E.cashOf(s, 'h'))}，總部已確認。` : ''}你賺的 ${$(E.hostPay(s, 'h'))}，預計下個月初匯給你。`]
    if (r === 'hq' && s.done.reply && !s.done.receive && b.id !== 'e_dmg' && (s.sup.a < E.boxes(s, 'a') || s.sup.b < E.boxes(s, 'b'))) return ['山頂牧場的貨不夠', `${['a', 'b'].filter((k) => s.sup[k] < E.boxes(s, k)).map((k) => `${P[k].s}少 ${E.boxes(s, k) - s.sup[k]} 箱`).join('、')}。貨到點收後，再一起決定怎麼分。${w}。`]
    return [w, b.role === 'fate' ? '結果不一樣，後面的路就不一樣。' : '你可以先去忙，輪到你的時候會放在這裡。']
  }
  /* 首頁下半：這檔團現在的樣子 */
  const mineState = (s, k) => {
    if (E.gone(s)) return '已取消'
    if (E.voided(s, 'h', k)) return `總部取消了，${s.pay === 'bank' ? '錢在你的退款金' : '不收錢'}`
    if (s.done.close && !E.formed(s, 'h', k)) return '沒成團，不收錢'
    const a = E.myLine(s)[k], g = E.mine(s)[k]
    if (s.done.short && g < a) return `<em>${g ? `拿到 ${u(k, g)}` : '沒分到'}</em>，${g ? '少的' : ''}${s.pay === 'cash' ? '不用付' : s.done.refund ? '已退款' : '會退款'}`
    return s.done.redeem ? '已取貨' : s.done.ready ? '可以拿了' : s.done.close ? (s.pay === 'bank' && s.done.check ? '已付款' : '成團了') : '等成團'
  }
  const thing = (s) => {
    const r = s.role
    if (!s.done.open || (r === 'sup' && !s.done.order) || (r === 'host' && !s.done.hostopen)) return ''
    const h = (t) => `<section class="thing"><h3 class="tt">${t}</h3>`
    if (r === 'cust') return `${h(TITLE)}${lns((k) => ln(k, mineState(s, k), num(s.done.short || nomore(s) || E.voided(s, 'h', k) ? E.mine(s)[k] : s.q[k], P[k].u)), has(s.q))}${cnt(E.mine(s)) ? rows(row('一共', $(amt(E.mine(s))), s.pay === 'cash' ? '取貨時付現金' : '')) : ''}${s.done.short && !cnt(E.mine(s)) ? '' : track(s)}</section>`
    if (r === 'sup') return `${h('這張叫貨單')}${lns((k) => ln(k, s.done.reply ? `訂 ${E.boxes(s, k)} 箱，${s.sup[k] ? `你給 ${s.sup[k]} 箱${s.more && s.more[k] ? `，又補了 ${u(k, s.more[k])}` : ''}` : s.more && s.more[k] ? `後來補了 ${u(k, s.more[k])}` : '這次沒有'}` : '', num(s.done.reply ? s.sup[k] : E.boxes(s, k), '箱')), ['a', 'b'])}${track(s)}</section>`
    if (!s.done.share) return `${h(TITLE)}${trio}${track(s)}</section>`
    if (r === 'host') return `${h(TITLE)}${lns((k) => { const n = s.done.short ? E.hostGoods(s, 'h')[k] : s.done.close ? E.demand(s, k, 'h') : E.joined(s, k); return ln(k, s.done.short && E.demand(s, k, 'h') > n ? `<em>貨不夠，少 ${u(k, E.demand(s, k, 'h') - n)}</em>` : s.done.close ? (E.voided(s, 'h', k) ? '<em>總部取消了</em>，付過的會退' : !E.formed(s, 'h', k) ? '<em>沒成團</em>，不出貨也不收錢' : n < E.moq(s, k) ? '結團時滿了，照常出貨' : '成團了') : n >= E.moq(s, k) ? '夠成團了' : `<em>再 ${u(k, E.moq(s, k) - n)}就成團</em>`, num(n, P[k].u)) })}${track(s)}</section>`
    return `${h(`${TITLE}<small>三位團主一起賣</small>`)}${lns((k) => { const d = E.demand(s, k), g = Math.min(d, E.good(s, k)); return s.done.receive ? ln(k, g < d ? `大家訂 ${u(k, d)}，<em>${g ? `少 ${u(k, d - g)}` : '都沒到貨'}</em>` : '夠分給大家', num(g, P[k].u)) : ln(k, s.done.order ? `大家訂的，叫了 ${E.boxes(s, k)} 箱` : '大家訂的', num(d, P[k].u)) })}${track(s)}</section>`
  }
  const chat = (s) => `<div class="chat full"><p class="msg text l"><small>阿芬</small>上次那個肋排好好吃，還會開嗎？</p>${s.done.share ? `<div class="msg l card"><small>小慧（團主）</small>${trio}<h3>${TITLE}</h3><p>${KS.map((k) => `${P[k].n}（${P[k].spec}）${P[k].price} 元`).join('<br>')}<br>都是冷凍的，週日晚上 8:00 截止</p>${big('我要 +1', 'go')}</div>` : '<p class="msg text l"><small>小慧</small>總部說快了，我再跟大家說</p><section class="wait"><p class="eye">現在沒有要你做的事</p><h2>還沒有新的團</h2><p>小慧分享之後，卡片會出現在這裡。</p></section>'}</div>`

  const stars = (s) => `<p class="ask">好吃嗎？</p><div class="stars" role="group" aria-label="給幾顆星">${[1, 2, 3, 4, 5].map((i) => `<button data-act="star" data-v="${i}" aria-label="${i} 顆星" class="${i <= s.stars ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/></svg></button>`).join('')}</div>${s.stars ? '<p class="note mid">謝謝你！小慧會看到。</p>' : ''}`
  const got = (s) => `<section class="fin"><p class="eye">已取貨</p><h2>好好享用</h2><p class="sub">${qt(E.mine(s))}，${$(amt(E.mine(s)))}。${lessText(s)}</p>${photo(P[has(E.mine(s))[0]].pic, '', '你買的菜')}${stars(s)}</section>`
  function end(s) {
    const l = E.ledger(s); const r = s.role
    if (r === 'cust' && nomore(s)) { const [a, b] = nomoreText(s); return `<section class="fin"><p class="eye">這檔團結束了</p><h2>${a}</h2>${note(b)}</section>` }
    if (r === 'cust') return cnt(E.mine(s)) ? got(s) : `<section class="fin"><p class="eye">這檔團結束了</p><h2>這次沒分到</h2>${note(s.pay === 'bank' ? `貨不夠分，你匯的 ${$(amt(E.myLine(s)))}已經退回。` : '貨不夠分，你不用付錢。')}</section>`
    const sup = l.sup + l.chun
    const vb = vpaid(s)
    const body = r === 'hq' ? `<div class="split fin"><p>大家一共付了 ${$(l.paid)}</p><div class="bars"><i style="flex:${sup}">供應商<br>${m(sup)}</i><i style="flex:${Math.max(l.hosts, l.paid * 0.17)}">團主<br>${m(l.hosts)}</i><i style="flex:${Math.max(l.hq, l.paid * 0.18)}">${l.hq < 0 ? '你賠了' : '你留下'}<br>${m(Math.abs(l.hq))}</i></div></div>${stock(s)}${l.back + l.claim + vb ? note(`上面的 ${$(l.paid)}，已經扣掉退給顧客的 ${$(l.back + l.claim + vb)}。`) : ''}${cnt(l.keep) ? note(`留在你這的${qt(l.keep)}，貨款 ${$(sum(KS, (k) => l.keep[k] * P[k].cost))}已經扣掉，之後賣掉就是多賺的。`) : ''}`
      : r === 'host' ? `${hero(m(E.hostPay(s, 'h')), '元，這檔你賺的')}${rows(row('你賺的', '已匯給你', earnLine(s)), row('你匯回的現金', '總部已確認', $(E.cashOf(s, 'h'))))}`
        : `${hero(m(l.sup), '元，已經匯給你')}${rows(...['a', 'b'].map((k) => !l.inQ[k] ? row(P[k].s, '這次沒有出貨') : row(P[k].s, `點收 ${u(k, l.inQ[k])}`, `每${P[k].u} ${P[k].cost} 元${E.arrive(s, k) > l.inQ[k] ? `，${u(k, E.arrive(s, k) - l.inQ[k])}不能用` : ''}`)))}`
    return `<section class="fin"><p class="eye">全部完成</p><h2>${{ hq: '這檔團圓滿結清了', host: '這檔團完成了', sup: '貨款收到了' }[r]}</h2>${body}</section>`
  }
  const earnLine = (s) => KS.filter((k) => E.paidQ(s, 'h')[k]).map((k) => `${P[k].s} ${E.paidQ(s, 'h')[k]}×${P[k].share}`).join('，')
  const stock = (s) => { const l = E.ledger(s); return `<table class="grid"><thead><tr><th></th>${KS.map((k) => `<th scope="col">${P[k].s}</th>`).join('')}</tr></thead><tbody>${[['進來好的', 'inQ'], ['發出去', 'outQ'], ['留在你這', 'keep']].map(([t, k]) => `<tr><th scope="row">${t}</th>${KS.map((x) => `<td>${l[k][x]}</td>`).join('')}</tr>`).join('')}</tbody></table>` }

  const jump = (a, b) => { const d = b.at[0] - E.BEATS.find((x) => x.id === a).at[0]; return b.id === 'payout' ? '到了下個月初，' : d > 1 ? `過了 ${d} 天，` : d === 1 ? '隔天，' : '' }
  function result(s) {
    const [t, d, l] = B[s.last].res(s); const b = E.cur(s)
    const same = b && b.role === s.role
    const nx = !b || s.role === 'cust' || (s.role === 'sup' && !same) ? '' : same || b.role === 'fate' ? `<p class="nx"><small>${jump(s.last, b)}接下來</small>${b.t}</p>` : `<p class="nx"><small>接下來換別人，你不用做</small>${NAME[b.role]}：${b.t}</p>`
    return `<div class="res"><div class="seal">${I.ok}</div><h2 tabindex="-1">${t}</h2><p>${d}</p>${l ? `<ol class="tl">${l.map((x) => `<li>${x}</li>`).join('')}</ol>` : nx}</div><div class="foot">${big(same ? `接著${b.t}` : !b ? '看結果' : s.role === 'cust' ? '看我的訂單' : b.role === 'fate' ? '看接下來會怎樣' : '知道了', same ? 'continue' : 'home')}</div>`
  }

  /* 數字為什麼變了：一條一條寫出來 */
  const share = (q) => sum(KS, (k) => q[k] * P[k].share)
  const why = (l, t) => (l.length ? `${sec(t)}${rows(...l.map(([a, b]) => row(a, b)))}` : '')
  const only = (k, n) => E.each((x) => (x === k ? n : 0))
  const hostWhy = (s) => !s.done.close ? [] : [
    ...E.unformed(s).filter((x) => x.h === 'h').map((x) => [`${P[x.k].s}沒成團`, `少 ${$(share(only(x.k, x.n)))}`]),
    s.done.gap && ['志明沒付款', `少 ${$(share(zmQ(s)))}`],
    vks(s).length && [`總部取消${vname(s)}`, `少 ${$(share(E.plus(E.orders(s, 'h').map((x) => voidOf(s, x)))))}`],
    E.gone(s) === 'late' && ['小安沒付款', `少 ${$(share(meQ(s)))}`],
    ...lostNames(s).map((x) => [`${x.n}沒分到${qt(x.less)}`, `少 ${$(share(x.less))}`]),
    E.packed(s) && E.yaGoods(s) && ['雅婷沒來拿', `少 ${$(share(E.given(s, 'ya')))}`],
    E.claimed(s) && ['小魚媽退雞腿 1 包', `少 ${$(P.b.share)}`],
  ].filter(Boolean)
  const hqWhy = (s) => { if (!s.done.close) return []; const l = E.each((k) => E.lack(s, k)); return [
    ...E.unformed(s).map((x) => { const d = E.demand({ ...s, done: { ...s.done, gap: false } }, x.k); const f = Math.ceil((d + x.n) / P[x.k].box) - Math.ceil(d / P[x.k].box); return [`${HOSTS[x.h]}的${P[x.k].s}沒成團`, `少收 ${$(x.n * P[x.k].price)}`, f] }).map(([a, b, f]) => [f ? `${a}，少叫 ${f} 箱` : a, b]),
    s.done.gap && ['志明沒付款', `少收 ${$(amt(zmQ(s)))}`],
    vks(s).length && [`取消小慧的${vname(s)}`, `少收 ${$(sum(E.orders(s, 'h'), (x) => amt(voidOf(s, x))))}`],
    E.gone(s) === 'late' && ['小安沒付款', `少收 ${$(amt(meQ(s)))}`],
    cnt(l) && [`貨不夠，少${qt(l)}`, `少收 ${$(amt(l))}`],
    E.packed(s) && E.yaGoods(s) && ['雅婷沒來拿', `少收 ${$(amt(E.given(s, 'ya')))}`],
    E.claimed(s) && ['小魚媽退雞腿 1 包', `退 ${$(P.b.price)}`],
  ].filter(Boolean) }
  const supWhy = (s) => { if (s.done.receive) return '只算點收時好的'; if (s.done.reply) return `照供應商給的 ${E.boxes(s, 'c') + s.sup.a + s.sup.b} 箱算`; const x = KS.filter((k) => E.boxes(s, k) * P[k].box !== E.need(s, k)); return x.length ? `要整箱叫，算${x.map((k) => `${P[k].s} ${u(k, E.boxes(s, k) * P[k].box)}`).join('、')}` : '' }

  const lossOf = (s, x) => { const a = E.lineAll(s, x), g = E.given(s, x.id); return E.each((k) => a[k] - g[k]) }
  /* 名單上每個人的狀態，跟貨和錢一起變 */
  function person(s, x, g) {
    const c = E.cur(s); const f = E.off(s, x)
    if (f === 'cx') return ['已取消', 'off']
    if (f === 'late') return [s.role === 'host' || s.gap !== 'absorb' || x.me ? '沒付，已取消' : '沒付，你留下自己賣', 'off']
    const want = E.lineAll(s, x)
    if (s.done.close && !cnt(want)) return cnt(voidOf(s, x)) ? [x.pay === 'bank' ? '總部取消，錢已退' : '總部取消，不用付', 'off'] : ['沒成團，不用付', 'off']
    const lost = cnt(want) - cnt(g)
    if (lost && !cnt(g)) return x.pay === 'cash' ? ['沒分到，不用付', 'off'] : s.done.refund ? ['沒分到，已退款', 'ok'] : ['沒分到，要退款', '']
    if (x.pay === 'cash') return !s.done.fetch ? ['取貨付現', ''] : E.took(s, x) ? [`已收 ${$(amt(g))}${x.id === 'xy' && E.claimed(s) ? '，退了 320' : ''}`, 'ok'] : x.id === 'ya' && E.packed(s) && E.yaGoods(s) ? [s.done.last ? '沒來拿，帶回總部' : '沒來拿，沒收錢', 'off'] : [`要收 ${$(amt(g))}`, '']
    if (!s.done.close) return ['成團後匯款', '']
    if ((x.id === 'zm' && s.ev.e_pay !== 'ok') || (x.me && s.nopay)) return s.done.check || (c && c.id === 'check') ? ['還沒匯', 'late'] : ['等付款', '']
    if (!s.done.check) return c && c.id === 'check' ? [x.id === 'ml' && s.ev.e_pay === 'mix' ? '少匯 100 元' : '說匯了，等核對', ''] : ['等付款', '']
    return [lost ? `已付，少的${s.done.refund ? '已退' : '要退'}` : s.done.ready && s.done.fetch ? (E.took(s, x) ? '已付款，拿走了' : '已付款，還沒拿') : '已付款', 'ok']
  }
  function sheet(s) {
    const l = E.ledger(s); let t = ''; let h = ''
    if (s.sheet === 'who') {
      const hs = s.role === 'hq' ? HK : ['h']; const T = E.table(s); const all = hs.flatMap((x) => E.orders(s, x))
      t = `誰跟團、誰付錢了${s.done.share ? `（${all.length} 位）` : ''}`
      const cash = hs.flatMap((x) => E.cashers(s, x)); const wait = s.role === 'host' && s.done.fetch ? cash.filter((x) => !E.took(s, x)) : []
      const tip = !s.done.close ? (s.done.e_cx && (s.done.cancelreq || s.ev.e_cx === 'no') ? `收單時間到了，等${s.role === 'hq' ? '你' : '總部'}結團，數量就固定。` : `還沒截止，數量還會變。${s.role === 'host' ? '選匯款的，成團後會直接匯給總部，你不用收。' : ''}`) : wait.length ? `${cash.length > wait.length ? `已經收了 ${$(sum(cash, (x) => amt(x.g)) - sum(wait, (x) => amt(x.g)))}。` : ''}還有 ${wait.length} 位要收現金，共 ${$(sum(wait, (x) => amt(x.g)))}。` : s.role === 'host' && s.done.fetch ? `現金一共收了 ${$(l.cash && E.cashOf(s, 'h'))}。` : s.role === 'host' ? '匯款的直接匯給總部，你不用收。' : ''
      h = !s.done.share ? note('還沒有人跟團。') : `${tip ? note(tip) : ''}${hs.map((x) => `${hs.length > 1 ? sec(`${HOSTS[x]}的團`) : ''}<ul class="ppl">${E.orders(s, x).map((o) => { const q = E.off(s, o) ? E.each(() => 0) : s.done.close ? T[o.id] : o.q; const [w, k] = s.role === 'hq' && x !== 'h' ? other(s, o, q) : person(s, o, q); return `<li><b>${o.n}</b><span>${qt(q) || '沒有貨'}</span><em class="${k}">${w}</em>${s.done.short && cnt(q) && cnt(lossOf(s, o)) ? `<small>${qt(lossOf(s, o))}沒分到</small>` : ''}${cnt(q) && cnt(voidOf(s, o)) ? `<small>${qt(voidOf(s, o))}總部取消${o.pay === 'bank' ? '，錢已退' : '了'}</small>` : ''}</li>` }).join('')}</ul>`).join('')}`
    } else if (s.sheet === 'stock') {
      t = '貨進來多少、發出多少'
      h = s.done.receive && !s.done.hand ? note(`點收好的有${KS.filter((k) => E.good(s, k)).map((k) => `${P[k].s} ${u(k, E.good(s, k))}`).join('、')}，還沒裝箱給團主。`) : !s.done.receive ? note(s.done.order ? `${s.done.ship ? '貨到了，等你點收。' : '貨還沒到。'}你叫了${KS.map((k) => `${P[k].s} ${E.boxes(s, k)} 箱`).join('、')}。` : '還沒叫貨。') : `${stock(s)}${note(s.done.claim && E.yaGoods(s) ? '雅婷沒拿的貨收回來了，所以發出去的變少，留在你這的變多。' : `「發出去」是分給三位團主的數量。${E.packed(s) && E.yaGoods(s) ? '雅婷沒拿的，等你收回來再算。' : ''}`)}`
    } else if (s.sheet === 'earn') {
      if (s.role === 'hq') { t = '這檔賺多少'; h = !s.done.join ? note('肋排每賣 1 片，你留 160 元；雞腿 90 元；燒賣 60 元。') : rows(row('大家一共付', $(l.paid)), row('付給供應商', $(l.sup + l.chun), supWhy(s)), row('付給團主', $(l.hosts)), row(`${s.done.payout ? '' : '算起來'}你${l.hq < 0 ? '賠' : '留下'}`, $(Math.abs(l.hq)))) + why(hqWhy(s), '已經算進去的') + (s.done.payout ? '' : note('先照現在的數量算，有退貨、少貨會再變。')) }
      if (s.role === 'host') { t = '我賺多少'; const q = s.done.share ? E.paidQ(s, 'h') : E.each(() => 0); h = rows(...KS.map((k) => row(P[k].s, q[k] ? $(q[k] * P[k].share) : '還沒有', `${q[k] ? `${u(k, q[k])}，` : ''}每${P[k].u} ${P[k].share} 元`)), row(s.done.payout ? '這檔一共' : '目前算起來', $(s.done.share ? E.hostPay(s, 'h') : 0))) + why(hostWhy(s), '沒算進來的') + note(s.done.payout ? '已經匯給你了。' : '顧客拿到貨才算數，預計下個月初匯給你。') }
      if (s.role === 'sup') { t = '什麼時候拿到貨款'; h = s.done.reply ? rows(row('這張單', $(l.sup)), row('什麼時候', s.done.payout ? '已經匯了' : '預計下個月初')) : note(`${SHOP}點收後，下個月初結帳時匯給你。`) }
    } else if (s.sheet === 'cancel') {
      const g = cnt(E.mine(s))
      t = s.done.redeem && g ? '東西有問題怎麼辦' : '想取消怎麼辦'
      h = note(E.gone(s) ? '已經取消了，不用付錢。' : !s.done.join ? '週六以前可以自己取消，不用付錢。週日是最後一天，要小慧同意才行。' : s.done.short && !g ? '這次沒分到，不用取消。' : s.done.redeem ? '東西有問題，請先拍照，再跟小慧說，總部會處理退款。' : !s.done.close ? (E.cur(s).id === 'close' ? '已經截止了，要取消請先跟小慧說，小慧同意才行。' : '週六以前可以自己取消。週日是最後一天，要先跟小慧說，小慧同意才行。') : s.pay === 'bank' && !s.done.pay ? '已經成團了，要取消請先跟小慧說。你還沒匯款，不會收錢。' : `${s.done.ready ? '貨已經到了' : '已經成團了'}，要取消請先跟小慧說，由總部決定。${s.pay === 'bank' ? '可以取消的話，錢會退回你的帳戶。' : ''}`) + (s.done.redeem || s.done.e_me || !s.done.join ? '' : note('試玩也可以取消看看，關掉之後從下面選。'))
    } else if (s.sheet === 'where') {
      t = '現在到哪一步'
      const c = E.cur(s)
      h = `<ol class="legs">${E.plan(s).map((b) => `<li class="${s.done[b.id] ? 'on' : c && c.id === b.id ? 'now' : ''}"><b>${b.role === s.role ? '你' : NAME[b.role]}</b>${b.t}${c && c.id === b.id ? '<em>現在</em>' : ''}</li>`).join('')}</ol>`
    }
    return sheetBox(t, h)
  }
  /* 另外兩位團主的客人：總部只看得到付款和有沒有分到，發貨細節照整團快轉 */
  function other(s, x, g) {
    const [w, k] = person({ ...s, done: { ...s.done, fetch: false } }, x, g)
    return x.pay === 'cash' && cnt(g) && s.done.redeem ? [`已收 ${$(amt(g))}`, 'ok'] : [w, k]
  }

  function render(s) {
    const b = E.cur(s)
    const h = s.view === 'result' && s.last ? result(s) : s.view === 'task' && b && b.role === s.role ? B[b.id].task(s) : home(s)
    return h + (s.sheet ? sheet(s) : '')
  }
  /* 給其他段落共用的零件 */
  const sheetBox = (t, h) => `<div class="sheet" role="dialog" aria-modal="true" aria-label="${t}"><button class="veil" data-act="closesheet" aria-label="關閉"></button><div class="panel"><h2 tabindex="-1">${t}</h2><div class="scroll">${h}</div><button class="btn ghost" data-act="closesheet">看完了</button></div></div>`
  const ui = { I, attr, big, alt, row, rows, note, sec, photo, page, tick, warn, list, todo, hero, num, fakepay, sheet: sheetBox, $, m, qr, SHOP }
  return { render, B, WAIT, NAME, INTRO, news, qr, ui }
})
