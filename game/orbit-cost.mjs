// The same orbit from a deterministic save, with a single pixel read back
// after each batch. Include scene and UI preparation and the full GPU cost.
// The pace of frame presentation is covered separately by the keyboard trek.
import {openGame} from './test.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {browser,page,errors}=await openGame({width:1440,height:810,seed:83629})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:40000})
 const hero=JSON.parse(readFileSync('../testing/class0-1/save-2.json'))
 await page.evaluate(p=>{
  app.frozen=true;app.begin(p);app.close();app.p.clock=10.69;app.c.rain=0
  app.warpTimer=0;app.fx.clear()
 },hero)
 for(let quality of [2,0])for(let [x,z,s] of [[-.5,97.3,0],[-22.86,99.76,2.47],[-14.11,81.46,1.21],[.1,119.3,3.411]]){
  let info=await page.evaluate(([quality,x,z,yaw])=>{
   const l=app.lens,b=app.b,v=app.view,r=v.renderer,gl=r.getContext()
   app.settings.quality=quality;app.settings.assist=false;app.apply()
   b.warp(x,z,yaw-Math.PI);app.c.populate()
   app.hud.clear();app.hud.init();app.tm=104.41
   l.snap(yaw,5.59,.176);l.step(b,.01)
   const dest=new Uint8Array(4),sync=()=>gl.readPixels(32,32,1,1,gl.RGBA,gl.UNSIGNED_BYTE,dest)
   let triangles=0,calls=0,deltas=[]
   for(let k=-1;k<8;k++){
    const start=performance.now()
    for(let i=0;i<20;i++){
     app.tm+=.015
     l.snap(yaw+.694*Math.sin((k*20+i)*Math.PI/80),5.59,.176);l.step(b,.016)
     app.draw(.016,.016)
     if(k>=0){triangles+=r.info.render.triangles;calls+=r.info.render.calls}
    }
    sync()
    if(k>=0)deltas.push(+((performance.now()-start)/20).toFixed(3))
   }
   return {quality,x,z,samples:gl.getParameter(gl.SAMPLES),triangles:Math.round(triangles/160),calls:Math.round(calls/160),mean:+(deltas.reduce((a,b)=>a+b)/deltas.length).toFixed(3),deltas}
  },[quality,x,z,s])
  console.log(JSON.stringify(info))
  assert(info.calls>0)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

