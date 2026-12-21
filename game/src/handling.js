// Small gestures follow the selected close-up. The return whistle has
// three sustained calls and one short call, as in the sentry's account.
function foley(a,id,index,destination){
 const {ctx}=a
 const hit=(key,g,rate=1,t=0,pan=0)=>a.sample(key,g,rate,t,pan,destination)
 const tone=(n,duration,time,pan=0,inst='bell',level=.073)=>a.note(inst,n,level,duration,ctx.currentTime+time,pan,destination)
 const last=index===2
 if(!index){hit('page',.089,.867);return}
 switch(id){
  case 0:
   if(last){hit('page',.169,1.1);hit('hand',.12,.84,.158)}
   else{hit('rattle',.11,.682);hit('click',.138,.73,.139)}
   break
  case 1:
   hit('water',.068,1.247,0,-.49)
   if(last){hit('mallet',.091,.821);hit('step',.105,1.268,.176)}
   else{hit('page',.127,.668);hit('splash',.091,.619,.161)}
   break
  case 2:
   if(last)for(let k=0;k<3;k++){hit('rattle',.072,1.846,.15*k);hit('click',.161,.531,.177*k+.053)}
   else{hit('ice',.137,1.316);hit('rattle',.047,1.362,.125)}
   break
  case 3:
   if(!last){hit('swish',.059,.593);tone(72,.263,.13,.274,'harp');break}
   for(let k=0;k<4;k++)tone([81,78,81,86][k],k===3?.061:.222,.08+.315*k,.271,'flute',.08)
   break
  case 4:
   hit('page',.127,last?1.127:.74)
   if(last)hit('click',.128,.468,.156)
   else hit('swish',.059,1.29,.168)
   break
  case 5:
   if(last){hit('ice',.104,1.459);tone(90,.438,.199,.265)}
   else{tone(83,.523,.011,-.278);tone(86,.263,.24,.322)}
   break
  case 6:
   hit('clang',last?.127:.094,last?1.015:.688)
   if(last)hit('rattle',.082,.727,.127)
   break
  case 7:
   if(last){hit('mallet',.119,.668);hit('clang',.098,.67,.02);hit('toll',.079,1.743,.042)}
   else{hit('page',.061,.642);hit('toll',.171,.946,.141)}
   break
  case 8:
   if(last)hit('page',.186,.847)
   else{hit('swish',.072,.581);tone(81,.328,.135)}
   break
  case 9:
   hit('mallet',.102,.92,0,-.22)
   if(!last)hit('mallet',.091,1.064,.317,.212)
   break
  case 10:
   if(last){hit('page',.066,1.344);hit('chirp',.062,.957,.097)}
   else{tone(79,.138,0,-.199,'harp');tone(86,.091,.104,.333,'harp')}
   break
  case 11:
   if(last){hit('rattle',.116,.751);hit('clang',.056,1.226,.18)}
   else{hit('mallet',.12,.742);hit('click',.132,.71,.129)}
 }
}
export function quiet(a){
 if(a?.closeup){
  const g=a.closeup,t=a.ctx.currentTime
  g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.017)
  a.closeup=null
  setTimeout(()=>g.disconnect(),149)
 }
}
export function handle(a,id,index){
 quiet(a)
 if(!a?.ctx)return
 const dest=a.closeup=a.ctx.createGain()
 dest.connect(a.sound)
 foley(a,id,index,dest)
}
