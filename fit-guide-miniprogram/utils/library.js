const { toggleFavorite } = require('./favorites')

// Align the custom tab-page title with the native WeChat menu capsule.
function navigationMetrics() {
  const menu = wx.getMenuButtonBoundingClientRect && wx.getMenuButtonBoundingClientRect()
  if (!menu || !menu.height || !menu.top) return { navTop: 44, navHeight: 32, navBottom: 10 }
  return { navTop: menu.top, navHeight: menu.height, navBottom: 10 }
}

function card({ id, name, image, category, equipment, primaryMuscles, secondaryMuscles }) {
  return { id, name, image, category, equipment, primaryMuscles, secondaryMuscles,
    primaryMusclesText: primaryMuscles.join('、') }
}

const listActions = {
  openExercise(event) {
    wx.navigateTo({ url: '/pages/exercise/detail?id=' + encodeURIComponent(event.currentTarget.dataset.id) })
  },

  onImageError(event) {
    this.setData({ [`exercises[${event.currentTarget.dataset.index}].imageFailed`]: true })
  },

  toggleFavorite(event) {
    const index = event.currentTarget.dataset.index
    const item = this.data.exercises[index]
    if (!item) return
    try {
      const saved = toggleFavorite(item.id, item.saved)
      if (this.data.favoritesOnly) {
        this.setData({ exercises: this.data.exercises.filter(({ id }) => id !== item.id) })
      } else {
        this.setData({ [`exercises[${index}].saved`]: saved })
      }
      wx.showToast({ title: saved ? '已收藏' : '已取消收藏', icon: 'none' })
    } catch (error) {
      wx.showToast({ title: '收藏修改失败，请重试', icon: 'none' })
    }
  }
}

module.exports = { navigationMetrics, card, listActions }
