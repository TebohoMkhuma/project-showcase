const projectsEl = document.getElementById('projects');
const statsEl = document.getElementById('stats');
const usernameInput = document.getElementById('username');
const projectSearchInput = document.getElementById('project-search');
const languageFilter = document.getElementById('language-filter');
const loadBtn = document.getElementById('load');
const avatarImg = document.getElementById('avatar');
const fullnameEl = document.getElementById('fullname');
const bioEl = document.getElementById('bio');
const linksEl = document.getElementById('links');
const quoteForm = document.getElementById('quote-form');
const quoteStatus = document.getElementById('quote-status');
const tabButtons = document.querySelectorAll('.tab');
const tabPanels = document.querySelectorAll('.tab-panel');
const recipientEmail = 'tebohojtkhuma@gmail.com';

let allRepos = [];

function buildMailtoUrl(subject, body = '') {
  const params = new URLSearchParams();
  params.set('subject', subject);
  if (body) params.set('body', body);
  return `mailto:${recipientEmail}?${params.toString()}`;
}

function applyEmailLinks() {
  document.querySelectorAll('[data-email-action]').forEach((link) => {
    const subject = link.dataset.emailSubject || 'Project enquiry';
    const body = link.dataset.emailBody || '';
    link.href = buildMailtoUrl(subject, body);
  });
}

function setLoading(text = 'Loading projects…'){
  projectsEl.innerHTML = `<p class="muted">${text}</p>`;
}

async function fetchRepos(user){
  const url = `https://api.github.com/users/${user}/repos?per_page=100&sort=updated`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('GitHub API error: '+res.status);
  return res.json();
}

async function fetchUser(user){
  const url = `https://api.github.com/users/${user}`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('GitHub API error: '+res.status);
  return res.json();
}

function renderStats(u){
  if(!u || !statsEl) return;
  const items = [
    { label: 'Repos', value: u.public_repos ?? 0 },
    { label: 'Followers', value: u.followers ?? 0 },
    { label: 'Following', value: u.following ?? 0 },
    { label: 'Profile', value: 'Live' }
  ];

  statsEl.innerHTML = items.map(item => `
    <article class="stat-card">
      <span class="label">${item.label}</span>
      <span class="value">${item.value}</span>
    </article>
  `).join('');

  const proofRepos = document.getElementById('proof-repos');
  if(proofRepos){ proofRepos.textContent = `${u.public_repos ?? 0}+`; }
}

function repoCard(r){
  const desc = r.description ? `<p>${escapeHtml(r.description)}</p>` : '';
  const lang = r.language ? `<span>${escapeHtml(r.language)}</span>` : '';
  const stars = `<span>★ ${r.stargazers_count}</span>`;
  const forks = r.forks_count ? `<span>⎇ ${r.forks_count}</span>` : '';
  const visibility = `<span>${r.private ? 'Private' : 'Public'}</span>`;
  return `
    <article class="card">
      <h3><a href="${r.html_url}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.name)}</a></h3>
      ${desc}
      <div class="meta">${lang}${stars}${forks}${visibility}</div>
    </article>
  `;
}

function escapeHtml(s){
  return s ? s.replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]) : '';
}

function getVisibleRepos(){
  const term = (projectSearchInput ? projectSearchInput.value : '').trim().toLowerCase();
  const currentLanguage = languageFilter ? languageFilter.value : 'all';

  return allRepos.filter(repo => {
    const matchesText = !term || repo.name.toLowerCase().includes(term) || (repo.description || '').toLowerCase().includes(term);
    const matchesLanguage = currentLanguage === 'all' || (repo.language || '').toLowerCase() === currentLanguage.toLowerCase();
    return matchesText && matchesLanguage;
  });
}

function populateLanguageOptions(){
  if(!languageFilter) return;
  const languages = [...new Set(allRepos.map(repo => repo.language).filter(Boolean))].sort();
  const previous = languageFilter.value || 'all';
  languageFilter.innerHTML = '<option value="all">All languages</option>' + languages.map(lang => `<option value="${escapeHtml(lang)}">${escapeHtml(lang)}</option>`).join('');
  languageFilter.value = languages.includes(previous) ? previous : 'all';
}

function renderProjects(){
  const visible = getVisibleRepos();
  if(!visible || visible.length===0){
    projectsEl.innerHTML = '<p class="muted">No matching projects found.</p>';
    return;
  }
  projectsEl.innerHTML = visible.map(repoCard).join('');
}

async function load(user){
  setLoading();
  try{
    const [userInfo, repos] = await Promise.all([fetchUser(user), fetchRepos(user)]);
    renderUser(userInfo);
    renderStats(userInfo);
    allRepos = repos || [];
    populateLanguageOptions();
    renderProjects();
    if(!allRepos.length){ projectsEl.innerHTML = '<p class="muted">No repositories found.</p>'; }
  }catch(err){
    allRepos = [];
    if(languageFilter) languageFilter.innerHTML = '<option value="all">All languages</option>';
    projectsEl.innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

function renderUser(u){
  if(!u) return;
  avatarImg.src = u.avatar_url || '';
  fullnameEl.textContent = u.name || u.login || fullnameEl.textContent;
  bioEl.textContent = u.bio || '';
  linksEl.innerHTML = '';
  const gh = document.createElement('a');
  gh.href = u.html_url; gh.target = '_blank'; gh.rel = 'noopener noreferrer'; gh.textContent = 'GitHub';
  linksEl.appendChild(gh);
  if(u.blog){ const a = document.createElement('a'); a.href = ensureUrl(u.blog); a.textContent = 'Website'; a.target='_blank'; a.rel='noopener noreferrer'; linksEl.appendChild(a); }
  if(u.location){ const loc = document.createElement('span'); loc.className='muted'; loc.textContent = u.location; linksEl.appendChild(loc); }
}

function ensureUrl(s){
  if(!s) return s;
  return s.startsWith('http') ? s : 'https://'+s;
}

function activateTab(tabName){
  tabButtons.forEach((button) => {
    const active = button.dataset.tab === tabName;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
  });

  tabPanels.forEach((panel) => {
    const active = panel.id === `${tabName}-panel`;
    panel.classList.toggle('is-active', active);
  });
}

tabButtons.forEach((button) => {
  button.addEventListener('click', () => activateTab(button.dataset.tab));
});

if(projectSearchInput){
  projectSearchInput.addEventListener('input', renderProjects);
}

if(languageFilter){
  languageFilter.addEventListener('change', renderProjects);
}

if(quoteForm){
  quoteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(quoteForm);
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const service = (formData.get('service') || '').toString().trim();
    const budget = (formData.get('budget') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    if(!name || !email || !service || !budget || !message){
      if(quoteStatus){ quoteStatus.textContent = 'Please complete all fields before sending your request.'; }
      return;
    }

    const subject = `Quote request: ${service}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Service: ${service}`,
      `Budget: ${budget}`,
      '',
      'Project details:',
      message
    ].join('\n');

    window.location.href = buildMailtoUrl(subject, body);

    if(quoteStatus){
      quoteStatus.textContent = 'Your quote request has been prepared in your email client.';
    }
    quoteForm.reset();
  });
}

loadBtn.addEventListener('click', ()=>{
  const value = usernameInput.value || document.body.dataset.github;
  const u = (value || '').trim();
  if(!u) return alert('Enter a GitHub username');
  load(u);
});

applyEmailLinks();

const defaultUser = document.body.dataset.github;
if(defaultUser) load(defaultUser);
