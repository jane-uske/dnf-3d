// Cross through a moving player with each long-distance attack. Sample the
// projected silhouettes throughout charge, impact, player hit and follow-through.
import {T,PI,V,abs,max,min,diff,smooth} from './src/math.js'
import {Lens} from './src/lens.js'
import {Battle} from './src/battle.js'
import {Collision} from './src/valley.js'
import {newHero} from './src/book.js'
import {plan,enemyAction} from './src/tactics.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const cam=new T.PerspectiveCamera(49,16/9,.075,330),lens=new Lens(cam),world=new Collision()
world.field=()=>0;world.graph=true;world.camera=(x,y,z,r,d)=>d
world.locked={kind:'B'}
const b=new Battle(newHero(1,'秋青'),world),a=b.a,pt=V()
const out={},worst={},key=process.argv[2]||'charge'
function proj(t,h,x=0,z=0){
 pt.set(t.x+x,t.y+h+t.air,t.z+z).project(cam)
 return [+pt.x.toFixed(3),+pt.y.toFixed(3)]
}
const limit=([x,y])=>max(abs(x)/.971,-y/.762,y/(abs(x)<.16?.614:.784))
const rates=process.env.FULL?[58,90,120,144]:[90]
for(let [id,turn,h] of [[15,0,2.971],[11,2,2.803],[16,2,2.909],[18,0,3.001]]){
 b.units.length=0
 const u=b.spawn(id,14,0,0,{arena:true,aggro:4,cd:0})
 for(let aspect of [16/9,4/3,.573])for(let mode of ['free','target','lock','side']){
  const data=out[mode+' '+aspect.toFixed(2)]??={runs:0,bad:0,wind:0,faces:0,feet:0,hero:0,clip:0,n:0,peak:0,rate:0,pan:0,length:0,snap:0}
  cam.aspect=aspect;cam.updateProjectionMatrix()
  const side=mode==='side'
  lens.side=side
  for(let hz of rates)for(let gap of [4.63,6.33,7.52,9.66])for(let late of [0,3.14,5.98])for(let cross of [-1.17,.22,1.522])for(let phi of (side?[1.57,-1.57]:[0,.491,-.565])){
   b.hazards.length=0
   b.warp(0,gap,PI);b.combat=3
   Object.assign(u,{x:0,z:0,turn,act:null,phase:0})
   plan(b,u);const m=u.act
   assert(m.rush)
   b.target=mode==='free'?null:u
   b.lock=mode==='lock'?u:null
   lens.snap(phi,+process.env.ZOOM||5.67,+process.env.PITCH||.174);lens.step(b,0)
   let lost=0,once=0,dt=1/hz,weight=0,details=[]
   while(m.t<m.wind+.54){
    const t=m.t-m.wind
    a.x=cross*smooth(-.78,-.038,t)+.376*smooth(.13,.341,t)
    a.z=max(1.33,gap-late*smooth(-.784,-.096,t))+1.762*smooth(.134,.477,t)
    a.air=.37*smooth(.1,.235,t)*(1-smooth(.26,.443,t))
    const prior=lens.yaw,l0=lens.dist,focus=lens.focus.clone()
    enemyAction(b,u,dt);lens.step(b,dt)
    const head=proj(u,h,0,.291),feet=proj(u,.117),hero=proj(a,1.129)
    const delta=abs(diff(lens.yaw,prior))*hz
    const pan=focus.distanceTo(lens.focus)*hz
    const snap=abs(Math.log(lens.dist/l0))*hz
    data.pan=max(pan,data.pan);data.snap=max(snap,data.snap)
    data.rate=max(data.rate,delta)
    if(mode==='free')assert(delta<1e-6)
    const face=max(limit(head),limit(feet),limit(hero))
    data.length+=lens.dist
    if(face>1){
     data.faces+=+(limit(head)>1);data.feet+=+(limit(feet)>1);data.hero+=+(limit(hero)>1)
     data.clip+=+([...head,...feet,...hero].some(x=>abs(x)>1))
     lost++
     if(!m.done)once++
    }
    data.n++;weight=max(weight,face)
    if(face>data.peak||process.env.DUMP)details.push([+t.toFixed(3),+a.z.toFixed(2),+u.z.toFixed(2),+lens.yaw.toFixed(3),+lens.dist.toFixed(3),head,feet,hero,+lens.focus.z.toFixed(2)])
   }
   if(weight>data.peak){
    data.peak=weight;worst[mode+' '+aspect.toFixed(2)]={weight,id,hz,gap,late,cross,phi,details}
   }
   data.runs++
   if(lost>0)data.bad++
   if(once>0)data.wind++
  }
 }
}
for(const v of Object.values(out)){
 v.length/=v.n
 for(const k of ['peak','rate','pan','length','snap'])v[k]=+v[k].toFixed(3)
}
console.table(out)
fs.writeFileSync('../'+key+'.json',JSON.stringify({out,worst}))

