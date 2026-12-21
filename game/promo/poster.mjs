import fs from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {stock,apply,ling,radial,star,poly,lettering,trail,shade,dust,leaves,wheel,fill,ornament,line,easing,flare,rgba} from './paint.mjs'
import {brand,brush} from './cards.mjs'
import {HERO} from './edit.mjs'
import {temp,out} from './common.mjs'
import sharp from 'sharp'
const A=await stock()
const pic=(w,h)=>createCanvas(w,h).getContext('2d')
async function exportFrame(g,full,preview,small){
 await sharp(g.canvas.toBuffer('image/png')).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(full)
 if(preview)await sharp(full).resize(small).jpeg({quality:91}).toFile(temp+preview+'.jpg')
}
function crew(g,social=false){
 const W=1080,H=1920
 fill(g,'#0d091a',0,0,W,H)
 // Radiating portrait panels use the alpha cutouts from the class-select screen.
 const cells=[
  [2,[0,0,557,0,427,588,0,796],-122,-44,801],
  [3,[557,0,1080,0,1080,756,455,547],399,-92,814],
  [1,[0,644,595,459,493,1088,0,1578],-290,583,657],
  [4,[507,501,1080,616,1080,1619,607,1147],489,659,663],
  [0,[271,1617,314,585,740,358,807,1640],-40,412,867]
 ]
 for(const [id,arr,x,y,w] of cells){
  const [img,,tint,deep,light]=HERO[id]
  const x0=x+w*.5,y0=y+312
  apply(g,()=>{
   g.beginPath();g.moveTo(arr[0],arr[1])
   for(let i=2;i<arr.length;i+=2)g.lineTo(arr[i],arr[i+1])
   g.closePath()
   g.lineWidth=12;g.strokeStyle='#090715';g.stroke()
   g.lineWidth=5;g.strokeStyle='#ffc366';g.stroke()
   g.clip();fill(g,radial(g,x0,y0,635,tint,deep),0,0,1080,1764)
   wheel(g,A,x0,y0,961,id*122,.493)
   flare(g,x0,y0-91,585,703,light,.424)
   g.drawImage(A[img],x,y,w,w*1.5)
  })
 }
 shade(g,W,H,.45,.393)
 fill(g,ling(g,0,822,0,1433,'#0c0e2100','#0b0c2066','#0b0c20'),0,822,W,1157)
 wheel(g,A,541,1602,1524,15,.24)
 flare(g,522,1395,883,702,'#785bda',.221)
 trail(g,299,592,603,-.486,'#ffbd52',.78)
 trail(g,975,595,337,.198,'#ffba60',.79)
 dust(g,A,W,H,79,101,.91,1)
 flare(g,540,1221,658,345,'#ffc158',.36)
 g.drawImage(A.logo,20,941,1040,520)
 if(social){
  lettering(g,'回到 1 级',540,1554,101,{font:'Ink',col:'cream',spacing:.067,edge:.043})
  lettering(g,'这次你选谁？',543,1754,148,{font:'Ma',col:'gold',spacing:.033,edge:.08,style:.73,angle:-.052})
  ornament(g,541,1838,780)
 }else{
  lettering(g,'这次你选谁？',550,1573,128,{font:'Ma',col:'gold',spacing:.033,edge:.08,style:.73,angle:-.046})
  ornament(g,540,1654,762)
 }
}
const L=pic(1920,1080),P=pic(1080,1920)
brand(L,A,{n:336},171,false,2)
await exportFrame(L,temp+'land-card.jpg','page-card',870)
lettering(L,'天黑前就回来',584,881,89,{font:'Ma',col:'gold',angle:-.023,spacing:.12,style:.65,edge:.067})
ornament(L,584,937,573)
await exportFrame(L,out+'宣传片/天黑前就回来-横版封面.jpg','cover',907)
crew(P,false)
await exportFrame(P,temp+'port-card.jpg','tallc',335)
crew(P,true)
await exportFrame(P,out+'宣传片/这次你选谁-竖版封面.jpg','heroes',448)
await sharp('../../gen/splash.png').resize(1152,648).modulate({brightness:.48,saturation:.89}).blur(19).webp({quality:78}).toFile(temp+'backdrop.webp')

