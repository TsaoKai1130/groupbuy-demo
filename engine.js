/* 示範用流程引擎：純函式，不連任何系統。所有人名、店名、帳號都是虛構的。
   一檔賣 3 樣、3 位團主、2 家供應商。沒成團、取消、少匯、沒付、少貨、壞貨、沒來拿、退貨、遲繳，都在同一檔裡發生。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory()
  else root.Engine = factory()
})(typeof self !== 'undefined' ? self : this, function () {
  const KS = ['a', 'b', 'c']
  const P = {
    a: { n: '香草豬肋排', s: '肋排', u: '片', price: 590, cost: 380, share: 50, moq: 8, box: 6, by: 'sup', pic: 'ribs', spec: '約 1 公斤' },
    b: { n: '香煎雞腿排', s: '雞腿', u: '包', price: 320, cost: 200, share: 30, moq: 8, box: 10, by: 'sup', pic: 'chicken', spec: '4 片裝' },
    c: { n: '手工燒賣', s: '燒賣', u: '盒', price: 180, cost: 105, share: 15, moq: 10, box: 12, by: 'chun', pic: 'shumai', spec: '12 顆' },
  }
  const HOSTS = { h: '小慧', d: '阿德', f: '淑芬' }
  const HK = ['h', 'd', 'f']
  const SHORTPAY = 100, CRUSH = 3
  /* 總部可以把成團份數調低，比較容易成團 */
  const LOW = { a: 5, b: 5, c: 6 }
  const moq = (s, k) => (s.low === 'y' ? LOW[k] : P[k].moq)
  const o = (id, n, h, t, pay, a, b, c, code) => ({ id, n, h, t, pay, q: { a, b, c }, code })
  /* t 是跟團的先後順序，貨不夠時要用 */
  const ORD = [
    o('ah', '阿芬', 'h', 1, 'bank', 2, 1, 0, '30217'), o('zm', '志明', 'h', 4, 'bank', 1, 0, 1, '58840'), o('ml', '美玲', 'h', 5, 'bank', 1, 2, 0, '11962'),
    o('xy', '小魚媽', 'h', 7, 'cash', 0, 2, 1), o('jj', '佳佳', 'h', 8, 'cash', 1, 0, 0), o('lz', '老張', 'h', 10, 'cash', 1, 0, 2),
    o('ya', '雅婷', 'h', 11, 'cash', 0, 1, 1), o('ag', '阿國', 'h', 13, 'cash', 2, 1, 0), o('xq', '秀琴', 'h', 14, 'cash', 1, 0, 2), o('af', '阿福', 'h', 16, 'bank', 0, 2, 2, '77305'),
    o('d1', '王媽媽', 'd', 2, 'bank', 2, 2, 0, '40918'), o('d2', '大頭', 'd', 6, 'cash', 3, 1, 2), o('d3', '阿珠', 'd', 9, 'cash', 2, 0, 2), o('d4', '小林', 'd', 15, 'bank', 2, 3, 0, '66127'), o('d5', '阿明嫂', 'd', 17, 'cash', 0, 3, 2), o('d6', '老吳', 'd', 19, 'bank', 2, 0, 0, '70452'),
    o('f1', '陳太太', 'f', 3, 'cash', 3, 2, 4), o('f2', '小周', 'f', 12, 'bank', 2, 0, 3, '20534'), o('f3', '阿桃', 'f', 18, 'cash', 0, 4, 2), o('f4', '惠美', 'f', 20, 'cash', 3, 2, 0), o('f5', '阿發', 'f', 21, 'cash', 2, 0, 3), o('f6', '小秋', 'f', 22, 'bank', 0, 2, 0, '93381'),
  ]
  const by = (id) => ORD.find((x) => x.id === id)
  const money = (n) => Number(n).toLocaleString('en-US')
  const sum = (l, f) => l.reduce((x, y) => x + f(y), 0)
  const each = (f) => KS.reduce((m, k) => { m[k] = f(k); return m }, {})
  /* 同一個狀態算過的不重算 */
  const memo = (f) => { const w = new WeakMap(); return (s, ...a) => { let m = w.get(s); if (!m) w.set(s, m = new Map()); const k = a.join(); if (!m.has(k)) m.set(k, f(s, ...a)); return m.get(k) } }
  const fresh = (role) => ({ role: role || 'hq', done: {}, view: 'home', sub: 0, last: null, q: { a: 1, b: 0, c: 1 }, pay: 'cash', cx: 'yes', gap: 'drop', sup: null, good: null, miss: false, mk: '', k: 0, adjust: false, sheet: null, stars: 0, copied: '', find: 'qr', recap: '', ev: {}, low: 'n', pl: 'corner', sh: 'line', nopay: false, ask: '', more: null, rf: 'yes' })

  /* ---------- 誰訂了什麼 ---------- */
  const me = (s) => ({ id: 'me', n: '小安', h: 'h', t: 23, pay: s.pay, q: s.q, code: '12345', me: true })
  const orders = (s, h) => { const l = ORD.slice(); if (s.done.join) l.push(me(s)); return h ? l.filter((x) => x.h === h) : l }
  const off = (s, x) => (x.id === 'jj' && s.done.cancelreq && s.cx === 'yes' ? 'cx' : x.id === 'zm' && s.done.gap ? 'late' : x.id === 'me' && s.ev.e_me === 'cx' ? 'cx' : x.id === 'me' && s.nopay && s.done.check ? 'late' : '')
  /* 小安自己取消了，或過期沒付被取消 */
  const gone = (s) => (s.done.join ? off(s, me(s)) : '')
  /* 每位團主的每樣商品各自算有沒有成團，結團時就定下來 */
  const atClose = memo((s, h, k) => sum(orders(s, h), (x) => (off(s, x) === 'cx' ? 0 : x.q[k])))
  const reach = (s, h, k) => !s.done.close || atClose(s, h, k) >= moq(s, k)
  /* 總部決定整團取消：志明沒付的那幾樣，小慧這團都不出貨 */
  const voided = (s, h, k) => !!s.done.gap && s.gap === 'void' && h === 'h' && by('zm').q[k] > 0 && reach(s, h, k)
  const formed = (s, h, k) => reach(s, h, k) && !voided(s, h, k)
  const line = (s, x, k) => (off(s, x) || !formed(s, x.h, k) ? 0 : x.q[k])
  const lineAll = (s, x) => each((k) => line(s, x, k))
  const demand = (s, k, h) => sum(orders(s, h), (x) => line(s, x, k))
  const amt = (q) => sum(KS, (k) => q[k] * P[k].price)
  const cnt = (q) => sum(KS, (k) => q[k])
  /* 小慧這一團：不算小安時的數量、現在的數量 */
  const base = (k) => sum(ORD.filter((x) => x.h === 'h'), (x) => x.q[k])
  const joined = (s, k) => sum(orders(s, 'h'), (x) => (off(s, x) ? 0 : x.q[k]))
  const plus = (l) => each((k) => sum(l, (x) => x[k]))
  const unformed = (s) => { const z = { ...s, done: { ...s.done, close: true } }; return HK.flatMap((h) => KS.filter((k) => !reach(z, h, k) && atClose(z, h, k) > 0).map((k) => ({ h, k, n: atClose(z, h, k) }))) }

  /* ---------- 叫貨與到貨：以箱為單位 ---------- */
  const bought = (s, k) => (s.done.gap && s.gap === 'absorb' && formed(s, 'h', k) ? by('zm').q[k] : 0)
  const need = (s, k) => demand(s, k) + bought(s, k)
  const boxes = (s, k) => Math.ceil(need(s, k) / P[k].box)
  /* 山頂牧場最多給得出幾箱 */
  const stk = (s, k) => (k !== 'a' || s.ev.e_stock === 'full' ? boxes(s, k) : s.ev.e_stock === 'none' ? 0 : Math.max(0, boxes(s, k) - 1))
  const canGive = (s, k) => Math.min(stk(s, k), boxes(s, k))
  const supBoxes = (s, k) => (P[k].by === 'sup' && s.done.reply ? s.sup[k] : boxes(s, k))
  const arrive = (s, k) => supBoxes(s, k) * P[k].box + (s.more ? s.more[k] : 0)
  const good = (s, k) => (s.done.receive ? s.good[k] : arrive(s, k))
  const lack = (s, k) => Math.max(0, demand(s, k) - good(s, k))
  const anyLack = (s) => KS.some((k) => lack(s, k) > 0)

  /* 貨不夠：先照各團主的需求比例分，除不盡的先補餘數最大的團（一團最多補一份，相同看誰最早跟團）；團內照跟團先後。跟真實系統的分配規則一樣 */
  const allocK = (s, k) => {
    const g = {}; const av = good(s, k), all = demand(s, k)
    const part = HK.map((h) => ({ l: orders(s, h).filter((x) => line(s, x, k)).sort((x, y) => x.t - y.t), d: demand(s, k, h), n: 0 }))
    if (av >= all) part.forEach((x) => { x.n = x.d })
    else {
      part.forEach((x) => { x.n = Math.floor((av * x.d) / all); x.r = (av * x.d) % all })
      const o = part.filter((x) => x.d).sort((x, y) => y.r - x.r || x.l[0].t - y.l[0].t)
      let r = av - sum(part, (x) => x.n); for (const x of o) { if (r > 0 && x.n < x.d) { x.n++; r-- } }
    }
    part.forEach((x) => { let left = x.n; x.l.forEach((y) => { const t = Math.min(left, line(s, y, k)); left -= t; g[y.id] = t }) })
    return g
  }
  const settled = (s) => !!s.done.receive && (!!s.done.short || !anyLack(s))
  /* 每個人實際拿到幾份；還沒分之前就是訂的數量 */
  const table = memo((s, force) => { const m = {}; const cut = force || settled(s); KS.forEach((k) => { const g = cut ? allocK(s, k) : null; orders(s).forEach((x) => { (m[x.id] = m[x.id] || {})[k] = g ? g[x.id] || 0 : line(s, x, k) }) }); return m })
  const given = (s, id) => table(s)[id]
  const hostGoods = (s, h) => { const t = table(s); return plus(orders(s, h).map((x) => t[x.id])) }
  /* 貨不夠時，誰少拿幾份 */
  const losses = (s) => { const t = table(s, true); return orders(s).map((x) => ({ ...x, less: each((k) => line(s, x, k) - t[x.id][k]) })).filter((x) => cnt(x.less) > 0) }
  const mine = (s) => (s.done.join ? given(s, 'me') : each(() => 0))
  const myLine = (s) => lineAll(s, me(s))

  /* ---------- 發貨 ---------- */
  const yaLeft = (s) => (s.ev.e_ya === 'yes' ? each(() => 0) : given(s, 'ya'))
  const yaGoods = (s) => cnt(yaLeft(s))
  const claimQ = (s) => (given(s, 'xy').b > 0 && s.ev.e_claim !== 'no' ? 1 : 0)
  /* 小魚媽那一包真的退了錢 */
  const claimed = (s) => (s.done.claim && s.rf === 'yes' ? claimQ(s) : 0)
  const queue = (s) => { const t = table(s); return ['ah', 'me', 'lz'].map((i) => orders(s, 'h').find((x) => x.id === i)).filter((x) => x && cnt(t[x.id]) > 0) }
  const rest = (s) => { const t = table(s); const q = queue(s).map((x) => x.id); return orders(s, 'h').filter((x) => cnt(t[x.id]) > 0 && !q.includes(x.id)) }
  /* 收攤了沒：不可以用 cur() 判斷，否則會互相呼叫 */
  const packed = (s) => !!s.done.fetch && !!s.done.remind && (!!s.done.e_ya || !cnt(given(s, 'ya')))
  const took = (s, x) => { const i = queue(s).findIndex((y) => y.id === x.id); return i >= 0 ? !!s.done.redeem || i < s.k : x.id === 'ya' && s.ev.e_ya !== 'yes' ? false : packed(s) }

  /* ---------- 錢 ---------- */
  const banks = (s) => orders(s).filter((x) => x.pay === 'bank' && !(x.id === 'zm' && s.ev.e_pay !== 'ok') && !(x.me && s.nopay) && cnt(lineAll(s, x)) > 0)
  const refunds = (s) => (s.done.short ? losses(s).filter((x) => x.pay === 'bank').map((x) => ({ ...x, back: amt(x.less) })) : [])
  const cashers = (s, h) => { const t = table(s); return orders(s, h).filter((x) => x.pay === 'cash' && cnt(t[x.id]) > 0 && !(x.id === 'ya' && packed(s) && yaGoods(s))).map((x) => ({ ...x, g: t[x.id] })) }
  const cashOf = (s, h) => sum(cashers(s, h), (x) => amt(x.g))
  const out = (s, h) => { const g = hostGoods(s, h); const n = h === 'h' && packed(s) ? yaLeft(s) : each(() => 0); return each((k) => g[k] - n[k]) }
  /* 團主算分潤的份數：沒拿走的、退掉的都不算 */
  const paidQ = (s, h) => { const q = out(s, h); return h === 'h' && claimed(s) ? { ...q, b: q.b - 1 } : q }
  const hostPay = (s, h) => { const q = paidQ(s, h); return sum(KS, (k) => q[k] * P[k].share) }
  const supPay = (s, who) => sum(KS.filter((k) => P[k].by === who), (k) => good(s, k) * P[k].cost)
  /* 確定不夠分、但還沒按分配的時候，先照規則扣好再算，免得看起來少貨反而多賺 */
  const ledger = memo((s0) => {
    const s = s0.done.close && !settled(s0) && anyLack(s0) ? { ...s0, done: { ...s0.done, receive: true, short: true }, good: each((k) => good(s0, k)) } : s0
    const bank = sum(orders(s).filter((x) => x.pay === 'bank'), (x) => amt(lineAll(s, x)))
    const cash = sum(HK, (h) => cashOf(s, h))
    const back = sum(refunds(s), (x) => x.back)
    const claim = claimed(s) ? P.b.price : 0
    const paid = bank + cash - back - claim
    const sup = supPay(s, 'sup'), chun = supPay(s, 'chun'), hosts = sum(HK, (h) => hostPay(s, h))
    const inQ = each((k) => good(s, k)), outQ = plus(HK.map((h) => (s.done.claim ? out(s, h) : hostGoods(s, h)))), keep = each((k) => inQ[k] - outQ[k])
    return { bank, cash, back, claim, paid, sup, chun, hosts, hq: paid - sup - chun - hosts, inQ, outQ, keep }
  })

  /* ---------- 接力順序 ---------- */
  const BEATS = [
    { id: 'open', role: 'hq', t: '開檔期', at: [1, '10:00'] },
    { id: 'hostopen', role: 'host', t: '選取貨地點', at: [1, '10:30'] },
    { id: 'share', role: 'host', t: '分享到群組', at: [1, '10:40'] },
    { id: 'join', role: 'cust', t: '跟團', at: [2, '12:20'] },
    { id: 'e_me', role: 'fate', for: (s) => s.role === 'cust', t: '等收單', at: [3, '19:00'], ask: '跟團之後，你想怎樣？', opts: (s) => [['keep', '留著，等成團'], cnt(s.q) > 1 && ['less', '改成少一份'], ['cx', '不要了，取消']], def: 'keep' },
    { id: 'e_cx', role: 'fate', for: ['hq', 'host'], t: '收單前一刻', at: [4, '09:00'], ask: '週日收單前，有人想取消嗎？', opts: [['yes', '佳佳想取消'], ['no', '沒有人取消']], def: 'yes' },
    { id: 'cancelreq', role: 'host', t: '回覆取消申請', at: [4, '09:10'], when: (s) => s.ev.e_cx !== 'no' },
    { id: 'close', role: 'hq', t: '結團', at: [4, '20:05'] },
    { id: 'pay', role: 'cust', t: '匯款', at: [4, '20:40'], when: (s) => s.pay === 'bank' && amt(myLine(s)) > 0 },
    { id: 'e_pay', role: 'fate', for: ['hq', 'host'], t: '大家去匯款', at: [6, '09:00'], ask: '大家有準時匯款嗎？', opts: [['ok', '都匯了，金額也對'], ['late', '志明沒匯'], ['mix', '志明沒匯，美玲少匯 100 元']], def: 'mix' },
    { id: 'check', role: 'hq', t: '核對匯款', at: [6, '09:30'] },
    { id: 'gap', role: 'hq', t: '處理沒付款的', at: [7, '09:00'], when: (s) => s.ev.e_pay !== 'ok' },
    { id: 'order', role: 'hq', t: '叫貨', at: [7, '09:40'] },
    { id: 'e_stock', role: 'fate', for: (s) => s.role !== 'cust' || (!gone(s) && myLine(s).a > 0), t: '看供應商有多少貨', at: [7, '10:00'], ask: (s) => (s.role === 'sup' ? '你的冷凍庫，貨夠嗎？' : s.role === 'cust' ? '貨夠大家分嗎？' : '山頂牧場的貨夠嗎？'), opts: (s) => [['full', '都夠'], ['less', s.role === 'cust' ? '肋排不夠，要用分的' : '肋排少 1 箱'], ['none', '肋排完全沒貨']], def: 'less' },
    { id: 'reply', role: 'sup', t: '回覆數量', at: [7, '10:20'] },
    { id: 'ship', role: 'sup', t: '出貨', at: [12, '08:00'] },
    { id: 'e_dmg', role: 'fate', for: (s) => s.role === 'hq' || (s.role === 'sup' && s.sup.b > 0), t: '貨送到', at: [13, '13:40'], ask: '貨送到時，有沒有壞的？', opts: (s) => [['ok', '都好好的'], s.role === 'hq' && ['crush', '燒賣壓壞 3 盒'], s.sup.b > 0 && ['melt', '雞腿有 1 箱退冰']], def: 'crush' },
    { id: 'receive', role: 'hq', t: '點收', at: [13, '14:00'] },
    { id: 'e_more', role: 'fate', for: ['hq'], t: '問供應商能不能補', at: [13, '14:30'], ask: '打去問了，今天補得到嗎？', opts: [['yes', '補得到，下午就送來'], ['no', '補不到']], def: 'no', when: (s) => s.ask === 'try' },
    { id: 'short', role: 'hq', t: '分配不夠的貨', at: [13, '14:20'], when: (s) => s.done.receive && anyLack(s) },
    { id: 'refund', role: 'hq', t: '退款', at: [13, '14:40'], when: (s) => refunds(s).length > 0 },
    { id: 'hand', role: 'hq', t: '分裝給團主', at: [13, '15:00'] },
    { id: 'e_fetch', role: 'fate', for: ['hq'], t: '小慧來領貨', at: [13, '16:50'], ask: '小慧來領貨，數量對嗎？', opts: [['ok', '數量對，帶走了'], ['miss', '小慧說少了 1 份']], def: 'ok' },
    { id: 'fetch', role: 'host', t: '領貨', at: [13, '17:00'] },
    { id: 'fixmiss', role: 'hq', t: '補給團主', at: [13, '17:05'], when: (s) => s.miss },
    { id: 'ready', role: 'host', t: '通知取貨', at: [13, '17:30'] },
    { id: 'show', role: 'cust', t: '去取貨', at: [13, '18:10'], when: (s) => cnt(mine(s)) > 0 },
    { id: 'redeem', role: 'host', t: '發貨收錢', at: [13, '18:12'], when: (s) => queue(s).length > 0 },
    { id: 'remind', role: 'host', t: '提醒還沒來的', at: [14, '12:00'] },
    { id: 'e_ya', role: 'fate', for: ['hq', 'host'], t: '等到收攤', at: [14, '20:00'], ask: '收攤前，雅婷有來拿嗎？', opts: [['yes', '來拿了，錢也付了'], ['no', '沒來，電話也沒接']], def: 'no', when: (s) => cnt(given(s, 'ya')) > 0 },
    { id: 'last', role: 'host', t: '收攤清點', at: [14, '20:10'], when: (s) => yaGoods(s) > 0 },
    { id: 'e_claim', role: 'fate', for: ['hq', 'host'], t: '大家回家打開', at: [15, '09:00'], ask: '有人說東西有問題嗎？', opts: [['yes', '小魚媽的雞腿袋子破了'], ['no', '沒有，都說好吃']], def: 'yes', when: (s) => given(s, 'xy').b > 0 },
    { id: 'claim', role: 'hq', t: '收退貨、退款', at: [15, '09:30'], when: (s) => yaGoods(s) > 0 || claimQ(s) > 0 },
    { id: 'remit', role: 'host', t: '匯回現金', at: [15, '10:00'], when: (s) => cashOf(s, 'h') > 0 },
    { id: 'e_late', role: 'fate', for: ['hq'], t: '等團主匯現金', at: [15, '18:00'], ask: '團主都準時匯回現金嗎？', opts: [['no', '三位都匯了'], ['yes', '阿德還沒匯']], def: 'yes', when: (s) => cashOf(s, 'd') > 0 },
    { id: 'remitok', role: 'hq', t: '確認現金', at: [15, '18:05'] },
    { id: 'late', role: 'hq', t: '處理晚匯的團主', at: [16, '10:00'], when: (s) => cashOf(s, 'd') > 0 && s.ev.e_late !== 'no' },
    { id: 'payout', role: 'hq', t: '付款結清', at: [28, '10:00'] },
  ]
  const IX = Object.fromEntries(BEATS.map((b, i) => [b.id, i]))
  const live = (s, b) => !b.when || !!b.when(s)
  const cur = memo((s) => { for (const b of BEATS) { if (!s.done[b.id] && live(s, b)) return b } return null })
  const plan = (s) => BEATS.filter((b) => b.role !== 'fate' && (s.done[b.id] || live(s, b)))
  const finished = (s, role) => !BEATS.some((b) => b.role === role && !s.done[b.id] && live(s, b))
  const DAY = ['週三', '週四', '週五', '週六', '週日', '週一', '週二']
  const clock = (s) => {
    const b = (s.view === 'result' && s.last && BEATS[IX[s.last]]) || cur(s) || BEATS[BEATS.length - 1]
    return b.id === 'payout' ? '下個月初' : `第 ${b.at[0]} 天・${DAY[b.at[0] % 7]} ${b.id === 'short' && s.done.e_more ? '14:35' : b.at[1]}`
  }

  /* ---------- 動作 ---------- */
  /* 分岔：接下來會怎樣，由玩的人選。跟這個身份無關的，直接照預設走 */
  const asks = (s, b) => (Array.isArray(b.for) ? b.for.includes(s.role) : b.for(s))
  const fork = (s) => { const b = cur(s); return b && b.role === 'fate' ? { id: b.id, ask: typeof b.ask === 'function' ? b.ask(s) : b.ask, opts: (typeof b.opts === 'function' ? b.opts(s) : b.opts).filter(Boolean) } : null }
  function choose(s0, v) {
    const s = clone(s0), b = cur(s0)
    s.ev[b.id] = v; s.done[b.id] = true; s.last = null; s.view = 'home'; s.sub = 0
    if (b.id === 'e_me' && v === 'less') { const k = KS.slice().sort((x, y) => s.q[y] - s.q[x])[0]; s.q[k]-- }
    if (b.id === 'e_more') { s.ask = v; if (v === 'yes') { s.more = each((k) => lack(s0, k)); s.good = each((k) => s0.good[k] + s.more[k]) } }
    return s
  }
  const clone = (s) => ({ ...s, ev: { ...s.ev }, done: { ...s.done }, q: { ...s.q }, sup: s.sup && { ...s.sup }, good: s.good && { ...s.good } })
  const finish = (s, id) => {
    s.done[id] = true; s.last = id; s.view = 'result'; s.sub = 0; s.adjust = false; s.copied = ''; s.recap = ''; s.find = 'qr'
    /* 顧客給團主看取貨碼，團主當場就發貨 */
    if (id === 'show' && s.role === 'cust') { s.done.redeem = true; s.k = 9 }
    return s
  }
  const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  function act(s0, a, v) {
    const s = clone(s0); const b = cur(s)
    const turn = !!b && b.role === s.role
    const on = (id) => turn && b.id === id
    const [k, d] = typeof v === 'string' && /^[abc][+-]$/.test(v) ? [v[0], v[1] === '+' ? 1 : -1] : []
    switch (a) {
      case 'go': if (turn) { s.view = 'task'; s.sub = 0; s.find = 'qr' } return s
      case 'home': s.view = 'home'; s.sub = 0; s.sheet = null; s.adjust = false; return s
      case 'back':
        if (s.adjust) s.adjust = false
        else if (s.view === 'task' && s.sub > 0) s.sub = b.id === 'redeem' && s.find === 'qr' ? 0 : s.sub - 1
        else s.view = 'home'
        return s
      case 'next': if (turn && s.view === 'task') s.sub++; return s
      case 'find': if (on('redeem')) { s.find = v; s.sub = v === 'qr' ? 2 : 1 } return s
      case 'served': if (!on('redeem')) return s; s.k++; s.sub = 0; s.find = 'qr'; return s.k >= queue(s).length ? finish(s, 'redeem') : s
      /* 按錯了：把剛剛那一位改回還沒拿 */
      case 'unserve':
        if (s.role !== 'host') return s
        if (on('redeem') && s.k > 0) { s.k--; s.sub = 2; s.find = 'qr' }
        else if (s.view === 'result' && s.last === 'redeem' && !s.done.remind) { s.done.redeem = false; s.k = queue(s).length - 1; s.last = null; s.view = 'task'; s.sub = 2 }
        return s
      case 'recap': s.recap = v; return s
      case 'sheet': s.sheet = v; return s
      case 'closesheet': s.sheet = null; return s
      case 'role': s.role = v; s.view = 'home'; s.sub = 0; s.sheet = null; s.adjust = false; s.recap = ''; return s
      case 'q': { if (!on('join') || !k) return s; const n = lim(s.q[k] + d, 0, 5); if (cnt(s.q) - s.q[k] + n > 0) s.q[k] = n; return s }
      case 'pay': if (on('join')) s.pay = v; return s
      case 'gap': if (on('gap') && ['drop', 'absorb', 'void'].includes(v)) s.gap = v; return s
      case 'low': if (on('open')) s.low = v; return s
      case 'pl': if (on('hostopen')) s.pl = v; return s
      case 'rf': if (on('claim')) s.rf = v; return s
      case 'link': if (on('share')) { s.sh = 'link'; return finish(s, 'share') } return s
      case 'nopay': if (on('pay')) { s.nopay = true; return finish(s, 'pay') } return s
      case 'ask': if (on('short') && !s.ask) { s.ask = 'try'; s.view = 'home'; s.sub = 0; s.last = null } return s
      case 'fate': { const f = fork(s0); return f && f.opts.some(([x]) => x === v) ? choose(s0, v) : s }
      case 'sup': { if (!on('reply') || !k) return s; const n = lim(s.sup[k] + d, 0, canGive(s, k)); if (s.sup.a + s.sup.b - s.sup[k] + n > 0) s.sup[k] = n; return s }
      case 'adjust': if (on('receive')) s.adjust = true; return s
      case 'good': if (on('receive') && k) s.good[k] = lim(s.good[k] + d, Math.ceil(arrive(s, k) / 2), arrive(s, k)); return s
      case 'star': s.stars = Number(v); return s
      case 'copy': s.copied = v; return s
      case 'miss': if (on('fetch')) s.sub = 1; return s
      case 'mk': if (on('fetch')) s.mk = v; return s
      case 'cx': if (on('cancelreq')) { s.cx = v; return finish(s, 'cancelreq') } return s
      case 'do': if (on('fetch') && s.sub === 1) s.miss = true; return turn ? finish(s, b.id) : s
      case 'continue': s.view = turn ? 'task' : 'home'; s.sub = 0; return s
      case 'auto':
        if (!b) return s
        if (b.role === 'fate') return choose(s0, b.def)
        if (b.id === 'redeem') s.k = 9
        if (b.id === 'fetch' && s.ev.e_fetch === 'miss') s.miss = true
        s.done[b.id] = true; s.last = null; s.view = 'home'; s.sub = 0; s.adjust = false; return s
    }
    return s
  }
  /* 輪到回覆與點收時，先帶好預設值：照分岔選的結果 */
  const prep = (s) => {
    const b = cur(s); s = { ...s }
    if (b && b.id === 'reply' && !s.sup) s.sup = { a: canGive(s, 'a'), b: canGive(s, 'b') }
    if (b && b.id === 'receive' && !s.good) s.good = { a: arrive(s, 'a'), b: Math.max(0, arrive(s, 'b') - (s.ev.e_dmg === 'melt' ? P.b.box : 0)), c: Math.max(0, arrive(s, 'c') - (s.ev.e_dmg === 'crush' ? CRUSH : 0)) }
    return s
  }
  const step = (s, a, v) => { let x = prep({ ...act(s, a, v) }), b; while ((b = cur(x)) && b.role === 'fate' && !x.all && !asks(x, b)) x = prep({ ...choose(x, b.def) }); return x }
  const start = (role) => { let s = prep(fresh(role)); const first = { hq: 'open', host: 'hostopen', cust: 'join', sup: 'e_stock' }[role]; while (cur(s) && cur(s).id !== first) s = step(s, 'auto'); return s }
  return { KS, P, HOSTS, HK, ORD, BEATS, SHORTPAY, moq, stk, voided, reach, gone, yaLeft, claimed, fork, money, sum, each, fresh, start, step, cur, plan, finished, clock, me, orders, off, atClose, formed, unformed, lineAll, demand, base, joined, need, boxes, arrive, good, lack, anyLack, table, given, amt, cnt, plus, hostGoods, losses, mine, myLine, banks, refunds, yaGoods, claimQ, queue, rest, packed, took, cashers, cashOf, hostPay, paidQ, canGive, supPay, ledger }
})
