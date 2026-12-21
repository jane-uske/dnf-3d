import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {browser,page,shot,errors}=await openGame({width:1420,height:820})
const tag=process.argv[2],rate=Number(process.env.RATE)||120
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(rate=>{
  app.frozen=true;app.click('start');app.click('class:4');app.twirl=0;app.settings.shake=0;app.tm=1.24
  window.animate=dt=>{app.tm+=dt;app.draw(dt,dt)}
  animate(0)
  let element=document.querySelector('.creation')
  element.style.display='none'
  window.start=(id,job)=>{
   app.endTrial()
   app.tryAttack(id,job)
   const s=app.trial
   if(!s)throw Error('no showcase for '+id)
   let mesh=null,verts=[]
   let time=0,index=0,pose=0
   const bound={head:4,chest:4,pole:4,floor:4,reach:0,hand:0,speed:0}
   let details={},rows=[],prev
   const min=(id,x,frame)=>{
    if(x<bound[id]){
     bound[id]=x
     details[id]=[frame,+(s.b.a.act?.t||0).toFixed(3)]
    }
   }
   const rig=app.team.rig
   rig.fresh=false
   const update=(dt,draw)=>{
    s.step(dt);time+=dt;app.tm+=dt
    let a=s.b.a,m=a.act
    if(draw)app.draw(dt,dt)
    else{
     s.camera(app.view.camera)
     app.team.paint(s.b,app.tm,dt,app.view.camera,true)
    }
    if(rig.def.geo!==mesh){
     mesh=rig.def.geo;verts=[]
     const {position:v,paint:c}=mesh.attributes
     for(let i=0;i<v.count;i++){
      let x=v.getX(i),y=v.getY(i),z=v.getZ(i)
      if(![x,y,z].every(Number.isFinite))throw Error('Bad vertex')
      if(c.getW(i)===23)verts.push([x,y,z])
     }
     if(!verts.length)throw Error('No hammer')
    }
    let top=rig.point(23,0,0,.693),neck=rig.point(2,0,.102,.018),chest=rig.point(1,0,.303,0)
    const origin=rig.point(21)
    if(![top.x,top.y,top.z].every(Number.isFinite))throw Error('Bad hammer pose')
    min('head',top.distanceTo(neck),pose)
    min('chest',top.distanceTo(chest),pose)
    for(let i=0;i<27;i++){
     const pt=rig.point(23,0,0,-.915+.058*i)
     min('pole',Math.min(pt.distanceTo(neck)+.041,pt.distanceTo(chest)),pose)
    }
    if(prev&&top.distanceTo(prev)>bound.speed){
     bound.speed=top.distanceTo(prev)
     details.speed=[pose,+(m?.t||0).toFixed(3)]
    }
    prev=top
    const q=rig.mats[23].elements
    let low=4
    for(let [x,y,z] of verts)low=Math.min(low,x*q[1]+y*q[5]+z*q[9]+q[13])
    min('floor',low,pose)
    bound.reach=Math.max(bound.reach,top.distanceTo(origin))
    const palm=rig.point(9,-.025,-.091)
    if(m&&m.next&&index<s.hits){
     const u=s.rival,headY=top.y-a.y-air(a)
     const pt={x:top.x-u.x,y:top.y-(u.y+air(u)+.69),z:top.z-u.z}
     rows.push({clip:m.hits[m.next-1].clip,frame:pose,time:+m.t.toFixed(3),miss:+Math.hypot(pt.x,pt.z).toFixed(3),height:+headY.toFixed(3),advance:+(Math.sin(a.yaw)*pt.x+Math.cos(a.yaw)*pt.z).toFixed(3),lateral:+(Math.cos(a.yaw)*pt.x-Math.sin(a.yaw)*pt.z).toFixed(3),vertical:+pt.y.toFixed(3),low:+low.toFixed(3),dist:+Math.hypot(u.x-a.x,u.z-a.z).toFixed(3),otherPalm:+palm.distanceTo(rig.point(23,0,0,-.305)).toFixed(3)})
     index=s.hits
     return 'hit'
    }
    return 'normal'
   }
   const air=a=>a.air||0
   window.advance=(count,draw,breakAtHit)=>{
    let hit=false
    for(let i=0;i<count&&time<4&&!s.endTime;i++){
     pose++
     if(update(1/rate,draw&&i%2===0)==='hit'&&breakAtHit){hit=true;break}
    }
    if(draw)app.draw(0,0)
    const result={id,job,hit,pose,score:s.hits,details,rows,done:!!s.endTime||time>=4}
    for(let key of Object.keys(bound))result[key]=+bound[key].toFixed(4)
    return result
   }
  }
 },rate)
 let results=[]
 for(let i of [-1,0,1,2,3,4,5,6]){
  await page.evaluate(i=>window.start(Math.min(i,5),Math.max(0,i-4)),i)
  let result
  do{
   result=await page.evaluate(draw=>window.advance(4*120,draw,draw),!!tag)
   if(tag&&result.hit)await shot(tag+(i+1)+'-'+result.score)
  }while(!result.done)
  results.push(result)
 }
 console.log(JSON.stringify(results))
 assert.deepEqual(results.map(r=>r.score),[3,1,3,4,1,6,8,5])
 for(let x of results){
  assert.ok(x.floor>-.018&&x.pole>.079&&x.head>.783,'clearance '+x.id)
  for(let r of x.rows){
   if(['sweep','backhand','anvil','peal','quarry','crater'].includes(r.clip))assert.ok(r.miss<.445,r.clip+' missed '+r.miss)
   if(['anvil','quarry','crater'].includes(r.clip))assert.ok(r.low<.078,r.clip+' too early')
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

