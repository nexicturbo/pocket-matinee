'use strict';
(() => {
const $=id=>document.getElementById(id);
const clock=n=>'00:'+String(n).padStart(2,'0');
const progress=$('progress'),button=$('play'),state=$('state'),path=$('trace'),car=$('car');
document.querySelectorAll('[data-g]').forEach(p=>p.setAttribute('d',GEO[p.dataset.g]));
const len=path.getTotalLength();
let position=0, base=null, running=false, frame=0, t0=0;
function move(s){
 position=Math.max(0,Math.min(1,s));const d=len*position,p=path.getPointAtLength(d);
 car.setAttribute('transform','translate('+p.x+' '+p.y+')');
 $('driven').setAttribute('stroke-dasharray',d+' '+(len+8));
 progress.value=Math.round(position*1000);
 const label=position<GEO.crossings[0]?'Omaha, NE':position<GEO.crossings[1]?'Carter Lake, IA':'Eppley, NE';
 state.textContent=label;
 progress.setAttribute('aria-valuetext',label+' • '+Math.round(position*100)+'%');
}
function update(){
 const txt=running?'Pause':position>=1?'Replay':'Play route';
 button.lastElementChild.textContent=txt;button.firstElementChild.textContent=running?'Ⅱ':position>=1?'↺':'▶';
 button.setAttribute('aria-label',(running?'Pause':position>=1?'Replay':'Play')+' the airport route');
}
function pause(){cancelAnimationFrame(frame);running=false;update()}
function animate(now){
 if(!running)return;
 if(base==null)base=now;
 move(t0+(now-base)/8000);
 if(position<1)frame=requestAnimationFrame(animate);else pause();
}
button.addEventListener('click',()=>{
 if(running){pause();return}
 if(position>=1)move(0);
 t0=position;base=null;running=true;update();frame=requestAnimationFrame(animate);
});
progress.addEventListener('input',()=>{pause();move(Number(progress.value)/1000);update()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
move(0);update();
const old=$('loop'),total=old.getTotalLength();
let first=0,last=0;
for(let k=0;k<total;k++){const p=old.getPointAtLength(k);if(p.x<355){if(!first)first=k;last=k}}
$('still').setAttribute('stroke-dasharray','0 '+first+' '+(last-first)+' '+(total-last+5));
for(const moment of ['before','after'])$(moment).onclick=()=>{$('bend').dataset.moment=moment;for(const m of ['before','after'])$(m).setAttribute('aria-pressed',String(moment===m))};
let sec=0;
function el(parent,tag,msg,cl){
 const n=document.createElement(tag);if(msg)n.textContent=msg;if(cl)n.className=cl;parent.appendChild(n);return n
}
function link(parent,key,text,anchor){
 const ln=el(parent,'a',text+(key==='here'?' ↑':' ↗'));ln.href=key==='here'?'#'+anchor:URLS[key];if(key!=='here'){ln.target='_blank';ln.rel='noopener noreferrer'}
}
for(const s of SHOTS){
 const wrap=el(s.sec?$('shots'):$('reserve'),'details');
 wrap.id='shot-'+s.id;const summary=el(wrap,'summary');
 el(summary,'span',s.id,'sheetid');el(summary,'strong',s.title);el(summary,'span',s.sec?clock(sec)+' – '+clock(sec+s.sec):s.id==='A1'?'Spare clip':'Excluded','timing');sec+=s.sec;
 el(summary,'span',s.status,'status'+(s.id==='H1'?' hold':''));
 const area=el(wrap,'div','','info'),left=el(area,'div'),right=el(area,'div');
 el(left,'h4',s.sec?'Narration':'Research note');el(left,'p',s.vo,'vo');
 el(left,'h4',s.cue,'edit');el(left,'p',s.cut);el(left,'p',s.fx,'credit');
 const links=el(left,'div','','links');link(links,s.asset,s.label,s.id==='03'?'bend':'map');link(links,s.file,s.filelabel);
 el(right,'h4',s.cost===null?'Cost unknown • keep out':'Estimated media fee • $'+s.cost);
 el(right,'p',s.restriction);el(right,'h4','Credit','edit');el(right,'p',s.credit,'credit');
 const refs=el(right,'div','','links');link(refs,s.proof,s.label2);link(refs,s.terms,s.id==='03'||s.id==='H1'?'Reference only':'Usage notes');
}
function select(){
 if(/^#shot-(0[1-6]|H1|A1)$/.test(location.hash)){const x=$(location.hash.slice(1));x.open=true;x.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',select);select();
})();
