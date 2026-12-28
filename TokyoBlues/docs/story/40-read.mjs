import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
const load=p=>readFileSync(file(p),'utf8')
const beans=readFileSync(file('../../art-codex/cg/cg-beans.png'))
assert.deepEqual([beans.readUInt32BE(16),beans.readUInt32BE(20),beans[25]],[1672,941,2])
function select(p,k){
 const src=load(p)
 const [start,known,last]=src.split(/^###? (?:认识她|冒认哥哥)$/m)
 const cut=last.indexOf('\n## ')
 assert.ok(cut>0)
 const brother=last.slice(0,cut)
 const tail=last.slice(cut).split(/^## (?:三读|复读).*$/m)[0]
 return start.slice(start.indexOf('【')<0?start.length:start.indexOf('【'))+(k?known:brother)+tail
}
function read(o,a){
 const old=execFileSync(process.execPath,[file('30-read.mjs').pathname,o,a],{encoding:'utf8'})
 const k=a==='认识她'
 const night=select('38-你念慢一点.md',k).split('【接[空一行]')[0]
 const call=select('39-这张别垫.md',k).split('【他递过整张。')[0]
 const meal=select('40-这颗算谁的.md',k)
 const s=old.slice(0,old.indexOf('【雪国。晚班过半。'))+night+call+'【他递过整张。】'+meal+old.slice(old.indexOf('【雪国打烊。冰箱上的磁铁落地。】'))
 assert.match(s,/咱们还没按一楼.*cg-supper.*纸包回夹克右袋.*报时第四下.*夹克右边.*按进一枚硬币.*先打电话.*cg-beans.*想不想听.*次日，预取，早六点.*没答上来.*二十八.*磁铁落地.*cg-april-sill/s)
 assert.equal(s.includes('隔壁书架'),k)
 assert.equal(s.includes('又赶上他了'),!k)
 assert.equal(s.split('cg-beans.png').length,2)
 assert.doesNotMatch(meal,/签本|交班|十一月一日|还在大衣里/)
 return s
}
const args=process.argv.slice(2)
if(args.length)console.log(read(...args))
else for(const a of ['认识她','冒认哥哥'])for(const o of ['ABF','CFE','FDA']){read(o,a);console.log(o,a)}
