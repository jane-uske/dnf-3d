import {openGame} from './test.mjs'
import fs from 'node:fs'
import {prepare} from './wake-tones.mjs'
const fixtures=process.env.TEST_OGG?prepare():null
import assert from 'node:assert/strict'
const {page:p,errors,shot,browser}=await openGame({width:+process.env.W||1200,height:+process.env.H||720,seed:74123})
const tag=process.env.TAG||'p1-'
const moves=new Set(),snaps=[]
p.setDefaultTimeout(75000)
const wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k)
const click=k=>p.locator('[data-do="'+k+'"]').first().click()
const state=()=>p.evaluate(()=>{
 const {a,c,p,b,hud,modal,lens,audio}=app
 const small=t=>t&&[t.type||t.data?.name||t.name,+t.x.toFixed(1),+t.z.toFixed(1)]
 return {at:+p.played.toFixed(2),main:p.main,lv:p.lv,hp:Math.round(p.hp),kills:p.kills,plus:p.equip[0].plus,
 pos:small(a),near:small(c.nearby),pin:small(c.pin),wp:small(c.waypoint),room:c.run?.current.name,
 action:a.act?.i,chain:b.combo,side:lens.side,modal,song:audio.current,issue:app.frozen===false,flags:window.testStats,
 enemies:b.units.filter(v=>!v.death&&!v.retired&&Math.hypot(v.x-a.x,v.z-a.z)<14).map(small)}
})
const observed=new Map()
const expectTrack=async id=>{
 if(!id||!fixtures)return
 await p.waitForFunction(key=>app.audio.current===key&&!!app.audio.player?.loop,id,{timeout:8100})
 const track=await p.evaluate(()=>[app.audio.current,app.audio.sourceFile?.name,app.audio.player.buffer.duration])
 const aliases={title:'intro',choose:'characterSelectStage',inn:'gate_old',village:'forest_town',firstroad:'elven_guard_old',forest:'forest01_new',path0:'mirkwood',lord0:'mirkwood_boss'}
 assert.equal(track[1],aliases[track[0]]+'.ogg')
 assert.ok(track[2]>1)
 observed.set(id,track[1]);console.log('OGG playing',id,track[1])
}
const snap=async name=>{
 if(fixtures&&name)await expectTrack(({inn:'inn',village:'village',forge:'village',map:'forest',door:'path0',wave:'path0',boss:'lord0',bossfight:'lord0',after:'forest'})[name])
 if(!name||snaps.includes(name)||process.env.NO_SHOTS)return
 snaps.push(name)
 if(await p.evaluate(()=>app.frozen&&app.page==='play')){
  await p.evaluate(()=>{app.draw(.005,.013);app.bgm(.01)})
 }
 await wait(160)
 await shot('wake-'+tag+name)
 const s=await state()
 console.log('scene',name,s.at,s.main,s.lv,s.kills,s.room,s.song,s.chain)
}
const recover=async()=>{
 await p.waitForFunction(()=>window.ready,null,{timeout:150000})
 await p.evaluate(()=>app.desk.ready)
}
const talk=async()=>{
 for(let i=0;i<19;i++){
  const c=await p.evaluate(()=>[app.modal,!!document.querySelector('[data-do="reply:0"]')])
  if(c[0]!=='talk')return
  await key(c[1]?'1':'f')
  await wait(125)
 }
 throw Error('dialogue failed')
}
async function inMotion(){
 // Advance the same fixed steps as the game between drawn frames, delivering
 // keyboard input through the normal window handlers. No actor coordinates,
 // quest counters, cooldowns, health, XP, pause states or rewards are written.
 window.testStats={cancels:0,held:[],keys:0,damage:0,highest:0,queued:0,foes:0,step:0,dodges:0}
 const S=window.testStats
 const press=(code,down)=>{
  const key=code.startsWith('Key')?code.slice(-1).toLowerCase():code
  document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key,bubbles:true,cancelable:true}))
  S.keys+=Number(down)
 }
 const tap=code=>{press(code,true);press(code,false)}
 const keys=(v=[])=>{
  for(const k of S.held)if(!v.includes(k))press(k,false)
  for(const k of v)if(!S.held.includes(k))press(k,true)
  S.held=v
 }
 const dirMap=[['KeyS'],['KeyS','KeyD'],['KeyD'],['KeyW','KeyD'],['KeyW'],['KeyW','KeyA'],['KeyA'],['KeyA','KeyS']]
 const DT=1/120,dist=(u,v)=>Math.hypot(v.x-u.x,v.z-u.z)
 const {p,c,a,b,lens,fx}=app
 const done=new Set()
 let stuck=null,side=0,tries=0,t=0,lifted=0,previous=null,cameraSide=1
 let lastRoom=null,enteredAt=0,seen=0
 const tick=()=>{
  app.input.mouse.tick(DT)
  const elapsed=app.simulate(DT)
  if(app.warpTimer)app.warpTimer=Math.max(0,app.warpTimer-DT)
  t+=DT
  if(elapsed)S.step++
  if(S.step%12===0)app.bgm(.1)
  if(!Number.isFinite(a.x+a.z+p.hp+p.mp+lens.yaw))throw Error('bad pose')
  S.highest=Math.max(S.highest,b.combo)
  if(a.act?.cancelConfirmed&&previous!==a.act){previous=a.act;S.cancels++}
  for(const e of fx.list)e.t+=elapsed
  if(fx.list.length>8)fx.list=fx.list.filter(e=>e.t<=e.life)
  if(S.step%8===0){fx.dust.update(DT*8);fx.dust.finish()}
 }
 // Sample before moving again so the screenshots show the exact attack pose.
 const until=(n=8)=>{
  for(let j=0;j<n&&!app.modal&&!app.busy;j++)tick()
 }
 const shotOnce=k=>{if(done.has(k))return false;done.add(k);return true}
 const directionAhead=()=>{
  const yaw=Math.atan2(c.run.current.x-a.x,c.run.current.z-a.z)
  return dirMap[(Math.round((yaw-lens.steer)*4/Math.PI)%8+8)%8]
 }
 const focus=(label)=>({label,at:t,room:c.run?.current.i,modal:app.modal})
 window.advanceRun=()=>{
  let blocks=0
  while(blocks++<45&&!app.modal&&!app.busy){
   if(!p.hp)throw Error('character defeated')
   if(c.lodge){
    if(p.main===0){
     keys();tap('KeyF');until(10);continue
    }
    keys(['KeyS']);until(14);continue
   }
   if(p.main===1&&shotOnce('village')){
    keys();until(90);return focus('village')
   }
   const door=c.nearby
   if(door&&(door===c.pin||['stash','spring'].includes(door.type))){
    keys();tap('KeyF');until(16);continue
   }
   if(p.hp<p.stat.hp*.52&&!a.healthCd&&p.cons[0])tap('Digit1')
   if(p.mp<26&&!a.manaCd&&p.cons[1])tap('Digit2')
   const monsters=b.units.filter(e=>!e.death&&!e.retired&&e.hp>0&&dist(a,e)<25).sort((x,y)=>dist(a,x)-dist(a,y))
   const u=monsters.find(e=>c.run?.active||(b.w.sight(a,e)||dist(a,e)<1.3)&&(dist(a,e)<4.46||dist(a,e)<12.3&&(e.aggro||c.quest?.camp===e.camp)))
   const dest=u||c.waypoint
   if(c.run&&lastRoom!==c.run.current){
    lastRoom=c.run.current;enteredAt=t;seen++
    if(lastRoom.kind==='B'){
     keys(directionAhead());until(129)
     if(!c.run.boss||!app.hud.challenge)throw Error('no live boss on cue')
     return focus('boss')
    }
    if(seen===1){keys();until(50);return focus('door')}
   }
   if(!dest){keys();until(20);continue}
   if(!u&&!c.run&&p.main===2&&a.z<113&&shotOnce('road'))return focus('road')
   const range=dist(a,dest)
   const yaw=Math.atan2(dest.x-a.x,dest.z-a.z)
   const direction=offset=>dirMap[(Math.round((yaw-lens.steer+(offset||0))*4/Math.PI)%8+8)%8]
   if(u?.data.boss&&!b.lock&&range<12.54)tap('Tab')
   if(!u&&b.lock)tap('Tab')
   if(u&&u.act&&!u.act.done&&u.act.wind-u.act.t<.166&&!a.dashCd&&!a.inv&&(u.elite||u.data.boss)){
    keys(direction(Math.PI*.51));tap('ShiftLeft');until(21);S.dodges++;continue
   }
   if(a.loft&&b.time<=a.loft.until&&t>=lifted&&!u?.data.boss&&!a.volley&&u){
    keys();tap('Space');lifted=t+2;until(11);continue
   }
   if(a.volley||a.act?.flight){keys(['KeyX']);until(8);continue}
   const chase=!u||range>1.77,close=!!u&&range<2.86
   if(chase&&!close){
    if(!stuck||t-stuck.t>1.5){
     if(stuck&&dist(stuck,a)<1.09){tries++;side=t+.602;cameraSide*=-1}
     stuck={x:a.x,z:a.z,t}
    }
   }else stuck=null
   keys([...(chase?direction(t<side?cameraSide*Math.PI*.545:0):[]),...(close?['KeyX']:[])])
   if(u&&range<3.1){
    if(!a.act&&!close&&range<2.91)tap('KeyX')
    if(a.act?.hit&&a.act.t>=a.act.last&&!b.queue.length&&!a.act.flight){
     for(const i of [2,0,1,3]){
      if(!p.skill[i]||a.cd[i]>.024||p.mp<[6,11,15,21][i])continue
      if(i===2&&monsters.filter(e=>dist(e,a)<6).length<2)continue
      tap('Key'+'ZEQR'[i]);S.queued++;break
     }
    }
   }
   until(7)
   if(!c.run&&b.combo>=2&&a.act?.cancelConfirmed&&shotOnce('strike'))return focus('strike')
   if(!c.run&&p.main===3&&b.combo>=5&&shotOnce('combo'))return focus('combo')
   if(c.run&&c.run.current.kind!=='B'&&t-enteredAt>.57&&b.combo>=4&&shotOnce('wave'))return focus('wave')
   if(c.run?.current.kind==='B'&&t-enteredAt>1.94&&a.act?.hit&&b.combo>1&&shotOnce('bossfight'))return focus('bossfight')
   if(tries>12||t>280)throw Error('no progress '+t)
  }
  if(app.modal||app.busy)keys()
  return focus(null)
 }
 window.drawAhead=(n)=>{keys();until(n)}
 app.frozen=true
}
try{
 await recover()
 await p.evaluate(()=>app.frozen=true)
 if(!process.env.NO_SHOTS){await wait(550);await shot('wake-'+tag+'title')}
 if(fixtures){
  const picker=p.waitForEvent('filechooser')
  await click('connectMedia')
  await(await picker).setFiles(fixtures)
  await p.waitForFunction(()=>app.desk.files.size===26&&!app.desk.pending)
  await expectTrack('title')
  if(!process.env.NO_SHOTS){
   await shot('wake-'+tag+'records')
   await click('mediaTab:3');await shot('wake-'+tag+'summary')
  }
  await click('shelfExit')
 }
 await click('login')
 await p.waitForSelector('[data-do="slot:0"]')
 await expectTrack('choose')
 if(!process.env.NO_SHOTS){await wait(689);await shot('wake-'+tag+'slots')}
 await click('slot:0')
 await p.waitForSelector('.class-entry')
 if(!process.env.NO_SHOTS){await p.evaluate(()=>app.draw(.017,.071));await wait(559);await shot('wake-'+tag+'create')}
 await click('arrival')
 await p.waitForFunction(()=>app.page==='play'&&!app.busy)
 await p.evaluate(inMotion)
 await p.evaluate(()=>drawAhead(198))
 await snap('inn')
 for(let i=0;i<160;i++){
  if(errors.length)throw Error(errors[0])
  const r=await p.evaluate(()=>advanceRun())
  if(r.label)await snap(r.label)
  const h=await state()
  moves.add(h.song)
  if(i%6===0||h.modal)console.log('walk',h.at,h.lv,h.main,h.hp,h.kills,h.pos.slice(1),h.near?.[0],h.modal,h.room,h.chain)
  if(h.modal==='talk'){
   await snap(h.main===0?'host':'forge')
   await talk()
   if(h.main===1)assert.equal((await state()).plus,1)
  }else if(h.modal==='read'){
   await snap('relic')
   await key('f')
   await wait(124)
  }else if(h.modal==='gate'){
   await snap('map')
   assert.equal(h.lv,3)
   await click('enter')
   await p.waitForFunction(()=>app.c?.run&&!app.busy,null,{timeout:55000})
   await wait(376)
  }else if(h.modal==='clear'){
   await snap('clear')
   await key('3')
   await wait(682)
   assert.equal(await p.evaluate(()=>app.c.run.chosen),2)
   await snap('treasure')
   await click('leave')
   await p.evaluate(()=>drawAhead(210))
   await snap('after')
   break
  }else if(h.modal)throw Error(h.modal)
 }
 const end=await state()
 console.log('FINISH',end,[...moves],snaps)
 if(fixtures)assert.equal(observed.size,7)
 assert.equal(end.main,6)
 assert.ok(end.lv>=3&&end.flags.cancels&&end.flags.highest>=5&&end.kills>=15)
 assert.ok(!end.side)
 assert.ok(await p.evaluate(()=>app.p.clears[0]===1))
 assert.equal(await p.evaluate(()=>app.vault.read(0)?.chapter),2)
 assert.deepEqual(errors,[])
 fs.mkdirSync('../proof/wake',{recursive:true})
 fs.writeFileSync('../proof/wake/'+tag+'walk.json',JSON.stringify({end,tracks:[...moves],imported:Object.fromEntries(observed),snaps},null,2))
 console.log('BROWSER WALK PASS')
}catch(e){
 console.log('error notes',await state().catch(()=>null))
 if(!process.env.NO_SHOTS)await shot('wake-'+tag+'failed').catch(()=>{})
 throw e
}finally{await browser.close()}

