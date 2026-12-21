// Use actual game cameras and their projection matrices, plus a controlled
// set of marks for the two adventurers. No network or human input required.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
const stage=process.argv[2]||'framing'
const {page,browser,errors,shot}=await openGame({width:1280,height:720})
try{
 await page.waitForFunction(()=>window.app&&window.ready)
 await page.evaluate(p=>{app.frozen=true;app.begin(p,0);enter(app.c,0,0);app.warpTimer=0;app.fx.clear()},JSON.parse(fs.readFileSync('../testing/path6/complete.json')).file)
 const res=await page.evaluate(()=>{
  const l=app.lens,b=app.b,p=b.party,cam=l.camera
  const probe=(local,side,depth,x,far,air=0,ground=0,angle=0,aspect=16/9)=>{
   cam.aspect=aspect;cam.updateProjectionMatrix()
   p.spec.local=local
   const a=b.a,c=p.a
   const fix=t=>{t.x=0;t.z=0;t.air=0;t.y=b.w.field(t.x,t.z);t.yaw=Math.PI;t.run=0;t.act=null}
   fix(a);fix(c)
   c.x+=x;c.z+=depth;c.y+=ground;c.air=air
   b.combat=far?2:0
   b.target=far?{x:a.x,z:a.z-far,air:0,data:{boss:true}}:null
   l.snap(angle,5.7,.216)
   l.side=side
   l.follow=true
   for(let i=0;i<66;i++)l.step(b,1/60)
   const evalPoint=t=>[0,1.85].map(y=>{
    const q=l.anchor.set(t.x,t.y+t.air+y,t.z).project(cam)
    return [(1+q.x)*.5,(1-q.y)*.5]
   })
   return [...evalPoint(a),...evalPoint(c)]
  }
  window.positionPair=probe
  const scores=[]
  for(let local of [true,false])for(let side of [false,true]){
   let fail=[],score={local,side,hero:0,guest:0,torso:0,n:0,full:0}
   const bad=([x,y])=>x<.052||x>.948||y<.092||y>.86
   for(let radius of [2,4,5.5,6.5,local?7.8:7.1])for(let i=0;i<16;i++)for(let far of [0,2,7])for(let aspect of [16/9,4/3]){
    const z=radius*Math.cos(Math.PI*i/8),x=radius*Math.sin(Math.PI*i/8)
    const pts=probe(local,side,z,x,far,0,0,0,aspect)
    if(pts.slice(0,2).some(bad))score.hero++
    if(pts.slice(2).some(bad))score.guest++
    if(pts.some(bad)){
     score.full++
     const attr=n=>Number(n.toFixed(3))
     if(fail.length<3)fail.push([radius,i,far,attr(aspect),...pts.flat().map(attr),attr(l.dist),attr(l.focus.y),attr(l.camera.position.y),attr(l.spread),attr(l.cut)])
    }
    if([0,2].some(i=>bad(pts[i].map((k,j)=>(k+pts[i+1][j])/2))))score.torso++
    score.n++
   }
   scores.push(score)
   if(fail.length)console.log(JSON.stringify([local,side,fail]))
  }
  return scores
 })
 console.table(res)
 for(const [idx,data] of [[0,[false,false,5.2,.7,2]],[1,[true,false,7.7,.6,1.5]],[2,[true,true,1,7.53,4]],[3,[false,false,2.4,3.93,2]],[4,[false,false,-6.3,.45,7]],[5,[false,false,1.4,-1.36,0]],[6,[true,false,-2.39,4.2,3,1.5]]]){
  await page.evaluate(data=>{positionPair(...data);app.draw(0,.017)},data)
  await page.waitForTimeout(119)
  await shot(stage+idx)
 }
 assert.deepEqual(errors,[])
 if(process.env.CHECK){
  assert(res.every(r=>r.torso===0))
  assert(res.every(r=>r.full/r.n<.04))
 }
}finally{await browser.close()}
