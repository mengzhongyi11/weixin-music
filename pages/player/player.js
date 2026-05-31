import {
  ajax,
  fetchData,
  fetchLyrics
} from "../../utils/index.js"
import AudioManager from "../../utils/audioManager.js"
const app = getApp();
let lists = []
Page({

  /**
   * 页面的初始数据
   */
  data: {
    List: [{
        pic: 'https://tse1-mm.cn.bing.net/th/id/OIP-C.xUpVuwDL9yzOWo_60C0NSAAAAA?w=204&h=203&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
        nickname: '小黄鸭',
        desc: '欧阳娜娜全新大碟《Cello Loves Disney》收录曲目《Let It Go》MV公开',
        time: '5分前',
        type: '视频',
        url: '/image/luyinfang_画板 1.png',
        strong: '欧阳娜娜',
        item: [{
          cover: 'http://p1.music.126.net/W6c1Crg92-4e4s1Wlfa7aw==/19010556044536650.jpg',
          id: '5621043',
        }]
      },
      {
        pic: 'https://tse1-mm.cn.bing.net/th/id/OIP-C.p1yrinIljZwXHLyJ5fR--wAAAA?w=206&h=206&c=7&r=0&o=5&dpr=1.3&pid=1.7',
        nickname: '猫猫',
        desc: '电影《爱情呼叫转移》主题曲',
        time: '20分前',
        type: '歌曲',
        url: '/image/hechang_画板 1.png',
        strong: '每日推荐',
        item: [{
          picUrl: 'http://p2.music.126.net/o_OjL_NZNoeog9fIjBXAyw==/18782957139233959.jpg',
          ar: [{
            name: '陈奕迅'
          }],
          name: '爱情转移',
          id: '65536',
          type: '歌曲',
        }, ],
      }
    ],
    list: [],
    lists: [],
    showPopup: false,
    Show: 'song',
    showDelete: true,
    Popuplist: [],
    Show_dy: 'dy',
    showComment: -1,
    NOlogin: true
  },

  onNOlogin() {
    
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
      this.handleInset(Data)
    }
  },

  getSonglist(e) {
    const id = e
    console.log(e)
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
          nickname: this.data.lists.subscribers[1].nickname,
          id: id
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
    var data = e
    console.log(e)
    const second = false
    const app = getApp();
    app.globalData.second = second;
    childComponent.showSong(data)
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

  getFriend() {
    const token = wx.getStorageSync('token')
    if (token) {
      const url = '/user/queryInfo'
      const method = 'POST'
      ajax(url, method, '').then((res) => {
        console.log(res.data)
        this.getDynamics(res.data)
        const url = '/red/querytlist'
        const method = 'POST'
        const name = 'friend'
        ajax(url, method, {
          name
        }).then((res) => {
          res.data.data.forEach((element, index) => {
            this.getDynamics(element)
          })
        })
      })
    }
  },

  async getDynamics(USR) {
    lists = this.data.List
    const url = '/dynamics/data'
    const id = USR.data.id
    const res = await ajax(url, 'POST', {
      id
    })
    const user = await this.getInfo(id)
    res.data.data.forEach(element => {
      this.getData(element, user)
    })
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

  getInfo(id) {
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

  gotoDy() {
    const token = wx.getStorageSync('token')
    if(token) {
      this.setData({
        NOlogin: false
      })
      wx.navigateTo({
        url: '/pages/Dy/Dy',
      })
    }
    else {
      wx.showModal({
        content: '未登录',
        complete: (res) => {
          if (res.cancel) {
            
          }
      
          if (res.confirm) {
            
          }
        }
      })
    }
  },

  likeTap(e) {
    
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const token = wx.getStorageSync('token')
    if(token) {
      this.setData({
        NOlogin: false
      })
    }
    this.getFriend()
  },

  onRefresh() {
    this.setData({
      List: [{
          pic: 'https://tse1-mm.cn.bing.net/th/id/OIP-C.xUpVuwDL9yzOWo_60C0NSAAAAA?w=204&h=203&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
          nickname: '小黄鸭',
          desc: '欧阳娜娜全新大碟《Cello Loves Disney》收录曲目《Let It Go》MV公开',
          time: '5分前',
          type: '视频',
          url: '/image/luyinfang_画板 1.png',
          strong: '欧阳娜娜',
          item: [{
            cover: 'http://p1.music.126.net/W6c1Crg92-4e4s1Wlfa7aw==/19010556044536650.jpg',
            id: '5621043',
          }]
        },
        {
          pic: 'https://tse1-mm.cn.bing.net/th/id/OIP-C.p1yrinIljZwXHLyJ5fR--wAAAA?w=206&h=206&c=7&r=0&o=5&dpr=1.3&pid=1.7',
          nickname: '猫猫',
          desc: '电影《爱情呼叫转移》主题曲',
          time: '20分前',
          type: '歌曲',
          url: '/image/hechang_画板 1.png',
          strong: '每日推荐',
          id: '65536',
          item: [{
            picUrl: 'http://p2.music.126.net/o_OjL_NZNoeog9fIjBXAyw==/18782957139233959.jpg',
            ar: [{
              name: '陈奕迅'
            }],
            name: '爱情转移',
          }, ],
        }
      ],
    })
    console.log('下拉刷新触发')
    this.setData({
      triggered: true
    })
    this.getFriend()
    setTimeout(() => {
      this.setData({
        triggered: false,
      })
    }, 800)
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
        selected: 1
      })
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
   * 页面滚动 — 控制 TabBar 收起/展开
   */
  onPageScroll(e) {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().handlePageScroll(e)
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    console.log(1)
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