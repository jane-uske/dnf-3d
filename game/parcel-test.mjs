import assert from 'node:assert/strict'
import {newHero,gear,keepsake,relicChance} from './src/book.js'
import {Vault,fresh} from './src/vault.js'
import {transfer,expand,capacity} from './src/safe.js'
import {pickup,remaining,arrivals} from './src/parcels.js'

const key=i=>'guifeng.wake.02:slot.'+i
const records=new Map()
let block=''
const store={setItem:(k,v)=>{if(block===k)throw Error('quota');records.set(k,v)},getItem:k=>records.get(k)??null,removeItem:k=>records.delete(k)}
for(const legacy of [null,0,1]){
 records.set('guifeng.wake.02:options',JSON.stringify({side:true,lensVersion:legacy,master:.24}))
 const v=new Vault(store)
 assert.equal(v.settings.side,false);assert.equal(v.settings.master,.24)
 v.settings.side=true;v.options()
 assert.equal(new Vault(store).settings.side,true)
}
records.clear()
const v=new Vault(store),p=newHero(0,'折风'),q=newHero(1,'夏棠')
assert.equal(v.settings.side,false)
let old=fresh(p)
for(let k of ['safe','safeLv','innStyle','receipts','parcels','postmark'])delete old[k]
assert.deepEqual(fresh(old),fresh(p))
assert.equal(remaining(p),1)
const starter=pickup(p,'home')
assert.equal(starter.item.slot,2);assert.equal(p.bag.length,1)
assert.ok(pickup(p,'home').error);assert.equal(remaining(p),0)
assert.equal(remaining(fresh(p)),0)
const all=newHero(3,'暮雪')
all.clears={0:1,1:1,2:1,3:1,4:1,5:1,6:1}
for(let m of arrivals(all)){assert.ok(!pickup(all,m.key).error);assert.ok(pickup(all,m.key).error)}
assert.equal(remaining(fresh(all)),0)
const blade=gear(p,0,1,4),seal=keepsake(p,1,7,3)
seal.pin=true;seal.plus=9
p.bag.push(blade,seal)
assert.equal(transfer(p,true,seal.id),undefined)
assert.equal(relicChance(p,1),.14)
assert.deepEqual(fresh(p).safe[0],seal)
assert.ok(transfer(p,true,seal.id));assert.ok(transfer(p,true,p.equip[0].id))
for(let i=0;i<120;i++)p.bag.push(gear(p,1,1,1))
p.gold=2600
for(let limit of [8,24,48,80,120]){
 assert.equal(capacity(p),limit)
 while(p.safe.length<limit)assert.equal(transfer(p,true,p.bag.at(-1).id),undefined)
 assert.ok(transfer(p,true,blade.id))
 assert.deepEqual(fresh(p).safe,p.safe)
 if(limit<120)assert.equal(expand(p),undefined)
 else assert.ok(expand(p))
}
assert.equal(transfer(p,false,seal.id),undefined)
assert.equal(p.bag[0],seal)
for(const sample of [{...p,safeLv:6},{...p,safe:[p.equip[0]]},{...p,lodge:{x:'a'}},{...p,innStyle:-1},{...p,receipts:['home','home']},{...p,parcels:[{id:1}]}])assert.throws(()=>fresh(sample))
assert.ok(v.save(0,p));assert.ok(v.save(1,q))
const send=(id,gold=11,note='给夏棠留的。',version=v.stamp(1))=>v.dispatch(0,1,p,version,{id,gold,body:note})
const original=v.stamp(0),initial=v.stamp(1)
for(const sample of [[seal.id],[blade.id],[0,-7],[0,.3],[0,9000],[0,0,' '],[0,14,'字'.repeat(97)]]){
 assert.ok(send(...sample))
 assert.equal(v.stamp(0),original)
 assert.equal(v.stamp(1),initial)
}
seal.pin=false;v.save(0,p)
const prior=v.stamp(0)
const wasGold=p.gold
for(let failure of ['guifeng.wake.02:dispatch',key(0),key(1)]){
 block=failure
 assert.ok(send(seal.id))
 block=''
 assert.equal(store.getItem(key(0)),prior)
 assert.equal(store.getItem(key(1)),initial)
 assert.equal(store.getItem('guifeng.wake.02:dispatch'),null)
 assert.equal(v.temporary(0),false)
}
assert.equal(send(seal.id),undefined)
assert.equal(p.gold,wasGold-11)
assert.ok(!p.bag.includes(seal))
assert.deepEqual(v.read(0).bag,p.bag)
const recipient=v.read(1)
assert.equal(remaining(recipient),2)
assert.ok(!pickup(recipient,'p1').error)
assert.equal(recipient.bag[0].name,seal.name)
assert.equal(recipient.bag[0].plus,9)
assert.ok(pickup(recipient,'p1').error)
assert.equal(recipient.gold,121)
assert.ok(v.save(1,fresh(recipient)))
assert.ok(send(null,6,'留言',initial))
assert.equal(send(null,6,'第二封'),undefined)
const second=new Vault(store),other=second.read(1)
assert.equal(other.parcels.length,2)
assert.equal(other.parcels[0].body,'第二封')
other.gold+=3;second.save(1,other)
assert.ok(send(null,6,'第三封'))
const half=JSON.stringify({a:0,b:1,origin:prior,before:initial,sent:v.stamp(0)})
records.set('guifeng.wake.02:dispatch',half);records.set(key(1),initial)
assert.equal(new Vault(store).stamp(0),prior)
console.log('PASS old saves and camera migration, gift receipts, 8/24/48/80/120, pin/relic/+9, 3 quota failures, interrupted transfer, stale sender and recipient')

