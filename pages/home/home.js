var data1 = []
var data2 = []
var count = 1
import {
  ajax,
  fetchData
} from "../../utils/index.js"
Page({

  /**
   * 页面的初始数据
   */
  data: {
    className: '',
    hidden: true,
    click: '',
    show: false,
    list_days: [],
    list_VIPs: [],
    songList1: [],
    songList2: [],
    songList3: [],
    songList4: [],
    lists: [],
    list: [],
    tipsShow: 0,
    showlist: [],
    Show: '0',
    img: false,
    pic: '',
    status: [],
    _id: [],
    id: []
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

  onClose() {
    this.setData({
      show: false
    });
  },

  handleClick() {
    let {
      hidden
    } = this.data
    this.setData({
      hidden: !hidden,
      className: !hidden ? 'hide' : 'show',
    })
  },

  cardSwiper(e) {
    this.cardCur = e.detail.current
  },

  handleInset(e) {
    const childComponent = this.selectComponent('#showSong');
    var data = e.detail
    childComponent.showSong(data)
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.fetchData_day();
    this.fetchData_VIP();
    this.fetchData_List();
    this.getInfo()
  },

  check() {
    const status = getApp().globalData.status
    const token = wx.getStorageSync('token')
    if (!token) {
      this.setData({
        img: false
      })
    }
    if (status === 1) {
      this.onLoad()
      getApp().globalData.status = 0;
    }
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


  fetchData_VIP: function () {
    const url = 'https://apis.netstart.cn/music/personalized/newsong?limit=30'
    fetchData(url).then((res) => {
      console.log(res.data)
      const name = 'song'
      var Data = res.data.result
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
            list_VIPs: data
          })
        })
      } else {
        this.setData({
          list_VIPs: Data
        })
      }
    })
  },

  fetchData_List() {
    const url = 'https://apis.netstart.cn/music/personalized'
    fetchData(url).then((res) => {
      console.log(res.data)
      this.setData({
        songList: res.data.result
      })
    }).then(() => {
      var data = this.data.songList
      var count = 1
      let indices = {};
      let generatedIndices = []; // 用于跟踪已生成的随机数
      while (count < 5) {
        indices[`idx${count}`] = Math.ceil(Math.random() * (data.length - 1))
        if (generatedIndices.includes(indices[`idx${count}`])) {} else {
          generatedIndices.push(indices[`idx${count}`])
          count++
        }
      }
      this.setData({
        songList1: this.data.songList[indices.idx1],
        songList2: this.data.songList[indices.idx2],
        songList3: this.data.songList[indices.idx3],
        songList4: this.data.songList[indices.idx4],
        indices: indices
      })
    })
  },


  getSonglist(e) {
    const index = e.currentTarget.dataset.index
    const id = this.data.songList[index].id
    const url = `https://apis.netstart.cn/music/playlist/track/all?id=${id}&limit=30`
    fetchData(url).then((res) => {
      console.log(res.data)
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
        console.log(this.data.lists.subscribers)
        var list = {
          coverImgUrl: this.data.lists.coverImgUrl,
          tags: this.data.lists.tags,
          name: this.data.lists.name,
          description: this.data.lists.description,
          avatarUrl: this.data.lists.subscribers[1].avatarUrl,
          nickname: this.data.lists.subscribers[1].nickname
        }
        console.log(playlists)
        var show = 'end'
        wx.navigateTo({
          url: `/pages/songlist/songlist?playlists=${encodeURIComponent(JSON.stringify(playlists))}&list=${encodeURIComponent(JSON.stringify(list))}&data=1&show=${encodeURIComponent(JSON.stringify(show))}`
        })
      })
    })
  },

  Search(e) {
    const Text = []
    const Input = e.detail.value;
    if (Input !== '') {
      this.setData({
        click: 1
      });
    } else {
      this.setData({
        click: ''
      });
    }
    const url = `https://apis.netstart.cn/music/search?keywords=${e.detail.value}`
    fetchData(url).then((res) => {
      if (res.data.code === 200) {
        const text = res.data.result.songs
        console.log(text)
        for (let index = 0; index < text.length; index++) {
          var Texts = text[index].name
          var processedText = ''
          for (let i = 0; i < Texts.length; i++) {
            const word = Texts[i];
            for (let j = 0; j < Input.length; j++) {
              if (Input[j] === word) {
                processedText += `<span class="highlight">${word}</span>`;
              } else {
                processedText += word;
              }
            }
          }
          Text.push(processedText)
        }
        this.setData({
          Searchlist: Text,
          tipsShow: 1
        })
        console.log(Text)
      } else {
        this.setData({
          Searchlist: '',
          tipsShow: 0
        })
      }
    })
  },

  showList(e) {
    this.setData({
      show: true,
      Show: '1'
    })
    console.log(this.data.Show)
    const index = e.currentTarget.dataset.index
    if (index === '0') {
      this.setData({
        showlist: this.data.list_days
      })
    } else {
      this.setData({
        showlist: this.data.list_VIPs
      })
    }
  },

  iconLogin() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login',
      })
    }
  },

  Setting() {
    wx.navigateTo({
      url: '/pages/setting/setting',
    })
  },

  redHeart() {
    wx.navigateTo({
      url: '/pages/heart/heart',
    })
  },

  Space() {
    wx.navigateTo({
      url: '/pages/space/space',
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
    // if (typeof this.getTabBar === "function" && this.getTabBar()) {
    //   this.getTabBar().setData({
    //     selected: 0
    //   })
    // }
    const app = getApp();
    const audioContext = app.globalData.audioContext;
    const e = app.globalData.songData;
    const duration = app.globalData.duration;
    let second = 0
    if(audioContext !== null){
      second = 1
    }
    console.log(1)
    const childComponent = this.selectComponent('#showSong');
    childComponent.showSong(e, second)
    console.log('接收到的数据:', e, duration, audioContext);
    this.check()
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