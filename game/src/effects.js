import {V,PI,TAU,HALF,sin,cos,exp,max,min,clamp,mix,smooth,dist,rand,color,tone} from './math.js'
import {Kinetics} from './folio.js'
import {answer,hammer,bearing,bronzePaint} from './resonance.js'
import {tideStrike} from './tidefront.js'
import {ribbon} from './trails.js'
import {arrival} from './tactics.js'
import {spindle,footmark,leadIn,chantMark} from './omens.js'
import {artMoment,illuminate} from './flourish.js'
import {env} from './paint.js'
import {Brush,sigil,warning,filament} from './brush.js'
import {Pebbles} from './cairn.js'
import {Afterimages} from './echo.js'
import {Dust} from './particles.js'
import {classes} from './book.js'
const center=u=>V(u.x,u.y+u.air+min(1.62,(u.data?.scale||1)*.835),u.z)
const roots=u=>V(u.x,u.y+.047,u.z)
export class Effects{
 constructor(view,lens,company){
  this.flames=window.localLibrary?.leaves?new Kinetics(view):null
  this.stones=new Pebbles(view.scene)
  this.dust=new Dust(view.scene);this.echo=new Afterimages(view.scene)
  this.g=new Brush(view.scene)
  this.f=new Brush(view.scene,true)
  this.g.camera=this.f.camera=view.camera
  this.lens=lens;this.view=view;this.team=company
  this.list=[];this.allyTrail=[];this.trail=[];this.rays=[];this.power=0;this.timer=0
 }
 clear(){
  this.list.length=this.allyTrail.length=this.trail.length=this.rays.length=this.dust.bits.length=0
  this.flames?.clear();this.echo.clear();this.stones.clear();this.power=0;env.spotLightRGB.value.setScalar(0)
 }
 add(type,life,props){
  this.list.push({type,t:0,life,...props})
 }
 light(v,col,k){
  env.spot.value.copy(v)
  env.spotLightRGB.value.set(...color(col)).multiplyScalar(k)
 }
 nova(v,c,n=9,s=1,splash=false){
  let points=[]
  for(let i=0;i<n;i++){
   let a=i*TAU/n+rand(-.23,.23)
   points.push([cos(a),sin(a),rand(.516,1.319)*s,rand(.036,.082)*s])
  }
  this.add('hit',splash?.133:.176,{v,c,points,s,splash})
  this.dust.sparks(v.x,v.y,v.z,c,Math.round(n*1.19),s)
 }
 wave(v,c,maxR=3,k=1,life=.429){
  this.add('wave',life,{v,c,maxR,k})
 }
 rain(v,c,n=4,s=1,ice=false){
  for(let i=0;i<n;i++){
   const a=i*2.4
   const p=v.clone().add(V(cos(a)*s*rand(.23,1.182),0,sin(a)*s*rand(.23,1.182)))
   let h=rand(1.264,2.778)*s
   this.add(ice?'spike':'fall',ice?.65:.378,{v:p,c,height:h,dx:.4*cos(a),dz:.4*sin(a)})
  }
 }
 bolt(v,c){
  let points=[v]
  for(let j=0;j<8;j++)points.push(v.clone().add(V(rand(-.51,.51),j*.851+.78,rand(-.51,.51))))
  this.add('bolt',.264,{v,c,points})
 }
 aura(u,c,s=1){
  const v=roots(u)
  this.wave(v,c,2.8*s)
  for(let j=0;j<29;j++){
   const a=TAU*j/29
   this.dust.emit(v.x+.75*sin(a),v.y,v.z+.75*cos(a),0,rand(1.9,3.45),0,rand(.023,.061),c,rand(.56,1.31),-.16,2,1,rand(3,9),HALF)
  }
  this.add('aura',1.32,{v,c,s})
 }
 on(key,x,b){
  const d=this.dust,{u,a,e,m,h,impact}=x
  const {p}=b
  switch(key){
   case 'ward':case 'chime':case 'hymn':case 'absorb':answer(this,key,x,b);break
   case 'spike':{
    const from=center(u)
    if(x.fall)this.add('airStreak',.199,{v:from,c:m.color,u,depth:u.air,phi:m.yaw})
    break
   }
   case 'groundstrike':{
    const point=roots(u)
    d.sparks(point.x,point.y+.061,point.z,x.c,15,1.212)
    d.cloud(point.x,point.y,point.z,10,1.411)
    this.wave(point,x.c,x.k===4?2.136:1.634,1.21,.298)
    if(x.k===4||x.k===3)this.wave(point,0xffefd7,1.438,.711,.176)
    this.lens.recoil(.046,.083)
    break
   }
   case 'asheFork':{
    const point=roots(a)
    this.wave(point,x.color,x.radius,1.35,.34)
    d.sparks(a.x,a.y+.18,a.z,x.color,22,1.35)
    d.cloud(a.x,a.y,a.z,14,1.85)
    this.light(point,x.color,.95)
    this.lens.recoil(.058,.12)
    if(this.flames)this.flames.add('quake',point,x.radius*1.9,x.radius*1.75,.42,{floor:true,alpha:1.05,col:x.color})
    break
   }
   case 'land':
    if(u===b.a)u.landing=.18
    if(x.v>4&&dist(u,b.a)<18)d.cloud(u.x,u.y,u.z,5,.771)
    break
   case 'step':case 'jump':
    d.cloud(a.x,a.y,a.z,key==='jump'?5:2,key==='jump'?.91:.423)
    break
   case 'dash':
    d.cloud(a.x,a.y,a.z,10,1.37)
    this.add('dash',.314,{v:center(a),dir:a.dashYaw,c:0x91cfff,owner:a})
    break
   case 'keepsake':
    this.aura(a,x.r.color,.437)
    d.sparks(a.x,a.y+.66,a.z,x.r.color,12,.994)
    break
   case 'evade':this.aura(a,0x31c9ff,.56);break
   case 'start':
    if(m.rush){
     d.cloud(a.x,a.y,a.z,5,.736)
     d.sparks(a.x,a.y+.122,a.z,m.color,5,.483)
    }
    if(m.i>=0){
     d.sparks(a.x,a.y+.86,a.z,m.color,6,.552)
     if(m.i>=4){this.aura(a,m.color);this.lens.recoil(.042,.468);this.power=.34}
    }
    break
   case 'swing':{
    const c=m.color,k=p.k
    let v=impact?roots(impact):V(m.x,b.w.field(m.x,m.z)+.094,m.z)
    if(m.grab){
     if(h.knee){
      this.add('arc',.163,{v:V(a.x,a.y+.83,a.z),c,r:1.09,yaw:a.yaw,tilt:1.463,flip:1,heavy:false,k:1,skill:true})
     }
     if(h.drop){
      const q=V(m.x,b.w.field(m.x,m.z)+.04,m.z)
      if(k===2){
       const end=V(m.x,m.impactY||q.y+1.63,m.z)
       for(let f of [-1,1])this.rays.push({guest:x.guest,m,h:{...h,clip:f>0?'shoot2':'shoot'},v1:end.clone().add(V(.086*f,.061*f,0)),gun:true})
       d.sparks(end.x,end.y,end.z,0xffbd67,18,1.39)
       this.wave(q,c,1.56,.512,.25)
      }else{
       this.wave(q,c,h.radius,1.01,.379)
       d.sparks(q.x,q.y+.26,q.z,c,17,1.18);d.cloud(q.x,q.y,q.z,17,1.74)
       this.light(q,c,.722)
       if(k===3){this.add('pull',.26,{v:q,c,r:h.radius});this.bolt(q,c)}
       else this.add('arc',.188,{v:center(a),c,r:k?1.706:2.307,yaw:a.yaw,tilt:-1.52,flip:1,heavy:true,k,skill:true})
      }
     }
     break
    }
    if(m.flight&&!h.echo&&(k===0||k===1||k===4)){
     const i=m.idx,r=k===1?1.187:k===4?2.213:1.916
     const tgt=x.targets.includes(m.target)?m.target:x.targets[0]
     const src=center(a);src.y+=.151
     const end=tgt&&center(tgt)
     const dy=end?end.y-src.y:0
     src.y+=dy*.41
     const tilt=i===2?-1.517:i===1?(k===1?.073:-.323):k===1?.313:.551
     this.add('arc',h.heavy?.207:.159,{v:src,c:k===0?0x99d9ff:m.color,
      r,yaw:a.yaw,tilt,flip:i===1?-1:1,heavy:h.heavy,k,skill:false,dy:dy*.596})
     break
    }
    if(m.rush&&h.close&&!h.echo){
     const height=[1.029,.989,.323,.857,.909][k],r=[2.242,1.294,1.59,2.428,2.163][k]
     const pivot=V(a.x,a.y+height,a.z)
     this.add('arc',k===2?.146:k===4?.243:.196,{v:pivot,c,r,yaw:a.yaw,tilt:[.459,1.317,.113,.073,.286][k],flip:1,heavy:h.heavy,k,skill:true})
     if(k===3){
      this.add('pull',.268,{v,c,r:h.radius*.948})
      this.add('arc',.237,{v:pivot,c,r:r*.89,yaw:a.yaw+PI,tilt:-.073,flip:1,heavy:false,k,skill:true})
     }
     if(k===2||k===4){
      const ground=V(a.x+sin(a.yaw)*1.171,a.y+.047,a.z+cos(a.yaw)*1.171)
      d.cloud(ground.x,a.y,ground.z,k===4?11:6,k===4?1.632:.768)
      d.sparks(ground.x,ground.y,ground.z,c,k===4?12:8,.772)
      if(k===4)this.wave(ground,c,1.682,.638,.283)
     }
     break
    }
    if(k===4){hammer(this,b,x,v);break}
    if(m.art)artMoment(this,b,x,v)
    if((k===2||k===3)&&!h.echo&&!m.art){
     let v1=impact?center(impact):V(a.x+sin(m.yaw)*h.reach,a.y+1.04,a.z+cos(m.yaw)*h.reach)
     if(h.shape==='area')v1.y=v.y+.31
     if(!impact){
      let start=center(a)
      const cut=b.w.ray(start.x,start.y+.18,start.z,v1.x,v1.y,v1.z)
      if(cut<1){
       v1.lerp(start,1-cut+.011)
       d.sparks(v1.x,v1.y,v1.z,c,6,.453)
      }
     }
     this.rays.push({m,h,guest:x.guest,v1,gun:k===2})
     if(m.flight&&m.idx===2){
      if(k===2)this.rays.push({m,h:{...h,clip:'shoot2'},guest:x.guest,v1,gun:true})
      else this.add('rosette',.247,{v:v1,c,yaw:m.yaw})
     }
     if(k===2&&h.fan){
      for(let i of [-1,1]){
       let r=m.yaw+rand(.19,.661)*i
       this.rays.push({m,h,guest:x.guest,v1:V(a.x+sin(r)*9,a.y+1+rand(-.46,.49),a.z+cos(r)*9),gun:true,aux:true})
      }
     }
     if(k===3&&!m.flight&&h.shape!=='area')this.wave(v,c,h.splash*1.06,.66,.29)
    }
    if(h.echo&&!m.ring){
     let from=center(a),end=V(a.x+sin(a.yaw)*5.73,a.y+1.2,a.z+cos(a.yaw)*5.73)
     this.add('blade',.34,{v:from,end,c,yaw:a.yaw})
    }
    if(k===0)this.flames?.swing(a,m,h,v)
    if(m.i===0){
     this.add('lift',.38,{v:impact?v:roots({x:a.x+sin(m.yaw)*1.47,z:a.z+cos(m.yaw)*1.47,y:a.y}),c})
     if(k>=2)this.wave(v,c,2.34)
    }
    if(m.i===1&&k===3){
     this.rain(v,c,5,1.841)
     this.wave(v,c,3.28,.697,.276)
    }
    if(m.i===2&&(!this.flames||k!==0)){
     if(!h.pull)this.wave(v,c,4.219)
     this.add('pull',.382,{v,c,r:h.radius})
    }
    if(h.drawSword){
     const q=roots(a)
     this.wave(q,c,h.radius,1.65,.32)
     this.add('arc',.26,{v:center(a),c,r:h.radius*.78,yaw:a.yaw,tilt:.04,flip:1,heavy:true,k,skill:true})
     this.add('arc',.24,{v:center(a),c:0xffffff,r:h.radius*.78,yaw:a.yaw+PI,tilt:-.04,flip:-1,heavy:true,k,skill:true})
     d.sparks(a.x,a.y+1.05,a.z,0xc8f6ff,34,1.65)
     this.light(center(a),0x8beeff,1.35)
     this.lens.recoil(.092,.18)
     break
    }
    if(m.i===3||m.i>=4&&h.final&&m.art!=='flurry'){
     if(!impact)v=V(a.x+sin(a.yaw)*1.86,a.y+.06,a.z+cos(a.yaw)*1.86)
     d.cloud(v.x,v.y,v.z,24,2.74)
     d.sparks(v.x,v.y+.26,v.z,c,47,1.976)
     this.wave(v,c,h.radius||4.5,1.8)
     if(!m.art)this.rain(v,c,k===3?12:8,1.493,k===3||k===1)
     else if(m.art==='weave'||m.art==='phoenix')this.bolt(v,c)
     this.light(v,c,1.164)
     if(k===0||k===2){
      for(let j=0;j<12;j++){
       let a=j*TAU/12
       d.emit(v.x+sin(a)*.853,v.y,v.z+cos(a)*.853,2.31*sin(a),rand(3,10),2.31*cos(a),rand(.074,.167),0x774237,.71,21,2,0)
      }
     }
    }
    if(m.i===4){
     if(!impact)v=V(a.x+sin(a.yaw)*2.47,a.y,a.z+cos(a.yaw)*2.47)
     if(k===3)this.bolt(v,c)
     if(k===2&&p.job===2)this.rain(v,c,4,2.314)
     let t=rand(-.94,.94)
     this.add('slice',.229,{v:v.clone().add(V(0,rand(.626,1.831),0)),r:rand(1.713,3.271),c,theta:t,yaw:a.yaw})
    }
    if(k<=1&&!h.echo&&(!this.flames||k!==0||!h.pull)&&(!m.art||m.art==='blood'||h.heavy)){
     const v0=center(a)
     if(m.target&&m.target.air>.02)v0.y=mix(v0.y,center(m.target).y,.516)
     this.add('arc',h.heavy?.217:.161,{v:v0,c,r:min(h.reach*.929,k?1.877:2.31),yaw:a.yaw,
      tilt:h.clip==='up'||h.clip==='upper'||h.clip==='rise'?1.54:['slam','crush','cleave','dive'].includes(h.clip)?-1.307:
       h.clip==='spin'||h.clip==='whirl'?-.027:h.clip==='reverse'||h.clip==='cross'?.286:-.289,
      flip:['reverse','cross','heel'].includes(h.clip)?-1:1,heavy:h.heavy,k,skill:m.i>=0})
    }
    break
   }
   case 'hit':{
    let y=center(u)
    if(m.rush&&h.close&&!h.echo){
     const contact=[1.088,1.117,.234,1.034,1.043][m.k]
     y.y=clamp(a.y+contact,u.y+u.air+.137,u.y+u.air+u.data.scale*1.36)
    }
    y.x-=sin(m.yaw)*u.radius*.625;y.z-=cos(m.yaw)*u.radius*.625
    const power=(h.heavy?1.163:.799)*(x.crit?1.32:1)
    const c=x.crit?0xff6631:m.i===3||p.k>=2?m.color:0xffab31
    if(p.k===0)this.flames?.hit(y,m,h,power,x.n)
    if(x.n<6){
     const ink=this.flames&&p.k===0
     this.nova(y,c,x.n===0?ink?8:11:ink?4:7,power*(ink?.672:.974)*(x.n===0?.927:.59),x.n>0)
    }
    if(x.extra||p.k===3&&p.job===1&&Math.random()<.44)this.bolt(y,m.color)
    if(x.n===0){
     this.light(y,c,(this.flames?.206:.31)*power)
     if(!h.echo&&(h.heavy||x.crit||m.timed&&h===m.hits[0])){
      const inclination=h.lift>6?1.17:['slam','cleave','anvil','crush'].includes(h.clip)?-1.11:m.idx%2?-.36:.49
      this.add('crosscut',m.timed?.197:.149,{v:y,c:m.timed?0x56dbff:c,bank:inclination,s:Math.min(power,1.357),strong:m.timed})
     }
    }
    if(!m.flight&&(x.counter||h.heavy))d.cloud(u.x,u.y,u.z,5,power)
    break
   }
   case 'cancelHit':
    this.wave(roots(a),m.color,1.62,.86,.246)
    d.sparks(a.x,a.y+.27,a.z,0xffcd69,8,1.2)
    break
   case 'impact':
    if(!x.guest)this.lens.recoil(h.heavy?.082+x.n*.009:x.crit?.056:.034,h.heavy?.137:.068)
    break
   case 'kill':
    if(u.data.boss){
     this.lens.recoil(.167,.413);this.power=.413
     this.wave(roots(u),u.data.col,8,1.5,.884)
    }
    d.sparks(u.x,u.y+.716,u.z,u.data.col,18,1.13)
    break
   case 'rupture':{
    this.lens.recoil(.117,.226)
    this.light(center(u),0x69ccff,1.217)
    this.wave(roots(u),0x73f5ff,5.274,1.31,.611)
    for(let i=0;i<12;i++){
     let v=i*TAU/12
     d.emit(u.x+.734*sin(v),u.y+1.533,u.z+.734*cos(v),sin(v)*4.217,rand(1.5,6.61),cos(v)*4.217,.146,0x93fbff,.65,13,2,1,2.371,v)
    }
    break
   }
   case 'shatter':
    this.nova(center(u),0x83f7ff,22,1.529)
    break
   case 'phase':
    this.aura(u,u.data.col,1.34)
    this.lens.recoil(.084,.179)
    break
   case 'hurt':
    this.nova(center(a),0xff4422,12,.874)
    if(!x.guest)this.lens.recoil(.117,.173)
    break
   case 'wall':d.sparks(e.x,e.y,e.z,e.col,7,.51);break
   case 'enemyHit':{
    this.flames?.enemy(e)
    if(e.shape==='shot')break
    const v=V(e.x,e.y,e.z)
    if(e.swell){
     this.lens.recoil(.068,.159)
     this.light(v,e.col,.618)
     for(let j=0;j<72;j++){
      const a=j*2.4,m=rand(1.647,6.084),s=sin(a),k=cos(a),glint=j%4===0
      d.emit(v.x+.13*s,v.y+.083,v.z+.13*k,s*m,rand(2.629,8.121),k*m,rand(.027,.059),j%3?0xdbfffb:e.col,rand(.287,.556),23.56,2,glint,rand(1.179,2.789),a)
     }
     d.cloud(v.x,v.y,v.z,8,.984,0x8fffff)
     this.wave(v,0xf5ffc3,.991,.926,.219)
    }else if(e.drive){
     this.dust.cloud(v.x,v.y,v.z,12,1.231)
    }else if(e.shape==='lane'){
     let end=V(v.x+sin(e.yaw)*e.r,v.y+.834,v.z+cos(e.yaw)*e.r)
     this.add('ray',.291,{v:v.add(V(0,.683,0)),end,c:e.col,gun:false})
    }else if(e.shape==='disc'){
     if(e.r<8||e.kind==='quake')this.wave(v,e.col,e.r)
     if(e.kind==='winter')for(let j=0;j<24;j++){
      let a=TAU*j/24
      this.add('spike',.77,{v:V(e.x+4.376*sin(a),e.y,e.z+4.376*cos(a)),c:e.col,height:rand(1.89,4.671),dx:.326*sin(a),dz:.326*cos(a)})
     }
     if(e.kind==='slag'||e.kind==='quake')this.rain(v,e.col,17,2.73)
     if(['bolt','hex','volt','hands','bell','dawn','balance','storm','winter'].includes(e.kind))this.bolt(v,e.col)
     else if(e.kind!=='winter')this.rain(v,e.col,4,min(1.173,e.r*.47),e.kind==='ice'||e.kind==='frost')
    }else{
     if(['axe','burn','smash'].includes(e.kind)){
      const cr=v.clone().add(V(sin(e.yaw)*e.r*.636,0,cos(e.yaw)*e.r*.636))
      this.wave(cr,e.col,1.66,.972,.271)
      this.rain(cr,e.col,10,1.356)
      d.sparks(cr.x,cr.y+.1,cr.z,e.col,13,.673)
     }else if(e.kind==='judgement'){
      for(let i=-2;i<=2;i++){
       const a=e.yaw+i*.424
       const end=V(v.x+sin(a)*14.6,v.y+.409,v.z+cos(a)*14.6)
       this.add('ray',.329,{v:v.clone().add(V(0,1.196,0)),end,c:e.col,gun:false})
      }
     }else this.add('arc',.23,{v:v.clone().add(V(0,.887,0)),r:e.r*.911,c:0xff5a21,yaw:e.yaw,tilt:e.delay?.322:-.283,flip:e.delay?-1:1,k:1,heavy:true,skill:true})
    }
    break
   }
  }
 }

 paint(e){
  const {v,c,life}=e,t=clamp(e.t/life),f=this.f,g=this.g,d=this.dust,cam=f.camera
  let q=1-t,fade=1-smooth(.12,1,t),over=1-q*q*q
  switch(e.type){
   case 'bronze':bronzePaint(this,e,t);break
   case 'crosscut':{
    const r=V().setFromMatrixColumn(cam.matrixWorld,0),up=V().setFromMatrixColumn(cam.matrixWorld,1)
    const origin=v.clone().addScaledVector(V().setFromMatrixColumn(cam.matrixWorld,2),.307)
    // Split the bright core with two fine, offset streaks. Keep the ink
    // aligned to the view as the camera turns during a suspended hit.
    for(let j=0;j<3;j++){
     const angle=e.bank+(j===1?(e.strong?-1.286:-.165):j===2?.083:0)
     const dir=V().addScaledVector(r,cos(angle)).addScaledVector(up,sin(angle))
     const side=V().addScaledVector(up,cos(angle)).addScaledVector(r,-sin(angle))
     const mid=origin.clone().addScaledVector(side,[0,-.075,.1][j]*e.s)
     const length=(j===0?1.03:j===1&&e.strong?.82:.661)*e.s*(.728+.692*over)
     const head=mid.clone().addScaledVector(dir,length),tail=mid.clone().addScaledVector(dir,-length*(j===2?1.285:.806))
     const w=(j===0?.058:.017)*e.s*(1-t*t)
     const left=mid.clone().addScaledVector(side,w),right=mid.clone().addScaledVector(side,-w)
     g.quad(tail,left,head,right,0x310e09,.63*fade,.91*fade,.278*fade,.827*fade,e.strong?0x2d427c:0xad340b)
     f.beam(tail,mid,.001,w*.719,c,.22*fade,fade)
     f.beam(mid,head,w*.719,.002,c,fade,.23*fade)
     f.beam(tail,mid,.001,w*.317,0xfff9cf,.36*fade,fade)
     f.beam(mid,head,w*.317,.001,0xfff9cf,fade,.384*fade)
    }
    break
   }
   case 'hit':{
    let right=V().setFromMatrixColumn(cam.matrixWorld,0),up=V().setFromMatrixColumn(cam.matrixWorld,1)
    let w=e.s*(.458+.451*over)
    const intensity=fade*(e.splash?.608:1)
    let v0=v.clone().addScaledVector(V().setFromMatrixColumn(cam.matrixWorld,2),.267)
    for(let [x,y,r,h] of e.points){
     let dir=V().addScaledVector(right,x).addScaledVector(up,y)
     let ortho=V().addScaledVector(up,x).addScaledVector(right,-y)
     let end=v0.clone().addScaledVector(dir,w*r)
     let mid=v0.clone().addScaledVector(dir,r*(over*.32+.071))
     let foot=v0.clone().addScaledVector(dir,t*t*r*.49)
     let l=mid.clone().addScaledVector(ortho,h*q*q),r1=mid.clone().addScaledVector(ortho,-h*q*q)
     g.quad(foot,l,end,r1,0xfff297,.923*fade,.948*fade,.418*fade,.913*fade,0xcf3810)
     f.quad(foot,l,end,r1,c,.928*intensity,.663*intensity,.258*intensity,.683*intensity,0xffbc3b)
     f.beam(mid,end,h*.447*q,.002,0xfff8ae,intensity*.66)
    }
    d.fire.add(v0.x,v0.y,v0.z,w*.525,w*.525,0xffffce,.846*intensity)
    d.fire.add(v0.x,v0.y,v0.z,w*1.512,w*.073,c,.683*intensity,0,2)
    break
   }
   case 'aura':
    sigil(f,v.x,v.z,(.241+1.643*over)*e.s,c,this.timer*1.33,fade)
    d.fire.add(v.x,v.y+.838,v.z,1.219*e.s,2.121*e.s,c,.631*fade)
    break
   case 'spike':{
    const h=e.height*(smooth(0,.29,t)-smooth(.69,1,t))
    let tip=v.clone().add(V(e.dx,h,e.dz)),p
    for(let i=0;i<6;i++){
     let a=i*TAU/5,q=v.clone().add(V(.276*sin(a),-.13,.276*cos(a)))
     if(p){g.tri(p,q,tip,tone(c,0xffffff,[.13,.53,.187,.33,.68][i%5]),.912);f.beam(q,tip,.059,.014,c,.817)}
     p=q
    }
    break
   }
   case 'fall':{
    let z=v.clone().add(V(e.dx*1.46,e.height,e.dz))
    let a=z.clone().lerp(v,clamp(t*1.827))
    let b=z.clone().lerp(v,clamp(.43+t*1.824))
    filament(f,a,b,c,.189,fade);d.fire.add(b.x,b.y,b.z,.487,.789,c,fade)
    break
   }
   case 'blast':{
    for(let i=0;i<11;i++){
     let a=TAU*i/11,x=v.x+2.041*sin(a)*over,z=v.z+2.041*cos(a)*over
     let h=1.2+.566*sin(5*a)+.473*cos(3*a)
     d.fire.add(x,v.y+.31+1.526*h*t,z,h*2.239*over,h*2.81*over,c,.859*fade)
     d.fire.add(x,v.y+.293,z,.541+h*over,.688+2.174*h*over,0xff6729,fade,a,2)
    }
    d.fire.add(v.x,v.y+.59,v.z,6.45*over,4.816*over,c,.881*fade)
    break
   }
   case 'ray':
    filament(f,v,e.end,c,e.gun?.059:.167,fade)
    if(e.gun)d.fire.add(v.x,v.y,v.z,.376,.376,0xffa220,fade)
    else {
     let p=v.clone().lerp(e.end,min(1,over*1.61))
     d.fire.add(p.x,p.y,p.z,.31,.31,c,fade)
    }
    break
   case 'lift':
    for(let i=0;i<11;i++){
     let a=i*TAU/11,x=v.x+sin(a)*.41,z=v.z+cos(a)*.41
     f.beam(V(x,v.y+t*2,z),V(x,v.y+over*2.593+.52*sin(i*17.23),z),.047,.008,c,.569*fade,.24*fade)
    }
    break
   case 'pull':
    f.ring(v.x,.104,v.z,e.r*q,.84*e.r*q,c,fade*.553,TAU,0,0,true)
    for(let j=0;j<4;j++){
     let p=null,o=null
     for(let i=0;i<=24;i++){
      let a=j*HALF+4*t+i*.087,l=e.r*clamp(1-t*.81-i/42)
      let b=V(v.x+l*sin(a),v.y+.157+.537*i/24,v.z+l*cos(a))
      let w=sin(i*PI/24)*.164
      let z=b.clone().add(V(-w*sin(a),.713*w,-w*cos(a)))
      if(p)f.quad(p,o,z,b,c,fade*.52,0)
      p=b;o=z
     }
    }
    break
   case 'bolt':
    for(let i=1;i<e.points.length;i++)filament(f,e.points[i-1],e.points[i],c,.158,fade)
    break
   case 'wave':{
    let R=e.maxR*(.11+.89*(1-q*q))
    f.ring(v.x,.122,v.z,R+.067,R-.186*e.k,c,fade,TAU,0,0,true)
    f.ring(v.x,.147,v.z,R*.841,R*.613,c,fade*.618,TAU,0,0,true)
    f.ring(v.x,.177,v.z,R+.181,R+.143,0xffebbc,.78*fade,TAU,0,fade*.631,true)
    break
   }
   case 'blade':{
    let m=v.clone().lerp(e.end,t)
    let a=m.clone().add(V(-cos(e.yaw)*1.177,-.246,sin(e.yaw)*1.177))
    let b=m.clone().add(V(cos(e.yaw)*1.177,.246,-sin(e.yaw)*1.177))
    filament(f,a,b,c,.283,fade)
    break
   }
   case 'slice':{
    let dir=V(cos(e.theta)*cos(e.yaw),sin(e.theta),-cos(e.theta)*sin(e.yaw))
    let l=v.clone().addScaledVector(dir,e.r),r=v.clone().addScaledVector(dir,-e.r)
    f.beam(l,v,.005,.164,c,fade);f.beam(v,r,.164,.005,c,fade)
    f.beam(l,r,.02,.019,0xfff7d3,fade)
    break
   }
   case 'airStreak':{
    const dst=center(e.u)
    if(!e.u.skyFall||dst.y>=v.y)return
    for(let j=0;j<6;j++){
     const u=e.phi+j*TAU/6+over*.317
     const r=(j%2?.194:.362)*fade
     const off=V(r*sin(u),0,r*cos(u))
     const a=v.clone().lerp(dst,t*.481+(j%2?.118:0)).add(off)
     const b=dst.clone().addScaledVector(off,.711)
     f.beam(a,b,.004,j%2?.048:.028,j%2?e.c:0xffefc6,fade*.883)
    }
    break
   }
   case 'rosette':{
    for(let j=0;j<8;j++){
     const ang=TAU*j/8+.276*over,d=.362+over*(j%2?.34:.737)
     const n=V(cos(ang)*cos(e.yaw),sin(ang),-cos(ang)*sin(e.yaw))
     const pt=v.clone().addScaledVector(n,d)
     const tail=pt.clone().addScaledVector(n,-d*.547)
     f.beam(pt,tail,.044,.008,j%2?0xffdf91:e.c,fade*.831)
     this.dust.fire.add(pt.x,pt.y,pt.z,.117,.117,e.c,fade)
    }
    break
   }
   case 'arc':{
    // Tapered double edge for the last part of the stroke, in its actual attack plane.
    let N=26,last=null,mid=null,pale=null,k=e.r*(.95+.164*over)
    let fwd=V(sin(e.yaw),0,cos(e.yaw)),right=V(cos(e.yaw)*cos(e.tilt),sin(e.tilt),-sin(e.yaw)*cos(e.tilt))
    let section=e.skill?1.522:1.216
    for(let i=0;i<=N;i++){
     let u=i/N,theta=(u*2-1)*section*e.flip+(over-.54)*.76*e.flip
     const dir=fwd.clone().multiplyScalar(cos(theta)).addScaledVector(right,sin(theta))
     const rad=k*(1-.412*(u-.5)**2)
     const w=sin(PI*u)**.591*(e.heavy?.47:.353)*fade
     if(e.dy)dir.y+=e.dy/k*cos(theta)
     let edge=v.clone().addScaledVector(dir,rad)
     let inside=v.clone().addScaledVector(dir,rad-w)
     let white=v.clone().addScaledVector(dir,rad-w*.159)
     const alpha=fade*(.17+.654*sin(PI*u))
     if(last){
      g.quad(last,mid,inside,edge,c,.52*alpha,.019,.52*alpha,0)
      f.quad(last,mid,inside,edge,c,alpha,0,alpha,0)
      f.quad(last,pale,white,edge,0xdfffff,alpha,.424*alpha,alpha,.624*alpha)
     }
     last=edge;mid=inside;pale=white
    }
    break
   }
   case 'dash':
    for(let j=0;j<8;j++){
     let theta=j*TAU/8,dx=sin(e.dir),dz=cos(e.dir)
     let p=V(v.x+cos(theta)*.353*dz,v.y+sin(theta)*.645,v.z-cos(theta)*.353*dx)
     let b=p.clone().add(V(dx*3.39*over,0,dz*3.39*over))
     const tail=e.owner.act?.rush?1-smooth(.021,.184,e.owner.act.t):1
     f.beam(p,b,.006,.043,c,fade*.694*tail)
    }
    break
  }
 }

 weapons(b,r,trail,dt){
  const a=b.a,p=b.p,d=this.dust,g=this.g,f=this.f
  let m=a.act
  if(m?.bound&&m.bound.hp&&m.t<m.last){
   const u=m.bound,z=V(u.x,u.y+u.air+u.data.scale*.877,u.z)
   const s=smooth(m.first,m.first+.09,m.t)
   const R=u.radius+.146
   if(p.k===3){
    const o=r.point(21,0,0,.965),pivot=o.clone().lerp(z,.41)
    pivot.y+=.377
    let prior=o
    for(let i=1;i<=9;i++){
     const t=i/9,b=t*t
     let n=o.clone().multiplyScalar((1-t)**2).addScaledVector(pivot,2*t*(1-t)).addScaledVector(z,b)
     filament(f,prior,n,m.color,.103,s*.647);filament(f,prior,n,0xffeaab,.031,s*.967)
     if(i%2===0)d.fire.add(n.x,n.y,n.z,.158,.163,m.color,s*.844)
     prior=n
    }
   }
   for(let i=0;i<2;i++){
    const color=i?m.color:0xffebb8,rot=m.t*14+i*PI
    f.ring(z.x,z.y-.04+i*.131,z.z,R+.027,R-.054,color,s*.76,2.516,rot,s*.347,false,21)
    d.fire.add(z.x+sin(rot)*R,z.y+i*.127,z.z+cos(rot)*R,.241,.251,color,.75*s)
   }
  }
  if(m&&m.i>=0){
   if(m.art&&p.k!==4)illuminate(this,b,m)
   if((!this.flames||p.k!==0||m.i>3)&&(m.i>=2||m.k===3&&m.i===1)&&!['mountain','phoenix','blood','flurry','cannon'].includes(m.art)){
    const rad=m.hits[0].radius||1.62
    sigil(f,m.x,m.z,min(4.212,rad*.83)*smooth(0,.13,m.t),m.color,this.timer*1.783,clamp((m.end-m.t)*6)*.52)
   }
   if(m.t<m.first){
    d.fire.add(a.x,a.y+.974,a.z,1.016,1.737,m.color,.539*m.t/m.first)
   }
  }
  if(a.ward||p.k===4)bearing(this,b,r,trail,dt)
  if(p.k===0){
   const sample=dt&&m&&m.k===0&&m.t<m.last+.138?{
    pivot:r.point(4),end:r.point(21,0,.089,r.def.ascetic?1.282+.018*p.equip[0].tier:1.268+.053*p.equip[0].tier),hand:r.point(21,0,0,.306),action:m,col:m.i<0&&!this.flames?0x99d5ff:m.color
   }:null
   ribbon(f,g,trail,this.timer,sample)
  }
  if(p.job||p.equip[0].plus>=3||p.equip[0].tier>1){
   let v=p.k===4?r.point(23,0,0,.693):p.k===1?r.point(6,0,-.091,0):r.point(21,0,0,p.k===2?.37:p.k===0?.947:.93)
   let c=p.job?classes[p.k].jobs[p.job-1][4]:[0xffeead,0x90eeff,0xd981ff,0xff5589,0xffca3d][p.equip[0].tier]
   d.fire.add(v.x,v.y,v.z,.423,.436,c,(p.job?.41:.256)+.082*sin(this.timer*4))
   if(p.equip[0].plus>3)d.fire.add(v.x,v.y,v.z,.28,.38,0xffbf52,.789,this.timer,4)
  }
 }
 tick(b,dt,rain=0,snow=0,ash=0,inside=0,extras){
  const a=b.a,w=b.w,d=this.dust,g=this.g,f=this.f,r=this.team.rig
  g.field=f.field=w.field
  this.timer+=dt
  this.power=max(0,this.power-dt)
  env.spotLightRGB.value.multiplyScalar(exp(-dt*18.281))
  d.update(dt);if(!w.lodge&&inside>=0)d.ambient(w,a.x,a.y,a.z,this.timer,rain,snow,ash,inside)
  for(let e of this.rays){
   let r=(e.guest&&this.team.friend)||this.team.rig,p=(e.guest&&b.party?.p)||b.p
   let o=e.gun?r.point(e.h.clip==='shoot2'?22:21,0,.085,.368+.024*p.equip[0].tier):r.point(21,0,0,.92)
   this.add('ray',e.gun?.113:.175,{v:o,c:e.m.color,end:e.v1,gun:e.gun})
   if(!e.aux){
    d.sparks(o.x,o.y,o.z,e.gun?0xffba3b:e.m.color,e.gun?5:4,.47)
    d.emit(o.x,o.y,o.z,0,0,0,e.gun?.44:.67,e.gun?0xffbaa4:e.m.color,.126,0,4,1)
   }
  }
  this.rays.length=0
  this.echo.step(0,b,r,dt)
  this.echo.step(1,b.party?.alive?b.party:null,this.team.friend,dt)
  this.weapons(b,r,this.trail,dt)
  if(b.party?.alive&&this.team.friend)this.weapons(b.party,this.team.friend,this.allyTrail,dt)
  this.stones.show(b,this.team)
  let soon=99,second=99
  const cue=(e,time)=>{
   warning(g,f,e,time,d)
   if(this.alert&&a===b.a&&!a.death&&e.life-time<.68&&e.from?.data&&e.life-time<=leadIn(e))soon=min(soon,arrival(b,e,time))
   if(this.alert&&b.party?.alive&&e.life-time<.68&&e.from?.data&&e.life-time<=leadIn(e))second=min(second,arrival(b.party,e,time))
  }
  for(let u of b.units){
   if(u.death||dist(u,a)>28)continue
   if(u.act&&!u.act.done)for(let e of u.act.marks)cue(e,u.act.t)
   if(u.act&&u.data.form==='spider')spindle(u,this.team.actors.get(u),f,d,this.timer)
   if(u.act&&!u.frozen&&u.data.id>18)tideStrike(u,this.team.actors.get(u),g,f,d,this.timer,dt)
   else if(u.act&&!u.frozen&&u.data.form!=='spider'&&u.data.form!=='wolf'){
    const bone=this.team.actors.get(u)
    if(bone){
     let m=u.act,h=m.t-m.wind,o=u.data,k=o.id
     if(k===5||k===9)chantMark(f,d,bone,m)
     const len=o.form==='admiral'?1.631:o.form==='ox'?1.196:o.form==='knight'?[1.275,1.385,1.427,1.324][k===6?0:k===10?1:k===16?2:3]:o.form==='gob'?k===1?.144:.737:.913
     const end=bone.point(21,0,k===11?.226:0,len),hand=bone.point(21,0,0,len*.278)
     const ext=smooth(-.515,-.063,h)*(1-smooth(.088,.243,h))
     if(ext>.01&&(k!==1||h<0)){
      const z=o.boss?.873:.512
      d.fire.add(end.x,end.y,end.z,z,z,o.col,ext*.8,0,4)
      d.fire.add(end.x,end.y,end.z,z*1.4,z*1.41,o.col,ext*.49)
     }
     if(!o.far&&dt>0&&(h>-.329&&h<.206||m.name==='sweep'||m.name==='circle'||m.name==='cleave'||m.name==='chime'||m.name==='hands'||m.name==='midnight')){
      if(!m.trace)m.trace=[]
      const tr=m.trace
      ribbon(f,g,tr,this.timer,{end,hand,pivot:bone.point(4),col:o.col},true)
     }
    }
   }
   if(u.chargeNext){
    let t=this.timer,h=u.act?.special?clamp(u.act.t/u.act.wind):0,c=u.data.col
    let R=1.42+.751*(1-h)
    f.ring(u.x,u.y+.141,u.z,R,R-.057,c,.66)
    for(let i=0;i<15;i++){
     let phi=i*TAU/15+t*1.69
     let v=(i*.337+t*1.076)%1,r=R*(1-v*.699)
     let x=u.x+r*sin(phi),z=u.z+r*cos(phi)
     d.fire.add(x,u.y+.26+v*2.51,z,.088,.611,c,.67,0,2)
     if(i%3===0)f.ring(u.x,u.y+1.16+v*.366,u.z,r,r-.049,c,.441,.84,phi,.961,false,8)
    }
    if(u.act?.name==='winter'){
     f.ring(u.x,u.y+.09,u.z,3.606,3.522,0x69fff1,.731)
     for(let i=0;i<8;i++){
      let q=TAU*i/8
      const pt=(d,dx)=>({x:u.x+sin(q)*d+dx*cos(q),z:u.z+cos(q)*d-dx*sin(q)})
      let d=3.21-(t*1.427)%1
      for(let s of [-1,1])f.strip(pt(d,0),pt(d+.271,s*.238),.053,0xa0fff9,.79)
     }
    }
    if(u.act?.name==='chime'){
     for(let i=0;i<12;i++){
      const phi=i*TAU/12
      f.strip({x:u.x+5.32*sin(phi),z:u.z+5.32*cos(phi)},{x:u.x+6.18*sin(phi),z:u.z+6.18*cos(phi)},.068,0xffdb7e,.82)
     }
     f.ring(u.x,u.y+.081,u.z,6.149,6.098,0xffcf69,.76)
    }
   }
   if(u.frozen){
    for(let j=0;j<6;j++){
     const S=TAU*j/6
     d.fire.add(u.x+u.radius*sin(S),u.y+.822+u.air,u.z+u.radius*cos(S),.203,.934,0x62f6ff,.81,0,2)
    }
   }
   if(u.breakTime>0){
    for(let j=0;j<3;j++){
     const s=TAU*j/3+this.timer*4.27
     d.fire.add(u.x+sin(s)*u.radius,u.y+u.air+u.data.scale*1.91,u.z+cos(s)*u.radius,.18,.18,0xffd347,1,s*.726,4)
    }
   }else if(u.data.boss||u.elite||b.lock===u){
    let R=u.radius*1.37
    f.ring(u.x,.082,u.z,R,R-.067,u.data.boss?0xeb5124:b.lock===u?0xffcd43:0xc464f9,.837,TAU,0,.911,true)
   }
  }
  for(let h of b.hazards)cue(h,h.time)
  if(this.alert)footmark(g,f,a,soon)
  if(b.party?.alive){
   if(this.alert)footmark(g,f,b.party.a,second)

  }
  let j=0
  for(let e of this.list){
   if(e.t<=e.life){this.paint(e);e.t+=dt;this.list[j++]=e}
  }
  this.list.length=j
  if(extras)extras(this)
  this.flames?.tick(b,r,dt)
  f.finish();g.finish();d.finish()
 }
}

