import {V,PI,TAU,abs,max,min,mix,cos,sin,clamp,tint,tone,rng} from './math.js'

// Each lock follows an inked, pressure-sensitive stroke. Sample intermediate
// points along a cardinal spline so the end can curl back toward the ear.
export function strand(p,guide,col,hi,n=8,normal=[0,0,1],parts=2){
 const steps=(guide.length-1)*parts,path=[]
 for(let j=0;j<steps;j++){
  const i=(j/parts)|0,u=j/parts-i
  const a=guide[max(0,i-1)],b=guide[i],c=guide[i+1],d=guide[min(i+2,guide.length-1)]
  path.push(b.map((x,k)=>mix(x,c[k],u*u*(3-2*u))+.42*u*(1-u)*((1-u)*(c[k]-a[k])-u*(d[k]-x))))
 }
 path.push(guide.at(-1))
 let v=V(...normal)
 const seed=abs(path[0][0]*189+path[2][1]*198+path.at(-1)[2]*56)
 const dark=tint(col,.252),root=tint(col,.471)
 for(let j=0;j<=steps;j++){
  const a=path[max(0,j-1)],b=path[min(steps,j+1)],r=path[j],t=j/steps
  const N=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  if(abs(v.dot(N))>.969)v=V(1,0,0)
  const tangent=V().crossVectors(N,v).normalize()
  v.crossVectors(tangent,N).normalize()
  for(let i=0;i<=n;i++){
   const u=i/n-.5,q=TAU*u,dx=cos(q)*r[3]*.666,dy=sin(q)*r[3]
   const c=cos(q-.166)
   let ink=c<-.08?dark:c<.6?tone(dark,col,.7+c*.272):tone(col,hi,.271+.664*(c-.53)*2)
   if(t<.26)ink=tone(root,ink,t/.26)
   if(t>.697)ink=tone(ink,dark,(t-.697)*2.8)
   const k=p.v(r[0]+v.x*dx+tangent.x*dy,r[1]+v.y*dx+tangent.y*dy,r[2]+v.z*dx+tangent.z*dy,u+Math.floor(seed),t,69,ink)
   if(i&&j)p.quad(k-n-2,k-n-1,k,k-1)
  }
 }
}


// The four portraits have independently registered eyes, chin, lips and
// cheekbones. The guide measures X/Y in each 627px painting, not a screen decal.
// y, radius, depth, centre, paint y, width, projection of the tip of the nose
export const contour=[
 [.0158,0,0,.054,610,0,0],[.016,.004,.009,.054,608,24,0],[.019,.013,.024,.048,599,39,0],
 [.025,.025,.038,.038,576,61,0],[.034,.041,.053,.025,548,96,0],
 [.042,.05,.061,.019,517,130,0],[.048,.056,.066,.016,496,150,0],
 [.055,.059,.068,.015,472,165,.0005],[.06,.061,.069,.014,449,171,.001],
 [.064,.063,.070,.013,439,173,.006],[.069,.064,.072,.012,423,176,.015],
 [.077,.067,.074,.011,397,178,.011],[.091,.071,.079,.008,347,187,.006],
 [.1,.073,.081,.006,318,190,.004],[.11,.074,.082,.004,296,190,.003],
 [.12,.076,.085,.003,263,189,.002],[.13,.077,.086,.002,236,185,.001],
 [.143,.078,.088,0,207,181,0],[.153,.079,.089,0,179,178,0],
 [.171,.079,.089,-.003,131,182,0],[.19,.077,.084,-.006,99,164,0],
 [.206,.069,.079,-.009,75,144,0],[.221,.056,.068,-.01,54,125,0],
 [.231,.034,.047,-.01,35,87,0],[.235,0,0,-.01,19,0,0]
]
export function features(p,k,skin,hair,faceId=68){
 const lady=k%2
 const center=[322,316,328,320][k],baseX=lady*627,baseY=k>=2?627:0
 const cheek=[.991,.98,1,1][k]
 p.grid(34,contour.length-1,(s,t,i,j)=>{
  let [y,rx,rz,z,h,w,nose]=contour[j]
  const a=(s-.5)*PI,b=sin(a),c=cos(a)
  const jaw=1-.111*lady*clamp((.088-y)/.052)
  const x=b*rx*jaw*(k===0?1.041:1)
  const brow=clamp((y-.063)*21)*clamp((.146-y)*22)
  const bridge=max(0,1-abs(b)*4.06)
  const depth=rz*c**.737+bridge*bridge*nose-.0029*brow*sin(a*2.6)**2*c
  let base=center+(k===0?7:k===2?6:1)*clamp((.121-y)*24)
  const width=w*cheek,tx=baseX+base+width*(b*.591+.409*(2*s-1))
  const ty=baseY+h+[0,11,-12,-4][k]*brow
  const light=(.75+.276*c**.36)*(1-.17*clamp((y-.11)*24))
  p.v(x,y,z+depth,tx/1254,1-ty/1254,faceId,tint(0xfffcfa,light))
 })
 p.grid(12,contour.length-1,(s,t,i,j)=>{
  const [y,rx,rz,z]=contour[j],a=(s-.5)*PI
  const jaw=1-.111*lady*clamp((.088-y)/.052)
  p.v(-sin(a)*rx*jaw*(k===0?1.041:1),y,z-rz*cos(a),0,0,0,tint(y>.122?hair:skin,.67))
 })
}


// Short lifted quills for the runner, brushed back waves for the boxer,
// a tousled brim and long sideburns on the gunner, two waved temple curls
// on the conjurer. Keep a clear gap above each iris in every style.
// Group the strokes into overlapping locks at the crown. This is the
// prominent silhouette in the chase camera, especially as the gaze turns
// over a shoulder. The shorter lower layer stays clear of the scarf.
function occiput(p,k,base,glint){
 const rand=rng(3291+61*k)
 const stroke=(guide,normal,ink,pale,parts=2)=>strand(p,guide,ink,pale,8,normal,parts)
 if(k===0){
  const hair=tone(base,0x394985,.157)
  for(let layer of [0,1]){
   const count=layer?10:14
   for(let i=0;i<count;i++){
    const t=(i/(count-1)-.5)*2,phase=(layer?1.411:1.298)*t+rand(-.043,.042)
    let s=sin(phase),c=cos(phase),f=t>0?1:-1
    const h=rand(.0,.028),w=rand(.017,.024)
    const curl=rand(-.192,.423)+.702*abs(s)
    const sweep=.443*sin(t*3.998+.613)
    const pale=tone(base,glint,rand(.39,.92))
    let points=!layer?[
     [.041*s,.182,.003-.055*c,.009],
     [.088*s+.003,.166+h,-.006-.098*c,w*1.06],
     [.098*s,.142+h,-.009-.112*c,w],
     [.103*s+.003,.104+h,-.012-.117*c,w*.731],
     [.113*s+.004,.088+h,-.021-.112*c,w*.418],
     [.122*s+.007*f,.044+h+.027*abs(t),-.043-.101*c,0]
    ]:[
     [.043*s,.222,-.042*c,.017],
     [.081*s-.005,.224+h,-.019-.071*c,w*1.21],
     [.087*s-.008,.205+h,-.031-.088*c,w*1.456],
     [.096*s-.005,.183+h,-.044-.091*c,w*1.101],
     [.108*s+.019*sweep,.139+h+.032*curl,-.053-.089*c,w*.593],
     [.141*s+.049*sweep,.092+h+.093*curl,-.073-.094*c,0]
    ]
    stroke(points,[s,layer?.059:.314,-c],hair,pale,3)
   }
  }
  for(let j=0;j<8;j++){
   const v=(j-3.5)*.275,f=Math.sign(v),x=v*.081,d=rand(-.025,.051)
   stroke([[x*.677,.222,-.044,.012],[x*.882,.245-d*.412,-.079,.018],[x,.222,-.114,.015],
    [x+.014*f,.211+d*.51,-.127,.014],[x+.023*f,.193+d*.775,-.152,.009],[x+.054*f,.191+d,-.169,0]],
    [v,.236,-1],base,tone(base,0x839ddc,rand(.396,.735)))
  }
 }else if(k===1){
  // Brush the hair upwards towards the tie at the base of the tail.
  for(let i=0;i<15;i++){
   let a=(i-7)*.197,s=sin(a),c=cos(a)
   let m=rand(.061,.103)
   stroke([[.093*s,m,-.016-.085*c,.004],[.091*s,m+.013,-.025-.088*c,.014],[.092*s,.123,-.016-.096*c,.021],
    [.093*s,.145,-.011-.101*c,.019],[.078*s,.179,-.039-.074*c,.016],
    [.041*s,.203,-.091,.009],[.017*s,.207,-.096,0]],[s,.163,-c],base,tone(base,0xff754b,rand(.217,.647)))
  }
 }else{
  // Loose waves tuck under the brim, turning out at the nape.
  for(let i=0;i<11;i++){
   const t=(i-5)*.277,x=.091*sin(t),z=-.096*cos(t)
   const y=(k===2?.082:.012)+rand(-.019,.018),f=Math.sign(x)
   stroke([[x*.69,.166,z*.917,.008],[x,.136,z-.016,.019],[x*1.113,.103,z*1.108-.017,.021],
    [x*1.084,.092+(y-.066)*.423,z*1.134-.028,.013],[x*.974,y+.017,z*1.019-.032,.01],
    [x*1.114+.008*f,y-.016,z*1.119-.059,0]],[sin(t),.366,-cos(t)],tint(base,.907),tone(base,glint,rand(.777,1.31)))
  }
 }
}
export function haircut(p,k,hair,hi){
 occiput(p,k,hair,hi)
 const r=rng(11802+9*k),brim=k>1
 const ink=(path,side=[0,.38,1],v=r(.23,.77),n=8)=>strand(p,path,hair,tone(hair,hi,v),n,side,3)
 for(let i=0;i<19;i++){
  const a=i*TAU/19,f=sin(a),b=cos(a)
  if(b>.59)continue
  const x=f*.08,z=b*.083-.01,sign=f>0?1:-1
  const w=k===3?.071:k===2?.035:0,bend=r(.008,.038)*(k===3?-1:1),length=r(.006,.057)-w
  ink([[x*.65,.192,z*.6,.02],[x,.129,z,.032],[x*1.08,.085-w*.56,z*1.06,.024],[x*1.12,.063-w,z*1.13-.009,.012],[x+sign*bend,length,z*1.06-.036,0]],[f,.36,b])
 }
 for(let f of [-1,1]){
  if(!brim){
   for(let j=0;j<(k===0?10:8);j++){
    const t=j/10
    const y=.131+t*.082,dx=(j%2?.086:.069)*f
    if(k===0){
     const x=f*r(.112,.151)*(1-.18*t),l=r(-.13,-.033)
     ink([[dx*.62,y+.02,.044,.015],[dx,y,.029-t*.05,.029],[x*.815,y+.006,.002+l*.21,.019],[x*.931,y+.014,l*.69,.009],[x,y+r(.022,.077),l,0]],[f,.81-t,.39])
    }else{
     ink([[dx*.72,y+.021,.051,.014],[.083*f,y,.014,.027],[.084*f,y+.011,-.035,.024],[.064*f,.19+t*.02,-.075,.016],[.01*f,.212,-.094,0]],[f,.5,.2])
    }
   }
  }
  const bottom=[.077,.038,.032,-.021][k]
  ink([[f*.036,.202,.044,.026],[f*.067,.154,.057,.024],[f*.078,.118,.056,.016],[f*.082,.089,.049,.009],[f*(k===3?.059:.083),bottom,.065,0]],[.36*f,.17,1])
  ink([[f*.054,.17,.039,.013],[f*.071,.136,.066,.012],[f*.084,.086,.043,.006],[f*.077,bottom-.014,.074,0]],[.48*f,.21,1],.75)
  if(k===2||k===3){
   for(let j=0;j<5;j++){
    const a=j/4,m=k===3,stretch=m?.034:0,l=r(-.011,.056)-stretch
    const x=f*(.093+.014*sin(a*6.1)),z=.027-.123*a
    ink([[.05*f,.164,z*.47,.01],[.082*f,.128,z*.88,.021],[x,.082-.016*a,z,.016],[x*1.159,.048-.013*a-stretch,z-.022,.009],[x*1.276,l-.016,z-.047,.0045],[x*(m?.872:1.447),l+.012,z-.072,0]],[f,.4,.56-a],r(.49,.95))
    if(j===1||j===3)ink([[.076*f,.143,z,.008],[x,.112,z+.014,.01],[x*1.216,.087,z+.01,.007],[x*1.42,.053,z-.032,.002],[x*1.55,l+.034,z-.061,0]],[f,.1,.88-a],.85)
   }
  }
  if(k===2||k===3||k===1){
   const len=k===3?.038:0
   ink([[.075*f,.143,.021,.013],[.094*f,.091,.027,.021],[.099*f,.036,.013,.014],[.087*f,.009-len,.043,.011],[.061*f,.021-len,.061,0]],[f,0,.883],.85)
  }
 }
 if(!brim){
  if(k===0)for(let i=0;i<15;i++){
   const x=r(-.106,.106),dz=r(-.073,.054),t=abs(x*9)
   ink([[x*.31,.19,dz*.63,.012],[x*.71,.23-t*.026,dz,.021],[x*.97,.256-t*.03,dz-.017,.011],[x*(window.localLibrary?1.51:1.25)-.027,r(.261,.298)-t*.034+(window.localLibrary?.078:0),dz-(window.localLibrary?.071:.041),0]],[x*6,1,.16],r(.33,.9))
  }
  for(let i=0;i<13;i++){
   const t=i/12-.5,x=t*.152,y=.229-t*t*.101
   const bend=k===0?r(-.046,.025):0
   const lift=k===0?r(.023,.073)+(window.localLibrary?.072:0):.012
   const top=k===0?r(-.153,-.084)-(window.localLibrary?.054:0):-.094
   ink([[x*.66,.172,.055,.023],[x*.93,.206-t*t*.031,.035,.029],[x,y+.007,-.01,.022],[x*(k===1?.71:1)+bend*.4,y+lift*.59,top*.582,.013],[x*(k===1?.38:1.086)+bend,y+lift,top,0]],[t*.5,1,.31])
  }
 }
 const h=brim?.164:.211,g=brim?.147:.169
 const center=[.008,-.004,.019,-.015][k]
 for(let f of [-1,1]){
  for(let i=0;i<3;i++){
   const j=i*.01,x=(.039+j*2)*f
   const y=[.138,.112,.084][i]+(k===2?.006:0)+(f>0?.006:0)
   let tip=x+f*(.019-j*.135)
   if(k===1)tip+=f*(.018-j*.7)
   if(k===0)tip+=f*.014
   ink([[center*.5+f*(.009+j),h,.067,.012],[x*.61,g+.024-j,.082-j,.016-j*.25],[x,g-j*.39,.091-j,.012],[tip*.933,(y+g)*.48-j*.28,.086-j*.31,.008],[tip,y,.069-j*.38,0]],[.38*f,.14,1])
  }
 }
 // Long thin accents separating the fringe from the silhouette.
 const left=k===3?-.009:k===1?-.014:-.003
 ink([[center+.014,h,.064,.011],[.019,g+.019,.09,.018],[.009,g,.101,.012],[.003,.127,.108,.006],[left,k===3?.113:.098,.102,0]],[0,.2,1],.89)
 ink([[-.034,h,.056,.008],[-.029,g+.006,.088,.014],[-.02,.148,.098,.009],[-.028,k===0?.112:.118,.101,0]],[0,.33,1],.71)
 if(!brim){
  for(let f of [-1,1]){
   ink([[f*.021,.197,.057,.009],[f*.033,.209,.089,.008],[f*.048,.182+f*.012,.103,.006],[f*.058,.152+f*.015,.111,.003],[f*.079,.115+f*.013,.093,0]],[.5*f,.55,.66])
   ink([[f*.038,.207,.066,.004],[f*.06,.204,.095,.005],[f*.089,.188,.095,.002],[f*.128,.135,.07,0]],[.5*f,.5,.5])
  }
 }
}


// Clay shadows under the jaw, two indicated tendons, and a softer edge where
// the trapezius joins the painted shoulders. Keep this on the upper spine.
export function neck(p,k,skin){
 const build=[1.088,.917,1,.886][k],rows=[
  [.377,.075,.072],[.398,.078,.068],[.413,.078,.067],
  [.425,.073,.066],[.432,.058,.054],[.443,.051,.048],
  [.458,.047,.043],[.475,.045,.041],[.495,.053,.045],[.515,.052,.042]
 ]
 p.grid(48,rows.length-1,(s,t,i,j)=>{
  const a=s*TAU,c=cos(a),x=sin(a),[y,rx,rz]=rows[j]
  const u=abs(x),front=max(0,c),v=(y-.41)*12,f=clamp((y-.418)*52)
  const tendon=clamp(1-abs(u-.137-.688*v)*8.45)*front
  const shade=.89+.105*c-.3*clamp(33*(y-.433)+.66*abs(x)-.655)+tendon*.191-.191*front*clamp(1-abs(u-.266-.666*v)*12.28)
  const y1=y-(1-f)*(.013*front-.008*u)+f*max(0,.04-abs(y-.446))*.14*x
  const detail=1+.031*tendon
  p.v(x*rx*mix(1,build,f)*detail,y1,c*rz*detail+.002,0,0,0,tint(skin,shade))
 })
}

