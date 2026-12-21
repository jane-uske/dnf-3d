import {T,PI,TAU,HALF,cos,sin,min,max,hypot,clamp,abs,smooth,noise,rng,color,tint} from './math.js'
import {groundSetup,forestWall,forestBelt,forestLight} from './grove-deck.js'
import {makeDoors,waystone} from './portcullis.js'
import {clearing,woodline,footbridge} from './sawmill.js'
import {seaFloor,seaWall,seaBridge,azimuth} from './observatory.js'
import {Pen} from './mesh.js'
import {env,surface} from './paint.js'
import {Scenery,plantTree,flowers,rock} from './woods.js'
import {barrel,crate,lantern,bell} from './town.js'
import {obelisk,wing,blaze,circle,portal,treasure} from './landmarks.js'
import './valley.js'
const brass=0xbc733a,gold=0xedb646,bronze=0x96582e,iron=0x574859,oak=0xf2c08d,white=0xffffff,alabaster=0xeee2c4
const field=()=>0
export const themes=[
 {sun:0xffe6af,shade:0x688cc4,mist:0x236f83,contrast:.94,sky:14.673,reach:34.7,floor:6,wall:8,col:0xffe9bc,rock:0x788478,trim:0xfaad39,light:0xffc357},
 {sun:0xaab3fc,shade:0x714c96,mist:0x302045,contrast:.814,sky:21.19,reach:42,floor:31,wall:33,col:0xc8b1ff,rock:0x6d669c,trim:0x963ef5,light:0xd673fc,dark:true},
 {sun:0xb7def6,shade:0x787fab,mist:0x8ab5cd,contrast:.913,sky:12.15,reach:75,floor:31,wall:41,col:0xfcebee,rock:0x9c9caf,trim:0xdab981,light:0x5bedff},
 {sun:0x90d3ff,shade:0x8184af,mist:0x4e6b9b,contrast:1,sky:17.68,reach:58,floor:31,wall:41,col:0xd9ebff,rock:0xe8ffff,trim:0xffce72,light:0x92edff,dark:true},
 {sun:0xffac8f,shade:0x9d6479,mist:0x581729,contrast:.728,sky:19.214,reach:52,floor:32,wall:32,col:0xffdeca,rock:0x88555e,trim:0xff8c26,light:0xff5828,dark:true},
 {sun:0xddade4,shade:0x825993,mist:0x261a43,contrast:.853,sky:21.61,reach:62,floor:32,wall:41,col:0xffeacf,rock:0xb89cae,trim:0xfbc05a,light:0xffb24c,dark:true},
 {sun:0xffdfc0,shade:0x8c86bc,mist:0xe9b197,contrast:.929,sky:17.79,reach:91,floor:31,wall:4,col:0xffefd8,rock:0xffe7ce,trim:0xfbc994,light:0xedeaff},
 {sun:0xffe5c7,shade:0x8697ba,mist:0x8cc4d4,contrast:.921,sky:15.28,reach:130,floor:101,wall:83,col:0xfff0db,rock:0xf4e6cd,trim:0xf6b442,light:0x74edfd}]
export function illuminate(view,w,a,t){
 const th=w.theme
 view.light(a.x,a.y,a.z,t,th.sky,w.id===2?.32:0,th.dark?-1:w.id===0?1:0)
 env.sunTint.value.set(...color(th.sun));env.shadeTint.value.set(...color(th.shade))
 env.day.value=th.dark?.13:.718
 env.mist.value.set(...color(th.mist));env.fogRange.value.set(w.id===0?7.32:7,th.reach)
 if(w.id===0){
  env.day.value=.599;env.elms.value=.743
  env.sunD.value.set(-.511,.849,.37).normalize()
  env.airGlow.value*=.679
  forestLight(w,a,t)
 }
}
export class Hall extends Scenery{
 constructor(graph){
  super(graph.id*37+136)
  this.limit=300;this.field=field;this.id=graph.id
  this.theme=themes[this.id]
  if(!this.id){this.yards=[];groundSetup(this,graph)}
  if(this.theme.dark){this.mats.vault=surface(['CEILING']);this.dep.vault=this.dep.solid}
  this.graph=graph;this.locked=null
  this.bounds=graph.rooms.map(r=>({x:r.x,z:r.z,rx:r.r,rz:r.r})).concat(graph.paths)
  this.boxes=[];this.gears=[];this.chests=[]
 }
 push(a,R=.338,foot=0){
  super.push(a,R,foot)
  if(this.locked){
   const {x,z,r}=this.locked
   a.x=clamp(a.x,x-r+R+.17,x+r-R-.17)
   a.z=clamp(a.z,z-r+R+.17,z+r-R-.17)
   return
  }
  let best=Infinity,bx=0,bz=0
  for(let q of this.bounds){
   let x=clamp(a.x,q.x-q.rx+R,q.x+q.rx-R),z=clamp(a.z,q.z-q.rz+R,q.z+q.rz-R)
   let d=(x-a.x)**2+(z-a.z)**2
   if(d<.000001)return
   if(d<best){best=d;bx=x;bz=z}
  }
  a.x=bx;a.z=bz
 }
}
export function model(w,p,x,y,z,yaw=0,cast=true){
 const m=new T.Mesh(p.toGeo(),w.mats.solid)
 m.rotation.y=yaw;m.position.set(x,y,z)
 m.receiveShadow=true;m.castShadow=cast
 if(cast)m.customDepthMaterial=w.dep.solid
 w.root.add(m);return m
}
function breakable(w,r,x,z,heal=false){
 const p=new Pen()
 if(heal){
  barrel(p,0,0,0,1.158)
  p.cyl(0,1.086,0,.382,.12,0xff733c,20,14)
  for(let i=0;i<4;i++)p.at(0,0,0,i*HALF,()=>{
   p.box(0,.568,.437,.341,.11,.024,0xffebbc,21)
   p.box(0,.568,.439,.117,.349,.026,0xffebbc,21)
  })
 }else if(w.r()>.54)barrel(p,0,0,0,1.216)
 else crate(p,0,0,0,1.139)
 let m=model(w,p,x,0,z,w.r(-.42,.42))
 w.boxes.push({x,z,y:0,radius:.61,open:false,model:m,heal,room:r})
}
function itemCache(w,r){
 const p=new Pen()
 treasure(p,0,0,0,1.58,0,true)
 w.chests.push({x:r.x,y:0,z:r.z,room:r,m:model(w,p,r.x,0,r.z),open:false})
}
function stripFloor(p,x,z,w,d,tex,c,u=1,v=1,y=0,subtle=true){
 p.at(x,y,z,0,()=>{
  const cols=Math.ceil(w*(w>70?.127:.811)),rows=Math.ceil(d*(d>70?.127:.811))
  p.grid(cols,rows,(s,t)=>{
   let q=tint(c,subtle?.934+.153*noise((x+s*w)*.623,(z+t*d)*.612):1)
   let edge=max(abs(s-.5),abs(t-.5))*2
   p.v((s-.5)*w,0,(.5-t)*d,s*u,t*v,tex,tint(q,subtle?1-.201*smooth(.767,1,edge):1))
  })
 })
}
function floorArt(w,r){
 let p=w.tile(r.x,r.z,'rock'),th=w.theme,h=r.r,id=w.id,R=r.r+.079
 if(id===7)seaFloor(w,r)
 else if(id===0)clearing(w,r)
 else{
  stripFloor(p,r.x,r.z,2*R,2*R,th.floor,tint(th.col,th.contrast),id===5?3.94:5,5)
  for(let j=0;j<4;j++)p.at(r.x,0,r.z,j*HALF,()=>{
   p.box(0,-.023,h-.57,h*2-1.27,.099,.281,iron,20)
   for(let f of [-1,1])p.box(0,.037,h-.57+.119*f,h*2-1.21,.044,.047,th.trim,20)
  })
  if(r.kind!=='@'&&(r.kind==='d'||r.kind==='B'||r.kind==='e'||r.kind==='w')){
   let l=r.kind==='B'?id===3?9.54:id===2||id===4?6.681:11.733:4.71
   stripFloor(p,r.x,r.z,l,l,id===5?36:id===3?35:id===2?40:id===4?32:42,tint(id===2?0x78b9d6:id===4?0xda8453:id===6?0xffddab:th.col,id===3?.572:id===5?.78:.749),1,1,.011,false)
   circle(p,r.x,.023,r.z,l*.507,.113,th.trim)
   circle(p,r.x,.021,r.z,l*.585,.063,th.trim)
   for(let i=0;i<24;i++){
    p.at(r.x,0,r.z,i*PI/12,()=>p.box(0,.016,l*.54,.142,.031,.343,th.trim,20))
   }
  }
 }
 for(let f of [-1,1]){
  let v=f*(h-1.657)
  breakable(w,r,r.x+v,r.z+h-2.193,f<0&&r.kind!=='@'&&r.i%2===0)
  if(r.kind!=='@')breakable(w,r,r.x+v,r.z-h+2.137,f>0&&r.kind!=='B')
 }
 if(r.kind==='h'){
  let p=w.tile(r.x,r.z)
  p.rings(r.x,0,r.z,[[-.22,1.69],[.175,1.78],[.227,1.524],[.511,1.454],[.568,1.33],[.427,1.206]],alabaster,4,18)
  p.cyl(r.x,.411,r.z,1.359,.109,0x58dbde,21,28)
  p.cyl(r.x,.542,r.z,1.473,.063,gold,20,24)
  obelisk(p,r.x,0,r.z,.41,1.921,alabaster)
  for(let s of [-1,1])wing(p,r.x,2.12,r.z,1.072,s)
  p.sphere(r.x,2.716,r.z,.336,.553,.336,0x9cffff,21)
  w.flows.push([r.x,1.483,r.z,.658])
  w.obstacle(r.x,r.z,1.441,2.78)
 }
 if(r.kind==='t')itemCache(w,r)
}

export function gearWheel(w,x,y,z,angle=0,size=1,velocity=.21,saw=false){
 const p=new Pen()
 p.matrix(0,0,0,0,0,0,size,()=>{
  let col=saw?0xb7c1c7:brass
  p.hoop(0,0,0,1.611,.216,col,20,40)
  p.hoop(0,0,.122,1.719,.047,gold,20,40)
  p.hoop(0,0,0,.592,.067,gold,20,24)
  for(let i=0;i<24;i++)p.matrix(0,0,0,0,0,TAU*i/24,1,()=>{
   if(saw)p.tube([[-.118,1.63,0,.221,.108],[.064,1.91,0,.141,.063],[.233,2.188,0,.008]],col,20,6,1,1,[1,0,0])
   else p.box(0,1.857,0,.274,.393,.263,i%2?bronze:brass,20)
   if(i%4===0){
    p.box(0,.929,0,saw?.331:.211,1.462,.113,col,20)
    p.sphere(0,1.611,.207,.083,.081,.076,iron,20,7,5)
   }
  })
  p.rod([0,0,-.39],[0,0,.311],.38,iron,20,12)
  p.rod([0,0,.23],[0,0,.39],.316,gold,20,16)
  p.rod([0,0,.27],[0,0,.431],.186,iron,20,8)
 })
 let m=model(w,p,x,y,z,angle,false)
 w.moving.push(t=>{m.rotation.order='YXZ';m.rotation.z=t*velocity})
 return m
}
function sawMill(w,p,size,a,x,z){
 p.at(0,0,-.211,0,()=>{
  for(let k=0;k<3;k++)p.box(0,.69+1.491*k,-1.773,8.28,1.48,2.76,tint(oak,.676),1,4.2,.75)
  for(let j=-2;j<=2;j++)p.box(j*2,2.38,0,.391,5.07,.43,oak,1,.22,3.6)
  for(let h of [.47,3.863,4.431])p.box(0,h,.197,8.806,.371,.291,oak,1,5.33,.282)
  p.box(0,5.319,-1.732,8.81,1.441,3.641,oak,1,5,1)
  for(let f of [-1,1]){
   p.beam([0,7.631,.217],[4.862*f,4.612,.217],.46,.49,oak)
   p.face([f*4.752,4.741,1.16],[f*4.752,4.741,-4.391],[0,7.638,-4.391],[0,7.638,1.16],0xb23728,2,1.216,1.4)
   p.beam([.23*f,7.768,1.163],[5.061*f,4.612,1.163],.32,.317,oak)
   p.card(f*3.095,1.645,.227,1.377,1.707,0,white,17)
   p.card(f*2.981,3.87,.495,1.67,1.64,0,0xcbbb88,16)
   lantern(p,2*f,3.424,.498,1.35)
   p.beam([0,4.433,.297],[f*3.877,6.424,.292],.189,.14,oak)
  }
  p.card(0,.047,.27,3.677,3.72,0,0xe8c98e,37)
  p.box(0,6.537,-1.53,1.517,1.894,2.511,oak,1)
  p.box(0,5.733,.45,1.063,3.252,.473,oak,1)
  p.box(0,4.83,.599,4.473,.351,.714,brass,20)
  p.box(2.976,5.973,-2.147,.942,3.928,.958,alabaster,4,1,2.657)
  p.box(2.976,7.994,-2.147,1.157,.223,1.157,iron,20)
 })
 gearWheel(w,x+sin(a)*.918,5.144,z+cos(a)*.918,a,.831,-.65,true)
 w.fire.push([x+cos(a)*2.976-sin(a)*2.147,7.93,z-sin(a)*2.976-cos(a)*2.147,-1.453])
}
function shards(p,x,y,z,col,size,r){
 for(let i=0;i<4;i++){
  let a=r(-.47,.47),s=r(.41,1.173)*size
  p.matrix(x+r(-.477,.477),y,z+r(-.227,.314),r(-.46,.244),a,a,s,()=>{
   p.rings(0,0,0,[[-.091,.187],[.41,.242],[1.513,.174],[2.024,.005]],col,20,6)
   p.tube([[.061,.086,.167,.021],[.063,.424,.217,.034],[.014,1.541,.172,.014],[0,1.994,.012,.001]],tint(col,1.37),21,6)
  })
 }
}
function cryptWall(w,p,offset,len,id,front,room){
 const r=w.r
 p.at(offset,0,0,0,()=>{
  let n=Math.max(2,Math.round(len/3.419))
  for(let j=0;j<n;j++){
   let d=len/n,X=(j+.5)*d-len*.5,h=r(3.29,5.201)
   p.rings(X,0,-.786,[[-.63,d*.686,1.872],[h*.37,d*.636,1.169],[h*.741,d*.669,1.686,.03,.09],
    [h,d*.483,.964,-.21,-.134],[h+.629,d*.16,.196,.057,.046],[h+.681,0]],0x928aa8,33,12,2.4,1.768,r(),([x,y,z],a,j)=>[x+.26*sin(a*7.5+j),y+.317*sin(j*.41+a*3.4),z])
   if(j%2===0)shards(p,X,-.21,1.046,0xac57ed,r(.754,1.13),r)
   if(j%2===1)p.card(X,1.364,1.171,4.431,3.63,r(-.131,.132),0xc5e5ff,43,-.056,.16)
   p.rings(X,0,-.79,[[5.13,0],[6.74,.571],[8.9,1.319],[12.264,2.108]],0x61507d,33,7,2.14,3)
   p.card(X,.083,1.44,2.412,1.913,.07,0x9370fc,15)
  }
  p.box(0,6.434,-1.876,len,13.32,.975,0x684e7c,33,n*1.32,4.16)
  if(front&&!offset){
   p.hoop(0,3.218,.427,3.012,.069,0x7c6fa1,20,32)
   p.card(0,.163,1.784,6.154,6.236,0,0xc7b8e8,43)
   p.matrix(0,3.12,1.844,0,0,0,1,()=>{
    for(let i=0;i<8;i++){
     const a=i*PI/4,q=cos(a),s=sin(a)
     p.tube([[q*.41,s*.58,.02,.048],[q*.721,s*.867,.064,.087],[q*1.11,s*1.28,.047,.026],[q*1.518,s*1.724,.012,.001]],0xaf7fbe,20,7)
     p.tube([[q*1.211,s*1.416,.032,.014],[q*2.733,s*2.768,-.048,.005]],0xc9a1c4,20,6)
    }
    p.matrix(0,0,0,0,0,0,[.746,1.116,1],()=>{
     p.hoop(0,0,0,.739,.072,0xba7c59,20,25)
     p.hoop(0,0,.049,.641,.035,0xf0c187,20,22)
     p.sphere(0,0,.071,.619,.62,.276,0x5b2063,20,20,12)
     p.sphere(0,0,.171,.502,.527,.226,0xc141a1,20,20,16)
     p.sphere(0,0,.331,.383,.391,.113,0xed63cb,21,20,13)
     p.sphere(0,0,.417,.104,.347,.051,0x4f235e,20)
     p.sphere(.122,.138,.46,.048,.071,.039,0xffc8f5,21)
    })
   })
  }
 })
}

function memorial(w,p,offset,len,id,front,room,x,z,a){
 const th=w.theme,r=w.r,rock=th.rock
 let h=id===3?9.87:id===5?8.41:id===4?6.6:id===2?2.29:1.244
 const n=Math.ceil(len/4.86)
 p.at(offset,0,0,0,()=>{
  p.box(0,h*.5-.51,-.63,len,h+1.02,1.331,rock,th.wall,len/3.79,h/3.13)
  for(let j of [.316,h-.19])p.box(0,j,.028,len,.286,1.21,rock,22,len*.52,.537)
  for(let j=0;j<=n;j++){
   const u=(j/n-.5)*len
   if(id===3||id===5){
    obelisk(p,u,0,.249,.533,h-.269,id===5?0xb68972:0x92b9cf)
    if(j===n)continue
    let dx=u+.5*len/n
    if(id===3){
     p.card(dx,1.832,.119,len/n-.672,h-2.724,0,0xe4e8ff,35)
     for(let i of [-1,1])p.beam([dx+i*(len/n-.684)*.5,h-3.112,.245],[dx,h-.644,.245],.183,.348,gold,20)
     p.box(dx,1.729,.132,len/n-.663,.183,.437,white,22)
     if(j%2===0)shards(p,u+.341,.02,.954,0x89d1eb,1.455,r)
    }else{
     p.card(dx,1.617,.128,len/n-.691,h-3.554,0,0xb69fa9,j%2===1?38:40)
     p.box(dx,1.487,.172,len/n-.51,.543,.463,brass,20)
     p.rod([dx,5.73,.549],[dx,9.525,.531],.043,iron,20,9)
     bell(p,dx,4.681,.547,1.43)
    }
   }else if(id===4){
    p.box(u,h*.57,.106,.776,h*1.24,.763,iron,32)
    for(let d of [.24,h*.61,h*1.11])p.box(u,d,.13,.89,.754,.91,brass,20)
    if(j===n)continue
    let dx=u+.5*len/n
    p.card(dx,1.048,.127,len/n-.761,3.911,0,white,39)
    p.box(dx,.758,.673,len/n-.74,.21,1.362,0xff7435,34)
    p.tube([[dx-.131,3.823,.665,.221],[dx,5.841,.561,.268],[dx-.481,6.327,.581,.264],[dx-1.531,6.331,.614,.266]],brass,20,12)
    p.box(dx,6.731,.639,.884,1.13,.811,iron,32)
   }else if(id===2){
    if(j%2===0&&len>5){
     obelisk(p,u,0,-.034,.697,4.811,rock)
     p.cyl(u,5.931,-.045,1.071,1.816,blueGray,2,12,.173)
     p.sphere(u,6.994,-.04,.274,.387,.274,th.light,21)
    }
    if(j<n){
     let dx=u+.5*len/n
     for(let k=0;k<2;k++)p.box(dx-.527+k*1.212,2.547,-.21,.873,.758,1.129,rock,4)
     p.card(dx,.362,.667,1.121,1.677,0,white,40)
    }
   }else{
    obelisk(p,u,0,-.07,.652,r(3.72,6.751),alabaster,j%2!==0)
   }
  }
  const frontPiece=front&&offset===0
  if(frontPiece){
   if(id===5){
    p.box(0,4.776,.916,8.82,8.816,1.276,0x57444a,32,3,3)
    p.card(0,.568,1.571,8.513,8.49,0,white,36)
    p.hoop(0,4.813,1.642,4.253,.168,gold,20,48)
    p.box(0,.643,1.051,9.69,.859,1.516,brass,20)
    for(let f of [-1,1]){
     wing(p,f*3.793,6.822,1.651,1.881,f,gold)
     gearWheel(w,x+sin(a)*1.912+cos(a)*5.477*f,3.742,z+cos(a)*1.912-sin(a)*5.477*f,a,.96,f*.532)
    }
    for(let i=0;i<2;i++){
     let p1=new Pen()
     p1.tube([[0,-.672,0,.078],[0,0,0,.123],[0,2.013+i*.869,0,.067],[0,2.298+i*.893,0,.177],[0,2.735+i*1.042,0,0]],gold,20,10)
     p1.sphere(0,0,.16,.39,.39,.19,0xe99561,20)
     let m=model(w,p1,x+sin(a)*(2.053+i*.18),4.833,z+cos(a)*(2.053+i*.18),a)
     w.moving.push(t=>{m.rotation.order='YXZ';m.rotation.z=i?.438-t*.095:-1.462-t*.034})
    }
   }else if(id===6){
    p.hoop(0,5.763,0,4.422,.217,gold,20,48)
    p.hoop(0,5.763,0,3.944,.085,white,21,48)
    for(let f of [-1,1])wing(p,0,4.567,.833,3.47,f,white)
    p.sphere(0,5.728,1.002,.847,1.462,.541,0x5db5ff,21)
   }else if(id===2){
    for(let f of [-1,1])p.cyl(f*4.446,4.173,-2.359,1.757,9.41,0xcccfeb,41,16,1.419,2.6,4.1)
    p.box(0,6.997,-2.193,8.599,.79,1.176,0xb5adb1,4,4,1)
    p.card(0,2.079,-.873,4.483,4.765,0,white,40)
    p.hoop(0,7.623,-.522,1.798,.236,gold,20,24)
    p.sphere(0,7.623,-.529,.642,1.239,.683,th.light,21)
   }else if(id===4){
    p.box(0,6.591,-1.753,5.614,13.471,3.421,iron,32,3,6)
    for(let f of [-1,1])gearWheel(w,x+cos(a)*4.678*f+sin(a)*.941,6.612,z-sin(a)*4.678*f+cos(a)*.941,a,1.521,f*.374)
   }else if(id===3){
    p.box(0,6.24,.713,6.036,13.59,1.613,0x807696,41,3,5)
    p.card(0,1.844,1.543,5.541,8.737,0,white,35)
    for(let f of [-1,1]){
     wing(p,0,4.512,1.774,2.147,f,alabaster)
     obelisk(p,3.23*f,0,1.047,.587,11.32,0xe9efff)
    }
    bell(p,0,3.957,1.971,1.752)
   }
  }
 })
}
const blueGray=0x7490b3
function side(w,room,j){
 const x=room.x,z=room.z,h=room.r,L=h*2.065,id=w.id,th=w.theme
 const a=j*HALF,X=x-h*sin(a),Z=z-h*cos(a),p=w.tile(X,Z)
 const door=room.doors.find(d=>hypot(d.x-X,d.z-Z)<1)
 const front=j===0
 let tall=[3.291,9,2.847,9.891,6,9.871,1.33][id]
 const intervals=door?[[-(L+5.711)/4,(L-5.711)/2],[(L+5.711)/4,(L-5.711)/2]]:[[0,L]]
 p.at(X,0,Z,a,()=>{
  if(!id){
   if(w.gran==null&&!door&&front&&room.kind==='B')sawMill(w,p,L,a,X,Z)
   if(w.gran==null||w.gran<2&&room.kind!=='B')woodline(w,p,room,j,door,X,Z,a)
   if(w.gran!=null)forestWall(w,p,room,j,door,X,Z,a)
  }
  for(let [u,l] of intervals){
   if(id===1)cryptWall(w,p,u,l,id,front,room)
   else if(id)memorial(w,p,u,l,id,front,room,X,Z,a)
   w.rect(X+cos(a)*u,Z-sin(a)*u,l,1.29,a,tall)
  }
  if(door&&id===0){
   waystone(p,door.other,th)
   for(let f of [-1,1]){
    lantern(p,2.282*f,3.369,.633,1.303,door.other.kind==='B'?0xff5427:0x83f8ff)
    w.lamps.push([X+sin(a)*.733+cos(a)*f*2.287,3.36,Z+cos(a)*.733-sin(a)*f*2.287,th.light,.531])
   }
  }else if(door){
   let c=id===0?oak:th.rock,material=id===0?1:22
   for(let f of [-1,1]){
    if(!id){
     p.box(3*f,2.439,.274,.716,5.57,.893,c,1,.66,3.169)
     p.beam([2.879*f,3.422,.279],[1.533*f,4.782,.279],.319,.441,c)
     p.card(f*2.825,2.677,.741,1.384,1.769,0,0xc4c992,16)
    }else{
     obelisk(p,f*3.287,.02,.179,.465,4.547,c)
     p.card(3.277*f,1.179,.762,.846,1.908,0,white,id===3||id===2?40:38)
    }
    lantern(p,2.394*f,3.638,.591,1.648,th.light)
    w.lamps.push([X+sin(a)*.773+cos(a)*f*2.39,3.627,Z+cos(a)*.773-sin(a)*f*2.39,th.light,1.2])
   }
   p.box(0,4.846,.12,7.947,.627,.982,c,material,4.28,.621)
   p.box(0,5.176,.12,8.217,.153,1.198,brass,20)
   p.hoop(0,4.881,.781,.644,.131,gold,20,16)
   p.card(0,4.346,.87,1.1,1.102,0,white,door.other.kind==='B'?42:28)

  }
 })
 if(id===0||id===4||id===1){
  for(let f of [-1,1]){
   const a1=X+cos(a)*f*5.219+sin(a)*1.531,b1=Z-sin(a)*f*5.219+cos(a)*1.531
   if(door||j===0)blaze(w,a1,b1,th.light,id===0?.99:1.341,id===0?.714:.887)
   if(id===4)w.fire.push([a1,0,b1,1.463])
  }
 }
}

function corridor(w,path){
 const {a,b,vx,vz}=path,th=w.theme,id=w.id
 let L=31-a.r-b.r,x=a.x+vx*(a.r+L*.5),z=a.z+vz*(a.r+L*.5),p=w.tile(x,z)
 const yaw=Math.atan2(vx,vz)
 p.at(x,0,z,yaw,()=>{
  if(!id)footbridge(p,L)
  else stripFloor(p,0,0,5.61,L+.267,th.floor,th.col,1.641,L*.326,-.004)
  for(let d of [-1,1]){
   let x1=d*2.92
   if(id){
    p.box(x1,.185,0,.827,1.531,L,th.rock,th.wall,1,1)
    p.box(x1,.954,0,.908,.196,L,th.trim,20)
    for(let j=0;j<4;j++)p.box(x1,1.149,L*((j+.5)*.25-.5),1.037,.423,1.047,th.rock,22)
    if(th.dark){
     p.box(x1,3.45,0,.746,7.39,L,th.rock,th.wall,1,3)
     p.card(2.549*d,1.471,0,2.187,3.755,-HALF*d,white,id===3?35:id===1?43:id===4?39:38)
    }
   }
   w.rect(x+cos(yaw)*x1,z-sin(yaw)*x1,.572,L,yaw,th.dark?7.38:1.36)
  }
  for(let j=-1;j<=1;j++)for(let f of [-1,1]){
   p.beam([f*1.19,.045,j*1.541-.37],[0,.045,j*1.541+.25],.074,.151,th.trim,20)
  }
 })
}
function millForest(w){
 const r=rng(312794)
 const avoid=(x,z,extra)=>w.yards.some(q=>abs(q.x-x)<q.rx+.979&&abs(q.z-z)<q.rz+.928)||w.bounds.some(q=>abs(q.x-x)<q.rx+extra&&abs(q.z-z)<q.rz+extra)
 for(let k=0;k<1176;k++){
  const x=r(-81,57),z=r(-149,56)
  if(avoid(x,z,3.6))continue
  const dist=w.bounds.reduce((m,q)=>min(m,hypot(max(0,abs(x-q.x)-q.rx),max(0,abs(z-q.z)-q.rz))),1e3)
  if(dist>58||r()>.483)continue
  const s=r(.72,1.62)*(dist>22?1.32:1)
  if(w.yards.some(q=>abs(q.x-x)<q.rx+2.348*s&&abs(q.z-z)<q.rz+2.348*s))continue
  plantTree(w,x,z,s,r()>.851?1:0,false,r(.754,1.17))
  if(dist<26){
   const p=w.tile(x,z,'sprig')
   for(let i=0;i<4;i++){
    const b=HALF*i+r(.091,.661)
    p.card(x+cos(b)*1.61,-.41,z+sin(b)*1.61,r(2.3,5.7),r(1.619,3.21),b,0x6b806e,i%2?12:15,r(-.41,.23),.81,0xe5ffe5)
   }
  }
 }
 for(let room of w.graph.rooms)for(let i=0;i<185;i++){
  const u=r(0,TAU),rad=room.r+r(1.45,9.6)
  const x=room.x+rad*sin(u),z=room.z+rad*cos(u)
  if(avoid(x,z,1.62))continue
  if(r()<.137)rock(w.tile(x,z,'rock'),x,-.319,z,r(.742,2.442),0x697448,i)
  else flowers(w,x,z,r(.69,3.8),r.pick([12,13,15,15,14]),0xcadfb8)
 }
}
export function buildHall(graph){
 const w=new Hall(graph)
 for(let r of graph.rooms){
  floorArt(w,r)
  for(let j=0;j<4;j++)(w.id===7?seaWall:side)(w,r,j)
  if(w.theme.dark){
   let p=w.tile(r.x,r.z,'vault')
   p.box(r.x,12.518,r.z,r.r*2+.53,.671,r.r*2+.53,0x66567a,w.id===1?33:41,6,6)
  }
 }
 for(let path of graph.paths)(w.id===7?seaBridge:corridor)(w,path)
 const q=graph.spawn
 let p=w.tile(q.x,q.z)
 p.at(q.x,0,q.z+5.843,PI,()=>{
  p.hoop(0,1.778,0,1.756,.187,brass,20,32)
  p.hoop(0,1.778,.087,1.612,.081,0x8bf5ff,21)
  for(let f of [-1,1])wing(p,0,3.413,0,.698,f)
 })
 portal(w,q.x,1.781,q.z+5.843,0,0x308dff,1.601)
 const base=w.tile(-10,-10,'rock')
 let id=w.id
 if(id===7)azimuth(w)
 else stripFloor(base,0,-92,530,520,id===4?34:id===0?58:id===2||id===6?3:33,id===2||id===6?0xabc5fd:id===0?0x718699:0x896385,58,64,id===0?-.36:id===4?-1.276:-4)
 if(id===0){if(w.gran==null)millForest(w);else forestBelt(w)}
 if(id===2||id===6){
  for(let j=0;j<58;j++){
   let x=w.r(-79,106),z=w.r(-190,79)
   if(w.bounds.some(a=>abs(a.x-x)<a.rx+3&&abs(a.z-z)<a.rz+3))continue
   obelisk(w.tile(x,z),x,-8,z,w.r(1,3),w.r(15,38),w.theme.rock,true)
  }
 }
 makeDoors(w)
 w.finish()
 // A closed room's opaque far fog hides whole chunks of the maze.
 // Cull outside the horizon, allowing for a full scene tile and shadow casters.
 for(const batch of w.groups){
  if(batch.kind==='earth'||batch.kind==='horizon'||batch.kind==='vault')continue
  const limit=w.theme.reach+36
  if(batch.far>limit)batch.far=limit
 }
 return w
}

