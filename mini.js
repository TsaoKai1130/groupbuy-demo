/* 其他功能的小段落：共用的流程引擎和畫面外框。每一段只描述內容，寫在 chapters.js。純函式，不連任何系統。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./views.js'))
  else root.Mini = factory(root.Views)
})(typeof self !== 'undefined' ? self : this, function (V0) {
  const U = V0.ui
  const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  function make(C) {
    const BEATS = C.beats
    const by = (id) => BEATS.find((b) => b.id === id)
    const live = (s, b) => !b.when || !!b.when(s)
    const cur = (s) => BEATS.find((b) => !s.done[b.id] && live(s, b)) || null
    const plan = (s) => BEATS.filter((b) => s.done[b.id] || live(s, b))
    const finished = (s, role) => !BEATS.some((b) => b.role === role && !s.done[b.id] && live(s, b))
    const clock = (s) => ((s.view === 'result' && s.last && by(s.last)) || cur(s) || BEATS[BEATS.length - 1]).at
    const fresh = (role) => ({ ch: C.id, role: role || C.roles[0], done: {}, view: 'home', sub: 0, k: 0, last: null, sheet: null, recap: '', adjust: false, copied: '', ...C.init() })
    const deep = (x) => (x && typeof x === 'object' ? (Array.isArray(x) ? x.map(deep) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)]))) : x)
    const finish = (s, b) => { if (b.fin) b.fin(s); s.done[b.id] = true; s.last = b.id; s.view = 'result'; s.sub = 0; s.copied = ''; s.recap = ''; return s }
    function step(s0, a, v) {
      const s = deep(s0); const b = cur(s); const turn = !!b && b.role === s.role; const on = turn && s.view === 'task'
      switch (a) {
        case 'go': if (turn) { s.view = 'task'; s.sub = 0; if (b.enter) b.enter(s) } return s
        case 'home': s.view = 'home'; s.sub = 0; s.sheet = null; return s
        case 'back': if (s.view === 'task' && s.sub > 0) s.sub--; else s.view = 'home'; return s
        case 'next': if (on && s.sub < (b.subs || 1) - 1) s.sub++; return s
        case 'sheet': s.sheet = v; return s
        case 'closesheet': s.sheet = null; return s
        case 'recap': s.recap = v; return s
        case 'copy': s.copied = v; return s
        case 'role': if (C.roles.includes(v)) { s.role = v; s.view = 'home'; s.sub = 0; s.sheet = null; s.recap = '' } return s
        case 'continue': s.view = turn ? 'task' : 'home'; s.sub = 0; if (turn && b.enter) b.enter(s); return s
        /* 選一個 */
        case 'set': { if (!on || !v) return s; const [k, x] = v.split('='); if (b.set && b.set[k] && b.set[k].includes(x)) s[k] = x; return s }
        /* 加減 */
        case 'num': { if (!on || !v) return s; const k = v.slice(0, -1); const r = b.num && b.num[k] && b.num[k](s); if (r) { const [lo, hi, st] = r; s[k] = lim(s[k] + (v.endsWith('+') ? 1 : -1) * (st || 1), lo, hi) } return s }
        case 'do': return on ? finish(s, b) : s
        case 'auto': { if (!b) return s; if (b.enter) b.enter(s); if (b.auto) b.auto(s); if (b.fin) b.fin(s); s.done[b.id] = true; s.last = null; s.view = 'home'; s.sub = 0; return s }
      }
      if (on && b.acts && b.acts[a]) return b.acts[a](s, v) === 'done' ? finish(s, b) : s
      return s
    }
    const start = (role) => { let s = fresh(role); const f = (C.from && C.from[role]) || (BEATS.find((b) => b.role === s.role) || BEATS[0]).id; let g = 0; while (cur(s) && cur(s).id !== f && g++ < 40) s = step(s, 'auto'); return s }

    const { page, big, I } = U
    function home(s) {
      const b = cur(s), r = s.role
      const top = `<header class="top"><h1 tabindex="-1">${C.title[r]}</h1></header>` + (s.recap ? `<p class="recap">${s.recap}</p>` : '')
      const th = (C.thing && C.thing[r] && C.thing[r](s)) || ''
      const ms = (C.sheets || []).filter((x) => x.role === r && (!x.when || x.when(s)))
      const more = ms.length ? `<div class="more"><h3>想看別的？</h3>${ms.map((x) => `<button data-act="sheet" data-v="${x.id}">${x.t}${I.go}</button>`).join('')}</div>` : ''
      if (b && b.role === r) { const [t, d, btn] = b.now(s); return `${top}<section class="now"><p class="eye">現在先做這件</p><h2>${t}</h2><p>${d}</p>${big(btn, 'go')}</section>${th}${more}` }
      if (!b) { const [t, d, x] = C.end[r](s); return `${top}<section class="fin"><p class="eye">全部完成</p><h2>${t}</h2><p class="sub">${d}</p>${x || ''}</section>${more}` }
      const [t, d] = (C.wait && C.wait(s, b)) || [`在等${b.w}`, '你可以先去忙，輪到你的時候會放在這裡。']
      return `${top}<section class="wait"><p class="eye">${finished(s, r) ? '你的部分完成了' : '現在沒有要你做的事'}</p><h2>${t}</h2><p>${d}</p></section>${th}${more}`
    }
    function result(s) {
      const [t, d, l] = by(s.last).res(s); const b = cur(s); const same = b && b.role === s.role
      const nx = !b ? '' : same ? `<p class="nx"><small>接下來，${b.at}</small>${b.now(s)[0]}<span>${b.now(s)[1]}</span></p>` : `<p class="nx"><small>接下來換別人，你不用做</small>${C.names[b.role]}：${b.t}</p>`
      return `<div class="res"><div class="seal">${I.ok}</div><h2 tabindex="-1">${t}</h2><p>${d}</p>${l ? `<ol class="tl">${l.map((x) => `<li>${x}</li>`).join('')}</ol>` : ''}${nx}</div><div class="foot">${big(same ? b.now(s)[2] : !b ? '看結果' : '知道了', same ? 'continue' : 'home')}</div>`
    }
    function render(s) {
      const b = cur(s); let h
      if (s.view === 'result' && s.last) h = result(s)
      else if (s.view === 'task' && b && b.role === s.role) { const [t, body, foot] = b.task(s); h = page(t, body, foot) } else h = home(s)
      if (s.sheet) { const x = (C.sheets || []).find((y) => y.id === s.sheet && y.role === s.role); if (x) h += U.sheet(x.t, x.b(s)) }
      return h
    }
    const news = (s, ids) => { const l = ids.map((x) => { const b = by(x); return b.news && b.news[s.role] && b.news[s.role](s) }).filter(Boolean).slice(-3); return l.length ? `最近：${l.join('，')}。` : '' }
    return { E: { BEATS, fresh, start, step, cur, plan, finished, clock }, V: { render, NAME: C.names, INTRO: C.intro, news }, C }
  }
  return { make, ui: U }
})
