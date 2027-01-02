(()=>{
 const film=document.querySelector('#programme'),buttons=[...film.querySelectorAll('.takes button')],play=document.querySelector('#playback')
 let visible=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 function refresh(){
   const active=film.querySelector('article:not([inert]) video')
   play.hidden=!active
   film.querySelectorAll('video').forEach(v=>{
     if(v===active&&visible&&!paused){v.muted=true;v.play().catch(()=>{})}
     else v.pause()
   })
 }
 film.querySelectorAll('video').forEach(v=>{
   v.onplaying=()=>{if(!v.closest('[inert]'))play.textContent='Pause'}
   v.onpause=()=>{if(!v.closest('[inert]'))play.textContent='Play'}
 })
 play.onclick=()=>{paused=!film.querySelector('article:not([inert]) video').paused;refresh()}
 buttons.forEach(b=>b.onclick=()=>{
   buttons.forEach(t=>{
     const panel=document.getElementById(t.getAttribute('aria-controls'))
     panel.toggleAttribute('inert',t!==b)
     panel.setAttribute('aria-hidden',String(t!==b))
     t.setAttribute('aria-pressed',String(t===b))
   })
   refresh()
 })
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()},{threshold:.15}).observe(film)
 function route(){
   let id=location.hash.slice(1)
   if(id==='intentPrompt'||(!id&&new URLSearchParams(location.search).has('intent')))id='hello'
   const redirect={hello:'/story.html'+location.search+'#hello',table:'/story.html#table',sangam:'/story.html#sangam',workshops:'/workshops/',teaching:'/workshops/teaching/'}
   if(Object.hasOwn(redirect,id))return location.replace(redirect[id])
   id=({start:'classes',book:'stage',about:'notes',body:'notes'})[id]||id
   const home=!['classes','stage','live','notes'].includes(id)
   for(const s of document.querySelectorAll('#content>section'))s.hidden=home?!['overture','programme'].includes(s.id):s.id!==id
   dispatchEvent(new Event('resize'))
   if(id!=='programme')window.scrollTo({top:0,behavior:'instant'})
   if(!home){const section=document.getElementById(id);section.tabIndex=-1;section.focus({preventScroll:true})}
 }
 addEventListener('hashchange',route);route()
})()
