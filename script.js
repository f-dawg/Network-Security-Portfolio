const menuToggle=document.getElementById('menuToggle');
const nav=document.getElementById('nav');
const progress=document.getElementById('readingProgress');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

menuToggle.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded',String(open));
  menuToggle.textContent=open?'×':'☰';
});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded','false');
  menuToggle.textContent='☰';
}));

document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
  const target=document.querySelector(link.getAttribute('href'));
  if(target){event.preventDefault();target.scrollIntoView({behavior:reduceMotion?'auto':'smooth'});history.replaceState(null,'',link.getAttribute('href'));}
}));

// Reading progress indicator.
function updateProgress(){
  const scrollable=document.documentElement.scrollHeight-window.innerHeight;
  const amount=scrollable>0?(window.scrollY/scrollable)*100:0;
  if(progress) progress.style.width=`${Math.min(100,Math.max(0,amount))}%`;
}
window.addEventListener('scroll',updateProgress,{passive:true});
window.addEventListener('resize',updateProgress);updateProgress();

// Reveal sections as they enter view, with reduced-motion support.
if(!reduceMotion && 'IntersectionObserver' in window){
  const revealTargets=document.querySelectorAll('.section-heading,.panel,.career-card,.trend-card,.road-item,.evidence-card,.reference,.contact-panel');
  revealTargets.forEach((el,index)=>{el.classList.add('js-reveal');el.style.transitionDelay=`${(index%3)*70}ms`;});
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});
  },{threshold:.12,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach(el=>observer.observe(el));
}

// Keep the current section reflected in the navigation.
if('IntersectionObserver' in window){
  const sections=[...document.querySelectorAll('main section[id]')];
  const navLinks=[...nav.querySelectorAll('a[href^="#"]')];
  const sectionObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        navLinks.forEach(link=>link.classList.toggle('active',link.getAttribute('href')===`#${entry.target.id}`));
      }
    });
  },{rootMargin:'-25% 0px -65% 0px'});
  sections.forEach(section=>sectionObserver.observe(section));
}


// V4 interaction layer: theme, search, tab gliders and restrained magnetic feedback.
const themeToggle=document.getElementById('themeToggle');
const searchTrigger=document.getElementById('searchTrigger');
const searchPanel=document.getElementById('searchPanel');
const searchBackdrop=document.getElementById('searchBackdrop');
const searchInput=document.getElementById('siteSearch');
const searchResults=document.getElementById('searchResults');
const searchHint=document.getElementById('searchHint');

if(themeToggle){
  themeToggle.addEventListener('click',()=>{
    const enabled=document.body.classList.toggle('light-mode');
    themeToggle.setAttribute('aria-pressed',String(enabled));
    themeToggle.setAttribute('aria-label',enabled?'Switch to dark theme':'Switch to light theme');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',enabled?'#eef3f2':'#08111d');
  });
}
function closeSearch(){if(!searchPanel)return;searchPanel.hidden=true;searchBackdrop.hidden=true;searchTrigger?.focus();}
function openSearch(){if(!searchPanel)return;searchPanel.hidden=false;searchBackdrop.hidden=false;setTimeout(()=>searchInput?.focus(),30);}
searchTrigger?.addEventListener('click',openSearch);
document.getElementById('closeSearch')?.addEventListener('click',closeSearch);
searchBackdrop?.addEventListener('click',closeSearch);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();openSearch();}if(e.key==='Escape'&&searchPanel&&!searchPanel.hidden)closeSearch();});
const searchableSections=[...document.querySelectorAll('main section[id]')].map(section=>({id:section.id,title:section.querySelector('h2')?.innerText.replace(/\n/g,' ')||section.id,body:section.innerText.toLowerCase()}));
function renderSearch(query=''){
  if(!searchResults)return;const q=query.trim().toLowerCase();searchResults.innerHTML='';
  if(!q){searchHint.textContent='Try “Nmap”, “FYP”, “skills” or “career”.';return;}
  const matches=searchableSections.filter(s=>s.title.toLowerCase().includes(q)||s.body.includes(q)).slice(0,7);
  searchHint.textContent=matches.length?`${matches.length} matching section${matches.length===1?'':'s'}`:'No matching sections found.';
  matches.forEach(s=>{const a=document.createElement('a');a.className='search-result';a.href=`#${s.id}`;a.innerHTML=`<span>${s.title}</span><small>OPEN SECTION ↗</small>`;a.addEventListener('click',closeSearch);searchResults.appendChild(a);});
}
searchInput?.addEventListener('input',()=>renderSearch(searchInput.value));

// Demonstration toggle with squash feedback.
const demoToggle=document.getElementById('demoToggle');
demoToggle?.addEventListener('click',()=>{const on=demoToggle.getAttribute('aria-checked')!=='true';demoToggle.setAttribute('aria-checked',String(on));demoToggle.setAttribute('aria-label',on?'Turn focus mode off':'Turn focus mode on');});

// Sliding tab pill: compute positions from the actual tab dimensions.
const demoTabs=[...document.querySelectorAll('.demo-tab')];const demoGlider=document.querySelector('.tab-glider');
function moveDemoGlider(tab){if(!tab||!demoGlider)return;demoGlider.style.width=`${tab.offsetWidth}px`;demoGlider.style.transform=`translateX(${tab.offsetLeft-3}px)`;}
demoTabs.forEach(tab=>tab.addEventListener('click',()=>{demoTabs.forEach(t=>{t.classList.toggle('active',t===tab);t.setAttribute('aria-selected',String(t===tab));});moveDemoGlider(tab);const copy={Overview:'A smooth tab pill keeps the active location clear.',Skills:'Clear selection helps visitors explore technical capabilities.',Projects:'Project tabs make detailed evidence easier to scan.'};document.getElementById('demoTabText').textContent=copy[tab.dataset.demoTab]||'';}));
if(demoTabs.length){moveDemoGlider(demoTabs[0]);window.addEventListener('resize',()=>moveDemoGlider(demoTabs.find(t=>t.classList.contains('active'))));}

// Skill category tabs with a sliding indicator.
const skillButtons=[...document.querySelectorAll('.skill-filter-btn')];const skillGlider=document.querySelector('.skill-filter-glider');
function moveSkillGlider(btn){if(!btn||!skillGlider)return;skillGlider.style.width=`${btn.offsetWidth}px`;skillGlider.style.transform=`translateX(${btn.offsetLeft-4}px)`;}
skillButtons.forEach(btn=>btn.addEventListener('click',()=>{skillButtons.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-selected',String(b===btn));});moveSkillGlider(btn);document.querySelectorAll('.skill-row[data-skill]').forEach(row=>row.classList.toggle('is-filtered',btn.dataset.filter!=='all'&&row.dataset.skill!==btn.dataset.filter));}));
if(skillButtons.length){moveSkillGlider(skillButtons[0]);window.addEventListener('resize',()=>moveSkillGlider(skillButtons.find(b=>b.classList.contains('active'))));}

// Gentle magnetic response on desktop only; disabled for touch and reduced motion.
if(!reduceMotion&&window.matchMedia('(pointer:fine)').matches){document.querySelectorAll('.lab-magnetic,.hero-actions .btn-primary').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)*.09,dy=(e.clientY-r.top-r.height/2)*.12;el.style.transform=`translate(${dx}px,${dy}px)`;});el.addEventListener('pointerleave',()=>{el.style.transform='';});});}
