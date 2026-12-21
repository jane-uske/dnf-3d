import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {deflateSync} from 'node:zlib'
import sharp from 'sharp'
const dir='../proof/mobile/',root=dir+'site/',data=root+'assets/',img=dir+'images/'
fs.mkdirSync(data,{recursive:true})
const json=f=>JSON.parse(fs.readFileSync(dir+f+'.json'))
const {masks,meta}=json('optimized'),lib=json('lib')
const hash=buf=>crypto.createHash('sha256').update(buf).digest('hex').slice(0,14)
const files=[]
function put(bytes,stem,ext){
 const name='assets/'+stem+'-'+hash(bytes)+'.'+ext
 fs.writeFileSync(root+name,bytes)
 files.push(name)
 return name
}
const urls={},music={},sfx={},bitranges={},packs=[],boot=new Set()
const cfg={lib,urls,music,sfx,bitranges,packs}
cfg.loading=put(fs.readFileSync(img+'ride.webp'),'road','webp')
const titleArt=await sharp(img+'ironfront.webp').resize(1024,540,{fit:'cover'}).webp({quality:83}).toBuffer()
cfg.social=put(titleArt,'forest','webp')
const logo=fs.readFileSync(img+'tauBadge.webp')
for(const n of [180,192,512]){
 const k=Math.round(n*.77),emblem=await sharp(logo).resize(k,k,{fit:'contain',background:'#00000000'}).png().toBuffer()
 const tile=await sharp({create:{width:n,height:n,channels:3,background:'#261923'}}).composite([{input:emblem,gravity:'center'}]).png({palette:true,colours:240}).toBuffer()
 cfg['icon'+n]=put(tile,'horn'+n,'png')
}
// Derive the set of startup textures directly from the game's renderer.
const script=fs.readFileSync('src/paint.js','utf8')
const tileDefs=script.slice(script.indexOf('const tileNames'),script.indexOf('const env='))
const nameDefs=script.slice(script.indexOf(' const pairs='),script.indexOf(' let decoded'))
const {names,tileNames}=Function('media','skins',tileDefs+nameDefs+'\nreturn {names,tileNames}')(meta,['blade','fist','gun','mage','cantor'])
for(const k of ['ironfront','logo','entryForest','entryVillage','crestForest','blade',...names,...Object.keys(lib.pages)])if(meta[k])boot.add(k)
for(const [key,sheet] of Object.entries(lib.pages)){
 const {width,height,size}=meta[key]
 const a=width/sheet.w,b=height/sheet.h
 for(const track of Object.values(lib.leaves))for(const f of track.frames)if(f.page===key){
  f.u*=a;f.v*=b;f.sw*=a;f.sh*=b
 }
 Object.assign(sheet,{w:width,h:height,bytes:size})
}
const planes=[],frames=[]
let cursor=0
for(const key of Object.keys(masks).sort()){
 const bits=fs.readFileSync(img+key+'.bits')
 bitranges[key]=[...masks[key],cursor,bits.length]
 cursor+=bits.length;planes.push(bits)
}
const dictionaries=deflateSync(Buffer.concat(planes),{level:9})
let offset=0
function flush(){
 if(!offset)return
 const b=Buffer.concat(frames.map(t=>t[1]))
 const file=put(b,'paint'+packs.length,'bin')
 packs.push({file,bytes:b.length,pieces:frames.map(t=>[t[0],t[1].length])})
 frames.length=0;offset=0
}
for(const key of ['@masks',...boot]){
 const bytes=key==='@masks'?dictionaries:fs.readFileSync(img+key+'.webp')
 if(offset+bytes.length>1580000)flush()
 frames.push([key,bytes]);offset+=bytes.length
}
flush()
for(const key of Object.keys(meta).sort()){
 if(boot.has(key))continue
 urls[key]=put(fs.readFileSync(img+key+'.webp'),'panel'+Object.keys(urls).length,'webp')
}
for(const {id,name} of lib.songs){
 const b=fs.readFileSync(dir+'sound/'+id+'.mp3')
 music[id]=[put(b,'score'+id.split('_')[1],'mp3'),b.length,name]
}
urls.valleymusic=put(fs.readFileSync(dir+'sound/valleymusic.mp3'),'ensemble','mp3')
cursor=0
const sounds=[]
for(const {id} of lib.effects)if(!sfx[id]){
 const b=fs.readFileSync(dir+'sound/'+id+'.mp3')
 sfx[id]=[cursor,b.length]
 cursor+=b.length;sounds.push(b)
}
cfg.fx=put(Buffer.concat(sounds),'foley','bin')
lib.skipped=[]
fs.writeFileSync(dir+'config.json',JSON.stringify(cfg))
fs.writeFileSync(dir+'artfiles.json',JSON.stringify(files))
console.log({startupImages:boot.size,packs:packs.length,boot:packs.reduce((s,v)=>s+v.bytes,0),onDemand:Object.keys(urls).length,masks:dictionaries.length,fx:cursor,files:files.length,total:files.reduce((s,k)=>s+fs.statSync(root+k).size,0)})

