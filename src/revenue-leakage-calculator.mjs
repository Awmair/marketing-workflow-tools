export const title = 'Revenue leakage calculator for leads and quotes | Umair Q.';

export const description = 'Price the enquiries nobody contacted and the quotes nobody chased, using your own close rates and average sale, to see what the gaps could be worth.';

export const heading = 'Revenue leakage calculator';

export const intro = 'Count the enquiries nobody contacted and the quotes nobody chased, then price them with your own close rates to see roughly what those gaps could be worth.';

export const body = `<h2>How does the calculator estimate leakage?</h2>
<p>It looks at two places where enquiries drop out without anyone deciding to let them go: enquiries that never got a reply, and quotes that went out and were never followed up.</p>
<ul>
<li><strong>Uncontacted enquiries</strong> × your enquiry-to-sale rate × your average sale value.</li>
<li><strong>Stalled quotes</strong> × your quote win rate × your average sale value.</li>
</ul>
<p>The two are added together to give a value at risk for the period you counted. The calculator also shows what share of enquiries got no reply.</p>
<p>Both rates should come from your own records, measured on enquiries and quotes that were followed up properly. The calculator has no built-in rates and makes no assumption about how quickly a lead goes cold.</p>
<h2>What the number does and doesn't mean</h2>
<ul>
<li><strong>The estimate depends on your close rates.</strong> It assumes the missed enquiries would have closed at the same rate as the ones you handled. Some went quiet because they were never a good fit, so the real figure is probably lower.</li>
<li><strong>Don't count anything twice.</strong> An enquiry that never got a reply can't also have a stalled quote. Count each one in one place only.</li>
<li><strong>Use one period.</strong> Take every count from the same stretch of time, such as last month, so the total refers to one stretch.</li>
<li><strong>It ignores timing.</strong> Following up a quote today won't recover the full amount if the buyer already chose someone else.</li>
</ul>
<h2>Worked example (illustrative)</h2>
<p>In this example, the numbers are made up. Of 120 enquiries, 18 went unanswered and 10 quotes received no follow-up. The business usually converts 15% of the enquiries it answers and wins 30% of the quotes it follows up. Its average sale is 1,500.</p>
<ul>
<li>Uncontacted: 18 × 0.15 × 1,500 = 4,050.</li>
<li>Stalled quotes: 10 × 0.30 × 1,500 = 4,500.</li>
<li>Value at risk: 8,550, with 15% of enquiries getting no reply.</li>
</ul>
<p>The quotes are the quicker fix here. They are fewer, they belong to people who already asked for a price, and each one is worth more.</p>
<h2>How do you find these numbers in a CRM?</h2>
<p>Most CRMs can produce both counts from fields they already record. <a href="/articles/find-unfollowed-quotes-in-crm/">Find quotes nobody followed up in your CRM</a> shows how to build the stalled-quote list as a saved filter. Once you have the list, <a href="/articles/follow-up-a-quiet-quote/">what to say to a quote that went quiet</a> covers the follow-ups themselves.</p>`;

export const markup = `<form class="widget-form" novalidate>
<fieldset>
<legend>Enquiries</legend>
<label>Enquiries in the period
<input name="enquiries" type="text" inputmode="numeric" autocomplete="off" value="120" required>
</label>
<label>Enquiries that never got a reply
<input name="uncontacted" type="text" inputmode="numeric" autocomplete="off" value="18" required>
</label>
<label>Your enquiry-to-sale rate (%)
<input name="leadRate" type="text" inputmode="decimal" autocomplete="off" value="15" required>
</label>
</fieldset>
<fieldset>
<legend>Quotes</legend>
<label>Quotes with no follow-up
<input name="stalled" type="text" inputmode="numeric" autocomplete="off" value="10" required>
</label>
<label>Your win rate on quotes you chase (%)
<input name="quoteRate" type="text" inputmode="decimal" autocomplete="off" value="30" required>
</label>
</fieldset>
<label>Average sale value
<input name="value" type="text" inputmode="decimal" autocomplete="off" value="1500" required>
</label>
<p class="widget-note">Take every count from the same period and every rate from your own records. Your figures stay in this page and are never sent anywhere.</p>
<div class="widget-actions">
<button type="submit">Calculate</button>
<button type="reset">Reset</button>
</div>
<div class="widget-result" aria-live="polite">
<p class="widget-primary">Value at risk <output name="total" data-out="total">—</output></p>
<p data-out="summary">Enter your figures to see the result.</p>
<dl class="widget-figures">
<div><dt>From uncontacted enquiries</dt><dd data-out="leads">—</dd></div>
<div><dt>From stalled quotes</dt><dd data-out="quotes">—</dd></div>
<div><dt>Enquiries with no reply</dt><dd data-out="share">—</dd></div>
</dl>
<div class="widget-meters" aria-hidden="true">
<div class="widget-meter-row"><span>Uncontacted enquiries</span><div class="widget-meter"><span data-bar="leads"></span></div></div>
<div class="widget-meter-row"><span>Stalled quotes</span><div class="widget-meter"><span data-bar="quotes"></span></div></div>
</div>
</div>
</form>`;

export function mount(root) {
  if (!root || typeof root.querySelector !== 'function') return;
  const form = root.querySelector('form.widget-form');
  if (!form) return;
  const MAX = 1e12;
  const NAMES = ['enquiries', 'uncontacted', 'leadRate', 'stalled', 'quoteRate', 'value'];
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
    if (pct && !o.percent) throw fail(name, label + ' is a count or amount, not a percentage.');
    if (v < 0) throw fail(name, label + ' cannot be negative.');
    if (o.percent && v > 100) throw fail(name, label + ' cannot be more than 100%.');
    if (o.whole && !Number.isInteger(v)) throw fail(name, label + ' must be a whole number.');
    return v;
  };
  const fmt = (v, d) => (Object.is(v, -0) ? 0 : v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (v) => { const r = Math.sign(v) * Math.round(Math.abs(v) * 100) / 100; return fmt(r, Number.isInteger(r) ? 0 : 2); };
  const pct = (v) => { const r = Math.round(v * 10) / 10; return fmt(r, Number.isInteger(r) ? 0 : 1) + '%'; };
  const show = (state) => { const r = q('.widget-result'); if (r && r.setAttribute) r.setAttribute('data-state', state); };

  const update = () => {
    NAMES.forEach((n) => { const el = field(n); if (el && el.removeAttribute) el.removeAttribute('aria-invalid'); });
    try {
      const enquiries = read('enquiries', 'Enquiries in the period', { whole: true });
      const uncontacted = read('uncontacted', 'Enquiries that never got a reply', { whole: true });
      const leadRate = read('leadRate', 'Enquiry-to-sale rate', { percent: true }) / 100;
      const stalled = read('stalled', 'Quotes with no follow-up', { whole: true });
      const quoteRate = read('quoteRate', 'Quote win rate', { percent: true }) / 100;
      const value = read('value', 'Average sale value', {});
      if (uncontacted > enquiries) throw fail('uncontacted', 'Enquiries with no reply cannot be more than total enquiries.');
      const leads = uncontacted * leadRate * value;
      const quotes = stalled * quoteRate * value;
      const total = leads + quotes;
      if (!Number.isFinite(total) || total > 1e15) throw fail('value', 'These figures are too large to calculate reliably.');
      set('total', money(total));
      set('leads', money(leads));
      set('quotes', money(quotes));
      set('share', enquiries > 0 ? pct((uncontacted / enquiries) * 100) : 'No enquiries entered');
      let text;
      if (total === 0) {
        text = (uncontacted + stalled === 0)
          ? 'Nothing is leaking on these figures: every enquiry got a reply and every quote was chased.'
          : 'A rate or sale value of zero means these gaps carry no value on your figures.';
      } else {
        const bigger = quotes > leads ? 'stalled quotes' : quotes < leads ? 'uncontacted enquiries' : null;
        text = 'Up to ' + money(total) + ' in sales could be sitting in these gaps, if they closed at your usual rates.' +
          (bigger ? ' Most of it is in ' + bigger + '.' : ' It is split evenly between the two.');
      }
      set('summary', text);
      bar('leads', total > 0 ? (leads / total) * 100 : 0);
      bar('quotes', total > 0 ? (quotes / total) * 100 : 0);
      show(total > 0 ? 'warn' : 'ok');
    } catch (err) {
      const el = err.field ? field(err.field) : null;
      if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true');
      ['total', 'leads', 'quotes', 'share'].forEach((n) => set(n, '—'));
      set('summary', err.message || 'Check your figures.');
      bar('leads', 0); bar('quotes', 0);
      show('error');
    }
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('reset', () => setTimeout(update, 0));
  update();
}
