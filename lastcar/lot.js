/* The Larkspur. All of the drawing instructions live here, including both sides
   of the wagon. Places use fixed coordinates so each camera can testify to them. */
'use strict';
const theatre=(()=>{
 const canvas=document.getElementById('lot'),W=640,H=400,TAU=2*Math.PI,{cos,sin,abs,floor,round,min,max,pow}=Math
 const layer=()=>{let q=document.createElement('canvas');q.width=W;q.height=H;return q}
 const base=layer(),frame=canvas.getContext('2d',{alpha:false})
 let p=frame,phase=0,seed=89,stamp='',rain=[],ripple=[],snow=[],last=0,snap=null
 function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const r=(a,b)=>a+rnd()*(b-a),pick=a=>a[floor(rnd()*a.length)]
 const rect=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(round(x),round(y),round(w),round(h))}
 function poly(c,...points){
   p.beginPath();p.moveTo(round(points[0]),round(points[1]))
   for(let i=2;i<points.length;i+=2)p.lineTo(round(points[i]),round(points[i+1]))
   p.closePath();p.fillStyle=c;p.fill()
 }
 function line(c,w,...v){
   p.strokeStyle=c;p.lineWidth=w;p.beginPath()
   p.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)p.lineTo(v[i],v[i+1])
   p.stroke()
 }
 function oval(x,y,w,h,c){p.beginPath();p.ellipse(x,y,w,h,0,0,TAU);p.fillStyle=c;p.fill()}
 function glow(x,y,size,c,k=1){
   p.save();p.translate(x,y);p.scale(1,k)
   let b=p.createRadialGradient(0,0,0,0,0,size)
   b.addColorStop(0,c);b.addColorStop(1,c.slice(0,7)+'00')
   rect(-size,-size,size*2,size*2,b);p.restore()
 }
 function grad(x,y,a,b,...c){
   let g=p.createLinearGradient(x,y,a,b)
   c.forEach((n,i)=>g.addColorStop(i/(c.length-1),n));return g
 }
 function type(str,x,y,size,color,bold=500,align='left',font='Mono',space=0){
   p.font=bold+' '+size+'px '+font+',monospace';p.textAlign=align;p.textBaseline='alphabetic';p.fillStyle=color
   p.letterSpacing=space+'px';p.fillText(str,x,y);p.letterSpacing='0px'
 }
 function set(x,y,s,angle=0){p.save();p.translate(x,y);p.rotate(angle);p.scale(s,s)}
 function end(){p.restore()}
 function outline(x,y,w,h,c,m=1){p.strokeStyle=c;p.lineWidth=m;p.strokeRect(x+.5,y+.5,w,h)}
 function rivet(x,y,d=1){
   oval(x+.6*d,y+2*d,5*d,5*d,'#060e10');oval(x,y,4.8*d,4.8*d,'#92846b')
   oval(x,y,3.4*d,3.4*d,'#594f40');line('#120f0d',1.6*d,x-3*d,y-2*d,x+3*d,y+2*d)
 }
 function grain(n=12200,tint='#f4c58315',shade='#0a031727'){
   for(let i=0;i<n;i++)rect(rnd()*W,rnd()*H,rnd()<.71?1:2,1,i%2?tint:shade)
 }
 function shine(x,y,w,h,v){
   let c=pick(v);glow(x,y+h*.47,w*1.6,c+'23',h/w*.6)
   for(let i=0;i<floor(h*2.55);i++){
     let a=rnd(),u=y+h*a,d=r(-w,w)*(.3+a*.779),len=r(.017,.62)*w
     p.globalAlpha=r(.09,.55)*(1-a*.8);rect(x+d-len*.5,u,len,pick([1,1,1,2]),pick(v))
   }
   p.globalAlpha=1
 }
 function pine(x,y,h,col){
   rect(x-h*.011,y-h,h*.028,h,col)
   for(let j=0;j<17;j++){
     let t=j/17,s=y-h+h*t*.843,b=.26*h*t+r(0,.033)*h
     poly(col,x,s,x-b*r(.36,1),s+.173*h,x-1,s+.133*h,x+b*r(.36,1),s+.149*h)
   }
 }
 function hills(day){
   let sky=day?['#12262e','#30545a','#c06b55','#ffb663']:['#071424','#163248','#37616b','#b78b67']
   rect(0,0,W,218,grad(0,0,0,205,...sky))
   for(let j=0;j<46;j++){
     let x=r(-60,630),y=r(1,169),w=r(16,150)
     for(let k=0;k<11;k++)rect(x+r(-23,7),y+r(0,9),w*r(.38,1),pick([1,2,3]),(j%2?'#1126330d':'#d7a67e0a'))
   }
   glow(419,105,176,day?'#ff9c5967':'#88c1c833',.6)
   if(!day){
     for(let i=0;i<106;i++)rect(rnd()*640,rnd()*87,1,1,'#ffeec655')
     oval(402,55,12,12,'#d0d3ab');oval(396,51,11,12,'#233952')
   }
   for(let j=0;j<3;j++){
     for(let i=0;i<W;i++){
       let h=128+j*18+15*sin(i*.014+1.87*j)+8*cos(.033*i+j)+2*sin(i*.13)+r(-2,3)
       rect(i,h,1,213-h,['#30424c','#172d36','#102329'][j])
     }
   }
   for(let i=0;i<80;i++)pine(r(0,641),195,r(14,62),pick(['#0b1d24','#0e2229','#09181d']))
   for(let i=0;i<190;i++){
     const x=r(1,640),y=r(171,188)
     rect(x,y,r(1,4),r(1,2.4),pick(['#ffbc6c','#a84330','#ed7f4a','#8da294']))
   }
 }
 function road(low=194){
   rect(0,low,W,H-low,grad(0,low,0,400,'#19252c','#243c40','#121f26','#09151a'))
   for(let i=0;i<1850;i++){
     const y=r(low,400),x=r(-20,640),length=r(1,37)
     rect(x,y,length,pick([1,1,2]),pick(['#0a111d52','#11262f3e','#7b8d8844','#0d1c2853']))
   }
 }
 function post(x,y,s,occupied=0){
   set(x,y,s)
   oval(0,0,17,3,'#0712198e');rect(-2,-52,5,52,'#0a1319')
   rect(-2,-48,1,47,'#b58859')
   rect(-12,-48,24,4,'#12181c')
   for(let k of [-1,1]){
     if(k===1&&occupied)continue
     rect(k*8-5,-45,11,16,'#142023');rect(k*8-4,-44,8,14,'#463931')
     rect(k*8-5,-45,9,2,'#bf844b')
     for(let j=0;j<4;j++)rect(k*8-3,-41+j*2,6,1,'#100f13')
     p.beginPath();p.moveTo(0,-36);p.quadraticCurveTo(k*5,-5,k*9,-29);p.strokeStyle='#0d171c';p.lineWidth=1.3;p.stroke()
   }
   rect(-5,-54,10,7,'#f0b472');end()
 }
 function light(x,y,side=1){
   rect(x,y,3,214-y,'#09141a')
   line('#101c21',3,x+1,y+25,x+11*side,y+5,x+36*side,y+5)
   x+=36*side
   poly('#071421',x-8,y+2,x+6,y+2,x+13,y+10,x-14,y+10)
   glow(x,y+13,68,'#ff97495e')
   poly('#ffdf8d10',x-8,y+9,x+8,y+9,x+54,222,x-42,222)
   rect(x-10,y+10,19,3,'#fff8bd');glow(x,y+12,33,'#ffc7709b',.41)
 }
 function person(x,y,s,style,way=1){
   set(x,y,s);p.scale(way,1)
   let coat=style==='staff'?'#665641':style==='woman'?'#8a814f':'#172329'
   let dark='#070f16',hair=style==='woman'?'#361e1b':'#101419'
   poly(dark,-7,1,-5,-22,5,-22,10,0,4,1,0,-16,-2,1)
   poly(coat,-8,-41,3,-42,7,-37,11,-16,-8,-15,-9,-30)
   rect(-9,-38,3,19,'#1c2427');rect(7,-31,3,9,'#333131')
   oval(1,-47,6.3,7,hair);rect(3,-50,4,8,'#ba8258');rect(6,-48,2,3,'#cf956e')
   if(style==='woman'){
      oval(-3,-41,5,9,hair);poly('#e65231',-7,-42,6,-42,7,-38,-4,-37,-12,-26,-10,-36)
      rect(-6,-35,2,17,'#c9af64')
   }else if(style==='staff'){
      rect(-7,-53,15,5,'#201f22');rect(4,-51,8,2,'#171d20')
      rect(-9,-32,17,4,'#fff8d5');rect(-4,-39,4,22,'#eeefd9')
   }
   end()
 }
 function wagon(x,y,s,way=1,style='staff',lit=true,paint='#a83127'){
   set(x,y,s);p.scale(way,1)
   oval(1,-3,85,8,'#050912ad')
   for(let k of [-49,51]){
     oval(k,-11,13,13,'#061016');oval(k,-11,7,7,'#9a9484');oval(k,-11,5,5,'#2d302f');oval(k,-11,2,2,'#dda773')
   }
   poly('#121c20',-74,-12,-74,-38,-65,-59,20,-58,46,-35,74,-29,77,-11)
   poly(paint,-72,-33,-64,-57,20,-57,47,-36,70,-31,73,-17,-72,-15)
   poly('#132832',-68,-38,-61,-53,14,-53,24,-39,21,-35,-68,-36)
   poly('#43676d',19,-53,25,-53,45,-36,33,-37)
   poly('#19343f',-63,-53,-36,-53,-52,-36,-70,-37)
   line('#f3ae78',2,-72,-35,-62,-57,20,-57,47,-36,73,-31)
   rect(-49,-62,54,2,'#a88d76');rect(-47,-61,2,4,'#9a8d6d');rect(0,-61,2,4,'#a99579')
   if(style){
     p.save();p.beginPath();p.rect(-13,-53,39,18);p.clip()
     // Seated in the window. Never let shoulders or a coat show through the steel door.
     const mom=style==='woman'
     poly('#090f15',-9,-34,-7,-47,0,-44,6,-34)
     poly(mom?'#8c724c':'#484236',-5,-34,0,-42,7,-42,19,-34)
     oval(5,-46.6,5.88,6.76,'#141617')
     rect(7,-49,4,6,'#dba269');rect(11,-47,2,1,'#ffd197')
     rect(9,-49,1,1,'#2d2320')
     if(mom){
       oval(1,-45,3,5,'#1a1719')
       poly('#fa291a',-6,-38,1,-40,2,-43,11,-43,11,-40,5,-39,-3,-35)
       rect(-3,-39,8,1,'#ff7759')
     }else{
       rect(0,-52,10,3,'#0a151a');rect(7,-50,9,1,'#0a151a')
       rect(-3,-39.6,15,2,'#fffedb');rect(2,-43.2,3,9,'#ffffee')
     }
     rect(15,-39,8,2,'#ba8a68')
     p.restore()
   }
   rect(-72,-34,147,6,paint);rect(-69,-27,140,3,'#cf9c6e')
   rect(-68,-23,136,5,'#61362c');rect(-75,-14,151,3,'#0c161a')
   for(let k of [-48,51]){
     p.beginPath();p.arc(k,-11,12.4,Math.PI,TAU);p.fillStyle='#061016';p.fill();oval(k,-11,6,6,'#797b6e');oval(k,-11,3,3,'#303736')
   }
   for(let k of [-42,-15,27]){rect(k,-55,3,21,paint);rect(k,-33,1,19,'#37191b');rect(k+4,-32,9,2,'#ebbc85')}
   rect(-74,-33,6,12,'#e44926');rect(-78,-16,11,4,'#998f7f')
   rect(69,-29,8,7,lit?'#fcf9d3':'#978879');rect(66,-16,13,4,'#8b8a78')
   if(lit){
     glow(73,-25,32,'#ffd773a0');glow(-73,-27,25,'#f23126c4')
     poly('#ffe7ab24',75,-27,262,-10,207,9,76,-21)
   }
   end()
 }

function movieScreen(x,y,w,mode=0){
   let h=w*.512
   for(let i=0;i<6;i++)rect(x+3+(w-10)*i/5,y+h-4,4,43,'#12191b')
   line('#091116',3,x+4,y+h,x+39,y+h+26,x+71,y+h,x+111,y+h+26,x+w-4,y+h)
   rect(x-4,y-4,w+8,h+9,'#0e1a1d')
   rect(x-1,y,w+2,h,mode?grad(x,y,x+w,y+h,'#f6deb1','#f5bd72','#d98d56'):grad(x,y,x+w,y+h,'#c6c0a0','#99a598','#718280'))
   for(let i=0;i<13;i++)rect(x+w*i/12,y,1,h,'#0a26321c')
   if(mode){
     let a=x+w*.5,b=y+h*.49
     glow(a,b,.86*w,'#ffc55944',.68)
     type(mode===1?'LAST SHOW':mode===3?'REEL 2':'DRIVE SAFELY',a,b,.107*w,'#753519',820,'center','Body',-.69)
     type(mode===1?'S U N D A Y':mode===3?'14 JUN 87':'THANK YOU',a,b+h*.221,w*.057,'#96451e',600,'center','Mono',1.5)
     line('#ae552c',1,x+w*.26,y+h*.194,x+w*.74,y+h*.194)
   }
   rect(x-5,y-5,w+10,1,'#ffbb62')
 }
 function ticketHouse(x,y,s,lit=true){
   set(x,y,s)
   rect(9,-106,119,108,'#142427')
   rect(13,-105,112,99,'#862e24');rect(14,-101,108,93,'#381f21')
   rect(15,-98,103,22,'#daab62')
   for(let i=0;i<9;i++)rect(14+12*i,-77,6,69,'#682a20')
   rect(17,-71,77,45,'#1b2422')
   for(let i=0;i<3;i++){
     rect(20+24*i,-68,21,38,lit?grad(0,-68,0,-22,'#9f5032','#ffb85e','#f97742'):'#183332')
     if(i!==1)rect(21+24*i,-65,3,33,'#fbebbe63')
   }
   if(lit){
     glow(48,-51,56,'#ff963c63')
     rect(22,-65,17,2,'#fff0a8');oval(57,-52,6,6,'#2f2322')
     poly('#34211e',45,-29,51,-45,62,-47,70,-28)
   }
   rect(11,-29,88,4,'#0e1d1e')
   rect(98,-72,22,59,'#0d171b');rect(101,-68,17,38,'#1f3634')
   rect(115,-28,2,2,'#d2aa60')
   rect(0,-109,135,8,'#100e13')
   rect(2,-111,130,3,lit?'#ffcc73':'#79564a')
   rect(0,-108,135,2,'#ff6036');rect(8,-77,119,3,'#09191b')
   type('BOX OFFICE',66,-82,14,'#251b17',810,'center','Body',1.24)
   rect(-4,-9,144,9,'#061416')
   end()
 }
 function marquee(x,y,s,mode){
   set(x,y,s,-.038)
   for(let k of [-78,66]){
     rect(k,-224,10,224,'#081318');rect(k,-213,2,213,'#645147')
   }
   for(let i=0;i<3;i++){
     line('#0b171a',4,-70,-110+37*i,70,-74+37*i)
     line('#0b171a',3,-70,-74+37*i,70,-110+37*i)
   }
   glow(0,-168,199,'#e3322536',.656)
   rect(-121,-170,242,78,'#070e13')
   rect(-117,-166,234,69,'#7f2e26')
   rect(-111,-160,222,58,'#e6b76f')
   for(let i=1;i<=3;i++)rect(-110,-160+i*14,218,1,'#87583d69')
   for(let i=0;i<22;i++)for(let k of [-163,-99])rect(-108+i*10.22,k,3,2,pick(['#fff1b9','#fff1b9','#9a5432']))
   type(mode===2?'PLEASE RETURN':'FINAL WEEKEND',0,-135,19,'#391e20',820,'center','Body',1.66)
   type(mode===2?'ALL SPEAKERS':'DUSK  TO  DAWN',0,-113,16,'#452121',760,'center','Mono',1.2)
   poly('#091b1f',-127,-234,85,-221,127,-190,113,-157,-107,-159)
   line('#ef5434',2,-119,-228,83,-218,121,-188,110,-163,-105,-165,-119,-228)
   p.save();p.transform(1,-.066,-.173,1,0,0)
   for(let a of [11,6,2]){
     p.shadowColor='#ff391e';p.shadowBlur=a
     type('Larkspur',-39,-189,49,a===2?'#ffcb92':'#f74b30',843,'center','Body',-1.92)
   }
   p.restore()
   type('D  R  I  V  E  -  I  N',0,-169,9,'#ffe692',690,'center','Mono',.96)
   for(let i=0;i<2;i++){
     let L=51+i*15,y=-227-9*i
     poly(i?'#ffebb1':'#fc9571',L,y-22,L+3,y-4,L+18,y,L+3,y+3,L,y+20,L-3,y+3,L-18,y,L-3,y-4)
     glow(L,y,32,'#ff885374')
   }
   glow(-14,-195,134,'#f8553b42',.335);end()
 }
 function lot(v){
   let night=v.mode!=='start'&&v.n!==1
   hills(!night);road(189)
   for(let i=0;i<2;i++){
     const x=15+i*584
     for(let q of [0,13,16]){p.beginPath();p.moveTo(x,-22+q);p.quadraticCurveTo(x+143,69+q,x+385,19+q);p.strokeStyle='#101821';p.lineWidth=1.2;p.stroke()}
   }
   for(let i=0;i<27;i++){
     let x=r(238,644);pine(x,191,r(29,82),'#0e1a1e')
   }
   light(615,76,-1);movieScreen(316,105,151,v.mode==='end'?2:1)
   if(v.mode!=='end')poly('#edd48823',311,108,319,183,538,161)
   for(let k=0;k<3;k++)for(let i=0;i<9;i++)post(201+i*(53+k*8)-k*2,198+k*14,.34+.138*k)
   for(let k of [0,1,2,3]){
     let x=246+k*121;shine(x,214,10,31,['#ea9962','#b36a3c'])
   }
   rect(0,232,640,6,'#091923')
   for(let i=0;i<120;i++)rect(r(0,640),r(218,231),r(1,4),r(2,9),'#101921')
   rect(0,238,640,2,'#637672')
   poly('#fdd37846',319,239,325,239,192,401,164,401)
   poly('#e8d29b43',367,240,371,240,445,400,426,400)
   shine(172,247,76,162,['#973529','#fe4c33','#ffdd90','#862b19'])
   shine(547,242,64,167,['#bd653b','#ffe798','#db592f'])
   shine(354,241,33,95,['#fab761','#d3ab73'])
   for(let k=0;k<47;k++)rect(r(0,635),r(270,400),r(15,60),1,'#9dbeb820')
   ticketHouse(464,253,1.104,v.mode!=='end')
   marquee(159,259,1.055,v.mode==='end'?2:1)
   rect(0,258,234,3,'#0c1719');rect(8,250,194,5,'#191c19')
   for(let i=0;i<11;i++)pine(r(-15,42),270,r(66,225),i%2?'#061618':'#10161b')
   for(let i=0;i<15;i++)rect(10+i*14,232+r(-7,0),4,35,'#0b1318')
   line('#302824',4,0,239,224,239)
   if(v.mode!=='end'||v.outcome!=='county'){
     const x=v.mode==='start'?339:306
     shine(x-103,318,21,88,['#ff571e','#ff3d25','#ffca80'])
     shine(x+113,316,19,76,['#ffde70','#fffcb8'])
     wagon(x,319,1.563,1,'',true)
   }else{
     shine(389,258,39,157,['#ffd478','#ba573c'])
     light(362,167,1)
   }
   for(let j of [0,1])for(let i=0;i<210;i++){
     let x=j?640-rnd()*94:rnd()*74,y=r(355,423)
     line(pick(['#070f12','#050e0e','#0b1e1c']),1+rnd()*3,x,y,x+r(-15,13),y-r(14,52))
   }
   grain(18400)
 }

function tapeBody(x,y,a=.95){
   set(x,y,a)
   rect(-235,-121,478,267,'#050c10ac')
   rect(-239,-134,478,270,'#090e11')
   rect(-236,-131,472,263,grad(-73,-148,83,106,'#3c4343','#282c2c','#151c1d'))
   for(let i=-231;i<234;i+=4)rect(i,-100,2,227,'#0e16193d')
   rect(-235,-126,470,36,'#1c2525')
   rect(-232,-94,465,2,'#66716a');rect(-235,-92,470,3,'#060d10')
   for(let k of [-1,1]){
     let a=157*k
     rect(a-62,-77,124,154,'#151b1b')
     rect(a-55,-69,110,138,'#071319')
     oval(a,0,52,64,'#111b1e')
     outline(a-55,-69,109,137,'#595d50')
     poly('#edeaba17',a-54,-68,a+4,-68,a-49,68,a-54,68)
     poly('#edeaba0d',a+26,-68,a+37,-68,a-26,68,a-38,68)
     for(let yy of [-110,112])rivet(218*k,yy,.72)
   }
   rect(-85,-76,170,152,'#0a1415')
   rect(-81,-71,162,142,'#d9c8a0')
   rect(-81,-67,162,21,'#b4442b')
   type('LARKSPUR',0,-51,13,'#f0dfc5',795,'center','Body',2.6)
   for(let u=0;u<4;u++)rect(-77,-17+23*u,154,1,'#75574657')
   type('14 JUN 1987',0,-21,17,'#403835',605,'center','Mono',.91)
   type('S U N D A Y',0,3,13,'#403835',580,'center')
   type('FINAL SHOW',0,34,16,'#5d3931',800,'center','Body',1.36)
   type('LP    180',-66,60,12,'#ae543a',590)
   type('04',46,60,12,'#8d4029')
   rect(-202,86,398,25,'#192222')
   type('◀   REWIND TO LEADER',-190,104,12,'#c1ba9e',630,'left','Mono',1.6)
   rect(117,88,74,20,'#656b64')
   for(let k=0;k<20;k++)rect(121+3.42*k,90,k%4===0?2:1,15,'#171e1e')
   end()
 }
 function spool(x,y,q,w,angle){
    set(x,y,.95,angle);oval(0,0,w,w,'#3c3030');oval(0,0,w-2,w-2,'#161b1c')
    for(let i=1;i<=3;i++){p.beginPath();p.arc(0,0,w-i*3,0,TAU);p.strokeStyle='#b0956538';p.stroke()}
    oval(0,0,25,25,'#978972');oval(0,0,23,23,'#c2bca0')
    for(let i=0;i<6;i++){p.rotate(TAU/6);rect(-3,10,6,10,'#5a5b52');rect(-2,12,4,7,'#172126')}
    oval(0,0,9,9,'#2d3632');oval(0,0,6,6,'#070e10')
    rect(20,-5,9,9,'#eba040')
    end()
 }
 function desk(){
   rect(0,0,W,H,grad(0,0,W,H,'#7e5440','#4b3025','#30181a'))
   for(let i=0;i<2100;i++){
     const x=r(-70,W),y=r(0,H)
     rect(x,y,r(5,96),1,pick(['#e1955624','#060c1b38','#2f191560']))
   }
   for(let k=0;k<4;k++){rect(0,k*121+33,W,3,'#190e11');rect(0,k*121+36,W,1,'#fcaa6d6e')}
   glow(231,62,340,'#ffac6141')
   set(449,54,.9,.132);rect(-69,-19,210,222,'#d0bd8c')
   for(let i=1;i<8;i++)rect(-58,-7+22*i,185,1,'#765446ab')
   type('CLOSING RECORD',-57,11,13,'#72351e',690,'left','Mono',1.84)
   end()
 }
 function floorPlan(){
   rect(0,0,W,H,'#482e22');desk()
   rect(46,26,551,351,'#151214c7');rect(41,23,550,350,'#e1d5a9')
   outline(54,35,524,323,'#686c50')
   type('LARKSPUR  •  LOT PLAN',71,66,18,'#254438',820,'left','Body',1.8)
   type('SHEET 02     /     1987',556,65,12,'#6a4c37',530,'right')
   rect(72,78,485,2,'#876e52')
   rect(74,94,483,216,'#b3b996')
   for(let i=0;i<24;i++){rect(75+i*21,94,1,214,'#454e4330');if(i<11)rect(74,94+i*21,483,1,'#454e4330')}
   for(let i=0;i<=9;i++)for(let j=0;j<2;j++){
     const a=147+i*34,b=198+j*41;outline(a,b,27,32,'#29392d80')
     rect(a+11,b-5,6,7,'#3a4e42')
   }
   rect(169,150,306,7,'#2d392e');rect(176,146,292,4,'#78432c')
   type('SCREEN',249,142,13,'#314433',690,'center','Body',1.34)
   rect(354,104,103,40,'#573f39');type('N. STAIR',406,129,13,'#fff2ca',610,'center')
   rect(225,278,198,31,'#344c44');type('ICE CREAM   /   C',324,298,14,'#fff4d4',640,'center')
   for(let [x,l]of [[91,'A'],[533,'B']]){oval(x,267,16,16,'#a44733');type(l,x,273,17,'#fff6db',750,'center','Body')}
   type('GATE',92,298,11,'#463726',650,'center')
   type('EXIT',533,298,11,'#463726',650,'center')
   for(let k of [102,533]){
      oval(k,105,8,8,'#4e3429');oval(k,105,4,4,'#edd797')
      line('#49332a',1,k-12,105,k+12,105);line('#49332a',1,k,93,k,117)
   }
   type('REGISTER BOTH RINGS OVER THE BRASS PINS',315,342,13,'#664d40',650,'center','Mono',1.45)
   grain(9000,'#fff4b61d','#3922121c')
 }
 function overlay(value){
   const offset=(value-62)*2.35
   set(offset,0,1)
   rect(68,88,495,226,'#d8fce619');outline(68,88,495,226,'#623c29b0')
   poly('#147a6d44',91,267,169,155,471,156,448,230)
   poly('#0f667049',533,267,168,155,471,157,495,186)
   poly('#8033275c',326,96,466,96,456,147,345,147)
   for(let k of [102,533]){
     let c=abs(offset)<=5?'#14705a':'#c13b19'
     p.lineWidth=3;p.strokeStyle=c;p.beginPath();p.arc(k,105,11,0,TAU);p.stroke()
   }
   for(let x of [91,533]){line('#1c5e50',1.4,x,267,169,155);line('#1c5e50',1.4,x,267,474,153)}
   line('#853c2c',2,323,279,479,161,453,127)
   oval(480,162,6,6,'#ad5032')
   type('MIRROR',489,149,11,'#5f291c',810)
   end()
 }
 function tuner(){
    desk();rect(30,43,583,312,'#120f11');rect(28,32,578,311,'#716351');rect(33,36,568,302,'#222c2c')
    rect(52,57,537,220,'#070e11');outline(50,55,540,224,'#4c584f')
    rect(67,75,507,188,'#172e2c');type('TRACKING',69,314,18,'#cacbb7',790,'left','Body',2.2)
    for(let i=0;i<4;i++)rivet(i%2?590:40,i<2?44:325,.81)
    for(let i=0;i<21;i++)rect(212+i*13,294,1,i%5===0?22:12,'#aaa58c')
    oval(541,306,27,27,'#101313');oval(541,305,23,23,'#5e6054')
 }
 function wave(v){
   const off=v-74
   p.save();p.beginPath();p.rect(67,75,507,188);p.clip()
   for(let i=1;i<18;i++){rect(68,i*16+74,506,1,'#a4ecd411');rect(i*31+67,75,1,188,'#a4ecd416')}
   for(let j=0;j<2;j++){
     let a=[]
     for(let q=67;q<=576;q+=2){
       let x=q-off*j*.832
       a.push(q,169-33*sin(x*.066)-18*sin(x*.19)-24*sin(x*.036)+(q>221&&q<423?0:4)*sin(x*.17))
     }
     line(j?'#ffc079':'#60dec7',2,...a)
   }
   for(let i=0;i<abs(off)*9;i++)rect(r(67,569),r(75,264),r(1,88),rnd()+.68,'#f4e6af47')
   p.restore();rect(209+v*2.6,291,7,29,'#ff8f49')
   set(541,305,1,(v-50)*.046);rect(-2,-21,4,16,'#f7eac5');end()
 }

function camera(v){
   const n=v.n,k=v.reel,w=v.cam
   const day=false
   hills(day);road(181)
   if(w===0){
     movieScreen(303,89,157)
     for(let i=0;i<10;i++)post(44+69*i,201,.59)
     for(let i=0;i<6;i++)post(i*123+23,249,1.114)
     light(534,70,-1)
     ticketHouse(-53,248,1.743,true)
     for(let i=0;i<9;i++)rect(i*84-6,335,39,4,'#cfbd836b')
     if(n===1&&k>=1&&k<=5){
        let x=[-461,16,146,285,368,510,780][k]
        wagon(x,318,1.743,1,'woman')
        if(k===3){
          person(362,329,2.229,'staff',-1)
          line('#5b5746',9,350,252,337,247,320,246)
          rect(310,241,13,7,'#fbd081');rect(314,243,4,3,'#994931')
        }
     }else if(n===2&&k===4)person(239,259,1.477,'shade',-1)
     else if(n===3&&k>=4)person(527-8*k,246,1.876,'shade',-1)
     rect(0,368,640,34,'#071519')
   }else if(w===1){
     movieScreen(77,73,189)
     light(367,52,1)
     for(let j=0;j<10;j++)post(j*74+7,213,.81)
     rect(0,254,640,2,'#c3945e97')
     for(let i=0;i<9;i++)rect(i*88-6,345,45,5,'#e9e7a385')
     for(let x of [472,584]){rect(x,88,10,157,'#080e12');rect(x+2,90,2,155,'#66715f')}
     rect(445,78,177,64,'#071418');rect(449,82,169,54,'#c9c4a4')
     type('← EXIT',534,121,34,'#431f1f',800,'center','Body',1)
     if(n===2&&k>=1&&k<=5){
       const a=[811,632,533,432,319,135,-251][k]
       wagon(a,318,2.161,-1,'staff')
       if(k!==4)poly('#dbffde75',a-43,201,a-6,201,a+17,242,a-17,242)
     }else if(n===1&&k>=4)wagon(283+(k-5)*192,291,1.234,-1,'',true,'#595958')
     else if(n===3&&k===2)person(489,235,1.364,'shade')
     rect(-1,365,644,36,'#102022')
   }else {
     // The soda window reflects the service door, invisible from the car lanes.
     rect(0,0,640,400,'#101c1d')
     rect(14,51,618,310,grad(13,50,611,350,'#394844','#132628','#2c4845'))
     for(let i=0;i<6;i++)rect(17+i*98,52,2,294,'#65857b')
     type('COLD  DRINKS',78,97,26,'#dfce9a',800,'left','Body',2)
     rect(35,140,155,204,'#102126')
     rect(43,147,140,174,'#475346')
     for(let j=0;j<4;j++)for(let i=0;i<5;i++){
       let x=51+26*i,y=151+42*j
       rect(x+5,y,6,10,'#1d2020');rect(x+2,y+9,13,24,'#161f1c');rect(x+2,y+16,13,9,'#807658')
       rect(x,y+33,35,5,'#151b1f')
     }
     line('#050d10',5,391,0,391,99)
     p.save();p.beginPath();p.arc(388,193,162,0,TAU);p.clip()
     rect(226,32,333,319,grad(234,43,543,298,'#243838','#909e8c','#284745'))
     rect(221,230,352,137,'#50635b')
     rect(224,75,330,178,'#5a7168')
     for(let i=0;i<20;i++)rect(227+i*17,65,1,191,'#3c534c')
     rect(375,96,112,157,'#071314');rect(383,103,96,147,'#273a37')
     rect(397,113,66,42,'#b2ba99')
     set(430,142,1);p.scale(-1,1);type('STAIR',0,0,18,'#1c2724',800,'center','Body');end()
     rect(388,181,5,5,'#ece9b4')
     rect(242,230,133,29,'#243536')
     if(n===3){
       if(k>=1&&k<=4){
         const u=[0,356,330,293,247][k]
         person(u,257,1.694,'staff',-1)
       }
       if(k>=3){
         rect(383,105,42,143,'#161c1f')
         rect(419,111,4,134,'#f4cb8691')
         person([0,0,0,406,390,369,351][k],k<6?256:273,2.196,'woman',-1)
       }
     }
     poly('#fffadb14',215,112,373,40,291,382,199,318)
     glow(346,99,148,'#ffffec33')
     p.restore()
     p.beginPath();p.arc(388,193,163,0,TAU);p.lineWidth=12;p.strokeStyle='#111a19';p.stroke()
     p.beginPath();p.arc(388,193,169,0,TAU);p.lineWidth=3;p.strokeStyle='#c1a86e';p.stroke()
     rect(0,354,W,46,'#071416')
   }
   if(v.zoom){
     const focus=w===2?[388,187,1.22]:w===1?[319,224,1.99]:[327,232,1.82]
     const [x,y,m]=focus,a=640/m,b=400/m
     let still=layer(),tmp=still.getContext('2d');tmp.drawImage(base,0,0)
     p.imageSmoothingEnabled=false
     p.drawImage(still,Math.max(0,Math.min(640-a,x-a/2)),Math.max(0,Math.min(400-b,y-b/2)),a,b,0,0,640,400)
   }
   // A decaying monochrome dub. Hold red wool and the reflective cross in the highlights.
   let f=p.getImageData(0,0,640,400),d=f.data
   for(let i=0;i<d.length;i+=4){
     let a=d[i],b=d[i+1],c=d[i+2]
     const l=(.271*a+.587*b+.142*c)*1.19+5+r(-6,6)+2*sin((i>>2)/640*.17)
     d[i]=l*.782+max(0,a-b)*.612;d[i+1]=l*1.086;d[i+2]=l*.953
     if(a>189&&b<91&&c<71){d[i]=a*.94;d[i+1]=b+10;d[i+2]=c+7}
   }
   p.putImageData(f,0,0)
   const time=[['20:48:03','20:50:01','20:51:07','20:52:14','20:52:25','20:52:38','20:56:07'],['21:02:04','21:03:28','21:04:11','21:04:19','21:04:33','21:04:51','21:11:08'],['21:04:34','21:05:13','21:06:04','21:06:48','21:07:02','21:07:16','21:07:33']][n-1][k]
   function crt(text,x,y,size=18,align='left'){
     type(text,x+1,y+2,size,'#030906',610,align)
     type(text,x,y,size,'#ecffe4',610,align)
   }
   rect(0,0,640,38,'#050f12c9');crt(['A   GATE','B   EXIT','C   SNACKS'][w],19,25)
   crt('14 JUN 87   '+time,618,25,17,'right')
   crt('II   '+(k+1)+' / 7',19,386,16)
   crt(v.zoom?'ENLARGED':'LARKSPUR  •  LP',620,386,15,'right')
 }
 function phone(v){
    desk()
    let c=v.n===4?'#5b2017':'#20413a'
    set(323,202,1.07,-.048)
    oval(12,102,213,76,'#0c0b0da2')
    poly('#101113',-178,-129,156,-129,190,91,182,140,-189,140,-191,90)
    poly(c,-162,-116,151,-116,183,95,176,130,-177,130,-180,93)
    line('#bd985a',2,-176,116,176,116)
    oval(6,16,98,96,'#091618');oval(6,14,93,93,'#8d7c65')
    oval(6,14,84,84,'#393731')
    for(let i=0;i<10;i++){
       let a=TAU*(i/12-.29),x=6+cos(a)*67,y=14+sin(a)*67
       oval(x,y+3,14,14,'#13191b');oval(x,y,13,13,'#d8c9ac')
       type(String((i+1)%10),x,y+5,15,'#283232',800,'center','Body')
    }
    oval(6,14,43,43,'#a38e68');oval(6,14,40,40,'#e1d1a6')
    type('BOOTH',6,11,12,'#312722',790,'center','Body')
    type('Ext. 6',6,29,14,'#7a3522',660,'center')
    for(let i=0;i<27;i++){
      let x=138+72*cos(i*.13),y=-125+9*i
      p.strokeStyle='#14191a';p.lineWidth=6;p.beginPath();p.ellipse(x,y,13,7,.4,0,TAU);p.stroke()
      line('#d7dea037',1,x-9,y-8,x+4,y-6)
    }
    rect(-125,-125,247,37,'#10181b')
    poly('#111a1b',-168,-88,-148,-146,138,-147,163,-87,114,-69,89,-112,-94,-111,-112,-65)
    line('#4e5345',3,-132,-143,122,-143,154,-103)
    for(let k of [-1,1]){
      oval(k*137,-81,39,22,'#0a1012')
      oval(k*137,-78,35,17,'#1b2626')
      for(let u=0;u<6;u++)rect(k*137-22+u*8,-85,3,10,'#050e10')
    }
    rect(-145,4,16,35,'#101e1b')
    rect(-142,8,10,27,'#e7542f');glow(-137,21,24,'#ff5328ba')
    end();grain(7800)
 }

for(let i=0;i<332;i++)rain.push([rnd()*711,rnd()*453,r(1,4),rnd()])
 for(let i=0;i<21;i++)ripple.push([rnd()*640,r(276,400),rnd()])
 for(let i=0;i<351;i++)snow.push([r(0,640),r(0,400),r(1,17)])
 function prepare(v){
    p=base.getContext('2d',{alpha:false,willReadFrequently:true});p.globalAlpha=1
    p.imageSmoothingEnabled=false;seed=123581
    if(v.mode==='tape')camera(v)
    else if(v.mode==='tool'){
      if(v.n===1){desk();tapeBody(320,195,.95);grain(7200)}
      else if(v.n===2)floorPlan()
      else tuner()
    }else if(v.mode==='call')phone(v)
    else if(v.mode==='site')floorPlan()
    else lot(v)
    p=frame
 }
 function paint(v,now){
    const id=JSON.stringify([v.mode,v.n,v.cam,v.reel,v.outcome,v.zoom])
    if(id!==stamp){stamp=id;prepare(v)}
    phase=v.reduced?1.317:now*.001
    p=frame;p.drawImage(base,0,0)
    let z=phase
    if(v.mode==='tool'){
      if(v.n===1){
        let j=v.val*.01;spool(171,195,0,48-21*j,j*18.46);spool(469,195,1,27+21*j,j*21.756)
        for(let i=0;i<22;i++)rect(91+i*21.4,350,18,6,i/22<j?'#f1ad5b':'#341e15')
        type('LEADER',549,373,11,'#efc579',710,'right')
      }else if(v.n===2)overlay(v.val)
      else wave(v.val)
    }else if(v.mode==='site')overlay(62)
    else if(v.mode==='tape'){
      seed=151+floor(z*10)
      rect(0,(z*29)%410-10,640,7,'#d1fbe81a')
      for(let [x,y,l]of snow){rect((x+z*18)%640,y,l*rnd(),1,'#f2ffde36')}
      for(let i=0;i<3;i++)rect(rnd()*352,rnd()*399,rnd()*360,1,'#06131c41')
    }else if(v.mode==='call'){
      glow(171,234,26,'#ff572855',.97+.28*sin(5*z))
    }else{
      let x=v.mode==='start'?339:306
      if(v.mode!=='end'||v.outcome!=='county')glow(x+118,280,44,'#ffca7375',.42+.055*sin(z*2))
      if(sin(1.09*z)>.83)glow(136,57,81,'#ff391c33',.4)
      for(let [x,y,s,k]of rain){
        let a=(x+700-(z*14*s)%700)%700-32,b=(y+z*76*s)%451-21
        line(k>.64?'#a3d3cf40':'#85b3c125',k>.7?1.33:.89,a,b,a-1.04*s,b+4.774*s)
      }
      for(let [x,y,z0]of ripple){
        let v=(z0+z*.816)%1
        p.beginPath();p.ellipse(x,y,15*v+.1,2.2*v+.1,0,0,TAU);p.strokeStyle='rgba(186,207,191,'+(.35-.33*v)+')';p.lineWidth=.86;p.stroke()
      }
    }
    const vig=p.createRadialGradient(316,201,152,316,201,389)
    vig.addColorStop(0,'#00111b00');vig.addColorStop(1,'#02070fb0');rect(0,0,W,H,vig)
 }
 function draw(v){
   snap=v;stamp='';paint(v,performance.now())
 }
 function loop(ms){if(snap&&!snap.reduced&&!document.hidden&&ms-last>63){paint(snap,ms);last=ms}requestAnimationFrame(loop)}
 requestAnimationFrame(loop);document.fonts.ready.then(()=>{if(snap)draw(snap)})
 return {draw,update:v=>paint(v,performance.now())}
})();
