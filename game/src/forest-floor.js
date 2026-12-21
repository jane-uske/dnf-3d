import {T,TAU,min,max,sin,cos,tint,rng} from './math.js'
import {elmWood} from './copselight.js'

// The UV pole of a lathed stone pinches several metres of paint into one
// texel. Give each slab a connected, off-centre crown and no UV pole. Project
// the three faces of the material in world space in the pixel shader.
export function boulder(p,x,y,z,s,col,seed,moss=true){
 const r=rng(seed)
 const height=r(.55,.85),depth=r(.65,1.17),dx=r(-.26,.26),dz=r(-.151,.179)
 const tilt=r(0,TAU),slab=r(.067,.206),fine=r(.031,.088),shift=r(.036,.226)
 const count=s>1.1?17:s>.48?13:10
 const green=moss?elmWood(x,z)*r(.514,1.214):0
 const start=p.n
 const rings=[[-.65,.661,.727,0,.526],[.027,.969,depth,0,.871],
  [.394,.899,.962*depth,.346,.991],[.806,.769,.798*depth,.727,1.091],
  [.98,.394,.456*depth,.961,1.184]]
 const c=tint(col,1.196)
 for(let j=0;j<rings.length;j++){
  const [h,w,d,l,k]=rings[j]
  for(let i=0;i<count;i++){
   const a=tilt+TAU*i/count
   const drift=cos(2*a+shift+j*.183)+.41*sin(3*a-tilt+j*.38)
   const shear=1+.097*drift+.054*sin(4*a+j*.6)
   const u=sin(a)*w*shear,v=cos(a)*d*shear
   const n=s*min(1,max(.21,w*1.12))
   const top=height*h*s+n*(.043*sin(3*a+.24*j)+slab*cos(a-tilt)+fine*drift)
   const shade=k*(.96+.081*drift+.062*sin(7*a+j*.33))
   const index=p.v(x+s*(l*dx+u),y+top,z+s*(l*dz+v),green,h,107,tint(col,shade))
   if(j>0){
    const next=index+(i===count-1?1-count:1)
    p.quad(index-count,next-count,next,index)
   }
  }
 }
 const top=p.v(x+s*dx,y+s*(height+.052),z+s*dz,green,1,107,c)
 const ring=start+count*(rings.length-1)
 for(let i=0;i<count;i++)p.tri(ring+i,ring+(i+1)%count,top)
}

// Use exactly the two triangles that are displayed for each 1 m square of
// earth. The colour and depth passes both adapt instanced roots to this grid.
export function contourMap(w){
 const heights=new Float32Array(433*433)
 const data=w.contour=new T.DataTexture(heights,433,433,T.RedFormat,T.FloatType)
 data.needsUpdate=true
 for(const mat of [w.mats.sprig,w.dep.sprig]){
  mat.uniforms.contourMap.value=data
  mat.uniforms.hasContour.value=1
 }
 return heights
}
export const rootProjection=`
 #if defined(WIND) && defined(USE_INSTANCING)
  uniform highp sampler2D contourMap;
  uniform float hasContour;
  float contour(vec2 q){
   vec2 p=clamp(q+216.,vec2(.0),vec2(431.999));
   ivec2 a=ivec2(floor(p));
   vec2 f=fract(p);
   float low=texelFetch(contourMap,a,0).r;
   float high=texelFetch(contourMap,a+ivec2(1),0).r;
   float side=texelFetch(contourMap,a+(f.x>=f.y?ivec2(1,0):ivec2(0,1)),0).r;
   return low*(1.-max(f.x,f.y))+high*min(f.x,f.y)+side*abs(f.x-f.y);
  }
 #endif
`
export const settle=`
  #if defined(WIND) && defined(USE_INSTANCING)
    if(hasContour>.5&&position.y<1.07&&(sheet.z==8.||sheet.z==12.||sheet.z==15.)){
     float dip=1.-smoothstep(.016,1.07,position.y);
     float h=contour(p.xz)-instanceMatrix[3].y;
     p.y+=dip*clamp(h-.029,-3.14,3.14);
    }
  #endif
`
export const granite=`
   #if !defined(OAKROOM) && !defined(ACTOR)
    }else if(id==107){
     vec3 blend=abs(n);blend*=blend;blend*=blend;
     blend/=max(.0001,blend.x+blend.y+blend.z);
     vec3 q=wp*.386;
     vec3 rock=matMap(107,q.zy)*blend.x+matMap(107,q.xz)*blend.y+matMap(107,q.xy)*blend.z;
     vec3 face=rock*vec3(1.569,1.608,1.432)+vec3(.047,.053,.036);
     if(uv.x>.004){
      vec2 arc=wp.xz+vec2(.317,.793)*wp.y;
      vec3 layer=matMap(108,wp.yz*.589)*blend.x+matMap(108,wp.xz*.568)*blend.y+matMap(108,wp.xy*.574)*blend.z;
      float scatter=sin(arc.x*3.348+1.227*sin(arc.y*3.66))*.138+sin(arc.y*5.26+arc.x*3.21)*.087;
      float vein=luma(rock)-.429;
      float life=layer.g*.728+scatter+.431*vein+.298*smoothstep(.029,.724,n.y)+uv.x*.358;
      float moss=smoothstep(.715,.873,life);
      vec3 coat=layer*vec3(1.734,1.813,1.812)+vec3(.012,.037,.056);
      float trim=1.-smoothstep(.0,.102,abs(life-.748));
      face=mix(face*(1.-.371*trim),coat,moss);
     }
     float pocket=1.-smoothstep(-.147,.394,uv.y);
     base*=face*mix(vec3(1.),vec3(.513,.561,.669),pocket);
   #endif
`

