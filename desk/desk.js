'use strict'
const video=document.querySelector('#movie')
const shapeButtons=Array.from(document.querySelectorAll('[data-frame]'))
const formats=Array.from(document.querySelectorAll('[data-mode]'))
const root=document.documentElement
const readout=document.querySelector('#readout'),statusText=document.querySelector('#problem')
const direct=document.querySelector('#direct')
let cursor=0,desired=null,loaded=true,runOnLoad=false,showCaptions=false,retries=0
const clamp=n=>Math.min(359,Math.max(0,n))
const countFrame=()=>clamp(Math.floor(video.currentTime*24+.00001))
const draw=n=>{
  cursor=clamp(n)
  readout.textContent='Frame '+String(cursor+1).padStart(3,'0')+' / 360'
  for(const el of shapeButtons)el.toggleAttribute('data-on',Number(el.dataset.frame)===cursor)
}
function seek(n){
  runOnLoad=false
  video.pause()
  draw(n)
  retries=0
  desired=(cursor+.5)/24
  if(video.readyState>0)video.currentTime=desired
}
function play(){
  video.play().catch(e=>{if(e.name==='NotSupportedError')statusText.hidden=false})
}
function change(view){
  if(root.dataset.view===view)return
  const time=desired===null?video.currentTime:desired
  if(loaded)runOnLoad=!video.paused&&!video.ended
  if(video.textTracks.length)showCaptions=video.textTracks[0].mode==='showing'
  loaded=false
  retries=0
  video.pause()
  root.dataset.view=view
  formats.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===view)))
  desired=Math.min(14.975,time||0)
  direct.href=view+'.mp4'
  video.poster=view+'.jpg'
  statusText.hidden=true
  const src=video.querySelectorAll('source')
  src[0].src=view+'.mp4'
  src[1].src=view+'.webm'
  video.load()
}
function ready(){
  loaded=true
  if(video.textTracks.length&&showCaptions)video.textTracks[0].mode='showing'
  if(desired!==null){
    if(desired>.002)video.currentTime=desired
    else desired=null
  }
  if(desired===null&&runOnLoad){runOnLoad=false;play()}
}
function update(){
  if(loaded&&!video.seeking&&desired===null)draw(countFrame())
}
video.addEventListener('loadedmetadata',ready)
video.addEventListener('seeked',()=>{
  if(!loaded)return
  // Some decoders finish loading the poster frame after the first seek on a new source.
  if(desired!==null&&Math.abs(video.currentTime-desired)>.035&&retries<2){
    retries++
    video.currentTime=desired
    return
  }
  desired=null
  update()
  if(runOnLoad){runOnLoad=false;play()}
})
video.addEventListener('timeupdate',update)
video.addEventListener('play',()=>{
  desired=null
  function loop(){
    update()
    if(!video.paused&&!video.ended)requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
})
video.addEventListener('error',()=>{statusText.hidden=false})
video.addEventListener('ended',()=>draw(359))
formats.forEach(b=>b.addEventListener('click',()=>change(b.dataset.mode)))
shapeButtons.forEach(b=>b.addEventListener('click',()=>seek(Number(b.dataset.frame))))
document.querySelector('#previous').addEventListener('click',()=>seek(cursor-1))
document.querySelector('#next').addEventListener('click',()=>seek(cursor+1))
document.querySelector('#replay').addEventListener('click',()=>{
  desired=null;draw(0)
  if(loaded){video.currentTime=0;play()}else{runOnLoad=true}
})
root.dataset.view='wide'
if(matchMedia('(max-width: 550px) and (orientation: portrait)').matches)change('tall')
