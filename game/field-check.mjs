import {openGame} from './test.mjs'
import fs from 'node:fs'
const {browser,page}=await openGame({width:960,height:540})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(v=>app.begin(v),JSON.parse(fs.readFileSync('../testing/relicsclass0-1/save-47.json')))
 console.log(await page.evaluate(()=>{
  const n=app.c.nav
  let edge=[]
  for(let j=61;j<=103;j+=.25)for(let i=-84;i<=-41;i+=.25)if(n.blocked(i,j,.2))edge.push([i,j])
  const best=[]
  for(let z=75;z<=91;z+=.25)for(let x=-68;x<=-55;x+=.25){
   let r=10000,e
   for(const [ox,oz] of edge){
    let delta=(x-ox)**2+(z-oz)**2
    if(delta<r){r=delta;e=[ox,oz]}
   }
   best.push([x,z,+Math.sqrt(r).toFixed(2),e])
  }
  let t=best.filter(x=>x[0]===-63&&x[1]===83.25)
  best.sort((a,b)=>b[2]-a[2])
  return JSON.stringify([t,...best.slice(0,7)])
 }))
}finally{await browser.close()}
