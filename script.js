// =====================================================
// ResumeForge — Live resume builder
// =====================================================

const STORAGE_KEY = 'resumeforge.v1';

const defaultData = {
  template: 'modern',
  color: '#2563eb',
  name: '', title: '', email: '', phone: '', location: '',
  website: '', linkedin: '', github: '', photo: '',
  summary: '',
  skills: '', languages: '', interests: '',
  experience: [], education: [], projects: [],
  certifications: [], awards: []
};

const sampleData = {
  template: 'modern',
  color: '#2563eb',
  name: 'Jane Doe',
  title: 'Senior Product Designer',
  email: 'jane.doe@example.com',
  phone: '+1 (555) 123-4567',
  location: 'San Francisco, CA',
  website: 'janedoe.com',
  linkedin: 'linkedin.com/in/janedoe',
  github: 'github.com/janedoe',
  photo: '',
  summary: 'Product designer with 8+ years of experience shipping consumer and enterprise SaaS products. Passionate about systems thinking, accessibility, and turning complex problems into intuitive interfaces.',
  skills: 'Figma, Sketch, Adobe XD, Prototyping, Design Systems, User Research, HTML, CSS, Accessibility, Leadership',
  languages: 'English (Native), Spanish (Fluent), French (Conversational)',
  interests: 'Photography, Hiking, Open source, Cooking',
  experience: [
    { role:'Senior Product Designer', company:'Acme Inc.', location:'San Francisco', start:'2022', end:'Present',
      bullets:'Led redesign of flagship dashboard, increasing engagement by 38%.\nManaged a team of 4 designers and established a unified design system.\nPartnered with engineering and PM to ship 12+ major features per year.' },
    { role:'Product Designer', company:'Lumen Labs', location:'Remote', start:'2019', end:'2022',
      bullets:'Owned end-to-end design for the mobile app (iOS & Android), 200K MAU.\nIntroduced weekly user research practice, raising NPS from 28 to 52.' },
    { role:'UI Designer', company:'Bright Studio', location:'New York', start:'2016', end:'2019',
      bullets:'Designed marketing pages and product UI for 20+ client projects.\nCreated component library used across the agency.' }
  ],
  education: [
    { degree:'B.A. Design & Visual Communication', school:'Rhode Island School of Design', location:'Providence, RI', start:'2012', end:'2016', notes:'Magna Cum Laude · Senior Thesis Award' }
  ],
  projects: [
    { name:'Open Design System', link:'github.com/janedoe/ods', description:'Open-source design system used by 5k+ developers.' },
    { name:'A11y Color Picker', link:'a11ycolor.app', description:'Free tool to generate WCAG-compliant color palettes.' }
  ],
  certifications: [
    { name:'Nielsen Norman UX Certification', issuer:'NN/g', date:'2021' },
    { name:'Google UX Design Professional', issuer:'Coursera', date:'2020' }
  ],
  awards: [
    { name:'Webby Award — Best User Experience', issuer:'IADAS', date:'2023' }
  ]
};

let data = load() || JSON.parse(JSON.stringify(defaultData));

// ---------- storage ----------
function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
function load(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)); }catch{ return null; } }

// ---------- tab switching ----------
document.querySelectorAll('.tab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    document.querySelector(`[data-pane="${t.dataset.tab}"]`).classList.add('active');
  });
});

// ---------- bind simple fields ----------
function bindSimpleFields(){
  document.querySelectorAll('[data-field]').forEach(el => {
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.value = data[el.dataset.field] || '';
      el.addEventListener('input', () => {
        data[el.dataset.field] = el.value;
        save();
        render();
      });
    }
  });
}

// ---------- repeater builder ----------
const repeaterSchemas = {
  experience: [
    {key:'role', label:'Job Title'}, {key:'company', label:'Company'},
    {key:'location', label:'Location'}, {key:'start', label:'Start'},
    {key:'end', label:'End'}, {key:'bullets', label:'Achievements (one per line)', type:'textarea'}
  ],
  education: [
    {key:'degree', label:'Degree'}, {key:'school', label:'School'},
    {key:'location', label:'Location'}, {key:'start', label:'Start'},
    {key:'end', label:'End'}, {key:'notes', label:'Notes', type:'textarea'}
  ],
  projects: [
    {key:'name', label:'Project Name'}, {key:'link', label:'Link'},
    {key:'description', label:'Description', type:'textarea', full:true}
  ],
  certifications: [
    {key:'name', label:'Certification'}, {key:'issuer', label:'Issuer'}, {key:'date', label:'Date'}
  ],
  awards: [
    {key:'name', label:'Award'}, {key:'issuer', label:'Issuer'}, {key:'date', label:'Date'}
  ]
};

function renderRepeater(key){
  const container = document.getElementById(key + 'List');
  if (!container) return;
  container.innerHTML = '';
  const schema = repeaterSchemas[key];
  (data[key] || []).forEach((item, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'repeat-item';
    let html = `<button class="del" title="Delete">×</button><div class="grid-2">`;
    schema.forEach(f => {
      const v = (item[f.key] || '').replace(/"/g,'&quot;');
      const style = f.full ? 'style="grid-column:1/-1"' : '';
      if (f.type === 'textarea') {
        html += `<label ${style}>${f.label}<textarea rows="3" data-key="${f.key}">${v}</textarea></label>`;
      } else {
        html += `<label ${style}>${f.label}<input type="text" data-key="${f.key}" value="${v}"></label>`;
      }
    });
    html += `</div>`;
    wrap.innerHTML = html;
    // bind inputs
    wrap.querySelectorAll('[data-key]').forEach(input => {
      input.addEventListener('input', () => {
        data[key][idx][input.dataset.key] = input.value;
        save();
        render();
      });
    });
    // delete
    wrap.querySelector('.del').addEventListener('click', () => {
      data[key].splice(idx,1);
      save();
      renderRepeater(key);
      render();
    });
    container.appendChild(wrap);
  });
}

// ---------- add buttons ----------
document.querySelectorAll('[data-add]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.add;
    if (!data[key]) data[key] = [];
    const blank = {};
    repeaterSchemas[key].forEach(f => blank[f.key] = '');
    data[key].push(blank);
    save();
    renderRepeater(key);
    render();
  });
});

// ---------- top controls ----------
const tplSel = document.getElementById('templateSelect');
const colorSel = document.getElementById('colorSelect');
tplSel.addEventListener('change', () => { data.template = tplSel.value; save(); render(); });
colorSel.addEventListener('change', () => { data.color = colorSel.value; save(); render(); });

document.getElementById('loadSampleBtn').addEventListener('click', () => {
  data = JSON.parse(JSON.stringify(sampleData));
  save(); refreshAll();
});
document.getElementById('resetBtn').addEventListener('click', () => {
  if (!confirm('Clear all resume data?')) return;
  data = JSON.parse(JSON.stringify(defaultData));
  save(); refreshAll();
});
document.getElementById('saveBtn').addEventListener('click', () => {
  save();
  const b = document.getElementById('saveBtn');
  const t = b.textContent; b.textContent = '✓ Saved'; setTimeout(()=>b.textContent=t,1200);
});
document.getElementById('printBtn').addEventListener('click', () => window.print());

// ---------- zoom ----------
let zoom = 1;
const zVal = document.getElementById('zoomVal');
const paper = document.getElementById('paper');
function applyZoom(){ paper.style.transform = `scale(${zoom})`; zVal.textContent = Math.round(zoom*100) + '%'; }
document.getElementById('zoomIn').addEventListener('click', () => { zoom = Math.min(1.6, zoom+0.1); applyZoom(); });
document.getElementById('zoomOut').addEventListener('click', () => { zoom = Math.max(0.5, zoom-0.1); applyZoom(); });

// ============================================================
// RENDERING TEMPLATES
// ============================================================

function esc(s){ return (s||'').toString().replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function nl2bullets(s){
  return (s||'').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('');
}
function pillList(str){
  return (str||'').split(',').map(x=>x.trim()).filter(Boolean).map(s=>`<span class="pill">${esc(s)}</span>`).join('');
}
function contactBits(){
  const bits = [];
  if (data.email) bits.push(esc(data.email));
  if (data.phone) bits.push(esc(data.phone));
  if (data.location) bits.push(esc(data.location));
  if (data.website) bits.push(esc(data.website));
  if (data.linkedin) bits.push(esc(data.linkedin));
  if (data.github) bits.push(esc(data.github));
  return bits;
}

function expBlock(){
  if (!data.experience?.length) return '';
  return `<div class="section"><h2>Experience</h2>` +
    data.experience.map(e => `
      <div style="margin-bottom:14px">
        <div class="row"><h3>${esc(e.role)}${e.company?` · ${esc(e.company)}`:''}</h3>
        <span class="meta">${esc(e.start)}${e.start||e.end?' — ':''}${esc(e.end)}</span></div>
        ${e.location ? `<div class="meta">${esc(e.location)}</div>` : ''}
        ${e.bullets ? `<ul>${nl2bullets(e.bullets)}</ul>` : ''}
      </div>`).join('') + `</div>`;
}
function eduBlock(){
  if (!data.education?.length) return '';
  return `<div class="section"><h2>Education</h2>` +
    data.education.map(e => `
      <div style="margin-bottom:12px">
        <div class="row"><h3>${esc(e.degree)}</h3><span class="meta">${esc(e.start)}${e.start||e.end?' — ':''}${esc(e.end)}</span></div>
        <div class="meta">${esc(e.school)}${e.location?` · ${esc(e.location)}`:''}</div>
        ${e.notes ? `<p>${esc(e.notes)}</p>` : ''}
      </div>`).join('') + `</div>`;
}
function projBlock(){
  if (!data.projects?.length) return '';
  return `<div class="section"><h2>Projects</h2>` +
    data.projects.map(p => `
      <div style="margin-bottom:10px">
        <div class="row"><h3>${esc(p.name)}</h3>${p.link?`<span class="meta">${esc(p.link)}</span>`:''}</div>
        ${p.description ? `<p>${esc(p.description)}</p>` : ''}
      </div>`).join('') + `</div>`;
}
function certBlock(){
  if (!data.certifications?.length) return '';
  return `<div class="section"><h2>Certifications</h2><ul style="margin-left:18px">` +
    data.certifications.map(c => `<li>${esc(c.name)}${c.issuer?` — ${esc(c.issuer)}`:''}${c.date?` (${esc(c.date)})`:''}</li>`).join('') +
    `</ul></div>`;
}
function awardsBlock(){
  if (!data.awards?.length) return '';
  return `<div class="section"><h2>Awards</h2><ul style="margin-left:18px">` +
    data.awards.map(a => `<li>${esc(a.name)}${a.issuer?` — ${esc(a.issuer)}`:''}${a.date?` (${esc(a.date)})`:''}</li>`).join('') +
    `</ul></div>`;
}
function skillsBlock(){
  if (!data.skills) return '';
  return `<div class="section"><h2>Skills</h2><div>${pillList(data.skills)}</div></div>`;
}
function langBlock(){
  if (!data.languages) return '';
  return `<div class="section"><h2>Languages</h2><p>${esc(data.languages)}</p></div>`;
}
function interestBlock(){
  if (!data.interests) return '';
  return `<div class="section"><h2>Interests</h2><p>${esc(data.interests)}</p></div>`;
}
function summaryBlock(){
  if (!data.summary) return '';
  return `<div class="section"><h2>Summary</h2><p>${esc(data.summary)}</p></div>`;
}

// ---------- template renderers ----------
function tplModern(){
  return `<div class="resume">
    <aside class="side">
      ${data.photo ? `<div class="photo" style="background-image:url('${esc(data.photo)}')"></div>` : ''}
      <h1>${esc(data.name)||'Your Name'}</h1>
      <div class="role">${esc(data.title)||'Your Title'}</div>
      <h2>Contact</h2>
      ${data.email?`<div class="contact-line">✉ ${esc(data.email)}</div>`:''}
      ${data.phone?`<div class="contact-line">☎ ${esc(data.phone)}</div>`:''}
      ${data.location?`<div class="contact-line">📍 ${esc(data.location)}</div>`:''}
      ${data.website?`<div class="contact-line">🌐 ${esc(data.website)}</div>`:''}
      ${data.linkedin?`<div class="contact-line">in ${esc(data.linkedin)}</div>`:''}
      ${data.github?`<div class="contact-line">⌗ ${esc(data.github)}</div>`:''}
      ${data.skills?`<h2>Skills</h2><div>${pillList(data.skills)}</div>`:''}
      ${data.languages?`<h2>Languages</h2><p>${esc(data.languages)}</p>`:''}
      ${data.interests?`<h2>Interests</h2><p>${esc(data.interests)}</p>`:''}
    </aside>
    <div class="main">
      ${summaryBlock()}
      ${expBlock()}
      ${eduBlock()}
      ${projBlock()}
      ${certBlock()}
      ${awardsBlock()}
    </div>
  </div>`;
}

function tplClassic(){
  const c = contactBits();
  return `<div class="resume">
    <div class="header">
      <h1>${esc(data.name)||'Your Name'}</h1>
      <div class="role">${esc(data.title)||''}</div>
      ${c.length?`<div class="contact">${c.map(x=>`<span>${x}</span>`).join(' · ')}</div>`:''}
    </div>
    ${summaryBlock()}
    ${expBlock()}
    ${eduBlock()}
    ${skillsBlock()}
    ${projBlock()}
    ${certBlock()}
    ${awardsBlock()}
    ${langBlock()}
    ${interestBlock()}
  </div>`;
}

function tplMinimal(){
  const c = contactBits();
  return `<div class="resume">
    <div class="header">
      <h1>${esc(data.name)||'Your Name'}</h1>
      <div class="role">${esc(data.title)||''}</div>
      ${c.length?`<div class="contact">${c.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
    </div>
    ${summaryBlock()}
    ${expBlock()}
    ${eduBlock()}
    ${skillsBlock()}
    ${projBlock()}
    ${certBlock()}
    ${awardsBlock()}
    ${langBlock()}
  </div>`;
}

function tplCreative(){
  const c = contactBits();
  return `<div class="resume">
    <div class="banner">
      <h1>${esc(data.name)||'Your Name'}</h1>
      <div class="role">${esc(data.title)||''}</div>
      ${c.length?`<div class="contact">${c.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
    </div>
    <div class="body">
      ${summaryBlock()}
      ${skillsBlock()}
      ${expBlock()}
      ${projBlock()}
      ${eduBlock()}
      ${certBlock()}
      ${awardsBlock()}
      ${interestBlock()}
    </div>
  </div>`;
}

function tplTech(){
  const c = contactBits();
  return `<div class="resume">
    <div class="header">
      <div>
        <h1>${esc(data.name)||'Your Name'}</h1>
        <div class="role">${esc(data.title)||''}</div>
      </div>
      <div class="contact">${c.map(x=>`<div>${x}</div>`).join('')}</div>
    </div>
    ${summaryBlock()}
    ${skillsBlock()}
    ${expBlock()}
    ${projBlock()}
    ${eduBlock()}
    ${certBlock()}
    ${awardsBlock()}
    ${langBlock()}
  </div>`;
}

const renderers = {
  modern: tplModern, classic: tplClassic, minimal: tplMinimal,
  creative: tplCreative, tech: tplTech
};

function render(){
  document.documentElement.style.setProperty('--accent', data.color || '#2563eb');
  paper.className = 'paper tpl-' + (data.template || 'modern');
  const fn = renderers[data.template] || tplModern;
  paper.innerHTML = fn();
}

function refreshAll(){
  tplSel.value = data.template;
  colorSel.value = data.color;
  bindSimpleFields();
  Object.keys(repeaterSchemas).forEach(renderRepeater);
  render();
}

// init
refreshAll();
