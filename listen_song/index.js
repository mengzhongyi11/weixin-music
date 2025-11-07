// listen_song/index.js
const app = getApp();
let a = 0
import {
  ajax,
  fetchData,
  fetchLyrics
} from "../utils/index.js"
var oldaudioSrc = ''
var duration = ''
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
      if (this.data.idx === 1 && duration !== '') {
        console.log(duration)
        app.globalData.songData = this.data.data;
        app.globalData.duration = duration;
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

    async showSong(e, toSong) {
      console.log(e)
      const songData = app.globalData.songData;
      if (songData === null || songData === this.data.data) {
        return
      }
      if (e === undefined || e === this.data.data) {
        console.log(1)
        return
      }
      const second = app.globalData.second
      if (second === true) {
        const second = false
        app.globalData.second = second
        this.setData({
          idx: 1,
          data: e,
          song: 'show'
        })
        let duration = app.globalData.duration;
        let audioContext = app.globalData.audioContext
        let seconds = duration.toFixed(2)
        audioContext.onTimeUpdate(() => {
          const currentTime = audioContext.currentTime
          this.setData({
            value: currentTime / seconds * 100
          })
        })
        return
      }
      let audioContext = app.globalData.audioContext
      if (e !== undefined && e !== this.data.data && audioContext !== undefined) {
        audioContext.pause()
        app.globalData.audioContext = null
      }
      this.Storage(e)
      this.setData({
        idx: 1,
        data: e,
        song: 'show'
      })
      var id = e.id
      var audioSrc = `https://music.163.com/song/media/outer/url?id=${id}.mp3`
      if (this.audioContext && typeof this.audioContext.destroy === 'function') {
        this.audioContext.destroy()
        console.log(this.audioContext.destroy)
        this.audioContext = null; // 防止重复调用
      }
      await this.listenSong(audioSrc, toSong)
      if (duration !== '' && toSong === true) {
        this.toSong()
      }
      this.audioContext.onError((err) => {
        console.error('音频加载失败', err);
      })
    },

    listenSong(audioSrc, toSong) {
      return new Promise((resolve) => { // ✅ 返回 Promise
        const ctx = wx.createInnerAudioContext();
        ctx.src = audioSrc;
        console.log(audioSrc)
        ctx.play(); // 开始加载

        let seconds = 0;

        // 关键：等到音频就绪再 resolve
        ctx.onCanplay(() => {
          duration = ctx.duration;
          app.globalData.duration = duration;
          seconds = duration.toFixed(2);
          console.log('音频已就绪，总时长：', seconds);

          resolve(); // 通知外部“可以往后走”
        });

        ctx.onError((err) => {
          console.error('音频加载失败', err);
          resolve(); // 失败也放行，避免卡死
        });

        // 以下逻辑不变
        ctx.onTimeUpdate(() => {
          const currentTime = ctx.currentTime;
          this.setData({
            value: currentTime / seconds * 100
          });
        });

        if (toSong !== true || toSong === undefined) {
          ctx.onEnded(() => {
            this.setData({
              count: 1,
              song: ''
            });
            safeDestroyAudio(ctx); // 用你之前封装的 safeDestroyAudio 更好
            const Data = wx.getStorageSync('data');
            const idx = Data.findIndex(item => item.id === this.data.data.id);
            if (Data[idx + 1]) {
              app.globalData.second = false;
              app.globalData.songData = Data[idx + 1];
              this.showSong(Data[idx + 1]);
            }
          });
        }

        this.audioContext = ctx;
        app.globalData.audioContext = ctx;
        oldaudioSrc = audioSrc;
      });
    },

    destroy() {
      this.audioContext.destroy();
    },

    stopSong() {
      const app = getApp();
      const audioContext = app.globalData.audioContext;
      audioContext.pause();
      this.setData({
        count: 1,
        song: ''
      })
      console.log(this.data.count)
    },

    playSong() {
      const app = getApp();
      const audioContext = app.globalData.audioContext;
      audioContext.play();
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
      var idx = -1
      for (let index = 0; index < Data.length; index++) {
        if (Data[index].id === this.data.data.id) {
          idx = index
        }
      }
      if (Data[idx + 1] !== undefined) {
        const second = false
        app.globalData.second = second
        var item = Data[idx + 1]
        console.log(item)
        app.globalData.songData = item
        this.showSong(item)
      }
      if (Data[idx + 1] === undefined) {
        const second = false
        app.globalData.second = second
        var item = Data[0]
        app.globalData.songData = item
        this.showSong(item)
      }
    },

    onHeart(e) {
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
        })
      }
    },
  }
})