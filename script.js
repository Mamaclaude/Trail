'use strict';

// ─── Skills tag input ─────────────────────────────────────────
const skillInput   = document.getElementById('skillInput');
const addSkillBtn  = document.getElementById('addSkillBtn');
const skillTags    = document.getElementById('skillTags');
const skillsHidden = document.getElementById('skillsHidden');
const skillsField  = document.getElementById('skillsField');
let skills = [];

function renderSkills() {
  skillTags.innerHTML = '';
  skills.forEach((s, i) => {
    const tag = document.createElement('span');
    tag.className = 'skill-tag';
    tag.innerHTML = `${esc(s)}<button type="button" aria-label="Remove ${esc(s)}">&times;</button>`;
    tag.querySelector('button').addEventListener('click', () => { skills.splice(i, 1); renderSkills(); });
    skillTags.appendChild(tag);
  });
  skillsHidden.value = skills.join(',');
}

function addSkill(raw) {
  raw.split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
    if (s.length <= 60 && !skills.includes(s)) skills.push(s);
  });
  skillInput.value = '';
  renderSkills();
  if (skills.length) skillsField.classList.remove('invalid');
}

addSkillBtn.addEventListener('click', () => addSkill(skillInput.value));

skillInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(skillInput.value); }
  if (e.key === 'Backspace' && !skillInput.value && skills.length) {
    skills.pop(); renderSkills();
  }
});
skillInput.addEventListener('blur', () => { if (skillInput.value.trim()) addSkill(skillInput.value); });

// ─── Character counters ───────────────────────────────────────
function charCount(taId, spanId, max) {
  const ta = document.getElementById(taId);
  const sp = document.getElementById(spanId);
  ta.setAttribute('maxlength', max);
  ta.addEventListener('input', () => {
    const n = ta.value.length;
    sp.textContent = n;
    sp.parentElement.classList.toggle('over', n > max * 0.9);
  });
}
charCount('jobDescription', 'descCount', 5000);
charCount('requirements',   'reqCount',  3000);

// ─── Apply method conditional fields ─────────────────────────
const applyMethodRadios = document.querySelectorAll('input[name="applyMethod"]');
const applyEmailField   = document.getElementById('applyEmailField');
const applyLinkField    = document.getElementById('applyLinkField');
const applyEmail        = document.getElementById('applyEmail');
const applyLink         = document.getElementById('applyLink');

applyMethodRadios.forEach(r => r.addEventListener('change', () => {
  const v = r.value;
  applyEmailField.style.display = v === 'email' ? '' : 'none';
  applyLinkField.style.display  = v === 'link'  ? '' : 'none';
  applyEmail.required = v === 'email';
  applyLink.required  = v === 'link';
  applyEmailField.classList.remove('invalid');
  applyLinkField.classList.remove('invalid');
  document.getElementById('applyMethodError').style.display = 'none';
}));

// ─── Sidebar scroll tracking ──────────────────────────────────
const sections  = document.querySelectorAll('.fs');
const stepItems = document.querySelectorAll('.step-item');
const stepNumEl = document.getElementById('currentStepNum');

function setActiveStep(idx) {
  stepItems.forEach((item, i) => {
    item.classList.remove('active', 'done');
    if (i < idx)      item.classList.add('done');
    else if (i === idx) item.classList.add('active');
  });
  if (stepNumEl) stepNumEl.textContent = idx + 1;
}

const obs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const i = Array.from(sections).indexOf(e.target);
      if (i !== -1) setActiveStep(i);
    }
  });
}, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

sections.forEach(s => obs.observe(s));

// ─── Save draft ───────────────────────────────────────────────
const saveDraftBtn = document.getElementById('saveDraftBtn');
saveDraftBtn.addEventListener('click', () => {
  const orig = saveDraftBtn.textContent;
  saveDraftBtn.textContent = 'Saved ✓';
  saveDraftBtn.classList.add('saved');
  setTimeout(() => {
    saveDraftBtn.textContent = orig;
    saveDraftBtn.classList.remove('saved');
  }, 2000);
});

// ─── Validation ───────────────────────────────────────────────
function validateField(field) {
  const input = field.querySelector('input:not([type="hidden"]):not([type="radio"]), select, textarea');
  if (!input) return true;

  let valid = input.checkValidity();

  if (valid && input.id === 'salaryMax') {
    const mn = parseFloat(document.getElementById('salaryMin').value);
    const mx = parseFloat(input.value);
    if (!isNaN(mn) && !isNaN(mx) && mx < mn) {
      valid = false;
      const e = document.getElementById('salaryErr');
      if (e) e.textContent = 'Max must be ≥ min salary';
    }
  }
  if (valid && input.id === 'jobDescription' && input.value.trim().length < 50) valid = false;
  if (valid && input.id === 'requirements'   && input.value.trim().length < 30) valid = false;

  field.classList.toggle('invalid', !valid);
  return valid;
}

function validateSkills() {
  const ok = skills.length > 0;
  skillsField.classList.toggle('invalid', !ok);
  return ok;
}

function validateApplyMethod() {
  const sel = document.querySelector('input[name="applyMethod"]:checked');
  const err = document.getElementById('applyMethodError');
  const ok  = !!sel;
  err.style.display = ok ? 'none' : 'flex';
  return ok;
}

function validateAll() {
  let ok = true;
  document.querySelectorAll('.field').forEach(f => {
    const inp = f.querySelector('input:not([type="hidden"]):not([type="radio"]), select, textarea');
    if (inp && !validateField(f)) ok = false;
  });
  if (!validateSkills())      ok = false;
  if (!validateApplyMethod()) ok = false;
  return ok;
}

// Inline blur/input validation
document.querySelectorAll('input:not([type="radio"]):not([type="hidden"]), select, textarea').forEach(el => {
  el.addEventListener('blur', () => {
    const f = el.closest('.field');
    if (f) validateField(f);
  });
  el.addEventListener('input', () => {
    const f = el.closest('.field');
    if (f && f.classList.contains('invalid')) validateField(f);
  });
});

// ─── Preview ──────────────────────────────────────────────────
const previewBtn    = document.getElementById('previewBtn');
const previewModal  = document.getElementById('previewModal');
const closeModal    = document.getElementById('closeModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const confirmPubl   = document.getElementById('confirmPublish');
const previewBody   = document.getElementById('previewContent');

previewBtn.addEventListener('click', () => {
  buildPreview();
  previewModal.hidden = false;
  document.body.style.overflow = 'hidden';
});

function closePreview() {
  previewModal.hidden = true;
  document.body.style.overflow = '';
}
closeModal.addEventListener('click', closePreview);
closeModalBtn.addEventListener('click', closePreview);
previewModal.addEventListener('click', e => { if (e.target === previewModal) closePreview(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !previewModal.hidden) closePreview(); });

function buildPreview() {
  const v = vals();
  const salary = v.salaryMin && v.salaryMax
    ? `$${fmt(v.salaryMin)} – $${fmt(v.salaryMax)} / yr`
    : v.salaryMin ? `$${fmt(v.salaryMin)}+ / yr` : null;

  const chips = [v.jobType, v.workMode, v.experienceLevel, v.industry]
    .filter(Boolean)
    .map(c => `<span class="pv-chip">${esc(c)}</span>`)
    .join('');

  const salaryChip = salary ? `<span class="pv-chip salary">${esc(salary)}</span>` : '';

  previewBody.innerHTML = `
    <div class="pv-title">${esc(v.jobTitle || 'Untitled Role')}</div>
    <div class="pv-company">
      ${esc(v.companyName || 'Your Company')}
      ${v.location ? ` &middot; ${esc(v.location)}` : ''}
      ${v.companyWebsite ? ` &middot; <a href="${esc(v.companyWebsite)}" target="_blank" rel="noopener" style="color:inherit">${esc(v.companyWebsite)}</a>` : ''}
    </div>
    <div class="pv-chips">${chips}${salaryChip}</div>
    ${v.applicationDeadline ? `<p style="font-size:12px;color:var(--ink-3);margin-bottom:16px">Deadline: <strong style="color:var(--ink-2)">${fmtDate(v.applicationDeadline)}</strong></p>` : ''}
    <hr class="pv-divider"/>
    ${pvBlock('About the role', v.jobDescription)}
    ${pvBlock('Requirements',   v.requirements)}
    ${pvBlock('Benefits & perks', v.benefits)}
    ${skills.length ? `<div class="pv-block"><div class="pv-label">Required skills</div><div class="pv-chips" style="margin:0">${skills.map(s=>`<span class="pv-chip">${esc(s)}</span>`).join('')}</div></div>` : ''}
  `;
}

function pvBlock(label, text) {
  if (!text) return '';
  return `<div class="pv-block"><div class="pv-label">${label}</div><div class="pv-text">${esc(text)}</div></div>`;
}

function vals() {
  return {
    companyName:    document.getElementById('companyName').value,
    companyWebsite: document.getElementById('companyWebsite').value,
    industry:       document.getElementById('industry').value,
    jobTitle:       document.getElementById('jobTitle').value,
    jobType:        document.getElementById('jobType').value,
    workMode:       document.getElementById('workMode').value,
    experienceLevel:document.getElementById('experienceLevel').value,
    location:       document.getElementById('location').value,
    salaryMin:      document.getElementById('salaryMin').value,
    salaryMax:      document.getElementById('salaryMax').value,
    applicationDeadline: document.getElementById('applicationDeadline').value,
    jobDescription: document.getElementById('jobDescription').value,
    requirements:   document.getElementById('requirements').value,
    benefits:       document.getElementById('benefits').value,
  };
}

// ─── Submit ───────────────────────────────────────────────────
const form      = document.getElementById('jobForm');
const submitBtn = document.getElementById('submitBtn');
const toast     = document.getElementById('successToast');

function doSubmit() {
  if (!validateAll()) {
    const bad = document.querySelector('.field.invalid, [id="applyMethodError"][style*="flex"]');
    if (bad) bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  submitBtn.classList.add('loading');
  submitBtn.disabled = true;

  setTimeout(() => {
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
    closePreview();
    showToast();
    form.reset();
    skills = [];
    renderSkills();
    document.querySelectorAll('.field.invalid').forEach(f => f.classList.remove('invalid'));
    ['descCount','reqCount'].forEach(id => { document.getElementById(id).textContent = '0'; });
    applyEmailField.style.display = 'none';
    applyLinkField.style.display  = 'none';
    setActiveStep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 1400);
}

form.addEventListener('submit', e => { e.preventDefault(); doSubmit(); });
confirmPubl.addEventListener('click', doSubmit);

function showToast() {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3800);
}

// ─── Utilities ────────────────────────────────────────────────
function esc(s) {
  return String(s ?? '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}
function fmt(n) { return Number(n).toLocaleString(); }
function fmtDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US',
    { year:'numeric', month:'long', day:'numeric' });
}
