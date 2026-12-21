import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'reader'
const {browser,page,shot,errors}=await openGame({mobile:true,width:390,height:844,seed:44221})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(p=>{
  app.frozen=true;app.settings.touch=true;app.apply()
  app.begin(p);app.warpTimer=0;app.draw(.016,.016)
  window.leaves=[...app.world.markers.map(([o])=>o).filter(o=>['note','relic'].includes(o.type))]
 },JSON.parse(fs.readFileSync('../testing/pilgrimage/save-12.json','utf8')))
 const all=[]
 for(const [width,height] of [[390,844],[712,890],[720,1080],[750,1000],[540,675],[320,580],[623,723],[1152,709],[960,421]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(152)
  const out=await page.evaluate(()=>{
   const issues=[],g=q=>app.box.querySelector(q)?.getBoundingClientRect()
   let safe=Infinity
   const span=q=>{
    const v=g(q)
    if(v)return Math.min(v.left,v.top,innerWidth-v.right,innerHeight-v.bottom)
    return 0
   }
   for(let o of window.leaves)for(let j=-1;j<(o.type==='relic'?3:0);j++){
    app.open('read',{o,review:true,detail:Math.max(0,j),inspect:j>=0})
    const v=g('.frame')
    const margin=span('.frame'),extra=span('.actions'),last=g('.rubbed span')??g('.folio p')
    const limit=g('.fieldnote')||g('.right-leaf')
    const unused=limit.bottom-last.bottom
    safe=Math.min(safe,margin,extra,unused)
    const d=g('.rubbed')?.top-g('.fieldnote p')?.bottom
    if(margin<-2||extra<0||unused<0||d<0)issues.push([o.type,o.i,j,Math.round(margin),Math.round(extra),Math.round(unused),+d.toFixed(1),v.height])
   }
   return {w:innerWidth,h:innerHeight,n:window.leaves.length,issues,safe}
  })
  all.push(out)
  if(width===390||width===712)for(let [id,art,k] of [[7,false,'bell'],[0,true,'paper']]){
   await page.evaluate(({id,art})=>{
    const o=window.leaves.find(o=>o.i===id&&o.type==='relic')
    app.open('read',{o,detail:1,review:true,inspect:!art})
    app.draw(.043,.043);app.draw(.042,.042)
   },{id,art})
   await page.waitForTimeout(212)
   await shot(tag+'-'+width+'-'+k)
  }
  console.log(width,height,'minimum',out.safe,'issues',out.issues.length,JSON.stringify(out.issues.slice(0,2)))
 }
 fs.writeFileSync('../'+tag+'.json',JSON.stringify(all))
 assert.deepEqual(errors,[]);assert(all.every(v=>v.n===24&&!v.issues.length))
 console.log('PASS 24 pages, 36 close ups, 9 viewports')
}finally{await browser.close()}
