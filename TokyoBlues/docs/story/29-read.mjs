import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
for(const p of ['tip','napkin']){
 const b=readFileSync(file('../../art-codex/cg/cg-'+p+'.png'))
 assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20),b[25]],[1672,941,2])
}
const [,table,k,b,box]=readFileSync(file('29-头一个客人.md'),'utf8').split(/^## .*$/m)
function route(o,a){
 const prev=execFileSync(process.execPath,[file('28-read.mjs').pathname,o,a],{encoding:'utf8'})
 const s=prev.replace(/(?<=椅背把餐巾纸盒挤到了墙根。)[\s\S]*?我把纸盒往窗边挪了挪。/,table+(a==='认识她'?k:b)+box+'【cg-shade。】\n\n')
 assert.match(s,/cg-tip.*一人托住.*第四张.*退出来.*cg-napkin.*半尺.*cg-shade.*cg-impression.*自行车铃响两声/s)
 assert.equal(s.includes('你昨天跟谁上的班'),a==='认识她')
 assert.equal(s.includes('我就这一句'),a==='冒认哥哥')
 assert.deepEqual(s.match(/^\| .*$/gm),prev.match(/^\| .*$/gm))
 return s
}
const args=process.argv.slice(2)
if(args.length) console.log(route(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA'])route(o,a)
