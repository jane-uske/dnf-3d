// Walk to the marked items, then use the real keyboard to look at them.
// Simulate movement with the normal navigation and collision code. Isolate
// navigation from enemy AI and the real-time clock during the approach.
import {openGame} from './test.mjs'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
const {page,browser,errors,shot}=await openGame({width:1352,height:776,seed:80094})
const tag=process.argv[2]||'clue'
const selected=process.argv.slice(3).map(Number)
try{
 await page.waitForFunction(()=>window.ready&&window.app,null,{timeout:50000})
 const site=await page.evaluate(p=>{
  app.frozen=true;app.begin(p);app.close()
  const loc=app.world.markers.filter(([o])=>o.type==='relic').map(([o])=>o)
  window.visit=(id,x,z,clock)=>{
   const {c,lens,b}=app,q=loc[id],d=()=>Math.hypot(q.x-b.a.x,q.z-b.a.z)
   b.units.length=0;b.warp(x,z,Math.atan2(q.x-x,q.z-z))
   app.settings.assist=false;app.settings.quality=2;app.apply()
   app.p.clock=clock;c.rain=0;c.auto=q;c.campTime=1e6
   app.tm=316;app.warpTimer=0;app.fx.clear();app.hud.clear();app.hud.init()
   c.nearby=null;app.toast.style.opacity=0;c.logs=[]
   lens.snap(b.a.yaw+Math.PI,4.716,.21)
   const origin=d(),end=Math.ceil((origin*1.7+46)*30)
   let i=0,start=0,history=[]
   for(;i<end&&!(c.nearest()===q&&d()<2.237);i++){
    c.auto=q
    const aim=c.waypoint||q,dir=Math.atan2(aim.x-b.a.x,aim.z-b.a.z)
    app.simulate(1/120,{yaw:dir,dir,move:true,sprint:true})
    if(i%120===0){
     const v=[b.a.x,b.a.z,aim.x,aim.z].map(n=>+n.toFixed(2))
     if(history.length&&history.at(-1).join()===v.join()){
      if(i>=start+360)break
     }else start=i
     history.push(v)
    }
   }
   c.auto=q
   for(let t=0;t<106;t++)app.simulate(1/120,{yaw:b.a.yaw,dir:b.a.yaw,move:false})
   c.auto=q;app.draw(.016,.016);app.draw(.016,.016)
   const status=c.nearest()===q?'ok':c.nearest()?.name||'miss'
   return {id,x,z,seconds:+(i/120).toFixed(2),near:+d().toFixed(2),status,trail:status==='ok'?undefined:history.slice(-4)}
  }
  return loc
 },JSON.parse(readFileSync('../testing/class0-1/save-7.json')))
 let failed=0
 for(let o of site){
  const id=o.i
  if(selected.length&&!selected.includes(id))continue
  const list=id===1?[[-39,50],[-48,60],[-51,34],[0,119]]:id===0?[[-48,75],[.1,91],[-18,81]]:[[o.x-6,o.z+7],[o.x+8,o.z-4]]
  for(let [j,[x,z]] of list.entries()){
   let result=await page.evaluate(args=>visit(...args),[id,x,z,10.88])
   console.log(JSON.stringify(result))
   if(result.status!=='ok'){failed++;continue}
   await shot(tag+'-'+id+'-'+j)
   await page.keyboard.press('f')
   assert.equal(await page.evaluate(()=>app.modal),'read')
   await page.keyboard.press('t')
   assert(await page.evaluate(()=>app.data.inspect&&app.loupe.canvas!=null))
   await page.keyboard.press('3')
   assert.equal(await page.evaluate(()=>app.data.detail),2)
   await page.evaluate(()=>{for(let i=0;i<22;i++)app.loupe.paint(.062);app.draw(.01,.01)})
   if(j===0)await shot(tag+'-'+id+'-studied')
   if(j===1){
    await page.keyboard.press('Escape')
    assert(await page.evaluate(()=>app.modal==='read'&&!app.data.inspect&&!app.loupe.canvas))
   }
   await page.keyboard.press('f')
   assert(await page.evaluate(i=>!app.modal&&app.p.visited.includes(i)&&!app.loupe?.canvas,id))
  }
 }
 assert.equal(failed,0)
 assert.deepEqual(errors,[])
 console.log('PASS approaches, F, T, 3, Esc, F and collection')
}finally{await browser.close()}

