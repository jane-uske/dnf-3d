import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'canticle'
const {page,browser,shot,errors}=await openGame({width:+process.env.W||976,height:+process.env.H||589})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.frozen=true;app.click('start');app.click('begin')
  for(let id of ['interface','overlay','notice'])document.getElementById(id).style.display='none'
  app.p.clock=13.5;app.c.populate=()=>{}
  const audio=app.audio.on.bind(app.audio)
  app.audio.on=(key,q,...a)=>{
   if(['windup','enemyAttack'].includes(key))log.events.push({key,time:q.u.act.t})
   audio(key,q,...a)
  }
  window.caster=(id,record,elite)=>{
   const b=app.b
   app.team.clear();b.units=[];b.hazards=[];b.warp(-13.1,87.87,Math.PI)
   b.spawn(id,8,-13.1,80,{arena:true,yaw:0,elite})
   const u=b.units[0]
   u.seed=.52;u.cd=99;u.aggro=10
   window.attacker=u;window.record=record
   window.log={dots:[],events:[]}
   app.warpTimer=0;app.fx.clear();app.tm=3.1;app.draw(0,0)
   windUp(b,u)
  }
  window.cast=(frame,fps,side)=>{
   let {b,view}=app,cam=view.camera,u=attacker
   let prev=log.dots.length,T=1/fps,h=Math.ceil(120/fps)
   for(let i=prev;i<frame;i++){
    let dt=0
    for(let j=0;j<h;j++)dt+=app.simulate(T/h,{move:false,hold:false,dir:0,yaw:0})
    cam.position.set(u.x+Math.sin(side)*3.251,u.y+1.464,u.z+.438+Math.cos(side)*3.251)
    cam.lookAt(u.x,u.y+1.077,u.z+.381);cam.updateMatrixWorld()
    const original=view.draw
    if(!record||i<frame-1)view.draw=()=>{}
    app.draw(dt,T);view.draw=original
    const r=app.team.actors.get(u),t=u.act?u.act.t-u.act.wind:1
    const ring=r.point(22,0,-.307,0),grip=r.point(22)
    const place=v=>[v.x-u.x,v.y-u.y,v.z-u.z].map(a=>Number(a.toFixed(4)))
    log.dots.push({t,ring:place(ring),hand:place(grip),angle:grip.y-ring.y,staff:place(r.point(21,0,0,.865)),live:b.hazards.filter(x=>x.fire).length})
   }
  }
 })
 for(const id of (process.env.IDS||'9,5').split(',').map(Number))for(const fps of [30,60,120]){
  const snaps=fps===120
  await page.evaluate(([id,snaps])=>caster(id,snaps,!snaps),[id,snaps])
  const cuts=snaps?[[1,-.29],[22,-.49],[44,-.27],[58,.197],[67,.348],[74,.269],[78,.649],[83,1.162],[96,1.511],[102,.042],[111,-.398],[125,.619],[144,.381]]:[[Math.round(fps*1.329),-.649]]
  for(let [n,a] of cuts){
   await page.evaluate(([n,fps,a])=>cast(n,fps,a),[n,fps,a])
   if(snaps)await shot(tag+'-'+id+'-'+String(n).padStart(3,'0'))
  }
  const log=await page.evaluate(()=>window.log)
  const peak=Math.max(...log.dots.map(v=>v.hand[1])),offset=Math.min(...log.dots.map(v=>v.angle))
  const early=log.dots.find(v=>v.hand[1]>log.dots[0].hand[1]+.23)
  const first=log.dots.find(v=>v.live)
  console.log(id,fps,'peak',peak,'offset',offset.toFixed(3),'warning',early?.t.toFixed(3),'release',first?.t.toFixed(3),log.events)
  if([5,9].includes(id)){
   assert.equal(first.live,id===9?3:1)
   assert.equal(log.events.length,2)
   assert(first.t>=0&&first.t<1/fps+.002)
   assert(Math.abs(log.events[1].time-.629)<.01)
   if(id===9){assert(early.t<-.254);assert(offset>.11)}
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

