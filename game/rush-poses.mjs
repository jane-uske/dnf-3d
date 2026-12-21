import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const stem=process.argv[2]||'pursue'
const {page,browser,shot,errors}=await openGame({url:process.env.BUILD||'../play.html',width:+process.env.W||960,height:+process.env.H||540})
const types=process.argv.slice(3).map(Number)
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{app.run=()=>{}})
 for(let k of types.length?types:[0,1,2,3,4]){
  await page.evaluate(({k,id,cam,hud,dist,px,pz,tod,height,eye,center})=>{
   const A=app
   if(A.page!=='title')A.goto('title')
   A.goto('create');A.click('class:'+k);A.slot=k;A.click('begin')
   const c=A.c,{b}=c,a=b.a,p=c.p
   p.clock=tod
   A.fx.clear();A.hud.clear();A.hud.init()
   A.warpTimer=0;A.hud.areaTime=0;A.hud.room=0;A.hud.red=0
   A.hud.events.length=0;A.hud.title=null
   b.units=[];b.warp(px,pz,Math.PI)
   const u=b.spawn(id,4,a.x,a.z-5.297,{display:true,arena:false,yaw:0,mult:24})
   b.combat=5.3;a.ready=1;a.inv=0;a.dashCd=0
   A.lens.snap(cam||-Math.PI/2,4.78,.12);A.lens.pause=99
   for(let i=0;i<23;i++)A.draw(1/120,1/120)
   for(let el of ['interface','overlay','notice'])document.getElementById(el).style.display=hud?'':'none'
   let q=0,move,input={move:false,yaw:Math.PI,hold:false,dir:Math.PI}
   function frame(){
    const dt=b.step(1/120,input)
    A.tm+=dt;A.hud.update(dt)
    const camera=A.view.camera
    camera.position.set(px+dist*Math.sin(cam),a.y+eye,pz-center+dist*Math.cos(cam))
    camera.lookAt(px,a.y+height,pz-center)
    camera.updateMatrixWorld()
    A.draw(dt,1/120)
   }
   b.press('dash',Math.PI)
   for(let i=0;i<8;i++)frame()
   b.press(-1);frame()
   move=a.act
   if(!move?.rush)throw Error('rush failed')
   window.advance=ratio=>{
    const stamp=ratio<0?-ratio:move.first*ratio
    while(move.t+1/240<stamp&&q++<188&&a.act===move)frame()
    const rig=A.team.rig
    const mid=rig.point(6).set(u.x,u.y+u.air+.896*u.data.scale,u.z)
    const sample=v=>v.toArray().map(c=>+c.toFixed(3))
    const body=A.team.actors.get(u)
    const wrist=rig.point(6).lerp(rig.point(9),.5),blade=rig.point(21,0,.058,.827)
    const pos=body.point(1,0,.088,0)
    const ref=k===0?blade:k===1?rig.point(11):k===2?rig.point(12):k===4?rig.point(23,0,.058,.864):rig.point(21,0,.058,.884)
    if(!rig.mats.every(q=>q.elements.every(Number.isFinite)))throw Error('invalid joint')
    return {chest:sample(pos),desired:sample(ref),sep:+ref.distanceTo(pos).toFixed(3),time:+move.t.toFixed(4),reach:[6,9].map(j=>+rig.point(j).distanceTo(mid).toFixed(3)),actor:[a.yaw,a.x,a.z].map(x=>+x.toFixed(3)),enemy:[u.x,u.air,u.z].map(x=>+x.toFixed(3)),caught:!!move.hit}
   }
  },{k,id:+process.env.ID||0,cam:+process.env.YAW||-1.837,hud:!!process.env.HUD,dist:+process.env.DIST||3.694,px:+process.env.PX||.681,pz:+process.env.PZ||92.284,tod:+process.env.TIME||10,height:+process.env.AIM||1.129,eye:+process.env.EYE||1.504,center:+process.env.CENTER||(k===1?4.637:4.379)})
  const log=[]
  let j=0
  for(let progress of (process.env.TIMES||'.32 .71 .93 1 1.34 1.71 2.27').split(' ').map(Number)){
   log.push(await page.evaluate(n=>advance(n),progress))
   await shot(stem+'-'+k+'-'+j++)
  }
  fs.writeFileSync('../shots/'+stem+'-'+k+'.json',JSON.stringify(log))
  console.log('PASS rush',k,log.map(e=>e.time).join(','))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}



