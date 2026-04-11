'use strict';

// ===== Skills tag input =====
const skillInput   = document.getElementById('skillInput');
const addSkillBtn  = document.getElementById('addSkillBtn');
const skillTags    = document.getElementById('skillTags');
const skillsHidden = document.getElementById('skillsHidden');
const skillsError  = document.getElementById('skillsError');
let skills = [];

function renderSkills() {
  skillTags.innerHTML = '';
  skills.forEach((skill, i) => {
    const tag = document.createElement('span');
    tag.className = 'skill-tag';
    tag.innerHTML = `${escapeHtml(skill)}<button type="button" aria-label="Remove ${escapeHtml(skill)}">&times;</button>`;
    tag.querySelector('button').addEventListener('click', () => removeSkill(i));
    skillTags.appendChild(tag);
  });
  skillsHidden.value = skills.join(',');
}

function addSkill(value) {
  const trimmed = value.trim().replace(/,$/, '').trim();
  if (!trimmed) return;
  const tokens = trimmed.split(',').map(s => s.trim()).filter(Boolean);
  tokens.forEach(token => {
    if (!skills.includes(token) && token.length <= 60) {
      skills.push(token);
    }
  });
  skillInput.value = '';
  renderSkills();
  // clear error if we have skills
  if (skills.length > 0) {
    skillInput.closest('.field').classList.remove('invalid');
  }
}

function removeSkill(index) {
  skills.splice(index, 1);
  renderSkills();
}

addSkillBtn.addEventListener('click', () => addSkill(skillInput.value));

skillInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    addSkill(skillInput.value);
  }
  if (e.key === 'Backspace' && skillInput.value === '' && skills.length > 0) {
    removeSkill(skills.length - 1);
  }
});

skillInput.addEventListener('blur', () => {
  if (skillInput.value.trim()) addSkill(skillInput.value);
});

// ===== Character counters =====
function setupCharCount(textareaId, countId, max) {
  const ta    = document.getElementById(textareaId);
  const count = document.getElementById(countId);
  ta.setAttribute('maxlength', max);
  ta.addEventListener('input', () => {
    count.textContent = ta.value.length;
    if (ta.value.length > max * 0.9) count.style.color = '#EF4444';
    else count.style.color = '';
  });
}
setupCharCount('jobDescription', 'descCount', 5000);
setupCharCount('requirements',   'reqCount',  3000);

// ===== Apply method conditional fields =====
const applyMethodRadios = document.querySelectorAll('input[name="applyMethod"]');
const applyEmailField   = document.getElementById('applyEmailField');
const applyLinkField    = document.getElementById('applyLinkField');
const applyEmail        = document.getElementById('applyEmail');
const applyLink         = document.getElementById('applyLink');

applyMethodRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    applyEmailField.style.display = radio.value === 'email'  ? '' : 'none';
    applyLinkField.style.display  = radio.value === 'link'   ? '' : 'none';
    applyEmail.required = radio.value === 'email';
    applyLink.required  = radio.value === 'link';
    // clear conditional errors
    applyEmailField.querySelector('.field') && applyEmailField.classList.remove('invalid');
    applyLinkField.querySelector('.field')  && applyLinkField.classList.remove('invalid');
    document.getElementById('applyMethodError').style.display = 'none';
  });
});

// ===== Validation =====
function validateField(field) {
  const input = field.querySelector('input, select, textarea');
  if (!input) return true;
  let valid = input.checkValidity();

  // Extra checks
  if (valid && input.id === 'salaryMax') {
    const min = parseFloat(document.getElementById('salaryMin').value);
    const max = parseFloat(input.value);
    if (!isNaN(min) && !isNaN(max) && max < min) {
      valid = false;
      field.querySelector('.error-msg').textContent = 'Max salary must be ≥ min salary.';
    }
  }
  if (valid && input.id === 'jobDescription' && input.value.trim().length < 50) valid = false;
  if (valid && input.id === 'requirements'   && input.value.trim().length < 30) valid = false;

  field.classList.toggle('invalid', !valid);
  return valid;
}

function validateSkills() {
  const hasSkills = skills.length > 0;
  skillInput.closest('.field').classList.toggle('invalid', !hasSkills);
  return hasSkills;
}

function validateApplyMethod() {
  const selected = document.querySelector('input[name="applyMethod"]:checked');
  const err = document.getElementById('applyMethodError');
  if (!selected) {
    err.style.display = 'flex';
    return false;
  }
  err.style.display = 'none';
  return true;
}

function validateForm() {
  let valid = true;
  // All required inputs/selects/textareas in individual .field wrappers
  document.querySelectorAll('.field').forEach(field => {
    const input = field.querySelector('input:not([type="radio"]):not([type="hidden"]), select, textarea');
    if (!input) return;
    if (!validateField(field)) valid = false;
  });
  if (!validateSkills())       valid = false;
  if (!validateApplyMethod())  valid = false;
  return valid;
}

// Inline validation on blur
document.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('blur', () => {
    const field = el.closest('.field');
    if (field && !el.name.startsWith('applyMethod')) validateField(field);
  });
  el.addEventListener('input', () => {
    const field = el.closest('.field');
    if (field && field.classList.contains('invalid')) validateField(field);
  });
});

// ===== Preview =====
const previewBtn     = document.getElementById('previewBtn');
const previewModal   = document.getElementById('previewModal');
const closeModal     = document.getElementById('closeModal');
const closeModalBtn  = document.getElementById('closeModalBtn');
const confirmPublish = document.getElementById('confirmPublish');
const previewContent = document.getElementById('previewContent');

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
  const v = getFormValues();
  const salary = v.salaryMin && v.salaryMax
    ? `$${Number(v.salaryMin).toLocaleString()} – $${Number(v.salaryMax).toLocaleString()}`
    : v.salaryMin ? `$${Number(v.salaryMin).toLocaleString()}+` : 'Not specified';

  const badges = [v.jobType, v.workMode, v.experienceLevel, v.industry]
    .filter(Boolean)
    .map(b => `<span class="preview-badge">${escapeHtml(b)}</span>`)
    .join('');

  const skillsHtml = skills.length
    ? skills.map(s => `<span class="preview-badge">${escapeHtml(s)}</span>`).join(' ')
    : '<em>None added</em>';

  previewContent.innerHTML = `
    <div class="preview-job-title">${escapeHtml(v.jobTitle || 'Untitled Role')}</div>
    <div style="color:var(--gray-500);font-size:.88rem">${escapeHtml(v.companyName || 'Your Company')} &bull; ${escapeHtml(v.location || 'Location TBD')}</div>
    <div class="preview-meta">${badges}<span class="preview-badge" style="background:#ECFDF5;color:#065F46">${escapeHtml(salary)}</span></div>
    ${v.applicationDeadline ? `<p style="font-size:.82rem;color:var(--gray-500);margin-bottom:16px">Apply by: <strong>${formatDate(v.applicationDeadline)}</strong></p>` : ''}
    ${section('About the Role', v.jobDescription)}
    ${section('Requirements',   v.requirements)}
    ${v.benefits ? section('Benefits & Perks', v.benefits) : ''}
    <div class="preview-section"><h3>Required Skills</h3><div class="preview-meta" style="margin:0">${skillsHtml}</div></div>
    ${v.companyWebsite ? `<div class="preview-section"><h3>Company Website</h3><p><a href="${escapeHtml(v.companyWebsite)}" target="_blank" rel="noopener">${escapeHtml(v.companyWebsite)}</a></p></div>` : ''}
  `;
}

function section(title, text) {
  if (!text) return '';
  return `<div class="preview-section"><h3>${title}</h3><p>${escapeHtml(text)}</p></div>`;
}

function getFormValues() {
  return {
    companyName:    document.getElementById('companyName').value,
    companyWebsite: document.getElementById('companyWebsite').value,
    industry:       document.getElementById('industry').value,
    companySize:    document.getElementById('companySize').value,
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

// ===== Submit =====
const form       = document.getElementById('jobForm');
const submitBtn  = document.getElementById('submitBtn');
const toast      = document.getElementById('successToast');

function submitForm() {
  if (!validateForm()) {
    const firstInvalid = document.querySelector('.field.invalid');
    if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  submitBtn.classList.add('loading');
  submitBtn.disabled = true;

  // Simulate API call
  setTimeout(() => {
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
    closePreview();
    showToast();
    form.reset();
    skills = [];
    renderSkills();
    document.querySelectorAll('.field.invalid').forEach(f => f.classList.remove('invalid'));
    document.getElementById('descCount').textContent = '0';
    document.getElementById('reqCount').textContent  = '0';
    applyEmailField.style.display = 'none';
    applyLinkField.style.display  = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 1400);
}

form.addEventListener('submit', e => { e.preventDefault(); submitForm(); });
confirmPublish.addEventListener('click', submitForm);

function showToast() {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ===== Utilities =====
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
