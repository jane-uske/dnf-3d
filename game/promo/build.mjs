import fs from 'node:fs'
import {temp,out} from './common.mjs'
import {stock} from './paint.mjs'
import {sheet} from './edit.mjs'
import {one,encoder,sequence} from './frames.mjs'
import {canvasAt,draw} from './lens.mjs'
import {createCanvas} from '@napi-rs/canvas'
const arg=process.argv.slice(2),ph=arg.includes('short'),final=arg.includes('full'),mode=arg[0],prefix=ph?'phone':'movie',ed=sheet(ph),A=await stock()
let sz=Number(process.env.SZ)||(final||mode==='poster'?1:.5)
let target=canvasAt(ph,sz)
const pick=t=>ed.cuts.find(d=>t>=d.t&&t<d.t+d.n)
function render(t,poster=false){
 const d=pick(t),f=t-d.t
 return draw(target,A,d,f,one(d,f,1),poster)
}
function still(t,name,poster=false){
 const cv=render(t,poster)
 fs.writeFileSync(temp+name+'.jpg',cv.toBuffer('image/jpeg',95))
}
const n=arg.slice(1).filter(x=>!isNaN(+x)).map(Number)
if(mode==='poster'){
 const k=ed.cuts.at(-1).t
 still(k+172,prefix+'-poster',true)
}else if(mode==='still'){
 for(let t of n)still(t,prefix+'-'+t)
}else if(mode==='sheet'){
 const frames=n.length?n:ed.cuts.map(q=>Math.round(q.t+q.n*.54))
 const col=Number(process.env.COL)||(ph?6:4),w=Number(process.env.WIDTH)||(ph?209:345),h=Math.round(w*target.H/target.W),lab=19
 const cv=createCanvas(col*w,Math.ceil(frames.length/col)*(h+lab)),g=cv.getContext('2d');g.fillStyle='#151013';g.fillRect(0,0,cv.width,cv.height)
 g.fillStyle='#ffecd4';g.font='14px Arial'
 for(const [i,t]of frames.entries()){
  const x=i%col*w,y=Math.floor(i/col)*(h+lab)
  g.drawImage(render(t),x,y,w,h)
  g.fillText(t+' '+pick(t)?.name,x+6,y+h+14)
 }
 fs.writeFileSync(temp+prefix+'-review.jpg',cv.toBuffer('image/jpeg',95))
}else if(mode==='film'){
 const start=Number(process.env.IN||0),end=Number(process.env.OUT||ed.length),srcScale=sz<=.5?.75:1
 const path=process.env.PATHNAME||temp+prefix+(final?'-pro':'-check')+'.mp4'
 const enc=encoder(path,target.can.width,target.can.height,{preview:!final,quality:Number(process.env.Q)||(final?16.3:19),audio:start===0&&end===ed.length?temp+(ph?'vertical':'mix')+'.wav':null,title:ph?'归风战记｜回到 1 级，这次你选谁？':'归风战记｜天黑前就回来'})
 const since=performance.now()
 for(const d of ed.cuts){
  const begin=Math.max(0,start-d.t),until=Math.min(end-d.t,d.n)
  if(until<=begin)continue
  let i=begin
  for await(const img of sequence(d,begin,until,srcScale)){
   const can=draw(target,A,d,i++,img)
   await enc.feed(can)
  }
  console.log(d.name,d.t+i,((d.t+i-start)/((performance.now()-since)*.001)).toFixed(2)+' fps',Math.round(process.memoryUsage().rss/1048576)+' MiB')
 }
 await enc.close()
 console.log(path,fs.statSync(path).size)
}else throw Error('Choose film, still, poster or sheet')

