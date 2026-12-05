// LFSR stepper for macs4200.org (Chapter 10, LFSR Stream Ciphers).
// Steps through the page's worked example only: a 4-bit LFSR with taps b3, b1, b0
// and seed 0110. Each tick outputs b0, XORs the tapped bits to make the new bit,
// shifts right, and puts the new bit in b3. The seed and taps can't be changed.

const N = 4;
const TAPS = [3, 1, 0];
const SEED = [0, 1, 1, 0]; // b3 b2 b1 b0, as written in the page's table
const MAX_ROWS = 12;

const CSS = `
  .ls { font-family: inherit; color: inherit; border: 1px solid rgba(127,127,127,.45);
        border-radius: 8px; padding: 12px 14px; margin: 4px 0; }
  .ls-mono { font-family: ui-monospace, Menlo, Consolas, monospace; }
  .ls-reg { display: flex; align-items: flex-end; gap: 6px; flex-wrap: wrap; margin: 4px 0 8px; }
  .ls-cell { display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .ls-name { font-size: .85em; opacity: .8; }
  .ls-bit { width: 2.2em; height: 2.2em; display: flex; align-items: center; justify-content: center;
            border: 2px solid rgba(127,127,127,.6); border-radius: 6px; font-size: 1.2em; }
  .ls-bit.tap { background: rgba(59,130,246,.18); border-color: rgba(59,130,246,.85); }
  .ls-mark { font-size: .75em; min-height: 1.2em; opacity: .85; }
  .ls-arrow { align-self: center; padding: 0 4px; opacity: .8; }
  .ls-out { width: 2.2em; height: 2.2em; display: flex; align-items: center; justify-content: center;
            border: 2px dashed rgba(22,163,74,.85); border-radius: 6px; background: rgba(22,163,74,.15);
            font-size: 1.2em; }
  .ls-line { margin: 4px 0; }
  .ls-buttons { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
  .ls button { font: inherit; color: inherit; background: transparent; cursor: pointer;
               border: 1px solid rgba(127,127,127,.6); border-radius: 4px; padding: 3px 10px; }
  .ls button:focus-visible { outline: 2px solid rgba(59,130,246,.85); outline-offset: 2px; }
  .ls-summary { margin: 8px 0 0; min-height: 1.5em; }
  .ls-period { font-weight: bold; color: rgb(22,163,74); }
  .ls-scroll { overflow-x: auto; margin-top: 8px; }
  .ls table { border-collapse: collapse; font-size: .9em; }
  .ls th, .ls td { padding: 2px 8px; text-align: center; border-bottom: 1px solid rgba(127,127,127,.3); }
  .ls th { font-weight: normal; opacity: .8; }
  .ls tr.back td { background: rgba(22,163,74,.12); }
`;

function make(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

// bits are stored left to right: index 0 is b3, index N-1 is b0
const bitAt = (state, i) => state[N - 1 - i];
const newBitOf = (state) => TAPS.reduce((acc, t) => acc ^ bitAt(state, t), 0);
const same = (a, b) => a.every((x, i) => x === b[i]);

export function tick(state) {
  const output = bitAt(state, 0);
  const fresh = newBitOf(state);
  return { output, fresh, next: [fresh, ...state.slice(0, N - 1)] };
}

export default {
  render({ el: host }) {
    let state = SEED.slice();
    let ticks = 0;
    let keystream = '';
    let period = null;
    let rows = [];

    const style = make('style'); style.textContent = CSS;
    const box = make('div', { class: 'ls' });

    const heading = make('div', { class: 'ls-line' });
    const reg = make('div', { class: 'ls-reg ls-mono', role: 'group', 'aria-label': 'Register cells' });
    const bitCells = [];
    for (let i = N - 1; i >= 0; i--) {
      const cell = make('div', { class: 'ls-cell' });
      const bit = make('div', { class: 'ls-bit' + (TAPS.includes(i) ? ' tap' : '') });
      cell.append(make('span', { class: 'ls-name' }, `b${i}`), bit,
        make('span', { class: 'ls-mark' }, TAPS.includes(i) ? 'tap' : ''));
      bitCells.push(bit);
      reg.append(cell);
    }
    const outBox = make('div', { class: 'ls-out', 'aria-label': 'Output bit this tick' });
    const outCell = make('div', { class: 'ls-cell' });
    outCell.append(make('span', { class: 'ls-name' }, 'output'), outBox, make('span', { class: 'ls-mark' }, ''));
    reg.append(make('span', { class: 'ls-arrow', 'aria-hidden': 'true' }, '→'), outCell);

    const feedback = make('p', { class: 'ls-line ls-mono' });
    const stream = make('p', { class: 'ls-line' });

    const buttons = make('div', { class: 'ls-buttons' });
    const stepBtn = make('button', { type: 'button', 'aria-label': 'Step: run one tick' }, 'Step');
    const runBtn = make('button', { type: 'button', 'aria-label': 'Run to the end of one period' }, 'Run one period');
    const resetBtn = make('button', { type: 'button', 'aria-label': 'Reset to the seed' }, 'Reset');
    buttons.append(stepBtn, runBtn, resetBtn);

    const summary = make('p', { class: 'ls-summary', 'aria-live': 'polite' });

    const scroll = make('div', { class: 'ls-scroll' });
    const table = make('table', { class: 'ls-mono' });
    scroll.append(table);

    box.append(heading, reg, feedback, stream, buttons, summary, scroll);
    host.append(style, box);

    function draw() {
      heading.textContent = `Tick ${ticks + 1}. Taps b3, b1, b0. Seed 0110.`;
      state.forEach((b, i) => { bitCells[i].textContent = String(b); });
      const { output, fresh } = tick(state);
      outBox.textContent = String(output);
      const tapped = TAPS.map((t) => bitAt(state, t));
      feedback.textContent =
        `New bit = b3 ⊕ b1 ⊕ b0 = ${tapped.join(' ⊕ ')} = ${fresh}`;
      let shown = keystream;
      if (period) shown = keystream.replace(new RegExp(`(.{${period}})`, 'g'), '$1 ').trim();
      stream.replaceChildren(document.createTextNode('Keystream so far: '),
        make('span', { class: 'ls-mono' }, shown || '(none yet)'));

      table.replaceChildren();
      const head = make('tr');
      ['Tick', 'b3', 'b2', 'b1', 'b0', 'Output', 'New bit'].forEach((h) => head.append(make('th', { scope: 'col' }, h)));
      table.append(head);
      rows.slice(-MAX_ROWS).forEach((r) => {
        const tr = make('tr');
        if (r.back) tr.classList.add('back');
        [r.tick, ...r.bits, r.output, r.fresh].forEach((v) => tr.append(make('td', {}, String(v))));
        table.append(tr);
      });
    }

    function step() {
      const { output, fresh, next } = tick(state);
      rows.push({ tick: ticks + 1, bits: state.slice(), output, fresh });
      ticks += 1;
      keystream += String(output);
      state = next;
      const back = same(state, SEED);
      let msg = `Tick ${ticks}: output ${output}, new bit ${fresh} goes into b3. The register is now ${state.join('')}.`;
      if (back && period === null) {
        period = ticks;
        rows[rows.length - 1].back = true;
        summary.replaceChildren(document.createTextNode(msg + ' '),
          make('span', { class: 'ls-period' },
            `The register is back to its seed, 0110, after ${ticks} ticks, so the period is ${period}.`));
      } else {
        if (back) msg += ' The register is back to its seed again.';
        summary.textContent = msg;
      }
      draw();
      return back;
    }

    const onStep = () => { step(); };
    const onRun = () => { for (let i = 0; i < 2 ** N; i++) { if (step()) break; } };
    const onReset = () => {
      state = SEED.slice(); ticks = 0; keystream = ''; period = null; rows = [];
      summary.textContent = 'Reset to the seed, 0110.';
      draw();
    };
    stepBtn.addEventListener('click', onStep);
    runBtn.addEventListener('click', onRun);
    resetBtn.addEventListener('click', onReset);
    draw();

    return () => {
      stepBtn.removeEventListener('click', onStep);
      runBtn.removeEventListener('click', onRun);
      resetBtn.removeEventListener('click', onReset);
    };
  },
};
