// pages/login/login.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
var account = ''
var account1 = ''
var password = ''
var password1 = ''
var phone = ''
Page({

  /**
   * 页面的初始数据
   */
  data: {
    index: 0,
  },

  Log() {
    this.setData({
      index: 0
    })
  },

  Reg() {
    this.setData({
      index: 1
    })
  },

  accoutLogin(e) {
    account = e.detail.value
  },

  passwordLogin(e) {
    password = e.detail.value
  },

  accoutRegiter(e) {
    account1 = e.detail.value
  },

  passwordRegiter(e) {
    password1 = e.detail.value
  },

  phoneRegiter(e) {
    phone = e.detail.value
  },

  Login() {
    if (account === '' || password === '') {
      wx.showLoading({
        title: '账号或密码不能为空',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700); // 2秒后隐藏加载提示
    } else {
      const url = '/api/login'
      const method = 'POST'
      ajax(url, method, {
        account,
        password
      }).then((res) => {
        console.log(res.data)
        wx.showLoading({
          title: res.data.message,
        })
        if (res.data.message === '登录成功') {
          const token = res.data.token
          wx.setStorageSync('token', token)
          getApp().globalData.status = 1
          setTimeout(function () {
            wx.hideLoading()
            wx.switchTab({
              url: '/pages/find/find',
            })
          }, 700); // 2秒后隐藏加载提示
        } else {
          setTimeout(function () {
            wx.hideLoading()
          }, 700);
        }
      })
    }
  },

  Regiter() {
    if (account1 === '' || password1 === '' || phone === '') {
      wx.showModal({
        content: '账号或密码，电话号码不能为空',
        complete: (res) => {
          if (res.cancel) {
            
          }
      
          if (res.confirm) {
            
          }
        }
      })
    } else {
      const url = '/api/register'
      const method = 'POST'
      ajax(url, method, {
        account1,
        password1,
        phone
      }).then((res) => {
        console.log(res.data)
        wx.showLoading({
          title: res.data,
        })
        wx.showModal({
          content: res.data.message,
          complete: (res) => {
            if (res.cancel) {

            }

            if (res.confirm) {

            }
          }
        })
        if (res.data === '注册成功') {
          this.setData({
            index: 0
          })
        }
        setTimeout(function () {
          wx.hideLoading();
        }, 700); // 2秒后隐藏加载提示
      })
    }
  },

  getPassword() {
    wx.navigateTo({
      url: '/pages/Password/Password',
    })
  },

  Login_wei() {
    wx.login({
      success(res) {
        if (res.code) {
          const code = res.code
          ajax('/api/Login_wei', 'POST', {
            code
          }).then((res) => {
            if (res.data.msg !== '微信接口失败') {
              const openid = res.data.result.openid
              wx.setStorageSync('openid', res.data.openid)
              ajax('/api/weixin', 'POST', {
                openid
              }).then((i) => {
                console.log(i)
                wx.setStorageSync('token', i.data.token)
                wx.showLoading({
                  title: '登录成功',
                })
                setTimeout(function () {
                  wx.hideLoading()
                  wx.switchTab({
                    url: '/pages/find/find',
                  })
                }, 700);
              })
            }
          })
        } else {
          console.log('登录失败！' + res.errMsg)
        }
      }
    })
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