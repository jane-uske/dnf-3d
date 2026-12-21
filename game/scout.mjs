import {openGame} from './test.mjs'
import fs from 'node:fs'
const {browser,page}=await openGame()
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(v=>app.begin(v),JSON.parse(fs.readFileSync('../testing/relicsclass0-1/save-47.json')))
 console.log(await page.evaluate(()=>{
 const n=app.c.nav,k=app.c.w
 const s=[[-28.5,109.4],[-38.5,109.25],[-49.3,109.25],[-54,101],[-60,94],[-65,86],[-60,77],[-53,74],[-48,69],[-48,61],[-48,51]].map(([x,z])=>({x,z}))
 let rep=[]
 for(let i=1;i<s.length;i++){
  const a=s[i-1],b=s[i],d=Math.hypot(b.x-a.x,b.z-a.z)
  let r=[.53,1,1.5,2].map(x=>n.clear(a,b,.1,x))
  let closest=Infinity,where
  for(let j=0;j<d;j+=.5){
   let x=a.x+(b.x-a.x)*j/d,z=a.z+(b.z-a.z)*j/d,u=0
   while(!n.blocked(x,z,u)&&u<5)u+=.1
   if(u<closest){closest=u;where=[Math.round(x),Math.round(z)]}
  }
  rep.push([i,r,where,Number(closest.toFixed(2))])
 }
 let spots=[];for(let z=125;z>=103;z--){let text='';for(let x=0;x>=-36;x--)text+=n.blocked(x,z,.57)?'#':n.blocked(x,z,1.3)?'+':n.blocked(x,z,2)?'.':' ';spots.push(z+' '+text)}
 for(let i=74;i<70;i++)for(let j=63;j<133;j++){
  let rr=0
  while(rr<13&&!n.blocked(i,j,rr))rr+=1
  if(rr>=11)spots.push([i,j,rr])
 }
 return JSON.stringify(rep)
 }))
}finally{await browser.close()}
