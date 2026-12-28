import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here = path => new URL(path,import.meta.url)
const prior = execFileSync(process.execPath,[fileURLToPath(here('15-read.mjs')),'--read'],{encoding:'utf8'})
const [,cup,count,note] = readFileSync(here('16-少一天.md'),'utf8').split(/^## .*$/m)
const start=prior.indexOf('**二月一日。**')
const end=prior.indexOf('「我怕你说完那个名字',start)
assert.ok(start>0 && end>start)
const text=[prior.slice(0,start),cup,count,note,prior.slice(end)].map(s=>s.trim()).join('\n\n')
let pos=-1
for(const cue of ['记在背面','最底下','cg-butter','cg-cup','今天不用看了','还剩一个晚班的钱','廿五','今天这张还在厨房','廿四那张','翻到背面','别划','交给谁了','是这张','收招牌','还剩三分钟','昨天也是十二分整','我问过你九次','叉簧']){
  pos=text.indexOf(cue,pos+1)
  assert.ok(pos>=0,cue)
}
const png=readFileSync(here('../../art-codex/cg/cg-cup.png'))
assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1672,941])
console.log(process.argv.includes('--read')?text:'拆单至座机通过')
