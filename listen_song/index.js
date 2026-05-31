// listen_song/index.js
const app = getApp();
let a = 0
import {
  ajax,
  fetchData,
  fetchLyrics
} from "../utils/index.js"
import AudioManager from "../utils/audioManager.js"
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    show1: String,
    hide: Boolean,
    bottom: Boolean,
  },

  /**
   * 组件的初始数据
   */
  data: {
    value: 0,
    pull: '',
    float: 'Hide',
    idx: 0,
    count: 0,
    show: false,
    oldData: [],
    showlist: [],
    data: {},
    Show: '1',
    storage: '1',
    storage: '1',
    display: '0',
    NOlogin: true
  },

  attached() {
    const token = wx.getStorageSync('token')
    if (token) {
      this.setData({
        NOlogin: false
      })
    }
  },

  ready() {
    const msg = app.globalData.msg
    console.log(msg)
    if (msg) {
      if (msg === '取消成功') {
        this.setData({
          [`data.count`]: 0
        })
      } else {
        this.setData({
          [`data.count`]: 1
        })
      }
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    onPull() {
      if (a % 2 === 0) {
        this.setData({
          pull: 'show',
          float: ''
        })
      } else if (a % 2 === 1) {
        this.setData({
          pull: 'hide',
          float: 'Hide'
        })
      }
      a++
      console.log(a)
    },

    handleInset(e) {
      const data = e.detail
      console.log(data)
      this.showSong(data)
    },

    strat(item, toSong) {
      if (item !== ' ') {
        this.showSong(item, toSong)
      }
    },

    toSong() {
      console.log(this.data.data)
      const am = AudioManager.getInstance()
      if (this.data.idx === 1 && am.duration > 0) {
        app.globalData.songData = this.data.data;
        app.globalData.duration = am.duration;
        wx.navigateTo({
          url: '/pages/song/song'
        })
      }
    },

    Inset(e) {
      console.log(this.data.showlist)
      var index = e.currentTarget.dataset.index
      var data = this.data.showlist[index]
      this.triggerEvent('Inset', data)
    },

    Storage(e) {
      var oldData = wx.getStorageSync('data')
      if (oldData !== ' ') {
        if (!Array.isArray(oldData)) {
          oldData = []
        }
        const exists = oldData.some(item =>
          item.name === e.name &&
          item.id === e.id
        )
        console.log(oldData)
        if (exists === false) {
          var newData = oldData
          newData.push(e)
          console.log(newData)
          wx.setStorageSync('data', newData)
        }
      }
    },

    _registerProgressCb() {
      const am = AudioManager.getInstance()
      if (this._boundProgressUpdate) {
        am.removeTimeUpdateCallback(this._boundProgressUpdate)
      }
      this._boundProgressUpdate = (currentTime) => {
        const seconds = am.duration
        if (seconds > 0) {
          this.setData({ value: currentTime / seconds * 100 })
        }
      }
      am.addTimeUpdateCallback(this._boundProgressUpdate)
    },

    _registerEndedCb(toSong) {
      if (toSong === true) return
      const am = AudioManager.getInstance()
      am.setEndedCallback(() => {
        this.setData({ count: 1, song: '' })
        am.safeDestroy()
        const Data = wx.getStorageSync('data')
        const idx = Data.findIndex(item => item.id === this.data.data.id)
        if (Data[idx + 1]) {
          app.globalData.second = false
          app.globalData.songData = Data[idx + 1]
          this.showSong(Data[idx + 1])
        }
      })
    },

    async showSong(e, toSong) {
      if (this._isBusy) return
      this._isBusy = true
      try {
        console.log(e)
        const songData = app.globalData.songData;
        if (songData === null || songData === this.data.data) return
        if (e === undefined || e === this.data.data) return
        const am = AudioManager.getInstance()
        const second = app.globalData.second
        if (second === true) {
          app.globalData.second = false
          this.setData({
            idx: 1,
            data: e,
            song: 'show'
          })
          this._registerProgressCb()
          return
        }
        this.Storage(e)
        this.setData({
          idx: 1,
          data: e,
          song: 'show'
        })
        var id = e.id
        var audioSrc = `https://music.163.com/song/media/outer/url?id=${id}.mp3`
        await am.play(audioSrc)
        this._registerProgressCb()
        this._registerEndedCb(toSong)
        am.setErrorCallback((err) => {
          console.error('音频加载失败', err)
        })
        if (toSong === true) {
          this.toSong()
        }
      } finally {
        this._isBusy = false
      }
    },

    destroy() {
      AudioManager.getInstance().destroy();
    },

    stopSong() {
      AudioManager.getInstance().pause();
      this.setData({
        count: 1,
        song: ''
      })
      console.log(this.data.count)
    },

    playSong() {
      AudioManager.getInstance().resume();
      this.setData({
        count: 0,
        song: 'show'
      })
      console.log(this.data.count)
    },

    showList() {
      this.triggerEvent('eventList')
    },

    handNext() {
      var Data = wx.getStorageSync('data')
      var idx = Data.findIndex(item => item.id === this.data.data.id)
      if (Data[idx + 1] !== undefined) {
        app.globalData.second = false
        app.globalData.songData = Data[idx + 1]
        this.showSong(Data[idx + 1])
      }
      if (Data[idx + 1] === undefined) {
        app.globalData.second = false
        app.globalData.songData = Data[0]
        this.showSong(Data[0])
      }
    },

    onHeart(e) {
      if (this._heartBusy) return
      this._heartBusy = true
      const url = '/red/addData'
      const method = 'POST'
      const name = 'song'
      if (this.data.display !== '1') {
        var data = e.currentTarget.dataset.item
        const count = 1
        data.count = count
        console.log(data)
        ajax(url, method, {
          data,
          name,
        }).then((res) => {
          console.log(res)
          wx.showLoading({
            title: res.data.message,
          })
          setTimeout(function () {
            wx.hideLoading();
          }, 700)
          if (res.data.message === '取消成功') {
            this.setData({
              [`data.count`]: 0
            })
            var Data = wx.getStorageSync('data')
            const count1 = 0
            data.count = count1
            for (let index = 0; index < Data.length; index++) {
              if (Data[index].id === data.id) {
                Data[index] = data
              }
            }
            wx.setStorageSync('data', Data)
          } else {
            if (this.data.storage === '1') {
              var Data = wx.getStorageSync('data')
              for (let index = 0; index < Data.length; index++) {
                if (Data[index].id === data.id) {
                  Data[index] = data
                  console.log(Data[index])
                }
              }
              wx.setStorageSync('data', Data)
            }
            console.log(data)
            this.setData({
              data: data
            })
            console.log(this.data.data)
          }
        }).finally(() => { this._heartBusy = false })
      } else {
        this._heartBusy = false
      }
    },
  }
})