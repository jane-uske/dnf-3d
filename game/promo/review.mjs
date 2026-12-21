import {temp,run} from './common.mjs'
import fs from 'node:fs'
import {createCanvas,loadImage,ImageData} from '@napi-rs/canvas'
const [, ,name,width,columns,...frames]=process.argv
const phone=name.includes('phone')
const w=+width,h=Math.round(w*(phone?16/9:9/16)),c=+columns,r=Math.ceil(frames.length/c)
const path=name.startsWith('out:')?'../../../outputs/'+name.slice(4):temp+name+'.mp4'
const s=frames.map(t=>'eq(n,'+t+')').join('+')
const b=run(['-threads','4','-i',path,'-vf',"select='"+s+"',scale="+w+":"+h+":in_color_matrix=bt709,format=rgba",'-an','-vsync',0,'-vframes',frames.length,'-f','rawvideo','-'])
const screen=createCanvas(c*w,r*h),g=screen.getContext('2d')
const step=w*h*4
if(b.length!==frames.length*step)throw Error('incomplete decode '+b.length+' of '+frames.length*step)
for(let j=0;j<frames.length;j++){
 let x=j%c*w,y=h*(j/c|0)
 g.putImageData(new ImageData(new Uint8ClampedArray(b.buffer,b.byteOffset+step*j,step),w,h),x,y)
 g.font='14px Arial';g.fillStyle='#000b';g.fillRect(x,y,43,17);g.fillStyle='#ffebc5';g.fillText(frames[j],x+2,y+13)
}
fs.writeFileSync(temp+(phone?'p':'l')+'-verify.jpg',screen.toBuffer('image/jpeg',92))

