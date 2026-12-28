import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
const b=readFileSync(file('../../art-codex/backgrounds/bg-april-yukiguni.png'))
assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20),b[25]],[1672,941,2])
const [,door,known,brother,box,end]=readFileSync(file('28-抽一张.md'),'utf8').split(/^## .*$/m)
const prologue=readFileSync(file('11-借一只手.md'),'utf8')
function route(o,a){
 const prev=execFileSync(process.execPath,[file('27-read.mjs').pathname,o,a],{encoding:'utf8'})
 const k=a==='认识她'
 const s=prev.slice(0,prev.indexOf('克谢妮娅拿走我手里的抹布'))+door+(k?known:brother)+box+end
 assert.match(s,/第二次开门.*bg-april-yukiguni.*椅脚.*第四张.*cg-shade.*拿走我手里的抹布.*cg-impression.*一滴墨.*桌子底下.*另一只手呢.*按着她的手呢.*自行车铃响两声/s)
 assert.equal(s.includes('我有那么高吗'),k)
 assert.equal(s.includes('没事前头那句'),!k)
 const lines=box.split('\n').filter(l=>l.startsWith('| ')).slice(2).map(l=>l.split('|').slice(1,3).map(x=>x.trim()))
 assert.deepEqual(lines.map(l=>l[0]),['悠','','克谢妮娅'])
 for(const [i,[,line]] of lines.entries())assert.ok((i<2?prologue:box).includes('「'+line+'」'))
 assert.equal(s.split('自行车铃响两声').length,2)
 return s
}
const args=process.argv.slice(2)
if(args.length) console.log(route(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA'])route(o,a)
