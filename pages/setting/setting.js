// pages/setting/setting.js
var count = -1
var res_data = ''
var idx = '-1'
import {
  ajax,
  fetchData
} from "../../utils/index.js"
Page({

  /**
   * 页面的初始数据
   */
  data: {
    img: ['', '', '', ''], // 初始状态
    nickname: '',
    account: '',
    phone: '',
    pic: '',
    show: false
  },

  onCut(e) {
    var index = e.currentTarget.dataset.index
    this.setData({
      [`img[${index}]`]: '',
    })
  },

  onPullimg(e) {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showLoading({
        title: '未登录',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700)
      return
    }
    const idx = e.currentTarget.dataset.index;
    getApp().globalData.status = 1
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;

        // 🔥 官方压缩，一行搞定
        wx.compressImage({
          src: tempFilePath,
          quality: 80, // 0-100，80 基本肉眼无损
          success: (cmp) => {
            const compressedPath = cmp.tempFilePath;

            // 转 base64
            wx.getFileSystemManager().readFile({
              filePath: compressedPath,
              encoding: 'base64',
              success: (r) => {
                const res_data = `data:image/jpeg;base64,${r.data}`;
                ajax('/user/updateInfo', 'POST', {
                  res_data,
                  idx
                }).then((res) => {
                  wx.showLoading({
                    title: res.data
                  });
                  this.setData({
                    img: true
                  });
                  setTimeout(wx.hideLoading, 700);
                  this.getInfo();
                });
              }
            });
          }
        });
      }
    });
  },

  onPullDown(e) {
    var index = e.currentTarget.dataset.index
    var dawn = true
    if (count === index) {
      this.setData({
        [`img[${index}]`]: 'hide',
      })
      this.onChange(index)
      count = -1
      return
    }

    if (count !== -1) {
      this.setData({
        [`img[${count}]`]: 'hide'
      })
    }
    this.setData({
      [`img[${index}]`]: !dawn ? 'hide' : 'show',
    })

    count = index
  },

  async onChange(e) {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showLoading({
        title: '未登录',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700)
      return
    }
    var index = e

    wx.showLoading({
      title: '修改中',
    })

    if (index === '3' && res_data.length < 11) {
      wx.showLoading({
        title: '修改不合法',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700); // 2秒后隐藏加载提示
      return
    }

    console.log(index)
    if(index === '2') {
      console.log(index)
      wx.navigateTo({
        url: '/pages/Password/Password?count=1',
      })
      return
    }

    if (res_data === '') {
      wx.showLoading({
        title: '修改不合法',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700); // 2秒后隐藏加载提示
      return
    }

    const url = '/user/updateInfo'
    const method = 'POST'
    ajax(url, method, {
      res_data,
      idx,
    }).then((res) => {
      wx.showLoading({
        title: res.data,
      })
      getApp().globalData.status = 1
      setTimeout(function () {
        wx.hideLoading()
      }, 700); // 2秒后隐藏加载提示
      this.getInfo()
    })
    await setTimeout(function () {
      wx.hideLoading();
    }, 700); 
    this.setData({
      [`img[${index}]`]: 'hide',
    })
    res_data = ''
  },

  ChangeInfo(e) {
    idx = e.currentTarget.dataset.index
    console.log(idx)
    res_data = e.detail.value
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'account',
        'phone',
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

  logCut() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showLoading({
        title: '未登录',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700)
      return
    }
    getApp().globalData.status = 1
    wx.removeStorageSync('token')
    wx.showLoading({
      title: '登出中...',
    })
    setTimeout(function () {
      wx.hideLoading()
      wx.switchTab({
        url: '/pages/find/find',
      })
    }, 700); // 2秒后隐藏加载提示
    const Data = []
    wx.setStorageSync('data', Data)
    const app = getApp();
    const audioContext = app.globalData.audioContext;
    if(audioContext) {
      audioContext.destroy()
    }
    app.globalData.audioContext = null
    app.globalData.songData = null
    app.globalData.second = false
  },

  onReture() {
   wx.switchTab({
     url: '/pages/find/find',
   })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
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