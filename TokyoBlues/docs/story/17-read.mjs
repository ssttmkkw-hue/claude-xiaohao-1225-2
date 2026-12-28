import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here = path => new URL(path,import.meta.url)
let text=execFileSync(process.execPath,[fileURLToPath(here('16-read.mjs')),'--read'],{encoding:'utf8'})
const [,board,seat,phone]=readFileSync(here('17-换个位子.md'),'utf8').split(/^## .*$/m)
function splice(from,to,part){
  const a=text.indexOf(from), b=text.indexOf(to,a+1)
  assert.ok(a>=0 && b>a,from)
  text=text.slice(0,a)+part.trim()+'\n\n'+text.slice(b)
}
splice('【夹板近景','「还好，没伤着数',board)
splice('【门铃。还剩三分钟','【hana_closed',seat)
splice('「你倒是每天','「五上头',phone)
text=text.replace('往收银台那边一指','往身侧的电话一指')
 .replace('我把夹板翻过来。底下已经什么也没有了。','我伸手去够夹板。她把它推给我，自己留着那张纸。')
 .replace('我把听筒搁到她耳边。','我把听筒搁到她耳边。\n\n【cg-landline。】')
let pos=-1
for(const cue of ['cg-last-slip','cg-bare-board','翻到背面','收招牌','余两分','昨天也是十二分整','我问过你九次','留条缝','爪子','号码朝下','我翻过来','cg-landline','叉簧','不留去电']){
  pos=text.indexOf(cue,pos+1)
  assert.ok(pos>=0,cue)
}
for(const name of ['last-slip','bare-board']){
  const png=readFileSync(here('../../art-codex/cg/cg-'+name+'.png'))
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1672,940])
}
console.log(process.argv.includes('--read')?text:'换座至座机通过')
