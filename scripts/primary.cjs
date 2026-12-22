// Run from repository root. Source art is immutable. Rebuild only derived outputs.
const sharp = require('sharp')
const fs = require('node:fs/promises')
const { createHash } = require('node:crypto')
const { pieces } = require('../assets-source/primary/recipe.json')
const masters = 'assets-source/masters'
const output = 'public/assets/atlases'
const sha = data => createHash('sha256').update(data).digest('hex')

async function bake(piece) {
  const source = 'assets-source/primary/' + piece.id + '.png'
  const input = await fs.readFile(source)
  const {data, info} = await sharp(input).raw().toBuffer({resolveWithObject:true})
  const {width, height, channels} = info
  if (channels !== 4) throw Error('Expected RGBA')
  // Suppress faint matte noise and recover solid interiors. Keep edge antialiasing.
  let left = width, top = height, right = 0, bottom = 0
  for (let i = 3; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.max(0, Math.round((data[i]-12)*255/235)))
    if (data[i] < 128) continue
    const x = (i >> 2) % width, y = Math.floor((i >> 2) / width)
    left = Math.min(left,x)
    right = Math.max(right,x)
    top = Math.min(top,y)
    bottom = Math.max(bottom,y)
  }
  const crop = {left:left-4,top:top-4,width:right-left+9,height:bottom-top+9}
  const sprite = await sharp(data,{raw:{width,height,channels}}).extract(crop)
    .resize(piece.extent,piece.extent,{fit:'inside'}).png().toBuffer({resolveWithObject:true})
  const x = Math.round((512-sprite.info.width)/2)
  const y = Math.round((512-sprite.info.height)/2)+piece.dy
  const master = masters+'/'+piece.id+'.png'
  const png = await blank(512,512).composite([{input:sprite.data,left:x,top:y}]).png().toBuffer()
  await fs.writeFile(master,png)
  const tile = await sharp(png).resize(192).png().toBuffer()
  const alpha = await sharp(tile).extractChannel(3).raw().toBuffer()
  let area = 0
  alpha.forEach((a,i)=>{
    const row = Math.floor(i/192), col = i%192
    if (Math.min(row,col,191-row,191-col)<2 && a) throw Error(piece.id+' border')
    area += a/255
  })
  console.log(piece.id,Math.round(100*area/alpha.length)+'% coverage')
  return {tile,entry:{id:piece.id,source,dimensions:[width,height],sourceSHA256:sha(input),
    master,masterSHA256:sha(png),pivot:[0.5,0.5]}}
}
function blank(width,height) {
  return sharp({create:{width,height,channels:4,background:'#00000000'}})
}
async function run() {
  for(const dir of [masters,output]) await fs.mkdir(dir,{recursive:true})
  const layers=[], frames={}, assets=[]
  for(const [i,piece] of pieces.entries()){
    const {tile,entry}=await bake(piece)
    const x=4+(i%3)*200, y=4+Math.floor(i/3)*200
    layers.push({input:tile,left:x,top:y})
    frames[piece.id]={frame:{x,y,w:192,h:192},rotated:false,trimmed:false,
      spriteSourceSize:{x:0,y:0,w:192,h:192},sourceSize:{w:192,h:192}}
    assets.push(entry)
  }
  const meta={image:'primary.webp',size:{w:600,h:400},scale:'1'}
  // Copy straight RGBA bytes to avoid alpha rounding on composite.
  const pixels=Buffer.alloc(600*400*4)
  for(const {input,left,top} of layers){
    const raw=await sharp(input).raw().toBuffer()
    for(let row=0;row<192;row++)
      raw.copy(pixels,4*((top+row)*600+left),row*768,(row+1)*768)
  }
  const atlas=await sharp(pixels,{raw:{width:600,height:400,channels:4}})
    .webp({lossless:true,effort:6}).toBuffer()
  for (const [i,{input,left,top}] of layers.entries()){
    const decoded=await sharp(atlas).extract({left,top,width:192,height:192}).raw().toBuffer()
    const expected=await sharp(input).raw().toBuffer()
    for(let p=0;p<decoded.length;p+=4){
      if(decoded[p+3]!==expected[p+3] || (expected[p+3] && decoded.readUInt32LE(p)!==expected.readUInt32LE(p)))
        throw Error('Atlas mismatch '+pieces[i].id)
    }
  }
  await fs.writeFile(output+'/primary.webp',atlas)
  const save=(path,obj)=>fs.writeFile(path,JSON.stringify(obj,null,2)+'\n')
  await save(output+'/primary.json',{frames,meta})
  await save('assets-source/manifest.json',{status:'Phase 2A review',method:'OpenAI image generation, transparent raster. See primary/recipe.json and scripts/primary.cjs.',
    rights:'Original generated project artwork. No external sprites. Distribution terms pending release review.',
    masterSize:512,runtimeSize:192,atlas:output+'/primary.webp',bytes:atlas.length,atlasSHA256:sha(atlas),assets})
  console.log(atlas.length,'bytes, verified all six frames')
}
run().catch(e=>{console.error(e); process.exitCode=1})
