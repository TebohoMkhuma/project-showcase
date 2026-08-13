const projectsEl = document.getElementById('projects');
const usernameInput = document.getElementById('username');
const loadBtn = document.getElementById('load');
const avatarImg = document.getElementById('avatar');
const fullnameEl = document.getElementById('fullname');
const bioEl = document.getElementById('bio');
const linksEl = document.getElementById('links');
const tabButtons = document.querySelectorAll('.tab');
const tabPanels = document.querySelectorAll('.tab-panel');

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

function repoCard(r){
  const desc = r.description ? `<p>${escapeHtml(r.description)}</p>` : '';
  const lang = r.language ? `<span>${escapeHtml(r.language)}</span>` : '';
  const stars = `<span>★ ${r.stargazers_count}</span>`;
  return `
    <article class="card">
      <h3><a href="${r.html_url}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.name)}</a></h3>
      ${desc}
      <div class="meta">${lang}${stars}</div>
    </article>
  `;
}

function escapeHtml(s){
  return s ? s.replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]) : '';
}

async function load(user){
  setLoading();
  try{
    const [userInfo, repos] = await Promise.all([fetchUser(user), fetchRepos(user)]);
    renderUser(userInfo);
    if(!repos || repos.length===0){ projectsEl.innerHTML = '<p class="muted">No repositories found.</p>'; return }
    projectsEl.innerHTML = repos.map(repoCard).join('');
  }catch(err){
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

loadBtn.addEventListener('click', ()=>{
  const value = usernameInput.value || document.body.dataset.github;
  const u = (value || '').trim();
  if(!u) return alert('Enter a GitHub username');
  load(u);
});

const defaultUser = document.body.dataset.github;
if(defaultUser) load(defaultUser);
