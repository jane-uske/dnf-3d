import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,errors}=await openGame()
try{
 await page.waitForFunction(()=>window.ready)
 const data=await page.evaluate(()=>{
  app.frozen=true;app.click('start');app.click('begin')
  let runs=[]
  for(let r of app.team.npc){
   const {position,paint,sheet}=r.def.geo.attributes
   const id=r.def.look
   const groups=[[],[],[]]
   for(let j=0;j<position.count;j++){
    let pt=[position.getX(j),position.getY(j),position.getZ(j)]
    if(!pt.every(Number.isFinite))throw Error(id+' point')
    let bone=paint.getW(j)
    let k=[12,15,21].indexOf(bone)
    if(k>=0)groups[k].push(pt)
    if(sheet.getZ(j)===81){
     let px=sheet.getX(j)*3,py=(1-sheet.getY(j))*2
     const a=paint.getX(j)*3,b=(1-paint.getY(j))*2
     if(Math.floor(px)!==id%3||Math.floor(py)!==Math.floor(id%6/3)||Math.floor(a)!==id%3||Math.floor(b)!==Math.floor(id%6/3))throw Error('portrait bleed '+[id,j,a,b,px,py])
    }
   }
   const low=k=>{
    let m=r.mats[[12,15,21][k]].elements,y=10
    for(let [X,Y,Z] of groups[k])y=Math.min(y,m[13]+m[1]*X+m[5]*Y+m[9]*Z)
    return y
   }
   let worst=0,base=10,high=-10,wrist=-10,prev=null,jump=0
   for(let j=0;j<811;j++){
    let t=j/45
    personPose(r,t,j>270,j>282&&j<750,j>=541?{hand:-1,mouth:.5+.5*Math.cos(26*t),beat:.57+.41*Math.sin(5*t),elapsed:t-12,pitch:.137,dip:.03}:null)
    for(let m of r.mats){
     if(!m.elements.every(Number.isFinite)||Math.abs(1-m.determinant())>.0001)throw Error(id+' joint '+j)
    }
    if(j%9===0){
     worst=Math.max(worst,Math.abs(low(0)),Math.abs(low(1)))
     base=Math.min(base,low(2))
     high=Math.max(high,low(2))
    }
    const m=r.mats[6].elements
    if(prev&&j!==271&&j!==541)jump=Math.max(jump,Math.hypot(m[12]-prev[0],m[13]-prev[1],m[14]-prev[2]))
    prev=m.slice(12,15)
    wrist=Math.max(wrist,Math.abs(r.rot[5].x))
   }
   runs.push({id,v:position.count,worst,base,high,wrist,jump})
  }
  return runs.sort((a,b)=>a.id-b.id)
 })
 console.table(data.map(v=>Object.fromEntries(Object.entries(v).map(([k,n])=>[k,+n.toFixed(4)]))))
 assert.deepEqual(data.map(s=>s.id),Array.from({length:24},(_,i)=>i))
 for(let {id,worst,base,high,jump} of data){
  assert.ok(worst<.012,'boot '+id+' '+worst)
  assert.ok(jump<.055,'wrist '+id+' '+jump)
  if([3,4,10,13].includes(id))assert.ok(Math.abs(base)<.009&&Math.abs(high)<.009,'staff '+id+' '+base+' / '+high)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',data.length*811,'samples')
}finally{await browser.close()}

