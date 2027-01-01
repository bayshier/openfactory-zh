// ctrl k: everything on the screen by a few letters of its name. A chat, a factory, what waits for the person, who is at work, an account, or a new one.
import { beside, cut, dim, ends, ink, pick } from './draw.mjs';
import { linesOf } from './lines.mjs';
import { mark, named, called } from './talk.mjs';

const chat = (c) => ({ kind: '对话', sign: mark(c.turns?.at(-1)?.agent), title: c.title, tell: c.folder?.split(/[\\/]/).at(-1), to: { view: 'chat', chat: c.id, at: 0, up: 0, draft: '', caret: 0, next: undefined, model: undefined, models: undefined } });
// What can be done from here, by its name.
const deeds = ({ accounts, presets, newer }) => [['新对话', { go: { view: 'home' } }], ...presets.map((p) => [`使用预设 ${p.name}`, { use: p.name }]), ...accounts.filter((a) => !['out', 'gone'].includes(a.state)).map((a) => [`和 ${called(a).filter(Boolean).join(' ')} 开始新对话`, { go: { view: 'home', wish: { account: a.name, model: undefined, preset: undefined } } }]),
  ['谁在做什么', { go: { view: 'doing' } }], ['新建工厂', { form: { kind: 'factory' } }], ['添加一个账号', { form: { kind: 'account' } }], ['连接你的 AI', { go: { view: 'accounts', meet: true } }], ['用量：额度与 token', { go: { view: 'usage' } }], ['设置与预设', { go: { view: 'settings' } }], ['按键与帮助', { help: true }], ...(newer?.can ? [[`更新到 ${newer.version}`, { update: true }]] : [])];
// Lines that read the same say what tells them apart: who it is, or in which folder.
const apart = (list) => { const n = (f) => list.reduce((m, x) => m.set(f(x), (m.get(f(x)) ?? 0) + 1), new Map()); const same = n((x) => `${x.kind} ${x.title}`); return list.map((x) => (same.get(`${x.kind} ${x.title}`) > 1 && x.tell ? { ...x, title: `${x.title} · ${x.tell}` } : x)); };
/** All there is to go to, in the order it matters: what waits for the person first. */
export function finds({ chats = [], factories = [], status = {}, accounts = [], presets = [], newer, find }) {
  const work = factories.flatMap((f, i) => { const s = status[f.folder]; return !s || s.error ? [] : linesOf(s, 'Work').map((x) => ({ x, f, at: i + 1, need: s.needs.some((n) => n === x.of) })); });
  const line = ({ x, f, at, need }) => ({ kind: need ? '等你' : f.name, tone: need ? 'warn' : undefined, sign: ink(need ? '!' : '·', need ? 'warn' : 'pink'), title: x.title, tell: x.of?.who ?? '', name: f.name, also: f.folder, to: { view: undefined, at, tab: 'Work', on: x.id } });
  const place = (f) => ({ kind: '工厂', tell: f.folder, folder: f.folder, sign: ink('■', 'pink'), title: f.name, to: { view: undefined, at: factories.indexOf(f) + 1, tab: 'Overview' } });
  const busy = (f) => { const s = status[f.folder]; return !!s && !s.error && (s.working.length > 0 || s.needs.length > 0); };
  // Where nothing happens comes after what a person can use now.
  const all = apart([...work.filter((w) => w.need).map(line), ...factories.filter(busy).map(place), ...chats.filter((c) => c.running).map(chat),
    ...accounts.map((a) => ({ kind: '账号', sign: mark(a.agent), title: called(a).filter(Boolean).join(' ') || named(a), to: { view: 'accounts', at: 0, on: `account:${a.name}` } })), ...chats.filter((c) => !c.running).map(chat), ...factories.filter((f) => !busy(f)).map(place), ...work.filter((w) => !w.need).map(line), ...deeds({ accounts, presets, newer }).map(([title, act]) => ({ kind: '做事', sign: ink('+', 'pink'), title, act }))]);
  for (const x of all) x.id = `${x.kind} ${x.also ?? ''} ${x.to?.chat ?? x.to?.on ?? x.folder ?? x.title}`;
  const words = (find?.words ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  return all.filter((x) => { const t = `${x.title} ${x.kind} ${x.name ?? ''}`.toLowerCase(); return words.every((w) => t.includes(w)); });
}
/** Where the chosen one stands now, however the list changed. */
export const spot = (find, list) => { const i = list.findIndex((x) => x.id === find.on); return i >= 0 ? i : Math.max(0, Math.min(find.at, list.length - 1)); };
/** The list under the words, as far as it fits. */
export function finder(state, width, high) {
  const list = finds(state);
  const { words } = state.find;
  const at = spot(state.find, list);
  const most = Math.max(1, high - 5);
  const from = Math.max(0, Math.min(list.length - most, at - most + 2));
  return beside(width, { title: '前往，或做事', tone: 'pink', lines: (w) => [`${ink('❯', 'pink')} ${words ? `${cut(words, w - 4)}▏` : dim('输入对话、账号、任务，或你想做的事的几个字')}`, '',
    ...(list.length ? list.slice(from, from + most).map((x, i) => pick(from + i === at, ends(`${x.sign} ${cut(x.title, w - 24)}`, x.tone ? ink(x.kind, x.tone) : dim(cut(x.kind, 18)), w))) : [dim('没有叫这个名字的东西')])] });
}
