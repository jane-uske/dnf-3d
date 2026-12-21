import {T,V,TAU,cos,sin,mix,min,sqrt,smooth,tone} from './math.js'
import './mesh.js'
import {hostRig} from './host-portrait.js'
import {paintBoards} from './signwork.js'
import {haze,shafts} from './canopy.js'
import {granite,rootProjection,settle} from './forest-floor.js'
import {elmWood,turf,trees} from './copselight.js'
export const media=window.MEDIA
export const art={}, IM={}
export const skins=['blade','fist','gun','mage','cantor']
const tileNames=['','wood','tiles','lime','wall','grass','trail','road','bark','oak','twig','bush','fern','herb','flowers','shroom','vine','pane','door','glass','steel','','rough','hide','forgeSign','potionSign','innSign','fire','clock','pennant','','flagstone','plate','cave','magma','rose','watch','dungeonDoor','lion','kiln','storm','fort','rune','web','pineSnow','pineGreen','maple','willow','powder','lavaRock','bluff','oldPavers','canvas','skyStandard','redStandard','fishSail','jade','clover','brushwood','moss']
// Static surfaces and skinned actors have separate material selectors.
Object.assign(tileNames,{60:'clay',63:'shavings',64:'litter',66:'striped',69:'beech'})
tileNames.length=83
tileNames.fill('',70,73)
tileNames.fill('',77,79)
Object.assign(tileNames,{73:'villagePavers',74:'nutleaf',75:'springgrass',76:'harlequin'})
tileNames.push('saltstone','blueScale','promenade','incaWave','tideBanner','brigSail','canopyRed','carpWindow','seaDoor','portGlass','fishShop','potShop','brassRose','bougainvillea','citrus','geranium','grapes','orrery','seaPaving','highFrieze','glassSky','endgrain','axemill','fungusShop','slate','lichen','oakfall','sandglass','satchel','gilt','birch','tempered')
const earthLayer=tileNames.length
if(media?.forestEarth)tileNames.push('forestEarth')
if(media?.turf1)for(let j=1;j<=5;j++)tileNames.push('turf'+j)
const env={}
let coverage=0
export const uni=(value)=>({value})
export const up=V(0,1,0)
export async function illustration(name){
 // A file:// page may hit Chromium's in-flight image limit on cold load.
 // Keep textures available to the model builders while decoding in batches.
 for(let attempt=0;attempt<3;attempt++){
  if(attempt)await new Promise(r=>setTimeout(r,110*attempt))
  const im=new Image()
  im.src=media[name]
  try{await im.decode();return im}catch{/* try a fresh image request */}
 }
 throw Error('图像加载失败　'+name)
}
export function loadMaps(progress=()=>{}){
 const workers=Array(12).fill(Promise.resolve())
 let pending=0
 const pairs=['folk','folk2','civic1','civic2','upland1','upland2','mariners1','mariners2'].filter(n=>media[n+'rear'])
 const names=tileNames.filter(n=>n&&media[n]).concat(['roomSource','groveDepth','groveTrunks','hostSheet','bladePath1','bladePath2','profession0','profession1','profession2','profession3','profession4'].filter(n=>media[n]),skins,['mid-townsfolk','mid-civic','mid-upland','typhoon','tempestEyes','tempestCloth','stormTrim','canticle','toll','gazes','listening','telling','wildfaces','wildhit','royal','royalhit','mailfaces','mailquiet','marketfaces','marketquiet','alpinefaces','alpinequiet','harborfaces','harborquiet','mariners1','mariners2','couture','heirloom','sky','gloomcanopy','heraldry','hearth','emberhall','sunwindow','oakhall','oathwood','opal','daybreak','moonbridge','cabinet','belfry','paths','bosses','rouan','livery','widow','monarchs','tribe','cabal','folk','folk2','civic1','civic2','upland1','upland2','errands','guild','anvils','kindred','kindredblink','woolens'],pairs.map(k=>k+'rear'))

 let decoded=0
 const loads=new Map(),packed=window.packed||{}
 delete window.packed
 const keys=new Set(['blade',...names,...Object.keys(window.localLibrary?.pages||{})])
 // The landscape pages and double-sided portraits are drawn into a canvas
 // before upload, so they can be decoded directly into bitmap buffers.
 const grouped=new Set([...pairs,...pairs.map(n=>n+'rear'),...tileNames])
 for(const name of keys){
  const decode=async()=>{
   if(grouped.has(name)&&packed[name]&&typeof createImageBitmap==='function'){
    try{IM[name]=await createImageBitmap(packed[name]);return}
    catch{ /* Decoding is also supported on older engines using Image. */ }
   }
   IM[name]=await illustration(name)
  }
  const separate=!pairs.includes(name)&&!name.endsWith('rear')
  if(!name.endsWith('rear')){
   const tex=art[name]=new T.Texture()
   tex.anisotropy=4
  }
  const lane=pending++%workers.length
  loads.set(name,workers[lane]=workers[lane].then(decode).then(()=>{
   progress(++decoded/keys.size)
   if(separate){art[name].image=IM[name];art[name].needsUpdate=true}
  }))
 }
 const L=512,bytes=L*L*4,A=new Uint8Array(bytes*tileNames.length)
 const at=new T.DataArrayTexture(A,L,L,tileNames.length)
 at.wrapS=at.wrapT=T.RepeatWrapping;at.magFilter=T.LinearFilter;at.minFilter=T.LinearMipmapLinearFilter
 at.generateMipmaps=true;at.anisotropy=4
 Object.assign(env,{
  atlas:uni(at),clockT:uni(0),sunD:uni(V(.48,.81,.32).normalize()),sunTint:uni(V(1,1,1)),shadeTint:uni(V(.68,.68,.79)),
  mist:uni(V(.69,.83,.88)),fogRange:uni(new T.Vector2(20,128)),day:uni(1),rain:uni(0),biome:uni(0),secondViewer:uni(new T.Vector4(0,0,0,0)),threat:uni(new T.Vector4()),flanker:uni(new T.Vector4()),cutaway:uni(new T.Vector4(0,0,0,0)),
  lanterns:uni(Array.from({length:5},()=>new T.Vector4(0,0,0,0))),spot:uni(V(0,0,0)),spotLightRGB:uni(V(0,0,0)),focus:uni(V(0,0,0)),sky:uni(art.sky),shadowFade:uni(1),airGlow:uni(0),elms:uni(0),rayAtlas:uni(null),atlasRes:uni(new T.Vector2(1,1))
 })
 const finish=Promise.all(loads.values()).then(()=>{
  if(IM.hostSheet){
   const frames=hostRig(IM.hostSheet)
   if(frames){
    for(const [i,url] of frames.entries()){
     media['guestFace'+i]=url
     document.documentElement.style.setProperty('--guestFace'+i,'url("'+url+'")')
    }
    document.documentElement.classList.add('portrait-ready')
   }
  }
  // Stack front/back portraits on a single sampler, within the 2048 limit.
  for(const name of pairs){
   const front=IM[name],back=IM[name+'rear'],stack=document.createElement('canvas')
   stack.width=1536;stack.height=2048
   const ctx=stack.getContext('2d')
   ctx.drawImage(front,0,0,1536,1024);ctx.drawImage(back,0,1024,1536,1024)
   art[name].image=stack
   art[name].needsUpdate=true
  }
  const canvas=document.createElement('canvas')
  canvas.width=L;canvas.height=L
  const ct=canvas.getContext('2d',{willReadFrequently:true})
  ct.transform(1,0,0,-1,0,L)
  tileNames.forEach((name,i)=>{
   ct.clearRect(0,0,L,L)
   if(IM[name])ct.drawImage(IM[name],0,0,L,L)
   else if(!paintBoards(ct,IM,i)){ct.fillStyle='white';ct.fillRect(0,0,L,L)}
   A.set(ct.getImageData(0,0,L,L).data,i*bytes)
  })
  // The map sampler now owns these pixels. Letter stationery still needs
  // the lime texture. Portrait masks are read once by the character builder.
  for(const name of tileNames)if(name&&name!=='lime'){
   IM[name]?.close?.();delete IM[name];delete art[name]
  }
  at.needsUpdate=true
 })
 return {blade:loads.get('blade'),finish}
}
export {env}
const baseUniforms=`
 uniform float clockT,day,rain,biome,shadowFade,airGlow,elms;
 uniform vec3 sunD,sunTint,shadeTint,mist,spot,spotLightRGB,focus;
 uniform vec2 fogRange;
 uniform vec4 lanterns[5];
 uniform vec4 cutaway,secondViewer,threat,flanker;
 uniform highp sampler2DArray atlas;
 uniform sampler2D sky;
`
const vsMain=`
 ${rootProjection}
 #ifdef LANDSCAPE
 varying float roots;
 #endif
 attribute vec4 sheet;
 attribute vec4 paint;
 varying vec3 wp,N;
 varying vec4 vc;
 varying vec3 tc;
 #ifdef ACTOR
 uniform mat4 bones[32];
 uniform vec2 expression;
 uniform float mouthing;
 #endif
 void positionPaint(out vec3 pos,out vec3 norm) {
   tc=sheet.xyz;vc=paint;
   #ifdef LANDSCAPE
    roots=sheet.w;
   #endif
   vec4 p=vec4(position,1.);
   vec3 n=normal;
   #ifdef ACTOR
    mat4 b=bones[int(paint.a+.01)];
    vc.a=sheet.w<0.?sheet.w:sheet.w*(2.0+position.z+.62*position.x-.38*position.y);
    if(sheet.z==81.||sheet.z==68.||sheet.z==124.||sheet.z==82.){
     float jaw=(1.-smoothstep(.028,.076,p.y))*smoothstep(.021,.067,p.z);
     float voiced=sheet.z==81.?1.-expression.y:mouthing;
     p.y-=.006*jaw*voiced;
     p.z+=.002*jaw*voiced;
    }
    p=b*p;
    n=mat3(b)*n;
   #endif
   #ifdef USE_INSTANCING_COLOR
    vc.rgb*=instanceColor;
   #endif
   #ifdef USE_INSTANCING
    #ifdef WIND
      if(sheet.z==8.)vc.a=position.y;
    #endif
    p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
    ${settle}
   #endif
   pos=(modelMatrix*p).xyz;
   norm=normalize(mat3(modelMatrix)*n);
   #ifdef PAVILION
    if(sheet.z==113.){
      float u=sheet.y;
      float t=clockT*1.174+pos.y*1.632+pos.x*.619;
      float loose=(1.-u)*(.594+.406*cos(pos.y+.72));
      pos.z+=.123*loose*(sin(t)+.616*cos(1.693*t-2.114*sheet.x));
      pos.x+=.067*loose*cos(t+.682);
    }
   #endif
   #ifdef WIND
    float tw=clockT*1.7+dot(pos.xz,vec2(.71,.51));
    if(sheet.z==87.||sheet.z==88.||sheet.z==29.||sheet.z==55.||sheet.z==54.||sheet.z==52.||sheet.z==76.){
      float freeEdge=sheet.w;
      float wave=clockT*3.53+pos.y*2.69+.49*dot(pos.xz,vec2(.94,1.27));
      float gust=sin(wave)+.421*sin(1.79*wave+sheet.x*3.21+clockT);
      pos.xz+=vec2(.151*gust,.111*sin(wave-.6))*freeEdge;
      pos.y+=freeEdge*.096*(cos(wave)+.39*sin(wave*2.13+sheet.x*1.49));
    }else pos.xz+=vec2(sin(tw)+.42*sin(tw*2.21+pos.y),cos(tw*1.2))*.07*sheet.w;
   #endif
 }
`
const baseVS=`
 #include <common>
 #include <shadowmap_pars_vertex>
 ${baseUniforms}
 ${vsMain}
 uniform float outlineSize;
 void main(){
   positionPaint(wp,N);
   vec4 worldPosition=vec4(wp,1.);
   vec3 transformedNormal=mat3(viewMatrix)*N;
   vec4 mv=viewMatrix*worldPosition;
   gl_Position=projectionMatrix*mv;
   #ifdef INK
    vec2 dn=normalize(transformedNormal.xy+vec2(.0001));
    gl_Position.xy+=dn*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*outlineSize*(sheet.z==79.0||sheet.z==80.0?.23:1.)*clamp(.57-mv.z*.078,.66,2.4);
    gl_Position.z+=.00015;
   #else
    #include <shadowmap_vertex>
   #endif
 }
`
export const fogCode=`
 float mistAmt(float dist){
   float t=clamp((dist-fogRange.x)/(fogRange.y-fogRange.x),0.,1.);
   return min(1.,smoothstep(0.,1.,t)*.76+t*.24+smoothstep(2.,fogRange.y,dist)*.08);
 }
 vec3 matMap(int m,vec2 uv){
   return texture(atlas,vec3(uv,float(m))).rgb;
 }
 float cheapnoise(vec2 p){return dot(texture(atlas,vec3(p,3.)).rgb,vec3(.33));}
 float luma(vec3 col){return dot(col,vec3(.299,.587,.114));}
 vec3 sat(vec3 col,float amt){return mix(vec3(luma(col)),col,amt);}
 vec3 skycol(vec3 dir){
   vec3 result=mist;
   if(biome>.5){
     float cycle=atan(dir.x,-dir.z)*.4774648+.128;
     float y=clamp(dir.y*1.176+.271,.006,.992);
     float x=fract(cycle);
     vec3 a=textureLod(sky,vec2(x,y),.0).rgb;
     vec3 b=textureLod(sky,vec2(1.-x,y),.0).rgb;
     result=mix(mix(a,b,.5*(1.-smoothstep(0.,.034,min(x,1.-x)))),mist,.332);
   }else if(biome<-.5){result=mix(mist,mist*.277,smoothstep(.09,.526,dir.y));}else{
   // Leave the bottom of the panorama in the distance haze, keeping the
   // painted peaks above the horizon, including when the camera is level.
   float u=fract(atan(dir.x,-dir.z)*.318309886+.841);
   float v=clamp(dir.y*.838+.086,0.,.995);
   // fract jumps from 1 to 0 on the seam. An implicit LOD would pick the
   // coarsest mip along the entire vertical edge in an otherwise sharp sky.
   vec3 img=textureLod(sky,vec2(u,v),0.).rgb;
   img=mix(img,textureLod(sky,vec2(1.-u,v),0.).rgb,.5*(1.-smoothstep(.0,.055,min(u,1.-u))));
   vec3 c=img*sunTint;
   float dusk=4.*day*(1.-day), rise=smoothstep(-.077,.142,dir.y);
   vec3 warmth=vec3(.98,.419,.225)*dusk*(1.-smoothstep(.15,.51,dir.y))*.322;
   c=mix(mist,c+warmth,rise*.955);
   c=mix(c,vec3(.183,.413,.74)*sunTint,smoothstep(.714,.997,dir.y));
   c=mix(c,mist*.84,rain*(.81-.23*rise));
   if(day<.95) {
    vec2 p=dir.xz*300./max(dir.y+.6,.05);
    float s=fract(sin(dot(floor(p),vec2(91.3,17.4)))*37238.22);
    float twinkle=.784+.216*sin(clockT*1.916+s*1986.);
     c+=vec3(.95,.937,.91)*smoothstep(.986,1.,s)*(1.-smoothstep(.064,.41,length(fract(p)-.5)))*(1.-day)*(1.-rain)*smoothstep(.166,.34,dir.y)*twinkle;
   }
   float shine=max(0.,dot(dir,sunD));
   vec3 solar=vec3(1.,.85,.61)*(pow(shine,16.)*.14+pow(shine,140.)*.33+smoothstep(.9984,.99855,shine));
   float moon=max(0.,dot(dir,normalize(vec3(sunD.x,-.124+sunD.y*.46,-sunD.z))));
   vec3 lunar=vec3(.51,.754,1.)*(.089*pow(moon,21.)+.293*pow(moon,117.));
   lunar+=vec3(.819,.897,1.)*smoothstep(.99811,.99831,moon);
   c+=mix(lunar,solar,day)*(1.-rain);
    result=c;
   }
   return result;
 }
`
const baseFS=`
 #include <common>
 #include <packing>
 #include <shadowmap_pars_fragment>
 ${baseUniforms}
 ${haze}
 varying vec3 wp,N;
 varying vec4 vc;
 varying vec3 tc;
 uniform float flash,burn,coat;
 #ifdef LANDSCAPE
 varying float roots;
 #endif
 uniform vec4 forging;
 uniform vec3 dye;
 #ifdef REFLECTED
 uniform float waterHeight;
 #endif
 #ifdef ACTOR
 uniform sampler2D insignia,gazes,listening,couture,heirloom;
 uniform vec2 expression;
 uniform float mouthing,obscure;
 uniform vec4 weaveMain,weaveTrim,weaveDark,weaveHair;
 vec3 dyeCloth(vec3 src,int zone){
   vec4 tint=zone==3?weaveHair:zone==2?weaveTrim:zone==4?weaveDark:weaveMain;
   if(tint.w<.001)return src;
   float l=dot(src,vec3(.273,.493,.234));
   float weight=1.;
   if(zone==5){
    // Only the red fabric of the short vest. Keep skin, bindings and brass.
    weight=smoothstep(.036,.19,src.r-src.g*1.625)*smoothstep(-.016,.11,src.b+.11-src.g);
   }
   if(zone==1||zone==4){
    float brass=smoothstep(.014,.121,src.r-src.b)*smoothstep(-.007,.108,src.g-src.b);
    weight=(1.-brass)*(1.-smoothstep(.61,.927,l));
   }
   float norm=clamp(l*tint.w,0.,1.);
   float fill=smoothstep(.006,.293,norm);
   vec3 low=mix(vec3(.034,.018,.052),tint.xyz*.247,.49);
   vec3 ink=mix(low,tint.xyz,.127+smoothstep(.0,.59,norm)*.882);
   ink=mix(ink,vec3(1.,.978,.894),smoothstep(.475,1.,norm)*.786);
   ink*=.773+.491*norm;
   return mix(src,ink,weight*(.353+.647*fill)*smoothstep(.017,.067,l));
 }
 #endif
 uniform sampler2D heroMap;
 #ifdef SAWYARD
  uniform vec4 groveHue;
  uniform vec3 groveFloor;
 #endif
 #ifdef FITTINGS
 uniform sampler2D couture;
 #endif
 #ifdef OAKROOM
 uniform sampler2D birdglass;
 uniform sampler2D detailMap;
 uniform float daylight;
 #ifdef PAVILION
 uniform sampler2D moonlit;
 #endif
 #endif
 ${fogCode}
 void main(){
   #ifdef CEILING
    // Only the colour pass opens the vault above the player. Keep its shadow.
    if(cameraPosition.y>=12.03)discard;
   #endif
   vec3 delta=cameraPosition-wp;
   float D=length(delta);vec3 V=delta/D;
   float fog=mistAmt(D);
   float opacity=1.;
   #ifdef ACTOR
    if(obscure>.001){
     float threshold=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     if(threshold<obscure)discard;
    }
   #endif
   #ifdef INK
     gl_FragColor=vec4(mix(mix(vec3(.065,.039,.085),vec3(.96,.52,.17),burn),mist,fog),1.);
     return;
   #endif
   vec3 n=normalize(N);
   if(!gl_FrontFacing)n=-n;
   #ifdef REFLECTED
    if(wp.y<waterHeight+.003)discard;
   #endif
   int id=int(tc.z+.5);
   vec2 uv=tc.xy;
   vec3 base=vc.rgb;
   float leaf=0.,emit=0.,metal=0.,ground=0.;
   #ifdef LANDSCAPE
   #ifdef SAWYARD
    // Four independent masks. The brush strokes break up the contour between
    // two materials instead of turning into a muddy band of averaged colors.
    vec2 p0=wp.xz;
    vec3 turf=matMap(56,p0*.228);
    vec3 clover=matMap(57,p0*.146+vec2(.22,.19));
    vec2 shift=(clover.gb-vec2(.52,.23))*.024;
    vec3 floor1=matMap(60,p0*.273+shift);
    vec3 floor2=matMap(59,p0*.181+shift*.53);
    vec3 leaves=matMap(64,p0*.467+shift);
    vec3 chips=matMap(63,p0*.428+shift);
    float j=turf.g-.43;
    float growth=clover.g-.545;
    float light=smoothstep(.36,.96,.517+.176*sin(p0.x*.974+p0.y*.33)+.315*sin(p0.y*.47-p0.x*.866)+growth*.43+j*.361);
    vec3 blade=sat(mix(turf*vec3(.976,.946,1.374),clover*vec3(.804,.879,1.188),light*.692),.752);
    float motes=uv.y+.32*(leaves.r-.381)-.42*j-.28*growth;
    vec3 duff=sat(leaves,.83)*vec3(1.034,1.23,1.34);
    vec3 green=mix(blade,duff,smoothstep(.225,.624,motes));
    ${media?.forestEarth?`vec3 floorInk=matMap(${earthLayer}+int(groveHue.w),p0*.202+shift*.381);
    float native=mix(.61,.856,step(.5,groveHue.w));
    green=mix(green*groveHue.rgb,floorInk*groveFloor,native+.1*smoothstep(.28,.67,light));`:''}
    float track=uv.x+.271*(floor1.r-.72)-.547*j-.244*growth;
    vec3 clay=sat(floor1,.537)*vec3(.921,1.027,1.128);
    vec3 worn=mix(green,clay,smoothstep(.218,.731,track));
    float sawdust=tc.z+.584*(chips.g-.39)-j*.244;
    worn=mix(worn,sat(chips,.647)*vec3(.904,1.083,1.197),smoothstep(.242,.769,sawdust));
    float stone=vc.a+(floor2.r-.432)*.463-j*.397-growth*.181;
    base*=mix(worn,floor2*vec3(1.114,1.079,1.138),smoothstep(.197,.629,stone));
    vec3 patina=mix(vec3(1.),groveHue.rgb,.718);
    base*=patina;
    if(groveHue.w>2.5&&groveHue.w<3.5){
      vec3 powder=matMap(48,p0*.164)*vec3(1.,1.11,1.26);
      base=mix(base,powder,.371+.475*smoothstep(.201,.712,light+.361*j-.421*track));
    }
   #else
    vec2 uvA=wp.xz;vec2 u=uvA*.22;
    vec3 grass=matMap(5,u);
    float grain=grass.g-.50;
    vec3 trail=matMap(6,uvA*.234);
    vec3 road=matMap(7,uvA*.176+grain*.006);
    float j=grain*.37+(trail.r-.81)*.6;
    float a=smoothstep(.05,.85,uv.x+j);
    float b=smoothstep(.06,.86,uv.y+j);
    float copse=biome>.5?1.:(1.-smoothstep(30.,108.,abs(wp.x)))*smoothstep(36.,78.,wp.z)*(1.-smoothstep(128.,168.,wp.z));
    if(copse>.001){
      vec2 floorUV=uvA*vec2(.257,.192)+grass.rb*.012;
      vec3 green=matMap(56,floorUV);
      vec3 lime=matMap(57,floorUV*1.141+vec2(.361,.278));
      vec3 shadow=matMap(58,floorUV*1.031);
      vec3 path=matMap(59,uvA*.177+grain*.005);
      float gleam=.493+.171*sin(wp.x*.793+sin(wp.z*.627))+.356*sin(wp.z*.412+wp.x*.573+grain*1.2)+.27*grain;
      vec3 carpet=mix(mix(shadow,green,.501+.499*smoothstep(.06,.385,gleam)),lime,smoothstep(.413,.967,gleam)*.583);
      float worn=smoothstep(.156,.85,uv.y+j*.39);
      if(biome>.5){
       base*=mix(carpet*vec3(1.035,1.066,1.36),path*vec3(1.017,1.,1.044),worn);
      }else{
       grass=mix(grass,carpet*vec3(1.343,1.059,1.131),copse*.792);
       vec2 home=wp.xz-vec2(0.,122.);
       float lane=length(home*vec2(.856,1.));
       float wild=smoothstep(9.,19.,length(home));
       if(lane<25.){
        float laneMoss=1.-smoothstep(17.,25.,lane);
        float wave=sin(dot(uvA,vec2(.631,.425))+.411*cos(wp.x*.75)+1.3*grain);
        vec2 pavers=uvA*vec2(.331,.289)+vec2(.313,.051)+vec2(.033*sin(wp.z*.903),.015*wave)+grass.gr*vec2(.004,.007);
        vec3 village=matMap(73,pavers);
        vec3 sprigs=matMap(75,uvA*.429+grass.gb*.043);
        vec3 shells=matMap(74,uvA*.49+green.rg*.018);
        vec3 northLight=mix(vec3(.912,.999,1.097),vec3(1.114,1.178,1.131),.49+.318*wave+.182*gleam);
        float clearing=smoothstep(5.9,8.8,lane+grain*4.7+path.r*1.2+wave);
        float seam=smoothstep(.019,.216,village.g-village.r*.706);
        vec3 flag=village*mix(northLight,vec3(.931,1.107,.963),seam);
        float worn=smoothstep(.18,.71,uv.x+grain*.21);
        float edge=smoothstep(.136,.726,uv.y+grain*.54+.2*gleam-.091);
        float cracked=clearing*smoothstep(.01,.37,grain+.11-.044*wave);
        road=mix(road,mix(flag,sprigs*vec3(.84,.94,1.05),.492*cracked*seam),laneMoss);
        grass=mix(grass,sprigs*vec3(.92,1.11,1.18),laneMoss*.726);
        vec3 floorpath=mix(shells*vec3(1.04,1.11,1.06),path*vec3(1.16,1.13,1.17),.348+.326*worn+.062*wave);
        trail=mix(trail,floorpath,laneMoss*.846);
        float walk=smoothstep(.06,.76,uv.x*.991+grain*.68+.09*wave);
        a=mix(a,walk,laneMoss);
        b=mix(b,max(edge,walk*(1.-smoothstep(8.,14.,lane+grain*4.9+wave))),laneMoss);
        // Broken shoulders under the signposts and along the great elm's roots.
        vec2 shoulder=wp.xz-vec2(3.645,116.217);
        float bank=length(vec2(shoulder.x*.56,shoulder.y+.14*shoulder.x))-.966;
        bank=min(bank,length((wp.xz-vec2(-2.722,114.43))*vec2(.848,.619))-1.711);
        bank=min(bank,length((wp.xz-vec2(-3.587,117.57))*vec2(.85,1.06))-.478);
        bank=min(bank,length((wp.xz-vec2(-5.736,120.331))*vec2(.856,1.))*1.04-1.353);
        float rim=smoothstep(-.256,.129,bank+.147*wave+.667*grain+.46*(sprigs.r-.286)-seam*.074);
        b*=rim;
        a*=smoothstep(-.582,.097,bank+.421*grain);
        vec2 leafWind=vec2(sin(clockT*.94+uvA.x*1.679),cos(clockT*1.538+uvA.y*.72));
        vec2 canopyUV=uvA*.104+leafWind*.007+sunD.xz*.879;
        vec4 limbs=textureLod(atlas,vec3(canopyUV,9.),1.792);
        float shadeL=limbs.a*(1.-smoothstep(.342,.69,limbs.g));
        float patches=laneMoss*(.465+.299*sin(home.x*.779)+.237*cos(home.y*.654));
        base*=mix(vec3(1.),mix(vec3(1.037,1.031,1.016),vec3(.65,.738,.937),shadeL),day*(1.-rain*.62)*(.15*laneMoss+.85*patches));
       }
       trail=mix(trail,mix(green*vec3(.95,1.056,1.448),path,.77+.165*grain),copse*wild*.77);
       base*=mix(mix(grass*vec3(.82,1.065,1.43),trail*vec3(.96,1.,1.065),a),road*vec3(1.,1.01,1.06),b);
      }
    }else base*=mix(mix(grass*vec3(.82,1.065,1.43),trail*vec3(.96,1.,1.065),a),road*vec3(1.,1.01,1.06),b);
    ${turf}
    base*=1.+.06*sin(dot(wp.xz,vec2(.83,.46))+sin(wp.z*.76))+.045*sin(wp.z*1.6+wp.x*.34);
    if(tc.z>.005){
     vec3 white=matMap(48,uvA*.171+grain*.007);
     float frost=smoothstep(.02,.97,tc.z+j*.14);
     base=mix(base,white*vec3(.963,.992,1.05)*vc.rgb,frost);
    }else if(tc.z<-.005){
     vec3 igneous=matMap(49,uvA*.123+grain*.009);
     float ash=smoothstep(.01,.94,-tc.z+.096*j);
     base=mix(base,igneous*vec3(1.22,1.19,1.143)*vc.rgb,ash);
     emit=ash*smoothstep(.46,.88,igneous.r)*(1.-igneous.b)*(.823+.15*sin(clockT*2.17+wp.x*1.13));
    }
    if(vc.a>.005){
     vec3 ancient=matMap(51,uvA*.146);
     base=mix(base,ancient*vec3(.976,1.01,1.18)*vc.rgb,smoothstep(.0,.91,vc.a+j*.3));
    }
    if(wp.x< -126.0 && wp.y<1.15){
     float line=wp.x+155.-1.94*sin(.19*wp.z)-2.197*cos(.383*wp.z);
     float wet=1.-smoothstep(-.36,-.107,wp.y+.1*grain);
     vec3 sand=mix(vec3(.958,.844,.628),vec3(.65,.579,.453),wet);
     sand*=vec3(.58)+trail*.563+(grain+.10)*.047;
     sand+=.027*cos(12.9*wp.x+.62*sin(5.6*wp.z)+grain);
     float mare=(1.-smoothstep(8.,18.,line+j*5.))*(1.-smoothstep(.34,1.10,wp.y));
     base=mix(base,sand*(.74+.32*vc.rgb),mare);
    }
    if(vc.a<-.001){
     vec3 limestone=matMap(85,uvA*.181+grain*.0044);
     base=mix(base,limestone*vc.rgb*vec3(1.006,1.018,1.076),smoothstep(.0,.893,-vc.a+j*.269));
    }
   #endif
    ground=1.;
   #else
    if(id==61){
     vec3 m=texture2D(heroMap,uv).rgb;
     base*=vec3(m.r*.42+m.g*.55,m.b*.59+m.r*.5,m.g*.49+m.b*.272);
    #ifdef ACTOR
    }else if(id==65){
     vec3 eyes=texture2D(gazes,uv).rgb;
     vec3 blink=texture2D(listening,uv).rgb;
     float localY=fract(2.*(1.-uv.y));
     float mouth=smoothstep(.48,.58,localY);
     float b=mix(expression.x,expression.y,mouth);
     base*=mix(eyes,blink,b);
    }else if(id==81){
     // Resident heads have independent UV registrations at the chin,
     // lip, nose, eye and hairline. Vertex red and green store the second
     // expression's UV and blue carries the hand-painted occlusion.
     float mouth=1.-smoothstep(.059,.095,-vc.a);
     float fade=mix(expression.x,expression.y,mouth);
     base=mix(texture2D(gazes,uv).rgb,texture2D(listening,vc.xy).rgb,fade);
     // The shaven tutor has no hairline to hide the join at the temples.
     if(vc.b<-2.5)base=mix(vec3(.507,.232,.144)*(1.+.052*sin(-vc.a*17.)),base,-vc.b-3.);
     else if(vc.b<0.)base=mix(vec3(.669,.418,.24)*(1.+.048*sin(-vc.a*19.)),base,-vc.b-1.);
     else base*=vc.b;
    }else if(id==66){
     base*=texture2D(listening,uv).rgb;
    }else if(id==82){
     vec3 now=texture2D(gazes,uv).rgb;
     vec3 blink=texture2D(gazes,uv+vec2(.5,0.)).rgb;
     vec3 say=texture2D(gazes,uv-vec2(0.,.5)).rgb;
     vec3 smile=texture2D(gazes,uv+vec2(.5,-.5)).rgb;
     float mouth=smoothstep(.558,.601,2.*(1.-uv.y));
     vec3 rest=mix(now,smile,expression.y);
     base*=mix(mix(now,blink,expression.x),mix(rest,say,mouthing),mouth);
    }else if(id==68||id==124){
     vec3 openFace=texture2D(gazes,uv).rgb;
     if(id==124){
      vec2 p=vec2(uv.x,1.-uv.y)*1254.-vec2(324.,311.);
      float d=length((vec2(abs(p.x)-98.,p.y+1.))/vec2(17.,10.));
      float pupil=(1.-smoothstep(.66,1.12,d))*smoothstep(.072,.53,openFace.r);
      openFace=mix(openFace,vec3(1.29*openFace.r,.085*openFace.g,.093*openFace.b),pupil);
     }
     vec3 restFace=texture2D(listening,uv).rgb;
     float panelY=fract(2.*(1.-uv.y));
     float blend=smoothstep(.572,.641,panelY);
     base*=mix(openFace,restFace,mix(expression.x,expression.y,blend));
    }else if(id>=70&&id<=78){
     int tile=id-70;
     vec2 zone=vec2(float(tile%3),float(2-tile/3));
     vec2 st=mix(vec2(.014),vec2(.986),clamp(uv,0.,1.));
     vec3 cloth=texture2D(couture,(zone+st)/3.).rgb;
     base*=cloth;
     if(id==74)metal=.71;
    }else if(id==80){
     // The quill and barbules bend along the feather's UV spine. Only
     // shade individual brush lines when their spacing resolves onscreen.
     float u=abs(uv.x*2.-1.),v=uv.y;
     float pen=v-u*(.159+.057*v)+.037*u*u;
     float edge=1.-smoothstep(.017,.145,fwidth(uv.x));
     float fine=1.-smoothstep(.009,.047,fwidth(pen));
     float braid=sin(138.1*pen)+.63*cos(274.*pen+2.1*u)+.45*sin(62.2*pen);
     float spine=1.-smoothstep(.008,.086-.067*v,u);
     float split=smoothstep(.88,.95,u)*smoothstep(.76,1.56,braid);
     base*=1.+fine*(.067*braid-.34*split)-.171*edge*smoothstep(.75,1.,u);
     base+=edge*spine*vec3(.233,.188,.128);
    }else if(id==79){
     // A tapered tuft carries layered brush streaks along its length. Fade
     // the strokes as soon as the individual hairs become subpixel.
     float u=uv.x,v=uv.y;
     float fine=1.-smoothstep(.017,.083,max(fwidth(u),fwidth(v)));
     float k=sin(u*49.+v*2.)+.46*sin(125.*u+5.*v)+.2*cos(u*178.-v*3.);
     float stroke=smoothstep(.762,1.179,k)*smoothstep(.085,.72,v);
     float under=smoothstep(.49,.87,v+.061*k);
     base*=1.+fine*(.094*k-.29*stroke-.238*under);
     base+=fine*vec3(.191,.165,.14)*(1.-smoothstep(.013,.052,abs(v-.359-.17*u-.014*k)));
    #endif
    #if defined(ACTOR)||defined(FITTINGS)
    }else if(id==69){
     float v=uv.y,u=uv.x;
     // Brush marks follow the taper of each lock. Fade at subpixel widths.
     float mask=1.-smoothstep(.018,.088,max(fwidth(u),fwidth(v)));
     float lines=sin(102.1*u+v*4.3)+.64*sin(158.7*u-v*1.7);
     float brush=smoothstep(.35,1.29,lines);
     float peak=abs(v-.375-.19*sin(6.17*u+.311*u)-.04*lines);
     float sweep=(1.-smoothstep(.011,.089,peak))*(.75-.65*brush);
     base=base*(1.-mask*brush*.41)+base*mask*sweep*.63;
    #endif
    #ifdef ACTOR
    }else if(id==123){
     vec3 brush=matMap(23,vec2(uv.x*2.0,uv.y*.77));
     float bristle=matMap(3,vec2(uv.x*3.,uv.y*.83)).r;
     float stroke=bristle*.181+brush.r*.214;
     base*=clamp(.699+stroke,.719,1.053);
     base=mix(vec3(dot(base,vec3(.28,.59,.13))),base,1.071);
    }else if(id==67){
     base*=texture2D(insignia,uv).rgb;
    }else if(id>=116&&id<=119){
     int n0=id-116;
     vec2 offset=vec2(float(n0%2),float(1-n0/2))*.5;
     vec2 clothUV=offset+clamp(uv,.009,.991)*.5;
     vec3 color=texture2D(heirloom,clothUV).rgb;
     if(id==116)color=color*vec3(.882,.935,1.03)+vec3(.052,.059,.104);
     if(id==119)emit=smoothstep(.693,.939,color.b)*.176;
     base*=color;
    #endif
    #ifdef OAKROOM
     #ifdef FITTINGS
    }else if(id>=70&&id<=78){
     int tile=id-70;
     vec2 zone=vec2(float(tile%3),float(2-tile/3));
     base*=texture2D(couture,(zone+mix(vec2(.014),vec2(.986),clamp(uv,0.,1.)))/3.).rgb;
     if(id==74)metal=.71;
     #endif
    }else if(id>=107&&id<=114){
     // Separate hand-painted sheets share the same quarter-tile UVs.
     int part=(id-107)%4;
     vec2 tile=clamp(uv,.0,1.)*.49+vec2(.005);
     tile+=vec2(part==1||part==3?.5:0.,part<2?.5:0.);
     if(id>110)tile.y=part<2?.534+.463*uv.y:.004+.519*uv.y;
     vec3 paint=texture2D(detailMap,clamp(tile,.002,.998)).rgb;
     if(id==107)paint=paint*vec3(.993,1.36,1.568)+vec3(.03,.021,.04);
     if(id==108){
      paint=paint*1.06+vec3(.027,.043,.066);
      metal=1.;
     }
     if(id==109)emit=.129;
     if(id==110)metal=.89;
     if(id==112)emit=.896;
     base*=paint;
    }else if(id==115){
     base=mix(vec3(1.,.651,.21),vec3(.417,.479,.685),daylight);
     emit=.986;
    #ifdef TREEHOUSE
    }else if(id==63){
     base*=texture2D(birdglass,uv,-.12).rgb;
     emit=.115;
    #endif
    }else if(id==62){
     base*=texture2D(birdglass,uv,.279).rgb;
     emit=.91;
    #endif
    ${granite}
    #if !defined(ACTOR) && !defined(OAKROOM)
    }else if(id>=111&&id<=114){
     vec3 a=matMap(id,uv);
     if(id==111)a=vec3(.098,.077,.084)+a*vec3(1.217,1.254,1.284);
     if(id==112||id==114)metal=.84;
     if(id==114)a*=vec3(1.219,1.188,1.126);
     base*=a;
    }else if(id==122){
     float jump=sin(5.6*clockT)+.74*sin(14.31*clockT+.26*uv.y);
     if(jump<.073)discard;
     emit=1.;
     base+=.43*jump;
    }else if(id==121){
     vec4 ink=texture2D(heroMap,uv);
     if(ink.a<.37)discard;
     base*=ink.rgb;
    #endif
    }else if(id==30){
     #ifdef HEARTH
      vec3 a=texture2D(heroMap,uv,.82).rgb;
     #else
      vec3 a=texture2D(heroMap,uv).rgb;
     #endif
     base*=a;
    }else if(id==20){
     metal=1.;
     base*=.18+matMap(3,uv*1.3).rgb*vec3(.87,.963,1.047);
     base*=.91+matMap(1,uv*.67).r*.15;
    }else if(id==21){
     emit=1.;
    }else if(id==22){
     vec3 f=matMap(3,uv);
     base*=f*vec3(1.02,1.18,1.33);
    }else if(id==23){
     base*=.52+matMap(1,uv*.5)*vec3(.56,.65,.66);
    }else if(id>0){
     if((id>=9 && id<=16)||(id>=44&&id<=47)||(id>=96&&id<=99)){
       vec4 a=texture(atlas,vec3(clamp(uv,.005,.995),float(id)));
       if(a.a<.44)discard;
       base*=a.rgb;
       leaf=1.;
     }else{
       vec3 a=matMap(id,uv);
       #if defined(WIND) && defined(USE_INSTANCING)
        if(id==8&&elms>.005&&vc.a<1.86){
         vec2 barkUV=wp.xz*.371+vec2(.181,.384)*wp.y;
         vec3 coat=matMap(108,barkUV);
         float grain=.217*sin(dot(wp.xz,vec2(6.729,-2.476))+2.*cos(wp.y+wp.x*1.145));
         float north=dot(n,vec3(-.164,.382,.127));
         float low=1.-smoothstep(.05,1.86,vc.a+2.683*a.r-1.06);
         float edge=smoothstep(.594,1.091,coat.g*.71+.495*low+north+grain);
         float t=edge*elms*(1.-smoothstep(.926,1.84,vc.a));
         a=mix(a,coat*vec3(.993,1.124,1.148)+a*.173,t);
        }
       #endif
       if(id==2&&vc.b>vc.r*1.09)a=vec3(luma(a)*1.26);
       if(id==17||id==19||id==27||id==90||id==92)emit=smoothstep(.41,.79,max(a.g,a.r*.85));
       if(id==43&&a.b<.517)discard;
       if(id==34||id==39)emit=smoothstep(.26,.96,a.r);
       if(id>=70&&id<=72)emit=.48*smoothstep(.58,.87,a.g);
       if(id==103)emit=smoothstep(.1,.72,max(a.b,a.r));
       if(id==35||id==43||id==36||id==42)emit=smoothstep(.19,.86,max(a.r,a.b))*.777;
       base*=a;
     }
    }
   #endif
   #if !defined(ACTOR) && !defined(LANDSCAPE) && !defined(COUPLING)
    // Keep a clear view from the near plane to the silhouette. Dither only at the
    // outside edge, preserving hard opaque depth and the shadow of a cut-away tree.
    if(cutaway.w>0.0 && (vc.a> -8.51||D<1.13) && D<((secondViewer.w>0.||threat.w>0.)?24.:15.8)){
     for(int vID=0;vID<4;vID++){
      vec4 who=vID<2?(vID==0?cutaway:secondViewer):(vID==2?threat:flanker);
      if(who.w<=0.){if(vID>=2)break;continue;}
      if(wp.y<=min(cutaway.y,who.y)-.884&&abs(N.y)>=.42&&wp.y<=focus.y+.11)continue;
     vec3 player=cameraPosition-who.xyz;
     float full=max(.01,dot(player,player));
     float t=dot(delta,player)/full;
     if(t>=0.&&t<1.015){
      float side=length(delta-player*t);
      #ifdef OAKROOM
       // A nearby letterbox only occludes the silhouette if it crosses the
       // same screen pixels. Narrow the corridor toward the lens.
       vec3 vEye=mat3(viewMatrix)*player;
       if(vEye.z<.31||abs(vEye.x)>vEye.z*.97||abs(vEye.y)>vEye.z*.67)continue;
       float ring=.196+.821*clamp(t,.0,1.);
      #else
       float ring=mix(1.94,1.27,clamp(t,.0,1.))+leaf*.47+who.w*(1.26-.917*t);
      #endif
      if(vID>=2)ring+=.396;
      if(biome==0.){
       // Close to the camera the actor subtends a much smaller span of
       // world space. Let the outer edges of signs and roots frame the path.
       float cone=.561+clamp(t,0.,1.)*(1.423+(vID>=2?.313:0.))+.207*leaf+.468*who.w;
       ring=min(ring,cone);
      }
      if(biome>.5)ring+=1.661*max(.0,1.-t*.505);
      float clearAmt=(1.-smoothstep(ring*.787,ring,side))*(1.-smoothstep(.935,1.008,t));
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      #ifdef FEATHER
       if(clearAmt>.997||D<.74)discard;
       // Multisample the cut edge along with the background that it reveals.
       // Only a fraction of one sample is dithered to smooth the threshold.
       opacity=min(opacity,1.-clearAmt+(noise-.5)*.109);
      #else
       if(noise<clearAmt||D<.74)discard;
      #endif
     }
     }
    }
    if(D<.89+leaf*1.03&&wp.y>focus.y+.22&&ground<.5)discard;
   #endif
   float shade=1.;
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow ds=directionalLightShadows[0];
    float contact=getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]);
    shade=mix(1.,contact,(1.-smoothstep(21.,33.,distance(wp,focus)))*shadowFade);
   #endif
   float lam=dot(n,sunD);
   float skylight=.87+.13*n.y;
   float key=smoothstep(-.13,.11,lam)*.54+.46*max(lam,0.);
   key=mix(key,.87,leaf);
   skylight=mix(skylight,1.,leaf);
   vec3 low=shadeTint*skylight;
   vec3 hi=sunTint*(.95+.13*n.y);
   #ifdef ACTOR
     key=.49+.51*key;
     shade=.49+.51*shade;
     low=max(low,vec3(.53,.5,.59));
     hi=max(hi,vec3(.83,.82,.89))*1.08;
     if(vc.a<-.5&&id!=20&&id!=21&&id!=71&&id!=74)base=dyeCloth(base,int(-vc.a+.5));
     base*=dye;
   #endif
   float sun=key*shade;
   vec3 col=base*mix(low,hi,sun);
   float edge=1.-max(.0,dot(n,V));
   vec3 H=normalize(sunD+V);
   if(metal>.5){
     float s=max(0.,dot(H,n));
     col+=sunTint*(pow(s,18.)*.28+.21*smoothstep(.94,.95,s)+pow(edge,4.)*.24)*(.3+.7*shade);
     col*=.93+.15*smoothstep(.11,.16,n.y);
     #ifdef OAKROOM
      float gleam=dot(V,reflect(normalize(vec3(-.531,-.278,.822)),n));
      col+=pow(max(0.,gleam),14.)*vec3(.258,.309,.367);
     #endif
   }
   #ifdef ACTOR
    col+=sunTint*vec3(.46,.33,.2)*smoothstep(.46,.88,edge)*max(lam*shade,.0);
    col+=vec3(1.,.32,.05)*burn*edge;
    // Let lit planes turn warm ivory on impact while the painted eyes,
    // straps and linework keep a dark value.
    float inkLight=smoothstep(.08,.57,dot(base,vec3(.31,.55,.14)));
    col=mix(col,vec3(1.24,1.08,.89),flash*(.134+.814*inkLight));
   #endif
   #ifdef ACTOR
    if(id==123){
     // Compose three painted values, a dark ink boundary on receding
     // planes and a thin warm light on the upper silhouette.
     float plane=lam*.52+n.y*.34+dot(V,n)*.14;
     float cut=1.-smoothstep(-.063,.056,plane);
     float turn=1.-smoothstep(.173,.206,plane);
     col*=vec3(1.018,1.011,1.014)-cut*vec3(.183,.211,.123)-turn*vec3(.082,.11,.071);
     col+=vec3(.066,.043,.019)*smoothstep(.646,.687,plane)*(1.-smoothstep(.661,.925,edge));
     float border=smoothstep(.639,.911,edge);
     col=mix(col,col*.158+vec3(.058,.023,.061),border*.911);
     col+=vec3(.267,.194,.167)*smoothstep(.647,.713,edge)*(1.-smoothstep(.727,.799,edge))*max(0.,n.y);
    }
   #endif
   if(emit>.0)col=mix(col,base*1.18+vec3(.1,.063,.015),emit);
   #ifdef ACTOR
    if(vc.a>.01 && forging.w>.0){
      float band=abs(fract(vc.a*.39-clockT*.418)-.5);
      float glint=1.-smoothstep(.001,.055,band);
      float side=pow(edge,2.15);
      col+=forging.rgb*forging.w*(.054+side*.28+glint*(.22+side*.27));
      col+=vec3(.21,.155,.152)*glint*forging.w;
    }
   #endif
   if(day<.96){
     vec3 warm=vec3(0.);
     for(int j=0;j<5;j++){
       vec3 relative=lanterns[j].xyz-wp;
       warm+=vec3(1.,.56,.19)*max(.0,.4+.6*dot(n,normalize(relative)))*lanterns[j].w*min(1.,4.5/(.8+dot(relative,relative)));
     }
     col+=warm*(.65+base*.35)*(.99-day);
   }
   vec3 pulse=spotLightRGB*min(1.,1.6/(.65+dot(wp-spot,wp-spot)))*(.55+base);
   #ifdef ACTOR
     pulse*=.17+.392*inkLight;
   #endif
   col+=pulse;
   #ifdef OAKROOM
    // Leaded glass is a light source. Project the pattern on the floor and
    // let the gold from the upper panes travel as the sun sets over the boughs.
    if(id==62){
     col=mix(base*vec3(.49,.698,.962)+vec3(.03,.036,.069),base*vec3(1.055,1.074,1.086)+vec3(.035,.014,.029),daylight);
     #ifdef TREEHOUSE
      float goldLight=4.*daylight*(1.-daylight);
      col=mix(base*vec3(.278,.479,.694)+vec3(.018,.027,.074),base*vec3(1.061,1.036,1.047)+vec3(.020,.018,.022),daylight);
      col+=goldLight*vec3(.26,.089,.012)*smoothstep(.3,.85,uv.y);
      fog=.011;
     #endif
     #ifdef PAVILION
      vec3 moon=texture2D(moonlit,uv,.122).rgb;
      float evening=4.*daylight*(1.-daylight);
      vec3 veil=mix(vec3(.121,.104,.27),vec3(.639,.548,.782),daylight);
      col=mix(moon*vec3(1.076,1.064,1.03),base*vec3(1.035,1.005,1.006)+vec3(.013,.004,.021),daylight);
      col+=evening*vec3(.23,.068,.006)*exp(-17.*pow(abs(uv.y-.263),2.));
      col=mix(veil,col,smoothstep(-.136,.012,uv.y));
      fog=.014;
     #endif
    }else{
     if(wp.y<.123){
      // Ambient contact under the iron feet, the plinth and the pillars.
      vec2 local=wp.xz-vec2(-4.287,-2.178);
      vec2 foot=abs(mat2(.983,.185,-.185,.983)*local)-vec2(.87,.403);
      float d1=length(max(foot,vec2(0.)));
      float d2=length(wp.xz-vec2(4.363,-2.093))-.426;
      float edge=min(d1,d2);
      float contact=1.-smoothstep(-.08,.454,edge);
      float air=1.-smoothstep(.21,1.31,edge);
      col*=1.-(.48*contact+.178*air)*(1.-smoothstep(.033,.123,wp.y));
     }
     float cellar=smoothstep(4.166,8.215,abs(wp.x));
     float deep=smoothstep(1.71,5.58,abs(wp.z));
     float val=.142*cellar+.134*deep+.113*smoothstep(3.27,5.6,wp.y);
     col=mix(col*vec3(.873-val,.859-val*.824,1.106-val*.47)+vec3(.021,.011,.048),col,emit);
     vec3 from=wp-vec3(.15,0.,-4.725);
     float X=from.x+.292*from.z;
     float Y=from.y+.582*from.z;
     vec2 pane=vec2(.5+X/6.108,(Y-.641)/4.612);
     vec3 color=texture2D(birdglass,clamp(pane,.0,1.),4.3).rgb;
     vec2 falloff=smoothstep(vec2(0.),vec2(.063),.5-abs(pane-.5));
     float mask=falloff.x*falloff.y*smoothstep(.111,.641,from.z);
     #ifdef PAVILION
      mask*=.173;
      if(wp.z< -6.463){
       // Distant rooftops sit in the river mist below the arcade.
       float low=1.-smoothstep(-6.87,.117,wp.y);
       vec3 haze=mix(vec3(.224,.211,.52),vec3(.757,.734,1.),daylight);
       vec3 sky=mix(vec3(.211,.253,.512),vec3(1.132,1.095,1.189),daylight);
       float reach=smoothstep(7.17,14.82,-wp.z);
       col=mix(col*sky+vec3(.048,.038,.088),haze,.24+.283*reach+.238*low);
       if(id==115)col=mix(vec3(1.,.817,.475),haze,.06+daylight*.73);
       fog=.052;
      }else if(wp.y<.156){
       vec2 floorPos=vec2(wp.x,wp.z);
       vec2 stepDown=abs(floorPos*vec2(.342,.46)-vec2(0.,-.677));
       float carpet=float(wp.y>.009&&abs(wp.x)<2.061&&wp.z>.29);
       float lightWell=1.-smoothstep(.193,1.325,length(stepDown));
       float strip=abs(wp.x+.178*from.z);
       float nearGlass=smoothstep(5.6,8.1,abs(wp.x))+.303*smoothstep(1.118,3.8,wp.z);
       float radial=1.-smoothstep(.41,3.87,strip);
       float wash=smoothstep(.61,1.122,from.z)*(1.-smoothstep(3.622,7.819,from.z));
       float archmask=smoothstep(.332,.698,abs(cos((wp.x+.201*from.z)*1.243)));
       float reflection=wash*(.432+.568*archmask)*radial;
       float tiles=.031+.055*cos(wp.x*3.31)*cos(wp.z*2.119);
       vec3 ink=mix(vec3(.476,.473,.663),vec3(.743,.649,.849),carpet);
       col*=ink*(1.043+tiles+.12*lightWell-.25*nearGlass);
       col+=vec3(.055,.123,.169)*reflection*(.21+.79*daylight)*(.388+.612*shade);
       vec2 fromPost=vec2(abs(wp.x)-3.278,wp.z+4.227);
       col*=.588+.412*smoothstep(.306,.966,length(fromPost));
       float shelfDistance=max(7.04-abs(wp.x),abs(wp.z-1.158)-2.94);
       col*=.458+.542*smoothstep(-.19,.46,shelfDistance);
      }else{
       #ifndef FITTINGS
        float wing=smoothstep(2.771,6.219,abs(wp.x));
        vec3 shadow=vec3(.692,.679,.872)-wing*vec3(.137,.149,.174);
        vec3 pale=vec3(1.016,.898,.876);
        float backlight=1.-smoothstep(.931,4.372,abs(wp.x));
        float slope=smoothstep(-.06,.821,n.z);
        col*=mix(mix(shadow,pale,backlight*.566+.211*(1.-slope)),vec3(1.),emit);
        col+=vec3(.238,.187,.199)*daylight*backlight*(1.-emit)*(.751-.571*slope);
        // Four small recessed footlights on each side of the upper hall.
        float cabinet=smoothstep(6.54,7.05,abs(wp.x))*(1.-smoothstep(8.,8.53,abs(wp.x)))*(1.-smoothstep(2.89,3.116,abs(wp.z-1.158)));
        float niche=.5-.5*cos(4.34239*(wp.z+.2895));
        float glint=cabinet*(.495+.505*niche)*(1.-smoothstep(2.481,3.082,wp.y));
        col+=glint*(col*vec3(.651,.572,.334)+vec3(.043,.018,.008))*(1.-emit);
       #else
        col*=vec3(1.08,1.00,.939);
       #endif
      }
     #endif
     #ifdef TREEHOUSE
      vec2 dxy=vec2(wp.x,wp.z+2.08);
      float distanceToHost=length(dxy);
      float roll=sin(wp.x*3.2+wp.z*1.7+sin(clockT*.71+wp.z*2.3));
      float reflected=.35+.65*smoothstep(-.7,.33,roll);
      float puddle=(1.-smoothstep(1.,5.29,length(vec2(wp.x+.47*wp.z,wp.z+2.8))))*reflected;
      if(wp.y<.17)col+=vec3(.16,.21,.11)*puddle*daylight*(.47+.53*shade);
      col*=vec3(.991,1.066,.918);
      col+=vec3(.059,.126,.082)*daylight*mask;
      col*=1.-.37*(1.-smoothstep(.09,.64,distanceToHost))*(1.-smoothstep(.042,.17,wp.y));
      if(wp.z<-5.1)fog*=.23;
      mask*=.233;
     #endif
     mask*=smoothstep(.003,.033,abs(fract(pane.x*3.+.5)-.5));
     // Offset the crossbars in the glass from the three timber mullions.
     mask*=.32+.68*smoothstep(.002,.036,abs(pane.y-.356));
     col+=(vec3(.175,.116,.057)+color*vec3(.252,.264,.34))*(.347+.618*base)*mask*(.113+.887*daylight)*(1.-emit)*(.47+.53*shade);
     col+=vec3(.078,.076,.064)*daylight*(1.-smoothstep(.2,4.51,length(vec2(wp.x*.641,wp.z+3.84))));
     if(daylight>.03){
      vec3 p=vec3(pane,from.z/9.);
      vec3 v=vec3((V.x+.292*V.z)/6.108,(V.y+.582*V.z)/4.612,V.z/9.);
      vec3 inv=1./(v+vec3(.00001));
      vec3 lo=-p*inv;vec3 hi=(1.-p)*inv;
      vec3 start=min(lo,hi),end=max(lo,hi);
      float a=max(0.,max(start.x,max(start.y,start.z))),b=min(D,min(end.x,min(end.y,end.z)));
      if(b>a){
       float haze=0.;
       vec3 tint=vec3(0.);
       float stepSize=(b-a)/8.;
       float rnd=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
       for(int k=0;k<8;k++){
        vec3 at=p+v*(a+(float(k)+.29+.45*rnd)*stepSize);
        vec3 lit=texture2D(birdglass,at.xy,4.48).rgb;
        vec2 d=smoothstep(vec2(.0),vec2(.071),.5-abs(at.xy-.5));
        float sun=smoothstep(.061,.141,abs(fract(at.x*3.+.5)-.5));
        float cloud=smoothstep(.57,.884,luma(lit))*(.51+.49*at.y);
        float q=d.x*d.y*sun*cloud*(1.-at.z*.84);
        haze+=q;tint+=lit*q;
       }
       col+=daylight*(tint*.049+haze*vec3(.026,.019,.003))*stepSize*(1.-min(col,.981));
      }
     }
    }
   #endif
   #ifdef HEARTH
    // Cool the recesses and keep the casement luminous against the darker oak.
    float walls=1.-smoothstep(-3.35,.2,wp.z);
    float pane=float(id==30 && uv.x<.334 && uv.y>.692);
    float source=max(pane*.87,emit*.82);
    float dark=.13*walls+.114*smoothstep(1.98,4.17,abs(wp.x));
    vec3 room=col*vec3(.782-dark,.749-dark*.882,.854-dark*.373);
    room+=vec3(.027,.012,.05)+vec3(.043,.037,.093)*walls*(1.-min(1.,col.r*.96));
    col=mix(room,col*vec3(.878,.965,1.092),source);
   #endif
   #ifdef HEARTH_RING
    col=mix(col*.647,col+vec3(.267,.209,.112),dye.g);
   #endif
   ${trees}
   vec3 atmos=mist;
   if(biome<.5&&fog>.28&&V.y<.08)atmos=mix(mist,skycol(-V),smoothstep(.28,.92,fog)*(1.-smoothstep(.035,.08,V.y)));
   if(biome>.5){
    #ifndef ACTOR
     float canopy=smoothstep(14.,26.,D)*(1.-ground);
     vec3 dusk=vec3(.297,.652,.757)*col+vec3(.001,.072,.133);
     col=mix(col,dusk,canopy*.852*(1.-emit*.79));
     if(ground<.5){
      float ao=1.-smoothstep(-.12,.713,wp.y);
      float rim=smoothstep(.763,.98,edge)*smoothstep(.137,.841,wp.y);
      col*=1.-ao*vec3(.478,.422,.343);
      col*=1.-rim*.207*(1.-leaf)*(1.-emit);
     }
     if(fog>.17)atmos=mix(mist,skycol(-V),smoothstep(.17,.896,fog));
     float sideShadow=smoothstep(3.,12.,D);
     if(ground>.5){
      vec2 pa=wp.xz+vec2(.03,-.01)*clockT;
      float bands=.425*sin(dot(pa,vec2(.513,1.067)))+.35*sin(dot(pa,vec2(-.75,.292)))+.21*sin(pa.x*2.61+pa.y*.52);
      float shaft=smoothstep(.014,.68,bands)*(.43+.57*shade);
      col*=mix(vec3(.589,.781,.833),vec3(1.277,1.244,.996),shaft);
      col+=vec3(.022,.097,.107)*(.761-shaft*.75)*sideShadow;
     }else{
      float bark=float(id==8||id==9);
      col*=mix(vec3(1.),vec3(.453,.788,.826),min(1.,(.34+.36*bark+.296*leaf)*sideShadow)*(1.-emit));
      col+=vec3(0.,.046,.061)*sideShadow*bark;
     }
    #else
     col=mix(col*1.087+vec3(.048,.034,.018),col,flash);
    #endif
   }
   col=mix(col,atmos,fog);
   #ifdef GLADE
    col=lightPath(col,V,D,fog);
   #endif
   gl_FragColor=vec4(col,opacity);
 }
`
export function surface(flags=[],props={}){
 let defines={}
 flags.forEach(k=>defines[k]=1)
 const lit=!defines.INK
 if(coverage>1&&!defines.ACTOR&&!defines.LANDSCAPE&&!defines.COUPLING)defines.FEATHER=1
 const mat=new T.ShaderMaterial({defines,side:defines.INK?T.BackSide:T.DoubleSide,lights:lit,uniforms:{
  ...(lit?T.UniformsUtils.clone(T.UniformsLib.lights):{}),...env,outlineSize:uni(.005),
  heirloom:uni(art.heirloom),couture:uni(art.couture),mouthing:uni(0),expression:uni(new T.Vector2(0,0)),listening:uni(art.listening),gazes:uni(art.gazes),insignia:uni(art.heraldry||art.blade),weaveMain:uni(new T.Vector4(1,1,1,0)),weaveHair:uni(new T.Vector4(1,1,1,0)),
  weaveTrim:uni(new T.Vector4(1,1,1,0)),weaveDark:uni(new T.Vector4(1,1,1,0)),
  flash:uni(0),burn:uni(0),forging:uni(new T.Vector4(0,0,0,0)),dye:uni(V(1,1,1)),heroMap:uni(art.blade),...props
 },vertexShader:baseVS,fragmentShader:baseFS})
 mat.shadowSide=T.DoubleSide
 mat.alphaToCoverage=!!defines.FEATHER
 return mat
}
export function depth(flags=[],props={}){
 const defines={};flags.forEach(k=>defines[k]=1)
 return new T.ShaderMaterial({defines,side:T.DoubleSide,uniforms:{...env,...props},
 vertexShader:`${baseUniforms}${vsMain}
 void main(){positionPaint(wp,N);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`
 #include <packing>
 uniform highp sampler2DArray atlas;
 varying vec3 tc;
 void main(){
   if(((tc.z>=8.9&&tc.z<16.1)||(tc.z>=43.9&&tc.z<47.1)||(tc.z>=95.9&&tc.z<99.1))&&texture(atlas,tc).a<.51)discard;
   if(tc.z>42.5&&tc.z<43.5&&texture(atlas,tc).b<.517)discard;
   gl_FragColor=packDepthToRGBA(gl_FragCoord.z);
 }`})
}
export function buildSky(scene){
 const sky=new T.Mesh(new T.SphereGeometry(255,60,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{...env},
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
  fragmentShader:`${baseUniforms} varying vec3 dir; ${fogCode}
  void main(){gl_FragColor=vec4(skycol(normalize(dir)),1.);}`
 }))
 sky.frustumCulled=false;sky.renderOrder=-500;scene.add(sky)
 return sky
}
// Software rasterizers sometimes run on all CPU cores. Probe a tiny separate
// surface before choosing MSAA, which cannot change after context creation.
function softwareOnly(){
 const probe=document.createElement('canvas')
 probe.width=probe.height=1
 const ctx=probe.getContext('webgl2',{powerPreference:'high-performance',antialias:false})
 if(!ctx)return false
 try{
  const adapter=ctx.getExtension('WEBGL_debug_renderer_info')
  const name=ctx.getParameter(adapter?.UNMASKED_RENDERER_WEBGL||ctx.RENDERER)
  return /swiftshader|llvmpipe|softpipe|basic render driver|software rasterizer/i.test(name)
 }finally{ctx.getExtension('WEBGL_lose_context')?.loseContext()}
}
export function createView(canvas){
 const software=softwareOnly()
 const smoothEdges=__TEST__&&window.coverage!=null?window.coverage!==0:!software
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:smoothEdges,stencil:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 const gl=renderer.getContext()
 coverage=gl.getContextAttributes()?.antialias?gl.getParameter(gl.SAMPLES):0
 if(__TEST__&&window.coverage!=null)coverage=window.coverage
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.075,330)
 const sun=new T.DirectionalLight(0xfff4db,1)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-32,right:32,bottom:-32,top:32,near:.65,far:130})
 const shadowSize=software?896:2048
 sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.bias=-.00026;sun.shadow.normalBias=.026
 sun.shadow.camera.updateProjectionMatrix()
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=software?T.PCFShadowMap:T.PCFSoftShadowMap
 scene.add(sun,sun.target)
 let quality=2
 function resize(scale=quality){
  quality=scale
  let width=innerWidth,height=innerHeight
  const budgets=software?[410000,580000,854000,1530000]:[950000,1550000,2500000,4100000]
  renderer.setPixelRatio(min(devicePixelRatio,[1,1.25,1.75,2][scale],sqrt(budgets[scale]/(width*height))))
  renderer.setSize(width,height,false)
  camera.aspect=width/height;camera.updateProjectionMatrix()
  renderer.shadowMap.enabled=scale>=1
 }
 resize()
 window.addEventListener('resize',()=>resize())
 const dome=buildSky(scene)
 const prepareShafts=shafts(dome,sun,env,()=>quality)
 function light(x,y,z,tm,hour=10,rain=0,area=0){
  const angle=(hour-6)/24*TAU,day=smooth(-.19,.32,sin(angle))
  const dusk=(1-abs2(day-.5)*2)*.85
  const dark=area===-1
  env.focus.value.set(x,y,z);env.day.value=day;env.rain.value=rain;env.clockT.value=tm
  env.threat.value.w=env.flanker.value.w=0
  env.biome.value=area
  env.elms.value=area?0:elmWood(x,z)*(__TEST__?window.elms??1:1)
  env.sky.value=area===1?art.gloomcanopy:art.sky
  const yard=smooth(8,21,Math.hypot(x,z-122)),city=smooth(19,36,Math.hypot(x-40,z-16))
  env.airGlow.value=quality<2?0:area===1?.864:area?0:day*(1-rain)*(.367+.633*yard)*(.14+.86*city)*(__TEST__?window.gain??1:1)
  env.sunD.value.set(cos(angle)*.76-.2,.43+Math.abs(sin(angle))*.69,.47).normalize()
  env.sunTint.value.set(...tone(tone(0x5967a0,0xfff9ed,day),0xffae73,dusk)).multiplyScalar(1.015-.21*rain)
  env.shadeTint.value.set(...tone(tone(0x35385e,0xabb5ce,day),0x896883,dusk)).multiplyScalar(1-.11*rain)
  env.mist.value.set(...tone(tone(0x273457,0xb6dcea,day),0xffb984,dusk))
  env.fogRange.value.set(mix(8,20,day)-rain*6,mix(95,147,day)-rain*46)
  env.shadowFade.value=1-rain*.6
  if(dark){env.sunTint.value.set(.77,.72,.93);env.mist.value.set(.13,.13,.26);env.shadeTint.value.set(.44,.39,.56);env.fogRange.value.set(3,52)}
  const target=sun.target.position
  target.set(Math.round(x*2)/2,Math.round(y*2)/2,Math.round(z*2)/2)
  sun.position.copy(target).addScaledVector(env.sunD.value,62)
 }
 // Never let a software driver enqueue a backlog of expensive scenes.
 // Check the fence without blocking input, music or DOM transitions.
 let fence=null
 function ready(){
  if(!software||!fence)return true
  if(!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false
  gl.deleteSync(fence);fence=null;return true
 }
 function submitted(){
  if(!software||gl.isContextLost())return
  if(fence)gl.deleteSync(fence)
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
 }
 return {renderer,scene,camera,sun,resize,prepareShafts,light,software,ready,submitted,draw:()=>{renderer.render(scene,camera);submitted()}}
}
const abs2=Math.abs


// The two transparent passes only touch pixels the opaque hero could not draw.
// Stamping each pixel once prevents overlapping limbs from piling up opacity.
export function silhouette(rig){
 for(const m of [rig.main,rig.outline]){
  m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=T.AlwaysStencilFunc
  m.stencilZPass=T.ReplaceStencilOp
 }
 rig.mesh.renderOrder=423;rig.ink.renderOrder=424
 const coat=new T.Group()
 function layer(band,size){
  let mat=new T.ShaderMaterial({
   defines:{ACTOR:1},uniforms:{bones:rig.main.uniforms.bones,mouthing:rig.main.uniforms.mouthing,expression:rig.main.uniforms.expression,amount:uni(size)},
   transparent:true,depthWrite:false,depthTest:true,depthFunc:T.GreaterDepth,side:band===0?T.DoubleSide:T.BackSide,
   forceSinglePass:true,stencilWrite:true,stencilFunc:T.EqualStencilFunc,
   stencilRef:0,stencilZPass:T.IncrementStencilOp,
   vertexShader:`${vsMain}
    uniform float amount;
    void main(){
     positionPaint(wp,N);
     vec4 mv=viewMatrix*vec4(wp,1.);
     gl_Position=projectionMatrix*mv;
     vec2 dir=normalize((mat3(viewMatrix)*N).xy+vec2(.0001));
     gl_Position.xy+=dir*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*amount*clamp(-.133*mv.z,.77,1.62);
    }`,
   fragmentShader:`varying vec3 wp;
    void main(){
     gl_FragColor=${band===0?'vec4(.046,.102,.179,.735)':band===1?'vec4(1.,.846,.479,.981)':'vec4(.079,.042,.044,.863)'};
    }`
  })
  let s=new T.Mesh(rig.def.geo,mat)
  s.frustumCulled=false;s.renderOrder=-791+band
  coat.add(s)
 }
 layer(0,0);layer(1,.0147);layer(2,.0245)
 rig.node.add(coat)
 coat.visible=false
 coat.show=on=>{
  coat.visible=on
  if(on)for(let s of coat.children)s.geometry=rig.mesh.geometry
 }
 return coat
}

