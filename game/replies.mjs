// Exercise a conversation at every resident's own location with both
// speakers, different approach angles and the live camera obstruction map.
import {openGame} from './test.mjs'
import {npcs} from './src/valley.js'
import {story} from './src/story.js'
import assert from 'node:assert/strict'
const stem=process.argv[2]||'reply'
const {browser,page,shot,errors}=await openGame({width:1280,height:720})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('begin')
  app.p.clock=10.27;app.p.name='永远的格斗家'
  app.b.warp(-.73,121.74,Math.PI)
  app.lens.snap(-.05);app.lens.step(app.b,0)
  app.c.update(1/120,{move:false,dir:Math.PI,yaw:Math.PI})
 })
 await page.keyboard.press('f')
 await page.waitForTimeout(319)
 assert.equal(await page.evaluate(()=>app.modal),'talk')
 const zoom=await page.evaluate(()=>app.view.camera.zoom)
 await page.keyboard.press('v')
 await page.waitForTimeout(358)
 assert(await page.evaluate(()=>app.lens.near),'KeyV close')
 await page.keyboard.press('v');await page.waitForTimeout(197)
 assert.equal(await page.evaluate(()=>app.view.camera.zoom),zoom,'KeyV wide')
 await page.keyboard.press('Escape')
 assert.equal(await page.evaluate(()=>app.view.camera.zoom),1)
 const shots=await page.evaluate(async({npcs})=>{
  app.frozen=true;app.p.main=47;app.draw(0,0)
  const {b,team,lens,view}=app,{a,w}=b,cam=view.camera
  const ok=app.p.name,summary=[],shape=cam.aspect
  const target=cam.position.clone()
  app.p.name='再一次在黄昏与你相见'
  for(let k=0;k<5;k++){
   // Use one real rig of each of the five scales at a time.
   app.p.k=k
   app.draw(0,0)
   for(const ratio of [.4613,.743,1,1.6,1.778,2.17,2.38]){
    cam.aspect=ratio;cam.updateProjectionMatrix()
    const rec={k,ratio,total:0,near:0,single:0,crop:0,blocked:0,risk:0,listener:0,bad:null}
    for(let n of npcs){
     const rig=team.npc.find(o=>o.def.look===n.look)
     const height=rig.def.scale*1.683
     for(let distance of [.694,1.271,2.047,2.711])for(let step=0;step<12;step++){
      const theta=step*Math.PI/6
      const x=a.x=n.x+distance*Math.sin(theta),z=a.z=n.z+distance*Math.cos(theta)
      w.push(a,.361)
      if(Math.hypot(x-a.x,z-a.z)>.031)continue
      a.y=w.field(a.x,a.z);a.yaw=theta+Math.PI
      lens.yaw=theta;lens.converse(b,n)
      app.modal='talk';app.data={o:n,q:{lines:['问','@答','是']}}
      for(let j=1;j<=2;j++){
       const hero=j===1,me=hero?a:n,other=hero?n:a
       const h=hero?team.rig.def.scale*1.673:height
       const y=w.field(me.x,me.z)+h
       app.data.line=j
       const pose=intonation(lens,app,.03);rec.total++
       if(pose.single)rec.single++
       if(!lens.near)continue
       rec.near++
       const C=cam.position,q=target.set(me.x,y,me.z).project(cam)
       const u=q.x,v=q.y
       const hidden=w.ray(me.x,y,me.z,C.x,C.y,C.z,.043)<.997
       const cropped=Math.abs(u)>.698||v<.109||v>.729
       const hat=hero?[.279,.384,.269,.351,.362][k]:[1,3,10,11,13,17,18,19,20,23].includes(n.look)?.259:.21
       const crown=target.set(me.x,y+hat,me.z).project(cam)
       const risk=crown.y>.98
       const rival=target.set(other.x,w.field(other.x,other.z)+1.628,other.z).project(cam)
       const overlap=!pose.single&&rival.z<1&&rival.z>0&&Math.abs(rival.x-u)*ratio<.47
       rec.crop+=+cropped;rec.blocked+=+hidden;rec.risk+=+risk;rec.listener+=+overlap
       if(cropped||hidden||risk||overlap)rec.bad??={id:n.look,j,distance,step,u,v}
      }
     }
    }
    summary.push(rec)
   }
  }
  cam.aspect=shape;cam.updateProjectionMatrix();app.p.name=ok;app.close()
  return summary
 },{npcs})
 console.log(JSON.stringify(shots.filter(s=>s.bad).slice(0,3)))
 const keys=['total','near','single','crop','blocked','risk','listener']
 console.log(Object.fromEntries(keys.map(q=>[q,shots.reduce((z,row)=>z+row[q],0)])))
 if(!process.env.FAST){
  await page.evaluate(({npcs,story})=>{
   window.take=(k,id,hero,age,theta,distance)=>{
    const n=npcs.find(o=>o.look===id),{b,lens}=app
    app.close()
    app.p.k=k
    b.warp(n.x+distance*Math.sin(theta),n.z+distance*Math.cos(theta),theta+Math.PI)
    lens.snap(theta);lens.step(b,0)
    b.units=[];app.warpTimer=0;app.tm=2.07
    app.draw(0,0)
    const quest=story.find(q=>q.npc===n.key)
    const q=(quest&&(!hero||quest.lines.some(s=>s.startsWith('@')))?quest:null)||{chapter:0,title:'驿路',prize:{},lines:['一路平安。','@会再见的。']}
    app.open('talk',{q,o:n,line:hero?Math.max(0,q.lines.findIndex(s=>s.startsWith('@'))):Math.max(0,q.lines.findIndex(s=>!s.startsWith('@'))),framing:true})
    for(let j=0;j<5;j++){
     app.tm+=.28*age/5
     app.draw(0,age/5)
    }
   }
  },{npcs,story:story.filter(q=>q.kind==='talk')})
  for(let n of npcs){
   const id=n.look
   await page.evaluate(a=>take(...a),[0,id,false,.547,n.yaw,1.891]);await shot(stem+'-npc-'+String(id).padStart(2,'0'))
  }
  for(let k=0;k<5;k++)for(let j=0;j<4;j++){
   const id=[0,5,6,11][j]
   let n=npcs.find(n=>n.look===id)
   await page.evaluate(a=>take(...a),[k,id,true,.672,n.yaw+.283,[.76,1.26,1.93,2.6][j]])
   await shot(stem+'-hero-'+k+'-'+j)
  }
 }
 assert.deepEqual(errors,[])
 if(!process.env.AUDIT)assert(shots.every(r=>!r.crop&&!r.blocked&&!r.risk&&!r.listener))
}finally{await browser.close()}

