import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { reviewedSteps } from './reviewed-steps.mjs'

const require = createRequire(import.meta.url)
const source = require('../data/exercises.json')
const names = require('../data/exercise-names.zh.json')
const catalog = require('../data/exercises-zh.json')
assert.deepEqual(catalog, require('../../../fit-guide-miniprogram/data/exercises.js'), '请使用 --sync 同步小程序数据')

const byId = new Map(catalog.exercises.map((item) => [item.id, item]))
assert.equal(byId.size, source.length)
for (const id of Object.keys(reviewedSteps)) assert.ok(byId.has(id), '失效的步骤校订 ID ' + id)
for (const item of source) {
  const result = byId.get(item.id)
  assert.ok(result, item.id)
  if (names[item.id]) {
    assert.equal(names[item.id].en, item.name)
    assert.equal(result.name, names[item.id].zh)
  }
  assert.match(result.name, /\p{Script=Han}/u)
  assert.ok(result.steps.length > 0)
  for (const text of [result.name, ...result.steps]) {
    assert.ok(text.trim(), item.id)
    assert.doesNotMatch(text, /9\d{5}|管理费用|纬度下拉|松开杠铃|电缆|重复所需的重复次数|肱肱|握握住|陷阱杆/, item.id)
  }
  for (const [url, path] of [[result.image, item.image], [result.gif, item.gif_url]]) {
    assert.equal(new URL(url).protocol, 'https:')
    assert.equal(new URL(url).pathname, '/exercises-dataset/' + path)
  }
}
assert.equal(byId.get('0069').name, '杠铃过顶深蹲')
assert.equal(byId.get('2330').name, '绳索全程高位下拉')
assert.match(byId.get('0339').steps[0], /俯卧/)
assert.equal(byId.get('1714').primaryMuscles[0], '股四头肌')
assert.match(byId.get('0118').steps.join(''), /掌心向上/)
assert.match(byId.get('0313').steps.join(''), /掌心(?:始终)?相对/)
console.log(`中文动作与小程序数据一致，共 ${source.length} 条，单独校订步骤 ${Object.keys(reviewedSteps).length} 条`)
