// Multiplicative key explorer for macs4200.org (Chapter 4, Multiplicative Ciphers).
// Pick a key and an alphabet. Each plaintext letter is sent to (key * value) MOD m.
// Ciphertext letters that are used more than once are marked, which shows why
// a key only works when gcd(key, m) = 1. It shows a mapping, not a decoder.

const ALPHABETS = {
  'English (26 letters)': 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  'Spanish (27 letters)': 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split(''),
  'Swedish (29 letters)': 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'.split(''),
  'Hawaiian (13 letters)': ['A', 'E', 'I', 'O', 'U', 'H', 'K', 'L', 'M', 'N', 'P', 'W', 'ʻ'],
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const CSS = `
  .mk { font-family: inherit; color: inherit; border: 1px solid rgba(127,127,127,.45);
        border-radius: 8px; padding: 12px 14px; margin: 4px 0; }
  .mk-controls { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
  .mk label { display: inline-flex; align-items: center; gap: 6px; }
  .mk select, .mk input, .mk button { font: inherit; color: inherit; background: transparent;
        border: 1px solid rgba(127,127,127,.6); border-radius: 4px; padding: 2px 6px; }
  .mk select option { color: #111; background: #fff; }
  .mk input[type=number] { width: 4em; }
  .mk button { cursor: pointer; min-width: 2em; }
  .mk-scroll { overflow-x: auto; margin-top: 10px; }
  .mk table { border-collapse: collapse; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .85em; }
  .mk th { text-align: right; padding: 2px 8px 2px 0; font-weight: normal; opacity: .75; white-space: nowrap; }
  .mk td { text-align: center; min-width: 1.5em; padding: 3px 1px; border-radius: 4px; }
  .mk td.hit { background: rgba(220,38,38,.22); font-weight: bold; }
  .mk td.count { opacity: .8; }
  .mk td.lit { outline: 2px solid rgba(59,130,246,.85); outline-offset: -2px; }
  .mk-summary { margin: 10px 0 0; min-height: 3em; }
  .mk-bad { color: rgb(220,38,38); font-weight: bold; }
  .mk-good { color: rgb(22,163,74); font-weight: bold; }
  .mk-hint { opacity: .75; font-size: .9em; margin-top: 4px; }
`;

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

export default {
  render({ model, el: host }) {
    const names = Object.keys(ALPHABETS);
    let alphabetName = names.includes(model.get('alphabet')) ? model.get('alphabet') : names[0];
    let key = Number.isInteger(model.get('key')) ? model.get('key') : 4;

    const style = el('style'); style.textContent = CSS;
    const box = el('div', { class: 'mk' });

    // controls
    const controls = el('div', { class: 'mk-controls' });
    const alphaLabel = el('label', {}, 'Alphabet');
    const select = el('select', { 'aria-label': 'Alphabet' });
    for (const name of names) select.append(el('option', { value: name }, name));
    select.value = alphabetName;
    alphaLabel.append(select);

    const keyLabel = el('label', {}, 'Key');
    const minus = el('button', { type: 'button', 'aria-label': 'Decrease key' }, '−');
    const input = el('input', { type: 'number', min: '0', step: '1', 'aria-label': 'Key' });
    const plus = el('button', { type: 'button', 'aria-label': 'Increase key' }, '+');
    keyLabel.append(minus, input, plus);
    controls.append(alphaLabel, keyLabel);

    // table
    const scroll = el('div', { class: 'mk-scroll' });
    const table = el('table');
    scroll.append(table);

    const summary = el('p', { class: 'mk-summary', 'aria-live': 'polite' });
    const hint = el('p', { class: 'mk-hint' },
      'Point at (or tab to) a ciphertext letter to see every plaintext letter that is sent to it.');
    box.append(controls, scroll, summary, hint);
    host.append(style, box);

    function draw() {
      const letters = ALPHABETS[alphabetName];
      const m = letters.length;
      key = ((key % m) + m) % m;
      input.max = String(m - 1);
      input.value = String(key);

      const values = letters.map((_, p) => (key * p) % m);
      const uses = new Map();
      values.forEach((c) => uses.set(c, (uses.get(c) || 0) + 1));

      table.replaceChildren();
      const rows = [
        ['plaintext', letters.map((ch) => ch.toLowerCase())],
        ['value', letters.map((_, p) => String(p))],
        [`× ${key} MOD ${m}`, values.map(String)],
        ['ciphertext', values.map((c) => letters[c])],
        ['times used', values.map((c) => String(uses.get(c)))],
      ];
      const cipherCells = [];
      const plainCells = [];
      rows.forEach(([label, cells], r) => {
        const tr = el('tr');
        tr.append(el('th', { scope: 'row' }, label));
        cells.forEach((text, p) => {
          const td = el('td', {}, text);
          if (r === 0) plainCells.push(td);
          if (r === 3) {
            const count = uses.get(values[p]);
            if (count > 1) {
              td.classList.add('hit');
              td.setAttribute('aria-label', `${text}, used ${count} times`);
            }
            td.tabIndex = 0;
            cipherCells.push(td);
          }
          if (r === 4 && uses.get(values[p]) > 1) td.classList.add('hit', 'count');
          tr.append(td);
        });
        table.append(tr);
      });

      const light = (c, on) => {
        values.forEach((v, p) => {
          if (v === c) {
            plainCells[p].classList.toggle('lit', on);
            cipherCells[p].classList.toggle('lit', on);
          }
        });
      };
      cipherCells.forEach((td, p) => {
        const on = () => light(values[p], true);
        const off = () => light(values[p], false);
        td.addEventListener('mouseenter', on);
        td.addEventListener('mouseleave', off);
        td.addEventListener('focus', on);
        td.addEventListener('blur', off);
      });

      const g = gcd(key, m);
      const distinct = uses.size;
      summary.replaceChildren();
      if (g === 1) {
        summary.append(
          el('span', { class: 'mk-good' }, 'Valid key. '),
          document.createTextNode(
            `gcd(${key}, ${m}) = 1, and all ${m} ciphertext letters are different, so every ciphertext letter can be traced back to one plaintext letter.`));
      } else {
        const each = m / distinct;
        summary.append(
          el('span', { class: 'mk-bad' }, 'Not a valid key. '),
          document.createTextNode(
            distinct === 1
              ? `gcd(${key}, ${m}) = ${g}. Every plaintext letter is sent to the same ciphertext letter.`
              : `gcd(${key}, ${m}) = ${g}. Only ${distinct} different ciphertext letters are used, and each one comes from ${each} plaintext letters.`));
      }
    }

    const setKey = (k) => { key = k; model.set('key', key); draw(); };
    const onSelect = () => { alphabetName = select.value; model.set('alphabet', alphabetName); draw(); };
    const onInput = () => { const k = parseInt(input.value, 10); if (!Number.isNaN(k)) setKey(k); };
    const onMinus = () => setKey(key - 1);
    const onPlus = () => setKey(key + 1);
    select.addEventListener('change', onSelect);
    input.addEventListener('input', onInput);
    minus.addEventListener('click', onMinus);
    plus.addEventListener('click', onPlus);
    draw();

    return () => {
      select.removeEventListener('change', onSelect);
      input.removeEventListener('input', onInput);
      minus.removeEventListener('click', onMinus);
      plus.removeEventListener('click', onPlus);
    };
  },
};
