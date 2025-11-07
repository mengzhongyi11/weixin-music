var count1 = 0
var count = 0
var commont
var result = []
var Commonts = []
let Count = 0
import {
  ajax,
  fetchData
} from "../utils/index"

Component({

  /**
   * 组件的属性列表
   */
  properties: {
    list_url: Array,
    mv_list: Array,
    show: String,
    currentItemIndex: Number,
    desc: Array,
    currentTab: Number,
    ar: Boolean
  },

  /**
   * 组件的初始数据
   */
  data: {
    mv_list: [],
    idx: -1,
    top: '',
    text: '',
    show: '',
    hide: '',
    list_url: [],
    progress: 0,
    volume: 50,
    duration: 0,
    isPlaying: false,
    isDragging: false,
    show_up: false,
    list_comment: [],
    commont: '0',
    desc: [],
    nickname: '',
    pic: '',
    comment: '0',
    second: '0',
    current: -1,
    height: 0,
    imgList: [],
    _id: '',
    Commont: [],
    Show: false,
    videoId: [],
    picked: [],
    write: '',
    change: false,
    seconds: false,
    type: '视频',
    share: false,
    focus: false,
    friend: false,
    friends: false,
    ar: false
  },

  attached() {
    this.getInfo()
  },

  /**
   * 组件的方法列表
   */
  methods: {
    handFriend(e) {
      console.log(e)
      const token = wx.getStorageSync('token')
      if (!token) {
        wx.showModal({
          content: '未登录',
          complete: (res) => {
            if (res.cancel) {

            }

            if (res.confirm) {

            }
          }
        })
        return
      }
      const url = '/red/addData'
      const method = 'POST'
      const name = 'friend'
      let data = {
        id: e.currentTarget.dataset.item.data.artistId,
        nickname: e.currentTarget.dataset.item.data.name,
      }
      console.log(data)
      ajax(url, method, {
        data,
        name,
      }).then((res) => {
        this.setData({
          friend: true
        })
      })
    },

    handChangeFriend(e) {
      const url = '/red/deleteData'
      const method = 'POST'
      const name = 'friend'
      let data = {
        id: e.currentTarget.dataset.item.data.id,
        name: e.currentTarget.dataset.item.data.name,
      }
      ajax(url, method, {
        data,
        name,
      }).then(() => {
        console.log(1)
        this.setData({
          friend: false
        })
      })
    },

    querytFriend(currentItemIndex) {
      if (currentItemIndex == true) {
        this.setData({
          friends: true
        })
        return
      }
      const url = '/red/querytlist'
      const method = 'POST'
      const name = 'friend'
      ajax(url, method, {
        name
      }).then((res) => {
        console.log(res.data.data)
        const list = res.data.data
        const Data = this.data.mv_list[currentItemIndex]
        console.log(Data)
        console.log(list)
        for (let index = 0; index < list.length; index++) {
          if (list[index].data.id === Data.data.artistId) {
            this.setData({
              friend: true
            })
          }
        }
      })
    },

    querytlist(currentItemIndex) {
      const token = wx.getStorageSync('token')
      if (token) {
        const url = '/red/querytlist'
        const method = 'POST'
        const name = 'focus'
        ajax(url, method, {
          name
        }).then((res) => {
          console.log(res.data.data)
          const list = res.data.data
          const Data = this.data.mv_list[currentItemIndex]
          console.log(Data)
          for (let index = 0; index < list.length; index++) {
            if (list[index].data.id === Data.data.artists[0].id) {
              this.setData({
                focus: true
              })
            }
          }
        })
      }
    },

    handChangeFocus(e) {
      console.log(2)
      const url = '/red/deleteData'
      const method = 'POST'
      const name = 'focus'
      let data = {
        id: e.currentTarget.dataset.item.data.artists[0].id,
        name: e.currentTarget.dataset.item.data.artists[0].name,
      }
      ajax(url, method, {
        data,
        name,
      }).then(() => {
        console.log(1)
        this.setData({
          focus: false
        })
      })
    },

    handFocus(e) {
      const token = wx.getStorageSync('token')
      if (!token) {
        wx.showModal({
          content: '未登录',
          complete: (res) => {
            if (res.cancel) {

            }

            if (res.confirm) {

            }
          }
        })
        return
      }
      console.log(1)
      const url = '/red/addData'
      const method = 'POST'
      const name = 'focus'
      let data = {
        id: e.currentTarget.dataset.item.data.artists[0].id,
        name: e.currentTarget.dataset.item.data.artists[0].name,
      }
      console.log(data)
      ajax(url, method, {
        data,
        name,
      }).then((res) => {
        console.log(res)
        this.setData({
          focus: true
        })
      })
    },

    Share(e) {
      var data = e.currentTarget.dataset.item
      console.log(this.properties.mv_list)
      this.setData({
        share: true,
        data: data
      })
      console.log(this.properties.list_url)
    },

    onReture() {
      this.triggerEvent('myevent', {
        msg: '来自子组件'
      })
    },

    goComment() {
      this.setData({
        write: 'write',

      })
    },

    onHeart(e) {
      const url = '/red/addData'
      const method = 'POST'
      const name = 'video'
      var index = e.currentTarget.dataset.index
      var data = this.properties.mv_list[index]
      const commontS = getApp().globalData.commontS
      Commonts = commontS
      data.data.commont = Commonts[index]
      const count = 1
      data.count = count
      ajax(url, method, {
        data,
        name,
      }).then((res) => {
        console.log(res)
        wx.showLoading({
          title: res.data.message,
        })
        setTimeout(function () {
          wx.hideLoading();
        }, 700)
        if (res.data.message === '取消成功') {
          this.triggerEvent('inset')
          this.setData({
            [`mv_list[${index}].count`]: 0
          })
        } else {
          this.setData({
            [`mv_list[${index}].count`]: 1
          })
        }
      })
    },

    textShow() {
      count++
      if (count % 2 === 1) {
        this.setData({
          top: 'top',
          text: 'text'
        })
      } else {
        this.setData({
          top: '',
          text: ''
        })
      }
    },

    onPlay() {
      this.setData({
        isPlaying: true,
      });
    },

    onPause() {
      console.log(1)
      this.setData({
        isPlaying: false,
      });
    },

    Active() {
      if (count1 % 2 === 0) {
        this.setData({
          active: 'active'
        })
        count1++
        console.log(1)
      } else if (count1 % 2 === 1) {
        this.setData({
          active: ''
        })
        count1++
      }
    },

    handNext(e) {
      console.log(e.detail.current)
      this.setData({
        currentItemIndex: e.detail.current
      })
    },

    onClose() {
      this.setData({
        show_up: false
      });
    },

    handShow() {
      this.setData({
        show_up: true
      });
      const commontS = getApp().globalData.commontS
      Commonts = commontS
      console.log(Commonts)
      this.setData({
        Commont: Commonts[this.properties.currentItemIndex]
      })
    },

    /* ---------- 评论开关 ---------- */
    handCommont() {
      const token = wx.getStorageSync('token')
      if (token) {
        this.setData({
          commont: '1',
          second: '0',
          comment: '0'
        })
      } else {
        wx.showLoading({
          title: '未登录',
        })
        setTimeout(function () {
          wx.hideLoading();
        }, 700)
      }
    },

    handSecondCommonts() {
      const token = wx.getStorageSync('token')
      if (token) {
        this.setData({
          commont: '2',
          second: '1',
          comment: '0',
        })
      } else {
        wx.showLoading({
          title: '未登录',
        })
        setTimeout(function () {
          wx.hideLoading();
        }, 700)
      }
    },

    handChangeSecond() {
      this.setData({
        idx: -1,
        seconds: false
      })
    },

    handChangeCommont() {
      this.setData({
        commont: false,
        write: '',
        idx: -1,
        seconds: false
      })
      // this.setData({
      //   idx: idx,
      //   commont: '2',
      //   second: '1',
      //   comment: '0',
      //   write: 'write',
      //   seconds: true
      // })
    },

    handAddcommont() {
      const token = wx.getStorageSync('token')
      if (!token) {
        wx.showModal({
          content: '未登录',
          complete: (res) => {
            if (res.cancel) {
              
            }
        
            if (res.confirm) {
              
            }
          }
        })
        return
      }
      if (!commont) {
        wx.showLoading({
          title: '评论不能为空'
        });
        setTimeout(() => wx.hideLoading(), 200);
        return;
      }

      wx.nextTick(() => {
        let data = this.properties.mv_list[this.properties.currentItemIndex].data;
        let Data = Commonts[this.properties.currentItemIndex]
        if (Data === undefined) Data = [];
        Data.push({
          comment: commont,
          _id: this.data._id,
          pic: this.data.pic,
          nickname: this.data.nickname
        })

        Commonts[this.properties.currentItemIndex] = Data

        this.setData({
          Commont: Data,
          comment: true,
          commont: false,
          write: ''
        })

        data.commont = Data
        console.log(data)

        ajax('/data/updateData', 'POST', {
          data,
          id: data.id,
        }).then((res) => {
          console.log(res)
        })
      })
    },

    handSecondCommont(e) {
      const token = wx.getStorageSync('token')
      if (token) {
        console.log(e)
        const idx = e.currentTarget.dataset.idx
        this.setData({
          idx: idx,
          commont: '2',
          second: '1',
          comment: '0',
          write: 'write',
          seconds: true
        })
        let data = Commonts[this.properties.currentItemIndex]
        if (data[idx].secondData !== undefined) {
          this.setData({
            height: 200 + 200 * data[idx].secondData.secondComments.length
          })
        }
      } else {
        wx.showLoading({
          title: '未登录',
        })
        setTimeout(function () {
          wx.hideLoading();
        }, 700)
      }
    },

    handAddSecondcommont() {
      const token = wx.getStorageSync('token')
      if (!token) {
        wx.showModal({
          content: '未登录',
          complete: (res) => {
            if (res.cancel) {
              
            }
        
            if (res.confirm) {
              
            }
          }
        })
        return
      }
      if (!commont) {
        wx.showLoading({
          title: '评论不能为空'
        });
        setTimeout(wx.hideLoading, 200);
        return;
      }

      wx.nextTick(() => this._realAddSecondComment(commont));
    },

    _realAddSecondComment(text) {
      this.setData({
        currentItemIndex: this.properties.currentItemIndex
      })
      const {
        currentItemIndex,
        idx,
        _id,
        pic,
        nickname
      } = this.data;
      const data = {
        ...this.properties.mv_list[currentItemIndex].data
      }; // 浅拷贝一份

      // 构造二级评论
      let Data = Commonts[this.data.currentItemIndex]
      const Datas = {
        text: text,
        _id: _id,
        pic: pic,
        nickname: nickname
      }
      console.log(Datas)
      if (!Data[idx].secondData) {
        Data[idx].secondData = {
          secondComments: [Datas],
        };
      } else {
        Data[idx].secondData.secondComments.push(Datas);
      }

      Commonts[this.data.currentItemIndex] = Data

      // 先本地刷新，用户无感知
      this.setData({
        Commont: Commonts[this.data.currentItemIndex],
        second: false,
        commont: false,
        write: '',
        height: 200 + 200 * Data[idx].secondData.secondComments.length
      })

      data.commont = Commonts[this.data.currentItemIndex]
      console.log(data)
      const id = data.id
      const currentTab = this.data.currentTab

      ajax('/data/updateData', 'POST', {
        data,
        id: data.id
      }).then((res) => {
        console.log(res)
      })
      ajax('/tranfer/comment', 'POST', {
        currentTab: currentTab,
        id: id,
        _id2: _id,
        _id1: data.commont[idx]._id
      });
    },

    handChangeSecondCommont() {
      this.setData({
        idx: -1,
        commont: false
      })
    },

    handSecond(e) {
      console.log(e)
      const idx = e.currentTarget.dataset.idx
      const data = Commonts[this.properties.currentItemIndex]
      if (data[idx].secondData !== undefined) {
        this.setData({
          height: 200 + 200 * data[idx].secondData.secondComments.length
        })
      }
      this.setData({
        idx: idx,
        commont: false,
        second: false,
      })
    },

    getCommont(e) {
      commont = e.detail.value
      console.log(commont)
      if (commont !== '') {
        this.setData({
          change: true
        })
      } else {
        this.setData({
          change: false
        })
      }
    },

    getInfo() {
      const token = wx.getStorageSync('token')
      if (token) {
        const User = [
          'nickname',
          'pic',
          '_id',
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
            nickname: this.data.nickname,
            pic: this.data.pic,
            id: this.data.id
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

  }
})