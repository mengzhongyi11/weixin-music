// pages/publish/publish.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
Page({

  /**
   * 页面的初始数据
   */
  data: {
    fileList: [],
    fileList1: [],
    value: '',
    nickname: '',
    id: '',
    fileData: '',
    desc: '',
    videoUrl: '',
    pic: '',
  },

  onChange(e) {
    console.log(e.detail.value);
    this.setData({
      name: e.detail.value
    })
  },

  afterRead(event) {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;

        wx.compressImage({
          src: tempFilePath,
          quality: 80,
          success: (cmp) => {
            const compressedPath = cmp.tempFilePath;

            wx.getFileSystemManager().readFile({
              filePath: compressedPath,
              encoding: 'base64',
              success: (r) => {
                const Data = `data:image/jpeg;base64,${r.data}`;
                this.setData({
                  fileData: Data
                })
              }
            });
          }
        })
      }
    })
  },

  chooseVideo() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['video'],
      sourceType: ['album'],
      success: (res) => {
        const file = res.tempFiles[0]
        const maxDuration = 180

        if (file.duration > maxDuration) {
          wx.showToast({
            title: `请选择${maxDuration}秒内的视频`,
            icon: 'none'
          })
          return
        }
        // file.tempFilePath
        console.log(file.tempFilePath)
        this.setData({
          videoUrl: file.tempFilePath
        })
      },
      fail: () => {
        wx.showToast({
          title: '选择失败',
          icon: 'none'
        })
      }
    })
  },

  textarea(e) {
    console.log(e.detail.value)
    this.setData({
      desc: e.detail.value
    })
  },

  pubilsh() {
    if (this.data.name === '' || this.data.desc === '' || this.data.fileData === '' || this.data.videoUrl === '') {
      wx.showModal({
        content: '还有信息未填写！',
        complete: (res) => {
          if (res.cancel) {

          }

          if (res.confirm) {
            return
          }
        }
      })
    } else {
      const data = {
        data: {
          name: this.data.name,
          artistName: this.data.nickname,
          cover: this.data.fileData,
          desc: this.data.desc,
          commont: [],
          artistId: this.data.id,
          url: this.data.videoUrl,
          playCount: 0,
          NOT_ar: 0,
          img: this.data.pic
        }
      }
      console.log(data)
      ajax('/data/addPubilsh', 'POST', {
        data
      }).then((res) => {
        let count = 0
        if (res.data.message === '发布成功') {
          count = 1
        }
        wx.showModal({
          content: res.data.message,
          complete: (res) => {
            if (res.cancel) {

            }

            if (res.confirm) {
              if (count === 1) {
                wx.navigateTo({
                  url: '/pages/space/space',
                })
              }
            }
          }
        })
      })
    }
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'id',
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
  
  onReture() {
    wx.navigateTo({
      url: '/pages/space/space',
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