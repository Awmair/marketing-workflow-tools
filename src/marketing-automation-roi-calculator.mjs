export const title = 'Marketing automation ROI calculator | Umair Q.';

export const description = 'Compare what a marketing automation costs to build and run with the staff time it saves and the profit it adds, and see the ROI and payback month.';

export const heading = 'Marketing automation ROI calculator';

export const intro = 'Compare what an automation costs to build and run with the staff time it saves and any extra gross profit you can trace to it.';

export const body = `<h2>How does the calculator work out ROI?</h2>
<p>It adds up what the automation gives back each month and sets that against what it costs over the period you choose.</p>
<ul>
<li><strong>Monthly benefit</strong> is hours saved × the hourly cost of the person who did the work, plus any extra gross profit you can trace to the automation.</li>
<li><strong>Total cost</strong> is the one-off build cost plus the monthly running cost × the number of months.</li>
<li><strong>ROI</strong> is total benefit minus total cost, divided by total cost.</li>
<li><strong>Payback</strong> is the build cost divided by what is left each month after running costs. It is shown in whole months, rounded up.</li>
</ul>
<h2>What the result leaves out</h2>
<ul>
<li><strong>Saved hours are only worth money if they get used.</strong> If nobody's workload changes, or the time goes on nothing useful, the saving is on paper only. Count hourly cost as wages plus on-costs.</li>
<li><strong>Use gross profit, not revenue.</strong> An automation that adds sales adds the margin on those sales, not the full price.</li>
<li><strong>Upkeep is a cost too.</strong> Fixing a broken step, updating a template or replaying a failed run takes time. Add it to the running cost.</li>
<li><strong>Benefits rarely start on day one.</strong> The calculator assumes the full saving from month one and ignores the time value of money. For a long period or a large build, treat the result as optimistic.</li>
</ul>
<h2>Worked example (illustrative)</h2>
<p>These figures are made up to show the arithmetic. An automation saves 20 hours a month of work that costs 30 an hour. It adds no traceable profit, costs 100 a month to run and 2,500 to build. The period is 12 months.</p>
<ul>
<li>Monthly benefit: 20 × 30 = 600. Over 12 months that is 7,200.</li>
<li>Total cost: 2,500 + 100 × 12 = 3,700.</li>
<li>Net return: 7,200 − 3,700 = 3,500, so ROI is 3,500 ÷ 3,700 = 94.6%.</li>
<li>Payback: 2,500 ÷ (600 − 100) = 5 months.</li>
</ul>
<p>If the saved hours only turn into 10 hours of real work, monthly benefit halves to 300, ROI over 12 months falls to −2.7%, and payback takes 13 months. That is why the hours figure matters most.</p>
<h2>What makes an automation worth keeping?</h2>
<p>A saving only lasts if the automation keeps running without someone checking it every day. <a href="/articles/replay-failed-zap/">Replay a failed Zap without a duplicate follow-up</a> covers what to do when a run breaks. <a href="/articles/content-automation-with-review/">Email new blog posts to subscribers, with review</a> shows an automation that keeps a person in the loop where it matters.</p>`;

export const markup = `<form class="widget-form" novalidate>
<fieldset>
<legend>What it gives back each month</legend>
<label>Hours saved per month
<input name="hours" type="text" inputmode="decimal" autocomplete="off" value="20" required>
</label>
<label>Hourly cost of that work
<input name="rate" type="text" inputmode="decimal" autocomplete="off" value="30" required>
</label>
<label>Extra gross profit per month (optional)
<input name="profit" type="text" inputmode="decimal" autocomplete="off" value="0">
</label>
</fieldset>
<fieldset>
<legend>What it costs</legend>
<label>One-off build cost
<input name="build" type="text" inputmode="decimal" autocomplete="off" value="2500" required>
</label>
<label>Running cost per month
<input name="running" type="text" inputmode="decimal" autocomplete="off" value="100" required>
</label>
</fieldset>
<label>Months to measure over
<input name="months" type="text" inputmode="numeric" autocomplete="off" value="12" required>
</label>
<p class="widget-note">Use one currency throughout. Your figures stay in this page and are never sent anywhere.</p>
<div class="widget-actions">
<button type="submit">Calculate</button>
<button type="reset">Reset</button>
</div>
<div class="widget-result" aria-live="polite">
<p class="widget-primary">ROI <output name="roi" data-out="roi">—</output></p>
<p data-out="summary">Enter your figures to see the result.</p>
<dl class="widget-figures">
<div><dt>Net return</dt><dd data-out="net">—</dd></div>
<div><dt>Total benefit</dt><dd data-out="benefit">—</dd></div>
<div><dt>Total cost</dt><dd data-out="cost">—</dd></div>
<div><dt>Payback</dt><dd data-out="payback">—</dd></div>
</dl>
<div class="widget-meters" aria-hidden="true">
<div class="widget-meter-row"><span>Total benefit</span><div class="widget-meter"><span data-bar="benefit"></span></div></div>
<div class="widget-meter-row"><span>Total cost</span><div class="widget-meter"><span data-bar="cost"></span></div></div>
</div>
</div>
</form>`;

export function mount(root) {
  if (!root || typeof root.querySelector !== 'function') return;
  const form = root.querySelector('form.widget-form');
  if (!form) return;
  const MAX = 1e12;
  const NAMES = ['hours', 'rate', 'profit', 'build', 'running', 'months'];
  const q = (s) => root.querySelector(s);
  const field = (n) => q('[name="' + n + '"]');
  const set = (n, t) => { const el = q('[data-out="' + n + '"]'); if (el) el.textContent = t; };
  const bar = (n, p) => {
    const el = q('[data-bar="' + n + '"]');
    const v = Number.isFinite(p) ? Math.max(0, Math.min(100, p)) : 0;
    if (el && el.style) el.style.width = v.toFixed(1) + '%';
  };
  const fail = (name, msg) => { const e = new Error(msg); e.field = name; return e; };
  const read = (name, label, o) => {
    const el = field(name);
    const raw = el ? String(el.value == null ? '' : el.value).trim() : '';
    if (raw === '') {
      if (o.optional) return 0;
      throw fail(name, label + ' is empty.');
    }
    let s = raw.replace(/[\s ]/g, '').replace(/^(-?)[$£€₹¥]/, '$1');
    if (s.endsWith('%')) throw fail(name, label + ' is an amount, not a percentage.');
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
    if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) throw fail(name, label + ' must be a number.');
    const v = Number(s);
    if (!Number.isFinite(v) || Math.abs(v) > MAX) throw fail(name, label + ' is too large to calculate.');
    if (v < 0) throw fail(name, label + ' cannot be negative.');
    if (o.whole && !Number.isInteger(v)) throw fail(name, label + ' must be a whole number.');
    if (o.min !== undefined && v < o.min) throw fail(name, label + ' must be at least ' + o.min + '.');
    if (o.max !== undefined && v > o.max) throw fail(name, label + ' must be ' + o.max + ' or fewer.');
    return v;
  };
  const fmt = (v, d) => (Object.is(v, -0) ? 0 : v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (v) => { const r = Math.sign(v) * Math.round(Math.abs(v) * 100) / 100; return fmt(r, Number.isInteger(r) ? 0 : 2); };
  const pct = (v) => fmt(Math.round(v * 10) / 10, 1) + '%';
  const months = (n) => n + (n === 1 ? ' month' : ' months');
  const show = (state) => { const r = q('.widget-result'); if (r && r.setAttribute) r.setAttribute('data-state', state); };

  const update = () => {
    NAMES.forEach((n) => { const el = field(n); if (el && el.removeAttribute) el.removeAttribute('aria-invalid'); });
    try {
      const hours = read('hours', 'Hours saved', {});
      const rate = read('rate', 'Hourly cost', {});
      const profit = read('profit', 'Extra gross profit', { optional: true });
      const build = read('build', 'Build cost', {});
      const running = read('running', 'Running cost', {});
      const period = read('months', 'Months', { whole: true, min: 1, max: 120 });
      const monthly = hours * rate + profit;
      const benefit = monthly * period;
      const cost = build + running * period;
      const net = benefit - cost;
      if (![monthly, benefit, cost, net].every(Number.isFinite) || Math.max(benefit, cost) > 1e15) {
        throw fail('hours', 'These figures are too large to calculate reliably.');
      }
      const left = monthly - running;
      const paybackMonths = build === 0 ? (left >= 0 ? 0 : NaN) : left > 0 ? Math.ceil(build / left - 1e-9) : NaN;
      set('net', money(net));
      set('benefit', money(benefit));
      set('cost', money(cost));
      let payText;
      if (!Number.isFinite(paybackMonths)) payText = 'Never on these figures';
      else if (paybackMonths === 0) payText = 'Immediately';
      else payText = months(paybackMonths);
      set('payback', payText);
      let text;
      if (cost === 0) {
        set('roi', '—');
        text = benefit > 0
          ? 'With no cost entered, ROI cannot be worked out. The automation returns ' + money(benefit) + ' over ' + months(period) + '.'
          : 'Enter at least one cost or benefit to compare.';
      } else {
        const roi = (net / cost) * 100;
        set('roi', pct(roi));
        if (left <= 0) text = 'Running costs are at least as high as the monthly benefit, so this never pays back its build cost on these figures.';
        else if (net >= 0) text = 'Over ' + months(period) + ' the automation returns ' + money(net) + ' more than it costs' + (paybackMonths > 0 ? ', paying back the build in ' + months(paybackMonths) + '.' : '.');
        else text = 'Over ' + months(period) + ' the automation costs ' + money(-net) + ' more than it returns. It pays back the build in ' + months(paybackMonths) + ', after the period you chose.';
      }
      set('summary', text);
      const top = Math.max(benefit, cost);
      bar('benefit', top > 0 ? (benefit / top) * 100 : 0);
      bar('cost', top > 0 ? (cost / top) * 100 : 0);
      show(cost === 0 ? 'partial' : net >= 0 ? 'ok' : 'warn');
    } catch (err) {
      const el = err.field ? field(err.field) : null;
      if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true');
      ['roi', 'net', 'benefit', 'cost', 'payback'].forEach((n) => set(n, '—'));
      set('summary', err.message || 'Check your figures.');
      bar('benefit', 0); bar('cost', 0);
      show('error');
    }
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('reset', () => setTimeout(update, 0));
  update();
}
