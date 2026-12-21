import {openGame} from './test.mjs'
import {inMotion} from './journey-input.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {greenRoad} from './src/green-road.js'
const tag=process.env.TAG||'road',size={width:+process.env.W||1366,height:+process.env.H||768,seed:74123}
const {browser,page:p,errors}=await openGame(size)
const home=process.env.GRAN_PROOF||'../proof/gran',root=path.join(home,tag)
fs.mkdirSync(root,{recursive:true})
const restore=process.env.RESTORE,partial=process.env.PARTIAL==='1',career=+process.env.CAREER||1
p.setDefaultTimeout(58000)
const click=k=>p.locator('[data-do="'+k+'"]').first().click()
const wait=t=>p.waitForTimeout(t)
const records=[],actions=[]
const status=()=>p.evaluate(()=>{
 const {a,b,c,p,modal,audio,settings}=app,r=c.run,q=c.waypoint
 return {played:+p.played.toFixed(1),pos:[a.x,a.z].map(a=>+a.toFixed(2)),wp:q&&[q.x,q.z].map(n=>+n?.toFixed(3)),main:p.main,lv:p.lv,job:p.job,
   hp:Math.round(p.hp),mp:Math.round(p.mp),gear:p.equip[0].lv,str:p.stat.atk,kills:p.kills,room:r?.current.name,gran:r?.gran,level:r?.level,
   boss:r?.boss?.data.name,bossHp:r?.boss?.hp,modal,track:audio.current,file:audio.sourceFile?.name,side:settings.side,
   seen:p.groveLog,revive:p.revive,hard:r?.hard,hot:p.skill,potions:p.cons,cards:r?.chosen,
   move:b.a.act?.i,press:window.testStats,combo:b.combo}
})
async function save(name){
 const save=await p.evaluate(()=>{
  app.c.save()
  const key='guifeng.wake.02:slot.'+app.slot,s=localStorage.getItem(key),x=app.vault.read(app.slot)
  const curr=JSON.parse(s)
  return {key,s,valid:x&&curr.savedAt===x.savedAt&&curr.kills===x.kills&&app.p.kills===x.kills,room:curr.journey?.room}
 })
 fs.writeFileSync(path.join(root,name+'.json'),save.s||'null')
 assert(save.valid,'Invalid save '+name)
}
async function photo(label){
 await p.evaluate(()=>{app.draw(.01,.045);app.bgm(.03)})
 await wait(161)
 await p.screenshot({path:path.join(root,label+'.png')})
}
const report=()=>{
 fs.writeFileSync(path.join(root,'run.json'),JSON.stringify({records,actions,errors:errors.map(String)},null,1))
}
try{
 await p.waitForFunction(()=>window.ready,null,{timeout:150000})
 await p.evaluate(()=>{app.frozen=true;window.samples={};app.audio.onSample=(k)=>samples[k]=(samples[k]||0)+1})
 if(restore){
  const s=JSON.parse(fs.readFileSync(path.join(home,restore+'.json'),'utf8'))
  await p.evaluate(v=>{
   if(!app.vault.save(0,v)||!app.vault.read(0))throw Error('test save unreadable')
  },s)
 }
 await click('login')
 await p.waitForSelector('[data-do="slot:0"]')
 await click('slot:0')
 if(!restore){
  await p.waitForSelector('.class-entry')
  await click('arrival')
 }
 await p.waitForFunction(()=>app.page==='play'&&!app.busy)
 const restored=await status()
 if(restored.gran!=null&&restore){
  assert.equal(restored.gran,JSON.parse(fs.readFileSync(path.join(home,restore+'.json'),'utf8')).journey.gran)
  console.log('Restored',restored.gran,restored.room,restored.boss,restored.bossHp)
 }
 await p.evaluate(inMotion,{deep:true,resumeFight:!!restored.boss})
 if(!restore)await p.evaluate(()=>drawAhead(191))
 let area=(await status()).gran??0,ok=false
 for(let i=0;i<580;i++){
  if(errors.length)throw Error(errors[0])
  const s=await p.evaluate(()=>advanceRun())
  const h=await status()
  const j=h.gran??area
  if(i%10===0||h.modal||s.label)console.log('step',i,h.played,h.lv,h.gran,h.room,h.modal,s.label||'',h.hp,h.kills,h.gear,h.file)
  if(h.gran!=null)assert.equal(h.side,false)
  if(s.label&&h.gran!=null){
   if(s.label==='boss'){
    assert.equal(h.boss,greenRoad[j].boss)
    await save(j+'-boss')
   }else if(s.label==='door')await save(j+'-door')
   if(!partial||s.label==='boss')await photo(j+'-'+s.label)
   actions.push({event:s.label,...h})
  }
  if(h.modal==='talk'){
   for(let k=0;k<19;k++){
    const [active,reply]=await p.evaluate(()=>[app.modal,!!document.querySelector('[data-do="reply:0"]')])
    if(active!=='talk')break
    await p.keyboard.press(reply?'1':'f');await wait(91)
   }
  }else if(h.modal==='read'){
   await p.keyboard.press('f');await wait(119)
  }else if(h.modal==='gate'){
   const chosen=await p.locator('[data-grove]').getAttribute('data-grove')
   assert.equal(+chosen,area,'selected expedition')
   if(!partial)await photo(area+'-map')
   await click('enter')
   await p.waitForFunction(()=>app.c?.run&&!app.busy)
   await wait(232)
  }else if(h.modal==='clear'){
   if(h.cards<0)await p.keyboard.press('3')
   await wait(295)
   const r=await status()
   assert.equal(r.cards,2)
   await save(j+'-cleared')
   if(!partial)await photo(j+'-cleared')
   records.push(r);report()
   assert.equal(r.gran,j)
   assert.ok(r.lv>=greenRoad[j].to,'first clear level')
   if(j===7){
    await click('forestJob')
    await p.waitForSelector('[data-do="career:1"]')
    await click('career:'+career);await photo('choice');await click('promote');await click('promote')
    await wait(432);await photo('promoted')
    const last=await status()
    assert.equal(last.lv,18);assert.equal(last.job,career)
    await save('post')
    const voices=await p.evaluate(()=>samples)
    actions.push({event:'promotion',...last,voices})
    console.log('JOB',last.lv,last.job,last.kills,last.main,voices)
    ok=true;break
   }
   area=j+1
   await click('nextGrove')
   await p.waitForSelector('[data-grove="'+area+'"]')
   await p.evaluate(inMotion,{deep:true})
  }else if(h.modal==='dead'){
   if(!h.revive)throw Error('out of feathers')
   await click('revive:1')
  }else if(h.modal)throw Error('unhandled modal '+h.modal)
 }
 assert.ok(ok);assert.equal(errors.length,0)
 console.log('ALL EIGHT PASS',records.length,records.map(h=>[h.gran,h.lv,h.kills,h.file]))
}catch(e){
 console.log('failure',await status().catch(()=>null))
 await photo('failure').catch(()=>{})
 throw e
}finally{report();await browser.close()}
