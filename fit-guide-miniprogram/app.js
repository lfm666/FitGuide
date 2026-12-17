App({
  globalData: { scene: 0 },

  onLaunch(options) {
    this.globalData.scene = options.scene
  },

  onShow(options) {
    this.globalData.scene = options.scene
  }
})
