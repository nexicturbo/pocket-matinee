'use strict'
const $=s=>document.querySelector(s),each=(s,f)=>document.querySelectorAll(s).forEach(f)
const stage=$('#screen'),ctx=stage.getContext('2d'),viewer=$('#sprite').getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)').matches
const map=new Image(),run=new Image(),icons=new Image(),samples=new Image()
let state=new Route(),loaded=false,covered=false,grid=false,paused=motion,tile=-1,scale=2,theme=0,layer=3,pose=0
let time=0,gearTime=0,last=0,bank=0,walkKeys=new Set(),cam=0,frame=0
const playButtons=[...document.querySelectorAll('[data-move]')]
const names=['Moss','Soil','Planks','Hearth','Limestone','Skylight','Ramp','Steps','Backstone','Panel','Parcel','Lantern']
const intro=$('#task').textContent
const tick=1/120
const row=()=>4*theme+layer
function setGrid(){
 $('#grid').setAttribute('aria-pressed',String(grid))
 const border=grid?'linear-gradient(to bottom, #fff9 1px, transparent 1px),linear-gradient(to right, #fff9 1px, transparent 1px),':''
 if(tile>=0){
  let q=document.createElement('canvas');q.width=q.height=96
  if(!loaded)return
  q.getContext('2d').drawImage(samples,-tile*96,0)
  let w=32*scale
  $('#repeat').style.backgroundImage=border+'url('+q.toDataURL()+')'
  $('#repeat').style.backgroundSize=w+'px '+w+'px'
 }
}
function resize(){
 const width=$('.stage').clientWidth
 const size=width<470?Math.max(307,Math.floor(width*.93)):width<580?451:544
 if(stage.width!==size)stage.width=size
 ctx.imageSmoothingEnabled=false;viewer.imageSmoothingEnabled=false
 draw()
}
function costume(c,i,x,y,flip=false){
 c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1)
 c.drawImage(run,i*96,row()*96,96,96,-16,-32,32,32);c.restore()
}
function idle(t){return t%2.82<.62?0:t%2.82<1.04?1:t%2.82>2.73?2:0}
function draw(){
 if(!loaded)return
 let r=state,offset=Math.round(Math.min(544-stage.width,Math.max(0,r.x-stage.width/2)))
 cam=offset
 if(!covered){
 ctx.save();ctx.translate(-offset,32)
 ctx.drawImage(map,0,-32,544,288)
 let floor=r.on?r.y:r.floor()
 ctx.fillStyle='#0e132877'
 ctx.fillRect(Math.round(r.x)-9,floor-1,18,2)
 if(r.done)ctx.drawImage(icons,288,0,96,96,254,160,32,32)
 for(let [i,o] of r.letters.entries()){
  if(o.inBag)continue
  let y=Math.round(o.y+2*Math.sin(time*3.7+i)),x=o.x
  ctx.drawImage(icons,[0,1,2,1][Math.floor(time*6)%4]*96,0,96,96,x-16,y-16,32,32)
  for(let j=0;j<3;j++){
   let dy=Math.round(y-8+(j===0?7:0)+3*Math.cos(time*4+j)),dx=x+(j===1?-1:1)*(j===0?21:17)
   ctx.fillStyle='#fff382'
   ctx.fillRect(dx,dy,1,1)
   if(Math.sin(time*5+j*2)>.4){ctx.fillRect(dx-1,dy,3,1);ctx.fillRect(dx,dy-1,1,3)}
  }
 }
 if(r.got===3&&!r.done){
  let y=142+Math.round(2*Math.sin(time*4))
  for(let i=0;i<7;i++){ctx.fillStyle='#49252a';ctx.fillRect(262+i,y+i,17-2*i,3);ctx.fillStyle='#ffdc46';ctx.fillRect(264+i,y+i,13-2*i,1)}
 }
 let i=!r.on?r.dy<0?9:10:Math.abs(r.dx)>15?3+Math.floor(r.stride/13)%6:idle(time)
 costume(ctx,i,r.x,r.y,r.face<0)
 if(r.flash>0&&!motion){
 let t=(.38-r.flash)*78
 for(let j=0;j<12;j++){
 let a=j*Math.PI/6
 ctx.fillStyle=['#fffde7','#ff9235','#ffe23c'][j%3]
 ctx.fillRect(Math.round(r.burst[0]+Math.cos(a)*t),Math.round(r.burst[1]+Math.sin(a)*t-t*.42),t>21?1:2,t>21?1:2)
 }}
 if(grid){
 ctx.fillStyle='rgba(252,255,223,.45)'
 for(let x=0;x<544;x+=32)ctx.fillRect(x,-32,1,288)
 for(let y=-32;y<256;y+=32)ctx.fillRect(0,y,544,1)
 }
 ctx.restore()
 }
 viewer.clearRect(0,0,40,36)
 const f=pose===0?3+Math.floor(gearTime*10)%6:pose===1?idle(gearTime):gearTime%1<.43?9:gearTime%1<.88?10:0
 costume(viewer,f,20,34)
}
function indicators(){
 let r=state
 $('#count').textContent=r.got+' / 3'
 $('#task').textContent=r.done?'Delivered! All three letters made the morning post.':r.got===3?'All three! Head to the red box by the front door.':r.got===2?'One more letter. Look above the platforms and the clock.':r.got===1?'Two to go. You can run along the roof.':intro
 $('#success').hidden=!r.done||covered
 $('#pause').textContent=paused?'Play':'Pause'
 $('#pause').setAttribute('aria-label',paused?'Resume motion':'Pause motion')
 playButtons.forEach(b=>{b.disabled=covered||r.done})
}
function quitMove(){walkKeys.clear();playButtons.forEach(b=>b.classList.remove('pressed'))}
function active(){
 if(!frame&&loaded&&!document.hidden&&!paused)frame=requestAnimationFrame(loop)
}
function loop(now){
 frame=0;if(!loaded||document.hidden||paused)return
 if(last&&now-last<1000/60-1){active();return}
 let dt=last?Math.min(.065,(now-last)/1000):0;last=now;gearTime+=dt
 if(!covered&&!state.done){
  bank+=dt
  let n=state.got
  while(bank>=tick&&!state.done){state.step(tick,Number(walkKeys.has('right'))-Number(walkKeys.has('left')));bank-=tick;time+=tick}
  if(state.done||state.got!==n)indicators()
  if(state.done){quitMove();bank=0}
 }
 draw()
 active()
}
function testTile(i){
 tile=i;covered=i>=0;quitMove()
 $('#tiled').hidden=!covered
 if(covered)$('#selected').textContent=names[i]
 stage.tabIndex=covered?-1:0
 each('[data-tile]',(b,n)=>b.setAttribute('aria-pressed',String(i===n)))
 setGrid();indicators();draw()
}
names.forEach((name,i)=>{
 let b=document.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label',name+' tile');b.setAttribute('aria-pressed','false')
 b.dataset.tile=i;b.style.backgroundPosition=(100*i/11)+'% center'
 b.onclick=()=>{testTile(i===tile?-1:i);if(covered&&!inView())$('.stage').scrollIntoView({block:'nearest'})}
 $('#materials').append(b)
})
function inView(){let b=$('.stage').getBoundingClientRect();return b.top>=0&&b.bottom<innerHeight}
$('#size').onclick=()=>{scale=scale===4?1:scale*2;$('#size').textContent=scale+'×';setGrid()}
$('#close').onclick=()=>{testTile(-1);stage.focus({preventScroll:true})}
$('#grid').onclick=()=>{grid=!grid;setGrid();draw()}
$('#pause').onclick=()=>{quitMove();paused=!paused;last=0;indicators();active()}
$('#again').onclick=$('#reset').onclick=()=>{
 state=new Route();last=0;time=bank=0;paused=motion;testTile(-1);active();stage.focus({preventScroll:true})
}
for(const attr of ['pose','layer','tone']){
 let sel='[data-'+attr+']'
 each(sel,(b,i)=>{
  b.onclick=()=>{
   if(attr==='layer')layer=i
   if(attr==='tone')theme=i
   if(attr==='pose'){pose=i;gearTime=0}
   each(sel,(t,j)=>t.setAttribute('aria-pressed',String(i===j)))
   draw()
  }
 })
}
function input(k,down){
 if(!down){walkKeys.delete(k);return}
 if(!loaded||covered||state.done||walkKeys.has(k))return
 if(paused){paused=false;last=0;indicators();active()}
 walkKeys.add(k)
 if(k==='up')state.jump()
 if(k==='down')state.descend()
}
const keys={ArrowRight:'right',ArrowLeft:'left',ArrowDown:'down',ArrowUp:'up',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',Space:'up'}
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&covered){$('#close').click();return}
 const k=keys[e.code]
 if(!k||e.ctrlKey||e.metaKey||e.altKey||covered||state.done||e.code==='Space'&&e.target.tagName==='BUTTON')return
 e.preventDefault();if(!e.repeat)input(k,true)
})
addEventListener('keyup',e=>{if(keys[e.code])input(keys[e.code],false)})
playButtons.forEach(b=>{
 const k=b.dataset.move
 b.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  e.preventDefault();b.setPointerCapture(e.pointerId)
  input(k,true);b.classList.add('pressed')
 })
 const release=()=>{input(k,false);b.classList.remove('pressed')}
 for(const e of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(e,release)
 b.onclick=e=>{if(e.detail===0){input(k,true);setTimeout(release,160)}}
 b.oncontextmenu=e=>e.preventDefault()
})
addEventListener('blur',quitMove);addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{quitMove();last=0;active()})
stage.onclick=()=>stage.focus({preventScroll:true})
function get(img,file){img.src=file+'.webp';return img.decode()}
Promise.all([get(map,'village'),get(run,'walk'),get(icons,'flags'),get(samples,'ground')]).then(()=>{
 loaded=true;$('#still').hidden=true;stage.hidden=false;resize();testTile(tile);active()
}).catch(()=>{$('#task').textContent='Preview could not load. Refresh to try again.'})

