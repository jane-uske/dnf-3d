import fs from 'node:fs'
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const prefix=process.argv[2]||'steps'
const {page,browser,errors,shot}=await openGame({width:1388,height:805})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:35000})
 const results=[]
 for(let k=0;k<5;k++){
  await page.evaluate(save=>{
   app.frozen=true;app.begin(save);app.close()
   const d=window.enter(app.c,0,0)
   const {a,b,lens,team}=app
   app.warpTimer=0
   window.motion=(action,duration,yaw)=>{
    b.units.length=0;d.active=false;d.w.locked=null;b.warp(.383,2.782,Math.PI)
    team.rig.fresh=false;b.combat=0;a.inv=0;a.cd.fill(0);app.p.mp=app.p.stat.mp
    lens.side=false;lens.follow=false;lens.snap(yaw,3.738,.203);app.fx.clear();app.hud.clear()
    let mx=0,peak=0,steps=0,ok=false
    if(action!=='walk'&&action!=='rest')b.press(action,Math.PI)
    for(let i=0;i<duration;i++){
     let ctl={yaw:Math.PI,dir:Math.PI,move:action==='walk'||action==='dash'||action==='jump',sprint:true}
     app.simulate(1/120,ctl)
     team.paint(b,app.tm,1/120,lens.camera,true)
     const r=team.rig
     for(const m of r.mats)if(!m.elements.every(Number.isFinite))throw Error('invalid joint')
     if(app.p.k===3){
      // The cover is fixed to the strap on joint 20. The first ring must
      // stay over the belt even when turning into a jump.
      let head=r.point(20,.021,-.011,-.017),bar=r.point(0,.107,.088,-.091)
      mx=Math.max(mx,head.distanceTo(bar))
     }
     if(action==='jump'?a.air>.378:action==='walk'?a.walk>.5:action==='dash'?a.dash>0:action==='rest'||a.act?.i===action)ok=true
     steps++;peak=Math.max(peak,a.air)
    }
    app.draw(.008,.008)
    return {ok,k:app.p.k,steps,action,speed:a.walk,air:peak,book:mx}
   }
  },JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-5.json')))
  for(const [act,time,yaw] of [['rest',33,0],['walk',58,.238],['jump',29,-.259],['dash',15,-.818],[-1,17,.41],[0,29,.717]]){
   let sample=await page.evaluate(params=>motion(...params),[act,time,yaw])
   results.push(sample)
   await shot(prefix+'-'+k+'-'+act)
  }
 }
 console.table(results)
 assert(results.every(q=>q.ok&&q.book<.049))
 assert.deepEqual(errors,[])
 console.log('PASS',results.length,'poses',results.reduce((n,q)=>n+q.steps,0),'frames')
}finally{await browser.close()}
