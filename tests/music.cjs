const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(5000)
    // Monitor the mixed output without relying on the machine's speaker settings.
    await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect
      AudioNode.prototype.connect=function(target,...args){
        if(target===this.context.destination&&this.context instanceof AudioContext){
          window.analyser??=this.context.createAnalyser()
          connect.call(this,analyser)
        }
        return connect.call(this,target,...args)
      }
      window.levelNow=()=>{
        const buf=new Float32Array(analyser.fftSize)
        analyser.getFloatTimeDomainData(buf)
        return Math.max(...buf.map(Math.abs))
      }
    })
    await page.goto(pathToFileURL('First Response.html').href)
    const tap=q=>page.locator(q).first().tap()
    const start=async()=>{
      await tap('#vault')
      await page.waitForSelector('#start')
      assert.equal(await page.evaluate(()=>soundtrack.title),'Port of Light')
      if(await page.isChecked('#music')){
        await audible()
        await tap('#mapAudio')
        await silent()
        await tap('#mapAudio')
        await audible()
      }
      await tap('#start')
      await page.waitForFunction(()=>!onMap)
      assert.equal(await page.evaluate(()=>soundtrack.title),'Harbor Signal')
    }
    const audible=async()=>{
      await page.waitForTimeout(400)
      await page.waitForFunction(()=>levelNow()>.003)
    }
    const silent=async()=>{
      await page.waitForTimeout(550)
      assert.ok(await page.evaluate(()=>levelNow()<.0001))
    }
    assert.equal(await page.evaluate(()=>!!context),false)
    await start()
    await tap('.tile')
    await audible()
    await tap('.pause')
    await page.waitForFunction(()=>context.state==='suspended')
    await page.screenshot({path:'docs/music-settings.png'})
    await tap('#music')
    await tap('#resume')
    await silent()
    assert.ok(await page.evaluate(()=>master.gain.value>.5))
    await tap('.tile')
    await tap('.tile')
    await page.waitForFunction(()=>levelNow()>.01)
    await silent()
    await page.reload()
    assert.equal(await page.isChecked('#music'),false)
    await start()
    await tap('.tile')
    await silent()
    await tap('.pause')
    await tap('#music')
    await page.locator('#musicVolume').fill('47')
    await tap('#resume')
    await audible()
    await tap('.pause')
    await tap('#mute')
    await tap('#retry')
    await silent()
    await tap('.pause')
    await tap('#mute')
    await tap('#resume')
    await audible()
    await page.reload()
    assert.equal(await page.inputValue('#musicVolume'),'47')
    const seam=await page.evaluate(async()=>{
      const rate=22050
      const ctx=new OfflineAudioContext(2,rate*78,rate)
      const track=createMusic(ctx,'soc-01')
      track.renderLoop(8)
      const audio=await ctx.startRendering()
      const samples=audio.getChannelData(0)
      const i=Math.round(track.duration*rate)
      const rms=part=>Math.sqrt(part.reduce((sum,v)=>sum+v*v,0)/part.length)
      return [rms(samples.slice(i-2205,i)),rms(samples.slice(i,i+2205)),Math.abs(samples[i]-samples[i-1])]
    })
    console.log('Loop boundary RMS before, after and sample jump',seam)
    assert.ok(seam[0]>.001&&seam[1]>.001&&seam[2]<.02)
    const mixes=await page.evaluate(async()=>{
      const result=[]
      for(const key of Object.keys(Scores)){
        const ctx=new OfflineAudioContext(2,16000*12,16000)
        const track=createMusic(ctx,key)
        track.renderLoop()
        const audio=await ctx.startRendering()
        const samples=audio.getChannelData(0)
        result.push([track.title,samples.reduce((v,s)=>Math.max(v,Math.abs(s)),0)])
      }
      return result
    })
    console.log(mixes)
    assert.equal(mixes.length,6)
    assert(mixes.every(([,peak])=>peak>.01&&peak<1))
    assert.deepEqual(errors,[])
    console.log('Offline music, pause, mute, separate effects, retry and saved levels passed')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
