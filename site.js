'use strict'
const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const num = n => String(n).padStart(2, '0')
function select(buttons, current) {
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)))
}

const films = [
  ['spring', 'Cherry blossoms'],
  ['summer', 'A day at the beach'],
  ['dusk', 'A toast at dusk']
]
let shot = 0
function showShot(i) {
  shot = i
  $('.hero').dataset.scene = i
  $('#shotno').textContent = num(i+1)+' / 03'
  $('#shot').textContent = films[i][1]
  all('.cover').forEach((img,j) => {
    img.hidden=i!==j
    img.classList.toggle('active', j===i)
    img.setAttribute('aria-hidden',String(i!==j))
  })
  select(all('.previews button'), i)
}
all('.previews button').forEach((b,i)=>b.onclick=()=>showShot(i))
function menu(open) {
  $('header').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=()=>menu(!$('.open'))
document.addEventListener('click', e=>{if (!e.target.closest('#menu')) menu(false)})
document.addEventListener('keydown', e=>{
  if (e.key==='Escape' && $('header.open')) { menu(false); $('#menu').focus() }
})
$('header').addEventListener('focusout', e=>{if (!$('header').contains(e.relatedTarget)) menu(false)})

const angles=all('[data-angle]')
const heads=all('[data-head]')
const views={front:'Front',three:'Three-quarter view',side:'Profile',rear:'Rear three-quarter view',back:'Back'}
function changeAngle(b) {
  select(angles,angles.indexOf(b))
  const angle=b.dataset.angle
  for(const head of heads) {
    const photo=head.querySelector('img')
    photo.src='portraits/'+head.dataset.head+'-'+angle+'.webp'
    photo.alt=head.textContent.trim()+' — '+views[angle]
  }
}
angles.forEach(b=>b.onclick=()=>changeAngle(b))
for(const head of heads) head.onclick=()=>{
  const photo=head.querySelector('img')
  showImage(photo,photo.alt)
}
function writeNotes(selector,items){
  $(selector).replaceChildren(...items.map(([title,body,source],i)=>{
    const li=document.createElement('li')
    const label=document.createElement('span')
    label.className='micro'
    label.textContent=num(i+1)
    const p=document.createElement('p')
    const heading=document.createElement('strong')
    heading.textContent=title
    p.append(heading,body)
    if(source){
      const foot=document.createElement('small')
      foot.textContent=source
      p.append(foot)
    }
    li.append(label,p)
    return li
  }))
}
const strip=$('#strip'), slider=$('#timeline'), still=$('#still')
const first=Number(slider.min), last=series.v.length
writeNotes('#early',series.v.slice(0,first-1))
writeNotes('#model-history',series.m)
let current=first
const phases=[[12,'Rig details'],[18,'Expression & cloth'],[21,'Garment motion'],[25,'Scene direction'],[30,'Final performance']]
let sequence=null
function playback(on) {
  clearInterval(sequence)
  sequence=null
  const control=$('.follow')
  control.title=on?'Pause versions':'Play versions'
  control.setAttribute('aria-label',control.title)
  control.querySelector('use').setAttribute('href',on?'#pause':'#play')
  if (!on) return
  if(current===last) go(first)
  sequence=setInterval(()=>{
    go(current+1,false,true)
    if(current===last) playback(false)
  },3200)
}
$('.follow').onclick=()=>playback(!sequence)
new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)playback(false)
}).observe(still)
function go(n, focus=false, automatic=false) {
  if(!automatic && sequence)playback(false)
  current=Math.min(last,Math.max(first,n))
  const i=current-first
  const [title,text,source]=series.v[current-1]
  $('.version').textContent=num(current)
  $('#phase').textContent=phases.find(([end])=>current<=end)[1]
  $('#note-title').textContent=title
  $('#note-text').textContent=text
  $('#source').textContent=source||''
  still.src='archive/v'+num(current)+'.jpg'
  still.alt=title+' — '+text
  $('.prev').disabled=current===first
  $('.next').disabled=current===last
  $('.jump').innerHTML=(current===last?'Back to '+first:'Jump to '+last)+' <svg><use href="#arrow"/></svg>'
  slider.value=current
  slider.setAttribute('aria-valuetext',current+' of '+last+', '+title)
  slider.style.setProperty('--pos',i/(last-first)*100+'%')
  select([...strip.children],i)
  const active=strip.children[i]
  for (const b of strip.children) b.tabIndex=b===active?0:-1
  if(focus)active.focus({preventScroll:true})
  const left=active.offsetLeft-strip.clientWidth/2+active.offsetWidth/2
  strip.scrollTo({left,behavior:'instant'})
}
strip.replaceChildren(...series.v.slice(first-1).map(([title],i)=>{
  const b=document.createElement('button')
  const n=first+i
  b.setAttribute('aria-label','V'+n+' '+title)
  b.innerHTML='<img alt="" loading="lazy" src="archive/v'+n+'.jpg"><span>'+n+'</span>'
  b.onclick=()=>go(n,true)
  return b
}))
slider.oninput=()=>go(Number(slider.value))
strip.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
    e.preventDefault()
    go(({ArrowLeft:current-1,ArrowRight:current+1,Home:first,End:last})[e.key],true)
  }
}
$('.prev').onclick=()=>go(current-1)
$('.next').onclick=()=>go(current+1)
$('.jump').onclick=()=>go(current===last?first:last)
go(first)
const reveal=$('#reveal')
function split() {
  $('.compare').style.setProperty('--reveal',reveal.value+'%')
  reveal.setAttribute('aria-valuetext',reveal.value+'% version 29, '+(100-reveal.value)+'% version 30')
}
reveal.oninput=split
split()
all('.views button').forEach((b,i)=>b.onclick=()=>{
  const angle=b.textContent.toLowerCase()
  for (const image of all('.shell img')) image.alt=image.alt.split(' grip')[0]+' grip, '+angle+' view'
  $('.compare').dataset.view=i
  select(all('.views button'),i)
})

const viewer=$('#viewer'), full=$('#full'), movie=$('#movie'), error=$('#mediaError')
for(const d of all('dialog')) {
  d.querySelector('.close').onclick=()=>d.close()
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect()
    if(e.target===d && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
  })
}
all('.credits-link').forEach(b=>b.onclick=()=>{ playback(false);$('#credits').showModal();$('#credits').scrollTop=0 })
function openViewer(title,isMovie,seriesMode=false) {
  playback(false)
  error.hidden=true
  $('#viewer-title').textContent=title
  movie.hidden=!isMovie
  full.hidden=isMovie
  $('.switch').hidden=!seriesMode
  if(!viewer.open) viewer.showModal()
}
function showImage(img,title) {
  openViewer(title,false)
  full.alt=img.alt
  full.src=img.src
}
$('#enlarge').onclick=()=>showImage(still, 'V'+num(current)+' — '+$('#note-title').textContent)
all('[data-sheet]').forEach(b=>b.onclick=()=>showImage(b.querySelector('img'),b.textContent.trim()+(b.closest('.pair')?' / Cherry blossoms, frame 485':'')))
let playlist=[]
function play(index) {
  const hand=index===-1
  const [file,label]=hand?['hand','Hand study / Twelve poses']:films[index]
  openViewer(hand?label:num(index+1)+' / '+label,true,!hand)
  if(!hand)select(all('.switch button'),index)
  movie.src='films/'+file+'.mp4'
  movie.play().catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')showError(movie)})
}
function start(i) {
  playlist=[(i+1)%3,(i+2)%3]
  play(i)
}
$('.watch').onclick=()=>start(shot)
$('.gesture').onclick=()=>{playlist=[];play(-1)}
all('.switch button').forEach((b,i)=>b.onclick=()=>start(i))
movie.onended=()=>{if(viewer.open&&playlist.length)play(playlist.shift())}
function showError(el) {
  if(!viewer.open||el.hidden||!el.hasAttribute('src'))return
  error.hidden=false
  error.querySelector('a').href=el.src
}
for(const el of [movie,full])el.onerror=()=>showError(el)
document.addEventListener('visibilitychange',()=>{ if(document.hidden){movie.pause();playback(false)} })
viewer.onclose=()=>{
  movie.pause()
  playlist=[]
  movie.removeAttribute('src')
  movie.load()
  full.src=still.src
}
