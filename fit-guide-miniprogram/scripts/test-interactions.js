const assert = require('node:assert/strict')
const api = require('../utils/api')
const { hasWorkout } = require('../utils/workout')
const storage = {}
const tap = dataset => ({ currentTarget: { dataset } })
const input = value => ({ detail: { value } })

global.wx = {
  getMenuButtonBoundingClientRect: () => ({ top: 42, height: 32 }),
  getStorageSync: key => storage[key],
  setStorageSync(key, value) { storage[key] = JSON.parse(JSON.stringify(value)) },
  showToast() {},
  setNavigationBarTitle() {},
  pageScrollTo() {},
  redirectTo() {}
}
global.getCurrentPages = () => []

const definitions = {}
function page(path) {
  global.Page = config => { definitions[path] = config }
  require('../pages/' + path)
  const config = definitions[path]
  return {
    ...config,
    data: JSON.parse(JSON.stringify(config.data)),
    setData(patch) {
      for (const [key, value] of Object.entries(patch)) {
        const parts = key.replace(/\[(\d+)\]/g, '.$1').split('.')
        const field = parts.pop()
        const target = parts.reduce((object, part) => object[part], this.data)
        target[field] = value
      }
    }
  }
}

async function main(){
  const library = page('index/index')
  await library.onLoad({})
  assert.equal(library.data.total, api.getCatalog().exercises.length)
  const initial = library.data.exercises.length
  assert.ok(initial < library.data.total)
  library.onReachBottom()
  assert.equal(library.data.exercises.length, 2 * initial)
  library.openFilters()
  library.changeFilter(tap({ category: '胸部' }))
  library.changeFilter(tap({ equipment: '哑铃' }))
  const filteredCount = library.data.count
  assert.ok(filteredCount > 0)
  library.closeFilters()
  assert.equal(library.data.activeCategory, '全部')
  library.openFilters()
  library.changeFilter(tap({ category: '胸部', equipment: '哑铃' }))
  library.confirmFilters()
  assert.equal(library.data.total, filteredCount)
  library.onSearchInput(input('哑铃卧推'))
  const exercise = library.data.exercises[0]
  assert.equal(exercise.id, '0289')
  library.toggleFavorite(tap({ index: 0 }))
  assert.equal(library.data.exercises[0].saved, true)

  const favorites = page('favorites/favorites')
  await favorites.onShow()
  favorites.toggleFavorite(tap({ index: 0 }))
  library.onShow()
  assert.equal(library.data.exercises[0].saved, false)

  const detail = page('exercise/detail')
  await detail.onLoad({ id: exercise.id })
  detail.toggleMedia()
  assert.equal(detail.data.staticMode, true)
  detail.openAdd()
  assert.equal(detail.data.creating, true)
  detail.onNameInput(input('上肢训练'))
  detail.saveToPlan()
  const plan = api.getTrainingPlans()[0]
  assert.equal(plan.exercises[0].setCount, 3)
  detail.openAdd()
  assert.equal(detail.data.included, true)
  detail.changeSets(tap({ delta: -1 }))
  detail.saveToPlan()
  assert.deepEqual(api.getTrainingPlans()[0].exercises, [{ exerciseId: exercise.id, setCount: 2 }])

  await detail.onLoad({ id: '0308' })
  detail.openAdd()
  detail.onOrderChange(input(1))
  detail.saveToPlan()
  assert.deepEqual(api.getTrainingPlans()[0].exercises.map(item => item.exerciseId), ['0308', '0289'])
  const overview = page('plan/detail')
  await overview.onLoad({ id: plan.id })
  overview.updateCount({ ...tap({ index: 0 }), ...input(0) })
  assert.equal(overview.data.plan.totalSetCount, 3)
  assert.equal(api.getTrainingPlans()[0].exercises[0].setCount, 1)

  const workout = page('workout/workout')
  workout.onLoad({ id: plan.id })
  workout.onShow()
  assert.equal(workout.data.set, '01')
  workout.onInput({ ...tap({ key: 'reps' }), ...input('0') })
  workout.complete()
  assert.equal(workout.data.completed, 0)
  workout.onInput({ ...tap({ key: 'reps' }), ...input('12') })
  workout.onInput({ ...tap({ key: 'weight' }), ...input('8.25') })
  workout.complete()
  workout.complete()
  assert.equal(workout.data.resting, true)
  assert.equal(workout.data.completed, 1)
  assert.equal(workout.data.item.exerciseId, '0289')
  assert.equal(workout.data.weight, '')
  const until = workout.session.restUntil
  workout.changeTime(tap({ seconds: 15 }))
  assert.equal(workout.session.restUntil, until + 15000)
  workout.onHide()
  workout.session.restUntil = Date.now() - 1000
  workout.onShow()
  assert.equal(workout.data.resting, false)
  workout.undo()
  assert.equal(workout.data.item.exerciseId, '0308')
  assert.equal(workout.data.weight, '8.25')
  workout.complete()
  workout.onUnload()

  const resume = page('workout/workout')
  resume.onLoad({ id: plan.id })
  resume.onShow()
  assert.equal(resume.data.completed, 1)
  assert.equal(resume.data.resting, true)
  resume.skip()
  resume.complete()
  resume.skip()
  resume.complete()
  assert.equal(resume.data.done, true)
  assert.equal(resume.data.summary[0].text, '8.25 kg × 12 次')
  resume.undo()
  assert.equal(resume.data.done, false)
  assert.equal(resume.data.set, '02')
  resume.complete()
  resume.onUnload()
  assert.equal(hasWorkout(plan), false)
  assert.deepEqual(Object.keys(storage).sort(), ['favoriteExerciseIds', 'trainingPlans'])
  console.log('筛选、分页收藏、快捷加计划、组数修改与逐组训练检查通过')
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
