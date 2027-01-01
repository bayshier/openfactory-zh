// How a chat looks: what the person said, what the agent did and answered, and the field to say more in.
import { beside, bold, cut, dim, ends, ink, on, once, pick, run, pad, size, spinner, whole } from './draw.mjs';
import { around } from './edit.mjs';
import { prose } from './prose.mjs';
import { quietWords } from './pulse.mjs';
import { mayWords } from './who.mjs';

const [ORANGE, GREEN, BLUE, GREY] = [[226, 132, 98], [120, 214, 178], [92, 150, 255], [200, 200, 212]];
const BRAND = { 'claude-code': ['Claude', '✻', ORANGE, [ORANGE, [255, 184, 140]]], codex: ['ChatGPT', '⬡', GREEN, [[70, 170, 136], GREEN]], antigravity: ['Antigravity', '✦', BLUE, [BLUE, [160, 196, 255]]], 'gemini-cli': ['Gemini', '✦', BLUE, [BLUE, [176, 130, 255]]], 'grok-build': ['Grok', '◆', GREY, [[146, 146, 160], GREY]], opencode: ['OpenCode', '◇', GREY, [[146, 146, 160], GREY]] };
const brand = (agent) => BRAND[agent] ?? [null, '•', 'dim', [GREY, GREY]];
/** The sign of an agent, always the same one in the same colour. */
export const mark = (agent) => ink(brand(agent)[1], brand(agent)[2]);
/** What an account is called: whose AI it is, and the name the person gave it. The first one of an agent has none. */
export const called = (a) => { const [b] = brand(a?.agent); const name = a?.label || (a?.name !== a?.agent ? a?.name : ''); const own = b && name ? name.replace(new RegExp(`^${b}([- ]|$)`, 'i'), '') : ''; return [b ?? (a?.label || a?.name) ?? '', own]; };
export const named = (a, strong) => { const [b, own] = called(a); return `${mark(a?.agent)} ${strong ? bold(b) : b}${own ? ` ${dim(own)}` : ''}`; };
const cutName = (a) => (size(named(a)) > 20 ? `${mark(a.agent)} ${cut(called(a).filter(Boolean).join(' '), 18)}` : named(a));
export const brandOf = (agent) => brand(agent)[3];
/** The colours of a bar: those of the AI, and warm ones when little is left. */
export const heat = (used, agent) => (used >= 90 ? [[246, 190, 92], [244, 98, 88]] : used >= 75 ? [[246, 190, 92], [246, 190, 92]] : brand(agent)[3]);
export const percent = (used) => (used >= 90 ? ink(`${Math.round(used)}%`, 'bad') : `${Math.round(used)}%`);
const DIFF = 6; // lines of a change that show
const change = (i, w) => { const all = [...i.minus.map((l) => ['-', l, [255, 150, 140], [47, 29, 33]]), ...i.plus.map((l) => ['+', l, [140, 230, 170], [24, 42, 35]])]; return [`  ${ink(i.state === 'failed' ? '✗' : '✓', i.state === 'failed' ? 'bad' : 'good')} ${ends(bold(cut(i.file, w - 18)), `${ink(`+${i.plus.length}`, 'good')} ${ink(`-${i.minus.length}`, 'bad')}`, w - 4)}`,
  ...all.slice(0, DIFF).map(([k, l, c, g]) => `    ${on(ink(pad(cut(`${k} ${l}`, w - 6), w - 6), c), g)}`), ...(all.length > DIFF ? [dim(`    还有 ${all.length - DIFF} 行`)] : [])]; };
/** One thing an agent said, did or changed. */
export const item = (i, w, tick) => (i.kind === 'text' ? ['', ...once('answer', i.text, w, () => prose(i.text, w - 4).map((l) => `  ${l}`))] : i.kind === 'diff' ? change(i, w) : [`  ${i.state === 'running' ? spinner(tick) : i.state === 'failed' ? ink('✗', 'warn') : ink('✓', 'good')} ${dim(cut(i.what, w - 6))}`]);

/** What the last answer was not allowed to do, all of it. */
export const wantsOf = (chat) => { const t = chat?.turns.at(-1); const seen = new Set(); return !t || t.running || t.alone ? [] : (t.wants ?? []).filter((x) => x.what && !seen.has(x.what) && seen.add(x.what)); };
export const asksFirst = (chat, w) => { const all = wantsOf(chat); return all.length ? ['', ...beside(w, { title: '它会先问你', tone: 'warn', lines: (i) => [...all.filter((x) => x.rule), ...all.filter((x) => !x.rule)].flatMap((x) => [...whole(x.what, i - 2).map((l, k) => `${k ? ' ' : ink('›', x.rule ? 'warn' : 'dim')} ${x.rule ? l : dim(l)}`), ...(x.rule ? [] : [dim(cut('  这一个只能在它自己的应用里允许', i))])]) })] : []; };
const FOLD = 2; // so many steps in a row stay as they are
/** What an agent did in a row, as one quiet line once it is past. What failed is still counted. */
export function folded(items, w, tick, all = false) {
  const out = []; let row = [];
  const add = (list) => { for (const l of list) out.push(l); }; // an answer can have more rows than one call takes
  const done = () => {
    const rest = row.filter((i) => i.state !== 'running'); const bad = rest.filter((i) => i.state === 'failed').length;
    if (all || rest.length <= FOLD) add(row.flatMap((i) => item(i, w, tick)));
    else {
      out.push(`  ${bad === rest.length ? ink('✗', 'warn') : ink('✓', 'good')} ${dim(cut(`${rest.length} steps${bad ? `, ${bad} failed` : ''}${rest.length < row.length ? '' : ` · ${row.at(-1).what}`}`, w - 6))}`);
      add(row.filter((i) => i.state === 'running').flatMap((i) => item(i, w, tick))); // what still runs is never folded away
    }
    row = [];
  };
  for (const i of items) if (i.kind === 'text' || i.kind === 'diff') { done(); if (i.kind === 'diff' && out.length) out.push(''); add(item(i, w, tick)); } else row.push(i);
  done();
  return out;
}
/** Everything said in a chat. */
export function talk(chat, w, tick, steps = false) {
  return [...chat.turns.flatMap((t, n) => {
    const before = chat.turns[n - 1];
    const moved = before && before.account !== t.account ? [dim(`  ${mark(t.agent)} 从这里起换 ${t.account}。它被告知的只是已经说过的那些话。`), ''] : [];
    return [...(n ? [''] : []), ...moved, ...once('said', t.text, w, () => whole(t.text, w - 4).map((l, k) => on(pad(`${k ? ' ' : ink('❯', 'pink')} ${l}`, w), 'raised'))), '', ...folded(t.items.map((i) => ({ ...i, state: i.state === 'running' && !t.running ? 'failed' : i.state })), w, tick, steps),
      ...(t.live ? ['', ...prose(t.live, w - 4).map((l) => `  ${l}`)] : t.running && !t.items.some((i) => i.state === 'running') ? [`  ${spinner(tick)} ${dim('在工作中')}`] : []), ...(t.error ? ['', ...whole(t.error, w - 6).map((l, i) => `  ${i ? ' ' : ink('!', 'warn')} ${l}`)] : [])];
  }), ...asksFirst(chat, w)];
}
const LIST = 8;
const flat = (t) => t.trim().toLowerCase().replace(/[\s._]+/g, '-'); // "opus 5.5" and "opus-5-5" are the same model
/** The model a person means by what they typed, or nothing when it could be several. */
export function meant(all, words) {
  const w = flat(words); const same = (all ?? []).filter((m) => flat(m) === w); if (same.length) return same[0];
  for (const fits of [(m) => m.endsWith(`-${w}`), (m) => m.includes(w)]) { const hit = (all ?? []).filter((m) => fits(flat(m))); if (hit.length) return hit.length === 1 ? hit[0] : undefined; }
  return undefined;
}
/** The models that fit what was typed. The first one is the account's own choice, and a name that is not listed can be used as it stands. */
export const found = ({ all, words }) => { const w = flat(words); const hit = (all ?? []).filter((m) => flat(m).includes(w)); return [...(w ? [] : ['']), ...hit, ...(w && !hit.some((m) => flat(m) === w) ? [words.trim()] : [])]; };
/** The list to choose a model from. */
export const picker = (p, w, high = LIST) => { const most = Math.max(1, Math.min(LIST, high)); const list = found(p); const from = Math.max(0, Math.min(list.length - most, p.at - most + (most > 2 ? 2 : 1))); return beside(w, { title: '模型', tone: 'pink', lines: (i) => [`${ink('❯', 'pink')} ${p.words ? `${cut(p.words, i - 6)}▏` : dim('输入以查找，或输入它的准确名字')}`,
  ...list.slice(from, from + most).map((m, n) => { const known = !m || p.all?.includes(m); return pick(from + n === p.at, ends(cut(m || '跟随这个账号的设置', i - 14), !known ? dim('按你输入的') : m === p.now ? ink('当前', 'good') : p.newest?.includes(m) ? dim('总是用最新的') : '', i)); }),
  ...(p.all ? list.length > most ? [dim(`${p.at + 1} / ${list.length}`)] : [] : [`${spinner(p.tick ?? 0)} ${dim('正在向它询问模型清单')}`])] }); };
const HANDS = 5; // accounts that show at once
/** Who goes on with a chat: each account with exactly what its message would go with, and the words it gets. */
export const handing = ({ list, at, text, sure, waits = 0, running }, accounts, w, high = 20) => { const most = Math.max(1, Math.min(HANDS, high - 6 - !!waits)); const from = Math.max(0, Math.min(list.length - most, at - most + 1)); return beside(w, { title: '谁接着做这个？', tone: sure ? 'warn' : 'pink', lines: (i) => [
  ...list.slice(from, from + most).map((x, n) => { const a = accounts.find((y) => y.name === x.account); const end = a && x.used >= 0 ? `${from + n === 0 && list.length > 1 && x.used < 95 ? `${ink('余量最多', 'good')}   ` : ''}${bold(percent(x.used))} ${dim('used')}` : dim(a ? '没有说出用了多少' : '已经不在这里了');
    return pick(from + n === at, ends(`${a ? cutName(a) : cut(x.account, 20)}${dim([x.model || '它惯用的模型', mayWords(a?.agent, x.alone)].filter(Boolean).map((l) => ` · ${l}`).join(''))}`, end, i)); }), '',
  dim(cut('它会被告知到目前为止说过和做过的一切，然后是：', i)), ...((l) => [...l.slice(0, 2), ...(l.length > 2 ? [dim(`还有 ${l.length - 2} 行`)] : [])])(whole(text, i - 2)).map((l) => `${ink('▎', 'pink')} ${l}`),
  ...(waits ? [dim(cut(waits === 1 ? '有 1 条消息在这里等着。它会一直等到你发送它' : `有 ${waits} 条消息在这里等着。它们会一直等到你发送它们`, i))] : []),
  ...(!running ? [] : [ink(cut(sure ? '! 再按一次 Enter 会停下仍在运行的回答，并交接出去' : '! 它还在运行。交接会先停下它', i), 'warn')])] }); };
const ROWS = 4;
/** The rows of the field, with the one the cursor is in always among them. */
export const rowsAround = (text, w, rows = ROWS) => { const all = whole(around(text, Math.max(0, text.indexOf('▏'))).text, w); const at = Math.max(0, all.findIndex((l) => l.includes('▏'))); const from = Math.max(0, Math.min(all.length - rows, at - rows + 2)); return all.slice(from, from + rows); };
/** What was written ahead, above the field: each message with the account, the model and the permission it goes with. One that is held back says why. */
export const waiting = ({ waits = [], held, stay, draft }, w) => (!waits.length ? [] : beside(w, { title: !held && stay ? '不会自动发送。它在交接之前就一直等在这里' : !held ? waits[0].why ? '不会自动发送。第一条没有成功' : '在等待，等它做完就发送' : waits[0].why ? '没有发送，因为它没有成功' : `没有发送，因为${held}`, tone: held || stay || waits[0].why ? 'warn' : 'dim', lines: (i) => {
  const row = (x, n) => { const who = `${x.of ? cutName(x.of) : cut(x.account ?? '', 18)}${x.model ? ` ${dim(`· ${cut(x.model, 18)}`)}` : ''}${((may) => (may ? ` ${dim('·')} ${(x.alone ? (l) => ink(l, 'pink') : dim)(may)}` : ''))(mayWords(x.of?.agent, x.alone))}`; const text = cut(x.text, Math.max(8, i - size(who) - 3)); return ends(held && !n && !draft ? bold(text) : text, who, i); };
  const several = waits.length > 1;
  return [...waits.slice(0, 2).map(row), ...(waits.length > 3 ? [dim(`还有 ${waits.length - 3} 条`)] : []), ...(waits.length > 2 ? [row(waits.at(-1), 1)] : []), ...(waits[0].why ? [ink(cut(waits[0].why, i), 'warn')] : []),
    dim(draft ? '你写字的时候它留在这里' : cut(`${held ? `enter 发送${several ? '第一条' : '它'}   ` : ''}${several ? '↑ 收回最后一条' : '↑ 把它收回来'}`, i))];
} }));
/** The field of a chat: two thin lines with what the person writes between them, and above it only what needs an answer now. */
export const field = ({ draft = '', caret = draft.length, running, account, used, full, model, move = [], moved, resets, may = [], canAlone, alone, quiet, handing }, w) => { const rule = ink('─'.repeat(w), move.length || may.length || quiet || handing ? 'warn' : 'line'); const i = w - 2; return [rule, ...[
  ...(move.length ? [cut(`${ink('!', 'warn')} ${bold(`${called(full.account).filter(Boolean).join(' ')} ${full.used >= 100 ? '已经用尽' : '快用完了'}`)}${resets ? dim(`，${resets} 之后重新开始`) : ''}`, i), cut(`${move.map((a, n) => `${ink(String(n + 1), 'warn')} 接着用 ${named(a)} ${dim(`${Math.round(a.used)}% used`)}`).join('   ')}`, i)] : moved ? [dim(cut('你的下一条消息会发到那里，带上到目前为止说过的一切', i))] : []),
  ...(may.length ? [cut(`${ink('y', 'warn')} 允许${may.length > 1 ? '这些' : '这个'}并继续   ${canAlone ? `${ink('shift tab', 'warn')} 让它自行工作` : ''}`, i)] : []),
  ...(handing ? [cut(`${ink('!', 'warn')} 它正在被停下。之后由 ${named(handing)} 接着做`, i)] : quiet ? [ink(cut(`! ${quietWords(quiet.min, quiet.last)}`, i), 'warn'), cut(`${ink('ctrl x', 'warn')} 停下它   ${ink('ctrl g', 'warn')} 交接 ${dim('  或者等一等：很长的运行也会安静下来')}`, i)] : []),
  ...(draft ? rowsAround(`${draft.slice(0, caret)}▏${draft.slice(caret)}`, i - 2).map((l, n) => `${n ? ' ' : ink('❯', 'pink')} ${l}`) : [`${ink('❯', 'pink')} ${dim(running ? '它正在回答。你现在写下的会排队等它' : '说点什么，或者用 / 看命令')}`]),
].map((l) => ` ${l}`), rule]; };
/** Under the field: who answers next and how, and what is used of that plan. */
const SPAN = { 'Now, 5 hours': '5 h', Today: 'today', 'This week': 'week', 'This month': 'month' };
/** What is used of each limit of a plan, in a few letters. Where there is no room only the fullest counts. */
export const limitsOf = (account, room, soon = () => '') => { const all = (account?.limits ?? []).filter((l) => l.main); const top = all.reduce((a, b) => (b.used > (a?.used ?? -1) ? b : a), null); const say = (l, late) => `${dim(SPAN[l.title] ?? l.title.toLowerCase())} ${l.used >= 80 ? ink(percent(l.used), 'warn') : percent(l.used)}${late ? ` ${dim(late)}` : ''}`;
  if (!top) return '';
  const late = top.used >= 80 && top.resets ? `starts again ${soon(top.resets)}` : '';
  return [all.map((l) => say(l, l === top ? late : '')), all.map((l) => say(l)), [say(top)]].map((l) => l.join('  ')).find((l) => size(l) <= room) ?? ''; };
export const answers = ({ account, model, ran, alone, stop, more, menu, soon }, w) => { const say = ran || model; const left = account ? `${named(account)}${say ? ` ${dim('·')} ${cut(say.replace(/^claude-/, ''), Math.max(8, w - 60))}` : ''}${mayWords(account.agent, alone) ? ` ${dim('·')} ${(alone ? (l) => ink(l, 'pink') : dim)(mayWords(account.agent, alone))}` : ''}` : dim('这个账号已经不在了。/account 换一个');
  const keys = [more ?? '', stop ? `${ink('ctrl x', 'text')} ${dim('停下')}` : '', menu ? `${ink('←', 'text')} ${dim('菜单')}` : ''].filter(Boolean); const free = w - size(left) - 3;
  const its = limitsOf(account, free - keys.reduce((n, k) => n + size(k) + 3, 0), soon);
  const right = [...keys.slice(0, menu ? -1 : undefined), its, menu ? keys.at(-1) : ''].filter(Boolean); while (right.length > 1 && size(right.join('   ')) > free) right.pop();
  return ends(left, right.join('   '), w); };
