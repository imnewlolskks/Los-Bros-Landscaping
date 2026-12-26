(() => {
 "use strict";
 const campaignKeys=['utm_source','utm_campaign','source'];
 const campaignParams=new URLSearchParams(location.search);
 let campaign={};
 try {campaign=JSON.parse(sessionStorage.getItem('los-bros-campaign')||'{}')||{}} catch (_) {}
 if(campaignKeys.some(key=>campaignParams.has(key))) {
   campaign=Object.fromEntries(campaignKeys.filter(key=>campaignParams.has(key)).map(key=>[key,(campaignParams.get(key)||'').slice(0,100)]));
   try {sessionStorage.setItem('los-bros-campaign',JSON.stringify(campaign))} catch (_) {}
 }
 window.LOS_BROS_CAMPAIGN=campaign;
 const quoteURL=href=>{const u=new URL(href,location.href);for(const key of campaignKeys)if(campaign[key]&&!u.searchParams.has(key))u.searchParams.set(key,campaign[key]);return u};
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('#main-nav');
 if(menu && nav) {
   menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');menu.focus()}});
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
 document.querySelectorAll('[data-compare]').forEach(c=>{
   const stage=c.querySelector('.compare-stage'),r=c.querySelector('input');
   const sync=()=>{stage.style.setProperty('--reveal',r.value+'%');r.setAttribute('aria-valuetext',r.value+'% before, '+(100-Number(r.value))+'% after')};
   const setAt=x=>{const b=stage.getBoundingClientRect();if(b.width){r.value=Math.max(0,Math.min(100,Math.round((x-b.left)/b.width*100)));sync()}};
   let start=null;
   r.addEventListener('input',sync);
   stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target===r)return;start={id:e.pointerId,x:e.clientX,y:e.clientY,dragging:e.pointerType==='mouse'};if(start.dragging){stage.setPointerCapture(e.pointerId);setAt(e.clientX)}});
   stage.addEventListener('pointermove',e=>{if(start?.id!==e.pointerId)return;const dx=Math.abs(e.clientX-start.x),dy=Math.abs(e.clientY-start.y);if(!start.dragging&&dx>8&&dx>dy){start.dragging=true;stage.setPointerCapture(e.pointerId)}if(start.dragging)setAt(e.clientX)});
   stage.addEventListener('pointerup',e=>{if(start?.id!==e.pointerId)return;if(start.dragging||Math.abs(e.clientY-start.y)<8)setAt(e.clientX);start=null});
   stage.addEventListener('pointercancel',()=>{start=null});sync();
 });
 document.querySelectorAll('[data-carousel]').forEach(c=>{
   const track=c.querySelector('.review-track'),prev=c.querySelector('[data-review-prev]'),next=c.querySelector('[data-review-next]'),step=()=>track.querySelector('.review-card').offsetWidth+22;
   const sync=()=>{if(prev)prev.disabled=track.scrollLeft<=2;if(next)next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2};
   prev?.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:reducedMotion?'auto':'smooth'}));
   next?.addEventListener('click',()=>track.scrollBy({left:step(),behavior:reducedMotion?'auto':'smooth'}));
   track.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);sync();
 });
 const filterBtns=[...document.querySelectorAll('[data-filter]')],cards=[...document.querySelectorAll('.project-card')],count=document.querySelector('#gallery-count'),dialog=document.querySelector('#project-dialog');
 if(cards.length){
   let visible=cards,current=0,lastButton=null;
   const filter=key=>{if(!filterBtns.some(b=>b.dataset.filter===key))key='all';filterBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));cards.forEach(c=>c.hidden=key!=='all'&&!c.dataset.categories.split(' ').includes(key));visible=cards.filter(c=>!c.hidden);count.textContent=visible.length+' photo '+(visible.length===1?'set':'sets');};
   filterBtns.forEach(b=>b.addEventListener('click',()=>{filter(b.dataset.filter);const u=new URL(location.href);if(b.dataset.filter==='all')u.searchParams.delete('category');else u.searchParams.set('category',b.dataset.filter);history.replaceState(null,'',u)}));
   const serviceByCategory={mulch:'Mulch installation',stone:'Rock installation or edging',cleanup:'Yard cleanup',hedges:'Hedge trimming',plants:'Plant installation or removal',lawn:'Lawn mowing',lighting:'Landscape lighting',christmas:'Christmas light installation'};
   const show=i=>{current=(i+visible.length)%visible.length;const b=visible[current].querySelector('.project-open');dialog.querySelector('#dialog-title').textContent=b.dataset.title;dialog.querySelector('#dialog-note').textContent=b.dataset.note;const photo=dialog.querySelector('#dialog-image');photo.src=b.dataset.photo;photo.alt=b.dataset.title+' — '+b.dataset.note;dialog.querySelector('[data-project-prev]').disabled=visible.length===1;dialog.querySelector('[data-project-next]').disabled=visible.length===1;
     dialog.querySelector('#dialog-position').textContent=(current+1)+' of '+visible.length;
     const service=/walkway/i.test(b.dataset.title)?'Patio or walkway refresh':/pine straw/i.test(b.dataset.title)?'Pine straw installation':serviceByCategory[visible[current].dataset.categories.split(' ')[0]];
     const u=quoteURL('contact.html#quoteForm');if(service)u.searchParams.set('service',service);dialog.querySelector('#dialog-quote').href=u.href;
   };
   cards.forEach(c=>c.querySelector('.project-open').addEventListener('click',()=>{lastButton=c.querySelector('.project-open');show(visible.indexOf(c));dialog.showModal();}));
   dialog.querySelector('[data-dialog-close]').addEventListener('click',()=>dialog.close());
   dialog.querySelector('[data-project-prev]').addEventListener('click',()=>show(current-1));dialog.querySelector('[data-project-next]').addEventListener('click',()=>show(current+1));
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
   dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)});
   dialog.addEventListener('close',()=>{lastButton?.focus()});filter(new URLSearchParams(location.search).get('category')||'all');
 }
 // Carry campaign attribution through internal navigation without storing personal details.
 for(const a of document.querySelectorAll('a[href*="contact.html"]')){const href=a.getAttribute('href');if(href&&campaignKeys.some(key=>campaign[key]))a.href=quoteURL(href).href}
})();
