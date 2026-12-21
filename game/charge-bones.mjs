import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mark=process.argv[2]||'charge-check'
const {page,browser,errors}=await openGame({width:1280,height:720})
try{
 await page.waitForFunction(()=>window.ready)
 const results=await page.evaluate(save=>{
  app.frozen=true
  app.begin(save)
  const b=app.b,a=b.a,s=app.lens,w=app.c.w,cam=s.camera
  w.field=()=>0;w.camera=(x,y,z,r,l)=>l;w.ray=()=>1
  const pt=cam.position.clone()
  const output={},record={}
  function ease(a,b,t){const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
  function limit(v){return Math.max(Math.abs(v.x)/.971,v.y/(Math.abs(v.x)<.16?.614:.784),-v.y/.762)}
  const dt=1/90
  for(let [id,turn] of [[15,0],[11,2],[16,2],[18,0]]){
   b.units.length=0;app.team.clear()
   const u=b.spawn(id,16,0,0,{arena:true,aggro:4,cd:0})
   for(let aspect of [16/9,4/3,.573])for(let mode of ['free','target','lock','side']){
    cam.aspect=aspect;cam.updateProjectionMatrix()
    s.side=mode==='side'
    const key=u.data.name+' '+mode
    const o=output[key]??={runs:0,n:0,bad:0,face:0,feet:0,hero:0,clip:0,worst:0}
    for(let gap of [5.99,7.52,9.28])for(let early of [0,4.56,6.08])for(let cross of [-1.053,.46,1.374])for(let phi of s.side?[-1.57,1.57]:[-.46,.03,.57]){
     b.hazards.length=0;b.warp(0,gap,Math.PI)
     b.combat=3
     Object.assign(u,{x:0,z:0,y:0,turn,act:null,phase:0})
     windUp(b,u)
     const m=u.act
     b.target=mode==='free'?null:u;b.lock=mode==='lock'?u:null
     s.snap(phi,5.67,.174)
     s.step(b,0)
     let lost=false
     while(m.t<m.wind+.513){
      const t=m.t-m.wind
      a.x=cross*ease(-.78,-.038,t)+.376*ease(.13,.341,t)
      a.z=Math.max(1.33,gap-early*ease(-.784,-.096,t))+1.762*ease(.134,.477,t)
      a.air=.37*ease(.1,.235,t)*(1-ease(.26,.443,t))
      advanceEnemy(b,u,dt);s.step(b,dt)
      if(t<-.135&&m.t%.112>dt)continue
      app.team.paint(b,m.t,dt,cam,true,null)
      const enemy=app.team.actors.get(u)
      const face=enemy.point(2,0,.176).project(cam)
      const pl=app.team.rig.point(1,0,.111).project(cam)
      const feet=pt.set(u.x,u.y+.117,u.z).project(cam)
      const span=Math.max(limit(face),limit(pl),limit(feet))
      if(span>o.worst){
       o.worst=span
       record[key]={gap,early,cross,phi,t,aspect,yaw:s.yaw,dist:s.dist,
        face:face.toArray(),feet:feet.toArray(),hero:pl.toArray(),u:[u.x,u.z],a:[a.x,a.z]}
      }
      o.n++
      if(span>1){
       o.face+=+(limit(face)>1);o.feet+=+(limit(feet)>1);o.hero+=+(limit(pl)>1)
       o.clip+=+([face,pl,feet].some(v=>Math.abs(v.x)>1||Math.abs(v.y)>1||v.z>1))
       lost=true
      }
     }
     o.runs++
     if(lost)o.bad++
    }
   }
  }
  for(const r of Object.values(output))r.worst=+r.worst.toFixed(4)
  return {output,record}
 },JSON.parse(fs.readFileSync('../testing/path1/complete.json','utf8')).file)
 fs.writeFileSync('../'+mark+'.json',JSON.stringify(results))
 console.table(results.output)
 assert.deepEqual(errors,[])
 if(!process.env.BASELINE)assert(Object.values(results.output).every(v=>v.bad===0))
}finally{await browser.close()}

