const { navigationMetrics, listActions, card } = require('../../utils/library')
const { getCatalog } = require('../../utils/api')
const { getFavoriteIds } = require('../../utils/favorites')
const { resolveMedia } = require('../../utils/media')
const { shareAppMessage, shareTimeline, handleTimelineShare } = require('../../utils/share')

Page({
  ...listActions,
  data: {
    favoritesOnly: true,
    exercises: [],
    mediaReady: false,
    mediaFailed: false
  },

  onLoad(options) {
    this.timelineShare = handleTimelineShare(options, this)
    if (!this.timelineShare) this.setData(navigationMetrics())
  },

  async onShow() {
    if (this.timelineShare) return
    this.setData({ exercises: [], mediaReady: false, mediaFailed: false })

    try {
      const favoriteIds = await getFavoriteIds()
      if (!favoriteIds.length) {
        this.setData({ mediaReady: true })
        return
      }
      const { exercises } = await getCatalog()
      const byId = new Map(exercises.map(item => [item.id, item]))
      const favoriteCards = favoriteIds.reverse().map(id => byId.get(id)).filter(Boolean)
        .map(item => ({ ...card(item), saved: true }))
      this.setData({
        exercises: await resolveMedia(favoriteCards),
        mediaReady: true
      })
    } catch (error) {
      console.error('收藏加载失败', error)
      this.setData({ mediaReady: true, mediaFailed: true })
    }
  },

  retryLoad() {
    this.onShow()
  },

  goLibrary() {
    wx.switchTab({ url: '/pages/index/index' })
  },

  onShareAppMessage: shareAppMessage,
  onShareTimeline: shareTimeline
})
