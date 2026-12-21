import assert from 'node:assert/strict'
import {newHero,derive} from './src/book.js'
import {Battle} from './src/battle.js'
import {Collision} from './src/valley.js'
import {dashDistance,pursuits} from './src/rush.js'
import {GRAB} from './src/throws.js'
function stage(k,hz){
 const p=newHero(k,'出击'),w=new Collision(),moves=[],hits=[],trace=[]
 w.field=()=>0;p.x=p.yaw=p.z=0;p.skill.fill(1);p.lv=6;derive(p,true)
 const b=new Battle(p,w,(ev,q)=>{
  if(ev==='start')moves.push(q.m)
  if(ev==='swing')trace.push(q.h.clip)
  if(ev==='hit')hits.push(q)
 })
 const a=b.a
 const spawn=(x,z,id=0)=>b.spawn(id,8,x,z,{display:true,arena:true,cd:5,mult:22})
 const run=(ms,c={yaw:0,move:false,hold:false,dir:0})=>{for(let f=0;f<Math.round(hz*ms/1000);f++)b.step(1/hz,c)}
 return {b,w,a,p,moves,hits,spawn,run,trace}
}
let n=0,j=0
for(let k=0;k<5;k++)for(let fps of [30,60,90,120,144,240])for(let lag of [0,36,72,105,142,187,229,308]){
 for(let scene=0;scene<5;scene++){
  const {b,a,p,w,hits,spawn,moves,run}=stage(k,fps)
  const info=[k,fps,lag,scene].join('/')
  const target=scene===0?null:spawn(scene===2?.972:0,5.045)
  if(scene===3)w.rect(0,2.671,24,.406)
  if(scene===4)b.lock=spawn(0,-1.13)
  b.press('dash',0);run(lag);b.press(-1);run(748)
  assert.equal(moves.length,1,info)
  assert.equal(moves[0].name,pursuits[k].name,info)
  assert.equal(a.rushLeft,0)
  assert.equal(p.mp,p.stat.mp)
  assert.equal(a.act,null,info)
  assert(a.dashCd>0,info)
  assert(a.z>=0&&Math.abs(moves[0].yaw)<.34,info)
  assert(!a.armor&&a.inv===0,info)
  if(scene===0){
   assert(Math.abs(a.z-dashDistance-pursuits[k].extra)<.001,info+' '+a.z)
   assert.equal(hits.length,0)
  }else if(scene===3){
   assert(!hits.length&&a.z<2.26,info+' '+a.z)
  }else{
   assert(hits.length>0&&hits.every(q=>q.u===target),info)
   if(scene===1||scene===4)assert.equal(hits.length,k===2?2:1,info)
  }
  n++
 }
 const {b,spawn,run,moves,hits,trace}=stage(k,fps)
 spawn(0,5.113);b.press('dash',0);run(lag);b.press(-1)
 for(let i=0;i<fps*.898&&!hits.length;i++)b.step(1/fps)
 assert(hits[0]?.m.rush)
 b.press(0);run(904)
 assert.equal(moves[1]?.i,0)
 assert.equal(hits.at(-1).m.i,0)
 if(k===2)assert.equal(trace.join(','),'skid,salvo,flare')
 j++
}
for(let k=0;k<5;k++){
 for(const which of ['hold','jump','cancel','late','previous','hurt','air','skill']){
  const {b,a,run,moves}=stage(k,120)
  if(which==='air'){b.press('jump');run(113)}
  if(which==='previous')b.press(-1)
  b.press('dash',0)
  if(which==='hold')run(410,{move:false,yaw:0,dir:0,hold:true})
  else if(which==='late')run(417)
  else if(which==='jump'){run(163);b.press('jump');run(17)}
  else if(which==='skill'){run(168);b.press(0);run(135)}
  else if(which==='cancel'){run(38);b.cancel()}
  else if(which==='hurt'){
   run(313);b.take({source:{lv:1,x:0,z:2},dmg:1,push:1})
   assert(!a.rushLeft)
  }else run(93)
  if(which!=='previous')b.press(-1)
  run(684)
  assert(!moves.some(m=>m.rush),[k,which].join('/'))
 }
 for(let f of [GRAB,-1,1]){
  const {b,moves,run,spawn,hits}=stage(k,120)
  spawn(0,5.18);b.press('dash',0);run(52);b.press(-1)
  for(let i=0;i<100&&!hits.length;i++)b.step(1/120)
  b.press(f);run(827)
  if(f===GRAB)assert(b.a.gripCd>0,'No throw '+k)
  else assert.equal(moves[1]?.i,f,'No follow up '+k+' '+f)
 }
}
console.log('PASS',n,'rush cases,',j,'links. 5 heroes, 30 to 240 Hz. Walls, missed hits, lock, held button, recovery, air, stun, grab, normals and skills.')

