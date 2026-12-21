// Compare the actual framebuffer twice without advancing time or RNG between
// renders. Exercise both shadow and colour passes at the frustum's edge.
import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
import {newHero} from './src/book.js'
import {enemies} from './src/roster.js'
const {page,browser,shot,errors}=await openGame({width:712,height:400,seed:59471})
const tag=process.argv[2]||'frustum'
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:45000})
 await page.evaluate(saves=>{
  app.frozen=true;app.begin(saves[0]);app.close()
  app.warpTimer=0;app.p.clock=13.481;app.c.rain=0
  const v=app.view,r=v.renderer,gl=r.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const left=new Uint8Array(w*h*4),right=new Uint8Array(left.length)
  const control=new Uint8Array(left.length)
  const snap=dest=>{
   v.draw()
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,dest)
   return r.info.render.triangles
  }
  function check(rig){
   const s=rig.mesh.boundingSphere
   if(!s||!(s.radius>0)||s!==rig.ink.boundingSphere)throw Error('missing or invalid bound')
   const {position:p,paint:c}=rig.mesh.geometry.attributes
   const tmp=s.center.clone()
   let margin=Infinity
   for(let j=0;j<p.count;j++){
    tmp.fromBufferAttribute(p,j).applyMatrix4(rig.mats[(c.getW(j)+.01)|0])
    margin=Math.min(margin,s.radius-tmp.distanceTo(s.center))
   }
   if(!(margin>.008))throw Error('mesh escaped its pose bound '+margin)
   return p.count
  }
  window.batch=(group,size)=>{
   app.begin(saves[group%5]);app.close()
   const {team,b,lens:l}=app
   app.p.clock=group%2?11.453:19.398;app.settings.quality=2;app.apply()
   b.warp(0,98,Math.PI)
   app.warpTimer=0;app.fx.clear();app.hud.clear();app.hud.init()
   b.units.length=0
   let tests=0,vertices=0,total=0,kept=0,diffs=0,worst=0,frames=0,repeat=0
   for(let j=0;j<size;j++){
    const yaw=j*2.094+.596
    b.spawn(group*3+j,10,4.37*Math.sin(yaw),98+4.37*Math.cos(yaw),{phase:group%2,elite:j%2})
   }
   for(let turn=0;turn<3;turn++){
    for(let u of b.units)window.windUp(b,u)
    for(let j=0;j<8;j++){
     for(let u of b.units){
      u.act.t=j<3?u.act.wind*j/3:j===3?u.act.wind:u.act.wind+(u.act.duration-u.act.wind)*(j-3)*.221
      u.air=j===5?.8:0
     }
     const yaw=(turn*8+j)*Math.PI/12
     app.tm=73+turn+j/8
     l.snap(yaw,turn===0?3.17:5.624,j%2?.231:.046);l.step(b,.017)
     app.draw(.016,.016)
     const rigs=[team.rig,...team.actors.values(),...team.npc.filter(t=>t.node.visible)]
     for(let t of rigs){
      vertices+=check(t);tests++
      t.mesh.frustumCulled=t.ink.frustumCulled=false
     }
     total+=snap(left)
     snap(control)
     for(let t of rigs)t.mesh.frustumCulled=t.ink.frustumCulled=true
     kept+=snap(right)
     for(let i=0;i<left.length;i+=4){
      if(left[i]!==control[i]||left[i+1]!==control[i+1]||left[i+2]!==control[i+2])repeat++
      if(left[i]!==right[i]||left[i+1]!==right[i+1]||left[i+2]!==right[i+2]){
      diffs++
      worst=Math.max(worst,Math.abs(left[i]-right[i]),Math.abs(left[i+1]-right[i+1]),Math.abs(left[i+2]-right[i+2]))
     }
     }
     frames++
    }
   }
   return {group,size,tests,vertices,total,kept,diffs,worst,frames,repeat,samples:gl.getParameter(gl.SAMPLES),pixels:w*h*frames}
  }
 },Array.from({length:5},(_,k)=>newHero(k,'拾光')))
 const list=[]
 for(let i=0;i<enemies.length;i+=3){
  const q=await page.evaluate(([i,n])=>batch(i,n),[i/3,Math.min(3,enemies.length-i)])
  list.push(q)
  console.log(JSON.stringify(q));await shot(tag+q.group)
 }
 const sum=k=>list.reduce((v,q)=>v+q[k],0)
 console.log('SUMMARY',JSON.stringify(Object.fromEntries(['size','tests','vertices','frames','diffs','repeat','pixels','total','kept'].map(k=>[k,sum(k)]))))
 assert(sum('kept')<sum('total'))
 // Multisample resolves may differ even when rendering the identical state.
 // Compare with that paired control, and demand exact pixels without MSAA.
 if(list[0].samples>1){
  assert(sum('diffs')<sum('pixels')*.0008)
  assert(sum('diffs')<=sum('repeat')*1.7+12)
 }else assert.equal(sum('diffs'),0)
 assert.deepEqual(errors,[])
}finally{await browser.close()}

