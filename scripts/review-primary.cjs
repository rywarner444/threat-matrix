const {chromium}=require('playwright')
const fs=require('node:fs/promises')
const {pieces}=require('../assets-source/primary/recipe.json')
const {frames}=require('../public/assets/atlases/primary.json')

async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try {
    const page=await browser.newPage({deviceScaleFactor:1})
    const uri=async(path,type='png')=>'data:image/'+type+';base64,'+(await fs.readFile(path)).toString('base64')
    const sheets=await page.evaluate(async({pieces,atlas,masters,frames})=>{
      const decode=async src=>{const img=new Image();img.src=src;await img.decode();return img}
      const texture=await decode(atlas)
      const originals=await Promise.all(masters.map(decode))
      const output={}
      const canvas=document.createElement('canvas')
      const ctx=canvas.getContext('2d')
      function start(w,h){
        canvas.width=w;canvas.height=h
        ctx.fillStyle='#0b192c';ctx.fillRect(0,0,w,h)
        ctx.imageSmoothingQuality='high'
      }
      function save(id){output[id]=canvas.toDataURL().split(',')[1]}
      function label(str,x,y,size,color='#e9f4ff',align='left'){
        ctx.font='bold '+size+'px Arial'
        ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y)
      }
      function tile(i,x,y,size,mode=''){
        const f=frames[pieces[i].id].frame
        ctx.save()
        if(mode==='mono')ctx.filter='grayscale(1)'
        if(mode==='solid')ctx.filter='brightness(0) invert(1)'
        ctx.drawImage(texture,f.x,f.y,f.w,f.h,x,y,size,size)
        ctx.restore()
      }
      start(1536,1120)
      pieces.forEach(({name},i)=>{
        const x=i%3*512,y=Math.floor(i/3)*560
        ctx.fillStyle='#152940';ctx.fillRect(x+1,y+1,510,512)
        ctx.drawImage(originals[i],x,y)
        label(name,x+256,y+541,21,'#d2e8fa','center')
      })
      save('primary-master')
      start(642,284)
      label('THREAT // MATRIX',24,32,18)
      label('PRIMARY PIECES     /     1×',618,31,12,'#81dfed','right')
      for(const [size,y] of [[72,54],[48,144],[36,212]]){
        label(size+' px',24,y+size/2+6,16,'#b6d5ea')
        pieces.forEach((_,i)=>{
          const x=124+i*88
          ctx.fillStyle='#152940';ctx.fillRect(x-6,y-4,84,size+8)
          tile(i,x+(72-size)/2,y,size)
        })
      }
      save('primary-gameplay')
      start(642,180)
      for(const [mode,y] of [['mono',12],['solid',96]]){
        label(mode==='mono'?'Grayscale':'Silhouette',16,y+38,15)
        pieces.forEach((_,i)=>tile(i,124+i*88,y,64,mode))
      }
      save('primary-shape')
      const grid=['0342513','5024130','2510214','3341502','1035420','4020513','5312341']
      for(const s of [72,48,36]){
        start(7*s,7*s)
        grid.forEach((row,r)=>[...row].forEach((id,c)=>{
          const x=c*s,y=r*s
          ctx.fillStyle=(r+c)%2?'#152940':'#1b3450';ctx.fillRect(x,y,s,s)
          // Proof marks for checking corner clearance, not production UI.
          if([8,12,17,31,36,40].includes(7*r+c)){
            ctx.fillStyle='#ff9e71'
            for(const dx of [0,1])for(const dy of [0,1]){
              const a=x+(dx?s-2:2),b=y+(dy?s-2:2)
              ctx.fillRect(a,b,(dx?-1:1)*s*.18,dy?-2:2)
              ctx.fillRect(a,b,dx?-2:2,(dy?-1:1)*s*.18)
            }
          }
          if(r===1&&c===3){
            ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,s-2,s-2)
          }
          if((r===3||r===4)&&c===2){
            ctx.fillStyle='#aafaff'
            ctx.fillRect(x+s*.3,y+(r===3?s-3:1),s*.4,2)
          }
          tile(Number(id),x,y,s)
        }))
        save('primary-board-'+s)
      }
      return output
    },{pieces,frames,atlas:await uri('public/assets/atlases/primary.webp','webp'),
      masters:await Promise.all(pieces.map(p=>uri('assets-source/masters/'+p.id+'.png')))})
    for(const [id,png] of Object.entries(sheets))await fs.writeFile('docs/'+id+'.png',Buffer.from(png,'base64'))
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
