import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const tag=process.env.STEM||'post'
const {page,browser,shot,errors}=await openGame({width:1280,height:720})
const pic=n=>shot(tag+'-'+n),wait=n=>page.waitForTimeout(n)
const tap=async (k,n=139)=>{await page.keyboard.press(k);await wait(n)}
const hit=async (id,n=138)=>{await page.locator('[data-do="'+id+'"]').first().click({timeout:3100});await wait(n)}
async function save(id){
 const next=page.waitForEvent('download',{timeout:5100})
 await hit('photo:save')
 let d=await next
 let file='../shots/'+tag+'-'+id+'.png'
 await d.saveAs(file)
 const im=sharp(file),q=await im.metadata(),s=await im.stats()
 assert(s.channels[0].stdev>20&&s.channels[3].min>245)
 console.log('photo',q.width,q.height,Math.round(s.channels[0].stdev))
 return [q.width,q.height]
}
try{
 await page.waitForFunction(()=>window.ready)
 for(let [n,k,x,z,angle,second,clock,text] of [
  ['village',0,-1.01,123.14,-1.9,1,9.35,'那年没能一起走的路，今天接着走。'],
  ['square',0,35.862,18.466,-1.914,2,12.14,'你看，咱们说好一起转职的。'],
  ['road',1,-3.76,104,-1.9,3,17.17,'桥头见，谁也不许抢跑。'],
  ['wharf',2,-55.11,31,-2.06,0,7.6,'你没来迟。我刚好也到。'],
  ['tree',3,-.174,128.86,-1.72,1,14.3,'下一趟，还是你带路。']
 ]){
  const path=n==='village'?'class0-1/save-1.json':'path'+[1,3,2,4][k]+'/complete.json'
  let q=JSON.parse(fs.readFileSync('../testing/'+path)),p=q.file||q
  p.name=['行舟','夏棠','北辰','暮雪'][k]
  if(p.job)p.weave=[1,0,4]
  p.clock=clock
  await page.evaluate(([p,x,z,angle])=>{
   app.begin(p)
   app.b.warp(x,z,angle)
   app.lens.snap(.01,5.6,.14)
  },[p,x,z,angle])
  await wait(417)
  await tap('F2');await hit('invite:'+second)
  await hit('mateMode:1')
  await hit('enlist',953);await pic(n+'-before')
  const where=()=>page.evaluate(()=>[app.a,app.b.party.a].flatMap(a=>[a.x,a.y,a.z,a.yaw]))
  let positions=await where()
  await tap('F8',327);await hit('photo:pair')
  await page.locator('#write-note').fill(text)
  await pic(n+'-preview');await save(n)
  if(process.env.PORTRAITS){
   for(let i=2;i<5;i++){
    await hit('photo:other')
    await save(n+'-'+i)
   }
  }
  await hit('photo:reset')
  assert.deepEqual(await where(),positions)
  await tap('F8')
  assert.deepEqual(await where(),positions)
 }
 assert.deepEqual(errors,[])
 console.log('PASS five double portraits, frozen composition, independent poses, reset and return')
}catch(e){console.error(e);await pic('failure');process.exitCode=1}finally{await browser.close()}
