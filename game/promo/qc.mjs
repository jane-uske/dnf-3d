import {execFileSync,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import {ff,temp,run} from './common.mjs'
import {sheet} from './edit.mjs'
import {check,deliver,baseName,metaOf} from './publish.mjs'
const tests=[]
for(const i of [0,1])for(const lite of [false,true]){
 const file=deliver+baseName(i,lite)
 check(file,i,lite)
 const fps=lite?30:60,{cuts,length}=sheet(i===1)
 const c=metaOf(file).streams[0]
 let a=spawnSync(ff,['-nostats','-hide_banner','-xerror','-threads','3','-i',file,'-map','0:a','-af','ebur128=peak=true:framelog=verbose,silencedetect=noise=-62dB:duration=0.3','-f','null','-'],{encoding:'utf8',windowsHide:true})
 if(a.status!==0)throw Error(a.stderr)
 const str=a.stderr.split('Summary:').at(-1)
 const vol=Number(str.match(/\sI:\s*([-\d.]+)\sLUFS/)[1]),peak=Number(str.match(/Peak:\s*([-\d.]+)\sdBFS/)[1])
 const lra=Number(str.match(/LRA:\s*([-\d.]+)\sLU/)[1])
 const quiets=(a.stderr.match(/silence_start:\s[\d.]+/g)||[])
 const w=i?90:160,h=i?160:90,pixels=w*h
 const pix=run(['-xerror','-threads','3','-filter_threads','1','-i',file,'-map','0:v','-an','-vf','scale='+w+':'+h+':flags=area,format=gray','-vsync','0','-f','rawvideo','-'])
 let cnt=pix.length/pixels
 if(cnt!==length*fps/60)throw Error("corrupt length")
 let dark=[],bright=[],hold=0,longest=0,same=0,maxHop=0,still=[]
 for(let k=0;k<cnt;k++){
  let sum=0,delta=0
  for(let j=pixels*k,end=j+pixels;j<end;j++){
   sum+=pix[j];if(k>0)delta+=Math.abs(pix[j]-pix[j-pixels])
  }
  const mean=sum/pixels,err=delta/pixels
  if(mean<11)dark.push(k)
  if(mean>232)bright.push(k)
  if(err<.041){hold++;if(hold>longest){longest=hold;same=k-hold}}else{if(hold>Math.round(fps*.1667))still.push([k-hold-1,k-1]);hold=0}
  maxHop=Math.max(maxHop,err)
 }
 let report={title:baseName(i,lite),length:cnt/fps,res:c.width+'×'+c.height,rate:fps,decoded:cnt,lang:'zh-CN',peak,vol,lra,quiets,maxHoldSec:+(longest/fps).toFixed(3),at:+(same/fps).toFixed(2),dark,bright,still}
 console.log(JSON.stringify(report).slice(0,530))
 tests.push(report)
}
fs.writeFileSync(temp+'qc.json',JSON.stringify(tests,null,2))

