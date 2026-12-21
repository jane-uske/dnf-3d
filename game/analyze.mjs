import fs from 'node:fs'
const set=process.argv.slice(2)
const rows=[]
for(let name of fs.readdirSync('../testing')){
 let loc='../testing/'+name+'/metrics.json'
 if(!fs.existsSync(loc)||!set.includes(name.split('class')[0]))continue
 let data=JSON.parse(fs.readFileSync(loc,'utf8'))
 for(let [i,r] of data.entries())if(r){
  rows.push({role:name,i,stats:[r.maxhp,r.atk,r.def].join('/'),areas:r.rooms+'/'+r.total,hold:r.time,life:r.bossTime,phases:r.first.length+'+'+r.second.length,hurt:r.taken+'×'+(100*r.raw/r.maxhp).toFixed()+'%',deaths:r.revives,heal:r.health,hit:r.hit,air:Math.floor(100*r.air/r.hit)+'%',style:r.tech,skills:r.uses,broke:r.breaks,evade:r.evade,high:r.peak,rate:r.grade+'/'+r.score})
 }
}
console.table(rows)

