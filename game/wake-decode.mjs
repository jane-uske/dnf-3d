import {openGame} from './test.mjs'
let {page:p,browser}=await openGame()
try{
await p.waitForTimeout(2000)
console.log(await p.evaluate(async()=>{
 let bad=[],n=0
 for(let [k,src] of Object.entries(window.MEDIA))if(src.startsWith('blob:')){
   let img=new Image()
   img.src=src
   try{await img.decode();n++}catch{
    let t=''
    try{
     const raw=await (await fetch(src)).blob()
     const bytes=new DataView(await raw.arrayBuffer())
     t=[raw.size,bytes.getUint32(4,true),raw.type]
     const pic=await createImageBitmap(raw);t.push(pic.width);pic.close()
    }catch(e){t=e+JSON.stringify(t)}
    bad.push([k,t])
   }
 }
 return {n,bad:bad.slice(0,10)}
}))
}finally{await browser.close()}
