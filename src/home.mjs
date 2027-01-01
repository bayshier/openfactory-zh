// The first page: say what you want, and one of your accounts does it. Under the box stand the accounts, the chats before and the factories.
// Also the help and the settings, for they are of the same few lines.
import { WORDS, isReady } from './connect.mjs';
import { beside, bold, cut, dim, ends, ink, pad, pick, pill, rest, run, short, size, spinner, whole } from './draw.mjs';
import { nowLines, nowRow } from './doing.mjs';
import { helpOf } from './keymap.mjs';
import { called, heat, mark, named, percent, rowsAround } from './talk.mjs';
import { worst } from './accounts.mjs';
import { chosenOf, startsWith } from './who.mjs';

/** Wishes to begin with. Choosing one only writes it into the box. */
export const TRY = ['用简单的话给我讲讲这个项目', '找出这里最危险的那个 bug，改动任何东西之前先给我看', '做一个小小的网页来问候来客，并告诉我怎么打开它'];
const full = (a) => called(a).filter(Boolean).join(' ');
/** Who and what a new chat starts with, as it stands now. */
export const wishOf = ({ wish = {}, accounts = [], presets = [], set = {}, here, wide }) => {
  const p = presets.find((x) => x.name === wish.preset);
  const free = (a) => !['out', 'gone', 'late'].includes(a.state) && worst(a) < 95;
  const w = startsWith(p ? { account: p.account, model: p.model, preset: p.name } : wish, accounts, { set, free });
  return { ...w, wants: p?.account ?? wish.account, folder: wish.folder ?? (wide && set.folder ? set.folder : here) };
};
const end = (t, w) => (size(t) > w ? `…${t.slice(-(w - 1))}` : t);

/** The lines under the box, in their order. Beside the menu, what stands in there is not said twice. */
export function homeLines({ accounts = [], chats = [], factories = [], beside: menu, ...s }, most = fits(40)) {
  const busy = nowLines({ ...s, accounts, chats, factories }, most.busy);
  const old = chats.filter((c) => !busy.some((l) => l.chat === c.id)); // nobody stands there twice
  const few = menu ? [] : accounts.slice(0, most.accounts);
  const all = few.map((a) => ({ id: `use:${a.name}`, of: a, title: full(a), ...(isReady(a) || a.state === 'asking' ? { use: a.name } : a.can && a.state !== 'gone' ? { act: { signIn: a.name } } : { go: { view: 'accounts' } }) }));
  return [...busy, ...all, ...(!accounts.length ? [{ id: 'connect', title: '连接你的 AI', go: { view: 'accounts', meet: true } }] : !menu && accounts.length > few.length ? [{ id: 'connect', title: `还有 ${accounts.length - few.length} 个`, go: { view: 'accounts' } }] : []),
    ...(chats.length < 3 && (menu || !chats.length) ? TRY.map((t, i) => ({ id: `try:${i}`, fill: t, title: t })) : []), ...old.slice(0, most.chats).map((c) => ({ id: `chat:${c.id}`, chat: c.id, of: c, title: c.title })),
    ...(factories.length ? menu ? [] : factories.slice(0, most.factories).map((f, i) => ({ id: `factory:${f.folder}`, of: f, title: f.name, go: { view: undefined, at: i + 1, tab: 0 } })) : [{ id: 'factory', title: '设置一个工厂', act: { form: { kind: 'factory' } } }])].map((l) => ({ parts: [], acts: [], ...l }));
}
/** How many of each fit in this window. */
export const fits = (high) => (high < 24 ? { busy: 2, accounts: 3, chats: 3, factories: 1 } : high < 32 ? { busy: 4, accounts: 4, chats: 4, factories: 2 } : { busy: 6, accounts: 6, chats: 6, factories: 3 });

const state = (a, tick) => (a.state === 'asking' && !a.limits.length ? `${spinner(tick)} ${dim(WORDS.asking)}` : a.counting && !a.limits.length ? `${ink('✓', 'good')} ${dim('就绪，额度马上就来')}` : a.state === 'in' ? `${ink('✓', 'good')} ${dim('就绪')}` : `${isReady(a) ? ink('✓', 'good') : dim('○')} ${dim(WORDS[a.state] ?? '')}`);
/** The box: the words, then where it works and who does it. */
function box(s, now, width, low) {
  const { words = '', caret = words.length } = s.wish ?? {};
  const typing = s.writing && !s.side;
  return beside(width, { title: '', tone: typing ? 'pink' : 'dim', lines: (w) => {
    const text = !words ? [`${typing ? '▏' : ''}${dim('用你自己的话说出来')}`] : typing || words ? rowsAround(typing ? `${words.slice(0, caret)}▏${words.slice(caret)}` : words, w - 2, low ? 3 : 6) : [];
    const who = now.account ? `${named(now.account)}${now.model ? ` ${dim('·')} ${cut(now.model, 24)}` : ''}` : now.wants ? ink(cut(`${now.wants} 已经不在这台电脑上了`, 34), 'warn') : dim('还没有连接任何 AI');
    return [...(low ? [] : ['']), ...text.map((l, i) => `${i ? ' ' : ink('❯', 'pink')} ${l}`), ...(low ? [] : ['']), ends(`${dim('在')} ${end(short(now.folder), Math.max(8, w - size(who) - 6))}`, who, w)];
  } });
}
/** What can be typed after a slash in a chat, under the field: no frame, like in the agents' own apps. */
export const slashes = (list, at, width, high) => { const from = Math.max(0, Math.min(list.length - high, at - high + 2)); return list.slice(from, from + high).map((x, i) => { const here = from + i === at; return ` ${pad(here ? bold(ink(x.label, 'pink')) : ink(x.label, 'text'), 15)}${(here ? (t) => t : dim)(cut(x.say, width - 18))}`; }); };
/** What can be typed after a slash, under the box where it is typed. */
export const hints = (list, at, width, high = 6) => { const from = Math.max(0, Math.min(list.length - high, at - high + 2)); return beside(width, { title: '', tone: 'pink', lines: (w) => list.slice(from, from + high).map((x, i) => pick(from + i === at, `${pad(ink(x.label, 'pink'), 14)}${dim(cut(x.say, w - 16))}`)) }); };

const ago = (at, now = Date.now()) => { const m = Math.max(0, Math.round((now - Date.parse(at)) / 60_000)); return !Number.isFinite(m) ? '' : m < 1 ? '刚刚' : m < 60 ? `${m} 分钟前` : m < 2880 ? `${Math.round(m / 60)} 小时前` : `${Math.round(m / 1440)} 天前`; };
export function homePage(s, { width, high, tick, line, under = [] }) {
  const now = wishOf(s);
  const low = high < 20;
  const lines = homeLines(s, fits(high));
  const here = (l) => !s.writing && !s.side && lines[line] === l;
  const kind = (k) => lines.filter((l) => l.id.startsWith(k));
  const ai = [...kind('use:'), ...kind('connect')];
  const row = (l, w) => {
    if (l.id === 'connect') return pick(here(l), ends(s.accounts?.length ? dim(l.title) : `${ink('+', 'pink')} ${bold(l.title)}`, dim(s.accounts?.length ? '' : 'Claude、ChatGPT、Grok、Gemini 等'), w));
    const a = l.of; const used = worst(a);
    const chosen = now.account?.name === a.name;
    const name = `${chosen ? ink('●', 'pink') : ' '} ${pad(size(named(a)) > 22 ? cut(full(a), 22) : chosen ? named(a, true) : named(a), 24)}`;
    if (used < 0) return pick(here(l), ends(`${name}${state(a, tick)}`, l.act ? dim('enter 登录') : '', w));
    return pick(here(l), ends(`${name}${w < 62 ? '' : run(used, Math.max(8, Math.min(40, w - 48)), heat(used, a.agent))}`, `${a.state === 'asking' || a.counting ? `${spinner(tick)} ` : ''}${bold(percent(used))} ${dim('used')}`, w));
  };
  const chats = kind('chat:');
  const factories = kind('factory');
  const older = (l) => ends(`${mark(l.of.turns.at(-1)?.agent)} ${cut(l.title, 60)}`, l.of.running ? `${spinner(tick)} ${dim('正在应答')}` : dim(ago(l.of.at, s.now)), width - 4);
  const place = (l) => { const x = s.status?.[l.of.folder]; const n = x?.working?.length; return ends(`${ink('■', 'pink')} ${cut(l.title, 40)}`, x?.needs?.length ? ink(`${x.needs.length} 个等你`, 'warn') : n ? `${spinner(tick)} ${dim(`${n} 个在工作中`)}` : '', width - 4); };
  // The presets under the box: the one in use is lit.
  const chips = (s.presets ?? []).reduce((list, p) => { const a = s.accounts?.find((x) => x.name === p.account); const chip = `${now.preset === p.name ? pill(p.name, 'pink') : rest(p.name)} ${dim(a ? [full(a), p.model].filter(Boolean).join(', ') : `${p.account} 已经不在这台电脑上了`)}`; return size([...list, chip].join('   ')) < width - 16 ? [...list, chip] : list; }, []);
  const presets = chips.length ? [` ${[...chips, dim('tab 选一个')].join('   ')}`, ...(low ? [] : [''])] : [];
  const busy = kind('now:');
  return [...box(s, now, width, low), ...presets, ...(under.length ? under : [
    ...(busy.length ? beside(width, { title: `谁在做什么   ${s.writing && !s.side ? 'ctrl t' : 'w'} 显示全部`, tone: busy[0].of.kind === 'work' ? 'dim' : 'warn', lines: (w) => busy.map((l) => pick(here(l), nowRow(l.of, w, tick))) }) : []),
    ...(ai.length ? beside(width, { title: s.accounts?.length ? '你的 AI' : '', lines: (w) => ai.map((l) => row(l, w)) }) : []),
    ...(kind('try:').length ? beside(width, { title: '试试这些', lines: (w) => kind('try:').map((l) => pick(here(l), cut(l.title, w))) }) : []),
    ...(chats.length ? beside(width, { title: '继续这些', lines: () => chats.map((l) => pick(here(l), older(l))) }) : []),
    ...(!factories.length ? [] : s.factories?.length ? beside(width, { title: '工厂', lines: () => factories.map((l) => pick(here(l), place(l))) }) : [pick(here(factories[0]), ` ${dim(cut('想让几个 agent 为你构建和审阅吗？', width - 24))}  ${ink('+', 'pink')} ${here(factories[0]) ? bold('设置一个工厂') : '设置一个工厂'}`)])])];
}

/** The keys of where a person is, then those that hold everywhere. */
export function helpPage(place, width) {
  const row = ([key, say], w) => `${pad(ink(key, 'pink'), 10)}${cut(say, w - 10)}`;
  const text = { box: ['/', '命令'], chat: ['/', '命令'] }[place];
  const list = [...helpOf(place), ...(text ? [text] : [])];
  const half = Math.ceil(list.length / 2);
  const each = Math.floor((width - 6) / 2);
  const title = { page: '按键', box: '写字时的按键', chat: '对话里的按键', connect: '连接你的 AI 时的按键' }[place];
  return [...beside(width, { title, tone: 'pink', lines: (w) => (w < 60 ? list.map((l) => row(l, w)) : Array.from({ length: half }, (_, i) => `${pad(row(list[i], each), each + 2)}${list[half + i] ? row(list[half + i], each) : ''}`)) }),
    dim(cut(place === 'page' ? ' 在输入框里，字母就是文字。在那里用 /help 可以看到那些按键。' : place === 'connect' ? ' 这个页面你随时可以回来：ctrl k，然后输入 "connect"。' : ' 在输入框之外，? 显示其他页面的按键。', width))];
}

/** Everything a person can set, each with what holds now. */
export function settingLines({ set = {}, presets = [], accounts = [] }) {
  const who = accounts.find((a) => a.name === set.account);
  const line = (key, title, value, says, more) => ({ id: `set:${key}`, title, value, says, parts: [], acts: [], ...more });
  const form = (key) => ({ act: { form: { kind: 'set', key } } });
  return [line('account', '新对话默认用哪个', set.account ? who ? full(who) : `${set.account}，它已经不在这里了` : '有余量的第一个', '每一次你仍然可以另选一个', form('account')),
    line('model', '用的模型', set.model ?? '跟随那个账号的设置', '和上面那个账号配套', set.account ? form('model') : { act: { note: '先选账号，因为每个账号有它自己的模型' } }),
    line('folder', '在项目之外，它们在哪里工作', set.folder ? short(set.folder) : '你所在的文件夹，再按一次 Enter', '在某个项目里时，它们总在那里工作', form('folder')),
    line('opening', '开场动画', set.opening === false ? '关' : '开', '显示名字的那几秒', { act: { toggle: 'opening' } }),
    line('update', '检查新版本', set.update === false ? '关' : '开', '启动时一次。不会发送任何关于你的东西', { act: { toggle: 'update' } }),
    line('quiet', '一个 agent 多久算安静', ((m) => (m ? `${m} 分钟没有动静` : '从不'))(chosenOf(set, 'quiet')), '只是说出来而已。OpenFactory 自己不会停下任何人', { act: { turn: 'quiet' } }),
    line('nudge', '这个终端什么时候叫你', { off: '从不', needs: '当某个 agent 需要你，或者安静下来时', all: '那时，以及某个 agent 做完时' }[chosenOf(set, 'nudge')], '用它的响铃，以及在终端支持的地方用系统通知。不针对屏幕上已经显示的东西', { act: { turn: 'nudge' } }),
    ...presets.map((p) => { const a = accounts.find((x) => x.name === p.account); return line(`preset ${p.name}`, p.name, a ? `${full(a)}${p.model ? ` · ${p.model}` : ''}` : `${p.account} 已经不在这里了`, '', { preset: p.name, lost: !a, act: { form: { kind: 'preset', preset: p.name } } }); }),
    line('new', '新建一个预设', '', '用一个名字代表一个账号和一个模型，比如 plan 或 quick', { fresh: true, act: { form: { kind: 'preset' } } })];
}
export function settingsPage(s, { width, line, side }) {
  const all = settingLines(s);
  const row = (l, w) => pick(!side && all[line] === l, `${pad(l.fresh ? `${ink('+', 'pink')} ${l.title}` : l.preset ? bold(l.title) : l.title, 34)}${l.fresh ? dim(cut(l.says, w - 34)) : l.lost ? ink(cut(l.value, w - 34), 'warn') : cut(l.value, w - 34)}`);
  const some = all.find((l, i) => i === line && l.says && !l.fresh);
  return [...beside(width, { title: '新对话', lines: (w) => all.slice(0, 3).map((l) => row(l, w)) }), ...beside(width, { title: '这个界面', lines: (w) => all.slice(3, 7).map((l) => row(l, w)) }),
    ...beside(width, { title: '预设', lines: (w) => all.slice(7).map((l) => row(l, w)) }), ...whole(some && !side ? `${some.says}。` : '在新对话里用 tab 选一个预设，或者用 /use 加它的名字，又或者在派活的时候。', width - 2).map((l) => ` ${dim(l)}`),
    ...whole(`这些全都是普通文件：${short(s.home0)}/settings 和 ${short(s.home0)}/presets。最新的那个文件生效。`, width - 2).map((l) => ` ${dim(l)}`)];
}
