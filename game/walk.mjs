import {openGame} from './test.mjs'
import fs from 'node:fs'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
const {page,shot,browser,errors}=await openGame({url:process.env.BUILD||'../play.html',width:+process.env.W||1280,height:+process.env.H||720})
const key=page.keyboard,wait=t=>page.waitForTimeout(t),evalJS=s=>page.evaluate(s)
let held=new Set()
async function keys(...v){
 for(const code of held)if(!v.includes(code))await key.up(code)
 for(const code of v)if(!held.has(code))await key.down(code)
 held=new Set(v)
}
async function sync(){await wait(100)}
const press=async k=>{await key.press(k);await sync()}
const click=async op=>{await page.locator('[data-do="'+op+'"]').first().click({timeout:12000});await wait(290)}
async function snap(n){await shot((process.env.STEM||'walk')+n)}
const state=()=>evalJS(`(()=>{
 let c=app.c,a=app.a,p=c.p,b=c.b,pin=c.waypoint
 let v=b.units.filter(t=>!t.death).map(u=>({n:u.data.name,x:u.x,z:u.z,d:Math.hypot(u.x-a.x,u.z-a.z),h:u.hp,alert:u.aggro,boss:u.data.boss})).sort((a,b)=>a.d-b.d)
 let h=c.run
 return {fresh:app.hud.print?.id,id:p.main,lv:p.lv,hp:Math.round(p.hp),max:p.stat.hp,x:a.x,z:a.z,yaw:app.lens.yaw,air:a.air,target:pin&&{name:pin.name,x:pin.x,z:pin.z},q:c.trackText,near:c.nearby?.name,run:h?.id,room:h?.current.name,act:h?.active,foes:v.filter(z=>z.d<23),k:p.kills,time:Math.round(p.played*10)*.1,modal:app.modal,grip:a.gripCd,holding:!!a.act?.bound,move:a.act?.i,cd:a.cd,heals:a.healthCd,combo:b.combo,fps:app.fps}
})()`)
const print=r=>console.log(r.time+'s',r.id,r.lv,r.hp,r.k,[r.x.toFixed(1),r.z.toFixed(1),r.yaw.toFixed(2)].join(','),r.q,r.near||'',r.room||'',r.modal||'',r.combo,r.fps)
function toward(r,t){
 let angle=Math.atan2(t.x-r.x,t.z-r.z)-r.yaw
 return [['s'],['s','d'],['d'],['w','d'],['w'],['w','a'],['a'],['s','a']][(Math.round(angle*4/Math.PI)%8+8)%8]
}
async function walkUntil(fn,maxTime=10000){
 let end=performance.now()+maxTime,last=0
 while(performance.now()<end){
  let r=await state();if(!last||r.time-last>2){print(r);last=r.time}
  if(fn(r)){await keys();await wait(230);if(fn(await state()))return;continue}
  await keys(...toward(r,r.target));await wait(92)
 }
 throw Error('walking timeout')
}
async function say(n){
 await press('f');await wait(160)
 if(n)await snap(n)
 let i=0
 while((await state()).modal==='talk'&&i++<12){
  if(await page.locator('[data-do="reply:1"]').count())await press('2')
  else await press('f')
 }
 assert((await state()).modal!=='talk','conversation failed')
}
let grabs=0,throwing=false,observed=false
const continued=new Set()
async function checkpoint(label,menu=false){
 if(!process.env.RELOADS||continued.has(label))return false
 continued.add(label)
 await keys()
 const live=() => page.evaluate(()=>app.modal)
 if(!(await live()))await press('Escape')
 if(await live()==='pause')await click('save')
 const signature=(p)=>{
  let r=p.journey
  return [p.codex,p.main,p.hp,p.lv,p.job,p.serial,p.gold,p.ore,p.kills,...p.bag.map(o=>o.id),'floor',...(p.waiting||[]).map(o=>o.item?.id||o.gold),r.id,r.room,r.level,r.index,r.hero.gripCd,...r.uses,...r.rooms,...r.opened,r.damage,r.kills,r.result?.chosen,r.result?.score,...(r.result?.cards.map(v=>v.id)||[]),...r.units.map(u=>[u.kind,u.hp])]
 }
 const before=await evalJS('app.p')
 const disk=await evalJS('app.vault.read(0)')
 if(process.env.CHECKPOINTS){
  const dir=process.env.CHECKPOINTS
  fs.mkdirSync(dir,{recursive:true})
  fs.writeFileSync(dir+'/'+label+'.json',JSON.stringify(disk))
 }
 assert(disk?.journey,'missing snapshot at '+label)
 assert.deepEqual(signature(disk),signature(before))
 if(menu)await click('title')
 else await page.reload()
 await page.waitForFunction(()=>window.ready)
 const after=await evalJS('app.vault.read(0)')
 assert.deepEqual(signature(after),signature(before))
 await click('start')
 await wait(439)
 await snap('-restore-'+label)
 const current=await state()
 assert.equal(current.run,before.journey.id)
 assert.equal(current.k,before.kills)
 assert(Math.abs(current.hp-Math.round(before.hp))<=Math.ceil(current.max*.022),'health differs by more than natural regeneration')
 if(label==='grip'){
  assert(before.journey.hero.gripCd>4,'saving while cooldown')
  assert(before.journey.uses.includes(-2),'grab used')
  assert(current.grip>0&&current.grip<=before.journey.hero.gripCd,'cooldown on return')
  assert(!current.holding,'transient grab ends on return')
  assert(await evalJS('app.b.units.every(u=>Number.isFinite(u.air)&&u.air>=0&&!u.tipped&&!u.rolled)'))
 }
 if(label==='clear'||label==='card')assert.equal(current.modal,'clear')
 console.log('RESUME',label,before.journey.room,current.room,current.k,current.hp,before.journey.units.length,before.journey.damage)
 return true
}
async function fightUntil(fn,name,limit=44000){
 let end=performance.now()+limit,last=0,snaps=0,room='',boss=false
 while(performance.now()<end){
  let r=await state()
  if(!last||r.time-last>2){print(r);last=r.time}
  if(process.env.CATALOG&&!observed&&r.fresh!=null){
   observed=true
   await keys()
   await wait(330);await snap('-stamp')
   await press('p')
   assert.equal(await evalJS('app.modal'),'log')
   assert.equal(await evalJS('app.data.tab'),5)
   assert.equal(await evalJS('app.data.record'),r.fresh)
   assert.equal(await evalJS('app.data.study'),1)
   const live=()=>evalJS('JSON.stringify([app.p,app.b.time,app.a.x,app.a.z,app.b.units.map(u=>[u.x,u.z,u.hp,u.act?.t])])')
   const before=await live()
   await click('pace');await wait(531);await snap('-lesson')
   await press('f');await wait(190);await snap('-profile')
   assert.equal(await live(),before)
   assert.equal(await evalJS('app.data.study'),0)
   await press('Escape')
   console.log('OBSERVE PASS',r.fresh,r.time)
   continue
  }
  if(fn(r)){await keys();await sync();return}
  if(r.modal){console.log('modal',r.modal);throw Error('menu')}
  let m=r.foes[0],n=m?.d||99,fight=m&&(r.run!=null||m.alert||m.d<7.46)
  if(r.room&&room!==r.room){room=r.room;await snap(name+'-'+room)}
  if(m?.boss&&m.d<9&&!boss){boss=true;await snap(name+'boss')}
  if(process.env.THROWS){
   if(!throwing&&r.move===-2){
    grabs++;console.log('GRAB',m?.n,r.room,r.combo,r.grip,r.holding)
   }
   throwing=r.move===-2
  }
  if(process.env.THROWS&&r.holding){
   if(r.run===0&&await checkpoint('grip'))continue
  }
  if(process.env.RELOADS&&r.run===0){
   if(!boss&&r.k>=11&&r.act&&r.foes.length&&await checkpoint('wave'))continue
   if(r.room==='伐木集市'&&!r.act&&!r.foes.length&&await checkpoint('passage',true))continue
   if(boss&&r.combo>2&&m&&await checkpoint('boss'))continue
  }
  if(r.hp<.62*r.max&&!r.heals)await key.press('1')
  if(fight&&n<2.79){
   await keys('x')
   if(process.env.THROWS&&!r.near&&n<2.29&&r.grip<=0&&r.air<.04){
    await key.press('f')

   }
   else if(r.lv>=3&&r.cd[2]<.1&&!m.boss)await key.press('q')
   else if(r.cd[0]<.08)await key.press('z')
   else if(r.lv>=2&&r.cd[1]<.1)await key.press('e')
   if((r.combo>=2&&snaps<2||r.combo>10&&snaps<3||boss&&snaps<6)&&r.combo>0){await snap(name+snaps);snaps++}
  }else await keys(...toward(r,fight?m:r.target))
  await wait(120)
 }
 throw Error('combat timeout')
}
try{
 await page.waitForFunction(()=>window.ready)
 await click('start')
 await page.locator('#nick').fill('旧日行舟')
 await click('begin');await wait(1258);await snap('start')
 await walkUntil(r=>r.near==='洛笺')
 await say('talk')
 await walkUntil(r=>r.near==='桑塔')
 await say('old')
 await walkUntil(r=>r.foes.some(v=>v.d<8.9))
 await snap('woods')
 await fightUntil(r=>r.id===3,'first')
 await wait(504);await snap('lv2');await press('y')
 await press('n');await click('learn:0');await press('n')
 await fightUntil(r=>r.id===4,'second')
 await walkUntil(r=>r.near==='银扣邮袋')
 await press('f');await wait(260);await snap('letter');await press('f')
 await wait(398);await press('y')
 await walkUntil(r=>r.near==='苔铃林场')
 await press('f');await wait(570);await snap('gate');assert.equal((await state()).modal,'gate');await press('f');await wait(1240);await snap('entry');assert.equal((await state()).run,0)
 await fightUntil(r=>r.modal==='clear','raid',process.env.RELOADS?260000:135000)
 await wait(277);await snap('clear');await checkpoint('clear')
 await click('prize:1');await wait(487);await snap('reward');await checkpoint('card');await press('f')
 await wait(840);await press('3');await wait(996);await snap('home')
 let r=await state();print(r);assert.equal(r.id,6);assert(r.z>118,'return to village failed')
 await page.reload()
 await page.waitForFunction(()=>window.ready)
 await click('start');await wait(1350);await snap('restore');let restored=await state();print(restored)
 assert.equal(restored.id,r.id);assert.equal(restored.lv,r.lv);assert.equal(errors.length,0)
 if(process.env.THROWS){
  assert(grabs>=1,'no grabs in combat')
  if(process.env.RELOADS)assert(continued.has('grip'),'no midair checkpoint')
 }
 if(process.env.CATALOG){
  assert(observed)
  const v=await evalJS('app.p.codex')
  assert.equal(v.legacy,0)
  assert.equal(v.wins.reduce((a,b)=>a+b,0),restored.k)
  assert.equal(v.wins[11],1)
  console.log('COLLECTION RESTORED',v)
 }
 console.log('PASS EARLY ADVENTURE',grabs,'confirmed grabs')
}catch(e){
 await keys();await snap('failure');console.error(e.message,await state());process.exitCode=1
}finally{await browser.close()}

