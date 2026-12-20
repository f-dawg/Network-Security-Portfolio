const menuToggle=document.getElementById('menuToggle');
const nav=document.getElementById('nav');
const progress=document.getElementById('readingProgress');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const searchTrigger=document.getElementById('searchTrigger');
const searchPanel=document.getElementById('searchPanel');
const searchBackdrop=document.getElementById('searchBackdrop');
const searchInput=document.getElementById('siteSearch');
const searchResults=document.getElementById('searchResults');
const searchHint=document.getElementById('searchHint');
let lastSearchFocus=null;

menuToggle?.addEventListener('click',()=>{
 const open=nav.classList.toggle('open');
 menuToggle.setAttribute('aria-expanded',String(open));
 menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
 menuToggle.textContent=open?'×':'☰';
});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
 nav.classList.remove('open');menuToggle?.setAttribute('aria-expanded','false');
 menuToggle?.setAttribute('aria-label','Open navigation');if(menuToggle)menuToggle.textContent='☰';
}));

document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
 const href=link.getAttribute('href');if(!href||href==='#')return;
 const target=document.querySelector(href);
 if(target){event.preventDefault();target.scrollIntoView({behavior:reduceMotion?'auto':'smooth'});history.replaceState(null,'',href);}
}));

function updateProgress(){
 const scrollable=document.documentElement.scrollHeight-window.innerHeight;
 const amount=scrollable>0?(window.scrollY/scrollable)*100:0;
 if(progress)progress.style.width=`${Math.min(100,Math.max(0,amount))}%`;
}
window.addEventListener('scroll',updateProgress,{passive:true});
window.addEventListener('resize',updateProgress);updateProgress();

if(!reduceMotion&&'IntersectionObserver'in window){
 const revealTargets=document.querySelectorAll('.section-heading,.panel,.career-card,.trend-card,.road-item,.evidence-card,.reference,.contact-panel');
 revealTargets.forEach((el,index)=>{el.classList.add('js-reveal');el.style.transitionDelay=`${(index%3)*65}ms`;});
 const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}});
 },{threshold:.1,rootMargin:'0px 0px -28px 0px'});
 revealTargets.forEach(el=>revealObserver.observe(el));
}

if('IntersectionObserver'in window){
 const sections=[...document.querySelectorAll('main section[id]')];
 const navLinks=[...nav.querySelectorAll('a[href^="#"]')];
 const sectionObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting)navLinks.forEach(link=>link.classList.toggle('active',link.getAttribute('href')===`#${entry.target.id}`));});
 },{rootMargin:'-25% 0px -65% 0px'});
 sections.forEach(section=>sectionObserver.observe(section));
}

function closeSearch(){
 if(!searchPanel)return;searchPanel.hidden=true;searchBackdrop.hidden=true;
 if(lastSearchFocus?.isConnected)lastSearchFocus.focus();
}
function openSearch(){
 if(!searchPanel)return;lastSearchFocus=document.activeElement;
 searchPanel.hidden=false;searchBackdrop.hidden=false;
 window.setTimeout(()=>searchInput?.focus(),40);
}
searchTrigger?.addEventListener('click',openSearch);
document.getElementById('closeSearch')?.addEventListener('click',closeSearch);
searchBackdrop?.addEventListener('click',closeSearch);
document.addEventListener('keydown',event=>{
 if(event.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){event.preventDefault();openSearch();}
 if(event.key==='Escape'&&searchPanel&&!searchPanel.hidden)closeSearch();
});
const searchableSections=[...document.querySelectorAll('main section[id]')].map(section=>({
 id:section.id,title:section.querySelector('h2')?.innerText.replace(/\n/g,' ')||section.id,
 body:section.innerText.toLowerCase()
}));
function renderSearch(query=''){
 if(!searchResults)return;const q=query.trim().toLowerCase();searchResults.replaceChildren();
 if(!q){searchHint.textContent='Try “Nmap”, “FYP”, “skills” or “career”.';return;}
 const matches=searchableSections.filter(section=>section.title.toLowerCase().includes(q)||section.body.includes(q)).slice(0,7);
 searchHint.textContent=matches.length?`${matches.length} matching section${matches.length===1?'':'s'}`:'No matching sections found.';
 matches.forEach(section=>{
  const a=document.createElement('a');a.className='search-result';a.href=`#${section.id}`;
  const title=document.createElement('span');title.textContent=section.title;
  const meta=document.createElement('small');meta.textContent='OPEN SECTION ↗';
  a.append(title,meta);a.addEventListener('click',closeSearch);searchResults.appendChild(a);
 });
}
searchInput?.addEventListener('input',()=>renderSearch(searchInput.value));

const skillButtons=[...document.querySelectorAll('.skill-filter-btn')];
const skillGlider=document.querySelector('.skill-filter-glider');
function moveSkillGlider(button){
 if(!button||!skillGlider)return;
 skillGlider.style.width=`${button.offsetWidth}px`;
 skillGlider.style.transform=`translateX(${button.offsetLeft-4}px)`;
}
skillButtons.forEach(button=>button.addEventListener('click',()=>{
 skillButtons.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-selected',String(active));});
 moveSkillGlider(button);
 document.querySelectorAll('.skill-row[data-skill]').forEach(row=>row.classList.toggle('is-filtered',button.dataset.filter!=='all'&&row.dataset.skill!==button.dataset.filter));
}));
if(skillButtons.length){
 moveSkillGlider(skillButtons[0]);
 window.addEventListener('resize',()=>moveSkillGlider(skillButtons.find(button=>button.classList.contains('active'))));
}

if(!reduceMotion&&window.matchMedia('(pointer:fine)').matches){
 document.querySelectorAll('.hero-actions .btn-primary').forEach(button=>{
  button.addEventListener('pointermove',event=>{
   const rect=button.getBoundingClientRect(),dx=(event.clientX-rect.left-rect.width/2)*.045,dy=(event.clientY-rect.top-rect.height/2)*.06;
   button.style.transform=`translate(${dx}px,${dy}px)`;
  });
  button.addEventListener('pointerleave',()=>button.style.transform='');
 });
}

function showToast(title,detail){
 const stack=document.getElementById('toastStack');if(!stack)return;
 const toast=document.createElement('div');toast.className='toast';
 const strong=document.createElement('strong');strong.textContent=title;
 const small=document.createElement('small');small.textContent=detail||'';
 toast.append(strong,small);stack.appendChild(toast);
 while(stack.children.length>3)stack.firstElementChild.remove();
 window.setTimeout(()=>{toast.style.opacity='0';toast.style.transform='translateY(8px)';window.setTimeout(()=>toast.remove(),280);},3600);
}

const certificateModal=document.getElementById('certificateModal');
const certificateFrame=document.getElementById('certificateFrame');
const certificateViewer=document.getElementById('certificateViewer');
const certificateLoading=document.getElementById('certificateLoading');
const certificateOpen=document.getElementById('openCertificate');
let certificateLoadTimer=null;
let certificateReturnFocus=null;
function closeCertificate(){
 certificateModal?.classList.remove('open');certificateModal?.setAttribute('aria-hidden','true');
 document.body.style.overflow='';
 if(certificateFrame)certificateFrame.src='about:blank';
 if(certificateLoadTimer)window.clearTimeout(certificateLoadTimer);
 certificateReturnFocus?.focus();
}
certificateOpen?.addEventListener('click',()=>{
 if(!certificateModal||!certificateFrame||!certificateViewer)return;
 certificateReturnFocus=document.activeElement;
 certificateModal.classList.add('open');certificateModal.setAttribute('aria-hidden','false');
 document.body.style.overflow='hidden';certificateViewer.classList.remove('loaded');
 certificateLoading?.classList.remove('hidden');
 certificateOpen.classList.add('is-loading');certificateOpen.setAttribute('aria-busy','true');
 certificateOpen.textContent='Loading certificate…';
 certificateFrame.src='NETWORKPRO%20FORZIQ.pdf#toolbar=0&navpanes=0&view=FitH';
 certificateLoadTimer=window.setTimeout(()=>{
  if(!certificateViewer.classList.contains('loaded')&&certificateLoading){
   certificateLoading.innerHTML='<strong>Certificate preview is taking longer than expected.</strong><small>Use “Open PDF in a new tab” below to view the original file.</small>';
   certificateOpen.classList.remove('is-loading');certificateOpen.removeAttribute('aria-busy');
   certificateOpen.innerHTML='View full certificate <span>↗</span>';
  }
 },9000);
});
certificateModal?.querySelectorAll('[data-close-certificate]').forEach(element=>element.addEventListener('click',closeCertificate));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&certificateModal?.classList.contains('open'))closeCertificate();});
certificateFrame?.addEventListener('load',()=>{
 if(certificateFrame.src!=='about:blank'){
  if(certificateLoadTimer)window.clearTimeout(certificateLoadTimer);
  certificateViewer?.classList.add('loaded');certificateLoading?.classList.add('hidden');
  certificateOpen?.classList.remove('is-loading');certificateOpen?.removeAttribute('aria-busy');
  if(certificateOpen)certificateOpen.innerHTML='View full certificate <span>↗</span>';
 }
});

const certificatePreview=document.querySelector('.certificate-evidence .certificate-mini');
if(certificatePreview&&!reduceMotion&&window.matchMedia('(pointer:fine)').matches){
 certificatePreview.addEventListener('pointermove',event=>{
  const rect=certificatePreview.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
  certificatePreview.style.transform=`rotateX(${-y*5}deg) rotateY(${x*7}deg) rotateZ(-1deg) scale(1.015)`;
 });
 certificatePreview.addEventListener('pointerleave',()=>certificatePreview.style.transform='rotate(-2deg)');
}
document.querySelectorAll('#references .reference a').forEach(link=>{
 link.addEventListener('click',()=>{
  const row=link.closest('.reference');const number=row?.querySelector(':scope > span')?.textContent||'Reference';
  showToast('Opening '+number,link.textContent.trim());
 });
});


// SENTINEL pointer focus — cursor-tracked light and gentle directional tilt.
if(!reduceMotion&&window.matchMedia('(pointer:fine)').matches){
 const focusTargets=document.querySelectorAll('.hero-visual,.panel,.skill-panel,.gap-panel,.career-card,.trend-card,.evidence-card,.contact-panel,.reflection-prompts>div,.road-proof,.callout');
 focusTargets.forEach(el=>{
  let rect=null;
  el.addEventListener('pointerenter',()=>{rect=el.getBoundingClientRect();});
  el.addEventListener('pointermove',event=>{
   rect=el.getBoundingClientRect();
   const x=event.clientX-rect.left,y=event.clientY-rect.top;
   el.classList.add('pointer-active');
   el.style.setProperty('--pointer-x',`${x}px`);
   el.style.setProperty('--pointer-y',`${y}px`);
   if(el.classList.contains('hero-visual')){
    const rx=((y/rect.height)-.5)*-2.2,ry=((x/rect.width)-.5)*2.8;
    el.style.transform=`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
   }
  });
  el.addEventListener('pointerleave',()=>{
   el.classList.remove('pointer-active');
   el.style.removeProperty('--pointer-x');el.style.removeProperty('--pointer-y');
   if(el.classList.contains('hero-visual'))el.style.transform='';
  });
 });
}
