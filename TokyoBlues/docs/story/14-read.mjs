import {execFileSync} from 'node:child_process'
import {readFileSync,accessSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here = path => new URL(path,import.meta.url)
const read = path => readFileSync(here(path),'utf8')
const prior = execFileSync(process.execPath,[fileURLToPath(here('13-read.mjs')),'--read'],{encoding:'utf8'})
const [,stop,morning,dinner,eggs,truth] = read('14-八分钟.md').split(/^## .*$/m)
const between = (s,a,b) => {
  const i=s.indexOf(a), j=s.indexOf(b,i+1)
  assert.ok(i>=0 && j>i,a)
  return s.slice(i,j)
}
const old = read('05-留话.md')
const text = [
  between(prior,'对面的椅子响了一下','十二分钟'),stop,morning,
  between(read('04-把话带到.md'),'客人把明信片','【停在空白'),
  '他念了个号码。我翻过今晚的单子，记在背面。',
  between(old,'客人走时','我把单子夹到'),dinner,
  between(old,'**廿五','**廿八'),eggs,between(old,'**廿九','「昨天我想'),
  truth,between(old,'我把夹板翻过来','【接第一稿'),
  between(read('06-等一声.md'),'她把纸折到','## 二月二日')
].map(s=>s.replace(/^【(?:接|廿八|二月一日).*$/gm,'').trim()).join('\n\n')
accessSync(here('../../art-codex/cg/cg-stopwatch.png'))
let pos=-1
for(const cue of ['平常只叫我——','cg-stopwatch','十二分零一秒','清掉','八分钟','剩下的我自己用','那个做汤的','没听清','橘子','四行十二分','四分半','替我看着','不用。你吃你的','黄油','按晚了','看着我的脸说','你先说第一天','这才几秒钟','九次','叉簧']){
  pos=text.indexOf(cue,pos+1)
  assert.ok(pos>=0,cue)
}
assert.doesNotMatch(text,/我女儿|替换|【接/)
console.log(process.argv.includes('--read')?text:'停表至座机通过')
