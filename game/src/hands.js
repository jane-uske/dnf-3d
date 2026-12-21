import {PI,tint} from './math.js'

const ivory=0xfff5ef,gold=0xe5a85a,silver=0xc4ccdf
// Finger paths start at the first knuckle and end on the far side of the grip.
// The fingers live in weapon space, and the heel of the hand in wrist space.
// On an angle change the palm still follows the arm and the grip stays closed.
export function grasp(p,k,f){
 const mage=k===3,gun=k===2
 const dead=k===4,plate=k===5
 const skin=plate?0x8c8699:dead?0xd7b48a:mage?0xf6c4aa:0xe1a071
 const soft=plate?0x5d5472:dead?0x4c302f:mage?0x614158:0x322136
 p.matrix(0,0,0,gun?-1.247:0,0,0,mage?.916:1,()=>{
  p.sphere(.021*f,.022,.001,.034,.043,.059,soft,23,16,10)
  p.sphere(.01*f,.04,-.002,.043,.023,.049,soft,23,14,8)
  p.tube([[f*.036,.027,-.047,.008],[f*.049,.015,-.023,.012],[f*.05,.014,.022,.011],[f*.035,.022,.051,.005]],mage?0xffecfc:ivory,mage?77:72,11)
  for(let j=0;j<4;j++){
   const z=.042-.027*j,s=.0157-j*.0007,y=.004*j
   // Index extends over the trigger guard. Little finger turns in first.
   const point=gun&&j===0
   p.tube([[f*.028,.022,z,.018],[f*.039,.003,z,.017],[f*.039,-.025+y,z,s],[f*.019,-.044+y,z,s*.95]],soft,23,10)
   if(dead||plate){
    p.tube([[f*.041,.013,z,s*.779],[f*.048,-.007,z,s],[f*.036,-.031+y,z,s*.737],[f*.02,-.044+y,z,s*.926]],skin,plate?20:23,8)
    p.tube([[f*.059,-.013,z,.001],[f*.05,-.026+y,z,.003],[f*.032,-.045+y,z,0]],ivory,20,5)
   }
   p.tube([[f*.038,-.026+y,z,s],[f*.019,-.044+y,z,s*.98],[f*.004,point?-.071:-.043+y,z,s*.92],[-f*.016,point?-.087:-.036+y,z-.003,s*.87],[-f*.022,point?-.092:-.026+y,z-.005,s*.52],[-f*.023,point?-.093:-.023+y,z-.006,0]],gun?0x55313a:skin,plate?20:0,9)
   p.sphere( .051*f,-.008+y*.3,z,.006,.009,.007,gun?gold:mage?0xa77534:silver,20,10,7)
  }
  p.tube([[-f*.008,.039,-.018,.021],[-f*.022,.038,.014,.022],[-f*.044,.029,.031,.02],[-f*.048,.005,.042,.017]],soft,23,11)
  p.tube([[-f*.047,.011,.042,.016],[-f*.049,-.006,.035,.016],[-f*.047,-.023,.02,.014],[-f*.037,-.039,.01,.01],[-f*.033,-.044,.009,0]],gun?0x402638:skin,plate?20:0,11)
  p.tube([[-f*.039,.033,.019,.003],[-f*.054,.025,.032,.0037],[-f*.059,.011,.04,.003]],gold,20,9)
  p.sphere(f*.055,.022,.003,.006,.016,.014,mage?gold:0x6b514a,20)
 })
}
function release(p,mage,f,passenger){
 const scale=mage?.875:1,soft=mage?0x532451:0x312137
 const skin=mage?0xf5c1a6:0xde9a74
 p.matrix(0,0,0,0,0,0,scale,()=>{
  p.rings(0,0,0,[[-.086,.014,.041],[-.071,.025,.053],[-.049,.03,.052],[-.012,.032,.041],[.004,.032,.039]],soft,23,18)
  p.sphere(f*.026,-.044,0,.009,.03,.041,mage?ivory:0xffe2db,mage?77:72,14,8)
  p.sphere(f*.034,-.046,.004,.006,.012,.012,gold,20,12,8)
  for(let j=0;j<4;j++){
   const z=.036-j*.024,s=.0124-.0004*j,w=mage&&!passenger
   const bend=w?.009*(1.2-j):.019
   const reach=w?[.146,.157,.148,.13][j]:.117
   const gap=(1.5-j)*(w?.018:.0035)
   p.tube([[0,-.061,z,.014],[.006*f,-.079,z,.014],[.008*f,-.092,z+gap*.22,s]],soft,23,10)
   p.tube([[.007*f,-.088,z+gap*.18,s],[f*(.005-bend),-.11,z+gap*.47,s*.928],[f*(w?-.007-.96*bend:-.034),-reach+.002,z+gap*.836,s*.791],[f*(w?-.013-1.62*bend:-.049),w?-reach-.015:-.098,z+gap,s*.701],[f*(w?-.015-1.76*bend:-.048),w?-reach-.019:-.09,z+gap,0]],skin,0,10)
   if(w&&j===2)p.rod([.006,-.099,z],[.008,-.106,z],s*1.17,gold,20,9)
  }
  p.tube([[-.014*f,-.014,.018,.019],[-.022*f,-.041,.036,.018],[-.03*f,-.057,.051,.015]],soft,23,10)
  p.tube([[-.029*f,-.053,.05,.014],[-.035*f,-.067,.059,.014],[-.042*f,-.084,.056,.011],[-.043*f,-.089,.05,0]],skin,0,10)
 })
}
export function hands(p,k,f,passenger){
 if(k===1)return
 const mage=k===3
 p.wind=0
 const grip=!passenger&&(f<0||k===2)
 p.bone=f<0?6:9
 const base=mage?0x562758:0x322032
 p.rings(0,0,0,[[-.067,.035,.034],[-.048,.041,.04],[-.024,.04,.039],[.006,.038,.037],[.031,.037,.037]],base,23,18)
 p.rings(0,0,0,[[-.019,.042,.042],[-.012,.044,.044],[-.007,.041,.04]],mage?gold:0xa97950,20,20)
 if(grip){
  p.bone=f<0?21:22
  grasp(p,k,f)
 }else release(p,mage,f,passenger)
}

// Weapon space keeps fingers closed around the grip through every swing.
// The bell is held on a vertical axis independently of wrist rotation.
export function foeHands(p,id,f){
 const ice=id===7||id===14,ring=id===9&&f===1
 const knight=[6,10,16,17].includes(id)
 const tone=ice?3:knight?5:4
 const w=ice?1.218:knight?1.28:1.154
 const base=ice?0x282d58:knight?0x454358:0x491e30
 const metal=ice?0xb9d3f4:gold
 p.bone=f<0?6:9
 p.rings(0,0,0,[[-.08,.028,.042],[-.044,.05,.048],[-.024,.046,.047],[.011,.051,.05],[.053,.054,.053]],base,23,13)
 for(const y of [.016,.054])p.rings(0,y,0,[[-.013,.059],[-.007,.065],[.003,.064],[.006,.058]],metal,20,12)
 if(f<0||ring){
  p.bone=f<0?21:22
  p.matrix(0,0,0,ring?1.571:0,0,0,w,()=>grasp(p,tone,f))
 }else p.matrix(0,0,0,0,0,0,w,()=>release(p,!knight,f,knight))
}
export function fightingGlove(p,f){
 p.rings(0,0,0,[[-.162,0,0],[-.155,.04,.054],[-.139,.064,.079],[-.111,.077,.086],[-.081,.074,.083],[-.039,.066,.078],[-.019,.068,.067]],ivory,73,26,1,1,PI,([x,y,z])=>[x+f*.012,y,z])
 for(let j=0;j<4;j++){
  const z=.051-.034*j
  p.sphere(f*.024,-.132,z,.049,.036,.023,tint(ivory,.72),73,14,8)
  p.sphere(f*.008,-.155,z,.037,.017,.017,0xe2a175,0,14,9)
  // Separate the buff leather knuckle loops with waxed linen binding.
  p.tube([[f*.059,-.13,z,.016],[f*.051,-.152,z,.016],[f*.036,-.164,z,.014],[f*.021,-.16,z,.011]],0xf1d4ae,70,10)
  p.tube([[f*.063,-.131,z,.004],[f*.052,-.163,z,.005],[f*.034,-.174,z,.003],[f*.021,-.168,z,0]],0x835440,23,7)
  p.sphere(f*.066,-.107,z,.014,.027,.014,tint(ivory,.77),78,12,7)
  p.sphere(f*.078,-.103,z,.007,.009,.009,gold,20,8,6)
 }
 p.tube([[f*.077,-.058,-.052,.006],[f*.093,-.067,-.026,.007],[f*.094,-.065,.02,.007],[f*.077,-.058,.057,.005]],gold,20,8)
 p.tube([[-f*.036,-.052,.044,.027],[-f*.054,-.088,.067,.03],[-f*.052,-.128,.058,.027],[-f*.039,-.155,.026,.02],[-f*.027,-.159,.017,.003]],ivory,73,15)
 p.rings(0,0,0,[[-.056,.076,.082],[-.043,.087,.087],[.019,.081,.082],[.028,.063,.067]],ivory,78,24,1,1,PI)
 for(let j of [-1,1])p.cyl(0,-.012+.024*j,0,.087-.003*j,.009,0xc58a49,20,24)
 p.sphere(.084*f,-.009,0,.011,.024,.026,gold,20)
 p.sphere(.093*f,-.009,0,.007,.015,.017,0x1d8787,20)
}

