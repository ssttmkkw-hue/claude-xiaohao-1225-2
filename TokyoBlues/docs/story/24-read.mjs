import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const path=p=>fileURLToPath(new URL(p,import.meta.url))
const [,home,book,bus,table,dinner]=readFileSync(path('24-留整张.md'),'utf8').split(/^## .*$/m)
const b=readFileSync(path('../../art-codex/cg/cg-dogear.png'))
assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[1672,941])
function read(order,answer){
  const known=answer==='认识她'
  const s=execFileSync(process.execPath,[path('23-read.mjs'),order,answer],{encoding:'utf8'})
    .replace('【二月底。同机位。】','【二月四日晚。】'+home+(known?book:bus)+table+dinner+'【二月底。雪国冰箱，同机位。】')
  assert.match(s,/多给了一份.*今儿别来.*二月四日晚.*cg-dogear.*还在大衣里.*留整张.*马达停了.*还在人家家里.*四日旁边.*二月底.*二十八.*cg-april-sill/s)
  assert.equal(s.includes('小勺背'),known)
  assert.equal(s.includes('悠君，车来了'),!known)
  assert.doesNotMatch(s.split('声音收净。】')[1].split('【二月底')[0],/交班|签本|预取|早六点/)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA']) read(o,a)
