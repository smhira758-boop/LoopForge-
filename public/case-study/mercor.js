{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const money = (n) => n >= 1e9 ? '$' + (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B' : n >= 1e6 ? '$' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : '$' + fmt(n);
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Funnel: counters + bars, true scale or zoomed (log) */
const stages = $$('.fstage');
let scaleMode = 'true';
const drawFunnel = () => {
  const max = 5000000;
  stages.forEach((s) => {
    const v = Number(s.dataset.v);
    const pct = scaleMode === 'true' ? v / max * 100 : Math.log10(v) / Math.log10(max) * 100;
    $('.fbar span', s).style.width = Math.max(pct, 0.6) + '%';
  });
};
const countUp = () => {
  $$('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count); const t0 = performance.now(); const dur = reduce ? 0 : 1400;
    const step = (t) => { const k = dur ? Math.min(1, (t - t0) / dur) : 1; el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))) + (k === 1 ? '+' : ''); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
};
$$('.zoom button').forEach((b) => b.addEventListener('click', () => {
  scaleMode = b.dataset.scale; $$('.zoom button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); drawFunnel();
}));
const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { drawFunnel(); countUp(); io.unobserve(e.target); } }), { threshold: .3 }) : null;
if (io) io.observe($('#funnel')); else { drawFunnel(); countUp(); }

/* Growth engine ring */
const engine = [
  { name: 'Acquisition', text: 'Programmatic SEO and job pages aimed at three audiences: people who want to earn, domain experts for high-paid projects, and B2B partners.', ev: '5M+ candidates screened by the AI interviewer', src: 'https://siliconvalleyinvestclub.com/id/mercor/', srcName: 'SVIC' },
  { name: 'Conversion', text: 'A 20-minute AI video interview screens and ranks talent, so labs get vetted experts fast.', ev: '300,000+ professionals in the network', src: 'https://sacra.com/c/mercor/', srcName: 'Sacra' },
  { name: 'Output', text: 'Real expert judgment turned into training data, evaluations and rubrics that make frontier models smarter and safer.', ev: 'Experts earn $85+ an hour on average', src: 'https://sacra.com/c/mercor/', srcName: 'Sacra' },
  { name: 'Retention', text: 'Labs keep buying as post-training spend grows; active experts stay for the pay.', ev: 'Over $2B gross run rate in June 2026, double the start of the year', src: 'https://dealroom.co/news/137121-mercor-doubles-to-2b-gross-revenue-run-rate-as-ai-labs-buy-expert-data/', srcName: 'Dealroom' },
  { name: 'Expansion', text: 'New domains, agent training environments and benchmarks widen what Mercor can sell.', ev: 'Acquired Deeptune, an agent-environment company, in July 2026', src: 'https://siliconvalleyinvestclub.com/id/mercor/', srcName: 'SVIC' },
  { name: 'Moat', text: 'Finding where models fail, then selling the experts who fix it. The APEX benchmarks make those gaps public.', ev: 'APEX covers banking, consulting, law, medicine and software', src: 'https://mercor.com/apex/', srcName: 'Mercor APEX' }
];
const ring = $('#ring'), detail = $('#detail');
let cur = 0, timer = null;
engine.forEach((s, i) => {
  const a = (-90 + i * 60) * Math.PI / 180;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'node'; b.setAttribute('role', 'tab'); b.textContent = s.name;
  b.style.left = (50 + 44 * Math.cos(a)) + '%'; b.style.top = (50 + 44 * Math.sin(a)) + '%';
  b.addEventListener('click', () => { stop(); show(i); });
  ring.appendChild(b);
});
const show = (i) => {
  cur = i; const s = engine[i];
  $$('.node', ring).forEach((n, k) => n.setAttribute('aria-selected', String(k === i)));
  detail.innerHTML = '';
  const step = document.createElement('div'); step.className = 'step'; step.textContent = 'STAGE ' + (i + 1) + ' OF 6';
  const h = document.createElement('h3'); h.textContent = s.name;
  const p = document.createElement('p'); p.textContent = s.text;
  const ev = document.createElement('div'); ev.className = 'ev'; ev.append('Evidence: ' + s.ev + ' (');
  const a = document.createElement('a'); a.href = s.src; a.textContent = s.srcName; ev.append(a, ')');
  const dots = document.createElement('div'); dots.className = 'dots'; engine.forEach((_, k) => { const d = document.createElement('span'); if (k <= i) d.className = 'on'; dots.append(d); });
  detail.append(step, h, p, ev, dots);
};
const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
show(0); if (!reduce) timer = setInterval(() => show((cur + 1) % engine.length), 3500);

/* Risks */
const risks = [
  { t: 'Customer concentration', b: 'More than 90% of first-half 2026 revenue came from frontier model companies. If labs cut budgets or build expert networks in-house, the pool loses its work.' },
  { t: 'Pay volatility', b: 'In November 2025, contractors on an ended Meta project were offered similar work on a new project at a lower hourly rate.' },
  { t: 'Well-funded rivals', b: 'Surge AI reached a $24B valuation, Scale AI took a $14.3B Meta investment, and Handshake hit $1B gross run rate in early 2026.' },
  { t: 'Trust', b: 'A 2026 supply-chain breach led Meta to pause work with Mercor, and five contractors sued over exposed personal data.' },
  { t: 'Contract friction', b: 'Contractors report paused projects, cut hours and short notice; the industry faces misclassification lawsuits.' }
];
const grid = $('#riskGrid');
risks.forEach((r, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'risk'; b.setAttribute('aria-expanded', 'false');
  const n = document.createElement('span'); n.className = 'n'; n.textContent = '0' + (i + 1);
  const h = document.createElement('h3'); h.textContent = r.t;
  const m = document.createElement('span'); m.className = 'more'; m.textContent = r.b;
  const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'Tap to open +';
  b.append(n, h, m, tag);
  b.addEventListener('click', () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')));
  grid.append(b);
});

/* Exchange simulator */
const flows = {
  today: { steps: [['Applies', 'Finds Mercor through a job page.'], ['Screened', 'Passes the AI interview and joins the network.'], ['Waits', 'No lab project needs a tax lawyer this month.'], ['Drifts away', 'Takes a call from a competitor with work available.']], bad: [2, 3], verdict: ['bad', 'Mercor paid to recruit and screen this expert, then lost them to a rival without earning anything.'] },
  ex: { steps: [['Screened', 'Passes the AI interview and joins the network.'], ['Benchmarked', 'Earns a score from graded sample work, not a CV.'], ['Lists an asset', 'A tax-review rubric, approved after Mercor’s review.'], ['Enterprise buys', 'A firm deploying a tax AI agent buys the rubric and review hours.'], ['Promoted', 'Top score flags them for the next lab project.']], bad: [], verdict: ['good', 'The expert stays active and earns, Mercor earns a fee, and the labs get a proven expert when they need one.'] }
};
const track = $('#track'), verdict = $('#verdict');
let mode = 'today', simStep = 0, simTimer = null;
const buildSim = () => {
  const f = flows[mode]; track.innerHTML = ''; track.style.setProperty('--n', f.steps.length);
  const prog = document.createElement('div'); prog.className = 'prog'; track.append(prog);
  f.steps.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'st' + (f.bad.includes(i) ? ' bad' : '');
    const ic = document.createElement('i'); ic.textContent = String(i + 1);
    const b = document.createElement('b'); b.textContent = s[0];
    const sp = document.createElement('span'); sp.textContent = s[1];
    d.append(ic, b, sp); track.append(d);
  });
  simStep = 0; verdict.className = 'verdict'; verdict.textContent = '';
  renderSim();
};
const renderSim = () => {
  const f = flows[mode], sts = $$('.st', track);
  sts.forEach((s, i) => s.classList.toggle('on', i <= simStep));
  const prog = $('.prog', track); prog.style.width = (f.steps.length > 1 ? simStep / (f.steps.length - 1) * 100 : 100) + '%';
  if (simStep >= f.steps.length - 1) { verdict.className = 'verdict ' + f.verdict[0]; verdict.textContent = f.verdict[1]; }
};
const runSim = () => {
  if (simTimer) clearInterval(simTimer);
  buildSim();
  if (reduce) { simStep = flows[mode].steps.length - 1; renderSim(); return; }
  simTimer = setInterval(() => { simStep++; renderSim(); if (simStep >= flows[mode].steps.length - 1) { clearInterval(simTimer); simTimer = setTimeout(() => { mode = mode === 'today' ? 'ex' : 'today'; syncTabs(); runSim(); }, 3500); } }, 1300);
};
const syncTabs = () => $$('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === mode)));
$$('.tabs button').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; syncTabs(); runSim(); }));
const simIo = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { runSim(); simIo.disconnect(); } }), { threshold: .3 }) : null;
if (simIo) simIo.observe($('.sim')); else runSim();
buildSim();

/* Calculator */
const IDLE = 270000, ACTIVE = 30000, RUN = 2e9;
const calc = () => {
  const act = Number($('#act').value), sale = Number($('#sale').value), fee = Number($('#fee').value);
  $('#vAct').textContent = act + '%'; $('#vSale').textContent = '$' + fmt(sale); $('#vFee').textContent = fee + '%';
  const sellers = IDLE * act / 100, gmv = sellers * sale, feeYr = gmv * fee / 100 * 12, share = feeYr / RUN * 100;
  $('#oSellers').textContent = fmt(sellers); $('#oGmv').textContent = money(gmv); $('#oFee').textContent = money(feeYr);
  $('#oRatio').textContent = (sellers / ACTIVE).toFixed(2).replace(/\.?0+$/, '') + ' : 1';
  $('#oShare').textContent = (share < 1 ? share.toFixed(2) : share.toFixed(1)) + '%';
  $('#shareBar').style.width = Math.min(100, share) + '%';
};
['act', 'sale', 'fee'].forEach((id) => $('#' + id).addEventListener('input', calc)); calc();

/* Stress test accordion */
const stress = [
  ['Cold start on the buyer side', 'A marketplace with sellers and no buyers just moves the idle problem.', 'Launch in one vertical, such as legal AI evaluation for law firms, with a few design-partner buyers signed first.'],
  ['Brand dilution', 'Mercor’s value is “vetted elite experts”; an open marketplace invites low-quality work.', 'Benchmark-gated listings only; every asset reviewed before sale.'],
  ['Lab conflict', 'Labs may object if experts resell knowledge gained on their projects.', 'Only assets the expert created independently; IP checks at listing; separate brand and governance.'],
  ['Thin early revenue', 'Exchange fees start small next to $2B of lab work.', 'Treat year one as a retention and data play, judged on active experts, not fees.'],
  ['Existing marketplaces', 'Upwork, Toptal and Handshake already sell expert time.', 'Differentiate on verified outcomes: every seller has a benchmark score, not a self-written profile.'],
  ['Pay pressure', 'If exchange rates undercut lab rates, trust drops further.', 'Floor prices by domain; the lab tier stays the top-paying tier.']
];
const acc = $('#acc');
stress.forEach((r, i) => {
  const d = document.createElement('details'); if (i === 0) d.open = true;
  const s = document.createElement('summary'); s.textContent = r[0];
  const body = document.createElement('div'); body.className = 'body';
  const w = document.createElement('div'); const ws = document.createElement('small'); ws.textContent = 'WHY IT MATTERS'; w.append(ws, r[1]);
  const f = document.createElement('div'); f.className = 'fix'; const fs = document.createElement('small'); fs.textContent = 'REFINEMENT'; f.append(fs, r[2]);
  body.append(w, f); d.append(s, body); acc.append(d);
});
}
