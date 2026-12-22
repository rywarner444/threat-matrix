const sharp=require('sharp')
const fs=require('node:fs/promises')
async function bake(){
 const manifest={source:'Original OpenAI image generation, see prompts.json',rights:'Project art pending release review',status:'Campaign playtest',assets:[]}
 for(const name of Object.keys(require('../assets-source/worlds/prompts.json'))){
   const source='assets-source/worlds/'+name+'.png',runtime='public/assets/scene/'+name+'.webp'
   const image=sharp(source)
   const meta=await image.metadata()
   const sprite=name==='packet'||name==='pilot'
   if(sprite)image.resize(224,224,{fit:'contain',background:'#00000000'})
   const {width,height,size}=await image.webp({quality:sprite?97:90,alphaQuality:100}).toFile(runtime)
   manifest.assets.push({source,original:[meta.width,meta.height],runtime,width,height,size})
 }
 await fs.writeFile('assets-source/worlds/manifest.json',JSON.stringify(manifest,null,2))
}
bake()
