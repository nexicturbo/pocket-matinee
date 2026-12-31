'use strict'
const $=s=>document.querySelector(s),all=(s,f)=>document.querySelectorAll(s).forEach(f)
const put=(p,tag,cls='')=>{const e=document.createElement(tag);e.className=cls;p.append(e);return e}
const bind=(q,f)=>$(q).addEventListener('click',f)
const field=$('#stage'),canvas=$('#world'),ctx=canvas.getContext('2d',{alpha:false})
const sheet=new Image(),land=new Image()
const prefers=matchMedia('(prefers-reduced-motion: reduce)').matches
const skins={},swatches={},keys=new Set()
const W=432,H=240,clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi)),point=(x,y)=>({x,y})
let time=0,actor=0,facing=1,x=212,y=166,step=0,tap=null,jid=null,jx=0,jy=0,mode='',pending=null,cam=0,frame=0
let score=0,elapsed=0,charges=3,refill=0,boost=0,dx=0,dy=0,toast=0,walked=false,finished=false,visible=true
let dusk=false,petals=!prefers,sound=0,muted=0,audio=null,skinReady=false
const fruit=[[98,157],[145,199],[177,141],[286,186],[337,159]],basket=[364,145],taken=new Set(),dots=[]
const getSkin=k=>'url("'+skins[k]+'")'
function drawPart(c,k,x,y,scale=1){
 const [u,v,w,h]=pieces[k]
 c.drawImage(sheet,u,v,w,h,Math.round(x),Math.round(y),w*scale,h*scale)
}
function art(el,key){
 const bounds=pieces[key||el.dataset.art]
 if(!bounds)return
 el.setAttribute('aria-hidden','true')
 el.dataset.art=key||el.dataset.art
 ;['x','y','w','h'].forEach((v,i)=>el.style.setProperty('--'+v,bounds[i]))
}
function skin(el,k){
 k=k||el.dataset.skin
 const b=el.classList.contains('btn'),name=b?k+'-idle':k
 const [l,t,r,bt]=nine[name]
 const p=el.style
 el.dataset.skin=k
 p.setProperty('--cuts',[t,r,bt,l].join(' '))
 p.setProperty('--edges',[t,r,bt,l].map(v=>'calc('+v+' * var(--p))').join(' '))
 p.setProperty('--src',getSkin(name))
 if(b){p.setProperty('--hot',getSkin(k+'-hover'));p.setProperty('--down',getSkin(k+'-down'))}
}
function prepare(){
 for(const k of [...Object.keys(nine),'thumb']){
  const a=document.createElement('canvas');a.width=pieces[k][2];a.height=pieces[k][3];drawPart(a.getContext('2d'),k,0,0);skins[k]=a.toDataURL()
 }
 document.documentElement.style.setProperty('--thumb',getSkin('thumb'))
 all('[data-art]',e=>art(e));all('[data-skin]',e=>skin(e))
}
function range(e,v){e.value=v;e.style.setProperty('--volume',v+'%');$('output[for='+e.id+']').textContent=v+'%'}
function pop(level=sound,kind=0){
 if(level<=0)return
 try{
  audio=audio||new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
  const start=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
  const duration=kind?.115:.068
  osc.type='sine';osc.frequency.setValueAtTime(kind?430:240,start);osc.frequency.exponentialRampToValueAtTime(kind?950:105,start+duration)
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.105*level/100,start+.009);gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+duration+.01)
 }catch{}
}
function setSound(n){sound=n;range($('#volume'),n);art($('#sound i'),n?'sound':'quiet');$('#mute').textContent=n?'Mute':'Turn on'}
function audioMenu(open){$('#mix').hidden=!open;$('#sound').setAttribute('aria-expanded',String(open))}
function hearts(el,count){
 if(el.childElementCount!==3){el.replaceChildren();for(let i=0;i<3;i++)put(el,'i')}
 ;[...el.children].forEach((v,i)=>art(v,i<count?'heart1':'heart0'))
 el.setAttribute('aria-label',count+' of 3 charges')
}
function bar(id,n,m){const s=$(id);s.style.setProperty('--empty',(100-100*n/m)+'%');s.parentElement.setAttribute('aria-valuenow',n)}
function updateHUD(){
 hearts($('#lives'),charges)
 $('#tally').textContent=taken.size+'/5'
 bar('#basketBar',taken.size,5)
 $('#mission span').textContent=taken.size===5?'To the cart!':taken.size?(5-taken.size)+' left':'Pick 5 oranges'
 art($('#mission i'),taken.size===5?'flag':'basket')
 $('#dash').setAttribute('aria-disabled',String(!charges))
 $('#dash').style.filter=charges?'':'grayscale(.76)'
}
function setActor(n){
 actor=n;art($('#who i'),'player'+n)
 all('.actor',(e,i)=>e.setAttribute('aria-pressed',String(n===i)))
}
function resetStick(){
 if(jid!=null&&$('#stick').hasPointerCapture(jid))$('#stick').releasePointerCapture(jid)
 jid=null;jx=jy=0;$('#thumb').style.removeProperty('--dx');$('#thumb').style.removeProperty('--dy')
}
function stop(){resetStick();keys.clear();tap=null;boost=0;$('#dash').classList.remove('pressed')}
function restart(){
 x=212;y=166;facing=1;taken.clear();score=0;elapsed=0;walked=finished=false;charges=3;refill=0;toast=0;step=0;dots.length=0;stop();updateHUD()
}
function resume(){
 mode='';$('#cover').hidden=true;field.focus({preventScroll:true})
}
function dialog(type){
 audioMenu(false);stop();mode=type
 const result=type==='won'||type==='demo',choose=type==='who',preview=type==='demo'||type==='pause-preview'
 const answers=$('#answers'),extras=$('#extras'),who=actor?'Fig':'Pip'
 $('#cover').hidden=false;answers.replaceChildren();extras.replaceChildren()
 let title=result?'Fresh delivery!':choose?'Pick a helper':'Take a break?'
 let message=result?(type==='demo'?'Sample round · 750 points':who+' brought back all five oranges in '+elapsed.toFixed(1)+' seconds. '+score+' points!'):choose?'Swap helpers without losing your oranges.':'Your basket will be right here.'
 $('#title').textContent=title;$('#line').textContent=message
 art($('#badge'),result?'medal1':'medal0')
 if(result)for(let i=0;i<3;i++)art(put(extras,'i'),i<(type==='demo'?2:elapsed<20?3:elapsed<36?2:1)?'star1':'star0')
 if(choose)for(let i=0;i<2;i++)art(put(extras,'i'),'player'+i)
 const choice=(label,style,act)=>{let b=put(answers,'button','btn');b.textContent=label;skin(b,style);b.onclick=()=>{pop();act()}}
 if(choose){for(let i=0;i<2;i++)choice(i?'Fig':'Pip',i===actor?'mint':'cream',()=>{setActor(i);resume()})}
 else if(preview){choice('Back','cream',()=>{resume();$('#cabinet').scrollIntoView();$(type==='demo'?'#overDemo':'#dialogDemo').focus({preventScroll:true})});choice('Play','mint',resume)}
 else if(result){choice('Replay','peach',()=>{restart();resume()});choice('Collection','cream',()=>{restart();resume();$('#cabinet').scrollIntoView();$('#stretch').focus({preventScroll:true})})}
 else{choice('Resume','mint',resume);choice('Restart','cream',()=>dialog('again'))}
 if(type==='again'){title='Start over?';$('#title').textContent=title;$('#line').textContent='This clears the current basket.';answers.replaceChildren();choice('Keep playing','mint',resume);choice('Restart','peach',()=>{restart();resume()})}
 answers.querySelector('button').focus({preventScroll:true})
}
function gotoField(type){
 field.scrollIntoView({block:'center'});field.focus({preventScroll:true})
 if(type)dialog(type)
 else{if(finished)restart();resume();audioMenu(false)}
}
function aim(){
 let a=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))+jx
 let b=Number(keys.has('ArrowDown')||keys.has('KeyS'))-Number(keys.has('ArrowUp')||keys.has('KeyW'))+jy
 if(tap){a=tap.x-x;b=tap.y-y;if(Math.hypot(a,b)<2.7){a=b=0;tap=null}}
 const d=Math.max(1,Math.hypot(a,b));return [a/d,b/d]
}
function dash(){
 if(mode||charges<=0||boost>0)return
 const a=aim();dx=a[0];dy=a[1]
 if(!dx&&!dy)dx=facing
 if(charges===3)refill=0
 charges--;boost=.17;walked=true;pop(sound,1);updateHUD();$('#dash').classList.add('pressed')
}
function sparkle(x,y,n){
 if(prefers)return
 for(let i=0;i<n;i++){
  const a=Math.random()*Math.PI*2,r=18+Math.random()*45
  dots.push({x,y,u:r*Math.cos(a),v:r*Math.sin(a)-27,t:.35+Math.random()*.35,c:['#fff8ce','#ffad1f','#ff713b'][i%3]})
 }
}
function tick(dt){
 if(mode)return
 const [vx,vy]=boost>0?[dx,dy]:aim()
 if(walked)elapsed+=dt
 if(charges<3){refill+=dt;if(refill>1.8){refill=0;charges++;updateHUD()}}
 if(vx||vy){
  walked=true;const speed=boost>0?236:86
  if(Math.abs(vx)>.03)facing=vx<0?-1:1
  x=clamp(x+vx*dt*speed,24,408);y=clamp(y+vy*dt*speed,135,205);step+=dt*11
 }else step=0
 if(boost>0){boost=Math.max(0,boost-dt);if(boost===0)$('#dash').classList.remove('pressed')}
 for(let i=0;i<fruit.length;i++){
  let [a,b]=fruit[i];if(!taken.has(i)&&Math.hypot(x-a,y-b)<16){
   taken.add(i);score+=100;toast=.78;sparkle(a,b-13,13);pop(sound,1);updateHUD()
  }
 }
 if(!finished&&taken.size===5&&Math.hypot(x-basket[0],y-basket[1])<23){finished=true;score+=250;dialog('won')}
 if(toast>0)toast-=dt
 for(let i=dots.length-1;i>=0;i--){const t=dots[i];t.x+=t.u*dt;t.y+=t.v*dt;t.v+=110*dt;t.t-=dt;if(t.t<=0)dots.splice(i,1)}
}
function resize(){
 canvas.width=Math.min(W,Math.max(197,Math.round(H*canvas.clientWidth/Math.max(1,canvas.clientHeight))));canvas.height=H;ctx.imageSmoothingEnabled=false
 if(skinReady)draw()
}
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function trail(x,y,xx,yy,c,w=1){
 const steps=Math.max(Math.abs(x-xx),Math.abs(y-yy),1)
 for(let i=0;i<=steps;i++)box(x+(xx-x)*i/steps,y+(yy-y)*i/steps,w,w,c)
}
function scenery(t){
 for(let i=0;i<4;i++){
  const a=t*.54+i*Math.PI*.5,u=Math.cos(a),v=Math.sin(a),X=233,Y=68
  trail(X,Y,X+19*u,Y+19*v,'#76483a')
  for(let j=6;j<=18;j++){
   for(let k=1;k<=4;k++)box(X+u*j-k*v,Y+v*j+k*u,1,1,k===4?'#da9551':'#fff5c2')
  }
 }
 box(231,66,5,5,'#8c5243');box(232,67,3,3,'#ffeab0')
 for(let i=0;i<4;i++){
  const X=((t*6+i*31+13)%486)-12,Y=46+i*3+4*Math.sin(.81*t+i*3)
  const v=Math.round(Math.sin(t*3+i)*1.3)
  box(X,Y,2,1,'#7f785d');trail(X-3,Y-1+v,X,Y,'#6a775e');trail(X+4,Y-1+v,X+1,Y,'#6a775e')
 }
 if(petals)for(let i=0;i<23;i++){
  let x0=(i*57+12*t+Math.sin(t+i)*4)%453-7,y0=((i*33+5*t)%173)+56
  box(x0,y0,2,1,i%3?'#fff4be':'#f9bf60');if(i%4===0)box(x0+2,y0-1,1,1,'#fff0b6')
 }
 if(dusk){
  box(0,0,432,240,'rgba(53,29,95,.44)')
  for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){
    if(i*i+j*j<223&&(i-6)*(i-6)+(j+4)*(j+4)>172)box(213+i,42+j,1,1,'#ffe680')
  }
  for(let i=0;i<26;i++){let X=i*47%431,Y=i*17%63+4;box(X,Y,1,1,'#fff1a8');if((i+t*2)%12<2){box(X-1,Y,3,1,'#ffe285');box(X,Y-1,1,3,'#ffe285')}}
  box(230,75,3,4,'#ffdb78');box(230,83,3,4,'#fff097')
  for(const X of [333,397]){box(X-2,106,6,7,'#ffa535');box(X-1,107,4,5,'#fff6af')}
 }
}
function draw(){
 const t=prefers?2:time;cam=clamp(Math.round(x-canvas.width/2),0,W-canvas.width)
 ctx.setTransform(1,0,0,1,-cam,0);ctx.drawImage(land,0,0);scenery(t)
 if(tap){box(tap.x-4,tap.y,9,1,'#fff8ba');box(tap.x,tap.y-4,1,9,'#fff8ba')}
 const shadow=(x,y,w)=>{box(x-w+1,y-1,w*2-2,3,'#773e3b48');box(x-w+4,y-2,w*2-8,4,'#773e3b23')}
 for(let i=0;i<fruit.length;i++){
  if(taken.has(i))continue
  const [a,b]=fruit[i];shadow(a,b,9)
  const top=b-27+2*Math.sin(t*2.5+i*2)
  drawPart(ctx,'orange',a-12,top)
  if(Math.cos(t*2.7+i*3)>.23){box(a+7,top+2,5,1,'#fffbda');box(a+9,top,1,5,'#fffbda')}
 }
 if(taken.size===fruit.length){
  const n=Math.sin(t*4)*2
  drawPart(ctx,'flag',355,48+n);box(361,69+n,8,2,'#fff7c5');box(363,71+n,4,2,'#fff7c5')
 }
 shadow(x,y,14)
 let move=step?Math.floor(step)%6:(t%4.3<.17?7:0)
 if(boost>0)for(let i=1;i<4;i++)box(x-7*dx*i-1,y-12-7*dy*i+((i%3)-1)*5,5,2,'#fff6bb')
 ctx.save();ctx.translate(Math.round(x),Math.round(y+((step&&actor)?Math.sin(step*2)*2:0)));ctx.scale(facing,1);drawPart(ctx,actor?'fig':'pip'+move,-16,-34);ctx.restore()
 if(toast>0){let a=Math.round(x),b=Math.round(y-45-(.78-toast)*14);ctx.font='10px Peel,monospace';ctx.textAlign='center';ctx.fillStyle='#57313e';ctx.fillText('+100',a+1,b+1);ctx.fillStyle='#fffde8';ctx.fillText('+100',a,b)}
 for(let p of dots){box(p.x-1,p.y,3,1,p.c);box(p.x,p.y-1,1,3,p.c)}
 if(canvas.width<W){
  let remaining=taken.size===5?[basket]:fruit.filter((_,i)=>!taken.has(i))
  const off=remaining.filter(([a,b])=>a<cam+10||a>cam+canvas.width-10)
  for(const side of [-1,1])if(off.some(([a])=>side<0?a<cam+10:a>cam+canvas.width-10)){
   ctx.save();ctx.translate(side<0?cam+12:cam+canvas.width-12,124);ctx.scale(side,1);drawPart(ctx,'arrow',-10,-10);ctx.restore()
  }
 }
}
function loop(now){
 const dt=Math.min((now-frame)/1000,.05)
 if(visible&&!document.hidden&&!mode&&dt>=1/61){
  time+=dt;tick(dt*.5);tick(dt*.5);draw();frame=now
 }else if(!visible||document.hidden||mode)frame=now
 requestAnimationFrame(loop)
}
function controls(){
 const stick=$('#stick')
 function target(ev){
  if(mode)return
  const r=canvas.getBoundingClientRect()
  tap={x:clamp(cam+(ev.clientX-r.left)/r.width*canvas.width,24,408),y:clamp((ev.clientY-r.top)/r.height*H,135,205)}
  const px=cam+(ev.clientX-r.left)/r.width*canvas.width,py=(ev.clientY-r.top)/r.height*H
  for(let i=0;i<fruit.length;i++){
   const [fx,fy]=fruit[i]
   if(!taken.has(i)&&Math.abs(fx-px)<16&&Math.abs(fy-py-14)<18){tap=point(fx,fy);break}
  }
  if(taken.size===5&&tap.x>317&&tap.y<=154)tap=point(...basket)
  if(jid!=null)tap=null
 }
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;field.focus({preventScroll:true});audioMenu(false);target(e);canvas.setPointerCapture(e.pointerId)})
 canvas.addEventListener('pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))target(e)})
 function move(ev){
   if(ev.pointerId!==jid)return
   const r=stick.getBoundingClientRect(),m=r.width*.31,ax=ev.clientX-r.left-r.width/2,ay=ev.clientY-r.top-r.height/2
   const w=Math.max(m,Math.hypot(ax,ay));jx=ax/w;jy=ay/w
   if(Math.hypot(jx,jy)<.12)jx=jy=0
   $('#thumb').style.setProperty('--dx',jx*m+'px');$('#thumb').style.setProperty('--dy',jy*m+'px')
 }
 stick.addEventListener('pointerdown',e=>{
   if(mode||jid!=null)return
   field.focus({preventScroll:true});e.preventDefault();audioMenu(false);jid=e.pointerId;tap=null;stick.setPointerCapture(jid);move(e)
 })
 for(const name of ['pointercancel','lostpointercapture','pointerup'])stick.addEventListener(name,e=>{if(e.pointerId===jid)resetStick()})
 stick.addEventListener('pointermove',move)
 $('#dash').addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();field.focus({preventScroll:true});dash()}})
 $('#dash').addEventListener('click',e=>{if(e.detail===0)dash()})
 document.addEventListener('keydown',e=>{
   if(mode){
    if(e.key==='Escape'&&mode!=='won'){e.preventDefault();resume()}
    if(e.key==='Tab'){e.preventDefault();const b=[...$('#answers').children];b[(b.indexOf(document.activeElement)+1)%b.length].focus({preventScroll:true})}
    return
   }
   if(e.key==='Escape'&&!$('#mix').hidden){audioMenu(false);$('#sound').focus();return}
   if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey||!visible)return
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(e.code)){
    if(!field.contains(e.target)&&e.target!==document.body)return
    e.preventDefault();tap=null;keys.add(e.code)
   }else if(e.code==='Space'&&(e.target===field||e.target===document.body)){
    e.preventDefault();if(!e.repeat)dash()
   }else if((e.code==='KeyP'||e.code==='Escape')&&field.contains(e.target)&&!e.repeat){e.preventDefault();dialog('pause')}
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.audio'))audioMenu(false)})
 bind('#sound',()=>audioMenu($('#mix').hidden));bind('#mute',()=>{
  if(sound){muted=sound;setSound(0)}else{setSound(muted||45);pop(sound,1)}
 })
 $('#volume').oninput=e=>setSound(+e.target.value)
 $('#volume').onchange=()=>pop(sound,1)
 bind('#who',()=>dialog('who'));bind('#pause',()=>dialog('pause'))
 new ResizeObserver(resize).observe(field)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)stop()},{threshold:0}).observe(field)
}
function demos(){
 let credits=750,shown=750,meter=70,rating=4,wave=0
 const stars=$('.rating')
 for(let i=0;i<5;i++){let b=put(stars,'button','clear');put(b,'i');b.setAttribute('aria-label','Rate '+(i+1)+' of 5');b.onclick=()=>{rating=i+1;illustrate();pop()}}
 const illustrate=()=>{
  hearts($('#units'),Math.ceil(meter*.03));bar('#energy',meter,100)
  all('.rating button',(b,i)=>{art(b.querySelector('i'),i<rating?'star1':'star0');b.setAttribute('aria-pressed',String(i+1===rating))})
  cancelAnimationFrame(wave)
  const count=()=>{
    shown+=Math.sign(credits-shown)*(prefers?Math.abs(credits-shown):Math.ceil(Math.abs(credits-shown)*.13))
    $('#counter').textContent=String(shown).padStart(4,'0')
    if(credits!==shown)wave=requestAnimationFrame(count)
  }
  count()
 };illustrate()
 bind('#give',()=>{meter=Math.min(100,meter+34);credits=Math.min(9999,credits+125);illustrate();pop()})
 bind('#take',()=>{if(!meter)return;meter=Math.max(0,meter-34);credits=Math.max(0,credits-50);illustrate();pop()})
 bind('#controlDemo',()=>gotoField(''))
 bind('#dialogDemo',()=>gotoField('pause-preview'));bind('#overDemo',()=>gotoField('demo'))
 function toggle(sel,n){const el=$(sel);art(el.querySelector('i'),n?'toggle-on':'toggle-off');el.setAttribute('aria-checked',String(n))}
 toggle('#effects',petals)
 bind('#effects',()=>{petals=!petals;toggle('#effects',petals);pop()})
 bind('#dusk',()=>{dusk=!dusk;toggle('#dusk',dusk);pop();draw();gotoField('')})
 all('.actor',(el,n)=>el.onclick=()=>{setActor(n);pop();draw()})
 const slider=$('#testvol');range(slider,45)
 slider.oninput=()=>range(slider,slider.value);slider.onchange=()=>pop(+slider.value,1)
 bind('#beep',()=>pop(+slider.value,1))
 let i=0
 const words=['Visit the farm stand','Go','Collect every orange in the orchard','Next day','Open the picnic basket']
 const word=$('#word')
 const change=()=>$('#stretch span').textContent=word.value.trim()||'Go'
 word.oninput=change
 bind('[data-act="play"]',()=>gotoField(''))
 bind('[data-act="label"]',()=>{i=(i+1)%words.length;word.value=words[i];change();pop()})
 bind('[data-act="reset"]',()=>{i=0;word.value=words[i];change();pop()})
 bind('#stretch',()=>{let b=$('#stretch');b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),155);pop()})
}
async function boot(){
 const load=(im,src)=>new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=src})
 try{
  await Promise.all([load(sheet,'skins.png'),load(land,'grove.png'),document.fonts.load('20px Peel')])
  prepare();restart();setSound(0);controls();demos();skinReady=true;resize();$('#load').hidden=true
  requestAnimationFrame(loop)
 }catch(e){$('#load').textContent='The orchard could not load. Please refresh.';console.error(e)}
}
boot()
