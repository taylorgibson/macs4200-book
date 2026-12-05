// Hamming (7,4) bit flipper for macs4200.org (Appendix, Hamming (7,4)).
// Start from one of the page's code words, flip bits, and watch the page's three
// parity tests. The failed tests, read as (test 3)(test 2)(test 1) in binary, give
// the position they point to. With two or more flips, that position is wrong.

const CODE_WORDS = [
  '0000000', '1101001', '0101010', '1000011', '1001100', '0011001', '1100110', '0001111',
  '1110000', '0100101', '1011010', '0110011', '0111100', '1010101', '0010110', '1111111',
];

// Each test is the XOR of these bit positions (1-based), as on the page.
const TESTS = [
  [1, 3, 5, 7],
  [2, 3, 6, 7],
  [4, 5, 6, 7],
];

export function runTests(bits) {
  // bits: array of 7 numbers (0 or 1); bits[0] is b1
  const results = TESTS.map((t) => t.reduce((x, p) => x ^ bits[p - 1], 0));
  const position = results[0] + 2 * results[1] + 4 * results[2];
  return { results, position };
}

const CSS = `
  .hf { font-family: inherit; color: inherit; border: 1px solid rgba(127,127,127,.45);
        border-radius: 8px; padding: 12px 14px; margin: 4px 0; }
  .hf-controls { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
  .hf label { display: inline-flex; align-items: center; gap: 6px; }
  .hf select, .hf button { font: inherit; color: inherit; background: transparent;
        border: 1px solid rgba(127,127,127,.6); border-radius: 4px; padding: 2px 8px; cursor: pointer; }
  .hf select option { color: #111; background: #fff; }
  .hf-bits { display: flex; gap: 6px; margin: 12px 0 4px; flex-wrap: wrap; }
  .hf-bit { display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .hf-bit button { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 1.3em;
        width: 2.2em; height: 2.2em; padding: 0; }
  .hf-bit button.check { background: rgba(127,127,127,.3); }
  .hf-bit button.flipped { background: rgba(220,38,38,.22); border-color: rgba(220,38,38,.8); }
  .hf-bit button.pointed { outline: 3px solid rgba(59,130,246,.85); outline-offset: 2px; }
  .hf-bit span { font-size: .8em; opacity: .75; }
  .hf-legend { font-size: .85em; opacity: .75; margin: 0 0 8px; }
  .hf table { border-collapse: collapse; font-size: .92em; }
  .hf td { padding: 2px 10px 2px 0; }
  .hf td.mono { font-family: ui-monospace, Menlo, Consolas, monospace; }
  .hf-pass { color: rgb(22,163,74); font-weight: bold; }
  .hf-fail { color: rgb(220,38,38); font-weight: bold; }
  .hf-summary { margin: 10px 0 0; min-height: 3em; }
`;

const listing = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function make(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

export default {
  render({ model, el: host }) {
    const start = CODE_WORDS.includes(model.get('word')) ? model.get('word') : '1000011';
    let original = start.split('').map(Number);
    let bits = original.slice();

    const style = make('style'); style.textContent = CSS;
    const box = make('div', { class: 'hf' });

    const controls = make('div', { class: 'hf-controls' });
    const wordLabel = make('label', {}, 'Start from code word');
    const select = make('select', { 'aria-label': 'Starting code word' });
    for (const w of CODE_WORDS) select.append(make('option', { value: w }, w));
    select.value = start;
    wordLabel.append(select);
    const reset = make('button', { type: 'button' }, 'Undo all flips');
    controls.append(wordLabel, reset);

    const row = make('div', { class: 'hf-bits', role: 'group', 'aria-label': 'Bits b1 to b7' });
    const buttons = [];
    for (let p = 1; p <= 7; p++) {
      const cell = make('div', { class: 'hf-bit' });
      const b = make('button', { type: 'button' });
      if (p === 1 || p === 2 || p === 4) b.classList.add('check');
      b.addEventListener('click', () => { bits[p - 1] ^= 1; draw(); });
      buttons.push(b);
      cell.append(b, make('span', {}, `b${p}`));
      row.append(cell);
    }
    const legend = make('p', { class: 'hf-legend' },
      'Shaded bits (b1, b2, b4) are check digits. Flipped bits are marked in red, and the bit the tests point to is outlined.');

    const table = make('table');
    const summary = make('p', { class: 'hf-summary', 'aria-live': 'polite' });
    box.append(controls, row, legend, table, summary);
    host.append(style, box);

    function draw() {
      const flipped = [];
      bits.forEach((v, i) => { if (v !== original[i]) flipped.push(i + 1); });
      const { results, position } = runTests(bits);

      buttons.forEach((b, i) => {
        const p = i + 1;
        b.textContent = String(bits[i]);
        b.classList.toggle('flipped', flipped.includes(p));
        b.classList.toggle('pointed', p === position);
        b.setAttribute('aria-pressed', flipped.includes(p) ? 'true' : 'false');
        b.setAttribute('aria-label',
          `b${p} is ${bits[i]}${flipped.includes(p) ? ', flipped' : ''}. Press to flip it.`);
      });

      table.replaceChildren();
      TESTS.forEach((t, k) => {
        const tr = make('tr');
        const names = t.map((p) => `b${p}`).join(' ⊕ ');
        const values = t.map((p) => bits[p - 1]).join(' ⊕ ');
        tr.append(
          make('td', {}, `Test ${k + 1}:`),
          make('td', { class: 'mono' }, `${names} = ${values} = ${results[k]}`),
          make('td', { class: results[k] ? 'hf-fail' : 'hf-pass' }, results[k] ? 'fails' : 'passes'));
        table.append(tr);
      });

      const binary = `${results[2]}${results[1]}${results[0]}`;
      const word = bits.join('');
      const n = flipped.length;
      let text;
      if (position === 0) {
        if (n === 0) text = `All three tests pass: no error. ${word} is the code word you started from.`;
        else text = `All three tests pass, so ${word} looks like a code word, but it isn't the one you started from. ${n} flipped bits went undetected.`;
      } else {
        const fixed = bits.slice(); fixed[position - 1] ^= 1;
        const fixedWord = fixed.join('');
        const head = `The failed tests read (test 3)(test 2)(test 1) = ${binary} in binary, which is ${position}, so the tests point to bit ${position}.`;
        if (n === 1 && flipped[0] === position) {
          text = `${head} That's the bit you flipped. Flipping it back corrects the error.`;
        } else {
          text = `${head} But you flipped ${n === 1 ? 'bit' : 'bits'} ${listing(flipped)}, so the tests point to the wrong bit. Flipping bit ${position} gives ${fixedWord}, a different code word from ${original.join('')}.`;
        }
      }
      summary.textContent = text;
    }

    const onSelect = () => {
      original = select.value.split('').map(Number);
      bits = original.slice();
      model.set('word', select.value);
      draw();
    };
    const onReset = () => { bits = original.slice(); draw(); };
    select.addEventListener('change', onSelect);
    reset.addEventListener('click', onReset);
    draw();

    return () => {
      select.removeEventListener('change', onSelect);
      reset.removeEventListener('click', onReset);
      host.replaceChildren();
    };
  },
};
