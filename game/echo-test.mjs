import {openGame} from './test.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const name=process.argv[2]||'echo'
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1177,height:+process.env.H||671})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.frozen=true
  window.runPose=(id,t,col,mode=2,x=-1.7,z=139.116,yaw=Math.PI*.5)=>{
   const {b,a,c}=app
   app.p.clock=10.751;c.rain=0;app.tm=6.1231
   app.lens.follow=false;app.lens.side=false;app.lens.amp=0
   app.lens.snap(.006,5.72,.129)
   app.fx.clear();app.fx.echo.quality=mode;app.fx.echo.enabled=col
   b.warp(x,z,yaw);a.inv=0;a.ready=1
   a.focus=app.p.focus=100
   b.units.length=0
   c.populate=()=>{};app.hud.clear();app.hud.init();app.warpTimer=0
   app.simulate(1/120,{move:false,yaw,dir:yaw});app.draw(1/120,1/120)
   if(!b.act(id,yaw))throw Error('cannot start '+id)
   for(let tick=0;tick<t;tick+=1/60){
    app.simulate(1/120,{move:false,yaw,dir:yaw})
    app.simulate(1/120,{move:false,yaw,dir:yaw})
    app.draw(1/60,1/60)
   }
   const eyes=app.fx.echo.seats.map(items=>items.filter(o=>o.core.visible).length)
   return [a.x,a.z,eyes,app.view.renderer.info.render.triangles]
  }
  window.orbitEcho=(theta,r=5.76,x=0,y=1.021)=>{
   const {camera}=app.view
   camera.position.set(x+Math.sin(theta)*r,y+.938,139.116+Math.cos(theta)*r)
   camera.lookAt(x,y,139.116)
   camera.updateMatrixWorld()
   app.view.draw()
  }
 })
 for(let k=0;k<5;k++){
  let json=JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-47.json','utf8'))
  await page.evaluate(data=>{app.begin(data);app.ui.hidden=true;document.querySelector('#overlay').hidden=true},json)
  for(let [tag,id,time] of [['dash','dash',.156],['rise',1,.267],['fury',4,.33],['final',5,.427]]){
   let a=await page.evaluate(([id,t])=>runPose(id,t,true),[id,time])
   if(tag==='dash')assert(a[2][0]>0)
   console.log(k,tag,a)
   await page.evaluate(()=>orbitEcho(-.171))
   await shot(name+'-'+k+'-'+tag)
   if(!k&&tag==='dash'){
    for(let [j,q] of [.717,2.284,-1.091,0].entries()){
     await page.evaluate(q=>orbitEcho(q,4.531),q)
     await shot(name+'-'+k+'-orbit'+j)
    }
    const v=await page.evaluate(()=>runPose('dash',.156,false))
    assert.equal(v[2][0],0)
    await page.evaluate(()=>orbitEcho(0,4.531))
    await shot(name+'-'+k+'-toggle')
    const low=await page.evaluate(()=>runPose('dash',.151,true,0))
    assert(low[2][0]===1)
    const cleared=await page.evaluate(()=>runPose('dash',.6,true))
    assert.equal(cleared[2][0],0)
   }
  }
 }
 await page.evaluate(()=>{app.ui.hidden=false;document.querySelector('#overlay').hidden=false;app.open('options')})
 await page.waitForTimeout(319)
 await shot(name+'-setup')
 assert.deepEqual(errors,[])
 console.log('PASS echoes all five classes, disabled, quality, reset and settings')
}finally{await browser.close()}
