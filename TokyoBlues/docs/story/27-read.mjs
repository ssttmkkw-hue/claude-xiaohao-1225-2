import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
for(const p of ['backgrounds/bg-april-door','cg/cg-april-milk']){
 const b=readFileSync(file('../../art-codex/'+p+'.png'))
 assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20),b[25]],[1672,941,2])
}
const scene=readFileSync(file('27-轻一点.md'),'utf8').split(/^## .*$/m)[1]
function route(o,a){
 const prev=execFileSync(process.execPath,[file('26-read.mjs').pathname,o,a],{encoding:'utf8'})
 const s=prev.replace(/(?<=「嗯。等我答应了你再开。」)[\s\S]*?(?=克谢妮娅拿走我手里的抹布)/,scene)
 assert.match(s,/bg-april-door.*拔出来.*cg-april-sill.*cg-april-milk.*敲了两下.*猫叫.*锁舌.*提起来.*第二次开门.*抹布.*另一只手呢.*按着她的手呢.*自行车铃/s)
 assert.equal(scene.split('「我回来了。」').length,3)
 assert.doesNotMatch(scene.split('拔出来')[1],/钥匙/)
 return s
}
const args=process.argv.slice(2)
if(args.length) console.log(route(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA'])route(o,a)
