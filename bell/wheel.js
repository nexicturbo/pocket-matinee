'use strict'
;(() => {
  const el = s => document.querySelector(s)
  const all = s => Array.from(document.querySelectorAll(s))
  const film = el('video'), stage = el('.picture'), run = el('#toggle')
  const scrub = el('#scrub'), number = el('#number'), begin = el('.begin')
  const canvas = el('canvas'), ctx = canvas.getContext('2d')
  const rig = el('#rig'), measure = el('.measure'), rate = el('#slow')
  const beats = all('[data-f]'), backgrounds = all('[data-bg]')
  const fps = 30, end = 191, stops = [0,22,60,99,126,152]
  const error = el('#alert')
  const label = n => String(n + 1).padStart(3,'0')
  const constrain = n => Math.max(0,Math.min(end,n))
  const frameAt = t => constrain(Math.floor(t*fps+.0001))
  let data, active = false, frame = 0, visible = -1, target = null
  let retries = 0, started = false, anim = 0
  function inspector(n) {
    if (!data || !active) return
    const [length,width,start,wrap,path,bars] = data.frames[n]
    el('#length').textContent = (length/data.rest).toFixed(2)+'×'
    el('#width').textContent = Math.round(width*100)+'%'
    el('#bar').style.width = width*100/1.1+'%'
    ctx.setTransform(1.5,0,0,1.5,0,0)
    ctx.clearRect(0,0,1280,720)
    ctx.fillStyle = 'rgba(7,26,43,.41)'
    ctx.fillRect(0,0,1280,720)
    ctx.lineJoin = ctx.lineCap = 'round'
    function ink(color,thickness) {
      ctx.strokeStyle=color
      ctx.lineWidth=thickness
      ctx.stroke()
    }
    ctx.beginPath()
    for (let i=0;i<bars.length;i+=4) {
      ctx.moveTo(bars[i]/10,bars[i+1]/10)
      ctx.lineTo(bars[i+2]/10,bars[i+3]/10)
    }
    ink('#1f3042',6.5)
    ink('#ffe090',3.7)
    ctx.beginPath()
    ctx.moveTo(path[0]/10,path[1]/10)
    for (let i=3;i<path.length;i+=3) ctx.lineTo(path[i]/10,path[i+1]/10)
    ink('#0b3346',8)
    ink('#81fff3',4.3)
    if (wrap > .01) {
      ctx.beginPath()
      for (let i=3;i<path.length;i+=3) {
        if (i/(path.length-3)<start || path[i+2]>0) continue
        ctx.moveTo(path[i-3]/10,path[i-2]/10)
        ctx.lineTo(path[i]/10,path[i+1]/10)
      }
      ink('#c1846b',4.3)
    }
    for (const i of [0,path.length-3]) {
      ctx.beginPath()
      ctx.arc(path[i]/10,path[i+1]/10,7,0,Math.PI*2)
      ctx.fillStyle = '#fcffef'
      ctx.fill()
      ink('#16313e',3)
    }
  }
  function paint(n,force=false) {
    n=constrain(n)
    frame=n
    if (visible===n && !force) return
    visible=n
    scrub.value=String(n)
    scrub.setAttribute('aria-valuetext','Frame '+(n+1)+' of 192')
    scrub.style.setProperty('--v',(100*n/end)+'%')
    number.firstChild.nodeValue=label(n)+' '
    beats.forEach((b,i)=>{
      if(n>=stops[i] && n<(stops[i+1]??192)) b.setAttribute('aria-current','step')
      else b.removeAttribute('aria-current')
    })
    inspector(n)
  }
  function status() {
    const playing = !film.paused && !film.ended
    run.setAttribute('aria-label',playing ? 'Pause' : (film.ended ? 'Replay' : 'Play'))
    el('#playPath').setAttribute('d',playing ? 'M5 4h5v16H5z M14 4h5v16h-5z' : 'M6 4v16l14-8Z')
    begin.hidden=started && !film.ended
    begin.querySelector('span').textContent=film.ended?'Replay':'Play shot'
    begin.setAttribute('aria-label',film.ended?'Replay the clip':'Play the six-second clip')
  }
  function jump(n) {
    target=constrain(n)
    retries=0
    started=true
    film.pause()
    paint(target,true)
    status()
    if(film.readyState>0) film.currentTime=(target+.5)/fps
  }
  function toggle() {
    if (!film.paused && !film.ended) {film.pause();return}
    if (film.ended || frame===end) {film.currentTime=0;paint(0,true)}
    started=true
    target=null
    film.play().catch(e=>{
      if(e.name==='AbortError') return
      film.controls=true
      error.innerHTML='Use the video controls or <a href="koa.mp4">open the MP4</a>.'
    })
  }
  function tick(_,metadata) {
    if(!film.paused && target===null && !film.seeking) paint(frameAt(metadata?.mediaTime ?? film.currentTime))
    if(!film.paused) nextTick()
  }
  function nextTick() {
    if(film.requestVideoFrameCallback) anim=film.requestVideoFrameCallback(tick)
    else anim=requestAnimationFrame(tick)
  }
  function stopTick() {
    if(film.cancelVideoFrameCallback) film.cancelVideoFrameCallback(anim)
    else cancelAnimationFrame(anim)
  }
  film.addEventListener('play',()=>{
    stopTick()
    nextTick()
    status()
  })
  film.addEventListener('pause',()=>{
    stopTick()
    if(target===null) paint(frameAt(film.currentTime))
    status()
  })
  film.addEventListener('loadedmetadata',()=>{
    if(target!==null) film.currentTime=(target+.5)/fps
  })
  film.addEventListener('seeked',()=>{
    if(target!==null && film.paused) {
      const desired=(target+.5)/fps
      if(Math.abs(film.currentTime-desired)>.03 && ++retries<=2) {film.currentTime=desired;return}
      paint(target,true)
      target=null
    } else paint(frameAt(film.currentTime))
    status()
  })
  film.addEventListener('ended',()=>{paint(end);status()})
  film.addEventListener('error',()=>{
    error.innerHTML='This browser could not play the clip. <a href="koa.mp4">Open the MP4</a> or <a href="koa.webm">try WebM</a>.'
    begin.hidden=true
  })
  stage.addEventListener('click',e=>{if(!film.controls||e.target.closest('button'))toggle()})
  stage.style.cursor='pointer'
  run.addEventListener('click',toggle)
  el('#back').addEventListener('click',()=>jump(frame-1))
  el('#next').addEventListener('click',()=>jump(frame+1))
  scrub.addEventListener('input',()=>jump(Number(scrub.value)))
  beats.forEach(b=>b.addEventListener('click',()=>jump(Number(b.dataset.f))))
  rate.addEventListener('click',()=>{
    const slower=film.playbackRate===1
    film.playbackRate=slower ? .5 : 1
    rate.setAttribute('aria-pressed',String(slower))
  })
  rig.addEventListener('click',()=>{
    active=!active
    rig.setAttribute('aria-pressed',String(active))
    canvas.hidden=measure.hidden=!active
    paint(frame,true)
  })
  backgrounds.forEach(b=>b.addEventListener('click',()=>{
    el('#swatch').dataset.bg=b.dataset.bg
    backgrounds.forEach(c=>c.setAttribute('aria-pressed',String(b===c)))
  }))
  document.addEventListener('keydown',e=>{
    if (e.altKey||e.ctrlKey||e.metaKey||e.target===scrub||e.target.closest('a')) return
    if (e.key==='ArrowLeft') jump(frame-1)
    else if(e.key==='ArrowRight') jump(frame+1)
    else if(e.key===' '&&!e.target.closest('button')) toggle()
    else if(e.key.toLowerCase()==='r') rig.click()
    else return
    e.preventDefault()
  })
  film.controls=false
  el('.controls').hidden=el('.colors').hidden=false
  paint(0)
  status()
  fetch('rig.json').then(r=>r.json()).then(m=>{
    if (m.frames?.length!==192 || m.fps!==fps) throw Error()
    data=m;rig.disabled=false
  }).catch(()=>{error.textContent='Curve data is unavailable. The film and frame controls still work.'})
})()
