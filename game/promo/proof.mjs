import {src,run,temp} from './common.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
const [, ,name,step='12',start='0',rows='4',columns='6',width='256',y='0',height='1080']=process.argv
const w=+width,h=Math.round(w*height/1920/2)*2,r=+rows,c=+columns,ss=+step,st=+start
const framePath=(name.includes('.')?temp+name:src(name))
const b=run(['-threads','4','-ss',Math.max(0,(st-.01)/60),'-i',framePath,'-vf',"select='not(mod(n,"+ss+"))',crop=1920:"+height+":0:"+y+",scale="+w+":"+h+":in_color_matrix=bt709:out_color_matrix=bt601,tile="+c+"x"+r,'-frames:v',1,'-q:v','2','-f','image2pipe','-c:v','mjpeg','-'])
const im=await loadImage(b),canvas=createCanvas(w*c,h*r),g=canvas.getContext("2d")
g.drawImage(im,0,0)
g.font='bold 15px Arial'
for(let j=0;j<r*c;j++){let x=j%c*w,y=h*(j/c|0);g.fillStyle='#000b';g.fillRect(x,y,49,18);g.fillStyle='#fff';g.fillText(st+ss*j,x+3,y+14)}
const fs=await import("node:fs");fs.writeFileSync(temp+'check.jpg',canvas.toBuffer('image/jpeg',90))

