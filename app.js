/* 示範外框：歡迎頁、身份切換、快轉、我卡住了、評分。系統畫面由 views.js 產生。 */
(() => {
  const E = window.Engine, V = window.Views
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSepZ8vZAao6g5Do-R8T9xiNvO5bO7Ow8DPNO2eBgpFSKa0-6w/formResponse'
  const F = { role: 2014607381, next: 1735335789, easy: 1165727102, look: 1648761409, want: 1625452783, fin: 814108822, stuck: 133769194, say: 295201165, about: 1040477725, log: 1349589099 }
  const $ = (q, r) => (r || document).querySelector(q)
  const $$ = (q, r) => [...(r || document).querySelectorAll(q)]
  const RN = { hq: '總部', host: '團主', cust: '顧客', sup: '供應商' }
  const ORDER = ['cust', 'host', 'hq', 'sup']
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const TEST = new URLSearchParams(location.search).has('test') || !!window.DEMO_NO_SEND
  const ICON = {
    hq: '<path d="M10 26v26h44V26"/><path class="f" d="M12 12h40l6 14a7 7 0 0 1-13 2 7 7 0 0 1-13 0 7 7 0 0 1-13 0 7 7 0 0 1-13-2z"/><path d="M27 52V38h11v14"/>',
    host: '<path class="f" d="M12 27h10l24-13v36L22 38H12z"/><path d="M18 38l4 14h7l-4-13M52 26c3 3 3 9 0 12"/>',
    cust: '<path class="f" d="M13 22h38l4 32H9z"/><path d="M22 28v-8a10 10 0 0 1 20 0v8"/>',
    sup: '<path class="f" d="M6 16h32v28H6z"/><path d="M38 25h11l9 10v9H38z"/><circle class="w" cx="18" cy="46" r="6"/><circle class="w" cx="47" cy="46" r="6"/>',
  }
  const icon = (r) => `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true">${ICON[r]}</svg>`
  const LINE = { cust: '看到好吃的，跟團、取貨', host: '揪鄰居、發貨、收錢', hq: '你是老闆：開團、叫貨、管錢', sup: '收到叫貨單，回覆、出貨' }

  const SCN = { ok: '示範時間', short: '這一局：貨會不夠', unpaid: '這一局：有人沒付錢' }
  /* 直接跳到那一刻，按鈕先說清楚會跳去哪 */
  const JUMP = { hostopen: '跳到總部開了新團', join: '跳到小慧分享新團', close: '跳到收單時間到', pay: '跳到要付款的時候', check: '跳到大家匯完款', gap: '跳到付款期限過了', order: '跳到要叫貨的時候', reply: '跳到叫貨單傳來', receive: '跳到貨送到那天', fetch: '跳到可以領貨那天', show: '跳到可以取貨那天', redeem: '跳到鄰居來拿貨', remitok: '跳到小慧匯回現金', payout: '跳到月底付款' }
  let s = null, busy = false
  const met = new Set()
  /* 只記操作，不記任何輸入內容 */
  const T0 = Date.now()
  const log = { id: Math.random().toString(36).slice(2, 8), from: '', roles: {}, miss: [], stuck: [], slow: {}, moves: 0, scn: 'ok', sent: false, t: 0 }
  const seen = []
  let at = '', atT = Date.now()
  const mark = () => {
    const b = E.cur(s); const k = b && b.role === s.role && s.view === 'task' ? b.t : ''
    if (k !== at) { if (at) log.slow[at] = (log.slow[at] || 0) + Math.round((Date.now() - atT) / 1000); at = k; atT = Date.now(); if (k && !seen.includes(k)) seen.push(k) }
    const r = log.roles[s.role] || (log.roles[s.role] = { fin: 0 })
    if (E.finished(s, s.role) || !E.cur(s)) r.fin = 1
  }

  /* ---------- 畫面 ---------- */
  const app = $('#app'), stage = $('#stage'), coach = $('#coach')
  /* 清單下面還有東西時，底部淡出提示可以往下滑 */
  const cut = () => { const b = $('.sheet .scroll', app); if (b) b.classList.toggle('cut', b.scrollTop + b.clientHeight < b.scrollHeight - 6) }
  app.addEventListener('scroll', cut, true)
  function paint(focus) {
    document.body.dataset.role = s.role
    const keep = app.scrollTop
    app.innerHTML = V.render(s)
    app.dataset.view = s.view
    app.scrollTop = focus ? 0 : keep
    $('#clock').textContent = E.clock(s); $('#scn').textContent = SCN[s.scn]; $('#scn').classList.toggle('on', s.scn !== 'ok')
    const c = E.cur(s)
    $$('#tabs button').forEach((b) => { b.setAttribute('aria-selected', b.dataset.role === s.role); b.classList.toggle('turn', !!c && c.role === b.dataset.role) })
    drawCoach(); drawSide(); mark()
    const nowLi = $('.sheet .legs .now', app); if (nowLi) { const b = $('.sheet .scroll', app); b.scrollTop = nowLi.offsetTop - b.offsetTop - 90 }
    cut()
    if (focus) { const h = $('h1[tabindex],h2[tabindex]', $('.panel', app) || app); if (h) h.focus({ preventScroll: true }) }
  }
  const nextMine = () => { let x = s, g = 0; while (E.cur(x) && E.cur(x).role !== s.role && g++ < 40) x = E.step(x, 'auto'); return E.cur(x) }
  function drawCoach() {
    coach.className = ''
    const c = E.cur(s); const mine = c && c.role === s.role; const fin = E.finished(s, s.role)
    if (busy) { coach.innerHTML = '<p class="run">其他人正在接力…</p>'; return }
    if (s.view === 'result') { coach.innerHTML = '<p><b>這一步完成了</b></p>'; return }
    if (mine) { coach.innerHTML = `<p><b>輪到你</b>${log.moves < 2 ? '照你覺得對的按就好' : ''}</p><button data-c="stuck">我卡住了</button>`; return }
    if (!c) { coach.innerHTML = `<p><b>整檔團走完了</b></p><button data-c="other">換個玩法</button><button class="hot" data-c="rate">告訴我們好不好用</button>`; coach.className = 'tall'; return }
    if (fin && !(s.role === 'cust' && !s.done.redeem)) { coach.innerHTML = `<p><b>你的部分走完了</b></p><button data-c="ff">看後面怎麼收尾</button><button class="hot" data-c="rate">告訴我們好不好用</button>`; coach.className = 'tall'; return }
    const nx = nextMine()
    coach.innerHTML = `<p>這段是${RN[c.role]}的事，你不用做</p><button data-c="take">看${RN[c.role]}怎麼做</button><button class="hot" data-c="ff">${(nx && JUMP[nx.id]) || '看後來怎麼了'}</button>`; coach.className = 'tall wait'
  }
  function drawSide() {
    const c = E.cur(s)
    $('#legs').innerHTML = E.plan(s).map((b) => `<li class="${s.done[b.id] ? 'on' : c && c.id === b.id ? 'now' : ''}" data-r="${b.role}">${icon(b.role)}<span>${b.t}</span></li>`).join('')
    const n = $('#legs .now'); if (n) n.parentNode.scrollTop = n.offsetTop - 160
    
  }
  function doAct(a, v, el) {
    if (busy) return
    const before = s.view + s.sub + s.sheet + (E.cur(s) || {}).id
    if (a === 'copy') { const t = v === 'acct' ? '000-0000-0000' : ''; if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {}) }
    log.moves++
    s = E.step(s, a, v)
    const moved = before !== s.view + s.sub + s.sheet + (E.cur(s) || {}).id
    /* 只有數字變動時不要整頁重來，焦點留在原本的按鈕 */
    paint(moved)
    if (!moved && el) { const same = $$(`[data-act="${a}"]`, app).find((x) => x.dataset.v === el.dataset.v && !x.disabled); if (same) same.focus({ preventScroll: true }) }
  }
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]')
    if (b) { if (!b.disabled) doAct(b.dataset.act, b.dataset.v, b); return }
    if (busy) return
    const w = e.target.closest('.row,li,h1,h2,h3,p,.photo,.hero,.item,.fake,.tail,.scan,.code') || e.target
    if (log.miss.length < 30) log.miss.push(`${(E.cur(s) || {}).t || '結束'}/${(w.textContent || w.getAttribute('aria-label') || '空白').trim().slice(0, 10)}`)
  })
  app.addEventListener('keydown', (e) => { if (e.key === 'Escape' && s.sheet) doAct('closesheet') })

  function toast(t) { const d = $('#toast'); d.textContent = t; d.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => d.classList.remove('on'), 2600) }
  function stuck() {
    log.stuck.push(`${E.cur(s).t}/${s.view === 'home' ? '首頁' : `第${s.sub + 1}頁`}`)
    if (s.sheet) { s = E.step(s, 'closesheet'); paint(true) }
    const b = $('[data-primary]', app); if (!b) return
    b.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
    b.classList.remove('hint'); void b.offsetWidth; b.classList.add('hint')
    toast(`按這個：「${b.textContent.trim()}」`)
  }
  /* 快轉：一棒一棒演給你看，直到輪到自己 */
  async function forward(all) {
    if (busy) return
    busy = true
    const r = $('#relay'); r.innerHTML = '<h2>接力中</h2><ol></ol>'; r.hidden = false; drawCoach()
    const wait = (ms) => new Promise((k) => setTimeout(k, calm || TEST ? 20 : ms))
    let n = 0; const ids = []
    for (;;) {
      const c = E.cur(s); if (!c) break
      if (c.role === s.role && !all) break
      if (s.role === 'cust' && s.done.redeem && !all && n) break
      const li = document.createElement('li'); li.dataset.r = c.role; li.innerHTML = `${icon(c.role)}<span><b>${V.NAME[c.role]}</b>${c.t}</span>`
      $('ol', r).append(li); li.scrollIntoView({ block: 'nearest' }); await wait(620); li.classList.add('on'); await wait(180)
      ids.push(c.id); s = E.step(s, 'auto'); drawSide(); n++
    }
    s = E.step(s, 'recap', V.news(s, ids))
    await wait(420); r.hidden = true; busy = false; paint(true)
  }
  coach.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b || busy) return
    const k = b.dataset.c
    if (k === 'stuck') stuck()
    if (k === 'ff') forward(E.finished(s, s.role))
    if (k === 'take') role(E.cur(s).role)
    if (k === 'rate') openRate()
    if (k === 'other') { $('#again').hidden = false; $('#again h2').focus() }
  })
  const hello = (r) => { if (met.has(r)) return; met.add(r); s = E.step(s, 'recap', V.INTRO[r]) }
  function role(r) { if (busy || r === s.role) return; s = E.step(s, 'role', r); hello(r); paint(true) }
  $('#tabs').innerHTML = ORDER.map((r) => `<button role="tab" data-role="${r}" aria-label="切換成${RN[r]}">${icon(r)}<span>${RN[r]}</span></button>`).join('')
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) role(b.dataset.role) })

  /* ---------- 開始 ---------- */
  function show(id) { const go = !!(s && E.cur(s)); $('#resume').hidden = $('#fresh').hidden = !go; if (go) $('#resume').textContent = `接著剛才的（${RN[s.role]}）`; ['welcome', 'stage', 'rate', 'thanks'].forEach((x) => { $(`#${x}`).hidden = x !== id }); document.body.dataset.at = id; window.scrollTo(0, 0) }
  function begin(r, scn) {
    s = E.start(r, scn); log.scn = scn || 'ok'; if (!log.from) log.from = r
    met.clear(); hello(r)
    if (r === 'hq' && scn === 'short') s = E.step(s, 'recap', '前情：大家訂了 10 片，你也叫了 10 片。今天貨送到了。')
    if (r === 'hq' && scn === 'unpaid') s = E.step(s, 'recap', '前情：10 片成團了，要匯款的人陸續說匯好了。')
    $('#again').hidden = true; show('stage'); paint(true)
  }
  $('#pick').innerHTML = ORDER.map((r) => `<button data-role="${r}">${icon(r)}<span><b>${RN[r]}${r === 'cust' ? '<em>第一次玩選這個</em>' : ''}</b>${LINE[r]}</span><svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')
  $('#pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) begin(b.dataset.role) })
  $('#resume').addEventListener('click', () => { show('stage'); paint(true) })
  $('#toRate').addEventListener('click', () => openRate())
  $('#toHome').addEventListener('click', () => { if (!busy) show('welcome') })
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-new]'); if (!b) return; const [r, c] = b.dataset.new.split('/'); begin(r === 'me' ? (s ? s.role : 'hq') : r, c) })
  $('#again').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) $('#again').hidden = true })

  /* ---------- 評分 ---------- */
  const ans = {}; const stucks = new Set()
  const Q = [['next', '每一步，你知道接下來要按哪裡嗎？', '完全不知道', '一直都知道'], ['easy', '用起來順不順手？', '很卡', '很順'], ['look', '畫面好不好看？', '不好看', '很好看']]
  function openRate() {
    if (busy) return
    if (s) mark()
    const fin = Object.values(log.roles).some((r) => r.fin)
    $('#qs').innerHTML = Q.map(([k, t, a, b]) => `<fieldset data-k="${k}"><legend>${t}</legend><div class="five">${[1, 2, 3, 4, 5].map((i) => `<button type="button" role="radio" aria-checked="${ans[k] === i}" data-n="${i}" aria-label="${i} 分">${i}</button>`).join('')}</div><p class="ends"><span>${a}</span><span>${b}</span></p></fieldset>`).join('')
      + `<fieldset data-k="want"><legend>真的有這個系統，你會想用嗎？</legend><div class="chips">${['會', '可能會', '不會'].map((x) => `<button type="button" role="radio" aria-checked="${ans.want === x}" data-x="${x}">${x}</button>`).join('')}</div></fieldset>`
      + (seen.length ? `<fieldset data-k="stuck"><legend>哪一步讓你停下來想？<small>可以選好幾個，沒有就不用選</small></legend><div class="chips">${seen.map((x) => `<button type="button" aria-pressed="${stucks.has(x)}" data-x="${x}">${x}</button>`).join('')}</div></fieldset>` : '')
    $('#fin').textContent = fin ? '' : '還沒走完也可以評分。'
    $('#err').textContent = ''
    show('rate'); $('#rate h1').focus()
  }
  $('#rate').addEventListener('click', (e) => {
    const b = e.target.closest('fieldset button'); if (!b) return
    const k = b.closest('fieldset').dataset.k
    if (k === 'stuck') { const on = !stucks.has(b.dataset.x); on ? stucks.add(b.dataset.x) : stucks.delete(b.dataset.x); b.setAttribute('aria-pressed', on); return }
    ans[k] = b.dataset.n ? Number(b.dataset.n) : b.dataset.x
    $$('button', b.closest('fieldset')).forEach((x) => x.setAttribute('aria-checked', x === b))
    b.closest('fieldset').classList.remove('need'); $('#err').textContent = ''
  })
  const record = () => { log.t = Math.round((Date.now() - T0) / 1000); return JSON.stringify({ v: 1, id: log.id, sec: log.t, from: log.from, roles: Object.fromEntries(Object.entries(log.roles).map(([k, r]) => [k, r.fin])), scn: log.scn, moves: log.moves, stuck: log.stuck, miss: log.miss, slow: log.slow, w: innerWidth }) }
  function payload(done) {
    const p = new URLSearchParams(); const put = (k, v) => { if (v !== '' && v != null) p.set(`entry.${F[k]}`, String(v)) }
    put('role', Object.keys(log.roles).map((r) => RN[r]).join('、'))
    ;['next', 'easy', 'look', 'want'].forEach((k) => put(k, ans[k]))
    put('fin', Object.values(log.roles).some((r) => r.fin) ? '走完' : '沒走完')
    put('stuck', [...stucks].join('、')); put('say', done ? $('#say').value.trim() : '')
    put('about', done ? [$('#age').value, $('#exp').value, $('#nick').value.trim()].filter(Boolean).join('｜') : '中途離開')
    put('log', record())
    return p
  }
  $('#send').addEventListener('click', async () => {
    const miss = ['next', 'easy', 'look', 'want'].filter((k) => !ans[k])
    if (miss.length) { $$('#qs fieldset').forEach((f) => f.classList.toggle('need', miss.includes(f.dataset.k))); $('#err').textContent = `還有 ${miss.length} 題沒選，已經幫你標起來。`; $('.need').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return }
    const btn = $('#send'); btn.disabled = true; btn.textContent = '送出中…'
    try {
      const p = payload(true); window.__last = p.toString()
      if (!TEST) await fetch(FORM, { method: 'POST', mode: 'no-cors', credentials: 'omit', body: p, keepalive: true })
      log.sent = true; show('thanks'); $('#thanks h1').focus()
    } catch (_) { $('#err').textContent = '網路好像斷了，沒有送出去。你選的都還在，再按一次就好。' }
    btn.disabled = false; btn.textContent = '送出評分'
  })
  $('#backPlay').addEventListener('click', () => { if (s) { show('stage'); paint(true) } else show('welcome') })
  $('#share').addEventListener('click', async () => {
    const d = { title: '玩一次完整的團購', text: '幫忙試玩這個團購系統，大概三分鐘，免登入。', url: location.origin + location.pathname }
    try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); toast('網址複製好了，貼給朋友就可以') } } catch (_) {}
  })
  /* 中途關掉：只送走到哪裡，歡迎頁有先說明 */
  addEventListener('pagehide', () => { if (log.sent || TEST || !s || log.moves < 2) return; log.sent = true; mark(); navigator.sendBeacon && navigator.sendBeacon(FORM, payload(false)) })
  addEventListener('pageshow', (e) => { if (e.persisted) log.sent = false })

  window.__demo = { get s() { return s }, begin, log }
  const want = new URLSearchParams(location.search).get('role')
  if (want && RN[want]) begin(want, new URLSearchParams(location.search).get('scn') || 'ok'); else show('welcome')
})()
