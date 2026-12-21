import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,errors,shot}=await openGame({url:process.env.BUILD||'../play.html',width:1300,height:730})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('begin');app.frozen=true
  app.p.sp=4;app.p.lv=18;app.p.focus=61;app.a.inv=0;app.warpTimer=0;app.hud.clear()
  app.b.warp(0,90,Math.PI);app.lens.side=true;app.lens.snap(Math.PI/2,5.6,.226)
  let u=app.b.spawn(0,3,0,88.2)
  app.b.target=u;u.aggro=4;app.b.combat=1.8;app.b.a.gripCd=1.49;app.lens.step(app.b,0)
  window.tunePanel=t=>{
   app.size();app.view.resize(0);app.settings.touch=!!t;app.hud.changed=true;app.draw(.016,.016)
   const all=s=>[...document.querySelectorAll(s)]
   const name=e=>e.id||e.dataset.do||e.className
   const dims=e=>[e.left,e.top,e.width,e.height].map(Math.round)
   const hit=[],edge=[],coverage=[]
   let el=all('.key-slot,.hud-menu,.orb,.tap,#dash-indicator,#ruler,.fury,#hold-indicator').filter(e=>e.getBoundingClientRect().width>0)
   let enabled=0
   for(let [i,a] of el.entries()){
    const q=a.getBoundingClientRect()
    let x=q.x+q.width*.5,y=q.y+q.height*.5
    if(q.left<-.18||q.right>innerWidth+.18||q.top<-.18||q.bottom>innerHeight+.18)edge.push([name(a),dims(q)])
    if(a.tagName==='BUTTON'&&!a.disabled&&!a.classList.contains('locked')){
     const point=document.elementFromPoint(x,y)
     ++enabled
     if(!a.contains(point))hit.push([name(a),point&&name(point),dims(q)])
    }
    for(let b of el.slice(i+1)){
     const s=b.getBoundingClientRect()
     const overlap=(j,k)=>Math.max(0,Math.min(q[j],s[j])-Math.max(q[k],s[k]))
     const share=overlap('right','left')*overlap('bottom','top')/Math.min(q.width*q.height,s.width*s.height)
     if(share>.042)coverage.push([name(a),name(b),+share.toFixed(2)])
    }
   }
   return {n:el.length,enabled,hit,edge,coverage}
  }
 })
 const dimensions=[[800,600],[910,512],[1050,680],[1280,720],[1536,864],[1366,768],[1920,1080],[1440,900],[1600,1000],[2120,800],[1080,1080],[360,740],[390,844],[844,390],[1024,768],[768,1024],[2560,1440],[1280,1024]]
 let total=0,failed=0,checks=0
 for(let touch of [0,1])for(let [width,height] of dimensions){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>done())))
  const rows=await page.evaluate(t=>tunePanel(t),touch)
  checks+=rows.enabled;total++
  if(rows.edge.length||rows.hit.length||rows.coverage.length){
   ++failed;console.log(touch,width,height,JSON.stringify(rows))
  }
  if(process.argv[2]&&[1050,844,390,1366].includes(width))await shot(process.argv[2]+'-'+touch+'-'+width)
 }
 console.log({total,checks,failed})
 assert.equal(failed,0)
 assert.equal(errors.length,0)
}finally{await browser.close()}
