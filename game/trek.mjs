// Real time QA via Playwright. Read navigation and observations, send ordinary keyboard/mouse input.
// No game clock intervention, no calls to game actions and no direct writes into the page.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
const firstOnly=process.env.INTRO_ONLY==='1',basic=process.env.BASIC==='1',evade=process.env.NO_EVADE!=='1',consumables=process.env.NO_DRINK!=='1'
const stem=process.env.STEM||'trek',root='../testing/'+stem
fs.mkdirSync(root,{recursive:true})
const k=+(process.argv[2]||0),job=+(process.argv[3]||1),began=Date.now()
const {browser,page,errors}=await openGame({url:process.env.BUILD||'../play.html',width:+process.env.W||1280,height:+process.env.H||720})
page.setDefaultTimeout(8100)
const key=page.keyboard,wait=t=>page.waitForTimeout(t)
let maxGap=0,allyDistance=0,pairFrames=0
const framingStats={total:0,wind:0,bossOut:0,bossFeet:0,heroOut:0,windingOut:0,heroDist:0,veryFar:0,fps:0,minFPS:1e4}
const frames={samples:0,cropped:[0,0],edge:[0,0],tight:[0,0],tightCount:0}
const partner=Number(process.env.PARTNER??-1)
let held=new Set(),index=fs.readdirSync(root).length,log=[],wall=()=>Math.round((Date.now()-began)/1000)
const locator=op=>page.locator('[data-do="'+op+'"]').first()
const click=async (op,ms=174)=>{await locator(op).click();if(ms)await wait(ms)}
const press=async (x,ms=0)=>{await key.press(x);if(ms)await wait(ms)}
const pic=async label=>page.screenshot({path:root+'/'+String(index++).padStart(4,'0')+'-'+label+'.jpg',quality:91,timeout:23000})
async function keys(v=[]){
 for(let x of held)if(!v.includes(x))await key.up(x)
 for(let x of v)if(!held.has(x))await key.down(x)
 held=new Set(v)
}
const state=()=>page.evaluate(()=>{
 const {a,p,c,b,lens,modal}=app
 let r=c.run,q=c.quest,near=c.nearby,v=c.waypoint,last=c.pin
 const d=e=>Math.hypot(e.x-a.x,e.z-a.z),point=e=>e&&({x:e.x,z:e.z,d:d(e),name:e.name,type:e.type})
 const units=b.units.filter(e=>!e.death&&!e.retired&&e.hp>0&&d(e)<24).map(e=>({
  x:e.x,z:e.z,d:d(e),hp:e.hp,name:e.data.name,aggro:e.aggro,visible:c.w.sight(a,e),
  wanted:q?.kind==='kill'&&q.camp===e.camp,boss:e.data.boss,elite:e.elite,
  cast:e.act?.name,wind:e.act&&!e.act.done?e.act.wind-e.act.t:99,
  poise:e.poise,phase:e.phase
 })).sort((a,b)=>a.d-b.d)
 const allow=Array.from(document.querySelectorAll('#interface [data-do]:not([disabled])')).map(e=>e.dataset.do)
 let framed=null
 if(!modal&&!app.down&&!app.busy&&b.party?.alive){
  const vec=lens.focus.clone(),camera=lens.camera
  framed=[a,b.party.a].map(t=>{
   const view=y=>{
    const ndc=vec.set(t.x,t.y+t.air+y,t.z).project(camera)
    return ndc.z>1||Math.abs(ndc.x)>.896||ndc.y<-.72||ndc.y>.816
   }
   return view(.954)?2:view(0)||view(1.85)?1:0
  })
 }
 let castView=null
 if(!modal&&!app.down&&r?.boss&&!r.boss.death&&r.boss.aggro&&d(r.boss)<14){
  const hero=app.team.rig,enemy=app.team.actors.get(r.boss),cam=lens.camera
  const out=v=>v.z>1||Math.abs(v.x)>.971||v.y<-.762||v.y>.784||v.y>.614&&Math.abs(v.x)<.16
  if(enemy&&hero.node.visible){
   const face=enemy.point(2,0,.176).project(cam)
   const pl=hero.point(1,0,.111).project(cam)
   const feet=lens.focus.clone().set(r.boss.x,r.boss.y+.117,r.boss.z).project(cam)
   castView=[+out(face),+out(pl),+!!(r.boss.act&&!r.boss.act.done),+out(feet),lens.dist]
   if (castView[0]||castView[1]||castView[3]) {
    const u=r.boss,m=u.act
    const pt=v=>v.toArray().map(x=>Math.round(x*1000)/1000)
    castView.push({id:u.data.id,m:m?.name,t:m?.t,wind:m?.wind,done:m?.done,r:m?.rush?.r,locked:b.lock===u,target:b.target===u,
     foe:[u.x,u.y,u.z,u.yaw,u.air],hero:[a.x,a.y,a.z,a.yaw,a.air],face:pt(face),feet:pt(feet),pl:pt(pl),
     cam:pt(cam.position),focus:pt(lens.focus),distance:lens.dist,aspect:cam.aspect,eye:pt(lens.ray),pitch:lens.pitch,
     yaw:lens.yaw,shake:lens.shake,auto:lens.auto,fov:cam.fov,kick:lens.impact})
   }
  }
 }
 const gauge=document.querySelector('#boss-bar:not([hidden]) .boss-life'),mark=document.querySelector('#reckon:not([hidden])')
 let gradeUI=mark?mark.querySelector('#grade').textContent:null
 const health=r?.boss&&!r.boss.death&&gauge?[r.boss.hp/r.boss.maxHp,+document.querySelector('#boss-bar .count').textContent.slice(1),parseFloat(gauge.querySelector('i').style.width),3+Math.floor(r.id*.8)+r.hard]:null
 return {scroll:[scrollX,scrollY,document.querySelector('#interface').getBoundingClientRect().top],castView,framed,gradeUI,health,partner:b.party?.p.k,gap:b.party?d(b.party.a):0,alive:b.party?.alive,pos:[a.x,a.z,lens.yaw],yaw:a.yaw,t:p.played,main:p.main,job:p.job,lv:p.lv,sp:p.sp,hp:p.hp,max:p.stat.hp,mp:p.mp,cons:p.cons,
  grip:a.gripCd,lock:!!b.lock,lens:lens.dist,side:lens.side,runFrames:app.counter,atk:p.stat.atk,bag:p.bag.length,serial:p.serial,cd:a.cd,dash:a.dashCd,inv:a.inv,pot:a.healthCd,mana:a.manaCd,focus:p.focus,skills:p.skill,action:a.act?.i,rushing:a.act?.rush,rushHit:a.act?.hit,air:a.air,
  stage:q?.title||'END',area:c.sector,goal:point(last),target:point(v),near:point(near),at:!!near&&near===last,kind:q?.kind,units,modal,allow,
  suffered:r?.hurt,delivered:r?.hits,bossMax:r?.boss?.maxHp,run:r?.id,active:r?.active,room:r?.current.i,place:r?.current.name,ending:r?.ending>0,chosen:r?.chosen,grade:r?.grade,boss:r?.boss?.hp,
  waiting:!!app.down||app.busy,kills:p.kills,deaths:p.deaths,records:p.clears,peak:p.peak,combo:b.combo,react:!!b.combat,revive:p.revive,fps:app.fps}
})
const toward=(r,e,offset=0)=>{
 let a=Math.atan2(e.x-r.pos[0],e.z-r.pos[1])-r.pos[2]+offset
 return [['s'],['s','d'],['d'],['w','d'],['w'],['w','a'],['a'],['s','a']][(Math.round(a*4/Math.PI)%8+8)%8]
}
const report=(r,n='')=>{
 const val={sec:wall(),t:+r.t.toFixed(1),stage:r.main,lv:r.lv,loc:r.place||r.area||'',hp:Math.round(r.hp)+'/'+r.max,kills:r.kills,combo:r.combo,fps:r.fps,label:n}
 log.push(val)
 console.log(val.sec+'s',val.t+'g','Q'+val.stage,r.stage,val.loc,'Lv'+val.lv,val.hp,r.kills,'k',r.combo,'hits',r.fps,'fps',r.pos.map(x=>x.toFixed(2)).join(','),r.goal?.name||'',r.modal||'',n)
 fs.appendFileSync(root+'/run.jsonl',JSON.stringify(val)+'\n')
}
async function exportSave(name){
 await keys();await press('Escape',206)
 if((await state()).modal!=='pause')return
 await click('save')
 let event=page.waitForEvent('download')
 await click('export')
 const file=await event;await file.saveAs(root+'/'+name+'.json')
 await press('Escape',186)
}
let nudge=0,pin=null,head=0,since=null,steer=0,overtime=0,lastState,done=false
async function menu(r){
 const id=r.modal
 await keys()
 if(!['skills','bag'].includes(id))report(r,'window')
 const n=r.main+'-'+id
 if(id==='talk'){
  await wait(261)
  await pic(n)
  for(let j=0;j<15&&r.modal===id;j++){
   if(await locator('reply:1').count())await press('2',196)
   else await press('f',172)
   r=await state()
  }
  assert(r.modal!=='talk','talk exhausted')
 }else if(id==='job'){
  await click('career:'+job,639);await pic(n)
  await click('promote');await click('promote')
 }else if(id==='promoted'){await wait(326);await pic(n)
  if(process.env.POST){
   await click('window:mail');await page.waitForSelector('#my-letter[data-drawn]');await pic('read-my-letter')
   const download=page.waitForEvent('download');await click('mail:copy');await(await download).saveAs(root+'/my-letter.png')
   await click('close')
  }
  await click('done')}
 else if(id==='read'){await wait(277);await pic(n);await click('read')}
 else if(id==='gate'){await wait(272);await pic(n);await click('enter',570)}
 else if(id==='clear'){
  await wait(496);await pic(n)
  if(await page.locator('.reward-card.reveal').count()===0){
   await press(String((r.run+k)%4+1),633)
   if(!await page.locator('.reward-card.reveal').count())await click('prize:'+r.run%4,450)
   await pic(n+'-flip')
  }
  await click('leave',597)
 }else if(id==='dead'){await pic(n);await click('revive:'+(r.revive?1:0))}
 else if(id==='ending'){await wait(990);await pic(n);await click('close',428);done=true}
 else if(id==='pause'||id==='npc'||id==='bag'||id==='skills')await press('Escape',213)
 else{await pic(n);throw Error('Unexpected modal '+id)}
}
async function equip(r){
 await keys()
 await press('y',122)
 if(r.sp>0){
  await press('n',257)
  if((await state()).modal==='skills'){
   let sp=r.sp
   for(let i of [6,0,1,7,3,2,4,5]){
    if(i<6&&!r.skills[i]||r.skills[i]===5||!sp)continue
    await click('select:'+i,90)
    for(let j=r.skills[i];sp>0&&j<5;j++){
     if(!await locator('learn:'+i).isEnabled())break
     await click('learn:'+i,105);sp--
    }
    if(!sp)break
   }
   await press('n',195)
  }
 }
 if(r.bag>=40){
  await press('b',275)
  if((await state()).modal==='bag'){
   if(await locator('clearBag').isEnabled()){await click('clearBag');await click('clearBag')}
   await press('b',190)
  }
 }
}
const offshore=!!process.env.SEA
const clips=new Set()
async function walkUntil(test,target){
 let attempt=0
 try{
  while(attempt++<166){
   const r=await state()
   if(r.modal)throw Error('unexpected '+r.modal)
   if(test(r))return
   const to=target(r)
   await keys(toward(r,to))
   await wait(83)
  }
  throw Error('walking to '+JSON.stringify(target(await state())))
 }finally{await keys()}
}
async function toIsland(){
 const r=await state()
 if(r.run!=null)return
 if(!await page.evaluate(()=>app.p.known.includes(8))){
  await press('m',233);await click('tab:0');await click('dest:0:0');await click('go:0',1518)
  await walkUntil(q=>q.near?.type==='inn',()=>({x:-4.523,z:115.839}))
  await press('f',2172);await press('m',321)
  await click('window:inbox');await click('letter:harbor');await click('collect',439);await pic('boarding')
  await click('ferryTicket',1619)
 }else{
  await press('m',231);await click('tab:0');await click('dest:0:8');await click('go:8',1541)
 }
 if(!await page.evaluate(()=>app.p.side[17])){
  await press('p',239);await click('tab:1');await click('select:17');await click('track:17',429)
  await walkUntil(q=>q.near?.name==='铁鲸',q=>q.target||q.goal)
  await press('f',376);await pic('whaler');await click('side:17');await press('Escape',461)
  assert.equal(await page.evaluate(()=>app.c.track),17)
 }else{
  await press('m',244);await click('tab:1');await click('dest:1:7');await click('pos')
 }
 await walkUntil(q=>q.near?.name==='潮汐天仪',q=>q.target||q.goal)
 await pic('jetty');await press('f',358)
 assert.equal((await state()).modal,'gate')
 if(+process.env.GRADE>0)await click('hard:'+Number(process.env.GRADE))
 await click('enter',972)
 if(process.env.SIDEVIEW)await press('v',487)
 assert.equal((await state()).run,7)
 await pic('arrival')
}
async function collectIsland(){
 if(await page.evaluate(()=>app.p.side[17]&&!app.p.side[17].done)){
  await walkUntil(q=>q.near?.name==='铁鲸',q=>q.target||q.goal||{x:-133.565,z:29.276})
  await press('f',422);await click('side:17',278);await pic('thanks')
  assert.equal(await page.evaluate(()=>app.p.side[17].done),true);await press('Escape',521)
 }
 const info=await page.evaluate(()=>[app.p.bests[7],app.p.bag.concat(app.p.equip,app.p.safe||[]).filter(e=>e?.relic===8).map(x=>x.name),app.p.codex.wins.slice(18)])
 console.log('Observatory',JSON.stringify(info))
 assert.ok(info[0].score>0&&info[1].length>0&&info[2].every(n=>n>0))
}
async function trek(){
 let prev=-1,room='',stageWall=0,lastLog=-5,mark=-1,atkT=0,equipped=-1,mayDress=true,encounters=0,best=0,stall=0,check=-1
 const samples=[],marks=new Set(),profiling=!!process.env.TRACK
 const trail=[],moves=new Map()
 const rush=!!process.env.RUSH,charges=[]
 let rushAt=0,latest
 let throwAt=0
 const beginner={health:1,boss:1,contacts:0,taken:0,received:0,drinks:0,mp:0,dash:0,duration:0,showDown:0,fight:0}
 let prior=null
 while(!done&&wall()<(firstOnly?440:55*60)){
  let r=lastState=await state()
  if(rush&&r.rushing&&latest){
   latest.used=true;latest.hit||=!!r.rushHit;latest.combo=Math.max(latest.combo||0,r.combo||0)
  }
  if(firstOnly){
   const dt=prior?Math.max(0,r.t-prior.t):0
   if(r.run===0){
    beginner.health=Math.min(beginner.health,r.hp/r.max)
    beginner.contacts=Math.max(beginner.contacts,r.delivered||0);beginner.taken=Math.max(beginner.taken,r.suffered||0)
    if(r.boss){beginner.boss=Math.min(beginner.boss,r.hp/r.max);beginner.showDown+=dt}
    beginner.duration+=dt
    if(r.active)beginner.fight+=dt
   }
   if(prior?.lv===r.lv&&prior.hp>r.hp)beginner.received+=prior.hp-r.hp
   prior=r
   if(r.run==null&&r.records?.[0]&&r.main>=5){done=true;break}
  }
  if(profiling&&!r.modal&&!r.waiting){
   const a=r.action
   const prev=trail.at(-1)
   if(a!=null&&prev?.[10]!==a)moves.set(a,(moves.get(a)||0)+1)
   const rounded=v=>Number(v?.toFixed(3))||0
   trail.push([rounded(r.t),rounded(wall()),r.runFrames,r.main,r.run??-1,r.room??-1,r.lv,r.fps,rounded(r.lens),r.side?1:0,a??null,r.units.length,rounded(r.hp/r.max),r.combo??0,r.castView,...r.pos.map(rounded)])
  }
  if(process.env.MARKS){
   if(r.scroll.some(v=>Math.abs(v)>1))throw new Error("Root viewport scrolled: "+r.scroll.join(','))
   if(r.health&&r.health[0]>0){
    const [f,n,bar,count]=r.health
    let error=Math.abs(f*count-(n-1+bar*.01))
    if(error>.005)console.warn('health lag',r.health,error)
    samples.push({err:error,t:r.t,hp:r.health,id:r.run})
   }
   if(r.run!=null&&r.gradeUI&&!marks.has(r.run+r.gradeUI)){
    marks.add(r.run+r.gradeUI)
    if(r.run===0)await pic('rank-'+r.gradeUI)
   }
  }
  if(r.castView){
   let v=framingStats,[head,out,wind,feet,l]=r.castView
   v.total++;v.bossOut+=head;v.heroOut+=out;v.wind+=wind;v.windingOut+=head*wind
   v.bossFeet+=feet;v.heroDist+=l;v.veryFar+=+(l>12.3);v.fps+=r.fps;v.minFPS=Math.min(r.fps,v.minFPS)
  }
  if(partner>=0){
   assert.equal(r.partner,partner)
   if(r.alive){
    maxGap=Math.max(maxGap,r.gap);allyDistance+=r.gap;pairFrames++
    if(r.framed){
     frames.samples++
     if(r.gap<=7.1)frames.tightCount++
     r.framed.forEach((v,i)=>{
      if(v)frames.cropped[i]++
      if(v===2){frames.edge[i]++;if(r.gap<=7.1)frames.tight[i]++}
     })
    }
   }
  }
  if(errors.length)throw Error('Page errors '+errors.join(' '))
  if(prev!==r.main){
   prev=r.main;stageWall=wall();mark=-1;lastLog=wall();mayDress=true;stall=0
   report(r,'stage')
  }
  if(wall()-lastLog>=8){report(r);lastLog=wall()}
  if(wall()-stageWall>364){throw Error('Long stage '+r.stage)}
  if(r.waiting){await keys();await wait(194);continue}
  if(r.modal){await menu(r);mayDress=true;since=null;continue}
  if(r.main===47&&(!offshore||r.run==null&&r.records?.[7])){assert(r.job===job);done=true;break}
  if(r.ending){await keys();await wait(205);continue}
  if(r.place&&r.place!==room){
   room=r.place;report(r,'room');since=null
   if(!r.active){await keys();await pic('zone-'+r.run+'-'+room)}
  }
  if(!r.active&&mayDress&&(equipped!==r.serial||r.sp)&&(!r.react||!r.units.some(x=>x.aggro))){
   await equip(r);equipped=r.serial;mayDress=false;continue
  }
  if(!r.active&&!r.react&&r.run==null&&check!==r.main&&[4,6,13,19,25,32,38,43,44,45,46].includes(r.main)){
   if(process.env.DYE&&[6,25,44].includes(r.main)){
    await keys();await press('b',268)
    if((await state()).modal==='bag'){
     await click('atelier');await click('bolt:2:'+({6:1,25:3,44:4})[r.main]);await pic('weave-'+r.main)
     if(await locator('wear').isEnabled())await click('wear')
     else await click('close')
     await press('Escape',281)
    }
   }
   check=r.main;await exportSave('backup-'+r.main);continue
  }
  if(r.near&&((r.at&&['npc','relic','gate'].includes(r.near.type))||!r.active&&['spring','stash'].includes(r.near.type))){
   await keys()
   if(mark<0)await pic('arrive-'+r.main)
   await press('f',235)
   mark++;if(mark>17)throw Error('No interaction at '+r.near.name)
   continue
  }
  if(consumables&&r.hp<r.max*.57&&!r.pot){await press(r.cons[0]?'1':r.cons[4]?'5':'4');beginner.drinks++}
  if(consumables&&r.mp<24&&!r.mana&&r.cons[1]){await press('2');beginner.mp++}
  const foe=r.units.find(e=>r.active||(e.visible||e.d<1.19)&&(e.d<4.937||e.wanted&&e.d<13.21||e.aggro&&e.d<11.814))
  let tar=foe||r.target||r.goal
  const ranged=k===2||k===3
  let go=tar&&(!foe||foe.d>(ranged?5.962:k===4?2.137:k===1?1.506:1.877))
  let hold=foe&&foe.d<(ranged?10.043:k===4?2.966:k===1?2.31:2.781)
  if(go&&!hold){
   if(!since||r.t-since.t>1.733){
    if(since&&Math.hypot(r.pos[0]-since.x,r.pos[1]-since.z)<1.553){
     nudge++
     head=(nudge%3?1:-1)*Math.PI*(nudge%5===0?.756:.454)
     steer=r.t+(nudge%4?.598:1.061)
     report(r,'turn '+nudge+' towards '+JSON.stringify(tar))
     if(r.t-stall<4.2)overtime++;else overtime=0
     stall=r.t
     if(overtime>14)throw Error('Navigation stalled')
    }
    since={x:r.pos[0],z:r.pos[1],t:r.t}
   }
  }else since=null
  const threat=r.units.find(e=>(e.boss||e.elite)&&e.wind<.19&&e.wind>.047&&e.d<9.6)
  if(evade&&threat&&!r.dash&&r.inv<=.06){
   beginner.dash++
   await keys(toward(r,threat,Math.PI*.537));await press('Shift',162)
   atkT=r.t+.251;continue
  }
  if(rush&&foe&&r.t>=rushAt&&!r.dash&&!r.inv&&!r.air&&r.action==null&&foe.visible&&foe.d>3.7&&foe.d<6.16&&!threat){
   await keys(toward(r,foe))
   await press('Shift',64)
   await press('x')
   latest={t:r.t,stage:r.main,run:r.run??-1,distance:foe.d,who:foe.name}
   charges.push(latest)
   rushAt=r.t+2.119;atkT=r.t+.231
   await wait(100)
   continue
  }
  const steerKeys=go?toward(r,tar,r.t<steer?head:0):[]
  if(hold)steerKeys.push('x')
  await keys(steerKeys)
  if(!basic&&foe&&r.t>=atkT&&foe.d<(ranged?10.75:3.547)){
   const grab=process.env.THROWS&&r.t>throwAt&&r.grip<.079&&!r.near&&!foe.boss&&foe.d<1.686&&r.action!==-2
   if(grab){
    await press('f')
    throwAt=r.t+1.32
   }else for(let i of [5,4,2,0,1,3]){
    if(!r.skills[i]||r.cd[i]>.077||i===4&&r.focus<60||r.mp<[6,11,15,21,0,20][i])continue
    if(i===2&&r.units.filter(x=>x.d<7.12).length<2)continue
    await press('zeqrtg'[i]);break
   }
   atkT=r.t+.184
  }
  if(foe){
   const signature=r.run+'-'+(foe.boss?'boss'+foe.phase:'mob')+'-'+r.action
   if((foe.boss||r.combo>8||r.action===5)&&r.action>=0&&!clips.has(signature)){
    clips.add(signature);await pic('fight-'+signature);encounters++
   }
  }
  if(!r.active&&r.run!=null&&r.serial!==equipped)mayDress=true
  if(tar&&go&&best<r.peak)best=r.peak
  await wait(86)
 }
 await keys();let end=await state()
 if(rush){
  fs.writeFileSync(root+'/pursuits.json',JSON.stringify(charges))
  console.log('CHARGES',charges.length,charges.filter(e=>e.used).length,'used,',charges.filter(e=>e.hit).length,'hit')
 }
 report(end,'elapsed '+wall()+' captures '+encounters+' route adjustments '+nudge)
 if(firstOnly){
  const result={k,basic,evade,consumables,stem,wall:wall(),elapsed:end.t,lv:end.lv,peak:end.peak,deaths:end.deaths,kills:end.kills,cleared:!!end.records[0],...beginner}
  console.log('INTRO',JSON.stringify(result))
  fs.writeFileSync(root+'/intro.json',JSON.stringify(result,null,1))
  assert(result.cleared)
 }else{assert.equal(end.main,47);assert.equal(end.job,job);assert.equal(end.lv,18)}
 assert.equal(errors.length,0);assert.equal(done,true)
 if(process.env.MARKS){
  const counts=Array.from({length:8},(_,i)=>new Set(samples.filter(a=>a.id===i).map(a=>a.hp[1])).size)
  fs.writeFileSync(root+'/gauges.json',JSON.stringify(samples))
  console.log('healthLayers',samples.length,'for',counts.join(','),'largest error',Math.max(...samples.map(a=>a.err)),'ranks',Array.from(marks).join(','))
 }
 if(profiling){
  fs.writeFileSync(root+'/profile.json',JSON.stringify({columns:'played,wall,frames,main,run,room,level,fps,distance,side,action,near,health,combo,bossView,x,z,yaw'.split(','),moves:Object.fromEntries(moves),trail}))
  console.log('Scene profile',trail.length,'samples',JSON.stringify(Object.fromEntries(moves)))
 }
 if(offshore)await collectIsland()
 await exportSave('complete')
 console.log('Boss frame measurements',JSON.stringify(framingStats))
 if(partner>=0)console.log('Projections',JSON.stringify(frames))
 if(partner>=0)console.log('Formation',pairFrames,'samples, mean',(allyDistance/pairFrames).toFixed(2),'peak',maxGap.toFixed(2),'m')
 console.log('PASS keyboard',wall(),'wall seconds,',Math.round(end.t),'simulation seconds',end.kills,'kills',end.deaths,'deaths',end.peak,'peak',end.records)
}
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:35000})
 if(process.env.RESUME){
  await click('slots')
  let chooser=page.waitForEvent('filechooser');await click('import:0')
  await (await chooser).setFiles(process.env.RESUME);await wait(588);await click('slot:0')
 }else{
  await click('start',673);await click('class:'+k,532)
  if(process.env.DYE){
   await click('atelier');await click('bolt:0:2');await click('bolt:1:5');await click('wear')
   await page.locator('#nick').fill('银枫')
  }else await page.locator('#nick').fill('折风')
  await pic('new');await click(process.env.INN?'arrival':'begin')
  if(process.env.INN){
   await wait(2976)
   assert(await page.evaluate(()=>app.c.lodge&&app.c.nearest()?.key==='lia'&&!app.lens.side))
   await pic('suite')
   await click('desk:inbox');await pic('first-mail');await click('collect')
   await press('Escape',231);await press('y',279)
   await press('f',385);await pic('arrival-story')
   for(let j=0;j<4;j++)await press('f',219)
   if(await page.evaluate(()=>app.modal==='talk'))await press('1',274)
   assert(await page.evaluate(()=>app.p.main===1&&!app.modal))
   await wait(637)
   await keys(['s'])
   await page.waitForFunction(()=>!app.c.lodge,null,{timeout:8200}).finally(()=>keys())
   await wait(3012)
   await pic('step-out')
  }
 }
 await wait(814)
 if(partner>=0&&!process.env.RESUME){
  await press('F2',193)
  await click('invite:'+partner)
  await page.locator('#ally-name').fill(['行舟','夏棠','北辰','暮雪'][partner])
  await pic('choose-partner');await click('enlist',524)
  await pic('together')
 }
 if(process.env.POST&&!process.env.RESUME){
  await press('p',232);await click('window:mail')
  await page.locator('#mail-body').fill('信是我在榆铃村写的，背包里还有两块面包。\n一直想问，十八级以后的风，吹过来是什么味道？\n这回，就请你替我去看看吧。')
  await click('mail:put');await pic('letter')
  await press('Escape',180);await press('Escape',214)
 }
 if(offshore)await toIsland()
 await trek()
}catch(e){
 console.error('Last state:',JSON.stringify(lastState))
 try{await keys();await pic('failure');await exportSave('stopped')}catch{}
 throw e
}finally{await browser.close()}
