'use strict'
;(()=>{
const $=id=>document.getElementById(id),board=$('board'),inner=$('inner'),g=board.getContext('2d',{alpha:false})
const cache=document.createElement('canvas'),c=cache.getContext('2d',{alpha:false}),W=36,H=22,S=32,HZ=72
cache.width=board.width;cache.height=board.height;c.imageSmoothingEnabled=g.imageSmoothingEnabled=false
const sheets=['tiny-town','tiny-dungeon'].map(n=>{let i=new Image();i.src=n+'.png';return i})
let field,which,pos,step,queue=[],busy=false,started=false,showPath=false,solid=false,large=false,last=null,reveal=[],line='',key=0
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1]
const idx=(x,y)=>y*W+x
const nbr=[[1,0],[0,1],[-1,0],[0,-1]]
const ok=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&field.walk[idx(x,y)]==='1'
const target=()=>field.marks[step]
const show=n=>String(n).padStart(2,'0')
const red=matchMedia('(prefers-reduced-motion: reduce)')
function route(t){
 if(!t||!ok(t[0],t[1]))return []
 let q=[[pos,[]]],seen=new Set([idx(...pos)])
 for(let j=0;j<q.length;j++){
  const [[x,y],path]=q[j]
  if(x===t[0]&&y===t[1])return path
  for(let [dx,dy] of nbr){
   const xx=x+dx,yy=y+dy,id=idx(xx,yy)
   if(!ok(xx,yy)||seen.has(id))continue
   seen.add(id);q.push([[xx,yy],path.concat([[xx,yy]])])
  }
 }
 return []
}
function tile(ctx,gid,x,y){
 if(!gid)return
 let dungeon=gid>=134,val=gid-(dungeon?134:1)
 ctx.drawImage(sheets[+dungeon],(val%12)*16,Math.floor(val/12)*16,16,16,x*S,y*S,S,S)
}
function background(){
 c.fillStyle='#201e29';c.fillRect(0,0,cache.width,cache.height)
 field.layers.forEach((row,i)=>{
  for(let j=0;j<row.length;j++){
   const x=j%W,y=Math.floor(j/W),v=row[j]
   if(!v)continue
   if(i===4){c.fillStyle='#1b17344b';c.fillRect(x*S+3,y*S+27,26,6)}
   tile(c,v,x,y)
  }
 })
 if(field.lights.length){
  c.save();c.globalCompositeOperation='lighter'
  for(let [xx,yy,h] of field.lights){
   let x=S*(xx+.5),y=S*(yy+.5),col=h==='blue'?'72,194,212':'255,125,46'
   let o=c.createRadialGradient(x,y,0,x,y,85)
   o.addColorStop(0,'rgba('+col+',0.36)');o.addColorStop(.29,'rgba('+col+',0.14)');o.addColorStop(1,'rgba('+col+',0)')
   c.fillStyle=o;c.fillRect(x-85,y-85,170,170)
  }
  c.restore()
 }
}
function mark(x,y){
 const a=x*S+S/2,b=y*S-9
 g.save()
 g.translate(a,b)
 g.fillStyle='#261f2d';g.beginPath();g.moveTo(-12,-3);g.lineTo(0,-16);g.lineTo(12,-3);g.lineTo(0,12);g.closePath();g.fill()
 g.fillStyle='#ffca53';g.rotate(Math.PI/4);g.fillRect(-8,-8,12,12);g.fillStyle='#fff4b0';g.fillRect(-7,-7,5,5);g.restore()
}
function corners(x,y,color){
 for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){
  const i=x*S+(a?S+1:-1),j=y*S+(b?S+1:-1)
  g.fillStyle='#171825';g.fillRect(i+(a?-13:-2),j-2,15,7);g.fillRect(i-2,j+(b?-13:-2),7,15)
  g.fillStyle=color;g.fillRect(i+(a?-11:0),j,11,3);g.fillRect(i,j+(b?-11:0),3,11)
 }
}
function render(){
 g.drawImage(cache,0,0)
 for(let i=0;i<Math.min(step,field.marks.length);i++){
  const [x,y]=field.marks[i]
  if(i===0){
   for(const row of field.layers.slice(0,3))tile(g,row[idx(x,y)],x,y)
  }
 }
 if(which&&step>2){
  for(const x of [17,18]){
   tile(g,134+14,x,3)
  }
 }
 if(solid){
  for(let i=0;i<field.walk.length;i++){
   let x=(i%W)*S,y=Math.floor(i/W)*S
   g.fillStyle=field.walk[i]==='1'?'rgba(56,240,209,.4)':'rgba(26,16,34,.53)'
   g.fillRect(x,y,S,S)
   if(field.walk[i]==='1'){g.strokeStyle='#005c6044';g.strokeRect(x+.5,y+.5,S-1,S-1)}
  }
 }
 if(showPath||queue.length){
  const dots=queue.length?queue:reveal
  for(let [x,y] of dots){
   g.fillStyle='#1a243b';g.fillRect(x*S+11,y*S+11,10,10)
   g.fillStyle='#ffea9e';g.fillRect(x*S+13,y*S+13,6,6)
  }
 }
 const t=target()
 if(t){mark(...t);corners(t[0],t[1],'#ffd45d')}
 let [x,y]=pos
 g.fillStyle='#20193067';g.fillRect(x*S+3,y*S+27,26,6)
 tile(g,134+112,x,y);corners(x,y,'#70fff0')
 if(last&&!same(pos,last)&&queue.length&&!same(t,last))corners(last[0],last[1],'#fff2c8')
 $('coord').textContent=show(x)+' / '+show(y)
}
function follow(force=false){
 if(!large)return
 const x=(pos[0]+.5)*board.clientWidth/W,y=(pos[1]+.5)*board.clientHeight/H
 for(let [a,val,size] of [['scrollLeft',x,inner.clientWidth],['scrollTop',y,inner.clientHeight]]){
  if(force||val<inner[a]+size*.18||val>inner[a]+size*.82)inner[a]=val-size*.5
 }
}
function btn(){
 let t=target()
 $('auto').disabled=busy
 $('auto').firstChild.nodeValue=(busy?'Walking…':t?'Walk to the marker':which?'Play again':'Enter the Bellworks')+' '
}
function info(){
 const t=target()
 $('step').textContent=t?show(step+1)+' / '+t[2]:'Map complete'
 $('task').textContent=t?t[3]:which?'The bell rings again.':'The tower is open.'
 $('story').textContent=line
 $('progress').replaceChildren(...field.marks.map((m,i)=>{
  let v=document.createElement('i')
  v.className=i<step?'done':i===step?'active':''
  return v
 }))
 btn()
}
function stop(){clearTimeout(key);queue=[];busy=false;last=null;btn()}
function take(p){
 pos=p
 if(same(p,target())){
  line=target()[4];step++;stop();info()
 }
 if(!queue.length){
  reveal=route(target());busy=false;btn()
 }
 follow();render()
}
function walk(dest){
 stop()
 if(!ok(...dest)){reveal=route(target());$('story').textContent='That spot is blocked. Try the path, or select Collision to show the walkable ground.';render();return}
 $('story').textContent=line
 queue=route(dest);last=dest;busy=true;btn()
 if(!queue.length){reveal=route(target());busy=false;btn();render();return}
 function move(){
  take(queue.shift())
  if(queue.length)key=setTimeout(move,red.matches?29:HZ)
 }
 move()
}
function pick(n){
 if(!started)return
 clearTimeout(key);queue=[];last=null;busy=false;which=n;field=charts[n];pos=field.start.slice();step=0;line=''
 $('c0').setAttribute('aria-pressed',!n);$('c1').setAttribute('aria-pressed',!!n)
 $('name').textContent=field.title;$('part').textContent=field.idea;$('brief').textContent=field.brief
 board.setAttribute('aria-label',field.title+'. '+field.brief+' Use the arrow keys or click the map.')
 reveal=route(target());background();info();render();follow(true)
}
const toggle=(id,fn)=>$(id).onclick=()=>{
 if(!started)return
 const on=$(id).getAttribute('aria-pressed')!=='true'
 $(id).setAttribute('aria-pressed',String(on));fn(on);render()
}
toggle('path',b=>showPath=b)
toggle('tiles',b=>solid=b)
toggle('zoom',b=>{large=b;inner.classList.toggle('large',large);follow(true)})
$('inspect').onclick=()=>$('drawer').showModal()
$('c0').onclick=()=>pick(0)
$('c1').onclick=()=>pick(1)
$('reset').onclick=()=>pick(which)
$('auto').onclick=()=>{
 if(!started)return
 if(target())walk(target().slice(0,2))
 else pick(which?0:1)
}
board.addEventListener('click',e=>{
 if(!started)return
 const b=board.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)*W/b.width),y=Math.floor((e.clientY-b.top)*H/b.height)
 if(target()&&x===target()[0]&&y===target()[1]-1)walk(target().slice(0,2))
 else walk([x,y])
})
document.addEventListener('keydown',e=>{
 if(!started||$('drawer').open||e.metaKey||e.ctrlKey||e.altKey)return
 const d=({arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]})[e.key.toLowerCase()]
 if(!d)return
 e.preventDefault();stop()
 const p=[pos[0]+d[0],pos[1]+d[1]]
 if(ok(...p)){$('story').textContent=line;take(p)}
 else{reveal=route(target());render()}
})
Promise.all(sheets.map(i=>i.decode())).then(()=>{started=true;pick(0)}).catch(()=>{$('story').textContent='The tiles failed to load. Refresh with both PNG sheets available.'})
})();
