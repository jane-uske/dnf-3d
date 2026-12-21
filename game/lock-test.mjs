import {openGame} from './test.mjs'
import {newHero} from './src/book.js'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'tracking'
const {page,browser,errors,shot}=await openGame({width:1280,height:720})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:35000})
 const results=[]
 for(const k of [0,1,2,3,4]){
  await page.evaluate(p=>{
   app.frozen=true;app.begin(p);app.close()
   const A=app,{a,b,lens,hud}=A
   b.units.length=0;A.warpTimer=0
   b.warp(.681,92.284,Math.PI)
   A.fx.clear();hud.clear();hud.init();hud.areaTime=0
   lens.side=false;lens.follow=true
   window.setup=(id,d,angle=0,mode='lock')=>{
    A.team.clear();b.units.length=0;b.warp(.681,92.284,Math.PI)
    const u=b.spawn(id,6,a.x,a.z-d,{display:true,yaw:0,mult:7})
    a.ready=1;b.combat=5.1
    lens.snap(angle,5.71,.211);lens.follow=mode!=='off';lens.step(b,0)
    b.target=u
    if(mode!=='free')b.toggleLock()
    if(mode==='manual')lens.orbit(-38,11)
    const original=lens.yaw,dt=1/120
    for(let n=0;n<176;n++)lens.step(b,dt)
    const cam=lens.camera
    const project=(e,h)=>lens.focus.clone().set(e.x,e.y+h,e.z).project(cam)
    let size=Math.abs(project(a,1.89).y-project(a,.04).y)*360
    let x=project(u,1.14*u.data.scale),h=project(a,1.412)
    const dx=Math.abs(x.x-h.x)*640
    A.input.held.add('KeyW');const aim=A.input.read().dir;A.input.held.delete('KeyW')
    return {k:p.k,id,d,angle,mode,yaw:lens.yaw,original,x:x.x,y:x.y,dx,ratio:dx/size,aim:Math.atan2(Math.sin(aim-Math.PI),Math.cos(aim-Math.PI))}
   }
   window.renderPair=()=>{
    for(let i=0;i<8;i++)A.draw(.016,.016)
   }
  },newHero(k,'行舟'))
  for(let [id,d] of [[0,1.28],[2,2.33],[6,1.843]]){
   await page.evaluate(([id,d])=>{setup(id,d);renderPair()},[id,d])
   await shot(tag+'-'+k+'-'+id)
  }
  await page.evaluate(()=>{setup(0,1.28,-.24);renderPair()})
  await shot(tag+'-'+k+'-left')
  let report=await page.evaluate(()=>{
   const log=[]
   for(let d of [.93,1.28,1.744,2.97,4.55,6.38])for(let id of [0,1,2,4,6])for(let yaw of [0,.352,-.493]){
    log.push(setup(id,d,yaw))
   }
   for(let mode of ['manual','free','off'])log.push(setup(0,1.5,.264,mode))
   return log
  })
  results.push(...report)
 }
 const near=results.filter(q=>q.mode==='lock'&&q.d<3)
 const ratio=near.map(q=>q.ratio),excess=near.filter(q=>Math.abs(q.x)>.745||Math.abs(q.y)>.71)
 const summary={count:results.length,near:near.length,min:Math.min(...ratio),mean:ratio.reduce((s,r)=>s+r,0)/near.length,out:excess.length,miss:Math.max(...near.map(q=>Math.abs(q.aim)))}
 console.log(tag,summary)
 assert.deepEqual(errors,[])
 for(let q of results){
  if(q.mode==='lock'){
   assert(Math.abs(q.yaw)<.671,JSON.stringify(q))
   assert(Math.abs(q.aim)<.023,JSON.stringify(q))
   if(q.d>6)assert(Math.abs(q.yaw)<.005)
  }else assert.equal(q.yaw,q.original)
 }
 if(!process.env.BASELINE)assert(summary.min>.185&&summary.mean>.284)
}finally{await browser.close()}
