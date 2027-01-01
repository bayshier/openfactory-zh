// The lines of a page a person can open: what each one is, why it matters and what to do about it. A line that an agent can take on has a
// task, in words the person reads before anything starts.
import { seen } from './keys.mjs';
import { taskLine } from './tasks.mjs';
import { withUnit } from './watch.mjs';

// Why each of the nine rows is asked for. A row a team added brings its own reason, or stands for itself.
const WHY = {
  upkeep: '没有定时的维护，小毛病会一点点堆积，直到有人被绊倒。',
  tools: '一个看不到工单、日志或设计稿的 agent，只能靠猜，或者来问你。',
  principles: 'agent 一整天都在做小的产品决定。写下来，它们就会按你的方式来做。',
  instructions: 'agent 会一字不差地照着做。一条已经不存在的命令，或一条没人读的规则，每次都要多花一轮。',
  safety: '每一步都要问，你就成了瓶颈。一步都不问，一次失手就可能代价很大。',
  'fresh-copy': '如果一份新副本不能自己跑起来，就没有 agent、也没有新队友能独自开工。',
  'self-check': '一个没法试做自己成果的 agent，会把测试丢给你。',
  'second-review': '写下改动的那个人，会两次漏看同样的东西。',
  merge: '没有一条关于收尾的规则，做完的活就会等你自己去发现。',
};
const PLAIN = { over: '已超出它的上限', ok: '在它的上限之内', old: '测量太久以前，不作数', few: '样本太少，不作数', none: '最近没人测量过它' };
export const isOpen = (r) => r.state !== 'pass' && r.state !== 'skip';
/** What was found on a row. The same fault in many files is said once, with its files. */
export function faults(s, r) {
  const all = new Map();
  for (const f of s.findings) if (f.row === r.id && ['problem', 'missing', 'ask'].includes(f.level)) all.set(f.message, [...(all.get(f.message) ?? []), ...(f.file ? [f.file] : [])]);
  return [...all].map(([message, files]) => ({ message, files: [...new Set(files)] }));
}
const large = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// Only what is put into a task is ever shortened, so what the agent may do always stands at its end.
const short = (t, most = 1600) => (t.length > most ? `${t.slice(0, most)} … (shortened)` : t);
const ended = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);

function row(s, r) {
  const found = faults(s, r).flatMap(({ message, files }) => [ended(message), ...(files.length ? [`在 ${files.join(', ')}`] : [])]);
  return { id: `row:${r.id}`, of: r, title: r.title, state: isOpen(r) ? 'bad' : 'good', parts: [
    ['现在', [isOpen(r) ? '这一条还不成立。' : '这一条成立。']],
    ...(WHY[r.id] || r.why ? [['为什么重要', [r.why ?? WHY[r.id]]]] : []),
    ...(found.length ? [['查到了什么', found]] : []),
    ...(!isOpen(r) && r.evidence?.length ? [['它在哪里成立', [...new Set(r.evidence.map((e) => e.file).filter(Boolean))].slice(0, 6)]] : []),
    ...(isOpen(r) ? [] : [['该做什么', ['什么都不用。每次界面读取你的项目时，它会再被检查一遍。']]]),
  ].filter(([, l]) => l.length),
  ...(isOpen(r) ? { verb: '修好它', task: `One point of this project's agent setup doesn't hold: "${short(r.title, 300)}". ${found.length ? `The check found: ${short(faults(s, r).slice(0, 8).map((f) => `${ended(f.message)}${f.files.length ? ` (${f.files.slice(0, 12).join(', ')})` : ''}`).join(' '), 2400)} ` : ''}Confirm it yourself, then fix the cause. Follow this project's own rules, change only what this point needs, and show me the change before you commit anything. To check it again: npx --yes github:AgentlyLabs/openfactory .` } : {}) };
}
const number = (n) => {
  const limit = `${n.max === undefined ? '至少' : '至多'} ${withUnit(n.max ?? n.min, n.unit)}`;
  const value = n.state === 'none' ? '没有测量' : withUnit(n.value, n.unit);
  return { id: `number:${n.id}`, of: n, title: n.title, state: n.state === 'ok' ? 'good' : n.state === 'over' ? 'bad' : 'warn', parts: [
    ['现在', [`${value}。上限是 ${limit}。`, `${PLAIN[n.state]}。`, ...(n.note ? [n.note] : [])]], ['为什么重要', [ended(large(n.why))]],
    ...(n.state === 'ok' ? [['该做什么', ['什么都不用。']]] : [])],
  ...(n.state === 'over' ? { verb: '查一查它', task: `One of our numbers is past its limit: "${short(n.title, 300)}" is ${value}, and the limit is ${limit}. It matters because ${ended(short(n.why))} Find out what drives it. Show me the causes with numbers, the largest first, and the smallest fix for each. Change nothing before I say yes.` } : {}) };
};
/** The name of a line that is no task. */
export const idOf = (kind, x) => `${kind}:${x.short ? `${x.short} ` : ''}${x.who}|${x.what}`;
const need = (x) => ({ id: idOf('need', x), of: x, title: x.what, state: 'warn', since: x.since, parts: [
  ...(x.who ? [['谁在问', [x.who]]] : []), ...(x.why ? [['背后的原因', [x.why]]] : []), ...(x.link ? [['去哪里回答', [x.link]]] : []), ...(x.short ? [['它的短 id', [x.short]]] : []), ...(x.repair ? [['要把它找回来，在终端里', [x.repair]]] : [])],
...(x.short ? { acts: [...(x.begins ? [{ key: 'g', say: '再试一次', run: ['task', '--first', x.short] }] : []), { key: 'o', say: '把它从列表上移走', run: ['task', '--back', x.short] }] } : {}),
...(x.closed ? {} : { verb: '把它聊清楚', task: `This waits for me: "${short(x.what)}".${x.who ? ` ${short(x.who, 100)} asks.` : ''}${x.why ? ` Behind it: ${ended(short(x.why))}` : ''} Find out what exactly I have to decide, or whether it still needs me at all. Then explain it in plain words, with the choices and your advice. Do nothing before I answer.` }) });
const work = (x) => ({ id: idOf('work', x), of: x, title: x.what, state: 'good', since: x.since, parts: [['谁在做它', [x.who || '一个 agent']], ['该做什么', ['什么都不用。要和它说话，去它运行在的那个窗口。']]] });
const goal = (g) => ({ id: `goal:${g.title}`, of: g, title: g.title, state: g.look.length || g.ask.length ? 'warn' : 'good', parts: [...(g.owner ? [['谁主导它', [g.owner]]] : []), ...(g.ask.length ? [['给你', g.ask]] : []), ...(g.look.length ? [['需要你看一眼', g.look]] : []), ...(g.alone.length ? [['会独自落地', g.alone]] : [])] });

const role = (s, r) => ({ id: `role:${r.id}`, of: r, title: r.name, live: true, acts: [{ key: 'g', say: s.ai?.[r.id] ? '为它换一个 AI' : '选择哪个 AI 为它工作', form: { kind: 'role', role: r.id, name: r.name } }], parts: [
  ['和谁配合', [s.ai?.[r.id] ?? '你派活时点名的那个，否则是这里找到的第一个。']],
  ['那意味着什么', ['派活时它会被推荐，"openfactory run" 也会用它。你在那里点名的那个仍然优先。已经开工的任务，跟着正在做它的那个人。', '这是你自己的选择，保存在你的主文件夹里。项目不保存它。']]] });

/** The tasks nobody is at and nobody is asked about, the newest first. */
export const through = (s) => (s.tasks ?? []).filter((t) => ['end', 'done', 'over', 'paused', 'new'].includes(t.state)).slice(-6).reverse();
/** The way into a factory: the building blocks first, then the person's agent, which fits them to the project. */
export function begin(s) {
  if (s.built) return [{ id: 'setup', of: 'setup', title: '积木已经就位', state: 'good', built: s.built, parts: [['下一步', ['你的 agent 会把它们适配到这个项目：填好还空着的地方，试一遍检查，然后告诉你它做了什么。']]], verb: '把它们适配到这个项目', task: `${s.built.ask} When the check holds, commit these files, so that the first task can begin.` }];
  if (!s.setup || s.setup.home || !s.rows.length) return [];
  return [{ id: 'setup', of: 'setup', title: '在这里设置一个工厂', state: 'warn', acts: [{ key: 'g', say: '把积木放到位', setup: true }], parts: [
    ['你会得到', ['一个有 lead、builder 和 reviewer 的团队。为功能、缺陷、审阅等准备的工作流。一个放你的检查、你的上限和你的数字的地方。', '这个项目如果有自己的说明或自己的团队，那些会保留，只添加与它们相配的东西。']],
    ['它会做什么', ['它添加缺失的文件。它不改动你已有的任何一个，不提交任何东西，也不发送任何东西。']]] }];
}

/** What a reason on the Overview is about: the page to go to, and the line there. */
function leads(s, why) {
  const over = s.numbers.find((n) => why === `${n.title} 超出了它的上限`);
  if (over) return { tab: 'Numbers', id: `number:${over.id}` };
  if (/^\d+ 件事在等你$/.test(why)) return { tab: 'Work', id: s.needs[0].task ? `task:${s.needs[0].task}` : need(s.needs[0]).id };
  if (/^设置有 \d+ 处毛病$/.test(why)) return { tab: 'Setup', id: `row:${s.rows.find(isOpen)?.id}` };
  if (/^(它交付得更少了|一次改动落地比前一周更久)/.test(why)) return { tab: 'Performance' };
  const big = (s.goals ?? []).find((g) => !g.done && why.startsWith(`${g.title}: `));
  return big ? { tab: 'Work', id: goal(big).id } : null;
}

// The same words can go to a chat on the screen, with any account of the person.
const here = (x) => { const task = seen(x.task); return { task, acts: [...(x.acts ?? []), { key: 'c', say: `${x.verb}，就在这里开个对话`, form: { kind: 'chat', words: task, ours: task.includes('npx --yes github:AgentlyLabs/openfactory') } }] }; };
/** Every line of a page that opens, in the order it stands there. Two that say the same get a number, so each has a name of its own. */
export function linesOf(...of) {
  const count = new Map();
  return list(...of).map((x) => { const n = (count.get(x.id) ?? 0) + 1; count.set(x.id, n); return { ...x, id: n > 1 ? `${x.id}#${n}` : x.id, ...(x.task ? here(x) : {}) }; });
}
function list(s, tab, { why = [], numbers = [] } = {}) {
  const task = (x) => { const t = x.task && s.tasks?.find((y) => y.id === x.task); return t ? taskLine(t, x) : null; };
  const needs = s.needs.map((x) => task(x) ?? need(x));
  const working = s.working.map((x) => task(x) ?? work(x));
  switch (tab) {
    case 'Overview': return [...why.slice(0, 6).map((w) => ({ id: `why:${w.replace(/\d+/g, '')}`, of: w, title: w, state: 'warn', parts: [['What happened', [w]]], to: leads(s, w) })), ...needs.slice(0, 5), ...working.slice(0, 5)];
    case 'Work': return [...(s.goals ?? []).filter((g) => !g.done).map(goal), ...needs, ...working, ...through(s).map((t) => taskLine(t))];
    case 'Numbers': return numbers.map(number);
    case 'Setup': return [...begin(s), ...(s.setup?.team?.roles ?? []).filter((r) => r.edits || r.reviews).map((r) => role(s, r)), ...[...s.rows.filter(isOpen), ...[...new Set(s.rows.map((r) => r.station))].flatMap((p) => s.rows.filter((r) => r.station === p && !isOpen(r)))].map((r) => row(s, r))];
    default: return [];
  }
}
