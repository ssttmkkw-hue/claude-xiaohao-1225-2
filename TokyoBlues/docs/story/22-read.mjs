import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const path=p=>fileURLToPath(new URL(p,import.meta.url))
const [,home,height,family,fold,call]=readFileSync(path('22-折过去.md'),'utf8').split(/^## .*$/m)
const b=readFileSync(path('../../art-codex/backgrounds/bg-lift.png'))
assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[1672,941])
function read(order,answer){
  const known=answer==='认识她'
  const s=execFileSync(process.execPath,[path('21-read.mjs'),order,answer],{encoding:'utf8'})
    .replace('电梯里，','【bg-lift。门开着。】\n\n电梯里，')
    .replace('我松了手。','【切黑。】我松了手。')
    .replace('【二月底。',home+(known?height:family)+fold+'【二月四日，九点一刻。】'+call+'【二月底。')
  assert.match(s,/收回副联.*bg-lift.*切黑.*没按一楼.*回来吃了.*客人家.*六点几分.*朝上的是「预取」.*二月四日.*我是她妈妈.*交班的人.*电话已经挂了.*二月底.*cg-april-sill/s)
  assert.equal(/垫了块板.*第三回是我量的/s.test(s),known)
  assert.equal(s.includes('你看见那一栏了'),!known)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA']) read(o,a)
