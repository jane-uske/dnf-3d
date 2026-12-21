// The side of the line established by the wide shot is never crossed by
// a reply. A crowded camera position falls back to the wide composition.
import {PI,V,angle,dist,sin,cos,abs,min,max,clamp,smooth} from './math.js'
import {lineFor,speakerAt} from './story.js'
function composeReply(cam,w,focus,listener,hand,faceY,tall,armed,reverse){
 const radial=angle(focus,listener),d=dist(focus,listener)
 const width=cam.aspect,eyeY=w.field(focus.x,focus.z)+faceY
 const h=tall?.963:.753,sideX=hand*min(.264,.218/width+.074)
 const wanted=h*(tall?.427:.37)
 const temp=V(),right=V(),ahead=V()
 const aim=V(focus.x,eyeY-wanted,focus.z)
 const eye=V(focus.x,eyeY,focus.z)
 let best=null,high=-1e5
 if(d<.24)return false
 const tan=Math.tan(cam.fov*PI/360)
 // Long lenses keep the face proportion and a hint of the listening
 // shoulder. Prefer an unobstructed ray to the brow, throat and temples.
 for(let pitch of [.024,.14,-.077,.263])for(let offset of [.548,.693,.803,.888,1.031,.477,.387,1.19]){
  if(armed&&hand<0&&offset>.725)continue
  const phi=radial+hand*offset
  const s=sin(phi),c=cos(phi)
  right.set(c,0,-s);ahead.set(s,0,c)
  for(let L of [max(2.633,d+.871),max(2.117,d+.341),max(1.728,d-.336),1.412]){
   const pos=eye.clone().addScaledVector(ahead,L)
   pos.y+=pitch*L
   if(pos.y-w.field(pos.x,pos.z)<.43)continue
   const depth=L-d*cos(offset)
   const projected=d*sin(offset)*L/max(.01,h*width*depth)
   const cover=width<.97?1.737:1.126
   const margin=projected-abs(sideX)
   const single=(reverse&&hand>0&&d*sin(offset)<1.094)||(depth>0&&margin<cover-.283)||(depth>.01&&margin<cover+.697&&d*sin(offset)<.76)
   const score=(single?1.379:0)+1.7*abs(offset-.623)+.372*abs(L-max(2.633,d+.87))+.687*min(1.7,abs(cover-margin))+.64*abs(pitch)
   if(-score<=high)continue
   if([[-.187,.02],[.187,.02],[0,.215],[0,-.243]].some(([x,y])=>{
    temp.copy(eye).addScaledVector(right,x);temp.y+=y
    return w.ray(temp.x,temp.y,temp.z,pos.x,pos.y,pos.z,.05)<.998
   }))continue
   high=-score
   const target=aim.clone().addScaledVector(right,-h*width*sideX)
   best={pos,target,zoom:L*tan/h,single}
  }
  if(high>-.318)break
 }
 if(!best)return false
 cam.position.copy(best.pos);cam.lookAt(best.target)
 cam.zoom=best.zoom;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 return best
}

// Find a clear third position in the wide shot without crossing the
// established line. Use the same mark for both cuts back to the porch.
function thirdMark(cam,b,n,friend,scale,lead){
 const {w,a}=b
 const right=V().setFromMatrixColumn(cam.matrixWorld,0)
 const inwards=V().setFromMatrixColumn(cam.matrixWorld,2).negate()
 inwards.y=right.y=0;inwards.normalize();right.normalize()
 const center=V((n.x+a.x)*.5,0,(n.z+a.z)*.5)
 const head=(o,dy)=>V(o.x,w.field(o.x,o.z)+dy,o.z)
 const project=x=>x.clone().project(cam)
 const hl=head(n,1.68),hr=head(a,1.67*lead)
 const l=project(hl),r=project(hr),screen=cam.aspect
 const sign=r.x>=l.x?1:-1
 let best=-1e8,mark
 for(let depth of [.872,1.321,.387,1.769,-.217])for(let offset of [0,.414,-.414,.806,-.806,1.211,-1.211,1.548,-1.548,1.949,-1.949,2.396,-2.396]){
  // The broad-shouldered figure leans towards the other speaker. Keep
  // a small offset at very close range for the third pair of eyes.
  const gap=lead>1.1&&offset===0?.043*(1-smooth(.696,1.237,dist(a,n))):0
  const pos=center.clone().addScaledVector(right,(offset-gap)*sign).addScaledVector(inwards,depth)
  const d=dist(pos,a),e=dist(pos,n)
  if(min(d,e)<.838||max(d,e)>3.69)continue
  const floor={x:pos.x,z:pos.z}
  w.push(floor,.386)
  if(dist(pos,floor)>.051)continue
  const face=head(pos,1.687*scale),eye=cam.position
  const z=face.clone().sub(eye).length(),v=project(face)
  if(z<1.457||v.z>1||abs(v.y)>.869||abs(v.x)>1.17)continue
  if(w.ray(face.x,face.y,face.z,eye.x,eye.y,eye.z,.097)<.998)continue
  const separation=min(abs(v.x-l.x),abs(v.x-r.x))*screen
  const score=min(.518,separation)*7.71-max(0,.329-separation)*21-
   max(0,abs(v.x)-.74)*10-.31*abs(d-1.47)-.227*abs(e-1.64)-.135*abs(depth-.992)+.041*offset
  if(score>best){
   best=score
   mark={x:pos.x,z:pos.z,y:w.field(pos.x,pos.z),ratio:abs(v.x)}
  }
 }
 if(!mark)mark={x:friend.x,z:friend.z,y:friend.y,ratio:.75}
 const theta=angle(mark,n)
 mark.hand=sin(angle(mark,cam.position)-theta)>0?1:-1
 mark.yaw=theta
 return mark
}
function rhythm(s){
 let end=.074,stresses=[]
 for(let k=0;k<s.length;k++){
  const c=s[k]
  if('……，、？！。；：—、,.!?'.includes(c)){
   end+='，、；：'.includes(c)?.164:.224
  }else{
   const mark=c.charCodeAt(0)
   const span=.144+(mark%43)*.00151
   stresses.push([end,span,.59+mark%13*.031])
   end+=span
  }
 }
 return {stresses,end}
}
export function wantsCut(app){
 const d=app.data
 return d.framing??(app.settings.stageTalk&&!!(d.line||d.extra||d.greeting))
}
export function intonation(lens,app,delta){
 const {b,data,team}=app,n=data.o,q=data.q
 const active=app.modal==='talk'&&!!q
 const line=active?(data.line||0):0
 const raw=active?lineFor(app.p,q,line,data.extra):data.greeting||data.text||''
 const hero=active&&raw.startsWith('@'),cut=(active||!!data.greeting)&&wantsCut(app)
 const cam=lens.camera
 let pose=lens.phrase
 const size=cam.aspect,portrait=size<.89
 const lead=team.rig.def.scale
 const friend=active&&q.friend&&b.homeward
 const cen=!!friend&&speakerAt(q,n,line)!==n
 const other=team.npc.find(r=>r.def.look===(cen?16:n.look))?.def.scale||1
 if(!pose||pose.raw!==raw||pose.line!==line||pose.n!==n||cut!==pose.cut||pose.size!==size){
  const witness=friend&&(pose?.witness||thirdMark(cam,b,n,friend,team.npc.find(r=>r.def.look===16)?.def.scale||1,lead))
  const swap=pose?.hero!==hero||pose?.cen!==cen||!pose||cut!==pose.cut||size!==pose.size||n!==pose.n
  const hand=cen?witness.hand:lens.facing
  const playerH=1.67*lead,npcH=1.684*other
  const d=dist(cen?witness:b.a,n)
  if(swap){
   if(cut){
    let focus=hero?b.a:cen?witness:n,listener=hero||cen?n:b.a
    const pole=[3,4,10,13].includes(n.look),wand=app.p.k===3
    const choice=composeReply(cam,b.w,focus,listener,hero?-hand:hand,hero?playerH:npcH,portrait,hero?wand:pole,hero?pole:wand)
    lens.near=!!choice;lens.single=cen||choice?.single
   }else lens.near=false
   if(!lens.near){
    const frame=lens.duo
    cam.position.copy(frame.position);cam.quaternion.copy(frame.quaternion)
    cam.zoom=frame.zoom*(witness?min(1,.773/max(.031,witness.ratio)):1);cam.updateMatrixWorld();cam.updateProjectionMatrix()
   }
  }
  const dy=cen?b.w.field(n.x,n.z)+1.66-witness.y-npcH:b.a.y+playerH-b.w.field(n.x,n.z)-npcH
  const pitch=clamp(Math.atan2(dy,max(d,.718)),-.22,.22)
  const text=raw.replace(/^@/,'').replaceAll('$',()=>app.p.name)
  const elapsed=pose&&pose.n===n&&pose.raw===raw?pose.elapsed:0
  pose=lens.phrase={raw,n,line,hero,cen,witness,cut,size,hand,elapsed,pitch,...rhythm(text)}
 }
 // Separate the duration of a line from the world's slowed menu clock.
 lens.onStage=(lens.onStage||0)+(delta||0)
 pose.time=lens.onStage
 pose.elapsed+=delta||0
 const t=pose.elapsed
 let mouth=0
 if(t<=pose.end)for(const [start,duration,stress] of pose.stresses){
  if(start>t+.12)break
  let v=(t-start)/duration
  if(v>-.277&&v<1.161)mouth=max(mouth,smooth(-.276,.414,v)*smooth(1.163,.535,v)*stress)
 }
 pose.near=lens.near
 pose.single=lens.near&&lens.single
 pose.mouth=mouth
 pose.beat=smooth(.06,.413,t)*smooth(pose.end+.41,pose.end-.124,t)
 pose.dip=.064*sin(7.379*min(t,1.777))*smooth(1.776,.316,t)
 pose.long=!!q||!!data.greeting
 return pose
}

