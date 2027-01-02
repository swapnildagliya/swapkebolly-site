const one=s=>document.querySelector(s);
const cities=[...document.querySelectorAll('#stories article')];
const pick=one('#city'),mobile=matchMedia('(max-width: 760px)');
let index=0;
function mode(list){
 one('.directory').hidden=!list;
 one('.map').hidden=list;
 one('#showmap').setAttribute('aria-pressed',!list);
 one('#showlist').setAttribute('aria-pressed',list);
}
for(const button of document.querySelectorAll('.map button')){
 const dot=document.createElement('i');
 dot.className='dot';
 dot.style.cssText=button.style.cssText;
 dot.dataset.pin=button.dataset.city;
 dot.onclick=()=>button.click();
 button.after(dot);
}
function show(id,move=false){
 index=Math.max(0,cities.findIndex(el=>el.id===id));
 const active=cities[index];
 cities.forEach(el=>el.hidden=el!==active);
 document.querySelectorAll('[data-city]').forEach(el=>el.setAttribute('aria-current',el.dataset.city===active.id));
 document.querySelectorAll('[data-pin]').forEach(dot=>dot.classList.toggle('active',dot.dataset.pin===active.id));
 pick.value=active.id;
 one('#number').textContent=String(index+1).padStart(2,'0')+' / '+cities.length;
 one('#local').href='../?teach='+active.id+'#invite';
 one('#local').textContent='Invite me to '+active.id[0].toUpperCase()+active.id.slice(1)+' ↗';
 if(move){
  history.replaceState(null,'','#'+active.id);
  if(mobile.matches){one('.detail').scrollIntoView({block:'start'});pick.focus({preventScroll:true})}
 }
}
one('#showlist').onclick=()=>mode(true);
one('#showmap').onclick=()=>mode(false);
document.querySelectorAll('[data-city]').forEach(el=>el.onclick=e=>{e.preventDefault();show(el.dataset.city,true)});
pick.onchange=()=>show(pick.value,true);
for(const [el,d] of [['#prev',-1],['#next',1]])one(el).onclick=()=>{
 show(cities[(index+d+cities.length)%cities.length].id,true);
 one(el).focus({preventScroll:true});
};
window.addEventListener('hashchange',()=>{if(cities.some(c=>'#'+c.id===location.hash))show(location.hash.slice(1))});
mode(mobile.matches);
show(location.hash==='#eschborn'?'frankfurt':location.hash.slice(1));
document.body.classList.add('ready');

// Keep the expanded text above the fixed mobile invitation bar.
for (const panel of document.querySelectorAll('#stories details')) {
  panel.addEventListener('toggle', () => {
    if (!panel.open || !mobile.matches || !panel.getClientRects().length) return;
    const overflow = panel.getBoundingClientRect().bottom - one('.booking').getBoundingClientRect().top;
    if (overflow > 0) panel.scrollIntoView({block:'center'});
  });
}
