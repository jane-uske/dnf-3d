import {openGame} from './test.mjs'
import fs from 'node:fs'
let {browser,page,errors}=await openGame({width:900,height:540})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(v=>app.begin(v),JSON.parse(fs.readFileSync('../testing/relicsclass0-1/save-47.json')))
 console.log(await page.evaluate(()=>{
  let best=[],spots=[],field=app.world.field
  const obstacles=app.world.list.filter(o=>o.z>65&&o.x>-80&&o.x<70)
  for(let z=93;z<=149;z++)for(let x=-43;x<51;x++){
   let m=35
   for(let o of obstacles)m=Math.min(m,Math.hypot(x-o.x,z-o.z)-o.r)
   if(m>5.3){
    let h=field(x,z),d=0
    for(let k=0;k<12;k++)d=Math.max(d,Math.abs(h-field(x+5.2*Math.sin(k),z+5.2*Math.cos(k))))
    best.push({x,z,m:+m.toFixed(2),d:+d.toFixed(2)})
   }
  }
  best.sort((a,b)=>b.m-a.m+(a.d-b.d)*1.61)
  for(let q of best)if(spots.every(p=>Math.hypot(q.x-p.x,q.z-p.z)>7.1))spots.push(q)
  return spots
 }))
}finally{await browser.close()}
