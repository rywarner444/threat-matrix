// Render a stereo preview from the same Web Audio graph used in the HTML.
const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage()
  for(const name of ['score','music'])await p.addScriptTag({path:'src/'+name+'.js'})
  const rate=32000
  const stats=await p.evaluate(async rate=>{
    const id='soc-01'
    const score=Scores[id]
    const seconds=score.bars.length*16*60/score.bpm
    const ctx=new OfflineAudioContext(2,Math.ceil((seconds+4)*rate),rate)
    const music=createMusic(ctx,id)
    music.renderLoop()
    const rendered=await ctx.startRendering()
    const left=rendered.getChannelData(0), right=rendered.getChannelData(1)
    let peak=0,power=0
    for(const channel of [left,right]){
      for(const v of channel){
        peak=Math.max(peak,Math.abs(v))
        power+=v*v
      }
    }
    window.pcm=new Int16Array(left.length*2)
    for(let i=0;i<left.length;i++){
      const fade=Math.min(1,(left.length-i)/rate)
      for(const [c,channel] of [left,right].entries())
        pcm[2*i+c]=Math.round(30000*channel[i]/peak*fade)
    }
    return {peak,rms:Math.sqrt(power/pcm.length),duration:music.duration,bytes:pcm.byteLength}
  },rate)
  console.log(stats)
  assert(stats.peak<1&&stats.rms>.01)
  const wav=Buffer.alloc(44+stats.bytes)
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28)
  wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34)
  wav.write('data',36);wav.writeUInt32LE(stats.bytes,40)
  for(let offset=0;offset<stats.bytes;offset+=524288){
    const data=await p.evaluate(offset=>{
      const bytes=new Uint8Array(pcm.buffer).subarray(offset,offset+524288)
      let str=''
      for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192))
      return btoa(str)
    },offset)
    Buffer.from(data,'base64').copy(wav,44+offset)
  }
  fs.writeFileSync('Harbor Signal.wav',wav)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
