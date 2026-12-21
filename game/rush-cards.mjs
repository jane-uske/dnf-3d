import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
const name=process.argv[2]||'plume',roles=process.argv.slice(3).map(Number)
const {browser,page,errors,shot}=await openGame({width:+process.env.W||1440,height:+process.env.H||810,seed:79})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:34000})
 await page.evaluate(()=>{app.run=()=>{}})
 for(let k of roles.length?roles:[0,1,2,3,4]){
  const save=JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-5.json'))
  const result=await page.evaluate(({p,k,yaw,zoom,pitch,group,clock,offset})=>{
   const A=app;A.begin(p);A.close();A.warpTimer=0
   const {a,b,lens,hud}=A
   A.fx.clear();A.team.clear()
   A.p.clock=clock
   b.warp(.682,92.61,Math.PI)
   b.units=[];b.combat=4;a.inv=0;a.ready=1
   b.spawn(0,3,a.x,a.z-5.244,{yaw:0,display:true})
   if(group){
    b.spawn(1,3,a.x-1.11,a.z-5.994,{yaw:.429,display:true})
    b.spawn(2,3,a.x+1.27,a.z-5.189,{yaw:-.499,display:true})
   }
   hud.clear();hud.init();hud.title=null;hud.areaTime=0;hud.saved=0
   lens.side=false;lens.snap(yaw,zoom,pitch);lens.pause=9;lens.amp=.33
   const step=()=>{
    let dt=b.step(1/120,{move:false,hold:false,dir:Math.PI,yaw:Math.PI})
    A.tm+=dt;A.clock+=1/120
    lens.step(b,1/120)
    hud.update(1/120)
    A.draw(dt,1/120)
   }
   for(let j=0;j<14;j++)step()
   b.press('dash',Math.PI)
   for(let j=0;j<offset;j++)step()
   b.press(-1);step()
   const m=a.act
   if(!m?.rush)throw Error('No dash follow-up')
   let loops=0
   window.seek=(frames,mode)=>{
    const t=mode==='last'?m.last:m.first
    while(m.t+1/240<t+frames/120&&a.act===m&&loops<133){step();loops++}
    return [m.name,m.t,m.count,lens.yaw,Math.hypot(a.x-b.units[0].x,a.z-b.units[0].z)]
   }
   return [A.p.lv,k,m.name,b.units.length]
  },{p:save,k,yaw:+process.env.YAW||[.843,1.029,-.972,-.823,-.876][k],zoom:+process.env.ZOOM||2.272,pitch:+process.env.PITCH||.133,group:!process.env.SOLO,clock:+process.env.TIME||11.62,offset:+process.env.OFFSET||8})
  console.log(result)
  let j=0
  for(let step of (process.env.TIMES||'-2 0.65 4 11 16 21').split(' ').map(Number)){
   console.log(await page.evaluate(([n,mode])=>seek(n,mode),[step,process.env.SALVO?'last':'first']))
   await shot(name+'-'+k+'-'+j++)
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
