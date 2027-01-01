// The screens of `openfactory open`: the opening, every factory at once, and the pages of one. Each is a plain function of the
// state, so a test reads the same screen a person does.
import { blockPicture, curve, FLOW, rest, run, short, bars, belt, beside, blocks, bold, card, chart, column, cut, dim, ends, ground, HERE, ink, large, left, meter, middle, mix, name, on, pad, pick, pill, ruler, size, spinner, whole, wrap } from './draw.mjs';
import { accountCards, CARDS } from './account-cards.mjs';
import { FULL, worst, toldBy } from './accounts.mjs';
import { canAllow, canAlone, canChat, holds, stays } from './chats.mjs';
import { suggest } from './commands.mjs';
import { CONNECT_WIDTH, connectLines, connectPage, installPage, missingLine, missingRows, nextStep, heldLines, heldRows, rank } from './connect.mjs';
import { countOf, doing, doingLines, doingPage } from './doing.mjs';
import { finder } from './find.mjs';
import { slashes, helpPage, hints, homeLines, homePage, fits, settingLines, settingsPage, wishOf } from './home.mjs';
import { foot } from './keymap.mjs';
import { begin, faults, isOpen, linesOf, through } from './lines.mjs';
import { DAYS, table, trendLine, typical, verdict } from './pace.mjs';
import { quietFor, quietWords } from './pulse.mjs';
import { answers, asksFirst, brandOf, handing, item, picker, wantsOf, called, field, heat, mark, named, percent, talk, waiting, rowsAround } from './talk.mjs';
import { taskLine, took } from './tasks.mjs';
import { many, sumOf } from './usage.mjs';
import { otherPeriod, usagePage, weekCurve, weekOf } from './usage-page.mjs';
import { withUnit } from './watch.mjs';
import { goesOn } from './who.mjs';

export const TABS = ['Overview', 'Performance', 'Work', 'Numbers', 'Setup'];
const SIDE = 32;
const FIXED = 8;
const sideOf = (width) => (width >= 100 ? SIDE : 0);
export const roomOf = (width, alone = false) => width - (alone ? 0 : sideOf(width)) - 4;
/** How many lines of a page show at once. */
export const inside = (height) => height - FIXED;
const inChatOf = (s) => s.view === 'chat' && !s.form && !s.find && !s.help;
const READ = 104; // a line longer than this is hard to read
/** The place a chat has: all of the window, or what the menu leaves when a person opened it. */
export const chatRoom = (s, { width, height }) => { const side = s.menu || s.side ? sideOf(width) : 0; const room = width - side - 4; return { side, room, text: Math.min(room, READ), high: height - 4 }; };

export function since(from, now) {
  const m = from === null ? NaN : Math.max(0, Math.round((now - Date.parse(from)) / 60_000));
  return Number.isNaN(m) ? '' : m < 60 ? `${m} min` : m < 48 * 60 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} days`;
}
const LOOK = { good: ['✓', 'good', '运行良好'], look: ['!', 'warn', '需要看一眼'], unknown: ['?', 'dim', '还说不准'] };
const MARK = { over: ['✗', 'bad'], old: ['?', 'warn'], few: ['?', 'warn'], none: ['?', 'warn'], ok: ['✓', 'good'] };
const ORDER = Object.keys(MARK);
const entry = (mark, words, end, width) => ends(`${mark} ${cut(words, width - 3 - size(end))}`, dim(end), width);
const more = (list, most, page) => (list.length > most ? [...list.slice(0, most), dim(`  还有 ${list.length - most} 条，在${page}`)] : list);
const whoIn = (x) => [x.short, x.who].filter(Boolean).join(' ');
const people = (list, sign, now, width, sel, quiet = () => 0, all = false) => {
  const names = Math.min(Math.floor(width * 0.35), Math.max(0, ...list.map((x) => size(whoIn(x))))); // one column, so the work lines up
  return list.flatMap((x) => {
    const min = quiet(x);
    const end = min ? `安静 ${since(new Date(now - min * 60_000).toISOString(), now)}` : since(x.since, now);
    return [pick(sel === x, ends(`${min ? ink('○', 'warn') : sign} ${names ? `${bold(pad(cut(whoIn(x), names), names))}  ` : ''}${cut(x.what, Math.max(4, width - (names ? names + 5 : 3) - size(end)))}`, min ? ink(end, 'warn') : dim(end), width)), ...(all && x.instead ? [dim(cut(`  ${x.instead}`, width))] : [])];
  });
};
// Less time is better, more shipped is better.
const change = (m, better) => (m.startsWith('↑') || m.startsWith('↓') ? ink(m, m.startsWith(better) ? 'good' : 'warn') : dim(m === '=' ? '和之前一样' : m));
/** Cards with one number each. */
function tiles(width, ...all) {
  const made = all.map(([title, value, under, tone, colour]) => ({ title, tone, lines: (w) => [bold(ink(value, colour ?? 'text')), size(under) > w ? under.replace('in 7 days', '7 days') : under] }));
  return width >= 72 ? beside(width, ...made) : [...beside(width, ...made.slice(0, 2)), ...beside(width, ...made.slice(2))];
}
const flow = (p) => { const rows = p ? table(p) : []; return [
  ['已交付', p ? String(p.now.shipped) : '–', p ? `${change(rows[0][3], '↑')} ${dim('7 天内')}` : dim('没有历史')],
  ['落地耗时', typical(p), p ? `${change(rows[1][3], '↓')} ${dim('典型值')}` : ''],
]; };

/** The two weeks: this one bright, the one before quiet. */
const weeks = (p, width, high, grow, values) => {
  const each = column(DAYS, width);
  const half = each * (DAYS / 2);
  return [...curve(p.days, each * DAYS, high, FLOW, grow), ...(values && each >= 5 ? [p.days.map((v, i) => { const t = middle(String(v), each - 1); return `${i < DAYS / 2 ? dim(t) : t} `; }).join('')] : []),
    `${dim(pad(cut(half > 16 ? '上一周' : '上周', half - 1), half))}${ink(cut('最近 7 天', half), 'pink')}`, ...(p.partial ? [ink('这里只有部分历史，所以这个数字偏低。', 'warn')] : [])];
};
const numbersOf = (s) => [...s.numbers].sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state));
const valueOf = (n) => (n.state === 'none' ? '未测量' : `${withUnit(n.value, n.unit)}${n.state === 'old' ? '，已过时' : n.state === 'few' ? '，样本太少' : ''}`);
const limitOf = (n) => `${n.max === undefined ? '至少' : '至多'} ${withUnit(n.max ?? n.min, n.unit)}`;
const numberCard = (n, grow, sel) => { const [sign, colour] = MARK[n.state]; return { title: '', lines: (w) => [
  ...wrap(n.title, w - 2).map((l, i) => pick(!i && sel === n, `${i ? ' ' : ink(sign, colour)} ${bold(l)}`)),
  ends(`  ${ink(valueOf(n), colour)}`, dim(limitOf(n)), w), `  ${ruler(n.value, n.max ?? n.min, n.max !== undefined, w - 2, colour, grow)}`,
  ...(n.state !== 'ok' ? wrap(`为什么重要：${n.why}`, w - 2).map((l) => dim(`  ${l}`)) : [])] }; };
/** Cards in two columns where there is room, and one below the other where not. */
const grid = (list, width) => (width < 84 ? list.flatMap((c) => beside(width, c)) : Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2)).flatMap((two) => beside(two.length < 2 && list.length > 1 ? (width - 2) >> 1 : width, ...two)));
const isQuiet = (s) => s?.live === false;
const held = (s) => `${s.rows.filter((r) => !isOpen(r)).length} of ${s.rows.length} rows hold${s.without?.length ? `, ${s.without.length} left out` : ''}`;
const found = (s, r, width) => faults(s, r).flatMap(({ message, files }) => [...wrap(message, width - 4).map((l) => dim(`    ${l}`)), ...(files.length ? [`    ${ink(cut(`${files[0]}${files.length > 1 ? ` 等 ${files.length - 1} 个` : ''}`, width - 4), 'pink')}`] : [])]);

// The six building blocks with what is in them here, and the team that works with them.
function made(s, width, sel) {
  const t = s.setup?.team;
  if (!t) return [];
  const one = (id, title, holds, ...lines) => ({ title, tone: holds ? 'good' : 'dim', lines: (w) => [...(width >= 84 ? ['', ...blockPicture(id, !!holds).map((l) => middle(l, w)), ''] : []), ...lines.flatMap((l) => wrap(l, w, 3))] });
  const few = (l, n = 4) => (l.length > n ? `${l.slice(0, n).join(', ')} 等 ${l.length - n} 个` : l.join(', '));
  const readers = t.roles.filter((r) => r.reviews).map((r) => r.name);
  const all = [one('roles', '角色', true, few(t.roles.map((r) => r.name))), one('workflows', '工作流', t.flows.length, few(t.flows) || '还没有'), one('checks', '检查', t.checks || readers.length, [t.checks ? `在 ${t.steps} 个步骤中的 ${t.checks} 处运行` : '', readers.length ? `${few(readers, 2)} 会审阅每一次改动` : ''].filter(Boolean).join('。') || '还没有'),
    one('limits', '上限', t.asks, t.asks ? `${t.steps} 个步骤里有 ${t.asks} 个说明何时该问你` : '还没有步骤要你确认'), one('standard', '标准', s.rows.length && !s.rows.some(isOpen), held(s)), one('numbers', '数字', s.numbers.length, s.numbers.length ? `${s.numbers.length} 个带上限` : '还没有。说出你想盯着什么')];
  const names = Math.max(...t.roles.map((r) => size(r.name)));
  const does = (r) => `${r.edits ? '做实际工作' : r.reviews ? '审阅它，自己不改任何东西' : '统筹，自己不改任何东西'}${r.hands.length ? `，交给 ${r.hands.map((h) => t.roles.find((x) => x.id === h)?.name ?? h).join(' 和 ')}` : ''}`;
  return [...(width < 84 ? grid(all, width) : [...beside(width, ...all.slice(0, 3)), ...beside(width, ...all.slice(3))]),
    ...beside(width, { title: '团队', lines: (w) => t.roles.map((r) => { const who = !r.edits && !r.reviews ? '' : s.ai?.[r.id] ? ink(cut(s.ai[r.id], 20), 'pink') : dim('没有固定的 AI'); return pick(sel === r, ends(`${ink('■', r.reviews ? 'good' : r.edits ? 'pink' : 'warn')} ${bold(pad(r.name, Math.min(names, 20)))}  ${dim(does(r))}`, who, w)); }) })];
}
const PAGES = {
  Overview(s, { width, now, tick, grow, sel, quiet }) {
    const { state, why } = verdict(s);
    const [sign, colour, words] = LOOK[state];
    const dark = numbersOf(s).filter((n) => !['ok', 'over'].includes(n.state)); // what is over its limit stands under "Needs a look"
    const reasons = { title: words, tone: colour, lines: (w) => (why.length ? more(why.map((x) => pick(sel === x, `${ink(sign, colour)} ${cut(x, w - 2)}`)), 6, '其他页面') : [`${ink('✓', 'good')} 没有需要看的东西`]) };
    const shipped = { title: '每天交付', lines: (w) => (s.pace ? weeks(s.pace, w, 4, grow) : [dim('这里的 Git 没有可读取的历史')]) };
    const needs = { title: '等你处理', tone: s.needs.length ? 'warn' : 'dim', lines: (w) => (s.needs.length ? more(people(s.needs, ink('!', 'warn'), now, w, sel), 5, '工作') : [dim('没有东西在等你')]) };
    const work = { title: '在工作中', lines: (w) => (s.working.length ? more(people(s.working, spinner(tick), now, w, sel, quiet), 5, '工作') : [dim('现在没有人在工作')]) };
    const own = { title: '数字', lines: (w) => (s.numbers.length ? [blocks(numbersOf(s).reverse().map((n) => MARK[n.state][1]), w), `${s.numbers.filter((n) => n.state === 'ok').length} of ${s.numbers.length} within their limits`, ...more(dark.map((n) => entry(ink(...MARK[n.state]), n.title, valueOf(n), w)), 3, '数字')] : [dim('还没有上限')]) };
    const setup = { title: '设置', lines: (w) => [...(s.rows.length ? [blocks([...s.rows.filter((r) => !isOpen(r)).map(() => 'good'), ...s.rows.filter(isOpen).map(() => 'bad')], w)] : []), held(s)] };
    return [...tiles(width, ...flow(s.pace), ['现在在工作中', String(s.working.length), dim(s.working.length === 1 ? 'agent' : 'agents')], ['等你', String(s.needs.length), s.needs.length ? ink('等待中', 'warn') : dim('没有东西在等'), s.needs.length ? 'warn' : 'dim', s.needs.length ? 'warn' : 'text']),
      ...grid([reasons, shipped, needs, work, own, setup], width)];
  },
  Performance(s, { width, low, grow }) {
    if (!s.pace) return card('', [dim('这里的 Git 没有可读取的历史')], width);
    const p = s.pace;
    const [, , fixes, back] = table(p);
    const trends = numbersOf(s).filter((n) => n.trend);
    const teams = (s.departments ?? []).filter((d) => d.pace);
    return [...tiles(width, ...flow(p), ['返修', fixes[1], dim(`之前 ${fixes[2]}`)], ['退回', back[1], dim(`之前 ${back[2]}`)]),
      ...beside(width, { title: `每天交付，在 ${p.branch}`, lines: (w) => weeks(p, w, low ? 5 : 8, grow, true) }),
      ...(teams.length ? beside(width, { title: '各部门，7 天内完成', lines: (w) => teams.map((d) => ends(cut(d.title, w - 34), `${d.pace.now.shipped}, ${d.pace.before.shipped} 上一周`, w)) }) : []),
      ...grid(trends.map((n) => ({ lines: (w) => [...wrap(n.title, w - 2).map((l, i) => `${i ? ' ' : ink(...MARK[n.state])} ${bold(l)}`), ends(`  ${ink(bars(n.trend), 'pink')}`, dim(cut(trendLine(n).slice(bars(n.trend).length + 2), w - n.trend.length - 4)), w)] })), width)];
  },
  Work: (s, { width, now, tick, sel, quiet }) => [...(s.goals?.some((g) => !g.done) ? beside(width, { title: '几件大事', lines: (w) => s.goals.flatMap((g) => (g.done ? [] : [
    pick(sel === g, ends(`${g.look.length || g.ask.length ? ink('✗', 'warn') : ink('✓', 'good')} ${bold(cut(g.title, w - 16))}`, dim(g.owner ? `试过 ${g.tries} 次` : ''), w)),
    ...[...g.ask.map((x) => `等你：${x}`), ...g.look, ...g.alone].map((x) => dim(cut(`    ${x}`, w)))])) }) : []), ...beside(width, { title: `等你处理，${s.needs.length}`, tone: s.needs.length ? 'warn' : 'dim', lines: (w) => (s.needs.length ? people(s.needs, ink('!', 'warn'), now, w, sel, undefined, true) : [dim('没有东西在等你')]) }),
    ...beside(width, { title: `在工作中，${s.working.length}`, lines: (w) => (s.working.length ? people(s.working, spinner(tick), now, w, sel, quiet, true) : [dim('现在没有人在工作'), `${pill('n', 'pink')}  给一个 agent 派活`]) }),
    ...(through(s).length ? beside(width, { title: '经过', lines: (w) => through(s).map((t) => pick(sel === t, ends(`${t.state === 'end' ? ink('✓', 'good') : ink('·', 'pink')} ${dim(t.short)} ${cut(t.task, w - 39)}`, dim(cut(t.state === 'end' ? `${t.nothing ? '没有改动' : '已完成'} · ${since(t.since, now)}` : t.state === 'over' ? '超时' : t.state === 'paused' ? '在两步之间暂停' : '在它自己的分支上', 26)), w))) }) : [])],
  Numbers: (s, { width, grow, sel }) => (s.numbers.length ? grid(numbersOf(s).map((n) => numberCard(n, grow, sel)), width) : card('', [dim('还没有上限。它们写在 .openfactory.json 的 "watch" 下面')], width)),
  Setup(s, { width, sel }) {
    const open = s.rows.filter(isOpen);
    const places = [...new Set(s.rows.map((r) => r.station))];
    const holds = places.map((p) => [p, s.rows.filter((r) => r.station === p && !isOpen(r)), s.rows.filter((r) => r.station === p)]).filter(([, a]) => a.length);
    const first = begin(s)[0];
    return [...(first ? beside(width, { title: '从这里开始', tone: 'pink', lines: (w) => [pick(sel === 'setup', bold(cut(first.title, w))), dim(cut(s.built ? 'Enter 会把它们显示出来，并交给你的 agent' : '一个团队、它的工作流、它的检查和它的上限，作为你项目里的文件', w))] }) : []), ...made(s, width, sel), ...beside(width, { title: '设置', lines: (w) => [...(s.rows.length ? [blocks([...s.rows.filter((r) => !isOpen(r)).map(() => 'good'), ...open.map(() => 'bad')], w)] : []), held(s)] }),
      ...(s.departments?.length ? grid(s.departments.map((d) => ({ title: d.title, tone: d.meets ? 'good' : 'warn', lines: (w) => [blocks(Array.from({ length: d.of }, (_, i) => (i < d.met ? 'good' : 'bad')), w), `${d.met} of ${d.of} rows`] })), width) : []),
      ...(open.length ? beside(width, { title: `仍未成立，${open.length}`, tone: 'bad', lines: (w) => open.flatMap((r) => [pick(sel === r, `${ink('✗', 'bad')} ${bold(cut(r.title, w - 2))}`), ...found(s, r, w)]) }) : []),
      ...grid(holds.map(([p, good, all]) => ({ title: `${p ? p[0].toUpperCase() + p.slice(1) : '成立'}, ${good.length} of ${all.length}`, tone: good.length === all.length ? 'good' : 'dim', lines: (w) => good.flatMap((r) => wrap(r.title, w - 2).map((l, i) => pick(!i && sel === r, `${i ? ' ' : ink('✓', 'good')} ${l}`))) })), width)];
  },
};

// What a page rests on. When that could not be read, the page says so first, so nobody takes it for good news.
const RESTS_ON = { Performance: ['history'], Work: ['status', 'tasks'], Numbers: ['limits', 'status'], Setup: ['setup'] };
const unread = (s, tab, width) => (RESTS_ON[tab] ?? []).map((part) => s.unread?.[part]).filter(Boolean).flatMap((x) => [ink(cut(`! ${x}`, width), 'warn'), '']);

export const soonest = (r, now) => { const t = Date.parse(r ?? ''); return Number.isNaN(t) ? r : `in ${since(new Date(now - (t - now)).toISOString(), now)}`; };
export const leftOf = (l) => `${Math.max(0, Math.round(100 - l.used))}% left`;
const OF = { 'Now, 5 hours': 'of 5 hours', Today: 'of today', 'This month': 'of the month' };
const ofWhat = (title) => OF[title] ?? title.replace(/^This week/, 'of the week');
export const SAID = { asking: '正在询问…', in: '已登录', out: '未登录', gone: '未安装', unknown: '没有说明是否已登录', late: '没有及时应答' };
const did = (w) => (w?.steps ? `${w.steps} ${w.steps === 1 ? '步' : '步'}，7 天内共 ${took(w.seconds)}` : '7 天内没有经由 OpenFactory 的工作');
/** What a form says beside an account, and whether it is a good first choice. */
export const roomIn = (all, presets = []) => { const by = accountsRoom(all); return { ...by, ...Object.fromEntries(presets.filter((p) => !by[p.name]).map((p) => [p.name, { free: by[p.account]?.free ?? false, preset: true, says: [`preset: ${p.account}`, p.model].filter(Boolean).join(' · ') }])) }; };
const accountsRoom = (all) => Object.fromEntries((all ?? []).map((a) => [a.name, { ...(a.label ? { label: called(a).filter(Boolean).join(' ') } : {}), free: !['out', 'gone', 'late'].includes(a.state) && worst(a) < FULL, says: [a.title, a.plan, a.state === 'in' ? (worst(a) < 0 ? null : `${Math.round(worst(a))}% used`) : a.state === 'asking' ? null : SAID[a.state]].filter(Boolean).join(' · ') }]));
const accountLine = (a, w, now, may = []) => ({ ...(a.talks ? {} : { allow: a.name, may: may.includes(a.name) }), ...(a.state === 'out' && a.can ? { act: { signIn: a.name } } : {}), id: `account:${a.name}`, of: a, title: called(a).filter(Boolean).join(' '), live: true, acts: a.state === 'gone' ? [] : [...(a.chats && a.state !== 'out' ? [{ key: 'o', say: '和它开始一个对话', form: { kind: 'chat', account: a.name } }] : []), ...(a.can ? [{ key: 'g', say: a.state === 'in' ? '再登录一次，或换一个人登录' : '登录', signIn: a.name }] : []), ...(a.talks ? [] : [{ key: 'y', say: may.includes(a.name) ? '不再让它代为顶上' : '当某个地方的 worker 没有余量时让它代为顶上', allow: a.name }]), { key: 'e', say: '给它换个名字', form: { kind: 'label', account: a.name } }, ...(a.added ? [{ key: 'x', say: a.held ? '把它从列表上移走。它仍然是登录着的' : '把它登出并从列表上移走', again: '再按一次 x 就把它移走', twice: true, takeOff: a.name }] : [])],
  parts: [['现在', [[a.title, a.plan, SAID[a.state], w?.busy ? `正忙着 ${w.busy} 个${w.busy === 1 ? '任务' : '任务'}` : null].filter(Boolean).join(' · ')]], ...(a.limits.length ? [['已用', a.limits.map((l) => `${l.title}: ${leftOf(l)}, ${l.used}% used${l.resets ? `, starts again ${soonest(l.resets, now)}` : ''}`)]] : a.state === 'in' ? [['已用', ['它还没有说出来。']]] : []),
    ...usedBy(a, now), ['经由 OpenFactory', [a.talks ? '它在这里聊天。它还不能构建或审阅。' : did(w)]], ...(may.includes(a.name) ? [['代为顶上', ['是，在每个项目里，当某个地方的 worker 没有余量时。']]] : []), ['它是怎么保存的', ['这个登录由 agent 自己保存。OpenFactory 只问它用了多少，从不读取密码或密钥。']]] });
/** Every account, with what is used of it. */
/** A new chat: what the person wants, and which account does it. */
function newChatPage(f, { accounts = [], folder }, width) {
  const get = (id) => f.fields.find((x) => x.id === id);
  const on = f.fields[f.on]?.id;
  const [words, who, model, other, at] = ['words', 'account', 'model', 'named', 'folder'].map(get);
  const names = who.options.map((o) => o.value);
  const chosen = accounts.find((a) => a.name === names[who.at]);
  const free = accounts.filter((a) => names.includes(a.name) && a.state === 'in' && worst(a) >= 0);
  const most = free.length > 1 ? free.reduce((a, b) => (worst(b) < worst(a) ? b : a)) : null;
  const typed = (x, here) => { const at = x.caret ?? x.value.length; return here ? `${x.value.slice(0, at)}▏${x.value.slice(at)}` : x.value; };
  const row = (a, i, w) => { const used = worst(a); const long = Math.max(8, Math.min(44, w - 48)); const end = ['out', 'gone'].includes(a.state) ? dim(SAID[a.state]) : used < 0 ? dim(a.state === 'asking' ? '正在询问…' : '没有说出用了多少') : `${used >= 80 ? `${ink('快用完了', 'warn')}   ` : a === most ? `${ink('余量最多', 'good')}   ` : ''}${bold(percent(used))} ${dim('已用')}`;
    return pick(i === who.at, ends(`${pad(cutNamed(a, 20), 22)}${used < 0 || w < 66 ? '' : run(used, long, heat(used, a.agent))}`, end, w)); };
  return [bold('你想做什么？'), '', ...beside(width, { title: '', tone: on === 'words' ? 'pink' : 'dim', lines: (w) => ['', ...(!words ? [dim('它自己的应用会打开，你在那里说出来')] : words.value || on === 'words' ? rowsAround(typed(words, on === 'words'), w - 2, 6).map((l, i) => `${i ? ' ' : ink('❯', 'pink')} ${l}`) : [`${ink('❯', 'pink')} ${dim('在这里说')}`]), '',
      ends(on === 'folder' ? pick(true, `${dim('在')} ${tail(typed(at, true), w - 34)}`) : `${dim('在')} ${cut(at ? short(at.value) : folder ? short(folder) : '你的主文件夹', w - 34)}`, chosen ? `${dim('用')} ${cutNamed(chosen, 24)}` : '', w)] }), '',
    ...beside(width, { title: '用什么开始它', lines: (w) => (names.length ? ['', ...names.flatMap((n, i) => { const a = accounts.find((x) => x.name === n); return a ? [row(a, i, w), ''] : []; })] : f.says.flatMap((l) => whole(l, w))) }),
    ...(model || other ? beside(width, { title: '模型', tone: ['model', 'named'].includes(on) ? 'pink' : 'dim', lines: (w) => [...(model ? [on === 'model' ? pick(true, `${ink('‹', 'pink')} ${bold(model.options[model.at].label)} ${ink('›', 'pink')}`) : model.options[model.at].label] : []), ...(other && (on === 'named' || other.value || !model) ? [cut(`${dim(model ? '或者按它的准确名字：' : '按它的准确名字：')} ${typed(other, on === 'named')}`, w + 40)] : [])] }) : []),
    ...(names.length && chosen && ['claude-code', 'codex'].includes(chosen.agent) ? [` ${dim(cut('它可能会读取并修改这个文件夹里的文件。', width - 2))}`] : [])];
}
// The end of a path says which folder it is, and the cursor is there.
const tail = (t, w) => (size(t) > w ? `…${t.slice(-(w - 1))}` : t);
// All accounts of one AI stand together.
const accountsBy = (all) => [...all].sort((a, b) => rank(a.agent) - rank(b.agent));
const NEW = { id: 'account:new', act: { form: { kind: 'account' } }, of: 'new', title: '再加一个账号', parts: [], acts: [] };
const stateOf = (a, tick, now) => (a.state === 'gone' ? dim('它的应用没有安装') : a.state === 'out' ? ink('未登录', 'warn') : a.state === 'late' ? dim('没有及时应答') : a.state === 'asking' || a.counting ? `${spinner(tick)} ${dim((a.at && now - a.at > 90_000 ? `从 ${since(new Date(a.at).toISOString(), now)} 前就在问` : '正在询问'))}` : a.state === 'unknown' ? dim('没有说明是否已登录') : null);
const SHORT = ['Now, 5 hours', 'This week'];
// One row for each account: whose it is, its plan, how full each limit is, and when the fullest one begins again. What does not fit goes from the right.
const accountRow = (a, w, { on, busy, now, tick, grow, may }) => {
  const own = called(a)[1] || 'main';
  const wide = w >= 96; const who = w >= 74; const long = Math.max(5, Math.min(14, Math.floor((w - (who ? 60 : 34)) / 3)));
  const all = a.limits.filter((l) => l.main); const other = all.find((l) => !SHORT.includes(l.title));
  const one = (l) => (l ? `${run(l.used * grow, long, heat(l.used, a.agent))} ${pad((l.used >= 80 ? (t) => ink(t, 'warn') : bold)(percent(l.used)), 5)}` : pad(dim('–'), long + 6));
  const top = [...all].sort((x, y) => y.used - x.used)[0];
  const say = stateOf(a, tick, now);
  const end = say && !(all.length && a.counting) ? say : busy ? `${spinner(tick)}${w - (who ? 47 : 15) - 2 * (long + 6) > 9 ? ` ${dim(`${busy} busy`)}` : ''}` : top && wide ? (top.used >= 100 ? ink(`back ${soonest(top.resets, now) || 'later'}`, 'warn') : top.used >= 80 ? ink('runs out soon', 'warn') : top.resets ? dim(`resets ${soonest(top.resets, now)}`) : '') : '';
  return ends(`${pad((on ? bold : (t) => t)(may ? `${cut(own, 10)} ↷` : cut(own, 12)), 13)} ${who ? `${pad(dim(cut(a.who ?? '', 20)), 21)} ${pad(dim(cut(a.state === 'out' ? '' : a.plan ?? '', 8)), 9)} ` : ''}${all.length ? `${one(all.find((l) => l.title === SHORT[0]))} ${other && !all.some((l) => l.title === SHORT[1]) ? `${one(other)}${dim(other.title.replace(/^This /, '').toLowerCase())}` : one(all.find((l) => l.title === SHORT[1]))}` : ''}`, end, w);
};
const day = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(new Date(iso));
const usedBy = (a, now) => { const s = sumOf(a.used, 7, now); return !s ? [] : [['Last 7 days', [s.split ? `${many(s.fresh)} new tokens, ${many(s.today)} of them today. ${many(s.before)} the week before` : `${many(s.tokens)} tokens with the cache in it, ${many(s.today)} of them today. ${many(s.before)} the week before`, ...(s.split ? [`${many(s.again)} were read again from the cache`] : []), `Each day: ${s.days.map(many).join(' · ')}`, 'More under Usage: s']]]; };
/** Every account by whose AI it is, then the sign-ins that are here already, one more, and what is not installed. Under the list stands more of the chosen one. */
const accountsPage = ({ accounts = [], missing = [], held = [], work = {}, now, tick, grow, line, may = [] }, width) => {
  const all = accountsBy(accounts); const more = heldLines(held, accounts); const at = all.length + more.length;
  const w = Math.min(width, 118); const x = all[line];
  const rows = (r) => { const who = r - 2 >= 74; const long = Math.max(5, Math.min(14, Math.floor((r - 2 - (who ? 60 : 34)) / 3))); return [`  ${pad('', 14)}${who ? ' '.repeat(32) : ''}${pad(dim('5 hours'), long + 7)}${dim('week')}`, ...all.flatMap((a, i) => [...(i && all[i - 1].agent === a.agent ? [] : [...(i ? [''] : []), ends(named({ agent: a.agent, name: a.agent }, true), '', r)]), pick(i === line, `  ${accountRow(a, r - 2, { on: i === line, busy: work[a.name]?.busy, now, tick, grow, may: may.includes(a.name) })}`)])]; };
  const past = x?.past ?? [];
  const facts = !x ? [] : [['Signed in', x.state === 'in' ? (x.until ? `until about ${day(x.until)}. Claude ends it then, not OpenFactory`.replace('Claude', called(x)[0]) : 'yes') : x.state === 'out' ? 'no. Enter signs it in' : ''], ['Limits', x.limits.map((l) => `${ofWhat(l.title).replace(/^of /, '')} ${Math.round(l.used)}%${l.resets ? `, resets ${soonest(l.resets, now)}` : ''}`).join(' · ')], ['Last 7 days', ((s) => (!s ? '' : s.split ? `${many(s.fresh)} new tokens, ${many(s.today)} today` : `${many(s.tokens)} tokens, ${many(s.today)} today`))(sumOf(x.used, 7, now))], ['Folder', x.held ? 'its own, where it was before' : '']].filter(([, t]) => t);
  const cards = w >= CARDS && all.length > 0;
  const factsOf = (a) => ({ on: a === x, busy: work[a.name]?.busy, state: a.counting && a.limits.length ? '' : stateOf(a, tick, now), plan: a.plan, soon: (l) => soonest(l.resets, now), now, grow, may: may.includes(a.name) });
  const found = cards && more.length === 1 ? { held: more[0].held, on: line === all.length } : null;
  return [...(cards ? accountCards(all, w, factsOf, found) : all.length ? beside(w, { title: '', tone: x ? 'pink' : 'dim', lines: rows }) : [dim('  No account yet.'), '']),
    ...heldRows(found ? [] : more, (l) => more[line - all.length] === l, w),
    ...beside(w, { title: '', tone: line === at ? 'pink' : 'dim', lines: (r) => [pick(line === at, ends(`${ink('+', 'pink')} ${line === at ? bold('添加一个账号') : '添加一个账号'}`, dim(r < 60 ? '' : '登录一次，之后就一直留着'), r))] }),
    ...missingRows(missing, line, at + 1, w),
    ...(x && (facts.length || past.length > 2) ? card(called(x).filter(Boolean).join(' '), [...facts.flatMap(([k, t]) => whole(t, w - 20).map((l, n) => `${pad(n ? '' : dim(k), 13)}${l}`)), ...(past.length > 2 ? ['', ...curve(past, w - 6, 3, heat(worst(x), x.agent), grow)] : [])], w, 'pink') : []),
    ...(all.some((a) => may.includes(a.name)) ? [` ↷ ${dim(cut('当某个地方的 worker 没有余量时，可以代为顶上。y 更改这一点', w - 3))}`] : []),
    ` ${ink('●', 'good')} ${dim(cut('你用每家公司的应用登录。OpenFactory 从来看不到密码。', w - 3))}`]; };
const accountsSay = (accounts, meet) => { const near = accounts.filter((a) => !meet && worst(a) >= 80).sort((a, b) => worst(b) - worst(a))[0]; const all = accounts.filter((a) => a.state === 'in').length; return near ? pill(`! ${called(near).filter(Boolean).join(' ')} ${worst(near) >= 100 ? '已经用尽' : '快用到上限了'}`, 'warn') : all ? pill(`${all} 个已连接`, 'good') : ''; };

/** The lines of the page a person is on that open. */
export function choices({ factories, at, tab = 0, status, view, chats = [], accounts = [], work = {}, now = Date.now(), missing = [], held = [], meet, high = 40, beside: menu, set, presets, awake, standIns }) {
  if (view === 'home') return homeLines({ accounts, chats, factories, beside: menu, status, set, awake, now }, fits(high));
  if (view === 'doing') return doingLines({ accounts, chats, factories, status, set, awake, now });
  if (view === 'settings') return settingLines({ set, presets, accounts });
  if (view === 'accounts' && meet) return connectLines(accounts.map((a) => accountLine(a, work[a.name], now)), missing, heldLines(held, accounts));
  if (view === 'chats') return chats.map((c) => ({ id: `chat:${c.id}`, chat: c.id, of: c, title: c.title, parts: [] }));
  if (view) return view === 'accounts' ? [...accountsBy(accounts).map((a) => accountLine(a, work[a.name], now, standIns)), ...heldLines(held, accounts), NEW, ...missing.map(missingLine)] : [];
  const s = status[factories[at - 1]?.folder];
  return !s || s.error ? [] : linesOf(s, TABS[tab], { why: verdict(s).why, numbers: numbersOf(s) });
}
/** A task that left the lists, as it is now. */
const lately = ({ open, status, factories, at }) => { const t = status[factories[at - 1]?.folder]?.tasks?.find((x) => `task:${x.id}` === open.id); return t ? taskLine(t) : open; };
/** The chosen line keeps its name while others come and go. When it is gone, the one in its place is chosen. Until a person has `chosen`, it is the first. */
export function settle(state, chosen = state.view === 'doing') {
  const deep = state.view || state.at;
  const lines = deep ? choices(state) : [];
  const names = deep ? lines.map((x) => x.id) : state.factories.map((f) => f.folder);
  const own = deep && state.open && (state.open.live || state.open.id === 'setup') ? (lines.find((x) => x.id === state.open.id) ?? lately(state)) : null;
  // Other words for the agent are read from their start again.
  if (own) state = { ...state, open: own, ...(own.task !== state.open.task ? { from: 0, paged: false } : {}) };
  // Nothing could be read this time: the choice waits.
  if (!names.length) return { ...state, open: deep ? state.open ?? null : null };
  // The first page a person sees points at the sensible next step, until they choose themselves.
  if (state.meet && state.view === 'accounts' && !state.open && state.on === undefined && !chosen) return { ...state, line: nextStep(lines) };
  if (state.line === -1 && state.on === undefined) return { ...state, open: deep ? state.open ?? null : null }; // nothing is chosen until the person does
  const at = names.indexOf(state.on);
  const line = at >= 0 ? at : Math.max(0, Math.min(state.line ?? 0, names.length - 1));
  return { ...state, line, on: chosen || state.on !== undefined ? names[line] : undefined, open: deep ? state.open ?? null : null };
}
// The way a task went: each step with who did it, how long it took and what was handed over, then what is still ahead.
function way(x, w, now, tick) {
  const last = x.steps.findLastIndex((s) => s.said.length);
  return [...x.steps.flatMap((s, i) => {
    const mark = s.running ? ink(spinner(tick), 'pink') : s.role === 'person' ? ink('›', 'pink') : !s.ok ? ink('✗', 'bad') : ink('✓', 'good');
    const time = s.running ? took((now - Date.parse(s.began)) / 1000) : s.role === 'person' || s.seconds === null ? '' : took(s.seconds);
    const who = s.role === 'person' ? `你${s.through ? '，经由 Lead' : ''}` : `${s.role}, ${s.worker}`;
    const asked = [...(s.notes ?? []), ...(s.asked ? [s.asked.join(' ')] : [])].flatMap((t) => whole(t, w - 4)).map((l) => `${ink('▎', 'pink')} ${l}`);
    const words = i === last ? s.said.flatMap((l) => whole(l, w - 4)) : wrap(s.said[0] ?? '', w - 4, 2).filter(Boolean);
    return [...asked, ends(`${mark} ${bold(cut(s.title, 30))}  ${dim(cut(who, Math.max(4, w - 48)))}`, dim(time), w), ...(s.instead ? whole(s.instead, w - 4).map((l) => dim(`    ${l}`)) : []), ...(s.why ? [`    ${ink(cut(s.why, w - 4), 'bad')}`] : []), ...words.map((l) => `    ${i === last ? l : dim(l)}`), ...(s.ask ? whole(`它问：${s.ask}`, w - 4).map((l) => `    ${ink(l, 'warn')}`) : []),
      ...(s.next ? [`    ${s.back ? ink(cut(`↩ 退回到 ${s.next}`, w - 4), 'warn') : dim(cut(`→ ${s.next}`, w - 4))}`] : [])];
  }), ...(x.notes?.length ? [...x.notes.flatMap((t) => whole(t, w - 4)).map((l) => `${ink('▎', 'pink')} ${l}`), dim(cut(`  ${x.reader ? `你写给 ${x.reader} 的话` : '没有人读过这个，也没有步骤会再来'}`, w))] : []), ...x.ahead.map((s) => dim(cut(`· ${s.title}  ${s.by}`, w)))];
}
// The files of a setup come in one after the other, and the rows with them.
function arrived(b, w, tick) {
  const t = b.tick === undefined ? 1 : Math.min(1, (tick - b.tick) / 26);
  const files = b.files.slice(0, Math.ceil(b.files.length * t));
  const holds = Math.round(b.rows.before + (b.rows.now - b.rows.before) * t);
  const col = Math.min(34, Math.floor(w * 0.45));
  return [blocks(Array.from({ length: b.rows.of }, (_, i) => (i < holds ? 'good' : 'line')), w), `${bold(String(holds))} of ${b.rows.of} rows hold ${dim(`，之前是 ${b.rows.before}`)}`, '', ...files.map((f) => `${ink('+', 'good')} ${pad(cut(f.file, col), col)}  ${dim(cut(f.why, Math.max(4, w - col - 4)))}`), ...(b.refused.length ? [ink(cut(`被拒绝：${b.refused.map((f) => f.file).join('、')}`, w), 'warn')] : [])];
}
const LIVE = 14; // rows of what an agent does right now
const rightNow = (x, live, width, tick) => (x.now !== 'running' ? [] : beside(width, { title: `此刻：${cut(x.steps.at(-1).title, 30)}`, tone: 'pink', lines: (w) => (live?.items.length ? live.items.flatMap((i) => item(i, w, tick)).filter((l, i, all) => l || (i && all[i - 1])).slice(-LIVE)
  : [dim(live ? `${spinner(tick)} ${live.some ? '它正在工作，还没有说出可以显示出来的东西' : '它才刚刚开始'}` : '这个 agent 只在做完时才说出它做了什么')]) }));
const signOf = (s) => (s.running ? '…' : s.role === 'person' ? ink('›', 'pink') : s.back ? ink('↺', 'warn') : s.ok ? ink('✓', 'good') : ink('✗', 'bad'));
const whoOf = (s, w) => (s.role === 'person' ? dim('你') : s.agent ? cutNamed({ agent: s.agent, name: s.worker }, w) : dim(cut(s.worker, w)));
/** The way in one row: each step, its sign, and who did it. The last one is the person's. */
function trail(x, w) {
  const all = [...x.steps.filter((s) => !s.only), { title: x.at, you: true }];
  const shown = all.slice(-Math.max(2, Math.floor(w / 13)));
  const each = Math.min(26, Math.floor(w / shown.length));
  const row = (f) => shown.map((s, i) => pad(f(s, i === shown.length - 1), each)).join('');
  return [row((s, end) => `${s.you ? ink('!', 'warn') : signOf(s)}${end ? '' : ` ${dim('─'.repeat(Math.max(0, each - 3)))}`}`), row((s) => bold(cut(s.title, each - 2))), row((s) => (s.you ? dim(cut(`为 ${x.by}`, each - 2)) : whoOf(s, each - 2)))];
}
/** What a person reads before work goes on past them: the way, what happened, what changed and what the review said. Nothing here is a result of ours. */
function approval(x, { width, changed, helpers }) {
  const steps = x.steps.filter((s) => !s.only);
  const read = steps.findLastIndex((s) => s.review && s.ok);
  // By a step, or by anybody else: a file that is newer than the review.
  const later = read >= 0 && (steps.slice(read + 1).some((s) => s.role !== 'person' && s.changed) || !!changed?.later);
  const keys = [['Enter', x.own ? x.stuck ? '选择它现在该往哪走' : '说好，工作就继续' : helpers.length ? `让 ${helpers[0].name} 来做。它会在你的工作流要求的地方来问你` : '读一读给你 agent 的话，在这一页的末尾'], ...x.acts.map((a) => [a.key, a.say]), ...(x.own ? [] : helpers.slice(1).map((h, i) => [String(i + 2), `让 ${h.name} 来做`]))];
  const happened = beside(width, { title: '发生了什么', lines: (w) => steps.map((s) => {
    const [begins, end] = [`${signOf(s)} ${bold(cut(s.title, 24))}  `, s.seconds === null || s.role === 'person' ? '' : took(s.seconds)];
    const failed = !s.ok && s.role !== 'person';
    const words = cut(failed ? s.why : `${s.asked ? `你：${s.asked[0]}  ` : ''}${s.said[0] ?? ''}`, Math.max(4, w - size(begins) - size(end) - 1));
    return ends(`${begins}${failed ? ink(words, 'bad') : words}`, dim(end), w);
  }) });
  // In a small window what waits for the person stands first.
  const small = width < 84;
  return [...(small ? [] : happened), ...beside(width, { title: x.stuck ? `停在"${cut(x.at, width - 24)}"` : `为"${cut(x.at, width - 20)}"准备好了`, tone: 'warn', lines: (w) => [
      ...(!changed ? [dim('正在读取改动了什么…')] : changed.error ? unreadable(changed, w) : !changed.files.length ? [dim('没有文件改动')] : [ends(bold(`${changed.files.length} ${changed.files.length === 1 ? '个文件' : '个文件'}`), `${ink(`+${changed.plus}`, 'good')} ${ink(`-${changed.minus}`, 'bad')}`, w), ...changed.files.slice(0, 4).map((c) => ends(dim(cut(c.file, w - 16)), c.plus === null ? ink('新', 'good') : `${ink(`+${c.plus}`, 'good')} ${ink(`-${c.minus}`, 'bad')}`, w)), ...(changed.files.length > 4 ? [dim(`还有 ${changed.files.length - 4} 个`)] : [])]), ...(changed?.moved ? whole('! 这个页面打开时这些文件又改了。这是它们现在的样子。', w).map((l) => ink(l, 'warn')) : []), '',
      ...(read < 0 ? [`${ink('!', 'warn')} 还没有人审阅过这个`] : [bold(`${steps[read].worker} 的审阅说`), ...((l) => [...l.slice(0, 6), ...(l.length > 6 ? [dim(`还有 ${l.length - 6} 行，在"到目前为止的路径"下面`)] : [])])(steps[read].said.flatMap((l) => whole(l, w))), ...(later ? [`${ink('!', 'warn')} 这次审阅之后文件又改了`] : [])]), '',
      ...keys.map(([k, say]) => `${pill(k, k === 'Enter' ? 'warn' : 'dim')}  ${k === 'Enter' ? bold(cut(say, w - 10)) : cut(say, w - 10)}`), '', ...whole('OpenFactory 自己从不合并，也没有跑过它自己的任何检查。跑过什么，都写在各个 agent 的话里。', w).map(dim)] }), ...(small ? happened : [])];
}
const DIFF = { '+': 'good', '-': 'bad', '@': 'pink' };
const unreadable = (changed, w) => whole(`改动了什么读不出来：${changed.error}`, w).map((l) => ink(l, 'warn'));
const theChange = (diff, changed, width) => (!diff ? [] : beside(width, { title: '那处改动，d 关闭它', lines: (w) => (!changed ? [dim('正在读取改动了什么…')] : changed.error ? unreadable(changed, w) : [
  ...(changed.lines.length ? changed.lines.map((l) => (l.kind === 'file' ? bold(cut(l.text, w)) : DIFF[l.kind] ? ink(cut(l.text, w), DIFF[l.kind]) : dim(cut(l.text, w)))) : [dim('没有文件改动')]),
  ...(changed.more || changed.left ? whole(`${[changed.more ? `还有 ${changed.more} 行` : '', changed.left ? `还有 ${changed.left} 个${changed.left === 1 ? '新文件' : '新文件'}` : ''].filter(Boolean).join('，以及 ')} 没有显示。在你的编辑器里：${changed.work}`, w).map(dim) : [])]) }));
/** What went wrong, or with a `·` in front only news. */
const noted = (note, width) => (!note ? [] : note.startsWith('· ') ? beside(width, { title: '', tone: 'good', lines: (w) => whole(note.slice(2), w) }) : beside(width, { title: '它没有成功', tone: 'warn', lines: (w) => whole(note, w) }));
const own = (x, w) => (x.acts ?? []).map((a) => `${pill(a.key, 'pink')}  ${bold(cut(a.say, w - 6))}`);
/** One line, opened: all of it, why it matters, and what a person can do. `helpers` are the agents here that can take it on. */
function opened(x, { width, now, tick, helpers = [], note, sure, sent, changed, live, diff, set, awake }) {
  const min = x.now === 'running' ? quietFor(x.sign, { now, set, awake }) : 0;
  const title = { title: '', lines: (w) => [...whole(x.title, w).map((l) => bold(l)), ...(x.short ? [dim(x.short)] : []), ...(x.since ? [dim(`${since(x.since, now)} 前`)] : []),
    ...x.parts.flatMap(([head, lines]) => ['', bold(ink(head, 'dim')), ...lines.flatMap((l) => whole(l, w))])] };
  const start = x.task ? helpers.map((h, i) => `${pill(String(i + 1), 'pink')}  ${bold(x.verb)}，用 ${h.name}`) : [];
  const told = x.task ? beside(width, { title: '你的 agent 会被告知什么', lines: (w) => whole(x.task, w) }) : [];
  const opens = '它会带着这些话就在这里打开，按你平常的规则工作。你离开它时，就回到这个页面。';
  if (x.missing) return [...noted(note, width), ...beside(Math.min(width, CONNECT_WIDTH), { title: '', tone: 'pink', lines: (w) => installPage(x.missing, w) })];
  if (x.approve && !(sent && sent.id === x.id)) return [...noted(note, width), ...theChange(diff, changed, width), ...beside(width, { title: '', lines: (w) => { const [first, ...rest] = whole(x.title, w - 16); return [ends(bold(first), pill('! 由你定夺', 'warn'), w), ...rest.map(bold), dim(x.short), ...(x.card ? whole(x.card, w).map(dim) : []), ...(x.stuck ? ['', ...whole(`! ${x.stuck}`, w).map((l) => ink(l, 'warn'))] : []), ...(x.asks.length ? ['', ...whole(`在这里由你决定：${x.asks.join('；')}`, w)] : []), '', ...trail(x, w)]; } }), ...approval(x, { width, changed, helpers }),
    ...beside(width, { title: '到目前为止的路径', lines: (w) => way(x, w, now, tick) }), ...told];
  if (x.steps || x.built || (x.acts && !x.task)) {
    const waits = sent && sent.id === x.id;
    const can = (w) => (waits ? [`${ink(spinner(tick), 'pink')} ${sent.says}`] : [...(min ? [...whole(`! ${quietWords(min, x.last)}`, w).map((l) => ink(l, 'warn')), ''] : []), ...(x.acts ?? []).map((a) => `${pill(a.key, 'pink')}  ${bold(cut((a.stop || a.twice) && sure ? a.again ?? '再按一次就停下它' : a.say, w - 6))}`), ...(min ? whole('一次很长的运行也会安静下来。你停下它之后，g 让同一个 agent 或换一个接着做。', w).map(dim) : live && x.now === 'running' ? whole('它工作时你的话传不进去。等它结束，或你停下它之后，t 可以和它聊。', w).map(dim) : []), ...start, ...(start.length ? ['', ...whole(`给你 agent 的话在这一页的末尾。${opens}`, w).map(dim)] : [])]);
    return [...noted(note, width), ...theChange(diff, changed, width), ...beside(width, title), ...rightNow(x, live, width, tick), ...(can(60).length ? beside(width, { title: '你能做什么', tone: min ? 'warn' : 'pink', lines: can }) : []),
      ...(x.built ? beside(width, { title: '新文件', lines: (w) => arrived(x.built, w, tick) }) : []), ...(changed?.error ? beside(width, { title: '改动了什么', tone: 'warn', lines: (w) => unreadable(changed, w) }) : []), ...(changed?.files.length ? beside(width, { title: `改动了什么，${changed.files.length} 个文件`, lines: (w) => [ends(`${ink(`+${changed.plus}`, 'good')} ${ink(`-${changed.minus}`, 'bad')}`, dim('相对它开始的地方'), w), ...changed.files.slice(0, 8).map((c) => ends(cut(c.file, w - 16), c.plus === null ? ink('新', 'good') : `${ink(`+${c.plus}`, 'good')} ${ink(`-${c.minus}`, 'bad')}`, w)), ...(changed.files.length > 8 ? [dim(`还有 ${changed.files.length - 8} 个`)] : [])] }) : []), ...(x.steps ? beside(width, { title: '到目前为止的路径', lines: (w) => way(x, w, now, tick) }) : []), ...(waits ? [] : told)];
  }
  if (x.to) return [...beside(width, title), ...beside(width, { title: '你能做什么', tone: 'pink', lines: () => [`${pill('Enter', 'pink')}  在 ${bold(x.to.tab)} 上看它`] })];
  if (!x.task) return [...noted(note, width), ...beside(width, title)];
  return [...noted(note, width), ...beside(width, title), ...told,
    ...beside(width, { title: '你能做什么', tone: 'pink', lines: (w) => (start.length ? [...own(x, w), ...start, '', ...whole(opens, w).map(dim)]
      : [...own(x, w), ...(x.acts?.length ? [''] : []), ...whole('把这些话交给你的 agent：', w).map(dim), '', ...whole(x.task, w)]) })];
}
/** A form: its fields, one of them in use, and the button at the end. */
const FIELD = 12; // rows of a text in a form
function asked(f, width) {
  return [...(['account', 'factory'].includes(f.kind) ? [] : beside(width, { title: { new: '新建', role: '设置', set: '设置', preset: '设置' }[f.kind] ?? '你的话', tone: 'pink', lines: (w) => whole(f.title, w).map((l) => bold(l)) })), ...f.fields.flatMap((x, i) => {
    const here = i === f.on;
    const of = x.type === 'pick' ? x.options[x.at] : null;
    return beside(width, { title: x.label, tone: f.missing === x.id ? 'warn' : here ? 'pink' : 'dim', lines: (w) => (of || x.type === 'pick'
      ? [pick(here, `${here ? ink('‹ ', 'pink') : ''}${bold(cut(of?.label ?? '没有找到', w - 12))}${here ? ink(' ›', 'pink') : ''}`), ...(of?.does ? [dim(cut(of.does, w))] : [])]
      : (() => { const rows = x.value || here ? rowsAround(here ? `${x.value.slice(0, x.caret ?? x.value.length)}▏${x.value.slice(x.caret ?? x.value.length)}` : x.value, w, FIELD) : [dim(cut(f.missing === x.id ? '这里还空着' : x.hint, w))]; return [...rows.map((l, k) => pick(here && k === rows.length - 1, l)), ...(here && !x.value && x.hint ? [dim(cut(x.hint, w))] : [])]; })()) });
  }), ...beside(width, { title: '', lines: (w) => [pick(f.on === f.fields.length, f.blocked ? dim(f.send) : f.quick || f.on === f.fields.length ? pill(f.send, 'pink') : rest(f.send)), ...(f.says.length ? [''] : []), ...f.says.flatMap((l) => whole(l, w)).map(dim)] })];
}
const roomy = ({ width, height }) => width >= 60 && height >= 14;
/** Where a page starts on the screen: where the person paged to, or so that the chosen line is in sight. */
export function topOf(state, all, high) {
  const chosen = !state.form && (state.paged || state.open) ? -1 : all.findIndex((l) => l.includes(HERE));
  // What is chosen can be a whole card. Its last line has to be in the window, and its first one stays there.
  let last = chosen; while (chosen >= 0 && all[last + 1]?.includes(HERE)) last += 1;
  return Math.min(Math.max(state.from ?? 0, last >= high - 2 ? Math.min(chosen, last - high + 6) : 0), Math.max(0, all.length - high));
}
/** Whether the open line has been read to its end, the words for the agent included. Only then can an agent get them. */
export function readToEnd(state, all, dims) {
  if (state.view) return !!state.open;
  const s = state.status[state.factories[state.at - 1]?.folder];
  const high = inside(dims.height);
  return !!state.open && !state.form && roomy(dims) && !!s && !s.error && topOf(state, all, high) + high >= all.length;
}

/** The lines of a page, before any are scrolled away. */
export function page({ find, changed, live, diff, factories, at, tab = 0, status, now, tick = 0, turned, line = 0, open = null, helpers, note, sure, sent, form, canAdd, view, chat, newer, chats = [], accounts, work, home, help, meet, missing = [], held = [], wish, writing, side, presets, set, models, here: here0, wide, hit = 0, home0, own, days, awake, menu, steps, standIns }, width, height = 50) {
  const grow = turned === undefined ? 1 : 1 - (1 - Math.min(1, (tick - turned + 1) / 7)) ** 3; // what is measured rises when a page opens
  const room = roomOf(width, meet);
  const f = view ? undefined : factories[at - 1];
  if (help) return helpPage(help, room);
  if (find) return finder({ find, chats, factories, status, accounts, presets, newer }, room, inside(height));
  if (form?.kind === 'chat') return [...noted(note, room), ...newChatPage(form, { accounts, folder: factories[at - 1]?.folder ?? home }, room)];
  if (form) return [...noted(note, room), ...asked(form, room)];
  if (view === 'chat') { const { text } = chatRoom({ menu, side }, { width, height }); const c = chats.find((x) => x.id === chat); return c ? [...talk(c, text, tick, steps), ...(note ? ['', ...noted(note, room)] : [])] : card('', [dim('这个对话已经不在了')], room); }
  if (view === 'chats') return [...noted(note, room), ...chatsPage(chats, room, now, tick, line)];
  const known = { now, beside: hasSide(width), accounts, chats, factories, status, presets, set, wish, writing, side, missing, here: here0, wide, awake };
  if (view === 'home') {
    const words = suggest(wish?.words ?? '', 'box', { accounts: accounts ?? [], presets });
    const under = models ? picker({ ...models, tick, now: wishOf(known).model }, room, Math.max(3, inside(height) - 12)) : words && writing && !side ? hints(words, hit, room) : [];
    return [...noted(note, room), ...homePage(known, { width: room, high: inside(height), tick, line, under })];
  }
  if (view === 'doing') return [...noted(note, room), ...doingPage(known, { width: room, line: side ? -1 : line, tick })];
  if (view === 'usage') return [...noted(note, room), ...usagePage({ accounts, own, days, now, grow, low: height < 34 }, room)];
  if (view === 'settings') return [...noted(note, room), ...settingsPage({ set, presets, accounts, home0 }, { width: room, line, side })];
  if (view === 'accounts' && meet && !open) return [...noted(note, Math.min(room, CONNECT_WIDTH)), ...connectPage(choices({ factories, view, accounts, missing, held, meet, work, now }), { line, tick, low: height < 34 }, Math.min(room, CONNECT_WIDTH))];
  if (view) return open ? opened(open, { width: room, now, tick, note, sent, sure }) : [...noted(note, room), ...accountsPage({ accounts, missing, held, work, now, tick, grow, line, may: standIns }, room)];
  const shown = (s) => {
    const here = choices({ factories, at, tab, status })[line];
    return open ? opened(open, { width: room, now, tick, helpers, note, sure, sent, diff, set, awake, ...Object.fromEntries(Object.entries({ changed, live }).map(([k, v]) => [k, v?.id === open.id ? v : null])) }) : [...noted(note, room), ...unread(s, TABS[tab], room), ...PAGES[TABS[tab]](s, { width: room, now, tick, low: height < 34, grow, sel: here?.of, quiet: (x) => quietFor(s.tasks?.find((t) => x.task && t.id === x.task)?.sign, { now, set, awake }) })];
  };
  if (f) {
    const s = status[f.folder];
    return !s ? ['', `${spinner(tick)} 正在读取 ${cut(f.name, room - 12)} …`] : s.error ? card('', [ink(cut(s.error, room - 4), 'bad')], room) : shown(s);
  }
  const quiet = factories.filter((x) => isQuiet(status[x.folder]));
  const rest = quiet.map((x) => {
    const s = status[x.folder];
    const [sign, colour, words] = LOOK[verdict(s).state];
    return pick(factories[line] === x, entry(ink(sign, colour), x.name, s.error ? '读不出来' : `${words} · 7 天内交付 ${s.pace?.now.shipped ?? '–'} 次`, room - 4));
  });
  return [...factories.filter((x) => !quiet.includes(x)).flatMap((x) => {
    const s = status[x.folder];
    if (!s) return card('', [pick(factories[line] === x, bold(cut(x.name, room - 4))), `${spinner(tick)} 正在读取…`], room);
    const [sign, colour, words] = LOOK[verdict(s).state];
    const why = verdict(s).why;
    const inner = room - 4;
    const fact = (n, w) => `${bold(pad(String(n), 8))}${dim(w)}`;
    const here = factories[line] === x;
    const first = ends(`${ink('■', s.needs.length ? 'warn' : 'pink')} ${bold(cut(x.name, inner - 22))}`, pill(`${sign} ${words}`, colour), inner);
    const graph = s.pace && inner >= 76 ? curve(s.pace.days, 46, 3, s.needs.length ? [[246, 190, 92], [255, 220, 150]] : FLOW, grow) : [];
    const says = [fact(s.pace?.now.shipped ?? '–', '7 天内的改动'), fact(typical(s.pace), '到落地'), fact(s.working.length, '在工作中')];
    return card('', [here ? pick(true, pick(true, first)) : first, '', ...says.map((l, k) => ends(l, graph[k] ?? '', inner)), ...(s.needs.length ? ['', `${ink('!', 'warn')} ${cut([s.needs[0].who, s.needs[0].what].filter(Boolean).join('  '), inner - 2)}`] : why.length ? ['', dim(cut(why.join(' · '), inner))] : [])], room, here ? 'pink' : s.needs.length ? 'warn' : 'dim');
  }), ...(quiet.length ? card('现在没在运行', rest, room) : []), ...(canAdd ? card('', [`${pill('p', 'pink')}  添加 ${bold(cut(canAdd, room - 20))}，就是你所在的这个项目`], room) : []), ...(form ? [] : [` ${pill('n', 'pink')}  ${dim(cut('在任意文件夹里设置一个工厂', room - 8))}`])];
}

/** Factories where someone works come first. The chosen one stays chosen. */
export function arrange(state) {
  const here = state.factories[state.at - 1]?.folder;
  const off = (f) => isQuiet(state.status[f.folder]);
  const factories = [...state.factories.filter((f) => !off(f)), ...state.factories.filter(off)];
  const at = here === undefined ? 0 : factories.findIndex((f) => f.folder === here) + 1;
  return { ...state, factories, at };
}

const canAdd = (state) => state.canAdd;
const chatsPage = (chats, width, now, tick, line) => beside(width, { title: chats.length ? `${chats.length} 个对话` : '', lines: (w) => (chats.length
  ? chats.map((c, i) => pick(i === line, ends(`${mark(c.turns.at(-1)?.agent)} ${cut(c.title, w - 16)}`, `${c.running ? spinner(tick) : ''} ${dim(since(c.at, now) === '0 min' ? '刚刚' : since(c.at, now))}`, w)))
  : ['', bold('还没有对话'), dim('说出你想要什么，你的某个账号就会去做它。'), '', `${pill('t', 'pink')}  开始一个对话`, '']) });
const CHATS = 6; // chats beside a page, the newest
export const hasSide = (width) => sideOf(width) > 0;
/** Every place in the sidebar, from top to bottom, and which of them the person is at. Going to one shows its page. */
export function stops({ view, chat, chats = [], factories = [], accounts = [], at = 0, line = 0 }) {
  const all = [{ to: { view: 'chats', at: 0 } }, { to: { view: 'home', at: 0 } }, ...listed(chats, chat).map((c) => ({ to: { view: 'chat', chat: c.id, at: 0, up: 0, draft: '', caret: 0, next: undefined, model: undefined, models: undefined } })),
    { to: { view: 'usage', at: 0 } }, ...accounts.map((_, i) => ({ to: { view: 'accounts', at: 0, line: i } })), ...(factories.length ? [{ to: { view: undefined, at: 0 } }] : []), ...factories.map((_, i) => ({ to: { view: undefined, at: i + 1, tab: 0 } }))];
  const here = all.findIndex(({ to }) => to.view === view && (view === 'chat' ? to.chat === chat : view === 'accounts' ? to.line === line : !!view || to.at === at));
  return { all, here: here < 0 ? 1 : here };
}
// The newest chats, and always the one that is open and those that are at work.
const listed = (chats, id) => { const late = chats.slice(CHATS).filter((c) => c.id === id || c.running).slice(0, CHATS - 1); return [...chats.slice(0, CHATS - late.length), ...late]; };
const cutNamed = (a, w) => (size(named(a)) > w ? `${mark(a.agent)} ${cut(called(a).filter(Boolean).join(' '), w - 2)}` : named(a));
/** Beside every page and always in this order: chats, usage, accounts, factories. What does not fit is cut from the end of the longest. */
function sidebar({ view, chat, chats = [], accounts = [], side, line = 0 }, { factories, at, status, tick, now, all: agents }, high) {
  const w = SIDE - 5;
  const head = (words, key, here) => (here && side ? `${ink('▎', 'pink')}${on(pad(ends(ink(words, 'pink'), dim(key), w + 1), SIDE - 3), 'raised')}` : ` ${ends(here ? ink(words, 'pink') : dim(words), dim(key), w + 1)}`);
  const row = (here, l) => (here ? `${HERE}${ink('▎', side ? 'pink' : 'line')}${on(pad(` ${l}`, SIDE - 3), 'raised')}` : `  ${l}`);
  const kinds = new Map(agents.map((e) => [e.id, e.kind]));
  const parts = [
    [row(view === 'home', `${ink('+', 'pink')} 新对话`), ...listed(chats, chat).map((c) => { const k = kinds.get(`chat:${c.id}`); return row(view === 'chat' && c.id === chat, ends(`${mark(c.turns.at(-1)?.agent)} ${cut(c.title, w - (k === 'quiet' ? 8 : 5))}`, k === 'quiet' ? ink('安静', 'warn') : k === 'needs' ? ink('!', 'warn') : c.running ? spinner(tick) : '', w)); })],
    factories.map((f, i) => { const s = status[f.folder]; const [sign, colour] = s ? LOOK[verdict(s).state] : [' ', 'dim']; const n = s?.needs?.length; const still = agents.filter((e) => e.kind === 'quiet' && e.go?.at === i + 1).length;
      return row(!view && i + 1 === at, ends(`${ink('■', n ? 'warn' : isQuiet(s) ? 'dim' : 'pink')} ${cut(f.name, w - (n ? 12 : still ? 10 : 8))}`, !s ? spinner(tick) : n ? ink(`${n} 个等你`, 'warn') : still ? ink(`${still} 个安静`, 'warn') : s.working?.length ? `${spinner(tick)} ${dim(String(s.working.length))}` : ink(sign, colour), w)); }),
    accountsBy(accounts).map((a, i) => { const used = worst(a); return row(side && view === 'accounts' && line === i, ends(cutNamed(a, w - 12), used < 0 ? dim(a.state === 'asking' ? '…' : a.state === 'out' ? '未登录' : '') : `${run(used, 5, heat(used, a.agent))} ${left(used >= 90 ? percent(used) : dim(percent(used)), 4)}`, w)); }),
  ];
  const room = high - (high > 34 ? 16 : 13);
  while (parts.reduce((n, p) => n + Math.max(1, p.length), 0) > Math.max(3, room)) { const long = parts.reduce((a, b) => (b.length > a.length ? b : a)); if (long.length < 2) break; if (long.at(-1).startsWith(HERE)) long.splice(long === parts[0] ? 1 : 0, 1); else long.pop(); }
  for (const p of parts) p.forEach((l, i) => { p[i] = l.replaceAll(HERE, ''); });
  const none = [`  ${dim('还没有')}`];
  const all = [head('CHATS', 'c', view === 'chats'), ...parts[0], '', head('USAGE', 's', view === 'usage'), `  ${dim(cut(weekOf(accounts, now), w))}`, ...(high > 34 ? weekCurve(accounts, now, w - 1).map((l) => `  ${l}`) : []), '', head('ACCOUNTS', 'a', view === 'accounts' && !side), ...(parts[2].length ? parts[2] : none), '', head('FACTORIES', 'f', !view && !at), ...(parts[1].length ? parts[1] : none)];
  return [...all, ...Array(Math.max(0, high - all.length - 2)).fill(''), `  ${bold('Agently')}`, `  ${dim('agently.dev')}`].slice(0, high);
}
/** What the field of an open chat needs to know: who answers next, and what is left of that plan. */
/** The accounts that can go on with a chat somebody else answered, the one with the most room first, and what a message to each would go with. */
export const others = (c, accounts = []) => accounts.filter((a) => a.name !== c?.turns.at(-1)?.account && canChat(a.agent) && !['out', 'gone', 'late'].includes(a.state)).map((a) => ({ a, used: worst(a) })).sort((a, b) => (a.used < 0) - (b.used < 0) || a.used - b.used)
  .map(({ a, used }) => { const { model, alone } = goesOn(c, a); return { account: a.name, used, model, alone }; });
export const talkingTo = ({ chats = [], chat, accounts = [], next, model, alone: wished, up, room, high, note, draft = '', caret = draft.length, now = Date.now(), set, awake, stopping }) => {
  const c = chats.find((x) => x.id === chat);
  const waits = c?.waits ?? [];
  const t = c?.turns.at(-1);
  const min = c?.running ? quietFor(t.sign, { now, set, awake }) : 0;
  const held = waits.length && !c.running ? waits[0].why ?? holds(c) ?? '回答回来的时候，OpenFactory 已经被关掉了' : null;
  const asked = !!c && !c.running && c.turns.at(-1)?.account === c.account && canAllow(accounts.find((a) => a.name === c.account)?.agent) && wantsOf(c).some((x) => x.rule);
  // Each card says what is stored with its message, and nothing else.
  const cards = waits.map((w) => { const of = accounts.find((a) => a.name === w.account); return { ...w, of, canAlone: !!of && canAlone(of.agent) }; });
  // Of what is held, Enter sends the first while nothing else is written. A choice made then is a choice for that one, and is stored with it. The
  // field stands for the same message, except after a question of an agent: that is answered with what the chat goes on with.
  const handing = stopping && stopping.id === chat ? accounts.find((a) => a.name === stopping.account) : null;
  const front = held && !draft.trim() ? cards[0] : null;
  const same = front && !asked ? front : null;
  const account = toldBy(accounts.find((a) => a.name === (front ? (same ?? c).account : next ?? c?.account)), c?.turns, now);
  // The right to work by itself is kept by account, so it never reaches another one, whoever answers next and however that came about.
  const alone = wished?.[account?.name];
  const { model: use, alone: by } = same ?? goesOn(c, account, front ? { alone } : { model, alone });
  // Near the end of a plan the person is asked, once for each message, and the ones with most room are offered. Nothing moves by itself.
  const goal = front ? toldBy(front.of, c?.turns, now) : account;
  const full = goal && !c?.running && !(next && !front) && worst(goal) >= FULL;
  const move = !full ? [] : accounts.filter((a) => a.name !== goal.name && canChat(a.agent) && a.state === 'in' && worst(a) >= 0 && worst(a) < FULL).sort((a, b) => worst(a) - worst(b)).slice(0, 2).map((a) => ({ ...a, used: worst(a) }));
  const stops = move.length ? goal.limits.filter((l) => l.main).sort((a, b) => b.used - a.used)[0]?.resets : null;
  // It can be allowed only while all of it stands on the screen, and only for the account that asked.
  const able = !!account && canAllow(account.agent);
  const byItself = !!account && canAlone(account.agent);
  const asks = able && !(next && !front) && !c?.running ? wantsOf(c).filter((x) => x.rule) : [];
  const may = asks.length && !up && !note && (room === undefined || room >= 56) && (high === undefined || asksFirst(c, room).length <= high - 6 - (waits.length ? Math.min(waits.length, 4) + 3 : 0)) ? asks : [];
  // What shift tab, ctrl o and ctrl s start from: the message they would change.
  const turns = front ? { of: front.of, model: front.model, alone: front.alone, canAlone: front.canAlone } : { of: account, model: use, alone: by, canAlone: byItself };
  // Who shift tab is for: the message that stands beside the field, but never one for another agent while this one asks something.
  const other = !!front && !same && front.account !== c.account;
  const free = other ? { of: account, alone: by, can: byItself, stored: false } : { of: turns.of, alone: turns.alone, can: turns.canAlone, stored: !!front };
  return { free, quiet: min ? { min, last: t.last } : null, handing, stay: !!waits.length && (!!handing || stays(c)), may, canAlone: byItself, alone: by, turns, front, apart: !!front && !same, move, full: full ? { account: goal, used: worst(goal) } : null, moved: !!account && account.name !== c?.account && !!(next || same), resets: stops ? soonest(stops, now) : '', draft, caret, running: !!c?.running, works: !!c?.running || !!t?.lingers, account, model: use, ran: c?.turns.findLast((x) => x.ran && x.account === account?.name && (x.model ?? '') === (use ?? ''))?.ran ?? null, waits: cards, held, used: account && worst(account) >= 0 ? worst(account) : null };
};

const boxOf = (to, room, height) => [...waiting(to, room), ...field(height < 19 && to.draft ? { ...to, move: [], may: [], moved: false, quiet: null } : to, room)];
/** Whether the commands that fit have room above the field of a chat. What a person can't see, Enter doesn't take. */
export const canHint = (state, dims) => { const { room, high } = chatRoom(state, dims); return high - 2 - boxOf(talkingTo({ ...state, room, high }), room, dims.height).length >= 2; };

const UNSENT = ['你写下的还没有发送出去。', '再按一次同一个键：离开'];
/** A chat: what was said, the field, and one line under it. Everything else is a slash away. */
function chatFrame(state, { width, height }) {
  const { factories = [], at = 0, status = {}, now = Date.now(), tick = 0, accounts = [] } = state;
  const { side, room, text, high } = chatRoom(state, { width, height });
  const c = state.chats?.find((x) => x.id === state.chat);
  const to = talkingTo({ ...state, now, room: text, high });
  const free = high - 2;
  // In a low window what waits gives way first, never the row that is written in.
  const box = boxOf(state.hand ? { ...to, quiet: null } : to, room, height).slice(-(high - 1));
  const words = !state.side && !state.hand && !state.models && free - box.length >= 2 ? suggest(state.draft ?? '', 'chat', { accounts, presets: state.presets }) : null;
  const over = (make) => { const own = free - box.length >= 5; return [...make(own ? free - box.length : free), ...(own ? box : [])]; };
  const say = state.hand ? over((most) => handing({ ...state.hand, running: to.works }, accounts, room, most)) : state.models ? over((most) => picker({ ...state.models, tick, now: to.turns.model }, room, most - 4))
    : [...box, ...(words ? slashes(words, Math.min(state.hit ?? 0, words.length - 1), room, Math.min(8, free - box.length)) : [])];
  const all = page({ ...state, factories, at, status, now, tick }, width, height);
  const most = high - say.length;
  const top = Math.max(0, all.length - most - (state.up ?? 0));
  const shown = all.slice(top, top + most).map((l) => l.replaceAll(HERE, ''));
  const below = all.length - top - most;
  const agents = doing({ ...state, now, factories, status });
  const n = countOf(agents.filter((e) => e.id !== `chat:${state.chat}`));
  const main = [...shown, ...Array(Math.max(0, most - shown.length)).fill(''), ...say];
  const list = side ? sidebar(state, { factories, at, status, tick, now: state.now, all: agents }, high) : [];
  const say1 = (keys) => keys.map(([k, w]) => `${ink(k, 'text')} ${dim(w)}`).join('   ');
  const l = (act, w) => foot('list', act, w); const m = (act, w) => foot('side', act, w);
  const keys = state.leaving ? [UNSENT] : state.sure ? [['ctrl d', '再按一次就永久删除这个对话'], ['esc', '留着它']] : state.side ? [m('up'), m('in'), foot('page', 'remove', '删除'), ['ctrl b', '收起'], foot('page', 'quit')]
    : state.hand ? [l('up'), l('take', state.hand.sure ? '停下它并交接' : '交接'), l('leave')] : state.models ? [l('up'), l('take'), l('leave')] : words ? [l('up'), l('take'), ['tab', '写下来'], ['esc', '关闭']] : state.stopping ? [['wait', '一次交接仍在进行中']] : null;
  const under = keys ? ends(` ${say1(keys)}`, words && !state.side ? dim(`${Math.min(state.hit ?? 0, words.length - 1) + 1} / ${words.length}`) : '', room) : ` ${answers({ ...to, stop: to.works, menu: !side && !!sideOf(width) && !state.draft, soon: (r) => soonest(r, now), more: below > 0 && state.up ? ink(`↓ 还有 ${below} 行`, 'pink') : '' }, room - 1)}`;
  const news = [n.quiet ? ink(`● ${n.quiet} 个安静`, 'warn') : '', n.needs ? ink(`● ${n.needs} 个等你`, 'warn') : '', state.newer ? ink(`↑ ${state.newer.version}`, 'pink') : ''].filter(Boolean).join('   ');
  return [
    ends(`  ${ink('■', 'pink')} ${bold(cut(c?.title ?? '对话', Math.max(12, width - 50)))}  ${dim(cut(short(c?.folder ?? ''), 30))}`, `${news || (width >= 90 ? `${dim('OpenFactory by')} ${ink('Agently', 'pink')}` : '')}  `, width),
    '',
    ...Array.from({ length: high }, (_, i) => `  ${side ? pad(list[i] ?? '', side) : ''}${main[i] ?? ''}`),
    `  ${side ? ' '.repeat(side) : ''}${under}`,
    '',
  ].map((x) => ground(x.replaceAll(HERE, ''), width));
}

/** The whole screen, one string for each line, never wider or higher than the terminal. */
export function frame(state, { width, height }) {
  const { factories, at = 0, tab = 0, from = 0, status = {}, now = Date.now(), tick = 0, line = 0, open = null } = state;
  if (!roomy({ width, height })) return [ground(state.leaving ? UNSENT.join(' ') : '把这个窗口调大一些：至少 60 乘 14。', width)];
  if (inChatOf(state)) return chatFrame(state, { width, height });
  const side = state.meet ? 0 : sideOf(width);
  const room = roomOf(width, state.meet);
  const f = state.view ? undefined : factories[at - 1];
  const s = status[f?.folder];
  // Only one place has the pointer: the sidebar or the page.
  const all = page({ ...state, factories, at, tab, status, now, tick, ...(state.side && state.view !== 'accounts' ? { line: -1 } : {}) }, width, height);
  const inChatNow = state.view === 'chat' && !state.form && !state.find && !state.help;
  const to = inChatNow ? talkingTo({ ...state, now, room, high: inside(height) }) : null;
  const box = to ? boxOf(state.hand ? { ...to, quiet: null } : to, room, height) : [];
  // The list of models needs four rows besides its models. In a low window it stands alone.
  const free = inside(height) - 4;
  const words = inChatNow && !state.side ? suggest(state.draft ?? '', 'chat', { accounts: state.accounts, presets: state.presets }) : null;
  const over = (make) => { const own = free - box.length >= 5; return [...make(own ? free - box.length : free), ...(own ? box : [])]; };
  const say = !inChatNow ? [] : state.hand ? over((most) => handing({ ...state.hand, running: to.works }, state.accounts ?? [], room, most)) : !state.models ? [...(words && free - box.length >= 2 ? hints(words, state.hit ?? 0, room, Math.min(6, free - box.length)) : []), ...box] : [...picker({ ...state.models, tick, now: talkingTo(state).turns.model }, room, free - box.length >= 3 ? free - box.length : free), ...(free - box.length >= 3 ? box : [])];
  const high = inside(height) - say.length;
  // A chat stays at its end, where the news is, until a person scrolls up.
  const top = say.length ? Math.max(0, all.length - high - (state.up ?? 0)) : topOf({ ...state, from }, all, high);
  const ready = readToEnd({ ...state, factories, at, status }, all, { width, height });
  const read = factories.map((x) => status[x.folder]).filter(Boolean);
  const agents = doing({ ...state, now, factories, status });
  const n0 = countOf(agents);
  const age = s?.at ?? Math.min(...read.map((x) => x.at));
  const list = side ? sidebar(state.form ? { ...state, view: 'form', side: false } : state, { factories, at, status, tick, now: state.now, all: agents }, height - 4) : [];
  const [sign, colour, words0] = s ? LOOK[verdict(s).state] : [];
  const now0 = state.chats?.find((c) => c.id === state.chat);
  const VIEW = state.help ? ['按键与帮助', 'Esc 返回上一步'] : state.form ? { chat: ['新对话', '不需要工厂'], account: ['再加一个账号', '你的套餐允许多少个，就可以加多少个'], factory: ['新建工厂', '在你已有的项目里，或者新建一个'], set: ['设置', ''], preset: ['设置', '用一个名字代表一个账号和一个模型'] }[state.form.kind]
    : { doing: ['谁在做什么', '你的对话和工厂里的每一个 agent'], home: ['你想做什么？', '说出来，你的某个账号就会去做它'], chats: ['对话', '和你的任何账号聊天。不需要工厂'], settings: ['设置', '新对话如何开始、你的预设，以及这个界面'], chat: [now0?.title ?? '对话', short(now0?.folder ?? '')],
      accounts: state.meet ? ['连接你的 AI', '用你已经在付费的那些套餐。如果你的套餐允许，可以加不止一个。'] : ['账号', '用你已有的那些套餐。如果你的套餐允许，每一种都可以加不止一个。'], usage: ['用量', '只在这台电脑上'] }[state.view];
  const title = ends(bold(cut(VIEW?.[0] ?? f?.name ?? '所有工厂', room - 20)), s && !VIEW ? pill(`${sign} ${words0}`, colour) : state.form || state.help ? '' : state.view === 'accounts' ? accountsSay(state.accounts ?? [], state.meet) : '', state.meet ? Math.min(room, CONNECT_WIDTH) : room);
  const count = !s || s.error ? {} : { Work: [s.needs.length, 'warn'], Numbers: [s.numbers.filter((n) => n.state === 'over').length, 'bad'], Setup: [s.rows.filter(isOpen).length, 'bad'] };
  const tabs = VIEW ? dim(cut(VIEW[1], room)) : f ? TABS.map((t, i) => { const [n, tone] = count[t] ?? [0]; const label = room >= 70 && n ? ` ${n}` : ''; return i === tab ? pill(`${t}${label}`, 'pink') : ` ${dim(t)}${label ? ink(label, tone) : ''} `; }).join(room >= 70 ? '  ' : '') : dim('每个工厂进展如何');
  const shown = all.slice(top, top + high).map((l) => l.replaceAll(HERE, ''));
  const inset = ' '.repeat(state.meet ? Math.max(0, (room - CONNECT_WIDTH) >> 1) : 0); // the first page stands in the middle
  const main = [state.find ? bold('查找') : title, '', state.find ? dim(cut('这个界面上的一切，最先等你处理的是什么', room)) : tabs, '', ...shown, ...(say.length ? [...Array(Math.max(0, high - shown.length)).fill(''), ...say] : [])];
  const some = f || state.view ? choices({ ...state, high: inside(height), beside: side > 0 }) : factories;
  const here = f || state.view ? open : null;
  const more = all.length > high ? [['space', side ? `更多，第 ${top + 1}-${Math.min(all.length, top + high)} 行，共 ${all.length} 行` : '更多']] : [];
  const acts = here && !(state.sent && state.sent.id === here.id) ? (here.acts ?? []).map((a) => [a.key === 'return' ? 'enter' : a.key, a.install ? '安装它' : a.stop ? '让它停下' : a.form?.kind === 'answer' ? '回答' : a.setup ? '设置它' : a.signIn ? '登录' : a.takeOff ? '移除' : a.allow ? '代为顶上' : a.form?.kind === 'chat' ? '聊天' : a.form?.kind === 'label' ? '命名' : a.diff ? '那处改动' : a.form?.kind === 'talk' ? '和它聊聊' : a.form?.back ? '退回' : a.form?.kind === 'role' ? '选择' : '继续']) : [];
  const inChat = state.view === 'chat' && !state.side;
  const [p, b, c, l, m, d] = ['page', 'box', 'chat', 'list', 'side', 'form'].map((place) => (act, w) => foot(place, act, w));
  const form = state.form;
  const field0 = form?.fields?.[form.on];
  const page0 = () => { const it = some[line]; return state.view === 'doing' ? [...(some.length ? [p('up'), p('open')] : []), ...(it?.hand ? [p('hand')] : []), ...(it?.stop ? [p('remove', '让它停下')] : []), p('chat'), p('back')] : state.view === 'home' ? [p('up'), ['enter', it?.use ? '用它' : it?.fill ? '写下来' : it?.act?.signIn ? '登录' : '打开'], ...(it?.chat ? [p('remove', '删除')] : []), ['esc', '回到输入框']] : state.view === 'settings' ? [p('up'), ['enter', '更改'], ...(it?.preset ? [p('remove', '移除')] : []), p('back')]
    : state.view === 'chats' ? [...(some.length ? [p('up'), p('open')] : []), p('chat'), ...(some.length ? [p('remove', '删除')] : []), p('back')] : state.view === 'usage' ? [p('period', `${otherPeriod(state.days)} 天`), ...(all.length > high ? [p('up', '滚动')] : []), p('accounts'), p('again'), p('back')] : state.view ? [p('up'), ['enter', it?.act?.signIn ? '登录' : it?.take ? '添加' : it?.missing ? '如何安装' : '打开'], ...(it?.allow ? [p('allow', it.may ? '不再代为顶上' : '代为顶上')] : []), p('usage'), p('chat'), p('back')]
      : f ? [...(some.length ? [p('up'), p('open')] : []), ['←', tab ? '翻页' : side ? '菜单' : '返回'], ['n', '给它派活'], ['→', '翻页'], p('back')] : [...(some.length ? [p('up'), p('open')] : []), ...(canAdd(state) ? [p('add')] : [p('new', '新建工厂')]), p('back')]; };
  const armed = state.view === 'doing' ? some.find((x) => x.id === state.sure && x.stop) : null; // the agent the first x was for
  const keys = (state.leaving ? [UNSENT] : state.help ? [p('back')] : state.find ? [l('up'), l('take', '到那里去'), l('leave')] : !here && state.sure && (armed || state.view !== 'doing') ? [[inChat ? 'ctrl d' : 'x', state.view === 'doing' ? `再按一次就停下 ${cut(armed.title, 40)}` : ['chat', 'chats', 'home'].includes(state.view) ? '再按一次就永久删除这个对话' : state.view === 'settings' ? '再按一次就移除这个预设' : '再按一次就把这个工厂从这个界面上移走。项目本身还在'], ['esc', state.view === 'doing' ? '让它继续做' : '留着它']]
    : form?.kind === 'chat' ? [d('send', '开始'), ['↑↓', '账号'], ...(form.fields.length > 2 ? [['tab', '模型、文件夹']] : []), ...(field0?.id === 'model' ? [d('turn')] : []), d('leave', '返回')] : form ? [...(form.fields.length > 1 ? [d('field')] : []), ...(field0?.type === 'pick' ? [d('turn')] : []), d('send', form.quick || form.on === form.fields.length ? form.send.toLowerCase() : '下一步'), d('leave')]
    : state.side ? [m('up'), m('in'), ...(state.view === 'chat' ? [p('remove', '删除')] : f ? [p('remove')] : []), p('help'), p('quit')]
    : state.hand && inChat ? [l('up'), l('take', state.hand.sure ? '停下它并交接' : '交接'), l('leave')]
    : state.models ? [l('up'), l('take'), l('leave')]
    : state.view === 'chat' ? [c('send', to?.running ? '让它先等着' : '发送'), ...(to?.quiet ? [c('stop')] : []), ...(to?.quiet || now0?.turns.length && !to.running ? [c('hand')] : []), c('model'), c('account'), ...(to?.free.can ? [c('alone', to.free.alone ? canAllow(to.free.of?.agent) ? '先问我' : '和之前一样' : '自行工作')] : []), ...(to?.running && !to.quiet ? [c('stop')] : []), ...(all.length > high ? [c('up')] : []), ['/', '命令'], c('leave')]
    : state.view === 'home' && state.writing ? [b('send'), b('preset', state.presets?.length ? '预设' : '账号'), b('model'), b('leave'), b('doing'), ['/', '命令'], ...(side && !state.wish?.words ? [b('menu')] : []), b('find'), ...(state.presets?.length ? [b('account')] : []), b('quit')]
    : state.meet && !here ? [foot('connect', 'up'), ['enter', some[line]?.on ? '继续' : some[line]?.missing ? some[line].acts.length ? '安装它' : '如何获取' : some[line]?.use ? '用它开始' : some[line]?.take ? '添加' : '登录'], ...(some[line]?.another || some[line]?.on && some.some((x) => x.another) ? [foot('connect', 'another')] : []), ...(some[line]?.on ? [] : [foot('connect', 'on')]), ['esc', '跳过'], p('quit')]
    : here?.approve && !(state.sent?.id === here.id) ? [p('back'), ...(here.own ? [['enter', here.stuck ? '选择' : '说好']] : state.helpers?.length ? [['enter', ready ? '让它做完' : '先读完，再按一次']] : []), ...acts.filter(([k]) => ['b', 't', 'd'].includes(k)), ...more]
    : here ? [p('back'), ...acts, ...(here.to ? [['enter', '到那里去']] : here.task && state.helpers?.length ? [ready ? ['1', here.verb.toLowerCase()] : ['space', '先读完，然后 1 开始它']] : []), ...(here.task && !ready && state.helpers?.length ? [] : more), p('quit')]
    : [...page0(), ...more, ...(state.view === 'home' || side ? [] : [p('left')]), p('find', '查找'), p('help'), p('quit')]);
  if (state.stopping && !state.leaving) keys.unshift(['wait', '一次交接仍在进行中']);
  // What does not fit goes from the middle: what Enter does stands first, and the way out last.
  const row = () => keys.map(([k, w]) => `${ink(k, 'text')} ${dim(w)}`).join('   ');
  while (keys.length > 2 && size(row()) > width - 4) keys.splice(-2, 1);
  return [
    state.meet ? `  ${ink('■', 'pink')} ${bold('OpenFactory')} ${dim('by')} ${bold(ink('Agently', 'pink'))}` : ends(`  ${ink('■', 'pink')} ${bold('OpenFactory')} ${dim('by')} ${bold(ink('Agently', 'pink'))}${!state.newer ? '' : width < 100 ? `   ${ink(`↑ ${state.newer.version}`, 'pink')}` : `   ${pill(`↑ ${state.newer.version} 已发布`, 'pink')} ${dim(inChatNow && !state.side || state.form || state.find || (state.view === 'home' && state.writing) ? '' : state.newer.can ? 'u 更新' : '')}`}`, `${n0.work ? `${ink('●', 'good')} ${n0.work} 个在工作中` : dim('○ 没有人在工作')}   ${n0.quiet ? `${ink(`● ${n0.quiet} 个安静`, 'warn')}   ` : ''}${n0.needs ? ink(`● ${n0.needs} 个等你`, 'warn') : dim('○ 0 个等你')}  `, width),
    '',
    ...Array.from({ length: height - 4 }, (_, i) => `  ${side ? pad(list[i] ?? '', side) : inset}${main[i] ?? ''}`),
    '',
    ends(`  ${row()}`, `${dim(!read.length || state.leaving ? '' : now - age < 60_000 ? '刚刚' : `${since(new Date(age).toISOString(), now)} 前`)}${state.leaving ? '' : '  '}`, width),
  ].map((l) => ground(l.replaceAll(HERE, ''), width));
}

const centred = (lines, { width, height }) => {
  const above = Math.max(0, (height - lines.length) >> 1);
  return [...Array(above).fill(''), ...lines.slice(0, height), ...Array(Math.max(0, height - above - lines.length)).fill('')].map((l) => ground(middle(l, width), width));
};
const small = ({ width, height }) => width < 60 || height < 18;
// The picture stays only where every line has room under it, the keys included.
const fitting = (make, dims) => { const lines = make(small(dims)); return centred(lines.length > dims.height ? make(true) : lines, dims); };
// The maker's name comes out of the ground colour once the large name is lit.
const maker = (t) => `${ink('出自', mix('base', 'dim', t))} ${bold(ink('Agently', mix('base', 'pink', t)))}`;
/** The first seconds: the name lights up while the factories are read. */
export function opening({ factories, status = {}, tick = 0 }, t, dims) {
  const rows = factories.slice(0, 4).map((f) => { const s = status[f.folder]; return pad(`${s ? ink('✓', 'good') : spinner(tick)} ${s ? cut(f.name, 28) : dim(cut(f.name, 28))}`, 30); });
  return fitting((low) => [...(low ? [bold('OpenFactory')] : [...belt(tick, dims.width - 4, true), '', ...name(Math.min(1, t / 0.55))]), '', dim('AI 工厂的开放标准'), maker((t - 0.55) / 0.2), '', ...rows], dims);
}
