import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const prefix=process.argv[2]||'port'
const {browser,page,shot,errors}=await openGame({width:+process.env.W||1312,height:+process.env.H||744})
const wait=t=>page.waitForTimeout(t),press=k=>page.keyboard.press(k),click=s=>page.locator('[data-do="'+s+'"]:visible').first().click({timeout:2839})
const snap=async(name,ms=148)=>{await wait(ms);await shot(prefix+'-'+name)}
const state=()=>page.evaluate(()=>[app.p.known,app.p.home,app.a.x,app.a.z,app.modal,app.data?.dest?.name,app.c.nearest()?.name,app.c.battle])
const cmd=async(...args)=>{for(let k of args){await press(k);await wait(73)}}
const requirePanel=s=>page.waitForFunction(s=>app.modal===s,s,{timeout:2837})
async function aimed(){
 return page.evaluate(()=>{
  const el=document.querySelector('.map-link.picked')
  if(!el)return false
  const parent=el.parentNode.getBoundingClientRect(),a=el.getBoundingClientRect()
  return a.top>=parent.top-1&&a.bottom<=parent.bottom+1
 })
}
try{
 await page.waitForFunction(()=>window.ready)
 const save=JSON.parse(fs.readFileSync('../testing/class0-1/save-47.json'))
 await page.evaluate(p=>{
  p.clock=10.31
  app.begin(p)
  app.b.warp(-104,26,-Math.PI*.5);app.lens.snap(Math.PI*.5,5.61,.124);app.lens.step(app.b,0)
  app.c.populate();app.hud.clear();app.hud.init()
 },save)
 await wait(928)
 let s=await state();assert.ok(!s[0].includes(8))
 await cmd('m');await requirePanel('map')
 await click('dest:0:8')
 assert.ok(await aimed())
 assert.equal(await page.locator('[data-do="go:8"]').count(),0)
 await snap('before')
 await cmd('Enter')
 assert.equal(await page.evaluate(()=>app.c.auto?.i),8)
 await page.keyboard.down('w')
 try{await page.waitForFunction(()=>app.a.x< -144,null,{timeout:15452})}finally{await page.keyboard.up('w')}
 await snap('new',314);s=await state();console.log('discover',s)
 assert.ok(s[0].includes(8)&&s[1]===8)
 await cmd('m')
 if((await state())[5]!=='潮灯港')await cmd('ArrowUp')
 assert.equal((await state())[5],'潮灯港')
 await snap('stones')
 assert.ok(await aimed())
 await cmd('ArrowDown','Enter')
 await wait(703);s=await state();assert.equal(s[1],0);assert.ok(s[3]>105)
 await cmd('m','ArrowUp','Enter');await wait(715)
 s=await state();console.log('return',s)
 assert.equal(s[1],8);assert.ok(Math.abs(s[2]+142.781)<.12&&Math.abs(s[3]-26)<.12)
 const [download]=await Promise.all([page.waitForEvent('download'),page.evaluate(()=>{app.c.save();app.vault.export(app.p)})])
 const file=fs.readFileSync(await download.path(),'utf8')
 await page.evaluate(async payload=>{
  const old=app.vault.read(app.slot)
  if(old.home!==8)throw Error('stale lamp '+old.home)
  const v=await app.vault.import(new File([payload],'trip.json'))
  app.begin(v,1)
 },file)
 await snap('import',404)
 s=await state()
 assert.equal(s[1],8);assert.ok(s[0].includes(8))
 await cmd('m','ArrowRight','ArrowRight','ArrowUp')
 assert.equal((await state())[5],'泊伯')
 assert.ok(await aimed())
 await snap('endlist')
 await cmd('Escape')
 const residents=[[-151.147,25.541,18],[-120.954,27.519,19],[-127.909,24.623,20],[-133.076,27.746,21],[-119.4,24.542,22],[-146.008,24.128,23]]
 for(let [x,z,look] of residents){
  await page.evaluate(([x,z,i])=>{
   const n=app.team.npc.find(n=>n.def.look===i).node.position
   let dir=Math.atan2(n.x-x,n.z-z)
   app.b.warp(x,z,dir);app.lens.snap(dir-Math.PI,4.352,.191);app.lens.step(app.b,0)
   app.c.populate();app.c.campTime=0
  },[x,z,look])
  await wait(233)
  await press('f');await requirePanel('npc')
  assert.equal(await page.evaluate(()=>app.data.o.look),look)
  await snap('npc'+look,437)
  if(look===20){
   await click('window:shop');await requirePanel('shop')
   await snap('supplies')
   await press('Escape');await requirePanel('npc')
  }
  await press('Escape');await requirePanel('')
 }
 assert.deepEqual(errors,[])
 console.log('PASS old game, chart, 9th lamp, keyboard travel both ways, downloaded JSON read back, npc interaction x6, supply stall')
}catch(e){console.error('Fail state',await state());await snap('error');throw e}
finally{await browser.close()}

