const GOAL = 50;
// stage: open (collecting votes), council, next, trial, kept, dropped
const START = {
  phase: 'last', mine: '', n: 100, say: '',
  ideas: [
    {id:1, t:'Library open until 4 pm', stage:'trial', unit:'stayed in the library after class', days:[8,11,10,15,14,21,24,23,30,34], keep:132, drop:71},
    {id:2, t:'Seniors help with maths at lunch', stage:'next', votes:63, unit:'came for maths help', days:[6,9,13,12,17,19,18,25,27,29], keep:158, drop:39},
    {id:3, t:'Canteen prices on the wall', stage:'council', votes:57, unit:'checked the price list', days:[22,26,24,28,31,29,33,30,35,36], keep:171, drop:22},
    {id:4, t:'Girls’ cricket on Tuesdays and Thursdays', stage:'open', votes:49, unit:'came to play', days:[0,12,0,16,0,0,21,0,26,0], keep:119, drop:58},
    {id:5, t:'A shelf for second-hand uniforms', stage:'open', votes:38},
    {id:6, t:'No homework over long weekends', stage:'open', votes:31},
    {id:7, t:'One notice board for all clubs', stage:'open', votes:17},
    {id:8, t:'Quiet room at lunch', stage:'kept', note:'Room 12 is now quiet every lunch break.', keep:141, drop:52},
    {id:9, t:'Music at break', stage:'dropped', note:'Most students said it was too loud to talk.', keep:74, drop:126},
    {id:10, t:'Water bottles allowed in class', stage:'kept', note:'Bottles are now allowed in every class.', keep:187, drop:18}
  ]};
let S;
const $ = id => document.getElementById(id);
const fresh = () => JSON.parse(JSON.stringify(START));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const of = (...st) => S.ideas.filter(i => st.includes(i.stage));
const pct = i => Math.round(100 * i.keep / (i.keep + i.drop));
const waiting = () => of('next')[0] || of('council')[0];

function drawTrial(grow) {
  const i = S.ideas.find(x => x.id === S.now) || of('trial')[0];
  const day = S.phase === 'first' ? 1 : 10, over = S.phase === 'over', kept = i.stage === 'kept';
  $('about').innerHTML = `<p>${over ? 'The trial is over' : `We’re trying this now. Day ${day} of 10`}</p><h1 id="title" tabindex="-1">${esc(i.t)}</h1>
    <p>A student suggested it. The school tries it for two weeks. Then we all vote to keep it or drop it.</p>`;
  $('crowd').innerHTML = `<div class="days ${grow ? 'grow' : ''}" role="img" aria-label="Students each day: ${i.days.slice(0, day).join(', ')}">` +
    i.days.map((n, d) => `<div class="day" style="--i:${d}">${d < day ? `<b>${n}</b>` : ''}<div>${d < day ? '<svg><use href="#p"/></svg>'.repeat(n) : ''}</div>${'MTWTF'[d % 5]}</div>`).join('') +
    `</div><p>Each figure is one student who ${esc(i.unit)}. Sample numbers.</p>`;
  const bar = `<div class="split"><i style="width:${pct(i)}%"></i><i></i></div><div class="ends"><span>Keep ${i.keep}</span><span>Drop ${i.drop}</span></div>`;
  $('vote').innerHTML =
    S.phase === 'first' ? `<strong>Voting opens on day 10</strong><div class="row"><button class="white" id="jump">Skip to day 10</button></div>` :
    over ? `<strong>${kept ? 'We’re keeping it' : 'We’re dropping it'}. ${kept ? pct(i) : 100 - pct(i)}% voted to ${kept ? 'keep' : 'drop'} it.</strong>${bar}` +
      (waiting() ? `<div class="row"><button class="white" id="next">Start the next trial</button></div>` : `<p>The next idea to reach ${GOAL} votes gets the next trial.</p>`) :
    S.mine ? `<strong>You voted to ${S.mine} it</strong>${bar}<div class="row"><button class="white" id="close">Close voting</button><button class="ghost" id="undo">Change my vote</button></div>` :
    `<strong>Last day. Should we keep it?</strong><div class="row"><button class="white" id="keep">Keep it</button><button class="ghost" id="drop">Drop it</button></div>`;
}

function drawIdeas() {
  const rank = {next: 0, council: 1, open: 2};
  $('list').innerHTML = of('next', 'council', 'open').sort((a, b) => rank[a.stage] - rank[b.stage] || b.votes - a.votes).map(i => {
    const left = GOAL - i.votes;
    return `<li class="idea"><div><h3>${esc(i.t)}</h3>` + (i.stage === 'open'
      ? `<p>${i.votes} ${i.votes === 1 ? 'vote' : 'votes'}, ${left} to go</p><div class="meter"><i style="width:${100 * i.votes / GOAL}%"></i></div>${i.own ? `<button class="link" id="del${i.id}">Remove my idea</button>` : ''}</div>
         <button class="v" id="v${i.id}" aria-pressed="${!!i.voted}" aria-label="Vote for ${esc(i.t)}">${i.voted ? 'Voted' : 'Vote'}</button>`
      : `<p>${i.votes} votes. ${i.stage === 'next' ? 'The school said yes.' : 'The council is asking the school.'}</p></div><span class="tag">${i.stage === 'next' ? 'Up next' : 'With council'}</span>`) + '</li>';
  }).join('');
  $('say').textContent = S.say;
}

function drawResults() {
  const d = of('kept', 'dropped');
  $('nums').innerHTML = [[S.ideas.length, 'ideas posted'], [d.length, 'trials finished'], [of('kept').length, 'changes kept']].map(([n, w]) => `<div><b>${n}</b>${w}</div>`).join('');
  $('done').innerHTML = d.sort((a, b) => (b.at || 0) - (a.at || 0)).map(i => `<li class="done"><b>${i.stage === 'kept' ? 'Kept' : 'Dropped'}</b><div><h3>${esc(i.t)}</h3><p>${esc(i.note)}</p></div><span>${pct(i)}% said keep</span></li>`).join('');
}

function draw(grow) {
  const f = document.activeElement && document.activeElement.id;
  drawTrial(grow); drawIdeas(); drawResults();
  if (f && $(f) && f !== document.activeElement.id) $(f).focus({preventScroll: true});
}

const does = {
  keep() { of('trial')[0].keep++; S.mine = 'keep'; },
  drop() { of('trial')[0].drop++; S.mine = 'drop'; },
  undo() { of('trial')[0][S.mine]--; S.mine = ''; },
  close() {
    const i = of('trial')[0], yes = i.keep > i.drop;
    i.stage = yes ? 'kept' : 'dropped'; i.at = ++S.n; S.now = i.id; S.phase = 'over';
    i.note = yes ? 'This is now part of normal school life.' : 'Most students voted against it.';
  },
  next() {
    const i = waiting(); i.stage = 'trial'; S.now = i.id; S.phase = 'first'; S.mine = '';
    if (!of('next').length && of('council')[0]) of('council')[0].stage = 'next';
  },
  jump() { S.phase = 'last'; },
  reset() { S = fresh(); $('new').value = ''; }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !b.id) return;
  const m = b.id.match(/^(v|del)(\d+)$/);
  if (m) {
    const i = S.ideas.find(x => x.id === +m[2]);
    if (m[1] === 'del') { S.ideas = S.ideas.filter(x => x !== i); S.say = 'Your idea was removed.'; }
    else {
      i.voted = !i.voted; i.votes += i.voted ? 1 : -1; S.say = '';
      if (i.votes >= GOAL) { i.stage = 'council'; S.say = `“${i.t}” reached ${GOAL} votes. It’s with the council now.`; }
    }
    draw();
  } else if (does[b.id]) {
    does[b.id](); draw(b.id === 'jump');
    if (b.id === 'reset' || b.id === 'next') scrollTo(0, 0);
    if (!$(b.id) || b.id === 'reset') $('title').focus({preventScroll: true});
  }
});
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('new').value.trim(); if (!t) { $('new').focus(); return; }
  if (S.ideas.some(i => i.t.toLowerCase() === t.toLowerCase())) S.say = 'Someone already posted that idea.';
  else { S.ideas.push({id: ++S.n, t, stage: 'open', votes: 1, voted: true, own: true}); S.say = 'Posted. Your idea is at the bottom of the list with your vote.'; $('new').value = ''; }
  draw();
});
S = fresh();
draw();
