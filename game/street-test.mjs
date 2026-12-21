// World-space lettering, opening view and the two readable faces of every sign.
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'crossroads'
const {page,browser,errors,shot}=await openGame({width:1280,height:720})
import {trailPosts as points} from './src/signwork.js'
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 await page.evaluate(()=>{app.click('start');app.click('begin')})
 await page.waitForTimeout(2125)
 for(let [width,height] of [[1280,720],[1440,900],[1024,768],[960,540],[1920,1080],[1720,720]]){
  await page.setViewportSize({width,height})
  await page.waitForTimeout(380)
  const details=await page.evaluate(([x,z,yaw,s])=>{
   const cam=app.view.camera
   const view=(x,y,z)=>{const p=cam.position.clone().set(x,y,z).project(cam);return [Math.round((p.x+1)*innerWidth*.5),Math.round((1-p.y)*innerHeight*.5)]}
   const plate=x0=>view(x+x0*Math.cos(yaw)+.17*Math.sin(yaw),app.world.field(x,z)+1.97*s,z-x0*Math.sin(yaw)+.17*Math.cos(yaw))
   const rect=document.querySelector('.tracker').getBoundingClientRect()
   return {left:plate(-.39),right:plate(.69),tracker:[Math.floor(rect.left),Math.floor(rect.bottom)],side:app.lens.side}
  },points[0])
  assert.ok(!details.side)
  console.log(width+'x'+height,JSON.stringify(details))
  await shot(tag+'-home'+width)
 }
 await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(190)
 for(let i=0;i<points.length;i++)for(let k of [0,1]){
  const [x,z,ang]=points[i],yaw=ang+Math.PI*k
  await page.evaluate(({x,z,yaw})=>{
   const {sin,cos}=Math
   app.frozen=true;const {b,c,lens}=app
   b.warp(x+sin(yaw)*1.742-cos(yaw)*1.382,z+cos(yaw)*1.742+sin(yaw)*1.382,yaw-Math.PI)
   lens.snap(yaw,3.03,.089);lens.pause=2
   c.populate();app.hud.clear();app.hud.init()
   for(let i=0;i<6;i++){lens.step(b,1/60);app.hud.update(1/60);app.draw(.016,.016)}
  },{x,z,yaw})
  await shot(tag+'-'+i+'ab'[k])
 }
 assert.deepEqual(errors,[])
 console.log('PASS rear view on six desktop sizes and five two-sided sign captures')
}finally{await browser.close()}
