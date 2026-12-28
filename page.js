'use strict';
const $ = id => document.getElementById(id);
const IDS = ['cash', 'sign', 'rent', 'cheques', 'build', 'open', 'shut', 'run', 'sales'];
// The made-up cafe. Not a real place and not a price guide.
const EXAMPLE = { cash: '500,000', sign: '19,000', rent: '189,000', cheques: '4', build: '3', open: '385,000', shut: '10,000', run: '62,000', sales: '95,000' };
const aed = n => { const r = Math.round(n) + 0; return (r < 0 ? '−' : '') + Math.abs(r).toLocaleString('en-US'); };
const when = m => m === 0 ? 'on signing day' : 'in month ' + m;

function say(text, bad) { $('status').textContent = text; $('status').className = bad ? 'bad' : ''; }
function fault(id, text) {
  $(id + '-e').textContent = text || '';
  if (text) $(id).setAttribute('aria-invalid', 'true'); else $(id).removeAttribute('aria-invalid');
}

function chart(months, low) {
  const W = 720, H = 220, top = 14, foot = 24, values = months.map(x => x.left);
  const hi = Math.max(0, ...values), lo = Math.min(0, ...values), y = v => top + (hi - v) / (hi - lo || 1) * (H - top - foot);
  const step = W / months.length;
  return `<svg viewBox="0 0 ${W} ${H}">` + months.map((x, i) => {
    const a = y(Math.max(0, x.left)), b = y(Math.min(0, x.left));
    return `<rect x="${i * step + 6}" y="${a}" width="${step - 12}" height="${Math.max(1.5, b - a)}" rx="3" fill="${x.left <= -0.5 ? '#a8261c' : x === low ? '#c47a12' : '#0f4c3f'}"/>` +
      `<text x="${(i + .5) * step}" y="${H - 4}" text-anchor="middle" font-size="16" fill="#53605b">${x.m}</text>`;
  }).join('') + `<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="#53605b"/></svg>`;
}

function show(v) {
  const r = LeaseCheck.check(v), low = r.low.left, notes = [];
  const bad = !!r.firstBelow, afterBad = !bad && r.afterNextCheque <= -0.5, losing = v.build < 12 && r.openMonth <= -0.5;
  $('answer').className = bad || afterBad || losing ? 'bad' : '';
  $('answer').textContent = bad
    ? `With these numbers your cash runs out ${when(r.firstBelow.m)}. At the worst point, ${when(r.low.m)}, AED ${aed(-low)} is missing.`
    : `With these numbers your cash stays at or above zero for 12 months. It is lowest ${when(r.low.m)}: AED ${aed(low)} left.` + (losing ? ' But every open month loses money.' : afterBad ? ' But it does not cover the next rent cheque.' : '');
  const month = v.run + v.rent / 12;
  if (!bad && low < 3 * month) notes.push(`The lowest point is less than three normal months of costs and rent (AED ${aed(3 * month)}). A late permit or a slow start could use it up.`);
  if (v.build === 12) notes.push('You do not open within these 12 months, so no money comes in.');
  else notes.push(losing
    ? `Each open month loses AED ${aed(-r.openMonth)}, counting one month of rent. More starting cash does not fix that.`
    : `Each open month brings AED ${aed(r.openMonth)} more than its costs and one month of rent.`);
  notes.push(`The first cheque of year 2 comes right after month 12. At the same rent it is AED ${aed(r.cheque)}, and ` +
    (r.afterNextCheque <= -0.5 ? `AED ${aed(-r.afterNextCheque)} is missing after it.` : `AED ${aed(r.afterNextCheque)} is left after it.`));
  if (v.open === 0) notes.push('You wrote 0 for the costs before opening. Even a ready cafe usually needs a licence and first stock.');
  if (!bad) notes.push('This is not a yes. Try it again with lower sales and one more building month.');
  $('notes').replaceChildren(...notes.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  $('chart').innerHTML = chart(r.months, r.low); // numbers only, no text from the form
  $('rows').innerHTML = r.months.map(x => `<tr${x === r.low ? ' class="low"' : ''}><th scope="row">${x.m}<span class="stage"> · ${x.stage}</span></th><td>${aed(x.into)}</td><td>${aed(x.rent)}</td><td>${aed(x.other)}</td><td${x.left <= -0.5 ? ' class="neg"' : ''}>${aed(x.left)}</td></tr>`).join('');
  $('result').hidden = false;
}

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const r = LeaseCheck.read(Object.fromEntries(IDS.map(id => [id, $(id).value])));
  for (const id of IDS) fault(id, r.errors[id]);
  if (!r.ok) {
    const n = Object.keys(r.errors).length;
    $('result').hidden = true;
    say(`No answer yet. ${n === 1 ? 'One field needs' : n + ' fields need'} your attention, marked in red.`, true);
    $(IDS.find(id => r.errors[id])).focus();
    return;
  }
  say('');
  show(r.values);
  $('result').focus({ preventScroll: true });
  $('result').scrollIntoView({ block: 'start' });
});
// An old answer must never stand beside new numbers.
$('form').addEventListener('input', e => {
  if (IDS.includes(e.target.id)) fault(e.target.id, '');
  if (!$('result').hidden) { $('result').hidden = true; say('You changed a number. Press “Show my cash by month” again.'); }
  else say('');
});
$('example').addEventListener('click', () => {
  for (const id of IDS) { $(id).value = EXAMPLE[id]; fault(id, ''); }
  $('result').hidden = true;
  say('Filled in with a made-up cafe. Change any number, then press “Show my cash by month”.');
});
