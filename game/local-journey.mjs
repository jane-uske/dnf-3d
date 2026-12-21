import {openGame} from './test.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {proof,usePack} from './pack-index.mjs'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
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
const signals={},source=JSON.parse(fs.readFileSync(path.join(proof,'library-check.json'))).tracks
const aliases={title:'intro',choose:'characterSelectStage',inn:'gate_old',village:'forest_town',firstroad:'elven_guard_old',forest:'forest01_new',path0:'mirkwood',lord0:'mirkwood_boss'}
const expectTrack=async id=>{
 if(!id)return
 await p.waitForFunction(key=>{
  const a=app.audio
  if(a.current!==key||!a.player?.loop||!a.meter||a.ctx?.state!=='running'||a.ctx.currentTime-a.trackStart<.16||!a.master||!a.music)return false
  const buf=new Float32Array(1024)
  a.meter.getFloatTimeDomainData(buf)
  return buf.some(x=>Math.abs(x)>.0004)
 },id,{timeout:12000})
 const status=await p.evaluate(async()=>{
  const a=app.audio,b=a.player.buffer,t0=a.ctx.currentTime-a.trackStart,probe=new Float32Array(1024)
  let peak=0
  for(let i=0;i<6;i++){
   a.meter.getFloatTimeDomainData(probe)
   peak=Math.max(peak,...probe.map(Math.abs))
   await new Promise(r=>setTimeout(r,39))
  }
  return {scene:a.current,file:a.sourceFile?.name,duration:+b.duration.toFixed(3),bytes:a.sourceFile.blob.size,start:+t0.toFixed(3),end:+(a.ctx.currentTime-a.trackStart).toFixed(3),peak:+peak.toFixed(5),channels:b.numberOfChannels,volume:+a.band.gain.value.toFixed(4)}
 })
 const ref=source.find(t=>t.name===status.file&&t.ok)
 assert.equal(status.file,aliases[id]+'.ogg')
 assert.ok(ref&&Math.abs(status.duration-ref.duration)<.12&&status.bytes===ref.bytes)
 assert.ok(status.peak>0&&status.volume>0&&status.end-status.start>.08)
 if(!observed.has(id)){observed.set(id,status.file);signals[id]=status;console.log('TRACK',id,status.file,status.duration,'s · peak',status.peak)}
}
const snap=async name=>{
 if(name)await expectTrack(({inn:'inn',village:'village',forge:'village',firstroad:'firstroad',map:'forest',door:'path0',wave:'path0',boss:'lord0',bossfight:'lord0',after:'forest'})[name])
 if(!name||snaps.includes(name)||process.env.NO_SHOTS)return
 snaps.push(name)
 if(await p.evaluate(()=>app.frozen&&app.page==='play')){
  await p.evaluate(()=>{app.draw(.005,.013);app.bgm(.01)})
 }
 await wait(name==='host'||name==='forge'?697:340)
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
import {inMotion} from './journey-input.mjs'
try{
 await recover()
 await p.evaluate(()=>app.frozen=true)
 if(!process.env.NO_SHOTS){await wait(550);await shot('wake-'+tag+'title')}
 const inventory=await p.evaluate(async()=>{
  const digest=async blob=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))).map(n=>n.toString(16).padStart(2,'0')).join('')
  const audio={}
  for(const record of app.desk.records)audio[record.name]=await digest(record)
  const samples=[]
  for(const [key,row] of app.desk.factory)if(row.source==='effect')samples.push({key,name:row.pack,entry:row.entry,hash:await digest(row.blob)})
  window.heard={}
  app.audio.onSample=(id,src)=>{window.heard[id]=(window.heard[id]||0)+1}
  return {audio,samples}
 })
 assert.equal(Object.keys(inventory.audio).length,28)
 for(const [name,digest] of Object.entries(inventory.audio))assert.equal(sha(fs.readFileSync(path.join(process.env.PERSONAL_LIBRARY||path.join(process.env.SOURCE_FOLDER,'Music'),name))),digest)
 for(const s of inventory.samples)assert.equal(usePack(s.name.slice(0,-4),pack=>sha(pack.entries[s.entry].read())),s.hash)
 console.log('Byte matches:',Object.keys(inventory.audio).length,'original OGG and',inventory.samples.length,'NPK cues')
 await click('playTheme')
 await expectTrack('title')
 await click('connectMedia')
 await p.waitForFunction(()=>app.desk.dialog)
 if(!process.env.NO_SHOTS){
  await shot('wake-'+tag+'records')
  await click('mediaTab:1');await shot('wake-'+tag+'sounds')
  await click('mediaTab:3');await shot('wake-'+tag+'summary')
  if(await p.locator('[data-do="mediaTab:4"]').count()){
   await click('mediaTab:4')
   await p.waitForSelector('.art-preview')
   await wait(540)
   await shot('wake-'+tag+'gallery')
   await click('artPick:tauBadge')
   await click('listen:lord0')
   await p.waitForFunction(()=>app.audio.current==='lord0'&&app.audio.player?.buffer?.duration>30)
   await shot('wake-'+tag+'tau')
  }
 }
 await click('shelfExit')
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
 assert.equal(observed.size,8)
 const heard=await p.evaluate(()=>window.heard)
 console.log('HEARD',JSON.stringify(heard))
 assert.ok(heard.blade&&heard.cut&&heard.shear)
 for(const k of ['guestHello','guestIntro','guestBye','smithWelcome','smithTempered'])assert(heard[k],k)
 if(inventory.samples.some(s=>s.key==='roar'))assert(heard.roar)
 if(inventory.samples.some(s=>s.key==='victory'))assert(heard.victory)
 assert.equal(end.main,6)
 assert.ok(end.lv>=3&&end.flags.cancels&&end.flags.highest>=5&&end.kills>=15)
 assert.ok(!end.side)
 assert.ok(await p.evaluate(()=>app.p.clears[0]===1))
 assert.equal(await p.evaluate(()=>app.vault.read(0)?.chapter),2)
 assert.deepEqual(errors,[])
 fs.mkdirSync(proof,{recursive:true})
 fs.writeFileSync(path.join(proof,tag+'walk.json'),JSON.stringify({end,tracks:[...moves],imported:Object.fromEntries(observed),snaps,signals,heard,inventory},null,2))
 console.log('BROWSER WALK PASS')
}catch(e){
 console.log('error notes',await state().catch(()=>null))
 if(!process.env.NO_SHOTS)await shot('wake-'+tag+'failed').catch(()=>{})
 throw e
}finally{await browser.close()}

