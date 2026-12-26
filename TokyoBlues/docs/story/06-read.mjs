// node 06-read.mjs ABC 沉默  或  node 06-read.mjs ABF
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {altar} from './04-altar.mjs'

function source(name) {
  const text=readFileSync(new URL(name+'.md',import.meta.url),'utf8')
  return (start,end)=>{
    const a=text.indexOf(start)
    const b=end===undefined?text.length:text.indexOf(end,a+start.length)
    assert.ok(a>=0 && b>a,name+start)
    return text.slice(a,b).trim()
  }
}
const two=source('02-墙上的钟'), three=source('03-靠门的位子')
const four=source('04-把话带到'), five=source('05-留话'), six=source('06-等一声')
const common=[
  four('## 一月二十四日','【停在空白'),
  '他念了个号码。我翻过今晚的单子，记在背面。',
  five('客人走时','【接第一稿').replace('克谢妮娅拆下','【撤框，cg-clipboard，点击后回店内。】克谢妮娅拆下'),
  six('## 二月一日','## 二月二日｜客人走后'),
  three('【客人已落座','【写完再切').replace('他笑了一下。头一回。','【guest_smile】他笑了一下。头一回。【guest_normal】'),
  four('【猫离桌','【C 此时亮'),
  four('## 祭坛','【F 背面')
]
function read(order,choice){
  const game=altar()
  for(const key of order) game.act(key)
  game.act('提交')
  const scenes=[...common,...game.view().lines]
  if(game.view().phase==='转述'){
    scenes.push(four('「小春在这儿上过班','【照说】'))
    assert.ok(['照说','沉默'].includes(choice),'ABC 需指定照说或沉默')
    game.act(choice)
    scenes.push(choice==='照说'?four('【照说】','【沉默】'):four('【沉默】','【以下'))
  }else assert.equal(choice,undefined)
  const {phase}=game.view()
  if(phase==='无名') scenes.push(two('「藤井先生留着副联')
    .replace('把公告折好，沿着原来的折痕','隔着夹克按了按内袋'))
  if(phase==='玛格丽特'){
    if(!choice) scenes.push('「把手机借我一下。」')
    scenes.push(six('## 二月二日｜客人走后','## 复读记录'),
      '【二月三日，开店前。花视角。】',two('第一声还没响完','## 无名').replace('我怕又按掉了','这回可不能按掉'))
  }
  return scenes.join('\n\n')
}
const [order,choice]=process.argv.slice(2)
if(order) console.log(read(order,choice))
else {
  let runs=0
  for(const a of 'ABCDEF') for(const b of 'ABCDEF') for(const c of 'ABCDEF'){
    const keys=a+b+c
    if(new Set(keys).size!==3) continue
    const abc=[...keys].sort().join('')==='ABC'
    for(const answer of abc?['沉默','照说']:[undefined]){
      const script=read(keys,answer)
      let pos=-1
      for(const cue of ['臭老头','廿五','廿六','廿七','廿八','廿九','三十','卅一','cg-clipboard','九次','叉簧','等我出来','铃木花','递公告','头一回领到','## 祭坛']){
        const next=script.indexOf(cue)
        assert.ok(next>pos,cue)
        pos=next
      }
      const call=!keys.includes('F') && answer!=='照说'
      assert.equal(script.split('把手机借我一下').length-1,Number(call))
      assert.equal(script.includes('按着她的手呢'),keys.includes('F'))
      assert.equal(script.includes('多半碗正好'),answer==='照说')
      assert.equal(script.includes('第一声还没响完'),call)
      if(call) assert.ok(script.indexOf('绿色的听筒')>pos && script.indexOf('绿色的听筒')<script.indexOf('第一声还没响完'))
      runs++
    }
  }
  assert.equal(runs,126)
  console.log(runs,'条连读通过')
}
