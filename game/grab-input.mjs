import assert from 'node:assert/strict'
import {newHero} from './src/book.js'
import {holds} from './src/throws.js'
import {openGame} from './test.mjs'
import {invitation} from './src/duet.js'
const stem=process.argv[2]||'hurl',mobile=!!process.env.MOBILE
const {page,browser,errors,shot}=await openGame({width:mobile?852:1280,height:mobile?393:720,mobile})
const key=page.keyboard,wait=t=>page.waitForTimeout(t),pic=name=>shot(stem+'-'+name)
const pad=selector=>page.locator(selector).first()
const press=k=>key.press(k)
const info=()=>page.evaluate(()=>[app.modal,app.a.act?.i,app.a.gripCd,app.a.cd[0],app.b.total,app.b.units[0]?.air,app.hud.motion,app.a.yaw,app.c.nearby?.name,app.b.party?.total,app.b.party?.a?.gripCd])
async function setup(k,classic=false,role='hero'){
 const data=newHero(k,'行舟')
 if(role==='pair')data.partner=invitation((k+1)%4,true)
 await page.evaluate(({data,classic,role})=>{
  app.settings.arcade=classic;app.settings.hand=true
  app.begin(data)
  const a=app.a,b=app.b
  if(role==='solo'||role==='pair'){
   b.warp(-1.36,137.3,Math.PI)
   app.lens.snap(-.888,5.32,.169)
   if(role==='pair'){
    const u=b.party.a;u.x=-.29;u.z=137.6;u.yaw=Math.PI
    b.spawn(1,7,u.x,u.z-1.71,{display:true,arena:true,mult:9})
   }else b.spawn(0,7,a.x,a.z-1.92,{display:true,arena:true,mult:9})
  }else if(role==='hero'){
   app.open('gym');app.click('drill:5')
   const hero=app.a
   hero.z-=.422
  }
 },{data,classic,role})
 await wait(342)
}
async function once(k,classic,mode){
 await setup(k,classic,mode==='field'?'solo':'hero')
 const id=k+'-'+mode,start=await info()
 const flashing=await page.locator('#hold-indicator').isVisible()
 if(!flashing)console.log('HINT?',id,start)
 await pic(id+'-ready')
 if(mode==='field'){await press('x');await wait(207)}
 if(mobile)await pad('#touch .t3').tap({timeout:2500})
 else if(mode==='command'){
  await press(k%2?'ArrowLeft':'ArrowRight');await press(k%2?'ArrowRight':'ArrowLeft');await press('z')
 }else await press(classic?'Enter':'f')
 await page.waitForFunction(()=>app.a.gripCd>0,null,{timeout:1228})
 await wait(287)
 let during=await info()
 console.log(id,during)
 await pic(id+'-lift')
 if(mode==='command')assert(during[6]?.includes(holds[k].name))
 assert(!during[0]&&during[2]>0)
 await wait(675)
 await pic(id+'-land')
 let end=await info()
 assert(end[4]>=2,'two contacts '+id)
 assert(end[3]===0,'original technique used unexpectedly')
 if(k===1)assert(Math.abs(Math.cos(end[7])-1)<.05,'player turned')
 if(mode==='free'){
  if(mobile)await pad('#training').tap({timeout:2500})
  else await press('Backspace')
  await wait(298)
  const restart=await info()
  assert.equal(restart[4],0,'reset hits')
  assert.equal(restart[2],0,'reset grip cd')
  assert.equal(restart[0],'','reset focus')
  assert(Math.abs(Math.cos(restart[7])+1)<.05,'facing the target again')
  await pic(id+'-reset')
 }
}
try{
 await page.waitForFunction(()=>window.ready)
 for(let k=0;k<5;k++){
  await once(k,k%2===1,'free')
  if(!mobile)await once(k,false,'command')
  await once(k,false,'field')
 }
 if(!mobile){
  await setup(0,false,'pair')
  await press(',');await wait(364)
  const r=await info()
  assert(r[10]>0&&r[2]===0,'partner controls');await pic('pair')
  await setup(0,false,'none')
  await press('ArrowRight');await press('ArrowLeft');await press('z');await wait(211)
  const empty=await info()
  assert(empty[2]===0&&empty[3]>0,'empty fallback')
  await press('h');await wait(297);await pic('help')
 }
 assert.deepEqual(errors,[])
 console.log('PASS',mobile?'touch':'keyboard','five throws, field and drill, chain and turn')
}catch(e){
 console.log(await info());console.error(e);await pic('fail')
 process.exitCode=1
}finally{await browser.close()}

