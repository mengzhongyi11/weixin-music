/**
 * AudioManager — 全局唯一音频管理器
 * 封装 InnerAudioContext 生命周期，统一管理回调注册/清理
 */
const app = getApp()

class AudioManager {
  static instance = null

  static getInstance() {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager()
    }
    return AudioManager.instance
  }

  constructor() {
    this.ctx = null
    this._timeUpdateFns = []
    this._endedFn = null
    this._errorFn = null
    this._onCanplayFn = null
    this._currentSrc = ''
    this._duration = 0
  }

  /**
   * 播放新音频，销毁旧实例并创建新 InnerAudioContext
   * @param {string} src  音频 URL
   * @returns {Promise<void>}  音频就绪时 resolve
   */
  play(src) {
    return new Promise((resolve) => {
      this._destroyContext()

      const ctx = wx.createInnerAudioContext()
      ctx.src = src
      ctx.play()

      ctx.onCanplay(() => {
        this._duration = ctx.duration
        app.globalData.duration = ctx.duration
        if (this._onCanplayFn) this._onCanplayFn()
        resolve()
      })

      ctx.onTimeUpdate(() => {
        const t = ctx.currentTime
        for (let i = 0; i < this._timeUpdateFns.length; i++) {
          this._timeUpdateFns[i](t)
        }
      })

      ctx.onEnded(() => {
        if (this._endedFn) this._endedFn()
      })

      ctx.onError((err) => {
        console.error('AudioManager error:', err)
        if (this._errorFn) this._errorFn(err)
        resolve() // 失败也 resolve 避免卡死
      })

      this.ctx = ctx
      this._currentSrc = src
      app.globalData.audioContext = ctx
    })
  }

  pause() {
    if (this.ctx) {
      this.ctx.pause()
    }
  }

  resume() {
    if (this.ctx) {
      this.ctx.play()
    }
  }

  seek(time) {
    if (this.ctx) {
      this.ctx.seek(time)
    }
  }

  /**
   * 完全销毁音频上下文，清理所有回调（删除歌单时调用）
   */
  destroy() {
    this._destroyContext()
    this._clearCallbacks()
    this._currentSrc = ''
    this._duration = 0
    app.globalData.audioContext = null
    app.globalData.songData = null
    app.globalData.second = false
  }

  /** safeDestroyAudio 的正式实现 */
  safeDestroy() {
    this.destroy()
  }

  // ── 回调注册 ──

  addTimeUpdateCallback(fn) {
    this._timeUpdateFns.push(fn)
  }

  removeTimeUpdateCallback(fn) {
    const idx = this._timeUpdateFns.indexOf(fn)
    if (idx !== -1) this._timeUpdateFns.splice(idx, 1)
  }

  clearTimeUpdateCallbacks() {
    this._timeUpdateFns = []
  }

  setEndedCallback(fn) {
    this._endedFn = fn
  }

  clearEndedCallback() {
    this._endedFn = null
  }

  setErrorCallback(fn) {
    this._errorFn = fn
  }

  setOnCanplayCallback(fn) {
    this._onCanplayFn = fn
  }

  // ── 访问器 ──

  get currentTime() {
    return this.ctx ? this.ctx.currentTime : 0
  }

  get duration() {
    return this._duration
  }

  get currentSrc() {
    return this._currentSrc
  }

  getState() {
    return {
      currentSrc: this._currentSrc,
      duration: this._duration,
      currentTime: this.currentTime,
    }
  }

  // ── 内部 ──

  _destroyContext() {
    if (this.ctx) {
      this.ctx.offTimeUpdate()
      this.ctx.offEnded()
      this.ctx.offError()
      this.ctx.destroy()
      this.ctx = null
    }
  }

  _clearCallbacks() {
    this._timeUpdateFns = []
    this._endedFn = null
    this._errorFn = null
    this._onCanplayFn = null
  }
}

export default AudioManager
