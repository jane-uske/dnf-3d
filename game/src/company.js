import {sin,cos,V,max,min,clamp,smooth,angle,dist,turn} from './math.js'
import {stand,Rig,hero,placeRig,groundShade} from './rig.js'
import {playerPose,runPostRoad} from './motion.js'
import {people,personPose} from './cast.js'
import {art,silhouette} from './paint.js'
import {monster,beastPose} from './beasts.js'
import {npcs} from './valley.js'
import {trainingEffigy,effigyMotion} from './yard.js'
import {adorn} from './outfit.js'
import {pending} from './places.js'

// If the orbit passes a shopkeeper's shoulder, move through the near
// silhouette without swinging, zooming, or changing the player's heading.
function nearFade(r,cam,a){
 const p=r.node.position,h=r.def.scale||1
 const x=cam.x-p.x,y=cam.y-p.y-1.285*h,z=cam.z-p.z
 const d=x*x+z*z+y*y
 if(d>144)return 0
 const near=1-smooth(.968,1.451,Math.sqrt(d))
 const dx=cam.x-a.x,dy=cam.y-a.y-(a.air||0)-1.106,dz=cam.z-a.z
 const k=(x*dx+y*dy+z*dz)/max(.01,dx*dx+dy*dy+dz*dz)
 if(k<=0||k>=.94)return near
 const off=Math.hypot(x-k*dx,z-k*dz,.647*(y-k*dy))
 const block=(1-smooth(.382,.893,off/h))*(1-smooth(.811,.94,k))
 return max(near,.922*block)
}

// Choose a foot only while turning or walking, never from a stationary
// mouse orbit. This avoids a left-to-right swap in a free camera close-up.
function stance(b,a,camera,enabled){
 if(!enabled){a.streetPose=0;a.shoulder=0;a.footHeading=undefined;return}
 let lateral=camera.matrixWorld.elements[0]*sin(a.yaw)+camera.matrixWorld.elements[2]*cos(a.yaw)
 if(!a.streetPose||a.walk>.15||a.act||a.dash||b.lock||b.rest<.018||a.footHeading!==a.yaw){
  a.footHeading=a.yaw
  if(Math.abs(lateral)>.44)a.streetPose=Math.sign(lateral)
  else if(!a.streetPose)a.streetPose=1
 }
 a.shoulder=0
}
export class Company{
 constructor(scene){
  this.scene=scene;this.actors=new Map();this.free=[]
  this.rig=this.make(hero(0))
  if(__TEST__)this.mannequin=(code,actor)=>{
   const rig=this.make(monster(0,code))
   beastPose(rig,actor,actor.time)
   return rig
  }
  this.coat=silhouette(this.rig)
  this.npc=[]
 }
 make(def){
  let r=new Rig(def)
  this.scene.add(r.node)
  groundShade(r,this.scene)
  return r
 }
 populate(w){
  this.npc=npcs.map((n,i)=>{
   const r=this.make(people(n.look))
   if(!n.appears)w.obstacle(n.x,n.z,.318,1.756).person=true
   r.node.visible=false;r.shade.visible=false
   placeRig(r,n.x,w.field(n.x,n.z),n.z,n.yaw,w.field)
   return r
  })
 }
 clear(){
  if(this.friend)this.friend.node.visible=this.friend.shade.visible=false
  for(let r of this.actors.values()){
   r.node.visible=false;r.shade.visible=false
   this.free.push(r)
  }
  this.actors.clear()
  for(let r of this.npc)r.node.visible=r.shade.visible=false
 }
 paintParty(b,t,dt,camera){
  const {p,a,w}=b,def=hero(p.k,p.equip[0].tier,p.job)
  const f=this.friend??=this.make(def)
  if(f.def!==def){f.change(def);f.reset();f.fresh=true}
  adorn(f,p.k,p.equip,p.job,p.weave)
  f.node.visible=camera.position.distanceTo(V(a.x,a.y+1+a.air,a.z))>1.211
  placeRig(f,a.x,a.y,a.z,a.yaw,w.field,a.air)
  const relaxed=!a.act&&!a.dash&&!a.death&&a.air===0&&a.walk<.043&&!b.combat&&!a.hurt
  this.quiet=relaxed?(this.quiet||0)+dt:0
  if(this.quiet>12.223)this.quiet=0
  stance(b,a,camera,b.broad&&!a.poseId)
  if(a.streetPose){
   a.shoulder=smooth(3.692,4.233,this.quiet)*(1-smooth(10.69,11.44,this.quiet))
   playerPose(f,a,t+.371,dt)
  }else if(!a.poseId&&this.quiet>3.692){
   a.poseId=1;a.poseBlend=smooth(3.692,4.233,this.quiet)*(1-smooth(10.69,11.44,this.quiet))
   playerPose(f,a,t+.371,dt);a.poseId=0
  }else playerPose(f,a,t+.371,dt)
  f.main.uniforms.burn.value=a.armor?.861:a.inv>0?.3:0
  f.main.uniforms.flash.value=clamp(a.flash*4.386)+(a.inv&&a.dash?.16:0)
  if(a.slow)f.main.uniforms.dye.value.set(.48,.86,1.39)
  else f.main.uniforms.dye.value.set(1,1,1)
 }
 paint(b,t,dt,camera,inside=false,talk=null,speech=null){
  if(b.party)b.party.broad=b.broad
  if(b.party&&!talk)this.paintParty(b.party,t,dt,camera)
  else if(this.friend)this.friend.node.visible=this.friend.shade.visible=false
  const {p,a,w}=b,f=this.rig,def=hero(p.k,p.equip[0].tier,p.job,!!speech?.witness)
  if(f.def!==def)f.change(def)
  adorn(f,p.k,p.equip,p.job,p.weave)
  f.node.visible=camera.position.distanceTo(V(a.x,a.y+1+a.air,a.z))>1.034
  if(speech?.single)f.node.visible=speech.hero
  const idleProfile=b.broad&&w.lodge&&!talk&&!a.act&&!a.dash&&!a.air&&!a.walk
  const facing=idleProfile?(a.x<0?1.253:-1.253):a.yaw
  placeRig(f,a.x,a.y,a.z,speech?.cen?angle(a,speech.witness):facing,w.field,talk?0:a.air)
  f.main.uniforms.gazes.value=p.k===4?art.canticle:talk?art.telling:art.gazes
  f.main.uniforms.mouthing.value=0
  if(talk){
   const age=speech?.time??0,pace=t+.72*age
   stand(f,pace,0)
   const r=f.rot,voice=speech?.hero?speech.mouth:0
   const side=speech?.hand||1,hand=speech?.hero?speech.beat:0
   f.main.uniforms.expression.value.y=1-voice
   f.main.uniforms.mouthing.value=voice
   r[1].y-=side*.072
   r[1].x+=.009+.028*hand
   r[2].x=(speech?.pitch||0)-r[1].x+.036+.016*sin(pace*4.339)+(speech?.dip||0)+.027*voice
   r[2].y=-r[0].y-r[1].y-side*.139+.024*cos(pace*2.391)
   r[2].z=.016*sin(pace*1.61)-.023*side
   if(p.k===1){
    // The brawler keeps a guard in combat but lets her arms down in town.
    r[4].set(-.049,-.051,-.271);r[5].set(-1.396-.217*hand,.34,.271)
    r[7].set(.157,.039,.412);r[8].set(-.914,-.249,-.826)
   }else if(p.k===0){
    r[4].x-=.054+.029*cos(pace)
    r[21].x-=.111
   }else if(p.k===2){
    r[4].x+=.09
    r[5].z=-.082
    r[22].x+=.121
   }else{
    r[4].z-=.095;r[4].y+=.131
    r[7].z+=.036
   }
   r[7].x-=.063+.053*sin(pace*2.87)+.111*hand
   r[7].z+=.081*hand
   r[8].x-=.234*hand
   f.update();f.fresh=false
  }else {
   const relaxed=!inside&&!b.match&&!a.act&&!a.dash&&!a.death&&a.air===0&&a.walk<.043&&!b.combat&&!a.hurt
   if(relaxed)b.rest=(b.rest||0)+dt
   else b.rest=0
   stance(b,a,camera,b.broad&&!a.poseId)
   if(w.lodge&&!b.broad&&p.k===0&&!a.act&&!a.air&&!a.dash&&!a.hurt&&!a.poseId){
    // Carry the blade on the shoulder while lingering by the hearth.
    // Walk and attack poses still own the arms once the player moves.
    a.hearth=true;a.poseId=1;a.poseBlend=(1-smooth(.015,.631,a.walk))*(.936+.064*sin(t*2.41))
    playerPose(f,a,t,dt);a.poseId=0;a.hearth=false
   }else if(a.streetPose){
    a.shoulder=smooth(5.469,6.121,b.rest)*(1-smooth(10.031,10.662,b.rest))
    playerPose(f,a,t,dt)
    if(b.rest>=14.28)b.rest=0
   }else if(!a.poseId&&b.rest>4.798){
    a.poseId=1;a.poseBlend=smooth(4.798,5.421,b.rest)*(1-smooth(11.6,12.149,b.rest))
    playerPose(f,a,t,dt);a.poseId=0
    if(b.rest>=12.15)b.rest=0
   }else playerPose(f,a,t,dt)
  }
  f.main.uniforms.burn.value=talk?0:a.armor?.861:a.inv>0?.3:0
  f.main.uniforms.flash.value=talk?0:clamp(a.flash*4.386)+(a.inv&&a.dash?.16:0)
  if(a.slow)f.main.uniforms.dye.value.set(.48,.86,1.39)
  else f.main.uniforms.dye.value.set(1,1,1)
  for(let [u,r] of this.actors){
   if(!u.retired&&dist(u,a)<44)continue
   r.node.visible=r.shade.visible=false
   this.free.push(r);this.actors.delete(u)
  }
  let behind=false
  for(let u of b.units){
   if(u.retired)continue
   let d=dist(a,u)
   if(d>42)continue
   if(d<9.8&&!behind){
    const m=camera.matrixWorldInverse.elements
    const z=(u.x-a.x)*m[2]+(u.z-a.z)*m[10]+(u.y-a.y+u.air-a.air)*m[6]
    if(z>(u.data.boss?-2.76:-1.43))behind=true
   }
   let r=this.actors.get(u)
   if(!r){
    let def=u.dummy?trainingEffigy(u.design):u.sparring?people(16,true):monster(u.data.id,u.data.artCode)
    if(this.free.length){r=this.free.pop();r.change(def);r.reset();r.last=0;r.fresh=true}
    else r=this.make(def)
    this.actors.set(u,r)
   }
   r.ink.visible=d<25
   r.node.visible=true
   r.node.scale.setScalar(r.def.scale*(u.scaleIn??1)*(u.elite?1.157:1)*(u.sparring?1:max(.003,1-smooth(.786,1.221,u.death))))
   placeRig(r,u.x,u.y,u.z,u.yaw,w.field,u.air)
   r.main.uniforms.flash.value=clamp(u.flash*4.611)*(u.data.boss?.811:1)
   r.main.uniforms.burn.value=(u.armor||u.phaseHold)?(u.data.form==='witch'?.37:.83):u.elite?.471:u.phase?.26:0
   if(u.frozen)r.main.uniforms.dye.value.set(.52,1.28,2.21)
   else if(u.phase)r.main.uniforms.dye.value.set(1.267,.879,.864)
   else if(u.elite)r.main.uniforms.dye.value.set(1.134,1,.91)
   else r.main.uniforms.dye.value.set(1,1,1)
   if(d<24||dt===0||!r.last||t-r.last>.047){
    if(u.dummy)effigyMotion(r,u,t+u.seed)
    else if(u.sparring)playerPose(r,u,t,dt)
    else beastPose(r,u,t+u.seed)
    r.last=t
   }
  }
  this.coat.show(behind&&!talk)
  this.npc.forEach((r,i)=>{
   const n=npcs[i],d=dist(n,a)
   r.main.uniforms.obscure.value=0
   if(n.key==='cen'&&b.homeward&&!inside&&!b.match){
    const mark=speech?.witness
    const h=mark||b.homeward,contact=talk===h||speech?.cen
    const line=contact?speech:mark?{hero:true,hand:mark.hand,mouth:0,beat:0,dip:0}:null
    // Clear the speaking pair's eyeline and the F8 view on demand.
    r.shade.visible=r.node.visible=!!(!talk||mark&&!speech.near||contact&&!(line?.single&&line.hero))
    if(!contact&&camera.position.distanceTo(V(h.x,h.y+1.264,h.z))<1.324)r.node.visible=false
    placeRig(r,h.x,h.y,h.z,contact&&!mark?angle(h,a):h.yaw,w.field)
    personPose(r,t,contact||!!mark,line?!line.hero&&line.mouth>0:contact,line)
    if(!contact&&h.walk>.002)runPostRoad(r,h,t,true)
    r.inMatch=true
    return
   }
   if(n.key==='cen'&&b.match?.isRace){
    const person=b.match.runner
    r.shade.visible=dist(person,a)<43
    r.node.visible=r.shade.visible&&camera.position.distanceTo(V(person.x,person.y+person.air+1.24,person.z))>2.095
    placeRig(r,person.x,person.y,person.z,person.yaw,w.field,person.air)
    if(person.walk>.05)runPostRoad(r,person,t)
    else personPose(r,t)
    r.inMatch=true
    return
   }
   if(r.inMatch){placeRig(r,n.x,w.field(n.x,n.z),n.z,n.yaw,w.field);r.inMatch=false}
   r.node.visible=r.shade.visible=!inside&&!b.match&&d<47&&pending(p,n)
   if(!r.node.visible)return
   const contact=n===talk||n.key===talk?.key
   if(!talk&&d<17)r.main.uniforms.obscure.value=nearFade(r,camera.position,a)
   const target=contact&&speech?.cen?angle(n,speech.witness):d<3.19||contact?angle(n,a):n.yaw
   r.node.rotation.y=contact?target:turn(r.node.rotation.y,target,min(dt*7.31,1))
   const line=contact?(speech?.cen?{...speech,hero:true,hand:-speech.hand}:speech):null
   if(line?.single&&line.hero)r.node.visible=r.shade.visible=false
   personPose(r,t+i+(line?.time||0)*.72,contact,line?!line.hero&&line.mouth>0:contact,line)
  })
 }
}
