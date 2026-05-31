// Song/index.js
const app = getApp();
import {
  ajax,
  fetchData
} from "../utils/index.js"
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    list: Array,
    Show: String,
    display: String,
    songlist: String,
    storage: String,
    showDelete: Boolean
  },

  /**
   * 组件的初始数据
   */
  data: {
    shadow: 'show',
    data: {},
    count: 0,
    showDelete: false
  },

  /**
   * 组件的方法列表
   */
  methods: {
    Inset(e) {
      var index = e.currentTarget.dataset.index
      var data = this.properties.list[index]
      app.globalData.songData = data
      console.log(data)
      this.triggerEvent('Inset', data)
    },

    shareSong(e){
      if(e.currentTarget.dataset.item.item) {
        const item =  e.currentTarget.dataset.item.item
        console.log(item)
        this.triggerEvent('Share', item)
        return
      }
      var item = e.currentTarget.dataset.item
      console.log(item)
      this.triggerEvent('Share', item)
    },

    onHeart(e) {
      if (this._heartBusy) return
      this._heartBusy = true
      const url = '/red/addData'
      const method = 'POST'
      const name = 'song'
      if (this.properties.display !== '1') {
        var index = e.currentTarget.dataset.index
        var data = this.properties.list[index]
        const count = 1
        data.count = count
        console.log(data)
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
            this.setData({
              [`list[${index}].count`]: 0
            })
            var Data = wx.getStorageSync('data')
            const count1 = 0
            data.count = count1
            for (let index = 0; index < Data.length; index++) {
              if (Data[index].id === data.id) {
                Data[index] = data
                console.log(1)
              }
            }
            wx.setStorageSync('data', Data)
          } else {
            if (this.properties.storage === '1') {
              var Data = wx.getStorageSync('data')
              const count = 1
              data.count = count
              for (let index = 0; index < Data.length; index++) {
                if (Data[index].id === data.id) {
                  Data[index] === data
                }
              }
              wx.setStorageSync('data', Data)
            }
            this.setData({
              [`list[${index}].count`]: 1
            })
          }
        }).catch(() => {}).finally(() => {
          this._heartBusy = false
        })
      } else {
        this._heartBusy = false
      }
    },

    deleteData(e) {
      var index = e.currentTarget.dataset.index
      console.log(e)
      this.triggerEvent('Delete',{ index })
      // const url = '/red/deleteData'
      // const method = 'POST'
      // const name = 'song'
      // ajax(url, method, {
      //   data,
      //   name,
      // }).then((res) => {
      //   wx.showLoading({
      //     title: res.data.message,
      //   })
      //   setTimeout(function () {
      //     wx.hideLoading();
      //   }, 700)
      //   const url = '/red/querytlist'
      //   const method = 'POST'
      //   const name = 'heart'
      //   ajax(url, method, {
      //     name
      //   }).then((res) => {
      //     console.log(res.data.data)
      //     const {
      //       songlist,
      //     } = res.data.data
      //     this.setData({
      //       list: songlist
      //     })
      //   })
      // })
    },
  }
})