const assert = require('node:assert/strict')
const catalog = require('../data/exercises')
const { resolveMedia } = require('../utils/media')
const api = require('../utils/api')

const storage = new Map()
global.wx = {
  getStorageSync: (key) => storage.get(key) || '',
  setStorageSync: (key, value) => storage.set(key, JSON.parse(JSON.stringify(value)))
}
let app
global.App = (config) => { app = config }
require('../app')

async function main() {
  app.onLaunch({ scene: 1001 })
  assert.equal(app.globalData.scene, 1001)
  assert.equal(api.getCatalog(), catalog)
  assert.deepEqual(api.getCategories(), [...new Set(catalog.exercises.map(({ category }) => category))])
  assert.deepEqual(api.getEquipments(), [...new Set(catalog.exercises.map(({ equipment }) => equipment))])
  const first = catalog.exercises[0]
  assert.equal(api.getExercise(first.id).exercise, first)
  assert.throws(() => api.getExercise('missing-exercise'), { code: 'EXERCISE_NOT_FOUND' })
  assert.throws(() => api.getExercise(''), { code: 'INVALID_EXERCISE_ID' })
  assert.deepEqual(await resolveMedia(catalog.exercises, ['image', 'gif']), catalog.exercises)

  const payload = { name: '推日', exercises: [{ exerciseId: first.id, setCount: 3 }] }
  assert.deepEqual(api.getTrainingPlans(), [])
  const a = api.createTrainingPlan(payload)
  const b = api.createTrainingPlan({ ...payload, name: '拉日' })
  assert.notEqual(a.id, b.id)
  assert.deepEqual(api.getTrainingPlans(), [b, a])
  const updated = api.updateTrainingPlan(a.id, { ...payload, name: '  胸部  ' })
  assert.equal(updated.name, '胸部')
  assert.equal(updated.id, a.id)
  delete require.cache[require.resolve('../utils/api')]
  assert.deepEqual(require('../utils/api').getTrainingPlans(), [updated, b])
  assert.throws(() => api.updateTrainingPlan('missing', payload), /不存在/)
  assert.throws(() => api.createTrainingPlan({ ...payload, name: ' ' }))
  assert.throws(() => api.createTrainingPlan({ ...payload, exercises: [] }))
  assert.throws(() => api.createTrainingPlan({ ...payload, exercises: [...payload.exercises, ...payload.exercises] }))
  assert.throws(() => api.createTrainingPlan({ ...payload, exercises: [{ exerciseId: first.id, setCount: 100 }] }))
  api.deleteTrainingPlan(b.id)
  assert.deepEqual(api.getTrainingPlans(), [updated])
  for (let i = 1; i < 50; i++) api.createTrainingPlan(payload)
  assert.throws(() => api.createTrainingPlan(payload), /最多/)
  storage.set('trainingPlans', 'broken')
  assert.throws(() => api.createTrainingPlan(payload), /格式/)
  assert.equal(storage.get('trainingPlans'), 'broken')
  console.log('无云 API 启动、动作目录、媒体直链和本机训练计划检查通过')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
