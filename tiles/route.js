'use strict'
class Route {
 constructor(){
  this.x=181;this.y=192;this.dx=0;this.dy=0;this.on='grass';this.face=1;this.stride=0
  this.jumpGrace=0;this.drop=0;this.jumpWait=0;this.flash=0;this.done=false;this.got=0
  this.letters=[[80,67],[304,7],[464,67]].map(([x,y])=>({x,y,inBag:false}))
 }
 floor(x=this.x){return Math.min(192,Math.max(160,64+x),Math.max(160,640-x))}
 ledge(x=this.x){
  if(x>=30&&x<=131||x>=413&&x<=514)return [96,'tree']
  if(x>=191&&x<=417)return [Math.max(28,Math.abs(x-304)-16),'roof']
  return [Infinity,'']
 }
 jump(){this.jumpWait=.14}
 descend(){if(this.on&&this.on!=='grass'){this.on='';this.jumpGrace=0;this.drop=.26;this.dy=44}}
 step(dt,dir){
  if(this.done)return
  const speed=162,old=this.y,last=this.ledge()
  if(dir)this.face=dir
  this.dx+=Math.max(-1360*dt,Math.min(1360*dt,dir*speed-this.dx))
  this.x=Math.max(16,Math.min(528,this.x+this.dx*dt))
  this.stride+=dt*Math.abs(this.dx)
  this.jumpWait-=dt;this.jumpGrace-=dt;this.drop-=dt;this.flash-=dt
  if(this.on)this.jumpGrace=.095
  if(this.jumpWait>0&&this.jumpGrace>0){this.dy=-488;this.on='';this.jumpGrace=this.jumpWait=0;this.drop=0}
  let [h,c]=this.ledge(),floor=this.floor()
  if(this.on==='grass')this.y=floor
  else if(this.on&&c===this.on)this.y=h
  else{
   this.on='';this.dy+=1040*dt;this.y+=this.dy*dt
   if(this.y<0){this.y=0;this.dy=Math.max(0,this.dy)}
   if(this.dy>=0&&old<=(last[1]===c?last[0]+.01:h+2)&&this.y>=h&&this.drop<=0){this.on=c;this.y=h;this.dy=0}
   if(this.y>=floor){this.y=floor;this.dy=0;this.on='grass'}
  }
  for(const p of this.letters){
   if(p.inBag||Math.abs(p.x-this.x)>20||Math.abs(p.y-this.y+16)>21)continue
   p.inBag=true;this.got++;this.flash=.38;this.burst=[p.x,p.y]
  }
  if(this.got===3&&Math.abs(270-this.x)<=18&&this.on==='grass')this.done=true
 }
}
if(typeof module!=='undefined')module.exports=Route
