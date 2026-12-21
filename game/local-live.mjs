import {openRelease} from './local-session.mjs'
import {proof} from './pack-index.mjs'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const full=process.env.GRAN_ALL==='1',longFilm=full&&process.env.LIVE_INTRO!=='0'
const pageFile=process.env.BUILD||'dist/归风战记.html',tag=process.env.TAKE||'journey'
const expected=Object.fromEntries(JSON.parse(fs.readFileSync(path.join(proof,'library-check.json'),'utf8')).tracks.filter(t=>t.ok).map(t=>[t.name,t]))
const hash=createHash('sha256')
for await(const data of fs.createReadStream(pageFile))hash.update(data)
const htmlSHA256=hash.digest('hex')
const {p,read,errors,urls,finish,folder}=await openRelease(pageFile,{width:1280,height:720,record:true,tag})
const press=k=>p.keyboard.press(k)
const wait=t=>p.waitForTimeout(t)
const control=k=>p.locator('[data-do="'+k+'"]').first()
const click=k=>control(k).click({timeout:8500})
const shots=[],events=[],tracks={},starts={},held=new Set()
const save=(id,o={})=>{
 events.push({id,time:Date.now()/1000,...o})
 console.log(id,JSON.stringify(o).slice(0,240))
}
const snap=async id=>{
 if(shots.includes(id))return
 shots.push(id)
 save(id)
 await p.screenshot({path:path.join(folder,id+'.png'),timeout:15500})
}
const keys=async(list=[])=>{
 for(const k of held)if(!list.includes(k)){await p.keyboard.up(k);held.delete(k)}
 for(const k of list)if(!held.has(k)){await p.keyboard.down(k);held.add(k)}
}
function observeFrame(){
 const now=(performance.timeOrigin+performance.now())/1000
 const {a,c,p,b,lens,modal,audio:g}=this
 let mix=null
 if(g.player?.buffer&&g.ctx.state==='running'&&g.streaming&&g.meter&&g.music&&g.master){
  const duration=g.player.buffer.duration
  const floats=new Float32Array(1024)
  g.meter.getFloatTimeDomainData(floats)
  let peak=0
  for(const x of floats)peak=Math.max(peak,Math.abs(x))
  mix={file:g.sourceFile.name,bytes:g.sourceFile.blob.size,peak,duration,at:g.ctx.currentTime-g.trackStart,level:g.band.gain.value,master:g.master}
 }
 const s={now,view:this.page,modal,busy:this.busy?true:false,track:g.current,mix,fps:this.fps}
 if(!a||!p||this.page!=='play')return s
 const near=c.nearby,room=c.run?.current
 const range=v=>Math.hypot(v.x-a.x,v.z-a.z)
 const target=v=>v?{x:v.x,z:v.z,r:range(v),name:v.name||v.data?.name}:null
 const monsters=b.units.filter(e=>!e.death&&!e.retired&&e.hp>0&&range(e)<25).sort((x,y)=>range(x)-range(y))
 const u=monsters.find(e=>c.run?.active||(b.w.sight(a,e)||range(e)<1.3)&&(range(e)<4.46||range(e)<12.3&&(e.aggro||c.quest?.camp===e.camp)))
 const focus=u?{...target(u),boss:!!u.data.boss,elite:!!u.elite,wind:u.act&&!u.act.done?u.act.wind-u.act.t:null}:null
 return {...s,t:p.played,x:a.x,z:a.z,steer:lens.steer,side:lens.side,mp:p.mp,hp:p.hp,max:p.stat.hp,
 lv:p.lv,main:p.main,kills:p.kills,plus:p.equip[0].plus,gran:c.run?.gran,roomId:room?.i,job:p.job,sp:p.sp,act:a.act?.i,rank:p.skill,auto:this.input.mouse.auto,seen:Object.keys(p.groveSeen||{}).length,focusPoints:p.focus,quick:c.run?.active,fromMenu:!!this.data?.returnTo,
 floor:c.sector,inn:!!c.lodge,room:room?.name,kind:room?.kind,gate:!!c.run,ending:!!c.run?.ending,
 boss:!!c.run?.boss,choice:c.run?.chosen,clear:p.clears[0],combo:b.combo,lock:!!b.lock,ready:!!a.act,canDash:!a.dashCd&&!a.inv,
 skillReady:p.skill.map((skill,i)=>!!skill&&a.cd[i]<.053&&p.mp>=[6,11,15,21,0,20][i]&&(i!==4||p.focus>=60)),
 cancel:!!(a.act?.hit&&a.act.t>=a.act.last&&!b.queue.length&&!a.act.flight),
 chaining:!!a.act?.cancelConfirmed,air:!!(a.volley||a.act?.flight),loft:!!(a.loft&&b.time<=a.loft.until),
 pot:!a.healthCd&&p.cons[0],ether:!a.manaCd&&p.cons[1],
 near:near?.type,canInteract:!!(near&&(near===c.pin||['stash','spring'].includes(near.type))),
 goal:target(c.waypoint),focus,cluster:monsters.filter(e=>range(e)<6).length}
}
let previousTrack='',maxCombo=0,combatLinks=0,turns=0,sample=null
const poll=async()=>{
 const s=sample=await read(observeFrame)
 if(s.mix){
  const {file,peak,duration,bytes,at,level}=s.mix
  const id=s.track
  if(!(id in starts))starts[id]=s.now
  if(s.track!==previousTrack){previousTrack=id;save('music',{id:'music',key:id,file,from:s.now,at})}
  if(peak>.0003&&at>.14&&level>0){
   const ref=expected[file]
   assert(ref&&ref.bytes===bytes&&Math.abs(ref.duration-duration)<.12)
   if(!tracks[id])tracks[id]={file,duration,bytes,first:at,last:at,peak,firstTime:s.now,level}
   const a=tracks[id]
   a.last=Math.max(at,a.last);a.peak=Math.max(peak,a.peak);a.lastTime=s.now
  }
 }
 if(s.combo>maxCombo)maxCombo=s.combo
 return s
}
const observe=async ms=>{
 const end=Date.now()+ms
 let s
 do{s=await poll();await wait(77)}while(Date.now()<end)
 return s
}
const answer=async name=>{
 await keys()
 await observe(840)
 await snap(name)
 await observe(1300)
 for(let i=0;i<16;i++){
  const line=await poll()
  if(line.modal!=='talk')break
  if(await control('reply:0').count())await click('reply:0')
  else await press('f')
  await observe(i<6?860:321)
 }
 const s=await observe(531)
 if(s.modal==='talk')throw Error('Could not close dialogue')
 return s
}
const directions=[['s'],['s','d'],['d'],['w','d'],['w'],['w','a'],['a'],['a','s']]
const trail=[]
let success=false,heard={},report=null,area=0
const caption=k=>!area?k:k+'-'+area
const snapshot=k=>snap(caption(k))
const taken=k=>shots.includes(caption(k))
const moveHistory=[]
const showcase=async(index,name)=>{
 await click('try:'+index)
 await p.mouse.move(659,427)
 await observe(647);await snap(name)
 await p.waitForFunction(()=>!document.querySelector('.creation.trying'),null,{timeout:18000})
 await observe(562)
}
const orbit=async(name='stance')=>{
 const initial=await poll()
 if(initial.auto)await press('F4')
 await observe(576)
 await p.mouse.move(318,389);await p.mouse.wheel(0,-121);await wait(171);await p.mouse.wheel(0,-118);await wait(268)
 await p.mouse.down({button:'right'})
 for(let i=0;i<=96;i++){
  const u=(1-Math.cos(i*Math.PI/96))*.5
  await p.mouse.move(318+595*u,389-39*Math.sin(i*Math.PI/192))
  await wait(24)
 }
 await p.mouse.up({button:'right'})
 const front=await observe(348)
 save(name==='stance'?'camera':'cameraAfter',{from:initial.steer,to:front.steer,side:front.side})
 await snap(name);await observe(name==='stance'?887:1773)
 await p.mouse.wheel(0,122);await wait(174);await p.mouse.wheel(0,117)
 await press('Home');await observe(446)
 if(initial.auto)await press('F4')
 await observe(913)
}
const train=async()=>{
 await press('n')
 await control('select:0').waitFor({timeout:5300})
 for(const i of [2,0,3,4,6]){
  const before=await poll()
  if(!before.sp||!before.rank[i]&&i!==6)continue
  await click('select:'+i)
  await observe(i<4?626:470)
  for(let j=0;j<2;j++){
   const k=control('learn:'+i)
   if(!(await k.count())||!await k.isEnabled())break
   await click('learn:'+i);await observe(359)
  }
  if(i===2||i===4)await snapshot('lesson'+i)
 }
 await press('Escape');await observe(676)
}
const finalJob=async()=>{
 await click('forestJob');await control('career:1').waitFor()
 await observe(1521);await snap('class')
 await click('career:2');await observe(1117);await snap('red')
 await click('career:1');await observe(1018);await click('promote');await observe(1364)
 await click('promote');await observe(2062);await snap('promoted');await observe(1579)
 await click('done');await observe(1404)
 await press('n');await control('select:5').waitFor();await click('select:5')
 await observe(1295);await snap('secret');await observe(2350)
 await press('Escape');await observe(740)
 await press('g');await observe(921);await snap('finisher');await observe(2933)
 if(longFilm){
  await keys(['s']);await observe(1225);await keys(['w']);await observe(314)
  await keys();await observe(675)
  await orbit('soul')
 }
 await snap('returned')
}
try{
 await wait(683);await snap('login')
 await click('playTheme')
 await observe(4610);await snap('theme')
 assert(tracks.title?.file==='intro.ogg')
 await click('login')
 await p.waitForSelector('.slot-card')
 await observe(2840);await snap('slots')
 await click('slot:0')
 await p.waitForSelector('.class-entry')
 await observe(2790);await snap('create');await observe(920)
 if(longFilm){
  await showcase('2','trialShade')
  await showcase('5:2','trialRed')
 }
 await click('arrival')
 await p.locator('#prompt').filter({hasText:'赛丽亚'}).waitFor({timeout:25000})
 await observe(2400);await snap('inn')
 await press('f')
 const q=await answer('host')
 assert(q.main===1)
 await click('desk:leave')
 await observe(1840);await snap('village')
 if(longFilm)await orbit()
 let prevRoom=null,prevMain=-1,lastTap=-9,sideUntil=0,cameraSide=1,stuck=null,flight=0,started=Date.now(),lastLog=0,prevLink=false
 let capturedFight=false,prevMove=-10,gearArea=-1,hotRoom=null,defeats=0,loops=0
 while(Date.now()-started<(full?1910000:330000)){
  const s=await poll()
  if(errors.length)throw Error(errors[0])
  const t=s.t||0
  if(full&&prevMove!==s.act&&s.act!=null){
   const event={time:s.now,move:s.act,area:s.gran,room:s.roomId,boss:s.kind==='B',combo:s.combo,links:!!s.chaining}
   moveHistory.push(event)
   if(s.act>=0&&s.kind==='B'&&moveHistory.length%4===0)console.log('  strike',area,s.act,s.combo)
  }
  prevMove=s.act
  if(s.chaining&&!prevLink)combatLinks++
  prevLink=s.chaining
  if(s.main!==prevMain||s.room!==prevRoom||t-lastLog>6.5){
   prevMain=s.main;prevRoom=s.room;lastLog=t
   const obj={t:+t.toFixed(2),main:s.main,lv:s.lv,hp:Math.round(s.hp),kills:s.kills,pos:[s.x?.toFixed(2),s.z?.toFixed(2)],room:s.room,area:s.floor,modal:s.modal,combo:s.combo,fps:s.fps}
   trail.push(obj);save('step',obj)
  }
  if(!s.hp&&full){
   await keys()
   if(s.modal==='dead'){
    if(++defeats>4)throw Error('Revive limit')
    await snapshot('revive');await click('revive:1');await observe(890)
   }else await wait(130)
   continue
  }else if(!s.hp)throw Error('Character defeated')
  if(s.side)throw Error('Unexpected camera')
  if(s.busy){await keys();await wait(72);continue}
  if(s.modal){
   await keys()
   if(s.modal==='talk'){
    const h=await answer('forge');assert(h.plus===1)
   }else if(s.modal==='read'){
    await observe(700);await snap('relic');await observe(1513);await press('f')
   }else if(s.modal==='gate'){
    await observe(824);await snapshot('map');await observe(area?1633:2587)
    if(full){
     assert.equal(await p.locator('[data-grove]').getAttribute('data-grove'),String(area))
     if(longFilm&&area===2){
      await click('woodBook');await observe(1450);await snap('book')
      await click('rotate');await observe(915);await click('wildStudy:2')
      await observe(1335);await snap('thunder');await observe(3017);await press('Escape');await observe(714)
     }
    }
    if(!area)assert.equal(s.lv,3)
    await click('enter')
    await observe(1055)
    await snapshot('door')
   }else if(s.modal==='clear'){
    await observe(1642);await snapshot('clear')
    await observe(693);await press('3')
    await observe(1553);await snapshot('reward');await observe(area?1082:1902)
    assert.equal((await poll()).choice,2)
    if(full){
     if(area<7){
      await click('nextGrove');area++
      await p.waitForSelector('[data-grove="'+area+'"]')
      await observe(631);continue
     }
     await finalJob()
     break
    }
    await click('leave')
    await observe(2641)
    await snap('returned')
    break
   }else throw Error('Unexpected panel '+s.modal)
   await wait(310);continue
  }
  if(full&&s.kind==='@'&&gearArea!==area){
   await keys();gearArea=area;await press('y');await observe(381)
   if([2,5].includes(area))await train()
   continue
  }
  if(full&&s.kind==='B'&&s.boss&&hotRoom!==area&&s.mix?.file?.includes('boss')){
   hotRoom=area
   save('leader',{area,enemy:s.room,hp:Math.round(s.hp),level:s.lv})
  }
  if(s.canInteract){
   await keys();await press('f');await wait(201);continue
  }
  if(s.hp<s.max*.6&&s.pot)await press('1')
  if(s.mp<(full?46:29)&&s.ether)await press('2')
  if(s.kind==='B'&&!taken('boss')&&s.boss){
   await keys();await observe(571);await snapshot('boss')
   continue
  }
  if(!s.gate&&s.track==='firstroad'&&!shots.includes('road')&&s.mix?.at>.27)await snap('road')
  const u=s.focus,dest=u||s.goal
  if(!dest){
   await keys()
   if(s.ending&&!taken('victory')){await snapshot('victory')}
   await wait(71);continue
  }
  const angle=Math.atan2(dest.x-s.x,dest.z-s.z)
  const direction=offset=>directions[(Math.round((angle-s.steer+(offset||0))*4/Math.PI)%8+8)%8]
  if(u?.boss&&!s.lock&&u.r<13&&t-lastTap>.41){await press('Tab');lastTap=t}
  if(!u&&s.lock&&t-lastTap>.41){await press('Tab');lastTap=t}
  if(u&&u.wind!=null&&u.wind<.19&&s.canDash&&(u.elite||u.boss)){
   await keys(direction(Math.PI*.51));await press('Shift');turns++;await wait(138);continue
  }
  if(s.loft&&t>flight&&!u?.boss&&!s.air&&u){
   await keys();await press('Space');flight=t+2;await wait(71);continue
  }
  if(s.air){await keys(['x']);await wait(43);continue}
  const chase=!u||dest.r>1.79,close=u&&dest.r<2.74
  if(chase&&!close){
   if(!stuck||t-stuck.t>1.31){
    if(stuck&&Math.hypot(stuck.x-s.x,stuck.z-s.z)<.86){sideUntil=t+.611;cameraSide*=-1}
    stuck={t,x:s.x,z:s.z}
   }
  }else stuck=null
  await keys([...(chase?direction(t<sideUntil?cameraSide*Math.PI*.54:0):[]),...(close?['x']:[])])
  if(u&&u.r<3.2){
   if(!s.ready&&!close&&u.r<2.97)await press('x')
   if(s.cancel){
    for(const i of full?(s.cluster>=2?[2,4,3,0,1]:[4,3,0,1,2]):[2,0,1,3]){
     if(!s.skillReady[i]||i===2&&s.cluster<2&&!u.boss)continue
     await press('zeqrtg'[i]);break
    }
   }
   if(full&&s.kind==='B'&&u.wind!=null&&u.wind>1&&!taken('rage'))await snapshot('rage')
   if(!s.gate&&s.combo>=4&&!capturedFight){capturedFight=true;await snap('strike')}
   if(s.gate&&s.kind!=='B'&&s.combo>=6&&!taken('wave'))await snapshot('wave')
   if(s.kind==='B'&&s.combo>=5&&!taken('battle'))await snapshot('battle')
  }
  if(++loops%500===0)fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify({events,tracks,moveHistory,trail}))
  await wait(39)
 }
 await keys()
 await observe(620)
 const h=await poll()
 heard=await read(function(){
  const counts={},record=window.audioRecord.counts
  for(const [k,src] of this.audio.cues)if(src?.source==='effect'){
   const n=record.get(this.audio.samples[k])||0
   if(n)counts[k]=n
  }
  return counts
 })
 report={job:h.job,area,defeats,seen:h.seen,hp:h.hp,lv:h.lv,kills:h.kills,clear:h.clear,main:h.main,plus:h.plus,time:h.t,combo:maxCombo,combatLinks,dodges:turns,chapter:await read(function(){return this.vault.read(0)?.chapter})}
 console.log('COMPLETED',report,heard)
 assert(shots.includes('returned')&&h.clear===1&&h.main===6&&h.lv>=3&&(full?h.lv===18&&h.job===1&&h.plus>=3&&area===7:h.plus===1)&&report.chapter===2&&combatLinks&&maxCombo>=5)
 const route={title:'intro',choose:'characterSelectStage',inn:'gate_old',village:'forest_town',firstroad:'elven_guard_old',forest:'forest01_new',path0:'mirkwood',lord0:'mirkwood_boss'}
 if(full){
  Object.assign(route,{path1:'forest02',path2:'grakkarak_new',lord2:'grakkarak_new_boss'})
  for(let i=0;i<8;i++)assert(shots.includes(i?'reward-'+i:'reward'))
  for(const code of [-1,0,1,2,3,4])assert(moveHistory.some(q=>q.move===code),'missing move '+code)
 }
 for(const [key,f] of Object.entries(route)){
  assert.equal(tracks[key]?.file,f+'.ogg',key)
  assert(tracks[key].last-tracks[key].first>.08&&tracks[key].peak>0,key)
 }
 for(const key of ['guestHello','guestIntro','guestBye','smithWelcome','smithTempered','bossIntro','roar','bossAxe','bossPhase','bossDown','victory','blade','cut','shear'])assert(heard[key],key)
 assert.deepEqual(urls,[]);assert.deepEqual(errors,[])
 success=true
 console.log('REAL TIME OFFLINE RELEASE PASS')
}catch(e){
 console.error('Stopped at',sample)
 await keys().catch(()=>{})
 await snap('failure').catch(()=>{})
 throw e
}finally{
 fs.writeFileSync(path.join(folder,'journey.json'),JSON.stringify({success,htmlSHA256,version:await p.evaluate(()=>navigator.userAgent),shots,events,errors,urls,tracks,heard,report,trail,moveHistory},null,2))
 await finish()
}
