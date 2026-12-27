(() => {
  'use strict';
  const explorer=document.querySelector('[data-project-explorer]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=matchMedia('(hover: hover) and (pointer: fine)');
  if(explorer){
    const picks=[...explorer.querySelectorAll('.project-pick')];
    const stage=explorer.querySelector('.explorer-stage'), image=explorer.querySelector('#explorer-image');
    const chooseQuote=explorer.querySelector('#explorer-quote');
    let active=0, version=0;
    function select(index,scroll=false){
      index=(index+picks.length)%picks.length;
      const pick=picks[index], data=pick.dataset;
      if(index!==active){
        active=index; const id=++version;
        const incoming=new Image();incoming.src=data.img;
        const apply=()=>{if(id!==version)return; image.src=data.img;image.alt=data.title+' — actual Los Bros Landscaping project';image.style.objectPosition=data.position; if(!reduced.matches&&image.animate)image.animate([{opacity:.35,transform:'scale(1.03)'},{opacity:1,transform:'scale(1)'}],{duration:360,easing:'ease-out'})};
        if(incoming.complete)apply();else incoming.onload=apply;
      }
      picks.forEach((p,i)=>{p.setAttribute('aria-pressed',String(i===index));p.classList.toggle('selected',i===index)});
      explorer.querySelector('#explorer-title').textContent=data.title;
      explorer.querySelector('#explorer-description').textContent=data.desc;
      stage.href='gallery.html?category='+encodeURIComponent(data.category);
      stage.setAttribute('aria-label','See more '+data.title+' projects');
      chooseQuote.href='contact.html?service='+encodeURIComponent(data.service)+'#quoteForm';
      if(scroll&&innerWidth<=850){const rail=pick.parentElement;rail.scrollTo({left:pick.offsetLeft-rail.offsetLeft,behavior:reduced.matches?'auto':'smooth'})}
    }
    picks.forEach((p,i)=>{
      p.addEventListener('pointerenter',()=>{if(desktop.matches)select(i)});
      p.addEventListener('click',()=>select(i,true));
      p.addEventListener('focus',()=>select(i));
      p.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const n=(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+picks.length)%picks.length;picks[n].focus();select(n,true)}});
    });
    explorer.querySelector('[data-explore-prev]').addEventListener('click',()=>select(active-1,true));
    explorer.querySelector('[data-explore-next]').addEventListener('click',()=>select(active+1,true));
    explorer.addEventListener('pointermove',e=>{
      if(reduced.matches||!desktop.matches)return;
      const r=explorer.getBoundingClientRect();
      explorer.style.setProperty('--drift-x',((e.clientX-r.left)/r.width-.5)*10+'px');
      explorer.style.setProperty('--drift-y',((e.clientY-r.top)/r.height-.5)*10+'px');
    });
    explorer.addEventListener('pointerleave',()=>{explorer.style.setProperty('--drift-x','0px');explorer.style.setProperty('--drift-y','0px')});
  }
  const invite=document.querySelector('#quote-invite');
  if(invite){
    const key='losbros-quote-invitation-v7';let done=false, timer;
    try{done=sessionStorage.getItem(key)==='yes'}catch(_){}
    const dismiss=()=>{done=true;invite.hidden=true;clearTimeout(timer);try{sessionStorage.setItem(key,'yes')}catch(_){}};
    invite.querySelector('.invite-close').addEventListener('click',dismiss);
    invite.querySelector('.invite-later').addEventListener('click',dismiss);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!invite.hidden)dismiss()});
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href]');if(!a)return;
      if(a.href.includes('contact.html')||a.href.startsWith('tel:')||a.href.startsWith('sms:'))dismiss();
    });
    // A single modest, nonblocking invitation after the visitor has had time to explore.
    function offer(){
      if(done)return;
      if(document.hidden||document.querySelector('dialog[open]')||document.querySelector('.menu-toggle[aria-expanded="true"]')||document.activeElement?.matches('input,textarea,select')||[...document.querySelectorAll('video')].some(v=>!v.paused)){timer=setTimeout(offer,7000);return}
      invite.hidden=false;done=true;try{sessionStorage.setItem(key,'yes')}catch(_){}
    }
    if(!done)timer=setTimeout(offer,22000);
  }
  function openVideoGroup(){const target=document.getElementById(location.hash.slice(1));if(target?.matches('details.video-group'))target.open=true;}
  openVideoGroup();window.addEventListener('hashchange',openVideoGroup);
  document.querySelectorAll('details.video-group').forEach(group=>group.addEventListener('toggle',()=>{if(!group.open)group.querySelectorAll('video').forEach(v=>v.pause())}));
})();
