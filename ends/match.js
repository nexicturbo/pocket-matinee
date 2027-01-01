const q=s=>document.querySelector(s)
const video=q("video"),play=q(".start"),chapters=[...document.querySelectorAll("[data-ch]")]
const board=q(".play"),choices=[...document.querySelectorAll("[data-choice]")]
function selectChapter(){
 let current=chapters.filter(x=>+x.dataset.ch<=video.currentTime+.022).pop()
 for(const el of chapters){
  if(el===current)el.setAttribute("aria-current","true")
  else el.removeAttribute("aria-current")
 }
}
function watch(t){
 play.hidden=true;video.controls=true
 if(typeof t==='number') video.currentTime=t
 const promise=video.play()
 if(promise)promise.catch(()=>{video.controls=true})
}
video.addEventListener('timeupdate',selectChapter)
video.addEventListener('ended',()=>{
 video.controls=false;play.hidden=false;play.setAttribute("aria-label","Replay Both Ends")
})
play.addEventListener('click',()=>watch(0))
for(const b of chapters)b.addEventListener('click',()=>watch(+b.dataset.ch))
const results=[
 ["2 – 3","Grenada win by one and qualify."],
 ["3 – 2","Grenada lose by one and still qualify."],
 ["2 – 2","Extra time. The first goal wins and counts double."]
]
for(const b of choices)b.addEventListener('click',()=>{
 let idx=+b.dataset.choice
 board.dataset.active=idx
 q('.score b').textContent=results[idx][0]
 q('.note').textContent=results[idx][1]
 for(const ch of choices)ch.setAttribute("aria-pressed",String(ch===b))
})
video.controls=false;play.hidden=false
q("nav").hidden=q(".tactic").hidden=false
selectChapter()
