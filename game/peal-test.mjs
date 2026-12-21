import {openGame} from './test.mjs'
import {newHero} from './src/book.js'
import assert from 'node:assert/strict'
const [tag='impact',list='0123456']=process.argv.slice(2)
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1328,height:+process.env.H||748})
try{
 await page.waitForFunction(()=>window.ready)
 const counts=[]
 for(let id of Array.from(list,Number)){
  const p=Object.assign(newHero(4,'简岑'),{lv:18,skill:[2,2,2,3,3,3,1,1],job:id===6?2:1,main:44,focus:100})
  await page.evaluate(({p,id,lateral})=>{
   if(!app.frozen)window.draw=app.view.draw
   app.frozen=true
   let seed=6261
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   app.begin(p)
   const c=app.c,b=app.b
   b.warp(-14.376,83.147,Math.PI);b.units=[]
   if(lateral){app.settings.side=true;app.lens.snap(1.27,5.54,.148)}
   else app.lens.snap(-.142,5.773,.169)
   app.lens.pause=33
   app.a.inv=0;app.hud.clear();app.hud.init();app.warpTimer=0
   c.areaTime=0;app.tm=4.217
   for(let i=0;i<6;i++){
    const kind=i===1?2:i%2?1:0
    const x=(i%3-1)*1.81+(i>2?.414:0),z=-2.113-1.843*Math.floor(i/3)
    b.spawn(kind,17,app.a.x+x,app.a.z+z,{display:true,arena:true,yaw:0,mult:26,elite:i===1})
   }
   c.populate=()=>{};window.q=0
   app.a.notes=3;app.a.noteTime=13.72
   b.p.focus=100
   app.command(Math.min(5,id))
  },{p,id,lateral:!!process.env.SIDE})
  const frames=[[17,24],[15,31,49],[24,42],[32,43],[31,59,78,98],[34,55,79,105],[27,53,72,94]][id]
  for(let v of frames){
   const stats=await page.evaluate(to=>{
    while(window.q<to){
     const frame=++window.q
     let dt=0
     for(let i=0;i<2;i++)dt+=app.simulate(1/120,{move:false,hold:false,dir:Math.PI,yaw:Math.PI})
     app.view.draw=frame===to?draw:()=>{}
     app.draw(dt,1/60)
    }
    const {a,b,fx}=app
    return [to,b.combo,a.act?.i,a.act?.t.toFixed(2),fx.list.filter(q=>q.type==='bronze').map(q=>q.design).join('-'),a.ward||0]
   },v)
   await shot(tag+'-'+id+'-'+String(v).padStart(3,'0'));counts.push(stats)
  }
 }
 console.log(JSON.stringify(counts))
 assert.equal(errors.length,0)
 assert.ok(counts.some(x=>x[1]>0))
}finally{await browser.close()}

