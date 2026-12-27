(() => {
  const dialog=document.querySelector('#quote-dialog');
  if (!dialog || typeof dialog.showModal!=='function') return;
  const service=document.querySelector('#serviceNeeded'), address=document.querySelector('#propertyAddress');
  const aliases={'lawn-mowing':'Lawn mowing','weed-pulling':'Weed pulling','hedge-trimming':'Hedge trimming','weed-control':'Weed control','mulch-installation':'Mulch installation','yard-cleanup':'Yard cleanup','plant-installation':'Plant installation or removal','irrigation-systems':'Irrigation repair or installation','light-installation':'Landscape lighting'};
  let opener=null, closingProject=false;
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
    const a=e.target.closest('a[href]');
    if(!a) return;
    const u=new URL(a.href,location.href);
    if(u.origin!==location.origin||!u.pathname.endsWith('/contact.html')||!(u.hash==='#quoteForm'||u.searchParams.has('service')||u.searchParams.has('address'))) return;
    e.preventDefault(); opener=a;
    const requested=u.searchParams.get('service');
    if(requested){const match=aliases[requested.toLowerCase()]||[...service.options].find(o=>o.value.toLowerCase()===requested.toLowerCase())?.value;if(match){service.value=match;service.dispatchEvent(new Event('change'));}}
    if(u.searchParams.has('address')) address.value=u.searchParams.get('address').slice(0,250);
    const project=document.querySelector('#project-dialog[open]');
    if(project){opener=null;closingProject=true;project.close();}
    dialog.showModal();
    document.body.classList.add('quote-open');
    requestAnimationFrame(()=>{if(dialog.open)dialog.querySelector('#customerName').focus({preventScroll:true});});
  });
  dialog.querySelector('[data-close-quote]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.classList.remove('quote-open');if(opener?.isConnected)opener.focus();else if(closingProject)document.querySelector('.project-open')?.focus();closingProject=false;});
})();
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()})},true);
