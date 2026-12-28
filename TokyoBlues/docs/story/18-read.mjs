import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here=p=>new URL(p,import.meta.url)
const run=(n,...args)=>execFileSync(process.execPath,[fileURLToPath(here(n+'-read.mjs')),...args],{encoding:'utf8'})
const [,save,seat,door,look,exit,take]=readFileSync(here('18-够得着.md'),'utf8').split(/^## .*$/m)
const first=run(17,'--read').trim()
function read(...args){
  const old=run('08',...args)
  const start=old.indexOf('## 二月二日｜离开门')
  assert.ok(start>0)
  let s=[first,save,old.slice(start)].join('\n')
  .replace('「要不你就这样',seat+'「要不你就这样')
  .replace(/【她自己提前结束.*?】/,door)
  .replace('我从收银盘底下抽出来','克谢妮娅从收银盘底下抽出来')
  .replace('「在这儿接着干呢。」我说。','「在这儿接着干呢。」她把纸塞了回去。')
  .replace('「能写一下吗？」',look+'「能写一下吗？」')
  .replace(/【猫离桌.*?】/,exit)
  .replace('我把那张垫桌的纸',take+'我把那张垫桌的纸')
  let pos=-1
  for(const cue of ['叉簧','bg-shelf','捡起脚边','搬回侧架','等我出来','低头看看我','压了压头发','铃木花。','鞋带被踩住','我低下头','只写花','花进厨房','递公告','上回您让我找小春','## 祭坛']){
    pos=s.indexOf(cue,pos+1)
    assert.ok(pos>=0,cue)
  }
  const call=!args[0].includes('F') && args[1]!=='照说'
  for(const cue of ['拆开折口','绿色的听筒','第一声还没响完','十九秒'])
    assert.equal(s.slice(pos).split(cue).length,call?2:1,cue)
  if(call) assert.match(s,/拆开折口.*绿色的听筒.*第一声还没响完.*十九秒/s)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(read(...args))
else {
  for(const route of [['ADE'],['ABC','沉默'],['ABC','照说'],['ABF']]) read(...route)
  console.log('试座至回拨四路通过')
}
