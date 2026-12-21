import {T,min,max,abs} from './math.js'
// Intersect the actual cliffs with mean sea level. A two pass chamfer
// distance map lets each breaker curl around more than one headland.
const N=768,unit=N/160
export class Surfline{
 constructor(){
  const d=this.d=new Uint8Array(N*N)
  d.fill(255)
  const t=this.map=new T.DataTexture(d,N,N,T.RedFormat)
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 }
 cut(p,start){
  const v=p.p,index=p.i,d=this.d
  for(let i=start;i<p.count;i+=3){
   let x0,z0
   for(let a=0;a<3;a++){
    const u=index[i+a]*3,y=index[i+(a+1)%3]*3
    const h=v[u+1]+.473,b=v[y+1]+.473
    if((h>=0)===(b>=0))continue
    const k=h/(h-b),x=(v[u]+k*(v[y]-v[u])+312)*unit,z=(v[u+2]+k*(v[y+2]-v[u+2])+94)*unit
    if(x0==null){x0=x;z0=z;continue}
    const n=max(1,Math.ceil(max(abs(x0-x),abs(z0-z))))
    for(let l=0;l<=n;l++){
     const a=Math.floor(x0+(x-x0)*l/n),q=Math.floor(z0+(z-z0)*l/n)
     if(a>0&&a<N&&q>0&&q<N)d[q*N+a]=0
    }
    break
   }
  }
 }
 finish(){
  const d=this.d
  for(let j=N+1;j<N*N-N-1;j++)d[j]=min(d[j],d[j-1]+6,d[j-N]+6,d[j-N-1]+9,d[j-N+1]+9)
  for(let j=N*N-N-2;j>N;j--)d[j]=min(d[j],d[j+1]+6,d[j+N]+6,d[j+N+1]+9,d[j+N-1]+9)
  this.map.needsUpdate=true
 }
}
export const surfFS=`
 uniform sampler2D shoreShape;
 vec3 breakers(vec3 base,float a,float r,float q){
  vec2 coord=(wp.xz+vec2(312.,94.))/160.;
  if(min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y))<.003)return base;
  float d=texture2D(shoreShape,coord).r;
  float dist=d*8.854;
  float shallow=1.-smoothstep(.45,7.41,dist+(a-.45)*3.2);
  if(shallow<=0.)return base;
  vec3 water=mix(base,vec3(.18,.846,.809)*sunTint,.428*shallow);
  float froth=texture(atlas,vec3(wp.xz*vec2(.47,.386)+vec2(clockT*.038,-clockT*.044),7.)).b;
  float ds=dist+.421*q+.897*(a-.51)+.276*sin(clockT*2.263+wp.x*.571+wp.z);
  float ripple=pow(.5+.5*cos(ds*5.37+clockT*2.916+.72*(froth-.55)),4.);
  float lace=.191+.741*smoothstep(.348,.891,froth+.231*r);
  float c=(.774*(1.-smoothstep(-.28,1.12,ds))+ripple*(1.-smoothstep(.38,3.848,dist)))*lace;
  return mix(water,vec3(.811,.985,1.)*sunTint,clamp(c,0.,.91));
 }
`

