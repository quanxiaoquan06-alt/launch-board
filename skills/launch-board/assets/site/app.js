/* 发片排程台（launch-board）
   设置：config.js 的 window.BOARD（由 scripts/board.py 从 config.json 生成）。时间一律是 config 里的时区，存成 "YYYY-MM-DDTHH:MM"。
   数据：ledger/main（视频）、ledger/stats（平台数据）由 Claude 同步，网页只读；
        plans/<视频>（要发布的）、moves/<视频>（已上传要改期的）、decisions/<视频>、prefs/main、log/*（网页写入）。
   连得上 claude.ai 的资料库就存那里；连不上但有 data.js，就用本机模式，存在这个浏览器里。 */
{
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const C = window.BOARD || {}, P = (C.platforms || []).map(p => ({ k: p.name, u: p.url || '', ...p }));
const pf = k => P.find(p => p.k === k) || {}, MAIN = (P[0] || {}).k;
/* 平台标志：底色、图形。没有内建标志的平台用名字的第一个字 */
const LOGO = {
  YouTube: ['#f00', '<path fill="#fff" d="M4 8.2C4 6 5 5.3 7 5.2c3.300-.2 6.700-.2 10 0 2 .1 3 .8 3 3v7.600c0 2.200-1 2.900-3 3-3.300.2-6.700.2-10 0-2-.1-3-.8-3-3z"/><path fill="#f00" d="M10 8.800v6.400l5.500-3.200z"/>'],
  TikTok: ['#fff', '@#25f4ee@#fe2c55@#000'], 抖音: ['#160a1c', '@#25f4ee@#fe2c55@#fff'],
  B站: ['#fb7299', '<path fill="#fff" transform="translate(3 3) scale(.75)" d="M17.813 4.653h.854c1.510.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.560 3.760v7.360c-.036 1.510-.556 2.769-1.560 3.773s-2.262 1.524-3.773 1.560H5.333c-1.510-.036-2.769-.556-3.773-1.560S.036 18.858 0 17.347v-7.360c.036-1.511.556-2.765 1.560-3.760 1.004-.996 2.262-1.520 3.773-1.574h.774l-1.174-1.120a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.920-.373.347 0 .653.124.920.373L9.653 4.440c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .160-.213l2.853-2.747c.267-.249.573-.373.920-.373.347 0 .662.151.929.400.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.240c-.746.018-1.373.276-1.880.773-.506.498-.769 1.130-.786 1.894v7.520c.017.764.280 1.395.786 1.893.507.498 1.134.756 1.880.773h13.334c.746-.017 1.373-.275 1.880-.773.506-.498.769-1.129.786-1.893v-7.520c-.017-.765-.280-1.396-.786-1.894-.507-.497-1.134-.755-1.880-.773zM8 11.107c.373 0 .684.124.933.373.250.249.383.569.400.960v1.173c-.017.391-.150.711-.400.960-.249.250-.560.374-.933.374s-.684-.125-.933-.374c-.250-.249-.383-.569-.400-.960V12.440c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.250.249.383.569.400.960v1.173c-.017.391-.150.711-.400.960-.249.250-.560.374-.933.374s-.684-.125-.933-.374c-.250-.249-.383-.569-.400-.960V12.440c.017-.391.150-.711.400-.960.249-.249.560-.373.933-.373z"/>'],
  视频号: ['#fff', '<path fill="none" stroke="#fa9d3b" stroke-width="2.300" stroke-linejoin="round" stroke-linecap="round" d="M12 13.500C10.500 9 7.500 5.500 5.300 6c-2.600.6-1.300 12 1.200 12 2 0 4-3.500 5.500-7.300C13.500 6.900 16.700 5.500 18.700 6c2.600.6 1.300 12-1.200 12-2 0-4.200-1.500-5.500-4.500z"/>'],
  小红书: ['#ff2442', '<text x="12" y="15" text-anchor="middle" fill="#fff" font-size="7" font-weight="900" style="font-family:var(--txt)">小红书</text>'] };
const NOTE = 'M12.525.02c1.310-.020 2.610-.010 3.910-.020.080 1.530.630 3.090 1.750 4.170 1.120 1.110 2.700 1.620 4.240 1.790v4.030c-1.440-.050-2.890-.350-4.200-.970-.570-.260-1.100-.590-1.620-.930-.010 2.920.010 5.840-.020 8.750-.080 1.400-.540 2.790-1.350 3.940-1.310 1.920-3.580 3.170-5.910 3.210-1.430.080-2.860-.310-4.080-1.030-2.020-1.190-3.440-3.370-3.650-5.710-.020-.500-.030-1-.010-1.490.180-1.900 1.120-3.720 2.580-4.960 1.660-1.440 3.980-2.130 6.150-1.720.020 1.480-.040 2.960-.040 4.440-.990-.320-2.150-.230-3.020.370-.630.410-1.110 1.040-1.360 1.750-.210.510-.150 1.070-.140 1.610.240 1.640 1.820 3.020 3.500 2.870 1.120-.010 2.190-.660 2.770-1.610.190-.330.400-.670.410-1.060.100-1.790.060-3.570.070-5.360.010-4.030-.010-8.050.020-12.070z';
const logo = k => { const [bg, g] = LOGO[k] || [/^#[0-9a-f]{3,8}$/i.test(pf(k).color) ? pf(k).color : '#4a5259', `<text x="12" y="16.500" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${esc([...k][0].toUpperCase())}</text>`], c = g.split('@').slice(1); return `<svg class="lg" viewBox="0 0 24 24" aria-hidden="true" style="background:${bg}">${c.length ? c.map((f, i) => `<path fill="${f}" transform="translate(${4.700 + [-.6, .6, 0][i]} ${4.700 + [-.45, .45, 0][i]}) scale(.6)" d="${NOTE}"/>`).join('') : g}</svg>`; };
const big = n => n == null ? '—' : n >= 1e8 ? (n / 1e8).toFixed(2) + ' 亿' : n >= 1e4 ? (n / 1e4).toFixed(1).replace(/\.0$/, '') + ' 万' : n.toLocaleString();
const SLOT = [...(C.slots || [])].sort((a, b) => a.t < b.t ? -1 : 1), STD = SLOT.map(s => s.t);
const POWER = Object.fromEntries(SLOT.filter(s => s.power).map(s => [s.t, s.power])), LONG = SLOT.filter(s => s.long).map(s => s.t), isLong = t => LONG.includes(t);
const SHORT = STD.filter(t => !isLong(t)), TL = C.longName || '长片', TS = C.shortName || '短片', type = r => r.l ? TL : TS;
/* 这个平台找空档时可以用的时段 */
const slotsFor = (r, k) => r.l && LONG.length ? LONG : [...new Set([...(SHORT.length ? SHORT : STD), ...(k && pf(k).extraSlots || [])])].sort();
const WORD = { done: '已发', sched: '已上传', wait: '等平台发布', todo: '该发', ok: '可发', fix: '改版后发', no: '不发', ask: '待定', plan: '待执行', move: '待改期' };
const WK = '日一二三四五六';

/* ---------- 时间 ---------- */
const TZ = C.timezone || 'Asia/Shanghai', TZN = C.timezoneName || TZ, F = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const iso = ms => F.format(ms).replace(' ', 'T'), memo = new Map(); let nowAt = 0, nowS = '';
const now = () => { const m = Math.floor(Date.now() / 1e3); if (m !== nowAt) { nowAt = m; nowS = iso(Date.now()); } return nowS; };
/* 当地时间换成时间戳；夏令时切换那天也对 */
const ms = t => { let v = memo.get(t); if (v == null) { const u = Date.parse(t + 'Z'), off = x => Date.parse(iso(x) + 'Z') - Math.floor(x / 6e4) * 6e4; v = u - off(u - off(u)); memo.set(t, v); } return v; };
const addD = (d, n) => iso(ms(d + 'T12:00') + n * 864e5).slice(0, 10);
const wd = d => WK[new Date(d + 'T12:00:00Z').getUTCDay()];
const md = t => +t.slice(5, 7) + '/' + +t.slice(8, 10);
const nice = t => `${md(t)} 周${wd(t.slice(0, 10))} ${t.slice(11)}`;
const mins = t => (ms(t) - Date.now()) / 6e4;
const left = t => { const m = Math.round(mins(t)); if (m <= 0) return '已过'; const d = m / 1440 | 0, h = m % 1440 / 60 | 0; return d ? `${d} 天 ${h} 小时` : h ? `${h} 小时 ${m % 60} 分` : `${m} 分`; };
const dur = s => s >= 60 ? `${s / 60 | 0} 分 ${s % 60} 秒` : s + ' 秒';

/* ---------- 状态 ---------- */
const S = { dp: '', rows: [], by: {}, sync: '', stats: null, plans: {}, moves: {}, dec: {}, log: [], order: P.map(p => p.k), ready: false, err: '',
  view: 'board', days: [], span: 0, dock: 'new', fold: false, q: '', ft: '全部', fp: '', ss: 'at', tr: 30, drag: null };
/* 显示顺序（你拖出来的）；排片逻辑仍照 P 的顺序，第一个是主平台 */
const Q = () => S.order.map(k => P.find(p => p.k === k));
const setOrder = o => { o = (o || []).filter(k => P.some(p => p.k === k)); S.order = [...new Set([...o, ...P.map(p => p.k)])]; };
let db = null; const undo = [];

/* 没有封面的片：用片名画一张 */
const hue = s => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 360, 7);
const blank = r => { const h = hue(r.k + r.t), [w, g] = r.l ? [400, 225] : [234, 416], n = r.l ? 7 : 4, z = r.l ? 44 : 46, t = [...r.t], L = [t.slice(0, n), t.slice(n, n * 2)].filter(x => x.length).map(x => esc(x.join('')));
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${g}" width="${w}" height="${g}"><rect width="${w}" height="${g}" fill="hsl(${h} 38% 30%)"/><circle cx="${w * .88}" cy="${g * .12}" r="${Math.min(w, g) * .4}" fill="hsl(${(h + 40) % 360} 60% 52%)"/><text font-family="sans-serif" font-weight="700" font-size="${z}" fill="#fff" x="22" y="${g / 2 + z * (.36 - (L.length - 1) * .6)}">${L.map((x, i) => `<tspan x="22" dy="${i ? z * 1.2 : 0}">${x}</tspan>`).join('')}</text></svg>`); };
const cover = r => `<img src="${r.cv ? 'covers/' + encodeURIComponent(r.cv) : blank(r)}" alt="" draggable="false">`;
/* 还没执行的排程；已经上传、已经发出去的平台自动不算 */
const planOf = r => { const p = S.plans[r.k]; if (!p || p.status !== 'planned') return null; const sl = Object.entries(p.slots || {}).filter(([k]) => !['done', 'sched'].includes((r.p[k] || {}).s)); return sl.length ? { ...p, slots: Object.fromEntries(sl) } : null; };
/* 已上传但要改期的：后台时间已经一样、或已经发出去的就不算了 */
const movesOf = r => { const o = {}; for (const [k, t] of Object.entries((S.moves[r.k] || {}).slots || {})) { const c = r.p[k]; if (c && c.s === 'sched' && c.at > now() && c.at !== t) o[k] = t; } return o; };
/* 某视频在某平台的最终状态：进程表已上传／已发优先，其次才是拖过来的计划 */
function stat(r, k) {
  const c = r.p[k] || { s: 'no' };
  if (c.s === 'done') return c;
  if (c.s === 'sched') { if (c.at && c.at <= now()) return { s: 'done', at: c.at, guess: 1 }; const m = movesOf(r)[k]; return m ? { s: 'move', at: m, from: c.at } : c; }
  const p = planOf(r);
  if (p && p.slots[k]) return { s: 'plan', at: p.slots[k], was: c.s };
  if (c.s === 'ask') { const d = (S.dec[r.k] || {})[k]; if (d) return { s: d === '可以发' ? 'ok' : 'no', dec: 1 }; }
  return c;
}
const raw = (r, k) => { const c = stat(r, k); return c.s === 'plan' ? c.was : c.s; };
const open = (r, k) => ['todo', 'ok', 'fix'].includes(raw(r, k));
/* 拖过去时默认要发的平台：先「该发」，没有才用「可发」；改版后才能发的要自己打开 */
const wants = r => { const off = (planOf(r) || {}).off || [], a = P.map(p => p.k).filter(k => !off.includes(k)), t = a.filter(k => raw(r, k) === 'todo'); return t.length ? t : a.filter(k => raw(r, k) === 'ok'); };
function items() {
  const o = [];
  for (const r of S.rows) for (const p of P) { const c = stat(r, p.k); if (c.at && ['done', 'sched', 'plan', 'move'].includes(c.s)) o.push({ r, k: p.k, at: c.at, s: c.s, from: c.from }); }
  return o;
}

/* ---------- 规则检查：no＝不能放，w＝提醒 ---------- */
function judge(r, k, at, all, mv) {
  const w = [], m = mins(at), s = raw(r, k);
  if (mv && s === 'done') return { no: '已经发出去了，不能改期' };
  if (mv && pf(k).lock) return { no: k + ' 预约后不能改时间，要删除重传' };
  if (!mv && ['done', 'sched', 'move'].includes(s)) return { no: '这个平台已经上传' };
  if (s === 'wait') return { no: '平台审核中' };
  if (s === 'no') return { no: pf(k).longOnly && !r.l ? `${TS}不发${k}` : '这支不发' + k };
  if (s === 'ask') return { no: '待定，先到「待定」页决定' };
  if (m <= 0) return { no: '时间已经过了' };
  if (pf(k).minLead && m < pf(k).minLead) return { no: `${k}要 ${left(iso(Date.now() + pf(k).minLead * 6e4 + 3e4))}后才能定时` };
  if (pf(k).maxDays && m > pf(k).maxDays * 1440) return { no: `${k}只能排 ${pf(k).maxDays} 天内` };
  const hit = all.find(i => i.k === k && i.r.k !== r.k && Math.abs(ms(i.at) - ms(at)) < (C.clashMinutes ?? 15) * 6e4);
  if (hit) return { no: `撞片：${hit.r.t}`, clash: 1, hit };
  if (m < 60) w.push(`只剩 ${Math.round(m)} 分钟，上传可能来不及`);
  if (s === 'fix') w.push('要先改版才能发');
  if (r.deadline && at > r.deadline) w.push(`超过时效 ${nice(r.deadline)}`);
  if (k === MAIN || !r.at) {
    const d = at.slice(0, 10), same = all.filter(i => i.k === k && i.r.k !== r.k && i.at.slice(0, 10) === d);
    if (!r.l && isLong(at.slice(11))) w.push(`${at.slice(11)} 通常留给${TL}`);
    if (r.g && !r.l) {
      const n = same.filter(i => i.r.g === r.g && !i.r.l);
      if (n.length >= (C.topicPerDay ?? 2)) w.push(`同题材「${r.g}」这天已有 ${n.length} 支`);
      else if (n.some(i => Math.abs(ms(i.at) - ms(at)) <= 5 * 36e5)) w.push(`和同题材「${r.g}」相邻`);
    }
  }
  return { w };
}
/* 往后找这个平台最近的空档（撞到就把新片往后挪） */
function freeFor(r, k, from, all) {
  const st = slotsFor(r, k);
  for (let i = 0, d = from.slice(0, 10); i < 21; i++, d = addD(d, 1)) for (const t of st) { const at = d + 'T' + t; if (at >= from && !judge(r, k, at, all).no) return at; }
  return null;
}
/* 整支片放到某个时段：主平台撞片就不能放；其他平台撞片就自动往后挪 */
function verdict(r, at, ks = wants(r), all = items()) {
  const j = {}, slots = {}, warn = new Set(), lead = ks[0];
  if (!lead) return { j, slots, yes: [], why: ['没有要发的平台'], warn: [] };
  for (const k of ks) {
    const x = j[k] = judge(r, k, at, all);
    if (!x.no) { slots[k] = at; x.w.forEach(w => warn.add(w)); continue; }
    const f = x.clash && k !== lead ? freeFor(r, k, at, all) : null;
    if (f) { slots[k] = f; warn.add(`${k} 撞片，往后挪到 ${nice(f)}`); } else if (k !== lead) warn.add(`${k}：${x.no}`);
  }
  if (j[lead].no) return { j, slots: {}, yes: [], why: [j[lead].no], warn: [] };
  return { j, slots, yes: Object.keys(slots), why: [], warn: [...warn] };
}
/* 已上传的片改期：只动那一个平台；拖到同平台另一支上面就对调 */
function moveVerdict(r, k, at, all) {
  const cur = stat(r, k); let x = judge(r, k, at, all, 1), swap = null;
  if (cur.at === at) return { j: { [k]: { w: [] } }, slots: { [k]: at }, yes: [k], why: [], warn: ['就在原本的时间'], same: 1 };
  if (x.clash && x.hit.at === at && ['sched', 'move', 'plan'].includes(x.hit.s)) { const y = judge(x.hit.r, k, cur.at, all.filter(i => !(i.k === k && i.r.k === r.k)), x.hit.s !== 'plan'); if (!y.no) { swap = x.hit; x = { w: [] }; } }
  return x.no ? { j: { [k]: x }, slots: {}, yes: [], why: [x.no], warn: [] } : { j: { [k]: x }, slots: { [k]: at }, yes: [k], why: [], warn: swap ? [`和「${swap.r.t}」对调`] : x.w, swap };
}
function nextFree(r) {
  const ks = wants(r), all = items(), st = slotsFor(r); if (!ks.length) return null;
  for (let i = 0, d = now().slice(0, 10); i < 21; i++, d = addD(d, 1)) for (const t of st) {
    const at = d + 'T' + t; if (mins(at) < 60) continue; const v = verdict(r, at, ks, all); if (v.yes.length === ks.length && !v.warn.length) return at;
  }
  return null;
}
const suggest = nextFree;

/* ---------- 写入 ---------- */
async function put(path, data) {
  if (!db) { say('还没连上数据库，这次的改动没有存。', '', []); return false; }
  try { data ? await db.doc(path).set(data) : await db.doc(path).delete(); return true; }
  catch (e) { say('没有存成功', e.code === 'quota_exceeded' ? '数据库满了。' : '请再试一次。', []); return false; }
}
const note = (act, r, txt) => db && db.collection('log').add({ t: now(), act, k: r.k, title: r.t, txt }).catch(() => {});
const full = t => t.replace('T', ' ');
const slotsTxt = (sl, f = nice) => Object.entries(Object.entries(sl).reduce((a, [k, t]) => ((a[t] = a[t] || []).push(k), a), {})).map(([t, k]) => `${k.join('、')} ${f(t)}`).join('；');
/* 一次可以改好几份（对调会动到两支片），撤销时一起退回 */
async function save(ch, act, r, txt) {
  undo.push({ r, ch: ch.map(([c, x]) => [c, x, S[c][x.k] ? JSON.parse(JSON.stringify(S[c][x.k])) : null]) });
  for (const [c, x, d] of ch) d ? S[c][x.k] = d : delete S[c][x.k];
  draw(); const ok = (await Promise.all(ch.map(([c, x, d]) => put(c + '/' + x.k, d)))).every(Boolean);
  if (ok) note(act, r, txt); return ok;
}
function planDoc(r, slots, off) { const prev = S.plans[r.k]; return Object.keys(slots).length ? { status: 'planned', slots, at: now(), title: r.t, type: type(r), off: off || (prev && prev.off) || [] } : null; }
function plan(r, slots, off) { const has = Object.keys(slots).length; return save([['plans', r, planDoc(r, slots, off)]], has ? (planOf(r) ? 'move' : 'plan') : 'rm', r, has ? slotsTxt(slots) : '从排程表移除'); }
/* 改期单：时间和后台一样就等于取消 */
function moveDoc(r, slots) { const o = {}, f = {}; for (const k in slots) if (slots[k] !== r.p[k].at) { o[k] = slots[k]; f[k] = r.p[k].at; } return Object.keys(o).length ? { slots: o, from: f, at: now(), title: r.t } : null; }
const movesTxt = (r, f = nice) => Object.entries(movesOf(r)).map(([k, t]) => `${k} ${f(r.p[k].at)} → ${f(t)}`).join('；');
function move(r, k, at, swap) {
  const was = stat(r, k).at, ch = [['moves', r, moveDoc(r, { ...movesOf(r), [k]: at })]];
  if (swap) ch.push(swap.s === 'plan' ? ['plans', swap.r, planDoc(swap.r, { ...planOf(swap.r).slots, [k]: was })] : ['moves', swap.r, moveDoc(swap.r, { ...movesOf(swap.r), [k]: was })]);
  return save(ch, 'resched', r, `${k} ${nice(was)} → ${nice(at)}${swap ? `，和「${swap.r.t}」对调` : ''}`);
}
async function back() {
  const u = undo.pop(); if (!u) return; hush();
  for (const [c, x, d] of u.ch) d ? S[c][x.k] = d : delete S[c][x.k];
  draw(); if ((await Promise.all(u.ch.map(([c, x, d]) => put(c + '/' + x.k, d)))).every(Boolean)) note('undo', u.r, '退回上一步');
}
function drop(r, at) {
  const v = verdict(r, at); if (!v.yes.length) return false;
  const old = planOf(r), slots = { ...v.slots };
  if (old) for (const k in old.slots) if (!slots[k] && !judge(r, k, at, items()).no) slots[k] = at;
  plan(r, slots); told(r, at); return true;
}

/* ---------- 提示条 ---------- */
let hushT; const hush = () => { $('#toast').hidden = true; clearTimeout(hushT); };
function say(title, text = '', acts = [], stay) {
  const t = $('#toast'); t.innerHTML = `<div><b>${esc(title)}</b>${text ? `<p>${esc(text)}</p>` : ''}</div><div class="act">${acts.map(a => `<button data-a="${a[0]}">${a[1]}</button>`).join('')}</div>`;
  t.hidden = false; clearTimeout(hushT); if (!stay) hushT = setTimeout(hush, 5000);
}
/* 改期后的提示：同一支片的其他平台可以一起改 */
function toldMove(r, k, at, swap) {
  const t = $('#toast'), m = movesOf(r), all = items(), c = r.p[k];
  t.innerHTML = `<div><b>${m[k] ? '待改期：' + esc(nice(at)) : '维持原本时间'}</b><p>${esc(r.t)}（${k}）${m[k] ? '，原本 ' + esc(nice(c.at)) : ''}</p>${swap ? `<p class="w">「${esc(swap.r.t)}」换到 ${esc(nice(swap.to))}</p>` : ''}${m[k] ? '<p>后台还没改。按「复制指令给 Claude」后才会真的改。</p>' : ''}</div>
   <div class="act"><button data-a="undo">撤销</button><button data-a="ok">好</button></div>
   ${m[k] ? `<div class="tg"><i>一起改：</i>${P.filter(p => p.k !== k && ['sched', 'move'].includes(stat(r, p.k).s)).map(p => { const j = judge(r, p.k, at, all, 1); return `<button data-mk="${p.k}" aria-pressed="${m[p.k] === at}" ${j.no && m[p.k] !== at ? 'disabled' : ''} title="${esc(j.no || '')}">${p.k}${j.no && m[p.k] !== at ? `<small>${p.lock ? '不能改' : '撞片'}</small>` : ''}</button>`; }).join('') || '没有其他平台'}</div>` : ''}`;
  t.hidden = false; t.dataset.k = r.k; t.dataset.at = at; t.dataset.pk = k; clearTimeout(hushT); if (!m[k]) hushT = setTimeout(hush, 4000);
}
function told(r, at) {
  const p = planOf(r); if (!p) return hush();
  const all = items(), t = $('#toast'), w = [...new Set(Object.entries(p.slots).flatMap(([k, a]) => [...(a === at ? [] : [`${k} 排在 ${nice(a)}`]), ...(judge(r, k, a, all).w || [])]))];
  t.innerHTML = `<div><b>${esc(nice(at))}</b><p>${esc(r.t)}</p>${w.map(x => `<p class="w">${esc(x)}</p>`).join('')}</div>
   <div class="act"><button data-a="undo">撤销</button><button data-a="edit">改时间</button><button data-a="ok">好</button></div>
   <div class="tg">${P.map(({ k }) => { const j = judge(r, k, at, all); return `<button data-k="${k}" aria-pressed="${!!p.slots[k]}" ${j.no && !j.clash && !p.slots[k] ? 'disabled' : ''} title="${esc(j.no || (j.w || []).join('；'))}">${k}${raw(r, k) === 'fix' ? '<small>需改版</small>' : ''}</button>`; }).join('')}</div>`;
  t.hidden = false; t.dataset.k = r.k; t.dataset.at = at; clearTimeout(hushT);
}
$('#toast').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const t = $('#toast'), r = S.by[t.dataset.k];
  if (b.dataset.a === 'undo') return back();
  if (b.dataset.a === 'edit') { hush(); return sheet(r); }
  if (b.dataset.a) return hush();
  if (b.dataset.mk) { const q = b.dataset.mk, m = movesOf(r), at = t.dataset.at; move(r, q, m[q] === at ? r.p[q].at : at); return toldMove(r, t.dataset.pk, at); }
  const p = planOf(r); if (!p) return hush(); const sl = { ...p.slots }, k = b.dataset.k;
  const off = new Set(p.off || []); if (sl[k]) { delete sl[k]; off.add(k); } else { const a = t.dataset.at, all = items(); sl[k] = judge(r, k, a, all).clash ? freeFor(r, k, a, all) || a : a; off.delete(k); } plan(r, sl, [...off]); told(r, t.dataset.at);
};

/* ---------- 顶部 ---------- */
let nx = null;
function hero() {
  const n = now(), f = items().map(i => i.s === 'move' ? { ...i, at: i.from } : i).filter(i => i.at > n).sort((a, b) => a.at < b.at ? -1 : 1); nx = f[0] || null;
  if (!nx) { $('#nxLead').textContent = S.ready ? '后面还没有排片，把下面的视频拖到排程表' : '读取数据中'; $('#clock').textContent = '—'; $('#nxList').innerHTML = $('#nxCover').innerHTML = ''; return; }
  const g = new Map(); f.filter(i => i.at === nx.at).forEach(i => g.set(i.r, [...(g.get(i.r) || []), i]));
  const L = [...g].sort((a, b) => a[1][0].k === MAIN ? -1 : b[1][0].k === MAIN ? 1 : b[1].length - a[1].length);
  $('#nxLead').innerHTML = `下一场 <b class="t">${nice(nx.at)}</b><span>，后面还有 ${new Set(f.map(i => i.at)).size - 1} 场</span>`;
  $('#nxList').innerHTML = L.map(([r, i]) => `<li><button data-open="${r.k}"><b>${esc(r.t)}</b>　${i.map(x => x.k).join('、')}${i[0].s === 'plan' ? '　<em>待执行</em>' : ''}</button></li>`).join('');
  $('#nxCover').innerHTML = L.slice(0, 3).map(x => cover(x[0])).join('');
}
function tick() {
  if (nx) {
    let s = Math.max(0, Math.round((ms(nx.at) - Date.now()) / 1e3)); if (!s) return draw();
    const d = s / 86400 | 0, t = [s % 86400 / 3600 | 0, s % 3600 / 60 | 0, s % 60].map(x => String(x).padStart(2, '0'));
    $('#clock').innerHTML = (d ? [...String(d)].map(c => `<span>${c}</span>`).join('') + '<small>天</small>' : '') + t.map(x => [...x].map(c => `<span>${c}</span>`).join('')).join('<em>:</em>');
  }
  nowline();
}
const lack = k => S.rows.filter(r => raw(r, k) === 'todo' && !(planOf(r) || { slots: {} }).slots[k]).length;
function rail() {
  const d = now().slice(0, 10), all = items(), st = (S.stats || {}).plat || {};
  $('#rail').innerHTML = Q().map(({ k }, i) => {
    const t = all.filter(i => i.k === k && i.at.slice(0, 10) === d).sort((a, b) => a.at < b.at ? -1 : 1), dn = t.filter(i => i.s === 'done').length, bk = lack(k), x = st[k] || {};
    return `<button data-plat="${k}" data-i="${i}" class="${S.dp === k ? 'on' : ''}" aria-pressed="${S.dp === k}" title="点一下，下方只看 ${k} 要发的视频；按住上下拖，可以换顺序" aria-label="${k}：粉丝 ${big(x.fans)}，总播放 ${big(x.views)}；今天已发 ${dn}，共 ${t.length}；还缺 ${bk} 支">${logo(k)}<div><h3>${k}${bk ? `<em>缺 ${bk}</em>` : ''}<span>${dn}/${t.length}</span></h3><p>${x.fans == null ? '还没填数据' : `<b>${big(x.fans)}</b> 粉丝&ensp;<b>${big(x.views)}</b> 播放`}</p><div class="dots">${(t.length ? t : [{ s: '' }]).map(i => `<i class="${i.s}"></i>`).join('')}</div></div></button>`;
  }).join('');
}

/* ---------- 平台数据 ---------- */
/* 每个平台的〔日期, 累计值〕；今天读到的数字补在最后 */
function series(k, f, all) {
  const T = (S.stats || {}).trend || {}, x = T[k]; if (!x) return [];
  const o = x[f].map((v, i) => [addD(x.d0, i), v]).filter(a => a[1] != null), from = addD(now().slice(0, 10), -30);
  return all || S.tr === 0 ? o : o.filter(a => a[0] >= from);
}
const grow = (k, f) => { const s = series(k, f, 1); if (s.length < 2) return ''; const e = s.at(-1), d = addD(now().slice(0, 10), -7), b = s.filter(a => a[0] <= d).at(-1), o = b || s[0], n = e[1] - o[1]; return n ? `<em>${n > 0 ? '+' : '−'}${big(Math.abs(n))}</em><small>${b ? '近 7 天' : md(o[0]) + ' 起'}</small>` : ''; };
const W0 = 300, H0 = 110;
function chart(k, f, name) {
  const s = series(k, f); if (s.length < 2) return '<div class="ch none">记录满两天就会画出曲线</div>';
  const X = a => Date.parse(a) / 864e5, x0 = X(s[0][0]), x1 = X(s.at(-1)[0]), v = s.map(a => a[1]), lo = Math.min(...v), hi = Math.max(...v), g = hi - lo || 1;
  const pt = s.map(([d, y]) => [(X(d) - x0) / (x1 - x0) * W0, H0 - 6 - (y - lo) / g * (H0 - 14)]), line = pt.map((a, i) => (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join('');
  const e = pt.at(-1);
  return `<figure class="ch" data-ch="${k}|${f}" tabindex="0" role="img" aria-label="${k}${name}：${md(s[0][0])} ${s[0][1].toLocaleString()}，${md(s.at(-1)[0])} ${s.at(-1)[1].toLocaleString()}"><div class="pl"><svg viewBox="0 0 ${W0} ${H0}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W0}" y1="${H0 - 6}" y2="${H0 - 6}"/><line x1="0" x2="${W0}" y1="8" y2="8"/><path class="a" d="${line}L${W0} ${H0}L0 ${H0}Z"/><path class="l" d="${line}"/></svg><i class="dt" style="left:${e[0] / W0 * 100}%;top:${e[1] / H0 * 100}%"></i><i class="cr" hidden></i></div><figcaption><span>${md(s[0][0])}<b>${big(s[0][1])}</b></span><span>${md(s.at(-1)[0])}</span></figcaption></figure>`;
}
function stats() {
  const T = S.stats, e = $('#plats'); if (!T) { $('#stSum').textContent = S.ready ? '还没导入平台数据。' : '读取中'; return e.innerHTML = $('#stTot').innerHTML = ''; }
  const L = Q().map(p => ({ ...p, ...(T.plat[p.k] || {}) })), sum = f => L.reduce((a, x) => a + (x[f] || 0), 0);
  $('#stSum').textContent = '曲线都是累计总数，每次同步记一笔。';
  $$('#trSeg button').forEach(b => b.classList.toggle('on', +b.dataset.tr === S.tr));
  $('#stTot').innerHTML = `<div><p>${P.length} 个平台总粉丝</p><b>${sum('fans').toLocaleString()}</b></div><div><p>${P.length} 个平台总播放</p><b>${sum('views').toLocaleString()}</b></div>`;
  e.innerHTML = L.map(x => { const bk = lack(x.k), m = (f, n, v) => `<div><h4>${n}</h4><p class="n">${v == null ? '—' : v >= 1e8 ? big(v) : v.toLocaleString()}</p><p class="g">${grow(x.k, f) || '&nbsp;'}</p>${chart(x.k, f, n)}</div>`;
    return `<article class="win"><header>${logo(x.k)}<div><h3>${x.k}</h3><p>${esc([x.name, x.n != null && x.n + ' 支作品', x.likes != null && big(x.likes) + ' 获赞'].filter(Boolean).join('，'))}</p></div>${x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">后台</a>` : ''}</header>
   <div class="duo">${m('f', '总粉丝', x.fans)}${m('v', '总播放', x.views)}</div>
   <footer><span>${x.read ? '读取于 ' + esc(nice(x.read)) : ''}${x.x ? (x.read ? '。' : '') + esc(x.x) : ''}</span>${bk ? `<button data-lack="${x.k}">看还缺的 ${bk} 支</button>` : ''}</footer></article>`; }).join('');
}
/* 指到曲线上，显示那一天的数字 */
{
  const off = () => { $('#tip').hidden = true; $$('.ch .cr').forEach(c => c.hidden = true); };
  const at = (fig, r) => { const [k, f] = fig.dataset.ch.split('|'), s = series(k, f), X = a => Date.parse(a) / 864e5, x0 = X(s[0][0]), w = X(s.at(-1)[0]) - x0, p = s.reduce((a, b) => Math.abs((X(b[0]) - x0) / w - r) < Math.abs((X(a[0]) - x0) / w - r) ? b : a), i = s.indexOf(p), v = s.map(a => a[1]), lo = Math.min(...v), g = Math.max(...v) - lo || 1; return { p, i, s, x: (X(p[0]) - x0) / w, y: (H0 - 6 - (p[1] - lo) / g * (H0 - 14)) / H0 }; };
  const put = (fig, h) => {
    $$('.ch .cr').forEach(c => c.hidden = true); const c = fig.querySelector('.cr'), b = fig.querySelector('.pl').getBoundingClientRect(), t = $('#tip'), prev = h.s[h.i - 1];
    c.hidden = false; c.style.left = h.x * 100 + '%'; c.style.setProperty('--y', h.y * 100 + '%'); fig.dataset.i = h.i;
    t.innerHTML = `<b class="tn">${h.p[1].toLocaleString()}</b>${md(h.p[0])} 周${wd(h.p[0])}${prev ? `，比 ${md(prev[0])} ${h.p[1] >= prev[1] ? '+' : '−'}${Math.abs(h.p[1] - prev[1]).toLocaleString()}` : ''}`; t.hidden = false;
    const w = t.offsetWidth, x = b.left + h.x * b.width; t.style.transform = `translate(${Math.max(8, Math.min(innerWidth - w - 8, x - w / 2))}px,${Math.max(8, b.top - t.offsetHeight - 8)}px)`;
  };
  const e = $('#plats');
  e.addEventListener('pointermove', v => { const f = v.target.closest('[data-ch]'); if (!f) return off(); const b = f.querySelector('.pl').getBoundingClientRect(); put(f, at(f, Math.max(0, Math.min(1, (v.clientX - b.left) / b.width)))); });
  e.addEventListener('pointerdown', v => { const f = v.target.closest('[data-ch]'); if (f) { const b = f.querySelector('.pl').getBoundingClientRect(); put(f, at(f, (v.clientX - b.left) / b.width)); } });
  e.addEventListener('pointerleave', off); addEventListener('scroll', () => S.view === 'stats' && off(), { passive: true });
  e.addEventListener('focusout', off);
  e.addEventListener('keydown', v => { const f = v.target.closest('[data-ch]'), d = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (!f || !d) return; v.preventDefault(); const [k, q] = f.dataset.ch.split('|'), s = series(k, q), i = Math.max(0, Math.min(s.length - 1, (f.dataset.i ? +f.dataset.i : s.length) + d)), X = a => Date.parse(a); put(f, at(f, (X(s[i][0]) - X(s[0][0])) / (X(s.at(-1)[0]) - X(s[0][0])))); });
}

/* ---------- 排程表 ---------- */
/* 横轴每一天一样宽。S.span＝看得到几天，S.v＝左边从第几天开始（可以是小数）；滑轨和排程表都照这两个数字画 */
const near = (t, st) => st.find(s => Math.abs((+s.slice(0, 2) * 60 + +s.slice(3)) - (+t.slice(0, 2) * 60 + +t.slice(3))) <= 20);
function range() { const t = now().slice(0, 10), o = [...new Set(items().map(i => i.at.slice(0, 10)).filter(d => d < t))].sort(); for (let i = 0; i < 15; i++) o.push(addD(t, i)); return o; }
const viewW = () => $('#scroll').clientWidth || 1, natural = () => Math.max(1, Math.min(3, Math.round(viewW() / 330 * 2) / 2));
function board() {
  const all = items(), t = now(), today = t.slice(0, 10), shown = [...all, ...all.filter(i => i.s === 'move').map(i => ({ ...i, at: i.from, s: 'from', to: i.at }))], old = S.days[Math.floor(S.v || 0)], fr = (S.v || 0) % 1;
  rail(); S.days = range(); if (old && S.days.includes(old)) S.v = S.days.indexOf(old) + fr;
  $('#days').innerHTML = S.days.map(d => {
    const its = shown.filter(i => i.at.slice(0, 10) === d), map = {}; STD.forEach(s => map[s] = []);
    its.forEach(i => { const h = i.at.slice(11), s = near(h, STD) || h; (map[s] = map[s] || []).push(i); });
    const cols = Object.keys(map).sort().filter(c => d >= today || map[c].length);
    return `<section class="day${d === today ? ' today' : d < today ? ' past' : ''}"><h3><b><i>${+d.slice(5, 7)}/</i>${+d.slice(8)}</b><span>周${wd(d)}</span>${d === today ? '<em>今天</em>' : d === addD(today, 1) ? '<em>明天</em>' : ''}</h3><div class="cols">${cols.map(c => {
      const at = d + 'T' + c, pw = POWER[c], wide = Math.max(1, ...P.map(p => map[c].filter(i => i.k === p.k).reduce((a, i) => a + (i.r.l ? 1.7 : 1), 0)));
      return `<div class="col${at <= t ? ' gone' : ''}${STD.includes(c) ? '' : ' odd'}" data-at="${at}" style="flex-grow:${wide}"><header><b>${c.slice(0, 2)}<i>${c.slice(2)}</i></b>${pw ? `<s title="时段强度 ${pw}/5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= pw ? 'f' : ''}"></i>`).join('')}</s>` : isLong(c) ? `<small>${esc(TL)}</small>` : ''}</header>${Q().map((p, n) => {
        const x = map[c].filter(i => i.k === p.k);
        return `<div class="cell" data-k="${p.k}" data-i="${n}">${x.map(chip).join('') || (at > t && STD.includes(c) && !isLong(c) && p.k === MAIN ? '<span class="hole">+</span>' : '')}</div>`;
      }).join('')}</div>`;
    }).join('')}</div></section>`;
  }).join('');
  if (!S.span) { let z = 0; try { z = +localStorage.getItem('span'); } catch {} S.span = z || natural(); }
  track(); look(S.v || 0, S.span);
  let g = 0, first = null; for (let i = 0, d = today; i < 3; i++, d = addD(d, 1)) for (const s of SHORT) { const a = d + 'T' + s; if (a > t && !all.some(x => x.k === MAIN && Math.abs(ms(x.at) - ms(a)) < 12e5)) { g++; first = first || a; } }
  $('#gap').innerHTML = `${esc(MAIN)} 三天内${g ? `有 <b>${g}</b> 个空档` : '都排满了'}`; $('#gap').dataset.at = first || '';
}
const chip = i => `<span class="sl${i.r.l ? ' l' : ''}">${i.s === 'from' ? `<span class="it from${i.r.l ? ' l' : ''}" title="${esc(`${i.r.t} 原本的时间，改到 ${nice(i.to)}`)}">${cover(i.r)}</span>`
  : `<button class="it ${i.s}${i.r.l ? ' l' : ''}${i.s === 'sched' && pf(i.k).lock ? ' lock' : ''}" data-open="${i.r.k}" ${i.s === 'done' ? '' : `data-drag="${i.r.k}"`} ${['sched', 'move'].includes(i.s) ? `data-pk="${i.k}"` : ''} aria-label="${esc(`${i.r.t}，${i.k}，${nice(i.at)}，${WORD[i.s]}`)}">${cover(i.r)}<q>${esc(i.r.t)}</q>${i.s === 'plan' || i.s === 'move' ? `<span>${WORD[i.s]}</span>` : ''}</button>`}</span>`;
/* 看第 a 天起的 n 天。滑轨白框和排程表一起变 */
const MIN = .5;
const keep = () => { clearTimeout(keep.t); keep.t = setTimeout(() => { try { localStorage.setItem('span', Math.round(S.span * 100) / 100); } catch {} }, 500); };
function look(a, n) {
  const N = S.days.length, s = $('#scroll'); if (!N || !s.clientWidth) return;
  n = Math.max(MIN, Math.min(N, n)); a = Math.max(0, Math.min(N - n, a)); S.v = a; const re = Math.abs(n - (S.shown || 0)) > 1e-4 || S.w !== viewW(); S.span = S.shown = n; S.w = viewW();
  if (re) $('#days').style.setProperty('--dw', viewW() / n + 'px');
  own = Date.now(); s.scrollLeft = a * viewW() / n; thumb(); if (re) { nowline(); $$('#mode button').forEach(b => b.classList.toggle('on', Math.abs((b.dataset.m === 'all' ? N : +b.dataset.m) - n) < .04)); }
}
let own = 0, fly = 0;
/* 滑过去：位置和宽度一起动 */
function glide(a, n = S.span) {
  const N = S.days.length; n = Math.max(MIN, Math.min(N, n)); a = Math.max(0, Math.min(N - n, a)); cancelAnimationFrame(fly);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) return look(a, n);
  const a0 = S.v, n0 = S.span, t0 = performance.now(), f = t => { const p = Math.min(1, (t - t0) / 320), e = 1 - (1 - p) ** 3; look(a0 + (a - a0) * e, n0 + (n - n0) * e); if (p < 1) fly = requestAnimationFrame(f); }; fly = requestAnimationFrame(f);
}
/* 某个时间在横轴上的位置（单位：天） */
function spot(at) { const D = $('#days'), c = $$('.col').find(c => c.dataset.at >= at); if (!c) return S.days.length; const b = D.getBoundingClientRect(); return (c.getBoundingClientRect().left - b.left) / (viewW() / S.span); }
function toDay(at, smooth, n = S.span) { const a = spot(at) - n * .14; smooth ? glide(a, n) : look(a, n); }
/* 时间滑轨：整段日期都在上面，白框是现在看到的范围；抓中间移动，抓两端拉宽或缩窄 */
function track() {
  const n = $$('.day').map(d => $$('.it:not(.from)', d).length), top = Math.max(1, ...n), t = now().slice(0, 10);
  $('#tdays').innerHTML = S.days.map((d, i) => { const m = !i || d.slice(0, 7) !== S.days[i - 1].slice(0, 7); return `<i class="${d === t ? 'now' : d < t ? 'past' : ''}${m ? ' m1' : ''}"><b>${m ? `<q>${+d.slice(5, 7)}/</q>` : ''}${+d.slice(8)}</b><u>${wd(d)}</u><s style="height:${n[i] ? 2 + Math.round(n[i] / top * 9) : 0}px"></s></i>`; }).join('');
}
function thumb() {
  const N = S.days.length; if (!N) return; const t = $('#thumb'), n = Math.round(S.span * 10) / 10; t.style.left = S.v / N * 100 + '%'; t.style.width = S.span / N * 100 + '%';
  const d = i => S.days[Math.max(0, Math.min(N - 1, i))], a = d(Math.floor(S.v + .02)), b = d(Math.ceil(S.v + S.span - .02) - 1); t.dataset.n = `${n >= N ? '全部 ' + N : n} 天　${md(a)}${a === b ? '' : ' – ' + md(b)}`;
  t.setAttribute('aria-valuenow', Math.round(S.v / Math.max(.01, N - S.span) * 100)); t.setAttribute('aria-valuetext', t.dataset.n); $$('.hd').forEach(h => { h.setAttribute('aria-valuenow', n); h.setAttribute('aria-valuemax', N); h.setAttribute('aria-valuetext', '看 ' + t.dataset.n); });
}
function nowline() {
  const el = $('#nowline'), t = now(), c = $$('.day.today .col'); if (!c.length) return el.hidden = true; el.hidden = false;
  const box = $('#days').getBoundingClientRect(), x = c.map(e => { const b = e.getBoundingClientRect(); return [e.dataset.at, b.left + b.width / 2 - box.left, b.width]; });
  let i = x.findIndex(a => a[0] > t), X;
  if (i === 0) X = x[0][1] - x[0][2] / 2 + 4; else if (i < 0) X = x.at(-1)[1] + x.at(-1)[2] / 2 - 4;
  else { const [a, b] = [x[i - 1], x[i]]; X = a[1] + (b[1] - a[1]) * (ms(t) - ms(a[0])) / (ms(b[0]) - ms(a[0])); }
  el.style.left = X + 'px'; $('#goNow').textContent = '现在 ' + t.slice(11);
}
/* 网页上做好、还没回写到表格的事：要发布的、要改期的、待定的决定 */
const todoList = () => [S.rows.filter(planOf), S.rows.filter(r => Object.keys(movesOf(r)).length), S.rows.flatMap(r => asks(r).filter(p => (S.dec[r.k] || {})[p.k]).map(p => ({ r, k: p.k, v: S.dec[r.k][p.k] })))];
function exec() {
  const [a, m, q] = todoList(), n = a.length + m.length + q.length, e = $('#exec'), c = $('#copyRun'); e.hidden = c.hidden = !n; if (!n) return;
  const w = [a.length && `${a.length} 支待执行`, m.length && `${m.length} 支待改期`, q.length && `${q.length} 个决定`].filter(Boolean);
  c.innerHTML = `<b>${w.join('，')}</b>　<span>复制指令给 Claude</span>`;
  e.innerHTML = `<h2>${w.join('，')}</h2><p>网页不会自己上传或改后台。复制这段指令贴给 Claude，它会先跟你核对清单；发布完成、同步之后，这里变成「已上传」。</p><ul>${[...a.map(r => `${r.t}　${slotsTxt(planOf(r).slots)}`), ...m.map(r => `${r.t}　${movesTxt(r)}`), ...q.map(x => `${x.r.t}　${x.k}：${x.v}`)].map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
}
const runTxt = () => { const [a, m, q] = todoList(); return [a.length && '执行排程，照下面的时间发布（' + TZN + '）：\n' + a.map(r => `- ${r.t}（ID：${r.id}）：${slotsTxt(planOf(r).slots, full)}`).join('\n'), m.length && '执行改期，到后台改成下面的时间（' + TZN + '）：\n' + m.map(r => `- ${r.t}（ID：${r.id}）：${movesTxt(r, full)}`).join('\n'), q.length && '待定的决定，写回表格：\n' + q.map(x => `- ${x.r.t}（ID：${x.r.id}）：${x.k} ${x.v}`).join('\n')].filter(Boolean).join('\n\n'); };

/* ---------- 未排程 ---------- */
/* 点平台：下方两个板块只看这个平台要发的；这个板块没有、另一个有，就切过去 */
function only(k) {
  S.dp = k; S.fold = false; T.on = false; const f = document.activeElement, i = f && f.closest('#rail') && f.dataset.i; rail(); dock();
  const other = S.dock === 'new' ? 'back' : 'new', n = d => +$(`#dockTab [data-d="${d}"]`).lastChild.textContent; if (k && !n(S.dock) && n(other)) { S.dock = other; dock(); }
  $('#cards').scrollLeft = 0; if (i) $(`#rail [data-i="${i}"]`).focus({ preventScroll: true });
}
function dock() {
  const k = S.dp, need = r => !k || raw(r, k) === 'todo', left1 = r => { const p = planOf(r); return k ? !(p && p.slots[k]) : !p; };
  const nw = S.rows.filter(r => !r.at && need(r)), up = S.rows.filter(r => r.at && Object.values(S.plans).some(p => p.status === 'uploaded' && p.newId === r.k && (!k || (p.slots || {})[k]) && p.upAt > iso(Date.now() - 7 * 864e5)));
  const bk = S.rows.filter(r => r.at && (k ? need(r) : P.some(p => raw(r, p.k) === 'todo')));
  const upOf = r => Object.values(S.plans).find(p => p.newId === r.k), list = S.dock === 'new' ? [...nw, ...up] : bk;
  $$('#dockTab button').forEach(b => { b.classList.toggle('on', b.dataset.d === S.dock); b.lastChild.textContent = b.dataset.d === 'new' ? nw.filter(left1).length : bk.filter(left1).length; });
  const c = $('#dockPlat'); c.hidden = !k; c.innerHTML = k ? `${logo(k)}<span>只看 ${k}</span><i aria-hidden="true">×</i>` : ''; c.setAttribute('aria-label', `现在只看 ${k}，点一下看全部平台`);
  $('#dock').classList.toggle('fold', S.fold); $('#dockFold').setAttribute('aria-expanded', !S.fold); $('#dockFold').setAttribute('aria-label', S.fold ? '展开未排程区' : '收起未排程区');
  $('#cards').innerHTML = list.map(r => {
    const p = planOf(r), u = upOf(r), miss = wants(r), sg = p || u ? null : suggest(r);
    const info = u ? `已上传 ${nice(u.upAt)}` : p ? '' : r.deadline ? `时效剩 ${left(r.deadline)}` : `缺 ${miss.join('、')}`;
    const hot = !u && !p && r.deadline && mins(r.deadline) < 72 * 60;
    return `<article class="card${r.l ? ' long' : ''}${p ? ' plan' : ''}${u ? ' up' : ''}" data-open="${r.k}" ${u ? '' : `data-drag="${r.k}"`} tabindex="0" role="button" aria-label="${esc(r.t)}">${cover(r)}<div><h4>${esc(r.t)}</h4>${p && k && !p.slots[k] ? `<p>其他平台已排，还缺 ${k}</p>` : p ? `<p class="tag">已排程 ${esc(nice(k ? p.slots[k] : Object.values(p.slots).sort()[0]))}</p>` : `<p class="${hot ? 'hot' : ''}">${esc(info)}</p>`}${sg ? `<button class="sug" data-sug="${r.k}" data-at="${sg}">排到 ${esc(nice(sg))}</button>` : ''}</div></article>`;
  }).join('') || `<p>${S.ready ? (k ? `${k} 这里没有要发的视频。` : S.dock === 'new' ? '做好的视频都排完了。新片做好、Claude 同步后会出现在这里。' : '每个平台都补齐了。') : '读取视频中'}</p>`;
  dockHint();
}
function dockHint() {
  $('#dockHint').textContent = roomy() ? '左右拖动或滚动滚轮看更多，往上拖进时段' : S.dock === 'new' ? '按住视频，拖到上面的时段' : '已经发过、其他平台还没发的片';
}

/* ---------- 片库 ---------- */
function library() {
  const q = S.q.trim().toLowerCase(), hit = s => !q || s.toLowerCase().includes(q);
  const cats = ['全部', TL, TS, ...new Set(S.rows.map(r => r.c).filter(Boolean))]; if (!cats.includes(S.ft)) S.ft = '全部';
  const L = S.rows.filter(r => hit([r.t, r.c, r.g, r.n, r.id].join(' ')) && (S.ft === '全部' || S.ft === (r.l ? TL : TS) || r.c === S.ft) && (!S.fp || raw(r, S.fp) === 'todo'));
  if (S.ss === 'v') L.sort((a, b) => (b.v ?? -1) - (a.v ?? -1));
  $('#libSum').textContent = `共 ${S.rows.length} 支，这里显示 ${L.length} 支。`;
  $$('#libSort button').forEach(b => b.classList.toggle('on', b.dataset.s === S.ss));
  $('#fType').innerHTML = cats.map(x => `<button data-t="${esc(x)}" class="${S.ft === x ? 'on' : ''}">${esc(x)}</button>`).join('');
  $('#fPlat').innerHTML = Q().map(p => `<button data-p="${esc(p.k)}" class="${S.fp === p.k ? 'on' : ''}">${esc(p.k)}还缺的</button>`).join('');
  $('#lib').innerHTML = `<div class="lr lh"><span></span><span>视频</span><div class="ps">${Q().map(p => `<span>${esc(p.k)}</span>`).join('')}</div></div>` + (L.map(r => `<button class="lr" data-open="${r.k}">${cover(r).replace('<img', r.l ? '<img loading="lazy"' : '<img class="s" loading="lazy"')}<div><h3>${esc(r.t)}</h3><p class="m"><b>${r.at ? esc(nice(r.at)) : '还没排程'}　${esc(r.c)}${r.v != null ? `　观看 ${r.v.toLocaleString()}` : ''}</b>　${esc(r.n)}</p></div><div class="ps">${Q().map(p => { const c = stat(r, p.k); return `<div class="pc st-${c.s}"><u>${esc(p.k)}</u>${WORD[c.s]}${c.at ? `<em>${md(c.at)} ${c.at.slice(11)}</em>` : ''}</div>`; }).join('')}</div></button>`).join('') || '<p class="void">没有符合的视频，换个关键字或筛选。</p>');
}

/* ---------- 待定、记录 ---------- */
const asks = r => P.filter(p => (r.p[p.k] || {}).s === 'ask');
function pending() {
  const L = S.rows.filter(r => asks(r).length); $('#nPend').textContent = L.filter(r => asks(r).some(p => !(S.dec[r.k] || {})[p.k])).length || '';
  $('#pend').innerHTML = L.map(r => `<div class="pd">${cover(r)}<div><h3>${esc(r.t)}</h3><p>${esc(r.n)}</p></div><div class="qs">${asks(r).map(p => { const d = (S.dec[r.k] || {})[p.k]; return `<div class="q">${p.k}<div class="seg">${['可以发', '不发'].map(x => `<button data-dec="${r.k}" data-k="${p.k}" data-v="${x}" class="${d === x ? 'on' : ''}" aria-pressed="${d === x}">${x}</button>`).join('')}</div></div>`; }).join('')}</div></div>`).join('') || '<p class="void" style="background:var(--g0);margin:0">目前没有要你决定的视频。</p>';
}
const ACT = { plan: ['排程', 'plan'], move: ['改期', 'plan'], resched: ['待改期', 'plan'], moved: ['已改期', 'up'], rm: ['移除', 'rm'], undo: ['撤销', ''], dec: ['决定', ''], up: ['已上传', 'up'], sync: ['同步', ''] };
function logs() {
  $('#log').innerHTML = S.log.map(l => { const a = ACT[l.act] || [l.act, '']; return `<li><time>${esc(md(l.t || '2026-01-01') + ' ' + (l.t || '').slice(11))}</time><b class="${a[1]}">${esc(a[0])}</b><span>${esc(l.title)}　${esc(l.txt)}</span></li>`; }).join('') || '<li><span style="grid-column:1/-1">还没有记录。排第一支片后会出现在这里。</span></li>';
}

/* ---------- 视频详情 ---------- */
function sheet(r, chip) {
  const d = $('#sheet'), p = planOf(r), mvb = k => !pf(k).lock && ['sched', 'move'].includes(stat(r, k).s), can = P.some(x => open(r, x.k)), can2 = P.some(x => mvb(x.k)); d.dataset.k = r.k;
  const sl = p ? { ...p.slots } : {}, base = Object.values(sl).sort()[0] || suggest(r) || '', seed = items(), slot = k => sl[k] || (base && judge(r, k, base, seed).clash ? freeFor(r, k, base, seed) : base) || '';
  const body = () => {
    const all = items();
    $$('.pr[data-mv]', d).forEach(e => { const k = e.dataset.mv, v = e.querySelector('input').value.slice(0, 16), o = r.p[k].at, j = v && v !== o ? judge(r, k, v, all, 1) : {}, s = e.querySelector('small'); s.className = j.no || (j.w || []).length ? 'w' : ''; s.textContent = j.no || (v && v !== o ? `原本 ${nice(o)}，存了之后变成待改期` : '已上传，改这里可以改期'); e.dataset.bad = j.no || !v ? 1 : ''; });
    $$('.pr[data-k]', d).forEach(e => { const k = e.dataset.k, i = e.querySelector('input'), s = e.querySelector('small'); if (!i) return; const v = i.value.slice(0, 16), on = e.querySelector('.sw').getAttribute('aria-checked') === 'true', j = on && v ? judge(r, k, v, all) : {}; s.className = j.no || (j.w || []).length ? 'w' : ''; s.textContent = j.no || (j.w || []).join('；') || (raw(r, k) === 'fix' ? '要先改版' : ''); e.dataset.bad = j.no ? 1 : ''; });
  };
  d.innerHTML = `<div class="cv">${cover(r)}<button class="x" data-x aria-label="关闭">×</button></div><div class="in">
   <div><h2 id="shT" tabindex="-1" autofocus>${esc(r.t)}</h2></div>
   <p class="full">${[type(r), r.c, r.dur ? dur(r.dur) : '', r.v != null ? `观看 ${r.v.toLocaleString()}` : '', r.deadline ? `时效到 ${nice(r.deadline)}` : ''].filter(Boolean).map(esc).join('・')}</p>
   <div>${Q().map(({ k, u }) => {
    const c = stat(r, k);
    if (mvb(k)) return `<div class="pr" data-mv="${k}"><b>${k}</b><input type="datetime-local" id="mv-${P.findIndex(x => x.k === k)}" aria-label="${k} 改期" value="${c.at}">${u ? `<a class="ghost" href="${esc(u)}" target="_blank" rel="noopener">后台</a>` : '<i></i>'}<small></small></div>`;
    if (!open(r, k)) return `<div class="pr"><b>${k}</b><span class="st-${c.s}">${WORD[c.s]}${c.at ? ' ' + nice(c.at) : ''}</span>${u && ['done', 'sched', 'wait'].includes(c.s) ? `<a class="ghost" href="${esc(u)}" target="_blank" rel="noopener">后台</a>` : '<i></i>'}${c.s === 'sched' ? '<small>预约后不能改时间，要删除重传</small>' : c.guess ? '<small>到点自动显示已发，还没有到后台核对</small>' : c.s === 'ask' ? '<small>到「待定」页决定后才能排</small>' : ''}</div>`;
    return `<div class="pr" data-k="${k}"><b>${k}</b><input type="datetime-local" id="dt-${P.findIndex(x => x.k === k)}" aria-label="${k} 发布时间" value="${slot(k)}"><button class="sw" role="switch" aria-checked="${!!sl[k] || (!p && !(chip && can2) && wants(r).includes(k))}" aria-label="${k} 要发"></button><small></small></div>`;
  }).join('')}</div>
   <div class="btns">${can || can2 ? `<button class="solid" data-save>${p ? '更新排程' : can && !(chip && can2) ? '排进去' : '存下来'}</button>` : ''}${p ? '<button class="ghost" data-del>移出排程表</button>' : ''}${r.url ? `<a class="ghost" href="${esc(r.url)}" target="_blank" rel="noopener">打开视频</a>` : ''}<button class="ghost" data-cp="t">复制标题</button></div>
   <p class="full">${esc(r.n)}</p></div>`;
  body(); d.oninput = body; if (!d.open) d.showModal(); d.scrollTop = 0;
  d.onclick = async e => {
    if (e.target === d) return d.close(); const b = e.target.closest('button'); if (!b) return;
    if ('x' in b.dataset) return d.close();
    if (b.classList.contains('sw')) { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); return body(); }
    if (b.dataset.cp) { try { await navigator.clipboard.writeText(r[b.dataset.cp]); b.textContent = '已复制'; } catch { b.textContent = '这里不能复制'; } return; }
    if ('del' in b.dataset) { d.close(); plan(r, {}); return say('已移出排程表', r.t, [['undo', '撤销']]); }
    if ('save' in b.dataset) {
      const nm = {}, b2 = []; $$('.pr[data-mv]', d).forEach(x => x.dataset.bad ? b2.push(x) : nm[x.dataset.mv] = x.querySelector('input').value.slice(0, 16)); if (b2.length) return b2[0].querySelector('input').focus();
      const md2 = moveDoc(r, nm), chg = JSON.stringify(md2 && md2.slots) !== JSON.stringify((Object.keys(movesOf(r)).length ? movesOf(r) : null));
      if (chg) { save([['moves', r, md2]], 'resched', r, md2 ? Object.entries(md2.slots).map(([k, t]) => `${k} ${nice(md2.from[k])} → ${nice(t)}`).join('；') : '取消改期'); if (!$$('.pr[data-k] .sw[aria-checked=true]', d).length) { d.close(); return md2 ? show(Object.values(md2.slots)[0]) : say('已取消改期', r.t, [['undo', '撤销']]); } }
      const o = {}, bad = []; $$('.pr[data-k]', d).forEach(x => { if (x.querySelector('.sw').getAttribute('aria-checked') !== 'true') return; const v = x.querySelector('input').value.slice(0, 16); x.dataset.bad || !v ? bad.push(x) : o[x.dataset.k] = v; });
      if (bad.length) { bad[0].querySelector('input').focus(); if (!bad[0].querySelector('small').textContent) bad[0].querySelector('small').textContent = '先选时间'; return; }
      if (!Object.keys(o).length && !p) return; d.close(); plan(r, o, P.map(x => x.k).filter(k => open(r, k) && raw(r, k) === 'todo' && !o[k])); const t = Object.values(o).sort()[0]; t ? (told(r, t), show(t)) : say('已移出排程表', r.t, [['undo', '撤销']]);
    }
  };
}
function show(at) { if (S.view !== 'board') location.hash = 'board'; requestAnimationFrame(() => { toDay(at, 1, Math.min(S.span, natural())); const c = $$('.col').find(c => c.dataset.at === at); c && (c.classList.remove('flash'), void c.offsetWidth, c.classList.add('flash')); }); }

/* ---------- 拖拽 ---------- */
const G = { x: 0, y: 0, gx: 0, gy: 0, vx: 0 };
let hold = null, justDragged = 0;

/* 下方片列：左右拖动、滚轮横移；往上拖才是排程 */
const T = { to: 0, on: false }, roomy = () => { const c = $('#cards'); return c.scrollWidth - c.clientWidth > 4; };
function slide(x) {
  const c = $('#cards'); T.to = Math.max(0, Math.min(c.scrollWidth - c.clientWidth, x));
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { c.scrollLeft = T.to; return; }
  if (T.on) return; T.on = true; let at = c.scrollLeft;
  requestAnimationFrame(function go() { if (!T.on) return; at += (T.to - at) * .22; if (Math.abs(T.to - at) < .6) { c.scrollLeft = T.to; T.on = false; return; } c.scrollLeft = at; requestAnimationFrame(go); });
}
$('#dock').addEventListener('wheel', e => {
  if (e.ctrlKey || S.fold || !roomy()) return; if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) { T.on = false; return; }
  e.preventDefault(); if (hold && hold.pan) return; const c = $('#cards'), d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? c.clientWidth : 1);
  if (Math.abs(d) < 40 && !T.on) c.scrollLeft += d; else slide((T.on ? T.to : c.scrollLeft) + d * (Math.abs(d) < 40 ? 1 : 1.8));
}, { passive: false });
function pan(e) {
  const c = $('#cards'), t = performance.now();
  if (hold.el && e.clientY < c.getBoundingClientRect().top - 6) { const h = hold; endPan(); h.el = $$('[data-drag]', c).find(x => x.dataset.drag === h.el.dataset.drag); if (h.el) start(h, e.clientX, e.clientY); return; }
  c.scrollLeft = hold.from - (e.clientX - hold.x); hold.v = (hold.px - e.clientX) / Math.max(8, t - hold.pt) * .6 + (hold.v || 0) * .4; hold.px = e.clientX; hold.pt = t;
}
function endPan(fling) {
  const h = hold; h.pan = false; justDragged = Date.now(); document.body.classList.remove('pan');
  if (fling && performance.now() - h.pt < 60 && Math.abs(h.v) > .25) { const c = $("#cards"), far = c.clientWidth * .5; slide(c.scrollLeft + Math.max(-far, Math.min(far, h.v * 260))); }
}

document.addEventListener('pointerdown', e => {
  S.nope = false; const tray = $('#cards');
  if (e.pointerType === 'mouse' && !e.button && tray.contains(e.target) && roomy()) {
    T.on = false; if (e.target === tray && e.clientY > tray.getBoundingClientRect().top + tray.clientHeight) return;
    const el = e.target.closest('[data-drag]'); hold = { tray: true, el, r: el && S.by[el.dataset.drag], x: e.clientX, y: e.clientY, id: e.pointerId, from: tray.scrollLeft }; return;
  }
  const el = e.target.closest('[data-drag]'); if (!el || e.button || e.target.closest('.sug')) return;
  const st = { el, r: S.by[el.dataset.drag], pk: el.dataset.pk, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', id: e.pointerId }; hold = st;
  if (st.touch) st.t = setTimeout(() => hold === st && start(st, st.x, st.y), 240);
});
document.addEventListener('pointermove', e => {
  if (S.drag) { G.x = e.clientX; G.y = e.clientY; return; }
  if (!hold || e.pointerId !== hold.id) return;
  if (hold.tray) {
    if (!(e.buttons & 1)) { if (hold.pan) endPan(); hold = null; return; } if (hold.pan) return pan(e);
    const dx = Math.abs(e.clientX - hold.x), up = hold.y - e.clientY; if (Math.hypot(dx, up) <= 5) return;
    if (hold.el && up > dx) return start(hold, e.clientX, e.clientY);
    Object.assign(hold, { pan: true, px: e.clientX, pt: performance.now(), v: 0 }); document.body.classList.add('pan'); return pan(e);
  }
  const far = Math.hypot(e.clientX - hold.x, e.clientY - hold.y);
  if (hold.touch) { if (far > 10) { clearTimeout(hold.t); hold = null; } } else if (far > 5) start(hold, e.clientX, e.clientY);
});
document.addEventListener('touchmove', e => { if (S.drag) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (S.drag || e.target.closest('[data-drag]')) e.preventDefault(); });
const quit = e => { if (S.drag && e && e.type === 'pointerup') { G.x = e.clientX; G.y = e.clientY; } if (hold) { clearTimeout(hold.t); if (hold.pan) endPan(e && e.type === 'pointerup'); } hold = null; if (S.drag) finish(e && e.type === 'pointerup'); };
document.addEventListener('pointerup', quit); document.addEventListener('pointercancel', quit);
document.addEventListener('dragstart', e => e.preventDefault());

function start({ el, r, pk }, x, y) {
  hush(); if (pk && pf(pk).lock) { hold = null; S.nope = true; el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); return say(pk + ' 这支不能改期', pk + ' 预约后不能改时间，只能到后台删除重传。'); } const im = el.querySelector('img'), b = im.getBoundingClientRect(), W = r.l ? 176 : 92, H = r.l ? 99 : 124, g = document.createElement('div');
  g.id = 'ghost'; g.style.cssText = `width:${W}px;height:${H}px`; g.innerHTML = cover(r); document.body.append(g);
  Object.assign(G, { x, y, gx: b.left + b.width / 2, gy: b.top + b.height / 2, vx: 0 });
  document.body.classList.add('drag'); el.classList.add('lift'); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(12);
  S.drag = { r, el, g, W, H, pk, col: null, v: {} };
  const all = items(), ks = wants(r); $$('.col').forEach(c => { const v = pk ? moveVerdict(r, pk, c.dataset.at, all) : verdict(r, c.dataset.at, ks, all); S.drag.v[c.dataset.at] = v; c.classList.toggle('bad', !v.yes.length); c.classList.toggle('half', !pk && !!v.yes.length && !!v.warn.length); c.classList.toggle('swap', !!v.swap); });
  requestAnimationFrame(loop);
}
function loop() {
  const D = S.drag; if (!D) return; const s = $('#scroll'), b = s.getBoundingClientRect(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (G.y > b.top - 40 && G.y < b.bottom + 40) { const l = G.x - b.left, r = b.right - G.x, z = Math.min(80, b.width * .11); if (l < z) s.scrollLeft -= (z - l) / 5; else if (r < z) s.scrollLeft += (z - r) / 5; }
  const tb = $('#track').getBoundingClientRect(); if (G.y > tb.top && G.y < tb.bottom && G.x > tb.left && G.x < tb.right) s.scrollLeft += (((G.x - tb.left) / tb.width * S.days.length - S.span / 2) * viewW() / S.span - s.scrollLeft) * .12;
  aim();
  let tx = G.x, ty = G.y + (D.H / 2 - 14), sc = 1;
  if (D.col && D.v[D.col.dataset.at].yes.length) { const q = D.col.getBoundingClientRect(); tx += (q.left + q.width / 2 - tx) * .55; sc = .82; }
  const px = G.gx; G.gx += (tx - G.gx) * (calm ? 1 : .24); G.gy += (ty - G.gy) * (calm ? 1 : .24); G.vx += ((G.gx - px) - G.vx) * .2;
  D.g.style.transform = `translate(${G.gx - D.W / 2}px,${G.gy - D.H / 2}px) rotate(${calm ? 0 : Math.max(-13, Math.min(13, G.vx * 1.1))}deg) scale(${sc})`;
  const t = $('#tip'); if (!t.hidden) { const w = t.offsetWidth, h = t.offsetHeight; t.style.transform = `translate(${Math.max(8, Math.min(innerWidth - w - 8, G.x + (G.x > innerWidth - w - 90 ? -w - 60 : 62)))}px,${Math.max(8, Math.min(innerHeight - h - 8, G.y - h - 10))}px)`; }
  requestAnimationFrame(loop);
}
function aim() {
  const D = S.drag, hit = document.elementFromPoint(G.x, G.y), c = hit && !hit.closest('#dock,#top') && hit.closest('.col') || null;
  D.home = !!(hit && hit.closest('#dock')); if (c !== D.col) { clear(); D.col = c; if (c) mark(c); }
}
function mark(c) {
  const { r, v } = S.drag, x = v[c.dataset.at], t = $('#tip'); c.classList.add('over'); c.classList.toggle('stop', !x.yes.length);
  $$('.cell', c).forEach(e => { const j = x.j[e.dataset.k]; e.classList.add(j && !j.no ? 'yes' : 'no'); if (j && !j.no && j.w.length) e.classList.add('warn'); });
  t.innerHTML = `<b>${esc(nice(c.dataset.at))}</b>${esc(x.yes.filter(k => x.slots[k] === c.dataset.at).join('、'))}${[...x.why, ...x.warn].map(w => `<span class="w">${esc(w)}</span>`).join('')}`; t.hidden = false;
}
function clear() { $('#tip').hidden = true; $$('.col.over').forEach(c => { c.classList.remove('over', 'stop'); $$('.cell', c).forEach(e => e.classList.remove('yes', 'no', 'warn')); }); }
function finish(ok) {
  if (ok) aim(); const D = S.drag, c = D.col, at = c && c.dataset.at, good = ok && c && D.v[at].yes.length, home = ok && !D.pk && D.home && planOf(D.r) && !D.el.closest('#dock'), undoMv = ok && D.pk && D.home;
  clear(); S.drag = null; justDragged = Date.now(); document.body.classList.remove('drag'); $$('.bad,.half,.swap').forEach(e => e.classList.remove('bad', 'half', 'swap')); D.el.classList.remove('lift');
  const to = (good ? c : D.el).getBoundingClientRect(), g = D.g; g.style.transition = 'transform .28s cubic-bezier(.2,.9,.3,1),opacity .28s';
  g.style.transform = `translate(${to.left + to.width / 2 - D.W / 2}px,${(good ? to.top + 110 : to.top + to.height / 2) - D.H / 2}px) scale(.4)`; g.style.opacity = 0; setTimeout(() => g.remove(), 300);
  if (undoMv) { if (movesOf(D.r)[D.pk]) { move(D.r, D.pk, D.r.p[D.pk].at); say('已取消改期', `${D.r.t}（${D.pk}）回到 ${nice(D.r.p[D.pk].at)}`, [['undo', '撤销']]); } else say('这支已经上传了', '不能拖回未排程，可以拖到别的时段改期。'); }
  else if (good && D.pk) { const v = D.v[at]; if (!v.same) { const sw = v.swap && { ...v.swap, to: stat(D.r, D.pk).at }; move(D.r, D.pk, at, sw); toldMove(D.r, D.pk, at, sw); const n = $$('.col').find(x => x.dataset.at === at); n && n.classList.add('flash'); } }
  else if (good) { drop(D.r, at); const n = $$('.col').find(x => x.dataset.at === at); n && n.classList.add('flash'); }
  else if (home) { plan(D.r, {}); say('已移出排程表', D.r.t, [['undo', '撤销']]); }
  else if (ok && c) say('这个时段不能放', D.v[at].why.join('；')); if (dirty) { dirty = false; draw(); }
}

/* ---------- 操作 ---------- */
document.addEventListener('click', e => {
  if (S.nope || Date.now() - justDragged < 250) { S.nope = false; e.preventDefault(); e.stopPropagation(); return; }
  const b = e.target.closest('button,[data-open]'); if (!b || b.closest('#sheet,#toast')) return; const x = b.dataset;
  if (x.sug) return drop(S.by[x.sug], x.at) && show(x.at);
  if (x.open) return S.by[x.open] && sheet(S.by[x.open], !!b.closest('#board'));
  if (x.m) { const n = x.m === 'all' ? S.days.length : +x.m, c = S.v + S.span / 2, w = spot(now()), on = w >= S.v && w <= S.v + S.span; keep(); return glide(on ? w - n * .3 : c - n / 2, n); }
  if (x.tr) { S.tr = +x.tr; return stats(); }
  if (x.d) { S.dock = x.d; S.fold = false; T.on = false; dock(); return $('#cards').scrollLeft = 0; }
  if (x.plat) return only(S.dp === x.plat ? '' : x.plat);
  if (b.id === 'dockPlat') return only('');
  if (x.lack) { S.fp = x.lack; S.ft = '全部'; S.q = ''; $('#q').value = ''; library(); return location.hash = 'library'; }
  if (x.t) { S.ft = x.t; return library(); } if (x.p) { S.fp = S.fp === x.p ? '' : x.p; return library(); }
  if (x.s) { S.ss = x.s; return library(); }
  if (x.dec) { const r = S.by[x.dec], o = { ...(S.dec[r.k] || {}) }; o[x.k] === x.v ? delete o[x.k] : o[x.k] = x.v; S.dec[r.k] = o; draw(); return put('decisions/' + r.k, o).then(k => k && note('dec', r, `${x.k}：${o[x.k] || '改回待定'}`)); }
  if (b.id === 'gap') return x.at && show(x.at);
  if (b.id === 'dockFold') { S.fold = !S.fold; return dock(); }
  if (b.id === 'goNow') return toDay(now(), 1);
  if (b.id === 'prev' || b.id === 'next') return glide(S.v + (b.id === 'next' ? 1 : -1) * Math.max(.5, S.span * .8));
  if (b.id === 'copyRun') navigator.clipboard.writeText(runTxt()).then(() => say('已复制执行指令', '贴到和 Claude 的对话里送出，它会先跟你核对清单。'), () => say('这里不能复制', '请到排程表下方选取文字复制。'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.drag) return finish(false);
  if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.target.matches('input') && undo.length) { e.preventDefault(); return back(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card')) { e.preventDefault(); sheet(S.by[e.target.dataset.open]); }
});
/* 滑轨：中间移动、两端缩放；排程表的空白处也能抓着左右移动，触控板双指捏合可以缩放 */
{
  const s = $('#scroll'), tr = $('#track'), th = $('#thumb'); let m = null, raf = 0, ev = null;
  s.addEventListener('scroll', () => { if (Date.now() - own < 80 || !S.w) return; S.v = s.scrollLeft * S.span / viewW(); thumb(); }, { passive: true });
  tr.addEventListener('pointerdown', e => {
    if (e.button) return; e.preventDefault(); cancelAnimationFrame(fly); const b = tr.getBoundingClientRect(), N = S.days.length, d = (e.clientX - b.left) / b.width * N; let h = e.target.closest('.hd'); h = h && (h.classList.contains('l') ? 'l' : 'r');
    if (!h && !e.target.closest('#thumb')) look(d - S.span / 2, S.span);
    m = { h, x: e.clientX, a: S.v, n: S.span, f: N / b.width }; tr.setPointerCapture(e.pointerId); tr.classList.add(h ? 'size' : 'grab');
  });
  const step = () => { raf = 0; if (!m) return; const N = S.days.length, d = (ev - m.x) * m.f, z = m.a + m.n;
    if (m.h === 'l') { const a = Math.max(0, Math.min(z - MIN, m.a + d)); look(a, z - a); } else if (m.h === 'r') look(m.a, Math.max(MIN, Math.min(N - m.a, m.n + d))); else look(m.a + d, m.n); };
  s.addEventListener('pointerdown', e => { if (e.button || e.pointerType !== 'mouse' || e.target.closest('.it')) return; cancelAnimationFrame(fly); m = { x: e.clientX, a: S.v, n: S.span, f: -S.span / viewW() }; s.setPointerCapture(e.pointerId); s.classList.add('grab'); });
  for (const el of [tr, s]) { el.addEventListener('pointermove', e => { if (!m) return; ev = e.clientX; raf = raf || requestAnimationFrame(step); }); for (const v of ['pointerup', 'pointercancel']) el.addEventListener(v, e => { if (m && raf) { cancelAnimationFrame(raf); step(); } if (m && m.h) keep(); m = null; tr.classList.remove('grab', 'size'); s.classList.remove('grab'); }); }
  s.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const b = s.getBoundingClientRect(), r = (e.clientX - b.left) / b.width, n = Math.max(MIN, Math.min(S.days.length, S.span * Math.exp(e.deltaY * .01))); look(S.v + r * (S.span - n), n); keep(); }, { passive: false });
  th.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], h = e.target.closest('.hd'); if (!d) return; e.preventDefault(); if (!h) return glide(S.v + d * Math.max(.5, S.span * .25)); const q = Math.max(.25, S.span * .1) * d; h.classList.contains('l') ? glide(S.v + q, S.span - q) : glide(S.v, S.span + q); keep(); });
}
/* 平台那一栏：按住上下拖，换排列顺序 */
{
  const el = $('#rail'), B = $('#board'); let g = null;
  const css = document.createElement('style'); css.textContent = P.map((_, i) => `#board.sort [data-i="${i}"]{transform:translateY(var(--s${i},0px))}#board[data-g="${i}"] [data-i="${i}"]{z-index:4;transition:none;background:var(--g3)}`).join(''); document.head.append(css);
  const begin = () => { g.on = 1; const h = g.b.offsetHeight; g.h = h; g.to = g.i; B.classList.add('sort'); B.dataset.g = g.i; document.body.classList.add('drag'); if (g.touch && navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(12); };
  const mv = y => { const n = P.length, d = Math.max(-g.i * g.h, Math.min((n - 1 - g.i) * g.h, y - g.y)); g.to = g.i + Math.round(d / g.h); B.style.setProperty('--s' + g.i, d + 'px'); for (let i = 0; i < n; i++) if (i !== g.i) B.style.setProperty('--s' + i, (i > g.i && i <= g.to ? -g.h : i < g.i && i >= g.to ? g.h : 0) + 'px'); };
  const end = ok => { if (!g) return; clearTimeout(g.t); const { on, i, to } = g; g = null; if (!on) return; justDragged = Date.now(); document.body.classList.remove('drag');
    B.classList.remove('sort'); delete B.dataset.g; P.forEach((_, n) => B.style.removeProperty('--s' + n)); if (ok && to !== i) shift(i, to); };
  const shift = (i, to) => { const o = [...S.order], [k] = o.splice(i, 1); o.splice(to, 0, k); S.order = o; draw(); put('prefs/main', { order: o, at: now() }); };
  el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-plat]'); if (!b || e.button) return; g = { b, i: +b.dataset.i, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', id: e.pointerId }; if (g.touch) { const q = g; g.t = setTimeout(() => g === q && begin(), 260); } });
  document.addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; const far = Math.hypot(e.clientX - g.x, e.clientY - g.y); if (!g.on) { if (g.touch) { if (far > 10) { clearTimeout(g.t); g = null; } return; } if (far < 5) return; begin(); } mv(e.clientY); });
  document.addEventListener('pointerup', () => end(1)); document.addEventListener('pointercancel', () => end(0));
  document.addEventListener('touchmove', e => { if (g && g.on) e.preventDefault(); }, { passive: false }); el.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && g && g.on) end(0); });
  el.addEventListener('keydown', e => { const b = e.target.closest('[data-plat]'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!b || !d || !e.altKey) return; e.preventDefault(); const i = +b.dataset.i, to = i + d; if (to < 0 || to >= P.length) return; shift(i, to); $(`#rail [data-i="${to}"]`).focus(); });
}
$('#q').oninput = e => { S.q = e.target.value; library(); };

function route() {
  const v = ['board', 'library', 'stats', 'pending', 'log'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'board', ch = v !== S.view; S.view = v;
  for (const x of ['board', 'library', 'stats', 'pending', 'log']) $('#v-' + x).hidden = x !== v; $('#dock').hidden = v !== 'board'; if (v === 'board') dockHint();
  $$('#nav a').forEach(a => { const on = a.hash === '#' + v; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (ch) scrollTo(0, 0); if (v === 'board' && S.days.length) { const back = S.w; look(S.v || 0, S.span); if (!back) toDay(now()); }
}
addEventListener('hashchange', route); addEventListener('resize', () => { if (S.view === 'board') { look(S.v, S.span); dockHint(); } });

let dirty = false;
function draw() {
  if (S.drag) return dirty = true;
  if (!P.length || !STD.length) return void ($('#sync').textContent = '还没有设置平台或时段，请检查 config.js');
  hero(); board(); exec(); dock(); library(); stats(); pending(); logs();
  const s = $('#sync'); if (S.sync) { const h = (Date.now() - ms(S.sync)) / 36e5; s.textContent = `${S.local ? '本机模式，' : ''}数据同步于 ${md(S.sync)} ${S.sync.slice(11)}${h > 24 ? '，超过一天了' : ''}`; s.className = h > 24 ? 'old' : ''; } else s.textContent = S.err || '连接中';
}

/* ---------- 液态金属背景 ---------- */
function metal() {
  const c = $('#metal'), gl = c.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r,m;uniform float t;
  float h(vec2 p){float a=0.;for(int i=1;i<5;i++){float f=float(i);p+=vec2(sin(p.y*1.35+t*.55+f*1.7),cos(p.x*1.15-t*.42+f*2.3))*.62/f*1.15;a+=sin(p.x*.9+p.y*.7)/f;}return a;}
  void main(){vec2 u=gl_FragCoord.xy/r,p=(gl_FragCoord.xy-.5*r)/r.y*2.1+vec2(3.,1.);p+=(m-.5)*.35;float e=.012;
  float a=h(p),b=h(p+vec2(e,0.)),c=h(p+vec2(0.,e));vec3 n=normalize(vec3((a-b)/e,(a-c)/e,1.5));
  float y=n.y*.5+.5,x=n.x*.5+.5;float s=smoothstep(.44,.5,y)*smoothstep(.78,.56,y);float k=pow(max(0.,dot(n,normalize(vec3(-.5,.75,.55)))),26.);
  float band=.5+.5*sin(y*13.+x*5.);float v=.05+.42*band*band*band+1.05*s*(.5+.5*x)+k*1.7;
  vec3 q=mix(vec3(.80,.86,.92),vec3(1.,.985,.95),x)*v;q=q/(1.+q*.28);
  float f=smoothstep(.34,.80,u.x+(u.y-.5)*.25);f*=smoothstep(0.,.22,u.y)*.75+.25;
  gl_FragColor=vec4(mix(vec3(.039,.043,.047),q,f*.92),1.);}`));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return; gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(p, n), R = U('r'), T = U('t'), M = U('m'); let on = true, last = 0, mx = .5, my = .5, sx = .5, sy = .5;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, size = () => { const k = Math.min(1, 900 / c.clientWidth); c.width = Math.max(2, c.clientWidth * k); c.height = Math.max(2, c.clientHeight * k); gl.viewport(0, 0, c.width, c.height); };
  const paint = t => { sx += (mx - sx) * .05; sy += (my - sy) * .05; gl.uniform2f(R, c.width, c.height); gl.uniform2f(M, sx, sy); gl.uniform1f(T, 4 + t / 4200); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const ro = new ResizeObserver(() => { if (c.clientWidth) { size(); paint(last); } }); ro.observe(c);
  if (calm) return; const io = new IntersectionObserver(e => on = e[0].isIntersecting); io.observe(c);
  $('#hero').addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = 1 - (e.clientY - b.top) / b.height; });
  const run = t => { if (on && !document.hidden && !S.drag && t - last > 33) { last = t; paint(t); } requestAnimationFrame(run); }; requestAnimationFrame(run);
}

/* ---------- 连接 ---------- */
/* 本机模式：和 claude.ai 资料库同样的用法，存在这个浏览器里 */
function localDb(seed) {
  const key = 'launch-board:' + (C.id || C.brand || ''), subs = []; let D = {};
  const load = () => { try { D = JSON.parse(localStorage.getItem(key)) || {}; } catch { D = {}; } }; load();
  const doc = p => { const v = p in seed ? seed[p] : D[p]; return { id: p.split('/')[1], exists: v != null, data: () => v, metadata: { fromCache: false } }; };
  const list = c => ({ docs: Object.keys(D).filter(p => p.startsWith(c + '/')).map(doc) }), fire = c => subs.forEach(s => s.c === c && s.f());
  const write = (p, v) => { load(); v == null ? delete D[p] : D[p] = v; localStorage.setItem(key, JSON.stringify(D)); fire(p.split('/')[0]); };
  const on = (c, f) => { subs.push({ c, f }); f(); };
  addEventListener('storage', e => { if (e.key === key) { load(); subs.forEach(s => s.f()); } });
  const col = (c, sort, n) => ({ onSnapshot: cb => on(c, () => { let d = list(c).docs; if (sort) d = d.sort((a, b) => a.data()[sort] < b.data()[sort] ? 1 : -1).slice(0, n); cb({ docs: d }); }),
    orderBy: f => ({ limit: k => col(c, f, k) }), add: async v => { load(); const old = Object.keys(D).filter(p => p.startsWith(c + '/')).sort(); old.slice(0, Math.max(0, old.length - 199)).forEach(p => delete D[p]); write(c + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), v); } });
  return { doc: p => ({ set: async v => write(p, v), delete: async () => write(p, null), onSnapshot: cb => on(p.split('/')[0], () => cb(doc(p))) }), collection: c => col(c) };
}
async function connect() {
  const slow = setTimeout(() => { if (!S.ready) { S.err = '数据还没连上，请确认已登录'; draw(); } }, 10000);
  try { db = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch { db = null; }
  if (!db && window.BOARD_DATA) { db = localDb(window.BOARD_DATA); S.local = true; }
  if (!db) { clearTimeout(slow); S.err = '读不到数据，请登录后从 claude.ai 打开'; return draw(); }
  const bad = e => { S.err = '数据连接中断，刷新再试'; draw(); }, wrap = f => s => { f(s); draw(); };
  let first = true;
  db.doc('ledger/main').onSnapshot(s => {
    const d = s.data(); if (!d) { if (!s.metadata.fromCache) { S.ready = true; S.err = '还没导入数据'; draw(); } return; }
    clearTimeout(slow); S.rows = d.rows; S.by = Object.fromEntries(d.rows.map(r => [r.k, r])); S.sync = d.sync; S.ready = true; draw(); if (first) { first = false; toDay(now()); }
  }, bad);
  db.doc('ledger/stats').onSnapshot(wrap(s => { S.stats = s.data() || null; }), bad);
  db.doc('prefs/main').onSnapshot(wrap(s => setOrder((s.data() || {}).order)), bad);
  db.collection('moves').onSnapshot(wrap(s => { S.moves = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); }), bad);
  db.collection('plans').onSnapshot(wrap(s => { S.plans = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); }), bad);
  db.collection('decisions').onSnapshot(wrap(s => { S.dec = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); }), bad);
  db.collection('log').orderBy('t', 'desc').limit(120).onSnapshot(s => { S.log = s.docs.map(d => d.data()); logs(); }, bad);
}
const hot = window.claude && window.claude.hot;
function boot(d = {}) { Object.assign(S, d.s || {}); document.documentElement.style.setProperty('--n', P.length || 1); $('#brand').textContent = C.brand || '我的频道'; $('#mark').textContent = C.boardName || '发片排程台'; document.title = (C.brand || '我的频道') + (C.boardName || '发片排程台'); $('#q').value = S.q; metal(); route(); draw(); connect(); setInterval(tick, 1000); tick(); }
if (hot && hot.snapshot) hot.snapshot(() => ({ s: { span: S.span, tr: S.tr, dock: S.dock, dp: S.dp, fold: S.fold, q: S.q, ft: S.ft, fp: S.fp, ss: S.ss } }));
hot && hot.ready ? hot.ready(boot) : boot();
}
