// node 10-read.mjs ABF 认识她  或  node 10-read.mjs FBA 冒认哥哥
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {read} from './02-shinjuku.mjs'
import {altar} from './04-altar.mjs'

const old=fileURLToPath(new URL('09-read.mjs',import.meta.url))
const scenes=readFileSync(new URL('10-几点回来.md',import.meta.url),'utf8').split('\n## ').slice(1,7)
const body=scenes.map(s=>s.slice(s.indexOf('\n')).trim())
const paths=['认识她','冒认哥哥']
function run(order,answer){
  const game=altar()
  for(const card of order) game.act(card)
  game.act('提交')
  assert.equal(game.view().phase,'无名')
  const i=paths.indexOf(answer)
  assert.ok(i>=0)
  const earlier=read(1,1,i)
  const script=execFileSync(process.execPath,[old,order],{encoding:'utf8'})
  const opening=script.indexOf('【序章补镜')
  const ending=script.indexOf('克谢妮娅拿走我手里的抹布')
  assert.ok(opening>0 && ending>opening)
  const s=[earlier,script.slice(0,opening),body[0],body[i+1],...body.slice(3),script.slice(ending)].join('\n\n')
  assert.match(s,/小羽平安了.*今天没有.*九次.*小心夹着.*明天几点回来.*两枚一円.*cg-april-sill.*重新开了一遍.*署名空白.*按着她的手呢.*自行返回标题/s)
  assert.equal(s.includes('骗您的'),s.includes('什么栏？'))
  assert.equal(s.includes('您拿两只手比的'),!i)
  assert.doesNotMatch(s,/cg-window|多半碗正好|把手机借我一下/)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(run(...args))
else {
  for(const path of paths) for(const order of ['ABF','CFE','FDA']) run(order,path)
  console.log('无名六路通过')
}
