import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const local=name=>new URL(name,import.meta.url)
const [,opening,end]=readFileSync(local('11-借一只手.md'),'utf8').split(/^## .*$/m)
function run(order,answer){
  const old=execFileSync(process.execPath,[fileURLToPath(local('10-read.mjs')),order,answer],{encoding:'utf8'})
  const cut=old.indexOf('【切雪国早班')
  assert.ok(cut>0)
  const s=opening.trim()+'\n\n'+old.slice(0,cut)+end.trim()
  assert.deepEqual(s.match(/cg-(?:ink|shade|impression|april-sill)/g),['cg-ink','cg-april-sill','cg-shade','cg-impression'])
  assert.equal(s.split('都给你了，怎么还按着我的手打欠条。').length,3)
  assert.match(s,/重新开了一遍.*cg-shade.*往旁边站站.*cg-impression.*另一只手呢.*怕她不肯收.*自行返回标题/s)
  assert.equal(s.split('克谢妮娅拿走').length,2)
  return s
}
const args=process.argv.slice(2)
if(args.length) console.log(run(...args))
else {
  for(const answer of ['认识她','冒认哥哥']) for(const order of ['ABF','CFE','FDA']) run(order,answer)
  console.log('欠条首尾六路通过')
}
