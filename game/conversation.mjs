import {openGame} from './test.mjs'
import {npcs} from './src/valley.js'
import assert from 'node:assert/strict'
const stem=process.argv[2]||'chat',sizes=[[393,852],[768,1024],[800,800],[852,393],[1440,900]]
const {page,browser,shot,errors}=await openGame({width:393,height:852,mobile:true})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{app.click('start');app.click('begin')})
 await page.waitForTimeout(971)
 const result=await page.evaluate(({npcs,sizes})=>{
  const {a,b,lens,view}=app,w=b.w,cam=view.camera
  const orig=cam.aspect, summary=[]
  for(let [width,height] of sizes){
   const row={width,height,frames:0,cropped:0,occluded:0,overlap:0,worst:[0],zoom:1}
   cam.aspect=width/height;cam.updateProjectionMatrix()
   for(let n of npcs)for(let d of [1.02,1.66,2.21,2.7])for(let s=0;s<24;s++){
    const u=s*Math.PI/12,x=n.x+d*Math.cos(u),z=n.z+d*Math.sin(u)
    a.x=x;a.z=z
    w.push(a,.36)
    if(Math.hypot(x-a.x,z-a.z)>.036)continue
    a.y=w.field(x,z);lens.yaw=u
    lens.converse(b,n);row.frames++
    const heads=[a,n].map(o=>cam.position.clone().set(o.x,w.field(o.x,o.z)+1.74,o.z).project(cam))
    const C=cam.position
    if([a,n].some(o=>w.ray(o.x,w.field(o.x,o.z)+1.67,o.z,C.x,C.y,C.z,.044)<.997))row.occluded++
    const corner=Math.max(...heads.map(q=>Math.max(Math.abs(q.x),q.y,-q.y)))
    if(corner>row.worst[0])row.worst=[+corner.toFixed(4),n.key,d,s]
    if(corner>.884)row.cropped++
    if(Math.abs(heads[1].x-heads[0].x)*cam.aspect<.206)row.overlap++
    row.zoom=Math.min(row.zoom,cam.zoom)
   }
   summary.push(row)
  }
  cam.aspect=orig;cam.updateProjectionMatrix()
  const n=npcs[0]
  b.warp(-.589,121.952,Math.PI)
  lens.snap(-.04)
  app.open('talk',{o:n,line:0,q:{chapter:0,title:'七年前的邮戳',lines:['慢点走，$。你今早刚来过一趟，怎么又来了？','@我才下邮车。你是不是把我认成岑了？','信里夹着半只铜扣。另一半，岑走的时候给了桑塔。去北边的村口问问他。'],options:['我这就去找他。','他走时说什么了？','天黑前就回来。'],prize:{xp:14,gold:32}}})
  return summary
 },{npcs,sizes})
 console.log(JSON.stringify(result))
 for(let [width,height] of sizes){
  await page.setViewportSize({width,height});await page.waitForTimeout(362)
  for(let line=0;line<3;line++){
   await page.evaluate(j=>{app.data.line=j;app.redraw()},line)
   await page.waitForTimeout(99)
   await shot(stem+'-'+width+'-'+line)
  }
 }
 await page.locator('[data-do="close"]').last().tap({timeout:1512}).catch(()=>{})
 assert(!errors.length)
 if(!process.env.AUDIT){
  assert(result.every(r=>!r.cropped&&!r.occluded&&!r.overlap))
  assert.equal(await page.evaluate(()=>app.view.camera.zoom),1)
 }
}finally{await browser.close()}

