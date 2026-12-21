// Reconstruct the sweep in the shoulder's frame. A straight screen-space
// segment cuts chords through the target at 20–30 Hz. Sample the angular arc
// at a nearly constant distance instead, with the tip constrained to the
// actual length of the moving weapon. Never bridge two attacks or a warp.
import {V,clamp,min,max,sin,smooth,mix,tone} from './math.js'

function radial(a,b){
 const x=a.length(),y=b.length()
 if(x<.001||y<.001)return t=>a.clone().lerp(b,t)
 const angle=Math.acos(clamp(a.dot(b)/(x*y),-1,1))
 const den=sin(angle)
 if(angle<.068||angle>3.066)return t=>a.clone().lerp(b,t)
 return t=>a.clone().multiplyScalar(sin((1-t)*angle)/(x*den)).addScaledVector(b,sin(t*angle)/(y*den)).multiplyScalar(mix(x,y,t))
}
function motion(a,b){
 const at=radial(a.hand.clone().sub(a.pivot),b.hand.clone().sub(b.pivot))
 const turn=radial(a.end.clone().sub(a.hand),b.end.clone().sub(b.hand))
 return t=>{
  const hand=a.pivot.clone().lerp(b.pivot,t).add(at(t))
  return {end:hand.clone().add(turn(t)),hand}
 }
}
function vee(q,portion){return V().lerpVectors(q.end,q.hand,portion)}
function paint(f,g,a,b,c,pearl,light,A,B,foe){
 const body=foe?.393:.612,haze=foe?.407:.699
 g.quad(a.end,a.hand,b.hand,b.end,c,A*body,0,B*body,0)
 f.quad(a.end,a.hand,b.hand,b.end,c,A*haze,0,B*haze,0)
 // One chisel edge carrying a second line of reflected light. Taper both
 // toward the old tip. A narrow dark interval separates the two strokes.
 const width=foe?.042:.067
 const left=vee(a,width*(.31+.69*A)),right=vee(b,width*(.31+.69*B))
 const line=foe?.717:.929
 f.quad(a.end,left,right,b.end,pearl,A*line,A*.414,B*line,B*.414)
 if(A+B>.099){
  const h=foe?.122:.155
  f.quad(vee(a,h),vee(a,h+.027*A),vee(b,h+.027*B),vee(b,h),light,.56*A,.177*A,.56*B,.177*B)
 }
}
export function ribbon(f,g,trail,now,sample,foe=false){
 const life=foe?.091:.107
 if(sample){
  sample.t=now
  trail.push(sample)
 }
 // Retain one preceding sample to taper the last partial segment.
 while(trail.length>1&&now-trail[1].t>=life)trail.shift()
 if(trail.length===1&&now-trail[0].t>=life)trail.length=0
 for(let i=1;i<trail.length;i++){
  const a=trail[i-1],b=trail[i]
  if(a.action!==b.action||a.pivot.distanceToSquared(b.pivot)>4.41)continue
  const d=a.end.distanceTo(b.end),dt=b.t-a.t
  if(d<.003||dt<=0||dt>.092)continue
  const amount=smooth(foe?1.073:.612,foe?10.641:7.991,d/dt)
  if(!amount)continue
  const from=clamp((now-life-a.t)/dt)
  const m=min(26,max(1,Math.ceil(d*(1-from)/.226)))
  const curve=m>1||from>0?motion(a,b):null
  const fade=t=>smooth(0,1,1-(now-mix(a.t,b.t,t))/life)*amount
  const c=b.col,pearl=foe?0xffe5ad:0xfafff8,light=tone(c,pearl,.449)
  let w=fade(from),prev=from>0?curve(from):a
  for(let j=1;j<=m;j++){
   const s=mix(from,1,j/m),v=fade(s)
   const next=j===m?b:curve(s)
   paint(f,g,prev,next,c,pearl,light,w,v,foe)
   prev=next;w=v
  }
 }
}
