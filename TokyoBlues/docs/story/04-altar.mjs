// node 04-altar.mjs 跑全表。node 04-altar.mjs CBA 照说 试读一条。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const cards = {
  A:'后门修补与员工环｜她在雪国工作过',
  B:'凛的辨认与公告衣着、日期｜长椅上的人是她',
  C:'明信片与领薪日电话｜花的父亲来找小春',
  D:'旧菜单与戏服｜玛格丽特是角色名',
  E:'店里和家里的口信｜两边都在等',
  F:'袖口照片与猫语｜她只在我心里'
}
const id = 'TokyoBlues/long/04/after-notice'
export function altar(save) {
  let picks = '', back = false, decision = ''
  function valid(s) {
    return typeof s === 'string' && /^[A-F]{0,3}$/.test(s) && new Set(s).size === s.length
  }
  if (save !== undefined) {
    const data = JSON.parse(save)
    assert.equal(data.id,id)
    assert.ok(valid(data.picks))
    assert.equal(typeof data.back,'boolean')
    picks = data.picks
    back = data.back
    assert.ok(!back || picks.includes("F"))
    decision = data.decision
  }
  const abc = () => [...picks].sort().join('') === 'ABC'
  function result(d) {
    if (!d) return '选牌'
    assert.ok(!back && picks.length === 3)
    if (d === '提交') return picks.includes('F') ? '无名' : abc() ? '转述' : '玛格丽特'
    assert.ok(abc() && ['照说','沉默'].includes(d))
    return d === '照说' ? '雪国' : '玛格丽特'
  }
  assert.equal(typeof decision,'string')
  result(decision)
  return {
    save: () => JSON.stringify({id,picks,back,decision}),
    view: () => ({picks,back,phase:result(decision),lines:[...picks].map(k=>cards[k]),
      replay:back ? ['哪块？','../../art-codex/cg/cg-peach-tin.png'] : []}),
    act(k) {
      if (back) {
        assert.equal(k,'返回')
        back=false
      } else if (decision) {
        assert.equal(result(decision),'转述')
        assert.ok(['照说','沉默'].includes(k))
        decision=k
      } else if (k==='翻面') {
        assert.ok(picks.includes('F'))
        back=true
      } else if (k==='提交') {
        result(k)
        decision=k
      } else {
        assert.ok(typeof k==='string' && k.length===1 && valid(k))
        const next=picks.includes(k) ? picks.replace(k,'') : picks+k
        assert.ok(valid(next))
        picks=next
      }
    }
  }
}

function verify() {
  const groups=new Set()
  let runs=0
  for (const a of Object.keys(cards)) for (const b of Object.keys(cards)) for (const c of Object.keys(cards)) {
    const order=a+b+c
    if (new Set(order).size!==3) continue
    groups.add([...order].sort().join(''))
    let game=altar()
    const reload=()=>{
      const before=game.view()
      game=altar(game.save())
      assert.deepEqual(game.view(),before)
    }
    for (const k of order) {game.act(k);reload()}
    if (order.includes('F')) {
      game.act('翻面');reload()
      assert.equal(game.view().replay[0],'哪块？')
      assert.throws(()=>game.act('提交'))
      game.act('返回')
      assert.equal(game.view().picks,order)
      game.act('F');reload()
      assert.throws(()=>game.act('提交'))
      game.act('F')
    }
    game.act('提交');reload()
    const expected=order.includes('F')?'无名':/[DE]/.test(order)?'玛格丽特':'转述'
    assert.equal(game.view().phase,expected)
    if (expected==='转述') {
      const checkpoint=game.save()
      for (const [choice,end] of [['照说','雪国'],['沉默','玛格丽特']]) {
        game=altar(checkpoint);game.act(choice);reload()
        assert.equal(game.view().phase,end)
      }
    }
    assert.throws(()=>game.act('A'))
    runs++
  }
  assert.equal(groups.size,20)
  assert.equal(runs,120)
  const base=JSON.parse(altar().save())
  for (const patch of [{id:'demo'},{picks:'AAC'},{picks:'ABCD'},{back:true},{picks:'ABF',decision:'照说'}])
    assert.throws(()=>altar(JSON.stringify({...base,...patch})))
  console.log(groups.size,'组',runs,'种顺序通过')
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [, ,order,choice]=process.argv
  if (!order) verify()
  else {
    const game=altar()
    for (const k of order) game.act(k)
    game.act('提交')
    if (choice) game.act(choice)
    const {lines,phase}=game.view()
    console.log(lines.join('\n'),phase)
    const story=readFileSync(new URL('04-把话带到.md',import.meta.url),'utf8')
    const part=(a,b)=>story.split(a)[1].split(b)[0]
    if (phase==='无名') console.log(readFileSync(new URL('02-墙上的钟.md',import.meta.url),'utf8').split('「藤井先生留着副联。').slice(-1).map(x=>'「藤井先生留着副联。'+x.replace('把公告折好，沿着原来的折痕','隔着夹克按了按内袋')).join(''))
    if (phase==='雪国'||phase==='转述'||choice==='沉默') console.log(part('### ABC｜一口气说完','【照说】'))
    if (phase==='雪国') console.log(part('【照说】','【沉默】'))
    if (choice==='沉默') console.log(part('【沉默】','【以下'))
    if (phase==='玛格丽特') console.log(choice?'':'「把手机借我一下。」',part('### 玛格丽特｜听筒','## 两次复读'))
  }
}
