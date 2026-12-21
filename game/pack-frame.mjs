// Source material reader for the player's selected, ordinary IMG sprite records.
// Only standard raster layouts, zlib and RGB/DXT surfaces are supported here.
import {inflateSync} from 'node:zlib'
import {usePack} from './pack-index.mjs'
import sharp from 'sharp'
const u=(a,i)=>a.readUInt32LE(i)
const rgb565=v=>[Math.round((v>>11)*255/31),Math.round(((v>>5)&63)*255/63),Math.round((v&31)*255/31)]
const area=(w,h)=>{
 if(w<1||h<1||w>8192||h>8192||w*h>17000000)throw Error('Unsupported texture area '+w+'x'+h)
 return w*h
}
function dds(b,w,h){
 const codec=b.toString('ascii',84,88)
 if(!['DXT1','DXT3','DXT5'].includes(codec)||u(b,12)!==h||u(b,16)!==w)throw Error('Unsupported surface '+codec)
 const out=Buffer.alloc(area(w,h)*4)
 let k=128
 for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){
  const ab=k
  let alpha,codes
  if(codec==='DXT5'){
   const a=b[k],z=b[k+1],n=a>z?7:5
   alpha=[a,z]
   for(let j=1;j<n;j++)alpha.push(Math.round((a*(n-j)+z*j)/n))
   if(n===5)alpha.push(0,255)
   codes=b.readUIntLE(k+2,6)
  }
  if(codec!=='DXT1')k+=8
  const a=b.readUInt16LE(k),d=b.readUInt16LE(k+2),m=u(b,k+4)
  const p=rgb565(a),q=rgb565(d),transparent=codec==='DXT1'&&a<=d
  const c=[p,q,p.map((z,i)=>Math.round(transparent?(z+q[i])/2:(2*z+q[i])/3)),q.map((z,i)=>Math.round((2*z+p[i])/3))]
  k+=8
  for(let j=0;j<16;j++){
   const px=x+(j&3),py=y+(j>>2)
   if(px>=w||py>=h)continue
   const at=4*(px+w*py),key=m>>>(j*2)&3,rgb=c[key]
   out[at]=rgb[0];out[at+1]=rgb[1];out[at+2]=rgb[2]
   out[at+3]=codec==='DXT5'?alpha[Math.floor(codes/2**(3*j))%8]:
    codec==='DXT3'?((b[ab+(j>>1)]>>((j&1)*4))&15)*17:transparent&&key===3?0:255
  }
 }
 return out
}
function raster(b,w,h,type,palette){
 const pixels=area(w,h)
 if(b.toString('ascii',0,4)==='DDS ')return dds(b,w,h)
 const out=Buffer.alloc(4*pixels)
 if(b.length===pixels*4){
  for(let i=0;i<out.length;i+=4){out[i]=b[i+2];out[i+1]=b[i+1];out[i+2]=b[i];out[i+3]=b[i+3]}
 }else if(b.length===pixels&&palette?.length){
  for(let j=0;j<pixels;j++){
   const i=4*j,t=b[j]*4
   out[i]=palette[t];out[i+1]=palette[t+1];out[i+2]=palette[t+2];out[i+3]=palette[t+3]
  }
 }else if(b.length===pixels*2&&[14,15].includes(type)){
  for(let j=0;j<pixels;j++){
   const v=b.readUInt16LE(j*2),i=j*4
   if(type===14){
    out[i]=(v>>10&31)*255/31;out[i+1]=(v>>5&31)*255/31;out[i+2]=(v&31)*255/31;out[i+3]=v&32768?255:0
   }else{
    out[i]=(v>>8&15)*17;out[i+1]=(v>>4&15)*17;out[i+2]=(v&15)*17;out[i+3]=(v>>12&15)*17
   }
  }
 }else throw Error('Unsupported pixels '+JSON.stringify([type,w,h,b.length]))
 return out
}
export function sheet(r){
 const head=r.read(32)
 if(head.toString('ascii',0,15)!=='Neople Img File')throw Error('Not IMG')
 const headerSize=u(head,16),v=u(head,24),count=u(head,28)
 if(![2,4,5,6].includes(v)||count>22000||headerSize>64*count+256)throw Error('Unsupported version or frame count')
 const b=r.read(Math.min(r.bytes,32+headerSize+65536))
 let offset=32,palette=null
 const next=()=>{const x=b.readInt32LE(offset);offset+=4;return x}
 const pal=()=>{
  const n=next()
  if(n<0||n>256)throw Error('Unknown palette')
  const data=b.subarray(offset,offset+4*n);offset+=n*4
  return data
 }
 const tex=[]
 if(v===4)palette=pal()
 if(v===6){
  const n=next()
  if(n<0||n>64)throw Error('Palette limit')
  for(let i=0;i<n;i++){const p=pal();if(!i)palette=p}
 }
 if(v===5){
  const n=next();next()
  if(n<0||n>2000)throw Error('Texture limit')
  palette=pal()
  for(let i=0;i<n;i++)tex.push({variant:next(),type:next(),id:next(),size:next(),decoded:next(),w:next(),h:next()})
 }
 const start=offset+headerSize
 const frames=[]
 for(let i=0;i<count;i++){
  const type=next()
  if(type===17){frames.push({type,link:next()});continue}
  if(type<14||type>20)throw Error('Unsupported type '+type+' at '+i)
  const f={type,code:next(),w:next(),h:next(),size:next(),x:next(),y:next(),W:next(),H:next()}
  if(v===5&&f.code===7){
   f.tex=next();f.page=next();f.left=next();f.top=next();f.right=next();f.bottom=next();f.rotate=next()
  }
  frames.push(f)
 }
 if(offset!==start)throw Error('Unknown frame layout '+[offset,start,v])
 let pointer=start
 for(const t of [...tex,...frames.filter(t=>!t.link&&t.type!==17&&t.code!==7)]){
  t.at=pointer
  if(t.code===5&&!t.size)t.size=area(t.w,t.h)*(palette?.length?1:t.type===16?4:2)
  if(t.size<0||pointer+t.size>r.bytes)throw Error('Truncated raster')
  pointer+=t.size
 }
 const decode=t=>{
  if(!t.size||!t.w||!t.h)throw Error('Empty frame')
  const b=r.read(t.size,t.at)
  if(t.code!==5&&b[0]!==120)throw Error("Unknown raster compression")
  const decoded=t.code===5?b:inflateSync(b,{maxOutputLength:Math.max(1024,area(t.w,t.h)*4+4096)})
  return raster(decoded,t.w,t.h,t.type,palette)
 }
 const resolve=(i,depth=0)=>{
  if(!frames[i]||depth>3)throw Error('No frame '+i)
  const f=frames[i];return f.type===17?resolve(f.link,depth+1):f
 }
 const frame=i=>{
  const f=resolve(i)
  let pixels
  if(f.code!==7)pixels=decode(f)
  else{
   const t=tex.find(a=>a.id===f.page)||tex[f.page]
   if(!t||f.left<0||f.top<0||f.right>t.w||f.bottom>t.h||![0,1].includes(f.rotate))throw Error('Invalid atlas region '+JSON.stringify(f))
   const atlas=t.decodedPixels??=decode(t)
   pixels=Buffer.alloc(area(f.w,f.h)*4)
   if(!f.rotate){
    for(let row=0;row<f.h;row++){
     const at=4*(t.w*(row+f.top)+f.left)
     atlas.copy(pixels,row*f.w*4,at,at+4*f.w)
    }
   }else{
    for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){
     const at=4*(t.w*(f.top+x)+f.left+f.h-1-y)
     atlas.copy(pixels,4*(y*f.w+x),at,at+4)
    }
   }
  }
  return {pixels,...f}
 }
 return {v,frames,tex,frame,resolve}
}
export function rgbaFrame(name,i,j=0){
 return usePack(name.startsWith('sprite_')?name:'sprite_'+name,a=>sheet(a.entries[i]).frame(j))
}
export const imageOf=f=>sharp(f.pixels,{raw:{width:f.w,height:f.h,channels:4}})

