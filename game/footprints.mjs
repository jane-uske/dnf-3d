import {openGame} from './test.mjs'
async function map(url){
 const {page,browser}=await openGame({url,width:880,height:495})
 try{
  await page.waitForFunction(()=>window.ready)
  return await page.evaluate(()=>{
   app.click('start');app.click('begin');app.frozen=true
   return app.b.w.list.map(o=>[o.x,o.z,o.r,o.h,o.w,o.d])
  })
 }finally{await browser.close()}
}
let old=await map(process.argv[2]||'../path11-journey.html')
let cur=await map(process.argv[3]||'../play.html')
let s=new Set(old.map(o=>JSON.stringify(o)))
console.log(old.length,cur.length,'changed',cur.filter(o=>!s.has(JSON.stringify(o))).length)
console.log(cur.filter(([x,z,r])=>Math.hypot(x+6.943,z-91.568)<r+4.3))
