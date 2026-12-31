(()=>{
  'use strict';
  const $=s=>document.querySelector(s);
  const picks=[...document.querySelectorAll('[data-view]')];
  const beats=[...document.querySelectorAll('[data-index]')];
  const stage=$('.desk'), start=$('#start');
  const movies={short:$('#short'),full:$('#full')};
  const points={short:[0,9.53,19.31],full:[0,54.978,73.846]};
  // Match the dialogue, not the percentage watched. The short omits the first run.
  const map=[[0,0],[.08,4.93],[2.55,7.8],[3.9,13.08],[6.46,17.14],[6.47,51.53],[8.1,53.4],[9.53,54.978],[12.48,66.22],[16.57,70.62],[19.31,73.846],[23.53,78.22],[26.72,81.63],[28.43,83.69],[32.16,87.79],[34.86,95.36],[37.6,99.4]];
  function convert(t,from) {
    if(t<.04)return 0;
    const i=from==='short'?0:1, j=1-i;
    for(let k=1;k<map.length;k++){
      const a=map[k-1],b=map[k];
      if(t<=b[i])return a[j]+(b[j]-a[j])*(t-a[i])/(b[i]-a[i]);
    }
    return 0;
  }
  let mode='',current=null,serial=0;
  movies.full.addEventListener('loadedmetadata',()=>{
    const track=movies.full.querySelector('track').track;
    if(track)track.mode='showing';
  },{once:true});
  let lastSeek=null;
  function playhead(v){
    // WebKit can briefly report zero between seeking and the first decoded frame.
    if(v.currentTime<.04 && lastSeek?.video===v && lastSeek.id===serial &&
       (performance.now()-lastSeek.at<850 || v.readyState<2 || v.seeking)) return lastSeek.target;
    return v.currentTime;
  }
  function setTime(v,t){
    const id=++serial;
    lastSeek={video:v,at:performance.now(),target:t,id};
    const seek=()=>{if(id===serial && v===current && t<v.duration)v.currentTime=t};
    if(v.readyState>=1)seek();
    else v.addEventListener('loadedmetadata',seek,{once:true});
  }
  function begin(v) {
    start.hidden=true;v.controls=true;
    v.play().catch(err=>{
      if(v!==current || err.name==='AbortError')return;
      $('.tip').textContent='Try the video controls or the MP4 links below.';
    });
  }
  function display(next,push=false){
    if(next===mode)return;
    const wasPlaying=current&&!current.paused&&!current.ended;
    const at=current&&!current.ended?convert(playhead(current),mode):0;
    ++serial;
    if(current){current.pause();current.hidden=true}
    current=movies[mode=next];current.hidden=false;
    document.documentElement.dataset.mode=mode;
    picks.forEach(p=>p.setAttribute('aria-pressed',String(p.dataset.view===mode)));
    beats.forEach((b,i)=>{
      const t=Math.floor(points[mode][i]+.075);
      b.querySelector('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
    });
    $('#cc').href=mode+'.vtt';
    start.setAttribute('aria-label',mode==='short'?'Play the Short':'Play the full cut');
    start.hidden=at>0||!!wasPlaying;current.controls=start.hidden;
    if(at>0||current.readyState>=1)setTime(current,at);
    if(at>0&&current.preload==='none'){current.preload='auto'}
    if(wasPlaying)begin(current);
    if(push&&location.protocol!=='file:')history.replaceState(null,'','#'+mode);
  }
  picks.forEach(b=>b.onclick=()=>display(b.dataset.view,true));
  start.onclick=()=>begin(current);
  for(const v of Object.values(movies)){
    v.onplay=()=>{if(v!==current){v.pause();return}start.hidden=true;v.controls=true};
    v.onended=()=>{if(v===current){start.hidden=false;v.controls=false}};
  }
  beats.forEach((b,i)=>b.onclick=()=>{
    setTime(current,points[mode][i]);
    begin(current);
    if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'});
  });
  const init=()=>display(location.hash==='#full'?'full':'short');
  addEventListener('hashchange',init);
  init();
})();
