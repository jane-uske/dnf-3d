import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {rgbaFrame,imageOf} from './pack-frame.mjs'
import {proof} from './pack-index.mjs'
const body=fs.readFileSync('src/host-portrait.js','utf8').replace('export function hostRig','function hostRig')
const url='data:image/webp;base64,'+(await imageOf(rgbaFrame('interface2_npcdialogspine',0)).webp({lossless:true}).toBuffer()).toString('base64')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
try{
 const p=await browser.newPage({viewport:{width:1080,height:434}})
 await p.setContent('<body style="margin:0;background:#493733"><script>'+body+'</script>')
 await p.evaluate(async src=>{
   const im=new Image();im.src=src;await im.decode()
   for(const url of hostRig(im)){
     const v=new Image();v.width=360;v.src=url;document.body.append(v);await v.decode()
   }
 },url)
 await p.screenshot({path:proof+'/pose.png'})
}finally{await browser.close()}
