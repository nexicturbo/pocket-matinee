(() => {
'use strict'
const films={
  swarm:{no:'01',title:'Hornets',role:'Creature animation',length:11,format:'16:9',app:'Blender',source:'swarm',poster:'hornets.jpg',inspect:'Try the swarm layers',
    summary:'A scout lands on a golf ball. Seconds later, 139 hornets cross the green. Six dodge the ball as it comes through.'},
  cargo:{no:'02',title:'Cargo',role:'Compositing',length:10,format:'16:9',app:'Blender + OpenCV',source:'cargo',poster:'cargo.webp',inspect:'Compare the plates',
    summary:'A recorder ticks past two in the morning. In the cargo hold, a red light blinks, a key swings and fog drifts in. Two shots, each with a before and after.'},
  race:{no:'03',title:'By a Nose',role:'Action editing',length:18,format:'9:16',app:'C++ + Python',source:'race',poster:'race.webp',inspect:'See the finish frames',
    summary:'A helicopter and a speedboat race across the bay. Twelve cameras follow the pass. The engines cut out just before the finish.'},
  train:{no:'04',title:'Pocket Matinee',role:'Motion design',length:12,format:'9:16',app:'Three.js',source:'../art/matinee',poster:'../art/poster.jpg',inspect:'Look inside the case',
    summary:'A mountain village unfolds inside a suitcase. Listen for the latches, the paper hills and the little train making its crossing.'}
}
const one=q=>document.querySelector(q)
const all=q=>Array.from(document.querySelectorAll(q))
const vid=one('#film'),play=one('#play'),err=one('.fail')
let current,version=0
function select(id,scroll){
 const item=films[id]; if(!item)return
 version++
 vid.pause()
 current=id
 document.body.classList.toggle('vertical',item.format==='9:16')
 one('.screen').style.setProperty('--ref','url("'+item.poster+'")')
 one('#title').textContent=item.title
 document.title=item.title+' · Henderson Mejia'
 for(const prop of ['role','summary','inspect','format'])one('#'+prop).textContent=item[prop]
 one('#num').textContent=item.no
 one('#runtime').textContent=item.length+' sec'
 one('#tool').textContent=item.app
 one('#play small').textContent='00:'+item.length
 play.setAttribute('aria-label','Play '+item.title)
 one('#play span').textContent='Play'
 all('[data-select]').forEach(a=>{
  if(a.dataset.select===id)a.setAttribute('aria-current','true')
  else a.removeAttribute('aria-current')
 })
 all('[data-shot]').forEach(s=>s.hidden=s.dataset.shot!==id)
 err.hidden=true
 one('.fail a').href=item.source+'.mp4'
 vid.setAttribute('aria-label',item.title+', '+item.length+' seconds')
 vid.controls=false
 vid.poster=item.poster
 vid.preload='none'
 vid.removeAttribute('src')
 if(vid.querySelector('source')){vid.replaceChildren();vid.load()}
 play.hidden=false
 if(scroll){
  const top=one('.lead').getBoundingClientRect().top
  if(top<0||one('.screen').getBoundingClientRect().bottom>innerHeight)one('.lead').scrollIntoView({block:'start'})
 }
}
function failed(){
 err.hidden=false;play.hidden=true;vid.controls=false
}
vid.addEventListener('error',()=>{if(vid.error&&vid.networkState===vid.NETWORK_NO_SOURCE)failed()})
async function watch(){
 let my=version
 if(!vid.querySelector('source')){
  vid.replaceChildren()
  for(const ext of ['mp4','webm']){
   const src=document.createElement('source')
   src.type='video/'+ext
   src.src=films[current].source+'.'+ext
   vid.append(src)
  }
  vid.load()
 }
 if(vid.ended)vid.currentTime=0
 err.hidden=true
 play.hidden=true
 vid.controls=true
 try {await vid.play();if(my===version)vid.focus({preventScroll:true})}
 catch(e){if(my===version&&e.name!=='AbortError')failed()}
}
play.addEventListener('click',watch)
vid.addEventListener('ended',()=>{
 play.hidden=false
 vid.controls=false
 one('#play span').textContent='Replay'
 play.setAttribute('aria-label','Replay '+films[current].title)
})
vid.addEventListener('play',()=>{play.hidden=true;vid.controls=true})
all('[data-select]').forEach(link=>link.addEventListener('click',e=>{
 if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button>0)return
 e.preventDefault()
 const id=link.dataset.select
 if(id!==current)history.pushState({id},'',link.hash)
 select(id,true)
 play.focus({preventScroll:true})
}))
function fromLocation(scroll=false){
 const id=location.hash.slice(1)
 if(Object.hasOwn(films,id))select(id,scroll)
 else if(!id||!current)select('swarm',false)
}
window.addEventListener('popstate',()=>fromLocation())
one('.leadcopy .jump').addEventListener('click',e=>{
 if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
 e.preventDefault()
 const bench=one('[data-shot="'+current+'"]')
 const c=bench.querySelector('input,button,a')||bench.querySelector('h2')
 if(c.matches('h2'))c.tabIndex=-1
 c.focus({preventScroll:true})
 one('#bench').scrollIntoView({block:'start'})
})
const passes=all('#passes input')
function update(){
 let n=0
 for (const p of passes){
  one('#'+p.dataset.layer).hidden=!p.checked
  if(p.checked)n+=Number(p.value)
 }
 one('#total').value=n===0?'Course only':n+' flight paths'
 one('#invert').textContent=n===139?'Clear all':'Show all'
}
passes.forEach(input=>input.addEventListener('change',update))
one('#invert').addEventListener('click',()=>{
 const state=passes.some(x=>!x.checked)
 passes.forEach(x=>x.checked=state);update()
})
const slider=one('#wipe'),plate=one('.wipe')
function wipe(n){
 slider.value=String(Math.max(0,Math.min(100,n)))
 plate.style.setProperty('--pct',slider.value+'%')
 slider.setAttribute('aria-valuetext',slider.value+' percent original plate')
}
slider.addEventListener('input',()=>wipe(slider.value))
all('[data-wipe]').forEach(el=>el.addEventListener('click',()=>wipe(Number(el.dataset.wipe))))
function drag(e){
 const b=plate.getBoundingClientRect()
 wipe(Math.round(100*(e.clientX-b.left)/b.width))
}
plate.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 plate.setPointerCapture(e.pointerId)
 drag(e)
})
plate.addEventListener('pointermove',e=>{if(plate.hasPointerCapture(e.pointerId))drag(e)})
fromLocation();update();wipe(slider.value)
})()
