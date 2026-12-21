import {lab} from './lab.mjs'
import fs from 'node:fs'
const {p,dir,debug,begin,state,delay,shot,tap,btn,close,fail,log,errors}=await lab()
try{
 await begin()
 await tap('login',270);await tap('slot:0',275);await tap('arrival',1020);await tap('desk:leave',789)
 const output={}
 for(const [width,height] of [[844,390],[667,320],[375,812],[375,667],[360,780],[812,375],[896,414],[1280,720],[768,1024],[680,455],[414,360],[640,360],[1024,768],[740,285],[915,412],[932,430],[568,320],[320,568]]){
  await p.setViewportSize({width,height});await delay(158)
  const checks=output[width+'x'+height]=await p.evaluate(()=>{
   const q=e=>e?.closest('[data-do]')?.dataset.do||e?.id||String(e?.className||'').slice(0,28)
   const result={bad:[],rect:{},sw:parseFloat(document.documentElement.style.getPropertyValue('--sw')),sh:parseFloat(document.documentElement.style.getPropertyValue('--sh'))}
   const nodes=document.querySelectorAll('#actionbar,.plate,.orb,#touch .pad,#touch .tap,#actionbar button,#menu-icons,#menu-icons button,.tracker,#radar,#id-box .id-card,#chat')
   for(const node of nodes){
    const b=node.getBoundingClientRect(),key=q(node)
    if(b.width<1||b.height<1||node.hidden||getComputedStyle(node).visibility==='hidden')continue
    result.rect[key]=[b.left,b.top,b.width,b.height].map(Math.round)
    if(!node.matches('button,.pad,.tap'))continue
    let missed=[]
    for(let [x,y] of [[.5,.5],[.25,.24],[.75,.73],[.25,.75],[.75,.25]]){
     const top=document.elementFromPoint(b.x+x*b.width,b.y+y*b.height)
     if(top&&!node.contains(top)||!top)missed.push(q(top)||'off')
    }
    if(missed.length>1)result.bad.push([key,missed.length,missed[0]])
   }
   return result
  })
  if(checks.bad.length)log(width,height,checks.bad)
  if([844,375,768,640,680].includes(width))await shot('hud-'+width+'-'+height,122)
 }
 fs.writeFileSync(dir+'touch.json',JSON.stringify(output,null,1))
 log('844',output['844x390'].rect,'bad layouts',Object.values(output).filter(c=>c.bad.length>0).length,'errors',errors.length)
}catch(e){await fail(e)}finally{await close()}

