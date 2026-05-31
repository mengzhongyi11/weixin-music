// pages/listDay/listDay.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
import AudioManager from "../../utils/audioManager.js"
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list_days: [],
    Index: 0,
    play: true,
    share: false,
    nickname: '',
    pic: '',
    id: -1,
    type: '歌曲',
    showPopup: false,
    Show: 'song',
    showDelete: true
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
    AudioManager.getInstance().destroy();
  },

  showList() {
    console.log(this.data.showPopup)
    this.setData({
      showPopup: true,
    })
    var Data = wx.getStorageSync('data')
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

  handleInset(e) {
    const childComponent = this.selectComponent('#showSong');
    var data = e.detail || e
    const second = false
    const app = getApp();
    app.globalData.second = second;
    childComponent.showSong(data)
  },

  handleShare(e) {
    var data = e.detail
    console.log(data)
    this.setData({
      share: true,
      data: data
    })
  },

  onNext() {
    console.log(this.data.list_days)
    const Data = this.data.list_days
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
    const ec = this.getOpenerEventChannel()
    ec.once('listDays', (list_days) => {
      list_days.forEach(item => {
        item.dt = (item.dt / 10000).toFixed(1).replace(/\.0$/, '') + '万'
      });
      console.log(list_days)
      this.setData({
        list_days: list_days
      })
      this.getInfo()
    })
  },

  onReture() {
    wx.switchTab({
      url: '/pages/find/find',
    })
  },

  getIndex(e) {
    console.log(e.detail.current)
    this.setData({
      Index: e.detail.current
    })
  },

  Click() {
    const data = this.data.list_days[this.data.Index]
    console.log(data);
    const childComponent = this.selectComponent('#showSong');
    const second = false
    const app = getApp();
    app.globalData.second = second;
    childComponent.showSong(data)
    this.setData({
      play: false
    })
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