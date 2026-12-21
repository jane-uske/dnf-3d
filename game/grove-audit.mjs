import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {proof,usePack} from './pack-index.mjs'
import {sheet} from './pack-frame.mjs'
const lib=JSON.parse(fs.readFileSync(path.join(proof,'selected.json')))
const out=process.env.GRAN_PROOF||'../proof/gran'
fs.mkdirSync(out,{recursive:true})
const packs=new Map(),stats={},cells=new Set(),visible=new Set(),skeleton=new Set(),record=new Set()
const index=[],content=new Map(),variants=new Set(),duplicates=[]
function add(pack,entry,ids,kind,tag){
 const requests=packs.get(pack)||[]
 requests.push({entry,ids,kind,tag});packs.set(pack,requests)
}
for(const {key,pack,entry,frame} of lib.pictures)add(pack,entry,[frame],'loose',key)
for(const [name,v] of Object.entries(lib.leaves))add(v.pack,v.entry,v.frames.map(f=>f.index),v.section,name)
for(const {pack,entry,frames} of lib.blade.references)add(pack,entry,frames,'motion','pivots')
for(const [pack,list] of packs)usePack(pack.replace(/\.npk$/i,''),a=>{
 for(const {entry,ids,kind,tag} of list){
  const s=sheet(a.entries[entry]),stat=stats[kind]??={references:0,unique:new Set()}
  for(const [n,i] of ids.entries()){
   const f=s.resolve(i),at=s.frames.indexOf(f),id=pack+'/'+entry+'/'+at
   assert(f.w>1&&f.h>1&&at>=0)
   if(lib.leaves[tag]){
    const src=lib.leaves[tag].frames[n],page=lib.pages[src.page]
    assert.equal(src.w,f.w);assert.equal(src.h,f.h)
    assert(src.u>=0&&src.v>=0&&src.u+src.sw<=page.w&&src.v+src.sh<=page.h)
    cells.add(src.page+'@'+src.u+','+src.v)
   }
   if(kind==='motion')skeleton.add(id)
   else{
    if(!visible.has(id)){
     const pixels=s.frame(i).pixels
     const h=f.w+'x'+f.h+' '+createHash('sha256').update(pixels).digest('hex')
     if(content.has(h))duplicates.push([id,content.get(h)])
     else content.set(h,id)
     variants.add(h)
    }
    visible.add(id)
   }
   record.add(pack+'/'+entry)
   stat.unique.add(id);stat.references++
   index.push({key:tag,pack,entry,frame:i,source:at,w:f.w,h:f.h,kind})
  }
 }
})
for(const v of Object.values(stats))v.unique=v.unique.size
assert.equal(cells.size,Object.values(lib.pages).reduce((n,q)=>n+q.count,0))
const report={images:visible.size,differentPixels:variants.size,poses:Object.keys(lib.blade.poses).length,samples:skeleton.size,
 files:packs.size,records:record.size,stats,loose:lib.pictures.length,cells:cells.size,pages:Object.keys(lib.pages).length,
 effective:new Set([...visible,...skeleton]).size}
console.log(report)
fs.writeFileSync(path.join(out,'sources.json'),JSON.stringify({report,index,duplicates},null,1))
