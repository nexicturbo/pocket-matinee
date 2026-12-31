'use strict';
(()=>{
 const $=id=>document.getElementById(id), q=sel=>document.querySelector(sel)
 const label=['A · Gate','B · Exit','C · Snacks']
 const days=['Fri','Sat','Sun']
 const atlas=['West lane and ticket booth.','East lane and exit sign.','Service mirror at the snack counter.']
 const v={mode:'start',n:0,cam:0,reel:0,val:0,choice:null,action:null,tags:[],log:[],outcome:null,assist:0,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
 let sound=false,ac,room,prevInfo='',hintLevel=0,buttonTimer=0,hold=null,loopSound=null
 const hot=$('hot'),base=$('lot'),box=$('art'),story=$('story'),actions=$('actions'),book=$('book')
 const el=(tag,txt='',klass='')=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(klass)n.className=klass;return n}
 const clamp=(x,l=0,h=100)=>Math.max(l,Math.min(h,x))
 const keys=e=>e.key==='Enter'||e.key===' '
 function size(){
   const w=Math.min(box.clientWidth,box.clientHeight*1.6)
   hot.style.width=w+'px';hot.style.height=w/1.6+'px'
 }
 new ResizeObserver(size).observe(box)
 function startFX(){
   if(!window.AudioContext&&!window.webkitAudioContext)return
   if(!ac){
     ac=new (window.AudioContext||window.webkitAudioContext)()
     room=ac.createGain();room.gain.value=.28;room.connect(ac.destination)
     const sample=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=sample.getChannelData(0)
     for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
     const rain=ac.createBufferSource();rain.buffer=sample;rain.loop=true
     let eq=ac.createBiquadFilter();eq.type='lowpass';eq.frequency.value=1550;let level=ac.createGain();level.gain.value=.083
     rain.connect(eq);eq.connect(level);level.connect(room);rain.start()
   }
   ac.resume().catch(()=>{})
 }
 function fx(kind='click'){
   if(!sound||!ac||document.hidden)return
   const t=ac.currentTime
   function thud(a,low,high,strength,dur,shape='sine'){
     const o=ac.createOscillator(),g=ac.createGain(),u=t+a
     o.type=shape;o.frequency.setValueAtTime(low,u);o.frequency.exponentialRampToValueAtTime(high,u+dur)
     g.gain.setValueAtTime(.00001,u);g.gain.exponentialRampToValueAtTime(strength,u+.002)
     g.gain.exponentialRampToValueAtTime(.00001,u+dur);o.connect(g);g.connect(room)
     o.start(u);o.stop(u+dur+.005)
   }
   if(kind==='ring'){
     for(let j of [0,.31])for(let i=0;i<5;i++){thud(j+i*.039,1126,1119,.125,.114);thud(j+i*.039,1737,1731,.055,.134)}
   }else if(kind==='print'){
     thud(0,131,67,.78,.151);for(let k=0;k<8;k++)thud(.11+k*.026,640+k*35,162,.125,.034,'triangle')
   }else if(kind==='tape'){
     thud(0,281,57,.85,.142);thud(.123,114,57,.69,.203)
     thud(.16,454,1030,.04,.374,'triangle')
   }else if(kind==='dial'){thud(0,908,262,.144,.029,'triangle')}
   else if(kind==='knock'){for(let d of [0,.273,.55])thud(d,157,76,.96,.17,'triangle')}
   else {thud(0,510,104,.27,.053,'triangle');thud(.025,151,87,.34,.091)}
 }
 $('sound').onclick=()=>{
    if(!sound)startFX()
    if(!ac){$('sound').textContent='Unavailable';return}
    sound=!sound;room.gain.setTargetAtTime(sound?.28:0,ac.currentTime,.02)
    $('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent=sound?'Sound on':'Sound off'
    if(sound)fx('click')
 }
 document.addEventListener('visibilitychange',()=>{if(ac&&sound){if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})}})
 function button(text,run,main=false,host=actions,ident=''){
   let b=el('button',text,main?'main':'')
   if(ident)b.id=ident
   if(main){let a=el('span','→');a.setAttribute('aria-hidden','true');b.append(a)}
   b.type='button';b.onclick=()=>{fx();run()};host.append(b);return b
 }
 function spot(x,y,w,h,caption,run){
   let b=button('',run,false,hot)
   b.setAttribute('aria-label',caption);b.title=caption
   b.style.cssText='left:'+x/6.4+'%;top:'+y/4+'%;width:'+w/6.4+'%;height:'+h/4+'%;'
   return b
 }
 function row(){const wrap=el('div','','row');actions.append(wrap);return wrap}
 function say(s=''){if($('feedback').textContent!==s)$('feedback').textContent=s}
 function image(s){base.setAttribute('aria-label',s)}
 function line(s){if(!v.log.includes(s))v.log.push(s)}
 function open(kind,date,head,description,alt,tty='CLOSING WEEKEND'){
   const initial=v.mode==='start'&&kind==='start'
   clearTimeout(buttonTimer);buttonTimer=0;hold=null
   if(loopSound)clearInterval(loopSound);loopSound=null
   actions.replaceChildren();hot.replaceChildren();say();v.mode=kind
   $('headline').textContent=head;$('date').textContent=date
   $('body').innerHTML=description.split('|').map(a=>'<p>'+a+'</p>').join('')
   $('shift').textContent=!v.n?'Drive-in Theatre':v.n>3?'Final call':days[v.n-1]+'   /   Oct '+(10+v.n)+', 1996'
   $('tty').textContent=tty;$('meter').textContent=!v.n?'':v.tags.length+' / 3 frames logged'
   $('signal').hidden=kind!=='tape'
   $('credits').textContent=kind==='start'?'A LARKSPUR MYSTERY':''
   $('stamp').hidden=true;story.className=kind
   document.querySelectorAll('.rail i').forEach((b,i)=>b.className=v.n===i+1?'now':v.n>i+1?'past':'')
   image(alt);theatre.draw(v)
   if(!initial){
     $('headline').focus({preventScroll:true})
     if(scrollY>18)window.scrollTo({top:0,behavior:'instant'})
   }
   requestAnimationFrame(size)
 }
 function begin(){
   Object.assign(v,{n:0,reel:0,cam:0,val:0,tags:[],log:[],choice:null,action:null,outcome:null,assist:0})
   open('start','October 1996   /   Three nights','Last Car Out','Dad says Mom drove away after the late show. Nine years later, I found the tapes.','Rain streaks the Larkspur Drive-In sign. The red station wagon is parked in front of the ticket office.','County Route 9   /   1996')
   $('headline').innerHTML='<span>Last</span> <span>Car Out</span>'
   button('Take the shift',()=>day(1),true,actions,'play')
   say('5 minutes  ·  4 endings  ·  Sound optional')
 }
 const startLines=[
 ['The lost box','Dad’s selling the drive-in on Monday. I get three last shifts to clear the booth. Behind the till, a carton of old security tapes.|The first one is dated <em>June 14, 1987</em>. The night Mom disappeared.','Check the first tape'],
 ['The missing angle','Dad always said he could see the whole lot from the booth. The old camera plan is in two pieces. Someone tore out the staples.|If the ink still lines up, I can see where the cameras didn’t reach.','Lay out the site plan'],
 ['Last screening','The concession stand smells like burnt sugar. There’s a separate recorder behind the soda syrup and a single cassette still inside.|Someone wrote <em>ICE CREAM</em> on the spine. The tape is warm.','Tune the third recorder']]
 function day(n){
   v.n=n;v.cam=n-1;v.reel=0;v.val=0;v.assist=0;hintLevel=0
   let [title,desc,cta]=startLines[n-1]
   if(n===2&&v.choice==='tell')desc='Dad took the ticket ledger overnight. He left the plan behind. The staples are gone and the sheets have slid apart.|Maybe the gate camera missed something.'
   if(n===3&&v.action==='archive')desc='The county clerk has my envelope. Back in the snack bar I find a separate recorder behind the soda syrup.|The label says <em>ICE CREAM</em>. The tape is warm.'
   open('lot',days[n-1]+'   /   '+(10+n)+' Oct ’96',title,desc,'A faded Larkspur Drive-In sign above an empty lot. The closing shift begins.','Shift '+n+' of 3   /   Booth 06')
   button(cta,()=>tool(n),true)
 }
 function range(name,lo,hi,value,step,change){
   let label=el('label',name),out=el('span');let i=el('input')
   i.id='scrub';i.type='range';i.min=lo;i.max=hi;i.step=step;i.value=value
   label.htmlFor=i.id;label.append(out);actions.append(label,i)
   i.oninput=()=>{fx('dial');change(+i.value);out.textContent=i.getAttribute('aria-valuetext')||i.value}
   return {i,out}
 }
 const repairs=[
   ['Rewind the tape','Turn the right reel until the leader runs out. The picture starts at the end of the yellow scale.','Rewind',100,'Two tape reels inside a VHS cassette, dated Sunday, 14 June 1987.'],
   ['Find the blind spot','Slide the clear sheet left or right until both red rings sit on the brass pins.','Overlay',62,'An overhead plan shows the gate, exit, parking lanes, screen and ice cream stand.'],
   ['Steady the picture','Turn the tracking knob until the amber signal sits directly over the green one.','Tracking',74,'An old deck with two drifting waveforms and a round tuning knob.']
 ]
 function tool(n){
    let [title,copy,name,target,alt]=repairs[n-1]
    v.val=n===1?0:n===2?17:37
    open('tool','Before dusk   /   '+days[n-1],title,copy,alt,'Maintenance   /   0'+n)
    let cta,assisted=false
    const {i,out}=range(name,0,100,v.val,1,a=>sync(a))
    let lastDir=0
    function sync(a){
       v.val=clamp(Math.round(a));i.value=v.val
       const delta=target-v.val,match=n===1?delta===0:Math.abs(delta)<=2
       const proximity=match?'Set':(delta>0?'Right':'Left')+(Math.abs(delta)<8?' · near':'')
       const read=n===1?v.val+'%':v.val+'   /   '+proximity
       i.setAttribute('aria-valuetext',read);out.textContent=read
       if(cta)cta.disabled=!match
       image(alt+' '+read)
       if(match){
         if(!lastDir)fx('print')
         say(['Leader reached. The picture holds.','North stair is behind the screen. Neither A nor B can see it.','One steady signal. The camera faces a mirror.'][n-1])
       }else say(assisted?'Use the arrow keys for fine control.':'Drag on the picture or use the slider.')
       lastDir=match;theatre.update(v)
    }
    const zones=[[408,123,120,148],[76,87,478,219],[490,267,91,75]]
    const b=spot(...zones[n-1],'Adjust '+name,()=>{})
    let drag=null
    b.addEventListener('pointerdown',e=>{
       if(e.button!==0)return
       drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:v.val,last:e.clientX,dist:0,ang:0}
       b.setPointerCapture(e.pointerId);fx()
       const box=hot.getBoundingClientRect()
       drag.cx=box.left+box.width*(n===1?469:541)/640
       drag.cy=box.top+box.height*(n===1?195:304)/400
       drag.ang=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx)
    })
    b.addEventListener('pointermove',e=>{
       if(!drag||drag.id!==e.pointerId)return
       let cur=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx)
       let move=Math.atan2(Math.sin(cur-drag.ang),Math.cos(cur-drag.ang))
       drag.dist+=Math.abs(e.clientX-drag.last);drag.last=e.clientX;drag.ang=cur
       if(n===1)drag.t+=Math.abs(move)*16
       let next=n===1?drag.t:v.val
       if(n===2)next=drag.t+(e.clientX-drag.x)/(hot.clientWidth/640*2.35)
       if(n===3)next=drag.t+(e.clientX-drag.x-e.clientY+drag.y)/(hot.clientWidth/640*2.45)
       if(Math.abs(next-v.val)>=2)fx('dial')
       sync(next)
    })
    b.addEventListener('pointerup',e=>{
       if(!drag||drag.id!==e.pointerId)return
       if(drag.dist<4)sync(n===1?v.val+25:v.val+clamp(target-v.val,-8,8))
       drag=null
    })
    b.addEventListener('lostpointercapture',()=>drag=null)
    b.addEventListener('keydown',e=>{if(keys(e)){e.preventDefault();sync(n===1?v.val+25:v.val+clamp(target-v.val,-8,8))}})
    const both=row()
    button('−  Fine',()=>{assisted=true;sync(v.val-1)},false,both,'down')
    button('+  Fine',()=>{assisted=true;sync(v.val+1)},false,both,'up')
    button('Assist',()=>{assisted=true;sync(target)},false,both,'assist')
    cta=button(n===2?'Read the map':'Play tape',()=>{fx('tape');if(n===2)site();else tape()},true,actions,'ready')
    sync(v.val)
 }
 function site(){
   line('The projector screen hides the north stair from A and B. The snack bar has a mirror across the lane.')
   open('site','Saturday   /   Map 02','Behind the screen','The gate and exit cameras overlap on the lot. Neither sees the <em>north stair</em> behind the screen.|The snack bar points the other way. A line marks a big service mirror.','Camera A covers the gate. B covers the exit. Both miss the stair. A mirror across the lane faces the door.','Map   /   1987')
   button('Check who left',()=>tape(),true)
 }

const reelBooks=[
 {name:'At the gate',stamp:'20:52:14',hint:'Find Mom in the red wagon. Look for her red scarf and the man who took her ticket.',pick:3,
  note:'Gate A, 8:52 p.m. Mom drove in wearing her red scarf. A white cross on the usher’s jacket. Dad stitched that patch himself.',
  short:'Ticket window. Red scarf. Two people in the light.',
  frames:[['The gatehouse lights have just come on.','Headlights. A sliver of red.','The wagon slows for the booth.','Mom’s scarf. Dad’s white cross. They’re facing each other.','Mom pulls away. Dad’s out of frame.','Only the rear light is visible.','Just rain on an empty lane.'],['The east lane is empty.','Rain on the exit sign.','A light wavers on the pavement.','No traffic east.','A grey sedan cuts across the frame.','Two doors. The wrong car.','The grey car is almost gone.']]},
 {name:'Who drove it out?',stamp:'21:04:33',hint:'Check the exit. Find the clearest view of the driver’s jacket in the red wagon.',pick:4,
  note:'Exit B, 9:04 p.m. The white cross is behind the wheel. No scarf. Dad’s statement says Mom drove out alone.',
  short:'Exit lane. Look at the driver, not just the car.',
  frames:[['A moth in the ticket booth.','No car at the gate.','The west lane stays empty.','Rain on metal. No traffic.','A figure crosses the entry lane.','The crossing is clear.','The lamp over the booth hums.'],['No headlights yet.','A red car enters the shot.','Roof rack. That’s our wagon.','The edge of a pale stripe in the driver’s window.','A white cross on the driver’s chest. Nobody in the passenger seat.','Reflection across the window.','Empty asphalt.']],
 },
 {name:'The mirror',stamp:'21:06:48',hint:'Find the frame with two people in the service mirror. The car has already left.',pick:3,
  note:'Snacks C, 9:06 p.m. A second jacket with a white cross, walking away. Mom steps out of the north stair. The wagon left two minutes earlier.',
  short:'Snacks. Watch the stair as the other person walks away.',
  frames:[['The booth is empty.','No new customers.','A passing headlight.','Empty counter.','A figure crosses.','The figure moves towards the booth.','The tape wrinkles at the edge.'],['Wet road.','Nothing in the lane.','An usher under the exit sign.','The usher steps out of view.','Rain blurs the letters.','No headlights.','Only the lamp.'],['Empty mirror.','A cross on a jacket.','The door starts to shift.','A woman in a red scarf at the door. A small figure in a second coat with a white cross.','She steps past the jamb. The other person is gone.','The scarf lifts in a gust.','She’s looking straight up at the mirror.']]}
 ]
 const time=[['20:48:03','20:50:01','20:51:07','20:52:14','20:52:25','20:52:38','20:56:07'],['21:02:04','21:03:28','21:04:11','21:04:19','21:04:33','21:04:51','21:11:08'],['21:04:34','21:05:13','21:06:04','21:06:48','21:07:02','21:07:16','21:07:33']]
 function tape(){
    let n=v.n,k=n-1,r=reelBooks[k],modes=[]
    v.cam=k===2?2:0;v.reel=0;v.zoom=false;hintLevel=0
    open('tape','14 June ’87   /   Tape 0'+n,r.name,r.hint,'','Playback   /   VHS')
    let cameras=row(),assist,committer
    for(let j=0;j<=Math.max(k,1);j++)modes.push(button(label[j],()=>{v.cam=j;sync();fx('tape')},false,cameras,'cam'+j))
    const {i,out}=range('Jog tape',0,6,0,1,x=>{v.reel=x;sync()})
    let rw=row()
    let back=button('◀  Back',()=>jog(-1),false,rw,'back'),forward=button('Next  ▶',()=>jog(1),false,rw,'next')
    assist=button('Hint',()=>{
       hintLevel++;v.assist++
       if(hintLevel===1){say(r.short+'  Try '+r.stamp+'.');assist.textContent='Find';return}
       v.cam=k;v.reel=r.pick;sync()
    },false,rw,'hint')
    committer=button('Log this frame',()=>{
      if(v.cam===k&&v.reel===r.pick){
        line(r.note);v.tags.push(r.stamp);fx('print');review()
      }else{
        say(v.cam!==k?'Different angle. Try '+label[k]+'.':(v.reel<r.pick?'A little later. ':'Wind back a little. ')+r.short)
      }
    },true,actions,'log')
    const zoom=spot(223,350,194,43,'Enlarge tape frame',()=>{v.zoom=!v.zoom;zoom.textContent=v.zoom?'−  Full frame':'+  Enlarge';zoom.setAttribute('aria-label',v.zoom?'Show full frame':'Enlarge tape frame');zoom.setAttribute('aria-pressed',String(v.zoom));sync()})
    zoom.id='zoom';zoom.textContent='+  Enlarge';zoom.setAttribute('aria-pressed','false')
    function jog(step){v.reel=clamp(v.reel+step,0,6);sync()}
    function sync(){
       const z=time[k][v.reel],c=r.frames[v.cam][v.reel]
       modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===v.cam)))
       out.textContent=z;i.value=v.reel;i.setAttribute('aria-valuetext',z)
       back.disabled=v.reel===0;forward.disabled=v.reel===6
       say(c);image(atlas[v.cam]+' '+z+'. '+c);theatre.update(v)
    }
    sync()
 }
 function review(){
   let k=v.n-1,r=reelBooks[k]
   const text=[
    ['That’s his coat.','That cross is two strips of white tape. Dad sewed the edges down so they wouldn’t curl in the rain.|The phone rings. Dad wants to know if I found anything behind the till.'],
    ['The wrong driver','The red wagon did leave. I can see the cross through the driver’s window. Mom never wore the lot coat.|I write the time on the cassette. The county office has a mail slot.'],
    ['Count the coats','She’s still here. Two minutes after the car left, a second white cross walks past her.|There were two coats. I turn mine over. Under the collar, in Mom’s handwriting, is my name.']]
   let [title,desc]=text[k]
   open('tape','Logged   /   '+r.stamp,title,desc,atlas[k]+' '+r.frames[k][r.pick],'Logged   /   '+label[k])
   if(k===0){
     fx('ring')
     button('Tell Dad about the tapes',()=>{v.choice='tell';line('I told Dad where the tapes were. He asked what time I would be leaving.');day(2)},true,actions,'tell')
     button('Say the drawer was empty',()=>{v.choice='quiet';line('Dad thinks the drawer was empty.');day(2)},false,actions,'quiet')
   }else if(k===1){
     button('Mail copies to the county',()=>{v.action='archive';line('Two dubs went into the county mailbox before sunrise.');day(3)},true,actions,'archive')
     button('Keep the only copies here',()=>{v.action='keep';line('Both originals are in the booth beside me.');day(3)},false,actions,'keep')
   }else button('Answer the phone',()=>finalCall(),true,actions,'answer')
 }
 function finalCall(){
   v.n=4
   const text=v.choice==='tell'?'“You found the third one,” Dad says. “Remember how long the sleeves were?”':'“It was you in the second coat,” Dad says. “You used to wear mine over your pajamas.”'
   let parcel=v.action==='archive'?'Two copies are already out of his reach.':'Every copy is on my desk.'
   open('call','11:56 p.m.   /   Live line','Six rings',text+'|He says he’s outside. The line goes dead. Three knocks come from <em>behind the screen</em>. '+parcel,'A black telephone sits on the desk. The call light glows. Three knocks.','Booth 06   /   No film running')
   line('The smaller coat is mine. I was eleven in 1987. Someone knocks behind the screen.')
   fx('ring');buttonTimer=setTimeout(()=>fx('knock'),1520)
   button('Call the county office',()=>ending('county'),true,actions,'county')
   button('Run the tape on the big screen',()=>ending('show'),false,actions,'show')
   button('Open the north stair',()=>ending('door'),false,actions,'door')
 }
 const endText={
   county:['01','On the record','The dispatcher asks for the time on tape three. I tell her. “Hold on,” she says. “I’ve already got a woman on the other line giving me that time.”|She puts us through. My mother asks what year it is.'],
   show:['02','Full house','Mom’s red scarf fills the screen. Every little speaker starts playing the sound of someone trying to get a key into a lock.|I go outside. There are seventy-two cars in the lot. Every one is ours.'],
   door:['03','A free pass','A child in my old coat is waiting on the stairs. She puts a ticket in my hand and slips past me into the rain.|The ticket says June 14, 1987. The car waiting at the curb has its passenger door open.'],
   cut:['04','Closing credits','The bulb in the booth goes out. Dad takes the tapes while I’m feeling for the door. On Monday the wreckers take the screen.|That winter somebody mails me a single strip of film. Four pictures of me in the dark, looking for the handle.']
 }
 function ending(route){
    let id=route
    if(v.choice==='tell'&&v.action==='keep'&&route==='show')id='cut'
    v.outcome=id
    let [key,title,body]=endText[id]
    if(id==='county'&&v.action==='archive')body='The clerk found my envelope. '+body
    if(id==='county'&&v.action==='keep')body='I play the tape down the phone. '+body
    if(id==='door'&&v.action==='archive')body+='|The county still has the other two tapes.'
    if(id==='show'&&v.choice==='tell')body='Dad reaches for the reels. “There are copies,” I tell him. He steps aside.|'+body
    if(id==='door'&&v.choice==='tell')body=body.replace('She puts','Dad turns and runs. She puts')
    open('end','Ending '+key+'   /   04',title,body,'The drive-in is closed. In the rain the sign reads Please return all speakers.','Last Car Out   /   The End')
    fx('tape')
    button('Try a different call',()=>{v.outcome=null;finalCall()},true,actions,'again')
    button('Start from Friday',()=>{begin();day(1)},false,actions,'friday')
    say('Your shift book keeps the clues until you restart.')
 }
 function notes(){
    const n=$('notes');n.replaceChildren()
    function note(title,copy){n.append(el('h3',title),el('p',copy))}
    if(v.log.length){
      let l=el('ol');v.log.forEach(t=>l.append(el('li',t)));n.append(l)
    }else note('First shift','You are Kit, the owner’s daughter. Clear the old drive-in before the sale. Your mother vanished here in 1987.')
    if(v.mode==='tool')note('On the workbench','Drag the object in the picture or use the slider. Use Fine for single steps. Assist sets the tool for you.')
    if(v.mode==='tape')note('Tape deck','Select a camera, then jog the tape to find one useful frame. Enlarge the frame to see a small detail. The note under the controls describes the image. Use Hint for a time or Find to cue it directly.')
    if(v.mode==='end')note('Another ending','An earlier phone call and the location of the tapes change what can happen when you run the projector.')
    note('Controls','Use a mouse, touch or Tab and Enter. Arrow keys adjust the selected slider. No time limit. Sound is optional. The game starts over if you reload the page.')
    note('About','Last Car Out is an original short work of fiction by TurboNexic. The lot, people, objects and tapes are drawn in code. The game has no network calls or tracking. The story includes a disappearance and family secrets.')
    const a=el('a','More at Pocket Matinee');a.href='../';n.append(a)
    $('restart').textContent='Restart'
    $('reduce').setAttribute('aria-pressed',String(v.reduced));$('reduce').textContent=v.reduced?'Motion off':'Reduce motion'
    book.showModal()
 }
 $('reduce').onclick=()=>{v.reduced=!v.reduced;$('reduce').setAttribute('aria-pressed',String(v.reduced));$('reduce').textContent=v.reduced?'Motion off':'Reduce motion';theatre.update(v)}
 $('restart').onclick=()=>{if(v.n&&$('restart').textContent!=='Confirm restart'){$('restart').textContent='Confirm restart';return}book.close();begin()}
 $('lark').onclick=notes;$('notebook').onclick=notes
 window.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||book.open)return
    if(e.key.toLowerCase()==='b'&&e.target.tagName!=='INPUT'){e.preventDefault();notes()}
 })
 begin()
})()
