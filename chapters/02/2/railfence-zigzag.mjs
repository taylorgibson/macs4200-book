// Rail fence zigzag for macs4200.org (Chapter 2, Rail Fence Cipher).
// Shows the page's own example, "a rose by any other name would smell as sweet",
// written in a zigzag across 1 to 36 rails, and the ciphertext read off rail by rail.
// The page already lists the ciphertext for every one of these keys, so this
// only animates that table. There is no text input: it is not an encoder.

const MESSAGE = 'AROSEBYANYOTHERNAMEWOULDSMELLASSWEET';
const MIN_RAILS = 1;
const MAX_RAILS = MESSAGE.length;

// The rail (0 = top) for each letter: go down one rail per letter,
// and turn around at the top and bottom rails.
export function railRows(length, rails) {
  const rows = [];
  let row = 0;
  let step = 1;
  for (let i = 0; i < length; i++) {
    rows.push(row);
    if (rails === 1) continue;
    if (row === 0) step = 1;
    else if (row === rails - 1) step = -1;
    row += step;
  }
  return rows;
}

// The letters on each rail, top to bottom. Joined, they are the ciphertext.
export function railPieces(text, rails) {
  const rows = railRows(text.length, rails);
  const pieces = Array.from({ length: rails }, () => '');
  rows.forEach((r, i) => { pieces[r] += text[i]; });
  return pieces;
}

const CSS = `
  .rz { font-family: inherit; color: inherit; border: 1px solid rgba(127,127,127,.45);
        border-radius: 8px; padding: 12px 14px; margin: 4px 0; }
  .rz-controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .rz button, .rz input { font: inherit; color: inherit; }
  .rz button { background: transparent; border: 1px solid rgba(127,127,127,.6);
        border-radius: 4px; padding: 2px 8px; min-width: 2em; cursor: pointer; }
  .rz button:disabled { opacity: .4; cursor: default; }
  .rz input[type=range] { width: min(18em, 50vw); accent-color: rgb(59,130,246); }
  .rz-count { font-family: ui-monospace, Menlo, Consolas, monospace; min-width: 6.5em; }
  .rz-scroll { overflow: auto; max-height: 32em; margin-top: 10px; }
  .rz table { border-collapse: collapse; font-family: ui-monospace, Menlo, Consolas, monospace;
        font-size: .8em; }
  .rz th { text-align: right; padding: 0 8px 0 0; font-weight: normal; opacity: .7;
        white-space: nowrap; }
  .rz td { text-align: center; width: 1.35em; min-width: 1.35em; height: 1.35em; padding: 0;
        border-radius: 3px; }
  .rz .t0 { background: rgba(59,130,246,.20); }
  .rz .t1 { background: rgba(234,179,8,.26); }
  .rz-label { margin: 12px 0 4px; opacity: .8; }
  .rz-cipher { font-family: ui-monospace, Menlo, Consolas, monospace; word-break: break-all;
        line-height: 1.7; margin: 0; }
  .rz-cipher span { padding: 1px 0; border-radius: 3px; }
  .rz-summary { margin: 10px 0 0; min-height: 2.6em; }
`;

function make(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

const clamp = (k) => Math.min(MAX_RAILS, Math.max(MIN_RAILS, k));

export default {
  render({ model, el: host }) {
    const start = Number(model.get('rails'));
    let rails = Number.isInteger(start) ? clamp(start) : 3;

    const style = make('style');
    style.textContent = CSS;
    const box = make('div', { class: 'rz' });

    const controls = make('div', { class: 'rz-controls' });
    const minus = make('button', { type: 'button', 'aria-label': 'Fewer rails' }, '−');
    const slider = make('input', {
      type: 'range', min: String(MIN_RAILS), max: String(MAX_RAILS), step: '1',
      'aria-label': 'Number of rails',
    });
    const plus = make('button', { type: 'button', 'aria-label': 'More rails' }, '+');
    const count = make('span', { class: 'rz-count' });
    controls.append(minus, slider, plus, count);

    const scroll = make('div', { class: 'rz-scroll' });
    const table = make('table');
    scroll.append(table);

    const label = make('p', { class: 'rz-label' }, 'Ciphertext, read one rail at a time from the top:');
    const cipher = make('p', { class: 'rz-cipher' });
    const summary = make('p', { class: 'rz-summary', 'aria-live': 'polite' });

    box.append(controls, scroll, label, cipher, summary);
    host.append(style, box);

    function draw() {
      slider.value = String(rails);
      slider.setAttribute('aria-valuetext', `${rails} rail${rails === 1 ? '' : 's'}`);
      count.textContent = `${rails} rail${rails === 1 ? '' : 's'}`;
      minus.disabled = rails === MIN_RAILS;
      plus.disabled = rails === MAX_RAILS;

      const rows = railRows(MESSAGE.length, rails);
      const pieces = railPieces(MESSAGE, rails);

      // zigzag grid: one row per rail, one column per plaintext letter
      table.replaceChildren();
      for (let r = 0; r < rails; r++) {
        const tr = make('tr');
        tr.append(make('th', { scope: 'row' }, `rail ${r + 1}`));
        for (let i = 0; i < MESSAGE.length; i++) {
          const td = make('td');
          if (rows[i] === r) {
            td.textContent = MESSAGE[i];
            td.className = `t${r % 2}`;
          }
          tr.append(td);
        }
        table.append(tr);
      }

      // ciphertext, with each rail's letters tinted like its row
      cipher.replaceChildren();
      pieces.forEach((piece, r) => {
        if (piece) cipher.append(make('span', { class: `t${r % 2}` }, piece));
      });

      const text = pieces.join('');
      const sizes = pieces.map((p) => p.length).join(', ');
      if (rails === 1) {
        summary.textContent = `With 1 rail nothing moves, so the ciphertext is the plaintext: ${text}.`;
      } else {
        summary.textContent = `With ${rails} rails the zigzag repeats every ${2 * (rails - 1)} letters. `
          + `From top to bottom the rails hold ${sizes} letters. Ciphertext: ${text}.`;
      }
    }

    const setRails = (k) => {
      rails = clamp(k);
      model.set('rails', rails);
      draw();
    };
    const onSlide = () => setRails(parseInt(slider.value, 10));
    const onMinus = () => setRails(rails - 1);
    const onPlus = () => setRails(rails + 1);
    slider.addEventListener('input', onSlide);
    minus.addEventListener('click', onMinus);
    plus.addEventListener('click', onPlus);
    draw();

    return () => {
      slider.removeEventListener('input', onSlide);
      minus.removeEventListener('click', onMinus);
      plus.removeEventListener('click', onPlus);
    };
  },
};
