// Read back real depth-tested enemy pixels with and without foliage cut-outs.
// The chroma key exists only during the test and is discarded on close.
import {openGame} from './test.mjs'
import {camps} from './src/valley.js'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const {page,browser,errors}=await openGame({url:process.env.BUILD||'../play.html',width:+process.env.W||800,height:+process.env.H||450})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('class:2');app.click('begin');app.frozen=true;app.lens.side=true
  const {view,b}=app
  for(const q of b.units)q.retired=true
  app.warpTimer=0;app.hud.clear();app.draw(0,0)
  b.units=b.units.filter(u=>!u.retired)
  let u=b.spawn(0,1,0,90)
  b.target=u;b.combat=1.5;u.aggro=4.7
  b.a.z=94.22;app.draw(.016,.016)
  const r=app.team.actors.get(u)
  const mat=r.main,base=mat.fragmentShader
  mat.fragmentShader=base.replace('gl_FragColor=vec4(col,1.);','gl_FragColor=vec4(1.,0.,1.,1.);')
  mat.needsUpdate=true
  const gl=view.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const canvas=new Uint8Array(w*h*4)
  const shot=()=>{
   view.draw()
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,canvas)
   let n=0
   for(let i=0;i<canvas.length;i+=4)if(canvas[i]>235&&canvas[i+1]<24&&canvas[i+2]>235)n++
   return n
  }
  window.arrange=(x,z,yaw,ax,az,air=0)=>{
   if(!b.w.sight({x:ax,z:az,y:b.w.field(ax,az)},{x,z,y:b.w.field(x,z)}))return
   const angle=Math.atan2(x-ax,z-az)
   b.warp(ax,az,angle);b.a.inv=0;b.combat=1.6
   Object.assign(u,{x,z,y:b.w.field(x,z),air,yaw:angle+Math.PI,aggro:4.7})
   b.target=u
   app.lens.snap(yaw,5.6,.196);app.lens.auto=1;app.lens.step(b,0)
   r.fresh=true;app.draw(0,0)
   return 1
  }
  window.frame=(...pos)=>{
   if(!arrange(...pos))return null
   const p=r.point(2,0,.12,.02).project(view.camera)
   const {threat,flanker}=mat.uniforms
   const mask=threat.value.w
   if(!mask)throw Error('no cutaway')
   if(!Number.isFinite(p.x+p.y))throw Error('frustum invalid')
   const on=shot()
   threat.value.w=flanker.value.w=0
   const off=shot()
   b.w.root.visible=false
   const ref=shot()
   b.w.root.visible=true
   return {pos,on,off,ref,u:+p.x.toFixed(3),v:+p.y.toFixed(3)}
  }
  window.natural=(pos,active)=>{
   if(mat.fragmentShader!==base){mat.fragmentShader=base;mat.needsUpdate=true}
   arrange(...pos)
   if(!active)mat.uniforms.threat.value.w=mat.uniforms.flanker.value.w=0
   view.draw()
   return view.renderer.domElement.toDataURL('image/png').split(',')[1]
  }
 })
 const out=[]
 const N=Number(process.env.N)||10
 const points=[[1,90,1.64,-.72,94.23],[0,90,1.64,-.72,94.23]]
 for(const [id,i] of [0,1,2,3,6,10,12,16,20,24,27,29].entries()){
  if(!camps[i])continue
  const [x,z]=camps[i]
  for(let k=0;k<N;k++){
   const phi=.062+6.2831853*k/N+.232*id,l=3.3+(k%4)*1.74
   const dx=Math.cos(phi),dz=-Math.sin(phi)
   const dir=k%3===2?1:-1
   const u=x+.255*l*dx*dir,v=z+.255*l*dz*dir
   points.push([u,v,phi,u-l*dx*dir,v-l*dz*dir,k%3===2?1.04:0])
  }
 }
 for(let p of points){
  let x=await page.evaluate(p=>frame(...p),p)
  if(x)out.push(x)
 }
 let visible=out.filter(r=>r.ref>80),close=visible.filter(r=>r.off<.91*r.ref)
 let good=close.filter(r=>r.on>.92*r.ref)
 let missed=visible.filter(r=>r.on<.7*r.ref)
 let biggest=close.sort((a,b)=>(b.on-b.off)/b.ref-(a.on-a.off)/a.ref)
 const total=(key,group=visible)=>Math.round(10000*group.reduce((n,r)=>n+r[key],0)/group.reduce((n,r)=>n+r.ref,0))/100
 console.log({total:points.length,los:out.length,visible:visible.length,pre:total('off'),post:total('on'),blocked:close.length,clear:good.length,before:total('off',close),after:total('on',close),missed:missed.length,maxX:Math.max(...out.map(r=>Math.abs(r.u))),maxY:Math.max(...out.map(r=>Math.abs(r.v)))})
 console.log('closest',biggest[0],'missed',missed.slice(0,3))
 fs.writeFileSync('../testing/sight-'+(process.env.W||800)+'.json',JSON.stringify(out))
 for(let i=0;i<Math.min(3,biggest.length);i++)for(let active of [0,1]){
  let b64=await page.evaluate(([pos,k])=>natural(pos,k),[biggest[i].pos,active])
  fs.writeFileSync('../shots/aim-'+(process.env.W||800)+'-'+i+'-'+active+'.png',Buffer.from(b64,'base64'))
 }
 assert(visible.length>.6*out.length)
 assert(total('on')>=total('off'))
 assert(out.every(r=>Math.abs(r.u)<1&&Math.abs(r.v)<1))
 assert.equal(errors.length,0)
}finally{await browser.close()}
