// pages/video/video.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
var commont
var Commonts = []
Page({

  /**
   * 页面的初始数据
   */
  data: {
    data: {},
    data_url: '',
    currentTab: 0,
    show: false,
    comment: '0',
    commont: '0',
    height: 0,
    second: '0',
    idx: -1,
    current: -1,
    pic: '',
    Height: 350,
    Commont: [],
    currentItemIndex: -1,
    index: -1
  },

  handFocus() {
    const url = '/red/addData'
    const method = 'POST'
    const name = 'focus'
    let data = this.data.data.data
    data.comment = Commonts[this.data.currentItemIndex]
    data.index = this.data.index
    console.log(data)
    ajax(url, method, {
      data,
      name,
    }).then((res) => {
      console.log(res)
      this.setData({
        show: true
      })
    })
  },

  handChangeFocus() {
    const url = '/red/deleteData'
    const method = 'POST'
    const name = 'focus'
    const data = this.data.data.data
    ajax(url, method, {
      data,
      name,
    }).then(() => {
      this.setData({
        show: false
      })
    })
  },

  handChangeIndex(e) {
    this.setData({
      currentTab: e.currentTarget.dataset.current
    })
  },

  handCommont() {
    this.setData({
      commont: '1',
      second: '0',
      comment: '0'
    })
  },

  handSecondCommonts() {
    const height = 200 + this.data.height
    this.setData({
      commont: '2',
      second: '1',
      comment: '0',
      height: height
    })

  },

  handChangeSecond() {
    this.setData({
      idx: -1,
    })
  },

  handChangeCommont() {
    this.setData({
      commont: false,
    })
  },

  handAddcommont() {
    if (!commont) {
      wx.showLoading({
        title: '评论不能为空'
      });
      setTimeout(() => wx.hideLoading(), 200);
      return;
    }

    wx.nextTick(() => {
      let data = this.data.data.data
      const Data = Commonts[this.data.currentItemIndex]
      if (Data === undefined) Data = []
      Data.push({
        comment: commont,
        _id: this.data._id,
        pic: this.data.pic,
        nickname: this.data.nickname
      })

      this.setData({
        Commont: Data,
        comment: true,
        commont: false
      })

      data.commont = Data
      console.log(data)

      ajax('/data/updateData', 'POST', {
        data,
        id: data.id
      })
    })
  },

  handSecondCommont(e) {
    console.log(e)
    const idx = e.currentTarget.dataset.idx
    this.setData({
      idx: idx,
      commont: '2',
      second: '1',
      comment: '0',
    })
    let data = Commonts[this.data.currentItemIndex]
    console.log(data)
    if (data[idx].secondData !== undefined) {
      this.setData({
        height: 200 + 200 * data[idx].secondData.secondComments.length
      })
    }
  },

  handAddSecondcommont() {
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
    const {
      currentItemIndex,
      idx,
      _id,
      pic,
      nickname
    } = this.data;
    const data = {
      ...this.data.data.data
    }; // 浅拷贝一份

    // 构造二级评论
    const Data = Commonts[this.data.currentItemIndex]
    if (!Data[idx].secondData) {
      Data[idx].secondData = {
        secondComments: [text],
        _id,
        pic,
        nickname
      };
    } else {
      Data[idx].secondData.secondComments.push(text);
    }

    Commonts[this.data.currentItemIndex] = Data

    // 先本地刷新，用户无感知
    this.setData({
      Commont: Commonts[this.data.currentItemIndex],
      second: false,
      commont: false,
      height: 200 + 200 * Data[idx].secondData.secondComments.length
    })

    data.commont = Commonts[this.data.currentItemIndex]
    console.log(data)

    ajax('/data/updateData', 'POST', {
      data,
      id: data.id
    });
    ajax('/tranfer/comment', 'POST', {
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
    const data = Commonts[this.data.currentItemIndex]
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
  },

  getInfo() {
    const User = [
      'nickname',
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
          show_pic: true
        })
      }
    })
  },

  onReture() {
    wx.switchTab({
      url: '/pages/pv/pv',
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const ec = this.getOpenerEventChannel()
    if (ec) {
      ec.once('videoData', (payload) => {
        this._initVideo(payload.data, payload.data_url, payload.index, options)
      })
    } else {
      // 降级：URL 参数（2KB 限制）
      this._initVideo(
        JSON.parse(decodeURIComponent(options.data)),
        JSON.parse(decodeURIComponent(options.data_url)),
        JSON.parse(decodeURIComponent(options.index)),
        options
      )
    }
  },

  _initVideo(data, data_url, index, options) {
    this.setData({
      index: index
    })
    if (options && options.picked !== undefined) {
      const picked = JSON.parse(decodeURIComponent(options.picked))
      this.setData({
        Commont: commontS[picked[index]],
        currentItemIndex: picked[index]
      })
    }
    const commontS = getApp().globalData.commontS
    if (commontS === []) {
      Commonts.push(data.comment)
      this.setData({
        Commont: Commonts[0],
        currentItemIndex: 0
      })
    } else {
      Commonts = commontS
      console.log(index)
      console.log(commontS[index])
      this.setData({
        Commont: commontS[index],
        currentItemIndex: index
      })
    }
    if (data.data === undefined) {
      const Data = {
        data: data
      }
      console.log(Data)
      this.setData({
        data: Data,
        data_url: data_url
      })
      const url = '/red/querytlist'
      const method = 'POST'
      const name = 'focus'
      ajax(url, method, {
        name
      }).then((res) => {
        console.log(res.data.data)
        const list = res.data.data
        for (let index = 0; index < list.length; index++) {
          if (list[index].data.id === Data.data.id) {
            this.setData({
              show: true
            })
          }
        }
      })
    } else {
      this.setData({
        data: data,
        data_url: data_url
      })
      const url = '/red/querytlist'
      const method = 'POST'
      const name = 'focus'
      ajax(url, method, {
        name
      }).then((res) => {
        console.log(res.data.data)
        const list = res.data.data
        for (let index = 0; index < list.length; index++) {
          if (list[index].data.id === data.data.id) {
            this.setData({
              show: true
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