const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const sharp=require('sharp')
async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844],['landscape',844,390],['compact',320,568],['wide',1920,1080],['small',1366,768],['large',2560,1440]]){
      const page=await browser.newPage({viewport:{width,height}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.on('requestfailed',r=>errors.push(r.url()))
      const modes=['desktop','mobile'].includes(name)?['','kit','room']:['']
      for(const mode of modes){
        await page.goto(pathToFileURL('docs/scene/index.html').href+'?view='+mode+'#'+mode)
        if(!mode){
          const rects=await page.evaluate(()=>['header','article','.board','footer','aside'].map(q=>{
            const r=document.querySelector(q).getBoundingClientRect()
            return [r.left,r.top,r.right,r.bottom].map(Math.round)
          }))
          console.log(name,JSON.stringify(rects))
          if(rects.some(([l,t,r,b])=>l<0||t<0||r>width||b>height)||
            await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errors.push('Outside viewport')
        }
        if(errors.length)throw Error(errors.join(', '))
        const buf=mode==='kit'?await page.locator('.catalog').screenshot():await page.screenshot({fullPage:true})
        if(['desktop','mobile','landscape','compact'].includes(name))
          await sharp(buf).png().toFile('docs/scene/'+(mode||'game')+'-'+name+'.png')
        else await sharp(buf).resize(720).png().toFile('docs/scene/check-'+name+'.png')
      }
      await page.close()
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
