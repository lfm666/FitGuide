const { getCatalog, getCategories, getEquipments } = require('../../utils/api')
const { filterExercises } = require('../../utils/exercises')
const { getFavoriteIds } = require('../../utils/favorites')
const { navigationMetrics, card, listActions } = require('../../utils/library')
const { resolveMedia } = require('../../utils/media')
const { shareAppMessage, shareTimeline, handleTimelineShare } = require('../../utils/share')

const batch = 24
const shortcuts = [
  { name: '胸部', icon: 'chest' }, { name: '背部', icon: 'back' },
  { name: '肩部', icon: 'shoulders' }, { name: '大腿', icon: 'legs' },
  { name: '核心', icon: 'core' }
]
const featured = ['0289', '0662', '0334', '0413', '0308', '0314', '0319']

Page({
  ...listActions,
  data: {
    shortcuts, categories: [], equipments: [], exercises: [], total: 0, query: '',
    activeCategory: '全部', activeEquipment: '全部器械',
    filtering: false, mediaReady: false, mediaFailed: false
  },

  onLoad(options) {
    if (handleTimelineShare(options, this)) return
    this.setData(navigationMetrics())
    return this.loadCatalog()
  },

  async loadCatalog() {
    this.setData({ mediaReady: false, mediaFailed: false })
    try {
      const catalog = getCatalog()
      const cards = await resolveMedia(catalog.exercises.map(card))
      const rank = new Map(featured.map((id, index) => [id, index]))
      const order = id => rank.has(id) ? rank.get(id) : featured.length
      this.cards = cards.sort((a, b) => order(a.id) - order(b.id))
      this.setData({
        categories: ['全部', ...getCategories()],
        equipments: ['全部器械', ...getEquipments()],
        disclaimer: catalog.disclaimer,
        mediaReady: true
      })
      this.applyFilters(this.data.query, this.data.activeCategory, this.data.activeEquipment)
    } catch (error) {
      console.error('动作库加载失败', error)
      this.setData({ mediaReady: true, mediaFailed: true })
    }
  },

  onShow() {
    if (this.results) this.showCards(this.data.exercises.length)
  },

  showCards(limit, append = false) {
    let saved = new Set()
    try {
      saved = new Set(getFavoriteIds())
    } catch (error) {
      wx.showToast({ title: '本机收藏读取失败', icon: 'none' })
    }
    const start = append ? this.data.exercises.length : 0
    const cards = this.results.slice(start, limit).map(({ id, name, equipment, primaryMusclesText, image }) =>
      ({ id, name, equipment, primaryMusclesText, image, saved: saved.has(id) }))
    if (!append) {
      this.setData({ exercises: cards })
      return
    }
    const patch = {}
    cards.forEach((item, index) => { patch[`exercises[${start + index}]`] = item })
    this.setData(patch)
  },

  onReachBottom() {
    if (this.data.exercises.length < this.data.total) this.showCards(this.data.exercises.length + batch, true)
  },

  onSearchInput(event) {
    this.applyFilters(event.detail.value, this.data.activeCategory, this.data.activeEquipment)
  },

  onCategoryTap(event) {
    const category = event.currentTarget.dataset.category
    this.applyFilters(this.data.query, category === this.data.activeCategory ? '全部' : category, this.data.activeEquipment)
  },

  openFilters() {
    this.setData({ filtering: true, draftCategory: this.data.activeCategory,
      draftEquipment: this.data.activeEquipment, count: this.data.total })
  },

  changeFilter(event) {
    const { category, equipment, reset } = event.currentTarget.dataset
    const draftCategory = reset ? '全部' : category || this.data.draftCategory
    const draftEquipment = reset ? '全部器械' : equipment || this.data.draftEquipment
    const count = filterExercises(this.cards || [], this.data.query, draftCategory, draftEquipment).length
    this.setData({ draftCategory, draftEquipment, count })
  },

  closeFilters() {
    this.setData({ filtering: false })
  },

  confirmFilters() {
    this.applyFilters(this.data.query, this.data.draftCategory, this.data.draftEquipment)
  },

  applyFilters(query, category, equipment) {
    this.results = filterExercises(this.cards || [], query, category, equipment)
    this.setData({ query, activeCategory: category, activeEquipment: equipment,
      filtering: false, total: this.results.length })
    this.showCards(batch)
  },

  clearFilters() {
    this.applyFilters('', '全部', '全部器械')
  },

  onShareAppMessage: shareAppMessage,
  onShareTimeline: shareTimeline
})
