import {openGame} from './test.mjs'
const {browser,page,errors}=await openGame({width:1440,height:840})
try{
 await page.waitForFunction(()=>window.ready)
 await page.click('[data-do=start]')
 for(let k=0;k<4;k++){
  await page.click('[data-do="class:'+k+'"]')
  await page.waitForTimeout(1360)
  console.log(k,await page.evaluate(()=>{
   let r=app.team.rig,v=app.view.camera
   function bone(i){
    const t=(s=0,d=0,x=0)=>r.point(i,s,d,x),anchor=t().project(v)
    const step=(x,y,z)=>t(x,y,z).project(v).sub(anchor).toArray().map((n,i)=>+(n*(i===2?1000:i===1?.5:v.aspect*.5)).toFixed(3))
    return [''+i+':',...[[.5,0,0],[0,.5,0],[0,0,.5]].map(p=>step(...p).join(',')), 'pos',anchor.toArray().map(n=>n.toFixed(3)).join(',')].join(' ')
   }
   return [bone(2),bone(21),bone(22)]
  }))
 }
}finally{await browser.close()}
if(errors.length)process.exitCode=1
