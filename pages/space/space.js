// pages/space/space.js
import {
  ajax,
  fetchData,
  fetchLyrics
} from "../../utils/index.js"
import { buildWaterfall } from "../../utils/waterfall.js"
let Commonts = []
let lists = []
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list: [],
    list_url: [],
    currentTab: 0,
    nickname: '',
    pic: '',
    _id: '',
    desc: [],
    showAvatar: false,
    hasPublish: false,
    showVideoMask: false,
    addShow: false,
    showvideos: '',
    showvideos_right: '',
    heart: false,
    sign: '这个人很懒，没有留下什么',
    day: ' - -',
    list_dy: '',
    ar: true,
    shows: 0
  },

  handleChildEvent(e) {
    console.log(e)
    this.setData({
      showvideos: '',
      hide: ''
    })
  },

  toggleEnlarge(e) {
    console.log(this.data.list)
    this.setData({
      showvideos: 'show',
      hide: 'hide',
      currentItemIndex: e.currentTarget.dataset.index
    })
  },

  querytPubilsh() {
    const token = wx.getStorageSync('token')
    if (token) {
      ajax('/user/querytPubilsh', 'POST', ).then((res) => {
        console.log(res.data.data)
        let list = res.data.data
        if (res.data.data !== []) {
          const desc = list.map(item => {
            const str = item.data.desc || ''
            return str.replace(/↵/g, '\n').split('\n')
          })
          let slimData = []
          let commontS = []
          let urls = []
          list.forEach((item, index) => {
            const {
              id,
              data
            } = item
            const {
              commont,
              url,
              ...newData
            } = data
            const Data = {
              id: id,
              data: newData
            }
            urls.push(url)
            slimData.push(Data)
            commontS.push(commont)
          })
          const { leftItems, rightItems } = buildWaterfall(slimData)
          this.setData({
            list: slimData,
            listLeft: leftItems,
            listRight: rightItems,
            Show: true,
            list_url: urls,
            desc: desc
          })
          Commonts = commontS
          getApp().globalData.commontS = commontS;
          if (this.data.list.length % 2 === 1) {
            this.setData({
              addShow: true
            })
          }
        }
      })
    }
  },

  publish() {
    wx.navigateTo({
      url: '/pages/publish/publish?data=0',
    })
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'pic',
        'id',
        'sign',
        'day'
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
        const item = {
          id: this.data.id
        }
        this.getDy(item)
        if (this.data.pic !== '') {
          this.setData({
            show: true
          })
        }
      })
    }
  },

  getData(element, user) {
    const ts = Date.parse(element.time.replace(/\//g, '-'))
    const now = Date.now()
    const ms = now - ts
    const time = this.countDown(ms)
    console.log(time)
    let Url = ''
    if (element.type === '歌曲') {
      Url = '/image/hechang_画板 1.png'
    } else if (element.type === '歌单') {
      Url = '/image/fanqu_画板 1.png'
    } else if (element.type === '视频') {
      Url = '/image/luyinfang_画板 1.png'
    }
    console.log(element)
    let data = {
      pic: user.pic,
      nickname: user.nickname,
      type: element.type,
      url: Url,
      strong: element.title,
      desc: element.desc,
      time: time + '前',
      item: element.item
    }
    console.log(data)
    lists.push(data)
    lists.sort((a, b) => {
      const parse = str => {
        let total = 0;
        // 天
        const d = str.match(/(\d+)\s*天/);
        if (d) total += +d[1] * 24 * 60;
        // 时
        const h = str.match(/(\d+)\s*时/);
        if (h) total += +h[1] * 60;
        // 分
        const m = str.match(/(\d+)\s*分/);
        if (m) total += +m[1];

        return total;
      };

      return parse(a.time) - parse(b.time); // 新 → 旧
    });
    console.log(lists)
    this.setData({
      List: lists
    })
  },
  
  access(e) {
    console.log(e.currentTarget.dataset.item)
    const data = e.currentTarget.dataset.item
    const type = e.currentTarget.dataset.item.type
    if (type === '歌单') {
      this.setData({
        shows: 0
      })
      const id = data.item[0].data.id
      console.log(id)
      this.getSonglist(id)
    } else if (type === '视频') {
      wx.switchTab({
        url: '/pages/channel/channel',
      })
      app.globalData.id = data.item[0].id
    } else if (type === '歌曲' || data.data) {
      this.setData({
        shows: 2
      })
      let Data = {}
      if (data.data) {
        Data = {
          picUrl: data.data.al.picUrl,
          id: data.data.id,
          name: data.data.name,
          ar: data.data.ar,
          count: data.data.count
        }
      } else {
        Data = {
          picUrl: data.picUrl,
          id: data.id,
          name: data.name,
          ar: data.ar,
          count: data.count
        }
      }
      console.log(Data)
      this.setData({
        shows: 2
      })
      this.handleInset(Data)
    }
  },


  getSonglist(e) {
    const id = e
    const url = `https://apis.netstart.cn/music/playlist/track/all?id=${id}&limit=30`
    fetchData(url).then((res) => {
      this.setData({
        list: res.data.songs
      })
    }).then(() => {
      const url = `https://apis.netstart.cn/music/playlist/detail?id=${id}`
      fetchData(url).then((res) => {
        this.setData({
          lists: res.data.playlist
        })
      }).then(() => {
        var playlists = this.data.list
        var list = {
          coverImgUrl: this.data.lists.coverImgUrl,
          tags: this.data.lists.tags,
          name: this.data.lists.name,
          avatarUrl: this.data.lists.subscribers[1].avatarUrl,
          nickname: this.data.lists.subscribers[1].nickname
        }
        console.log(this.data.list)
        console.log(this.data.lists)
        wx.navigateTo({
          url: `/pages/songlist/songlist?data=3`,
          success: (res) => {
            res.eventChannel.emit('loadComplete', {
              songs: playlists,
              meta: list
            })
          }
        })
      })
    })
  },

  handleInset(e) {
    const childComponent = this.selectComponent('#showSong');
    var data = e
    console.log(e)
    const second = false
    const app = getApp();
    app.globalData.second = second;
    childComponent.showSong(data)
  },

  handChangeIndex(e) {
    console.log(e.currentTarget.dataset.current)
    this.setData({
      currentTab: e.currentTarget.dataset.current
    })
  },

  onReture() {
    if (this.data.heart) {
      const count = '3'
      wx.navigateTo({
        url: `/pages/heart/heart?count=${encodeURIComponent(JSON.stringify(count))}`,
      })
    } else {
      wx.switchTab({
        url: '/pages/find/find',
      })
    }
  },

  getFriend(item) {
    const id = item.id
    ajax('/data/querytPubilsh', 'POST', {
      id
    }).then((res) => {
      console.log(res.data.data)
      let list = res.data.data
      if (res.data.data !== []) {
        const desc = list.map(item => {
          const str = item.data.desc || ''
          return str.replace(/↵/g, '\n').split('\n')
        })
        let slimData = []
        let commontS = []
        let urls = []
        list.forEach((item, index) => {
          const {
            id,
            data
          } = item
          const {
            commont,
            url,
            ...newData
          } = data
          const Data = {
            id: id,
            data: newData
          }
          urls.push(url)
          slimData.push(Data)
          commontS.push(commont)
        })
        const { leftItems, rightItems } = buildWaterfall(slimData)
        this.setData({
          list: slimData,
          listLeft: leftItems,
          listRight: rightItems,
          Show: true,
          list_url: urls,
          desc: desc
        })
        Commonts = commontS
        getApp().globalData.commontS = commontS;
        if (this.data.list.length % 2 === 1) {
          this.setData({
            addShow: true
          })
        }
      }
    })
  },

  async getDy(item) {
    const id = item.id
    const user = await this.getInfo1(id)
    ajax('/dynamics/data', 'POST', {
      id
    }).then((res) => {
      console.log(res)
      res.data.data.forEach(element => {
        this.getData(element, user)
      })
    })
  },

  getInfo1(id) {
    const url = '/dynamics/queryInfo'
    const method = 'POST'
    return ajax(url, method, {
      id
    }).then(res => {
      console.log(res.data.data)
      return {
        nickname: res.data.data.nickname,
        pic: res.data.data.pic
      }
    })
  },

  countDown(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h === 0) {
      return `${m}分`
    }
    if (d === 0) {
      return `${h}时${m}分`
    }
    return `${d}天${h}时${m}分`
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const ec = this.getOpenerEventChannel()
    const hasEventChannel = !!ec
    if (hasEventChannel) {
      ec.once('userInfo', (item) => {
        this.getFriend(item)
        this.getDy(item)
        this.setData({
          nickname: item.nickname,
          pic: item.pic,
        })
        if (this.data.pic !== '') {
          this.setData({
            show: true,
            heart: true
          })
        }
      })
    }
    if (!hasEventChannel) {
      this.querytPubilsh()
      this.getInfo()
    }
  },

  getMV_url(list) {
    for (let index = 0; index < list.length; index++) {
      const MV_url = `https://apis.netstart.cn/music/mv/url?id=${list[index].data.id}`
      fetchData(MV_url).then((res) => {
        console.log(res)
        this.setData({
          [`list_url[${index}]`]: res.data.data.url
        })
      })
    }
  },

  Enter(e) {
    console.log(e)
    const Data = e.currentTarget.dataset.item
    let data_url = ""
    console.log(this.data.listFocus)
    console.log(this.data.list_url)
    for (let index = 0; index < this.data.listFocus.length; index++) {
      console.log(this.data.listFocus[index].data.id)
      if (Data.data.id === this.data.listFocus[index].data.id) {
        data_url = this.data.list_url[index]
      }
    }
    setTimeout(function () {
      console.log(Data)
      console.log(data_url)

      wx.navigateTo({
        url: `/pages/video/video`,
        success: (res) => {
          res.eventChannel.emit('videoData', {
            data: Data,
            data_url: data_url,
            index: Data.data.index
          })
        }
      })
    }, 500)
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