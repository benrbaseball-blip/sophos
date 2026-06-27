// ---- tiny inline icons (Tabler-style strokes) ----
const ICONS = {
  grid:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>',
  flame:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3c1 4 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1 1 2 2 2 0-3-1-5-2-7Z"/></svg>',
  min:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  user:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="3.2"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/></svg>',
  search:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="6"/><line x1="20" y1="20" x2="15.5" y2="15.5"/></svg>',
  leaf:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 19c0-8 6-13 14-13 0 8-5 14-13 14-1 0-1-1-1-1Z"/><path d="M9 15c2-2 4-3 7-4"/></svg>',
  lock:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
};
document.querySelectorAll('[data-i]').forEach(el => { el.innerHTML = ICONS[el.dataset.i] || ''; });

// ---- day / night theme ----
(function(){
  const root = document.documentElement;
  function apply(t){
    if (t === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }
  let saved;
  try { saved = localStorage.getItem('oleva-theme'); } catch(e){}
  apply(saved || 'light');
  const btn = document.getElementById('themeToggle');
  if (btn) btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('oleva-theme', next); } catch(e){}
  });
})();

// ---- view switching (nav tabs) ----
function showView(name){
  const views = [...document.querySelectorAll('.view')];
  const target = views.find(v => v.id === 'view-' + name || v.id === name);
  const current = views.find(v => !v.hidden);
  if (!target || current === target) return;

  const finish = () => {
    views.forEach(v => { v.hidden = (v !== target); });
    const creek = document.querySelector('.creek');
    if (creek) creek.style.display = (name === 'home') ? '' : 'none';
    window.scrollTo(0, 0); // jump while invisible, no jarring scroll animation
    target.style.opacity = '0';
    target.style.transform = 'translateY(10px)';
    // small timeout lets the start state paint, then transitions to the end state
    setTimeout(() => {
      target.style.opacity = '1';
      target.style.transform = 'translateY(0)';
    }, 20);
  };

  if (current){
    current.style.opacity = '0';
    current.style.transform = 'translateY(-8px)';
    setTimeout(finish, 300);
  } else {
    finish();
  }
}
document.querySelectorAll('[data-view]').forEach(a => {
  a.style.cursor = 'pointer';
  a.addEventListener('click', () => showView(a.dataset.view));
});

// ---- helpers ----
const $ = id => document.getElementById(id);
const steps = ['s1','s2','s3','s4','s5'];
function show(id){ steps.forEach(s => $(s).hidden = (s !== id)); }
function setProg(a){ const p = $('prog').children; for(let i=0;i<3;i++) p[i].className = a[i] ? 'on' : ''; }
function fadeTo(id, prog){
  const cur = steps.find(s => !$(s).hidden);
  if (cur){ $(cur).style.opacity = '0'; $(cur).style.transform = 'translateY(-6px)'; }
  setTimeout(() => {
    show(id);
    const t = $(id);
    t.style.opacity = '0'; t.style.transform = 'translateY(8px)';
    if (prog) setProg(prog);
    requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'translateY(0)'; });
  }, 260);
}

// ---- back buttons ----
const backProg = { s1:[1,0,0], s2:[1,1,0], s4:[1,1,1] };
document.querySelectorAll('.back').forEach(b => {
  b.addEventListener('click', () => fadeTo(b.dataset.back, backProg[b.dataset.back]));
});
function normalizeUrl(v){
  v = (v||'').trim();
  if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v.replace(/^\/+/,'');
  return v;
}

// ---- state ----
let chosen = 'Modern';
let beforeScore = 0, afterScore = 0;
let seoIssues = [];

// SEO issue pool — each carries a point penalty + the fix + how much the fix recovers
const ISSUE_POOL = [
  {key:'meta',   issue:'Missing meta descriptions on key pages',     pts:11, fix:'Wrote unique, keyword-aware meta descriptions', back:11},
  {key:'h1',     issue:'Duplicate or missing H1 headings',           pts:9,  fix:'Set one clear H1 per page',                   back:9},
  {key:'thin',   issue:'Thin, generic copy that reads like a template', pts:10, fix:'Rewrote copy around your differentiator & proof points', back:9},
  {key:'schema', issue:'No structured data (schema markup)',          pts:8,  fix:'Added business & page schema',                back:8},
  {key:'cwv',    issue:'Slow mobile load — poor Core Web Vitals',     pts:8,  fix:'Optimized images & code for fast load',       back:7},
  {key:'links',  issue:'Few internal links between pages',            pts:6,  fix:'Built an internal linking structure',         back:6},
  {key:'alt',    issue:'Images missing alt text',                     pts:5,  fix:'Added descriptive alt text to images',        back:5},
];

// derive everything deterministically from the URL so it's consistent & explainable
function buildSeo(url){
  let h = 0; for (const c of url) h = (h*31 + c.charCodeAt(0)) >>> 0;
  // pick 4–5 issues based on the hash
  const count = 4 + (h % 2);
  const picked = [];
  let hh = h;
  const pool = [...ISSUE_POOL];
  for (let i = 0; i < count && pool.length; i++){
    hh = (hh * 1103515245 + 12345) >>> 0;
    picked.push(pool.splice(hh % pool.length, 1)[0]);
  }
  seoIssues = picked;
  const deduction = picked.reduce((s,i) => s + i.pts, 0);
  beforeScore = 100 - deduction;                 // score IS 100 minus the issues found
  const recovered = picked.reduce((s,i) => s + i.back, 0);
  afterScore = Math.min(97, beforeScore + recovered); // fixing them recovers the points
}

// ---- single unified flow: the card is the only entry point ----
$('go1').addEventListener('click', startFromUrl);
function startFromUrl(){
  const el = $('urlInput');
  el.value = normalizeUrl(el.value) || 'https://yourcompany.com';
  fadeTo('s2', [1,1,0]);
}

$('skip').addEventListener('click', runAnalysis);
$('analyze').addEventListener('click', runAnalysis);

const subs = ['Reading your site','Extracting your brand voice','Scoring your SEO','Mapping the layout','Drafting your revamp'];
function runAnalysis(){
  const url = $('urlInput').value || 'yourcompany.com';
  buildSeo(url);
  $('urlEcho').textContent = url.replace(/^https?:\/\//,'');
  fadeTo('s3', [1,1,0]);
  let i = 0; const sub = $('subStep');
  const iv = setInterval(() => { i = (i+1) % subs.length; sub.textContent = subs[i]; }, 1000);
  setTimeout(() => { clearInterval(iv); selectStyle('Modern'); fadeTo('s4', [1,1,1]); }, 5200);
}

// ---- style select ----
document.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => selectStyle(o.dataset.style)));
const styleNote = { Modern:'Clean, conversion-focused', Bold:'High-impact headlines', Minimal:'Elegant, typography-led' };
function selectStyle(n){
  chosen = n;
  document.querySelectorAll('.opt').forEach(o => o.classList.toggle('sel', o.dataset.style === n));
  $('recName').textContent = n;
}

// ---- generate / reveal ----
$('generate').addEventListener('click', reveal);
function reveal(){
  $('styleBadge').textContent = chosen + ' — ' + styleNote[chosen];
  fadeTo('s5', [1,1,1]);
  // count-up scores + explanations + checklist
  setTimeout(() => {
    $('afterPanel').style.opacity = '1';
    countUp($('beforeScore'), beforeScore, '#BA7517');
    setTimeout(() => countUp($('afterScore'), afterScore, '#3F7D6E'), 400);
    buildExplanations();
    revealChecks();
  }, 500);
}

function buildExplanations(){
  $('bScoreInline').textContent = beforeScore + '/100';
  const gain = afterScore - beforeScore;
  $('gainInline').textContent = '(+' + gain + ' points)';
  const bi = $('beforeIssues'); bi.innerHTML = '';
  seoIssues.forEach(i => {
    const li = document.createElement('li');
    li.innerHTML = '<span>' + i.issue + '</span><span class="pts">&minus;' + i.pts + '</span>';
    bi.appendChild(li);
  });
  const af = $('afterFixes'); af.innerHTML = '';
  seoIssues.forEach(i => {
    const li = document.createElement('li');
    li.innerHTML = '<span>' + i.fix + '</span><span class="pts">+' + i.back + '</span>';
    af.appendChild(li);
  });
}
function countUp(el, target, color){
  el.style.color = color; let v = 0;
  const step = Math.max(1, Math.round(target/24));
  const iv = setInterval(() => {
    v += step; if (v >= target){ v = target; clearInterval(iv); }
    el.textContent = v + '/100';
  }, 24);
}
const checks = ['Unique title & meta','Single clean H1','Server-rendered tags','Internal links preserved','Schema markup','URLs & redirects kept'];
function revealChecks(){
  const ul = $('seoList'); ul.innerHTML = '';
  checks.forEach((c,i) => {
    const li = document.createElement('li'); li.textContent = c; ul.appendChild(li);
    setTimeout(() => li.classList.add('on'), 250 + i*180);
  });
}

// ---- book / restart ----
$('book').addEventListener('click', () => {
  alert('In the live product this books a 30–60 min review with our team. (Demo placeholder.)');
});
$('restart').addEventListener('click', () => {
  $('seoList').innerHTML = '';
  $('beforeIssues').innerHTML = ''; $('afterFixes').innerHTML = '';
  $('expBefore').open = false; $('expAfter').open = false;
  $('afterPanel').style.opacity = '0';
  $('beforeScore').textContent = '—'; $('afterScore').textContent = '—';
  fadeTo('s1', [1,0,0]);
});
