import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
const b=readFileSync(file('../../art-codex/cg/cg-fridge-today.png'))
assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[1672,941])
const [,night,known,brother,paper,morning]=readFileSync(file('26-算我回来.md'),'utf8').split(/^## .*$/m)
function route(o,a){
 const prev=execFileSync(process.execPath,[file('25-read.mjs').pathname,o,a],{encoding:'utf8'})
 const k=a==='认识她'
 const scene=night+(k?known:brother)+paper+morning
 assert.doesNotMatch(scene,/签本|交班|十一月一日|她来过/)
 const s=prev.replace(/(?<=「知道。先挣点钱。」)[\s\S]*?(?=克谢妮娅拿走我手里的抹布)/,scene)
 assert.match(s,/次日，预取，早六点.*没答上来.*先挣点钱.*晚饭写在前头.*cg-fridge-today.*等我答应.*我回来了.*cg-april-sill.*叫了一声.*重新开了一遍.*按着她的手呢/s)
 assert.equal(s.includes('你举什么？'),k)
 assert.equal(s.includes('我也省了一句。'),!k)
 assert.equal(s.split('cg-april-sill').length,2)
 return s
}
const args=process.argv.slice(2)
if(args.length) console.log(route(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA'])route(o,a)
