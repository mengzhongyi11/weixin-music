// pages/heart/heart.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
import { buildWaterfall } from "../../utils/waterfall.js"
const app = getApp();
var count1 = 0
var count = 0
var commont
var result = []
var Commonts = []
let Count = 0
Page({

  /**
   * 页面的初始数据
   */
  data: {
    display: '1',
    show: false,
    songlist: [],
    playlist: [],
    videolist: [],
    bottom: true,
    Show: '0',
    img: ['', '', '', ''], // 初始状态
    showitem: '',
    list_url: [],
    song: 'Song',
    mv_list: [],
    desc: [],
    Count1: 0,
    show1: '',
    hide: '',
    currentItemIndex: -1,
    artist: [],
    friend: []
  },

  goto(e) {
    const playList = this.data.playlist[e.currentTarget.dataset.index];
  
    // 1. 秒跳（只带一个 id 做降级）
    wx.navigateTo({
      url: `/pages/songlist/songlist?id=${playList.data.id}&data=2`,
      success: (res) => {
        const ec = res.eventChannel;
  
        // 2. 直接整包发过去，不再 URL 拼接
        ec.emit('loadComplete', {
          songs: playList.data.song,          // 歌曲数组
          meta: {
            coverImgUrl: playList.data.coverImgUrl,
            tags:        playList.data.tags,
            name:        playList.data.name,
            description: playList.data.description,
            avatarUrl:   playList.data.avatarUrl,
            nickname:    playList.data.nickname
          }
        });
      }
    });
  },

  onReture() {
    wx.switchTab({
      url: '/pages/find/find',
    })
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
      console.log(res.data.data)
      const playlist = res.data.data
      const { leftItems: playLeft, rightItems: playRight } = buildWaterfall(playlist)
      this.setData({
        playlist,
        playLeft,
        playRight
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
      console.log(list)
      const event = {
        list,
        name
      }
      const desc = list.map(item => {
        const str = item.data.desc || ''
        return str.replace(/↵/g, '\n').split('\n')
      })
      this.tagquery(event)
    })
  },

  handleInset(e) {
    const childComponent = this.selectComponent('#showSong');
    var data = e.detail.data
    const second = false
    const app = getApp();
    app.globalData.second = second;
    childComponent.showSong(data)
  },

  handleChildEvent(e) {
    console.log(e)
    this.setData({
      show1: '',
      hide: ''
    })
  },

  toggleEnlarge(e) {
    this.setData({
      show1: 'show',
      hide: 'hide',
      currentItemIndex: e.currentTarget.dataset.index
    })
  },

  onReceiveParams({
    videoId,
    status,
    _ids,
    currentTab,
    Count1
  }) {
    console.log('收到参数:', videoId, status, _ids, currentTab, Count1)
    this.setData({
      Count1: Count1
    })
    const mvMap = new Map();
    this.data.mv_list.forEach((item, idx) => {
      mvMap.set(item.data.id, {
        name: item.data.name,
        idx,
      });
    });

    const videoList = videoId.map((id, index) => {
      const found = mvMap.get(id);
      return found ? {
        videoName: found.name,
        data: {
          currentTab,
          idx: found.idx,
          index: index
        }
      } : null;
    }).filter(Boolean); // 过滤找不到的项

    console.log(videoList);
    this.setData({
      videoLists: videoList,
      videoId: videoId
    });
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'pic',
        '_id'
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
        if (this.data.pic !== '') {
          this.setData({
            show: true
          })
        }
      })
    }
  },

  listTab() {
    const idx = e.currentTarget.dataset.idx
  },

  querytPubilsh() {
    const token = wx.getStorageSync('token')
    if (token) {
      ajax('/user/querytPubilsh', 'POST', ).then((res) => {
        console.log(res.data.data)
        return res.data.data
      })
    }
  },

  tagquery(event) {
    const url = '/red/tagquery'
    const method = 'POST'
    const list = event.list
    const name = event.name
    return new Promise((resolve, reject) => {
      ajax(url, method, {
        name,
        list
      }).then((res) => {
        const data = res.data.result
        const list_data = data.map(item => {
          item = item.data
          return item
        })
        this.getMV_url(list_data)
        const desc = list_data.map(item => {
          const str = item.data.desc || ''
          return str.replace(/↵/g, '\n').split('\n')
        })
        let slimData = []
        let commontS = []
        list_data.forEach((item, index) => {
          const {
            id,
            count,
            data
          } = item
          const {
            commont,
            ...newData
          } = data
          const Data = {
            id: id,
            count: count,
            data: newData
          }
          slimData.push(Data)
          commontS.push(commont)
        });
        Commonts = commontS
        getApp().globalData.commontS = commontS;
        this.setData({
          mv_list: slimData,
          desc
        })
        const { leftItems: mvLeft, rightItems: mvRight } = buildWaterfall(slimData)
        this.setData({ mvLeft, mvRight })
        this.dy()
        setTimeout(() => {
          const {
            pageParams
          } = getApp().globalData
          if (pageParams) {
            this.setData({
              Show: true
            });
            this.onReceiveParams(pageParams);
            getApp().globalData.pageParams = null;
          }
        }, 200)

      }).catch((error) => {
        reject(error) // 处理错误
      })
    })
  },

  getMV_url(list) {
    const batchSize = 5;
    let idx = 0; // 当前要处理的下标
    console.log(list)
    const loadBatch = () => {
      const promises = [];
      for (let i = 0; i < batchSize && idx < list.length; i++) {
        const curIdx = idx++; // 先把下标存起来
        if (list[curIdx].data.url) {
          this.setData({
            [`list_url[${curIdx}]`]: list[curIdx].data.url
          });
        } else if (list[curIdx].data.url === undefined) {
          const realUrl = `https://apis.netstart.cn/music/mv/url?id=${list[curIdx].id}`;
          promises.push(
            fetchData(realUrl).then(res => {
              this.setData({
                [`list_url[${curIdx}]`]: res.data.data.url
              });
            }).catch(err => console.error(err))
          );
        }
      }

      Promise.all(promises).then(() => {
        if (idx < list.length) setTimeout(loadBatch, 200);
      });
    };
    loadBatch();
  },

  dy() {
    const id = app.globalData.id
    if (id !== undefined && this.data.mv_list !== []) {
      this.data.mv_list.forEach((element, index) => {
        console.log(element)
        if (id == element.data.id) {
          this.setData({
            show: 'show',
            hide: 'hide',
            currentItemIndex: index
          })
          app.globalData.id = ''
        }
      })
    }
  },

  getFoucs() {
    this.setData({
      artist: []
    })
    const url = '/red/querytlist'
    const method = 'POST'
    const name = 'focus'
    ajax(url, method, {
      name
    }).then((res) => {
      res.data.data.forEach((element, index) => {
        const Url = `https://apis.netstart.cn/music/artist/detail?id=${element.data.id}`
        fetchData(Url).then(res => {
          this.setData({
            [`artist[${index}]`]: res.data.data.artist
          })
        })
      });
    })
  },

  gotoAr(e) {
    console.log(e.currentTarget.dataset.item.id)
    const item = e.currentTarget.dataset.item
    const url = `https://apis.netstart.cn/music/artist/songs?id=${item.id}&limit=30`
    fetchData(url).then((res) => {
      console.log(res)
      this.setData({
        list_ar: res.data.songs
      })
    }).then(() => {
      var playlists = this.data.list_ar
      var list = {
        coverImgUrl: item.cover,
        name: item.alias[0],
        avatarUrl: item.cover,
        nickname: item.name,
        id: item.id
      }
      console.log(playlists)
      console.log(list)
      wx.navigateTo({
        url: `/pages/songlist/songlist?data=3&ar=true`,
        success: (res) => {
          res.eventChannel.emit('loadComplete', {
            songs: playlists,
            meta: list
          })
        }
      })
    })
  },

  handChangeFocus(e) {
    const url = '/red/deleteData'
    const method = 'POST'
    const name = 'focus'
    let data = {
      id: e.currentTarget.dataset.item.id,
      name: e.currentTarget.dataset.item.name,
    }
    ajax(url, method, {
      data,
      name,
    }).then(() => {
      this.getFoucs()
    })
  },

  getFriend() {
    this.setData({
      friend: []
    })
    const url = '/red/querytlist'
    const method = 'POST'
    const name = 'friend'
    ajax(url, method, {
      name
    }).then((res) => {
      res.data.data.forEach((element, index) => {
        const id = element.data.id
        ajax('/dynamics/queryInfo', method, {
          id
        }).then((res) => {
          console.log(res)
          const data = {
            nickname: res.data.data.nickname,
            pic: res.data.data.pic,
            phone: res.data.data.phone,
            id: res.data.data.id
          }
          console.log(data)
          this.setData({
            [`friend[${index}]`]: data
          })
        })
      });
    })
  },

  handChangeFriend(e) {
    const url = '/red/deleteData'
    const method = 'POST'
    const name = 'friend'
    let data = {
      id: e.currentTarget.dataset.item.id,
      name: e.currentTarget.dataset.item.nickname,
    }
    ajax(url, method, {
      data,
      name,
    }).then(() => {
      this.getFoucs()
    })
  },

  goFriend(e) {
    const item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: '/pages/space/space',
      success: (res) => {
        res.eventChannel.emit('userInfo', item)
      }
    })
  },

  handInset() {
    this.getVideo()
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const Count = JSON.parse(decodeURIComponent(options.count))
    const name = [
      '红心歌曲', '红心歌单', '红心视频', '我的好友', '我的关注'
    ]
    this.setData({
      index: Count,
      Name: name[Count]
    })
    const token = wx.getStorageSync('token')
    if (token) {
      if (Count === '0') {
        this.getData()
      } else if (Count === '1') {
        this.getPlay()
      } else if (Count === '2') {
        this.getVideo()
      } else if (Count === '3') {
        this.getFriend()
      } else if (Count === '4') {
        this.getFoucs()
      }
    } else {
      wx.showModal({
        content: '未登录',
        complete: (res) => {
          if (res.cancel) {

          }

          if (res.confirm) {
            wx.switchTab({
              url: '/pages/find/find',
            })
          }
        }
      })
    }
    this.getInfo()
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
    this.dy()
    if (this.data.index === '0') {
      const app = getApp();
      const e = app.globalData.songData;
      const second = true
      app.globalData.second = second
      const childComponent = this.selectComponent('#showSong');
      childComponent.showSong(e)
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