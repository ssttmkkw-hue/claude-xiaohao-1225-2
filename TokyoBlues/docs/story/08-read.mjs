import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const previous=fileURLToPath(new URL('07-read.mjs',import.meta.url))
const draft=readFileSync(new URL('08-往那边一点.md',import.meta.url),'utf8')
const [date,photo]=draft.split('## 复读')[0].split('## 三月底')
function read(args){
  const script=execFileSync(process.execPath,[previous,...args],{encoding:'utf8'})
  if(!script.includes('## 二月四日')) return script
  return script.replace(/【接未开门的冰摊。.*?】/,date.trimEnd())
    .replace('接三月底车窗照片。】','】\n\n## 三月底'+photo)
}
const args=process.argv.slice(2)
if(args.length) console.log(read(args))
else {
  for(const route of [['ADE'],['ABC','沉默'],['ABC','照说'],['ABF']]){
    const script=read(route)
    const visit=route[0]==='ADE'||route[1]==='沉默'
    for(const cue of ['bg-ice','## 二月四日','## 三月底','第二个座位'])
      assert.equal(script.split(cue).length,visit?2:1)
    if(visit) assert.match(script,/十九秒.*我想去吃冰.*手机塞回.*尾巴.*bg-ice.*明天你别跟来.*铃止.*## 三月底.*缩回去.*第二个座位/s)
    assert.doesNotMatch(script,/接未开门|接三月底车窗|## 复读/)
  }
  console.log('四路走查通过')
}
