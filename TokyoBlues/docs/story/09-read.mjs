import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const previous=fileURLToPath(new URL('08-read.mjs',import.meta.url))
const parts=readFileSync(new URL('09-半条凳子.md',import.meta.url),'utf8')
  .split('\n## ').slice(1,5).map(s=>s.slice(s.indexOf('\n')).trim())
function read(args){
  let s=execFileSync(process.execPath,[previous,...args],{encoding:'utf8'})
  if(!s.includes('## 二月四日')) return s
  const spans=[/她沿着木板.*?大腿。/,/「糟了。鱼！」.*?「嗯。你别看。」/s,
    /「我送你到车站？」.*?抽出来。/s,/【一张来图.*?又回来了。/s]
  spans.forEach((re,i)=>{
    assert.match(s,re)
    s=s.replace(re,parts[i])
  })
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(args))
else for(const path of [['ADE'],['ABC','沉默'],['ABC','照说'],['ABF']]){
  const s=read(path)
  if(path[0]==='ADE'||path[1]==='沉默'){
    assert.match(s,/hana_cat_step.*袋子.*hana_cat_sit.*右脚.*铃止.*cg-window-detail.*缩回去.*cg-window，.*靠过道.*啤酒箱/s)
    assert.doesNotMatch(s,/先全幅|我送你到车站/)
  } else assert.doesNotMatch(s,/hana_cat_|cg-window/)
  console.log(path.join(' '),'通过')
}
