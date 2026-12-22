const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const rules=require('../src/rules')
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},hasTouch:mobile})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
   page.setDefaultTimeout(4500)
   await page.goto(pathToFileURL('First Response.html').href)
   await page.click('#vault')
   await page.click('#start')
   await page.waitForFunction(()=>!onMap)
   const tile=i=>page.locator('.tile').nth(i)
   const tap=async el=>mobile?el.tap():el.click()
   const ready=()=>page.waitForFunction(()=>!busy)
   const swap=async(a,b)=>{
     await tap(tile(a));await tap(tile(b));await ready()
   }
   const read=()=>page.evaluate(()=>state)
   const shot=name=>page.screenshot({path:'docs/'+name+'.png'})
   await page.waitForTimeout(600)
   assert.equal(await page.locator('.tile').count(),49)
   await shot(mobile?'mission-phone':'mission')
   await swap(0,1)
   assert.deepEqual(await read(),rules.create(34))
   await tap(page.locator('#scan'))
   assert.equal(await page.locator('.hint').count(),2)
   await tap(page.locator('#isolate'));await tap(tile(8));await ready()
   assert.equal((await read()).left.length,5)
   await tap(page.locator('.pause'));await tap(page.locator('#retry'))
   if(!mobile){
     await page.evaluate(()=>{window.framesTest=[];function frame(t){framesTest.push(t);requestAnimationFrame(frame)}requestAnimationFrame(frame)})
     const a=await tile(38).boundingBox(),b=await tile(45).boundingBox()
     await page.mouse.move(a.x+20,a.y+20);await page.mouse.down()
     await page.mouse.move(b.x+20,b.y+20);await page.mouse.up()
     await ready()
     assert.deepEqual(await read(),rules.turn(rules.create(34),38,45).state)
     await page.waitForTimeout(950)
     await shot('mission-special')
     console.log('swap sample',await page.evaluate(()=>[framesTest.length,1000*(framesTest.length-1)/(framesTest.at(-1)-framesTest[0])]))
     await tile(0).focus()
     await page.keyboard.press('Enter')
     await page.keyboard.press('ArrowRight')
     await page.keyboard.press('Enter');await ready()
   }
   await tap(page.locator('.pause'))
   await page.locator('#reduce').check()
   await page.locator('#mute').check()
   await tap(page.locator('#retry'))
   for(const lose of [false,true]){
     let s=rules.create(34)
     while(s.moves&&s.left.length){
       const {a,b}=rules.options(s).at(lose?-1:0)
       await swap(a,b)
       s=rules.turn(s,a,b).state
       assert.deepEqual(await read(),s)
       assert.deepEqual(await page.locator('.tile > .piece').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.value))),s.board)
     }
     assert.equal(await page.locator('h1').textContent(),lose?'Out of moves':'Network restored')
     if(!mobile)await shot(lose?'mission-loss':'mission-win')
     await tap(page.locator('#retry'))
   }
   await tap(page.locator('.pause'));await tap(page.locator('#fresh'))
   assert.notDeepEqual((await read()).board,rules.create(34).board)
   assert.deepEqual(errors,[])
   console.log(mobile?'Touch passed':'Desktop passed')
   await page.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
