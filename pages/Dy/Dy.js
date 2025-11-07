// pages/Dy/Dy.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
import {
  formatTime
} from '../../utils/util.js';
Page({

  /**
   * 页面的初始数据
   */
  data: {
    idx: '0',
    fileData: [{
      file: '空'
    }],
    songlist: [],
    playlist: [],
    add_circle: [],
    addMap: [],
    videoList: [],
    type: '歌曲',
    desc: '',
    name: ''
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'id',
        'pic'
      ]
      const url = '/user/queryInfo'
      const method = 'POST'
      ajax(url, method, '').then((res) => {
        User.forEach(item => {
          if (res.data.data[item] !== undefined) {
            this.setData({
              [item]: res.data.data[item]
            })
          }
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
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getInfo()
  },

  choose(e) {
    const index = e.currentTarget.dataset.index
    this.setData({
      idx: index,
      add_circle: [],
      addMap: [],
      fileData: [{
        file: '空'
      }],
    })
  },

  closeList() {
    this.setData({
      showList: false
    })
    let list = this.data.fileData
    let List = []
    if (this.data.idx === '0') {
      List = this.data.songlist
      this.setData({
        type: '歌曲'
      })
    } else if (this.data.idx === '1') {
      List = this.data.playlist
      this.setData({
        type: '歌单'
      })
    } else if (this.data.idx === '2') {
      List = this.data.videoList
      this.setData({
        type: '视频'
      })
    }
    List.forEach((element, index) => {
      if (this.data.add_circle.includes(index)) {
        list.unshift(element)
        this.setData({
          fileData: list
        })
      }
    })
    console.log(list)
  },

  afterRead() {
    this.refreshAddMap()
    this.setData({
      showList: true,
      fileData: [{
        file: '空'
      }],
    })
    if (this.data.idx === '0') {
      this.getData()
    } else if (this.data.idx === '1') {
      this.getPlay()
    } else if (this.data.idx === '2') {
      this.getVideo()
    }
  },

  getData() {
    const url = '/red/querytlist'
    const method = 'POST'
    const name = 'heart'
    ajax(url, method, {
      name
    }).then((res) => {
      console.log(res.data.data)
      this.setData({
        songlist: res.data.data
      })
      console.log(this.data.songlist)
    })
  },

  getPlay() {
    const url = '/red/querytlist'
    const method = 'POST'
    const name = 'play'
    ajax(url, method, {
      name
    }).then((res) => {
      console.log(res)
      this.setData({
        playlist: res.data.data
      })
    })
  },

  getVideo() {
    let list = []
    const url = '/red/querytlist'
    const method = 'POST'
    const name = 'video'
    ajax(url, method, {
      name
    }).then((res) => {
      list = res.data.data
      list.forEach((element, index) => {
        const {
          commont,
          ...newData
        } = element.data.data
        this.setData({
          [`videoList[${index}]`]: newData
        })
      })
    })
  },

  add(e) {
    const index = Number(e.currentTarget.dataset.index)
    let add_circle = []
    if (this.data.idx === '0') {
      add_circle = this.data.add_circle
    } else {
      add_circle = []
    }
    add_circle.push(index)
    this.setData({
      add_circle: add_circle
    })
    this.refreshAddMap()
  },

  refreshAddMap() {
    const addMap = {}
    console.log(this.data.add_circle)
    this.data.add_circle.forEach(i => addMap[i] = true);
    this.setData({
      addMap
    })
  },

  delete(e) {
    const index = Number(e.currentTarget.dataset.index);
    let arr = this.data.add_circle
    const idx = arr.indexOf(index)
    if (idx !== -1) {
      arr.splice(idx, 1); // 删除这一项
    }
    this.setData({
      add_circle: arr
    })
    this.refreshAddMap()
  },

  Ensure() {
    if (this.data.desc === '' || this.data.name === '' || this.data.fileData.length < 2) {
      wx.showModal({
        content: '信息未完善',
        complete: (res) => {
          if (res.cancel) {
            return
          }

          if (res.confirm) {
            return
          }
        }
      })
      return
    }
    const url = '/dynamics/share'
    const id = this.data.id
    const type = this.data.type
    const items = this.data.fileData
    const desc = this.data.desc
    const title = this.data.name
    const nowStr = formatTime(new Date())
    const item = []
    items.forEach(element => {
      if(element.file) {
      }
      else {
        item.push(element)
      }
    })
    console.log(item)
    const time = nowStr
    ajax(url, 'POST', {
      id,
      item,
      type,
      desc,
      title,
      time
    }).then((res) => {
      wx.showModal({
        content: res.data.message,
        complete: (res) => {
          if (res.cancel) {
            return
          }

          if (res.confirm) {
            return
          }
        }
      })
    })
  },

  textarea(e) {
    console.log(e.detail.value)
    this.setData({
      desc: e.detail.value
    })
  },

  onChange(e) {
    console.log(e.detail.value);
    this.setData({
      name: e.detail.value
    })
  },

  onReture() {
    wx.switchTab({
      url: '/pages/player/player',
    })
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