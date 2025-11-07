// pages/songlist/songlist.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
var data = 0
Page({

  /**
   * 页面的初始数据
   */
  data: {
    playlists: [],
    list: [],
    show: '',
    songlist: 'song',
    share: false,
    type: '歌单',
    showPopup: false,
    Show: 'song',
    showDelete: true,
    Popuplist: []
  },

  onReture() {
    console.log(data)
    if (data === '0') {
      wx.navigateTo({
        url: '/pages/sort/sort',
      })
    } else if (data === '1') {
      wx.navigateTo({
        url: '/pages/artist/artist',
      })
    } else if (data === '2') {
      const count = '1'
      wx.navigateTo({
        url: `/pages/heart/heart?count=${encodeURIComponent(JSON.stringify(count))}`,
      })
    } else if (data === '3') {
      const count = '4'
      wx.navigateTo({
        url: `/pages/heart/heart?count=${encodeURIComponent(JSON.stringify(count))}`,
      })
    } else if (data === '10') {
      wx.switchTab({
        url: '/pages/player/player',
      })
    } else {
      wx.switchTab({
        url: '/pages/find/find',
      })
    }
  },

  handDelete() {
    var Data = []
    wx.setStorageSync('data', Data)
    this.setData({
      Popuplist: []
    })
  },

  closeList() {
    this.setData({
      showPopup: false
    })
  },

  Delete(e) {
    console.log(e.detail.index)
    const index = e.detail.index
    var Data = wx.getStorageSync('data')
    Data.splice(index, 1)
    this.setData({
      Popuplist: Data
    })
    wx.setStorageSync('data', Data)
    const app = getApp();
    const audioContext = app.globalData.audioContext;
    audioContext.destroy();
  },

  showList() {
    console.log(this.data.showPopup)
    this.setData({
      showPopup: true,
    })
    var Data = wx.getStorageSync('data')
    console.log(Data)
    this.setData({
      Popuplist: Data
    })
  },

  handleListen() {
    const data = this.data.Popuplist[0]
    if (data) {
      this.handleInset(data)
    }
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'pic',
        'id'
      ]
      const url = '/user/queryInfo'
      const method = 'POST'
      ajax(url, method, '').then((res) => {
        console.log(res.data.data)
        User.forEach(item => {
          if (res.data.data[item] !== undefined) {
            this.setData({
              [item]: res.data.data[item]
            })
          }
        })
        const user = {
          id: this.data.id,
          nickname: this.data.nickname,
          pic: this.data.pic
        }
        this.setData({
          user: user
        })
        if (this.data.pic !== '') {
          this.setData({
            show: true
          })
        }
      })
    }
  },

  handleShare(e) {
    var data = e.detail
    console.log(data)
    this.setData({
      share: true,
      data: data
    })
  },

  Share(e) {
    var data = e.currentTarget.dataset.item
    console.log(data)
    this.setData({
      share: true,
      data: data
    })
  },

  onNext() {
    console.log(this.data.playlists)
    const Data = this.data.playlists
    wx.setStorageSync('data', Data);
    const item = Data[0]
    const app = getApp();
    app.globalData.songData = item
    this.handleInset(item)
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getInfo()
    if (options.data) {
      data = options.data
    }
    const ec = this.getOpenerEventChannel();
    ec.once('loadComplete', ({
      songs,
      meta
    }) => {
      console.log(meta)
      this.setData({
        playlists: songs,
        list: meta,
        loading: false
      });
      this.afterLoad(); // 后续业务
    });
    ec.once('loadError', () => {
      this.setData({
        loading: false
      });
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      });
    });
  },

  afterLoad() {
    const {
      list,
      playlists
    } = this.data;
    const token = wx.getStorageSync('token');
    if (!token) return; // 未登录直接展示

    const event = {
      Data: playlists,
      name: 'song'
    };
    this.tagquery(event); // 埋点/统计

    // 你之前根据 options.ar 判断调哪个函数，这里同理
    const ar = this.options.ar; // 只有 ar 还放在 url 里，极简
    ar ? this.tagquery2(list) : this.tagquery1(list);
  },


  tagquery(event) {
    const url = '/red/tagquery'
    const method = 'POST'
    const list = event.Data
    console.log(list)
    console.log(1)
    const name = event.name
    return new Promise((resolve, reject) => {
      ajax(url, method, {
        name,
        list
      }).then((res) => {
        const list_data = res.data.result
        console.log(list_data)
        this.setData({
          playlists: list_data
        })
        resolve(list_data) // 返回数据
      }).catch((error) => {
        reject(error) // 处理错误
      })
    })
  },

  tagquery1(e) {
    const url = '/red/tagquery'
    const method = 'POST'
    const name = 'play'
    const list = {
      list: e
    }
    ajax(url, method, {
      name,
      list
    }).then((res) => {
      console.log(res)
      this.setData({
        list: res.data.result.list
      })
      console.log(this.data.list)
    })
  },

  tagquery2(e) {
    const url = '/red/tagquery'
    const method = 'POST'
    const name = 'focus'
    const list = {
      list: e
    }
    ajax(url, method, {
      name,
      list
    }).then((res) => {
      console.log(res)
      this.setData({
        list: res.data.result.list
      })
      console.log(this.data.list)
    })
  },

  handInset(e) {
    console.log(e)
    const item = e.currentTarget.dataset.item
    item.song = this.data.playlists
    const data = item
    console.log(data)
    const url = '/red/addData'
    const method = 'POST'
    const name = 'play'
    ajax(url, method, {
      data,
      name,
    }).then((res) => {
      console.log(res)
      wx.showLoading({
        title: res.data.message,
      })
      if (res.data.message === "添加成功") {
        item.count = 1
        this.setData({
          list: item
        })
      } else if (res.data.message === "取消成功") {
        item.count = 0
        this.setData({
          list: item
        })
      }
      setTimeout(function () {
        wx.hideLoading();
      }, 700)
    })

  },

  handleInset(e) {
    const childComponent = this.selectComponent('#showSong');
    var data = e.detail || e
    const second = false
    const app = getApp();
    app.globalData.second = second;
    childComponent.showSong(data)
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
    const app = getApp();
    const e = app.globalData.songData;
    const second = true
    app.globalData.second = second
    const childComponent = this.selectComponent('#showSong');
    childComponent.showSong(e)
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