// The little brass fist on both sides of the forge sign is the same
// impression as the one left on the fuller. The knuckles wrap the handle.
export function handprint(p,x,y,z,scale=1){
 p.matrix(x,y,z,0,0,.435,scale,()=>{
  const gold=0xffcd6c,dark=0x401c14
  p.face([-.462,-.624,0],[.361,-.589,0],[.46,-.094,0],[-.61,-.036,0],dark)
  p.face([-.367,-.549,.008],[.288,-.526,.008],[.394,-.13,.008],[-.473,-.107,.008],0xc28648,20)
  p.sphere(-.041,-.016,.02,.584,.429,.052,dark,0,9,5)
  for(let j=0;j<4;j++){
   const a=(j-1.5)*.227,h=.39-Math.abs(j-1.3)*.055,l=.25-.026*j
   p.rod([a,h-.044,.056],[a+.045,-l,.056],.131,dark,0,7,.112)
   p.rod([a,h-.049,.092],[a+.045,-l+.019,.092],.097,gold,20,7,.087)
   p.sphere(a,h-.055,.084,.096,.098,.099,gold,20,7,4)
  }
  p.rod([-.485,-.196,.124],[-.049,.042,.15],.161,dark,0,8,.134)
  p.rod([-.471,-.181,.176],[-.057,.031,.191],.117,gold,20,8,.091)
  p.sphere(-.067,.033,.19,.097,.091,.089,gold,20,7,4)
 })
}
