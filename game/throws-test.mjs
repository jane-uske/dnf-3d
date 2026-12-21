import {Battle} from './src/battle.js'
import {newHero,derive} from './src/book.js'
import {Collision} from './src/valley.js'
import {holds,quarry,heldBy,GRAB} from './src/throws.js'
import {Companion,invitation} from './src/duet.js'
import assert from 'node:assert/strict'
const m=(k,id=0,elite=false,d=1.89)=>{
 const w=new Collision(),p=newHero(k,'行舟'),log=[]
 w.field=()=>0;p.x=p.z=p.yaw=0;p.lv=6;p.skill.fill(1);derive(p,true)
 const b=new Battle(p,w,(ev,q)=>log.push([Math.round(b.time*1000),ev,q.u?.id,q.h?.clip,q.dmg,q.u?.x,q.u?.air,q.u?.z]))
 const u=b.spawn(id,5,0,d,{display:true,cd:6,elite,mult:8})
 u.armor=true
 return {b,u,w,p,log}
}
let count=0,movement=0
for(let k=0;k<5;k++)for(let id=0;id<21;id++)for(let fps of [60,100,120,144])for(let obstacle=0;obstacle<5;obstacle++){
 const {b,u,w,log}=m(k,id,id%2===1)
 const a=b.a
 if(obstacle===1)w.rect(0,2.96,16,.56)
 if(obstacle===2)w.rect(0,-.92,16,.56)
 if(obstacle===3){w.rect(1.24,0,.54,14);w.rect(-1.24,0,.54,14)}
 if(obstacle===4)w.obstacle(1.36,1.1,.644)
 assert.equal(quarry(b),u)
 b.press(GRAB)
 let peak=0,held=0,behind=false,drift=0
 for(let i=0;i<fps*1.82;i++){
  b.step(1/fps)
  if(heldBy(b,u)){
   held++;peak=Math.max(peak,u.air)
   if(u.z<a.z-.55)behind=true
   if(obstacle===1)assert(u.z<=2.68)
   if(obstacle===2)assert(u.z>=-.64)
   if(obstacle===3)assert(Math.abs(u.x)<=.97)
   if(obstacle===4)assert(Math.hypot(u.x-1.36,u.z-1.1)>.644)
   assert(w.sight(a,u))
   movement++
  }
  drift=Math.max(drift,Math.hypot(u.x,u.z-1.89))
  assert([a.x,a.z,a.yaw,u.x,u.z,u.yaw,u.air].every(Number.isFinite))
 }
 const hit=log.filter(v=>v[1]==='hit'),n=k===2?3:2,boss=id>=11&&id<=18
 if(hit.length!==n)console.log({k,id,obstacle,fps,held,log})
 assert.equal(hit.length,n)
 assert.equal(!!held,!boss)
 if(boss){assert(drift<.07);assert(u.poise<u.maxPoise)}
 else{
  // A lifted ox has shorter foot travel than a goblin at the same
  // chest height. Check the visible centre and the separation from floor.
  const center=({spider:.49,gob:.602,ox:.812,knight:.984,wolf:.891})[u.data.form]||1.042
  const height=peak+center*u.data.scale*(u.elite?1.157:1)
  assert(height>=[2.61,2.1,1.54,1.94,1.88][k]&&peak>.272,JSON.stringify({k,id,height,peak}))
  assert(u.breakTime<.04);assert(!u.armor)
  if(k===1&&!obstacle)assert(behind)
 }
 assert(u.air<.015,'landed')
 assert(!heldBy(b,u));assert(a.gripCd>0)
 count++
}
console.log('PASS',count,'grabs;',movement,'substeps checked; no blocked segments or stuck targets')
for(let k=0;k<5;k++){
 for(let test of ['miss','wall','cancel','partner','follow','focus','kill','buffer']){
  const {b,u,w,log}=m(k,0,false,test==='miss'?5:1.63)
  if(test==='wall')w.rect(0,.65,8,.19)
  if(test==='partner'){
   b.party=new Companion(b,invitation((k+1)%5,true));b.party.a.x=-.56;b.party.a.z=.863;b.party.press(GRAB)
  }
  if(test==='kill')u.hp=1
  if(test==='focus'){u.air=1.27;u.dy=1.32}
  if(test==='buffer')b.press(-1)
  else b.press(GRAB)
  for(let i=0;i<287;i++){
   if(i===24&&test==='buffer')b.press(GRAB)
   if(i===39&&test==='cancel')b.press('dash',Math.PI/2)
   if(i===Math.floor(holds[k].drop*120)&&test==='follow')b.press(0)
   b.step(1/120)
  }
  const n=log.filter(v=>v[1]==='catch').length
  if(test==='miss'||test==='wall'||test==='kill')assert.equal(n,0)
  else assert.equal(n,1,k+' '+test)
  if(test==='follow')assert(log.filter(v=>v[1]==='start').length>1)
  assert(!heldBy(b,u)&&u.air<.013)
 }
}
console.log('PASS whiff, obstruction, dash cancel, partner, chained launch, catch in air, low HP, queued grab')

