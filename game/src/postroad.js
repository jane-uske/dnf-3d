import {T,V,atan2,clamp,diff} from './math.js'
import {ground} from './valley.js'
// Travel in either direction uses the same wheel ruts. The car follows the
// centreline, the front hitch and horse take the bend before the rear axle.
export const posts=[
 {type:'coach',name:'风炉城邮车',x:-3.056,z:131.807,i:0,station:'榆铃村',sign:-1},
 {type:'coach',name:'榆铃村邮车',x:43.562,z:27.051,i:1,station:'风炉城',sign:1}
]
const coords=[
 [-3.056,132.467],[-3.056,128.85],[-2.239,126.112],[-.271,123.21],[.66,119.76],[.976,114.81],[.741,106.694],
 [.363,100.32],[1.112,97.116],[4.281,94.787],[10.723,91.431],[16.357,88.645],
 [20.221,84.515],[24.788,78.113],[26.561,74.31],[26.981,70.934],[27,64.112],[27,55.71],
 [27.891,50.827],[30.372,46.599],[34.936,43.223],[37.734,40.024],[38.169,36.225],
 [40.442,33.719],[42.883,31.077],[43.562,28.968],[43.562,26.391]
]
const path=new T.CatmullRomCurve3(coords.map(([x,z])=>V(x,0,z)))
path.arcLengthDivisions=1680
export const roadLength=path.getLength()
const bar=3.625
export const tarLength=roadLength-bar
export const duration=22.76
const ramp=1.694
export function roadTime(t){
 const v=tarLength/(duration-ramp)
 t=clamp(t,0,duration)
 const end=duration-t
 if(t<ramp)return {meters:.5*v*t*t/ramp,speed:v*t/ramp}
 if(end<ramp)return {meters:tarLength-.5*v*end*end/ramp,speed:v*end/ramp}
 return {meters:v*(t-ramp*.5),speed:v}
}
function sample(s,dir,out){
 return path.getPointAt(clamp(dir===1?s/roadLength:1-s/roadLength),out)
}
const fore=V(),aft=V()
function mark(s,dir,out,l){
 sample(s,dir,out)
 sample(s-l,dir,aft);sample(s+l,dir,fore)
 out.y=ground(out.x,out.z)
 out.yaw=atan2(fore.x-aft.x,fore.z-aft.z)
}
export function progress(depart,meters,state={}){
 const dir=depart?-1:1
 const car=state.car??=V(),horse=state.horse??=V()
 mark(meters,dir,car,.968)
 mark(meters+bar,dir,horse,.925)
 state.steer=clamp(diff(car.yaw,horse.yaw)*.518,-.331,.331)
 return state
}
// Only the parked vehicles need permanent collision. The coach camera
// travels on this segment, away from fights and loading scenes.
export function stands(world){
 for(let q of posts){
  const {car,horse}=progress(q.i,0)
  world.rect(car.x,car.z,2.09,3.189,car.yaw,3.128).coach=true
  world.rect(horse.x,horse.z,.914,2.556,horse.yaw,1.936).coach=true
 }
}

