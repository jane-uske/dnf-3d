import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import {newHero} from './src/book.js'
import {height} from './src/valley.js'
const {page,browser,errors,shot}=await openGame({width:1280,height:720})
const tag=process.argv[2]||'falling'
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(p=>{
  app.begin(p)
  app.frozen=true
  app.hud.clear();app.hud.init();app.warpTimer=0
  app.a.inv=0
  const render=app.view.draw
  window.move=(x,z,dir)=>{app.b.warp(x,z,Math.PI);app.lens.snap(dir,5.65,.187);app.lens.step(app.b,0);app.a.inv=0;app.c.populate();app.hud.clear();app.draw(.018,.018)}
  window.arange=(n,ctl={},show=true)=>{
   for(let j=0;j<n;j++){
    const dt=app.simulate(1/100,{move:false,hold:false,dir:Math.PI,yaw:Math.PI,...ctl})
    app.view.draw=j===n-1&&show?render:()=>{}
    app.draw(dt,.01)
   }
   app.view.draw=render
   const r=app.leaves,v=r.items.filter(f=>f.active),u=app.a
   const landed=r.items.filter(f=>!f.active&&f.y!=null)
   return {at:[u.x,u.z],count:r.items.length,rendered:r.render.count,flying:v.length,landed:landed.map(q=>[q.x,q.base,q.z]),max:Math.max(...v.map(q=>q.y-q.base),0),combo:app.b.combo}
  }
 },Object.assign(newHero(0,'折柳'),{lv:3,skill:[1,1,1,0,0,0,0,0]}))
 let total=0,best=0,maxError=0
 async function sample(n,title,ctl){
  const {at,count,rendered,flying,landed,max,combo}=await page.evaluate(([n,c])=>arange(n,c),[n,ctl])
  console.log(title,at.map(n=>n.toFixed(2)),count,rendered,flying,landed.length,max.toFixed(3),combo)
  for(const [x,y,z] of landed){
   const X=Math.floor(x),Z=Math.floor(z),u=x-X,v=z-Z,h0=height(X,Z),h1=height(X+1,Z+1)
   const offset=h0*(1-Math.max(u,v))+h1*Math.min(u,v)+(u>v?height(X+1,Z):height(X,Z+1))*Math.abs(u-v)
   maxError=Math.max(maxError,Math.abs(y-offset-.008))
  }
  total+=landed.length;best=Math.max(flying,best)
  if(title)await shot(tag+'-'+title)
  return flying
 }
 await sample(1,'home')
 await page.evaluate(()=>app.command('dash',null,Math.PI))
 await sample(15,'burst')
 await sample(117,'settled')
 await page.evaluate(()=>move(-14.876,82.511,-1.822))
 await sample(9,'camp')
 await page.evaluate(()=>app.command(2))
 await sample(31,'spin')
 await sample(31,'gather')
 await sample(119,'down')
 assert.equal(await sample(231,''),0)
 assert(total>0&&best>=3&&maxError<1e-6)
 assert.deepEqual(errors,[])
 console.log('PASS',total,best,maxError)
}finally{await browser.close()}

