export const title = 'Marketing Stack Builder: Plan a Lead Workflow | Umair Q.';

export const description = 'Pick your business type, lead sources, CRM and team, and get a step-by-step lead workflow with alternatives, caveats and guides you can copy or save.';

export const heading = 'Marketing stack builder';

export const intro = 'Tell it how you sell and where enquiries come from, and it lays out the workflow I would build, from the first click to the report.';

export const body = `<h2>How the plan is built</h2>
<p>A lead workflow starts when someone makes an enquiry and ends when you can see what became of it. In between, somebody needs to check the record, qualify the enquiry, assign it, follow up and notice if a step fails.</p>
<p>For a small team that quotes by phone, the handoff might be a reminder for the person who took the call. A larger team taking orders online may need routing rules and an order ID instead.</p><p>The plan explains how your answers affect each step, what else might work and how to test your choice.</p>
<h2>What it won’t do</h2>
<p>The plan leaves out prices and subscription tiers. Before relying on a connection between two products, check that your plans support it and follow one test enquiry all the way through. Your choices stay in this browser.</p>
<h2>An illustrative example</h2>
<p>Imagine a three-person installation firm that uses HighLevel. The team wants to know whether more customers come from its website, its Meta lead ads or phone calls.</p><p>The website form saves campaign tags and click IDs. The team tests the Meta form connection and gives whoever answers the phone a list of sources to choose from.</p><p>Once the team agrees on what counts as a qualified enquiry, it can assign each one to a person, give each quote a follow-up date and count won deals by source.</p>
<h2>Where to go next</h2>
<p>Most of these plans depend on the source surviving the form. <a href="/articles/utm-gclid-form-tracking/">How to keep UTM tags and GCLID through a form into your CRM</a> covers that step in detail, and <a href="/ga4-leads-not-matching-crm/">the GA4 and CRM guide</a> explains why the two sets of numbers rarely agree.</p>`;

export const markup = `<form class="widget-form" novalidate>
<label>How do you sell?
<select name="business">
<option value="quotes" selected>Quotes for a job or project (trades, installers, agencies)</option>
<option value="appointments">Booked appointments (clinics, consultants, studios)</option>
<option value="shop">Online shop</option>
<option value="b2b">B2B with a longer sales cycle</option>
</select></label>
<fieldset>
<legend>Where do enquiries come from?</legend>
<label><input type="checkbox" name="sources" value="form" checked> Website form</label>
<label><input type="checkbox" name="sources" value="meta" checked> Meta lead ads (forms inside Facebook or Instagram)</label>
<label><input type="checkbox" name="sources" value="google"> Google Ads to a landing page</label>
<label><input type="checkbox" name="sources" value="phone"> Phone calls</label>
<label><input type="checkbox" name="sources" value="referral"> Referrals and direct email</label>
</fieldset>
<label>Which CRM do you use?
<select name="crm">
<option value="none">None yet (inbox or spreadsheet)</option>
<option value="highlevel" selected>HighLevel</option>
<option value="hubspot">HubSpot</option>
<option value="pipedrive">Pipedrive</option>
<option value="other">Another CRM</option>
</select></label>
<label>Who handles leads?
<select name="team">
<option value="solo">Just me</option>
<option value="small" selected>Two to five people sharing leads</option>
<option value="split">Separate marketing and sales people</option>
</select></label>
<label>How do you connect tools today?
<select name="glue">
<option value="native" selected>The CRM’s own automations</option>
<option value="zapier">Zapier</option>
<option value="make">Make</option>
<option value="unsure">Not sure yet</option>
</select></label>
<label>What do you most want to learn?
<select name="goal">
<option value="enquiries">Which sources bring enquiries</option>
<option value="sales" selected>Which sources bring sales</option>
<option value="ads">Send sales back to the ad platforms so they optimise for them</option>
</select></label>
<p><button type="submit">Build my workflow</button> <button type="reset">Reset choices</button></p>
</form>
<div class="widget-result" aria-live="polite">
<output name="summary">Choose your setup, then build your workflow.</output>
<div data-detail></div>
</div>`;

export function mount(root) {
  const form = root.querySelector('.widget-form');
  const result = root.querySelector('.widget-result');
  if (!form || !result) return;
  const out = result.querySelector('output');
  const detail = result.querySelector('[data-detail]');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let plainText = '';

  const names = {
    business: { quotes: 'a quote-based business', appointments: 'an appointment-based business', shop: 'an online shop', b2b: 'a B2B business' },
    crm: { none: 'no CRM yet', highlevel: 'HighLevel', hubspot: 'HubSpot', pipedrive: 'Pipedrive', other: 'your CRM' },
    glue: { native: 'the CRM’s own automations', zapier: 'Zapier', make: 'Make', unsure: 'whichever connector you choose' },
    sources: { form: 'website form', meta: 'Meta lead ads', google: 'Google Ads', phone: 'phone calls', referral: 'referrals' }
  };
  const link = (path, text) => ({ path, text });

  function read() {
    const v = k => (form.elements[k] && form.elements[k].value) || '';
    const sources = Array.from(form.querySelectorAll('input[name="sources"]:checked')).map(i => i.value);
    return { business: v('business'), crm: v('crm'), team: v('team'), glue: v('glue'), goal: v('goal'), sources };
  }

  function build(c) {
    const crmName = c.crm === 'none' ? 'the CRM you choose' : names.crm[c.crm];
    const connector = c.glue === 'native' ? `${crmName}’s own workflows` : names.glue[c.glue];
    const steps = [];

    // 1. Capture
    const cap = [];
    if (c.sources.includes('form')) cap.push('Website form: add hidden fields for utm_source, utm_medium, utm_campaign and the click ID, and map each one to a contact field.');
    if (c.sources.includes('google')) cap.push('Google Ads: keep auto-tagging on so the landing page URL carries a GCLID, and store it in the same hidden field.');
    if (c.sources.includes('meta')) cap.push(`Meta lead ads: connect the lead form to ${crmName}${c.glue === 'native' ? ' directly if it offers that' : ' through ' + names.glue[c.glue]}, and map the campaign and form name to source fields.`);
    if (c.sources.includes('phone')) cap.push('Phone calls: whoever answers creates the contact during the call, with a required source dropdown. Call tracking numbers are an option if the volume justifies them.');
    if (c.sources.includes('referral')) cap.push('Referrals and email: create the contact by hand or from a forwarded email, and record who referred them.');
    if (!cap.length) cap.push('Pick at least one source above. Until you know where enquiries arrive, nothing downstream can be relied on.');
    steps.push({
      name: 'Capture every enquiry with its source',
      setup: cap,
      alt: c.sources.includes('meta') ? 'Send Meta lead ad traffic to your own landing page instead. You lose some convenience for the visitor but keep one form and one tracking setup.' : 'If hidden fields are hard on your form builder, store the full landing page URL in one field and split it out later.',
      caveat: c.sources.includes('meta') ? 'Lead ad connections fail quietly when a page role, permission or form changes. Submit a test lead each time you change the form and confirm it arrives.' : 'Test with a real tagged link and check the contact record, not just the form’s thank-you page.',
      guide: c.sources.includes('meta') ? link('/articles/facebook-leads-not-syncing-highlevel/', 'Why Facebook leads aren’t showing up in GoHighLevel or Zapier') : link('/articles/utm-gclid-form-tracking/', 'How to keep UTM tags and GCLID through a form into your CRM')
    });

    // 2. Record
    steps.push({
      name: 'Keep one record per person',
      setup: c.crm === 'none'
        ? ['Choose a CRM before adding more sources. A shared inbox or spreadsheet can’t assign owners, set due dates or keep history together.', 'Whatever you pick, decide that email is the main identifier and phone the backup.']
        : [`In ${crmName}, set email as the main identifier and phone as the backup, and turn on whatever duplicate matching it offers.`, 'Make sure every capture route updates an existing contact instead of always creating a new one.'],
      alt: c.crm === 'none' ? 'If a CRM feels too big right now, a spreadsheet with one row per person and a fixed source column is a stopgap, not a system.' : 'If duplicates already exist, merge in small batches and check which record holds the deal before merging.',
      caveat: 'Matching rules differ between CRMs and between import, form and API routes. Test each route with an email that already exists.',
      guide: link('/articles/highlevel-duplicate-contacts/', 'Why GoHighLevel creates duplicate contacts, and how to merge them safely')
    });

    // 3. Qualify
    const qualSetup = {
      quotes: 'Qualified means they have given a job type, a location you cover and a rough timeframe.',
      appointments: 'Qualified means they have booked, or replied asking to book.',
      shop: 'For a shop, most contacts are subscribers. Qualified means they have bought, or added to basket and given an email.',
      b2b: 'Qualified means a named role at a company that fits, plus a stated need or a booked call.'
    }[c.business];
    steps.push({
      name: 'Write down what qualified means',
      setup: ['Write one sentence based on something the CRM records. For example: ' + qualSetup, 'Use that sentence as the only trigger that moves a contact to the next stage.'],
      alt: 'If the team can’t agree yet, tag every enquiry by hand for two weeks, then write the rule from what you see.',
      caveat: '“Feels warm” can’t be automated. If the rule needs judgement, make a person apply the tag and automate everything after it.',
      guide: link('/articles/define-a-qualified-enquiry/', 'Decide what a qualified enquiry is before the campaign launches')
    });

    // 4. Handoff
    const handoff = {
      solo: [`When the qualified rule fires, ${connector} creates an opportunity and a task for you, due within the time you would promise a customer.`, 'Send yourself a notification only for qualified enquiries, so the alerts stay worth reading.'],
      small: [`When the qualified rule fires, ${connector} creates an opportunity and assigns it, either by rotation or by source or area.`, 'Each opportunity gets a named owner and a due task. Unassigned opportunities show up in one shared view.'],
      split: [`Marketing owns the contact until the qualified rule fires. Then ${connector} creates the opportunity, copies what they asked, where they came from and what has been said, and gives a named salesperson a due task.`, 'Sales can send a contact back with a reason, so marketing learns which leads were wrong.']
    }[c.team];
    steps.push({
      name: 'Give every qualified enquiry an owner',
      setup: handoff,
      alt: 'If enquiries are long or mixed, an AI triage step can sort them and draft a first reply, with a person approving before anything is sent.',
      caveat: 'Automations usually fire only on new events after they are published. Contacts that were already qualified need moving by hand.',
      guide: c.team === 'split' ? link('/articles/crm-handoff-marketing-to-sales/', 'How to hand off leads from marketing to sales in your CRM') : link('/articles/ai-agent-enquiry-triage/', 'A practical AI agent that sorts enquiries and drafts the first reply')
    });

    // 5. Follow up
    const follow = {
      quotes: { setup: ['Moving a deal to the quote stage requires a next-step date.', 'A weekly view lists quotes with no activity for 14 days, and the owner either follows up or closes them with a reason.'], alt: 'Send an automatic check-in after a set number of days, but stop it as soon as the person replies.', guide: link('/articles/find-unfollowed-quotes-in-crm/', 'How to find every quote nobody followed up in your CRM') },
      appointments: { setup: ['Every booking sends a confirmation that says what to bring or prepare, plus one reminder before the slot.', 'No-shows get a task for a person to rebook, rather than another automatic message.'], alt: 'If most enquiries never book, add a short sequence that answers the common questions behind the enquiry.', guide: link('/articles/welcome-email-that-answers-the-signup/', 'The welcome email should answer why they signed up') },
      shop: { setup: ['New subscribers get a welcome email that answers why they signed up.', 'Abandoned baskets and first purchases each get one short, specific follow-up.'], alt: 'If your list is small, send a monthly email by hand instead of building sequences.', guide: link('/articles/welcome-email-that-answers-the-signup/', 'The welcome email should answer why they signed up') },
      b2b: { setup: ['After a call, the owner logs the next step and its date before closing the task.', 'A short sequence of personal emails runs only until the person replies, then hands back to the owner.'], alt: 'For named accounts, a manual task list often works better than any sequence.', guide: link('/articles/follow-up-a-quiet-quote/', 'What to say to a quote that went quiet') }
    }[c.business];
    steps.push({ name: 'Follow up until there is an answer', setup: follow.setup, alt: follow.alt, caveat: 'Every automatic message needs a stop condition: a reply, a booking or a stage change. Check it fires before switching the sequence on.', guide: follow.guide });

    // 6. Failures
    const failSetup = {
      native: [`Check ${crmName}’s workflow history weekly for errors, and send failure alerts, if it offers them, to someone who will act.`],
      zapier: ['Turn on Zapier’s error notifications and route them to a person, not a shared inbox nobody reads.', 'Before replaying a failed run, check whether an earlier step already sent a message.'],
      make: ['Add error handling to each scenario that sends a message, and route failure alerts to a person.', 'Before rerunning, check whether an earlier module already sent a message.'],
      unsure: ['Start with the CRM’s own automations for anything inside the CRM, and add a connector only for tools it can’t reach.', 'Whichever you choose, decide now who receives failure alerts.']
    }[c.glue];
    steps.push({
      name: 'Notice when the plumbing breaks',
      setup: failSetup,
      alt: 'Once a week, compare the count of enquiries in each source tool with the count in the CRM. A gap tells you something failed even if no alert fired.',
      caveat: 'Replaying a failed run can resend messages that already went out. Make message steps check for a sent flag first.',
      guide: link('/articles/replay-failed-zap/', 'How to replay a failed Zap without sending a duplicate follow-up')
    });

    // 7. Report
    const report = {
      enquiries: { setup: ['Count enquiries and qualified enquiries by source each month, using CRM fields only.'], alt: 'If you need daily numbers, a simple dashboard that reads the CRM is enough. You don’t need a BI tool yet.', guide: link('/articles/internal-lead-dashboard/', 'How to build a simple lead dashboard from CRM data') },
      sales: { setup: ['Mark won and lost deals with a reason, then count won deals by the source captured in step 1.', 'Expect these numbers to differ from GA4. The CRM is the record of sales, and GA4 is a sample of sessions.'], alt: 'If sales happen offline, add a required “won” stage that the owner sets the day the job is confirmed.', guide: link('/ga4-leads-not-matching-crm/', 'Why GA4 leads don’t match your CRM') },
      ads: { setup: ['Get steps 1 and 7 working first: click IDs on every contact, and stages that reflect real sales.', `Then send qualified and won stages back to Meta and Google from ${crmName}, using a built-in option if it has one or ${c.glue === 'native' || c.glue === 'unsure' ? 'a connector' : names.glue[c.glue]} if not.`], alt: 'If that isn’t possible yet, upload offline conversions by hand from a CRM export on a fixed day each week.', guide: link('/articles/highlevel-offline-conversions/', 'How to send GoHighLevel lead stages to Meta and Google Ads') }
    }[c.goal];
    steps.push({
      name: 'Report what enquiries turned into',
      setup: report.setup,
      alt: report.alt,
      caveat: c.goal === 'ads' ? 'Ad platforms match on click IDs and contact details within time limits. Check each platform’s current requirements before relying on the numbers.' : 'A report is only as good as the source field from step 1. Check ten contacts before trusting a chart.',
      guide: report.guide
    });

    return steps;
  }

  function render() {
    const c = read();
    const steps = build(c);
    const srcList = c.sources.map(s => names.sources[s]);
    const srcText = srcList.length ? 'leads from ' + (srcList.length > 1 ? srcList.slice(0, -1).join(', ') + ' and ' + srcList[srcList.length - 1] : srcList[0]) : 'no lead sources selected yet';
    const crmText = c.crm === 'none' ? 'no CRM yet' : names.crm[c.crm];
    const summary = `A ${steps.length}-step workflow for ${names.business[c.business]} using ${crmText}, with ${srcText}.`;
    out.value = summary;
    out.textContent = summary;

    const warnings = [];
    if (c.crm === 'none') warnings.push('Pick a CRM before building anything else. Most of the steps below need one.');
    if (!c.sources.length) warnings.push('No lead sources are selected, so the capture step is empty.');
    if (c.goal === 'ads' && !c.sources.some(s => s === 'meta' || s === 'google')) warnings.push('You want to send results to ad platforms, but neither Meta nor Google Ads is selected as a source.');
    if (c.glue !== 'native' && c.glue !== 'unsure' && c.crm !== 'none') warnings.push(`Using ${names.glue[c.glue]} alongside ${crmText} means two places to check for failures. Keep anything that stays inside the CRM in the CRM.`);

    let html = '';
    if (warnings.length) html += '<h3>Before you build</h3><ul>' + warnings.map(w => `<li data-state="gap">${esc(w)}</li>`).join('') + '</ul>';
    html += '<h3>Your workflow</h3><ol>';
    for (const s of steps) {
      html += `<li><strong>${esc(s.name)}</strong><ul>${s.setup.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` +
        `<p><em>Alternative:</em> ${esc(s.alt)}</p><p><em>Caveat:</em> ${esc(s.caveat)}</p>` +
        `<p><a href="${s.guide.path}">${esc(s.guide.text)}</a></p></li>`;
    }
    html += '</ol>';
    html += '<p>Where a step depends on two tools connecting, confirm it in each tool’s current help pages and send a test lead through before relying on it.</p>';
    html += '<p><button type="button" data-copy>Copy workflow</button> <button type="button" data-save>Save as text file</button> <span data-status role="status"></span></p>';
    detail.innerHTML = html;

    const lines = ['Lead workflow plan', '', summary, ''];
    if (warnings.length) { lines.push('Before you build:'); warnings.forEach(w => lines.push('- ' + w)); lines.push(''); }
    steps.forEach((s, i) => {
      lines.push(`${i + 1}. ${s.name}`);
      s.setup.forEach(x => lines.push('   - ' + x));
      lines.push('   Alternative: ' + s.alt, '   Caveat: ' + s.caveat, `   Guide: ${s.guide.text} ${location.origin}${s.guide.path}`, '');
    });
    lines.push('Confirm any tool-to-tool connection in current help pages and send a test lead before relying on it.');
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
    status(done ? 'Workflow copied.' : 'Copy didn’t work here. Use “Save as text file” instead.');
  }

  detail.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-copy')) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(plainText).then(() => status('Workflow copied.'), copyFallback);
      } else copyFallback();
    }
    if (btn.hasAttribute('data-save')) {
      const url = URL.createObjectURL(new Blob([plainText], { type: 'text/plain' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lead-workflow-plan.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status('Workflow saved as lead-workflow-plan.txt.');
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
