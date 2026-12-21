// Check an export each from open-world, voyage, group and coach pictures against transparent clear pixels.
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [album='postAI',house='houseAI',coach='coachA3',voyage='windAI2']=process.argv.slice(2)
const memo=new Set()
for(const [name,shots] of [[album,'gild plain strike second'],[house,'duo group0 group1 group2 group3'],[coach,'manual together cross'],[voyage,'print']]){
 for(const shot of shots.split(' ')){
  const key=name+'-'+shot
  const picture=sharp('../shots/'+key+'.png')
  const {width,height}=await picture.metadata()
  const stats=await picture.ensureAlpha().stats()
  const [r,g,b,a]=stats.channels
  const hash=createHash('sha256').update(await picture.removeAlpha().resize(240,125,{fit:'fill'}).raw().toBuffer()).digest('hex').slice(0,16)
  console.log(key,width+'x'+height,'alpha',a.min,a.max,'deviation',...[r,g,b].map(c=>Math.round(c.stdev)),hash)
  assert.ok(width>=1024 && height>=540,key+' too small')
  assert.equal(a.min,255,key+' nonopaque')
  assert.ok([r,g,b].every(c=>c.stdev>=14),key+' little visible contrast')
  assert.ok(!memo.has(hash),key+' same image')
  memo.add(hash)
 }
}
console.log('PASS',memo.size,'exported images')

