import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const path=p=>fileURLToPath(new URL(p,import.meta.url))
const [,arrival,lift,alt,end]=readFileSync(path('21-一份就够.md'),'utf8').split(/^## .*$/m)
for(const id of ['news','fujii']){
  const b=readFileSync(path('../../art-codex/backgrounds/bg-'+id+'.png'))
  assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[1672,941])
}
function read(order,answer){
  const known=answer==='认识她'
  const s=execFileSync(process.execPath,[path('20-read.mjs'),order,answer],{encoding:'utf8'})
    .replace(/到站以后我们.*?塞满优惠券的抽屉。/s,arrival)
    .replace(/下楼的时候，他把手.*?我认得门铃了。」/s,(known?lift:lift.replace(/「悠君.*」/,alt))+end)
  assert.match(s,/bg-news.*推还给他.*bg-fujii.*大衣外袋.*预取。.*收回副联.*摸出两枚.*裤袋.*先打个电话.*没按一楼.*回来吃了/s)
  assert.equal(s.includes('垫了块板'),known)
  assert.equal(s.includes('我说她妈妈'),!known)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA']) read(o,a)
