import {sin,cos,tint,rng,TAU,clamp,mix,smooth} from './math.js'

// Keep the creepers on the same scalloped surface as the trunk. Interpolate
// in the mesh's own two triangles so a sapling has no detached leaves.
export function knot([x,y,z],a,j){
 const v=1+.12*sin(a*5+j*.37)+.09*cos(a*3-j*.67)
 return [x*v,y,z*v]
}
const onBark=rows=>(h,a,push=0)=>{
 let j=1
 while(rows[j][0]<h&&j<rows.length-1)j++
 const u=a*16/TAU,f=Math.floor(u),t=u-f
 const w=clamp((h-rows[j-1][0])/(rows[j][0]-rows[j-1][0]))
 const pin=(i,l)=>{
  const [y,r,s=r,c=0,d=0]=rows[i]
  let b=TAU*l/16
  return knot([c+r*sin(b),y,d+s*cos(b)],b,i)
 }
 const high=t+w>1
 const first=pin(j-1,f+1),second=pin(j,f),third=high?pin(j,f+1):pin(j-1,f)
 const A=high?1-w:t,B=high?1-t:w
 const pair=k=>first[k]*A+second[k]*B+third[k]*(1-A-B)
 return [pair(0)+push*sin(a),h,pair(2)+push*cos(a)]
}

function shelf(p,[x,y,z],a,s,old){
 const cap=old?0x984925:0xd77024
 const tiers=[
  [-.31,.09,.13,0,-.194,0x804e31],
  [-.167,.521,.516,0,-.116,0xe59b58],[-.091,.953,.763,0,.087,0xffd38b],
  [-.025,1,.814,0,.116,0xffffb1],[.039,.986,.769,0,.136,0xffb444],
  [.111,.762,.697,0,.062,cap],[.127,.501,.443,0,-.016,0x873d23],
  [.197,.329,.238,0,-.124,cap],[.214,0,0,0,-.181,0x692c22]
 ]
 p.matrix(x,y,z,.039*cos(a),a,.062*sin(a*3),s,()=>{
  p.rings(0,0,0,tiers,cap,0,13,1,1,0,([x,y,z],u)=>{
   const h=1+.069*sin(3*u)+.048*cos(5*u)
   return [x*h,y+.069*sin(3*u)*z,z*h]
  })
 })
}

function fronds(p,at,h,a,col,r){
 const [x,y,z]=at(h,a,-.037)
 p.at(x,y,z,a,()=>{
  for(let j=-1;j<2;j++){
   let scale=r(.76,1.193),angle=j*1.013+r(-.211,.211),lean=j===0?.2:r(.5,.726)
   p.grid(3,3,(u,t)=>{
    const side=(u-.5)*scale*(.335+.438*smooth(0,.44,t))
    const v=Math.abs(u-.5)
    const base=(.716*t*.98+.059+side*side*.634)*scale
    const arc=base*(lean+.411*t)*(.88+.189*v)
    const lift=(.728*t-.413*t*t*lean)*scale-.031-.293*side*side
    p.v(side*cos(angle)+arc*sin(angle),lift,-side*sin(angle)+arc*cos(angle),u,t,12,tint(col,.658+.42*t),t*.276)
   })
  }
 })
}
function ivy(p,at,a,h,span,len,col){
 p.grid(5,4,(u,v)=>{
  const y=h-(1-v)*len,delta=a+(u-.5)*span+.126*sin(v*3.75+a)
  const pos=at(y,delta,.071+.06*sin(u*5.31+a)**2-.156*smooth(.81,1,v))
  p.v(...pos,u,v,16,tint(col,.829+.289*v),(.82-v)*.111)
 })
}

// Four families with an independent seed preserve world placement.
export function oldGrowth(p,seed,variant,rows){
 const r=rng(seed*971+variant*347),mode=seed%4,fall=variant===2,night=variant===1
 const at=onBark(rows)
 if(mode===0||mode===2){
  const start=seed*.763529,low=mode===2?.461:1.353
  const steps=mode===2?3:5
  for(let j=0;j<steps;j++){
   const q=j/(steps-1),u=low+j*.182+r(-.055,.055),k=1-.412*q
   const a=start+.378*sin(q*5)+.356*q
   const rad=r(.224,.359)*k
   shelf(p,at(u,a,.12*rad),a,rad,!!(j%2))
  }
 }
 const col=night?0x87bfed:0xf8ffd4
 if(mode===1||mode===2||night){
  const vine=[]
  const turn=(seed%2?1:-1)*r(1.742,3.27)
  for(let j=0;j<=19;j++){
   const t=j/19,theta=seed*.93+turn*t+.446*sin(t*5.877+.3),y=-.279+t*4.631
   const thickness=mix(.092,.031,t)
   vine.push([...at(y,theta,.023-.097*smooth(.87,1,t)),thickness])
   if(j%4===0&&j>2&&j<19&&!fall)ivy(p,at,theta,y+.191,r(1.06,1.618),r(.872,1.554),col)
  }
  p.tube(vine,night?0x626789:0xa88c64,8,6,.214,1.496)
 }
 if(fall)return
 const count=mode===1?2:1
 for(let j=0;j<count;j++){
  const a=seed*.237+TAU*j/count+r(-.297,.29),h=r(.876,2.967)
  fronds(p,at,h,a,col,r)
  if(mode===3||mode===0)ivy(p,at,a,h+1.057,r(1.247,2.139),r(1.122,1.976),col)
 }
}


// An older trunk forks along the ground. Keep the buried ends below the
// sampled slope, and take all the extra variation from a separate seed.
export function buttress(p,a,h,length,scale,bark,index,seed){
 const x=sin(a),z=cos(a),r=rng(seed*93+index*497)
 const point=(radius,side,y,thick,col=bark,tall=1)=>[x*radius+z*side,y,z*radius-x*side,thick,tall*thick,col]
 const fork=index%3===0
 const d=r(.119,.31)*(index%2?-1:1)
 const base=.82+.21*scale,end=length+.184*(scale-.93)
 const relief=r(.82,1.176)
 const u=base+(end-base)*.532
 const main=[
  point(.223,-d*.361,h,.105),
  point(.624*scale,d*.113,.815,.227*scale,bark,1.221),
  point(base,d,.251,.297*scale,0xbeb085,1.096*relief),
  point(u,d*.267,.109,.213*relief,0xafac7b),
  point(end,-d*.948,.067,.139,0x939769,.89),
  point(end+.237,-d*.711,.011,.069,0x787c58),
  point(end+.489,d*.511,-.172,.008,0x605c51)
 ]
 p.tube(main,bark,8,7,.54,1.318,[z,0,-x])
 if(fork){
  const q=d>=0?1:-1
  p.tube([main[2].slice(0,3).concat(.089),point(u,d+.14*q,.116,.148,0xa8a374),
   point(u+.14,d+.424*q,.063,.092,0x858a63),
   point(u+.467,d+.516*q,.014,.057,0x818559),
   point(u+.574,d+.921*q,-.18,.005,0x545643)],bark,8,5,.279,.755)
 }
}

