const sharp=require('sharp')
const fs=require('node:fs/promises')
const {createHash}=require('node:crypto')
const root='assets-source/scene', out='public/assets/scene'
const prompts=require('../assets-source/scene/prompts.json')
async function run(){
  await fs.mkdir(out,{recursive:true})
  const assets=[]
  for(const id of Object.keys(prompts)){
    const source=root+'/'+id+'.png'
    const original=await fs.readFile(source)
    const {width,height,channels}=await sharp(original).metadata()
    const env=id==='harbor', frame=id==='frame'
    const size=env?width:frame?1024:512
    let im=sharp(original)
    if(!env){
      if(channels!==4)throw Error(id+' needs transparency')
      const {data,info}=await im.raw().toBuffer({resolveWithObject:true})
      for(let i=3;i<data.length;i+=4)data[i]=Math.max(0,Math.min(255,Math.round((data[i]-14)*255/232)))
      im=sharp(data,{raw:{width,height,channels}}).trim({threshold:32,background:'#00000000'})
      const edge=frame?0:24
      const trimmed=await im.png().toBuffer()
      im=sharp(trimmed).resize(size-2*edge,size-2*edge,{fit:frame?'fill':'contain',background:'#00000000'})
      if(edge)im.extend({top:edge,left:edge,right:edge,bottom:edge,background:'#00000000'})
    }
    const master=env?source:'assets-source/masters/'+id+'.png'
    if(!env)await im.png().toFile(master)
    const runtime=out+'/'+id+'.webp'
    const result=await sharp(master).resize(env||frame?size:192).webp({quality:94,alphaQuality:100,lossless:!env&&!frame}).toFile(runtime)
    if(!env){
      const alpha=await sharp(runtime).extractChannel(3).raw().toBuffer()
      if(alpha[0]||alpha.at(-1)||frame&&alpha[512*1024+512])throw Error('Matte error '+id)
    }
    console.log(id,width,height,result.size)
    assets.push({id,source,sourceSize:[width,height],master,masterSize:[size,env?height:size],runtime,
      runtimeSize:[result.width,result.height],bytes:result.size,sha256:createHash('sha256').update(await fs.readFile(runtime)).digest('hex')})
  }
  await fs.writeFile(root+'/manifest.json',JSON.stringify({status:'Phase 2B review',method:'OpenAI image generation and scripts/scene-assets.cjs',rights:'Original generated project assets. Distribution review pending.',assets},null,2)+'\n')
}
run().catch(e=>{console.error(e);process.exitCode=1})
