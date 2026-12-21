import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {HTML_LABELS,JS_LABELS,BANNED_LEAKS,PRESERVED_TOKENS,applyLabels} from './classic60-canon.mjs'
import {effects,paintings} from './client-picks.mjs'
import {greenRoad} from './src/green-road.js'

const gameDir=import.meta.dirname
const srcDir=join(gameDir,'src')

// 1. index.html label canon
const html=applyLabels(readFileSync(join(gameDir,'index.html'),'utf8'),HTML_LABELS)
for(const bad of BANNED_LEAKS){
 assert(!html.includes(bad),`index.html leaked banned label: ${bad}`)
}
assert(html.includes('地下城与勇士 · 格兰之森'),'index.html missing Classic 60 title')

// 2. Player-facing src/*.js files after JS_LABELS
const auditedFiles=[
 'login.js','entry.js','book.js','hud.js','loft.js','house.js','signwork.js',
 'throws.js','rush.js','skychain.js','forest-book.js','raid-book.js',
 'valley.js','places.js','campaign.js','panels.js','game.js'
]
const leaks=[]
for(const file of auditedFiles){
 const out=applyLabels(readFileSync(join(srcDir,file),'utf8'),JS_LABELS)
 for(const bad of BANNED_LEAKS){
  if(out.includes(bad))leaks.push(`${file}: ${bad}`)
 }
}
assert.deepEqual(leaks,[],`Banned Windward labels survived JS_LABELS:\n${leaks.join('\n')}`)

// 3. Save compatibility tokens preserved in src/vault.js
const vaultOut=applyLabels(readFileSync(join(srcDir,'vault.js'),'utf8'),JS_LABELS)
for(const tok of PRESERVED_TOKENS){
 if(tok==='schema:2'){
  assert(/schema\s*:\s*2|p\.schema\s*!==\s*2/.test(vaultOut),`vault.js lost preserved token: ${tok}`)
 }else{
  assert(vaultOut.includes(tok),`vault.js lost preserved token: ${tok}`)
 }
}

// 4. client-picks.mjs integrity (no duplicate keys, valid numeric entries)
const fxKeys=new Set()
for(const e of effects){
 const [key,name,pack,idx,gain]=e
 assert(!fxKeys.has(key),`Duplicate effect key: ${key}`)
 fxKeys.add(key)
 assert(typeof name==='string'&&name.length>0,`Invalid effect name for ${key}`)
 assert(typeof pack==='string'&&pack.length>0,`Invalid effect pack for ${key}`)
 assert(Number.isInteger(idx)&&idx>=0,`Invalid effect index for ${key}: ${idx}`)
 assert(typeof gain==='number'&&Number.isFinite(gain)&&gain>0,`Invalid effect gain for ${key}: ${gain}`)
}
const paintKeys=new Set()
for(const p of paintings){
 const [key,name,pack,idx]=p
 assert(!paintKeys.has(key),`Duplicate painting key: ${key}`)
 paintKeys.add(key)
 assert(typeof name==='string'&&name.length>0,`Invalid painting name for ${key}`)
 assert(typeof pack==='string'&&pack.length>0,`Invalid painting pack for ${key}`)
 assert(Number.isInteger(idx)&&idx>=0,`Invalid painting index for ${key}: ${idx}`)
}

// 5. Gran Flores 8 dungeons in classic 60 order
const expectedDungeons=[
 '幽暗密林','幽暗密林深处','雷鸣废墟','猛毒雷鸣废墟',
 '冰霜幽暗密林','格拉卡','烈焰格拉卡','暗黑雷鸣废墟'
]
assert.deepEqual(greenRoad.map(g=>g.name),expectedDungeons,'Gran Flores dungeon order mismatch')

// 6. Git tracked files must exclude forbidden assets & build artifacts
const tracked=execFileSync('git',['ls-files'],{cwd:join(gameDir,'..'),encoding:'utf8'}).trim().split('\n').filter(Boolean)
const forbidden=tracked.filter(f=>
 f.startsWith('game/art/')||
 /\.(npk|ogg)$/i.test(f)||
 /^game\/dist\/.*\.html$/i.test(f)||
 f==='game/play.html'||
 f==='play.html'
)
assert.deepEqual(forbidden,[],`Forbidden assets tracked in git:\n${forbidden.join('\n')}`)

console.log(`PASS classic60-audit (${auditedFiles.length} src files, ${effects.length} fx, ${paintings.length} paintings, ${greenRoad.length} dungeons, 0 leaks, 0 forbidden files)`)
