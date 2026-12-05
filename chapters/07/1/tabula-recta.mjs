// Interactive tabula recta for macs4200.org (Chapter 7, The Tabula Recta).
// The same 26 x 26 table the page prints. Point at (or move focus to) a cell to
// light up its row and column headers. Click a row letter and a column letter
// to find the cell where they cross. It's a lookup table, not an encoder.

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const CSS = `
  .tr { font-family: inherit; color: inherit; border: 1px solid rgba(127,127,127,.45);
        border-radius: 8px; padding: 10px 12px; margin: 4px 0; }
  .tr-scroll { overflow-x: auto; }
  .tr table { border-collapse: collapse; margin: 0 auto;
        font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .78em; line-height: 1; }
  .tr th, .tr td { width: 1.6em; height: 1.55em; min-width: 1.6em; padding: 0; text-align: center;
        border: 1px solid rgba(127,127,127,.18); }
  .tr th { font-weight: normal; cursor: pointer; background: rgba(127,127,127,.12); }
  .tr th.corner { cursor: default; background: transparent; border-color: transparent; }
  .tr th.col { text-transform: lowercase; }
  .tr td { cursor: default; }
  .tr .band { background: rgba(59,130,246,.10); }
  .tr th.on { background: rgba(59,130,246,.45); font-weight: bold; }
  .tr th.picked { outline: 2px solid rgba(234,88,12,.9); outline-offset: -2px; font-weight: bold; }
  .tr td.cross { background: rgba(234,88,12,.35); font-weight: bold; }
  .tr td.on { background: rgba(59,130,246,.45); font-weight: bold; }
  .tr :focus { outline: 2px solid rgba(59,130,246,.95); outline-offset: -2px; }
  .tr-summary { margin: 10px 0 0; min-height: 1.5em; font-family: ui-monospace, Menlo, Consolas, monospace; }
  .tr-hint { opacity: .75; font-size: .9em; margin: 4px 0 0; }
`;

function make(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

const describe = (r, c) =>
  `row ${LETTERS[r]}, column ${LETTERS[c].toLowerCase()} → ${LETTERS[(r + c) % 26]}`;

export default {
  render({ model, el: host }) {
    const start = (name) => {
      const v = String(model.get(name) || '').toUpperCase();
      return v.length === 1 && LETTERS.includes(v) ? LETTERS.indexOf(v) : null;
    };
    let pickedRow = start('row');
    let pickedCol = start('column');

    const style = make('style'); style.textContent = CSS;
    const box = make('div', { class: 'tr' });
    const scroll = make('div', { class: 'tr-scroll' });
    const table = make('table', { role: 'grid', 'aria-label': 'Tabula recta' });
    scroll.append(table);
    const summary = make('p', { class: 'tr-summary', 'aria-live': 'polite' });
    const hint = make('p', { class: 'tr-hint' },
      'Point at (or tab to) a cell to see its row and column. Click a row letter on the left ' +
      'and a column letter on top to find where they cross. Arrow keys move around the table; ' +
      'Enter picks a row or column letter.');
    box.append(scroll, summary, hint);
    host.append(style, box);

    // grid[r][c] for r, c in 0..26; row 0 is the column headers, column 0 the row headers
    const grid = [];
    const head = make('tr');
    const corner = make('th', { class: 'corner', 'aria-label': 'key row, plaintext column' });
    head.append(corner);
    grid.push([corner]);
    for (let c = 0; c < 26; c++) {
      const th = make('th', { class: 'col', scope: 'col', role: 'columnheader',
        'aria-label': `column ${LETTERS[c].toLowerCase()}`, 'aria-selected': 'false' }, LETTERS[c]);
      th.dataset.c = String(c);
      head.append(th);
      grid[0].push(th);
    }
    table.append(head);
    for (let r = 0; r < 26; r++) {
      const tr = make('tr');
      const th = make('th', { scope: 'row', role: 'rowheader',
        'aria-label': `row ${LETTERS[r]}`, 'aria-selected': 'false' }, LETTERS[r]);
      th.dataset.r = String(r);
      tr.append(th);
      const line = [th];
      for (let c = 0; c < 26; c++) {
        const td = make('td', { role: 'gridcell', 'aria-label': describe(r, c) }, LETTERS[(r + c) % 26]);
        td.dataset.r = String(r);
        td.dataset.c = String(c);
        tr.append(td);
        line.push(td);
      }
      table.append(tr);
      grid.push(line);
    }
    for (const line of grid) for (const cell of line) cell.tabIndex = -1;
    let focusR = 1, focusC = 1;
    grid[focusR][focusC].tabIndex = 0;

    let pointR = null, pointC = null; // the body cell being pointed at or focused

    function draw() {
      for (let r = 1; r <= 26; r++) {
        for (let c = 1; c <= 26; c++) {
          const td = grid[r][c];
          const inRow = pointR !== null && r - 1 === pointR && c - 1 <= pointC;
          const inCol = pointC !== null && c - 1 === pointC && r - 1 <= pointR;
          td.classList.toggle('band', inRow || inCol);
          td.classList.toggle('on', pointR === r - 1 && pointC === c - 1);
          td.classList.toggle('cross', pickedRow === r - 1 && pickedCol === c - 1);
        }
      }
      for (let i = 0; i < 26; i++) {
        const rh = grid[i + 1][0], ch = grid[0][i + 1];
        rh.classList.toggle('on', pointR === i);
        ch.classList.toggle('on', pointC === i);
        rh.classList.toggle('picked', pickedRow === i);
        ch.classList.toggle('picked', pickedCol === i);
        rh.setAttribute('aria-selected', String(pickedRow === i));
        ch.setAttribute('aria-selected', String(pickedCol === i));
      }
      if (pointR !== null) {
        summary.textContent = describe(pointR, pointC);
      } else if (pickedRow !== null && pickedCol !== null) {
        summary.textContent = describe(pickedRow, pickedCol);
      } else if (pickedRow !== null) {
        summary.textContent = `row ${LETTERS[pickedRow]}: now pick a column letter`;
      } else if (pickedCol !== null) {
        summary.textContent = `column ${LETTERS[pickedCol].toLowerCase()}: now pick a row letter`;
      } else {
        summary.textContent = 'Point at a cell, or pick a row letter and a column letter.';
      }
    }

    const cellOf = (target) => (target && target.closest ? target.closest('td, th') : null);
    const point = (cell) => {
      if (cell && cell.tagName === 'TD') { pointR = +cell.dataset.r; pointC = +cell.dataset.c; }
      else { pointR = null; pointC = null; }
      draw();
    };
    const pick = (cell) => {
      if (!cell || cell.tagName !== 'TH') return;
      if (cell.dataset.r !== undefined) {
        const r = +cell.dataset.r;
        pickedRow = pickedRow === r ? null : r;
        model.set('row', pickedRow === null ? '' : LETTERS[pickedRow]);
      } else if (cell.dataset.c !== undefined) {
        const c = +cell.dataset.c;
        pickedCol = pickedCol === c ? null : c;
        model.set('column', pickedCol === null ? '' : LETTERS[pickedCol].toLowerCase());
      }
      draw();
    };
    const moveFocus = (r, c) => {
      grid[focusR][focusC].tabIndex = -1;
      focusR = Math.max(0, Math.min(26, r));
      focusC = Math.max(0, Math.min(26, c));
      if (focusR === 0 && focusC === 0) focusC = 1;
      const cell = grid[focusR][focusC];
      cell.tabIndex = 0;
      cell.focus();
    };

    const onOver = (e) => point(cellOf(e.target));
    const onLeave = () => {
      const active = host.getRootNode().activeElement;
      point(active && table.contains(active) ? active : null);
    };
    const onFocusIn = (e) => {
      const cell = cellOf(e.target);
      if (cell && cell.dataset) {
        grid[focusR][focusC].tabIndex = -1;
        focusR = cell.dataset.r !== undefined ? +cell.dataset.r + 1 : 0;
        focusC = cell.dataset.c !== undefined ? +cell.dataset.c + 1 : 0;
        cell.tabIndex = 0;
      }
      point(cell);
    };
    const onFocusOut = (e) => { if (!table.contains(e.relatedTarget)) point(null); };
    const onClick = (e) => pick(cellOf(e.target));
    const onKey = (e) => {
      const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (moves[e.key]) {
        e.preventDefault();
        moveFocus(focusR + moves[e.key][0], focusC + moves[e.key][1]);
      } else if (e.key === 'Enter' || e.key === ' ') {
        const cell = cellOf(e.target);
        if (cell && cell.tagName === 'TH') { e.preventDefault(); pick(cell); }
      }
    };

    table.addEventListener('mouseover', onOver);
    table.addEventListener('mouseleave', onLeave);
    table.addEventListener('focusin', onFocusIn);
    table.addEventListener('focusout', onFocusOut);
    table.addEventListener('click', onClick);
    table.addEventListener('keydown', onKey);
    draw();

    return () => {
      table.removeEventListener('mouseover', onOver);
      table.removeEventListener('mouseleave', onLeave);
      table.removeEventListener('focusin', onFocusIn);
      table.removeEventListener('focusout', onFocusOut);
      table.removeEventListener('click', onClick);
      table.removeEventListener('keydown', onKey);
    };
  },
};
