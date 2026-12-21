// A small 2D character rig for the supplied dialogue page. The transforms
// are in the page's native pixel coordinates, independent of UI scale.
function parts(source){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.drawImage(source,0,0)
 const rgba=c.getImageData(0,0,512,512).data
 const labels=new Uint8Array(512*512),todo=new Uint32Array(labels.length)
 const cells=[]
 for(let i=0;i<labels.length;i++){
  if(labels[i]||rgba[i*4+3]<8)continue
  const tag=cells.length+1
  let xmin=511,ymin=511,xmax=0,ymax=0,n=1
  todo[0]=i;labels[i]=tag
  for(let p=0;p<n;p++){
   const q=todo[p],x=q%512,y=q>>9
   xmin=Math.min(x,xmin);xmax=Math.max(x,xmax)
   ymin=Math.min(y,ymin);ymax=Math.max(y,ymax)
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    const a=q+j+k*512
    if(!labels[a]&&rgba[4*a+3]>=8){labels[a]=tag;todo[n++]=a}
   }
  }
  if(n<48){cells.push(null);continue}
  const img=document.createElement('canvas')
  img.width=xmax-xmin+1;img.height=ymax-ymin+1
  const pen=img.getContext('2d'),tex=pen.createImageData(img.width,img.height)
  for(let p=0;p<n;p++){
   const q=todo[p],at=4*((q%512-xmin)+((q>>9)-ymin)*img.width)
   tex.data.set(rgba.subarray(4*q,4*q+4),at)
  }
  pen.putImageData(tex,0,0)
  cells.push({img,xmin,ymin})
  if(cells.length>=240)return []
 }
 return cells
}
export function hostRig(atlas){
 const cells=parts(atlas)
 if(!cells[26]||cells[15]?.xmin!==137)return
 const paint=pose=>{
  const canvas=document.createElement('canvas')
  canvas.width=720;canvas.height=868
  const c=canvas.getContext('2d')
  c.scale(2,2);c.translate(-47,9)
  function draw(id,x,y,u,v,angle=0,sx=1,sy=sx){
   const {img,xmin,ymin}=cells[id-1]
   c.save()
   c.translate(x,y);c.rotate(angle*Math.PI/180);c.scale(sx,sy)
   c.drawImage(img,xmin-u,ymin-v)
   c.restore()
  }
  // The two upper arms meet the clavicle under the white cap sleeves.
  draw(5,181,276,333,35,53,.818)
  draw(5,287,258,333,35,1,.861)
  draw(16,227,207,227,207)
  draw(3,139,291,441,22,19,-.546,.64)
  draw(3,316,284,441,22,-9,.577,.69)
  // Far hand near the hip, near hand resting over the collar.
  draw(19,338,373,380,225,110,.946)
  draw(6,119,381,22,189,2,.94)
  draw(1,167,265,22,43,4,.85)
  c.save()
  c.translate(228,201);c.rotate((pose===2?-6:-1)*Math.PI/180);c.translate(-145,-127)
  draw(23,133,46,77,338,14,-1.06,1.041)
  draw(22,107,106,366,280,-24,-1,1)
  draw(2,145,76,145,76)
  if(pose===2)draw(9,149,109,228,127,1)
  else if(pose===1){
   draw(17,133,91,117,201)
   draw(18,175,96,160,210)
  }else{
   draw(14,133,93,132,171)
   draw(15,174,97,174,176)
  }
  draw(10,99,98,87,114,1,.77)
  draw(4,118,14,221,15,-12,.94)
  draw(20,123,15,56,232,61,.879)
  draw(21,122,22,57,276,9,.915)
  c.restore()
  return canvas.toDataURL('image/png')
 }
 return [0,1,2].map(paint)
}
