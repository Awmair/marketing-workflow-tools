export const title = 'CRM Health Check: Find the Weak Step in Your Pipeline | Umair Q.';

export const description = 'Answer ten questions about how enquiries move through your CRM and get an ordered list of what to check and fix first, with a plan you can copy or save.';

export const heading = 'CRM health check';

export const intro = 'Answer ten questions about what your CRM actually does today, and you will get the order I would check and fix things in.';

export const body = `<h2>How the check works</h2>
<p>The questions follow an enquiry from the first form submission to the sales report. If half your calls never become contacts, for example, the dashboard will miss those calls however carefully you build it.</p>
<p>The plan lists broken steps first, starting with the earliest one in the process. It then shows partial gaps and gives you a way to check anything you’re unsure about.</p>
<h2>What it can’t tell you</h2>
<p>The check runs in your browser and has no connection to your CRM. Before marking a step as working, look at a recent contact and check what actually happened.</p>
<h2>An illustrative example</h2>
<p>Imagine an installer whose CRM captures enquiries correctly but sometimes loses the source. Nobody follows up on quotes, and the installer hasn’t checked the automation log lately.</p><p>The first fix is to assign each open quote to someone. Source tracking comes next because it works some of the time. The plan also explains how to check the error log.</p>
<h2>Where to go next</h2>
<p>If quotes are the weak point, read <a href="/articles/find-unfollowed-quotes-in-crm/">how to find every quote nobody followed up in your CRM</a>. If the handoff is unclear, start with <a href="/articles/crm-handoff-marketing-to-sales/">how to hand off leads from marketing to sales</a>.</p>`;

export const markup = `<form class="widget-form" novalidate>
<fieldset>
<legend>For each step, pick the answer that matches what you have seen in the CRM recently.</legend>
<label>1. Every form, ad lead and phone enquiry ends up as a contact in the CRM
<select name="capture"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>2. Each person has one contact record, not several
<select name="duplicates"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>3. Each new contact keeps where it came from, such as a UTM tag, GCLID or lead source
<select name="source"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>4. The team has written down, in one sentence, what counts as a qualified enquiry
<select name="qualified"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>5. A qualified enquiry gets a named owner and a task with a due date without anyone remembering to do it
<select name="handoff"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>6. New enquiries get a first reply within the time you would promise a customer
<select name="reply"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>7. Every sent quote or proposal has a next-step date, and someone looks at the overdue ones
<select name="quotes"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>8. When an automation fails, someone is told and can rerun it without sending a duplicate message
<select name="failures"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>9. Won and lost deals are marked as such, with a reason
<select name="outcomes"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
<label>10. You can count last month’s enquiries and sales by source without rebuilding a spreadsheet
<select name="reporting"><option value="ok">Yes, I have checked recently</option><option value="partial">Mostly, with gaps I know about</option><option value="gap">No</option><option value="unknown" selected>Not sure</option></select></label>
</fieldset>
<p><button type="submit">Show my plan</button> <button type="reset">Reset answers</button></p>
</form>
<div class="widget-result" aria-live="polite">
<output name="summary">Choose your answers, then show your plan.</output>
<div data-detail></div>
</div>`;

export function mount(root) {
  const form = root.querySelector('.widget-form');
  const result = root.querySelector('.widget-result');
  if (!form || !result) return;
  const out = result.querySelector('output');
  const detail = result.querySelector('[data-detail]');

  const steps = [
    { key: 'capture', name: 'Capture', what: 'every enquiry becoming a contact',
      check: 'Pick five enquiries from last week, from your inbox, phone log and ad platform, and search for each one in the CRM.',
      fix: 'List every way an enquiry arrives. For each one, decide how it reaches the CRM: a form connection, an ad lead connection, or a person logging calls with a source field.',
      link: ['/articles/facebook-leads-not-syncing-highlevel/', 'Why Facebook leads aren’t showing up in the CRM'] },
    { key: 'duplicates', name: 'One record per person', what: 'duplicate contacts',
      check: 'Search the CRM for your ten most recent enquiries by phone number and by email. Count how many return more than one contact.',
      fix: 'Pick the field that identifies a person (usually email, then phone), turn on whatever duplicate matching your CRM offers, and merge existing duplicates in small batches after checking which record holds the deal.',
      link: ['/articles/highlevel-duplicate-contacts/', 'Why duplicate contacts appear, and how to merge them safely'] },
    { key: 'source', name: 'Source tracking', what: 'where each contact came from',
      check: 'Open ten recent contacts and note whether each one shows a campaign, UTM tag, click ID or lead source you could act on.',
      fix: 'Add hidden fields to your forms for the UTM tags and click ID, map them to contact fields, and give people who log calls a required source dropdown.',
      link: ['/articles/utm-gclid-form-tracking/', 'How to keep UTM tags and GCLID through a form into your CRM'] },
    { key: 'qualified', name: 'Qualified enquiry', what: 'a shared definition of a qualified enquiry',
      check: 'Ask two people on the team what makes an enquiry qualified, separately. Compare the answers.',
      fix: 'Write one sentence that names something the CRM records, such as a budget answer, a booked call or a tagged reply, and use it as the only trigger for the next stage.',
      link: ['/articles/define-a-qualified-enquiry/', 'Decide what a qualified enquiry is before the campaign launches'] },
    { key: 'handoff', name: 'Handoff', what: 'owners and due tasks',
      check: 'Filter open opportunities for ones with no owner or no open task. Note how many there are and how old they are.',
      fix: 'Have the qualified event create the opportunity, copy what the person asked and where they came from, and assign a named person a task due within a set time.',
      link: ['/articles/crm-handoff-marketing-to-sales/', 'How to hand off leads from marketing to sales in your CRM'] },
    { key: 'reply', name: 'First reply', what: 'how quickly new enquiries hear back',
      check: 'For last week’s enquiries, compare when each one arrived with when the first human reply went out.',
      fix: 'Send an automatic reply that answers what they asked about, then give a person a task to reply properly. If volume is high, consider a triage step that sorts and drafts, with a person approving.',
      link: ['/articles/ai-agent-enquiry-triage/', 'A practical AI agent that sorts enquiries and drafts the first reply'] },
    { key: 'quotes', name: 'Quote follow-up', what: 'quotes with no next step',
      check: 'Filter deals at the quote stage with no activity in the last 14 days and no open task.',
      fix: 'Make a next-step date required when a deal moves into the quote stage, and give someone a weekly view of overdue quotes.',
      link: ['/articles/find-unfollowed-quotes-in-crm/', 'How to find every quote nobody followed up in your CRM'] },
    { key: 'failures', name: 'Automation failures', what: 'failed automations',
      check: 'Open the error or history log in your CRM and in any connector such as Zapier or Make. Look for failures in the last 30 days and whether anyone was told.',
      fix: 'Send failure alerts to a person who will act on them, and before replaying a failed run, check whether part of it already sent a message.',
      link: ['/articles/replay-failed-zap/', 'How to replay a failed Zap without sending a duplicate follow-up'] },
    { key: 'outcomes', name: 'Won and lost', what: 'deal outcomes and reasons',
      check: 'Count deals older than 90 days that are still open. Most of these are really lost.',
      fix: 'Add a short required list of lost reasons, close out stale deals with the honest reason, and agree when an open deal should be closed as lost.',
      link: ['/articles/follow-up-a-quiet-quote/', 'What to say to a quote that went quiet'] },
    { key: 'reporting', name: 'Reporting', what: 'enquiries and sales by source',
      check: 'Try to answer “how many sales came from each source last month?” using only the CRM. Note where you get stuck.',
      fix: 'Build one simple report from CRM fields: enquiries, qualified, won, by source. Leave ad platform numbers out until the CRM numbers are trusted.',
      link: ['/articles/internal-lead-dashboard/', 'How to build a simple lead dashboard from CRM data'] }
  ];
  const labels = { ok: 'Working', partial: 'Has gaps', gap: 'Broken', unknown: 'Unchecked' };
  const marks = { ok: '✓', partial: '◐', gap: '✕', unknown: '?' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let plainText = '';

  function read() {
    return steps.map((s, i) => {
      const field = form.elements[s.key];
      const v = field && labels[field.value] ? field.value : 'unknown';
      return { ...s, n: i + 1, state: v };
    });
  }

  function render() {
    const items = read();
    const by = st => items.filter(i => i.state === st);
    const gap = by('gap'), partial = by('partial'), unknown = by('unknown'), ok = by('ok');
    const plan = [...gap, ...partial];


    let summary;
    if (ok.length === items.length) {
      summary = 'All ten steps look healthy. Recheck them each quarter with real contacts.';
    } else if (plan.length) {
      const first = plan[0];
      summary = `Start with step ${first.n}, ${first.name.toLowerCase()}: ${labels[first.state].toLowerCase()}. ` +
        `${ok.length} working, ${partial.length} with gaps, ${gap.length} broken, ${unknown.length} unchecked.`;
    } else {
      summary = `Nothing is marked broken, but ${unknown.length} step${unknown.length === 1 ? ' is' : 's are'} unchecked. Run the checks below before fixing anything.`;
    }
    out.value = summary;
    out.textContent = summary;

    let html = '';
    if (plan.length) {
      html += '<h3>Fix in this order</h3><ol>';
      for (const i of plan) {
        html += `<li data-state="${i.state}"><strong>${marks[i.state]} ${esc(i.name)}</strong> (${labels[i.state].toLowerCase()}). ${esc(i.fix)} <a href="${i.link[0]}">${esc(i.link[1])}</a></li>`;
      }
      html += '</ol>';
      if (gap.length && partial.length) html += '<p>Broken steps come before steps with gaps, and earlier steps come first, because later steps depend on their data.</p>';
    }
    if (unknown.length) {
      html += `<h3>What still needs checking</h3><p>As you verify each step in your CRM, update your answers to see which fixes take priority.</p><ul>`;
      for (const i of unknown) html += `<li data-state="unknown"><strong>? ${esc(i.name)}.</strong> ${esc(i.check)}</li>`;
      html += '</ul>';
    }
    if (ok.length && ok.length < items.length) {
      html += `<p>Working: ${ok.map(i => esc(i.name)).join(', ')}. Leave these alone for now, but recheck them after you change anything upstream.</p>`;
    }
    html += '<p><button type="button" data-copy>Copy plan</button> <button type="button" data-save>Save as text file</button> <span data-status role="status"></span></p>';
    detail.innerHTML = html;

    const lines = ['CRM health check plan', '', summary, ''];
    if (plan.length) {
      lines.push('Fix in this order:');
      plan.forEach((i, n) => lines.push(`${n + 1}. ${i.name} (${labels[i.state].toLowerCase()}): ${i.fix}`, `   Guide: ${i.link[1]} ${location.origin}${i.link[0]}`));
      lines.push('');
    }
    if (unknown.length) {
      lines.push('What still needs checking:');
      unknown.forEach(i => lines.push(`- ${i.name}: ${i.check}`));
      lines.push('');
    }
    if (ok.length) lines.push('Working: ' + ok.map(i => i.name).join(', '));
    plainText = lines.join('\n');
  }

  function status(msg) {
    const el = detail.querySelector('[data-status]');
    if (el) el.textContent = msg;
  }

  function copyFallback() {
    const ta = document.createElement('textarea');
    ta.value = plainText;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch (e) { done = false; }
    ta.remove();
    status(done ? 'Plan copied.' : 'Copy didn’t work here. Use “Save as text file” instead.');
  }

  detail.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-copy')) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(plainText).then(() => status('Plan copied.'), copyFallback);
      } else copyFallback();
    }
    if (btn.hasAttribute('data-save')) {
      const url = URL.createObjectURL(new Blob([plainText], { type: 'text/plain' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'crm-health-check-plan.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status('Plan saved as crm-health-check-plan.txt.');
    }
  });

  form.addEventListener('change', render);
  form.addEventListener('submit', e => {
    e.preventDefault();
    render();
    const h = detail.querySelector('h3');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  });
  form.addEventListener('reset', () => setTimeout(render, 0));
  render();
}
