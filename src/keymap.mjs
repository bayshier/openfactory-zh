// Every key of the screen, once. What a key does, what the line at the bottom calls it and what the help says all come from here, so they
// cannot disagree. A place is where the person is: on a page, in the menu, in a chat, in the box of the first page.
const k = (keys, show, foot, help) => ({ keys, show, foot, help });
const TEXT = { word: k(['meta-left', 'meta-right', 'ctrl-left', 'ctrl-right', 'meta-b', 'meta-f'], 'alt ←→', '按词', '按一个词移动'), ends: k(['ctrl-a', 'ctrl-e', 'home', 'end'], 'ctrl a e', '开头、结尾', '到开头，或到结尾'), wipe: k(['ctrl-u', 'ctrl-w'], 'ctrl u w', '删除', '删除整行，或一个词') };
export const KEYS = {
  page: {
    up: k(['up', 'k'], '↑↓', '选择', '选择一行'), down: k(['down', 'j'], '↓', '选择'), open: k(['return'], 'enter', '打开', '打开选中的那一行'),
    back: k(['escape', 'backspace'], 'esc', '返回', '返回上一步'), left: k(['left', 'h'], '←', '菜单', '到菜单，或返回'), right: k(['right', 'l'], '→', '翻页', '进入其中，或翻到下一页'), turn: k(['tab'], 'tab', '下一页', '某个工厂的下一页'),
    more: k(['space', 'pagedown'], 'space', '接着读', '接着往下读'), before: k(['pageup', 'b'], 'b', '上一页', '往上翻一页'),
    chat: k(['t'], 't', '新对话', '新建一个对话'), chats: k(['c'], 'c', '对话', '所有对话'), accounts: k(['a'], 'a', '账号', '账号，连接一个 AI'), factories: k(['f'], 'f', '工厂', '所有工厂'), settings: k([','], ',', '设置', '设置与预设'),
    new: k(['n'], 'n', '新建', '就当前这里新建一个'), add: k(['p'], 'p', '添加这个项目', '把当前这个项目加进来'), remove: k(['x'], 'x', '移除', '按两次：移除这一行'),
    usage: k(['s'], 's', '用量', '用量：额度与 token'), period: k(['d'], 'd', '30 天', '在用量页上：7 天或 30 天'), again: k(['r'], 'r', '刷新', '把所有内容重新读一遍'), doing: k(['w', 'ctrl-t'], 'w', '谁在做什么', '谁在做什么'), hand: k(['g'], 'g', '接手', '在那个列表里：接手'), update: k(['u'], 'u', '更新', '安装新版本'), find: k(['ctrl-k'], 'ctrl k', '查找', '查找或做任何事'), allow: k(['y'], 'y', '代为顶上', '在账号页上：可以代为顶上'), help: k(['?'], '?', '按键', '这份帮助'), quit: k(['q', 'ctrl-c'], 'q', '退出', '离开。正在运行的会继续运行'),
  },
  side: { up: k(['up', 'k'], '↑↓', '选择', '选择'), down: k(['down', 'j'], '↓', '选择'), in: k(['right', 'l', 'return', 'tab', 'escape'], '→', '进去', '进入其中'), stay: k(['left', 'h', 'backspace'], '←', '菜单') },
  box: {
    send: k(['return'], 'enter', '开始', '开始这个对话'), line: k(['enter', 'meta-return'], 'alt enter', '新行', '换一行'), account: k(['ctrl-s'], 'ctrl s', '账号', '换下一个账号'), model: k(['ctrl-o'], 'ctrl o', '模型', '选择模型'), preset: k(['tab', 'ctrl-p'], 'tab', '预设', '下一个预设，或账号'),
    leave: k(['escape'], 'esc', '到列表', '离开输入框。写下的字会留着'), up: k(['up'], '↑↓', '按行', '按一行移动'), down: k(['down'], '↓', '到列表'), menu: k(['left'], '←', '菜单', '菜单，仅在输入框为空时'), find: k(['ctrl-k'], 'ctrl k', '查找', '查找任何东西'), doing: k(['ctrl-t'], 'ctrl t', '谁在做什么', '谁在做什么'), ...TEXT, quit: k(['ctrl-c'], 'ctrl c', '退出', '离开'),
  },
  chat: {
    send: k(['return'], 'enter', '发送', '发送，或让它先等着'), line: k(['enter', 'meta-return'], 'alt enter', '新行', '换一行'), account: k(['ctrl-s'], 'ctrl s', '账号', '换下一个账号'), model: k(['ctrl-o'], 'ctrl o', '模型', '选择模型'), preset: k(['ctrl-p'], 'ctrl p', '预设', '下一个预设'),
    stop: k(['ctrl-x'], 'ctrl x', '让它停下', '停止这个回答'), hand: k(['ctrl-g'], 'ctrl g', '接手', '换一个账号接着做'), doing: k(['ctrl-t'], 'ctrl t', '谁在做什么', '谁在做什么'), fold: k(['ctrl-b'], 'ctrl b', '菜单', '展开或收起菜单'), alone: k(['shift-tab'], 'shift tab', '自行工作', '让它自行工作，或者不'), yes: k(['y'], 'y', '允许', '允许它请求的那件事'), delete: k(['ctrl-d'], 'ctrl d', '删除', '按两次：删除这个对话'),
    earlier: k(['up'], '↑', '更早', '你之前发过的消息'), later: k(['down'], '↓', '更晚'), up: k(['pageup', 'shift-up', 'ctrl-r'], 'ctrl r f', '滚动', '滚动，和翻页键一样'), down: k(['pagedown', 'shift-down', 'ctrl-f'], 'ctrl f', '滚动'),
    leave: k(['escape'], 'esc', '返回', '回到所有对话'), menu: k(['left'], '←', '菜单', '菜单，仅在输入框为空时'), find: k(['ctrl-k'], 'ctrl k', '查找', '查找任何东西'), ...TEXT, quit: k(['ctrl-c'], 'ctrl c', '退出', '离开'),
  },
  connect: { open: k(['return'], 'enter', '打开', '登录，或获取它的方法'), up: k(['up', 'k'], '↑↓', '选择', '选择'), down: k(['down', 'j'], '↓', '选择'), another: k(['a'], 'a', '再加一个', '同一个 AI 的另一个账号'), on: k(['c', 'escape'], 'c', '继续', '继续到第一页'), again: k(['r'], 'r', '再看一遍', '再看一遍谁已经登录'), find: k(['ctrl-k'], 'ctrl k', '查找', '查找或做任何事'), help: k(['?'], '?', '按键', '这份帮助'), quit: k(['q', 'ctrl-c'], 'q', '退出', '离开') },
  list: { up: k(['up'], '↑↓', '选择', '选择'), down: k(['down'], '↓', '选择'), take: k(['return', 'enter'], 'enter', '用它', '取用选中的那一个'), leave: k(['escape'], 'esc', '返回', '返回') },
  form: { field: k(['up', 'down', 'tab'], '↑↓', '下一个字段', '下一个字段'), turn: k(['left', 'right'], '←→', '选择', '换一个选择'), send: k(['return', 'enter'], 'enter', '下一步', '继续'), leave: k(['escape'], 'esc', '放弃它', '放弃它') },
};
const byKey = Object.fromEntries(Object.entries(KEYS).map(([place, acts]) => [place, new Map(Object.entries(acts).flatMap(([act, a]) => a.keys.map((x) => [x, act])))]));
/** What a key does in a place. */
export const actOf = (place, key) => byKey[place].get(key);
/** A key for the line at the bottom, with other words for it where the page has better ones. */
export const foot = (place, act, words) => { const a = KEYS[place][act]; return [a.show, words ?? a.foot]; };
/** All keys of a place that the help lists. */
export const helpOf = (place, skip = []) => Object.entries(KEYS[place]).filter(([act, a]) => a.help && !skip.includes(act)).map(([, a]) => [a.show, a.help]);
