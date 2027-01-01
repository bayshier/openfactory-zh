// What a person fills in on the screen: a new task, an answer, where work goes next. A form is plain data, and ends as a command of ours.
import { edit, put } from './edit.mjs';
import { assign } from './roles.mjs';

// The command line would take words that begin with a dash for an option.
const words = (t) => t.trim().replace(/^(?:-+\s*)+/, '');
const text = (id, label, hint = '') => ({ id, label, hint, type: 'text', value: '' });
const choice = (id, label, options, at = 0) => ({ id, label, type: 'pick', options, at: Math.max(0, at) });
export const valueOf = (form, id) => { const f = form.fields.find((x) => x.id === id); return !f ? undefined : f.type === 'text' ? (['answer', 'say'].includes(id) ? f.value.trim() : words(f.value)) : f.options[f.at]?.value; };

const free = (r) => !r || r.free;
// What is suggested by itself is an account, never a preset: those a person chooses.
const fits = (r) => free(r) && !r?.preset;
const pickOf = (names, room) => names.map((n) => ({ value: n, label: room[n]?.label ?? n, does: room[n]?.says ?? '' }));
/** One more account: which agent, and what the person calls it. */
export const newAccountForm = (kinds, ready = {}) => ({ kind: 'account', title: '再加一个账号', send: '登录', quick: true, on: 0, blocked: !kinds.length, ready, fields: [choice('agent', '哪个 AI', kinds), { ...text('name', '在这里叫什么名字', '比如 work，或 claude-2。'), value: ready[kinds[0]?.value] ?? '' }],
  says: kinds.length ? ['它自己的登录窗口会在这里打开。OpenFactory 从来看不到你的密码。', '先确认你的套餐允许好几个账号。'] : ['这里还没有能装下第二个账号的东西。按 esc，选一个要安装的 AI。'] });
/** Another name for an account that is here. */
export const labelForm = (a, says) => ({ kind: 'label', of: a.name, title: `你叫 ${says} 什么？`, send: '保留它', quick: true, on: 0, fields: [{ ...text('label', '在这里叫什么名字', '比如 work 或 private。留空表示：用它原来的名字。'), value: a.label ?? '' }], says: ['只有你看到的名字会变。它的登录、它的对话和它用过的都跟着它。'] });
/** One of the settings that is typed or chosen. */
export const setForm = (key, { accounts, now, models = [], of }) => ({ kind: 'set', key, of, quick: true, on: 0, send: '保留它', ...{
  account: { title: '新对话默认用哪个账号开始？', fields: [choice('value', '账号', [{ value: null, label: '第一个有余量的' }, ...accounts], accounts.findIndex((a) => a.value === now) + 1)], says: [] },
  model: { title: '用哪个模型？', fields: [{ ...text('value', '它的准确名字', '留空表示：按那个账号的设置。'), value: now ?? '' }], says: models.length ? [`它知道的有几个：${models.slice(0, 6).join(', ')}`] : [] },
  folder: { title: '在项目之外时，对话在哪里工作？', fields: [{ ...text('value', '文件夹', '留空表示：你所在的这里，再按一次 Enter。'), value: now ?? '' }], says: [] },
}[key] });
/** A preset: an account and a model by one name. */
export const presetForm = ({ accounts, preset, models = {} }) => ({ kind: 'preset', was: preset?.name, quick: true, title: preset ? `预设 ${preset.name}` : '新建一个预设', send: '保留它', on: 0, models, blocked: !accounts.length,
  fields: [{ ...text('name', '名字', '比如 plan、build 或 quick。'), value: preset?.name ?? '' }, choice('account', '账号', accounts, accounts.findIndex((a) => a.value === preset?.account)), { ...text('model', '模型，用它的准确名字', '留空表示：按那个账号的设置。'), value: preset?.model ?? '' }], says: accounts.length ? [] : ['先连接一个账号。按 a 到账号页。'] });

// Only what that agent can be told as it opens.
const chatFields = (chats, who, folder) => { const c = chats[valueOf({ fields: [who] }, 'account')] ?? {}; return [...(c.words || c.ask ? [text('words', '你想做什么？', 'Enter 就开始。留空则打开那个 agent 自己的应用。')] : []), who, ...(c.model ? [...(c.models?.length ? [choice('model', '哪个模型', [{ value: null, label: '按那个账号的设置' }, ...c.models.map((m) => ({ value: m, label: m }))])] : []),
  text('named', c.models?.length ? '或者换一个模型，用它的准确名字' : '哪个模型，用它的准确名字', '这里可以留空。')] : []), ...(folder === undefined ? [] : [{ ...text('folder', '在哪个文件夹', '一个项目的文件夹。'), value: folder }])]; };
const some = (all) => (all?.length ? [`它知道的有几个：${all.slice(0, 6).join(', ')}`] : []);
/** The form with the models the accounts listed by now. What was typed and chosen stays. */
export function withModels(form, lists) {
  if (form.kind === 'set') return form.key === 'model' && lists[form.of] ? { ...form, says: some(lists[form.of]) } : form;
  if (form.kind === 'preset') { const next = { ...form, models: { ...form.models, ...lists } }; return form.blocked ? next : { ...next, says: some(next.models[valueOf(form, 'account')]) }; }
  if (form.kind !== 'chat') return form;
  const chats = Object.fromEntries(Object.entries(form.chats).map(([n, c]) => [n, lists[n] ? { ...c, models: lists[n] } : c]));
  const was = Object.fromEntries(form.fields.map((f) => [f.id, f])); const on = form.fields[form.on]?.id;
  const fields = chatFields(chats, was.account, form.folder).map((f) => { const old = was[f.id]; return !old ? f : f.options ? { ...f, at: Math.max(0, f.options.findIndex((o) => o.value === old.options[old.at]?.value)) } : { ...f, value: old.value, ...(old.caret === undefined ? {} : { caret: old.caret }) }; });
  return { ...form, chats, fields, on: on === undefined ? fields.length : Math.max(0, fields.findIndex((f) => f.id === on)) };
}
/** A chat with one agent: the account, the model and the first words. */
export function newChat({ names, room = {}, chats, account, folder, words: begun, ours }) {
  const first = Math.max(0, account ? names.indexOf(account) : names.findIndex((n) => fits(room[n])));
  return { kind: 'chat', title: '新对话', send: '开始它', on: 0, blocked: !names.length, chats, folder, ours, typed: begun ? { words: begun } : {}, fields: chatFields(chats, choice('account', '和哪个账号', pickOf(names, room), first), folder).map((f) => (f.id === 'words' && begun ? { ...f, value: begun } : f)),
    says: names.length ? ['Claude Code 和 Codex 会直接在这里回答。它们能用那个 agent 的权限，在这个文件夹里读取、修改和运行东西。只在你信任的项目里。不写第一句话，或者换一个 agent，就会打开它自己的应用。'] : ['这里没有找到任何 agent。安装 Claude Code 或 Codex，或者按 a 添加一个账号。'] };
}

/** A factory in any folder. A folder that is not there yet becomes a new project. */
export const newFactory = (folder) => ({ kind: 'factory', title: '设置一个工厂', send: '先看一看', quick: true, on: 0, fields: [{ ...text('folder', '你的项目的文件夹', '还不存在的会被新建。'), value: folder, offered: folder }],
  says: ['工厂就是一个项目的 agent 团队：一个构建，另一个审阅。在写入任何东西之前，你会看到它加了什么。'] });

/** A new piece of work. `flows` are the workflows of the project, or `why` says why none can be followed. */
const TEAM = [{ id: 'builder' }, { id: 'reviewer', reads: true }];
// Who works when the roles decide, for one side of the team. It is said out loud, those nobody chose for too.
const byRole = (form, reads) => {
  const v = (id) => valueOf(form, id) ?? undefined;
  const all = assign(form.team, { names: form.able ?? form.names, who: v('builder'), reader: v('reader'), chosen: form.ai });
  const mine = form.team.filter((r) => !!r.reads === reads);
  const several = new Set(mine.map((r) => all[r.id])).size > 1;
  // Of several, one that nobody chose is settled only when the work starts, and no name goes along for it.
  const later = (r) => several && reads && !form.ai[r.id] && !v('builder') && !v('reader');
  return { all, several, does: mine.map((r) => `${r.id}: ${later(r) ? '开工时谁空闲就是谁' : `${all[r.id]}${form.names.includes(all[r.id]) ? '' : '（已经不在这里了）'}`}`).join(' · ') };
};
const saidAloud = (form) => ({ ...form, fields: form.fields.map((f) => (f.auto === undefined ? f : { ...f, options: f.options.map((o) => (o.value === null ? { ...o, does: byRole(form, f.auto).does } : o)) })) });
export function newTask({ flows, why, names, loose, room = {}, ai = {}, team = TEAM }) {
  const flow = [...flows.map((f) => ({ value: f.id, label: f.name, does: f.does })), { value: null, label: '一个 agent，不用工作流', does: '它自己构建，然后停下' }];
  // What was chosen for a role stands first, and then no name goes along.
  const set = (reads) => team.some((r) => !!r.reads === reads && names.includes(ai[r.id]));
  const taken = team.filter((r) => r.reads).map((r) => ai[r.id]);
  const best = names.findIndex((n) => fits(room[n]) && !(set(true) && taken.includes(n)));
  const first = best >= 0 ? best : Math.max(0, names.findIndex((n) => fits(room[n])));
  const builds = set(false) ? team.filter((r) => !r.reads).map((r) => ai[r.id]) : [names[first]];
  // Fresh eyes: another account or agent reads, where one has room.
  const second = names.findIndex((n) => !builds.includes(n) && fits(room[n]));
  const other = second < 0 ? first : second;
  const who = (id, label, reads, at) => ({ ...choice(id, label, [...(set(reads) ? [{ value: null, label: 'As you set it for each role', does: '' }] : []), ...pickOf(names, room)], set(reads) ? 0 : at), ...(set(reads) ? { auto: reads } : {}) });
  const fit = names.filter((n) => fits(room[n]));
  return saidAloud({ kind: 'new', names, able: fit.length ? fit : names.filter((n) => !room[n]?.preset), ai, team, title: '派一份活', send: '开始', on: 0, fields: [text('task', '要做什么？', '用你自己的话。agent 拿到的就是这句。'), choice('flow', '怎么做', flow, flow.findIndex((f) => f.value === 'feature')), who('builder', '谁来构建', false, first), who('reader', '谁来审阅', true, other)],
    says: [...(names.length ? [] : ['这里没有找到任何 agent。先安装 Claude Code 或 Codex，或者在 workers.json 里列出你自己的。']), ...(why ? [`现在还跟不了任何工作流：${why}。`] : []), ...(loose ? ['你还没有提交的改动不属于它。'] : []),
      '它会在自己的一份副本里自行工作，用那个 agent 的权限。只用于你信任的项目。不经你同意，什么都不合并。'], blocked: !names.length });
}
/** Which AI works for a role from now on. */
export const newRole = ({ role, name, names, now, room = {} }) => ({ kind: 'role', role, title: `以后谁来做 ${name}？`, send: '保留它', on: 0, fields: [choice('who', name, [{ value: null, label: '不固定是谁', does: '派活的时候你来定' }, ...pickOf(names, room)], names.indexOf(now) + 1)], says: ['只对这个项目，只对你。已经开工的任务，跟着正在做它的那个人。'] });
/** The form behind a key on a task. */
export function formOf(of, t, names, room = {}) {
  const who = pickOf(names, room);
  // The same one goes on, unless it has nothing left.
  const same = names.indexOf(t.worker);
  // From building to reading, or back: who did that before, and for a first review somebody else than who built it.
  const turns = of.kind === 'again' && !!of.reads !== !!t.reads;
  const before = turns ? t.steps.findLast((s) => s.role !== 'person' && !!s.reads === !!of.reads)?.worker : undefined;
  const other = !turns ? -1 : names.includes(before) && free(room[before]) ? names.indexOf(before) : names.findIndex((n) => n !== t.worker && fits(room[n]));
  const next = other >= 0 ? other : same >= 0 && free(room[t.worker]) ? same : names.findIndex((n) => n !== t.worker && fits(room[n]));
  if (of.kind === 'answer') return { ...of, title: t.ask ?? '回答', send: '发送回答', on: 0, says: ['提问的那个会接着做，之后的每个人都能看到你的决定。'], fields: [text('answer', '你的回答')] };
  if (of.kind === 'again') return { ...of, title: '接着做', send: '接着做', on: 0, says: ['它拿到同一份副本，以及到目前为止交接过的一切。'], fields: [choice('who', '谁来接着做', who, next)], blocked: !names.length };
  if (of.kind === 'talk') { const all = t.talks.filter((s) => names.includes(s.worker)); return { ...of, title: '和这个任务里的 agent 聊聊', send: '发送', on: 0, blocked: !all.length, fields: [text('say', '你想说什么？', '一个问题，或者要它改点什么。'), choice('to', '对谁', all.map((s) => ({ value: String(s.n), label: `${s.title}：${s.worker}`, does: `它作为 ${s.role} 做了这一步，还记得它` })))],
    says: all.length ? ['它会在同一份副本里、它自己的会话里接着做。提问会得到回答，任务停在原处。改动会从它那一步继续，所以按你的工作流说的，它会再被审阅一遍。'] : ['做这一步的账号已经不在这里了，而只有它还有那个会话。'] }; }
  const ways = of.ways.map((id) => t.ways.find((w) => w.id === id)).filter(Boolean).map((w) => ({ value: w.id, label: w.title }));
  return { ...of, title: of.back ? '把它退回' : '现在它去哪里？', send: '把它送下去', on: 0, says: [], fields: [choice('next', '去哪里', ways, ways.findIndex((w) => w.value === of.first)), text('say', '下一个要知道什么', '这里可以留空。')] };
}

// Who works, as it stands on the form. The command gets the name, so it never works out another one.
const named = (form, id, reads) => {
  const said = valueOf(form, id);
  if (said) return said;
  // Each role has its own, and those were chosen for the project. A builder named along would review too, where nobody was chosen for that.
  if (byRole(form, reads).several || (!reads && byRole(form, true).several)) return undefined;
  return byRole(form, reads).all[form.team.find((r) => !!r.reads === reads)?.id];
};
/** The command a filled form stands for, or the field that is still missing. */
export function commandOf(form) {
  const v = (id) => valueOf(form, id);
  if (form.kind === 'new') return !v('task') ? { missing: 'task' } : { args: ['run', v('task'), ...(v('flow') ? ['--workflow', v('flow'), ...(named(form, 'reader', true) ? ['--review-with', named(form, 'reader', true)] : [])] : []), ...(named(form, 'builder', false) ? ['--with', named(form, 'builder', false)] : v('flow') ? [] : ['--with', byRole(form, false).all[form.team.find((r) => !r.reads)?.id] ?? form.names[0]])] };
  if (form.kind === 'role') return { args: [form.role, v('who')] };
  if (form.kind === 'talk') return !v('say') ? { missing: 'say' } : { args: ['run', '--on', form.task, '--say', v('say'), '--to', v('to')] };
  if (form.kind === 'chat') return { args: [v('account'), v('named') || v('model') || null, v('words') || '', ...(form.folder === undefined ? [] : [v('folder')])] };
  if (form.kind === 'factory') return !v('folder') ? { missing: 'folder' } : { args: [v('folder')] };
  if (form.kind === 'set') return { args: [form.key, v('value') || null] };
  if (form.kind === 'preset') return !v('name') ? { missing: 'name' } : { args: [{ name: v('name'), account: v('account'), model: v('model') ?? '' }, form.was] };
  if (form.kind === 'label') return { args: [form.of, v('label') ?? ''] };
  if (form.kind === 'account') return !v('name') ? { missing: 'name' } : { args: [v('agent'), v('name')] };
  // A task of the list is only answered, and a place goes on with it. Any other goes on right there.
  const answer = ['answer', form.task, ...(form.n === undefined ? [] : ['--at', String(form.n)])];
  if (form.kind === 'answer') return !v('answer') ? { missing: 'answer' } : form.listed ? { args: [...answer, '--', v('answer')] } : { args: ['run', '--on', form.task, '--answer', v('answer')] };
  if (form.kind === 'again') return { args: ['run', '--on', form.task, ...(form.flow ? [form.reads ? '--review-with' : '--with', v('who')] : ['--with', v('who'), '--as', form.reads ? 'reviewer' : 'builder'])] };
  if (form.listed) return { args: [...answer, '--next', v('next'), ...(v('say') ? ['--', v('say')] : [])] };
  return { args: ['run', '--on', form.task, '--next', v('next'), ...(v('say') ? ['--answer', v('say')] : [])] };
}

const typedIn = (form) => Object.fromEntries(form.fields.filter((f) => f.type === 'text').map((f) => [f.id, f.value]));
const at = (fields) => ({ fields, on: fields.findIndex((f) => f.id === 'account') });
// Another account has other models. What was typed stays, also past one that has no field for it.
const turned = (form) => (form.kind === 'chat' && form.fields[form.on].id === 'account' ? { ...form, typed: { ...form.typed, ...typedIn(form) }, ...at(chatFields(form.chats, form.fields[form.on], form.folder).map((f) => (f.options ? f : { ...f, value: typedIn(form)[f.id] ?? form.typed?.[f.id] ?? f.value }))) } : form.kind === 'preset' ? withModels(form, {}) : form.kind === 'new' ? saidAloud(form) : form.kind === 'account' && Object.values(form.ready).includes(form.fields[1].value) ? { ...form, fields: [form.fields[0], { ...form.fields[1], value: form.ready[valueOf(form, 'agent')] ?? '', caret: undefined }] } : form);

/** A form after a key. `quick` is a key that came too fast for a hand: pasted text, whose line breaks never send anything. Null closes the form. */
export function fill(form, char, key, { quick = false } = {}) {
  const last = form.fields.length; // the button stands after the fields
  const at = form.fields[form.on];
  const to = (n) => ({ ...form, missing: undefined, on: Math.max(0, Math.min(last, n)) });
  const set = (more) => ({ ...form, missing: undefined, fields: form.fields.map((f, i) => (i === form.on ? { ...f, ...more } : f)) });
  // Text is written where the cursor stands.
  const text = at?.type === 'text' ? { text: at.value, caret: at.caret ?? at.value.length } : null;
  // A whole path that is pasted takes the place of the folder that was suggested. What is typed goes on after it.
  if (text && at.offered && quick && char && text.text.startsWith(at.offered) && text.caret === text.text.length) { const own = text.text.slice(at.offered.length) + char; if (/^(?:[/~]|[a-z]:)/i.test(own)) return set({ value: own, caret: own.length, offered: undefined }); }
  const wrote = (t) => (t ? set({ value: t.text, caret: t.caret }) : form);
  const add = (t) => (text ? wrote(put(text, t)) : form);
  // A new chat: the words, and the account under them. Up and down choose the account while the words stay, tab goes to the model.
  if (form.kind === 'chat') {
    const who = form.fields.findIndex((f) => f.id === 'account');
    const stops = form.fields.map((_, i) => i).filter((i) => i !== who);
    const by = { up: -1, down: 1 }[key];
    if (by && !quick) { const f = form.fields[who]; if (!f.options.length) return form; const next = turned({ ...form, on: who, fields: form.fields.map((x, i) => (i === who ? { ...f, at: (f.at + by + f.options.length) % f.options.length } : x)) }); const back = next.fields.findIndex((x) => x.id === at?.id && x.id !== 'account'); return { ...next, on: back >= 0 ? back : next.fields.findIndex((x) => x.id !== 'account') < 0 ? next.on : next.fields.findIndex((x) => x.id !== 'account') }; }
    if (key === 'tab' && !quick) return stops.length ? to(stops[(stops.indexOf(form.on) + 1) % stops.length]) : form;
    if ((key === 'return' || key === 'enter') && !quick) return form.blocked ? form : { ...form, args: commandOf(form).args };
  }
  switch (key) {
    case 'escape': return null;
    case 'up': return to(form.on - 1);
    case 'tab': if (quick) return add(' '); // falls through
    case 'down': return to(form.on + 1);
    case 'return': case 'enter': {
      if (quick) return add(' ');
      if (form.on < last && !form.quick) return to(form.on + 1);
      if (form.blocked) return form;
      const { missing, args } = commandOf(form);
      return missing ? { ...form, missing, on: form.fields.findIndex((f) => f.id === missing) } : { ...form, args };
    }
    case 'left': case 'right': if (at?.type === 'pick') return at.options.length ? turned(set({ at: (at.at + (key === 'left' ? -1 : 1) + at.options.length) % at.options.length })) : form; // falls through
    default: return text ? wrote(edit(text, char, key)) : form;
  }
}
