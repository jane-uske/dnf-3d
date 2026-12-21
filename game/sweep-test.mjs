import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'sweep'
const {page,browser,errors,shot}=await openGame({width:1016,height:618})
let data=[]
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.frozen=true;app.click('start');app.click('begin')
  for(let id of ['interface','overlay','notice'])document.getElementById(id).style.display='none'
  app.c.populate=()=>{}
  app.p.clock=10.67;app.tm=3.12
  const draw=app.view.draw,fx=app.fx
  const base=fx.g.quad
  fx.g.quad=function(a,b,c,d,col,outer,inner,...args){
   if((col===window.bladeCol||col===0x99d5ff)&&inner===0&&a.y>-.041&&b.y>-.041){
    const span=a.distanceTo(d)
    segments.push([span,a.distanceTo(b),d.distanceTo(c),outer])
   }
   return base.call(this,a,b,c,d,col,outer,inner,...args)
  }
  window.startRun=(who,fps)=>{
   const b=app.b
   app.team.clear();b.units=[];b.hazards=[];b.warp(-13.1,85.2,Math.PI)
   b.a.act=null;b.a.cd.fill?.(0)
   if(who>=0){
    b.spawn(who,7,-13.1,80,{arena:true,yaw:0,display:true})
    const u=window.attacker=b.units[0]
    u.seed=.38;u.turn=0;u.cd=99;u.aggro=10
    window.bladeCol=u.data.col;windUp(b,u)
    window.motion=u.act
   }else{
    window.attacker=b.a;b.queue.length=0;b.a.walk=0;b.a.lock=null;b.a.chain=0
    b.a.yaw=Math.PI
    b.press(-1,Math.PI)
    b.step(1/240,{move:false,dir:0,yaw:Math.PI,hold:false})
    window.motion=b.a.act
    window.bladeCol=0x99d5ff
   }
   window.steps=[];window.segments=[]
   app.warpTimer=0;app.fx.clear()
   app.view.draw=()=>{}
   app.tm=3.12;app.draw(0,0)
   let beat=who<0?motion?.first:motion.wind
   if(beat==null)throw Error('motion '+who)
   return beat
  }
  window.cut=(frames,fps,capture)=>{
   let {b,view}=app,u=attacker
   const dt=1/fps,cam=view.camera,player=u===b.a
   for(let i=steps.length;i<frames;i++){
    window.segments=[]
    const n=Math.ceil(120/fps)
    for(let j=0;j<n;j++){
     if(player)b.step(dt/n,{move:false,dir:0,yaw:Math.PI,hold:false})
     else if(u.act)advanceEnemy(b,u,dt/n)
    }
    app.tm+=dt
    let radius=(player?4.581:u.data.boss?7.167:4.881)
    cam.position.set(u.x-.58*radius,u.y+radius*.56,u.z+radius*(player?-.78:.787))
    cam.lookAt(u.x,u.y+radius*.193,u.z+(player?-.47:.612));cam.updateMatrixWorld()
    app.view.draw=capture&&i===frames-1?draw:()=>{}
    app.draw(dt,dt)
    const tr=player?app.fx.trail:motion.trace
    const tip=tr?.at(-1)?.tip||tr?.at(-1)?.end
    const r=player?app.team.rig:app.team.actors.get(u)
    const end=r.point(21,0,0,1.298)
    steps.push({t:motion.t-(player?motion.first:motion.wind),end:end.toArray(),tip:tip?.toArray(),segments:segments.slice(),verts:app.fx.f.geo.drawRange.count})
   }
  }
 })
 const ids=(process.env.IDS||'0,2,6,10,11,16,17').split(',').map(Number)
 for(const id of ids)for(const fps of [20,30,60,120]){
  const beat=await page.evaluate(([id,fps])=>startRun(id,fps),[id,fps])
  const capture=fps===+(process.env.FPS||30)&&!process.env.NOIMG
  for(const point of capture?[-.061,.01,.079,...id===16?[.422]:[],.59]:[.59]){
   const stop=Math.ceil(fps*(beat+point))
   await page.evaluate(([stop,fps,capture])=>cut(stop,fps,capture),[stop,fps,capture&&point<.59])
   if(capture&&point<.59)await shot(tag+'-'+String(id).padStart(2,'0')+'-'+String(stop).padStart(3,'0'))
  }
  const log=await page.evaluate(()=>steps)
  let peak=0,speed=0,worst=0,off=0,lost=0,frames=0,segments=0
  for(let i=1;i<log.length;i++){
   const u=log[i],v=log[i-1]
   if(!u.tip||!v.tip||Math.abs(u.t)>.123&&!(id===16&&Math.abs(u.t-.427)<.088))continue
   const length=(x,y)=>Math.hypot(...x.map((v,i)=>v-y[i]))
   const drift=length(u.tip,v.tip)
   peak=Math.max(peak,u.verts);frames++
   if(drift*fps>speed){speed=drift*fps;worst=u.t}
   off=Math.max(off,...u.segments.map(s=>s[0]))
   if(drift*fps>8&&!u.segments.length)lost++
   segments+=u.segments.length
  }
  const summary={id,fps,peak,speed:+speed.toFixed(3),worst:+worst.toFixed(3),frames,lost,off:+off.toFixed(3),segments}
  if(id===16){
   summary.offset=[0,.427].map(t=>{
    const points=log.filter(x=>x.tip&&Math.abs(x.t-t)<.146)
    let j=points.findIndex((x,i)=>i>0&&(x.tip[0]+13.1)*(points[i-1].tip[0]+13.1)<0)
    assert(j>0)
    const a=points[j-1],b=points[j]
    return +(1000*(a.t+(b.t-a.t)*(a.tip[0]+13.1)/(a.tip[0]-b.tip[0])-t)).toFixed(2)
   })
  }
  data.push({summary,log})
  console.log(Object.values(summary).join(' '))
 }
 fs.writeFileSync('../testing/'+tag+'.json',JSON.stringify(data))
 if(!process.env.REPORT)for(let {summary:r} of data){
  assert(r.frames>0&&r.lost===0&&r.segments>0&&r.peak<60000,JSON.stringify(r))
  assert(r.off<.376,JSON.stringify(r))
  if(r.offset)assert(r.offset.every(v=>Math.abs(v)<6),JSON.stringify(r))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
