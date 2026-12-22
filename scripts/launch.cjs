const sharp=require('sharp')
const fs=require('node:fs/promises')
async function run(){
 const images=[]
 for(const id of ['bay','vault','node']){
  const source='assets-source/launch/'+id+'.png'
  const runtime='public/assets/scene/'+id+'.webp'
  const image=sharp(source)
  const info=await image.metadata()
  if(id==='node')image.resize(320)
  const {width,height,size}=await image.webp({quality:93}).toFile(runtime)
  images.push({source,sourceSize:[info.width,info.height],runtime,width,height,size})
 }
 await fs.writeFile('assets-source/launch/manifest.json',JSON.stringify({
  method:'OpenAI image generation, see prompts.json and scripts/launch.cjs',
  rights:'Original generated project artwork. Release review pending.',
  status:'Campaign playtest',images
 },null,2)+'\n')
}
run()
