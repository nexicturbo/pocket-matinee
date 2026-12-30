const $=s=>document.querySelector(s)
const film=$('video'),scrub=$('#scrub'),win=$('.window'),play=$('#start'),over=$('.over'),frames=[...document.querySelectorAll('[data-n]')]
const useNative=()=>{film.controls=true;document.querySelectorAll('.enhanced').forEach(e=>e.hidden=true)}
const error=msg=>{useNative();$('#error').replaceChildren(document.createTextNode(msg+' '),Object.assign(document.createElement('a'),{href:'art/matinee.mp4',textContent:'Watch the MP4 ↗'}))}
let frame=0,clock=0,pending=null
function draw(n){
 frame=Math.max(0,Math.min(287,n));scrub.value=frame
 scrub.style.setProperty('--pct',100*frame/287+'%')
 scrub.setAttribute('aria-valuetext','Frame '+(frame+1)+' of 288')
 $('#counter').textContent='00:'+String(Math.floor(frame/24)).padStart(2,'0')
 $('#n').textContent=String(frame+1).padStart(3,'0')+' / 288'
 frames.forEach(b=>b.toggleAttribute('data-current',+b.dataset.n===frame))
}
function tick(){
 draw(Math.floor(film.currentTime*24+.0005))
 if(!film.paused)clock=requestAnimationFrame(tick)
}
function state(){
 const isOn=!film.paused
 const label=isOn?'Pause film':'Play film'
 const ref=isOn?'#pause':'#triangle'
 play.querySelector('span').textContent=label
 play.querySelector('use').setAttribute('href',ref)
 over.querySelector('use').setAttribute('href',ref)
 over.setAttribute('aria-label',label+' in player')
 win.classList.toggle('playing',isOn)
 cancelAnimationFrame(clock)
 if(isOn)tick()
}
function volume(){
 const quiet=film.muted||film.volume===0
 $('#sound').setAttribute('aria-label',quiet?'Unmute sound':'Mute sound')
 $('#sound').classList.toggle('muted',quiet)
}
function go(n){
 film.pause()
 draw(n)
 if(film.readyState===0){pending=n;film.load()}
 else{film.currentTime=(n+.05)/24;pending=null}
}
function watch(){
 const f=film.play()
 if(f)f.catch(e=>{if(e.name!=='AbortError')useNative()})
}
function toggle(){
 if(film.paused)watch()
 else film.pause()
}
function focusScreen(){
 if(win.getBoundingClientRect().bottom>window.innerHeight||win.getBoundingClientRect().top<0)win.scrollIntoView({block:'center'})
}
if((film.canPlayType('video/mp4')||film.canPlayType('video/webm'))&&!film.error){
 play.addEventListener('click',()=>{toggle();focusScreen()})
 over.addEventListener('click',toggle)
 $('#again').addEventListener('click',()=>{pending=null;film.currentTime=0;watch();focusScreen()})
 film.addEventListener('loadedmetadata',()=>{if(pending!==null)go(pending)})
 film.addEventListener('play',state)
 film.addEventListener('pause',state)
 film.addEventListener('volumechange',volume)
 film.addEventListener('error',()=>error('Playback failed.'))
 film.addEventListener('seeked',()=>{if(film.paused)draw(Math.floor(film.currentTime*24+.001))})
 scrub.addEventListener('input',()=>go(+scrub.value))
 frames.forEach(b=>b.addEventListener('click',()=>{go(+b.dataset.n);focusScreen()}))
 $('#sound').addEventListener('click',()=>{if(!film.volume)film.volume=1;film.muted=!film.muted;volume()})
 const full=$('#expand')
 if(!win.requestFullscreen&&!film.webkitEnterFullscreen)full.hidden=true
 else full.addEventListener('click',async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else if(win.requestFullscreen)await win.requestFullscreen()
   else film.webkitEnterFullscreen()
  }catch(e){useNative()}
 })
 document.addEventListener('fullscreenchange',()=>full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen'))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()})
 draw(0);state();volume()
 film.controls=false
 document.querySelectorAll('.enhanced').forEach(e=>e.hidden=false)
}else error('Use an MP4 player for this film.')

