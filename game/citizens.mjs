// Render the actual villagers at a common light and angle. Also exercises
// pooled portrait maps and apparel from near the admission desk.
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'citizens',W=+process.env.W||600,H=+process.env.H||560
const {page,browser,errors,shot}=await openGame({width:W,height:H})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('begin');app.frozen=true
  for(let id of ['interface','overlay','notice'])document.getElementById(id).style.display='none'
  app.p.clock=11.13;app.p.main=47
  app.b.units.length=0;app.b.warp(0,120,3.14)
  app.warpTimer=0;app.fx.clear()
  const {b,team,view}=app
  const draw=team.paint.bind(team)
  window.photo=(id,mode)=>{
   const full=mode.startsWith('full'),close=mode.startsWith('face')
   const hands=mode.startsWith('hand')
   const radius=(full?2.816:close?.669:hands?.944:1.31)
   const cam=view.camera,r=team.npc.find(n=>n.def.look===id)
   const who=team.npc.indexOf(r)
   team.paint=(b,t,dt,camera)=>{
    draw(b,t,dt,camera,false)
    // An actor beyond the culling radius keeps its bind pose. Reapply the
    // same animation explicitly after bringing it to the portrait stage.
    personPose(r,t+who,mode.includes('talk'))
    team.rig.node.visible=team.rig.shade.visible=false
    for(let n of team.npc)n.node.visible=n.shade.visible=n===r
    r.node.rotation.y=+mode.split(':')[1]||-.13
    r.node.position.set(-.47,b.w.field(-.47,119.3),119.3)
    r.node.updateMatrix()
    if(mode.includes('blink'))r.main.uniforms.expression.value.x=1
    if(mode.includes('talk'))r.main.uniforms.expression.value.y=0
   }
   app.tm=(+mode.split(':')[2]||4.385)-who
   app.draw(0,0)
   const target=full?r.point(0):hands?r.point(1,id===14?-.111:-.036,.141,.263):close?r.point(2,0,.094,.058):r.point(1,0,.356,.06)
   cam.position.set(target.x,target.y+.059*radius,target.z+radius)
   cam.lookAt(target);cam.updateMatrixWorld()
   app.draw(0,0)
   return r.def.geo.attributes.position.count
  }
 })
 for(let id of (process.env.IDS||Array.from({length:24},(_,i)=>i).join(',')).split(',').map(Number)){
  for(let mode of (process.env.MODE||'face,full').split(',')){
   let n=await page.evaluate(a=>photo(...a),[id,mode])
   await shot(tag+'-'+mode.replaceAll(':','a')+'-'+String(id).padStart(2,'0'))
   console.log(id,n)
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
