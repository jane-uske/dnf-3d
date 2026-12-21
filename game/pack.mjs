// Pack the artist sheets into WebP maps. The runtime has no network dependencies.
import sharp from 'sharp'
import fs from 'node:fs'
const cuts={workshopGrain:['satchel','gilt','birch','tempered'],woodland:['slate','lichen','oakfall','sandglass'],hearthpath:['villagePavers','nutleaf','springgrass','harlequin'],sylvan:['clay','shavings','litter','beech'],felling:['axemill','fungusShop','striped','endgrain'],nautilus:['orrery','seaPaving','highFrieze','glassSky'],seagardens:['bougainvillea','citrus','geranium','grapes'],terraces:['saltstone','blueScale','promenade','incaWave'],shipwright:['tideBanner','brigSail','canopyRed','carpWindow','seaDoor','portGlass','fishShop','potShop','brassRose'],sward:['jade','clover','brushwood','moss'],groves:['pineSnow','pineGreen','maple','willow'],north:['powder','lavaRock','bluff','oldPavers'],standard:['canvas','skyStandard','redStandard','fishSail'],crypt:['flagstone','plate','cave','magma'],relicart:['rose','watch','dungeonDoor','lion','kiln','storm','fort','rune','web'],understory:['herb','flowers','shroom','vine'],trade:['pane','door','glass','forgeSign','potionSign','innSign','fire','clock','pennant'],village:['wood','tiles','lime','wall'],land:['grass','trail','road','bark'],leaves:['oak','twig','bush','fern']}
for(const src of fs.readdirSync('../gen').filter(s=>s.endsWith('.png'))){
 let key=src.split('.')[0],input='../gen/'+src,{width:w,height:h}=await sharp(input).metadata()
 if(cuts[key]) {
  const m=Math.sqrt(cuts[key].length);let a=Math.floor(w/m),b=Math.floor(h/m)
  for(let i=0;i<m*m;i++){
   const dst='art/'+cuts[key][i]+'.webp'
   let left=a*(i%m),top=b*Math.floor(i/m),width=a,height=b
   if(key==='seagardens'){if(i===1)height=Math.round(.442*h);if(i===3){top=Math.round(.445*h);height=h-top}if(i===2){top=Math.round(.555*h);height=Math.round(.358*h)}}
   if(key==='standard'){top=i<2?0:Math.round(h*.462);height=i<2?Math.floor(h*.459):h-top}
   if(key==='trade'){let ys=[0,.33,.641,1];top=Math.round(ys[Math.floor(i/m)]*h);height=Math.round(ys[1+Math.floor(i/m)]*h)-top}
   if(key==='relicart'){let ys=[0,.314,.634,1];top=Math.round(ys[Math.floor(i/m)]*h);height=Math.round(ys[1+Math.floor(i/m)]*h)-top}
   if(key==='understory'&&i<2)height=Math.round(b*.812)
   if(!fs.existsSync(dst))await sharp(input).extract({left:left+2,top:top+2,width:width-4,height:height-4}).resize(512,512,{fit:'fill'}).webp({quality:90,alphaQuality:90}).toFile(dst)
  }
 }else{
  console.log(key,w,h)
  if(!fs.existsSync('art/'+key+'.webp'))await sharp(input).webp({quality:key==='carriage'?82:92,alphaQuality:95}).toFile('art/'+key+'.webp')
 }
}
