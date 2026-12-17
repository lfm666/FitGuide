const { startWorkout, discardWorkout, cursor, completeSet, undoSet } = require('../../utils/workout')
const { shareAppMessage, shareTimeline, handleTimelineShare } = require('../../utils/share')

const pad = value => String(value).padStart(2, '0')

function describe(record) {
  const parts = []
  if (record.weight !== '') parts.push(record.weight + ' kg')
  if (record.reps !== '') parts.push(record.reps + ' 次')
  return parts.join(' × ') || '已完成'
}

Page({
  data: { ready: false, error: '', resting: false, done: false },

  onLoad(options) {
    if (handleTimelineShare(options, this)) return
    try {
      this.session = startWorkout(options.id)
      wx.setNavigationBarTitle({ title: this.session.name })
    } catch (error) {
      this.setData({ error: '无法开始训练，请检查计划和失效动作' })
    }
  },

  onShow() {
    if (this.session) this.refresh()
  },

  onHide() {
    clearTimeout(this.timer)
  },

  onUnload() {
    clearTimeout(this.timer)
    if (this.session && !cursor(this.session)) discardWorkout(this.session.id)
  },

  refresh() {
    clearTimeout(this.timer)
    const session = this.session
    const current = cursor(session)
    const { logs, items } = session
    if (!current) {
      const summary = items.map((item, index) => ({
        ...item, text: logs.filter(log => log.index === index).map(describe).join('　')
      }))
      this.setData({ ready: true, done: true, resting: false, completed: logs.length, summary })
      return
    }
    const { index, set, item } = current
    const last = logs[logs.length - 1]
    this.setData({
      ready: true, done: false, item, index, set: pad(set), sets: pad(item.setCount),
      next: items[index + 1] ? items[index + 1].name : '',
      steps: items.map(({ exerciseId }) => exerciseId),
      completed: logs.length,
      last: last ? items[last.index].name + ' · 第 ' + last.set + ' 组' : '',
      lastText: last ? describe(last) : '',
      weight: session.weight, reps: session.reps
    })
    this.tick()
  },

  tick() {
    clearTimeout(this.timer)
    const left = Math.ceil((this.session.restUntil - Date.now()) / 1000)
    if (left <= 0) {
      this.session.restUntil = 0
      this.setData({ resting: false })
      return
    }
    this.setData({ resting: true, clock: pad(Math.floor(left / 60)) + ':' + pad(left % 60) })
    this.timer = setTimeout(() => this.tick(), 1000)
  },

  changeTime(event) {
    this.session.restUntil = Math.min(Date.now() + 3599000,
      this.session.restUntil + Number(event.currentTarget.dataset.seconds) * 1000)
    this.tick()
  },

  skip() {
    this.session.restUntil = 0
    this.tick()
  },

  onInput(event) {
    const key = event.currentTarget.dataset.key
    this.session[key] = event.detail.value
    this.setData({ [key]: event.detail.value })
  },

  adjust(event) {
    const { key, delta } = event.currentTarget.dataset
    const weight = key === 'weight'
    const previous = Number(this.session[key]) || 0
    const next = Math.min(weight ? 999.99 : 999, previous + Number(delta) * (weight ? 0.5 : 1))
    const value = next <= 0 ? '' : String(Math.round(next * 100) / 100)
    this.session[key] = value
    this.setData({ [key]: value })
  },

  complete() {
    if (this.data.resting || this.data.done) return
    try {
      completeSet(this.session, Date.now())
      this.refresh()
      wx.pageScrollTo({ scrollTop: 0, duration: 0 })
    } catch (error) {
      wx.showToast({ title: error.message, icon: 'none' })
    }
  },

  undo() {
    undoSet(this.session)
    this.refresh()
    wx.pageScrollTo({ scrollTop: 0, duration: 0 })
  },

  demo() {
    wx.navigateTo({ url: '/pages/exercise/detail?from=workout&id=' + encodeURIComponent(this.data.item.exerciseId) })
  },

  quit() {
    wx.showModal({
      title: '结束本次训练？',
      content: '将清除本次进度，原计划会保留。',
      confirmText: '结束训练',
      success: ({ confirm }) => {
        if (confirm) {
          discardWorkout(this.session.id)
          this.back()
        }
      }
    })
  },

  back() {
    if (getCurrentPages().length > 1) wx.navigateBack()
    else wx.switchTab({ url: '/pages/plans/plans' })
  },

  onShareAppMessage: shareAppMessage,
  onShareTimeline: shareTimeline
})
