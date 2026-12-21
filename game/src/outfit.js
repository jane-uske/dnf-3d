import {T,PI,sin,cos,tint,tone,color} from './math.js'
import {Pen} from './mesh.js'
import {gold,brass,lock} from './rig.js'
import {cloth} from './wear.js'
import {classes} from './book.js'
// Clothing ornaments follow the weapon rig bone palette. Slots share their small immutable geometry.
const cache=new Map()
const stone=[0x9d5834,0x50c7fc,0xbd78f8,0xec466e,0xffbc31]
const rim=[0x92532e,0xb0cbe4,0xb8a1c9,0xf7a159,0xffda84]
const lining=[0x502a1f,0x23477c,0x49305d,0x762135,0x824421]
// The shield sits on a curved plate. It is visible from the reverse
// conversation shot as well as from behind on the road.
function insignia(p,k,f,sz,rank){
 const steel=k===0&&f===1,gem=stone[rank],foil=tone(rim[rank],gold,.46)
 const black=0x332334,wax=lining[rank]
 p.matrix(f*(steel?.106:.101)*sz,steel?.001:-.007,.003,-.305,f*PI/2,0,sz,()=>{
  const contour=(w,h,z)=>[[0,h,z],[-w,0,z],[0,-h,z],[w,0,z]]
  const link=(a,b,c,i=20)=>{
   for(let j=0;j<4;j++){
    let l=(j+1)%4
    p.face(a[j],a[l],b[l],b[j],c[j],i)
   }
  }
  for(let sign of [-1,1]){
   const u=sign
   p.tube([[.019*u,-.026,.006,.014],[.042*u,-.019,.005,.009],[.063*u,.008,-.008,.006],[.068*u,.021,-.025,0]],brass,20,8)
   p.tube([[.019*u,-.018,.011,.006],[.046*u,-.012,.004,.007],[.062*u,.008,-.007,.005],[.068*u,.021,-.022,0]],gold,20,8)
   p.tube([[.011*u,.024,.009,.004],[.028*u,.02,.009,.006],[.036*u,.032,.004,.006],[.036*u,.043,-.003,.004],[.024*u,.041,-.002,0]],gold,20,7)
   if(rank>2)p.tube([[.03*u,-.029,.01,.008],[.049*u,-.027,.003,.009],[.068*u,-.014,-.004,.005],[.084*u,.009,-.028,0]],foil,20,8)
   p.sphere(.046*u,.002,.004,.0058,.006,.005,gold,20,8,6)
  }
  const base=contour(.048,.064,-.008),bead=contour(.043,.06,.011)
  const top=contour(.038,.054,.016),under=contour(.032,.044,.015)
  const ring=contour(.026,.04,.021),stoneFace=contour(.021,.034,.021)
  const inner=contour(.009,.019,.03)
  link(base,bead,[brass,black,black,brass])
  link(bead,top,[0xffe19b,brass,foil,gold])
  link(top,under,[brass,wax,wax,brass],0)
  link(under,ring,[0xffe6ad,gold,brass,gold])
  link(ring,stoneFace,[wax,black,black,wax],0)
  link(stoneFace,inner,[tone(gem,0xffffff,.61),tint(gem,.73),tint(gem,.35),tint(gem,.58)],0)
  for(let j=0;j<4;j++){
   const c=[tone(gem,0xfffabb,.28),gem,tint(gem,.81),tint(gem,.62)][j]
   p.face(inner[j],inner[(j+1)%4],[0,.005,.033],null,c,j===1?21:0)
  }
  p.sphere(-.008,.013,.031,.0033,.0041,.0022,0xffedb4,21,7,4)
  p.tube([[0,-.046,.012,.007],[0,-.06,.012,.01],[0,-.079,.007,0]],gold,20,7)
 })
}
function accessory(k,slot,rank){
 const id=k*100+slot*10+rank
 if(cache.has(id))return cache.get(id)
 const p=new Pen(),c=stone[rank],edge=rim[rank],dark=lining[rank],emit=rank>1?21:20
 for(let f of [-1,1]){
  if(slot===1&&rank>0){
   let z=k===3?-.004:0,sz=k===3?.793:k===1?.814:k===2?.89:1
   p.bone=f<0?4:7
   if(k!==0||f===-1)p.at(0,0,z,0,()=>{
    p.rings(0,0,0,[[-.093,.097,.106],[-.071,.107,.113],[-.048,.108,.111],[.027,.091,.098],[.062,.066,.073],[.075,.028,.034],[.076,0,0]],dark,20,17)
    p.rings(0,0,0,[[-.089,.101,.117],[-.077,.109,.117]],edge,20,16)
    for(let side of [-1,1])p.tube([[0,.073,.003,.021],[f*.047,.068,.045*side,.018],[f*.074,.016,.071*side,.011],[f*.066,-.076,.089*side,.009]],edge,20,8)
   },sz)
   if(rank>=2){
    insignia(p,k,f,sz,rank)
    for(let j=0;j<rank-1;j++){
     let y=-.119-j*.041
     p.rings(0,0,0,[[y,.087*sz,.089*sz],[y+.017,.091*sz,.093*sz],[y+.05,.082*sz,.091*sz]],j%2?dark:tint(dark,1.17),20,16,1,1,0,([x,y,z],a)=>[x,y-.022*f*sin(a),z])
     p.rings(0,0,0,[[y,.089*sz,.092*sz],[y+.012,.093*sz,.094*sz]],edge,20,16,1,1,0,([x,y,z],a)=>[x,y-.022*f*sin(a),z])
    }
   }
   if(rank===4){
    for(let j=0;j<3;j++){
     let y=.062-j*.033
     lock(p,[[.056*f,y-.046,-.014,.022],[.108*f,y,-.019,.034],[.146*f,y+.023,-.038,.019],[.172*f,y+.056,-.099,0]],brass,edge)
    }
   }
   p.bone=0
   p.box(f*.074,.128,.105,.018,.04,.021,edge,20)
   p.sphere(.073*f,.127,.119,.007,.009,.009,c,emit,7,6)
  }
  if(slot===2){
   p.bone=f<0?11:14
   const u=k===3?.93:1
   p.at(0,-.195,-.006,0,()=>{
    p.rings(0,0,0,[[-.142,.068,.078],[-.097,.077,.083],[-.01,.086,.097],[.017,.092,.102],[.026,.084,.094]],dark,rank?20:23,17)
    for(let j=0;j<3;j++){
     p.rings(0,0,0,[[.01,.091,.104],[.026,.093,.105]],edge,20,16,1,1,0,([x,y,z],a)=>[x*(1-j*.094),y-j*.061+.017*cos(a),z*(1-j*.103)])
    }
    p.tube([[0,-.122,.077,.001],[0,-.052,.089,.026],[0,.007,.1,.032],[0,.064,.074,0]],edge,20,7)
    p.sphere(0,-.017,.117,.015,.027,.01,c,emit,7,5)
    if(rank>=2)p.tube([[.061*f,-.052,.018,.013],[.083*f,.019,-.065,.022],[.103*f,.083,-.109,0]],edge,20,7)
   },u)
   if(rank>=2){
    p.bone=f<0?12:15
    p.rings(0,0,.136,[[-.084,.077,.087],[-.048,.078,.09],[-.034,.063,.08],[-.022,.038,.05],[-.018,0]],dark,20,16)
    p.tube([[-.072,-.077,.103,.007],[-.063,-.039,.117,.008],[0,-.014,.137,.009],[.063,-.039,.117,.008],[.072,-.077,.103,.007]],edge,20,7)
   }
  }
  if(slot===3&&f===1){
   p.bone=9
   p.rod([.029,-.093,.028],[.029,-.071,.028],.031,edge,20,10)
   p.sphere(.057,-.082,.029,.009,.012,.012,c,emit,9,5)
  }
  if(slot===4){
   p.bone=1
   const d=k===0?.128:k===2?.126:.153
   for(let j=0;j<12;j++){
    let u=j/12,y=.413-.194*u
    p.sphere(f*.103*(1-u**1.47),y,d-.07*(1-u)**2+.012*sin(u*PI),.008,.011,.008,j%3?edge:gold,20,6,4)
   }
   if(f===1){
    p.hoop(0,.201,d,.025,.006,edge,20,13)
    p.tube([[0,.129,d,.002],[0,.178,d+.011,.027],[0,.204,d,.009]],c,emit,6)
   }
  }
 }
 const g=p.toGeo()
 cache.set(id,g)
 return g
}
export function adorn(rig,k,items,job,weave){
 const pack=cloth(rig,k,weave)
 const blade=items[0],level=blade.plus||0
 const glow=job?classes[k].jobs[job-1][4]:stone[blade.tier]
 rig.main.uniforms.forging.value.set(...color(glow),.11*level+(job?.24:blade.tier?.065:0))
 const pieces=rig.pieces||(rig.pieces=[])
 for(let i=1;i<=5;i++){
  const e=items[i]
  let q=pieces[i]
  if(i===5?pack:e&&(i!==1||e.tier>0)){
   let geo=i===5?pack:accessory(k,i,e.tier)
   if(!q){
    const fill=new T.Mesh(geo,rig.main),ink=new T.Mesh(geo,rig.outline)
    fill.frustumCulled=ink.frustumCulled=false
    fill.receiveShadow=fill.castShadow=true
    fill.customDepthMaterial=rig.depth
    rig.node.add(fill,ink)
    q=pieces[i]={fill,ink}
   }
   q.fill.geometry=q.ink.geometry=geo
   q.fill.visible=q.ink.visible=true
  }else if(q)q.fill.visible=q.ink.visible=false
 }
}

