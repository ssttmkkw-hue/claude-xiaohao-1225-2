import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here=p=>new URL(p,import.meta.url)
const run=(n,...args)=>execFileSync(process.execPath,[fileURLToPath(here(n+'-read.mjs')),...args],{encoding:'utf8'})
const [,before,station,known,brother,copy,home]=readFileSync(here('20-留一半.md'),'utf8').split(/^## .*$/m)
const png=readFileSync(here('../../art-codex/cg/cg-locker.png'))
assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1672,941])
function read(order,answer){
  const s=run(19,order,answer)
    .replace('我听见更衣柜','【插入 cg-locker，袋口朝外。切回厨房。】我听见更衣柜')
    .replace('【雪国打烊。冰箱上的磁铁落地。】',before+station+(answer==='认识她'?known:brother)+copy+home+'$&')
  assert.match(s,/cg-locker.*不知道.*一点五十.*两点。两人.*晚报。藤井.*十七号.*预取。.*公告翻过去.*收回副联.*认得门铃.*回来吃了.*二月底.*磁铁落地.*两枚一円.*自行返回标题/s)
  assert.equal(s.includes('量了三回'),answer==='认识她')
  assert.equal(s.includes('我怕我又说错'),answer==='冒认哥哥')
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA']) read(o,a)
