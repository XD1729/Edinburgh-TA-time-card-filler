const I18N = {
  en: {
    title: 'TA Time Card Filler',
    intro: 'Open the blank time card page, then click “Fill current page”.',
    assignment: 'Assignment (start of the number)',
    timeType: 'Time Type',
    lines: 'Weekly schedule (one line = one row on the card)',
    addLine: '+ Add line',
    run: 'Fill current page',
    stop: 'Stop',
    backup: 'Share / back up settings',
    author: 'Author: Doooong',
    coffee: '☕ Buy me a coffee',
    export: 'Show settings',
    import: 'Load from box',
    course: 'Course name (as in the dropdown)',
    category: 'Work category (start of the name)',
    hoursPerDay: 'Hours per day',
    dup: 'Copy',
    del: 'Delete',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    needAssign: 'Please enter the assignment number.',
    needTimeType: 'Please enter the time type.',
    needLine: 'Line {n}: ',
    needCourse: 'course name is empty.',
    needCat: 'work category is empty.',
    needDays: 'tick at least one weekday.',
    needHours: 'hours must be greater than 0.',
    started: 'Started. Watch the blue bar at the top of the page – do not click in the page until it turns green.',
    nogrid: 'Time card table not found in this tab. Open the time card page and try again.',
    busy: 'A fill is already running in this tab.',
    stopped: 'Stop requested.',
    imported: 'Settings loaded.',
    badjson: 'That is not valid settings text.',
  },
  zh: {
    title: 'TA 时间卡填写助手',
    intro: '先打开空白的时间卡页面，再点“填写当前页面”。',
    assignment: 'Assignment（编号开头即可）',
    timeType: 'Time Type',
    lines: '每周安排（一行 = 时间卡上的一行）',
    addLine: '+ 添加一行',
    run: '填写当前页面',
    stop: '停止',
    backup: '分享 / 备份设置',
    author: '作者：Doooong',
    coffee: '☕ 请作者喝咖啡',
    export: '显示设置',
    import: '从文本框导入',
    course: '课程名（与下拉菜单一致）',
    category: '类别 Work Category（名称开头即可）',
    hoursPerDay: '每天小时数',
    dup: '复制',
    del: '删除',
    days: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    needAssign: '请填写 Assignment 编号。',
    needTimeType: '请填写 Time Type。',
    needLine: '第 {n} 行：',
    needCourse: '课程名为空。',
    needCat: '类别为空。',
    needDays: '至少勾选一个星期几。',
    needHours: '小时数必须大于 0。',
    started: '已开始。留意页面顶部的蓝色提示条，变绿之前不要在页面里点击。',
    nogrid: '当前标签页里没有找到时间卡表格，请先打开时间卡页面再试。',
    busy: '这个页面上已经有一次填写正在运行。',
    stopped: '已请求停止。',
    imported: '设置已导入。',
    badjson: '这不是有效的设置文本。',
  },
};
const $ = id => document.getElementById(id);
let lang = 'en';          // default language; the EN / 中文 button in the popup switches it and is remembered
let T = I18N.en;
// weekdays shown Mon..Sun; values are JavaScript getDay() numbers
const DAY_VALUES = [1, 2, 3, 4, 5, 6, 0];

function applyLang() {
  T = I18N[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = T[e.dataset.i18n]; });
  $('lang').textContent = lang === 'en' ? '中文' : 'English';
}

const blankLine = () => ({ course: '', category: 'Demonstrating', days: [], hours: '' });
let cfg = { assignment: '', timeType: 'Guaranteed Hours', lines: [blankLine()] };

function normalise(c) {
  const out = {
    assignment: String((c && c.assignment) || '').trim(),
    timeType: String((c && c.timeType) || 'Guaranteed Hours').trim(),
    lines: [],
  };
  for (const l of (c && c.lines) || []) {
    out.lines.push({
      course: String(l.course || '').trim(),
      category: String(l.category || '').trim(),
      days: [...new Set((l.days || []).map(Number).filter(d => d >= 0 && d <= 6))],
      hours: l.hours === '' || l.hours == null ? '' : Number(l.hours),
    });
  }
  if (!out.lines.length) out.lines.push(blankLine());
  return out;
}

let saveTimer;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => chrome.storage.local.set({ cfg }), 150); }
function status(msg, kind) { const s = $('status'); s.textContent = msg || ''; s.className = 'status ' + (kind || ''); }

function render() {
  const box = $('lines'); box.innerHTML = '';
  cfg.lines.forEach((ln, i) => {
    const div = document.createElement('div'); div.className = 'line';

    const top = document.createElement('div'); top.className = 'top';
    const course = document.createElement('input'); course.placeholder = T.course; course.value = ln.course; course.spellcheck = false;
    course.oninput = () => { ln.course = course.value; save(); };
    const cat = document.createElement('input'); cat.placeholder = T.category; cat.value = ln.category; cat.setAttribute('list', 'cats'); cat.spellcheck = false;
    cat.oninput = () => { ln.category = cat.value; save(); };
    top.append(course, cat);

    const bottom = document.createElement('div'); bottom.className = 'bottom';
    const days = document.createElement('div'); days.className = 'days';
    DAY_VALUES.forEach((v, k) => {
      const lab = document.createElement('label');
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = ln.days.includes(v);
      lab.classList.toggle('on', cb.checked);
      cb.onchange = () => {
        ln.days = cb.checked ? [...new Set([...ln.days, v])] : ln.days.filter(d => d !== v);
        lab.classList.toggle('on', cb.checked); save();
      };
      lab.append(cb, document.createTextNode(T.days[k]));
      days.append(lab);
    });
    const hrs = document.createElement('span'); hrs.className = 'hours';
    const hin = document.createElement('input'); hin.type = 'number'; hin.min = '0'; hin.step = '0.25'; hin.value = ln.hours; hin.title = T.hoursPerDay;
    hin.oninput = () => { ln.hours = hin.value === '' ? '' : Number(hin.value); save(); };
    hrs.append(hin, document.createTextNode(lang === 'zh' ? '小时/天' : 'h / day'));

    const sp = document.createElement('span'); sp.className = 'spacer';
    const dup = document.createElement('button'); dup.className = 'small'; dup.textContent = T.dup;
    dup.onclick = () => { cfg.lines.splice(i + 1, 0, JSON.parse(JSON.stringify(ln))); save(); render(); };
    const del = document.createElement('button'); del.className = 'small'; del.textContent = T.del;
    del.onclick = () => { cfg.lines.splice(i, 1); if (!cfg.lines.length) cfg.lines.push(blankLine()); save(); render(); };

    bottom.append(days, hrs, sp, dup, del);
    div.append(top, bottom);
    box.append(div);
  });
}

function validate() {
  const c = normalise(cfg);
  if (!c.assignment) return T.needAssign;
  if (!c.timeType) return T.needTimeType;
  for (let i = 0; i < c.lines.length; i++) {
    const l = c.lines[i], p = T.needLine.replace('{n}', i + 1);
    if (!l.course) return p + T.needCourse;
    if (!l.category) return p + T.needCat;
    if (!l.days.length) return p + T.needDays;
    if (!(l.hours > 0)) return p + T.needHours;
  }
  return null;
}

async function activeTab() { const [tab] = await chrome.tabs.query({ active: true, currentWindow: true }); return tab; }

$('assignment').oninput = e => { cfg.assignment = e.target.value; save(); };
$('timeType').oninput = e => { cfg.timeType = e.target.value; save(); };
$('add').onclick = () => { cfg.lines.push(blankLine()); save(); render(); };

$('run').onclick = async () => {
  const err = validate(); if (err) return status(err, 'err');
  try {
    const tab = await activeTab();
    const payload = Object.assign(normalise(cfg), { lang });
    await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, world: 'MAIN', func: c => { window.__TC_CONFIG = c; }, args: [payload] });
    const res = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, world: 'MAIN', files: ['filler.js'] });
    const r = res.map(x => x.result);
    if (r.includes('started')) status(T.started, 'ok');
    else if (r.includes('busy')) status(T.busy, 'err');
    else status(T.nogrid, 'err');
  } catch (e) { status(String(e.message || e), 'err'); }
};

$('stop').onclick = async () => {
  try {
    const tab = await activeTab();
    await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, world: 'MAIN', func: () => { window.__TC_ABORT = true; } });
    status(T.stopped);
  } catch (e) { status(String(e.message || e), 'err'); }
};

$('export').onclick = () => { $('json').value = JSON.stringify(normalise(cfg), null, 1); };
$('import').onclick = () => {
  try { cfg = normalise(JSON.parse($('json').value)); } catch (e) { return status(T.badjson, 'err'); }
  $('assignment').value = cfg.assignment; $('timeType').value = cfg.timeType; save(); render(); status(T.imported, 'ok');
};

$('lang').onclick = () => {
  lang = lang === 'en' ? 'zh' : 'en';
  chrome.storage.local.set({ lang });
  applyLang(); render(); status('');
};

chrome.storage.local.get(['cfg', 'lang'], d => {
  if (d && d.lang === 'zh') lang = 'zh';
  applyLang();
  if (d && d.cfg) cfg = normalise(d.cfg);
  $('assignment').value = cfg.assignment; $('timeType').value = cfg.timeType;
  render();
});
