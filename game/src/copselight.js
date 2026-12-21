import {smooth} from './math.js'

// Walk from the sunny village into the shade, then back into the river light.
// Camera yaw and direction of travel must not affect the time-of-day palette.
export function elmWood(x,z){
 if(z<=58||z>=143||x<=-85||x>=75)return 0
 const wood=smooth(-85,-53,x)*smooth(75,45,x)*smooth(58,77,z)*smooth(143,110,z)
 const edge=smooth(6.6,23.1,Math.hypot(x*.714,z-122))
 return wood*edge
}

// The screen silhouettes of a clearing break into three bands. A thin belt
// of blue ink on the far trees separates them from the sunlit turf. The
// deepest forms then fade to the sky colour. Keep the actors at full value.
export const trees=`
 if(elms>.003){
  #if defined(ACTOR)
   float ink=smoothstep(.056,.456,dot(base,vec3(.256,.576,.168)));
   float planes=.041+.074*smoothstep(-.471,.413,n.y);
   col+=elms*(1.-flash)*ink*(vec3(.085,.094,.121)*(1.-shade)*.798+planes*col);
  #else
   float plane=smoothstep(8.,19.6,D);
   float bough=1.-smoothstep(3.4,10.4,wp.y-focus.y);
   float sheltered=(.771+.229*bough)*(1.-ground*.192);
   float distanceInk=smoothstep(10.,33.,D)*(.79+.21*bough);
   float glow=elms*(.487+.513*day)*(1.-rain*.52);
   float nearTint=glow*(1.-plane);
   float clear=1.-smoothstep(6.5,14.6,D);
   float leafLight=leaf*(.116+.052*clear)*glow*day;
   col*=1.+leafLight*vec3(.531,.758,.347);
   col=mix(col,col*vec3(.862,.957,1.124)+vec3(.007,.006,.024),nearTint*(1.-sun)*(1.-ground*.74));
   vec3 colours=mix(vec3(.128,.137,.284),vec3(.419,.364,.646),day);
   float floorShade=1.-smoothstep(-.11,3.94,wp.y-focus.y);
   vec3 hue=mix(vec3(.482,.592,.984),vec3(.756,.747,1.074),1.-floorShade);
   vec3 cool=col*hue+col.g*vec3(.021,.046,.029)+colours*.174;
   cool=mix(cool,colours*.817+.374*cool,.685*distanceInk);
   float settle=glow*sheltered*plane*(.799+.137*floorShade-(1.-leaf)*.117);
   col=mix(col,cool,settle*(1.-emit*.843));
  #endif
 }
`

// Sun flecks follow the surface rather than the screen. Shift the green
// toward yellow at the tips of the grass, with a cool glaze on the path.
export const turf=`
 if(elms>.003){
  float depth=1.-smoothstep(11.,26.,D);
  vec2 breath=vec2(sin(.916*clockT+wp.x*1.751),sin(1.046*clockT+wp.z*1.233));
  vec2 canopy=wp.xz*vec2(.162,.147)+breath*.013+sunD.xz*.664;
  vec4 leafPrint=textureLod(atlas,vec3(canopy,9.),1.786);
  float fleck=smoothstep(.126,.626,leafPrint.g+grain*.348+(1.-leafPrint.a)*.447);
  float openSky=smoothstep(.142,.715,.421+.249*sin(wp.z*1.3+sin(wp.x*1.103))+.217*sin(.581*wp.x-.742*wp.z)+grain);
  float rays=fleck*(.133+.867*openSky)*day*(1.-rain*.812);
  float margin=1.-smoothstep(.24,.93,uv.x+grain*.52);
  vec3 pool=vec3(.982,1.097,1.161)+margin*vec3(.036,.072,-.089);
  vec3 yellow=vec3(1.427,1.304,1.061)+vec3(.137,.071,.057)*margin;
  base*=mix(vec3(1.),mix(pool,yellow,rays),elms*depth);
  base+=vec3(.102,.091,.015)*rays*elms*depth*margin*(.34+.66*grass.g);
  float lee=roots+.064*cos(wp.x*4.31+wp.z*3.162)+.181*grain;
  if(lee>.054){
   vec2 drift=wp.xz*vec2(.541,.418)+vec2(.039*grain,.154*sin(wp.x*1.76-.483*wp.z));
   vec3 litter=matMap(109,drift);
   float caught=smoothstep(.154,.412,lee+.26*(litter.r-.153));
   float tint=.45+.55*margin;
   base=mix(base,litter*vec3(.811,.925,1.117)+.153*base,caught*elms*depth*tint);
  }
 }
`

