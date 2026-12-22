const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(const [width,height] of [[1366,768],[390,844],[844,390],[320,568]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000})
    page.setDefaultTimeout(6000)
    const errors=[]
    page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
    const tap=q=>width<1000?page.tap(q):page.click(q)
    const shot=type=>process.env.TEST_SITE ? undefined : page.screenshot({path:'docs/'+type+'-'+width+'.png'})
    page.on('response',r=>{if(!r.ok() && r.status()!==304)errors.push(r.url())})
    page.on('requestfailed',r=>errors.push(r.url()))
    await page.goto(process.env.TEST_SITE || pathToFileURL('First Response.html').href)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(width===1366)await shot('vault')
    await tap('#vault')
    await page.waitForSelector('#learn')
    await page.waitForTimeout(480)
    await shot('map')
    assert.equal(await page.locator('.stop:disabled').count(),4)
    await tap('#learn')
    await page.waitForSelector('#coach')
    await shot('lesson')
    const pick=i=>tap('[data-index="'+i+'"]')
    const ready=()=>page.waitForFunction(()=>!busy)
    await pick(8);await pick(9);await ready()
    assert.equal(await page.evaluate(()=>tutorial),1)
    if(width===320||width===844){
      await tap('#skip')
      assert.deepEqual(await page.evaluate(()=>[tutorial,state.moves]),[-1,17])
    }else{
      await pick(22);await pick(29);await ready()
      assert.deepEqual(await page.evaluate(()=>[tutorial,state.moves,state.left.length]),[-1,16,4])
    }
    if(width===1366){
      await tap('.pause');await page.check('#reduce');await tap('#resume')
      const tracks=new Set()
      for(let i=0;i<5;i++){
        if(i){await tap('#start');await page.waitForFunction(()=>!onMap)}
        tracks.add(await page.textContent('#track'))
        if(i)await shot('world'+i)
        for(let m=0;m<25&&!await page.isVisible('dialog');m++){
          const {a,b}=await page.evaluate(()=>Rules.options(state)[0])
          await pick(a);await pick(b);await ready()
        }
        assert.equal(await page.textContent('h1'),'Network restored')
        await tap('#map')
        assert.equal(await page.locator('.stop:enabled').count(),Math.min(i+2,5))
      }
      assert.equal(tracks.size,5)
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.reload()
      await tap('#vault')
      await page.waitForSelector('#start')
      assert.equal(await page.locator('.stop:enabled').count(),5)
      assert.equal(await page.isVisible('#vault'),false)
      await shot('complete')
    }
    assert.deepEqual(errors,[])
    console.log('Passed',width)
    await page.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
