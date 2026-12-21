import fs from 'node:fs'
import sharp from 'sharp'
const dir='../proof/mobile/',list=Object.values(JSON.parse(fs.readFileSync(dir+'assets.json'))).filter(t=>t.width)
const photo=dir+'images/'
fs.mkdirSync(photo,{recursive:true})
const job=[...list],groups={},masks={},meta={},isPair=/^(folk2?|mariners[12]|upland[12]|civic[12])(rear)?$/
async function work({key,width:w,height:h,size}){
 const input=dir+'input/'+key,path=photo+key+'.webp',a=Math.max(w,h)
 const pair=isPair.test(key)
 const mask=pair||/^(errands|guild|blade|fist|gun|mage|cantor|monarchs|tribe|cabal)$/.test(key)
 if(mask){
  // Preserve the original model dimensions independently of the displayed texture resolution.
  const data=await sharp(input).ensureAlpha().raw().toBuffer()
  const output=Buffer.alloc(Math.ceil(w*h/8))
  for(let i=0,j=0;i<data.length;i+=4,j++){
   const r=data[i],g=data[i+1],b=data[i+2]
   if(r<162||Math.max(r,g,b)-Math.min(r,g,b)>14)output[j>>>3]|=1<<(j&7)
  }
  fs.writeFileSync(photo+key+'.bits',output);masks[key]=[w,h]
 }
 let max=640,q=83
 if(a<=512){max=w===512&&key!=='hostSheet'&&key!=='wood'?256:512;q=87}
 else if(key==='blade'){max=1072;q=89}
 else if(/^(fist|gun|mage|cantor|bosses|heirloom|couture|gazes|heraldry|oakhall|cabinet|tribe|royal|anvils|livery|woolens|gloomcanopy|stormTrim|belfry|toll|paths|typhoon|tempestCloth|portrait|medallion|bestiary|keepsakes|mailfaces|heroIcons|menu|armors|weapons|moves|loot|wildfaces|teller|errands|guild|hearth|brasswork|marketfaces)$/.test(key))max=832
 else if(/^(scrapbook\d+|nave|rebel|brawler|hawk|oath|selenite|bellhost|ferrite|splash|campSource|crestForest|stormRidge|entryForest|oathwood|granAtlas|moonbridge|daybreak|sky|marchatlas|smalltide|purplewood|reunion|windletter|emberhall|townsfolk|upland|civic|seafarers)$/.test(key))max=1056
 else if(/^(logo|ironfront|roomSource)$/.test(key)){max=1408;q=88}
 else if(pair){max=key.startsWith('folk')?816:624;q=84}
 else if(key.startsWith('leaf_')){max=key.startsWith('leaf_woodland')?1392:1536;q=90}
 else if(key.startsWith('profession')||key.startsWith('bladePath')){max=a;q=92}
 const keep=a<=256||key==='hostSheet'||key==='leaf_interface0'||key==='leaf_lettering0'
 const data=keep?fs.readFileSync(input):await sharp(input).resize({width:max,height:max,fit:'inside',withoutEnlargement:true}).webp({quality:q,alphaQuality:94,effort:4,smartSubsample:true}).toBuffer()
 const b=a<=max&&size<data.length?fs.readFileSync(input):data
 const {width,height}=await sharp(b).metadata()
 fs.writeFileSync(path,b)
 meta[key]={width,height,size:b.length}
 groups[max]??={n:0,bytes:0,pixels:0}
 const group=groups[max]
 group.bytes+=b.length;group.pixels+=width*height;group.n++
}
await Promise.all(Array.from({length:4},async()=>{while(job.length)await work(job.shift())}))
await sharp('art/carriage.webp').resize({width:1096,withoutEnlargement:true}).webp({quality:81}).toFile(photo+'ride.webp')
fs.writeFileSync(dir+'optimized.json',JSON.stringify({masks,meta}))
console.log(groups,Object.keys(masks).length,Object.values(meta).reduce((v,i)=>v+i.size,0))

