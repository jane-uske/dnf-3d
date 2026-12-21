import fs from 'node:fs'
import {openGame} from './test.mjs'
import {setup} from './film/perform.mjs'
import {cuts,fileOf} from './film/score.mjs'
const prefix=process.env.LABEL||'sightA'
const {page,browser,shot,errors}=await openGame({url:process.env.BUILD||'../play.html',width:+process.env.W||1184,height:+process.env.H||676})
try{
 await page.waitForFunction(()=>window.ready)
 for(let key of process.argv.length>2?process.argv.slice(2):['spider','axe','secret','pack']){
  const scene=cuts.find(c=>c.name===key)
  const save=JSON.parse(fs.readFileSync('../testing/'+fileOf(scene.save)))
  await page.evaluate(setup,{scene,save,withSound:false})
  await page.evaluate(n=>window.nextFrames(n,true),({spider:143,axe:118,secret:177,pack:38,lightning:156,furnace:106})[key]||100)
  await shot(prefix+'-'+key+'0')
  for(let [i,offset] of [0,.59,2.78,3.27,1.264].entries()){
   await page.evaluate(([off,i])=>{
    const {a,b,lens}=app
    const u=b.units.filter(u=>!u.death).sort((u,v)=>Math.hypot(u.x-a.x,u.z-a.z)-Math.hypot(v.x-a.x,v.z-a.z))[0]
    let angle=Math.atan2(u.x-a.x,u.z-a.z)
    lens.snap(angle+off,4.67,i===4?.276:.067)
    lens.pause=9;lens.auto=.712
    lens.step(b,0)
    lens.shake=0
    app.draw(0,0)
   },[offset,i])
   await shot(prefix+'-'+key+(i+1))
  }
 }
 console.log('DONE',prefix,await page.evaluate(()=>({world:app.view.renderer.getContext().getContextAttributes(),calls:window.stats()})))
 if(errors.length)throw Error(errors.join(' '))
}finally{await browser.close()}
