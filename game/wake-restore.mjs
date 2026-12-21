import assert from 'node:assert/strict'
import {newHero} from './src/book.js'
import {Vault,fresh} from './src/vault.js'
import {sceneFor,objective} from './src/story.js'
import fs from 'node:fs'
import path from 'node:path'
const oldDir=path.resolve('../proof/wake/original-src')
const getLegacy=async()=>{
 if(!fs.existsSync(path.join(oldDir,'book.js')))return {newHero}
 // The retained pre-upgrade sources sit outside node_modules. Bundle the old
 // serializer separately and keep it isolated from the current module graph.
 const {build}=await import('esbuild')
 const result=await build({stdin:{contents:"export {newHero} from './book.js';export {Vault} from './vault.js'",resolveDir:oldDir},bundle:true,format:'esm',target:'node22',platform:'node',write:false,nodePaths:[path.resolve('node_modules')]})
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
}
const legacy=await getLegacy()
const values=new Map(),memory={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
for(let k=0;k<5;k++){
 const original=legacy.newHero(k,'客人'+k)
 original.main=1
 original.innStyle=1
 original.equip[0].plus=4
 original.gold+=603
 if(legacy.Vault){const old=new legacy.Vault(memory);assert.ok(old.save(k,original))}
 else memory.setItem('guifeng.wind.02:slot.'+k,JSON.stringify(original))
 const oldKey='guifeng.wind.02:slot.'+k,before=values.get(oldKey)
 const vault=new Vault(memory)
 assert.equal(vault.read(k),null)
 const file=new Blob([JSON.stringify({format:'WINDWARD',file:original})])
 const migrated=await vault.import(file)
 assert.equal(migrated.main,1)
 assert.equal(migrated.k,k);assert.equal(migrated.innStyle,1)
 assert.equal(migrated.equip[0].plus,4);assert.equal(migrated.gold,original.gold)
 assert.equal(sceneFor(1,migrated).npc,'old')
 assert.ok(objective(migrated).includes('桑塔'))
 assert.ok(vault.save(k,migrated))
 assert.equal(new Vault(memory).read(k).equip[0].plus,4)
 const late=newHero(k,'新信'+k)
 Object.assign(late,{chapter:2,innStyle:2,main:1,firstShower:.64})
 assert.ok(vault.save(k,late))
 assert.equal(sceneFor(1,vault.read(k)).npc,'smith')
 assert.ok(objective(fresh(late)).includes('铁卢'))
 assert.equal(values.get(oldKey),before)
 if(legacy.Vault)assert.equal(new legacy.Vault(memory).read(k).name,original.name)
}
console.log('PASS five characters, chapter-aware quests, inn, inventory, equipment and independent saves. Old serializer:',!!legacy.Vault)
