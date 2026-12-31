'use strict'
;(()=>{
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg', W=20
const {floor,abs,round,min,max}=Math, count=stops.length
const coords=n=>[n%W,floor(n/W)], pos=n=>coords(n).map(x=>x*25+12.5)
const cell=(x,y)=>y*W+x, plain=n=>'row '+(floor(n/W)+1)+', column '+(n%W+1)
function elem(name,attrs,root,txt){
 let n=document.createElementNS(NS,name)
 for(let [k,v] of Object.entries(attrs))n.setAttribute(k,v)
 if(txt)n.textContent=txt
 root.append(n)
 return n
}
let storage='crossings/wordsearch/v1',progress=stops.map(()=>new Set()),current=0
try{
 let j=JSON.parse(localStorage.getItem(storage)||'null')
 if(j&&j.found?.length===count){
  let m=stops.map((s,k)=>new Set(j.found[k].filter(i=>Number.isInteger(i)&&s.paths[i])))
  progress=m
  if(Number.isInteger(j.current)&&stops[j.current])current=j.current
 }
}catch{}
let link=location.hash.match(/^#stop-([1-4])$/)
if(link)current=Number(link[1])-1
let puzzle,done,start=-1,spot=0,peek=-1,drag=null,zoom=false,key=false,arming=false
const board=$('board'),guide={across:'Right or down',down:'Right, down or diagonally down',any:'All eight directions'},labels={across:'Easy',down:'Medium',any:'Hard'}
const save=()=>{try{localStorage.setItem(storage,JSON.stringify({current,found:progress.map(set=>[...set])}))}catch{}}
const say=s=>$('feedback').textContent=s
function line(a,b,col,parent,width=21){
 const [x1,y1]=pos(a),[x2,y2]=pos(b)
 return elem('line',{x1,y1,x2,y2,stroke:col,'stroke-width':width,'stroke-linecap':'round'},parent)
}
function updateMark(){
 $('marked').replaceChildren()
 puzzle.paths.forEach(([,a,b],i)=>{
  if(done.has(i))line(a,b,'#a3dfc4',$('marked'))
  else if(key)line(a,b,'#ffdaa0',$('marked'))
 })
}
function paint(n=start){
 const preview=$('preview')
 preview.replaceChildren()
 if(peek>=0&&start<0)line(puzzle.paths[peek][1],puzzle.paths[peek][1],'#ffba6c',preview,23)
 if(start>=0){
  let [x,y]=coords(start),[u,v]=coords(n),dx=abs(x-u),dy=abs(y-v)
  let valid=dx===0||dy===0||dx===dy
  line(start,valid?n:start,valid?'#ffbb75':'#ff9173',preview)
 }
 $('undo').hidden=start<0&&peek<0
}
function focusCell(n,center=false){
 let [x,y]=coords(n);spot=n
 $('cursor').setAttribute('x',1+25*x)
 $('cursor').setAttribute('y',1+25*y)
 if(zoom){
  let sc=$('scroll'),step=board.clientWidth/W
  function scrollAxis(x,dim,size){
   let a=(x+.5)*step,margin=step*.65
   if(center||a-margin<sc[dim]||a+margin>sc[dim]+sc[size])sc[dim]=a-sc[size]/2
  }
  scrollAxis(x,'scrollLeft','clientWidth');scrollAxis(y,'scrollTop','clientHeight')
 }
}
function note(){
 $('tip').textContent=key?'Gold shows the remaining answers.':peek>=0?puzzle.paths[peek][0]+' starts at '+plain(puzzle.paths[peek][1])+'.':done.size===puzzle.paths.length?'All 12 found. Your ticket is stamped.':'Pick a word for its first letter.'
 $('hint').disabled=key||done.size===puzzle.paths.length
 Array.from($('words').children).forEach((b,i)=>{
  b.className=done.has(i)?'done':i===peek?'peek':''
  b.disabled=key||done.has(i)
  b.setAttribute('aria-label',b.textContent+(done.has(i)?', found':', show first letter'))
 })
}
function tell(){
 if(key)say('Answer key open. Hide it to keep playing.')
 else if(done.size===puzzle.paths.length)say(progress.every((d,k)=>d.size===stops[k].paths.length)?'All four stops complete. You found 48 words!':'All 12 found. On to the next stop!')
 else say(guide[puzzle.mode]+' · '+(zoom?'Tap both ends. Scroll to move.':'Tap both ends or drag.'))
}
function cancel(){start=-1;drag=null;peek=-1;paint();note();tell()}
function hint(i){
 if(key||done.has(i)||i<0)return
 start=-1;drag=null;peek=i
 let [name,a]=puzzle.paths[i]
 focusCell(a,true);paint();note()
 say(name+' starts at '+plain(a)+'.')
}
function disarm(){arming=false;$('reset').textContent='Restart this puzzle';$('resetmsg').textContent=''}
function stats(){
 $('found').textContent=done.size
 Array.from($('pins').children).forEach((p,i)=>p.classList.toggle('on',i<done.size))
 Array.from($('route').children).forEach((b,i)=>{
  b.classList.toggle('complete',progress[i].size===stops[i].paths.length)
  b.setAttribute('aria-label',stops[i].title+', '+stops[i].tag+', '+progress[i].size+' of 12 found')
  b.setAttribute('aria-current',String(i===current))
 })
 $('advance').querySelector('span').textContent=current===count-1?'First stop':'Next stop'
 $('solution').setAttribute('aria-pressed',String(key))
 $('solution').textContent=key?'Hide key':'Show key'
 board.setAttribute('aria-disabled',String(key))
 updateMark();paint();note()
}
function begin(n){
 start=n;focusCell(n);paint()
 say('From '+puzzle.grid[n]+' at '+plain(n)+'. Choose the other end.')
}
function finish(n){
 let first=start
 if(first===n){cancel();return}
 let i=puzzle.paths.findIndex(([,a,b])=>(a===first&&b===n)||(b===first&&a===n))
 start=-1;drag=null;focusCell(n)
 if(i<0){
  let [a,b]=coords(first),[c,d]=coords(n)
  say(a!==c&&b!==d&&abs(a-c)!==abs(b-d)?'Use a straight line across, down or diagonally.':'That line misses. Try another pair of letters.')
  paint();return
 }
 peek=-1
 let name=puzzle.paths[i][0],was=done.has(i)
 done.add(i);save();stats()
 if(done.size===puzzle.paths.length)tell()
 else say(was?name+' is already marked.':name+' found · '+(puzzle.paths.length-done.size)+' to go')
}
function zoomTo(value){
 zoom=value;$('scroll').classList.toggle('big',zoom)
 $('zoom').textContent=zoom?'Fit grid':'Zoom in'
 $('zoom').setAttribute('aria-pressed',String(zoom))
 if(zoom)focusCell(spot,true)
 else{$('scroll').scrollLeft=0;$('scroll').scrollTop=0}
 tell()
}
function choose(i,change=false){
 current=i;done=progress[i];puzzle=stops[i];start=-1;drag=null;spot=0;peek=-1;key=false
 if(change){try{history.replaceState(null,'','#stop-'+(i+1))}catch{}}
 document.title=puzzle.title+' · Crossings · Free word search'
 $('stamp').style.transform=$('coast').style.transform='translateX(-'+(i*25)+'%)'
 $('stop').textContent='Stop 0'+(i+1)+' / '+puzzle.time
 $('title').textContent=puzzle.title
 $('difficulty').textContent=labels[puzzle.mode]
 $('intro').textContent=puzzle.intro
 $('typeset').replaceChildren()
 for(let j=0;j<puzzle.grid.length;j++){
  const [x,y]=pos(j)
  elem('text',{x,y:y+6.35},$('typeset'),puzzle.grid[j])
 }
 $('words').replaceChildren()
 puzzle.paths.forEach(([name],j)=>{
  let b=document.createElement('button');b.textContent=name
  b.onclick=()=>hint(j);$('words').append(b)
 })
 board.classList.remove('keys')
 focusCell(0);zoomTo(false);stats();disarm();save()
}
function point(e){
 let r=board.getBoundingClientRect()
 let x=floor((e.clientX-r.left)/r.width*W),y=floor((e.clientY-r.top)/r.height*W)
 if(x<0||y<0||x>=W||y>=W)return -1
 return cell(x,y)
}
board.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||key||e.button!==0||drag)return
 let n=point(e)
 if(n<0)return
 board.classList.remove('keys');disarm()
 board.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,n,first:start}
 if(zoom)return
 if(start<0)begin(n);else paint(n)
})
board.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||zoom||key)return
 let n=point(e)
 if(n>=0)paint(n)
})
board.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId||key)return
 let {n,first}=drag,at=point(e);drag=null
 if(board.hasPointerCapture(e.pointerId))board.releasePointerCapture(e.pointerId)
 if(at<0){start=first;paint();if(start<0)tell();return}
 if(zoom){if(n!==at)return;if(first===-1)begin(at);else finish(at);return}
 if(first>=0||at!==n)finish(at)
 else paint()
})
function abandon(e){
 if(drag&&e.pointerId===drag.id){start=drag.first;drag=null;paint();if(start<0)tell()}
}
board.addEventListener('pointercancel',abandon)
board.addEventListener('lostpointercapture',abandon)
board.addEventListener('keydown',e=>{
 if(key||drag||e.ctrlKey||e.metaKey||e.altKey)return
 let [x,y]=coords(spot)
 switch(e.key){
  case 'ArrowRight':x=min(W-1,x+1);break
  case 'ArrowLeft':x=max(0,x-1);break
  case 'ArrowDown':y=min(W-1,y+1);break
  case 'ArrowUp':y=max(0,y-1);break
  case 'Home':x=0;break
  case 'End':x=W-1;break
  case 'Enter':case ' ':e.preventDefault();if(!e.repeat){if(start<0)begin(spot);else finish(spot)}return
  case 'Escape':e.preventDefault();cancel();return
  default:return
 }
 e.preventDefault();board.classList.add('keys');focusCell(cell(x,y));paint(spot)
 say(puzzle.grid[spot]+' · '+plain(spot)+(start<0?'':' · from '+plain(start)))
})
board.addEventListener('blur',()=>board.classList.remove('keys'))
$('hint').onclick=()=>{
 let i=peek
 for(let j=0;j<puzzle.paths.length;j++){i=(i+1)%puzzle.paths.length;if(!done.has(i)){hint(i);return}}
}
$('zoom').onclick=()=>{cancel();zoomTo(!zoom)}
$('solution').onclick=()=>{key=!key;cancel();stats()}
$('undo').onclick=cancel
$('advance').onclick=()=>{
 choose((current+1)%count,true)
 $('route').scrollIntoView({block:'start'})
}
$('reset').onclick=()=>{
 if(!arming){arming=true;$('reset').textContent='Confirm restart';$('resetmsg').textContent='Select again to clear the marks for '+puzzle.title+'.';return}
 done.clear();choose(current);$('route').scrollIntoView({block:'start'})
}
document.addEventListener('pointerdown',e=>{if(arming&&e.target!==$('reset'))disarm()})
$('reset').addEventListener('blur',disarm)
stops.forEach(({tag,time},i)=>{
 let b=document.createElement('button'),a=document.createElement('span'),n=document.createElement('span')
 a.className='time';a.textContent=time;n.textContent=tag;b.append(a,n)
 b.onclick=()=>choose(i,true);$('route').append(b)
})
for(let i=0;i<12;i++)$('pins').append(document.createElement('i'))
$('game').hidden=false
choose(current)
})()

