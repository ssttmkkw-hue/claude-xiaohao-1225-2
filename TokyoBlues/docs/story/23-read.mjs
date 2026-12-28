import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const path=p=>fileURLToPath(new URL(p,import.meta.url))
const [,ring,moon,ask,end]=readFileSync(path('23-空一行.md'),'utf8').split(/^## .*$/m)
for(const light of ['night','morning']){
  const b=readFileSync(path('../../art-codex/cg/cg-parents-'+light+'.png'))
  assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[1672,941])
}
function read(order,answer){
  const known=answer==='认识她'
  const s=execFileSync(process.execPath,[path('22-read.mjs'),order,answer],{encoding:'utf8'})
    .replace('她翻过去。\n\n「十一月一日','她翻过去。【cg-parents-night。两人换好又摘下眼镜。】\n\n「十一月一日')
    .replace('她把公告立在','【切出桌面。】她把公告立在')
    .replace('【二月四日，九点一刻。】','【二月四日，九点一刻。cg-parents-morning。】')
    .replace('切回雪国冰箱。】\n\n【二月底。','】\n【下午四点。】'+ring+(known?moon:ask)+end+'【二月底。')
  assert.match(s,/点菜单挪到报纸上.*cg-parents-night.*切出桌面.*cg-parents-morning.*手背接住.*下午四点.*贴本子上.*今儿别来.*她总得回来一趟.*切雪国冰箱.*二月底.*cg-april-sill/s)
  assert.equal(s.includes('小月牙'),known)
  assert.equal(s.includes('我问你呢'),!known)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA']) read(o,a)
