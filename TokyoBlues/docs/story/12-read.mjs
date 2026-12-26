import {readFileSync,accessSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const [,shop,returning,cat,laundry,drawer]=read('12-哪一床.md').split(/^## .*$/m)
const lunch=read('03-靠门的位子.md').split(/^## .*$/m)[1]
const may=shop+returning+lunch
assert.doesNotMatch(may,/六点|十七|小春|cg-tag|副联/)
assert.doesNotMatch(cat+laundry,/十七|小春|cg-tag17/)
const story=may+'【跳读至一月】\n'+cat+laundry+drawer
let pos=-1
for(const cue of ['快门','年底歇业','银雪花','门铃第二次响','cg-tag7','六点开','退信','雪国代收副联','十七号','小春','cg-tag17','退出特写','玛格丽特','十二分钟']){
  const next=story.indexOf(cue)
  assert.ok(next>pos,cue)
  pos=next
}
for(const path of ['backgrounds/bg-tsukimi','cg/cg-tag7','cg/cg-tag17'])
  accessSync(new URL('../../art-codex/'+path+'.png',import.meta.url))
console.log(process.argv.includes('--read')?story:'五月至一月，揭示顺序及三张图通过')
