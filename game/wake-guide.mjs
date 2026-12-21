import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL,fileURLToPath} from 'node:url'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
const errors=[]
try{
 for(const [width,height] of [[1280,840],[390,844],[340,680]]){
  const p=await browser.newPage({offline:true,viewport:{width,height}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await p.goto(pathToFileURL('../../outputs/幽林来信-开玩与导入.html').href)
  const s=await p.evaluate(async()=>{
   for(const d of document.querySelectorAll('details'))d.open=true
   for(const image of document.images)image.loading='eager'
   await Promise.all([...document.images].map(i=>i.decode()))
   await document.fonts.ready
   return {images:document.images.length,wide:document.documentElement.scrollWidth,bad:[...document.querySelectorAll('article,div,p,code,td')].filter(n=>n.getBoundingClientRect().right>innerWidth+2).slice(0,3).map(n=>n.innerText.slice(0,15)),links:[...document.links].filter(a=>!a.hash).map(a=>a.href)}
  })
  const missing=s.links.filter(u=>!fs.existsSync(fileURLToPath(u))).map(fileURLToPath)
  await p.screenshot({path:'../shots/wake-guide-'+width+'.png'})
  await p.locator('a[href="#music"]').click()
  await p.screenshot({path:'../shots/wake-guide-music-'+width+'.png'})
  if(process.env.SCRUB&&width===1280){
   const clip=p.locator('video')
   for(const id of [0,1,2,5,10]){
    const cue=p.locator('[data-start]').nth(id)
    const pos=Number(await cue.getAttribute('data-start'))
    await cue.click()
    await p.waitForFunction(x=>{const v=document.querySelector('video');return v.readyState>=2&&v.currentTime>x+.15&&!v.paused&&Math.abs(v.currentTime-x)<4},pos,{timeout:11000})
    console.log('Seek',pos,await clip.evaluate(v=>[v.currentTime,v.duration,v.videoWidth,v.videoHeight]))
   }
   await clip.evaluate(v=>v.pause())
  }
  console.log(width,s.images,s.wide,s.bad,missing)
  if(process.env.CHECK_LINKS)assert.equal(missing.length,0)
  assert.equal(s.images,16);assert.equal(s.wide,width)
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
