import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const tag=process.argv[2]||'daylight'
const {page,browser,errors}=await openGame({width:+process.env.W||1920,height:+process.env.H||1080})
try{
 await page.waitForFunction(()=>window.ready)
 const qa=await page.evaluate(()=>{
  app.frozen=true;app.click('start');app.click('begin');app.close();app.hud.clear()
  app.warpTimer=0;app.tm=4.5;app.settings.quality=2;app.view.resize(2)
  const gl=app.view.renderer.getContext()
  let label=gl.getExtension('WEBGL_debug_renderer_info')
  const frame=new Uint8Array(4),points=[]
  window.marker=(x,z,yaw)=>{
   app.b.warp(x,z,Math.PI);app.lens.snap(yaw,5.621,.157);app.lens.step(app.b,0);app.c.populate()
  }
  window.bench=(gain,n)=>{
   window.gain=gain
   const step=()=>{
    app.tm+=1/60
    app.draw(1/60,1/60)
   }
   for(let i=0;i<5;i++)step()
   const flush=()=>gl.readPixels(21,21,1,1,gl.RGBA,gl.UNSIGNED_BYTE,frame)
   flush()
   const t=performance.now()
   for(let j=0;j<n;j++)step()
   flush()
   const mean=(performance.now()-t)/n
   const info=app.view.renderer.info.render
   return {mean:+mean.toFixed(3),calls:info.calls,tri:info.triangles,px:frame[1]}
  }
  return [gl.drawingBufferWidth,gl.drawingBufferHeight,label&&gl.getParameter(label.UNMASKED_RENDERER_WEBGL)]
 })
 console.log(qa)
 const data=[]
 for(let [x,z,angle] of [[1.3,99.2,.46],[-15.16,83.247,-1.94],[0,123.4,.14],[37.2,22,.343]]){
  await page.evaluate(p=>marker(...p),[x,z,angle])
  const seq=[0,1,1,0,1,0]
  let results=[]
  for(let scale of seq){
   const m=await page.evaluate(([s,n])=>bench(s,n),[scale,Number(process.env.N)||60])
   assert(m.tri>10000&&m.px>0)
   results.push([scale,m.mean,m.calls,m.tri])
  }
  let [off,on]=[0,1].map(i=>results.filter(q=>q[0]===i).map(q=>q[1]).sort((a,b)=>a-b)[1])
  console.log(x,z,off,'=>',on,'ms delta',((on/off-1)*100).toFixed(1)+'%',results[0].slice(2))
  data.push({x,z,angle,off,on,results})
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync('../testing/'+tag+'.json',JSON.stringify({qa,data}))
}finally{await browser.close()}

