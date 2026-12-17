const { getExercise, getTrainingPlans, createTrainingPlan, updateTrainingPlan } = require('../../utils/api')
const { getFavoriteIds, toggleFavorite: toggleStoredFavorite } = require('../../utils/favorites')
const { resolveMedia } = require('../../utils/media')
const { shareAppMessage, shareTimeline, handleTimelineShare } = require('../../utils/share')

Page({
  data: {
    exercise: null,
    disclaimer: '',
    gifSrc: '',
    gifLoaded: false,
    gifFailed: false,
    staticMode: false,
    muscles: false,
    adding: false,
    orders: ['排在最后', '排在第一项'],
    isFavorite: false,
    favoritePending: false,
    notFound: false,
    loading: true,
    loadFailed: false
  },

  async onLoad(options) {
    if (handleTimelineShare(options, this)) return
    this.exerciseId = options.id
    this.setData({ inWorkout: options.from === 'workout' })
    await this.loadExercise()
  },

  async loadExercise() {
    this.setData({
      exercise: null,
      gifSrc: '',
      gifLoaded: false,
      gifFailed: false,
      favoritePending: false,
      notFound: false,
      loading: true,
      loadFailed: false
    })

    try {
      const { disclaimer, exercise } = getExercise(this.exerciseId)
      this.sourceExercise = exercise
      try {
        this.setData({ isFavorite: getFavoriteIds().includes(exercise.id) })
      } catch (error) {
        this.setData({ isFavorite: false })
        wx.showToast({ title: '本机收藏读取失败', icon: 'none' })
      }
      wx.setNavigationBarTitle({ title: '动作详情' })

      const [resolvedExercise] = await resolveMedia([exercise], ['image', 'gif'])
      this.setData({
        exercise: resolvedExercise,
        disclaimer,
        gifSrc: resolvedExercise.gif,
        loading: false
      })
    } catch (error) {
      if (error.code === 'EXERCISE_NOT_FOUND' || error.code === 'INVALID_EXERCISE_ID') {
        this.setData({ notFound: true, loading: false })
        return
      }
      console.error('动作详情加载失败', error)
      this.setData({ loadFailed: true, loading: false })
    }
  },

  retryLoad() {
    this.loadExercise()
  },

  async toggleFavorite() {
    if (this.data.favoritePending || !this.data.exercise) return
    this.setData({ favoritePending: true })
    try {
      const isFavorite = await toggleStoredFavorite(
        this.data.exercise.id,
        this.data.isFavorite
      )
      this.setData({ isFavorite })
      wx.showToast({ title: isFavorite ? '已收藏' : '已取消收藏', icon: 'none' })
    } catch (error) {
      wx.showToast({ title: '收藏失败，请重试', icon: 'none' })
    } finally {
      this.setData({ favoritePending: false })
    }
  },

  onGifLoad() {
    this.setData({ gifLoaded: true, gifFailed: false })
  },

  toggleMedia() {
    this.setData({ staticMode: !this.data.staticMode, gifLoaded: false })
  },

  switchTab(event) {
    this.setData({ muscles: event.currentTarget.dataset.tab === 'muscles' })
  },

  returnToWorkout() {
    wx.navigateBack()
  },

  openAdd() {
    try {
      this.plans = getTrainingPlans()
      const labels = this.plans.map(plan => plan.name + ' · ' + plan.exercises.length + ' 个动作')
      if (labels.length < 50) labels.push('＋ 新建计划')
      const pages = getCurrentPages()
      const parent = pages[pages.length - 2]
      const index = this.plans.findIndex(plan => parent && plan.id === parent.planId)
      this.setData({ adding: true, planLabels: labels, newName: '', order: 0 })
      this.selectPlan(Math.max(index, 0))
    } catch (error) {
      wx.showToast({ title: '本机计划读取失败', icon: 'none' })
    }
  },

  closeAdd() {
    this.setData({ adding: false })
  },

  onPlanChange(event) {
    this.selectPlan(Number(event.detail.value))
  },

  selectPlan(index) {
    const plan = this.plans[index]
    const item = plan && plan.exercises.find(e => e.exerciseId === this.exerciseId)
    this.setData({ planIndex: index, creating: !plan, included: !!item, sets: item ? item.setCount : 3 })
  },

  onNameInput(event) {
    this.setData({ newName: event.detail.value })
  },

  onOrderChange(event) {
    this.setData({ order: Number(event.detail.value) })
  },

  changeSets(event) {
    this.setData({ sets: Math.max(1, Math.min(99, this.data.sets + Number(event.currentTarget.dataset.delta))) })
  },

  saveToPlan() {
    if (!this.data.adding) return
    const { planIndex, newName, sets, order } = this.data
    const plan = this.plans[planIndex]
    const item = { exerciseId: this.exerciseId, setCount: sets }
    try {
      let saved
      if (plan) {
        const exercises = plan.exercises.slice()
        const index = exercises.findIndex(e => e.exerciseId === this.exerciseId)
        if (index >= 0) exercises[index] = item
        else if (order === 1) exercises.unshift(item)
        else exercises.push(item)
        saved = updateTrainingPlan(plan.id, { name: plan.name, exercises })
      } else {
        saved = createTrainingPlan({ name: newName, exercises: [item] })
      }
      this.closeAdd()
      const pages = getCurrentPages()
      const parent = pages[pages.length - 2]
      if (parent && parent.planId === saved.id) wx.navigateBack()
      else wx.redirectTo({ url: '/pages/plan/detail?id=' + encodeURIComponent(saved.id) })
    } catch (error) {
      wx.showToast({ title: error.message || '保存失败，请重试', icon: 'none' })
    }
  },

  onGifError() {
    if (this.data.staticMode) return
    this.setData({ gifLoaded: false, gifFailed: true })
  },

  async retryGif() {
    try {
      const [resolvedExercise] = await resolveMedia([this.sourceExercise], ['gif'])
      this.setData({
        gifSrc: `${resolvedExercise.gif}${resolvedExercise.gif.includes('?') ? '&' : '?'}retry=${Date.now()}`,
        gifLoaded: false,
        gifFailed: false
      })
    } catch (error) {
      console.error('动作 GIF 重试失败', error)
      this.setData({ gifLoaded: false, gifFailed: true })
    }
  },

  goHome() {
    wx.reLaunch({ url: '/pages/index/index' })
  },

  onShareAppMessage: shareAppMessage,
  onShareTimeline: shareTimeline
})
