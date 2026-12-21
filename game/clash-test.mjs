import {openGame} from './test.mjs'
import {newHero} from './src/book.js'
import {invitation} from './src/duet.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'clash',mobile=!!process.env.MOBILE
const {page,browser,shot,errors}=await openGame({width:+process.env.W||(mobile?852:1280),height:+process.env.H||(mobile?393:720),mobile})
const runs=[]
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.frozen=true
  const real=app.hud.word,draw=app.view.draw
  const g=app.hud.cx
  const traces=new WeakMap()
  let counted=[]
  app.hud.word=function(...args){
   real.apply(this,args)
   let [msg,x,y,c,font,line]=args
   if(typeof msg!=='number'&&!/Lv\./.test(msg)||line===4||line===6)return
   const number=typeof msg==='number'
   const coords=new DOMPoint(x,y).matrixTransform(g.getTransform())
   const box=g.measureText(msg)
   const W=app.hud.W/app.hud.el.width,H=app.hud.H/app.hud.el.height
   counted.push({msg,x:coords.x*W,y:coords.y*H-box.actualBoundingBoxAscent/2,w:box.width+1,h:box.actualBoundingBoxAscent+box.actualBoundingBoxDescent+2,number})
  }
  window.advance=(to,capture)=>{
   const c=app.c,b=app.b,a=app.a,p=app.p
   let frames=[]
   while(window.q<to){
    const f=++window.q
    if(f===24)app.command(2)
    if(f===94)app.command(0)
    if(f===131)app.command(1)
    if(f===199)app.command(4)
    if(f===342&&p.job)app.command(5)
    let dt=0
    for(let i=0;i<2;i++){
     dt+=app.simulate(1/120,{move:false,hold:f>232&&f<328,dir:Math.PI,yaw:Math.PI})
    }
    app.view.draw=capture&&f===to?draw:()=>{}
    counted=[]
    app.draw(dt,1/60)
    let hits=0,tags=0,cover=0,pop=0,pairs=0
    for(let i=0;i<counted.length;i++){
     let e=counted[i]
     if(e.number)hits++;else tags++
     for(let j=0;j<i;j++){
      let r=counted[j]
      let dx=(r.w+e.w)/2-Math.abs(r.x-e.x),dy=(r.h+e.h)/2-Math.abs(r.y-e.y)
      if(dx>0&&dy>0&&dx*dy>.19*Math.min(e.w*e.h,r.w*r.h)){
       if(e.number&&r.number)pop++
       else if(e.number||r.number)cover++
       else pairs++
      }
     }
    }
    let count=0,motion=0,drift=0,jerk=0,turns=0,maxSpeed=0
    for(let e of app.hud.numbers){
     if(e.ax==null)continue
     const prev=traces.get(e)
     const x=e.ax,y=e.ay,dx=x-(prev?.x||0),dy=y-(prev?.y||0)
     if(prev&&e.t/e.life<.884){
      let s=Math.hypot(dx,dy)
      count++
      maxSpeed=Math.max(maxSpeed,s)
      if(s>1)motion++
      drift+=s
      if(prev.dx!=null){
       jerk+=Math.hypot(dx-prev.dx,dy-prev.dy)
       if(dx*prev.dx+dy*prev.dy<-2)turns++
      }
     }
     traces.set(e,{x,y,dx:prev?dx:null,dy:prev?dy:null})
    }
    frames.push([hits,tags,pop,cover,pairs,b.combo,count,motion,drift,jerk,turns,maxSpeed])
   }
   app.view.draw=draw
   return frames
  }
 })

 for(let k=0;k<5;k++){
  const p=Object.assign(newHero(k,'乘风'),{lv:18,skill:[2,2,2,3,3,3,1,1],job:1,main:44,focus:100})
  if(k>=2)p.partner=invitation(k===2?0:1,false)
  await page.evaluate(({p,k})=>{
   let seed=6734*k+146
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   app.begin(p)
   const c=app.c,b=app.b
   b.warp(-14.376,83.147,Math.PI);b.units=[];b.party?.regroup()
   app.lens.snap([.1,1.407,-.49,-.24,-.319][k],k===1?6.45:5.51,k===0?.242:.145)
   app.lens.pause=33
   app.a.inv=0;app.hud.clear();app.hud.init();app.warpTimer=0
   c.areaTime=0;app.tm=4.217
   const n=[4,6,7,9,8][k]
   for(let i=0;i<n;i++){
    const kind=k===0?0:i===1?2:i%2?1:0
    const x=(i%3-1)*1.541+(i>2?.714:0),z=-1.723-1.374*Math.floor(i/3)
    b.spawn(kind,17,app.a.x+x,app.a.z+z,{display:true,arena:true,yaw:0,mult:23,elite:k>0&&i===1})
   }
   app.b.lock=k===2?b.units[1]:null
   c.populate=()=>{};window.q=0
  },{p,k})
  const all=[]
  for(let v of [19,54,83,110,168,228,250,299,386,413,448]){
   const frames=await page.evaluate(n=>advance(n,true),v)
   all.push(...frames)
   if(!process.env.SPARSE||[83,228,386].includes(v))await shot(tag+'-'+k+'-'+v)
  }
  let sums=all[0].map((_,i)=>all.reduce((tot,v)=>i!==5&&i!==11?tot+v[i]:Math.max(tot,v[i]),0))
  console.log(k,sums,all.at(-1),await page.evaluate(()=>[app.modal,app.b.units.length]))
  runs.push({k,sums,all})
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync('../testing/'+tag+'.json',JSON.stringify(runs))
 console.log('TOTAL',runs[0].sums.map((_,i)=>Math.round(runs.reduce((s,b)=>i===11?Math.max(s,b.sums[i]):s+b.sums[i],0)*100)/100))
}finally{await browser.close()}

