// The AI a person has: every account, every agent we know that is not here yet, and one clear next step. On a first start this is the page
// "Connect your AI", and later the page Accounts. Both have these lines.
import { worst } from './accounts.mjs';
import { AGENTS } from './agents.mjs';

import { beside, bold, cut, dim, ends, ink, pad, pick, pill, rest, size, spinner, whole } from './draw.mjs';
import { called, mark, named } from './talk.mjs';

const ORDER = ['claude-code', 'codex', 'grok-build', 'antigravity', 'gemini-cli', 'opencode'];
export const rank = (agent) => { const i = ORDER.indexOf(agent); return i < 0 ? ORDER.length : i; };
export const brandName = (agent) => called({ agent, name: agent })[0];
const full = (a) => called(a).filter(Boolean).join(' ');
export const isReady = (a) => ['in', 'unknown'].includes(a.state);
const canBeMore = (agent) => !!AGENTS.find((a) => a.id === agent)?.account?.home;
export const WORDS = { asking: '正在查看…', in: '就绪', out: '已找到，未登录', gone: '已不再安装', unknown: '已找到。它没有说明是否已登录', late: '已找到。它没有及时应答' };

/** An agent that is not on this computer: how to get it, from its own docs. Nothing is installed before the person presses Enter on that very line. */
const canInstall = (m) => !!m.install && !m.lacks && !m.byHand;
export const missingLine = (m) => ({ id: `missing:${m.agent}`, of: m, title: `安装 ${brandName(m.agent)}`, missing: m, parts: [], acts: canInstall(m) ? [{ key: 'return', install: m }] : [] });
// All of it is shown, however narrow the window is: nobody says yes to a line that is cut off.
const line = (m, width) => whole(m.install, width - 3).map((l) => `   ${ink(l, 'pink')}`);
/** The page of one that is not installed. The command stands alone on its line, so it can be read, and copied. */
export const installPage = (m, width) => [bold(`安装 ${m.title}`), '', ...(canInstall(m)
  ? [...whole('这会在这里、在这个终端里运行。这一行来自它自己的文档：', width), '', ...line(m, width), '', `${pill('Enter', 'pink')} ${bold('安装它')}`, '', ...whole('然后你会回到这里，可以登录。或者在另一个窗口里自己运行这一行：这个页面会察觉。', width), '', dim(cut(`它的文档：${m.docs}`, width))]
  : m.lacks ? [...whole(`它的安装器需要 ${m.lacks}，它随 Node.js 一起来，但这台电脑上没有：`, width), '', `   ${ink('https://nodejs.org', 'pink')}`, '', ...whole('有了它，在一个新的终端窗口里运行这一行：', width), '', ...line(m, width), '', dim(cut(`它的文档：${m.docs}`, width))]
  : m.byHand ? [...whole('在另一个终端窗口里运行这一行。它来自它自己的文档：', width), '', ...line(m, width), '', dim(cut(`它的文档：${m.docs}`, width))]
  : [...whole('1. 它自己的页面说明如何在这台电脑上安装它：', width), '', `   ${ink(m.docs, 'pink')}`, '', ...whole('2. 回到这里。这个页面会自己再看一遍，然后你就能登录。', width)]), '', dim(cut('没有你的 Enter，OpenFactory 什么都不安装。', width))];

/** The lines of "Connect your AI": what is here, then what is not, and the last one goes on. */
export function connectLines(lines, missing = [], held = []) {
  const by = (a, b) => rank(a.of.agent) - rank(b.of.agent);
  return [...lines.map((l) => ({ ...l, ...(isReady(l.of) ? { use: l.of.name } : {}), ...(l.of.state === 'in' && canBeMore(l.of.agent) ? { another: l.of.agent } : {}) })).sort(by), ...held, ...missing.map(missingLine).sort(by), { id: 'continue', title: '继续', on: true, parts: [], acts: [] }];
}
/** Where a person starts on that page: at Continue once something is ready or still being asked, else at the first agent that is here, else at the first to install. */
export function nextStep(lines) {
  const at = (f) => lines.findIndex(f);
  const go = at((l) => l.on);
  if (lines.some((l) => l.of && !l.missing && (isReady(l.of) || l.of.state === 'asking'))) return go;
  const out = at((l) => !l.missing && ['out', 'late'].includes(l.of?.state));
  return out >= 0 ? out : at((l) => l.missing) >= 0 ? at((l) => l.missing) : go;
}
/** Sign-ins that are on this computer already. One key adds them, and nobody signs in again. None is shown until the usual
 *  account said who it is, since one of these could be the same. */
export const heldLines = (held = [], accounts = []) => { const all = held.filter((f) => !accounts.some((a) => a.agent === f.agent && (Object.values(a.env ?? {}).includes(f.home) || (f.same && a.same === f.same) || ((a.state === 'asking' || a.counting) && !a.added && !a.same)))); return [...(all.length > 1 ? [{ id: 'held:all', take: all, act: { take: all }, title: `全部添加（${all.length} 个）`, parts: [], acts: [] }] : []), ...all.map((f) => ({ id: `held:${f.home}`, take: [f], act: { take: [f] }, held: f, title: `添加 ${f.name}`, parts: [], acts: [] }))]; };
export const heldRows = (lines, here, width) => (lines.length ? beside(width, { title: '这台电脑上已登录', tone: lines.some(here) ? 'pink' : 'dim', lines: (w) => [...lines.map((l) => pick(here(l), ends(l.held ? `${pad(cut(`${mark(l.held.agent)} ${brandName(l.held.agent)} ${l.held.name}`, 22), 24)}${dim(cut([l.held.who, l.held.plan].filter(Boolean).join(' · '), Math.max(8, w - 40)))}` : `${ink('+', 'pink')} ${bold(l.title)}`, here(l) ? `${pill('Enter', 'pink')} ${bold('添加')}` : '', w))), dim(cut('你不必再登录一次。每一个都留在它原来的位置。', w))] }) : []);
const mind = '你用每家公司的应用登录。OpenFactory 从来看不到密码，也不发送任何东西。';
export const CONNECT_WIDTH = 92;
export function connectPage(lines, { line, tick, low }, width) {
  const here = (l) => lines[line] === l;
  const tell = (a) => (a.state === 'asking' ? `${spinner(tick)} ${dim(WORDS.asking)}` : a.state === 'in' ? `${worst(a) >= 100 ? ink('! 暂时用尽', 'warn') : ink('✓ 就绪', 'good')}${a.plan ? `   ${dim(`${a.plan} 套餐`)}` : ''}` : a.state === 'unknown' ? `${ink('✓ 已找到', 'good')}   ${dim('它没有说明是否已登录')}` : ink(`○ ${WORDS[a.state]}`, 'warn'));
  const does = (l) => (l.missing ? canInstall(l.missing) ? '安装它' : '如何获取' : isReady(l.of) ? '用它开始' : l.of.can && l.of.state !== 'asking' ? '登录' : '');
  const row = (l, w) => {
    const a = l.of;
    const name = l.missing ? dim(`${mark(l.missing.agent)} ${brandName(l.missing.agent)}`) : named(a, true);
    const more = l.another ? `${here(l) ? 'a' : dim('a')} ${dim('再加一个')}` : '';
    const key = [more, here(l) && does(l) ? `${pill('Enter', 'pink')} ${bold(does(l))}` : ''].filter(Boolean).join('   ');
    return pick(here(l), ends(`${pad(size(name) > 22 ? cut(full(a), 22) : name, 24)}${l.missing ? '' : tell(a)}`, key, w));
  };
  const mine = lines.filter((l) => l.of && !l.missing);
  const not = lines.filter((l) => l.missing);
  const go = lines.at(-1);
  const card = (title, list) => beside(width, { title, tone: list.some(here) ? 'pink' : 'dim', lines: (w) => list.map((l) => row(l, w)) });
  const ready = mine.filter((l) => isReady(l.of) && worst(l.of) < 100).map((l) => full(l.of));
  const names = ready.length > 3 ? `${ready.length} 个账号` : ready.join('、').replace(/、([^、]*)$/, ' 和 $1');
  return [...(low && mine.length > 2 ? card('', mine) : mine.flatMap((l) => card('', [l]))), ...heldRows(lines.filter((l) => l.take), here, width), ...(not.length ? card('尚未安装', not) : []), ...(low ? [] : ['']),
    pick(here(go), ` ${here(go) ? pill('▸ 继续', 'pink') : rest('继续')}  ${dim(ready.length ? `用 ${names}` : '你也可以稍后再连接一个')}`), ...(low ? [] : ['']), ...whole(mind, width - 2).map((l) => ` ${dim(l)}`)];
}
/** Under the cards of the accounts: the agents that are not here. */
export const missingRows = (missing, line, from, width) => (missing.length ? beside(width, { title: '不在这台电脑上', tone: line >= from && line < from + missing.length ? 'pink' : 'dim', lines: (w) => missing.map((m, i) => pick(line === from + i, ends(`${pad(dim(`${mark(m.agent)} ${brandName(m.agent)}`), 24)}${w < 60 ? '' : dim(cut(m.install ?? m.docs, w - 44))}`, dim(canInstall(m) ? '按 Enter 安装' : '按 Enter 查看方法'), w))) }) : []);
