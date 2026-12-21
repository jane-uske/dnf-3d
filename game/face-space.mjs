// Test the visible bars and their measured text against the animated face
// after each camera update. This uses the real canvas layout, with the world
// colour pass suppressed between screenshots.
import {openGame} from './test.mjs'
import {newHero} from './src/book.js'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'labels'
const {page,browser,shot,errors}=await openGame({width:1366,height:768,seed:776283})
let failures=0
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:40000})
 const aa=await page.evaluate(()=>{
  app.frozen=true
  const gl=app.view.renderer.getContext()
  return [gl.getParameter(gl.SAMPLES),app.world.mats.solid.alphaToCoverage]
 })
 console.log('Samples and coverage',aa)
 for(let [width,height] of [[1366,768],[940,582],[781,943]]){
  if(process.env.TRACE&&width!==781)continue
  await page.setViewportSize({width,height})
  await page.waitForFunction(w=>innerWidth===w&&Math.abs(app.W*app.scale-w)<2,width)
  for(let k=0;k<(process.env.TRACE?1:5);k++){
   const data=await page.evaluate(([p,k])=>{
    app.begin(p);app.close()
    const {b,team,hud:h,lens:l,view}=app,a=b.a,cam=l.camera
    const boxes=[],g=h.cx,word=h.word,fillRect=g.fillRect,draw=view.draw
    let checking=false
    g.fillRect=function(x,y,w,t){
     if(checking&&g.fillStyle==='#0d0712'&&w<105&&w>39&&t<11)boxes.push({kind:'hp',x,y,w,t})
     return fillRect.apply(this,arguments)
    }
    h.word=function(s,x,y){
     word.apply(this,arguments)
     if(checking&&String(s).includes('Lv.')){
      const w=g.measureText(s).width+4
      boxes.push({kind:'word',x:x-w*.5,y:y-15,w,t:18})
     }
    }
    view.draw=()=>{
     team.rig.node.updateMatrixWorld(true)
     if(team.friend)team.friend.node.updateMatrixWorld(true)
    }
    const misses=[]
    let frames=0,total=0,overlaps=0,hidden=0,worst=null
    app.fx.clear()
    for(let i=0;i<5;i++){
     const x=-10.773,z=83.274
     b.units=[];b.party=null;b.warp(x,z,Math.PI)
     l.side=i===4;l.snap(i===1?.558:i===3?-.331:i===4?-1.52:0,i===2?3.681:5.531,i===3?.287:.152)
     l.drag=true;l.pause=9
     for(let j=0;j<6;j++){
      const u=b.spawn(j===4?2:j===2?1:0,2,x+(j%3-1)*1.337,z-3.9-(j>2?2.184:0),{display:true,yaw:0,mult:600})
      u.aggro=6
     }
     if(i===3)b.lock=b.units[1]
     a.ready=1;a.inv=a.air=a.hurt=a.dash=a.dashCd=a.rushLeft=0;a.act=null;b.combat=6
     a.cd=a.cd.map(()=>0);b.queue.length=0
     l.step(b,0)
     for(let f=0;f<114;f++){
      if(f===18)b.press(i===1?'jump':'dash',Math.PI)
      if(f===25)b.press(-1,Math.PI)
      if(f===45)b.press(0,Math.PI)
      if(f===74)b.press(1,Math.PI)
      if(i===2||i===4)l.yaw+=Math.sin(f*.074)*.032
      const ctl={yaw:Math.PI,dir:Math.PI,move:f<16,sprint:false,hold:false}
      let dt=0
      for(let j=0;j<2;j++)dt+=b.step(1/120,ctl)
      app.tm+=dt;l.step(b,1/60)
      if(f%2)continue
      boxes.length=0;checking=true
      app.draw(dt,1/60);checking=false
      const r=team.rig
      const face=r.point(2,0,.128,.007)
      const v=h.project(face.x,face.y,face.z)
      if(!v||!r.node.visible)continue
      const depth=-face.applyMatrix4(cam.matrixWorldInverse).z
      const size=.5*h.H*cam.projectionMatrix.elements[5]*r.node.scale.y/depth
      const half=size*(k===2?.176:.113),tall=size*.145
      frames++
      if(!boxes.length){
       hidden++
       if(!k)misses.push({i,f,W:h.W,H:h.H,foes:b.units.map(u=>h.project(u.x,u.y+u.air+u.data.scale*2.09,u.z)),tags:h.nameTags})
      }
      for(const box of boxes){
       total++
       if(box.x<v[0]+half&&box.x+box.w>v[0]-half&&box.y<v[1]+tall&&box.y+box.t>v[1]-tall){
        overlaps++
        worst??={i,f,v,half,box}
       }
      }
     }
    }
    g.fillRect=fillRect;h.word=word;view.draw=draw
    l.drag=false;l.side=false
    app.hud.update(.08);app.draw(1/60,1/60)
    return {k,frames,total,overlaps,hidden,worst,...(misses.length?{misses}:{})}
   },[newHero(k,'迎风'),k])
   console.log(width,JSON.stringify(data))
   if(width===1366)await shot(tag+'-'+k)
   if(data.overlaps||data.frames<256||data.total<data.frames)failures++
  }
 }
 assert.equal(errors.length,0)
 if(!process.env.BASELINE)assert.equal(failures,0)
 console.log('Trials with obscured faces, too few visible faces or bars',failures)
}finally{await browser.close()}

