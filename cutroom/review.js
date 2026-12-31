'use strict'
const $ = sel => document.querySelector(sel)
const all = sel => Array.from(document.querySelectorAll(sel))
const watch = $('#watch'), both = $('#both'), begin = $('.begin'), alertBox = $('#alert')
const chapters = all('[data-time]'), stops = all('[data-frame]')
const last = 179, fps = 25
let frame = 0, intent = null
function show(el){el.hidden = false}
function status(v) {
  alertBox.textContent = v === watch
    ? 'Playback did not start. Try the controls on the recording or the Open MP4 link.'
    : 'Try the controls on the comparison video or open its MP4 link.'
}
function seek(v,time) {
  if (v.readyState >= 1) v.currentTime = time
  else {
    if (v._seek) v.removeEventListener('loadedmetadata',v._seek)
    v._seek = () => {v.currentTime = time}
    v.addEventListener('loadedmetadata',v._seek,{once:true})
    if (!v.networkState || v.networkState === 1) v.load()
  }
}
function play(v) {
  alertBox.textContent = ''
  const p = v.play()
  if (p) p.catch(e => { if (e.name !== 'AbortError') {status(v); if(v === watch) begin.hidden=true} })
}
show(begin)
begin.onclick = () => play(watch)
for(const v of [watch,both]) {
  v.addEventListener('play', () => {
    if (v === watch) {
      both.pause()
      begin.hidden = true
    } else {
      watch.pause()
      intent=null
    }
  })
  v.addEventListener('error', () => status(v))
}
for(const el of chapters) el.onclick = () => {
  seek(watch,Number(el.dataset.time))
  play(watch)
  const box = watch.getBoundingClientRect()
  if (box.top < -5 || box.bottom > innerHeight) watch.scrollIntoView({block:'center'})
}
watch.addEventListener('timeupdate', () => {
  const t = watch.currentTime
  chapters.forEach((el,i) => {
    const match = t >= Number(el.dataset.time)-.01 && (i+1 === chapters.length || t < Number(chapters[i+1].dataset.time)-.01)
    if (match) el.setAttribute('aria-current','true')
    else el.removeAttribute('aria-current')
  })
})
watch.addEventListener('ended',() => show(begin))
function refresh() {
  if (both.seeking && intent !== null) return
  frame = intent === null ? Math.max(0,Math.min(last,Math.floor(both.currentTime*fps+.0001))) : intent
  $('#frame').textContent = String(frame+1).padStart(3,'0')
  $('#run').textContent = both.ended ? 'Replay' : both.paused ? 'Play' : 'Pause'
  for(const el of stops) el.setAttribute('aria-pressed',String(frame === Number(el.dataset.frame) && both.paused))
}
function go(n) {
  watch.pause()
  both.pause()
  frame = intent = Math.min(last,Math.max(0,n))
  seek(both,(frame+.5)/fps)
  refresh()
}
for(const el of stops) el.onclick = () => {
  go(Number(el.dataset.frame))
  const b = both.getBoundingClientRect()
  if (b.top < 0 || b.bottom > innerHeight) both.scrollIntoView({block:'center'})
}
$('#prev').onclick = () => go(frame-1)
$('#next').onclick = () => go(frame+1)
$('#run').onclick = () => {
  if (both.paused) {
    if (both.ended || frame === last) seek(both,0)
    play(both)
  } else both.pause()
}
for (const name of ['timeupdate','play','pause','ended']) both.addEventListener(name,refresh)
both.addEventListener('seeked', () => {intent=null;refresh()})
show($('.probe'))
show($('.stops'))
$('#frame').textContent='001'
if (both.readyState) refresh()
