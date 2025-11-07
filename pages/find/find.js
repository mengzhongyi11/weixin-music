// pages/find/find.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"

let a = 0
let b = 0
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list_days: [],
    songList: [],
    songLists: [],
    showPopup: false,
    Show: 'song',
    showDelete: true,
    Popuplist: []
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
    this.setData({
      showPopup: true,
    })
    var Data = wx.getStorageSync('data')
    console.log(Data)
    this.setData({
      Popuplist: Data
    })
    console.log(this.data.Popuplist)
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

  fetchData_day: function () {
    const url = 'https://apis.netstart.cn/music/recommend/songs'
    fetchData(url).then((res) => {
      console.log(res.data.data.dailySongs)
      const name = 'song'
      const Data = res.data.data.dailySongs
      const event = {
        Data,
        name
      }
      const url = '/data/addData'
      const method = 'POST'
      ajax(url, method, {
        name,
        Data
      })
      const token = wx.getStorageSync('token')
      if (token) {
        this.tagquery(event).then((data) => { // 等待 tagquery 的结果
          this.setData({
            list_days: data
          })
        })
      } else {
        this.setData({
          list_days: Data
        })
      }
    })
  },

  tagquery(event) {
    const url = '/red/tagquery'
    const method = 'POST'
    const list = event.Data
    const name = event.name
    return new Promise((resolve, reject) => {
      ajax(url, method, {
        name,
        list
      }).then((res) => {
        const list_data = res.data.result
        resolve(list_data) // 返回数据
      }).catch((error) => {
        reject(error) // 处理错误
      })
    })
  },

  repeat() {
    this.fetchData_List()
  },

  fetchData_List() {
    const url = 'https://apis.netstart.cn/music/personalized'
    fetchData(url).then((res) => {
      console.log(res.data)
      this.setData({
        songList: res.data.result
      })
    }).then(() => {
      var list = this.data.songList
      const len = list.length
      if (len < 6) return
      const picked = []
      while (picked.length < 6) {
        const n = Math.floor(Math.random() * len)
        if (!picked.includes(n)) picked.push(n)
      }
      const songLists = picked.map(i => {
        const item = list[i];
        return {
          ...item,
          playCount: (item.playCount / 1000000).toFixed(1).replace(/\.0$/, '') + '万'
        };
      });
      this.setData({
        songLists: songLists
      })
    })
  },

  goListday() {
    wx.navigateTo({
      url: `/pages/listDay/listDay?list_days=${encodeURIComponent(JSON.stringify(this.data.list_days))}`
    })
  },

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
    if (b === 2) {
      wx.navigateTo({
        url: '/pages/song/song',
      })
      b = 0
    }
    a++
    b++
  },

  // getSonglist(e) {
  //   const index = e.currentTarget.dataset.index
  //   const id = this.data.songLists[index].id
  //   const url = `https://apis.netstart.cn/music/playlist/track/all?id=${id}&limit=30`
  //   fetchData(url).then((res) => {
  //     this.setData({
  //       list: res.data.songs
  //     })
  //   }).then(() => {
  //     const url = `https://apis.netstart.cn/music/playlist/detail?id=${id}`
  //     fetchData(url).then((res) => {
  //       this.setData({
  //         lists: res.data.playlist
  //       })
  //     }).then(() => {
  //       var playlists = this.data.list
  //       console.log(this.data.lists.subscribers)
  //       var list = {
  //         coverImgUrl: this.data.lists.coverImgUrl,
  //         tags: this.data.lists.tags,
  //         name: this.data.lists.name,
  //         avatarUrl: this.data.lists.subscribers[1].avatarUrl,
  //         nickname: this.data.lists.subscribers[1].nickname,
  //         id: id
  //       }
  //       var show = 'end'
  //       wx.navigateTo({
  //         url: `/pages/songlist/songlist?playlists=${encodeURIComponent(JSON.stringify(playlists))}&list=${encodeURIComponent(JSON.stringify(list))}&data=-1&show=${encodeURIComponent(JSON.stringify(show))}`
  //       })
  //     })
  //   })
  // },

  // 点击歌单
  getSonglist(e) {
    const { index } = e.currentTarget.dataset;
    const id = this.data.songLists[index].id;
  
    wx.navigateTo({
      url: `/pages/songlist/songlist?id=${id}&data=-1`,
      success: (res) => {                       // ← 1. 拿到正确的通道
        const eventChannel = res.eventChannel;  // ← 2. 是 res.eventChannel！
  
        Promise.all([
          fetchData(`https://apis.netstart.cn/music/playlist/track/all?id=${id}&limit=30`),
          fetchData(`https://apis.netstart.cn/music/playlist/detail?id=${id}`)
        ]).then(([tracksRes, detailRes]) => {
          eventChannel.emit('loadComplete', {
            songs: tracksRes.data.songs,
            meta: {
              coverImgUrl: detailRes.data.playlist.coverImgUrl,
              tags:        detailRes.data.playlist.tags,
              name:        detailRes.data.playlist.name,
              avatarUrl:   detailRes.data.playlist.subscribers?.[1]?.avatarUrl || '',
              nickname:    detailRes.data.playlist.subscribers?.[1]?.nickname || ''
            }
          });
        }).catch(err => {
          eventChannel.emit('loadError', { msg: err.errMsg || '网络异常' });
        });
      }
    });
  },

  goplayList(e) {
    wx.navigateTo({
      url: '/pages/sort/sort',
    })
  },

  goArtist() {
    wx.navigateTo({
      url: '/pages/artist/artist',
    })
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      let Count1 = 0
      const url = '/user/queryInfo'
      const method = 'POST'
      ajax(url, method, '').then((res) => {
        if (res.data.data === undefined) {
          return
        }
        if (res.data.data.pic !== '') {
          this.setData({
            img: true,
            pic: res.data.data.pic,
            status: res.data.data.comment.status,
            _id: res.data.data.comment._id
          })
        }
        if (res.data.data.comment !== []) {
          for (let index = 0; index < res.data.data.comment.length; index++) {
            if (res.data.data.comment[index].status !== 0) {
              Count1++
              this.setData({
                [`status[${index}]`]: res.data.data.comment[index].status,
                [`_id[${index}]`]: res.data.data.comment[index]._id,
                [`id[${index}]`]: res.data.data.comment[index].video_id,
                [`currentTab[${index}]`]: res.data.data.comment[index].currentTab
              })
            }
          }
          console.log(this.data.status)
          if (Count1 !== 0) {
            getApp().globalData.pageParams = {
              videoId: this.data.id,
              status: this.data.status,
              _ids: this.data._id,
              currentTab: this.data.currentTab,
              Count1: Count1
            }

            wx.showModal({
              content: `你有${Count1}被评论`,
              complete: (res) => {
                if (res.cancel) {

                }

                if (res.confirm) {
                  wx.switchTab({
                    url: `/pages/pv/pv`,
                  })
                }
              }
            })
          }
        }
      })
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.fetchData_day()
    this.fetchData_List()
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
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 2
      })
      this.getTabBar().getInfo()
    }
    const app = getApp();
    const e = app.globalData.songData;
    const second = true
    app.globalData.second = second
    const childComponent = this.selectComponent('#showSong');
    childComponent.showSong(e)
    const token = wx.getStorageSync('token')
    if (token) {
      this.fetchData_day()
      this.fetchData_List()
    } else {
      this.fetchData_day()
      this.fetchData_List()
    }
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