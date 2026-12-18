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

// Skill category tabs with a sliding indicator.
const skillButtons=[...document.querySelectorAll('.skill-filter-btn')];const skillGlider=document.querySelector('.skill-filter-glider');
function moveSkillGlider(btn){if(!btn||!skillGlider)return;skillGlider.style.width=`${btn.offsetWidth}px`;skillGlider.style.transform=`translateX(${btn.offsetLeft-4}px)`;}
skillButtons.forEach(btn=>btn.addEventListener('click',()=>{skillButtons.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-selected',String(b===btn));});moveSkillGlider(btn);document.querySelectorAll('.skill-row[data-skill]').forEach(row=>row.classList.toggle('is-filtered',btn.dataset.filter!=='all'&&row.dataset.skill!==btn.dataset.filter));}));
if(skillButtons.length){moveSkillGlider(skillButtons[0]);window.addEventListener('resize',()=>moveSkillGlider(skillButtons.find(b=>b.classList.contains('active'))));}

// Gentle magnetic response on desktop only; disabled for touch and reduced motion.
if(!reduceMotion&&window.matchMedia('(pointer:fine)').matches){document.querySelectorAll('.hero-actions .btn-primary').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)*.09,dy=(e.clientY-r.top-r.height/2)*.12;el.style.transform=`translate(${dx}px,${dy}px)`;});el.addEventListener('pointerleave',()=>{el.style.transform='';});});}


// V6 motion and evidence interactions.
function showToast(title,detail){
  const stack=document.getElementById('toastStack');if(!stack)return;stack.classList.add('has-toasts');
  const toast=document.createElement('div');toast.className='toast';
  const strong=document.createElement('strong');strong.textContent=title;
  const small=document.createElement('small');small.textContent=detail||'';
  toast.append(strong,small);stack.appendChild(toast);
  while(stack.children.length>4)stack.firstElementChild.remove();
  window.setTimeout(()=>{toast.style.opacity='0';toast.style.transform='translateX(20px)';window.setTimeout(()=>toast.remove(),250);},3600);
}

// Dark/light theme wipe, originating from the actual toggle position.
themeToggle?.addEventListener('click',event=>{
  if(reduceMotion)return;
  const enabled=document.body.classList.contains('light-mode');
  const rect=themeToggle.getBoundingClientRect();
  const x=((event.clientX||rect.left+rect.width/2)/window.innerWidth)*100;
  const y=((event.clientY||rect.top+rect.height/2)/window.innerHeight)*100;
  const wipe=document.createElement('div');wipe.className='theme-wipe '+(enabled?'to-light':'to-dark');
  wipe.style.setProperty('--wipe-x',x+'%');wipe.style.setProperty('--wipe-y',y+'%');
  document.body.appendChild(wipe);requestAnimationFrame(()=>wipe.classList.add('active'));
  window.setTimeout(()=>wipe.remove(),780);
});

// Decode headings once when they first enter view; resolved text stays readable thereafter.
const decodeAlphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function decodeHeading(element){
  if(element.dataset.decoded==='true')return;element.dataset.decoded='true';
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  const chars=[];
  nodes.forEach(node=>{
    const original=node.nodeValue;const fragment=document.createDocumentFragment();
    [...original].forEach(char=>{
      if(char===' '||char==='\n'){fragment.appendChild(document.createTextNode(char));return;}
      const span=document.createElement('span');span.className='decode-char';span.textContent=char;span.dataset.final=char;
      fragment.appendChild(span);chars.push(span);
    });
    node.parentNode.replaceChild(fragment,node);
  });
  chars.forEach((span,index)=>{
    const final=span.dataset.final;let frame=0;const settleAt=index*11+240;
    const timer=window.setInterval(()=>{
      frame+=1;
      if(frame*34>=settleAt){span.textContent=final;window.clearInterval(timer);}
      else span.textContent=decodeAlphabet[Math.floor(Math.random()*decodeAlphabet.length)];
    },34);
  });
}
if(!reduceMotion&&'IntersectionObserver'in window){
  const decodeTargets=[...document.querySelectorAll('.hero h1,.section-heading h2')];
  const decodeObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){decodeHeading(entry.target);decodeObserver.unobserve(entry.target);}});
  },{threshold:.35});
  decodeTargets.forEach(el=>decodeObserver.observe(el));
}else{
  document.querySelectorAll('.hero h1,.section-heading h2').forEach(el=>el.dataset.decoded='true');
}

// Certificate viewer: show a short loading handoff, then focus the original PDF.
const certificateModal=document.getElementById('certificateModal');
const certificateFrame=document.getElementById('certificateFrame');
const certificateViewer=document.getElementById('certificateViewer');
const certificateLoading=document.getElementById('certificateLoading');
const certificateOpen=document.getElementById('openCertificate');
function closeCertificate(){
  certificateModal?.classList.remove('open');certificateModal?.setAttribute('aria-hidden','true');
  document.body.style.overflow='';if(certificateFrame)certificateFrame.src='about:blank';
}
certificateOpen?.addEventListener('click',()=>{
  if(!certificateModal||!certificateFrame||!certificateViewer)return;
  certificateModal.classList.add('open');certificateModal.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';certificateViewer.classList.remove('loaded');
  certificateLoading?.classList.remove('hidden');
  certificateOpen.classList.add('is-loading');certificateOpen.setAttribute('aria-busy','true');certificateOpen.textContent='Loading certificate…';
  window.setTimeout(()=>{
    certificateFrame.src='NETWORKPRO%20FORZIQ.pdf#toolbar=0&navpanes=0&view=FitH';
  },650);
});
certificateModal?.querySelectorAll('[data-close-certificate]').forEach(el=>el.addEventListener('click',closeCertificate));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&certificateModal?.classList.contains('open'))closeCertificate();});
certificateFrame?.addEventListener('load',()=>{if(certificateFrame.src!=='about:blank'){certificateViewer?.classList.add('loaded');certificateOpen?.classList.remove('is-loading');certificateOpen?.removeAttribute('aria-busy');if(certificateOpen)certificateOpen.innerHTML='View full certificate <span>↗</span>';}});

// Mouse-direction tilt on the decorative certificate preview.
const certificatePreview=document.querySelector('.certificate-evidence .certificate-mini');
if(certificatePreview&&!reduceMotion&&window.matchMedia('(pointer:fine)').matches){
  certificatePreview.addEventListener('pointermove',event=>{
    const r=certificatePreview.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
    certificatePreview.style.transform=`rotateX(${-y*9}deg) rotateY(${x*12}deg) rotateZ(-1deg) scale(1.025)`;
  });
  certificatePreview.addEventListener('pointerleave',()=>certificatePreview.style.transform='rotate(-2deg)');
}

// Reference links provide a small stacked toast without blocking the destination.
document.querySelectorAll('#references .reference a').forEach(link=>{
  link.addEventListener('click',()=>{
    const row=link.closest('.reference');const number=row?.querySelector(':scope > span')?.textContent||'Reference';
    showToast('Opening '+number,link.textContent.trim());
  });
});
