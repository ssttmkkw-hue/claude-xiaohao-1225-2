import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const file=p=>new URL(p,import.meta.url)
const b=readFileSync(file('../../art-codex/cg/cg-spoon.png'))
assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20),b[25]],[1672,941,2])
const [,order,ink,may]=readFileSync(file('30-小碟也要.md'),'utf8').split(/^## .*$/m)
assert.match(order,/生啤.*划单声/s)
assert.match(ink,/cg-spoon.*送进水池.*撕下白边.*摊开左手.*左前爪.*cg-ink.*放下笔.*抽出爪子.*左手背.*学生手册/s)
assert.doesNotMatch(ink,/桌子底下|滚到/)
assert.match(may,/明信片.*插回去.*六百.*勺子.*小碟.*瓦楞纸/s)
function read(o,a){
 const end=execFileSync(process.execPath,[file('29-read.mjs').pathname,o,a],{encoding:'utf8'})
 const rows=end.split('\n').filter(l=>l.startsWith('| ')).slice(-3)
 const [first,second]=rows.map(l=>'「'+l.split('|')[2].trim()+'」')
 assert.ok(ink.includes(first+'\n\n'+second))
 assert.equal(rows[1].split('|')[1].trim(),'')
 assert.match(end,/第四张.*左手背.*cg-impression.*滚到桌子底下.*另一只手.*按着她的手/s)
 return [order,ink,may,end].join('\n')
}
const args=process.argv.slice(2)
if(args.length)console.log(read(...args))
else for(const a of ['认识她','冒认哥哥'])for(const o of ['ABF','CFE','FDA'])read(o,a)
