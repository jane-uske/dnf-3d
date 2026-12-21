import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'friends'
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1440,height:+process.env.H||900})
const ev=(f,...a)=>page.evaluate(f,...a)
const wait=t=>page.waitForTimeout(t)
const click=async key=>{await page.locator('[data-do="'+key+'"]').first().click({timeout:4500});await wait(105)}
const press=async key=>{await page.keyboard.press(key);await wait(132)}
const check=async m=>assert.equal(await ev(()=>app.modal||''),m)
const snap=async n=>shot(tag+'-'+n)
const invite=async k=>{
 await press('F2');await click('invite:'+k);await click('enlist');await check('')
}
const place=async (x,z,yaw=0)=>{await ev(([x,z,t])=>{
 app.close();app.b.warp(x,z,t+Math.PI);app.lens.snap(t,5.31,.18)
 app.c.populate();app.b.homeward?.settle(app.c)
 app.lens.step(app.b,0);app.c.nearby=app.c.nearest();app.draw(0,0)
},[x,z,yaw]);await wait(438)}
const load=key=>ev(p=>{app.close();app.begin(p.file||p);app.p.clock=10.61},JSON.parse(fs.readFileSync('../testing/'+key+'.json','utf8')))
const data=()=>ev(()=>{
 let h=app.b.homeward,a=app.a
 const r=app.team.npc.find(e=>e.def.look===16)
 return {main:app.p.main,g:app.p.cenRoad,active:!!h,pos:h?[+h.x.toFixed(2),+h.z.toFixed(2),+Math.hypot(h.x-a.x,h.z-a.z).toFixed(2)]:null,
 visible:r.node.visible,place:r.node.position.toArray().map(x=>+x.toFixed(2)),near:app.c.nearest()?.key||app.c.nearest()?.type,talk:app.data.o?.key,reunion:app.p.reunion}
})
const save=async ()=>{
 await ev(()=>{app.close();app.c.save()})
 await page.reload();await page.waitForFunction(()=>window.ready)
 await ev(()=>app.click('start'));await wait(477);await check('')
}
const talk=async ()=>{
 await check('talk')
 for(let n=0;n<12&&await ev(()=>app.modal==='talk');n++)await press(await page.locator('[data-do="reply:1"]').count()?'2':'f')
}
try{
 await page.waitForFunction(()=>window.ready)
 await load('class0-1/save-41')
 await place(0,-140.931)
 await press('f');await check('gate');await click('enter')
 await ev(()=>{
  // Fixture opens the reward event to isolate leaving, card recovery and the escort.
  const r=app.c.run
  r.current=r.graph.rooms.find(q=>q.kind==='B')
  r.finish()
 })
 await check('clear');await press('2');await press('f')
 await check('talk')
 console.log('Gate',await data())
 await press('v');await snap('at-gate');await press('Escape')
 await save()
 console.log('Return from uncompleted greeting',await data())
 assert.equal((await data()).active,true)
 // A waystone must not break the scene or require having seen every line.
 await ev(()=>app.c.travel(0,true));await wait(578);await place(-.41,115.61)
 await press('f')
 await check('talk');await press('f');await press('f')
 await snap('letter')
 await talk();await check('')
 assert.equal((await data()).reunion,true)
 await place(-.038,120.221)
 await press('f');await talk();await check('')
 let state=await data()
 console.log('Village',state)
 assert.equal(state.main,43);assert.equal(state.g,1)
 await save();assert.equal((await data()).active,true)
 await invite(2)
 await place(-.217,125.84,-.18)
 await press('F8');await click('photo:pair');await snap('trio-panel')
 await press('Tab');await snap('trio');await press('Tab')
 await click('photo:pose');await click('photo:other');await click('photo:reset');await click('photo:pair')
 const download=page.waitForEvent('download',{timeout:4000})
 await click('photo:save');await (await download).saveAs('../shots/'+tag+'-trio-photo.png')
 await press('Escape');await check('')
 await place(-1.496,131.469,-.491)
 await press('f');await check('coach');await press('f');await check('ride')
 await ev(()=>{app.fleet.paused=true;app.fleet.time=6.34;app.fleet.render(0)})
 await snap('on-board')
 assert.ok(await ev(()=>app.fleet.team.cen.node.visible&&app.fleet.team.passengers.filter(e=>e.node.visible).length===2))
 const capture=page.waitForEvent('download',{timeout:4000})
 await press('F8');await(await capture).saveAs('../shots/'+tag+'-ride-photo.png')
 await press('f');await check('')
 await wait(3000)
 state=await data()
 console.log('Fountain',state)
 await snap('fountain')
 assert.equal(state.g,0);assert.equal(state.active,false);assert.equal(state.visible,true)
 await save()
 state=await data();assert.equal(state.active,false);assert.equal(state.visible,true)
 console.log('Arrived after reload',state)
 await load('path11/complete');await place(44.62,18.94,1.57)
 await press('f');await check('npc')
 await snap('revisit')
 await click('stroll:invite');await wait(640)
 state=await data();console.log('Invited after story',state)
 assert.equal(state.g,2);assert.equal(state.active,true)
 await save();await place(2.6,119.7)
 assert.equal((await data()).active,true)
 await press('f');await check('npc');await snap('stroll')
 await click('stroll:chat');await talk();await check('')
 await press('f');await check('npc')
 await click('stroll:part');await wait(319)
 state=await data();console.log('Return to fountain',state)
 assert.equal(state.active,false);assert.equal(state.visible,false)
 await save();assert.equal((await data()).active,false)
 assert.deepEqual(errors,[])
 console.log('PASS greeting and interrupted reload, village delivery, party, F8, coach, fountain and post-story reunion')
}catch(e){
 await snap('failed');console.error(await data(),errors);throw e
}finally{await browser.close()}

