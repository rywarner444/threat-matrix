'use strict'
const $=q=>document.querySelector(q)
const grid=$('.grid'), modal=$('dialog')
const {x,y,near,kind,color}=Rules
const names=['Firewall','Malware','Automation','Encryption','Intelligence','Processor']
const powers=['','row playbook','column playbook','area module','AI agent']
const coord=i=>'ABCDEFG'[x(i)]+(y(i)+1)
const tiles=Array.from({length:49},(_,i)=>{
  const cell=document.createElement('div'), button=document.createElement('button')
  button.className='tile'
  button.tabIndex=i===0?0:-1
  button.dataset.index=i
  button.innerHTML='<span class="piece"></span>'
  cell.append(button)
  grid.append(cell)
  return button
})
const sprites=tiles.map(t=>t.firstChild)
let seed=34, state, busy=false, selected=-1, targeting=false, pointer=null
let epoch=0, hintTimer, messageTimer, context, master, soundtrack
let level='map'
function changeScore(id){
  if(level===id)return
  soundtrack?.stop()
  level=id
  soundtrack=context?createMusic(context,level):null
  volume()
}
$('#track').textContent=Scores[level].title
const audioKey='tm.audio.v1'
const soundControls=['music','musicVolume','volume','mute']
try{
  const saved=JSON.parse(localStorage.getItem(audioKey))
  for(const id of soundControls){
    const input=$('#'+id), value=saved?.[id]
    if(input.type==='checkbox'&&typeof value==='boolean')input.checked=value
    if(input.type==='range'&&Number.isInteger(value)&&value>=0&&value<=100)input.value=value
  }
}catch{} // Local files can run with storage disabled.
const animations=new Set()
const reduced=()=>$('#reduce').checked
$('#reduce').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
function unlock(){
  if(!window.AudioContext)return
  if(!context){
    context=new AudioContext()
    master=context.createGain()
    master.connect(context.destination)
    soundtrack=createMusic(context,level)
    volume()
  }
  if(!modal.open){
    if(context.state==='suspended')context.resume().catch(()=>{})
    updateMusic()
  }
}
function updateMusic(){
  if(!soundtrack)return
  if($('#music').checked&&!$('#mute').checked&&Number($('#musicVolume').value)>0&&
    (level==='map'||(!onMap&&state.moves&&state.left.length)))
    soundtrack.start()
  else soundtrack.stop()
}
function volume(){
  if(master)master.gain.value=$('#mute').checked?0:Number($('#volume').value)/100
  soundtrack?.setVolume(Number($('#musicVolume').value)/100)
  $('#musicVolume').disabled=!$('#music').checked
  $('#mapAudio').textContent=$('#music').checked?'Music on':'Music off'
  $('#mapAudio').setAttribute('aria-pressed',$('#music').checked)
}
volume()
for(const id of soundControls)$('#'+id).oninput=()=>{
  volume()
  updateMusic()
  const values={}
  for(const key of soundControls){
    const input=$('#'+key)
    values[key]=input.type==='checkbox'?input.checked:Number(input.value)
  }
  try{localStorage.setItem(audioKey,JSON.stringify(values))}catch{}
}
document.addEventListener('pointerdown',unlock)
document.addEventListener('keydown',unlock)
function chime(notes,duration=.25,step=.07){
  if(!context||$('#mute').checked)return
  notes.forEach((hz,i)=>{
    const start=context.currentTime+i*step
    const osc=context.createOscillator(), gain=context.createGain()
    osc.frequency.value=hz
    osc.type=i?'sine':'triangle'
    gain.gain.setValueAtTime(.0001,start)
    gain.gain.exponentialRampToValueAtTime(.14,start+.01)
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
    osc.connect(gain).connect(master)
    osc.start(start);osc.stop(start+duration+.02)
  })
}
function animate(node,frames,duration,delay=0){
  if(reduced())return Promise.resolve()
  const anim=node.animate(frames,{duration,delay,easing:'cubic-bezier(.22,.7,.32,1)',fill:'backwards'})
  animations.add(anim)
  return anim.finished.catch(()=>{}).finally(()=>animations.delete(anim))
}
function message(text,ms=900){
  clearTimeout(messageTimer)
  $('#message').textContent=text
  messageTimer=setTimeout(()=>$('#message').textContent='',ms)
}
function paint(node,value){
  node.className='piece'
  node.replaceChildren()
  node.style.backgroundPosition=''
  if(value<0){
    node.classList.add('special',value===Rules.PACKET?'packet':'vault-tile')
    return
  }
  if(!kind(value)){
    node.style.backgroundPosition=((value%3*200+4)/408*100)+'% '+((Math.floor(value/3)*200+4)/208*100)+'%'
  }else{
    node.classList.add('special',['','row','column','area','agent'][kind(value)])
    if(value!==24){
      const badge=document.createElement('span')
      paint(badge,color(value))
      node.append(badge)
    }
  }
}
function render(board,left,score,moves){
  const mission=missions[missionIndex], total=mission.targets.length
  document.body.style.setProperty('--power',String((total-left.length)/total))
  tiles.forEach((button,i)=>{
    const v=board[i], broken=left.includes(i)
    let status=''
    if(!mission.goal)status=broken?'damaged':mission.targets.includes(i)?'repaired':''
    if(mission.goal==='packet'&&i>=42&&mission.targets.includes(x(i)))status='port'
    if(mission.goal==='purge'&&broken)status=left.indexOf(i)===left.lastIndexOf(i)?'infected':'infected double'
    if(v<0)status=['void','capsule','armored','cracked'][-v-1]
    button.parentNode.className=status
    button.hidden=v===Rules.VOID
    button.setAttribute('aria-label',[coord(i),names[color(v)],powers[kind(v)],status].filter(Boolean).join(' '))
    if(sprites[i].dataset.value!==String(v)){
      sprites[i].dataset.value=v
      paint(sprites[i],v)
    }
  })
  $('#moves').textContent=moves
  if(!tiles.some(t=>!t.hidden&&t.tabIndex===0))tiles.find(t=>!t.hidden).tabIndex=0
  $('#fixed').textContent=total-left.length
  $('#score').textContent=score.toLocaleString('en-US')
  document.querySelectorAll('.lights i').forEach((el,i)=>el.classList.toggle('on',i<total-left.length))
}
function tools(){
  for(const [id,n] of [['#isolate',state.tools],['#scan',state.scans]]){
    $(id+' b').textContent=n
    $(id).disabled=!n
  }
  $('#isolate').classList.toggle('active',targeting)
  $('#isolate').setAttribute('aria-pressed',targeting)
  $('article p').textContent=targeting?'Pick a tile to remove. Tap magnet to cancel.':missions[missionIndex].tip
}
function clearSelection(){
  selected=-1;targeting=false
  clearTimeout(hintTimer)
  tiles.forEach(t=>t.classList.remove('selected','hint'))
  tools()
}
function hint(){
  if(onMap||tutorial>=0||modal.open||busy||targeting||selected>=0)return
  const {a,b}=Rules.options(state)[0]
  for(const i of [a,b])tiles[i].classList.add('hint')
}
function idle(){
  clearTimeout(hintTimer)
  if(!onMap&&tutorial<0&&$('#hints').checked)hintTimer=setTimeout(hint,6500)
}
function burst(i,count){
  if(reduced())return
  for(let j=0;j<count;j++){
    const dot=document.createElement('i')
    dot.className='spark'
    tiles[i].append(dot)
    const angle=j*Math.PI*2/count+i
    const end='translate('+Math.cos(angle)*960+'%,'+Math.sin(angle)*960+'%) scale(.22)'
    animate(dot,[{transform:'scale(1.4)'},{transform:end,opacity:0}],320+j*8).then(()=>dot.remove())
  }
}
function beam(i,vertical){
  if(reduced())return
  const bar=document.createElement('i')
  bar.className='beam'
  if(vertical)bar.style.rotate='90deg'
  tiles[i].append(bar)
  animate(bar,[{scale:'.01 1'},{scale:'1 1',offset:.55},{opacity:0,scale:'1 .1'}],300).then(()=>bar.remove())
}
async function resolve(a,b){
  if(onMap||busy||modal.open)return
  if(b!==undefined&&state.board[b]<0)return
  if(tutorial>=0&&(!lessons[tutorial].pair.includes(a)||!lessons[tutorial].pair.includes(b))){
    message('Swap the two lit tiles')
    return
  }
  const token=epoch
  busy=true
  clearSelection()
  try{
    const result=Rules.turn(state,a,b)
    if(b!==undefined){
      chime([360,520],.095,.045)
      await Promise.all([a,b].map((i,j)=>{
        const dest=j?a:b
        const slide='translate('+(x(dest)-x(i))*102+'%,'+(y(dest)-y(i))*102+'%)'
        return animate(sprites[i],{transform:result?['none',slide]:['none',slide,'none']},result?145:280)
      }))
    }
    if(token!==epoch)return
    if(!result){chime([230,155],.16);message('No match · Try another swap');return}
    const {waves,state:next,shuffle,outcome}=result
    let left=state.left, score=state.score
    for(const [depth,w] of waves.entries()){
      render(w.board,left,score,next.moves)
      const hz=392*2**(Math.min(depth,6)/6)
      chime([hz,hz*1.25,hz*1.5],.24,.045)
      if(w.pair)message('SOAR  +'+w.points)
      else if(w.restored.length)message(missions[missionIndex].cue+'  +'+w.points,650)
      else if(w.damaged.length)message('Armor cracked',500)
      else if(depth)message('Chain ×'+(depth+1)+'  +'+w.points,600)
      else if(w.made.length)message(powers[kind(w.made[0][1])]+' ready')
      if(w.restored.length)chime([784,988,1175],.38,.09)
      if(w.effects.length)chime([196,392,784,1568],.28,.045)
      for(const {at,type} of w.effects.slice(0,10)){
        if(type===1||type>=5)beam(at,false)
        if(type===2||type>=5)beam(at,true)
      }
      const made=new Set(w.made.map(([i])=>i))
      for(const i of w.damaged)animate(sprites[i],{transform:['none','rotate(-9deg)','rotate(8deg)','none']},170)
      if(state.goal==='packet')for(const i of w.restored){
        const dest=42+x(i)
        animate(sprites[i],[{transform:'none'},{transform:'translateY('+(6-y(i))*102+'%)',opacity:0}],170)
        burst(dest,10)
      }
      await Promise.all(w.hit.map(i=>{
        burst(i,w.restored.includes(i)?12:w.hit.length>15?2:5)
        return animate(sprites[i],[{scale:1},{scale:1.18,offset:.35},{scale:.1,opacity:0}],175)
      }))
      if(token!==epoch)return
      left=w.left;score=w.score
      render(w.after,left,score,next.moves)
      animate($('#score'),[{color:'#fff799'},{color:'white'}],320)
      for(const i of w.restored)animate(tiles[i],[{background:'#a2fff4'},{background:'transparent'}],500)
      await Promise.all(w.drops.map((d,i)=>{
        if(!d&&!made.has(i))return
        const start=d?'translateY(-'+d*102+'%)':'scale(.2)'
        return animate(sprites[i],[{transform:start},{transform:'translateY(5%) scale(1.04,.94)',offset:.79},{transform:'none'}],145+d*35,x(i)*5)
      }))
      if(token!==epoch)return
    }
    state=next
    if(tutorial===0)lesson(1)
    else if(tutorial===1)finishLesson()
    if(shuffle){
      message('Network reshuffled')
      await animate(grid,[{opacity:1},{opacity:.18}],200)
      if(token!==epoch)return
      render(state.board,state.left,state.score,state.moves)
    }
    tools()
    if(outcome){
      soundtrack?.stop()
      const won=outcome==='won'
      message('')
      if(won){
        for(const i of [8,12,17,31,36,40])burst(i,16)
        chime([392,494,587,784,988,1175],.62,.1)
        await animate(grid,[{filter:'brightness(1)'},{filter:'brightness(1.45)'},{filter:'brightness(1)'}],620)
        if(token!==epoch)return
      }else chime([392,330,294,196],.5,.14)
      show(outcome)
    }
  }catch(error){
    console.error(error)
    render(state.board,state.left,state.score,state.moves)
    message('Turn interrupted · Try again')
  }finally{
    if(token===epoch){busy=false;idle()}
  }
}
function pick(i){
  if(onMap||modal.open||busy||tiles[i].disabled)return
  if(state.board[i]===Rules.PACKET){message('Clear tiles below this packet');return}
  if(targeting)return resolve(i)
  if(state.board[i]<0){message('Match beside the vault');return}
  const first=selected
  clearSelection()
  if(near(first,i))return resolve(first,i)
  if(first===i){idle();return}
  selected=i
  tiles[i].classList.add('selected')
  chime([660],.12)
}
// Suppress the synthetic mouse click after a touch ends over a new dialog.
grid.addEventListener('touchend',e=>e.preventDefault(),{passive:false})
grid.onpointerdown=e=>{
  const button=e.target.closest('.tile')
  if(!button||button.disabled||busy||modal.open||!e.isPrimary||e.button!==0)return
  pointer={id:e.pointerId,i:Number(button.dataset.index),x:e.clientX,y:e.clientY}
  grid.setPointerCapture(e.pointerId)
}
grid.onpointerup=e=>{
  if(pointer?.id!==e.pointerId)return
  const {i,x:px,y:py}=pointer
  pointer=null
  const dx=e.clientX-px,dy=e.clientY-py
  if(Math.max(Math.abs(dx),Math.abs(dy))<tiles[i].offsetWidth*.27)return pick(i)
  if(targeting)return
  const j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):7*Math.sign(dy))
  if(near(i,j))resolve(i,j)
}
grid.onpointercancel=window.onresize=()=>pointer=null
grid.onclick=e=>{if(e.detail===0&&e.target.matches('.tile'))pick(Number(e.target.dataset.index))}
grid.onkeydown=e=>{
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
  if(!delta)return
  e.preventDefault()
  const i=Number(e.target.dataset.index)
  if(near(i,i+delta)&&!tiles[i+delta].disabled&&!tiles[i+delta].hidden){
    tiles.forEach(t=>t.tabIndex=-1)
    tiles[i+delta].tabIndex=0;tiles[i+delta].focus()
  }
}
$('#isolate').onclick=()=>{
  if(busy)return
  const active=targeting
  clearSelection();targeting=!active;tools()
  if(!targeting)idle()
  chime([440,660])
}
$('#scan').onclick=()=>{
  if(busy||grid.querySelector('.hint'))return
  clearSelection();state.scans--;tools();hint();chime([880,1320])
}
function show(result){
  if(onMap||modal.open)return
  pointer=null
  clearTimeout(hintTimer)
  const won=result==='won'
  modal.classList.toggle('finished',!!result)
  $('#resume').hidden=$('#settings').hidden=!!result
  $('#medal').hidden=!result
  $('#medal').className=won?'win':'loss'
  $('h1').textContent=result?(won?'Network restored':'Out of moves'):'Paused'
  const rating=1+Number(state.moves>=3)+Number(state.moves>=6)
  if(won)saveRating(rating)
  $('#summary').textContent=result?((won?'★'.repeat(rating)+' · '+state.moves+' moves left':
    missions[missionIndex].label+' left · '+state.left.length)+' · '+state.score.toLocaleString('en-US')+' points · Best chain ×'+state.best):''
  if(!result){
    animations.forEach(a=>a.pause())
    context?.suspend()
  }
  modal.showModal()
}
function resume(){
  modal.close()
  animations.forEach(a=>a.play())
  unlock()
  idle()
}
function reset(n){
  epoch++;seed=n;busy=false;pointer=null
  animations.forEach(a=>a.cancel())
  state=Rules.create(seed,missions[missionIndex])
  lesson(-1)
  modal.close();message('');clearSelection()
  render(state.board,state.left,0,state.moves)
  sprites.forEach((node,i)=>animate(node,[{transform:'translateY(-45%)',opacity:0},{transform:'none'}],260,15*y(i)+12*x(i)))
  idle()
}
$('.pause').onclick=()=>show()
$('#resume').onclick=resume
$('#retry').onclick=()=>{reset(seed);unlock()}
$('#fresh').onclick=()=>{reset(crypto.getRandomValues(new Uint32Array(1))[0]);unlock()}
modal.oncancel=e=>{e.preventDefault();if(!$('#resume').hidden)resume()}
document.onkeydown=e=>{
  if(onMap)return
  if(e.key==='Escape'&&!modal.open){
    e.preventDefault()
    if(selected>=0||targeting){clearSelection();idle()}else show()
  }
}
document.onvisibilitychange=()=>{
  if(onMap){
    if(document.hidden)context?.suspend()
    else if(context)unlock()
  }else if(document.hidden&&!modal.open)show()
}
$('#reduce').onchange=()=>document.body.classList.toggle('reduce',reduced())
$('#reduce').onchange()
initCampaign()
