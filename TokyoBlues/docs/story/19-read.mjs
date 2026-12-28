import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here=p=>new URL(p,import.meta.url)
const run=(n,...args)=>execFileSync(process.execPath,[fileURLToPath(here(n+'-read.mjs')),...args],{encoding:'utf8'})
const [,paper,pocket,back,meal]=readFileSync(here('19-这一面.md'),'utf8').split(/^## .*$/m)
for(const p of ['backgrounds/bg-aisle','cg/cg-drawer']){
  const png=readFileSync(here('../../art-codex/'+p+'.png'))
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1672,941])
}
function read(order,answer){
  const old=run(10,order,answer), newer=run(18,order)
  function cut(s,key){
    const i=s.indexOf(key)
    assert.ok(i>0,key)
    return i
  }
  const start='「听见什么了？」',end='## 祭坛'
  const middle=newer.slice(cut(newer,start),cut(newer,end))
    .replace(/他写完，把纸转了半圈.*?客人收进内袋。】/s,paper)
  const s=old.slice(0,cut(old,start))+middle+pocket+old.slice(cut(old,end))
    .replace('「谢谢。还有呢？」','$&'+back)
    .replace('「你来写。写你哪天不回来吃。」','$&'+meal)
  assert.match(s,/九次.*bg-shelf.*鞋带/s)
  assert.match(s,/bg-aisle.*走进厨房.*低头看着刚写.*草字头.*夹克内袋.*## 祭坛.*铜环.*小心夹着.*晚饭.*cg-drawer.*更衣柜.*两枚一円.*自行返回标题/s)
  assert.doesNotMatch(s,/拆开折口|绿色的听筒|纸收回去了/)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA']) read(o,a)
