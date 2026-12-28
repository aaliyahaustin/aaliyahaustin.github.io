const grid=document.querySelector('#artifact-grid');
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.filter;grid.dataset.filter=filter;document.querySelectorAll('.filter').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});document.querySelectorAll('.artifact').forEach(card=>card.hidden=filter!=='all'&&card.dataset.type!==filter);
}));
const dialog=document.querySelector('#evidence-dialog'),body=document.querySelector('#preview-body'),previewTitle=document.querySelector('#preview-title'),openLink=document.querySelector('#preview-open'),downloadLink=document.querySelector('#preview-download');
let lastPreviewButton=null;
document.addEventListener('click',event=>{
 const button=event.target.closest('button[data-file]');if(!button)return;
 const {file,title,kind}=button.dataset;
 if(!file||!/^[a-z0-9-]+\.(?:pdf|jpg|png)$/.test(file))return;
 lastPreviewButton=button;previewTitle.textContent=title;openLink.href=file;downloadLink.href=file;body.replaceChildren();
 if(kind==='Image'){const image=new Image();image.src=file;image.alt=title;body.append(image);}
 else{const frame=document.createElement('iframe');frame.src=file+'#toolbar=1&view=FitH';frame.title=title+' PDF preview';body.append(frame);const note=document.createElement('p');note.className='preview-note';note.textContent='If the PDF preview does not appear, open or download the original file.';body.append(note);}
 dialog.showModal();
});
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{body.replaceChildren();lastPreviewButton?.focus({preventScroll:true})});
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#nav'),menuLabel=toggle.querySelector('.menu-label'),menuMedia=matchMedia('(max-width:760px)');
let menuOpen=false;
function setMenu(open,restoreFocus=false){menuOpen=open&&menuMedia.matches;nav.classList.toggle('open',menuOpen);toggle.setAttribute('aria-expanded',String(menuOpen));toggle.setAttribute('aria-label',menuOpen?'Close navigation':'Open navigation');menuLabel.textContent=menuOpen?'Close':'Menu';document.body.classList.toggle('menu-open',menuOpen);if(menuOpen)nav.querySelector('a.active')?.focus({preventScroll:true});else if(restoreFocus&&menuMedia.matches)toggle.focus({preventScroll:true});}
toggle.addEventListener('click',()=>setMenu(!menuOpen));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen){setMenu(false,true);return;}if(e.key==='Tab'&&menuOpen){const focusable=[toggle,...nav.querySelectorAll('a')],first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
menuMedia.addEventListener('change',()=>setMenu(false));
const links=[...nav.querySelectorAll('a')];function setActive(id){links.forEach(a=>{const active=a.getAttribute('href')==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
links.forEach(a=>a.addEventListener('click',()=>{setActive(a.hash.slice(1));setMenu(false,true)}));document.querySelector('.nav .brand').addEventListener('click',()=>setMenu(false));
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)setActive(entry.target.id)})},{rootMargin:'-25% 0px -60% 0px'});document.querySelectorAll('main section[id]').forEach(s=>observer.observe(s));

// A dramatic, editorial opening with accessible, one-time scroll reveals.
const hero = document.querySelector('#hero');
const siteHeader = document.querySelector('.site-header');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktopMotion = matchMedia('(min-width: 761px)');
let frameQueued = false;
function updateScrollEffects(){
 frameQueued = false;
 const y = window.scrollY || 0;
 const total = Math.max(1,document.documentElement.scrollHeight - window.innerHeight);
 siteHeader.style.setProperty('--reading-progress',Math.max(0,Math.min(1,y/total)));
 siteHeader.classList.toggle('at-hero',hero.getBoundingClientRect().bottom>siteHeader.offsetHeight+30);
 hero.style.setProperty('--hero-shift',!reduceMotion.matches&&desktopMotion.matches?Math.min(72,y*.10)+'px':'0px');
}
function requestScrollEffects(){if(!frameQueued){frameQueued=true;requestAnimationFrame(updateScrollEffects)}}
window.addEventListener('scroll',requestScrollEffects,{passive:true});
window.addEventListener('resize',requestScrollEffects);
reduceMotion.addEventListener('change',requestScrollEffects);
desktopMotion.addEventListener('change',requestScrollEffects);
updateScrollEffects();

if(!reduceMotion.matches && 'IntersectionObserver' in window){
 document.documentElement.classList.add('motion-ready');
 const reveals = [...document.querySelectorAll('.quote-inner,.home-intro,.contents-wrap,.section-heading,.profile-card,.profile-quote,.letter .kicker,.letter h3,.letter-text p,.sign-off,.insight-title,.insight-grid article,.evidence-toolbar,.artifact,.milestone,.closing-reflection')];
 // The important content stays visible when JavaScript or animation is unavailable.
 const revealObserver = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('in-view');revealObserver.unobserve(entry.target);}
  });
 },{threshold:0.04,rootMargin:'0px 0px 90px 0px'});
 reveals.forEach(el=>{
  el.classList.add('scroll-reveal');
  if(el.matches('.artifact,.milestone,.insight-grid article')){
   const peers = [...el.parentElement.children];
   el.style.setProperty('--reveal-delay',((peers.indexOf(el)%2)*85)+'ms');
  }
  revealObserver.observe(el);
 });
 reduceMotion.addEventListener('change',event=>{
  if(event.matches){document.documentElement.classList.remove('motion-ready');reveals.forEach(el=>el.classList.add('in-view'));revealObserver.disconnect();}
 });
}
