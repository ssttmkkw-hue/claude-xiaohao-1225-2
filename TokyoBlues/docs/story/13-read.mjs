import { readFileSync, accessSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const [,may,home,cat,,drawer] = read('12-哪一床.md').split(/^## .*$/m)
const [,patch,street,laundry,shop] = read('13-背面也写.md').split(/^## .*$/m)
const dialogue = scene => scene.replace(/^替换.*$|^【接.*$/gm,'').trim()
const spring = may.replace(/老板娘刚把票[^]*?【快门.*?】/, dialogue(patch)) + home
const winter = cat.replace('「你看，被角旁边。」','【cg-patch】\n「你看，被角旁边。」')
  .replace('我把照片放大。','【移向右下，撤框。】我把照片放大。') + street + laundry + dialogue(shop)
const reveal = drawer.slice(drawer.indexOf('【藤井抽出'))
assert.doesNotMatch(spring,/六点|十七|小春|副联/)
assert.doesNotMatch(winter,/十七|小春|cg-tag17/)
const text = spring + '【跳至一月】\n' + winter + '\n' + reveal
let last = -1
for (const cue of ['快门','穿上钢环','年底歇业','cg-tag7','门外。','移向右下','六点开','bg-tsukimi-winter','bg-laundry','退回来','蓝的','十月','三联一起写','两张','雪国代收副联','十七号','小春','cg-tag17','玛格丽特','十二分钟']) {
  const pos = text.indexOf(cue,last+1)
  assert.ok(pos > last,cue)
  last = pos
}
assert.equal(text.match(/cg-patch/g)?.length,2)
for (const key of new Set(text.match(/(?:bg|cg)-[a-z0-9-]+/g)))
  accessSync(new URL('../../art-codex/'+(key.startsWith('bg')?'backgrounds':'cg')+'/'+key+'.png',import.meta.url))
console.log(process.argv.includes('--read') ? text : '五月与一月接续、揭示顺序和图档通过')
