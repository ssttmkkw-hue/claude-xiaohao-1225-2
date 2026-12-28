import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here = path => new URL(path,import.meta.url)
const prior = execFileSync(process.execPath,[fileURLToPath(here('14-read.mjs')),'--read'],{encoding:'utf8'})
const [,borrow,shelf,cup,butter] = readFileSync(here('15-靠窗那桌.md'),'utf8').split(/^## .*$/m)
const start=prior.indexOf('「今天有人找我吗？」',prior.indexOf('**廿七'))
const boiling=prior.indexOf('水开得直顶锅盖',start)
const tomorrow=prior.indexOf('「明天我自己看。',boiling)
const feb=prior.indexOf('**二月一日',tomorrow)
assert.ok(start>0 && boiling>start && tomorrow>boiling && feb>tomorrow)
const text=[prior.slice(0,start),borrow,prior.slice(boiling,tomorrow),shelf,cup,butter,prior.slice(feb)].map(s=>s.trim()).join('\n\n')
let pos=-1
for(const cue of ['三分十六','cg-history','四行十二分','四分半','bg-pass','明天请','不用。你吃你的','黑耳朵','今天这个正好','cg-butter','昨天也是十二分整','叉簧']){
  pos=text.indexOf(cue,pos+1)
  assert.ok(pos>=0,cue)
}
for(const id of ['cg-history','bg-pass','cg-butter']){
  const png=readFileSync(here('../../art-codex/'+(id.startsWith('bg')?'backgrounds':'cg')+'/'+id+'.png'))
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1672,941])
}
console.log(process.argv.includes('--read')?text:'借表至回拨通过')
