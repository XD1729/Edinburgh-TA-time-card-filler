/*
 * filler.js – runs inside the time card page (MAIN world). Injected by the popup.
 * Reads window.__TC_CONFIG = { assignment, timeType, lines:[{course, category, days:[0-6], hours}], lang }
 */
(function () {
  const cfg = window.__TC_CONFIG;
  const g = document.querySelector('oj-data-grid#timecard-datagrid');
  if (!cfg || !g) return 'nogrid';
  if (window.__TC_RUNNING) return 'busy';
  window.__TC_RUNNING = true;
  window.__TC_ABORT = false;

  const zh = cfg.lang === 'zh';
  const S = zh ? {
    filling: m => `正在填写 ${m} …（请不要点击页面，可按右侧“停止”）`,
    row: (i, n, c, k) => `第 ${i}/${n} 行：${c} / ${k}`,
    day: (d, n) => `日期 ${d}/${n} …`,
    done: (tot, sum) => `完成。各行合计 ${tot} = ${sum} 小时。请检查后自己点 Save。`,
    stopped: '已停止（未保存任何内容）。',
    err: m => `出错停止：${m}（未保存任何内容，可手动修正或重新运行）`,
    stop: '停止',
  } : {
    filling: m => `Filling ${m} … (please do not click in the page; use Stop if needed)`,
    row: (i, n, c, k) => `Row ${i}/${n}: ${c} / ${k}`,
    day: (d, n) => `Day ${d}/${n} …`,
    done: (tot, sum) => `Done. Row totals ${tot} = ${sum} h. Check the card, then press Save yourself.`,
    stopped: 'Stopped (nothing was saved).',
    err: m => `STOPPED: ${m}  (nothing was saved; fix it by hand or run again)`,
    stop: 'Stop',
  };

  const COL = { course: 0, assignment: 1, category: 2, timeType: 5, firstDay: 12 };

  // ---------- banner ----------
  const old = document.getElementById('__tc_banner'); if (old) old.remove();
  const banner = document.createElement('div');
  banner.id = '__tc_banner';
  banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;padding:8px 14px;font:14px sans-serif;color:#fff;background:#0a58ca;display:flex;gap:12px;align-items:center';
  const msg = document.createElement('span'); msg.style.flex = '1';
  const stopBtn = document.createElement('button'); stopBtn.textContent = S.stop;
  stopBtn.style.cssText = 'padding:2px 10px;cursor:pointer';
  stopBtn.onclick = () => { window.__TC_ABORT = true; };
  banner.append(msg, stopBtn); document.body.appendChild(banner);
  const say = (m, color, finished) => { msg.textContent = m; if (color) banner.style.background = color; if (finished) stopBtn.remove(); console.log('[timecard]', m); };

  // ---------- helpers ----------
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const check = () => { if (window.__TC_ABORT) throw Object.assign(new Error('aborted'), { aborted: true }); };
  const waitFor = async (fn, timeout = 10000, step = 100) => { const t0 = Date.now(); while (Date.now() - t0 < timeout) { check(); const v = fn(); if (v) return v; await sleep(step); } return null; };
  const ctx = c => { try { return g.getContextByNode(c); } catch (e) { return null; } };
  const cellNode = (row, col) => [...g.querySelectorAll('.oj-datagrid-cell')].find(c => { const x = ctx(c); return x && x.indexes && x.indexes.row === row && x.indexes.column === col; });
  const bringIntoView = async (row, col) => { let n = cellNode(row, col); if (n) return n; g.scrollPosition = { columnIndex: col, rowIndex: row }; await sleep(400); return await waitFor(() => cellNode(row, col), 5000); };
  const mouse = (n, types, detail) => { const r = n.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, view: window, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, detail }; types.forEach(t => n.dispatchEvent(new MouseEvent(t, o))); };
  const key = (el, k, code) => ['keydown', 'keyup'].forEach(t => el.dispatchEvent(new KeyboardEvent(t, { key: k, code: k, keyCode: code, which: code, bubbles: true, cancelable: true })));
  const inputFor = (n, row, col) => (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement) || n.querySelector('input') || document.getElementById(`it_row_${row}_col_${col}|input`);
  const closeEditor = async () => { if (g.editCell) { key(document.activeElement || document.body, 'Escape', 27); await waitFor(() => !g.editCell, 2000); } };
  const text = (row, col) => { const n = cellNode(row, col); return n ? n.innerText.trim() : null; };
  const first = s => String(s || '').trim().split('\n')[0].trim();
  const rowCount = () => [...g.querySelectorAll('.oj-datagrid-row-header-cell')].filter(h => /^\d+$/.test(h.innerText.trim())).length;

  const openEditor = async (row, col) => {
    await closeEditor();
    const n = await bringIntoView(row, col); if (!n) throw new Error(`cell ${row + 1},${col} not found`);
    mouse(n, ['mousedown', 'mouseup', 'click', 'mousedown', 'mouseup', 'click', 'dblclick'], 2);   // double-click = edit mode
    const inp = await waitFor(() => g.editCell && g.editCell.indexes && g.editCell.indexes.row === row && g.editCell.indexes.column === col && inputFor(cellNode(row, col) || n, row, col), 6000);
    if (!inp) throw new Error(`editor did not open at row ${row + 1}, col ${col}`);
    inp.focus(); return inp;
  };

  // Dropdown cell: type a filter, wait for the list, pick the exact match if there is one,
  // otherwise the single option that starts with the filter. Ambiguous -> stop with a clear message.
  const pickLov = async (row, col, filter, looseSkip) => {
    const f = filter.toLowerCase();
    const cur = () => first(text(row, col)).toLowerCase();
    if (looseSkip ? cur().startsWith(f) : cur() === f) return;      // already correct (re-run)
    const matchesNow = () => [...document.querySelectorAll('li')].filter(l => l.offsetWidth && first(l.innerText).toLowerCase().startsWith(f));
    for (let attempt = 1; attempt <= 3; attempt++) {
      const inp = await openEditor(row, col); inp.select();
      document.execCommand('insertText', false, filter);
      if (await waitFor(() => matchesNow().length, 20000)) {
        await sleep(700);                                            // let the list finish filtering
        const ms = matchesNow();
        const exact = ms.findIndex(l => first(l.innerText).toLowerCase() === f);
        if (exact < 0 && ms.length > 1) {
          await closeEditor();
          throw new Error(`"${filter}": several options match (${ms.slice(0, 5).map(l => first(l.innerText)).join(' | ')}). Type more of the name. / 有多个候选，请把名称写得更完整。`);
        }
        const idx = exact < 0 ? 0 : exact;
        for (let k = 0; k <= idx; k++) { key(inp, 'ArrowDown', 40); await sleep(150); }
        await sleep(200); key(inp, 'Enter', 13);
        await waitFor(() => !g.editCell, 5000); await sleep(400);
        const c = cur();
        if (exact >= 0 ? c === f : c.startsWith(f)) return;
      }
      await closeEditor(); await sleep(500);                         // retry
    }
    throw new Error(`could not choose "${filter}" in row ${row + 1} (cell shows "${text(row, col)}"). Check the spelling against the dropdown. / 无法选中“${filter}”，请对照页面下拉菜单检查拼写。`);
  };

  // number cell: h = number to set, or null to clear
  const setHours = async (row, col, h) => {
    const inp = await openEditor(row, col);
    const comp = inp.closest('oj-input-number'); if (comp) comp.value = h;
    inp.value = h === null ? '' : String(h);
    inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
    key(inp, 'Tab', 9); await waitFor(() => !g.editCell, 5000); await sleep(150);
    const t = text(row, col);
    if (h === null ? t !== '' : parseFloat(t) !== h) throw new Error(`hours at row ${row + 1}, col ${col}: wanted ${h}, got "${t}"`);
  };

  // add a row below the last one through the right-click menu
  const addRow = async () => {
    const n0 = rowCount();
    const h = [...g.querySelectorAll('.oj-datagrid-row-header-cell')].find(x => x.innerText.trim() === String(n0));
    if (!h) throw new Error('row header not found');
    const r = h.getBoundingClientRect();
    h.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, view: window, button: 2, buttons: 2, clientX: r.x + 5, clientY: r.y + 5 }));
    const a = await waitFor(() => { const o = document.querySelector('oj-option#insertBelow'); return o && o.querySelector('a'); }, 5000);
    if (!a) throw new Error('row menu did not open');
    mouse(a, ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'], 1);
    if (!(await waitFor(() => rowCount() > n0, 3000))) { a.click(); if (!(await waitFor(() => rowCount() > n0, 3000))) throw new Error('could not add a row'); }
    await sleep(500);
  };

  // ---------- main ----------
  (async () => {
    try {
      const lines = cfg.lines;
      const m = document.body.innerText.match(/Time Card Period\s*(\d+)\/(\d+)\/(\d+)\s*to\s*(\d+)\/(\d+)\/(\d+)/);
      if (!m) throw new Error('could not read the time card period from the page / 读不到时间卡周期');
      const start = new Date(+m[3], +m[2] - 1, +m[1]), end = new Date(+m[6], +m[5] - 1, +m[4]);
      const nDays = Math.round((end - start) / 86400000) + 1;
      say(S.filling(`${m[3]}-${String(m[2]).padStart(2, '0')}`));

      while (rowCount() < lines.length) await addRow();
      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        say(S.row(i + 1, lines.length, l.course, l.category));
        await pickLov(i, COL.course, l.course, false);
        await pickLov(i, COL.assignment, cfg.assignment, true);
        await pickLov(i, COL.category, l.category, false);
        await pickLov(i, COL.timeType, cfg.timeType, false);
      }

      const expected = lines.map(() => 0);
      for (let k = 0; k < nDays; k++) {
        const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + k);
        const col = COL.firstDay + k, wd = date.getDay();
        say(S.day(k + 1, nDays));
        for (let i = 0; i < lines.length; i++) {
          const want = lines[i].days.includes(wd) ? Number(lines[i].hours) : null;
          if (want !== null) expected[i] += want;
          await bringIntoView(i, col);
          const cur = text(i, col), curNum = cur ? parseFloat(cur) : null;
          if (want === null ? (cur !== '' && cur !== null) : curNum !== want) await setHours(i, col, want);
        }
      }

      await closeEditor();
      // row totals are the last cells of the right-hand header (weekly subtotals come before them)
      const totals = [...g.querySelectorAll('.oj-datagrid-end-header-cell')].map(e => parseFloat(e.innerText)).filter(v => !isNaN(v)).slice(-lines.length);
      const bad = expected.map((e, i) => (Math.abs((totals[i] ?? NaN) - e) < 0.001 ? null : `row ${i + 1}: expected ${e}, page shows ${totals[i]}`)).filter(Boolean);
      if (bad.length) throw new Error('totals differ -> ' + bad.join('; '));
      say(S.done(expected.join(' / '), expected.reduce((a, b) => a + b, 0)), '#198754', true);
    } catch (e) {
      try { await closeEditor(); } catch (_) { /* ignore */ }
      if (e && e.aborted) say(S.stopped, '#6c757d', true);
      else { say(S.err(e.message), '#dc3545', true); console.error(e); }
    } finally { window.__TC_RUNNING = false; }
  })();

  return 'started';
})();
