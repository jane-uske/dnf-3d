import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const stem=process.argv[2]||'thumb',audit=!!process.env.AUDIT
const w=+process.env.W||852,h=+process.env.H||393
const {browser,page,errors,shot}=await openGame({width:w,height:h,url:process.env.BUILD||'../play.html',mobile:true})
const wait=t=>page.waitForTimeout(t),snap=async(name,t=34)=>{await wait(t);await shot(stem+'-'+name)}
const btn=sel=>page.locator(sel).first()
const key=k=>'[data-do="'+k+'"]'
const tap=async(k,t=208)=>{await btn(key(k)).tap({timeout:3801});await wait(t)}
const session=await page.context().newCDPSession(page)
const tp=(id,x,y)=>({id,x,y,force:.87,radiusX:4,radiusY:4})
const middle=async (id,sel,dx=0,dy=0)=>{
 const b=await btn(sel).boundingBox()
 assert(b&&b.width>0&&b.height>0,'visible '+sel)
 return tp(id,b.x+b.width*(.5+dx),b.y+b.height*(.5+dy))
}
const send=async(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
const down=(...ev)=>send('Start',...ev)
const move=(...ev)=>send('Move',...ev)
const up=(...ev)=>send('End',...ev)
const evalJS=s=>page.evaluate(s),click=k=>tap(k,290),sync=()=>wait(108)
let active=null,hand=null,medicines=0
async function keys(v){
 if(v==='x'&&active==='attack')return
 if(typeof v==='number'&&active==='pad'){
  hand=await middle(11,'.pad',Math.sin(v)*.34,Math.cos(v)*.34)
  await move(hand);return
 }
 if(active)await up()
 active=hand=null
 if(v==='x'){
  hand=await middle(22,key('hit'));active='attack';await down(hand)
 }else if(typeof v==='number'){
  await down(await middle(11,'.pad'))
  active='pad';await keys(v)
 }
}
async function press(k){
 if(k==='y'){
  await tap('press:bag');await snap('bag');await tap('best');await tap('close');return
 }
 if(k==='n'){
  if((await state()).modal==='skills')return tap('close')
  await tap('press:skills');await snap('skills');return
 }
 if(k==='f'){
  const op={talk:'next',read:'read',gate:'enter',clear:'leave'}[(await state()).modal]
  if(op)return tap(op,124)
  await btn('#touch .t3').tap({timeout:2700});await wait(135);return
 }
 if(k==='2')return tap('reply:1')
 if(k==='3')return tap('press:return')
 const dose=k==='1'&&(await page.evaluate(()=>app.p.cons[0]))
 const cut=await middle(33,key('press:'+({q:2,z:0,e:1,1:'heal'}[k])))
 if(hand)await down(hand,cut)
 else await down(cut)
 await wait(43)
 if(hand)await up(cut)
 else await up()
 if(dose){const result=await page.evaluate(()=>[app.p.cons[0],app.a.healthCd,app.input.held.has('Tap')]);console.log('POTION',dose,'=>',result,active);assert.equal(result[0],dose-1);assert(result[1]>0);if(active==='attack')assert(result[2]);medicines++}
}
const state=()=>evalJS(`(()=>{
 let c=app.c,a=app.a,p=c.p,b=c.b,pin=c.waypoint
 let v=b.units.filter(t=>!t.death).map(u=>({n:u.data.name,x:u.x,z:u.z,d:Math.hypot(u.x-a.x,u.z-a.z),h:u.hp,alert:u.aggro,boss:u.data.boss})).sort((a,b)=>a.d-b.d)
 let h=c.run
 return {id:p.main,lv:p.lv,hp:Math.round(p.hp),max:p.stat.hp,x:a.x,z:a.z,yaw:app.lens.yaw,air:a.air,target:pin&&{name:pin.name,x:pin.x,z:pin.z},q:c.trackText,near:c.nearby?.name,run:h?.id,room:h?.current.name,act:h?.active,foes:v.filter(z=>z.d<23),k:p.kills,time:Math.round(p.played*10)*.1,modal:app.modal,cd:a.cd,heals:a.healthCd,combo:b.combo,fps:app.fps}
})()`)
const print=r=>console.log(r.time+'s',r.id,r.lv,r.hp,r.k,[r.x.toFixed(1),r.z.toFixed(1),r.yaw.toFixed(2)].join(','),r.q,r.near||'',r.room||'',r.modal||'',r.combo,r.fps)
function toward(r,t){return [Math.atan2(t.x-r.x,t.z-r.z)-r.yaw]}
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
async function fightUntil(fn,name,limit=44000){
 let end=performance.now()+limit,last=0,snaps=0,room='',boss=false
 while(performance.now()<end){
  let r=await state()
  if(!last||r.time-last>2){print(r);last=r.time}
  if(fn(r)){await keys();await sync();return}
  if(r.modal){console.log('modal',r.modal);throw Error('menu')}
  let m=r.foes[0],n=m?.d||99,fight=m&&(r.run!=null||m.alert||m.d<7.46)
  if(r.room&&room!==r.room){room=r.room;await snap(name+'-'+room)}
  if(m?.boss&&m.d<9&&!boss){boss=true;await snap(name+'boss')}
  if(r.hp<.91*r.max&&!r.heals)await press('1')
  if(fight&&n<2.79){
   await keys('x')
   if(r.lv>=3&&r.cd[2]<.1&&!m.boss)await press('q')
   else if(r.cd[0]<.08)await press('z')
   else if(r.lv>=2&&r.cd[1]<.1)await press('e')
   if((r.combo>=2&&snaps<2||r.combo>10&&snaps<3||boss&&snaps<6)&&r.combo>0){await snap(name+snaps);snaps++}
  }else await keys(...toward(r,fight?m:r.target))
  await wait(120)
 }
 throw Error('combat timeout')
}
try{
 await page.waitForFunction(()=>window.ready)
 await click('start')
 await snap('create')
 await click('begin');await wait(1258);await snap('start')
 await walkUntil(r=>r.near==='洛笺')
 await press('f');await snap('talk');await click('close');assert.equal((await state()).modal,'');await say('retalk')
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
 await fightUntil(r=>r.modal==='clear','raid',176000)
 await wait(277);await snap('clear')
 await click('prize:1');await wait(487);await snap('reward');await press('f')
 await wait(840);await press('3');await wait(996);await snap('home')
 let r=await state();print(r);assert.equal(r.id,6);assert(r.z>118,'return to village failed')
 await page.reload()
 await page.waitForFunction(()=>window.ready)
 await click('start');await wait(1350);await snap('restore');let restored=await state();print(restored)
 assert.equal(restored.id,r.id);assert.equal(restored.lv,r.lv);assert.equal(errors.length,0)
 console.log('PASS TOUCH ADVENTURE',medicines,'potions')
}catch(e){
 await keys();await snap('failure');console.error(e.message,await state());process.exitCode=1
}finally{await browser.close()}



