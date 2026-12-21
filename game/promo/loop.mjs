import fs from 'node:fs'
import sharp from 'sharp'
import {temp,run,out} from './common.mjs'
const clips=[[1174,1234],[1310,1370],[1453,1513],[1602,1662],[1747,1807],[2792,2873]]
const count=clips.reduce((n,[a,b])=>n+(b-a)/3,0)
const select="select='"+clips.map(([a,b])=>"between(n,"+a+","+(b-1)+")*not(mod(n-"+a+",3))").join('+')+"',setpts=N/(20*TB),scale=672:378:in_color_matrix=bt709:out_color_matrix=bt601:flags=lanczos,format=yuv420p"
const dst=out+'宣传片/五职业-动态预览.webp'
run(['-threads','3','-filter_threads','2','-i',temp+'movie-pro.mp4','-vf',select,'-r','20','-an','-loop','0','-vcodec','libwebp','-q:v','74','-compression_level','4',dst])
const check=sharp(dst,{animated:true})
const meta=await check.metadata()
console.log(meta.pages,count,meta.width,meta.pageHeight,meta.delay?.slice(0,3),meta.loop,fs.statSync(dst).size)
if(meta.pages!==count||meta.loop!==0||meta.delay?.some(d=>d!==50))throw Error('timing')
const sheet=[]
for(let t of [0,32,54,64,85,125]){
 sheet.push({input:await sharp(dst,{page:t,pages:1}).resize(336).png().toBuffer(),left:(sheet.length%3)*336,top:(sheet.length/3|0)*189})
}
await sharp({create:{width:1008,height:378,channels:3,background:'#111'}}).composite(sheet).jpeg({quality:94}).toFile(temp+'loops.jpg')

