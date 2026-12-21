import * as T from 'three'
export { T }
export const V = (x=0,y=0,z=0)=> new T.Vector3(x,y,z)
export const {sin,cos,abs,floor,sqrt,hypot,min,max,atan2,PI,pow,exp,round}=Math
export const TAU=2*PI, HALF=PI*.5
export const clamp=(a,lo=0,hi=1)=>min(hi,max(lo,a))
export const mix=(a,b,t)=>a+(b-a)*t
export const unmix=(a,b,t)=>clamp((t-a)/(b-a))
export function smooth(a,b,v){let t=unmix(a,b,v);return t*t*(3-2*t)}
export const damp=(a,b,dt,speed)=>mix(a,b,1-exp(-speed*dt))
export const diff=(a,b)=>atan2(sin(b-a),cos(b-a))
export const turn=(a,b,f)=>a+diff(a,b)*clamp(f)
export const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z)
export const angle=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export const rand=(a,b)=>a+Math.random()*(b-a)
export function rng(s){
 const r=(a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*(s/4294967296)}
 r.pick=arr=>arr[floor(r(0,arr.length))]
 return r
}
export function hash(x,z){
 let s=Math.imul((x|0),374761393)+Math.imul((z|0),668265263)
 s=Math.imul(s^s>>>13,1274126177)
 return ((s^s>>>16)>>>0)/4294967296
}
export function noise(x,z){
 let a=floor(x),b=floor(z),u=x-a,v=z-b
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}
export function segment(x,z,a,b,c,d){
 const u=c-a,v=d-b,k=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1))
 return hypot(x-a-k*u,z-b-k*v)
}
export const color=c=>Array.isArray(c)?c:[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
export function tint(c,s=1) {let [r,g,b]=color(c);return [r*s,g*s,b*s]}
export function tone(a,b,t){a=color(a);b=color(b);return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
export function style(c){return '#'+Math.floor(c).toString(16).padStart(6,'0')}
export const choose=a=>a[floor(Math.random()*a.length)]
export const seconds=t=>floor(t/60)+':'+String(floor(t)%60).padStart(2,'0')
export function toWorld(x,y,z,yaw,forward,side=0){return [x+sin(yaw)*forward+cos(yaw)*side,y,z+cos(yaw)*forward-sin(yaw)*side]}

