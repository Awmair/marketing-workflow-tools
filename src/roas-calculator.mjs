export const title = 'ROAS calculator with break-even ROAS | Umair Q.';

export const description = 'Work out ROAS from ad spend and revenue, then compare it with the break-even ROAS your gross margin allows, to see whether the ads made money.';

export const heading = 'ROAS calculator';

export const intro = 'Enter what you spent on ads, the revenue those ads brought in and your gross margin to see whether the campaign covered its own cost.';

export const body = `<h2>How is ROAS calculated?</h2>
<p>ROAS is revenue from the ads divided by what you spent on them. A ROAS of 3 means every 1 spent brought back 3 in sales.</p>
<p>To find your break-even ROAS, divide 1 by your margin expressed as a decimal. At a 40% margin, each dollar of sales leaves 40 cents to cover advertising, so you need $2.50 in revenue for every dollar you spend on ads.</p>
<p>Gross profit after ads is revenue times margin, minus ad spend. That figure tells you what the campaign actually left you with.</p>
<h2>What this calculator leaves out</h2>
<ul>
<li><strong>Attribution.</strong> The result is only as good as the revenue figure. Ad platforms often claim the same sale, and a CRM may miss sales that closed by phone.</li>
<li><strong>Repeat purchases.</strong> It counts the first sale only. If customers buy again, a campaign below break-even can still pay off later, but only your own repeat-purchase data can show that.</li>
<li><strong>Other costs.</strong> Agency fees, creative and software are not included unless you add them to ad spend. Fixed overheads are not included at all.</li>
<li><strong>Refunds and cancellations.</strong> Take them out of revenue first, or the result will be too high.</li>
</ul>
<p>Use a margin that is left after cost of goods, delivery and payment fees. A margin of 0% or less means no ROAS can break even.</p>
<h2>Worked example (illustrative)</h2>
<p>These figures are made up to show the arithmetic. A campaign spends 2,000 and brings in 7,000 of sales at a 40% gross margin.</p>
<ul>
<li>ROAS is 7,000 ÷ 2,000 = 3.5.</li>
<li>Break-even ROAS is 1 ÷ 0.40 = 2.5.</li>
<li>Gross profit after ads is 7,000 × 0.40 − 2,000 = 800.</li>
</ul>
<p>The campaign is above break-even, but only by 800. If 1,000 of those sales are refunded, revenue drops to 6,000, gross profit after ads falls to 400, and ROAS falls to 3.0.</p>
<h2>Where should the revenue figure come from?</h2>
<p>If you close sales offline, compare your CRM records with the orders each platform attributes to its ads. You can <a href="/articles/highlevel-offline-conversions/">report qualified leads to the relevant ad platform</a> when you have consent and a matching identifier.</p><p>If the discrepancy starts earlier, check <a href="/ga4-leads-not-matching-crm/">why GA4 lead counts differ from your CRM</a>.</p>`;

export const markup = `<form class="widget-form" novalidate>
<label>Ad spend
<input name="spend" type="text" inputmode="decimal" autocomplete="off" value="2000" required>
</label>
<label>Revenue from those ads
<input name="revenue" type="text" inputmode="decimal" autocomplete="off" value="7000" required>
</label>
<label>Gross margin (%)
<input name="margin" type="text" inputmode="decimal" autocomplete="off" value="40" required>
</label>
<p class="widget-note">Use the same currency for both amounts. Your figures stay in this page and are never sent anywhere.</p>
<div class="widget-actions">
<button type="submit">Calculate</button>
<button type="reset">Reset</button>
</div>
<div class="widget-result" aria-live="polite">
<p class="widget-primary">ROAS <output name="roas" data-out="roas">—</output></p>
<p data-out="summary">Enter your figures to see the result.</p>
<dl class="widget-figures">
<div><dt>Break-even ROAS</dt><dd data-out="breakeven">—</dd></div>
<div><dt>Gross profit after ads</dt><dd data-out="profit">—</dd></div>
</dl>
<div class="widget-meters" aria-hidden="true">
<div class="widget-meter-row"><span>Your ROAS</span><div class="widget-meter"><span data-bar="roas"></span></div></div>
<div class="widget-meter-row"><span>Break-even ROAS</span><div class="widget-meter"><span data-bar="breakeven"></span></div></div>
</div>
</div>
</form>`;

export function mount(root) {
  if (!root || typeof root.querySelector !== 'function') return;
  const form = root.querySelector('form.widget-form');
  if (!form) return;
  const MAX = 1e12;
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
    if (raw === '') throw fail(name, label + ' is empty.');
    let s = raw.replace(/[\s ]/g, '').replace(/^(-?)[$£€₹¥]/, '$1');
    let pct = false;
    if (s.endsWith('%')) { s = s.slice(0, -1); pct = true; }
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
    if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) throw fail(name, label + ' must be a number.');
    const v = Number(s);
    if (!Number.isFinite(v) || Math.abs(v) > MAX) throw fail(name, label + ' is too large to calculate.');
    if (pct && !o.percent) throw fail(name, label + ' is an amount, not a percentage.');
    if (v < 0) throw fail(name, label + ' cannot be negative.');
    if (o.percent && v > 100) throw fail(name, label + ' cannot be more than 100%.');
    return v;
  };
  const fmt = (v, d) => (Object.is(v, -0) ? 0 : v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (v) => { const r = Math.sign(v) * Math.round(Math.abs(v) * 100) / 100; return fmt(r, Number.isInteger(r) ? 0 : 2); };
  const ratio = (v) => fmt(v, 2) + '×';

  const clear = () => {
    ['spend', 'revenue', 'margin'].forEach((n) => { const el = field(n); if (el && el.removeAttribute) el.removeAttribute('aria-invalid'); });
  };
  const show = (state) => { const r = q('.widget-result'); if (r && r.setAttribute) r.setAttribute('data-state', state); };

  const update = () => {
    clear();
    try {
      const spend = read('spend', 'Ad spend', {});
      const revenue = read('revenue', 'Revenue', {});
      const margin = read('margin', 'Gross margin', { percent: true }) / 100;
      const profit = revenue * margin - spend;
      const breakeven = margin > 0 ? 1 / margin : NaN;
      set('profit', money(profit));
      set('breakeven', Number.isFinite(breakeven) ? ratio(breakeven) : 'None at 0% margin');
      if (spend === 0) {
        set('roas', '—');
        set('summary', 'ROAS needs some ad spend to divide by. With no spend, gross profit is simply revenue times margin.');
        bar('roas', 0); bar('breakeven', 0);
        show('partial');
        return;
      }
      const roas = revenue / spend;
      set('roas', ratio(roas));
      let text;
      if (!Number.isFinite(breakeven)) text = 'With a 0% margin no ROAS covers the ad spend. Every sale the ads bring in loses the full ad cost.';
      else if (Math.abs(roas - breakeven) < 1e-9) text = 'You are exactly at break-even: the ads paid for themselves and nothing more.';
      else if (roas > breakeven) text = 'Above break-even. After the cost of goods and the ads, the campaign left ' + money(profit) + ' of gross profit.';
      else text = 'Below break-even. After the cost of goods and the ads, the campaign lost ' + money(-profit) + '. You need ' + ratio(breakeven) + ' to cover the ads.';
      set('summary', text);
      const scale = Math.max(roas, Number.isFinite(breakeven) ? breakeven : 0) * 1.25 || 1;
      bar('roas', (roas / scale) * 100);
      bar('breakeven', Number.isFinite(breakeven) ? (breakeven / scale) * 100 : 0);
      show(roas >= breakeven ? 'ok' : 'warn');
    } catch (err) {
      const el = err.field ? field(err.field) : null;
      if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true');
      set('roas', '—'); set('breakeven', '—'); set('profit', '—');
      set('summary', err.message || 'Check your figures.');
      bar('roas', 0); bar('breakeven', 0);
      show('error');
    }
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('reset', () => setTimeout(update, 0));
  update();
}
