import {unzlibSync} from 'three/addons/libs/fflate.module.js'
const data=__PACK_MANIFEST__
const {urls,music,sfx,lib,packs}=data
const $=s=>document.querySelector(s)
const loading=$('#loading'),line=$('#progress')
const total=packs.reduce((n,p)=>n+p.bytes,0)
window.isHandheld=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&/Android|iP(hone|ad|od)|Mobile/i.test(navigator.userAgent)
if(window.isHandheld)document.documentElement.classList.add('handheld')
document.addEventListener('fullscreenchange',()=>{
 const b=document.querySelector('.full-mobile')
 if(b)b.textContent=document.fullscreenElement?'退出全屏':'⛶　全屏'
})
const received=Array(packs.length).fill(0)
let lastTime=0,ended=false
function progress(force=false){
 if(!force&&performance.now()-lastTime<72)return
 lastTime=performance.now()
 const sum=received.reduce((s,n)=>s+n,0),p=Math.min(1,sum/total)
 line.textContent='前往格兰之森　'+(sum/1000000).toFixed(1)+' / '+(total/1000000).toFixed(1)+' MB'
 loading.style.setProperty('--done',.015+.291*p)
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function bytes(url,size=0,index=-1){
 for(let i=0;;i++){
  const ac=new AbortController()
  let t
  const timer=()=>{clearTimeout(t);t=setTimeout(()=>ac.abort(),23500)}
  try{
   timer()
   const res=await fetch(url,{signal:ac.signal,cache:i>0?'reload':'default'})
   if(!res.ok)throw Error('下载失败')
   let buf
   if(index>=0&&res.body&&res.body.getReader){
    const r=res.body.getReader(),all=new Uint8Array(size)
    let count=0
    for(;;){
     const {done,value}=await r.read()
     if(done)break
     timer();all.set(value,count);count+=value.length;received[index]=count;progress()
    }
    if(count!==size)throw Error('下载不完整')
    buf=all.buffer
   }else buf=await res.arrayBuffer()
   if(size&&size!==buf.byteLength)throw Error('下载不完整')
   if(index>=0){received[index]=buf.byteLength;progress()}
   return buf
  }catch(e){
   if(i===2)throw e
   if(index>=0&&!ended)line.textContent='网络波动，正在重试…'
   await wait(510*(i+1))
  }finally{clearTimeout(t)}
 }
}
function failed(e){
 if(ended)return
 console.error(e)
 ended=true
 line.textContent=navigator.onLine?'有资源未能加载，请重试':'网络已断开，请联网后重试'
 const b=document.createElement('button')
 b.className='btn hot';b.textContent='重新加载'
 b.onclick=()=>location.reload()
 loading.appendChild(b)
}
async function main(){
 if(!window.WebGL2RenderingContext){
  line.textContent='此浏览器未开启 WebGL 2，请用新版 Safari 或 Chrome 打开'
  return
 }
 window.localLibrary=lib
 for(const key in urls)urls[key]=new URL(urls[key],document.baseURI).href
 window.MEDIA=urls
 window.packed={}
 window.artMasks={}
 const files=window.packed
 for(const [k,[url,size,name]] of Object.entries(music))files[k]={url,name,size,type:'audio/mpeg',arrayBuffer:()=>bytes(url,size)}
 let fx
 const getFx=()=>fx??=bytes(data.fx,Object.values(sfx).reduce((n,q)=>n+q[1],0)).catch(e=>{fx=null;throw e})
 for(const [k,[pos,len]] of Object.entries(sfx))files[k]={arrayBuffer:async()=>(await getFx()).slice(pos,pos+len)}
 let next=0
 async function loadOne(i){
  const p=packs[i],raw=await bytes(p.file,p.bytes,i)
  let offset=0
  for(const [key,len] of p.pieces){
   const arr=new Uint8Array(raw,offset,len)
   offset+=len
   if(key==='@masks'){
    const plane=unzlibSync(arr)
    for(const [id,[w,h,start,count]] of Object.entries(data.bitranges))window.artMasks[id]=[w,h,plane.subarray(start,start+count)]
   }else{
    const blob=files[key]=new Blob([arr],{type:'image/webp'})
    urls[key]=URL.createObjectURL(blob)
   }
  }
 }
 progress(true)
 await Promise.all(Array.from({length:5},async()=>{while(!ended&&next<packs.length)await loadOne(next++)}))
 progress(true)
 line.textContent='正在绘制格兰之森…'
 const script=document.createElement('script')
 script.src=data.program
 script.onerror=failed
 document.head.appendChild(script)
 if(!navigator.connection?.saveData)getFx().catch(()=>{})
}
main().catch(failed)

