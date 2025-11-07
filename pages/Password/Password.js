// pages/Password/Password.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
import {
  formatTime
} from '../../utils/util.js';
let phone = ''
let number = ''
let newPass = ''
let password = ''
let nowTime = -1
Page({

  /**
   * 页面的初始数据
   */
  data: {
    Num: false,
    left: 60,
    modify: false
  },

  getPhone(e) {
    phone = e.detail.value
  },

  getNum(e) {
    number = e.detail.value
  },

  getnewPass(e) {
    newPass = e.detail.value
  },

  getPass(e) {
    password = e.detail.value
  },

  newPass(e) {
    if (newPass === '' || password === '') {
      wx.showModal({
        content: '密码不为空',
        complete: (res) => {
          if (res.cancel) {

          }

          if (res.confirm) {

          }
        }
      })
    }
    else if(password !== newPass) {
      wx.showModal({
        content: '两次输入的密码不一致',
        complete: (res) => {
          if (res.cancel) {

          }

          if (res.confirm) {

          }
        }
      })
    }
    else {
      const modify = this.data.modify
      const data = password 
      if(modify){
        ajax('/user/upPass', 'POST',{ data, phone }).then((res)=>{
          console.log(res)
          wx.showModal({
            content: res.data,
            complete: (res) => {
              if (res.cancel) {
                
              }
          
              if (res.confirm) {
                
              }
            }
          })
        })
      }
      else {
       wx.showModal({
         content: '验证码不正确',
         complete: (res) => {
           if (res.cancel) {
             
           }
       
           if (res.confirm) {
             
           }
         }
       })
      }
    }
  },

  Phone() {
    this.clear()
    if (phone === '') {
      wx.showModal({
        content: '手机号码不为空',
        complete: (res) => {
          if (res.cancel) {

          }

          if (res.confirm) {

          }
        }
      })
    } else {
      this.setData({
        Num: true
      })
      this.start()
      ajax('/user/querytPhone', 'POST', {
        phone
      }).then((res) => {
        // 13765890896
        this.setData({
          code: res.data.data
        })
        nowTime = Date.now()
        console.log(nowTime)
        wx.showModal({
          title: '验 证 码 （有效期为5分钟）',
          content: res.data.data,
          complete: (res) => {
            if (res.cancel) {

            }

            if (res.confirm) {

            }
          }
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
        console.log(res)
      })
    }
  },

  start() {
    this.clear()
    const endTime = Date.now() + 60 * 1000
    const tick = () => {
      const remain = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      this.setData({
        left: remain
      })
      if (remain > 0) {
        this.timer = setTimeout(tick, 1000);
      } else {
        this.setData({
          left: 60,
          Num: false
        })
      }
    }
    tick()
  },

  clear() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  },

  Num() {
    if (number === '') {
      wx.showModal({
        content: '验证码不为空',
        complete: (res) => {
          if (res.cancel) {

          }

          if (res.confirm) {

          }
        }
      })
    } else {
      const now = Date.now()
      const ms = now - nowTime
      const time = Math.floor(ms / 1000)
      const code = this.data.code
      ajax('/user/contrast', 'POST', {
        code,
        time
      }).then((res) => {
        console.log(res.data.data)
       this.setData({
        modify: res.data.data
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
      })
    }
  },

  onReture() {
    if(this.data.count==='1'){
      wx.navigateTo({
        url: '/pages/setting/setting',
      })
    }
    else {
      wx.navigateTo({
        url: '/pages/login/login',
      })
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
     if(options.count) {
       console.log(options.count)
       this.setData({
         count: options.count
       })
     }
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
    this.clear()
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