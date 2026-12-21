import assert from 'node:assert/strict'
import {newHero} from './src/book.js'
import {pursuits} from './src/rush.js'
import {invitation} from './src/duet.js'
import {openGame} from './test.mjs'
const mobile=!!process.env.MOBILE,stem=process.argv[2]||'pursuit'
const {page,browser,errors,shot}=await openGame({width:mobile?872:1280,height:mobile?413:720,mobile})
const key=page.keyboard,wait=t=>page.waitForTimeout(t)
async function start(k,co=false,side=false){
 const p=newHero(k,'行舟')
 if(co)p.partner=invitation((k+1)%5,true)
 await page.evaluate(({p,side,mobile})=>{
  app.settings.touch=mobile
  app.begin(p);app.close();app.warpTimer=0;app.input.clear()
  const {b,a}=app
  b.units=[];b.warp(.681,92.284,Math.PI)
  app.lens.snap(0,5.672,.201);app.lens.pause=3
  app.hud.clear();app.hud.init()
  const focus=b.party?.a||a
  if(b.party){focus.x=a.x+1;focus.z=a.z;focus.yaw=a.yaw}
  const target=b.spawn(0,6,focus.x,focus.z-5.29,{arena:true,display:true,yaw:0,mult:27})
  b.combat=5.32
  const log=window.log={hits:[],starts:[],damage:0,side:false}
  const fire=b.fire
  b.fire=(ev,q)=>{
   if(ev==='start')log.starts.push([q.m.name||q.m.i,!!q.guest])
   if(ev==='hit'){log.hits.push(q.h.clip);log.damage+=q.dmg}
   fire(ev,q)
  }
  window.observe=()=>({...log,side:app.lens.side,t:app.tm,name:app.hud.motion,yaw:focus.yaw,x:focus.x,z:focus.z,hp:target.hp})
 },{p,side,mobile})
 await wait(325)
 if(side!==await page.evaluate(()=>app.lens.side)){await key.press('v');await wait(224)}
}
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:36000})
 for(let k=0;k<5;k++){
  await start(k)
  if(mobile){
   const pad=await page.locator('#touch .pad').boundingBox()
   await page.mouse.move(pad.x+pad.width*.5,pad.y+pad.height*.23)
   await page.mouse.down();await wait(58)
   await page.locator('#touch [data-do="press:dash"]').first().tap({timeout:2500})
   await page.locator('#touch [data-do=hit]').first().tap({timeout:2500})
   await page.mouse.up()
  }else{
   await key.press('w');await wait(51);await key.down('w')
   await wait(63)
   if(k===1)await page.mouse.click(686,389)
   else await key.press('x')
   await key.up('w')
  }
  await wait(162)
  await shot(stem+'-'+k)
  const before=await page.evaluate(()=>observe())
  console.log(k,before.starts,before.hits,before.name,before.z)
  assert.equal(before.side,false)
  assert.equal(before.starts[0]?.[0],pursuits[k].name)
  assert(before.name.includes(pursuits[k].name))
  if(mobile){
   await wait(357)
   const after=await page.evaluate(()=>observe())
   assert(after.hits.length>=(k===2?2:1),k+' forward '+JSON.stringify(after))
  }else{
   await key.press('z')
   await wait(664)
   const after=await page.evaluate(()=>observe())
   assert.equal(after.starts[1]?.[0],0,k+' launch')
   assert(after.damage>0&&after.hits.length>=(k===2?3:2),k+' '+after.hits)
   console.log(k,after.hits)
  }
 }
 if(!mobile){
  await start(0,true)
  await key.down('ArrowUp');await key.press('ShiftRight');await wait(62);await key.press('j');await key.up('ArrowUp')
  await wait(443)
  const duo=await page.evaluate(()=>observe())
  console.log('partner',duo)
  assert.deepEqual(duo.starts[0],[pursuits[1].name,true])
  assert.equal(duo.hits[0],'vault')
  await start(0,false,true)
  await key.down('ArrowRight')
  await key.press('ShiftLeft');await wait(61);await key.press('x');await key.up('ArrowRight')
  await wait(141);await shot(stem+'-side')
  const side=await page.evaluate(()=>observe())
  console.log('side',side)
  assert(side.side&&side.starts[0]?.[0]===pursuits[0].name)
  await start(3)
  await key.down('x');await wait(138);await key.down('w');await key.press('ShiftLeft');await wait(437);await key.up('w');await key.up('x')
  const held=await page.evaluate(()=>observe())
  assert(held.starts.length>=2&&held.starts.every(([id])=>id===-1))
  await key.press('h');await wait(278);await shot(stem+'-help')
  assert((await page.locator('body').innerText()).includes(pursuits[3].name))
 }
 assert.deepEqual(errors,[])
 console.log('PASS',mobile?'touch':'keyboard, mouse and partner')
}finally{await browser.close()}

