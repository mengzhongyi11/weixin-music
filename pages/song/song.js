// pages/song/song.js
const app = getApp();
import {
  ajax,
  fetchData,
  fetchLyrics
} from "../../utils/index.js"
import AudioManager from "../../utils/audioManager.js"
Page({

  /**
   * 页面的初始数据
   */
  data: {
    data: {},
    lyricArray: [],
    index: 0,
    show: 1,
    hide: true,
    idx: 0,
    Data: [],
    cycle: 0,
    percent: 0,
    NOlogin: true
  },

  onNOlogin() {
    wx.showModal({
      content: '未登录',
      complete: (res) => {
        if (res.cancel) {

        }

        if (res.confirm) {

        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const am = AudioManager.getInstance();
    const data = app.globalData.songData;
    const seconds = am.duration.toFixed(2)
    const Duration = this.formatTime(seconds)
    this._registerTimeCallbacks()
    this._registerEndedCallbacks()
    this.setData({
      data: data,
      duration: Duration,
      Duration: seconds
    })
    fetchLyrics(data.id).then((res) => {
      this.parseLyric(res.data.lrc.lyric)
    }).then(() => {
      // this.currentChange()
    })
    var Data = wx.getStorageSync('data')
    this.setData({
      Data: Data
    })
    for (let index = 0; index < Data.length; index++) {
      if (Data[index].id === data.id) {
        this.setData({
          idx: index
        })
        break;
      }
    }
    const token = wx.getStorageSync('token')
    if (token) {
      this.setData({
        NOlogin: false
      })
    }
  },

  _registerTimeCallbacks() {
    const am = AudioManager.getInstance()
    // 移除旧回调避免重复
    if (this._boundTimeUpdate) am.removeTimeUpdateCallback(this._boundTimeUpdate)
    if (this._boundLyricUpdate) am.removeTimeUpdateCallback(this._boundLyricUpdate)

    this._boundTimeUpdate = (currentTime) => {
      const seconds = currentTime.toFixed(2)
      const currentTimes = this.formatTime(seconds)
      this.setData({
        currentTimes: currentTimes,
        currentTime: seconds
      })
      this.syncLyric(currentTime)
    }
    am.addTimeUpdateCallback(this._boundTimeUpdate)

    this._boundLyricUpdate = (currentTime) => {
      const list = this.data.lyricArray
      if (!list.length) return
      let idx = 0
      for (let i = 0; i < list.length; i++) {
        if (currentTime >= list[i].start) idx = i
        else break
      }
      const { start, duration } = list[idx]
      const percent = Math.max(0, Math.min(100,
        ((currentTime - start) / duration) * 100
      ))
      this.setData({ activeLine: idx, percent })
    }
    am.addTimeUpdateCallback(this._boundLyricUpdate)
  },

  _registerEndedCallbacks() {
    const am = AudioManager.getInstance()
    if (this.data.cycle === 0) {
      am.setEndedCallback(() => {
        var toSong = true
        if (this.data.Data[this.data.idx + 1] !== undefined) {
          var item = this.data.Data[this.data.idx + 1]
          const childComponent = this.selectComponent('#showSong');
          childComponent.strat(item, toSong)
        }
      })
    } else if (this.data.cycle === 1) {
      am.setEndedCallback(() => {
        var toSong = true
        if (this.data.Data[this.data.idx] !== undefined) {
          var item = this.data.Data[this.data.idx]
          const childComponent = this.selectComponent('#showSong');
          childComponent.strat(item, toSong)
        }
      })
    }
  },

  formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  },

  // currentChange() {
  //   var idx = this.data.index
  //   var time = this.data.lyricArray[idx + 1] ? this.data.lyricArray[idx + 1].time - this.data.lyricArray[idx].time : 0;
  //   if (this.data.show === 1) {
  //     var timerId = setTimeout(() => {
  //       idx++
  //       this.setData({
  //         index: idx
  //       })
  //       if (idx + 1 < this.data.lyricArray.length) {
  //         this.currentChange();
  //       } else {
  //         clearTimeout(timerId);
  //       }
  //     }, time * 1000 + 50)
  //   }
  // },

  parseLyric(lyricString) {
    lyricString = lyricString.replace(/↵/g, '\n'); // 替换换行符
    const lyricArray = [];
    const lines = lyricString.split('\n'); // 按行分割歌词

    lines.forEach(line => {
      // 匹配 [00:00.00] 或 [00:00.000] 格式
      const timeRegex = /\[(\d{2}:\d{2}\.\d{2,3})\]/;
      const match = line.match(timeRegex);
      if (match) {
        let time = match[1]; // 提取时间戳
        // 标准化时间为三位毫秒格式
        const [minutesSeconds, ms] = time.split('.');
        time = `${minutesSeconds}.${ms.padEnd(3, '0').slice(0, 3)}`;
        const text = line.replace(timeRegex, '').trim(); // 提取歌词文本
        const timeInSeconds = this.convertTimeToSeconds(time); // 将时间戳转换为秒
        lyricArray.push({
          time: timeInSeconds,
          text
        });
      }
    });
    for (let i = 0; i < lyricArray.length; i++) {
      const next = lyricArray[i + 1];
      lyricArray[i].start = lyricArray[i].time;
      lyricArray[i].duration = next ?
        next.time - lyricArray[i].time :
        3; // 最后一句给 3 秒兜底
    }
    this.setData({
      lyricArray: lyricArray
    });
    // 歌词解析完成后重新注册时间回调（包含歌词高亮逻辑）
    this._registerTimeCallbacks()
  },

  // 将时间戳（如 "00:25.606"）转换为秒
  convertTimeToSeconds(time) {
    const [minutes, seconds] = time.split(':');
    return parseFloat(minutes) * 60 + parseFloat(seconds);
  },

  handPlay() {
    this.setData({
      show: 1
    })
    AudioManager.getInstance().resume()
  },

  handPause() {
    this.setData({
      show: 0
    })
    AudioManager.getInstance().pause()
    console.log(this.data.show)
  },

  handPrevious() {
    var toSong = true
    this.setData({
      cycle: 0
    })
    if (this.data.Data[this.data.idx - 1] !== undefined) {
      AudioManager.getInstance().destroy()
      var item = this.data.Data[this.data.idx - 1]
      const childComponent = this.selectComponent('#showSong');
      childComponent.strat(item, toSong)
    }
  },

  handNext() {
    var toSong = true
    this.setData({
      cycle: 0
    })
    if (this.data.Data[this.data.idx + 1] !== undefined) {
      AudioManager.getInstance().destroy()
      var item = this.data.Data[this.data.idx + 1]
      const childComponent = this.selectComponent('#showSong');
      childComponent.strat(item, toSong)
    } else {
      var item = this.data.Data[0]
      AudioManager.getInstance().destroy()
      const childComponent = this.selectComponent('#showSong');
      childComponent.strat(item, toSong)
    }
  },

  handCycle() {
    this.setData({
      cycle: 1
    })
    this._registerEndedCallbacks()
  },

  handCloseCycle() {
    this.setData({
      cycle: 0
    })
    this._registerEndedCallbacks()
  },

  syncLyric(currentTime) {
    let idx = 0;
    const list = this.data.lyricArray;

    for (let i = 0; i < list.length; i++) {
      if (currentTime >= list[i].time) idx = i;
      else break;
    }
    if (idx !== this.data.index) {
      this.setData({
        index: idx
      });
    }
  },

  onSliderChange(e) {
    AudioManager.getInstance().seek(e.detail.value);
  },

  handReture() {
    const position = this.data.position
    app.globalData.position = position
    wx.switchTab({
      url: '/pages/find/find',
    })
  },

  onHeart(e) {
    if (this._heartBusy) return
    this._heartBusy = true
    const url = '/red/addData'
    const method = 'POST'
    const name = 'song'
      var data = this.data.data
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
        const app = getApp();
        app.globalData.msg = res.data.message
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
        }
        else {
          this.setData({
            [`data.count`]: 1
          })
          var Data = wx.getStorageSync('data')
          for (let index = 0; index < Data.length; index++) {
            if (Data[index].id === data.id) {
              Data[index] = data
              console.log(Data[index])
            }
          }
          wx.setStorageSync('data', Data)
        }
      }).finally(() => { this._heartBusy = false })
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})