import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
const file=p=>new URL(p,import.meta.url)
const read=p=>readFileSync(file(p),'utf8')
const cg='../../art-codex/cg/'
for(const state of ['early','late']){
 const b=readFileSync(file(cg+'cg-fridge-'+state+'.png'))
 assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[1672,941])
}
const days={}, buttons=Array.from({length:4},()=>({setAttribute(){}}))
const document={querySelectorAll:()=>buttons,querySelector:s=>s==='#days'?days:buttons[0]}
runInNewContext(read(cg+'fridge.html').split('<script>')[1].split('</script>')[0],{document})
buttons.forEach((b,i)=>{
 b.onclick()
 assert.equal((days.innerHTML.match(/<text/g)||[]).length,[0,24,24,56][i])
})
const scene=read('25-等你问.md').split(/^## .*$/m)[1]
assert.doesNotMatch(scene,/签本|交班|十一月一日/)
function route(o,a){
 const s=execFileSync(process.execPath,[file('24-read.mjs').pathname,o,a],{encoding:'utf8'})
 .replace('【二月底。雪国冰箱，同机位。】',scene+'【二月底。cg-fridge-early，开门前。】')
 .replace('露出一角。\n\n【三月三十一日','露出一角。【cg-fridge-late】\n\n【三月三十一日')
 assert.match(s,/藤井收回副联.*笔帽拔开.*等你问呀.*次日，预取，早六点.*没答上来.*二月底.*二十八.*cg-fridge-late.*三月三十一日.*cg-april-sill/s)
 return s
}
const args=process.argv.slice(2)
if(args.length) console.log(route(...args))
else for(const a of ['认识她','冒认哥哥']) for(const o of ['ABF','CFE','FDA'])route(o,a)
