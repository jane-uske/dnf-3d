// Capture attacks at their actual contact frames, with the real rigs, combat and WebGL.
import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {browser,page,errors,shot}=await openGame({width:+process.env.W||1024,height:+process.env.H||576,url:process.env.BUILD||'../play.html'})
const prefix=process.env.STEM||'paths'
const captures=(process.env.FRAMES||'0.3,0.76,1').split(',').map(Number)
const list=(process.env.CLASSES||'01,02,11,12,21,22,31,32').split(',')
try{
 await page.waitForFunction(()=>window.ready)
 for(let key of list){
  let name='../testing/'+(process.env.SET||'')+'class'+key[0]+'-'+key[1]+'/save-47.json'
  if(!fs.existsSync(name))name='../testing/class0-1/save-47.json'
  const q=await page.evaluate(({save,key})=>{
   app.frozen=true
   app.close()
   app.c?.run?.leave(false)
   save.k=+key[0];save.job=+key[1]
   app.begin(save)
   app.close()
   const c=app.c,b=c.b,a=c.a,r=enter(c,2,1),q=r.graph.boss
   b.warp(q.x,q.z+(save.k<2?3.16:6.22),Math.PI)
   app.lens.snap(-.696,6.316,.237)
   app.settings.follow=false
   let ctl={yaw:Math.PI,dir:Math.PI,move:false,sprint:false,hold:false}
   window.runFrames=(to)=>{
    for(let frames=0;frames<269;frames++){
     let sum=0
     for(let j=0;j<4;j++){
      sum+=app.simulate(1/120,ctl)
      if(a.act?.t>=to)break
     }
     app.draw(sum,1/30)
     if(!a.act||a.act.t>=to)break
    }
    return [b.combo,b.damage,a.act?.t,a.act?.next]
   }
   for(let i=0;i<119;i++)app.simulate(1/120,ctl)
   app.hud.clear();app.fx.clear();app.warpTimer=0
   const u=r.boss
   u.x=q.x;u.z=q.z;u.act=null;u.cd=2
   b.press(5);app.simulate(1/120,ctl)
   const m=a.act
   return [m?.art,m?.last,m?.hits.length]
  },{save:JSON.parse(fs.readFileSync(name,'utf8')),key})
  assert(q[0],key+' attack did not start')
  let tally=[]
  for(let i=0;i<captures.length;i++){
   let n=captures[i]
   const state=await page.evaluate(time=>runFrames(time),q[1]*n+.017)
   tally.push(state)
   if(n>=1)assert(state[0]>=1,'a final attack should hit')
   await page.waitForTimeout(94)
   if(!process.env.NO_SHOTS)await shot(prefix+key+'-'+i)
  }
  console.log(key,q,tally.at(-1))
 }
 assert.equal(errors.length,0)
}finally{await browser.close()}
