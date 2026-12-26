// 复用第六稿的独立试读入口，保留旧稿的输出。
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const previous=fileURLToPath(new URL('06-read.mjs',import.meta.url))
const farewell=readFileSync(new URL('07-闹钟.md',import.meta.url),'utf8').split('## 复读')[0]
function read(args){
  const script=execFileSync(process.execPath,[previous,...args],{encoding:'utf8'})
    .replace('我把听筒搁到她耳边。','我把听筒搁到她耳边。\n【撤框 cg-landline，拨号音，点击回店内。】')
    .replace('盘子不晃了。','盘子不晃了。\n【撤框 cg-change-tray，点击回店内，亮屏。】')
  return script.includes('未开门的冰摊')?script+'\n'+farewell:script
}
const args=process.argv.slice(2)
if(args.length) console.log(read(args))
else {
  for(const path of [['ADE'],['ABC','沉默'],['ABC','照说'],['ABF']]){
    const script=read(path)
    const visit=path[0]==='ADE'||path[1]==='沉默'
    assert.ok(script.includes('cg-landline'))
    for(const cue of ['cg-change-tray','## 二月四日']) assert.equal(script.includes(cue),visit)
    if(visit) assert.match(script,/cg-change-tray.*绿色的听筒.*冰摊.*二月四日.*铃止/s)
  }
  console.log('四条镜头走查通过')
}
