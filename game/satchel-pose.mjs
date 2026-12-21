import {Euler,Vector3,Quaternion} from 'three'
function evaluate(v,show=false){
 const r=x=>new Quaternion().setFromEuler(new Euler(...x,'YXZ'))
 const a=r(v.slice(0,3)),s=new Vector3(-.219,.269,0),e=s.clone().add(new Vector3(0,-.262,0).applyQuaternion(a))
 const b=a.clone().multiply(r(v.slice(3,6)))
 const h=e.clone().add(new Vector3(0,-.31,0).applyQuaternion(b))
 const z=h.clone().add(new Vector3(-.003,0,.082).applyQuaternion(b.clone().multiply(r(v.slice(6,9)))))
 const d=z.distanceToSquared(new Vector3(-.221,-.065,-.14))
 if(show)console.log({e,h,z,d})
 return d*53+e.distanceToSquared(new Vector3(-.383,.103,-.217))+h.distanceToSquared(new Vector3(-.273,.003,-.152))*4+v.reduce((sum,b,i)=>sum+(b-base[i])**2,0)*.002
}
const base=[1.47,.31,-.817,-1.97,-.46,.321,-.42,.26,0]
let v=base.slice(),a=evaluate(v)
for(let j=0;j<100;j++){
 for(let i=0;i<9;i++)for(let g of [-1,1]){
  let b=v.slice()
  b[i]+=g*(.25*(1-j/100)**2+.0007)
  if(evaluate(b)<a){v=b;a=evaluate(b)}
 }
}
evaluate(v,true);console.log(v.map(x=>+x.toFixed(4)))
