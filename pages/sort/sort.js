var data = 10; // 假设初始值为 0
var count = 5; // 每次加载的数量
var temp = 0; // 临时变量，用于记录上次加载的位置
var playerSong = []; // 存储歌曲数据
const app = getApp();
import {
  ajax,
  fetchData,
  fetchLyrics
} from "../../utils/index.js"
import { buildWaterfall } from "../../utils/waterfall.js"
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentTab: 1,
    sleft: "",
    listIndex: '',
    input: '',
    refresh: 0,
    songList: [], // 存储音乐数据
    lyrics: '', // 存储歌词
    list: [],
    playList: [],
    hide: true,
    newplaylists: [],
    bg: false
  },

  //华语 :  const url = 'https://apis.netstart.cn/music/top/playlist?cat=%22%20%E5%8D%8E%E8%AF%AD%20%22'
  //

  Change() {
    wx.showLoading({
      title: '正在刷新中',
    })
    const that = this
    setTimeout(function () {
      wx.hideLoading()
      that.setData({
        bg: true
      })
    }, 700)
  },

  onReture() {
    wx.switchTab({
      url: '/pages/find/find',
    })
  },

  getList() {
    const url = 'https://apis.netstart.cn/music/top/playlist/highquality'
    fetchData(url).then((res) => {
      const songList = res.data.playlists
      const { leftItems: songLeft, rightItems: songRight } = buildWaterfall(songList)
      this.setData({
        songList,
        songLeft,
        songRight
      })
    })
  },

  getList1() {
    const url = 'https://apis.netstart.cn/music/top/playlist/highquality'
    fetchData(url).then((res) => {
      let songs = res.data.playlists
      songs.sort((a, b) => b.trackCount - a.trackCount)
      const { leftItems: newLeft, rightItems: newRight } = buildWaterfall(songs)
      this.setData({
        newplaylists: songs,
        newLeft,
        newRight
      })
    })
  },

  getSonglist(e) {
    const index = e.currentTarget.dataset.index
    let id = ''
    if(this.data.bg === false){
      id = this.data.songList[index].id
      this.goto(id, this.data.songList, index)
    }
    else if(this.data.bg === true) {
      id = this.data.newplaylists[index].id
      this.goto(id, this.data.newplaylists, index)
    }
  },

  goto(id, List, index) {
    // 1. 秒跳（只带 id 做降级）
    wx.navigateTo({
      url: `/pages/songlist/songlist?id=${id}&data=0`,
      success: (res) => {
        const ec = res.eventChannel;
  
        // 2. 并行拉歌曲
        fetchData(`https://apis.netstart.cn/music/playlist/track/all?id=${id}&limit=30`)
          .then(res => {
            ec.emit('loadComplete', {
              songs: res.data.songs,
              meta: {
                coverImgUrl: List[index].coverImgUrl,
                tags:        List[index].tags,
                name:        List[index].name,
                description: List[index].description,
                avatarUrl:   List[index].subscribers[0].avatarUrl,
                nickname:    List[index].subscribers[0].nickname,
                id
              }
            });
          })
          .catch(err => {
            ec.emit('loadError', { msg: err.errMsg || '获取歌单歌曲失败' });
          });
      }
    });
  },

  handChangeIndex(e) {
    console.log(e.currentTarget.dataset.current)
    this.setData({
      currentTab: e.currentTarget.dataset.current
    })
  },



  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList()
    this.getList1()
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
    // const app = getApp();
    // const e = app.globalData.songData;
    // const second = true
    // app.globalData.second = second
    // const childComponent = this.selectComponent('#showSong');
    // childComponent.showSong(e)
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
    this.getPlaylist()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})