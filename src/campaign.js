const missions=[
  {name:'First Response',seed:34,moves:18,targets:[8,12,17,31,36,40],point:[38,85],
    label:'Relays',tip:'Swap neighbors to match 3 over orange corners.',cue:'Relay restored'},
  {name:'Tidal Link',seed:140,moves:22,goal:'packet',point:[64,69],
    targets:[1,3,5],holes:[0,6,14,20,28,34,42,48],
    label:'Packets',tip:'Clear tiles below the 3 capsules to drop them into the bottom ports.',cue:'Packet secured'},
  {name:'Prism Array',seed:279,moves:19,goal:'build',point:[35.5,53],
    targets:[-1,-2,-3,-4],holes:[0,1,5,6,7,13,35,41,42,43,47,48],
    label:'Specials',tip:'Build 4 specials. Match 4 or more in a line, T or L.',cue:'Special built'},
  {name:'Signal Drift',seed:110,moves:20,goal:'vault',point:[65,37.5],
    targets:[15,19,24,29,33],holes:[2,3,4,44,45,46],
    label:'Vaults',tip:'Match beside each vault twice to break it. Diagonals don’t count.',cue:'Vault opened'},
  {name:'Beacon Core',seed:524,moves:23,goal:'purge',point:[53.5,20.5],
    targets:[9,11,16,16,18,18,24,24,30,30,32,32,37,39],holes:[0,6,21,27,42,48],
    label:'Layers',tip:'Clear all infected layers. Double red rings take two hits.',cue:'Malware purged'}
]
const progressKey='tm.harbor.v1'
const ratings=missions.map(()=>0)
try{
  const saved=JSON.parse(localStorage.getItem(progressKey))
  if(Array.isArray(saved))for(let i=0;i<missions.length;i++){
    if(!Number.isInteger(saved[i])||saved[i]<1||saved[i]>3)break
    ratings[i]=saved[i]
  }
}catch{}
let missionIndex=0, onMap=true, tutorial=-1, entering=false
const lessons=[
  {pair:[8,9],text:'Tap the two lit tiles or swipe between them. Line up three gold gears to repair an orange relay.'},
  {pair:[22,29],text:'One relay online! Swap the red crystal and blue shield to match three crystals across another relay.'}
]
function lesson(step){
  tutorial=step
  $('#coach').hidden=step<0
  $('main').classList.toggle('guided',step>=0)
  for(const [i,t] of tiles.entries()){
    const target=step>=0&&lessons[step].pair.includes(i)
    t.parentNode.classList.toggle('target',target)
    t.disabled=step>=0&&!target
    t.tabIndex=step>=0?target?0:-1:i===0?0:-1
    if(target){
      const other=lessons[step].pair.find(j=>j!==i)
      t.style.setProperty('--dx',12*(x(other)-x(i))+'%')
      t.style.setProperty('--dy',12*(y(other)-y(i))+'%')
    }
  }
  if(step>=0){
    clearTimeout(hintTimer)
    $('#lesson').textContent=lessons[step].text
    tiles[lessons[step].pair[0]].focus({preventScroll:true})
  }else idle()
}
function finishLesson(){
  clearSelection()
  lesson(-1)
  message('Four relays left · Your turn',1450)
}
function saveRating(stars){
  ratings[missionIndex]=Math.max(ratings[missionIndex],stars)
  try{localStorage.setItem(progressKey,JSON.stringify(ratings))}catch{}
}
function mark(el,mission){
  el.style.left=mission.point[0]+'%'
  el.style.top=mission.point[1]+'%'
}
function selectMission(i){
  missionIndex=i
  const mission=missions[i]
  mark($('#avatar'),mission)
  document.querySelectorAll('.stop').forEach((node,j)=>{
    node.classList.toggle('current',i===j)
    node.setAttribute('aria-pressed',String(i===j))
  })
  $('#brief').classList.toggle('solo',i!==0)
  $('#location').textContent='HARBOR  //  LEVEL 0'+(i+1)
  $('#brief h2').textContent=mission.name
  $('#question').textContent=i===0?'Want a quick two-move tutorial?':mission.tip+' '+mission.moves+' moves.'
  $('#learn').hidden=i!==0
  $('#start').textContent=i===0?'Skip tutorial & play':'Play level '+(i+1)
}
function reveal(){
  if($('#vault').hidden)return
  $('#vault').hidden=true
  $('#mapAudio').hidden=false
  $('#route').inert=false
  $('#brief').hidden=false
  animate($('#brief'),[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],380)
}
function campaign(opening=false){
  onMap=true
  epoch++
  busy=false
  pointer=null
  clearTimeout(hintTimer)
  animations.forEach(a=>a.cancel())
  changeScore('map')
  modal.close()
  message('')
  $('main').inert=true
  $('#campaign').hidden=false
  $('#campaign').inert=false
  const route=$('#route')
  route.inert=opening
  route.querySelectorAll('button').forEach(el=>el.remove())
  missions.forEach((mission,i)=>{
    const node=document.createElement('button')
    node.className='stop'
    node.disabled=i>0&&!ratings[i-1]
    node.setAttribute('aria-label','Level '+(i+1)+' '+mission.name+(node.disabled?', locked':', '+ratings[i]+' stars'))
    node.textContent=i+1
    if(ratings[i]){
      const stars=document.createElement('span')
      stars.textContent='★'.repeat(ratings[i])
      node.append(stars)
    }
    node.onclick=()=>{selectMission(i);chime([494,740])}
    mark(node,mission)
    route.append(node)
  })
  const next=ratings.indexOf(0)
  selectMission(next<0?missions.length-1:next)
  if(!opening){unlock();return}
  const vault=$('#vault')
  vault.onclick=()=>{
    unlock()
    if(vault.classList.contains('opening'))return reveal()
    vault.classList.add('opening')
    openVault(vault)
  }
}
function openVault(vault){
  if(reduced()){reveal();return}
  const doors=[...vault.children]
  animate(doors[2],[{opacity:1},{opacity:0}],250,450).then(()=>doors[2].hidden=true)
  const panels=doors.slice(0,2).map((el,i)=>animate(el,[
    {transform:'none'},{transform:'translateX('+(i?4:-4)+'%)',offset:.24},
    {transform:'translateX('+(i?102:-102)+'%)'}
  ],1150,650))
  Promise.all(panels).then(reveal)
}
async function enterMission(guided){
  if(entering||!onMap)return
  entering=true
  const current=missions[missionIndex]
  const next='soc-0'+(missionIndex+1)
  changeScore(next)
  document.body.dataset.world=current.goal||'harbor'
  $('.objective small').textContent=current.label
  $('.objective em').textContent='/ '+current.targets.length
  $('.lights').replaceChildren(...current.targets.map(()=>document.createElement('i')))
  $('#settings p').textContent=current.tip
  $('main').dataset.level=level
  $('#track').textContent=Scores[level].title
  $('.mission').innerHTML='<small>MISSION 0'+(missionIndex+1)+'</small>'+current.name
  $('dialog small').textContent='MISSION 0'+(missionIndex+1)+' // '+current.name.toUpperCase()
  const map=$('#campaign')
  map.inert=true
  unlock()
  chime([330,494,659],.35,.09)
  const pos=$('.current').getBoundingClientRect()
  map.style.transformOrigin=(pos.left+pos.width/2)+'px '+(pos.top+pos.height/2)+'px'
  reset(current.seed)
  clearTimeout(hintTimer)
  await Promise.all([
    animate(map,[{transform:'scale(1)',opacity:1},{transform:'scale(1.5)',opacity:.9,offset:.56},{transform:'scale(2.3)',opacity:0}],890),
    animate($('main'),[{transform:'translateY(25%) scale(.78)',opacity:0},{transform:'none',opacity:1}],640,250)
  ])
  map.hidden=true
  $('main').inert=false
  entering=false
  onMap=false
  if(guided)lesson(0)
  else idle()
  if(document.hidden)show()
  else unlock()
}
function initCampaign(){
  $('#mapAudio').onclick=()=>{
    $('#music').checked=!$('#music').checked
    $('#music').dispatchEvent(new Event('input'))
    unlock()
  }
  $('#skip').onclick=()=>{clearSelection();lesson(-1)}
  $('#map').onclick=()=>campaign()
  $('#learn').onclick=()=>enterMission(true)
  $('#start').onclick=()=>enterMission(false)
  campaign(true)
}
