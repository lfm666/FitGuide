const assert = require('node:assert/strict')
const { getFavoriteIds, toggleFavorite } = require('../utils/favorites')
const exercise = require('../data/exercises').exercises[0]
const storage = {}
const toasts = []
let page
global.Page = (config) => { page = config }
global.wx = {
  getStorageSync: (key) => storage[key],
  setStorageSync: (key, value) => { storage[key] = value },
  showToast: ({ title }) => toasts.push(title),
  setNavigationBarTitle() {}
}

function context() {
  return { data: {}, setData(patch) { Object.assign(this.data, patch) } }
}

async function main() {
  assert.deepEqual(getFavoriteIds(), [])
  storage.favoriteExerciseIds = [exercise.id, exercise.id, 'INVALID_ID']
  storage.favoriteMigrationV1 = true
  assert.deepEqual(getFavoriteIds(), [exercise.id])
  assert.equal(toggleFavorite(exercise.id, true), false)
  assert.deepEqual(storage.favoriteExerciseIds, [])
  assert.equal(toggleFavorite(exercise.id, false), true)
  assert.throws(() => toggleFavorite('', false))

  require('../pages/favorites/favorites')
  const favorites = page
  const list = context()
  await favorites.onShow.call(list)
  assert.deepEqual(list.data.exercises.map(({ id }) => id), [exercise.id])

  require('../pages/exercise/detail')
  const detail = { ...context(), exerciseId: exercise.id }
  await page.loadExercise.call(detail)
  assert.equal(detail.data.isFavorite, true)
  assert.equal(detail.data.gifSrc, exercise.gif)
  await page.toggleFavorite.call(detail)
  assert.equal(detail.data.isFavorite, false)
  await favorites.onShow.call(list)
  assert.deepEqual(list.data.exercises, [])

  wx.setStorageSync = () => { throw new Error('storage full') }
  await page.toggleFavorite.call(detail)
  assert.equal(detail.data.isFavorite, false)
  assert.equal(detail.data.favoritePending, false)
  assert.equal(toasts.at(-1), '收藏失败，请重试')
  wx.getStorageSync = () => { throw new Error('read error') }
  await page.loadExercise.call(detail)
  assert.equal(detail.data.exercise.id, exercise.id)
  assert.equal(detail.data.loadFailed, false)
  assert.equal(toasts.at(-1), '本机收藏读取失败')
  console.log('本机收藏、旧缓存、详情和读写异常检查通过')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
