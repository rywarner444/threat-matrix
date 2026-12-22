const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const sharp=require('sharp')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
  await page.addInitScript(()=>localStorage.setItem('tm.harbor.v1','[3,3,3,3,3]'))
  await page.goto(pathToFileURL('First Response.html').href)
  await page.tap('#vault')
  const layers=[]
  for(let i=1;i<=4;i++){
    await page.locator('.stop').nth(i).tap()
    await page.tap('#start')
    await page.waitForFunction(()=>!onMap)
    await page.waitForTimeout(350)
    layers.push({input:await page.screenshot(),left:390*(i-1),top:0})
    const {a,b}=await page.evaluate(()=>Rules.options(state)[0])
    for(const index of [a,b])await page.tap('[data-index="'+index+'"]')
    assert.equal(await page.evaluate(()=>state.moves===missions[missionIndex].moves-1),true)
    await page.tap('.pause');await page.tap('#map')
  }
  await sharp({create:{width:1560,height:844,channels:3,background:'#10233e'}}).composite(layers).resize(1560).png().toFile('docs/worlds-mobile.png')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
