const storageKey = 'favoriteExerciseIds'
const exerciseIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validId(id) {
  return typeof id === 'string' && id.length <= 64 && exerciseIdPattern.test(id)
}

function getFavoriteIds() {
  const value = wx.getStorageSync(storageKey)
  if (value === '' || value == null) return []
  if (!Array.isArray(value)) throw new Error('本机收藏数据格式错误')
  return [...new Set(value.filter(validId))]
}

function toggleFavorite(id, isFavorite) {
  if (!validId(id)) throw new Error('动作 ID 无效')
  const ids = new Set(getFavoriteIds())
  if (isFavorite) ids.delete(id)
  else ids.add(id)
  wx.setStorageSync(storageKey, [...ids])
  return ids.has(id)
}

module.exports = { getFavoriteIds, toggleFavorite }
