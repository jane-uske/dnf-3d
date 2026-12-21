import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {fileURLToPath,pathToFileURL} from 'node:url'

const root=process.env.GRAN_PROOF||'../proof/gran',mini=process.env.GUIDE_LAYOUT==='1'
const target=process.argv[2]||path.join(mini?path.join(root,'guide-layout'):'../../outputs','格兰之森-回放与开玩.html')
const tag=mini?'web-test':'web-final',folder=path.join(root,tag)
fs.mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--disable-gpu','--disable-background-networking']})
const ctx=await browser.newContext({reducedMotion:'reduce',offline:true,viewport:{width:1440,height:900}}),p=await ctx.newPage()
const errors=[],outbound=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))outbound.push(r.url())})
p.setDefaultTimeout(11000)
const shot=id=>p.screenshot({path:path.join(folder,id+'.png')})
const move=s=>p.locator(s).first().evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
const validate=async()=>{
 const summary=await p.evaluate(()=>({width:innerWidth,max:document.documentElement.scrollWidth,video:Math.round(movie.getBoundingClientRect().width),through:[...document.querySelectorAll('nav,.modes,.pair,.binds,.model-nav,footer')].every(e=>e.getBoundingClientRect().right<=innerWidth+2)}))
 console.log(summary);assert(summary.width>=summary.max-2&&summary.through&&summary.video>220)
}
const playing=async(idx,at)=>{
 await p.waitForFunction(([idx,at])=>{
  const v=document.getElementById('movie')
  return document.querySelector('[data-which="'+idx+'"]').getAttribute('aria-pressed')==='true'&&v.readyState>=2&&!v.paused&&!v.seeking&&Math.abs(v.currentTime-at)<2.3&&v.currentTime>.01
 },[idx,at])
 const props=await p.evaluate(()=>({time:movie.currentTime,duration:movie.duration,width:movie.videoWidth,height:movie.videoHeight,src:decodeURIComponent(movie.currentSrc.split('/').at(-1)),label:document.getElementById('cue').innerText}))
 assert.equal(props.width,1280);assert.equal(props.height,720)
 assert(props.src.includes(idx===2?'转职试招':idx?'鬼剑士实录':'实机预告'))
 return props
}
try{
 await p.goto(pathToFileURL(target).href)
 await p.waitForFunction(()=>movie.readyState>0)
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.locator('.hunt .boss').count(),8)
 assert.equal(await p.locator('.hunt .route').count(),8)
 assert.equal(await p.locator('#subject option').count(),26)
 await p.waitForFunction(()=>document.getElementById('ref').naturalWidth>0)
 await validate();await shot('cover')
 const readLinks=await p.locator('a:not(#give)').evaluateAll(items=>items.map(n=>n.href))
 for(const link of readLinks){
  const u=new URL(link)
  if(u.hash)assert(await p.locator(u.hash).count())
  else if(!mini&&process.env.CHECK_LINKS==='1')assert(fs.statSync(fileURLToPath(u)).size>512,u.pathname)
 }
 await move('#models')
 for(let i=0;i<26;i++){
  await p.selectOption('#subject',String(i))
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.pair img')].map(n=>n.decode())))
  const status=await p.evaluate(()=>[...document.querySelectorAll('.pair img')].every(el=>el.naturalWidth>0&&el.naturalHeight>0))
  assert(status)
  if([0,1,2,5,7,8,10].includes(i))await shot('subject'+i)
 }
 await p.locator('#next').click();assert.equal(await p.locator('#subject').inputValue(),'0')
 await p.locator('#prev').click();assert.equal(await p.locator('#subject').inputValue(),'25')
 console.log('Model comparison and links pass')
 assert.equal(await p.locator('#saveList option').count(),19)
 const {practice}=await import('./grove-practice.mjs')
 const original=JSON.parse((await practice(root)).saves)
 for(let i=0;i<19;i++){
  await p.selectOption('#saveList',String(i))
  const request=p.waitForEvent('download',{timeout:5200})
  await p.locator('#give').click()
  const download=await request
  assert.equal(download.suggestedFilename(),original[i].name)
  assert.equal(fs.readFileSync(await download.path()).toString('base64'),original[i].src.split(',')[1])
  await download.delete()
 }
 console.log('Verified 19 individual saved-game downloads')
 await shot('practice')
 if(!mini){
  await p.locator('[data-which="2"]').click()
  const study=await playing(2,0)
  assert(study.duration>15&&study.duration<80)
  console.log('Practice',study)
  const keys=p.locator('#skills [data-skill]')
  assert.equal(await keys.count(),16)
  for(let i=0;i<16;i++){
   const el=keys.nth(i),at=+await el.getAttribute('data-skill')
   await el.click()
   await playing(2,at)
   if(i===6)await shot('combos')
  }
  console.log('Practice passes, 16 moves and stances')
 }
 await p.locator('[data-which="0"]').click()
 const short=await playing(0,0)
 console.log('Short',short)
 const first=p.locator(mini?'.chapters button':'.chapters .boss').last()
 const track=mini?p.locator('.chapters button').nth(1):first
 const dest=+await track.getAttribute('data-at')
 await track.click()
 const main=await playing(1,dest)
 console.log('Main',main)
 if(!mini){assert(main.duration>450);assert(short.duration<120)}
 const times=[]
 const jumps=p.locator('[data-at]'),n=await jumps.count()
 for(let i=0;i<n;i++){
  const el=jumps.nth(i),to=+await el.getAttribute('data-at')
  if(mini&&to>short.duration-2)continue
  assert(to>=0&&to<main.duration,String(to))
  await el.click()
  const read=await playing(1,to)
  times.push([to,read.time])
 }
 if(!mini){
  for(const k of [0,1,2,3,4,5,6,7,8,9,10,11]){
   await p.selectOption('#subject',String(k))
   await p.locator('#locate').click()
   const goal=await p.evaluate(k=>scenes[k===0?'stance':k===1?'soul':k===2?'red':k===3?'boss':k<11?'boss-'+(k-3):'book'],k)
   const read=await playing(1,goal);times.push([goal,read.time])
  }
 }
 await p.locator('[data-which="0"]').click()
 await playing(0,0)
 await p.evaluate(()=>movie.pause())
 console.log('Jumps verified',times.length)
 for(const width of [1160,924,825,412,360,320]){
  await p.setViewportSize({width,height:width>901?800:850})
  await p.evaluate(()=>scrollTo({left:0,top:0,behavior:'instant'}))
  await validate()
  if([924,412,320].includes(width))await shot('screen'+width)
  if(width===412){await move('#models');await shot('models-mobile');await move('#start');await shot('keys-mobile')}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(outbound,[])
 fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify({main,short,n,times,errors,outbound},null,2))
 console.log('PASS guide, 26 comparisons, 7 screen sizes, local H.264 playback and switching')
}catch(e){
 console.error(errors,e.message.slice(0,660))
 await shot('failure').catch(()=>{})
 console.log(await p.evaluate(()=>[movie.error?.message,movie.readyState,movie.currentTime,movie.duration,document.getElementById('cue').innerText]).catch(()=>null))
 process.exitCode=1
}finally{await browser.close()}
