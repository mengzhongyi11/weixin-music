// pages/player/player.js
const app = getApp();
import {
  ajax,
  fetchData,
  fetchLyrics
} from "../../utils/index.js"
let count = 0
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentTab: 0,
    playerSong: [],
    playList: [],
    artistLists: [],
    search: '',
    Searchlist: [],
    tipsShow: 0,
  },

  showSearch() {
  if(count % 2 == 0){
    this.setData({
      search: 'search'
    })
  } else {
    this.setData({
      search: 'hide'
    })
  }
   count++
  },

  getSearch(e) {
    const keywords = e.detail.value
    if(keywords){
      const url = `https://apis.netstart.cn/music/search?type=100&keywords=${keywords}`
      fetchData(url).then((res) => {
        console.log(res)
        this.setData({
          Searchlist: res.data.result.artists,
          tipsShow: 1
        })
      })
    }
  },

  handChangeIndex(e) {
    this.setData({
      currentTab: e.currentTarget.dataset.current
    })
    this.getPlaylist()
    wx.showLoading({
      title: '加载中...',
    })
    setTimeout(function () {
      wx.hideLoading();
    }, 2000);
  },

  currentTabChange(e) {
    const index = e.detail.current
    this.setData({
      currentTab: index,
    })
    this.getPlaylist()
    wx.showLoading({
      title: '加载中...',
    })
    setTimeout(function () {
      wx.hideLoading();
    }, 2000);
  },

  async getPlaylist() {
    let initialUrl = '';
    switch (this.data.currentTab) {
      case 0:
        initialUrl = `https://apis.netstart.cn/music/artist/list?area=-1`;
        break;
      case 1:
        initialUrl = `https://apis.netstart.cn/music/artist/list?area=7`;
        break;
      case 2:
        initialUrl = `https://apis.netstart.cn/music/artist/list?area=96`;
        break;
      case 3:
        initialUrl = `https://apis.netstart.cn/music/artist/list?area=8`;
        break;
      case 4:
        initialUrl = `https://apis.netstart.cn/music/artist/list?area=16`;
        break;
      case 5:
        initialUrl = `https://apis.netstart.cn/music/artist/list?area=0`;
        break;
      default:
        return
    }
    const res = await fetchData(initialUrl)
    const e = res.data.artists
    const token = wx.getStorageSync('token')
    let list = []
    if(token) {
      list = await this.querytlist(e)
    }else {
      list = e
      this.setData({
        list: list
      })
    }
    console.log(list)
    const len = list.length
    if (len < 10) return
    const picked = []
    while (picked.length < 10) {
      const n = Math.floor(Math.random() * len)
      if (!picked.includes(n)) picked.push(n)
    }
    const artistLists = picked.map(i => {
      const item = list[i];
      return item
    });
    this.setData({
      artistLists: artistLists
    })
    console.log(artistLists)
  },

  onReture() {
    wx.switchTab({
      url: '/pages/find/find',
    })
  },

  goto(e) {
    const item = e.currentTarget.dataset.item;
  
    // 1. 秒跳（只带 id 做降级）
    wx.navigateTo({
      url: `/pages/songlist/songlist?id=${item.id}&data=1&ar=1`,
      success: (res) => {
        const ec = res.eventChannel;
  
        // 2. 一次性拉歌
        fetchData(`https://apis.netstart.cn/music/artist/songs?id=${item.id}&limit=30`)
          .then(res => {
            ec.emit('loadComplete', {
              songs: res.data.songs,
              meta: {
                coverImgUrl: item.picUrl,
                name:        item.alias[0],
                avatarUrl:   item.picUrl,
                nickname:    item.name,
                id:          item.id
              },
              ar: true
            });
          })
          .catch(err => {
            ec.emit('loadError', { msg: err.errMsg || '获取艺人歌曲失败' });
          });
      }
    });
  },

  toSong(e) {
    var item = e.currentTarget.dataset.item
    console.log(item)
    const second = false
    app.globalData.second = second
    const childComponent = this.selectComponent('#showSong');
    childComponent.showSong(item)
  },

  async querytlist(e) {
    const url = '/red/querytlist'
    const method = 'POST'
    const name = 'focus'
    const res = await ajax(url, method, {
      name
    })
    const list = res.data.data
    const listIdSet = new Set(list.map(a => a.data.id))
    console.log(listIdSet)
    const newData = e.map(b =>
      listIdSet.has(b.id) ? {
        ...b,
        count: 1
      } : {
        ...b,
        count: 0
      }
    )
    this.setData({
      list: newData
    })
    return newData
  },

  handChangeFocus(e) {
    const url = '/red/deleteData'
    const method = 'POST'
    const name = 'focus'
    const [
      idStr,
      Name,
    ] = e.currentTarget.dataset.item.split(',')
    const id = Number(idStr)
    let data = {
      id: id,
      name: Name,
    }
    ajax(url, method, {
      data,
      name,
    }).then(() => {
      const index1 = this.data.list.findIndex(item => item.id === id)
      if (index1 !== -1) {
        this.setData({
          [`list[${index1}].count`]: 0
        })
      }
      const index2 = this.data.artistLists.findIndex(item => item.id === id)
      if (index2 !== -1) {
        this.setData({
          [`artistLists[${index2}].count`]: 0
        })
      }
    })
  },

  handFocus(e) {
    const url = '/red/addData'
    const method = 'POST'
    const name = 'focus'
    console.log(e)
    const [
      idStr,
      Name,
    ] = e.currentTarget.dataset.item.split(',')
    const id = Number(idStr)
    let data = {
      id: id,
      name: Name,
    }
    ajax(url, method, {
      data,
      name,
    }).then((res) => {
      const index1 = this.data.list.findIndex(item => item.id === id)
      if (index1 !== -1) {
        this.setData({
          [`list[${index1}].count`]: 1
        })
      }
      const index2 = this.data.artistLists.findIndex(item => item.id === id)
      if (index2 !== -1) {
        this.setData({
          [`artistLists[${index2}].count`]: 1
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getPlaylist()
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