(() => {
 "use strict";
 const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('#main-nav');
 if(menu && nav) {
   menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});
   nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}));
 }
 const slides=[...document.querySelectorAll('.hero-slide')], caption=document.querySelector('#slide-caption'), pause=document.querySelector('[data-slide-pause]');
 if(slides.length){
   let index=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,timer;
   const select=i=>{index=(i+slides.length)%slides.length; slides.forEach((slide,j)=>{slide.classList.toggle('is-active',j===index);slide.setAttribute('aria-hidden',String(j!==index));if(j===index)slide.loading='eager'}); if(caption)caption.textContent=slides[index].alt;};
   const start=()=>{clearInterval(timer);if(!paused && !document.hidden)timer=setInterval(()=>select(index+1),6500);if(pause){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play photo slideshow':'Pause photo slideshow')}};
   document.querySelector('[data-slide-next]')?.addEventListener('click',()=>{select(index+1);start()});
   document.querySelector('[data-slide-prev]')?.addEventListener('click',()=>{select(index-1);start()});
   pause?.addEventListener('click',()=>{paused=!paused;start()});document.addEventListener('visibilitychange',start);select(0);start();
 }
 document.querySelectorAll('[data-compare]').forEach(c=>{const stage=c.querySelector('.compare-stage'),r=c.querySelector('input');const sync=()=>stage.style.setProperty('--reveal',r.value+'%');r.addEventListener('input',sync); // support tapping a photo without replacing the accessible range control
 stage.addEventListener('click',event=>{const b=stage.getBoundingClientRect();r.value=Math.max(0,Math.min(100,Math.round((event.clientX-b.left)/b.width*100)));sync()});sync()});
 document.querySelectorAll('[data-carousel]').forEach(c=>{const track=c.querySelector('.review-track'),step=()=>track.querySelector('.review-card').offsetWidth+22;c.querySelector('[data-review-prev]')?.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:'smooth'}));c.querySelector('[data-review-next]')?.addEventListener('click',()=>track.scrollBy({left:step(),behavior:'smooth'}));});
 const filterBtns=[...document.querySelectorAll('[data-filter]')],cards=[...document.querySelectorAll('.project-card')],count=document.querySelector('#gallery-count'),dialog=document.querySelector('#project-dialog');
 if(cards.length){
   let visible=cards,current=0,lastButton=null;
   const filter=key=>{if(!filterBtns.some(b=>b.dataset.filter===key))key='all';filterBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));cards.forEach(c=>c.hidden=key!=='all'&&!c.dataset.categories.split(' ').includes(key));visible=cards.filter(c=>!c.hidden);count.textContent=visible.length+' photo '+(visible.length===1?'set':'sets');};
   filterBtns.forEach(b=>b.addEventListener('click',()=>{filter(b.dataset.filter);const u=new URL(location.href);if(b.dataset.filter==='all')u.searchParams.delete('category');else u.searchParams.set('category',b.dataset.filter);history.replaceState(null,'',u)}));
   const show=i=>{current=(i+visible.length)%visible.length;const b=visible[current].querySelector('.project-open');dialog.querySelector('#dialog-title').textContent=b.dataset.title;dialog.querySelector('#dialog-note').textContent=b.dataset.note;const photo=dialog.querySelector('#dialog-image');photo.src=b.dataset.photo;photo.alt=b.dataset.title+' — '+b.dataset.note;dialog.querySelector('[data-project-prev]').disabled=visible.length===1;dialog.querySelector('[data-project-next]').disabled=visible.length===1;};
   cards.forEach(c=>c.querySelector('.project-open').addEventListener('click',()=>{lastButton=c.querySelector('.project-open');show(visible.indexOf(c));dialog.showModal();}));
   dialog.querySelector('[data-dialog-close]').addEventListener('click',()=>dialog.close());
   dialog.querySelector('[data-project-prev]').addEventListener('click',()=>show(current-1));dialog.querySelector('[data-project-next]').addEventListener('click',()=>show(current+1));
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
   dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)});
   dialog.addEventListener('close',()=>{lastButton?.focus()});filter(new URLSearchParams(location.search).get('category')||'all');
 }
 // Preserve campaign tags from ad landing pages when navigating to the quote form.
 const params=new URLSearchParams(location.search);
 for(const a of document.querySelectorAll('a[href*="contact.html"]')){const href=a.getAttribute('href'); if(!href || (!params.has('utm_source')&&!params.has('utm_campaign')))continue;const u=new URL(href,location.href);for(const key of ['utm_source','utm_campaign'])if(params.has(key)&&!u.searchParams.has(key))u.searchParams.set(key,params.get(key).slice(0,100));a.href=u.href}
})();
