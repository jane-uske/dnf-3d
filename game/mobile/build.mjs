import {build,transform} from 'esbuild'
import fs from 'node:fs'
import crypto from 'node:crypto'
import {browserBuild} from './patch.mjs'
import path from 'node:path'
const home='../proof/mobile/',out=home+'site/'
const cfg=JSON.parse(fs.readFileSync(home+'config.json'))
const published=JSON.parse(fs.readFileSync(home+'artfiles.json'))
const text=p=>fs.readFileSync(p,'utf8')
const add=(name,bytes)=>{
 fs.mkdirSync(path.dirname(out+name),{recursive:true})
 fs.writeFileSync(out+name,bytes)
 published.push(name)
 return name
}
function asset(stem,ext,buf){
 const file='assets/'+stem+'-'+crypto.createHash('sha256').update(buf).digest('hex').slice(0,14)+'.'+ext
 return add(file,buf)
}
const pack=async (src,plugins,define)=>(await build({plugins,entryPoints:[src],bundle:true,write:false,format:'iife',minify:true,legalComments:'inline',target:'es2020',define})).outputFiles[0].text
const manifest=add('manifest.webmanifest',JSON.stringify({
 name:'归风战记 · 格兰之森',short_name:'格兰之森',lang:'zh-CN',start_url:'/',scope:'/',display:'fullscreen',orientation:'landscape',background_color:'#16101e',theme_color:'#201a24',
 icons:[192,512].map(n=>({src:cfg['icon'+n],sizes:n+'x'+n,type:'image/png'}))
}))
const style=asset('screen','css',(await transform(['src/style.css','src/chapter.css','src/gran.css','mobile/browser.css'].map(text).join('\n'),{loader:'css',target:'es2020',minify:true,charset:'utf8'})).code)
const license=text('node_modules/three/LICENSE')
for(const debug of [false,true]){
 cfg.program=asset(debug?'qa':'game','js',await pack('src/game.js',[browserBuild],{__TEST__:String(debug)}))
 const boot=asset(debug?'qa-start':'start','js',await pack('mobile/boot.js',[],{__PACK_MANIFEST__:JSON.stringify(cfg)}))
 const head=[
 '<title>归风战记 · 格兰之森</title>',
 '<meta name="robots" content="noindex,nofollow,noarchive">',
 '<meta name="referrer" content="no-referrer">',
 '<meta name="description" content="提起巨剑，从艾尔文防线出发。穿过幽暗密林，挑战领主，抵达 18 级开启转职。">',
 '<meta property="og:title" content="归风战记 · 格兰之森"><meta property="og:image" content="https://dnf.remi.run/'+cfg.social+'">',
 '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
 '<link rel="manifest" href="'+manifest+'"><link rel="apple-touch-icon" href="'+cfg.icon180+'"><link rel="icon" type="image/png" href="'+cfg.icon192+'">',
 '<link rel="preload" as="image" href="'+cfg.loading+'">',
 '<link rel="stylesheet" href="'+style+'">',
 '<link rel="preload" href="'+cfg.program+'" as="script">',
 '<script type="text/plain" id="three-license">'+license+'</script></head>'
 ].join('\n')
 const html=text('index.html').split('<title>')[0].replace('viewport-fit=cover','viewport-fit=contain')+head+'\n<body>'+text('index.html').split('<body>')[1].split('<script>')[0].replace('/*COACH*/',cfg.loading).replace('整理邮袋…','前往格兰之森…')+
 '<script>window.addEventListener("error",function(e){var m=document.getElementById("progress");if(m&&e.message)m.textContent="启动异常　"+e.message});function lost(){var m=document.getElementById("progress");m.innerHTML="暂时无法连接　<button class=\\"btn hot\\" onclick=\\"location.reload()\\">重新加载</button>"}</script>\n<script defer src="'+boot+'" onerror="lost()"></script></body></html>'
 add(debug?'qa.html':'index.html',html)
 console.log({debug,game:cfg.program,boot,style})
 if(!debug){
  add('robots.txt','User-agent: *\nDisallow: /\n')
  add('vercel.json',JSON.stringify({
   framework:null,headers:[
    {source:'/(.*)',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'},{key:'Referrer-Policy',value:'no-referrer'},{key:'X-Content-Type-Options',value:'nosniff'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}]},
    {source:'/assets/(.*)',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
    {source:'/',headers:[{key:'Cache-Control',value:'public, max-age=0, must-revalidate'}]}
   ]
  }))
  if(published.some(p=>/qa|\.map$|\.json$|\.npk|proof/i.test(p)&&p!=='vercel.json'))throw Error('unexpected release file')
  fs.writeFileSync(home+'files.json',JSON.stringify(published))
 }
}

