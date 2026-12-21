import {openGame} from './test.mjs'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const {page,browser,errors}=await openGame({width:1440,height:810,seed:83629})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:40000})
 const hero=JSON.parse(readFileSync('../testing/class0-1/save-2.json'))
 await page.evaluate(p=>{
  app.frozen=true;app.begin(p);app.close();app.p.clock=10.69;app.c.rain=0
  app.warpTimer=0;app.fx.clear()
 },hero)
 for(let [x,z,yaw] of [[-.5,97.3,0],[-22.86,99.76,2.47],[-14.11,81.46,1.21],[.1,119.3,3.411],[40.76,17.33,1.143]]){
  await page.evaluate(([x,z,yaw])=>{
   const v=app.view,world=app.world,r=v.renderer,b=app.b,l=app.lens
   b.warp(x,z,yaw-Math.PI);app.c.populate()
   app.hud.clear();app.hud.init();app.tm=104.41
   l.snap(yaw,5.59,.176);l.step(b,.016);app.draw(.016,.016)
   const draws=[],buffer=r.renderBufferDirect
   r.renderBufferDirect=function(cam,scene,geo,mat,m){
    const last=r.info.render.triangles
    buffer.apply(r,arguments)
    const n=r.info.render.triangles-last
    const item=world.groups.find(t=>t.m===m),sp=m.boundingSphere||geo.boundingSphere
    let type=Object.keys(world.mats).find(a=>world.mats[a]===m.material)||Object.keys(m.material.defines||{}).join('|')||'other'
    if(m.isInstancedMesh)type+='-instance'
    if(cam!==v.camera)type='shadow-'+type
    if(n)draws.push([n,type,item&&[item.x,item.z,item.near,item.far],sp&&Math.round(sp.radius)])
   }
   app.draw(.016,.016)
   r.renderBufferDirect=buffer
   const totals={}
   for(let [n,t] of draws)totals[t]=(totals[t]||0)+n
   console.log(JSON.stringify([x,z,Object.entries(totals).sort((a,b)=>b[1]-a[1]).slice(0,12),draws.sort((a,b)=>b[0]-a[0]).slice(0,8)]))
  },[x,z,yaw])
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

