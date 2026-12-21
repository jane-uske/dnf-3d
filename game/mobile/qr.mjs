import {createRequire} from 'node:module'
import path from 'node:path'
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const require=createRequire(path.resolve('../proof/mobile/tools/package.json'))
const QR=require('qrcode'),decode=require('jsqr'),url='https://dnf.remi.run/'
const q=await QR.toBuffer(url,{errorCorrectionLevel:'Q',margin:4,scale:8,color:{dark:'#1a1321',light:'#FFFFFF'}})
for(const w of [264,163,128]){
 const {data,info}=await sharp(q).resize({width:w}).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const b=decode(new Uint8ClampedArray(data),info.width,info.height)
 assert.equal(b.data,url);console.log(w,b.data)
}
fs.writeFileSync('../../outputs/格兰之森-手机扫码.png',q)

