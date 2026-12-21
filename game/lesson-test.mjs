import {newHero} from './src/book.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {openGame} from './test.mjs'
const stem=process.argv[2]||'lessons'
const touch=!!process.env.MOBILE
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1366,height:+process.env.H||768,mobile:touch})
const result=[]
try{
 await page.waitForFunction(()=>window.ready)
 for(let k=0;k<5;k++){
  const data=newHero(k,'念秋')
  await page.evaluate(p=>{app.begin(p);app.frozen=true;app.open('skills')},data)
  for(const n of [8,0,1,2,3,4,5,9]){
   let info=await page.evaluate(n=>{
    const base=JSON.stringify([app.p,app.b.total,app.a,app.b.combo])
    if(n===9)app.click('sample:2')
    else app.click('select:'+n)
    const l=app.lesson
    const main=l.view,cam=main.camera,node=l.canvas
    const rate=1/30
    let count=0,frame,peak=0,shot,range=[0,0,0,0]
    let j=0
    while(j++<149){
     l.paint(rate)
     const a=l.b.a,u=l.target
     if(l.hits>0&&l.outro>.48)break
     if(l.outro>.85)break
     if(l.hits>count||l.hits&&u.air>peak+.419){
      frame=node.toDataURL('image/jpeg',.93)
      peak=Math.max(peak,u.air);count=l.hits
     }
     if(l.outro>.21)continue
     const rig=l.company.rig,v=l.company.actors.get(u)
     const test=(q,idx)=>{
      const p=q.project(cam)
      range[idx]=Math.max(range[idx],Math.abs(p.x))
      range[idx+1]=Math.max(range[idx+1],Math.abs(p.y))
     }
     for(let id of [2,12,15])test(rig.point(id),0)
     if(v)for(let id of [0,2])test(v.point(id),2)
    }
    app.draw(0,0)
    const r=document.querySelector('.skills-frame').getBoundingClientRect()
    const now=JSON.stringify([app.p,app.b.total,app.a,app.b.combo])
    if(base!==now){
     let i=0
     while(i<base.length&&base[i]===now[i])i++
     throw new Error('leaked state '+n+' at '+i+' was '+base.slice(i-41,i+59)+' now '+now.slice(i-41,i+59))
    }
    if(l.outro<=0)throw new Error('no recovery')
    return {frame,hits:count,peak,range,job:l.b.p.job,top:r.top,bottom:innerHeight-r.bottom,left:r.left}
   },n)
   if(info.frame)fs.writeFileSync('../shots/'+stem+'-'+k+'-'+n+'.jpg',Buffer.from(info.frame.split(',')[1],'base64'))
   delete info.frame
   console.log(k,n,info.hits,info.peak.toFixed(2),info.range.map(v=>v.toFixed(2)).join(' '),info.top.toFixed(1),info.left.toFixed(1))
   result.push({k,n,...info})
   if(n===8||n===9||n===0)await shot(stem+'-panel-'+k+'-'+n)
   if(n===9)assert.equal(info.job,2)
  }
  await page.evaluate(()=>{app.frozen=false;app.click('select:8')})
  await page.locator('.lesson-window').click()
  assert(await page.evaluate(()=>app.data.slow))
  await page.keyboard.press('Escape')
  assert(await page.evaluate(()=>!app.lesson.canvas&&!app.modal))
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync('../shots/'+stem+'.json',JSON.stringify(result))
 assert.deepEqual(result.filter(r=>!r.hits||Math.max(...r.range)>.94||r.top<0||r.bottom<0||r.left<0),[])
 console.log('PASS',result.length)
}finally{await browser.close()}

