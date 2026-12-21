import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const stem=process.argv[2]||'air',roles=process.argv.slice(3).map(Number)
const {page,browser,shot,errors}=await openGame({url:process.env.BUILD||'../play.html',width:+process.env.W||1440,height:+process.env.H||810,seed:742})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:41000})
 await page.evaluate(()=>{app.run=()=>{}})
 for(let k of roles.length?roles:[0,1,2,3,4]){
  const save=JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-5.json','utf8'))
  await page.evaluate(({p,k,cam,zoom,pitch,close,group,clock,delay,grove,lock,side,range,plain})=>{
    const A=app;A.begin(p);A.close();A.warpTimer=0
    A.fx.clear();A.team.clear()
    const {a,b,hud,lens}=A
    p.clock=A.p.clock=clock
    b.warp(...(grove?[-9.522,79.193]:[.682,92.61]),Math.PI)
    b.units=[];a.inv=0;a.ready=1;b.combat=5
    const front=range||([2,3].includes(k)?4.729:2.711)
    const u=b.spawn(0,4,a.x,a.z-front,{display:true,yaw:0,mult:32})
    b.lock=lock?u:null
    if(group){
     b.spawn(1,3,a.x-1.077,a.z-front-.379,{yaw:.429,display:true,mult:32})
     b.spawn(2,3,a.x+1.129,a.z-front-.204,{yaw:-.499,display:true,mult:32})
    }
    hud.clear();hud.init();hud.title=null;hud.areaTime=0;hud.saved=0
    lens.snap(cam,zoom,pitch);lens.side=side
    if(cam)lens.pause=9
    if(plain)for(let el of ['interface','overlay','notice'])document.getElementById(el).style.display='none'
    const input={move:false,hold:false,dir:Math.PI,yaw:Math.PI}
    let n=0
    const tick=()=>{
      let dt=b.step(1/120,input);A.tm+=dt;A.clock+=1/120
      lens.step(b,1/120);hud.update(1/120)
      if(close){
       const view=A.view.camera
       const x=a.x+.44*(u.x-a.x),z=a.z+.44*(u.z-a.z)
       view.position.set(x+zoom*Math.sin(cam),a.y+2.57+pitch*zoom,z+zoom*Math.cos(cam))
       view.lookAt(x,a.y+2.453,z);view.updateMatrixWorld()
      }
      A.draw(dt,1/120)
      if(++n>=458)throw Error('Missed an airborne attack '+[a.air,u.air,b.time,a.act?.flight,a.act?.idx])
    }
    for(let i=0;i<17;i++)tick()
    b.press(0)
    while(!a.loft)tick()
    b.press('jump');while(!a.volley)tick()
    for(let i=0;i<delay;i++)tick()
    input.hold=true
    window.card=(j,f)=>{
     if(j<3){
      while(!a.act?.flight||a.act.idx!==j||a.act.t<a.act.first+f/120-.0003)tick()
     }else{
      input.hold=false
      while(a.air>.01)tick()
      for(let i=0;i<f;i++)tick()
     }
     return [k,j,f,a.act?.name,a.act?.idx,b.combo,+a.air.toFixed(3),+u.air.toFixed(3),Math.hypot(a.x-u.x,a.z-u.z).toFixed(3)].join(' ')
    }
  },{p:save,k,cam:+process.env.YAW||0,pitch:+process.env.PITCH||.194,zoom:+process.env.ZOOM||5.394,close:!!process.env.CLOSE,side:!!process.env.SIDE,group:!!process.env.GROUP,lock:!!process.env.LOCK,clock:+process.env.TIME||11.41,delay:+process.env.DELAY||0,grove:!!process.env.GROVE,plain:!!process.env.PLAIN,range:+process.env.RANGE})
  let idx=0
  for(let code of (process.env.BEATS||'0:0 1:0 2:0 3:1').split(' ')){
   console.log(await page.evaluate(args=>window.card(...args),code.split(':').map(Number)))
   await shot(stem+'-'+k+'-'+idx++)
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

