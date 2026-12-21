import assert from 'node:assert/strict'
globalThis.window={MEDIA:{}}
const {curio,catalog}=await import('./src/silversmith.js')
const {keepsakes,classes}=await import('./src/book.js')
const index=new Set(),ids=new Set()
let largest=0,what='',total=0
function check(e,k=0,j=0){
 const id=catalog(e,k,j)
 if(index.has(id))return
 index.add(id)
 const g=curio(e,k,j)
 for(const a of Object.values(g.attributes)){
  assert.ok(a.array.every(Number.isFinite),id+' vertices')
 }
 let mat=g.attributes.sheet
 for(let v=0;v<mat.count;v++)ids.add(mat.getZ(v))
 const a=g.boundingBox
 assert.ok(a.max.x<=.688&&a.max.y<=.41&&a.max.z<=.336,id+' fits')
 assert.ok(a.max.x>.059&&a.max.y>.031&&a.max.z>.014,id+' has volume')
 let count=g.index.count/3
 total+=count
 if(count>largest){largest=count;what=id}
 g.dispose()
}
for(let tier=0;tier<5;tier++){
 for(let k=0;k<classes.length;k++)for(let j=0;j<3;j++)check({slot:0,tier},k,j)
 for(let slot=1;slot<=4;slot++)check({slot,tier})
 for(let [relic,r] of keepsakes.entries())check({slot:r.slot,relic,tier})
}
check({slot:2,tier:1,name:'报纸垫底的短靴'})
assert.ok(index.size>=141)
console.log('PASS',index.size,'curios',total,'triangles, largest',largest,what,'materials',Array.from(ids).sort((a,b)=>a-b))
