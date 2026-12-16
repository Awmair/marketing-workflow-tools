export const title = 'Lead response time calculator | Umair Q.';

export const description = 'Paste how long each enquiry waited for a first reply, or when it arrived and was answered, to see the median wait and how many met your target.';

export const heading = 'Lead response time calculator';

export const intro = 'Paste how long each enquiry waited for a first reply, or the times it arrived and was answered, and see how many met the target you set.';

export const body = `<h2>How does the calculator measure response time?</h2>
<p>Each line is one enquiry. You can enter the wait directly, as minutes (<code>45</code>), hours and minutes (<code>1:30</code>) or words (<code>2h 15m</code>, <code>1d 4h</code>). Or you can switch to timestamps and paste when the enquiry arrived and when the first reply went out, such as <code>2026-12-01 09:00, 2026-12-01 09:40</code>.</p>
<p>The calculator then reports:</p>
<ul>
<li><strong>Within target:</strong> the share of enquiries answered in your target time or less.</li>
<li><strong>Median wait:</strong> the middle value once the waits are sorted, so one very slow reply doesn't drag it around.</li>
<li><strong>Average and slowest wait:</strong> the average shows how much the slow replies cost you overall, and the slowest shows the worst case.</li>
</ul>
<p>The target is yours to set. The default is a placeholder, not a recommendation. Pick the time you have promised customers, or the time your team can actually keep.</p>
<h2>What it can't tell you</h2>
<ul>
<li><strong>It counts clock time.</strong> An enquiry that arrives on Friday evening and gets a reply on Monday morning counts the whole weekend. If you only promise replies in business hours, take out the closed hours first.</li>
<li><strong>Use one time zone.</strong> Both timestamps on a line must be in the same zone. Times are read as written, and a clock change between the two times can make one line out by an hour.</li>
<li><strong>Count the first real reply.</strong> An autoresponder is not a reply. Use the first message a person sent, or the first call that connected.</li>
<li><strong>It doesn't say what speed is worth.</strong> It measures your replies against your own target. It makes no claim about how quickly enquiries go cold.</li>
</ul>
<p>Paste times only. Leave out names, email addresses and phone numbers, because the calculator doesn't need them. Nothing you paste leaves this page.</p>
<h2>Worked example (illustrative)</h2>
<p>These figures are made up to show the arithmetic. Six enquiries waited 12 minutes, 35 minutes, 50 minutes, 1 hour 15 minutes, 2 hours 20 minutes and 20 minutes. The target is 60 minutes.</p>
<ul>
<li>Four of the six were answered within 60 minutes, so 67% met the target.</li>
<li>Sorted, the waits are 12, 20, 35, 50, 75 and 140 minutes. The median is halfway between 35 and 50, which is 42.5 minutes.</li>
<li>The average is 55.3 minutes, and the slowest wait was 2 hours 20 minutes.</li>
</ul>
<p>The median is under target, but a third of enquiries still waited too long, and the slowest waited more than twice the target. The average sits above the median because of those two slow replies, so they are the ones to look into.</p>
<h2>How can you get the timestamps?</h2>
<p>Most CRMs record when a contact was created and when the first outbound message or call was logged. Paste only the two columns of timestamps.</p><p>If enquiries wait because nobody owns them yet, <a href="/articles/crm-handoff-marketing-to-sales/">hand off leads from marketing to sales in a CRM</a> covers assigning each one as it arrives. <a href="/articles/ai-agent-enquiry-triage/">An AI agent that drafts lead replies for review</a> shows one way to have a reply ready before anyone opens the enquiry.</p>`;

export const markup = `<form class="widget-form" novalidate>
<label>What are you pasting?
<select name="mode">
<option value="elapsed" selected>How long each enquiry waited</option>
<option value="stamps">When each enquiry arrived and was answered</option>
</select>
</label>
<label data-mode="elapsed">Waits, one per line (minutes, 1:30 or 2h 15m)
<textarea name="elapsed" rows="7" spellcheck="false" autocomplete="off">12
35
50
1:15
2h 20m
20</textarea>
</label>
<label data-mode="stamps" hidden>Arrived and first reply, one pair per line (YYYY-MM-DD HH:MM)
<textarea name="stamps" rows="7" spellcheck="false" autocomplete="off">2026-12-01 09:00, 2026-12-01 09:12
2026-12-01 10:30, 2026-12-01 11:05
2026-12-01 16:45, 2026-12-02 08:30</textarea>
</label>
<label>Target first-reply time (minutes)
<input name="target" type="text" inputmode="decimal" autocomplete="off" value="60" required>
</label>
<p class="widget-note">Paste times only, without names or contact details. Nothing you enter leaves this page.</p>
<div class="widget-actions">
<button type="submit">Calculate</button>
<button type="reset">Reset</button>
</div>
<div class="widget-result" aria-live="polite">
<p class="widget-primary">Within target <output name="within" data-out="within">—</output></p>
<p data-out="summary">Enter your times to see the result.</p>
<dl class="widget-figures">
<div><dt>Median wait</dt><dd data-out="median">—</dd></div>
<div><dt>Average wait</dt><dd data-out="mean">—</dd></div>
<div><dt>Slowest wait</dt><dd data-out="max">—</dd></div>
<div><dt>Enquiries counted</dt><dd data-out="count">—</dd></div>
</dl>
<p data-out="skipped" hidden></p>
<div class="widget-meters" aria-hidden="true">
<div class="widget-meter-row"><span>Answered within target</span><div class="widget-meter"><span data-bar="within"></span></div></div>
</div>
</div>
</form>`;

export function mount(root) {
  if (!root || typeof root.querySelector !== 'function') return;
  const form = root.querySelector('form.widget-form');
  if (!form) return;
  const MAX_MIN = 60 * 24 * 366 * 10;
  const MAX_LINES = 5000;
  const q = (s) => root.querySelector(s);
  const field = (n) => q('[name="' + n + '"]');
  const out = (n) => q('[data-out="' + n + '"]');
  const set = (n, t) => { const el = out(n); if (el) el.textContent = t; };
  const bar = (n, p) => {
    const el = q('[data-bar="' + n + '"]');
    const v = Number.isFinite(p) ? Math.max(0, Math.min(100, p)) : 0;
    if (el && el.style) el.style.width = v.toFixed(1) + '%';
  };
  const fail = (name, msg) => { const e = new Error(msg); e.field = name; return e; };
  const val = (n) => { const el = field(n); return el && el.value != null ? String(el.value) : ''; };
  const fmt = (v, d) => (Object.is(v, -0) ? 0 : v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const dur = (m) => {
    if (m < 1) return plural(Math.round(m * 60), 'second');
    if (m < 60) { const r = Math.round(m * 10) / 10; return fmt(r, Number.isInteger(r) ? 0 : 1) + ' min'; }
    let total = Math.round(m);
    const d = Math.floor(total / 1440); total -= d * 1440;
    const h = Math.floor(total / 60); const mm = total - h * 60;
    const parts = [];
    if (d) parts.push(d + 'd');
    if (h) parts.push(h + 'h');
    if (mm) parts.push(mm + 'm');
    return parts.join(' ') || '0 min';
  };

  const parseElapsed = (line) => {
    const s = line.trim().toLowerCase().replace(/,/g, '.');
    if (/^-/.test(s)) return { err: 'is negative' };
    let m;
    if (/^\d+(\.\d+)?$/.test(s)) m = Number(s);
    else if (/^\d+:\d{2}$/.test(s)) {
      const [h, mm] = s.split(':').map(Number);
      if (mm > 59) return { err: 'has more than 59 minutes' };
      m = h * 60 + mm;
    } else {
      const r = s.match(/^(?:(\d+(?:\.\d+)?)\s*d(?:ays?)?)?\s*(?:(\d+(?:\.\d+)?)\s*h(?:ours?|rs?)?)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:ins?|inutes?)?)?$/);
      if (!r || (r[1] === undefined && r[2] === undefined && r[3] === undefined)) return { err: 'is not a time' };
      m = Number(r[1] || 0) * 1440 + Number(r[2] || 0) * 60 + Number(r[3] || 0);
    }
    if (!Number.isFinite(m)) return { err: 'is not a time' };
    if (m > MAX_MIN) return { err: 'is longer than ten years' };
    return { m };
  };

  const STAMP = /(\d{4})-(\d{1,2})-(\d{1,2})(?:T|\s+)(\d{1,2}):(\d{2})(?::(\d{2}))?/g;
  const toTime = (p) => {
    const [y, mo, d, h, mi, se] = p.map((x) => (x === undefined ? 0 : Number(x)));
    if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || se > 59) return NaN;
    const t = Date.UTC(y, mo - 1, d, h, mi, se);
    const check = new Date(t);
    if (check.getUTCDate() !== d || check.getUTCMonth() !== mo - 1) return NaN;
    return t;
  };
  const parseStamps = (line) => {
    const found = [...line.matchAll(STAMP)];
    if (found.length !== 2) return { err: 'needs two date-times' };
    const a = toTime(found[0].slice(1));
    const b = toTime(found[1].slice(1));
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { err: 'has a date that does not exist' };
    const m = (b - a) / 60000;
    if (m < 0) return { err: 'has the reply before the enquiry' };
    if (m > MAX_MIN) return { err: 'is longer than ten years' };
    return { m };
  };

  const readTarget = () => {
    const raw = val('target').trim().replace(/\s+/g, '').replace(/min(ute)?s?$/i, '').replace(',', '.');
    if (raw === '') throw fail('target', 'Target is empty.');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(raw)) throw fail('target', 'Target must be a number of minutes.');
    const v = Number(raw);
    if (!Number.isFinite(v) || v > MAX_MIN) throw fail('target', 'Target is too large.');
    if (v <= 0) throw fail('target', 'Target must be more than zero minutes.');
    return v;
  };

  const show = (state) => { const r = q('.widget-result'); if (r && r.setAttribute) r.setAttribute('data-state', state); };
  const syncMode = () => {
    const mode = val('mode') === 'stamps' ? 'stamps' : 'elapsed';
    const a = q('[data-mode="elapsed"]');
    const b = q('[data-mode="stamps"]');
    if (a) a.hidden = mode !== 'elapsed';
    if (b) b.hidden = mode !== 'stamps';
    return mode;
  };

  const update = () => {
    ['target', 'elapsed', 'stamps'].forEach((n) => { const el = field(n); if (el && el.removeAttribute) el.removeAttribute('aria-invalid'); });
    const mode = syncMode();
    const skippedEl = out('skipped');
    try {
      const target = readTarget();
      const lines = val(mode).split(/\r?\n/);
      if (lines.length > MAX_LINES) throw fail(mode, 'Paste ' + MAX_LINES.toLocaleString('en-GB') + ' lines or fewer.');
      const waits = [];
      const skipped = [];
      lines.forEach((line, i) => {
        if (!line.trim() || line.trim().startsWith('#')) return;
        const r = mode === 'stamps' ? parseStamps(line) : parseElapsed(line);
        if (r.err) skipped.push('line ' + (i + 1) + ' ' + r.err);
        else waits.push(r.m);
      });
      if (skippedEl) {
        skippedEl.hidden = skipped.length === 0;
        skippedEl.textContent = skipped.length
          ? 'Skipped ' + plural(skipped.length, 'line') + ': ' + skipped.slice(0, 5).join('; ') + (skipped.length > 5 ? '; and ' + (skipped.length - 5) + ' more.' : '.')
          : '';
      }
      if (!waits.length) throw fail(mode, skipped.length ? 'None of the lines could be read. Check the format.' : 'Paste at least one response time.');
      const sorted = waits.slice().sort((x, y) => x - y);
      const n = sorted.length;
      const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      const mean = sorted.reduce((s, x) => s + x, 0) / n;
      const max = sorted[n - 1];
      const hit = sorted.filter((x) => x <= target).length;
      const share = (hit / n) * 100;
      const r = Math.round(share);
      set('within', r + '%');
      set('median', dur(median));
      set('mean', dur(mean));
      set('max', dur(max));
      set('count', String(n));
      set('summary', hit + ' of ' + n + ' enquiries got a first reply within ' + dur(target) + '. ' +
        (hit === n ? 'Every one met the target.' : (n - hit) + (n - hit === 1 ? ' enquiry' : ' enquiries') + ' waited longer, the slowest for ' + dur(max) + '.'));
      bar('within', share);
      show(hit === n ? 'ok' : 'warn');
    } catch (err) {
      const el = err.field ? field(err.field) : null;
      if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true');
      ['within', 'median', 'mean', 'max', 'count'].forEach((k) => set(k, '—'));
      set('summary', err.message || 'Check your times.');
      bar('within', 0);
      show('error');
    }
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('reset', () => setTimeout(update, 0));
  update();
}
