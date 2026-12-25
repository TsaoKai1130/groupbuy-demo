/* 示範用流程引擎：純函式，不連任何系統。所有人名、店名、帳號都是虛構的。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory()
  else root.Engine = factory()
})(typeof self !== 'undefined' ? self : this, function () {
  const P = { price: 590, cost: 380, share: 50, moq: 10, name: '香草豬肋排', unit: '片' }
  const OTHERS = [
    { n: '阿芬', q: 2, pay: 'bank', t: '30217' }, { n: '志明', q: 1, pay: 'bank', t: '58840' }, { n: '美玲', q: 1, pay: 'bank', t: '11962' },
    { n: '小魚媽', q: 1, pay: 'cash' }, { n: '佳佳', q: 1, pay: 'cash' }, { n: '老張', q: 1, pay: 'cash' }, { n: '雅婷', q: 1, pay: 'cash' }, { n: '阿國', q: 1, pay: 'cash' },
  ]
  const BASE = OTHERS.reduce((a, o) => a + o.q, 0)
  const ROLES = {
    hq: { n: '總部', who: '你是好日子團購的老闆', job: '開團、叫貨、管錢' },
    host: { n: '團主', who: '你是社區團主小慧', job: '分享給鄰居、發貨收錢' },
    cust: { n: '顧客', who: '你是鄰居小安', job: '看到好吃的，跟團' },
    sup: { n: '供應商', who: '你是山頂牧場', job: '回覆叫貨、出貨' },
  }
  const money = (n) => Number(n).toLocaleString('en-US')
  const fresh = (role, scn) => ({ role: role || 'hq', scn: scn || 'ok', done: {}, view: 'home', sub: 0, last: null, q: 1, pay: 'cash', gap: 'paid', sup: null, got: null, adjust: false, sheet: null, stars: 0, copied: '', find: 'qr', recap: '' })

  /* ---------- 帳與貨 ---------- */
  const total = (s) => BASE + (s.done.join ? s.q : 0)
  const orders = (s) => {
    const l = OTHERS.map((o) => ({ ...o }))
    if (s.done.join) l.push({ n: '小安', q: s.q, pay: s.pay, t: '12345', me: true })
    if (s.scn === 'unpaid') l.forEach((o) => { if (o.n === '志明') o.late = true })
    return l
  }
  const active = (s) => orders(s).filter((o) => !(o.late && s.done.gap))
  const orderQty = (s) => {
    const d = active(s).reduce((a, o) => a + o.q, 0)
    return s.done.gap && s.gap === 'absorb' ? d + 1 : d
  }
  /* 供應商還沒按回覆、總部還沒按點收之前，帳都用叫貨片數算，不提早洩漏 */
  const received = (s) => (s.done.receive ? s.got : s.done.reply ? s.sup : orderQty(s))
  const demand = (s) => active(s).reduce((a, o) => a + o.q, 0)
  /* 不夠分時照跟團先後，先跟的先拿到（決策紀錄 S6A 第 3、4 點） */
  const alloc = (s) => {
    let left = received(s)
    return active(s).map((o) => { const g = Math.min(left, o.q); left -= g; return { ...o, g } })
  }
  const lost = (s) => alloc(s).filter((o) => o.g < o.q)
  const mine = (s) => { const m = alloc(s).find((o) => o.me); return m ? m.g : 0 }
  const delivered = (s) => alloc(s).reduce((a, o) => a + o.g, 0)
  const sum = (l, f) => l.reduce((a, o) => a + f(o), 0)
  const banks = (s) => orders(s).filter((o) => o.pay === 'bank' && !o.late)
  /* 要退的人：整團取消，或匯了款卻沒分到 */
  const refunds = (s) => (dead(s) ? banks(s).map((o) => ({ ...o, back: o.q * P.price })) : s.done.short ? lost(s).filter((o) => o.pay === 'bank').map((o) => ({ ...o, back: (o.q - o.g) * P.price })) : [])
  const cashDue = (s) => sum(alloc(s).filter((o) => o.pay === 'cash'), (o) => o.g * P.price)
  const ledger = (s) => {
    if (s.gap === 'cancel' && s.done.gap) { const b = sum(banks(s), (o) => o.q * P.price); return { bank: b, cash: 0, refund: b, paid: 0, sup: 0, host: 0, hq: 0, inQty: 0, outQty: 0, keep: 0 } }
    const bank = sum(banks(s), (o) => o.q * P.price)
    const paid = delivered(s) * P.price
    const cash = cashDue(s)
    const refund = bank - (paid - cash)
    const sup = received(s) * P.cost
    const host = delivered(s) * P.share
    return { bank, cash, refund, paid, sup, host, hq: paid - sup - host, inQty: received(s), outQty: delivered(s), keep: received(s) - delivered(s) }
  }

  /* ---------- 接力順序 ---------- */
  const dead = (s) => !!(s.done.gap && s.gap === 'cancel')
  const BEATS = [
    { id: 'open', role: 'hq', t: '開團', at: [0, '10:00'] },
    { id: 'hostopen', role: 'host', t: '選取貨地點', at: [0, '10:30'] },
    { id: 'share', role: 'host', t: '分享到群組', at: [0, '10:35'] },
    { id: 'join', role: 'cust', t: '跟團', at: [0, '12:20'] },
    { id: 'close', role: 'hq', t: '結團', at: [1, '20:05'] },
    { id: 'pay', role: 'cust', t: '匯款', at: [1, '20:40'], when: (s) => s.pay === 'bank' },
    { id: 'check', role: 'hq', t: '核對匯款', at: [2, '09:30'] },
    { id: 'gap', role: 'hq', t: '處理沒付款的', at: [4, '09:00'], when: (s) => s.scn === 'unpaid' },
    { id: 'refundc', role: 'hq', t: '退款', at: [4, '09:20'], when: (s) => dead(s) && refunds(s).length > 0 },
    { id: 'order', role: 'hq', t: '叫貨', at: [2, '09:40'] },
    { id: 'reply', role: 'sup', t: '回覆數量', at: [2, '10:20'] },
    { id: 'ship', role: 'sup', t: '出貨', at: [3, '08:00'] },
    { id: 'receive', role: 'hq', t: '點收', at: [4, '14:00'] },
    { id: 'short', role: 'hq', t: '分配不夠的貨', at: [4, '14:20'], when: (s) => s.done.receive && received(s) < demand(s) },
    { id: 'refund', role: 'hq', t: '退款', at: [4, '14:40'], when: (s) => s.done.short && refunds(s).length > 0 },
    { id: 'hand', role: 'hq', t: '交給團主', at: [4, '15:00'] },
    { id: 'fetch', role: 'host', t: '領貨', at: [4, '17:00'] },
    { id: 'ready', role: 'host', t: '通知取貨', at: [4, '17:30'] },
    { id: 'show', role: 'cust', t: '去取貨', at: [4, '18:10'], when: (s) => mine(s) > 0 },
    { id: 'redeem', role: 'host', t: '發貨收錢', at: [4, '18:12'] },
    { id: 'remit', role: 'host', t: '匯回現金', at: [5, '10:00'], when: (s) => cashDue(s) > 0 },
    { id: 'remitok', role: 'hq', t: '確認現金', at: [5, '11:00'], when: (s) => cashDue(s) > 0 },
    { id: 'payout', role: 'hq', t: '付款結清', at: [9, '10:00'] },
  ]
  const idx = (id) => BEATS.findIndex((b) => b.id === id)
  const live = (s, b) => !(dead(s) && idx(b.id) > idx('refundc')) && (!b.when || b.when(s))
  const cur = (s) => BEATS.find((b) => !s.done[b.id] && live(s, b)) || null
  const plan = (s) => BEATS.filter((b) => s.done[b.id] || live(s, b))
  const left = (s, role) => BEATS.filter((b) => b.role === role && !s.done[b.id] && live(s, b))
  /* 顧客選付現時，還沒走到的「去取貨」也要算進剩下的事 */
  const finished = (s, role) => left(s, role).length === 0
  const DAY = ['週六', '週日', '週一', '週二', '週三', '週四', '週五']
  const shift = (s, i) => (s.scn === 'unpaid' && i > idx('refundc') ? 2 : 0)
  const day = (d) => DAY[d % 7]
  const clock = (s) => {
    /* 剛做完的畫面，時間停在做完那一刻 */
    const b = (s.view === 'result' && s.last && BEATS[idx(s.last)]) || cur(s) || BEATS[idx(dead(s) ? 'refundc' : 'payout')]
    const i = idx(b.id)
    if (b.id === 'payout') return '月底'
    return `${day(b.at[0] + shift(s, i))} ${b.at[1]}`
  }
  const remitDay = (s) => day(5 + (s.scn === 'unpaid' ? 2 : 0))
  const arriveDay = (s) => day(4 + (s.scn === 'unpaid' ? 2 : 0))

  /* ---------- 動作 ---------- */
  const clone = (s) => ({ ...s, done: { ...s.done } })
  const finish = (s, id) => { s.done[id] = true; s.last = id; s.view = 'result'; s.sub = 0; s.adjust = false; s.copied = ''; s.recap = ''
    /* 顧客給團主看取貨碼，團主當場就發貨 */
    if (id === 'show' && s.role === 'cust') s.done.redeem = true
    return s }
  function act(s0, a, v) {
    const s = clone(s0); const b = cur(s)
    const mineTurn = b && b.role === s.role
    switch (a) {
      case 'go': if (mineTurn) { s.view = 'task'; s.sub = 0 } return s
      case 'home': s.view = 'home'; s.sub = 0; s.sheet = null; s.adjust = false; return s
      case 'back': if (s.view === 'task' && s.sub > 0) s.sub = b && b.id === 'redeem' && s.find === 'qr' ? 0 : s.sub - 1; else s.view = 'home'; return s
      case 'next': if (mineTurn && s.view === 'task') s.sub++; return s
      case 'find': s.find = v; s.sub = v === 'qr' ? 2 : 1; return s
      case 'recap': s.recap = v; return s
      case 'sheet': s.sheet = v; return s
      case 'closesheet': s.sheet = null; return s
      case 'role': s.role = v; s.view = 'home'; s.sub = 0; s.sheet = null; s.adjust = false; s.recap = ''; return s
      case 'q': s.q = Math.max(1, Math.min(5, s.q + Number(v))); return s
      case 'pay': s.pay = v; return s
      case 'gap': s.gap = v; return s
      case 'sup': { const m = orderQty(s); const c = s.sup == null ? (s.scn === 'short' ? m - 2 : m) : s.sup; s.sup = Math.max(1, Math.min(m, c + Number(v))); return s }
      case 'adjust': s.adjust = true; if (s.got == null) s.got = s.sup; return s
      case 'got': s.got = Math.max(1, Math.min(s.sup, (s.got == null ? s.sup : s.got) + Number(v))); return s
      case 'star': s.stars = Number(v); return s
      case 'copy': s.copied = v; return s
      case 'do': return mineTurn ? finish(s, b.id) : s
      case 'continue': { s.view = mineTurn ? 'task' : 'home'; s.sub = 0; return s }
      case 'auto': { /* 幫別人走一棒，照最一般的做法 */
        if (!b) return s
        if (b.id === 'reply' && s.sup == null) s.sup = s.scn === 'short' ? orderQty(s) - 2 : orderQty(s)
        if (b.id === 'receive' && s.got == null) s.got = s.sup
        s.done[b.id] = true; s.last = null; s.view = 'home'; s.sub = 0; return s
      }
    }
    return s
  }
  /* 進入回覆與點收畫面時要有預設值 */
  const prep = (s) => {
    const b = cur(s)
    if (b && b.id === 'reply' && s.sup == null) s.sup = s.scn === 'short' ? orderQty(s) - 2 : orderQty(s)
    if (b && b.id === 'receive' && s.got == null) s.got = s.sup
    return s
  }
  const start = (role, scn) => {
    let s = fresh(role, scn)
    /* 特殊情況直接從出狀況前一刻開始，不用從頭再按一輪 */
    const first = role === 'hq' && scn === 'short' ? 'receive' : role === 'hq' && scn === 'unpaid' ? 'check' : { hq: 'open', host: 'hostopen', cust: 'join', sup: 'reply' }[role]
    while (cur(s) && cur(s).id !== first) s = act(s, 'auto')
    return prep(s)
  }
  const step = (s, a, v) => prep(act(s, a, v))
  return { P, OTHERS, BASE, ROLES, BEATS, money, fresh, start, step, cur, plan, left, finished, live, total, orders, active, demand, refunds, orderQty, received, alloc, lost, mine, delivered, banks, cashDue, ledger, dead, clock, day, remitDay, arriveDay, idx }
})
