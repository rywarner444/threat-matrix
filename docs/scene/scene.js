// A fixed visual sample only. No move resolution or interactive controls.
const root='../../public/assets/scene/'
const pieces=['playbook','response','agent','soar','zero','blocker','isolate','scan']
const board=['0342513','5024130','2560214','3341802','1035720','9020519','5312341']
const grid=document.querySelector('.grid')
const mode=location.hash.slice(1)
if(mode==='room')document.querySelector('main').hidden=true
board.join('').split('').forEach((id,index)=>{
  const cell=document.createElement('div')
  const piece=document.createElement('div')
  piece.className='piece'
  if(+id<6){
    piece.style.backgroundImage='url(../../public/assets/atlases/primary.webp)'
    piece.style.backgroundSize='312.5% 208.333333%'
    piece.style.backgroundPosition=((id%3*200+4)/408*100)+'% '+((Math.floor(id/3)*200+4)/208*100)+'%'
  }else piece.style.backgroundImage='url('+root+(id==='9'?'blocker':pieces[id-6])+'.webp)'
  if([8,12,17,31].includes(index))cell.className='damaged'
  if([36,40].includes(index))cell.className='repaired'
  cell.append(piece)
  grid.append(cell)
})
if(mode==='kit'){
  document.body.className='kit'
  const list=document.createElement('div')
  list.className='catalog'
  document.body.replaceChildren(list)
  const groups=[
    ['Special pieces',['Row playbook','Column playbook','Incident response','AI agent','SOAR activation','Zero-day artifact']],
    ['Obstacles & relays',['Armored vault','Damaged relay','Restored relay']],
    ['Boosters',['Endpoint isolation','Threat scan']]
  ]
  const ids=['playbook','vertical','response','agent','soar','zero','blocker','damaged','repaired','isolate','scan']
  for(const [name,items] of groups){
    const heading=document.createElement('h2')
    heading.textContent=name
    list.append(heading)
    for(const title of items){
      const id=ids.shift()
      const box=document.createElement('div')
      const sample=document.createElement('div')
      sample.className='sample '+id
      if(!['damaged','repaired'].includes(id))
        sample.style.backgroundImage='url('+root+(id==='vertical'?'playbook':id)+'.webp)'
      box.append(sample,title)
      list.append(box)
    }
  }
}
