import { build } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const target=process.argv[2]||'../play.html'
const assets = Object.fromEntries(fs.readdirSync('art').filter(n=>/\.(webp|ogg|woff2|mp3|png|jpg|wav)$/.test(n)).map(n=>{
 const ext=n.split('.').pop(),mime=['ogg','mp3','wav'].includes(ext)?'audio/'+(ext=='mp3'?'mpeg':ext):ext=='woff2'?'font/woff2':'image/'+(ext=='jpg'?'jpeg':ext)
 return [n.split('.')[0], 'data:'+mime+';base64,'+fs.readFileSync('art/'+n).toString('base64')]
}))
const plugins=process.env.SOURCE_FOLDER?[(await import('./client-labels.mjs')).playerArt]:[]
let result=await build({plugins,entryPoints:['src/game.js'],bundle:true,write:false,format:'iife',minify:true,legalComments:'inline',target:'es2020',define:{__TEST__:JSON.stringify(!process.env.RELEASE)}})
const count=Object.keys(assets).length
const coach=assets.carriage||assets.splash
delete assets.carriage
const personal=process.env.SOURCE_FOLDER?await (await import('./client-bundle.mjs')).clientBundle(process.env.SOURCE_FOLDER):''
const tags=Object.entries(assets).map(([key,url],i)=>'<script>unpack('+JSON.stringify(key)+','+JSON.stringify(url)+','+Math.round((i+1)*31/count)/100+')</script>').join('\n')
let html=fs.readFileSync('index.html','utf8')
if(process.env.SOURCE_FOLDER){
 const {HTML_LABELS,applyLabels}=await import('./classic60-canon.mjs')
 html=applyLabels(html,HTML_LABELS)
}
html=html
 .replace('</head>',()=>'<script type="text/plain" id="three-license">'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'</script></head>')
.replace('/*STYLE*/',()=>['style','chapter','gran'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n'))
.replace('/*COACH*/',()=>coach)
.replace('<!--ASSETS-->',()=>tags+personal)
.replace('/*GAME*/',()=>result.outputFiles[0].text.replace(/<\/script/ig,'<\\/script'))
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.writeFileSync(target,html)
console.log(target,Math.round(Buffer.byteLength(html)/10485.76)/100,'MiB',count,'assets')

