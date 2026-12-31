'use strict'
const films=[...document.querySelectorAll('.stage video')]
for(const v of films){
  const launch=v.nextElementSibling
  function begin(){
    v.controls=true
    launch.hidden=true
    const result=v.play()
    if(result)result.catch(()=>{v.controls=true;launch.hidden=false})
    v.focus({preventScroll:true})
  }
  launch.addEventListener('click',begin)
  v.addEventListener('play',()=>{
    films.forEach(w=>{if(v!==w&&!w.paused)w.pause()})
    launch.hidden=true
    v.controls=true
  })
  v.addEventListener('ended',()=>{launch.hidden=false;v.controls=false})
  launch.hidden=false
  v.controls=false
}
const range=document.querySelector('#range')
const compare=document.querySelector('#compare')
const before=document.querySelector('#before')
const after=document.querySelector('#after')
const caption=document.querySelector('#caption')
const buttons=[...document.querySelectorAll('[data-pic]')]
const notes={
  9:['the bay window',caption.textContent],
  11:['the courtyard fountain','Compare the blue tiles in shadow and the yellow plaster in direct sunlight.'],
  19:['the arch at sunset','Follow the two pillars up to the lintel. The horizon stays visible through the arch.']
}
function split(){
  compare.style.setProperty('--split',range.value+'%')
  range.setAttribute('aria-valuetext',range.value+'% before, '+(100-range.value)+'% after')
}
range.addEventListener('input',split)
split()
let version=0
async function select(button){
  const id=++version
  const n=button.dataset.pic
  const sources=[n+'a.jpg',n+'b.jpg']
  const load=src=>new Promise((resolve,reject)=>{
    const pic=new Image()
    pic.onload=resolve
    pic.onerror=reject
    pic.src=src
  })
  try{await Promise.all(sources.map(load))}
  catch{
    if(id===version)caption.textContent='The image could not load. Select the shot to try again.'
    return
  }
  if(id!==version)return
  before.src=sources[0]
  after.src=sources[1]
  before.alt='Uncorrected vertical crop of '+notes[n][0]
  after.alt='Finished vertical shot of '+notes[n][0]
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  caption.textContent=notes[n][1]
  range.value=45
  split()
}
buttons.forEach(b=>b.addEventListener('click',()=>select(b)))
