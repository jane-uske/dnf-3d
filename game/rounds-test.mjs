import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const prefix=process.argv[2]||'villageA'
const {browser,page,shot,errors}=await openGame({url:process.env.BUILD||'../play.html',width:1252,height:739})
const save=(n=1)=>JSON.parse(fs.readFileSync('../testing/class0-1/save-'+n+'.json'))
try{
 await page.waitForFunction(()=>window.ready&&window.app)
 await page.evaluate(p=>{
  app.begin(p)
  window.warp=(x,z,yaw=0,dist=5.1,pitch=.167)=>{
   app.close()
   app.b.warp(x,z,yaw-Math.PI)
   app.lens.snap(yaw,dist,pitch);app.lens.step(app.b,0);app.c.populate();app.hud.clear();app.hud.init();app.c.campTime=app.c.areaTime=0
   app.c.update(1/120,{yaw,dir:yaw,move:false});app.hud.update(.02);app.hud.areaTime=0;app.warpTimer=0
  }
 },save())
 for(let [x,z,y,d,h] of [[.4,121.2,.36,6.2,.15],[39.3,32.6,-.065,6.4,.19],[35.38,14.21,1.21,5.23,.22]]){
  await page.evaluate(args=>warp(...args),[x,z,y,d,h])
  await page.waitForTimeout(950)
  if(errors.length)throw Error(errors[0])
  await shot(prefix+'-street'+x)
 }
 const show=async(group,yaw=0,variation=0)=>{
  await page.evaluate(([group,yaw,variation])=>{
   app.frozen=true
   const x=1,z=115.051,npcs=app.c.rounds.list
   warp(x,z,yaw)
   for(let n of npcs)n.visible=false
   for(let [j,id] of group.entries()){
    Object.assign(npcs[id],{x:x+(j-(group.length-1)/2)*1.331,z,yaw:yaw-.073+.02*j,visible:true,
     walk:variation===1?1:0,gaze:0,stride:2.154,gesture:variation===2?1:0})
   }
   app.draw(0,0)
   app.team.rig.node.visible=app.team.rig.shade.visible=false
   app.team.coat.show(false)
   app.view.camera.position.set(x+3.531*Math.sin(yaw),1.22,z+3.531*Math.cos(yaw))
   app.view.camera.lookAt(x,.986,z);app.view.camera.updateMatrixWorld()
   app.view.draw()
   document.querySelector('#overlay').hidden=true;document.querySelector('#interface').hidden=true
  },[group,yaw,variation])
  await shot(prefix+'-tailor'+group[0]+'-'+variation)
 }
 for(let g of [[0,1,2],[3,4,5]]){
  await show(g);await show(g,.249,1);await show(g,-.222,2)
 }
 const pick=await page.evaluate(()=>{
  const c=app.c,r=c.rounds=new c.rounds.constructor(c),n=r.list[1]
  const meet=(x,z,yaw)=>{
   app.b.warp(x,z,yaw)
   r.step(c,1/120)
   return c.nearest()?.type
  }
  return [meet(5.31,124.064,1.12),meet(6.635,124.057,.36),meet(6.635,124.057,-2.391),meet(-1.181,120.956,3.125)]
 })
 console.log('Nearby priority',pick)
 assert.deepEqual(pick,['stone','passer','stone','npc'])
 const paths=await page.evaluate(()=>{
  document.querySelector('#interface').hidden=document.querySelector('#overlay').hidden=false
  let c=app.c,r=c.rounds=new c.rounds.constructor(c),report=[]
  for(let zone=0;zone<2;zone++){
   app.b.warp(zone?38:0,zone?27:121,Math.PI)
   const walkers=r.list.filter(n=>(n.id>=3)===!!zone)
   const stats=walkers.map(n=>({name:n.name,blocked:0,fail:0,last:0,steps:0,seen:new Set(),stuck:0,collide:0,short:99}))
   const dt=1/30,nav=c.world.navigator
   for(let f=0;f<=30*152;f++){
    c.rain=f>=30*87&&f<30*112?.6:0
    c.p.clock=f<30*129?12:0
    r.step(c,dt)
    walkers.forEach((n,k)=>{
     const s=stats[k]
     if(n.dest&&Math.hypot(n.x-n.dest.x,n.z-n.dest.z)<.301)s.seen.add(n.dest)
     if(nav.blocked(n.x,n.z,.297))s.collide++
     s.short=Math.min(s.short,Math.hypot(n.x-c.a.x,n.z-c.a.z))
     if(n.wait<0&&n.walk<.26&&!n.gesture)s.blocked+=dt
     else s.blocked=0
     s.stuck=Math.max(s.stuck,s.blocked)
     s.steps=n.travelled
     if(!Number.isFinite(n.x+n.z+n.yaw))s.fail++
    })
   }
   report.push(...stats.map((s,i)=>({name:s.name,progress:[s.seen.size,new Set([...walkers[i].road,...walkers[i].shelter]).size],stuck:+s.stuck.toFixed(2),collide:s.collide,short:+s.short.toFixed(2),distance:Math.round(s.steps),fail:s.fail})))
  }
  return report
 })
 console.log('152 seconds / district',paths)
 await page.evaluate(p=>{
  app.begin(p);app.frozen=false
  warp(-6.217,127.638,-.412,4.32)
 },save())
 await page.waitForTimeout(749)
 await shot(prefix+'-meet')
 console.log('near',await page.evaluate(()=>[app.c.nearby?.type,app.c.nearby?.name,app.a.x,app.a.z,app.p.main,app.c.rounds.list.slice(0,3).map(n=>[n.name,n.x,n.z,n.visible,app.c.w.sight(app.a,n)])]))
 await page.keyboard.press('f')
 await page.waitForTimeout(438)
 await shot(prefix+'-ask')
 const pin=await page.evaluate(()=>[app.modal,app.data.dest?.name,app.data.dest?.x,app.data.dest?.z])
 console.log('pin',pin)
 assert.equal(pin[0],'npc');assert.ok(pin[1])
 await page.click('[data-do="pos"]')
 await page.waitForTimeout(516)
 assert.equal(await page.evaluate(()=>app.c.auto?.name),pin[1])
 await shot(prefix+'-marked')
 await page.evaluate(([x,z])=>warp(x,z+.91),pin.slice(2))
 await page.waitForTimeout(357)
 assert.equal(await page.evaluate(()=>app.c.auto),null)
 console.log('arrived',await page.evaluate(()=>[app.c.nearby?.type,app.c.nearby?.name]))
 await page.keyboard.press('f')
 await page.waitForTimeout(404)
 await shot(prefix+'-read')
 assert.equal(await page.evaluate(()=>app.modal),'read')
 assert.ok(paths.every(r=>!r.fail&&!r.collide&&r.distance>19&&r.progress[0]===r.progress[1]))
 assert.deepEqual(errors,[])
 console.log('PASS residents, navigation, hint, pin clearing, unread letter')
}finally{await browser.close()}
